/**
 * PROGRAMA DE FIDELIDAD — modalidades y herramientas.
 *
 * Ocho tipos de tarjeta (una por modelo de negocio) y cuatro herramientas de
 * retención que funcionan sobre cualquiera de ellas.
 *
 * ~~Cada tarjeta se dibuja en código en components/app/WalletCard.tsx con un
 * comercio ficticio.~~
 * @deprecated 2026-12-10: Tomás pidió que se vea la herramienta real y no
 * maquetas. Cada modalidad muestra ahora la tarjeta de verdad de la app
 * (`/f/{club}/tarjeta`), capturada con un comercio ficticio propio
 * (`tel-fid-*` en content/capturas.ts; el seed es
 * supabase/local/demo-web/35_fidelidad_modalidades.sql en flashtag-app).
 * Las ocho modalidades están abiertas a clientes desde Starter (flags
 * `loyalty_modulo_*`, consulta a producción del 10/12/2026).
 *
 * Lo consume components/FidelidadDetalle.tsx (/producto/fidelidad).
 */

import type { CapturaId } from "./capturas";

/** Encabezado de la sección de modalidades. */
export const modalidadesIntro = {
  etiqueta: "Ocho modalidades",
  titular: "Un programa para cada tipo de negocio",
  bajada:
    "Sellos para el café, membresía para el gimnasio, gift card para la estética, cashback para la tienda. Elegís la modalidad, le ponés tu logo y tu esquema de puntos, y el cliente la guarda en Apple Wallet o Google Wallet.",
};

/** Encabezado de la sección de herramientas. */
export const herramientasIntro = {
  etiqueta: "Sobre cualquier tarjeta",
  titular: "Herramientas para que vuelvan",
  bajada:
    "Una vez que la tarjeta está en su billetera, tenés un canal directo con cada cliente. Sin app, sin SMS pagos, sin mails que nadie abre.",
};

export type TipoTarjeta = {
  id: string;
  nombre: string;
  /** Qué resuelve, en una línea. */
  para: string;
  bullets: string[];
  /** La tarjeta real de esta modalidad, como la ve el cliente en su celular. */
  captura: CapturaId;
};

export const tiposDeTarjeta: TipoTarjeta[] = [
  {
    id: "sellos",
    nombre: "Sellos",
    para: "La tarjeta de sellos de siempre, sin cartón.",
    bullets: [
      "Un sello por compra o visita, y un premio al completar",
      "De 1 a 30 sellos: vos elegís cuántos",
      "Sello doble en horario valle para llenar el local",
      "Fácil de validar en caja",
    ],
    captura: "tel-fid-sellos",
  },
  {
    id: "cashback",
    nombre: "Cashback",
    para: "Puntos por cada compra que se usan como plata.",
    bullets: [
      "Puntos por cada compra, canjeables como pago",
      "Saldo siempre visible en la tarjeta",
      "Niveles de Silver a Gold con más beneficios",
    ],
    captura: "tel-fid-cashback",
  },
  {
    id: "descuento",
    nombre: "Descuento",
    para: "Un porcentaje fijo para tus clientes de siempre.",
    bullets: [
      "Tarjeta de descuento clásica, con uno o varios niveles",
      "Descuento inmediato en caja",
      "Fácil de usar para el cliente y para tu equipo",
    ],
    captura: "tel-fid-descuento",
  },
  {
    id: "cupon",
    nombre: "Cupón",
    para: "Para traer clientes nuevos y convertirlos en habituales.",
    bullets: [
      "Cupones de un solo uso para atraer clientes nuevos",
      "Una serie de push para calentar al que todavía no compró",
      "Hacé crecer tu lista de contactos",
      "Ideal para anuncios en Meta y Google",
    ],
    captura: "tel-fid-cupon",
  },
  {
    id: "recompensas",
    nombre: "Recompensas",
    para: "Puntos que se canjean por premios escalonados.",
    bullets: [
      "Puntos por compra, canjeables por premios",
      "1 punto: regalo de bienvenida · 2: café gratis · 3: medialuna · 10: cupón de $10.000",
      "Tarifa especial para la primera visita",
    ],
    captura: "tel-fid-recompensas",
  },
  {
    id: "membresia",
    nombre: "Membresía",
    /*
     * 26/11/2026 — acá decía "Vendé suscripciones y cobralas todos los meses."
     * y, en los bullets, "Cobro con Stripe o Mercado Pago". Eso prometía que
     * el comercio le cobra a su cliente DESDE FlashTag, y hoy no es así:
     *  - la membresía de la app es "en el mostrador": el comercio cobra como
     *    quiera y la tarjeta lleva la vigencia y los usos (flashtag-app,
     *    migración 20261022190248);
     *  - el débito automático con el Mercado Pago del comercio no está
     *    construido, y la conexión de Mercado Pago del comercio está detrás del
     *    flag `mercadopago_integracion`, abierto solo a administradores;
     *  - Stripe del comercio quedó fuera del plan (necesita Stripe Connect).
     * Cuando el cobro desde la app esté abierto a clientes, vuelve acá.
     */
    para: "Planes mensuales con cupo de uso: vos cobrás, la tarjeta lleva la cuenta.",
    bullets: [
      "Suscripciones a productos o servicios",
      "La cobrás con el medio que ya usás; la tarjeta muestra la vigencia",
      "Límite de uso semanal o mensual",
      "Niveles de tarifa con beneficios extra",
    ],
    captura: "tel-fid-membresia",
  },
  {
    id: "gift",
    nombre: "Gift card",
    para: "Saldo prepago para regalar, con el saldo a la vista.",
    bullets: [
      "Tarjetas prepagas con saldo en pesos",
      "Se canjea de una vez o en varias visitas",
      "Saldo visible en la tarjeta",
    ],
    captura: "tel-fid-gift",
  },
  {
    id: "multipass",
    nombre: "Multipass",
    para: "Paquetes de sesiones o visitas, con el contador en la tarjeta.",
    bullets: [
      "Vendé packs de sesiones y construí relación a largo plazo",
      "Vos controlás cuántas visitas muestra la tarjeta",
    ],
    captura: "tel-fid-multipass",
  },
];

export type Herramienta = {
  id: "push" | "cumple" | "referidos" | "geo";
  nombre: string;
  titular: string;
  bullets: string[];
};

export const herramientas: Herramienta[] = [
  {
    id: "push",
    nombre: "Push gratis",
    titular: "Mandá mensajes push sin costo",
    bullets: [
      "Contales sobre productos nuevos, ofertas y eventos sin pagar SMS ni mails",
      "Llega directo al teléfono, sobre la tarjeta que ya guardaron",
    ],
  },
  {
    id: "cumple",
    nombre: "Cumpleaños",
    titular: "Saludalos en su cumpleaños",
    bullets: [
      "Un saludo automático con una oferta especial para la fecha",
      "Programalo unos días antes para que puedan planear la visita",
    ],
  },
  {
    id: "referidos",
    nombre: "Referidos",
    titular: "Que tus clientes traigan clientes",
    bullets: [
      "Cada cliente comparte su link o QR dinámico personal y gana puntos",
      "El bonus se acredita automáticamente al que refiere y al nuevo",
      "Podés darlo recién cuando el nuevo hace su primera compra",
    ],
  },
  {
    id: "geo",
    nombre: "Notificaciones por cercanía",
    titular: "Avisales cuando pasan cerca",
    // ~~"Un mensaje automático cuando el cliente está a 100 metros de tu local"~~
    // @deprecated 2026-12-10: la app no promete distancia (la decide el iPhone y todavía no se midió en uno real;
    // TODO.md de flashtag-app) y sólo anda en Apple Wallet. Abierta a clientes ese día (flag campanas_cercania en todos).
    bullets: [
      "Cuando un cliente pasa cerca, su iPhone le muestra tu tarjeta con tu mensaje en la pantalla bloqueada",
      "Hasta 10 sucursales, y sólo en el horario que elijas",
      "Para quien guardó tu tarjeta en Apple Wallet",
    ],
  },
];
