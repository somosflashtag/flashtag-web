"use client";

import { useEffect } from "react";

const GTM_ID = "GTM-58KGD6L2";

/** Si el visitante no interactúa, GTM carga igual pasado este tiempo. */
const RESPALDO_MS = 8000;
const EVENTOS = ["pointerdown", "keydown", "scroll", "touchstart"] as const;

/**
 * GTM se carga recién en la primera interacción (o a los 8 s): cargarlo con
 * la página retrasa el LCP y bloquea el hilo principal en celular.
 * Costo asumido: quien se va antes de interactuar o de esperar el respaldo
 * no queda en GA4 / Meta Pixel / lo que cuelgue de GTM.
 */
export function GoogleTagManager() {
  useEffect(() => {
    const w = window as unknown as Record<string, unknown[]>;
    if (document.getElementById("gtm-script")) return;
    let cargado = false;

    const cargar = () => {
      if (cargado) return;
      cargado = true;
      EVENTOS.forEach((e) => window.removeEventListener(e, cargar));
      clearTimeout(timer);
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      const j = document.createElement("script");
      j.id = "gtm-script";
      j.async = true;
      j.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
      document.head.appendChild(j);
    };

    const timer = setTimeout(cargar, RESPALDO_MS);
    EVENTOS.forEach((e) => window.addEventListener(e, cargar, { once: true, passive: true }));
    return () => {
      EVENTOS.forEach((e) => window.removeEventListener(e, cargar));
      clearTimeout(timer);
    };
  }, []);

  return null;
}

export function GoogleTagManagerNoscript() {
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
      />
    </noscript>
  );
}
