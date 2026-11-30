import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Cómo funciona FlashTag";

export default function Image() {
  return ogImage({
    eyebrow: "FlashTag · Cómo funciona",
    title: "Así de simple es empezar.",
  });
}
