/**
 * Mejora el title y la description de las notas del agente que Google muestra
 * pero casi nadie clickea (posición ≤ 10, CTR bajo). Es la mejora de mayor
 * retorno del SEO: ya ganaste el lugar, falta ganar el clic.
 *
 *   npx tsx scripts/blog/refrescar.ts           # propone y aplica en blog-auto.json
 *   npx tsx scripts/blog/refrescar.ts --dry     # solo muestra a quién le toca
 *
 * Solo toca `seoTitle` y `bajada` de notas `generado: true`, respeta los
 * largos de validar.ts y marca `actualizado`. No cambia el cuerpo.
 */
import fs from "node:fs";
import path from "node:path";
import { articulos, type Articulo } from "@/content/blog";
import { cargarSenales } from "./senales";

const senales = cargarSenales();
const dry = process.argv.includes("--dry");
const INDICE = path.join(process.cwd(), "src", "content", "blog-auto.json");
const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());

/** CTR esperable por posición, a ojo y conservador: si estamos por debajo de la mitad, el title no convence. */
const esperado = (pos: number) => (pos <= 3 ? 0.15 : pos <= 6 ? 0.06 : 0.03);

const candidatas = (senales?.google?.paginas ?? [])
  .filter((p) => p.impresiones >= 100 && p.posicion <= 10 && p.ctr < esperado(p.posicion) / 2)
  .map((p) => ({ p, a: articulos.find((x) => x.generado && p.url.replace(/\/$/, "").endsWith(`/blog/${x.slug}`)) }))
  .filter((x): x is { p: (typeof x)["p"]; a: Articulo } => Boolean(x.a))
  .filter(({ a }) => !a.actualizado || (Date.parse(hoy) - Date.parse(a.actualizado)) / 86_400_000 > 28);

async function main() {
  if (candidatas.length === 0) {
    console.log("Refrescar: ninguna nota con buen puesto y CTR bajo (o sin señales de Search Console).");
    process.exit(0);
  }
  for (const { p, a } of candidatas) console.log(`- ${a.slug}: ${p.impresiones} impresiones, puesto ${p.posicion.toFixed(1)}, CTR ${(p.ctr * 100).toFixed(1)}%`);
  if (dry) process.exit(0);

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    console.error("Falta ANTHROPIC_API_KEY.");
    process.exit(1);
  }
  const indice = JSON.parse(fs.readFileSync(INDICE, "utf-8")) as Articulo[];
  for (const { p, a } of candidatas.slice(0, 3)) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.BLOG_MODEL?.trim() || "claude-opus-5-5", // vacío si la variable de GitHub no existe
        max_tokens: 4_000, // Opus 5.5 piensa siempre y el razonamiento sale de este tope: con 800 podía no llegar a la herramienta.
        tools: [{ name: "reescribir", description: "Nuevo title y description.", input_schema: { type: "object", required: ["seoTitle", "bajada"], properties: { seoTitle: { type: "string", description: "Máx. 49 caracteres." }, bajada: { type: "string", description: "Entre 110 y 158 caracteres." } } } }],
        tool_choice: { type: "auto" }, // Opus 5.5 rechaza "tool" y "any" (400, 21/12/2026): se le pide en el mensaje.
        messages: [{ role: "user", content: `Esta nota de un blog de marketing para comercios argentinos aparece en Google en el puesto ${p.posicion.toFixed(1)} pero solo el ${(p.ctr * 100).toFixed(1)}% hace clic. Reescribí el title y la meta description para que den más ganas de entrar, sin clickbait, sin promesas que la nota no cumpla, sin cifras inventadas, en español rioplatense. Que el title siga empezando por lo que la gente busca.\n\nTítulo: ${a.titulo}\nTitle actual: ${a.seoTitle}\nDescription actual: ${a.bajada}\nRespuesta corta de la nota: ${a.resumen}\nPreguntas que responde: ${(a.faqs ?? []).map((f) => f.pregunta).join(" | ")}\n\nRespondé llamando a la herramienta reescribir, sin texto aparte.` }],
      }),
    });
    if (!res.ok) {
      console.warn(`${a.slug}: la API respondió ${res.status}`);
      continue;
    }
    const nuevo = ((await res.json()) as { content: { type: string; input?: { seoTitle: string; bajada: string } }[] }).content.find((b) => b.type === "tool_use")?.input;
    if (!nuevo || nuevo.seoTitle.length > 49 || nuevo.bajada.length < 110 || nuevo.bajada.length > 158) {
      console.warn(`${a.slug}: la propuesta no cumple los largos, se deja como está`);
      continue;
    }
    const e = indice.find((x) => x.slug === a.slug);
    if (!e) continue;
    console.log(`${a.slug}\n  title: ${e.seoTitle} → ${nuevo.seoTitle}`);
    Object.assign(e, { seoTitle: nuevo.seoTitle.trim(), bajada: nuevo.bajada.trim(), actualizado: hoy });
  }
  fs.writeFileSync(INDICE, `${JSON.stringify(indice, null, 2)}\n`);
}

void main();
