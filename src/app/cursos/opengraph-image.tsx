import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Cursos de marketing digital";

export default function Image() {
  return ogImage({
    eyebrow: "FlashTag · Cursos",
    title: "Aprendé a hacer crecer tu negocio.",
  });
}
