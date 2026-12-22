/**
 * Aplica a una nota sin publicar los cambios que pidió Tomás en su PR. Lo corre blog-cambios.yml, parado en la rama de la
 * nota.
 *
 *   npx tsx scripts/blog/corregir.ts <slug> pedido.json mensaje.txt
 *   ... --respuesta entrega.json    # usa una respuesta ya escrita (sin API): para probar
 *
 * pedido.json es la lista de pedidos (pedidos.ts). En mensaje.txt queda lo que se le contesta: qué cambió o por qué no.
 * La nota corregida pasa por la misma aduana que una nueva (validar.ts), con hasta 2 vueltas. Si no pasa, no se toca nada.
 * El slug, la firma, la fecha y la portada no cambian.
 */
import fs from "node:fs";
import path from "node:path";
import { articulos, type Articulo } from "@/content/blog";
import { contarPalabras } from "@/lib/blog-render";
import { actualizarCatalogo, leerCatalogo } from "./ayuda";
import { armarExpediente } from "./contexto";
import { guiasEnlazadas, marcarImagenes, pedirHerramienta, resolverImagenes, type Entrega } from "./modelo";
import { CONTESTAR, encargoCorreccion, HERRAMIENTA_CORRECCION, SISTEMA } from "./prompt";
import type { Tema } from "./tema";
import { validarNota } from "./validar";

const args = process.argv.slice(2);
const [slug, archivoPedido, archivoMensaje] = args;
const respuesta = args.includes("--respuesta") ? args[args.indexOf("--respuesta") + 1] : undefined;
const INDICE = path.join(process.cwd(), "src", "content", "blog-auto.json");

function terminar(resultado: "cambiada" | "contestada", mensaje: string) {
  fs.writeFileSync(archivoMensaje, `${mensaje.trim()}\n`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `resultado=${resultado}\n`);
  console.log(`\n✓ ${resultado}: ${mensaje.trim()}`);
}

async function main() {
  const pedidos = JSON.parse(fs.readFileSync(archivoPedido, "utf-8")) as string[];
  const nota = articulos.find((a) => a.slug === slug && a.generado);
  if (!nota?.cuerpo || !nota.rubros?.[0] || !nota.features?.[0] || !nota.tipo) throw new Error(`No encuentro la nota "${slug}" en blog-auto.json.`);
  const archivo = path.join(process.cwd(), "src", "content", "articulos", `${nota.cuerpo}.md`);
  const cuerpo = marcarImagenes(fs.readFileSync(archivo, "utf-8"));

  const catalogo = leerCatalogo() ?? (await actualizarCatalogo());
  const titulos = new Map(catalogo.guias.map((g) => [g.url, g.titulo]));
  const tema = { rubro: nota.rubros[0], feature: nota.features[0], tipo: nota.tipo, razon: "corrección de una nota ya escrita" } as Tema;
  const { texto } = await armarExpediente(tema, catalogo);
  // La nota ya figura en el índice de la rama: que no se enlace a sí misma.
  const expediente = texto.split("\n").filter((l) => !l.startsWith(`- /blog/${slug} `)).join("\n");
  const slugsBlog = articulos.map((a) => a.slug).filter((s) => s !== slug);

  let previo: { cuerpo: string; errores: string[] } | undefined;
  for (let intento = 1; intento <= 3; intento++) {
    const { nombre, datos } = respuesta
      ? (JSON.parse(fs.readFileSync(respuesta, "utf-8")) as { nombre: string; datos: unknown })
      : await pedirHerramienta(SISTEMA, encargoCorreccion({ nota, cuerpo, pedidos, expediente, previo }), [HERRAMIENTA_CORRECCION, CONTESTAR]);
    if (nombre === CONTESTAR.name) return terminar("contestada", (datos as { mensaje: string }).mensaje);

    const e = datos as Entrega & { mensaje: string };
    const md = `${resolverImagenes(e.cuerpo).trim()}\n`;
    // Se modifica el mismo objeto de `articulos`: con una copia, el validador diría que el slug ya existe.
    Object.assign(nota, {
      titulo: e.titulo.trim(),
      seoTitle: e.seoTitle.trim(),
      bajada: e.bajada.trim(),
      resumen: e.resumen.trim(),
      faqs: e.faqs.map((f) => ({ pregunta: f.pregunta.trim(), respuesta: f.respuesta.trim() })),
      ayuda: guiasEnlazadas(e.ayuda, md, titulos),
      minutos: e.minutos || nota.minutos,
      palabras: contarPalabras(md),
    } satisfies Partial<Articulo>);
    const { errores } = validarNota(nota, md, slugsBlog);
    if (errores.length === 0) {
      const indice = JSON.parse(fs.readFileSync(INDICE, "utf-8")) as Articulo[];
      fs.writeFileSync(INDICE, `${JSON.stringify(indice.map((a) => (a.slug === slug ? nota : a)), null, 2)}\n`);
      fs.writeFileSync(archivo, md);
      return terminar("cambiada", e.mensaje);
    }
    console.log(`Intento ${intento}: ${errores.length} error(es)`);
    for (const x of errores) console.log(`  ✗ ${x}`);
    previo = { cuerpo: e.cuerpo, errores };
    if (respuesta) break;
  }

  const motivos = (previo?.errores ?? []).slice(0, 4).map((x) => `- ${x.replace(/\s*\(AGENTS\.md[^)]*\)/g, "")}`);
  fs.writeFileSync(archivoMensaje, `Con ese cambio la nota no pasa los controles del blog:\n${motivos.join("\n")}\n`);
  throw new Error("La nota corregida no pasó la validación: no se cambió nada.");
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
