import { ogContentType, ogImage, ogSize } from "@/lib/og";
import { paginasRubro } from "@/content/rubros";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "FlashTag para tu rubro";

export function generateStaticParams() {
  return paginasRubro.map((r) => ({ slug: r.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = paginasRubro.find((x) => x.slug === slug);
  return ogImage({
    eyebrow: "FlashTag · Para tu rubro",
    kicker: r?.nav,
    title: r ? `${r.titular} ${r.destacado}` : "FlashTag",
  });
}
