import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Términos y Condiciones de FlashTag";

export default function Image() {
  return ogImage({
    eyebrow: "FlashTag · Legales",
    title: "Términos y Condiciones",
  });
}
