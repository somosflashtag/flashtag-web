import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Precios y planes de FlashTag";

export default function Image() {
  return ogImage({
    eyebrow: "FlashTag · Precios",
    title: "Elegí cómo querés arrancar",
  });
}
