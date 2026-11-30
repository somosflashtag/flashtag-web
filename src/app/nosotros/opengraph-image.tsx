import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Nosotros";

export default function Image() {
  return ogImage({
    eyebrow: "FlashTag · Nosotros",
    title: "Construimos el puente entre el comercio físico y el mundo digital.",
  });
}
