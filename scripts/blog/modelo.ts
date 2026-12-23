/**
 * Lo que comparten generar.ts (escribe la nota) y corregir.ts (aplica los cambios que pide Tomás): la llamada a Claude y
 * el ida y vuelta de las imágenes entre el texto del modelo ({{imagen:ID}}) y el Markdown guardado.
 */
import { imagenesPermitidas } from "@/lib/blog-render";

// Con la variable de GitHub sin crear, el workflow pasa BLOG_MODEL vacío: `??` no lo reemplaza y la API rechaza el modelo.
const MODELO = process.env.BLOG_MODEL?.trim() || "claude-opus-5-5";

export type Entrega = {
  titulo: string;
  seoTitle: string;
  bajada: string;
  resumen: string;
  cuerpo: string;
  faqs: { pregunta: string; respuesta: string }[];
  ayuda?: string[];
  minutos: number;
};

type Herramienta = { readonly name: string };

/** Le pide a Claude que responda con una de las herramientas. Devuelve cuál usó y con qué datos. */
export async function pedirHerramienta(sistema: string, usuario: string, herramientas: readonly Herramienta[]): Promise<{ nombre: string; datos: unknown }> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("Falta ANTHROPIC_API_KEY.");
  const inicio = Date.now();
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: MODELO,
      // Opus 5.5 piensa siempre y ese razonamiento sale de este mismo tope: con 10.000 la nota podía quedar cortada.
      max_tokens: 16_000,
      system: sistema,
      messages: [{ role: "user", content: usuario }],
      tools: herramientas,
      // Opus 5.5 rechaza tool_choice "tool" y "any" (400, 21/12/2026). Con "auto" la llama igual: el prompt dice
      // «Llamá a la herramienta publicar_nota. No escribas nada fuera de la herramienta.»
      tool_choice: { type: "auto" },
    }),
  });
  if (!res.ok) throw new Error(`La API respondió ${res.status}: ${(await res.text()).slice(0, 400)}`);
  const json = (await res.json()) as {
    content: { type: string; name?: string; input?: unknown }[];
    stop_reason?: string;
    usage?: { input_tokens: number; output_tokens: number };
  };
  console.log(`API: ${Math.round((Date.now() - inicio) / 1000)} s, ${json.usage?.input_tokens ?? "?"} tokens de entrada y ${json.usage?.output_tokens ?? "?"} de salida, stop_reason ${json.stop_reason ?? "?"}.`);
  const bloque = json.content.find((b) => b.type === "tool_use");
  if (json.stop_reason !== "tool_use" || !bloque?.input || !bloque.name)
    throw new Error(`La respuesta no trajo la herramienta completa (stop_reason: ${json.stop_reason ?? "?"}).`);
  return { nombre: bloque.name, datos: bloque.input };
}

/** Reemplaza {{imagen:ID}} por Markdown de imagen con su alt oficial. */
export function resolverImagenes(cuerpo: string): string {
  return cuerpo.replace(/^\s*\{\{imagen:([\w-]+)\}\}\s*$/gm, (_, id: string) => {
    const img = imagenesPermitidas[id];
    return img ? `![${img.alt}](${img.src})` : `{{imagen:${id}}}`;
  });
}

/** Al revés: la imagen guardada vuelve a {{imagen:ID}}, que es como el modelo la conoce. */
export function marcarImagenes(md: string): string {
  return md.replace(/^!\[[^\]]*\]\(([^)\s]+)\)\s*$/gm, (entera, src: string) => {
    const id = Object.keys(imagenesPermitidas).find((k) => imagenesPermitidas[k].src === src);
    return id ? `{{imagen:${id}}}` : entera;
  });
}

/** Guías de la ayuda que enlaza la nota: las que declaró el modelo más las que aparecen en el cuerpo. */
export function guiasEnlazadas(declaradas: string[] | undefined, cuerpo: string, titulos: Map<string, string>) {
  const enCuerpo = [...cuerpo.matchAll(/\]\((https:\/\/ayuda\.flashtag\.tech\/[^)\s#]+)\)/g)].map((m) => m[1].replace(/\/$/, ""));
  return [...new Set([...(declaradas ?? []), ...enCuerpo])].filter((u) => titulos.has(u)).map((u) => ({ titulo: titulos.get(u) ?? u, url: u }));
}
