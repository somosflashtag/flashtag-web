import { mencionesPublicables } from "@/content/prensa";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Prensa de FlashTag";

export default function Image() {
  return ogImage({
    eyebrow: "FlashTag · Prensa",
    title: mencionesPublicables.length > 0 ? "FlashTag en los medios." : "Sala de prensa de FlashTag.",
  });
}
