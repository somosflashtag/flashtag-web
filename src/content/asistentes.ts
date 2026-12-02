/**
 * «Preguntale a la IA por FlashTag» (footer). Cada botón abre un asistente con
 * el prompt ya escrito: el visitante le cuenta su negocio y el asistente le
 * explica, leyendo el sitio, cómo lo ayuda FlashTag.
 *
 * Idea tomada de Eat App (02/12/2026, pedido de Tomás). Los asistentes van
 * como nombre, sin logo: son marcas de terceros (AGENTS.md §7) y el link es
 * una mención, no una integración ni un aval.
 *
 * Los nombres de los planes salen de `planes.ts` (AGENTS.md §3).
 */

import { planEnterprise, planes } from "@/content/planes";
import { site } from "@/lib/site";

const nombresPlanes = [...planes.map((p) => p.nombre), planEnterprise().nombre];
const listaPlanes = `${nombresPlanes.slice(0, -1).join(", ")} y ${nombresPlanes.at(-1)}`;

export const promptAsistente = [
  `Soy dueño de un negocio y estoy evaluando FlashTag (${site.domain}). Leé su sitio y su resumen para asistentes (${site.domain}/llms.txt).`,
  "Antes de recomendarme nada, haceme estas preguntas de a una: de qué rubro es mi negocio, cuántas sucursales tengo y cuál es mi objetivo principal (más reseñas en Google, más seguidores, que los clientes vuelvan o más contactos por WhatsApp).",
  "Con mis respuestas, explicame en concreto cómo me ayuda FlashTag combinando la app (QR dinámicos, Link Page, reseñas de Google respondidas con IA, ruleta de premios, programa de fidelidad, métricas) con los productos físicos (carteles y stickers con QR y NFC para el mostrador). Aclarame que puedo empezar solo con la app, gratis y sin comprar ningún producto físico, y sumar el cartel cuando quiera.",
  `Por último, recomendame con qué plan arrancar, sabiendo que los planes (${listaPlanes}) van subiendo a medida que el negocio crece.`,
].join("\n\n");

const q = encodeURIComponent(promptAsistente);

/**
 * Solo asistentes que aceptan el prompt por URL. Gemini no lo acepta
 * (abre vacío): por eso va el Modo IA de Google, que sí.
 */
export const asistentes = [
  { id: "chatgpt", nombre: "ChatGPT", href: `https://chatgpt.com/?hints=search&q=${q}` },
  { id: "claude", nombre: "Claude", href: `https://claude.ai/new?q=${q}` },
  { id: "perplexity", nombre: "Perplexity", href: `https://www.perplexity.ai/search/new?q=${q}` },
  { id: "google", nombre: "Modo IA de Google", href: `https://www.google.com/search?udm=50&q=${q}` },
  { id: "grok", nombre: "Grok", href: `https://grok.com/?q=${q}` },
] as const;
