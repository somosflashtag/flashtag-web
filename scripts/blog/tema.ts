/**
 * Elige de qué trata la nota de la semana. Sin IA y sin azar: dado el estado
 * del blog y de la ayuda, siempre sale lo mismo. Así una corrida repetida no
 * cambia de tema y se puede explicar por qué salió ese.
 *
 * Qué prioriza, en orden:
 *   0. Lo que la gente busca y no nos encuentra: consultas de Search Console y
 *      Bing donde estamos entre el puesto 8 y el 40 (a un paso de la primera
 *      página) y preguntas a ChatGPT donde no nos cita. Ver señales.ts.
 *   1. Una función cuya guía de ayuda se revisó en los últimos 14 días y que no
 *      tiene nota reciente (el blog sigue a la app).
 *   2. Si no, el par rubro × función con menos notas (cubrir todo el mapa
 *      antes de repetir), entre las funciones que de verdad le sirven al rubro.
 * El formato (guía, checklist, mitos…) rota según cuántas notas hay.
 */
import { articulos, type Articulo, type TipoNota } from "@/content/blog";
import { features } from "@/content/features";
import { paginasRubro } from "@/content/rubros";
import type { Catalogo, GuiaAyuda } from "./ayuda";
import { clasificar, type Senales } from "./consultas";

export type Tema = {
  rubro: string;
  feature: string;
  tipo: TipoNota;
  razon: string;
  /** Búsquedas reales (Google, Bing, preguntas a ChatGPT) a las que la nota tiene que responder. */
  consultas?: string[];
};

/** Qué función explica cada guía de la ayuda. La sección manda; estas guías son la excepción. */
const SECCION_FEATURE: Record<string, string> = {
  "carteles-y-qr": "qr-dinamicos",
  "link-pages": "link-pages",
  "resenas-y-google": "resenas-ia",
  fidelidad: "fidelidad",
  "carta-digital": "carta-digital",
  ruleta: "ruleta",
  metricas: "metricas",
  anuncios: "pixeles",
  flashcard: "flashcard",
};
const GUIA_FEATURE: Record<string, string> = {
  "resenas-y-google/conectar-tu-ficha": "ficha-de-google",
  "resenas-y-google/editar-tu-ficha": "ficha-de-google",
  "resenas-y-google/proteger-tu-ficha": "ficha-de-google",
  "resenas-y-google/posicion-en-maps": "posicion-en-maps",
  "metricas/informes-de-google": "ficha-de-google",
};

export const featureDeGuia = (g: GuiaAyuda): string | undefined => GUIA_FEATURE[g.ruta] ?? SECCION_FEATURE[g.seccion];

/** Categoría del blog por función (las mismas que ya usan las notas viejas). */
export const CATEGORIA: Record<string, string> = {
  "qr-dinamicos": "QR & Link Pages",
  "link-pages": "QR & Link Pages",
  flashcard: "QR & Link Pages",
  "carta-digital": "QR & Link Pages",
  "resenas-ia": "Reseñas",
  "ficha-de-google": "Reseñas",
  "posicion-en-maps": "Reseñas",
  metricas: "Métricas",
  pixeles: "Métricas",
  fidelidad: "Fidelización",
  ruleta: "Fidelización",
};

/** Qué rubros se llevan bien con qué funciones: lo que su página ya recomienda + las que sirven a todos. */
function funcionesDelRubro(slug: string): string[] {
  const r = paginasRubro.find((x) => x.slug === slug);
  const propias = r?.setup?.piezas.flatMap((p) => p.feature ?? []) ?? [];
  return [...new Set([...propias, "qr-dinamicos", "resenas-ia", "metricas", "link-pages"])];
}

const TIPOS: TipoNota[] = ["guia", "caso-de-uso", "checklist", "mitos", "preguntas"];

const dias = (iso: string, hoy: string) => (Date.parse(hoy) - Date.parse(iso)) / 86_400_000;

/** Número estable por semana, para desempatar sin azar. */
function hash(s: string): number {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** Convierte las señales de posicionamiento en pares rubro × función con las consultas que los justifican. */
export function oportunidades(senales: Senales | null): { rubro?: string; feature: string; peso: number; consultas: string[] }[] {
  if (!senales) return [];
  const por = new Map<string, { imp: number; pos: number }>();
  for (const c of [...(senales.google?.consultas ?? []), ...(senales.bing?.consultas ?? [])]) {
    const a = por.get(c.consulta.toLowerCase()) ?? { imp: 0, pos: 0 };
    a.pos = (a.pos * a.imp + c.posicion * c.impresiones) / Math.max(a.imp + c.impresiones, 1);
    a.imp += c.impresiones;
    por.set(c.consulta.toLowerCase(), a);
  }
  const candidatas = [
    /* A un paso de la primera página: hay demanda y ya nos conocen, falta contenido que responda mejor. */
    ...[...por].filter(([, a]) => a.imp >= 10 && a.pos > 7 && a.pos <= 40).map(([consulta, a]) => ({ consulta, peso: a.imp })),
    /* Preguntas a ChatGPT donde otros ocupan nuestro lugar. */
    ...(senales.ia?.citas.filter((c) => !c.citada).map((c) => ({ consulta: c.pregunta, peso: 15 })) ?? []),
  ];
  const grupos = new Map<string, { rubro?: string; feature: string; peso: number; consultas: string[] }>();
  for (const c of candidatas) {
    const { rubro, feature } = clasificar(c.consulta);
    if (!feature) continue;
    const k = `${rubro ?? "*"}:${feature}`;
    const g = grupos.get(k) ?? { rubro, feature, peso: 0, consultas: [] };
    g.peso += c.peso;
    g.consultas.push(c.consulta);
    grupos.set(k, g);
  }
  return [...grupos.values()].sort((a, b) => b.peso - a.peso);
}

export function elegirTema({
  hoy,
  catalogo,
  forzado,
  senales = null,
  excluir = [],
}: {
  hoy: string;
  catalogo: Catalogo | null;
  forzado?: string;
  senales?: Senales | null;
  /** Pares `rubro:feature` que ya tienen un PR abierto: no se repiten mientras no se mergean. */
  excluir?: string[];
}): Tema {
  const generadas = articulos.filter((a) => a.generado);
  const tipoRotado = TIPOS[generadas.length % TIPOS.length];
  const publicadas = new Set(features.map((f) => f.slug));

  if (forzado) {
    const [rubro, feature, tipo] = forzado.split(":");
    if (!paginasRubro.some((r) => r.slug === rubro)) throw new Error(`--tema: no existe el rubro "${rubro}"`);
    if (!publicadas.has(feature)) throw new Error(`--tema: no existe la función "${feature}"`);
    return { rubro, feature, tipo: (tipo as TipoNota) || tipoRotado, razon: "tema forzado a mano" };
  }

  const cubre = (a: Articulo, rubro?: string, feature?: string) =>
    (!rubro || a.rubros?.includes(rubro)) && (!feature || a.features?.includes(feature));
  const rubroMenosCubierto = (feature: string) =>
    paginasRubro
      .filter((r) => funcionesDelRubro(r.slug).includes(feature))
      .map((r) => ({ slug: r.slug, n: articulos.filter((a) => cubre(a, r.slug)).length + articulos.filter((a) => cubre(a, r.slug, feature)).length * 10 }))
      .sort((a, b) => a.n - b.n || hash(a.slug + hoy) - hash(b.slug + hoy))[0]?.slug;

  const ocupado = (rubro: string, feature: string) =>
    excluir.includes(`${rubro}:${feature}`) || generadas.some((a) => a.rubros?.includes(rubro) && a.features?.includes(feature) && dias(a.fecha, hoy) <= 45);

  /* 0. Lo que la gente busca y todavía no nos da la respuesta. */
  for (const o of oportunidades(senales)) {
    if (!publicadas.has(o.feature)) continue;
    const rubro = o.rubro ?? rubroMenosCubierto(o.feature);
    if (!rubro || ocupado(rubro, o.feature)) continue;
    return {
      rubro,
      feature: o.feature,
      tipo: tipoRotado,
      razon: `búsquedas reales a un paso de la primera página (${o.consultas.length} consulta(s), ${Math.round(o.peso)} impresiones/peso)`,
      consultas: o.consultas.slice(0, 6),
    };
  }

  /* 1. Una pantalla que cambió y de la que el blog todavía no habló. */
  const recientes = (catalogo?.guias ?? [])
    .filter((g) => g.revisada && dias(g.revisada, hoy) <= 14)
    .flatMap((g) => featureDeGuia(g) ?? [])
    .filter((f) => publicadas.has(f));
  for (const f of [...new Set(recientes)]) {
    const reciente = generadas.some((a) => a.features?.includes(f) && dias(a.fecha, hoy) <= 21);
    const rubro = rubroMenosCubierto(f);
    /* La guía se revisó = la pantalla se tocó. Alcanza para priorizar el tema, no para afirmar "algo cambió":
       por eso el formato sigue rotando y la nota no anuncia novedades que el expediente no confirme. */
    if (!reciente && rubro && !ocupado(rubro, f)) return { rubro, feature: f, tipo: tipoRotado, razon: `la guía de ayuda de "${f}" se revisó en los últimos 14 días (la pantalla se tocó hace poco)` };
  }

  /* 2. El hueco más grande del mapa rubro × función. */
  let pares = paginasRubro.flatMap((r) =>
    funcionesDelRubro(r.slug)
      .filter((f) => publicadas.has(f))
      .map((f) => ({
        rubro: r.slug,
        feature: f,
        puntaje:
          articulos.filter((a) => cubre(a, r.slug, f)).length * 100 +
          articulos.filter((a) => cubre(a, r.slug)).length * 10 +
          articulos.filter((a) => cubre(a, undefined, f)).length,
      })),
  );
  pares = pares.filter((p) => !ocupado(p.rubro, p.feature));
  pares.sort((a, b) => a.puntaje - b.puntaje || hash(a.rubro + a.feature + hoy) - hash(b.rubro + b.feature + hoy));
  const mejor = pares[0];
  return { rubro: mejor.rubro, feature: mejor.feature, tipo: tipoRotado, razon: `el par rubro × función con menos notas (${mejor.rubro} × ${mejor.feature})` };
}
