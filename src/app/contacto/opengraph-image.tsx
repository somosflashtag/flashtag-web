import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Contacto de FlashTag";

export default function Image() {
  return ogImage({
    eyebrow: "FlashTag · Contacto",
    title: "Hablemos.",
  });
}
