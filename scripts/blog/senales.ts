/**
 * Junta las señales de posicionamiento en un JSON que lee el generador.
 *
 *   npm run blog:senales        → escribe .blog-senales.json (no se commitea)
 *
 * Cada fuente es opcional: sin las credenciales se saltea y el resto sigue.
 * Si una falla, avisa y sigue (el blog nunca se frena por una API ajena).
 */
import fs from "node:fs";
import path from "node:path";
import { leerBing } from "./bing";
import { leerCitasIA } from "./citas-ia";
import type { Senales } from "./consultas";
import { leerGsc } from "./gsc";

export const RUTA_SENALES = path.resolve(process.cwd(), process.env.BLOG_SENALES ?? ".blog-senales.json");

export function cargarSenales(): Senales | null {
  return fs.existsSync(RUTA_SENALES) ? (JSON.parse(fs.readFileSync(RUTA_SENALES, "utf-8")) as Senales) : null;
}

async function intentar<T>(nombre: string, f: () => Promise<T | null>): Promise<T | undefined> {
  try {
    const r = await f();
    console.log(r ? `✓ ${nombre}` : `– ${nombre}: sin credenciales, se saltea`);
    return r ?? undefined;
  } catch (e) {
    console.warn(`✗ ${nombre}: ${e instanceof Error ? e.message : e}`);
    return undefined;
  }
}

async function main() {
  const [google, bing, ia] = await Promise.all([intentar("Search Console", leerGsc), intentar("Bing Webmaster", leerBing), intentar("ChatGPT", () => leerCitasIA())]);
  const s: Senales = { generado: new Date().toISOString(), ...(google && { google }), ...(bing && { bing }), ...(ia && { ia }) };
  fs.writeFileSync(RUTA_SENALES, JSON.stringify(s, null, 1));
  console.log(`Señales: ${google?.consultas.length ?? 0} consultas de Google, ${bing?.consultas.length ?? 0} de Bing, ${ia?.citas.length ?? 0} preguntas a ChatGPT.`);
}

if (process.argv[1]?.endsWith("senales.ts")) void main();
