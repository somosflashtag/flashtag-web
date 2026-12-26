/**
 * `npm run blog:validar` — corre en cada PR que toca el blog.
 *
 *  - Todas las notas (viejas y nuevas): el archivo existe, las funciones y
 *    rubros que declaran existen, y ningún enlace del cuerpo está roto.
 *  - Las notas del agente (`generado: true`): además, todas las reglas de
 *    validar.ts (estructura, FAQ, hiperlinks, imágenes, contenido prohibido).
 *  - Ningún .md queda sin su entrada en el índice: sería una nota mergeada que
 *    no se ve en ningún lado (pasó el 26/12/2026 al resolver un conflicto).
 */
import fs from "node:fs";
import path from "node:path";
import { articulos, articulosPublicables } from "@/content/blog";
import { features } from "@/content/features";
import { paginasRubro } from "@/content/rubros";
import { validarEnlaces, validarNota } from "./validar";

let fallas = 0;
const slugs = articulos.map((a) => a.slug);

for (const a of articulosPublicables) {
  const errores: string[] = [];
  const avisos: string[] = [];
  if (!a.cuerpo) continue;
  const archivo = path.join(process.cwd(), "src", "content", "articulos", `${a.cuerpo}.md`);
  if (!fs.existsSync(archivo)) {
    errores.push(`falta el archivo ${a.cuerpo}.md`);
  } else {
    const md = fs.readFileSync(archivo, "utf-8");
    for (const f of a.features ?? []) if (!features.some((x) => x.slug === f)) errores.push(`función inexistente: ${f}`);
    for (const r of a.rubros ?? []) if (!paginasRubro.some((x) => x.slug === r)) errores.push(`rubro inexistente: ${r}`);
    if (a.generado) {
      const r = validarNota(a, md, slugs.filter((s) => s !== a.slug));
      errores.push(...r.errores);
      avisos.push(...r.avisos);
    } else {
      errores.push(...validarEnlaces(md, slugs));
    }
  }
  const marca = errores.length ? "✗" : "✓";
  console.log(`${marca} ${a.slug}${a.generado ? " (agente)" : ""}`);
  for (const e of errores) console.log(`    error: ${e}`);
  for (const w of avisos) console.log(`    aviso: ${w}`);
  fallas += errores.length;
}

const conEntrada = new Set(articulos.map((a) => a.cuerpo));
for (const f of fs.readdirSync(path.join(process.cwd(), "src", "content", "articulos"))) {
  if (!f.endsWith(".md") || conEntrada.has(f.slice(0, -3))) continue;
  console.log(`✗ ${f}\n    error: no tiene entrada en blog-auto.json ni en blog.ts, así que no se publica`);
  fallas += 1;
}

if (fallas > 0) {
  console.error(`\n${fallas} error(es) en el blog.`);
  process.exit(1);
}
console.log(`\nBlog OK: ${articulosPublicables.length} notas.`);
