import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Prensa de FlashTag";

export default function Image() {
  return ogImage({
    eyebrow: "FlashTag · Prensa",
    title: "FlashTag en los medios.",
  });
}
