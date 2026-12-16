import { ogContentType, ogImage, ogSize } from "@/lib/og";
import { rubrosConNotas } from "@/content/blog";
import { paginasRubro } from "@/content/rubros";

/* 16/12/2026: el índice de guías por rubro se compartía sin imagen (era la única
   URL del sitemap sin `og:image`). */
export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Guías de marketing de FlashTag para tu rubro";

export function generateStaticParams() {
  return rubrosConNotas.map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = paginasRubro.find((x) => x.slug === slug);
  return ogImage({
    eyebrow: "FlashTag · Blog",
    kicker: r?.resumen,
    title: r ? `Guías de marketing para ${r.nav.toLowerCase()}` : "Guías de marketing para tu local",
    ...(r && { pie: r.claves.join(" · ") }),
  });
}
