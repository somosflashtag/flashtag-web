"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { contenidoDe, destinoDe, envioDeClic, envioDeContenido, medir } from "@/lib/medicion";

/**
 * Los eventos del sitio (04/12/2026), montado una vez en `layout.tsx`:
 *
 *  · **Clics** en cualquier enlace que lleve a la app, a la tienda, a WhatsApp
 *    o a agendar una demo. Un solo listener en el documento: no hay que acordarse
 *    de medir cada botón nuevo, alcanza con que el enlace vaya a uno de esos
 *    destinos (`destinoDe`, lib/medicion.ts).
 *  · **Contenido visto** en precios, productos, rubros y casos, para armar
 *    públicos de remarketing en Meta y TikTok.
 *
 * De qué bloque salió el clic lo dice `data-zona` en un ancestro (lo ponen
 * `Cierre`, `StickyCTA`, el menú del celular y cada tarjeta de `Pricing`, que
 * además dice el plan: `precios-starter`); sin eso, `hero`
 * (los heros ya llevan `data-hero`), `header`, `footer` o `contenido`. Un
 * bloque nuevo con CTA propio lleva su `data-zona`.
 *
 * Pesa poco y corre después de hidratar: no toca el LCP (piso de Lighthouse 95).
 */
export function Medicion() {
  const pathname = usePathname();

  useEffect(() => {
    const alClic = (ev: MouseEvent) => {
      const a = (ev.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const destino = destinoDe(a.href);
      if (!destino) return;
      const marcada = (a.closest("[data-zona]") as HTMLElement | null)?.dataset.zona;
      const zona =
        marcada ??
        (a.closest("[data-hero]") ? "hero" : a.closest("header") ? "header" : a.closest("footer") ? "footer" : "contenido");
      const texto = (a.textContent || a.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim();
      medir(envioDeClic(destino, zona, texto, a.href), true);
    };
    // En captura: se mide aunque otro handler frene la propagación.
    document.addEventListener("click", alClic, { capture: true });
    return () => document.removeEventListener("click", alClic, { capture: true });
  }, []);

  useEffect(() => {
    const contenido = contenidoDe(pathname);
    if (contenido) medir(envioDeContenido(contenido));
  }, [pathname]);

  return null;
}
