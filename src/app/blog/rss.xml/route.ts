import { articulosPublicables } from "@/content/blog";
import { site } from "@/lib/site";

const xml = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Feed RSS del blog: lo leen los lectores de feeds, los agregadores y varios crawlers de IA. */
export function GET() {
  const items = articulosPublicables.map((a) => {
    const url = `${site.domain}/blog/${a.slug}`;
    return `<item><title>${xml(a.titulo)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${new Date(a.fecha).toUTCString()}</pubDate><category>${xml(a.categoria)}</category><description>${xml(a.resumen ?? a.bajada)}</description></item>`;
  });
  const feed = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Blog de ${site.name}</title><link>${site.domain}/blog</link><description>Guías de marketing para comercios locales en Argentina.</description><language>es-AR</language>${items.join("")}</channel></rss>`;
  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
