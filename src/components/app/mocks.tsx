import { CapturaTelefono } from "./Captura";
import type { CapturaId } from "@/content/capturas";

/**
 * PANTALLAS DE LA APP EN EL TELÉFONO — capturas reales.
 *
 * Hasta el 30/11/2026 eran maquetas dibujadas en código. Tomás pidió que el
 * sitio muestre la herramienta real: ahora cada id apunta a una captura de
 * my.flashtag.tech (ver `Captura.tsx` y `content/capturas.ts`). El nombre
 * `Mock` se conserva porque lo usan `features.ts` y varias páginas.
 *
 * El comercio que se ve ("Café Rivas") es ficticio: es demo, no prueba social.
 */

export type MockId =
  | "dashboard"
  | "qr"
  | "links"
  | "resenas"
  | "metricas"
  | "fidelidad"
  | "ruleta"
  | "pixeles"
  | "carta"
  | "flashcard"
  /* Segundos diseños: van detrás del primero en el hero de /producto */
  | "links2"
  | "ruleta2"
  | "flashcard2"
  | "fidelidad2";

const captura: Record<MockId, CapturaId> = {
  dashboard: "tel-inicio",
  qr: "tel-qr",
  links: "tel-links",
  resenas: "tel-resenas",
  metricas: "tel-metricas",
  fidelidad: "tel-fidelidad",
  ruleta: "tel-ruleta",
  pixeles: "tel-pixeles",
  carta: "tel-carta",
  flashcard: "tel-flashcard",
  links2: "tel-links-2",
  ruleta2: "tel-ruleta-2",
  flashcard2: "tel-flashcard-2",
  fidelidad2: "tel-fid-recompensas",
};

/** Va dentro de `PhoneFrame`: llena la pantalla del teléfono. */
export function Mock({ id, priority = false }: { id: MockId; priority?: boolean }) {
  return <CapturaTelefono id={captura[id]} priority={priority} />;
}
