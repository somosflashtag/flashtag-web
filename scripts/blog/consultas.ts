/**
 * De una búsqueda real ("cómo conseguir reseñas para mi restaurante") a un par
 * rubro × función del sitio. Lo usan Search Console, Bing y las preguntas a
 * ChatGPT para convertir datos de posicionamiento en temas de nota.
 */
import { features } from "@/content/features";
import { paginasRubro } from "@/content/rubros";

const RUBROS: Record<string, RegExp> = {
  gastronomia: /gastronom|restaurante|resto\b|caf[eé]|cafeter|bar\b|bares|helader|panader|pizzer|parrilla|comida|men[uú]/i,
  retail: /retail|tienda|ropa|indumentaria|local de|comercio|kiosco|librer|joyer|zapater/i,
  servicios: /barber|peluquer|est[eé]tica|gimnasio|gym|spa\b|turnos?|manicur|veterinar|consultorio|salon/i,
  automotriz: /automotriz|taller|concesionari|autos?\b|0 ?km|usados|lubricentro|gomer/i,
  hoteleria: /hotel|hostel|caba[ñn]as?|alojamiento|posada|turismo/i,
  agencias: /agencia|marketing digital|community|freelance|consultora/i,
};

const FUNCIONES: Record<string, RegExp> = {
  "qr-dinamicos": /\bqr\b|c[oó]digo qr|nfc/i,
  "resenas-ia": /rese[ñn]as?|opiniones|calificaci|estrellas/i,
  "ficha-de-google": /ficha|perfil de empresa|google (business|my business|mi negocio)|google maps.*(negocio|ficha)/i,
  "posicion-en-maps": /posici[oó]n.*maps|aparecer en (google )?maps|seo local|ranking.*maps|posicionar.*(maps|local)/i,
  "link-pages": /link ?in ?bio|linktree|link page|enlace en bio|p[aá]gina de links/i,
  fidelidad: /fidelidad|fidelizar|puntos|sellos|club de|tarjeta de (puntos|sellos)|clientes frecuentes/i,
  ruleta: /ruleta|sorteo|premios/i,
  "carta-digital": /carta digital|men[uú] (digital|qr)|carta qr/i,
  metricas: /m[eé]tricas|estad[ií]sticas|medir|anal[ií]tica|kpi/i,
  pixeles: /p[ií]xel|pixel|remarketing|retargeting|meta ads|google analytics|ga4/i,
  flashcard: /flashcard|tarjeta de presentaci[oó]n|tarjeta digital|vcard/i,
};

export type Clasificacion = { rubro?: string; feature?: string };

/** Primer rubro y primera función que encajan; sin coincidencia, undefined (el llamador decide). */
export function clasificar(consulta: string): Clasificacion {
  const rubro = paginasRubro.map((r) => r.slug).find((s) => RUBROS[s]?.test(consulta));
  /* "posición en maps" gana a "ficha" y a "reseñas": es más específico. */
  const orden = ["posicion-en-maps", "ficha-de-google", "carta-digital", "pixeles", "flashcard", "link-pages", "fidelidad", "ruleta", "resenas-ia", "metricas", "qr-dinamicos"];
  const feature = orden.find((f) => features.some((x) => x.slug === f) && FUNCIONES[f]?.test(consulta));
  return { rubro, feature };
}

export type Consulta = { consulta: string; impresiones: number; clics: number; posicion: number; fuente: "google" | "bing" };
export type Pagina = { url: string; impresiones: number; clics: number; ctr: number; posicion: number };
export type CitaIA = { pregunta: string; citada: boolean; fuentes: string[] };

export type Senales = {
  generado: string;
  google?: { consultas: Consulta[]; paginas: Pagina[] };
  bing?: { consultas: Consulta[] };
  ia?: { citas: CitaIA[] };
};
