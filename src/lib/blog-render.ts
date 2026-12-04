import fs from "node:fs";
import path from "node:path";
import { Marked } from "marked";
import { capturas } from "@/content/capturas";
import { fotos } from "@/content/fotos";

/**
 * Renderiza el cuerpo de una nota (Markdown del repo) a HTML, en build.
 *
 * Una imagen se escribe como `![alt](/app/tel-qr.webp)` y sale como <figure>
 * con tamaño reservado (sin salto de layout), carga diferida y un epígrafe que
 * dice qué es: las capturas son de la app con un comercio de demostración y
 * las fotos son ilustrativas (AGENTS.md §4 y §5). El epígrafe lo pone el
 * sitio, no el agente, para que nunca se omita.
 */

/** Tamaños reales de los archivos (los generan scripts/capturas-web.mjs en la app y content/fotos.ts). */
export function dimensiones(src: string): { w: number; h: number } {
  if (src.startsWith("/fotos/")) return { w: 960, h: 1280 };
  if (/\/(tel-|rubro-)[^/]*\.webp$/.test(src)) return { w: 780, h: 1648 };
  if (/-m\.webp$/.test(src)) return { w: 780, h: 1120 };
  return { w: 2240, h: 1600 };
}

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Qué es la imagen, para el epígrafe y para no confundirla con un cliente real. */
export function epigrafe(src: string): string {
  if (src.startsWith("/fotos/")) return "Imagen ilustrativa.";
  if (src.startsWith("/app/")) return "Captura de la app de FlashTag con un comercio de demostración.";
  return "";
}

/** Las imágenes que una nota puede usar: capturas de la app y fotos ilustrativas del sitio. */
export const imagenesPermitidas: Record<string, { src: string; alt: string }> = {
  ...Object.fromEntries(Object.entries(capturas).map(([id, alt]) => [id, { src: `/app/${id}.webp`, alt }])),
  ...Object.fromEntries(Object.entries(fotos).map(([id, f]) => [`foto-${id}`, f])),
};

const marked = new Marked({
  gfm: true,
  renderer: {
    image({ href, text }) {
      const { w, h } = dimensiones(href);
      const vertical = h > w;
      const cap = epigrafe(href);
      return `<figure class="${vertical ? "figura-vertical" : "figura-ancha"}"><img src="${esc(href)}" alt="${esc(text)}" width="${w}" height="${h}" loading="lazy" decoding="async" />${
        cap ? `<figcaption>${cap}</figcaption>` : ""
      }</figure>`;
    },
  },
});

export function renderizarCuerpo(md: string): string {
  /* Una imagen sola en su línea queda envuelta en <p>: <figure> dentro de <p> es HTML inválido. */
  return (marked.parse(md, { async: false }) as string).replace(/<p>(<figure[\s\S]*?<\/figure>)<\/p>/g, "$1");
}

export function leerMarkdown(archivo: string): string {
  return fs.readFileSync(path.join(process.cwd(), "src", "content", "articulos", `${archivo}.md`), "utf-8");
}

/** Cantidad de palabras, para el schema y la validación. */
export const contarPalabras = (md: string) => (md.match(/[\p{L}\p{N}]+/gu) ?? []).length;
