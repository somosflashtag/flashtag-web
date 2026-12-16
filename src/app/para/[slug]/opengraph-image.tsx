import { ogContentType, ogImage, ogSize } from "@/lib/og";
import { paginasRubro } from "@/content/rubros";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "FlashTag para tu rubro: reseñas, fidelidad, reservas y QR dinámicos";

export function generateStaticParams() {
  return paginasRubro.map((r) => ({ slug: r.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = paginasRubro.find((x) => x.slug === slug);
  if (!r) return ogImage({ eyebrow: "FlashTag · Para tu rubro", title: "FlashTag" });
  /* Tarjeta propia de cada rubro (16/12/2026): a quién le habla, el titular del
     hero con su parte dorada y, al pie, las tres claves del rubro en vez de la
     línea genérica del sitio. */
  return ogImage({
    eyebrow: `FlashTag · Para ${r.nav.toLowerCase()}`,
    kicker: r.resumen,
    title: r.titular,
    destacado: r.destacado,
    pie: r.claves.join(" · "),
  });
}
