import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Activá tu FlashTag";

export default function Image() {
  return ogImage({
    eyebrow: "FlashTag · Activación",
    title: "Activá tu cartel, tarjeta o sticker",
  });
}
