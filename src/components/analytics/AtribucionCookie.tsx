"use client";

import { useEffect } from "react";

/**
 * Guarda de qué anuncio llegó el visitante, para que la app (my.flashtag.tech)
 * sepa de dónde viene cada empresa que se registra sin pedirle nada al usuario.
 *
 * Escribe la cookie `ft_attr` en el dominio `.flashtag.tech` (la leen el
 * formulario de /register y el callback de la app, que son otro subdominio), 90
 * días. NO depende de GTM: GTM carga recién en la primera interacción (ver
 * GoogleTagManager.tsx) y quien rebota antes se perdería.
 *
 * Reglas (el contrato con la app está en flashtag-app/lib/atribucion.ts; los
 * nombres de las claves son los mismos que los de la URL):
 *  · Sólo se escribe si la visita trae una fuente de pago: utm_source o un click
 *    id (gclid, gbraid, wbraid, fbclid, ttclid). Una visita orgánica no pisa ni
 *    crea nada.
 *  · utm_*, landing, referrer y fecha son first-touch: la primera visita de pago
 *    gana y las siguientes no la pisan.
 *  · Los click ids se refrescan con el último de cada plataforma (así a cada una
 *    se le puede devolver su conversión) y _fbp/_fbc/_ttp, que los píxeles crean
 *    después, se completan cuando aparecen.
 *
 * Pesa poco y corre después de hidratar: no toca el LCP (piso de Lighthouse 95).
 */

const COOKIE = "ft_attr";
const DIAS = 90;
const MAX = 200;
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_matchtype"] as const;
const CLICK_IDS = ["gclid", "gbraid", "wbraid", "fbclid", "ttclid"] as const;
const PIXEL = ["_fbp", "_fbc", "_ttp"] as const;

type Attr = Record<string, string>;

function leerCookie(nombre: string): string {
  const m = document.cookie.match(new RegExp(`(?:^|; )${nombre}=([^;]*)`));
  return m ? m[1] : "";
}

function leerAtribucion(): Attr {
  try {
    const v = JSON.parse(decodeURIComponent(leerCookie(COOKIE)));
    return v && typeof v === "object" ? (v as Attr) : {};
  } catch {
    return {};
  }
}

function escribir(attr: Attr) {
  const host = location.hostname;
  const dominio = /(^|\.)flashtag\.tech$/.test(host) ? "; domain=.flashtag.tech" : "";
  const seguro = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(attr))}; path=/; max-age=${DIAS * 86400}; SameSite=Lax${dominio}${seguro}`;
}

export function AtribucionCookie() {
  useEffect(() => {
    try {
      const url = new URLSearchParams(location.search);
      const nuevo: Attr = {};
      for (const k of [...UTM, ...CLICK_IDS]) {
        const v = url.get(k)?.trim().slice(0, MAX);
        if (v) nuevo[k] = v;
      }
      const traeToque = Boolean(nuevo.utm_source || CLICK_IDS.some((k) => nuevo[k]));

      const actual = leerAtribucion();
      const teniaToque = Boolean(actual.utm_source || CLICK_IDS.some((k) => actual[k]));
      if (!traeToque && !teniaToque) return;

      const resultado: Attr = { ...actual };
      if (traeToque) {
        if (!teniaToque) {
          // Primer toque de pago: se guarda todo, incluido de dónde y cuándo.
          for (const k of UTM) delete resultado[k];
          Object.assign(resultado, nuevo);
          resultado.landing = location.pathname.slice(0, MAX);
          try {
            if (document.referrer) {
              const r = new URL(document.referrer);
              if (r.hostname !== location.hostname) resultado.referrer = (r.origin + r.pathname).slice(0, MAX);
            }
          } catch { /* referrer inválido: se omite */ }
          resultado.ts = String(Date.now());
        } else {
          // Ya había un toque: los utm no se pisan, los click ids se refrescan.
          for (const k of CLICK_IDS) if (nuevo[k]) resultado[k] = nuevo[k];
        }
      }
      for (const k of PIXEL) {
        const v = decodeURIComponent(leerCookie(k)).slice(0, MAX);
        if (v) resultado[k] = v;
      }

      if (JSON.stringify(resultado) !== JSON.stringify(actual)) escribir(resultado);
    } catch {
      /* sin cookies o sin acceso: la medición nunca rompe la página */
    }
  }, []);

  return null;
}
