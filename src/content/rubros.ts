/**
 * PÁGINAS POR RUBRO — /para/[slug]
 *
 * Cada rubro entra a FlashTag por una puerta distinta: el restaurante por la
 * mesa, el local de ropa por la vidriera, el centro de estética por el pack de
 * sesiones y la agencia por el panel multi-cliente. Una sola landing genérica
 * los obliga a traducir; esto les habla en su idioma.
 *
 * Cada rubro tiene su setup recomendado, un día (o una semana) con FlashTag,
 * un caso real, el plan que le conviene y su cierre. Los números de los planes
 * NO se escriben acá: salen de `planes.ts` (`plan.ids`, y `plan()` más abajo
 * para lo que va dentro de un texto). El caso sale de `casos.ts` por slug, y
 * solo se muestra si está autorizado y verificado. La foto del hero es la
 * misma de las pestañas de la home (`rubrosIntro.fotos` en `home.ts`).
 * Automotriz y hotelería todavía no tienen foto en `fotos.ts` (AGENTS.md §4):
 * sus páginas y su pestaña salen sin foto hasta que se sume una.
 *
 * Lo que se promete acá tiene que existir en la app y estar abierto a los
 * clientes (AGENTS.md §6 y §7). El cobro con Mercado Pago salió del setup de
 * retail el 26/11/2026: la integración existe, pero solo para administradores.
 */

import type { GlifoId } from "@/components/ui/Glifo";
import type { Rubro } from "./casos";
import { fotos, type Foto } from "./fotos";
import { planes, type Plan } from "./planes";

export type PiezaSetup = {
  glifo: GlifoId;
  titulo: string;
  texto: string;
  etiqueta: string;
  /** Slug en `features.ts`: la tarjeta lleva a /producto/<slug>. */
  feature?: string;
  /** Cartel de FlashTag (public/carteles) que ilustra la pieza. Sin cartel va el glifo. */
  cartel?: string;
};

export type Momento = {
  momento: string;
  glifo: GlifoId;
  titulo: string;
  texto: string;
  /** Foto ilustrativa de `fotos.ts` (AGENTS.md §4). Sin foto, la tarjeta es clara. */
  foto?: Foto;
};

/**
 * Una solución: un problema del rubro, en la voz del dueño, y qué hace la app
 * con él. Lo que se promete tiene que existir y estar abierto (AGENTS.md §6).
 */
export type Solucion = {
  glifo: GlifoId;
  /** El tema en una o dos palabras: «Reservas», «Carta», «Google Maps»… */
  etiqueta: string;
  /** El problema, como lo diría el dueño. Corto: es el título de la tarjeta. */
  problema: string;
  /** Qué hace FlashTag, bajado al rubro. */
  solucion: string;
  /** Lo que cambia en el negocio. Sin cifras inventadas (§4). */
  resultado: string;
  /** Slug en `features.ts`: la tarjeta lleva a /producto/<slug>. */
  feature?: string;
};

/** Qué se mide: una métrica que el dueño ve en el panel. */
export type Medicion = { glifo: GlifoId; titulo: string; texto: string };

export type PaginaRubro = {
  slug: string;
  /** Clave del rubro en casos.ts. */
  rubro: Rubro;
  nav: string;
  /** Title de la página para Google. Sin esto sale `nav`, que es una sola palabra. */
  seoTitle?: string;
  glifo: GlifoId;
  /** Tarjeta de la home: a quién le habla y tres cosas que se lleva. */
  resumen: string;
  claves: [string, string, string];
  /** Titular del hero: la parte de `destacado` va resaltada. */
  titular: string;
  destacado: string;
  bajada: string;
  metaDescripcion: string;
  /** Avisos que se turnan sobre la foto del hero. Demo, no prueba social. */
  actividad: { glifo: GlifoId; titulo: string }[];
  setup: { titulo: string; bajada: string; piezas: PiezaSetup[] };
  /** Cómo ayuda, problema por problema. Entre cuatro y seis. */
  soluciones: { titulo: string; bajada: string; items: Solucion[] };
  /**
   * Google y los números: las búsquedas que conviene medir en Maps (ejemplos
   * de palabras clave del rubro) y lo que el dueño ve en su panel.
   */
  google: { titulo: string; bajada: string; busquedas: string[] };
  medicion: Medicion[];
  dia:{ titulo: string; momentos: Momento[] };
  /** Slug en casos.ts del caso a destacar. Sin caso, se muestra la capacidad del plan. */
  caso?: string;
  plan: { ids: Plan["id"][]; texto?: string; claves: string[] };
  /** Texto del cierre de la página (components/ui/Cierre.tsx). */
  cierre: { titular: string; destacado: string; bajada: string };
};

/* ── Lo que sale de planes.ts ─────────────────────────────────────── */

const plan = (id: Plan["id"]) => {
  const p = planes.find((x) => x.id === id);
  if (!p) throw new Error(`rubros.ts: no existe el plan "${id}"`);
  return p;
};

const minuscula = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** "hasta 250 miembros activos": el cupo del club en Starter. */
const cupoClubStarter = plan("starter").features.find((f) => f.incluido && f.label === "Programa de fidelidad")?.nota;

/** "Hasta 15 sucursales conectadas a Google": las fichas que entran en Evolution. */
const cuentasEvolution =
  plan("evolution").features.find((f) => f.incluido && /sucursal(?:es)? conectadas? a Google/i.test(f.label))?.label ??
  "Varias sucursales conectadas a Google";

const CARTEL_GOOGLE = "/carteles/google.webp";
const CARTEL_CLUB = "/carteles/club.webp";

export const paginasRubro: PaginaRubro[] = [
  {
    slug: "gastronomia",
    rubro: "gastronomia",
    nav: "Gastronomía",
    seoTitle: "Carta digital con QR dinámico y reseñas para restaurantes",
    glifo: "taza",
    resumen: "Restaurantes, cafés, bares y heladerías.",
    claves: ["Carta digital y menú QR", "Club de sellos", "Tarjetas NFC para mozos"],
    titular: "Que la mesa de hoy sea",
    destacado: "la reserva de mañana.",
    bajada:
      "Tu carta digital en cada mesa, reseñas en el momento justo, un club de sellos en la Wallet del cliente y cada mozo con su tarjeta NFC. Todo desde el mismo panel.",
    metaDescripcion:
      "Carta digital y menú QR, reseñas de Google respondidas con IA, club de sellos en la Wallet y tarjetas NFC para mozos. Para restaurantes, cafés y bares.",
    actividad: [
      { glifo: "menu", titulo: "Mesa 7 abrió la carta" },
      { glifo: "estrella", titulo: "Mesa 4 dejó 5 ★" },
      { glifo: "trofeo", titulo: "Sofi sumó otra reseña" },
      { glifo: "corona", titulo: "Lucía canjeó su café" },
    ],
    setup: {
      titulo: "Lo que conviene poner en tu local",
      bajada: "Cuatro piezas, cada una en su lugar: la mesa, la caja, el mozo y la Wallet de tu cliente.",
      piezas: [
        { glifo: "menu", titulo: "Carta digital en cada mesa", texto: "El cliente escanea y ve tu menú en el celular. Cambiás platos y precios desde la app, sin reimprimir.", etiqueta: "Carta digital", feature: "carta-digital" },
        { glifo: "cartel", titulo: "Cartel de Google en la caja", texto: "El cliente escanea mientras paga, que es cuando está más contento.", etiqueta: "Cartel 14 × 14", feature: "resenas-ia", cartel: CARTEL_GOOGLE },
        { glifo: "tarjeta", titulo: "Una tarjeta NFC por mozo", texto: "La apoyan en el celular al cobrar y la reseña suma en el ranking del equipo.", etiqueta: "Tarjeta NFC" },
        { glifo: "corona", titulo: "Club de sellos", texto: "“El 10° café es gratis”, en Apple y Google Wallet.", etiqueta: "Programa de fidelidad", feature: "fidelidad", cartel: CARTEL_CLUB },
      ],
    },
    dia: {
      titulo: "Un día con FlashTag",
      momentos: [
        { momento: "Mañana", glifo: "menu", titulo: "Cargás el plato del día", texto: "Lo subís a la carta desde el celular y ya está en todas las mesas. El modo caja suma los sellos de los de siempre.", foto: fotos.panaderia },
        { momento: "Mediodía", glifo: "estrella", titulo: "Pico de mesas", texto: "Escanean la carta, piden, y los mozos piden la reseña con su tarjeta. La IA las responde sola.", foto: fotos.restaurante },
        { momento: "Noche", glifo: "barras", titulo: "Cerrás y mirás el panel", texto: "Ves qué mozo sumó más reseñas, a qué hora se abrió más la carta y quién cumple años esta semana.", foto: fotos.dueno },
      ],
    },
    caso: "betular-patisserie",
    plan: {
      ids: ["full"],
      claves: ["Carta digital y menú QR", "Club de sellos en la Wallet", "Ranking de mozos", "Cumpleaños por WhatsApp"],
    },
    cierre: {
      titular: "Probalo en",
      destacado: "tu local.",
      bajada: "Empezá por la carta digital y el cartel de la caja. El club de sellos y las tarjetas de los mozos los sumás cuando quieras.",
    },
  },
  {
    slug: "retail",
    rubro: "retail",
    nav: "Retail",
    seoTitle: "QR dinámico y fidelidad para tiendas y comercios",
    glifo: "bolsa",
    resumen: "Tiendas de ropa, deco y electrónica.",
    claves: ["Cashback y gift cards", "Sticker en la vidriera", "WhatsApp del vendedor"],
    titular: "Que el que entra a mirar",
    destacado: "vuelva a comprar.",
    bajada:
      "Un sticker en la vidriera para el que pasa, el WhatsApp de cada vendedor para el que duda, reseñas respondidas con IA y cashback para el que ya compró.",
    metaDescripcion:
      "Sticker con QR dinámico y NFC en la vidriera, FlashCard por vendedor, cashback y gift cards en la Wallet y reseñas con IA. Para tiendas de ropa, deco y electrónica.",
    actividad: [
      { glifo: "persona", titulo: "3 contactos desde la vidriera" },
      { glifo: "celular", titulo: "Mica respondió por WhatsApp" },
      { glifo: "ticket", titulo: "Gift card vendida" },
    ],
    setup: {
      titulo: "Lo que conviene poner en tu local",
      bajada: "Una pieza para cada cliente: el que pasa, el que duda, el que paga y el que ya compró.",
      piezas: [
        { glifo: "sticker", titulo: "Sticker en la vidriera", texto: "Lo escanea el que pasa por la vereda, aunque el local esté cerrado.", etiqueta: "Sticker 15 × 15" },
        { glifo: "tarjeta", titulo: "FlashCard por vendedor", texto: "Su WhatsApp y sus redes en un toque. El cliente guarda el contacto y le escribe cuando se decide.", etiqueta: "FlashCard" },
        { glifo: "estrella", titulo: "Cartel de Google en la caja", texto: "El cliente deja su reseña mientras paga y la IA la responde con el tono de tu marca.", etiqueta: "Cartel 14 × 14", feature: "resenas-ia", cartel: CARTEL_GOOGLE },
        { glifo: "porcentaje", titulo: "Cashback y gift cards", texto: "Un motivo concreto para volver, guardado en el celular del cliente.", etiqueta: "Programa de fidelidad", feature: "fidelidad", cartel: CARTEL_CLUB },
      ],
    },
    dia: {
      titulo: "Un mes con FlashTag",
      momentos: [
        { momento: "Mañana", glifo: "persona", titulo: "Abrís la persiana", texto: "Ya ves cuántos escanearon la vidriera a la noche y qué contactos te dejaron." },
        { momento: "Tarde", glifo: "tarjeta", titulo: "Alguien duda con un producto", texto: "El vendedor le pasa su FlashCard y lo sigue por WhatsApp." },
        { momento: "Fin de mes", glifo: "infinito", titulo: "Campaña a los que no volvieron", texto: "Meta ya sabe quién visitó el local y le muestra el anuncio a gente parecida." },
      ],
    },
    caso: "el-ateneo",
    plan: {
      ids: ["full"],
      claves: ["Cashback, cupones y gift cards", "FlashCard por vendedor", "Píxel de Meta y GA4", "Ranking entre locales"],
    },
    cierre: {
      titular: "Probalo en",
      destacado: "tu tienda.",
      bajada: "Empezá por el sticker de la vidriera. Las FlashCards y el club los sumás cuando quieras.",
    },
  },
  {
    slug: "servicios",
    rubro: "servicios",
    nav: "Servicios",
    seoTitle: "Turnos y reseñas con QR dinámico para servicios",
    glifo: "tijera",
    resumen: "Estética, salud, peluquerías y gimnasios.",
    claves: ["Multipases y membresías", "Cumpleaños por WhatsApp", "Filtro de reseñas"],
    titular: "Que cada turno",
    destacado: "traiga el próximo.",
    bajada:
      "Multipases y membresías en la Wallet, un WiFi que te deja el teléfono del cliente y un saludo de cumple que llega solo. Y si algo salió mal, te enterás vos antes que Google.",
    metaDescripcion:
      "Multipases y membresías en la Wallet, cumpleaños por WhatsApp, filtro de reseñas negativas y Link Page para turnos. Para estética, salud y gimnasios.",
    actividad: [
      { glifo: "ticket", titulo: "Sesión descontada del pack" },
      { glifo: "escudo", titulo: "Queja privada recibida" },
      { glifo: "torta", titulo: "Saludo de cumple enviado" },
    ],
    setup: {
      titulo: "Lo que conviene activar en tu negocio",
      bajada: "Cuatro funciones para que el cliente de hoy saque el próximo turno.",
      piezas: [
        { glifo: "ticket", titulo: "Multipases y membresías", texto: "“10 sesiones” o una cuota mensual, con los usos en la Wallet.", etiqueta: "Programa de fidelidad", feature: "fidelidad", cartel: CARTEL_CLUB },
        { glifo: "torta", titulo: "Cumpleaños por WhatsApp", texto: "Un regalo unos días antes, con código para canjear.", etiqueta: "Cumpleaños" },
        { glifo: "escudo", titulo: "Filtro de reseñas negativas", texto: "Las quejas llegan primero a vos, siempre dentro de la política de Google.", etiqueta: "Filtro de reseñas", feature: "resenas-ia" },
        { glifo: "link", titulo: "Link Page para turnos", texto: "WhatsApp, Instagram, reseñas y club en un solo link.", etiqueta: "Link Page", feature: "link-pages" },
      ],
    },
    dia: {
      titulo: "Una semana con FlashTag",
      momentos: [
        { momento: "Mañana", glifo: "ticket", titulo: "Primer turno del día", texto: "La clienta muestra su pack y el equipo descuenta la sesión.", foto: fotos.gimnasio },
        { momento: "Tarde", glifo: "escudo", titulo: "Una clienta se va disconforme", texto: "Te deja la queja en privado y la llamás antes de que escriba en Google." },
        { momento: "Semana", glifo: "torta", titulo: "Cumples y clientes en riesgo", texto: "Salen los saludos solos y ves quién dejó de venir hace un mes." },
      ],
    },
    caso: "derentas",
    plan: {
      ids: ["starter", "full"],
      texto: `${plan("starter").nombre} para un local que quiere reseñas, medición y un club${
        cupoClubStarter ? ` de ${cupoClubStarter}` : ""
      }; ${plan("full").nombre} si sumás más de una sede.`,
      claves: ["Multipases y membresías", "Cumpleaños por WhatsApp", "Filtro de reseñas negativas", "Respuestas con IA"],
    },
    cierre: {
      titular: "Probalo en",
      destacado: "tu negocio.",
      bajada: "Empezá por tu Link Page para turnos. El club y los saludos de cumple los sumás cuando quieras.",
    },
  },
  {
    slug: "automotriz",
    rubro: "automotriz",
    nav: "Automotriz",
    seoTitle: "Reseñas y contactos con QR dinámico para concesionarios",
    glifo: "auto",
    resumen: "Concesionarios, usados y talleres.",
    claves: ["Reseña en la entrega", "FlashCard por vendedor", "Remarketing con Meta"],
    titular: "Que cada entrega",
    destacado: "venda el próximo auto.",
    bajada:
      "Una reseña en el momento de la entrega, el WhatsApp de cada vendedor guardado en el celular del cliente y una campaña para quien visitó el salón y todavía no compró.",
    metaDescripcion:
      "Carteles de reseñas para la entrega, FlashCard con el WhatsApp de cada vendedor, reseñas respondidas con IA y píxel de Meta. Para concesionarios y talleres.",
    actividad: [
      { glifo: "estrella", titulo: "Entrega del día: 5 ★" },
      { glifo: "tarjeta", titulo: "Martín sumó un contacto" },
      { glifo: "trofeo", titulo: "Taller: otra reseña" },
    ],
    setup: {
      titulo: "Lo que conviene poner en tu concesionario",
      bajada: "Una pieza para cada momento: la entrega, el vendedor, el equipo y el que todavía no se decidió.",
      piezas: [
        { glifo: "estrella", titulo: "Cartel de Google en la entrega", texto: "El cliente deja la reseña cuando recibe las llaves, que es su mejor momento.", etiqueta: "Cartel 14 × 14", feature: "resenas-ia", cartel: CARTEL_GOOGLE },
        { glifo: "tarjeta", titulo: "FlashCard por vendedor", texto: "Su WhatsApp y sus datos en un toque: el cliente guarda el contacto y le escribe cuando se decide.", etiqueta: "FlashCard", feature: "flashcard" },
        { glifo: "trofeo", titulo: "Ranking del equipo", texto: "Cada vendedor con su tarjeta NFC: ves quién suma más reseñas en el salón y en el taller.", etiqueta: "Tarjeta NFC" },
        { glifo: "infinito", titulo: "Remarketing a quien visitó el salón", texto: "El píxel de Meta y GA4 en tus páginas: le mostrás el anuncio a quien escaneó y no volvió.", etiqueta: "Píxeles", feature: "pixeles" },
      ],
    },
    dia: {
      titulo: "Una semana con FlashTag",
      momentos: [
        { momento: "Lunes", glifo: "persona", titulo: "Alguien mira un 0 km", texto: "El vendedor le pasa su FlashCard y el contacto queda guardado en el celular del cliente." },
        { momento: "Jueves", glifo: "estrella", titulo: "Entrega de unidades", texto: "El cliente escanea el cartel con las llaves en la mano y la IA responde su reseña con el tono de la marca." },
        { momento: "Siempre", glifo: "ubicacion", titulo: "Te buscan en Maps", texto: "Medís en qué puesto aparece tu concesionario cuando buscan tu marca en la zona, y quién te gana." },
      ],
    },
    caso: "fiat-autodrive",
    plan: {
      ids: ["full"],
      claves: ["FlashCards para tu equipo de ventas", "Reseñas con IA", "Píxel de Meta y GA4", "Ranking del equipo"],
    },
    cierre: {
      titular: "Probalo en",
      destacado: "tu concesionario.",
      bajada: "Empezá por el cartel de la entrega. Las FlashCards de tus vendedores las sumás cuando quieras.",
    },
  },
  {
    slug: "hoteleria",
    rubro: "hoteleria",
    nav: "Hotelería",
    seoTitle: "Reseñas, WiFi y fidelidad con QR dinámico para hoteles",
    glifo: "cama",
    resumen: "Hoteles, apart hoteles y hostels.",
    claves: ["Reseñas en el check-out", "WiFi que te deja el contacto", "Carta del restaurante"],
    titular: "Que cada huésped",
    destacado: "vuelva a reservar.",
    bajada:
      "Reseñas de Google y Tripadvisor en el check-out, un WiFi que te deja el contacto del huésped, la carta del restaurante en un QR dinámico y un saludo de cumpleaños con un beneficio para volver.",
    metaDescripcion:
      "Reseñas de Google y Tripadvisor en el check-out, WiFi que guarda el contacto del huésped, carta digital y fidelidad en la Wallet. Para hoteles y hostels.",
    actividad: [
      { glifo: "estrella", titulo: "Habitación 204 dejó 5 ★" },
      { glifo: "wifi", titulo: "Nuevo huésped en el WiFi" },
      { glifo: "torta", titulo: "Saludo de cumple enviado" },
    ],
    setup: {
      titulo: "Lo que conviene poner en tu hotel",
      bajada: "Una pieza para cada momento: la recepción, la habitación, el restaurante y el regreso.",
      piezas: [
        { glifo: "estrella", titulo: "Cartel de reseñas en recepción", texto: "El huésped deja su reseña en el check-out. Hay carteles de Google y de Tripadvisor.", etiqueta: "Cartel 14 × 14", feature: "resenas-ia", cartel: CARTEL_GOOGLE },
        { glifo: "wifi", titulo: "WiFi dinámico", texto: "Antes de conectarse, el huésped deja su teléfono y su cumpleaños.", etiqueta: "WiFi dinámico" },
        { glifo: "menu", titulo: "Carta del restaurante", texto: "El menú del restaurante o del room service en un QR dinámico, actualizado desde la app.", etiqueta: "Carta digital", feature: "carta-digital" },
        { glifo: "torta", titulo: "Cumpleaños con beneficio", texto: "Un saludo por WhatsApp unos días antes, con un código para su próxima estadía.", etiqueta: "Cumpleaños" },
      ],
    },
    dia: {
      titulo: "Una estadía con FlashTag",
      momentos: [
        { momento: "Check-in", glifo: "link", titulo: "Llega el huésped", texto: "En la habitación, un QR dinámico con el WiFi, el WhatsApp de recepción y la carta del restaurante." },
        { momento: "Durante", glifo: "menu", titulo: "Cena en el hotel", texto: "Ve la carta en el celular y vos cambiás el plato del día sin reimprimir." },
        { momento: "Check-out", glifo: "estrella", titulo: "Se va contento", texto: "Deja su reseña en recepción y la IA la responde con el tono del hotel." },
      ],
    },
    plan: {
      ids: ["full"],
      claves: ["Carta digital y menú QR", "Reseñas con IA", "Cumpleaños por WhatsApp", "Programa de fidelidad"],
    },
    cierre: {
      titular: "Probalo en",
      destacado: "tu hotel.",
      bajada: "Empezá por el cartel de recepción. El WiFi y la carta del restaurante los sumás cuando quieras.",
    },
  },
  {
    slug: "agencias",
    rubro: "corporativo",
    nav: "Agencias",
    seoTitle: "Panel de reseñas y QR dinámicos para agencias",
    glifo: "capas",
    resumen: "Gestionás FlashTag para varias marcas.",
    claves: ["Las fichas de todos tus clientes", "Informes por cliente", "Píxeles por cuenta"],
    titular: "Todas las marcas de tus clientes,",
    destacado: "en un solo panel.",
    bajada:
      "Las fichas de Google de todos tus clientes, su posición en Maps, informes listos para mandar y la señal de cada local conectada a las cuentas publicitarias que ya manejás.",
    metaDescripcion: `Panel multi-cliente con ${minuscula(cuentasEvolution)}, reseñas con IA, informes por cliente y píxeles por cuenta, para agencias y franquicias.`,
    actividad: [
      { glifo: "informe", titulo: "Informe del cliente listo" },
      { glifo: "infinito", titulo: "Píxel conectado en Café Rivas" },
      { glifo: "escudo", titulo: "Cambio en una ficha revertido" },
    ],
    setup: {
      titulo: "Lo que conviene activar en tu agencia",
      bajada: "Cuatro funciones para manejar muchas marcas desde un solo lugar.",
      piezas: [
        { glifo: "capas", titulo: "Multi-cuenta", texto: "Cada cliente con su panel y cambiás de uno a otro sin cerrar sesión.", etiqueta: `Plan ${plan("evolution").nombre}` },
        { glifo: "informe", titulo: "Informes para el cliente", texto: "Vistas, llamadas, reseñas y valor estimado, listos para exportar.", etiqueta: "Calculadora e informes" },
        { glifo: "infinito", titulo: "Píxeles por cuenta", texto: "Meta y GA4 de cada cliente en todas sus páginas, y Tag Manager en cada Link Page.", etiqueta: "Píxeles", feature: "pixeles" },
        { glifo: "estrella", titulo: "Reseñas con IA a escala", texto: "Miles de respuestas por mes, con el tono de cada marca.", etiqueta: "Reseñas con IA", feature: "resenas-ia" },
      ],
    },
    dia: {
      titulo: "Una semana con FlashTag",
      momentos: [
        { momento: "Lunes", glifo: "informe", titulo: "Reporte semanal", texto: "Bajás el informe de cada cliente y lo mandás en minutos." },
        { momento: "Martes", glifo: "infinito", titulo: "Bajar el costo por cliente", texto: "Conectás el píxel y armás audiencias con la gente que escaneó los carteles." },
        { momento: "Siempre", glifo: "escudo", titulo: "Fichas protegidas", texto: "Si alguien toca la ficha de un cliente, te enterás y se revierte sola." },
      ],
    },
    plan: {
      ids: ["evolution"],
      claves: ["Las fichas de Google de todos tus clientes", "Ruletas y Link Pages para cada cliente", "Fidelidad para todas las marcas", "Soporte dedicado"],
    },
    cierre: {
      titular: "Probalo con",
      destacado: "tu primer cliente.",
      bajada: "Conectá una ficha de Google, mirá el panel y sumá el resto de tus cuentas después.",
    },
  },
];
