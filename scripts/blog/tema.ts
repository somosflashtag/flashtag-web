/**
 * Elige de qué trata la nota de la semana. Sin IA y sin azar: dado el estado
 * del blog y de la ayuda, siempre sale lo mismo. Así una corrida repetida no
 * cambia de tema y se puede explicar por qué salió ese.
 *
 * Qué prioriza, en orden:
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

export type Tema = {
  rubro: string;
  feature: string;
  tipo: TipoNota;
  razon: string;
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

export function elegirTema({ hoy, catalogo, forzado }: { hoy: string; catalogo: Catalogo | null; forzado?: string }): Tema {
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
    if (!reciente && rubro) return { rubro, feature: f, tipo: tipoRotado, razon: `la guía de ayuda de "${f}" se revisó en los últimos 14 días (la pantalla se tocó hace poco)` };
  }

  /* 2. El hueco más grande del mapa rubro × función. */
  const pares = paginasRubro.flatMap((r) =>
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
  pares.sort((a, b) => a.puntaje - b.puntaje || hash(a.rubro + a.feature + hoy) - hash(b.rubro + b.feature + hoy));
  const mejor = pares[0];
  return { rubro: mejor.rubro, feature: mejor.feature, tipo: tipoRotado, razon: `el par rubro × función con menos notas (${mejor.rubro} × ${mejor.feature})` };
}
