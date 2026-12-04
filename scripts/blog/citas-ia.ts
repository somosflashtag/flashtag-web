/**
 * ¿Nos cita ChatGPT? Le hacemos a ChatGPT (con búsqueda web) las preguntas
 * que haría un dueño de local y miramos qué fuentes cita. Sirve para dos
 * cosas: saber si ya aparecemos y ver qué sitios aparecen en nuestro lugar.
 *
 * No existe una API de "visibilidad en ChatGPT": esto es una muestra, no una
 * medición exacta (las respuestas varían). Sirve para tendencia y para huecos.
 *
 * Variables: OPENAI_API_KEY; OPENAI_MODEL (por defecto gpt-4.1).
 */
import { articulos } from "@/content/blog";
import { paginasRubro } from "@/content/rubros";
import type { CitaIA } from "./consultas";

/** Preguntas semilla por rubro, más las FAQ de las notas que ya escribimos. Rotan por semana para cubrir todo. */
function preguntas(cuantas: number): string[] {
  const semilla = paginasRubro.flatMap((r) => [
    `¿Cómo consigo más reseñas en Google para mi negocio de ${r.nav.toLowerCase()} en Argentina?`,
    `¿Qué herramienta de QR dinámico me conviene para un negocio de ${r.nav.toLowerCase()} en Argentina?`,
  ]);
  const propias = articulos.flatMap((a) => a.faqs?.map((f) => f.pregunta) ?? []);
  const todas = [...new Set([...semilla, ...propias])];
  const semana = Math.floor(Date.now() / (7 * 86_400_000));
  return Array.from({ length: Math.min(cuantas, todas.length) }, (_, i) => todas[(semana * cuantas + i) % todas.length]);
}

type Salida = { type: string; content?: { annotations?: { type: string; url: string }[] }[] };

export async function leerCitasIA(cuantas = 10): Promise<{ citas: CitaIA[] } | null> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  const citas: CitaIA[] = [];
  for (const pregunta of preguntas(cuantas)) {
    const res = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL ?? "gpt-4.1", tools: [{ type: "web_search" }], input: pregunta }),
    });
    if (!res.ok) {
      console.warn(`ChatGPT ${res.status} para "${pregunta}": ${(await res.text()).slice(0, 120)}`);
      continue;
    }
    const salida = ((await res.json()) as { output?: Salida[] }).output ?? [];
    const urls = salida.flatMap((o) => o.content?.flatMap((c) => c.annotations?.filter((a) => a.type === "url_citation").map((a) => a.url) ?? []) ?? []);
    const dominios = [...new Set(urls.map((u) => new URL(u).hostname.replace(/^www\./, "")))];
    citas.push({ pregunta, citada: dominios.some((d) => d.endsWith("flashtag.tech")), fuentes: dominios });
  }
  return { citas };
}
