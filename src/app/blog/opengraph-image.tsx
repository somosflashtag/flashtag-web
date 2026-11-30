import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Blog de FlashTag";

export default function Image() {
  return ogImage({
    eyebrow: "FlashTag · Blog",
    title: "Aprendé a crecer tu local.",
  });
}
