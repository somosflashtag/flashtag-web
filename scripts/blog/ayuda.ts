/**
 * Catálogo del Centro de ayuda (ayuda.flashtag.tech), la fuente de verdad de
 * cómo se usa cada pantalla de la app.
 *
 * El blog no copia las guías: las enlaza y las usa de base para no inventar
 * botones ni pasos. Dos orígenes, el mismo resultado:
 *
 *   AYUDA_DIR=../flashtag-app/content/ayuda   lee los MDX del repo de la app
 *                                             (trae `revisada` y `plan`: así se
 *                                             sabe qué pantalla cambió).
 *   sin AYUDA_DIR                             lee https://ayuda.flashtag.tech/llms.txt
 *                                             y cada guía en `.md` (público, no
 *                                             hace falta ningún token).
 *
 * El resultado se guarda en src/content/ayuda-catalogo.json: es lo que usa
 * `npm run blog:validar` para comprobar que cada link a la ayuda existe, sin
 * red.
 */
import fs from "node:fs";
import path from "node:path";

export const URL_AYUDA = "https://ayuda.flashtag.tech";
export const RUTA_CATALOGO = path.join(process.cwd(), "src", "content", "ayuda-catalogo.json");

export type GuiaAyuda = {
  /** `seccion/guia`, sin barra inicial. */
  ruta: string;
  url: string;
  titulo: string;
  descripcion: string;
  seccion: string;
  /** Plan mínimo según el candado real de la app (starter, full…). Sin valor: todos. */
  plan?: string;
  /** Última vez que alguien confirmó la guía contra la pantalla (AAAA-MM-DD). */
  revisada?: string;
};

export type Catalogo = { actualizado: string; origen: string; guias: GuiaAyuda[] };

const sinComillas = (v: string) => v.trim().replace(/^(['"])(.*)\1$/, "$2");

function frontmatter(texto: string): { campos: Record<string, string>; cuerpo: string } {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(texto);
  if (!m) return { campos: {}, cuerpo: texto };
  const campos: Record<string, string> = {};
  for (const linea of m[1].split("\n")) {
    const k = /^([a-zA-Z_]+):\s*(.*)$/.exec(linea);
    if (k && k[2]) campos[k[1]] = sinComillas(k[2]);
  }
  return { campos, cuerpo: texto.slice(m[0].length) };
}

function* mdx(dir: string): Generator<string> {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* mdx(p);
    else if (e.name.endsWith(".mdx")) yield p;
  }
}

function desdeCarpeta(dir: string): GuiaAyuda[] {
  const guias: GuiaAyuda[] = [];
  for (const archivo of mdx(dir)) {
    const ruta = path.relative(dir, archivo).replace(/\.mdx$/, "").split(path.sep).join("/");
    if (ruta === "index") continue;
    const { campos } = frontmatter(fs.readFileSync(archivo, "utf-8"));
    if (!campos.title) continue;
    guias.push({
      ruta,
      url: `${URL_AYUDA}/${ruta}`,
      titulo: campos.title,
      descripcion: campos.description ?? "",
      seccion: ruta.split("/")[0],
      ...(campos.plan && { plan: campos.plan }),
      ...(campos.revisada && { revisada: campos.revisada }),
    });
  }
  return guias.sort((a, b) => a.ruta.localeCompare(b.ruta));
}

async function desdeRed(): Promise<GuiaAyuda[]> {
  const res = await fetch(`${URL_AYUDA}/llms.txt`);
  if (!res.ok) throw new Error(`${URL_AYUDA}/llms.txt respondió ${res.status}`);
  const guias: GuiaAyuda[] = [];
  for (const linea of (await res.text()).split("\n")) {
    const m = /^- \[(.+?)\]\((https:\/\/ayuda\.flashtag\.tech\/[^)\s]+?)(?:\.md)?\)(?::\s*(.*))?$/.exec(linea.trim());
    if (!m) continue;
    const ruta = m[2].replace(`${URL_AYUDA}/`, "").replace(/\/$/, "");
    if (!ruta || ruta === "index") continue;
    guias.push({ ruta, url: `${URL_AYUDA}/${ruta}`, titulo: m[1], descripcion: m[3] ?? "", seccion: ruta.split("/")[0] });
  }
  if (guias.length === 0) throw new Error("No pude leer ninguna guía de llms.txt: ¿cambió el formato?");
  return guias;
}

export async function actualizarCatalogo(): Promise<Catalogo> {
  const dir = process.env.AYUDA_DIR;
  const guias = dir ? desdeCarpeta(path.resolve(dir)) : await desdeRed();
  const catalogo: Catalogo = {
    actualizado: new Date().toISOString().slice(0, 10),
    origen: dir ? "carpeta (content/ayuda)" : "red (llms.txt)",
    guias,
  };
  /* Con el origen de red no hay `revisada`: no se pisa el catálogo con menos datos si ya los tenía. */
  const previo = leerCatalogo();
  if (!dir && previo) {
    for (const g of guias) {
      const p = previo.guias.find((x) => x.ruta === g.ruta);
      if (p?.revisada) g.revisada = p.revisada;
      if (p?.plan) g.plan = p.plan;
    }
  }
  fs.writeFileSync(RUTA_CATALOGO, `${JSON.stringify(catalogo, null, 2)}\n`);
  return catalogo;
}

export function leerCatalogo(): Catalogo | null {
  return fs.existsSync(RUTA_CATALOGO) ? (JSON.parse(fs.readFileSync(RUTA_CATALOGO, "utf-8")) as Catalogo) : null;
}

/** El texto de una guía (sin frontmatter ni lista de archivos), de base para escribir sin inventar. */
export async function leerGuia(g: GuiaAyuda): Promise<string> {
  const dir = process.env.AYUDA_DIR;
  if (dir) {
    const archivo = path.join(path.resolve(dir), `${g.ruta}.mdx`);
    return frontmatter(fs.readFileSync(archivo, "utf-8")).cuerpo.trim();
  }
  const res = await fetch(`${URL_AYUDA}/${g.ruta}.md`);
  if (!res.ok) throw new Error(`${g.url}.md respondió ${res.status}`);
  return (await res.text()).trim();
}
