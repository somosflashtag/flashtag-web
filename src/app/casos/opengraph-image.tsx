import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Casos de comercios con FlashTag";

export default function Image() {
  return ogImage({
    eyebrow: "FlashTag · Casos",
    title: "Locales que crecen con FlashTag.",
  });
}
