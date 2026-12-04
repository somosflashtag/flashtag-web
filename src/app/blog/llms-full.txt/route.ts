import { articulosPublicables } from "@/content/blog";
import { articuloMarkdown } from "@/lib/blog-md";
import { site } from "@/lib/site";

/** Todo el blog en un solo archivo de Markdown (llmstxt.org), para asistentes y agentes. */
export function GET() {
  const cuerpo = [
    `# Blog de ${site.name}`,
    "",
    `> Guías de marketing para comercios locales en Argentina: QR dinámicos, reseñas de Google, Link Pages, fidelidad y más, por rubro. Índice: ${site.domain}/blog`,
    "",
    ...articulosPublicables.flatMap((a) => [articuloMarkdown(a), "---", ""]),
  ].join("\n");
  return new Response(cuerpo, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
