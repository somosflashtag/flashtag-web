import { topeCuentas } from "./planes";

export type FaqItem = {
  pregunta: string;
  respuesta: string;
  mostrarEn: ("home" | "precios")[];
};

export const faqs: FaqItem[] = [
  {
    pregunta: "¿Necesito comprar un cartel para usar FlashTag?",
    respuesta:
      "No. Podés crear tu cuenta gratis y usar QR dinámicos y tu Link Page sin comprar nada. El cartel te sirve para que tus clientes escaneen dentro del local, pero no es obligatorio.",
    mostrarEn: ["home"],
  },
  {
    pregunta: "¿Puedo usar el cartel de Google para otra cosa?",
    respuesta:
      "No. Cada cartel tiene un solo uso: el de Google es solo para que te dejen reseñas, el de Instagram solo para que te sigan en Instagram y el de WhatsApp solo para iniciar una conversación por WhatsApp. Si querés un QR dinámico que apunte a lo que vos decidas (una promo, un menú, un formulario), eso es un QR dinámico: lo creás desde la app y lo cambiás cuando quieras.",
    mostrarEn: ["home"],
  },
  {
    pregunta: "¿Qué es el filtro de reseñas negativas?",
    respuesta:
      "Una landing previa que activás en los carteles de Google de una sucursal, o de todas, desde la app y sin reimprimir nada. El cliente contento sigue a Google y deja su reseña; el disconforme te escribe a vos, con nombre y contacto, y lo resolvés antes de que sea una reseña pública. Está incluido desde el plan Starter.",
    mostrarEn: ["home", "precios"],
  },
  {
    pregunta: "¿Cómo funcionan las reseñas con IA?",
    respuesta:
      "Conectás tu cuenta de Google Business Profile y FlashTag responde tus reseñas automáticamente con la voz de tu marca: vos definís el tono, el saludo y las palabras que usás. Podés aprobar cada respuesta antes de publicar o dejar que salgan solas.",
    mostrarEn: ["home"],
  },
  {
    pregunta: "¿Qué datos veo de cada escaneo?",
    respuesta:
      "Escaneos totales, escaneos únicos y visitas; un mapa de calor de las horas cruzadas con los días de la semana; el ranking de ciudades y países con su porcentaje; el dispositivo, el sistema operativo y el idioma del teléfono; y qué producto lo generó (el cartel del mostrador, el sticker de la vidriera, la tarjeta o un QR dinámico). Lo mirás por día, por mes o por año, y todo entra en tiempo real: escaneás para probar y ya lo ves en el panel. Si querés trabajarlo por tu cuenta, exportás todo a CSV.",
    mostrarEn: ["home", "precios"],
  },
  {
    pregunta: "¿En qué formatos puedo descargar el QR dinámico?",
    respuesta:
      "En siete: PNG y JPEG para pantalla, redes y WhatsApp; SVG, EPS, PDF y SVG Tiny si es para imprimir; y ASCII, que es el QR dinámico en texto plano. En los vectoriales elegís la medida impresa en milímetros, y el EPS y el PDF salen siempre en CMYK, que es el modo que pide una gráfica; el JPEG te deja elegir entre RGB y CMYK. En PNG y JPEG elegís los píxeles, hasta 4096 o la medida que quieras. Todos salen con la zona de silencio que pide la norma, así que si trabajás con un diseñador o con una agencia, le pasás el EPS o el PDF y no vuelve con el “mandámelo en vector”.",
    mostrarEn: ["home"],
  },
  {
    pregunta: "¿Puedo conectar mi Google Analytics o el píxel de Meta?",
    respuesta:
      "Sí. En la app pegás tu Measurement ID de Google Analytics 4 o tu Meta Pixel ID, y cada escaneo de tus QR dinámicos y cada visita a tu Link Page llega a esas herramientas como una visita más. Si usás Google Tag Manager, lo sumás en cada Link Page. Con eso armás públicos de remarketing con la gente que pasó por tu local y medís qué escaneo terminó en una venta. Se habilita desde el plan Starter, igual que la exportación a CSV; en Free tenés las métricas de escaneos y clics de la app, sin píxeles.",
    mostrarEn: ["home", "precios"],
  },
  {
    pregunta: "¿Necesito saber de tecnología para usarlo?",
    respuesta:
      "No. Si sabés usar Instagram, sabés usar FlashTag. Todo se edita desde el celular y el soporte es por WhatsApp, en castellano.",
    mostrarEn: ["home"],
  },
  {
    pregunta: "¿Cómo se paga y qué factura recibo?",
    respuesta:
      "Emitimos factura A, B o C en Argentina. Pagás en dólares con tarjeta internacional vía Stripe o en pesos con Mercado Pago.",
    mostrarEn: ["home", "precios"],
  },
  {
    pregunta: "¿Hay permanencia o puedo cancelar cuando quiera?",
    respuesta:
      "No hay permanencia. Cancelás cuando quieras desde tu cuenta y seguís usando el plan hasta el final del período que ya pagaste.",
    mostrarEn: ["home", "precios"],
  },
  {
    /* El tope sale de planes.ts (antes decía 20 a mano y quedó viejo). */
    /* ~~"Armamos un plan a medida: multicuenta, reportes consolidados por cliente y
       soporte dedicado… Escribinos y lo vemos."~~ @deprecated 2026-12-01: el plan
       a medida se llama Enterprise y se pacta en una demo. */
    pregunta: topeCuentas() ? `¿Qué pasa si tengo más de ${topeCuentas()} sucursales?` : "¿Qué pasa si tu red no entra en Evolution?",
    respuesta:
      "Para eso está el plan Enterprise, a medida. Si necesitás más sucursales, más reseñas con IA o más miembros en tu programa de fidelidad que los de Evolution, definimos juntos cada límite y lo configuramos en tu cuenta. Agendá una demo desde la sección de precios y lo armamos.",
    mostrarEn: ["precios"],
  },
  {
    pregunta: "¿Cuándo conviene Evolution en vez de Full?",
    respuesta:
      "Cuando manejás más de 3 sucursales conectadas a Google, ya sea porque sos agencia o porque tu franquicia creció. Evolution suma hasta 5.000 reseñas con IA por mes y fidelidad hasta 10.000 miembros activos.",
    mostrarEn: ["precios"],
  },
  {
    pregunta: "¿Puedo cambiar de plan más adelante?",
    respuesta:
      "Sí, subís o bajás de plan cuando quieras desde tu cuenta. El cambio se prorratea sobre el período en curso.",
    mostrarEn: ["precios"],
  },
  {
    pregunta: "¿Qué pasa con mis QR dinámicos si cancelo el plan pago?",
    respuesta:
      "Tus QR dinámicos siguen funcionando en el plan Free. Si tenías más QR dinámicos o Link Pages que los que incluye Free, los excedentes quedan pausados — no se borran. Si volvés a un plan pago, se reactivan.",
    mostrarEn: ["precios"],
  },
  {
    pregunta: "¿Cómo se calcula el precio en pesos?",
    respuesta:
      "El precio en pesos está publicado en cada plan y es el que ves en el checkout antes de confirmar. Lo revisamos cuando se mueve el tipo de cambio, pero nunca pagás algo distinto de lo que viste.",
    mostrarEn: ["precios"],
  },
  {
    pregunta: "¿Puedo probar antes de pagar?",
    respuesta:
      "Sí. El plan Free es gratis para siempre e incluye lo básico para que uses la app y decidas después si querés pasar a uno pago. No pedimos tarjeta.",
    mostrarEn: ["precios"],
  },
  {
    pregunta: "¿Qué incluye el plan Free para siempre?",
    respuesta:
      "Productos asociados ilimitados, 3 QR dinámicos, 1 Link Page y métricas básicas. Y si compraste un producto FlashTag, una ruleta de premios. No requiere tarjeta de crédito.",
    mostrarEn: ["precios"],
  },
  {
    pregunta: "¿Cómo conecto mi Google Business Profile?",
    respuesta:
      "Desde la app, en la sección Reseñas, hacés clic en \u201cConectar Google\u201d. Te lleva al login de Google con los permisos necesarios. En un par de minutos ves todas las reseñas de tus fichas en el dashboard.",
    mostrarEn: ["home", "precios"],
  },
  {
    pregunta: "¿Cómo funciona el programa de fidelidad?",
    respuesta:
      "Tu cliente no descarga ninguna app. Escanea el cartel y guarda tu tarjeta de fidelidad, con tu logo y el esquema de puntos que elegiste, en Apple Wallet o en la billetera de Android. Suma visitas o puntos con el mismo cartel de siempre y canjea los premios que configurás vos. Sin imprimir nada, siempre a mano. Está incluido desde el plan Starter, con hasta 250 miembros activos; Full llega a 2.500 y Evolution a 10.000.",
    mostrarEn: ["home", "precios"],
  },
  {
    pregunta: "¿Qué es la ruleta de premios?",
    respuesta:
      "Un juego al que se llega escaneando el QR dinámico: el cliente gira y se lleva un premio. Es completamente personalizable: los premios, los colores de la ruleta y el porcentaje de suerte de cada casillero los elegís vos. En el plan Free tenés una ruleta con la compra de tu producto FlashTag; desde Starter, hasta 3.",
    mostrarEn: ["precios"],
  },
];
