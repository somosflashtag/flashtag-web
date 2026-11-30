import { CapturaPanel, CapturaTelefono } from "./Captura";
import type { CapturaId } from "@/content/capturas";

/**
 * PANTALLAS DEL PANEL Y TELÉFONOS DE RUBRO — capturas reales.
 *
 * Hasta el 30/11/2026 eran maquetas dibujadas en código. Ahora cada pantalla
 * es una captura de my.flashtag.tech con el comercio de demostración (Café
 * Rivas, ficticio), y el ejemplo de cada rubro es una Link Page real de un
 * comercio inventado. Las imágenes salen de `scripts/capturas-web.mjs` en
 * flashtag-app (ver `Captura.tsx`).
 *
 * Se conservan los nombres `pantallasPilares` y `telefonosRubro`: son las
 * claves que usan `home.ts`, `features.ts` y `rubros.ts`.
 */

const pantalla = (id: CapturaId) =>
  function Pantalla() {
    return <CapturaPanel id={id} />;
  };

export const pantallasPilares: Record<string, () => React.JSX.Element> = {
  ficha: pantalla("ficha"),
  maps: pantalla("maps"),
  proteccion: pantalla("proteccion"),
  competidores: pantalla("competidores"),
  ia: pantalla("ia"),
  filtro: pantalla("filtro"),
  sentimiento: pantalla("sentimiento"),
  equipo: pantalla("equipo"),
  qr: pantalla("qr"),
  linkpage: pantalla("linkpage"),
  ruleta: pantalla("ruleta"),
  flashcard: pantalla("flashcard"),
  club: pantalla("club"),
  caja: pantalla("caja"),
  cumple: pantalla("cumple"),
  riesgo: pantalla("riesgo"),
  metricas: pantalla("metricas"),
  pixeles: pantalla("pixeles"),
  valor: pantalla("valor"),
  sucursales: pantalla("sucursales"),
};

/* ================================================================
   RUBROS — el teléfono de ejemplo de cada /para/<slug>
   Comercios inventados: ninguno se parece a un cliente real.
   ================================================================ */

const telefono = (id: CapturaId) =>
  function TelefonoRubro() {
    return (
      <div className="w-[250px] rounded-[34px] bg-ink p-2.5 shadow-[var(--shadow-device)] transition-transform duration-500 ease-[var(--ease-ft)] group-hover:-translate-y-1.5 group-hover:-rotate-2">
        <div className="aspect-[780/1648] overflow-hidden rounded-[26px] bg-paper">
          <CapturaTelefono id={id} sizes="230px" />
        </div>
      </div>
    );
  };

export const telefonosRubro: Record<string, () => React.JSX.Element> = {
  gastronomia: telefono("rubro-gastronomia"),
  automotriz: telefono("rubro-automotriz"),
  hoteleria: telefono("rubro-hoteleria"),
  retail: telefono("rubro-retail"),
  servicios: telefono("rubro-servicios"),
  agencias: telefono("rubro-agencias"),
};

/* ================================================================
   Fondo del simulador de Maps (`home/SimuladorMaps`): es un juego
   interactivo dibujado, no una pantalla de la app.
   ================================================================ */

/** Fondo de mapa dibujado con tokens: calles, una avenida y el río. */
export function FondoMapa() {
  return (
    <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
      <rect width="100" height="100" fill="var(--color-paper)" />
      <path d="M72 0 Q78 22 100 30 L100 0 Z" fill="var(--color-teal)" opacity="0.12" />
      <g stroke="var(--color-line)" strokeWidth="0.35">
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 7.5 + 3} x2="100" y2={i * 7.5 - 4} />
        ))}
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 7.5 + 2} y1="0" x2={i * 7.5 - 6} y2="100" />
        ))}
      </g>
      <path d="M0 62 Q40 52 100 70" stroke="var(--color-line)" strokeWidth="1.4" fill="none" />
      <path d="M30 0 Q38 50 26 100" stroke="var(--color-line)" strokeWidth="1.1" fill="none" />
    </svg>
  );
}
