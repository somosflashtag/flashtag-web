/**
 * Bing Webmaster Tools → las consultas con las que Bing nos muestra. Importa
 * por partida doble: Bing alimenta a Copilot y a la búsqueda de ChatGPT.
 *
 * Variables: BING_WEBMASTER_API_KEY (Webmaster Tools → Configuración → Acceso
 * a la API) y BING_SITE_URL (la propiedad verificada, por ej. https://www.flashtag.tech/).
 */
import type { Consulta } from "./consultas";

type Fila = { Query: string; Impressions: number; Clicks: number; AvgImpressionPosition: number };

export async function leerBing(): Promise<{ consultas: Consulta[] } | null> {
  const key = process.env.BING_WEBMASTER_API_KEY;
  const sitio = process.env.BING_SITE_URL;
  if (!key || !sitio) return null;
  const res = await fetch(`https://ssl.bing.com/webmaster/api.svc/json/GetQueryStats?apikey=${encodeURIComponent(key)}&siteUrl=${encodeURIComponent(sitio)}`);
  if (!res.ok) throw new Error(`Bing Webmaster ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const filas = ((await res.json()) as { d?: Fila[] }).d ?? [];
  /* La API devuelve una fila por consulta y semana: se suman impresiones y clics, y la posición se pondera por impresiones. */
  const por = new Map<string, { imp: number; clics: number; pos: number }>();
  for (const f of filas) {
    const a = por.get(f.Query) ?? { imp: 0, clics: 0, pos: 0 };
    a.imp += f.Impressions;
    a.clics += f.Clicks;
    a.pos += f.AvgImpressionPosition * f.Impressions;
    por.set(f.Query, a);
  }
  return {
    consultas: [...por].map(([consulta, a]) => ({ consulta, impresiones: a.imp, clics: a.clics, posicion: a.imp ? a.pos / a.imp : 0, fuente: "bing" as const })),
  };
}
