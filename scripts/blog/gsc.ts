/**
 * Search Console → qué busca la gente y dónde estamos.
 *
 * Variables: GSC_SERVICE_ACCOUNT_JSON (la clave JSON de una cuenta de servicio
 * que está agregada como usuario de la propiedad en Search Console, con
 * permiso "Restringido" alcanza) y GSC_SITE_URL (`sc-domain:flashtag.tech` o
 * `https://www.flashtag.tech/`). La firma del token es JWT con crypto de Node:
 * no hace falta ninguna dependencia.
 */
import crypto from "node:crypto";
import type { Consulta, Pagina } from "./consultas";

const b64 = (o: object | Buffer) => Buffer.from(o instanceof Buffer ? o : JSON.stringify(o)).toString("base64url");

async function token(cred: { client_email: string; private_key: string }): Promise<string> {
  const ahora = Math.floor(Date.now() / 1000);
  const base = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({
    iss: cred.client_email,
    scope: "https://www.googleapis.com/auth/webmasters.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: ahora,
    exp: ahora + 3000,
  })}`;
  const firma = crypto.createSign("RSA-SHA256").update(base).sign(cred.private_key);
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${base}.${b64(firma)}` }),
  });
  if (!res.ok) throw new Error(`Google OAuth ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

const dia = (d: Date) => d.toISOString().slice(0, 10);

export async function leerGsc(): Promise<{ consultas: Consulta[]; paginas: Pagina[] } | null> {
  const json = process.env.GSC_SERVICE_ACCOUNT_JSON;
  const sitio = process.env.GSC_SITE_URL;
  if (!json || !sitio) return null;
  const acceso = await token(JSON.parse(json));
  /* Los datos de Search Console llegan con ~2 días de demora. */
  const fin = new Date(Date.now() - 3 * 86_400_000);
  const ini = new Date(fin.getTime() - 27 * 86_400_000);
  const consultar = async (dimensions: string[], filtro?: { dimension: string; expression: string }) => {
    const res = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(sitio)}/searchAnalytics/query`, {
      method: "POST",
      headers: { authorization: `Bearer ${acceso}`, "content-type": "application/json" },
      body: JSON.stringify({
        startDate: dia(ini),
        endDate: dia(fin),
        dimensions,
        rowLimit: 1000,
        ...(filtro && { dimensionFilterGroups: [{ filters: [{ ...filtro, operator: "contains" }] }] }),
      }),
    });
    if (!res.ok) throw new Error(`Search Console ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return ((await res.json()) as { rows?: { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }[] }).rows ?? [];
  };
  /* Todo el sitio por consulta (qué busca la gente) y las páginas del blog (cómo rinde cada nota). */
  const [porConsulta, porPagina] = await Promise.all([consultar(["query"]), consultar(["page"], { dimension: "page", expression: "/blog/" })]);
  return {
    consultas: porConsulta.map((r) => ({ consulta: r.keys[0], impresiones: r.impressions, clics: r.clicks, posicion: r.position, fuente: "google" as const })),
    paginas: porPagina.map((r) => ({ url: r.keys[0], impresiones: r.impressions, clics: r.clicks, ctr: r.ctr, posicion: r.position })),
  };
}
