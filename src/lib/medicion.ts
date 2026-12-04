/**
 * Medición del sitio: qué eventos salen a GA4, al Pixel de Meta y a TikTok, y
 * cómo se entregan si GTM todavía no cargó.
 *
 * ── La regla (04/12/2026) ───────────────────────────────────────────────────
 *
 * El sitio y la app (my.flashtag.tech) comparten UN contenedor de GTM, UN GA4 y
 * UN Pixel de Meta: estos. GTM trae sólo los tags BASE de cada plataforma (el
 * que la carga y cuenta la página vista). **Los eventos los manda el código,
 * desde acá.** Un tag de GA4, Meta o TikTok armado en GTM para estos mismos
 * eventos contaría doble.
 *
 * Los tres ids están también en flashtag-app (`lib/medicion-ids.ts`): si cambia
 * uno, cambia en los dos repos. El detalle completo, con la tabla de eventos de
 * los dos lados, está en flashtag-app/docs/producto/atribucion-y-conversiones.md.
 *
 * ── Qué se mide acá ─────────────────────────────────────────────────────────
 *
 *   Qué pasa                        GA4            Meta                 TikTok
 *   ─────────────────────────────   ────────────   ──────────────────   ───────────
 *   Clic en un botón a la app       cta_app        IrALaApp (propio)    ClickButton
 *   Clic a la tienda                cta_tienda     IrALaTienda (propio) ClickButton
 *   Clic a WhatsApp                 cta_whatsapp   Contact              Contact
 *   Clic en agendar una demo        cta_demo       Schedule             Contact
 *   Ve precios/producto/rubro/caso  (página vista) ViewContent          ViewContent
 *
 * Los clics llevan `zona` (hero, header, cierre, sticky, precios, footer…), el
 * texto del botón y la URL. El registro y el pago los mide la app.
 */

/** Contenedor de Google Tag Manager, el mismo en el sitio y en la app. */
export const GTM_ID = "GTM-58KGD6L2";
/** Propiedad de GA4. Los eventos salen con `send_to` a este id: sin él no llegan al GA4 que carga GTM. */
export const GA4_ID = "G-0T6PJ4DZ1T";

type Params = Record<string, string | number | boolean>;

/**
 * Un evento ya resuelto por destino. Las claves son cortas porque viaja en una
 * cookie: `g` GA4, `m` Meta (el 3º en 1 = evento propio, `trackCustom`),
 * `k` TikTok, `u` la página donde pasó, `t` cuándo (epoch ms).
 * El contrato con la app está en flashtag-app/lib/medir-cola.ts
 * (`leerPendientesDeLaWeb`).
 */
export interface Envio {
  g?: [string, Params];
  m?: [string, Params] | [string, Params, 1];
  k?: [string, Params];
  u?: string;
  t?: number;
}

// ── Lógica pura ─────────────────────────────────────────────────────────────

export type Destino = "app" | "tienda" | "whatsapp" | "demo";

/** A dónde lleva un enlace, si es uno de los que se miden. */
export function destinoDe(href: string): Destino | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  if (host === "my.flashtag.tech") {
    // El mapa de comercios y la ayuda viven en la app pero no son "ir a probarla".
    return /^\/(login|register)?\/?$/.test(url.pathname) ? "app" : null;
  }
  if (host === "shop.flashtag.tech") return "tienda";
  if (host === "wa.me" || host === "api.whatsapp.com") return "whatsapp";
  if (host === "calendar.app.google" || host === "calendly.com") return "demo";
  return null;
}

export function envioDeClic(destino: Destino, zona: string, texto: string, href: string): Envio {
  const ga: Params = { zona, texto: texto.slice(0, 60), link_url: href.slice(0, 200) };
  switch (destino) {
    case "app":
      return { g: ["cta_app", ga], m: ["IrALaApp", { zona }, 1], k: ["ClickButton", { content_name: "app", zona }] };
    case "tienda":
      return { g: ["cta_tienda", ga], m: ["IrALaTienda", { zona }, 1], k: ["ClickButton", { content_name: "tienda", zona }] };
    case "whatsapp":
      return { g: ["cta_whatsapp", ga], m: ["Contact", { content_name: "whatsapp", zona }], k: ["Contact", { content_name: "whatsapp", zona }] };
    case "demo":
      return { g: ["cta_demo", ga], m: ["Schedule", { content_name: "demo", zona }], k: ["Contact", { content_name: "demo", zona }] };
  }
}

/** Qué contenido es una página, para `ViewContent`. `null` si no es una de las que arman público. */
export function contenidoDe(pathname: string): { tipo: string; nombre: string } | null {
  const partes = pathname.split("/").filter(Boolean);
  if (partes[0] === "precios" && partes.length === 1) return { tipo: "precios", nombre: "precios" };
  const tipos: Record<string, string> = { producto: "producto", para: "rubro", casos: "caso" };
  const tipo = tipos[partes[0]];
  if (tipo && partes.length === 2) return { tipo, nombre: partes[1].slice(0, 60) };
  return null;
}

export function envioDeContenido(c: { tipo: string; nombre: string }): Envio {
  return {
    m: ["ViewContent", { content_name: c.nombre, content_category: c.tipo }],
    k: ["ViewContent", { content_id: c.nombre, content_type: "product", content_name: c.nombre, content_category: c.tipo }],
  };
}

// ── Cola en la cookie ───────────────────────────────────────────────────────

/**
 * GTM carga recién en la primera interacción o a los 8 s (GoogleTagManager.tsx).
 * El clic en «Probá la app gratis» de quien llega de un anuncio y no scrollea
 * ES esa primera interacción: la página se va antes de que GTM termine de
 * cargar. Por eso los clics que no se pueden entregar quedan en esta cookie
 * (`.flashtag.tech`, 30 minutos) y los manda la primera página que cargue GTM,
 * sea del sitio o de la app.
 */
export const COOKIE_PENDIENTES = "ft_pend";
const VIDA_MS = 30 * 60_000;
const MAX_PENDIENTES = 6;
/** Una cookie no puede pasar de ~4 KB: si no entra, se van los más viejos. */
const MAX_BYTES = 3000;

/** Lee la lista de la cookie. Nunca tira: una cookie rota es una lista vacía. */
export function leerPendientes(cookie: string, ahoraMs = Date.now()): Envio[] {
  try {
    const m = cookie.match(new RegExp(`(?:^|; )${COOKIE_PENDIENTES}=([^;]*)`));
    if (!m?.[1]) return [];
    const lista: unknown = JSON.parse(decodeURIComponent(m[1]));
    if (!Array.isArray(lista)) return [];
    return (lista as Envio[]).filter((e) => e && typeof e === "object" && typeof e.t === "number" && ahoraMs - e.t <= VIDA_MS);
  } catch {
    return [];
  }
}

/** El valor de la cookie con un evento más: a lo sumo 6 y sin pasarse de tamaño. */
export function valorConUnoMas(actuales: Envio[], nuevo: Envio): string {
  const lista = [...actuales, nuevo].slice(-MAX_PENDIENTES);
  let valor = encodeURIComponent(JSON.stringify(lista));
  while (valor.length > MAX_BYTES && lista.length > 1) {
    lista.shift();
    valor = encodeURIComponent(JSON.stringify(lista));
  }
  return valor.length > MAX_BYTES ? "" : valor;
}

// ── Navegador ───────────────────────────────────────────────────────────────

type Ventana = Window & {
  dataLayer?: unknown[];
  fbq?: (...args: unknown[]) => void;
  ttq?: { track?: (...args: unknown[]) => void };
};

/** GTM cargó y sus tags ya definieron `fbq` y, si está, `ttq`. Hasta entonces todo espera. */
let listo = false;
/** Lo que espera en memoria (contenido visto): se va con la página, igual que su página vista. */
const enMemoria: Envio[] = [];

function escribirCookie(valor: string) {
  const dominio = /(^|\.)flashtag\.tech$/.test(location.hostname) ? "; domain=.flashtag.tech" : "";
  const seguro = location.protocol === "https:" ? "; Secure" : "";
  const vida = valor ? Math.round(VIDA_MS / 1000) : 0;
  document.cookie = `${COOKIE_PENDIENTES}=${valor}; path=/; max-age=${vida}; SameSite=Lax${dominio}${seguro}`;
}

function entregar(e: Envio) {
  const w = window as Ventana;
  if (e.g) {
    const dl = (w.dataLayer = w.dataLayer || []);
    const params: Params = { ...e.g[1], send_to: GA4_ID };
    // Un evento que quedó de otra página se anota en la página donde pasó.
    if (e.u && e.u !== location.href) params.page_location = e.u;
    // gtag sólo entiende el objeto `arguments`, no un array.
    const gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      dl.push(arguments);
    } as (...a: unknown[]) => void;
    gtag("event", e.g[0], params);
  }
  if (e.m && typeof w.fbq === "function") w.fbq(e.m[2] === 1 ? "trackCustom" : "track", e.m[0], e.m[1]);
  if (e.k && typeof w.ttq?.track === "function") w.ttq.track(e.k[0], e.k[1]);
}

/**
 * Mide un evento. Si GTM ya cargó, sale en el acto. Si no:
 *  · `persistir` (los clics, que suelen irse de la página): a la cookie.
 *  · sin `persistir` (contenido visto): espera en memoria a que cargue GTM.
 * Nunca tira: medir no rompe la página.
 */
export function medir(envio: Envio, persistir = false): void {
  try {
    if (listo) return entregar(envio);
    if (!persistir) {
      if (enMemoria.length < 20) enMemoria.push(envio);
      return;
    }
    const valor = valorConUnoMas(leerPendientes(document.cookie), { ...envio, u: location.href.slice(0, 300), t: Date.now() });
    if (valor) escribirCookie(valor);
  } catch {
    /* sin cookies o sin acceso */
  }
}

/**
 * La llama GoogleTagManager.tsx cuando el script de GTM terminó de bajar. Espera
 * a que los tags del contenedor definan `fbq` (un instante; si a los 3 s no
 * apareció, el contenedor no lo trae) y entrega lo que estaba esperando: lo de
 * la cookie —de esta página o de una anterior— y lo de memoria.
 */
export function alCargarGtm(): void {
  let vueltas = 0;
  const reloj = setInterval(() => {
    vueltas++;
    const hayMeta = typeof (window as Ventana).fbq === "function";
    if (!(hayMeta && vueltas >= 3) && vueltas < 10) return;
    clearInterval(reloj);
    listo = true;
    try {
      const pendientes = leerPendientes(document.cookie);
      if (pendientes.length) escribirCookie("");
      for (const e of [...pendientes, ...enMemoria.splice(0)]) entregar(e);
    } catch {
      /* sin cookies o sin acceso */
    }
  }, 300);
}
