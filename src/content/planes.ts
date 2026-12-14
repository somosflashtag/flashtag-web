/**
 * PLANES — fuente única de verdad de precios (brief 1.4).
 * Cualquier página que muestre precios lee de acá. Sin excepciones.
 */

import { site } from "@/lib/site";

export type Feature = { label: string; incluido: boolean; nota?: string };

export type Ciclo = "mensual" | "anual";

export type Plan = {
  id: "free" | "starter" | "full" | "evolution";
  nombre: string;
  paraQuien: string;
  precioMensual: number;
  /** Precio publicado en pesos, por mes. Se paga con Mercado Pago. */
  precioARS: number;
  precioAnualPorMes: number | null;
  totalAnual: number | null;
  /** Total anual publicado en pesos. */
  totalAnualARS: number | null;
  destacado: boolean;
  cta: { label: string; href: string };
  features: Feature[];
};

export const DESCUENTO_ANUAL = 0.15;

/**
 * Hasta cuántas sucursales conectadas a Google llega el plan más grande: de ahí para
 * arriba, el plan es a medida. Se lee de la fila de features del último
 * plan; si la fila cambia de forma y no hay número, queda `null` y el copy
 * va sin cifra. Lo usan /precios (titular) y el FAQ.
 */
export function topeCuentas(): string | null {
  const mayor = planes[planes.length - 1];
  // ~~/cuentas? de Google Business/~~ @deprecated 2026-12-01: la fila se llama "sucursales conectadas a Google".
  return mayor.features.map((f) => /(\d+(?:\.\d+)*) sucursal(?:es)? conectadas? a Google/.exec(f.label)?.[1]).find(Boolean) ?? null;
}

/**
 * Cómo se comunica el plan anual (pedido de Tomás, 27/11/2026): "2 meses
 * gratis" en vez de "−15%". Es el mismo texto que usa la app en Ajustes → Plan.
 * El total anual de Starter y Evolution es exactamente 10 meses; el de Full es
 * $1.500.000 contra $1.490.000 (10 × $149.000).
 */
export const BENEFICIO_ANUAL = "2 meses gratis";

export const planes: Plan[] = [
  {
    id: "free",
    nombre: "Free",
    paraQuien: "Clientes que compraron un cartel FlashTag",
    precioMensual: 0,
    precioARS: 0,
    precioAnualPorMes: 0,
    totalAnual: 0,
    totalAnualARS: 0,
    destacado: false,
    cta: { label: "Empezá gratis", href: "https://my.flashtag.tech/login" },
    features: [
      { label: "Productos asociados ilimitados", incluido: true },
      { label: "Hasta 3 QR dinámicos", incluido: true },
      { label: "1 Link Page", incluido: true },
      { label: "Métricas básicas", incluido: true, nota: "escaneos y clics de tus QR dinámicos" },
      { label: "Píxeles de Google y Meta", incluido: false },
      { label: "Exportación de métricas a CSV", incluido: false },
      // ~~"Cuentas de Google Business"~~ @deprecated 2026-12-01: Tomás pidió decir "sucursales conectadas a Google", como la app.
      { label: "Sucursales conectadas a Google", incluido: false },
      { label: "Reseñas con IA", incluido: false },
      // Con la compra de un producto FlashTag (29/09/2026): el que compró el
      // cartel ya pagó por usar la app con él. La app lo aplica igual
      // (puedeCrearConProducto en flashtag-app).
      { label: "Ruleta de premios", incluido: true, nota: "1 ruleta con la compra de tu producto FlashTag" },
      // FlashCards y carta digital (27/11/2026): los mismos topes que aplica la
      // app (PLAN_LIMITS.flashcards y el flag carta_digital, abierto desde Starter).
      { label: "1 FlashCard", incluido: true, nota: "tu tarjeta de presentación digital" },
      { label: "Menú o carta digital", incluido: false },
      { label: "Reservas online", incluido: false },
      { label: "Filtro de reseñas negativas", incluido: false },
      { label: "Programa de fidelidad", incluido: false },
      { label: "Asesoramiento en SEO local", incluido: false },
      { label: "Soporte por comunidad", incluido: true },
    ],
  },
  {
    id: "starter",
    nombre: "Starter",
    paraQuien: "El local que invierte en publicidad y quiere saber si le rinde",
    precioMensual: 49,
    precioARS: 75000,
    precioAnualPorMes: 42,
    totalAnual: 499,
    totalAnualARS: 750000,
    destacado: false,
    cta: { label: "Pagar plan Starter", href: "https://my.flashtag.tech/login" },
    features: [
      { label: "Productos asociados ilimitados", incluido: true },
      { label: "Hasta 20 QR dinámicos", incluido: true },
      { label: "Hasta 5 Link Pages", incluido: true },
      { label: "Métricas avanzadas de Google Business", incluido: true },
      { label: "Píxeles de Google y Meta", incluido: true },
      { label: "Exportación de métricas a CSV", incluido: true },
      { label: "1 sucursal conectada a Google", incluido: true },
      { label: "100 reseñas con IA por mes", incluido: true },
      { label: "Hasta 3 ruletas de premios", incluido: true },
      { label: "Hasta 10 FlashCards", incluido: true, nota: "una por vendedor" },
      { label: "Menú o carta digital", incluido: true },
      { label: "Reservas online", incluido: true, nota: "mesas, turnos y clases, con lista de espera" },
      { label: "Filtro de reseñas negativas", incluido: true, nota: "se activa en los carteles de tus sucursales" },
      { label: "Programa de fidelidad", incluido: true, nota: "hasta 250 miembros activos" },
      { label: "Asesoramiento en SEO local", incluido: true },
      { label: "Soporte por email", incluido: true },
    ],
  },
  {
    id: "full",
    nombre: "Full",
    paraQuien: "Mini-cadenas y franquicias de hasta 3 locales",
    precioMensual: 99,
    precioARS: 149000,
    precioAnualPorMes: 83,
    totalAnual: 999,
    totalAnualARS: 1500000,
    // Desde el 25/11/2026 el "Más elegido" es Full (antes era Starter).
    destacado: true,
    cta: { label: "Pagar plan Full", href: "https://my.flashtag.tech/login" },
    features: [
      { label: "Productos asociados ilimitados", incluido: true },
      { label: "Hasta 500 QR dinámicos", incluido: true },
      { label: "Hasta 50 Link Pages", incluido: true },
      { label: "Métricas avanzadas de Google Business", incluido: true },
      { label: "Píxeles de Google y Meta", incluido: true },
      { label: "Exportación de métricas a CSV", incluido: true },
      { label: "3 sucursales conectadas a Google", incluido: true },
      { label: "2.000 reseñas con IA por mes", incluido: true },
      { label: "Hasta 10 ruletas de premios", incluido: true },
      { label: "Hasta 20 FlashCards", incluido: true, nota: "una por vendedor" },
      { label: "Menú o carta digital", incluido: true },
      { label: "Reservas online", incluido: true, nota: "mesas, turnos y clases, con lista de espera" },
      { label: "Filtro de reseñas negativas", incluido: true, nota: "se activa en los carteles de tus sucursales" },
      { label: "Programa de fidelidad", incluido: true, nota: "hasta 2.500 miembros activos" },
      { label: "Asesoramiento en SEO local", incluido: true },
      { label: "Soporte prioritario", incluido: true },
    ],
  },
  {
    id: "evolution",
    nombre: "Evolution",
    paraQuien: "Agencias y franquicias con más de 3 sucursales",
    precioMensual: 299,
    // ARS y anual siguen la misma relación que Full (~1.500 ARS/USD, anual ≈ 10 meses).
    precioARS: 450000,
    precioAnualPorMes: 249,
    totalAnual: 2990,
    totalAnualARS: 4500000,
    destacado: false,
    cta: { label: "Pagar plan Evolution", href: "https://my.flashtag.tech/login" },
    features: [
      { label: "Productos asociados ilimitados", incluido: true },
      { label: "Hasta 2.500 QR dinámicos", incluido: true },
      { label: "Hasta 100 Link Pages", incluido: true },
      { label: "Métricas avanzadas de Google Business", incluido: true },
      { label: "Píxeles de Google y Meta", incluido: true },
      { label: "Exportación de métricas a CSV", incluido: true },
      // 15 desde el 26/11/2026: es el tope que aplica la app (antes decía 20).
      { label: "Hasta 15 sucursales conectadas a Google", incluido: true },
      { label: "5.000 reseñas con IA por mes", incluido: true },
      { label: "Hasta 50 ruletas de premios", incluido: true },
      { label: "Hasta 50 FlashCards", incluido: true, nota: "una por vendedor" },
      { label: "Menú o carta digital", incluido: true },
      { label: "Reservas online", incluido: true, nota: "mesas, turnos y clases, con lista de espera" },
      { label: "Filtro de reseñas negativas", incluido: true, nota: "se activa en los carteles de tus sucursales" },
      { label: "Programa de fidelidad", incluido: true, nota: "hasta 10.000 miembros activos" },
      { label: "Asesoramiento en SEO local", incluido: true },
      { label: "Soporte dedicado", incluido: true },
    ],
  },
];

/**
 * PLAN ENTERPRISE — a medida (pedido de Tomás, 01/12/2026).
 *
 * Para quien pasa los topes de Evolution: más sucursales, más reseñas con IA o
 * más miembros en el programa de fidelidad. No tiene precio publicado: cada
 * límite se pacta con la empresa y lo configura FlashTag desde la app
 * (Admin → empresa → "Plan Enterprise a medida"). El botón lleva a agendar una
 * demo (`cta.demoEnterprise` en lib/site.ts).
 *
 * Va APARTE de `planes` a propósito: medio sitio asume que todo plan de esa
 * lista tiene precio (Pricing, llms.txt, JSON-LD con `Offer`, "Gratis" si es 0)
 * y que el último es el más grande (`topeCuentas`). Los umbrales se leen de
 * Evolution: si cambian sus números, cambia el copy de Enterprise solo.
 */
function deEvolution(re: RegExp): string | null {
  const evo = planes.find((p) => p.id === "evolution");
  for (const f of evo?.features ?? []) {
    const m = re.exec(`${f.label} ${f.nota ?? ""}`);
    if (m) return m[1];
  }
  return null;
}

export function planEnterprise() {
  const cuentas = topeCuentas();
  const resenas = deEvolution(/(\d+(?:\.\d+)*) reseñas con IA/);
  const miembros = deEvolution(/(\d+(?:\.\d+)*) miembros/);
  return {
    id: "enterprise" as const,
    nombre: "Enterprise",
    paraQuien: "Cadenas, franquicias y agencias que ya no entran en Evolution",
    precio: "A medida",
    bajadaPrecio: "Cada límite se define según tu operación.",
    /** Cuándo conviene: lo que Evolution no alcanza a cubrir. */
    disparadores: [
      cuentas ? `Más de ${cuentas} sucursales` : "Más sucursales",
      resenas ? `Más de ${resenas} reseñas con IA por mes` : "Más reseñas con IA",
      miembros ? `Más de ${miembros} miembros en tu programa de fidelidad` : "Más miembros en tu programa de fidelidad",
    ],
    incluye: [
      "Sucursales, reseñas con IA y miembros: los límites los definís con nosotros",
      "QR dinámicos, Link Pages, ruletas y FlashCards a tu medida",
      "Todo lo del plan Evolution",
      "Onboarding del equipo y soporte dedicado",
    ],
  };
}

/**
 * A dónde va el botón de un plan según el ciclo elegido en el toggle.
 *
 * Los planes pagos van al checkout de la app: `/suscribirse` arma la
 * suscripción de Mercado Pago para ese plan y ciclo y redirige a pagar. Si el
 * visitante no tiene cuenta, la app lo lleva a registrarse y, al confirmar el
 * mail, sigue solo hasta el pago. El plan lo activa el webhook de la pasarela
 * cuando confirma el primer cobro. Free sigue yendo al login: no hay nada que
 * cobrar.
 */
export function hrefContratar(plan: Plan, ciclo: Ciclo): string {
  if (plan.precioMensual === 0) return plan.cta.href;
  return `${site.urls.app}/suscribirse?plan=${plan.id}&ciclo=${ciclo}`;
}

export const notaFiscal =
  "Todos los precios son finales: ya incluyen IVA. Facturación A/B/C en Argentina. Pagá en dólares con tarjeta internacional (Stripe) o en pesos con Mercado Pago.";

const fmtARS = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});
export const precioARS = (n: number) => fmtARS.format(n);

/** Qué fila de features de cada plan corresponde a cada página de producto. */
const filaPorFeature: Record<string, RegExp> = {
  "qr-dinamicos": /QR dinámicos/,
  "link-pages": /Link Pages?$/,
  "resenas-ia": /reseñas con IA/i,
  ruleta: /ruleta/i,
  flashcard: /FlashCards?$/,
  fidelidad: /Programa de fidelidad/,
};

/**
 * Cuánto incluye cada plan de una función, en una frase, leído de las
 * filas de arriba: "Free: hasta 3 QR dinámicos; Starter: hasta 20…". Es el
 * dato concreto que buscan quien compara y los asistentes que citan. `null`
 * si la función no tiene una fila con límite.
 */
export function porPlan(slug: string): string | null {
  const re = filaPorFeature[slug];
  if (!re) return null;
  const partes = planes.flatMap((p) => {
    const f = p.features.find((x) => re.test(x.label));
    if (!f) return [];
    const valor = !f.incluido ? "no incluido" : f.nota && /\d/.test(f.nota) ? `${f.label.toLowerCase()} (${f.nota})` : f.label.charAt(0).toLowerCase() + f.label.slice(1);
    return [`${p.nombre}: ${valor}`];
  });
  return partes.length > 1 ? partes.join("; ") : null;
}
