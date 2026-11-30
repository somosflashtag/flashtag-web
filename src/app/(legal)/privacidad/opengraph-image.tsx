import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Política de Privacidad de FlashTag";

export default function Image() {
  return ogImage({
    eyebrow: "FlashTag · Legales",
    title: "Política de Privacidad",
  });
}
