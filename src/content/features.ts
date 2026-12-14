import type { MockId } from "@/components/app/mocks";
import type { GlifoId } from "@/components/ui/Glifo";
import type { fotos } from "./fotos";
import { pasos as pasosBase } from "./pasos";

/**
 * FEATURES — las capacidades de la app con página propia, en el orden en que se venden.
 *
 * Cada una tiene su pantalla (`mock`) construida en código en
 * components/app/mocks.tsx, su página en /producto/[slug] y su lugar en el
 * tour de la home. Un dato, una fuente: el copy vive acá.
 *
 * Para sumar una: se agrega al array `base` de abajo. Lo obligatorio es
 * `entrada` (lo que dice el hero), `casos`, `pasos`, `desde` y una de las dos
 * pantallas (`mock` o `pantalla`). El resto (`destacado`, `ampliacion`,
 * `glifo`, `foto`, `planes`) es opcional: la plantilla de /producto/[slug]
 * tiene un valor por defecto para cada uno. `bajada` no se escribe: se arma
 * sola con `entrada` + `ampliacion`.
 */

export type Feature = {
  slug: string;
  nombre: string;
  /** Verbo corto para el menú y el bento. */
  corto: string;
  /**
   * Título para Google, cuando el nombre del feature no alcanza. Métricas y
   * Píxeles lo llevan porque sin esto competían por la misma búsqueda.
   */
  seoTitle?: string;
  /**
   * Descripción para Google, de 150 caracteres o menos.
   *
   * `bajada` es el lead completo: está escrito para leerse en la página, y
   * pasa los 300 caracteres. Google corta en ~155, así que usarla dejaba el
   * resultado partido a la mitad de la frase. Acá va la versión que se lee
   * entera en el buscador.
   */
  seoDescription?: string;
  titular: string;
  /**
   * El final de `titular` que el hero de la página pinta en gold. Tiene que
   * ser, letra por letra, el cierre del titular: si no coincide, el titular
   * sale entero en blanco.
   */
  destacado?: string;
  /** Lo que dice el hero de /producto/[slug]: una o dos oraciones. */
  entrada: string;
  /**
   * Lo que sigue a la entrada: el detalle que no entra en el hero. La página
   * lo muestra debajo de "Cómo funciona". Tiene que leerse solo.
   */
  ampliacion?: string;
  /**
   * `entrada` + `ampliacion` en un solo párrafo. No se escribe a mano: se
   * deriva al exportar. La usan el tour de /como-funciona y, si falta
   * `seoDescription`, la descripción para Google.
   */
  bajada: string;
  analogia?: string;
  casos: string[];
  /**
   * Preguntas frecuentes de esta página. Salen de lo que la propia página ya
   * dice (entrada, pasos, plan): nada que no esté publicado. Suman FAQPage.
   */
  faqs?: { pregunta: string; respuesta: string }[];
  /** Cómo funciona, en tres pasos. */
  pasos: { titulo: string; texto: string }[];
  /**
   * Pantalla de la app que lo muestra, en teléfono (components/app/mocks.tsx).
   * Las features sin maqueta de teléfono llevan `pantalla` en su lugar.
   */
  mock?: MockId;
  /**
   * Un segundo diseño del mismo producto, con otra marca: en el hero de
   * escritorio va detrás del primero para mostrar que cada comercio lo arma
   * a su manera. En celular no se muestra (el titular tiene que ser el LCP).
   */
  mock2?: MockId;
  /**
   * Pantalla del panel de escritorio que lo muestra: clave de
   * `pantallasPilares` en components/app/panel.tsx ("maps", "ficha",
   * "proteccion", "flashcard"…). La página de producto usa `mock` si existe y,
   * si no, `pantalla`. Toda feature tiene al menos una de las dos.
   */
  pantalla?: string;
  /** Ícono de la feature: la etiqueta del hero y su tarjeta en "El resto de la app". */
  glifo?: GlifoId;
  /**
   * Foto de "Para qué lo usan" (clave de content/fotos.ts). Ilustrativa: no
   * retrata a ningún cliente (AGENTS.md §4).
   */
  foto?: keyof typeof fotos;
  /**
   * Qué renglones de `planes.ts` hablan de esta feature: un fragmento del
   * `label` por renglón (sin distinguir mayúsculas). La página arma con eso
   * "En qué plan entra", plan por plan. El dato sigue viviendo en planes.ts:
   * acá solo se dice cuál mirar. Sin esto, la sección muestra solo el plan de
   * entrada (`desde`).
   */
  planes?: string[];
  /** En qué plan entra. */
  desde: "Free" | "Starter" | "Full";
};

const base: Omit<Feature, "bajada">[] = [
  {
    slug: "qr-dinamicos",
    nombre: "QR dinámicos",
    corto: "Un QR dinámico para lo que necesites hoy",
    seoTitle: "QR dinámicos editables con métricas de escaneo",
    faqs: [
      {
        pregunta: "¿Qué es un QR dinámico y en qué se diferencia de un QR común?",
        respuesta:
          "Un QR común lleva el destino codificado en el dibujo: si querés cambiarlo, tenés que generar otro e imprimir de nuevo. En un QR dinámico el dibujo impreso no cambia y el destino lo editás desde la app.",
      },
      {
        pregunta: "¿Puedo cambiar a dónde apunta el QR dinámico después de imprimirlo?",
        respuesta:
          "Sí. Cambiás el destino cuando quieras desde el celular, al instante: una promo, el menú de temporada, un formulario de turnos. El QR dinámico impreso sigue siendo el mismo.",
      },
      {
        pregunta: "¿En qué formatos puedo descargar el QR dinámico?",
        respuesta:
          "En PNG para las redes y en EPS o PDF en CMYK para la imprenta, así se lo pasás directo a tu diseñador.",
      },
      {
        pregunta: "¿Qué puedo medir de cada escaneo?",
        respuesta:
          "Cuántos escaneos hubo, cuántas personas distintas fueron, a qué hora y desde qué dispositivo. Los QR dinámicos están incluidos desde el plan Free.",
      },
    ],
    seoDescription:
      "Creá un QR dinámico y cambiá su destino cuando quieras desde el celular: una promo, un menú, un formulario. Con métricas de cada escaneo. Gratis en el plan Free.",
    titular: "Creá un QR dinámico que apunta a lo que vos decidas",
    destacado: "lo que vos decidas",
    entrada:
      "Cada cartel de FlashTag tiene su canal: Google, Instagram, WhatsApp. Cuando necesitás algo distinto, creás un QR dinámico desde la app: una promo, el menú de temporada, un formulario de turnos.",
    ampliacion:
      "El destino lo cambiás cuando quieras desde el celular, y cada escaneo queda medido: cuántos fueron, cuántas personas distintas, a qué hora y desde dónde.",
    analogia:
      "Es un QR dinámico que hoy dice una cosa y mañana otra, sin que nadie en el local tenga que hacer nada.",
    casos: [
      "El menú de temporada",
      "La promo de la semana",
      "Un formulario de turnos o reservas",
      "Medir qué campaña o qué pieza trajo gente de verdad",
      "Pasarle el vectorial en CMYK a tu diseñador o a la imprenta",
    ],
    pasos: [
      {
        titulo: "Creás el QR dinámico y lo descargás",
        texto:
          "Le ponés nombre y lo bajás en el formato que necesites: PNG para las redes, EPS o PDF en CMYK para la imprenta. Después va donde quieras: un flyer, un packaging, la vidriera.",
      },
      {
        titulo: "Elegís a dónde apunta",
        texto: "Una promo, un menú, un formulario, tu Link Page. Lo que necesites hoy.",
      },
      {
        titulo: "Lo cambiás y lo medís",
        texto:
          "Cambiás el destino desde el celular al instante y ves cuántos lo escanearon, cuándo y desde qué dispositivo.",
      },
    ],
    mock: "qr",
    glifo: "qr",
    foto: "panaderia",
    planes: ["qr dinámicos"],
    desde: "Free",
  },
  {
    slug: "carta-digital",
    nombre: "Carta digital y menú QR",
    corto: "Tu menú en el celular de cada mesa",
    seoTitle: "Carta digital y menú QR para tu restaurante",
    seoDescription:
      "Subí tu carta en PDF o en fotos y la IA la arma para el celular. QR por mesa, precios que cambiás sin reimprimir y qué platos se miran más. Desde Starter.",
    faqs: [
      {
        pregunta: "¿Qué es una carta digital con QR dinámico?",
        respuesta:
          "Es tu menú en el celular del cliente: escanea el QR dinámico de la mesa y ve tu carta al instante, sin descargar ninguna app.",
      },
      {
        pregunta: "¿Tengo que cargar todos los platos a mano?",
        respuesta:
          "No. Subís tu carta en PDF o le sacás fotos con el celular y la IA la convierte en una carta para el celular, con categorías, platos y precios. Queda sin publicar hasta que la revisás, y lo que la IA no pudo leer bien queda marcado. También podés subir el PDF tal cual o armarla desde cero.",
      },
      {
        pregunta: "¿Puedo cambiar platos y precios sin reimprimir?",
        respuesta:
          "Sí. Los cambiás desde la app y el cambio se ve en todas las mesas. Si sube todo, aplicás un aumento general con vista previa y lo podés deshacer. Un plato que se terminó queda «no disponible» hasta la hora que digas.",
      },
      {
        pregunta: "¿Puedo saber qué platos mira más la gente?",
        respuesta:
          "Sí. Ves las visitas a la carta por día y por hora, los platos más vistos y qué mesas la abren más. También cuántos tocaron «Dejanos tu reseña», el WiFi o «Cómo llegar» desde la carta.",
      },
      {
        pregunta: "¿Sirve solo para restaurantes?",
        respuesta:
          "No. Sirve para cualquier local con un menú o una lista de precios: cafés, bares, heladerías, panaderías o el restaurante de un hotel.",
      },
      {
        pregunta: "¿Desde qué plan está incluida?",
        respuesta: "Desde el plan Starter. El plan Free no la incluye.",
      },
    ],
    titular: "Tu carta, en el celular de cada mesa",
    destacado: "de cada mesa",
    entrada:
      "Subís tu carta en PDF o en fotos y la IA la arma para el celular, con categorías, platos, precios y fotos. Tu cliente escanea el QR de la mesa y la ve al instante, sin descargar nada.",
    ampliacion:
      "Cada mesa tiene su QR, así que la carta sabe dónde está sentado el cliente («Estás en la mesa 12»). Cambiás precios uno por uno o con un aumento general, marcás platos Sin TACC, veganos o recomendados, y sumás un aviso de bienvenida para la promo de la semana. El cliente puede armar su pedido en el celular y mostrárselo al mozo. Y la misma carta la publicás como menú de tu ficha de Google, con un botón.",
    analogia: "Es la carta de siempre, pero no la volvés a imprimir nunca más y te dice qué platos se miran.",
    casos: [
      "Subir precios sin reimprimir la carta",
      "El plato del día, cargado a la mañana",
      "Saber qué platos se miran más y a qué hora",
      "Que el que busca «sin TACC» o «vegano» lo encuentre en un toque",
      "La misma carta en las mesas, en tu Link Page y en tu ficha de Google",
    ],
    pasos: [
      {
        titulo: "Subís tu carta",
        texto: "En PDF o en fotos: la IA la arma para el celular y vos la revisás antes de publicar. O la armás desde cero.",
      },
      {
        titulo: "La conectás a cada mesa",
        texto: "Un cartel o un sticker de FlashTag por mesa: la carta muestra en qué mesa y en qué local está el cliente.",
      },
      {
        titulo: "La cambiás y la medís",
        texto: "Un precio nuevo o un plato del día se ve al toque en todas las mesas. Y ves qué platos se miran más.",
      },
    ],
    mock: "carta",
    glifo: "menu",
    foto: "restaurante",
    planes: ["carta digital"],
    desde: "Starter",
  },
  /* Reservas (14/12/2026): flag `reservas` abierto desde Starter. El copy sale
     de docs/producto/reservas-v1.md y reservas-v2.md de la app. NO se vende lo
     que cuelga de flags cerrados: la seña y el cobro de packs con Mercado Pago
     (`mercadopago_integracion`), Google Calendar (`reservas_google_calendar`),
     ni lo pendiente (WhatsApp, Reserve with Google, sectores). Los avisos al
     cliente salen por mail. Todavía sin captura: el hero va en una columna. */
  {
    slug: "reservas",
    nombre: "Reservas online",
    corto: "Mesas, turnos y clases sin atender el teléfono",
    seoTitle: "Sistema de reservas online para restaurantes, turnos y clases",
    seoDescription:
      "Tus clientes reservan mesa, turno o clase desde el QR, Instagram o Google, sin llamar. Recordatorio por mail, lista de espera y pedido de reseña. Desde Starter.",
    faqs: [
      {
        pregunta: "¿Mis clientes necesitan una cuenta o una app para reservar?",
        respuesta:
          "No. Entran a tu página de reservas desde el QR, tu Instagram o tu ficha de Google, eligen día, horario y cuántos son, dejan sus datos y listo. Una pregunta por pantalla.",
      },
      {
        pregunta: "¿Sirve para turnos y clases, o solo para restaurantes?",
        respuesta:
          "Sirve para los tres. Hay plantillas para restaurantes y bares (cupo por turno y plano de mesas), para estética y peluquerías (turno con profesional o cabina), para gimnasios y estudios (clases con cupo) y para consultas o reuniones.",
      },
      {
        pregunta: "¿Qué pasa si el cliente no viene?",
        respuesta:
          "Le llega un recordatorio por mail antes del turno con un botón para confirmar que va, cambiar el horario o cancelar dentro de tu política. En el panel marcás quién vino y quién no, y ves cuántas ausencias tiene cada cliente.",
      },
      {
        pregunta: "¿Qué pasa cuando un día se llena?",
        respuesta:
          "El cliente se anota en la lista de espera y, si se libera un lugar, le llega un mail para reservarlo. Nadie tiene que llamar a nadie.",
      },
      {
        pregunta: "¿Desde qué plan está incluida?",
        respuesta:
          "Desde el plan Starter, con una agenda. Full trae tres agendas y Evolution, diez: por ejemplo, una por sucursal o una por profesional.",
      },
    ],
    titular: "Que te reserven sin llamarte, a cualquier hora",
    destacado: "a cualquier hora",
    entrada:
      "Tus clientes reservan mesa, turno o clase desde el QR de tu local, tu Instagram o tu ficha de Google, con tu logo y tus colores. Ven qué días hay lugar, eligen horario y les llega la confirmación por mail.",
    ampliacion:
      "Antes del turno reciben un recordatorio para confirmar que van, cambiar el horario o cancelar a tiempo. Si un día se llena, se anotan en la lista de espera y les avisa solo cuando se libera un lugar. Y después de la visita les pide la reseña de Google, que es el momento en que están más contentos.",
    analogia: "Es una recepcionista que atiende a las tres de la mañana, no se olvida de nadie y además te consigue reseñas.",
    casos: [
      "Mesas para el fin de semana, sin el teléfono sonando en pleno servicio",
      "Turnos con cada profesional, o con «cualquiera disponible»",
      "Clases con cupo, packs y abonos mensuales",
      "Menos ausencias, con recordatorio y «confirmo que voy»",
      "Pedir la reseña al día siguiente de la visita",
    ],
    pasos: [
      {
        titulo: "Elegís tu plantilla",
        texto:
          "Restaurante, estética, gimnasio o consultas. Cargás servicios, mesas o profesionales y tu horario, que se puede traer de tu ficha de Google.",
      },
      {
        titulo: "Compartís tu link",
        texto: "En el cartel de la mesa, tu Link Page, la bio de Instagram o tu ficha de Google. Cada reserva queda registrada con su origen.",
      },
      {
        titulo: "Atendés desde el panel",
        texto:
          "La vista del día con quién llega, el plano de mesas, los sin turno y el historial de cada cliente. Marcás quién vino y el resto sale solo por mail.",
      },
    ],
    glifo: "calendario",
    foto: "gimnasio",
    planes: ["reservas"],
    desde: "Starter",
  },
  {
    slug: "link-pages",
    nombre: "Link Pages",
    corto: "Tu minisitio con métricas por botón",
    seoTitle: "Link Pages: tu minisitio con WhatsApp y menú",
    faqs: [
      {
        pregunta: "¿Qué es una Link Page?",
        respuesta:
          "Es un minisitio propio con botones a WhatsApp, Google Maps, menú, catálogo, redes y promos. Lleva tu marca y lo editás en un minuto.",
      },
      {
        pregunta: "¿Necesito un diseñador o saber programar?",
        respuesta: "No. Elegís tu logo, tus colores y los botones que quieras, sin diseñador ni código.",
      },
      {
        pregunta: "¿Puedo saber qué botones usan mis clientes?",
        respuesta:
          "Sí. Ves las visitas, los clics por botón y de dónde llegó cada una. Si nadie toca \"Reservar\", ya sabés qué cambiar.",
      },
      {
        pregunta: "¿La Link Page tiene costo?",
        respuesta:
          "No. La Link Page está incluida en el plan Free, que es gratis para siempre: creás tu cuenta y la armás sin tarjeta. Los planes pagos suman más Link Pages por cuenta.",
      },
    ],
    seoDescription:
      "Tu minisitio con botones a WhatsApp, menú, reservas y redes. Con tu marca, editable en un minuto y con los clics medidos por botón. Gratis en el plan Free.",
    titular: "Tu minisitio, conectado al cartel de tu local",
    destacado: "al cartel de tu local",
    entrada:
      "Un lugar propio con botones a WhatsApp, Google Maps, menú, catálogo, redes y promos. Con tu marca, editable en un minuto, y con analítica completa: visitas, clics por botón y de dónde llegó cada una.",
    casos: [
      "Reservas y turnos sin llamadas",
      "Catálogo completo desde la góndola",
      "Todas tus redes en un solo lugar",
      "Saber qué botón se lleva los clics y cuál sobra",
    ],
    pasos: [
      {
        titulo: "Armás la página",
        texto: "Logo, colores y los botones que quieras. Sin diseñador ni código.",
      },
      {
        titulo: "La conectás al QR dinámico",
        texto: "Un cartel, una vidriera o tu bio de Instagram: todos llevan al mismo lugar.",
      },
      {
        titulo: "Mirás qué tocan",
        texto:
          "Visitas, clics por botón y origen de cada una. Si nadie toca 'Reservar', ya sabés qué cambiar.",
      },
    ],
    mock: "links",
    mock2: "links2",
    glifo: "link",
    foto: "barberia",
    planes: ["link page"],
    desde: "Free",
  },
  {
    slug: "resenas-ia",
    nombre: "Reseñas con IA",
    corto: "Respuestas automáticas con la voz de tu marca",
    seoTitle: "Responder reseñas de Google con IA, automático",
    faqs: [
      {
        pregunta: "¿Cómo responde FlashTag mis reseñas de Google?",
        respuesta:
          "Conectás tu cuenta de Google Business y FlashTag responde cada reseña con la voz de tu marca. Vos definís el tono, el saludo, la firma y las palabras que usás y las que no.",
      },
      {
        pregunta: "¿Puedo aprobar las respuestas antes de que se publiquen?",
        respuesta:
          "Sí. Podés revisar cada respuesta antes de publicar o dejar que salgan solas. Las reseñas de 1 a 3 estrellas siempre requieren tu aprobación.",
      },
      {
        pregunta: "¿Qué es el filtro de reseñas?",
        respuesta:
          "Es una landing previa que activás en tus carteles de Google: el cliente contento sigue a Google y el disconforme te escribe a vos, antes de que sea una reseña pública.",
      },
      {
        pregunta: "¿Desde qué plan puedo usar Reseñas con IA?",
        respuesta:
          "Desde el plan Starter. El plan Free no la incluye. Para usarla conectás tu cuenta de Google Business, y cada plan pago trae un cupo mensual de reseñas respondidas con IA que podés ver en Precios.",
      },
    ],
    seoDescription:
      "Conectá tu Google Business y FlashTag responde cada reseña con la voz de tu marca. Vos definís el tono y aprobás antes de publicar. Desde el plan Starter.",
    titular: "Tus reseñas de Google, respondidas solas y con tu voz",
    destacado: "con tu voz",
    entrada:
      "Conectás tu cuenta de Google Business y FlashTag responde cada reseña de forma automática, con la voz de tu marca: vos definís el tono, cómo saludás, qué palabras usás y cuáles no.",
    ampliacion:
      "Podés revisar cada respuesta antes de publicar o dejar que salgan solas. Y con el filtro de reseñas, activás en tus carteles de Google una landing previa: el cliente contento sigue a Google y el disconforme te escribe a vos, antes de que sea una reseña pública.",
    casos: [
      "Las de 5 estrellas, respondidas sin repetirte",
      "Una reseña negativa, con el tono justo",
      "Filtrar las malas reseñas antes de que lleguen a Google",
      "Mejor posición en Google Maps sin esfuerzo",
    ],
    pasos: [
      {
        titulo: "Conectás Google",
        texto: "Un clic en 'Conectar Google' y tus fichas aparecen en la app.",
      },
      {
        titulo: "Definís tu voz",
        texto: "Tono, saludo, firma, palabras prohibidas. La IA responde como vos.",
      },
      {
        titulo: "Se responden solas",
        texto: "Automático, o con tu aprobación antes de publicar. Vos elegís.",
      },
    ],
    mock: "resenas",
    glifo: "estrella",
    foto: "restaurante",
    planes: ["reseñas con ia", "cuenta", "filtro de reseñas"],
    desde: "Starter",
  },
  {
    slug: "metricas",
    nombre: "Métricas",
    corto: "Cómo interactúan con cada producto",
    seoDescription:
      "Escaneos totales y únicos, mapa de calor por hora, ranking de ciudades y export a CSV. Mirá qué funciona en tu local y qué conviene cambiar.",
    seoTitle: "Métricas de QR dinámicos: qué medís en cada escaneo",
    faqs: [
      {
        pregunta: "¿Qué mide FlashTag en cada escaneo?",
        respuesta:
          "Totales, únicos y visitas; el día y la hora en un mapa de calor; la ciudad, el dispositivo y qué producto lo generó.",
      },
      {
        pregunta: "¿Tengo que configurar algo para medir?",
        respuesta:
          "No. Cada escaneo, toque NFC, giro de ruleta y canje queda registrado sin configurar nada.",
      },
      {
        pregunta: "¿Puedo exportar los datos?",
        respuesta:
          "Sí. Desde el plan Starter exportás las métricas a CSV o Excel y las cruzás con tus ventas. El ranking del equipo también sale en PDF con tu marca. En el plan Free las ves en el panel, sin exportación.",
      },
      {
        pregunta: "¿Desde qué plan puedo ver las métricas?",
        respuesta:
          "Desde el plan Free, que es gratis: ves los escaneos y los clics de tus QR dinámicos. Los planes pagos suman las métricas avanzadas de Google Business y la exportación a CSV.",
      },
    ],
    titular: "Métricas de cómo tus clientes interactúan con tu negocio",
    destacado: "con tu negocio",
    entrada:
      "FlashTag te muestra cuántos escanean el cartel de Google, cuántos siguen tu Instagram, cuántos giran la ruleta y cuándo lo hacen. Todo en un panel en tiempo real que te dice qué está funcionando en tu local y qué conviene cambiar.",
    ampliacion:
      "Totales, únicos y visitas contra el período anterior; día y hora en un mapa de calor; ciudad, dispositivo y si llegó por QR o por NFC. Si conectás tu ficha de Google, también las palabras con las que te buscaron y cuánto vale cada llamada o cada «cómo llegar». Y cada módulo tiene sus números: los platos más vistos de la carta, las reservas por origen y las ausencias, las reseñas que consiguió cada persona del equipo.",
    casos: [
      "Qué producto genera más interacción",
      "Cuánta gente usa la ruleta cada semana",
      "Cuántos clientes vuelven por la fidelidad",
      "En qué horarios conviene reforzar el local",
      "Con qué palabras te encuentran en Google",
      "Qué persona del equipo consigue más reseñas",
    ],
    pasos: [
      {
        titulo: "Se mide solo",
        texto: "Cada escaneo, toque NFC, giro y canje queda registrado. Sin configurar nada.",
      },
      {
        titulo: "Lo ves en el celular",
        texto: "Un panel con lo que importa: productos, horarios, ruleta, fidelidad, recurrencia.",
      },
      {
        titulo: "Decidís con datos",
        texto:
          "Ajustás premios, horarios y ubicación de cada producto según lo que muestra el panel. Y volvés a medir la semana siguiente.",
      },
    ],
    mock: "metricas",
    glifo: "barras",
    planes: ["métricas", "csv"],
    desde: "Free",
  },
  {
    slug: "fidelidad",
    nombre: "Programa de fidelidad",
    corto: "Una comunidad que te elige y vuelve",
    seoTitle: "Fidelidad digital en Apple y Google Wallet",
    faqs: [
      {
        pregunta: "¿Mis clientes tienen que descargar una app?",
        respuesta:
          "No. Escanean el QR dinámico o apoyan el teléfono y guardan la tarjeta en Apple Wallet o Google Wallet.",
      },
      {
        pregunta: "¿Qué tipos de programa puedo armar?",
        respuesta:
          "Sellos, puntos, cashback, descuentos, cupones, membresías, gift cards o packs de sesiones. Elegís la modalidad, ponés tu logo y definís tu esquema de premios.",
      },
      {
        pregunta: "¿Cómo canjea un premio el cliente?",
        respuesta:
          "Muestra el código desde su celular, vos lo validás en la app y el canje queda registrado.",
      },
      {
        pregunta: "¿Desde qué plan está incluido?",
        respuesta:
          "Desde el plan Starter; el plan Free no lo incluye. Cada plan pago tiene un tope de miembros activos que crece con el plan: el detalle está en la página de Precios.",
      },
    ],
    seoDescription:
      "Sellos, puntos, cashback o membresías en Apple Wallet y Google Wallet. Tu cliente no descarga ninguna app: escanea y la guarda. Desde el plan Starter.",
    titular: "Tu programa de fidelidad, en la billetera del celular de tu cliente",
    destacado: "de tu cliente",
    entrada:
      "Con FlashTag armás sellos, puntos, cashback, descuentos, cupones, membresías, gift cards o packs de sesiones: elegís la modalidad, le ponés tu logo y tu esquema de premios. Tu cliente no descarga ninguna app: escanea y la guarda en Apple Wallet o Google Wallet.",
    ampliacion:
      "Con la tarjeta en su billetera, le mandás push gratis, lo saludás en su cumpleaños y lo premiás por traer amigos.",
    analogia:
      "Es la tarjeta de sellos de toda la vida, pero vive al lado de su tarjeta de embarque y su SUBE: no se pierde, y te dice quién volvió.",
    casos: [
      "El café número 10 es gratis",
      "Una membresía mensual con cupo de clases",
      "Una gift card para regalar en fechas especiales",
      "Puntos extra por traer a un amigo",
    ],
    pasos: [
      {
        titulo: "Diseñás tu tarjeta",
        texto: "Tu logo, tus colores y el esquema de puntos o visitas que elijas.",
      },
      {
        titulo: "El cliente la guarda en su Wallet",
        texto: "Escanea o apoya el teléfono y la agrega a Apple Wallet o Google Wallet. Sin descargar nada.",
      },
      {
        titulo: "Canjea desde el celular",
        texto: "Muestra el código, vos lo validás en la app. Queda registrado.",
      },
    ],
    mock: "fidelidad",
    mock2: "fidelidad2",
    glifo: "corona",
    foto: "cafe",
    planes: ["programa de fidelidad"],
    desde: "Starter",
  },
  {
    slug: "ruleta",
    nombre: "Ruleta de premios",
    corto: "Una experiencia gamificada con tu marca",
    seoTitle: "Ruleta de premios con QR dinámico para tu local",
    seoDescription:
      "El cliente escanea, gira y se lleva un premio. Vos elegís premios, colores y porcentaje de suerte. Gratis con la compra de tu producto FlashTag.",
    titular: "Divertí a tus clientes y dales algo a cambio",
    destacado: "dales algo a cambio",
    entrada:
      "Una experiencia gamificada con tu marca: el cliente escanea, gira la ruleta y se lleva un premio. Vos la personalizás entera: los premios, los colores de cada casillero y el porcentaje de suerte de cada uno.",
    ampliacion:
      "La excusa perfecta para que dejen la reseña o te sigan en tus redes. Y cada giro se mide: cuántos, a qué hora y qué premio salió. Si compraste un producto FlashTag, la primera ruleta va incluida en el plan Free.",
    casos: [
      "Un giro a cambio de una reseña",
      "Premios distintos por franja horaria",
      "Lanzamientos y fechas especiales",
      "Ajustar los porcentajes de suerte con los datos en la mano",
    ],
    pasos: [
      {
        titulo: "Armás tu ruleta",
        texto: "Premios, colores y porcentaje de suerte de cada casillero. Con tope diario si querés.",
      },
      {
        titulo: "Lo linkeás al QR dinámico",
        texto: "Desde un QR dinámico, tu Link Page o el cartel del mostrador.",
      },
      {
        titulo: "Validás el premio y medís",
        texto:
          "El cliente muestra el código, vos lo marcás como canjeado y el giro queda registrado en tus métricas.",
      },
    ],
    mock: "ruleta",
    mock2: "ruleta2",
    glifo: "ruleta",
    foto: "heladeria",
    planes: ["ruleta"],
    // Desde el 29/09/2026 la primera ruleta entra en Free con un producto
    // FlashTag asociado; Starter sube a 3. Ver planes.ts.
    desde: "Free",
  },
  {
    slug: "pixeles",
    nombre: "Píxeles de Google y Meta",
    corto: "Tus escaneos, en Google Analytics y Meta Ads",
    seoDescription:
      "Pegás tu ID de Google Analytics o de Meta Pixel y cada escaneo llega a tus campañas. Armá remarketing con quien pasó por tu local.",
    seoTitle: "Píxel de Meta y Google Analytics para tus QR dinámicos",
    titular: "Conectá tus QR dinámicos con Google Analytics y Meta",
    destacado: "Google Analytics y Meta",
    entrada:
      "Pegás en la app el ID de tu Google Analytics 4 o de tu Meta Pixel, y cada escaneo de tus QR dinámicos, cada visita a tu Link Page y cada giro de la ruleta llega a las herramientas que ya usás. Si trabajás con Google Tag Manager, lo sumás en cada Link Page.",
    ampliacion:
      "Sirve para armar públicos de remarketing con la gente que pasó por tu local, medir qué escaneo terminó en una venta y comparar el cartel con tus anuncios en el mismo panel.",
    analogia:
      "Es ponerle a tu cartel el mismo píxel que tiene tu sitio: quien lo escaneó en el local entra a tus públicos de Meta y a tus informes de Google como cualquier otra visita.",
    casos: [
      "Remarketing en Instagram a quienes escanearon en el local",
      "Medir cuántas ventas online arrancaron en un flyer",
      "Comparar el cartel del mostrador contra tus anuncios",
    ],
    pasos: [
      {
        titulo: "Copiás el ID",
        texto: "El Measurement ID de Google Analytics (G-…) o el ID numérico de tu Meta Pixel. Para tus Link Pages, también el contenedor de Tag Manager (GTM-…).",
      },
      {
        titulo: "Lo pegás en la app",
        texto: "En 'Anuncios y medición', una sola vez para toda la cuenta. Tag Manager y el seguimiento de los clics se activan en el editor de cada Link Page.",
      },
      {
        titulo: "Lo ves donde siempre",
        texto: "Escaneos y clics aparecen en Google Analytics o en Meta como una visita más. Sin instalar nada.",
      },
    ],
    mock: "pixeles",
    glifo: "objetivo",
    foto: "agencia",
    planes: ["píxeles"],
    desde: "Starter",
  },
  /* ── Sumadas en diciembre de 2026 ────────────────────────────────────
     Tres funcionalidades que la app ya tiene abiertas a sus clientes y que el
     sitio solo nombraba en los pilares de la home. El copy sale del código y
     de la documentación de la app (docs/google-tu-negocio.md, lib/seo-local,
     docs/producto/flashcard-v1.md) y del estado de sus feature flags en
     producción al 26/11/2026: seo_local desde Starter, ficha_completa y
     flashcard_enabled para todos. Si la app cambia, se corrige acá. */
  {
    slug: "posicion-en-maps",
    nombre: "Posición en Maps",
    corto: "En qué puesto salís, cuadra por cuadra",
    seoTitle: "Posición en Google Maps: medí tu puesto",
    seoDescription:
      "Elegí una búsqueda y mirá en qué puesto aparece tu local en Google Maps desde cada punto del barrio, y quién te gana. Desde el plan Starter.",
    titular: "Mirá en qué puesto aparece tu local en Maps, cuadra por cuadra",
    destacado: "cuadra por cuadra",
    entrada:
      "Elegís una búsqueda, como «café de especialidad» o «peluquería», y FlashTag te muestra en qué puesto aparece tu local en Google Maps desde distintos puntos del barrio, y quién aparece antes que vos en cada uno.",
    ampliacion:
      "La posición en Maps cambia según dónde está parado el que busca: a dos cuadras podés salir primero y a diez no aparecer. Por eso se mide con una grilla de puntos alrededor de tu local. Con cada medición ves el mapa, tu puntaje de visibilidad, hasta dónde llegás en el top 3, el top 20 de cada punto y qué competidores te ganan; a partir de la segunda, también si vas subiendo o bajando. Las recomendaciones te dicen qué tienen los que te ganan (categoría, reseñas, nota) y te llevan a la pantalla donde se arregla. Y la misma búsqueda la replicás en tus otras sucursales. Cada empresa tiene un cupo mensual de mediciones, que se renueva solo.",
    analogia:
      "Es como pararte en cada esquina del barrio, buscar tu rubro en el celular y anotar en qué puesto salís.",
    casos: [
      "Saber en qué cuadras ganás y en cuáles no aparecés",
      "Ver qué competidor te gana en cada punto",
      "Medir si lo que hacés con tu ficha y tus reseñas te hace subir",
      "Seguir una búsqueda todas las semanas, sin acordarte",
      "Elegir qué palabras clave pelear: «brunch en Palermo» no es lo mismo que «restaurante»",
    ],
    pasos: [
      {
        titulo: "Elegís la búsqueda",
        texto: "Una palabra clave por búsqueda, como la escribiría tu cliente, y la sucursal que querés medir.",
      },
      {
        titulo: "Armás la grilla",
        texto:
          "Cuántos puntos, a qué distancia entre sí y con qué forma: cuadrada, rombo o círculo. Podés sacar los puntos que no te interesan.",
      },
      {
        titulo: "Medís y comparás",
        texto:
          "La medición tarda entre 5 y 45 minutos. La repetís cuando quieras o la dejás programada: semanal o diaria.",
      },
    ],
    pantalla: "maps",
    glifo: "ubicacion",
    planes: ["seo local"],
    desde: "Starter",
  },
  {
    slug: "ficha-de-google",
    nombre: "Ficha de Google",
    corto: "Tu ficha al día y protegida, sin entrar a Google",
    seoTitle: "Ficha de Google Business: gestión y protección",
    seoDescription:
      "Editá horarios, feriados, fotos y publicaciones de tu ficha de Google desde FlashTag. Con auditoría sobre 100 y protección ante cambios de terceros.",
    titular: "Tu ficha de Google al día y protegida, sin entrar a Google",
    destacado: "sin entrar a Google",
    entrada:
      "Conectás tu ficha de Google Business y la manejás desde FlashTag: descripción, teléfono, web, horarios y feriados, categorías secundarias, atributos, servicios con precio, el menú, fotos y publicaciones de novedades, eventos y ofertas. Los cambios se publican en Google al guardar, en una sucursal o en todas.",
    ampliacion:
      "Además la cuida: cada 15 minutos revisa si alguien cambió tu horario, tu teléfono, tu web, tu descripción o el estado del local, y lo vuelve a como lo dejaste. Si lo que cambió es el nombre, la dirección o la categoría, te avisa. La auditoría le pone una nota sobre 100 a tu ficha, con la lista de qué falta y dónde se arregla. El nombre, la dirección y la categoría principal se siguen cambiando en Google: son cambios sensibles y la app no los toca.",
    analogia: "Es tener a alguien mirando tu vidriera de Google todo el día, que además te dice qué le falta.",
    casos: [
      "Cargar el horario de un feriado sin entrar a Google",
      "Que nadie te cambie el teléfono o el horario sin que te enteres",
      "Saber qué le falta a tu ficha, con una nota sobre 100",
      "Publicar novedades en Google, o dejarlas programadas",
      "Sumar categorías y servicios para aparecer en más búsquedas",
      "Publicar tu carta de FlashTag como menú de la ficha",
    ],
    pasos: [
      {
        titulo: "Conectás Google",
        texto: "Entrás con la cuenta de Google que administra tu ficha y elegís qué sucursales sumar.",
      },
      {
        titulo: "La completás",
        texto: "La auditoría te dice qué falta: descripción, horarios, fotos, publicaciones. Lo cargás desde la app.",
      },
      {
        titulo: "Queda protegida",
        texto: "FlashTag revisa tu ficha cada 15 minutos y revierte los cambios que no hiciste vos.",
      },
    ],
    pantalla: "ficha",
    glifo: "escudo",
    planes: ["cuenta"],
    desde: "Starter",
  },
  {
    slug: "flashcard",
    nombre: "FlashCard",
    corto: "Tu tarjeta de presentación, en un QR dinámico",
    seoTitle: "FlashCard: tarjeta de presentación digital con QR dinámico",
    seoDescription:
      "Tu tarjeta de presentación digital: foto, cargo, WhatsApp y redes en un QR dinámico. El que la abre guarda tu contacto en un toque. Una gratis por cuenta.",
    titular: "Tu tarjeta de presentación, siempre al día y en un QR dinámico",
    destacado: "en un QR dinámico",
    entrada:
      "Cargás tus datos una vez (foto, nombre, cargo, teléfono, WhatsApp, mail, redes y web), elegís una plantilla y un color, y compartís tu tarjeta con un QR dinámico o un link. El que la abre guarda tu contacto en un toque.",
    ampliacion:
      "Si cambiás de teléfono o de cargo, la editás desde la app y el mismo QR dinámico muestra los datos nuevos: no hay que reimprimir nada. También la podés llevar en la Wallet del celular. Cada cuenta tiene una FlashCard gratis; desde el plan Starter podés sumar más, una por vendedor.",
    analogia: "Es la tarjeta personal de siempre, pero que no se termina, no se pierde y se actualiza sola.",
    casos: [
      "Que cada vendedor tenga su tarjeta, con su WhatsApp",
      "Pasarle tu contacto a un cliente sin dictar el número",
      "Cambiar un dato sin reimprimir tarjetas",
      "Llevarla en la Wallet del celular",
    ],
    pasos: [
      {
        titulo: "Cargás tus datos",
        texto: "Foto, nombre, cargo, empresa, teléfono, mail, WhatsApp, redes, web y dirección.",
      },
      {
        titulo: "Elegís el diseño",
        texto: "Una plantilla y un color. Arranca con los colores y el logo de tu marca.",
      },
      {
        titulo: "La compartís",
        texto: "Por QR dinámico o por link. Quien la abre te llama, te escribe o guarda tu contacto en un toque.",
      },
    ],
    mock: "flashcard",
    mock2: "flashcard2",
    pantalla: "flashcard",
    glifo: "tarjeta",
    foto: "tienda",
    desde: "Free",
  },
];

export const features: Feature[] = base.map((f) => ({
  ...f,
  bajada: [f.entrada, f.ampliacion].filter(Boolean).join(" "),
}));

/** Las que tienen maqueta de teléfono: las que recorre el tour de /como-funciona. */
export const featuresConMaqueta = features.filter(
  (f): f is Feature & { mock: MockId } => Boolean(f.mock),
);

export const featurePorSlug = (slug: string) =>
  features.find((f) => f.slug === slug);

/** Los 4 pasos de la home: la misma fuente que /como-funciona, numerada. */
export const pasos = pasosBase.map((p, i) => ({ n: i + 1, ...p }));
