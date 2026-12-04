/**
 * IndexNow: le avisa a Bing (y a los buscadores que lo adoptan) que una URL es
 * nueva o cambió, en vez de esperar a que pasen a rastrear. Bing alimenta a
 * Copilot y a la búsqueda de ChatGPT, así que una nota nueva llega antes.
 * Google no usa IndexNow: a Google se lo avisa el sitemap.
 *
 *   npx tsx scripts/blog/indexnow.ts /blog/mi-nota /blog/rubro/retail
 *   npx tsx scripts/blog/indexnow.ts --todo        # todas las notas y hubs
 *
 * La clave es el nombre de public/<clave>.txt (el archivo contiene la misma
 * clave): es pública por diseño, así Bing comprueba que el sitio es nuestro.
 */
import fs from "node:fs";
import path from "node:path";
import { articulosPublicables, rubrosConNotas } from "@/content/blog";
import { site } from "@/lib/site";

async function main() {
  const publico = path.join(process.cwd(), "public");
  const archivo = fs.readdirSync(publico).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
  if (!archivo) {
    console.error("No hay public/<clave>.txt de IndexNow.");
    process.exit(1);
  }
  const key = archivo.replace(".txt", "");

  const args = process.argv.slice(2);
  const rutas = args.includes("--todo") ? ["/blog", ...articulosPublicables.map((a) => `/blog/${a.slug}`), ...rubrosConNotas.map((r) => `/blog/rubro/${r}`)] : args;
  if (rutas.length === 0) {
    console.log("IndexNow: nada que avisar.");
    process.exit(0);
  }

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(site.domain).host, key, keyLocation: `${site.domain}/${archivo}`, urlList: rutas.map((r) => `${site.domain}${r}`) }),
  });
  /* 200 y 202 son éxito: 202 = recibido, se valida la clave después. */
  console.log(`IndexNow ${res.status}: ${rutas.length} URL(s).`);
  if (res.status >= 400) process.exit(1);
}

void main();
