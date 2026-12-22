/**
 * Escribe la nota de la semana.
 *
 *   npx tsx scripts/blog/generar.ts                       # elige tema, escribe, valida, guarda
 *   npx tsx scripts/blog/generar.ts --dry                 # solo muestra qué tema y qué expediente (no llama a la API)
 *   npx tsx scripts/blog/generar.ts --tema gastronomia:resenas-ia:guia
 *   npx tsx scripts/blog/generar.ts --respuesta nota.json # usa una respuesta ya escrita (sin API): para probar
 *
 * Variables: ANTHROPIC_API_KEY (obligatoria salvo --dry/--respuesta), BLOG_MODEL
 * (por defecto claude-opus-5-5), AYUDA_DIR (ver ayuda.ts).
 *
 * Qué hace, en orden: refresca el catálogo de la ayuda → elige tema → arma el
 * expediente → pide la nota (con hasta 2 correcciones guiadas por el validador)
 * → guarda src/content/articulos/<slug>.md y la suma a blog-auto.json. Si algo
 * no pasa la validación, no escribe nada y sale con error: nunca se publica una
 * nota a medias.
 */
import fs from "node:fs";
import path from "node:path";
import { autores } from "@/content/blog-autores";
import { articulos, type Articulo, type TipoNota } from "@/content/blog";
import { fotos } from "@/content/fotos";
import { capturas } from "@/content/capturas";
import { contarPalabras, imagenesPermitidas } from "@/lib/blog-render";
import { actualizarCatalogo } from "./ayuda";
import { armarExpediente, CAPTURAS_DE, FOTO_DE_RUBRO } from "./contexto";
import { guiasEnlazadas, pedirHerramienta, resolverImagenes, type Entrega } from "./modelo";
import { encargo, HERRAMIENTA, SISTEMA } from "./prompt";
import { cargarSenales } from "./senales";
import { elegirTema, CATEGORIA, type Tema } from "./tema";
import { validarNota } from "./validar";

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(`--${n}`);
const valor = (n: string) => args[args.indexOf(`--${n}`) + 1];

const RAIZ = process.cwd();
const INDICE = path.join(RAIZ, "src", "content", "blog-auto.json");

const hoyArgentina = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());

const slugificar = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/, "");

function portadaDe(tema: Tema, cuerpo: string): Articulo["portada"] {
  const usadas = new Set([...cuerpo.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((m) => m[1]));
  const foto = FOTO_DE_RUBRO[tema.rubro];
  if (foto && !usadas.has(fotos[foto].src)) return { src: fotos[foto].src, alt: fotos[foto].alt, ilustrativa: true };
  const id = (CAPTURAS_DE[tema.feature] ?? []).find((c) => c in capturas && !usadas.has(`/app/${c}.webp`));
  if (id) return { src: `/app/${id}.webp`, alt: capturas[id as keyof typeof capturas], ilustrativa: false };
  /* Último recurso: la primera imagen del cuerpo (queda repetida, pero la portada nunca falta). */
  const [src] = [...usadas];
  const alt = Object.values(imagenesPermitidas).find((i) => i.src === src)?.alt ?? "";
  return { src, alt, ilustrativa: src.startsWith("/fotos/") };
}

function armarEntrada(tema: Tema, e: Entrega, cuerpo: string, titulos: Map<string, string>, slug: string, hoy: string): Articulo {
  return {
    slug,
    categoria: CATEGORIA[tema.feature] ?? "Guías",
    titulo: e.titulo.trim(),
    seoTitle: e.seoTitle.trim(),
    bajada: e.bajada.trim(),
    fecha: hoy,
    minutos: e.minutos || Math.max(3, Math.round(contarPalabras(cuerpo) / 200)),
    cuerpo: slug,
    features: [tema.feature],
    rubros: [tema.rubro],
    tipo: tema.tipo as TipoNota,
    resumen: e.resumen.trim(),
    faqs: e.faqs.map((f) => ({ pregunta: f.pregunta.trim(), respuesta: f.respuesta.trim() })),
    ayuda: guiasEnlazadas(e.ayuda, cuerpo, titulos),
    portada: portadaDe(tema, cuerpo),
    palabras: contarPalabras(cuerpo),
    autor: autores[articulos.filter((x) => x.generado).length % autores.length].slug,
    generado: true,
  };
}

async function main() {
  const hoy = hoyArgentina();
  const catalogo = await actualizarCatalogo();
  const titulos = new Map(catalogo.guias.map((g) => [g.url, g.titulo]));
  console.log(`Ayuda: ${catalogo.guias.length} guías (${catalogo.origen}).`);

  const senales = cargarSenales();
  console.log(senales ? `Señales: del ${senales.generado.slice(0, 10)}.` : "Señales: ninguna (corré npm run blog:senales para usar Search Console, Bing y ChatGPT).");
  const excluir = (process.env.BLOG_EXCLUIR ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  const tema = elegirTema({ hoy, catalogo, forzado: flag("tema") ? valor("tema") : undefined, senales, excluir });
  console.log(`Tema: ${tema.rubro} × ${tema.feature} · formato "${tema.tipo}" · ${tema.razon}`);

  const { texto, guiasElegidas } = await armarExpediente(tema, catalogo);
  console.log(`Expediente: ${texto.length.toLocaleString("es-AR")} caracteres, base en ${guiasElegidas.length} guía(s) de la ayuda.`);
  if (flag("dry")) {
    console.log("\n--dry: no se llama a la API ni se escribe nada.");
    if (flag("ver")) console.log(`\n${encargo(tema, texto)}`);
    return;
  }

  const slugsBlog = articulos.map((a) => a.slug);
  let entrega: Entrega | null = null;
  let previo: { cuerpo: string; errores: string[] } | undefined;
  let intento = 0;
  let aprobada: { entrada: Articulo; md: string } | null = null;

  while (intento < 3 && !aprobada) {
    intento++;
    entrega = flag("respuesta")
      ? (JSON.parse(fs.readFileSync(valor("respuesta"), "utf-8")) as Entrega)
      : ((await pedirHerramienta(SISTEMA, encargo(tema, texto, previo), [HERRAMIENTA])).datos as Entrega);
    const md = `${resolverImagenes(entrega.cuerpo).trim()}\n`;
    const slug = slugificar(entrega.titulo);
    const entrada = armarEntrada(tema, entrega, md, titulos, slug, hoy);
    const { errores, avisos } = validarNota(entrada, md, slugsBlog);
    for (const a of avisos) console.log(`  aviso: ${a}`);
    if (errores.length === 0) {
      aprobada = { entrada, md };
    } else {
      console.log(`Intento ${intento}: ${errores.length} error(es)`);
      for (const e of errores) console.log(`  ✗ ${e}`);
      if (flag("respuesta")) break;
      previo = { cuerpo: entrega.cuerpo, errores };
    }
  }

  if (!aprobada) {
    console.error("\nLa nota no pasó la validación: no se escribió nada.");
    process.exit(1);
  }

  const { entrada, md } = aprobada;
  fs.writeFileSync(path.join(RAIZ, "src", "content", "articulos", `${entrada.slug}.md`), md);
  const indice = JSON.parse(fs.readFileSync(INDICE, "utf-8")) as Articulo[];
  indice.push(entrada);
  fs.writeFileSync(INDICE, `${JSON.stringify(indice, null, 2)}\n`);
  console.log(`\n✓ Nota escrita: /blog/${entrada.slug} (${entrada.palabras} palabras, ${entrada.faqs?.length} preguntas, ${entrada.ayuda?.length} guía(s) de ayuda)`);

  /* Para el workflow: nombre de la rama y texto del PR. */
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `slug=${entrada.slug}\ntitulo=${entrada.titulo.replace(/\n/g, " ")}\nrubro=${tema.rubro}\nautor=${entrada.autor}\nfeature=${tema.feature}\ntipo=${tema.tipo}\nrazon=${tema.razon}\n`);
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
