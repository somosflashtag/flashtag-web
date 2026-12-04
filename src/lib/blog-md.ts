import type { Articulo } from "@/content/blog";
import { firma } from "@/content/blog-autores";
import { featurePorSlug } from "@/content/features";
import { paginasRubro } from "@/content/rubros";
import { leerMarkdown } from "@/lib/blog-render";
import { site } from "@/lib/site";

/** Enlaces y imágenes relativos pasan a absolutos: un asistente que lee el .md no tiene dónde resolverlos. */
const absolutos = (md: string) => md.replace(/\]\((\/[^)]*)\)/g, (_, ruta) => `](${site.domain}${ruta})`);

/**
 * Una nota como Markdown puro, para asistentes y agentes: lo mismo que ve el
 * lector (respuesta corta, cuerpo, preguntas frecuentes y a dónde seguir), sin
 * el diseño. Lo sirven /blog/md/<slug> y /blog/llms-full.txt.
 */
export function articuloMarkdown(a: Articulo): string {
  const funciones = (a.features ?? []).flatMap((s) => featurePorSlug(s) ?? []);
  const rubros = (a.rubros ?? []).flatMap((s) => paginasRubro.find((r) => r.slug === s) ?? []);
  const partes = [
    `# ${a.titulo}`,
    "",
    `Publicado el ${a.fecha}${a.actualizado && a.actualizado !== a.fecha ? ` · Actualizado el ${a.actualizado}` : ""} · ${a.categoria} · Por ${firma(a.autor)}`,
    `URL: ${site.domain}/blog/${a.slug}`,
    "",
    ...(a.resumen ? [`> **Respuesta corta:** ${a.resumen}`, ""] : []),
    absolutos(leerMarkdown(a.cuerpo ?? a.slug)).trim(),
  ];
  if (a.faqs?.length) {
    partes.push("", "## Preguntas frecuentes", "");
    for (const f of a.faqs) partes.push(`### ${f.pregunta}`, "", f.respuesta, "");
  }
  const sigue = [
    ...funciones.map((f) => `- [${f.nombre}](${site.domain}/producto/${f.slug}): ${f.corto}. Desde el plan ${f.desde}.`),
    ...rubros.map((r) => `- [FlashTag para ${r.nav.toLowerCase()}](${site.domain}/para/${r.slug}): ${r.resumen}`),
    ...(a.ayuda ?? []).map((g) => `- [${g.titulo}](${g.url}): guía paso a paso en el Centro de ayuda.`),
    `- [Tienda de FlashTag](${site.urls.shop}): carteles, stickers y tarjetas con QR y NFC.`,
  ];
  partes.push("", "## Para llevarlo a tu local", "", ...sigue);
  return `${partes.join("\n").trim()}\n`;
}
