"use client";

import { useCallback, useState } from "react";

type Panel = typeof import("./panel");

let cache: Panel | null = null;

/**
 * Las maquetas de `panel.tsx` para los componentes con pestañas de la home
 * (`Pilares`, `RubrosTabs`). El server manda renderizada solo la pantalla
 * que se ve al cargar; el resto llega como un chunk de JS la primera vez que
 * el visitante se acerca a las pestañas (`cargar`). Mandarlas todas en el
 * HTML inflaba el payload de la home y frenaba el celular al cargar.
 */
export function usePanel() {
  const [panel, setPanel] = useState<Panel | null>(cache);
  const cargar = useCallback(() => {
    if (cache) return setPanel(() => cache);
    import("./panel").then((m) => {
      cache = m;
      setPanel(() => m);
    });
  }, []);
  return { panel, cargar };
}
