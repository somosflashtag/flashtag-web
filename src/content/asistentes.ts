/**
 * «Preguntale a la IA por FlashTag» (footer). Cada logo abre un asistente con
 * el prompt ya escrito: el visitante le cuenta su negocio y el asistente le
 * explica, leyendo el sitio, cómo lo ayuda FlashTag.
 *
 * Idea tomada de Eat App (02/12/2026, pedido de Tomás). Los logos
 * (`public/ia/*.svg`) son marcas de terceros usadas como mención, para
 * identificar a dónde lleva cada botón: excepción a AGENTS.md §7 pedida por
 * Tomás el 02/12/2026. No son integraciones ni avales.
 *
 * Los nombres de los planes y de los rubros salen de su archivo (AGENTS.md §3).
 */

import { planEnterprise, planes } from "@/content/planes";
import { paginasRubro } from "@/content/rubros";
import { site } from "@/lib/site";

const enumerar = (xs: string[]) => `${xs.slice(0, -1).join(", ")} y ${xs.at(-1)}`;
const listaPlanes = enumerar([...planes.map((p) => p.nombre), planEnterprise().nombre]);
const listaRubros = enumerar(paginasRubro.map((r) => r.nav.toLowerCase()));

const leerSitio = `Leé su sitio y su resumen para asistentes (${site.domain}/llms.txt).`;
const appYFisico =
  "la app (QR dinámicos, Link Page, reseñas de Google respondidas con IA, ruleta de premios, programa de fidelidad, métricas) con los productos físicos (carteles y stickers con QR dinámico y NFC para el mostrador)";
const sinFisico =
  "se puede empezar solo con la app, gratis y sin comprar ningún producto físico, y sumar el cartel cuando quiera";
const planesCrecen = `los planes (${listaPlanes}) van subiendo a medida que el negocio crece`;

/** Conversacional: el asistente pregunta antes de recomendar. */
export const promptConversacion = [
  `Soy dueño de un negocio y estoy evaluando FlashTag (${site.domain}). ${leerSitio}`,
  "Antes de recomendarme nada, haceme estas preguntas de a una: de qué rubro es mi negocio, cuántas sucursales tengo y cuál es mi objetivo principal (más reseñas en Google, más seguidores, que los clientes vuelvan o más contactos por WhatsApp).",
  `Con mis respuestas, explicame en concreto cómo me ayuda FlashTag combinando ${appYFisico}. Aclarame que ${sinFisico}.`,
  `Por último, recomendame con qué plan arrancar, sabiendo que ${planesCrecen}.`,
].join("\n\n");

/**
 * Respuesta única, sin preguntas: para Gemini, que abre en el Modo IA de
 * Google (una búsqueda, no un chat que espera respuestas).
 */
export const promptResumen = [
  `Soy dueño de un negocio y estoy evaluando FlashTag (${site.domain}). ${leerSitio}`,
  "Sin hacerme preguntas, armame un resumen claro:",
  `1. Qué es FlashTag y qué problemas le resuelve a un comercio (reseñas en Google, seguidores, clientes que vuelven, contactos por WhatsApp).`,
  `2. Cómo combina ${appYFisico}, con un ejemplo concreto por rubro: ${listaRubros}.`,
  "3. Qué cambia si el negocio tiene una sucursal o varias.",
  `4. Que ${sinFisico}.`,
  `5. Con qué plan conviene arrancar, sabiendo que ${planesCrecen}.`,
].join("\n");

const q = (prompt: string) => encodeURIComponent(prompt);
const conv = q(promptConversacion);

/**
 * Solo asistentes que aceptan el prompt por URL. Gemini no lo acepta (abre
 * vacío): su botón va al Modo IA de Google, que responde con Gemini.
 */
export const asistentes = [
  { id: "chatgpt", nombre: "ChatGPT", href: `https://chatgpt.com/?hints=search&q=${conv}` },
  { id: "claude", nombre: "Claude", href: `https://claude.ai/new?q=${conv}` },
  { id: "perplexity", nombre: "Perplexity", href: `https://www.perplexity.ai/search/new?q=${conv}` },
  { id: "gemini", nombre: "Gemini", href: `https://www.google.com/search?udm=50&q=${q(promptResumen)}` },
  { id: "grok", nombre: "Grok", href: `https://grok.com/?q=${conv}` },
] as const;
