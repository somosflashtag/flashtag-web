/**
 * Las capturas reales de la app que usa el sitio, con su texto alternativo.
 * La clave es el nombre del archivo en `public/app/` (sin `.webp`).
 *
 * Las genera `scripts/capturas-web.mjs` en flashtag-app, desde la app corriendo
 * en local con el comercio de demostración ("Café Rivas", ficticio: es demo,
 * no prueba social). Agregar una acá sin sumarla a la lista de allá deja una
 * imagen rota: las dos listas van juntas.
 *
 * Solo se captura lo que un cliente tiene abierto hoy (AGENTS.md §6).
 */
export const capturas = {
  /* Celular entero, dentro de `PhoneFrame` */
  "tel-inicio": "Inicio de la app de FlashTag en el celular: interacciones, reseñas nuevas y últimos escaneos",
  "tel-qr": "Códigos QR dinámicos de un comercio en la app de FlashTag",
  "tel-links": "Link Page de un comercio hecha con FlashTag, vista en el celular",
  "tel-resenas": "Reseñas de Google con respuesta sugerida por IA en la app de FlashTag",
  "tel-metricas": "Estadísticas de escaneos en la app de FlashTag",
  "tel-fidelidad": "Tarjeta de sellos del programa de fidelidad, como la ve el cliente en su celular",
  "tel-ruleta": "Ruleta de premios de FlashTag, como la ve el cliente al escanear",
  "tel-pixeles": "Anuncios y medición en la app de FlashTag: GA4, Meta Pixel y Tag Manager",
  "tel-flashcard": "FlashCard de un vendedor, como la ve quien escanea su QR dinámico",
  "tel-carta": "Carta digital de un comercio hecha con FlashTag, vista en el celular",

  /* Segundos diseños: el mismo producto con otra marca (van detrás del primero) */
  "tel-links-2": "Link Page de un taller mecánico hecha con FlashTag, con otro diseño",
  "tel-ruleta-2": "Otra ruleta de premios de FlashTag, con otros colores y premios",
  "tel-flashcard-2": "FlashCard de otro vendedor, con foto de portada",

  /* Programa de fidelidad: la tarjeta real de cada modalidad, como la ve el cliente */
  "tel-fid-sellos": "Tarjeta de sellos de un spa: 4 de 10 sellos para un masaje",
  "tel-fid-cashback": "Tarjeta de cashback de una tienda: saldo a favor y el 3% que vuelve en cada compra",
  "tel-fid-descuento": "Tarjeta de descuento de una tienda de ropa: 10% en toda la tienda",
  "tel-fid-cupon": "Cupón de un estudio: una clase de stretching gratis, de un solo uso",
  "tel-fid-recompensas": "Tarjeta de puntos de una pastelería: puntos acumulados y catálogo de premios",
  "tel-fid-membresia": "Membresía de un estudio de yoga en la tarjeta: plan activo, vigencia y clases de la semana",
  "tel-fid-gift": "Gift card de un salón de uñas con el saldo disponible",
  "tel-fid-multipass": "Multipass de una barbería: te quedan 2 de 5 cortes",

  /* El ejemplo de cada rubro: una Link Page real */
  "rubro-gastronomia": "Link Page de ejemplo de un restaurante",
  "rubro-automotriz": "Link Page de ejemplo de un taller",
  "rubro-hoteleria": "Link Page de ejemplo de un hotel",
  "rubro-retail": "Link Page de ejemplo de una tienda",
  "rubro-servicios": "Link Page de ejemplo de una barbería",
  "rubro-agencias": "Link Page de ejemplo de una agencia",

  /* Panel: escritorio + variante `-m` para celular */
  ficha: "Gestión de la ficha de Google desde el panel de FlashTag",
  maps: "Posición en Google Maps: grilla de puntos alrededor del local en el panel de FlashTag",
  proteccion: "Protección de la ficha de Google en el panel de FlashTag",
  competidores: "Comparación con competidores de la zona en el panel de FlashTag",
  ia: "Reseñas de Google con respuestas sugeridas por IA en el panel de FlashTag",
  filtro: "Filtro de reseñas en el panel de FlashTag",
  sentimiento: "Análisis de sentimiento de las reseñas en el panel de FlashTag",
  equipo: "Ranking del equipo por reseñas conseguidas en el panel de FlashTag",
  qr: "Códigos QR dinámicos en el panel de FlashTag",
  linkpage: "Editor de Link Pages en el panel de FlashTag",
  ruleta: "Ruleta de premios en el panel de FlashTag",
  flashcard: "FlashCard, la tarjeta de presentación digital, en el panel de FlashTag",
  club: "Programa de fidelidad en el panel de FlashTag",
  caja: "Modo caja del programa de fidelidad de FlashTag",
  cumple: "Cumpleaños por WhatsApp en el panel de FlashTag",
  riesgo: "Clientes del programa de fidelidad en el panel de FlashTag",
  metricas: "Estadísticas de escaneos en el panel de FlashTag",
  pixeles: "Anuncios y medición en el panel de FlashTag: GA4, Meta Pixel y Tag Manager",
  valor: "Calculadora de valor de la ficha de Google en el panel de FlashTag",
  sucursales: "Ranking por sucursales en el panel de FlashTag",
} as const;

export type CapturaId = keyof typeof capturas;
