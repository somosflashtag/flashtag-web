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
    seoTitle: "Reservas, carta digital QR y reseñas para restaurantes",
    glifo: "taza",
    resumen: "Restaurantes, cafés, bares y heladerías.",
    claves: ["Reservas online sin llamadas", "Carta digital con QR por mesa", "Reseñas y posición en Maps"],
    titular: "Que la mesa de hoy sea",
    destacado: "la reserva de mañana.",
    bajada:
      "Reservas online sin atender el teléfono, tu carta en el QR de cada mesa, reseñas en el momento justo y tu local arriba en Google Maps cuando buscan dónde comer. Y cada número, en el mismo panel.",
    metaDescripcion:
      "Reservas online, carta digital con QR por mesa, reseñas de Google con IA y posición en Maps para restaurantes, cafés y bares. Todo medido en un panel.",
    actividad: [
      { glifo: "calendario", titulo: "Reserva para 4, sábado 21 h" },
      { glifo: "menu", titulo: "Mesa 7 abrió la carta" },
      { glifo: "estrella", titulo: "Mesa 4 dejó 5 ★" },
      { glifo: "trofeo", titulo: "Sofi sumó otra reseña" },
    ],
    setup: {
      titulo: "Lo que conviene poner en tu local",
      bajada: "Cuatro piezas, cada una en su lugar: la mesa, tu link de reservas, la caja y la Wallet de tu cliente.",
      piezas: [
        { glifo: "menu", titulo: "Carta digital en cada mesa", texto: "Cada mesa con su QR: el cliente ve tu carta y vos sabés desde qué mesa la abrió.", etiqueta: "Carta digital", feature: "carta-digital" },
        { glifo: "calendario", titulo: "Reservas desde tu link", texto: "En tu Instagram, tu ficha de Google y el cartel de la mesa: reservan a cualquier hora.", etiqueta: "Reservas online", feature: "reservas" },
        { glifo: "cartel", titulo: "Cartel de Google en la caja", texto: "El cliente escanea mientras paga, que es cuando está más contento.", etiqueta: "Cartel 14 × 14", feature: "resenas-ia", cartel: CARTEL_GOOGLE },
        { glifo: "corona", titulo: "Club de sellos", texto: "“El 10° café es gratis”, en Apple y Google Wallet.", etiqueta: "Programa de fidelidad", feature: "fidelidad", cartel: CARTEL_CLUB },
      ],
    },
    soluciones: {
      titulo: "Lo que resuelve en tu restaurante",
      bajada: "Seis cosas que pasan en cualquier salón, y qué hace FlashTag con cada una.",
      items: [
        {
          glifo: "calendario",
          etiqueta: "Reservas",
          problema: "El viernes a la noche el teléfono no para de sonar",
          solucion:
            "Tus clientes reservan desde tu Instagram, tu ficha de Google o el QR de la mesa, viendo qué turnos tienen lugar. Vos ves la noche entera en el plano de mesas, combinás mesas para un grupo y anotás a los que llegan sin reserva.",
          resultado: "Menos llamadas en pleno servicio y ninguna reserva perdida por no atender.",
          feature: "reservas",
        },
        {
          glifo: "alerta",
          etiqueta: "Ausencias",
          problema: "Reservan, no vienen y la mesa queda vacía",
          solucion:
            "Antes de la reserva les llega un mail para confirmar que van, cambiar el horario o cancelar dentro de tu política. Si se libera una mesa, la lista de espera se entera sola. Y en el panel ves cuántas veces faltó cada cliente.",
          resultado: "La mesa que se cae vuelve a ocuparse, sin que nadie llame a nadie.",
          feature: "reservas",
        },
        {
          glifo: "menu",
          etiqueta: "Carta",
          problema: "Cada aumento es reimprimir la carta",
          solucion:
            "Subís tu carta en PDF o en fotos y la IA la arma para el celular. Aplicás un aumento general con vista previa, marcás lo que se terminó y destacás los platos Sin TACC, veganos o recomendados.",
          resultado: "Los precios al día en todas las mesas el mismo día que cambian.",
          feature: "carta-digital",
        },
        {
          glifo: "estrella",
          etiqueta: "Reseñas",
          problema: "Se van contentos y nadie lo cuenta en Google",
          solucion:
            "El cartel en la caja, la tarjeta NFC de cada mozo y, al día siguiente de una reserva, un mail que pide la reseña. La IA las responde con la voz de tu marca; las de 1 a 3 estrellas pasan antes por vos.",
          resultado: "Reseñas nuevas todas las semanas, y ninguna sin responder.",
          feature: "resenas-ia",
        },
        {
          glifo: "ubicacion",
          etiqueta: "Google Maps",
          problema: "Buscan dónde comer cerca y aparece tu competencia",
          solucion:
            "Medís en qué puesto salís en Maps para cada búsqueda, cuadra por cuadra, y quién te gana. Completás tu ficha desde la app: categorías, horarios especiales, atributos y tu carta publicada como menú de Google.",
          resultado: "Sabés qué búsquedas ganás, cuáles no y qué cambiar para subir.",
          feature: "posicion-en-maps",
        },
        {
          glifo: "barras",
          etiqueta: "Estadísticas",
          problema: "No sabés qué mozo, qué plato ni qué horario rinde",
          solucion:
            "Cada mozo suma reseñas a su nombre en el ranking. La carta te muestra los platos más vistos y qué mesas la abren; las reservas, de dónde llegan y cuántos no vinieron.",
          resultado: "Decidís la carta, los turnos del equipo y los premios con datos, no a ojo.",
          feature: "metricas",
        },
      ],
    },
    google: {
      titulo: "Que te encuentren, y sepas qué funciona",
      bajada:
        "Elegís las búsquedas que te importan y medís en qué puesto salís en Google Maps desde cada cuadra del barrio. En gastronomía «restaurante» casi no se gana: se pelean las búsquedas que dicen qué y dónde.",
      busquedas: ["parrilla en Palermo", "brunch cerca", "café de especialidad", "restaurante con terraza", "sin TACC cerca", "pizzería abierta ahora"],
    },
    medicion: [
      { glifo: "menu", titulo: "Los platos más vistos", texto: "Qué se mira de tu carta, qué no, y si la promo de la semana funcionó." },
      { glifo: "barras", titulo: "Mesas y horarios", texto: "Qué mesas abren la carta y a qué hora se llena el local, en un mapa de calor." },
      { glifo: "calendario", titulo: "Reservas por origen y ausencias", texto: "Cuántas llegan del QR, de Instagram o de Google, y cuántos no vinieron." },
      { glifo: "trofeo", titulo: "Ranking de mozos", texto: "Quién consigue más reseñas y escaneos, para premiarlo a fin de mes." },
      { glifo: "lupa", titulo: "Cómo te buscan en Google", texto: "Las palabras con las que encontraron tu ficha, y las llamadas y los «cómo llegar» que generó." },
    ],
    dia: {
      titulo: "Un día con FlashTag",
      momentos: [
        { momento: "Mañana", glifo: "menu", titulo: "Cargás el plato del día", texto: "Lo subís a la carta desde el celular y ya está en todas las mesas. Mirás cuántas reservas hay para la noche.", foto: fotos.panaderia },
        { momento: "Mediodía", glifo: "estrella", titulo: "Pico de mesas", texto: "Escanean la carta, los sin reserva entran a la lista del día y los mozos piden la reseña con su tarjeta. La IA las responde sola.", foto: fotos.restaurante },
        { momento: "Noche", glifo: "barras", titulo: "Cerrás y mirás el panel", texto: "Qué mozo sumó más reseñas, qué platos se miraron más y cuántas mesas ya están reservadas para mañana.", foto: fotos.dueno },
      ],
    },
    caso: "betular-patisserie",
    plan: {
      ids: ["full"],
      claves: ["Reservas con plano de mesas y lista de espera", "Carta digital con QR por mesa", "Reseñas con IA y ranking de mozos", "Posición en Maps y métricas de Google"],
    },
    cierre: {
      titular: "Probalo en",
      destacado: "tu local.",
      bajada: "Empezá por la carta y las reservas. El club de sellos y las tarjetas de los mozos los sumás cuando quieras.",
    },
  },
  {
    slug: "retail",
    rubro: "retail",
    nav: "Retail",
    seoTitle: "QR dinámico, reseñas y fidelidad para tiendas y comercios",
    glifo: "bolsa",
    resumen: "Tiendas de ropa, deco y electrónica.",
    claves: ["Cashback y gift cards", "Sticker en la vidriera", "WhatsApp del vendedor"],
    titular: "Que el que entra a mirar",
    destacado: "vuelva a comprar.",
    bajada:
      "Un sticker en la vidriera para el que pasa, el WhatsApp de cada vendedor para el que duda, reseñas respondidas con IA, cashback para el que ya compró y tu tienda arriba en Google Maps cuando buscan lo que vendés.",
    metaDescripcion:
      "Sticker con QR dinámico en la vidriera, FlashCard por vendedor, cashback y gift cards en la Wallet, reseñas con IA y posición en Maps. Para tiendas.",
    actividad: [
      { glifo: "persona", titulo: "3 contactos desde la vidriera" },
      { glifo: "celular", titulo: "Mica respondió por WhatsApp" },
      { glifo: "ticket", titulo: "Gift card vendida" },
    ],
    setup: {
      titulo: "Lo que conviene poner en tu local",
      bajada: "Una pieza para cada cliente: el que pasa, el que duda, el que paga y el que ya compró.",
      piezas: [
        { glifo: "sticker", titulo: "Sticker en la vidriera", texto: "Lo escanea el que pasa por la vereda, aunque el local esté cerrado.", etiqueta: "Sticker 15 × 15", feature: "qr-dinamicos" },
        { glifo: "tarjeta", titulo: "FlashCard por vendedor", texto: "Su WhatsApp y sus redes en un toque. El cliente guarda el contacto y le escribe cuando se decide.", etiqueta: "FlashCard", feature: "flashcard" },
        { glifo: "estrella", titulo: "Cartel de Google en la caja", texto: "El cliente deja su reseña mientras paga y la IA la responde con el tono de tu marca.", etiqueta: "Cartel 14 × 14", feature: "resenas-ia", cartel: CARTEL_GOOGLE },
        { glifo: "porcentaje", titulo: "Cashback y gift cards", texto: "Un motivo concreto para volver, guardado en el celular del cliente.", etiqueta: "Programa de fidelidad", feature: "fidelidad", cartel: CARTEL_CLUB },
      ],
    },
    soluciones: {
      titulo: "Lo que resuelve en tu tienda",
      bajada: "Del que pasa por la vereda al que ya es cliente: qué hace FlashTag en cada paso.",
      items: [
        {
          glifo: "ubicacion",
          etiqueta: "Google Maps",
          problema: "Buscan lo que vendés en tu barrio y no aparecés",
          solucion:
            "Medís en qué puesto salís en Maps para cada búsqueda, cuadra por cuadra, y ves qué tiendas te ganan. Sumás categorías, atributos y publicaciones de ofertas a tu ficha desde la app.",
          resultado: "Sabés en qué búsquedas competís de verdad y qué hacer para subir.",
          feature: "posicion-en-maps",
        },
        {
          glifo: "sticker",
          etiqueta: "Vidriera",
          problema: "El que mira la vidriera se va sin dejar rastro",
          solucion:
            "El sticker con QR y NFC lleva a tu catálogo, tu WhatsApp o la promo de la semana, y lo cambiás desde el celular sin despegar nada. Funciona también con el local cerrado.",
          resultado: "La vidriera trabaja las 24 horas y cada escaneo queda medido.",
          feature: "qr-dinamicos",
        },
        {
          glifo: "tarjeta",
          etiqueta: "Vendedores",
          problema: "El cliente duda y se va «a pensarlo»",
          solucion:
            "Cada vendedor tiene su FlashCard: el cliente guarda su contacto en un toque y le escribe por WhatsApp cuando se decide. Si el vendedor cambia de número, se actualiza sin reimprimir.",
          resultado: "La venta que se iba vuelve por WhatsApp, al vendedor que la atendió.",
          feature: "flashcard",
        },
        {
          glifo: "estrella",
          etiqueta: "Reseñas",
          problema: "Tenés pocas reseñas y hace meses que no respondés",
          solucion:
            "El cartel en la caja pide la reseña mientras pagan, y la IA responde cada una con el tono de tu marca. Con el filtro, la queja te llega a vos antes que a Google.",
          resultado: "Más reseñas, todas respondidas, y las quejas resueltas en privado.",
          feature: "resenas-ia",
        },
        {
          glifo: "porcentaje",
          etiqueta: "Fidelidad",
          problema: "Compran una vez y no vuelven",
          solucion:
            "Cashback, cupones, gift cards y niveles en Apple y Google Wallet. En iPhone, la tarjeta aparece en la pantalla bloqueada cuando tu cliente pasa cerca del local.",
          resultado: "Un motivo concreto para volver, guardado en el celular del cliente.",
          feature: "fidelidad",
        },
        {
          glifo: "barras",
          etiqueta: "Estadísticas",
          problema: "No sabés qué local ni qué vendedor rinde más",
          solucion:
            "El ranking del equipo muestra quién y qué local junta más reseñas y escaneos, y lo bajás en PDF o Excel. Ves a qué hora escanean la vidriera y cuántos clientes del club dejaron de venir.",
          resultado: "Premiás al que vende, reforzás el horario que rinde y recuperás al que se fue.",
          feature: "metricas",
        },
      ],
    },
    google: {
      titulo: "Que te encuentren, y sepas qué funciona",
      bajada:
        "Elegís las búsquedas que te importan y medís en qué puesto salís en Google Maps desde cada cuadra de la zona. Una tienda no compite por «tienda»: compite por lo que vende y por el barrio.",
      busquedas: ["zapatillas en Caballito", "local de ropa cerca", "regalos para hombre", "tienda de deco", "celulares abierto ahora", "jugueterías cerca"],
    },
    medicion: [
      { glifo: "sticker", titulo: "Escaneos de la vidriera", texto: "Cuántos escanean y a qué hora, también con el local cerrado." },
      { glifo: "trofeo", titulo: "Ranking de vendedores y locales", texto: "Reseñas y escaneos por persona y por local, en PDF o Excel." },
      { glifo: "persona", titulo: "Clientes que dejaron de venir", texto: "Quiénes del club no volvieron, para invitarlos con un cupón." },
      { glifo: "lupa", titulo: "Cómo te buscan en Google", texto: "Las palabras con las que encontraron tu ficha, y las llamadas y los «cómo llegar» que generó." },
    ],
    dia: {
      titulo: "Un mes con FlashTag",
      momentos: [
        { momento: "Mañana", glifo: "persona", titulo: "Abrís la persiana", texto: "Ya ves cuántos escanearon la vidriera a la noche y qué contactos te dejaron." },
        { momento: "Tarde", glifo: "tarjeta", titulo: "Alguien duda con un producto", texto: "El vendedor le pasa su FlashCard y lo sigue por WhatsApp." },
        { momento: "Fin de mes", glifo: "infinito", titulo: "Campaña a los que no volvieron", texto: "Les mandás un cupón a los del club que no volvieron, y Meta le muestra el anuncio a gente parecida a los que escanearon." },
      ],
    },
    caso: "el-ateneo",
    plan: {
      ids: ["full"],
      claves: ["Cashback, cupones y gift cards", "FlashCard por vendedor", "Posición en Maps y métricas de Google", "Ranking entre locales"],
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
    seoTitle: "Turnos online, reseñas y fidelidad para estética y gimnasios",
    glifo: "tijera",
    resumen: "Estética, salud, peluquerías y gimnasios.",
    claves: ["Turnos y clases online", "Multipases y membresías", "Filtro de reseñas"],
    titular: "Que cada turno",
    destacado: "traiga el próximo.",
    bajada:
      "Turnos y clases online con recordatorio, multipases y membresías en la Wallet y un saludo de cumple que llega solo. Y si algo salió mal, te enterás vos antes que Google.",
    metaDescripcion:
      "Turnos online con recordatorio, multipases en la Wallet, filtro de reseñas negativas y posición en Maps. Para estética, salud, peluquerías y gimnasios.",
    actividad: [
      { glifo: "calendario", titulo: "Turno reservado: jueves 18 h" },
      { glifo: "ticket", titulo: "Sesión descontada del pack" },
      { glifo: "escudo", titulo: "Queja privada recibida" },
      { glifo: "torta", titulo: "Saludo de cumple enviado" },
    ],
    setup: {
      titulo: "Lo que conviene activar en tu negocio",
      bajada: "Cuatro funciones para que el cliente de hoy saque el próximo turno.",
      piezas: [
        { glifo: "calendario", titulo: "Turnos y clases online", texto: "Con cada profesional o con «cualquiera disponible», y clases con cupo.", etiqueta: "Reservas online", feature: "reservas" },
        { glifo: "ticket", titulo: "Multipases y membresías", texto: "“10 sesiones” o una cuota mensual, con los usos en la Wallet.", etiqueta: "Programa de fidelidad", feature: "fidelidad", cartel: CARTEL_CLUB },
        { glifo: "escudo", titulo: "Filtro de reseñas negativas", texto: "Las quejas llegan primero a vos, siempre dentro de la política de Google.", etiqueta: "Filtro de reseñas", feature: "resenas-ia" },
        { glifo: "torta", titulo: "Cumpleaños por WhatsApp", texto: "Un regalo unos días antes, con código para canjear.", etiqueta: "Cumpleaños" },
      ],
    },
    soluciones: {
      titulo: "Lo que resuelve en tu negocio",
      bajada: "Turnos, ausencias, packs y reseñas: qué hace FlashTag con cada uno.",
      items: [
        {
          glifo: "calendario",
          etiqueta: "Turnos",
          problema: "Te pasás el día contestando «¿tenés turno?»",
          solucion:
            "Tus clientes sacan turno desde tu Instagram, tu ficha de Google o el QR de la recepción: eligen servicio, profesional (o «cualquiera disponible») y horario. Para gimnasios y estudios, clases con cupo, packs y abonos.",
          resultado: "Turnos a cualquier hora, sin que nadie atienda el WhatsApp.",
          feature: "reservas",
        },
        {
          glifo: "alerta",
          etiqueta: "Ausencias",
          problema: "El turno que no viene es una hora perdida",
          solucion:
            "Un recordatorio por mail con «confirmo que voy», cambiar el horario o cancelar dentro de tu política. Si se libera un hueco, la lista de espera se entera sola, y ves cuántas veces faltó cada cliente.",
          resultado: "Menos huecos en la agenda y menos ausencias que se repiten.",
          feature: "reservas",
        },
        {
          glifo: "ticket",
          etiqueta: "Packs",
          problema: "Los packs se anotan en un cuaderno",
          solucion:
            "Multipases y membresías en Apple y Google Wallet: el equipo descuenta la sesión en la caja y el cliente ve cuántas le quedan. Las clases de un pack se reservan con el mismo link.",
          resultado: "Nadie discute cuántas sesiones quedan, y el pack vence a la vista.",
          feature: "fidelidad",
        },
        {
          glifo: "escudo",
          etiqueta: "Reseñas",
          problema: "Una clienta disconforme puede escribir en Google",
          solucion:
            "Con el filtro, las estrellas que elijas van a un formulario privado y el resto a Google. Después de cada turno, un mail pide la reseña, y la IA responde cada una con tu tono.",
          resultado: "La llamás antes de que escriba, y las contentas se notan en Google.",
          feature: "resenas-ia",
        },
        {
          glifo: "ubicacion",
          etiqueta: "Google Maps",
          problema: "Buscan tu servicio cerca y salen otros",
          solucion:
            "Medís en qué puesto salís en Maps para cada búsqueda, cuadra por cuadra. Cargás tus servicios con precio y tus atributos en la ficha de Google, desde la app.",
          resultado: "Sabés qué búsquedas ganás en tu zona y qué te falta para las otras.",
          feature: "posicion-en-maps",
        },
        {
          glifo: "torta",
          etiqueta: "Volver",
          problema: "Hay clientas que dejaron de venir y te enterás tarde",
          solucion:
            "La app te muestra quién está en riesgo y le manda el saludo de cumple con un regalo unos días antes. El historial de cada cliente te dice si es su primera vez o su décima visita.",
          resultado: "Recuperás al que se estaba yendo antes de perderlo.",
          feature: "fidelidad",
        },
      ],
    },
    google: {
      titulo: "Que te encuentren, y sepas qué funciona",
      bajada:
        "Elegís las búsquedas que te importan y medís en qué puesto salís en Google Maps desde cada cuadra de tu zona. En servicios se busca lo que hacés y lo cerca que estás: esas son las que conviene medir.",
      busquedas: ["peluquería en Belgrano", "manicura cerca", "depilación definitiva", "pilates cerca", "kinesiólogo en Almagro", "gimnasio abierto ahora"],
    },
    medicion: [
      { glifo: "calendario", titulo: "Turnos por origen y ausencias", texto: "Cuántos sacan turno desde el QR, Instagram o Google, y cuántos no vinieron." },
      { glifo: "persona", titulo: "Historial de cada cliente", texto: "Si es nuevo, cuántas visitas lleva y cuántas veces faltó." },
      { glifo: "ticket", titulo: "Packs y clientes en riesgo", texto: "Sesiones usadas, packs por vencer y quiénes dejaron de venir." },
      { glifo: "lupa", titulo: "Cómo te buscan en Google", texto: "Las palabras con las que encontraron tu ficha, y las llamadas y los «cómo llegar» que generó." },
    ],
    dia: {
      titulo: "Una semana con FlashTag",
      momentos: [
        { momento: "Mañana", glifo: "ticket", titulo: "Primer turno del día", texto: "Llega la clienta que reservó anoche, muestra su pack y el equipo descuenta la sesión.", foto: fotos.gimnasio },
        { momento: "Tarde", glifo: "escudo", titulo: "Una clienta se va disconforme", texto: "Te deja la queja en privado y la llamás antes de que escriba en Google." },
        { momento: "Semana", glifo: "torta", titulo: "Cumples y clientes en riesgo", texto: "Salen los saludos solos, los recordatorios de turnos también, y ves quién dejó de venir hace un mes." },
      ],
    },
    caso: "derentas",
    plan: {
      ids: ["starter", "full"],
      texto: `${plan("starter").nombre} para un local con una agenda de turnos, reseñas y un club${
        cupoClubStarter ? ` de ${cupoClubStarter}` : ""
      }; ${plan("full").nombre} si cada profesional lleva su agenda o sumás otra sede.`,
      claves: ["Turnos y clases online", "Multipases y membresías", "Filtro de reseñas negativas", "Respuestas con IA"],
    },
    cierre: {
      titular: "Probalo en",
      destacado: "tu negocio.",
      bajada: "Empezá por tus turnos online. El club y los saludos de cumple los sumás cuando quieras.",
    },
  },
  {
    slug: "automotriz",
    rubro: "automotriz",
    nav: "Automotriz",
    seoTitle: "Reseñas, turnos y contactos con QR dinámico para concesionarios",
    glifo: "auto",
    resumen: "Concesionarios, usados y talleres.",
    claves: ["Reseña en la entrega", "FlashCard por vendedor", "Turnos del taller"],
    titular: "Que cada entrega",
    destacado: "venda el próximo auto.",
    bajada:
      "Una reseña en el momento de la entrega, el WhatsApp de cada vendedor guardado en el celular del cliente, turnos del taller sin llamadas y una campaña para quien visitó el salón y todavía no compró.",
    metaDescripcion:
      "Reseñas en la entrega, FlashCard por vendedor, turnos online para el taller, posición en Maps y píxel de Meta. Para concesionarios, usados y talleres.",
    actividad: [
      { glifo: "estrella", titulo: "Entrega del día: 5 ★" },
      { glifo: "tarjeta", titulo: "Martín sumó un contacto" },
      { glifo: "calendario", titulo: "Service reservado: lunes 9 h" },
    ],
    setup: {
      titulo: "Lo que conviene poner en tu concesionario",
      bajada: "Una pieza para cada momento: la entrega, el vendedor, el taller y el que todavía no se decidió.",
      piezas: [
        { glifo: "estrella", titulo: "Cartel de Google en la entrega", texto: "El cliente deja la reseña cuando recibe las llaves, que es su mejor momento.", etiqueta: "Cartel 14 × 14", feature: "resenas-ia", cartel: CARTEL_GOOGLE },
        { glifo: "tarjeta", titulo: "FlashCard por vendedor", texto: "Su WhatsApp y sus datos en un toque: el cliente guarda el contacto y le escribe cuando se decide.", etiqueta: "FlashCard", feature: "flashcard" },
        { glifo: "calendario", titulo: "Turnos del taller", texto: "El service y el test drive se reservan online, con recordatorio por mail.", etiqueta: "Reservas online", feature: "reservas" },
        { glifo: "infinito", titulo: "Remarketing a quien visitó el salón", texto: "El píxel de Meta y GA4 en tus páginas: le mostrás el anuncio a quien escaneó y no volvió.", etiqueta: "Píxeles", feature: "pixeles" },
      ],
    },
    soluciones: {
      titulo: "Lo que resuelve en tu concesionario",
      bajada: "El salón, el taller y el que todavía no compró: qué hace FlashTag con cada uno.",
      items: [
        {
          glifo: "estrella",
          etiqueta: "Reseñas",
          problema: "Entregás autos todos los días y Google no se entera",
          solucion:
            "El cartel en el sector de entregas pide la reseña con las llaves en la mano, y la IA responde cada una con el tono de la marca. Las de 1 a 3 estrellas pasan antes por vos.",
          resultado: "Tu nota en Google refleja las entregas, no solo los reclamos.",
          feature: "resenas-ia",
        },
        {
          glifo: "tarjeta",
          etiqueta: "Vendedores",
          problema: "El que mira un 0 km se va y no vuelve a llamar",
          solucion:
            "Cada vendedor le pasa su FlashCard: el cliente guarda el contacto en un toque y le escribe por WhatsApp cuando se decide. Cada tarjeta suma en el ranking del equipo.",
          resultado: "El interesado vuelve al vendedor que lo atendió, no a la competencia.",
          feature: "flashcard",
        },
        {
          glifo: "calendario",
          etiqueta: "Taller",
          problema: "Los turnos del service se dan por teléfono",
          solucion:
            "El cliente reserva el service o el test drive online, ve qué días hay lugar y recibe un recordatorio por mail para confirmar o cambiar el horario. Después del turno, un mail le pide la reseña.",
          resultado: "Menos llamadas, menos ausencias y reseñas también del taller.",
          feature: "reservas",
        },
        {
          glifo: "ubicacion",
          etiqueta: "Google Maps",
          problema: "Buscan tu marca en la zona y sale otra concesionaria",
          solucion:
            "Medís en qué puesto salís en Maps para cada búsqueda, cuadra por cuadra, y quién te gana. Mantenés al día la ficha del salón y la del taller desde la app, y protegida de cambios de terceros.",
          resultado: "Sabés dónde ganás y dónde perdés clientes antes de que entren.",
          feature: "posicion-en-maps",
        },
        {
          glifo: "infinito",
          etiqueta: "Remarketing",
          problema: "El que visitó el salón no vuelve a ver tu marca",
          solucion:
            "Conectás el píxel de Meta y GA4 a tus Link Pages y FlashCards: armás audiencias con quienes escanearon en el salón y les mostrás el anuncio.",
          resultado: "Tus anuncios le hablan al que ya estuvo en el salón.",
          feature: "pixeles",
        },
        {
          glifo: "barras",
          etiqueta: "Estadísticas",
          problema: "No sabés qué vendedor ni qué sector trae reseñas",
          solucion:
            "El ranking del equipo compara vendedores, salón y taller por reseñas y escaneos. Lo bajás en PDF con tu marca para la reunión del lunes.",
          resultado: "Premiás con datos y ves qué parte del concesionario hay que empujar.",
          feature: "metricas",
        },
      ],
    },
    google: {
      titulo: "Que te encuentren, y sepas qué funciona",
      bajada:
        "Elegís las búsquedas que te importan y medís en qué puesto salís en Google Maps desde cada punto de la zona. El salón y el taller compiten por búsquedas distintas: conviene medir las dos.",
      busquedas: ["concesionaria oficial cerca", "autos usados en Córdoba", "taller mecánico cerca", "service oficial", "cambio de aceite", "0 km con entrega inmediata"],
    },
    medicion: [
      { glifo: "trofeo", titulo: "Ranking del equipo", texto: "Reseñas y escaneos por vendedor, salón y taller, en PDF o Excel." },
      { glifo: "calendario", titulo: "Turnos del taller", texto: "Cuántos reservan online, desde dónde y cuántos no vinieron." },
      { glifo: "estrella", titulo: "Reseñas y respuestas", texto: "Cuántas llegan por semana, tu nota y cuántas quedan sin responder." },
      { glifo: "lupa", titulo: "Cómo te buscan en Google", texto: "Las palabras con las que encontraron tu ficha, y las llamadas y los «cómo llegar» que generó." },
    ],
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
      claves: ["FlashCards para tu equipo de ventas", "Reseñas con IA", "Turnos del taller online", "Píxel de Meta y GA4"],
    },
    cierre: {
      titular: "Probalo en",
      destacado: "tu concesionario.",
      bajada: "Empezá por el cartel de la entrega. Las FlashCards de tus vendedores y los turnos del taller los sumás cuando quieras.",
    },
  },
  {
    slug: "hoteleria",
    rubro: "hoteleria",
    nav: "Hotelería",
    seoTitle: "Reseñas, WiFi, carta y reservas con QR dinámico para hoteles",
    glifo: "cama",
    resumen: "Hoteles, apart hoteles y hostels.",
    claves: ["Reseñas en el check-out", "WiFi que te deja el contacto", "Carta y reservas del restaurante"],
    titular: "Que cada huésped",
    destacado: "vuelva a reservar.",
    bajada:
      "Reseñas de Google y Tripadvisor en el check-out, un WiFi que te deja el contacto del huésped, la carta del restaurante en un QR, reservas para el restaurante y el spa, y un saludo de cumpleaños con un beneficio para volver.",
    metaDescripcion:
      "Reseñas en el check-out, WiFi que guarda el contacto del huésped, carta digital y reservas para el restaurante y el spa del hotel. Para hoteles y hostels.",
    actividad: [
      { glifo: "estrella", titulo: "Habitación 204 dejó 5 ★" },
      { glifo: "wifi", titulo: "Nuevo huésped en el WiFi" },
      { glifo: "calendario", titulo: "Spa reservado: 19 h" },
    ],
    setup: {
      titulo: "Lo que conviene poner en tu hotel",
      bajada: "Una pieza para cada momento: la recepción, la habitación, el restaurante y el regreso.",
      piezas: [
        { glifo: "estrella", titulo: "Cartel de reseñas en recepción", texto: "El huésped deja su reseña en el check-out. Hay carteles de Google y de Tripadvisor.", etiqueta: "Cartel 14 × 14", feature: "resenas-ia", cartel: CARTEL_GOOGLE },
        { glifo: "wifi", titulo: "WiFi dinámico", texto: "Antes de conectarse, el huésped deja su teléfono y su cumpleaños.", etiqueta: "WiFi dinámico" },
        { glifo: "menu", titulo: "Carta del restaurante", texto: "El menú del restaurante o del room service en un QR dinámico, actualizado desde la app.", etiqueta: "Carta digital", feature: "carta-digital" },
        { glifo: "calendario", titulo: "Reservas del restaurante y el spa", texto: "Mesas, masajes o clases, reservados desde la habitación con el celular.", etiqueta: "Reservas online", feature: "reservas" },
      ],
    },
    soluciones: {
      titulo: "Lo que resuelve en tu hotel",
      bajada: "Del check-in al regreso: qué hace FlashTag en cada momento de la estadía.",
      items: [
        {
          glifo: "estrella",
          etiqueta: "Reseñas",
          problema: "El huésped se va contento y no deja reseña",
          solucion:
            "El cartel en recepción pide la reseña en el check-out, en Google o en Tripadvisor. La IA responde las de Google con el tono del hotel y las de 1 a 3 estrellas pasan antes por vos.",
          resultado: "Reseñas de cada estadía, todas respondidas.",
          feature: "resenas-ia",
        },
        {
          glifo: "wifi",
          etiqueta: "WiFi",
          problema: "Dictás la clave del WiFi cincuenta veces por día",
          solucion:
            "Un QR en la habitación lleva a una página con la red y un botón para copiar la clave; en iPhone, se instala la red. Antes, el huésped deja su teléfono y su cumpleaños.",
          resultado: "Menos consultas en recepción y un contacto por cada huésped.",
        },
        {
          glifo: "menu",
          etiqueta: "Restaurante",
          problema: "La carta del restaurante y del room service siempre está vieja",
          solucion:
            "La subís en PDF o en fotos y la IA la arma para el celular. Cambiás el plato del día y los precios desde la app, y ves qué platos miran más los huéspedes.",
          resultado: "Una carta al día en cada habitación, sin reimprimir.",
          feature: "carta-digital",
        },
        {
          glifo: "calendario",
          etiqueta: "Reservas",
          problema: "El restaurante y el spa se reservan por interno",
          solucion:
            "El huésped reserva una mesa, un masaje o una clase desde su celular, y le llega la confirmación y el recordatorio por mail. Es para los servicios del hotel: las habitaciones siguen en tu motor de reservas.",
          resultado: "El spa y el restaurante se llenan sin ocupar a la recepción.",
          feature: "reservas",
        },
        {
          glifo: "ubicacion",
          etiqueta: "Google Maps",
          problema: "Buscan alojamiento en tu zona y aparecen otros",
          solucion:
            "Medís en qué puesto salís en Maps para cada búsqueda, desde distintos puntos de la ciudad, y quién te gana. Completás atributos, servicios y fotos de la ficha desde la app.",
          resultado: "Sabés qué búsquedas te traen huéspedes directos y cuáles no.",
          feature: "posicion-en-maps",
        },
        {
          glifo: "torta",
          etiqueta: "Volver",
          problema: "El huésped de este año no vuelve el que viene",
          solucion:
            "Unos días antes de su cumpleaños le llega un saludo por WhatsApp con un código para su próxima estadía. Y si te suma a su Wallet, el beneficio le queda guardado.",
          resultado: "Un motivo para reservar directo con vos la próxima vez.",
          feature: "fidelidad",
        },
      ],
    },
    google: {
      titulo: "Que te encuentren, y sepas qué funciona",
      bajada:
        "Elegís las búsquedas que te importan y medís en qué puesto salís en Google Maps desde distintos puntos de la ciudad. El que busca alojamiento nombra la zona y lo que quiere: esas son las que se miden.",
      busquedas: ["hotel en Mendoza centro", "hostel en San Telmo", "apart con pileta", "hotel boutique cerca", "hotel con spa", "alojamiento pet friendly"],
    },
    medicion: [
      { glifo: "wifi", titulo: "Contactos del WiFi", texto: "Cuántos huéspedes dejaron su teléfono y su cumpleaños." },
      { glifo: "menu", titulo: "La carta del restaurante", texto: "Visitas por día y por hora, y los platos más vistos." },
      { glifo: "calendario", titulo: "Reservas del spa y el restaurante", texto: "Cuántas se hacen online, desde dónde y cuántos no vinieron." },
      { glifo: "lupa", titulo: "Cómo te buscan en Google", texto: "Las palabras con las que encontraron tu ficha, y las llamadas y los «cómo llegar» que generó." },
    ],
    dia: {
      titulo: "Una estadía con FlashTag",
      momentos: [
        { momento: "Check-in", glifo: "link", titulo: "Llega el huésped", texto: "En la habitación, un QR dinámico con el WiFi, el WhatsApp de recepción, la carta y las reservas del spa." },
        { momento: "Durante", glifo: "menu", titulo: "Cena en el hotel", texto: "Reserva mesa desde el celular, ve la carta y vos cambiás el plato del día sin reimprimir." },
        { momento: "Check-out", glifo: "estrella", titulo: "Se va contento", texto: "Deja su reseña en recepción y la IA la responde con el tono del hotel." },
      ],
    },
    plan: {
      ids: ["full"],
      claves: ["Carta digital y menú QR", "Reservas del restaurante y el spa", "Reseñas con IA", "Cumpleaños por WhatsApp"],
    },
    cierre: {
      titular: "Probalo en",
      destacado: "tu hotel.",
      bajada: "Empezá por el cartel de recepción. El WiFi, la carta y las reservas del spa los sumás cuando quieras.",
    },
  },
  {
    slug: "agencias",
    rubro: "corporativo",
    nav: "Agencias",
    seoTitle: "Panel de reseñas, SEO local y QR dinámicos para agencias",
    glifo: "capas",
    resumen: "Gestionás FlashTag para varias marcas.",
    claves: ["Las fichas de todos tus clientes", "SEO local e informes", "Píxeles por cuenta"],
    titular: "Todas las marcas de tus clientes,",
    destacado: "en un solo panel.",
    bajada:
      "Las fichas de Google de todos tus clientes, su posición en Maps por palabra clave, informes listos para mandar, reservas y carta para tus clientes gastronómicos, y la señal de cada local conectada a las cuentas publicitarias que ya manejás.",
    metaDescripcion: `Panel multi-cliente con ${minuscula(cuentasEvolution)}, SEO local en Maps, reseñas con IA, informes por cliente y píxeles por cuenta, para agencias.`,
    actividad: [
      { glifo: "informe", titulo: "Informe del cliente listo" },
      { glifo: "lupa", titulo: "Grilla de Maps actualizada" },
      { glifo: "escudo", titulo: "Cambio en una ficha revertido" },
    ],
    setup: {
      titulo: "Lo que conviene activar en tu agencia",
      bajada: "Cuatro funciones para manejar muchas marcas desde un solo lugar.",
      piezas: [
        { glifo: "capas", titulo: "Multi-cuenta", texto: "Cada cliente con su panel y cambiás de uno a otro sin cerrar sesión.", etiqueta: `Plan ${plan("evolution").nombre}` },
        { glifo: "lupa", titulo: "SEO local por cliente", texto: "Las búsquedas de cada cliente medidas en Maps, semanal o diario.", etiqueta: "Posición en Maps", feature: "posicion-en-maps" },
        { glifo: "informe", titulo: "Informes para el cliente", texto: "Vistas, llamadas, reseñas, palabras clave y valor estimado, listos para exportar.", etiqueta: "Calculadora e informes", feature: "metricas" },
        { glifo: "infinito", titulo: "Píxeles por cuenta", texto: "Meta y GA4 de cada cliente en todas sus páginas, y Tag Manager en cada Link Page.", etiqueta: "Píxeles", feature: "pixeles" },
      ],
    },
    soluciones: {
      titulo: "Lo que resuelve en tu agencia",
      bajada: "Lo que hoy hacés a mano, cliente por cliente, en un solo panel.",
      items: [
        {
          glifo: "google",
          etiqueta: "Fichas",
          problema: "Cada ficha de Google se toca entrando a otra cuenta",
          solucion:
            "Las fichas de todos tus clientes en un panel: horarios, categorías, atributos, servicios y publicaciones, en una sucursal o en todas. Si alguien las toca, se revierten solas. Y cada encargado ve solo su local.",
          resultado: "Una hora por cliente se vuelve un par de clics.",
          feature: "ficha-de-google",
        },
        {
          glifo: "lupa",
          etiqueta: "SEO local",
          problema: "El cliente pregunta «¿subimos en Google?» y no tenés cómo mostrarlo",
          solucion:
            "Medís cada palabra clave del cliente en Maps con una grilla de puntos, ves el top 20 de cada punto y quién le gana, y replicás la misma búsqueda en todas sus sucursales. Las recomendaciones dicen qué ajustar.",
          resultado: "Mostrás la mejora en un mapa, no con promesas.",
          feature: "posicion-en-maps",
        },
        {
          glifo: "informe",
          etiqueta: "Informes",
          problema: "Armar el reporte mensual te lleva un día",
          solucion:
            "Vistas, llamadas, «cómo llegar», reseñas, sentimiento y las palabras con las que buscaron cada ficha. El informe mensual compara contra el mes y el año anterior, y «Qué revisar» te marca qué sucursal tiene un problema.",
          resultado: "El reporte sale en minutos y llega con un plan de acción.",
          feature: "metricas",
        },
        {
          glifo: "estrella",
          etiqueta: "Reseñas",
          problema: "Responder reseñas de diez marcas no escala",
          solucion:
            "La IA responde con el tono de cada marca, en lote o automático. Las respuestas fijas por estrellas sirven de respaldo y no gastan cuota.",
          resultado: "Todas las reseñas de todos tus clientes, respondidas.",
          feature: "resenas-ia",
        },
        {
          glifo: "calendario",
          etiqueta: "Gastronomía y servicios",
          problema: "Tus clientes te piden reservas y carta digital",
          solucion:
            "Para cada cliente armás su página de reservas, su carta digital con QR por mesa y sus Link Pages, con su marca. Todo queda medido en el mismo panel.",
          resultado: "Sumás servicios a tu fee sin sumar otra herramienta.",
          feature: "reservas",
        },
        {
          glifo: "infinito",
          etiqueta: "Anuncios",
          problema: "Lo que pasa en el local no llega a las campañas",
          solucion:
            "Conectás el píxel de Meta y GA4 de cada cliente a sus páginas y armás audiencias con quienes escanearon sus carteles.",
          resultado: "Campañas con la señal del local, en las cuentas que ya manejás.",
          feature: "pixeles",
        },
      ],
    },
    google: {
      titulo: "El SEO local de todos tus clientes",
      bajada:
        "Para cada cliente elegís sus búsquedas y medís en qué puesto sale en Google Maps desde cada cuadra, con la frecuencia que quieras. Las búsquedas cambian por rubro y por barrio: se miden de a una.",
      busquedas: ["dentista en Núñez", "hamburguesería cerca", "inmobiliaria en Pilar", "veterinaria abierta ahora", "gimnasio 24 horas", "estudio contable"],
    },
    medicion: [
      { glifo: "informe", titulo: "Informe mensual por cliente", texto: "Contra el mes y el año anterior, con ranking, sentimiento y plan de acción." },
      { glifo: "alerta", titulo: "Qué revisar", texto: "Un semáforo por sucursal: reseñas sin responder, caídas de «cómo llegar», ficha cerrada." },
      { glifo: "capas", titulo: "Ranking de sucursales", texto: "Qué local de cada marca rinde más, y cuál necesita ayuda." },
      { glifo: "lupa", titulo: "Palabras clave de cada ficha", texto: "Con qué buscaron a cada cliente, y cuánto vale cada llamada y cada «cómo llegar»." },
    ],
    dia: {
      titulo: "Una semana con FlashTag",
      momentos: [
        { momento: "Lunes", glifo: "informe", titulo: "Reporte semanal", texto: "Bajás el informe de cada cliente y lo mandás en minutos." },
        { momento: "Martes", glifo: "lupa", titulo: "Revisás las grillas de Maps", texto: "Ves qué palabras clave subieron, cuáles bajaron y qué competidor apareció en cada cliente." },
        { momento: "Siempre", glifo: "escudo", titulo: "Fichas protegidas", texto: "Si alguien toca la ficha de un cliente, te enterás y se revierte sola." },
      ],
    },
    plan: {
      ids: ["evolution"],
      claves: ["Las fichas de Google de todos tus clientes", "SEO local e informes por cliente", "Reservas, carta y Link Pages para cada marca", "Soporte dedicado"],
    },
    cierre: {
      titular: "Probalo con",
      destacado: "tu primer cliente.",
      bajada: "Conectá una ficha de Google, medí sus palabras clave en Maps y sumá el resto de tus cuentas después.",
    },
  },
];
