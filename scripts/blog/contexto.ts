/**
 * Arma el expediente de una nota: todo lo que el agente puede afirmar y todo a
 * lo que puede enlazar. Lo que no está acá, no existe para él (AGENTS.md §3, §4
 * y §6): precios, planes y funciones salen de los mismos archivos que las
 * páginas, y cómo se usa cada pantalla, de la ayuda.
 */
import { articulos } from "@/content/blog";
import { capturas } from "@/content/capturas";
import { featurePorSlug } from "@/content/features";
import { fotos } from "@/content/fotos";
import { planes, porPlan } from "@/content/planes";
import { formatos, productos, tienda } from "@/content/productos";
import { paginasRubro } from "@/content/rubros";
import { site } from "@/lib/site";
import { leerGuia, type Catalogo, type GuiaAyuda } from "./ayuda";
import { leerNovedades } from "./novedades";
import { featureDeGuia, type Tema } from "./tema";

/** Capturas de la app que ilustran cada función (ids de content/capturas.ts). El primero es el que va de portada. */
export const CAPTURAS_DE: Record<string, string[]> = {
  "qr-dinamicos": ["tel-qr", "qr"],
  "link-pages": ["tel-links", "linkpage"],
  "resenas-ia": ["tel-resenas", "ia", "filtro"],
  "ficha-de-google": ["ficha", "proteccion"],
  "posicion-en-maps": ["maps"],
  metricas: ["tel-metricas", "metricas"],
  fidelidad: ["tel-fidelidad", "club", "caja"],
  ruleta: ["tel-ruleta", "ruleta"],
  pixeles: ["tel-pixeles", "pixeles"],
  flashcard: ["tel-flashcard", "flashcard"],
  "carta-digital": ["tel-carta"],
};

/** Foto ilustrativa de cada rubro (fotos.ts). Automotriz y hotelería todavía no tienen. */
export const FOTO_DE_RUBRO: Record<string, keyof typeof fotos> = {
  gastronomia: "restaurante",
  retail: "tienda",
  servicios: "barberia",
  agencias: "agencia",
};

export type Expediente = {
  texto: string;
  guiasElegidas: GuiaAyuda[];
  imagenes: { id: string; src: string; alt: string }[];
};

const recortar = (t: string, max: number) => (t.length <= max ? t : `${t.slice(0, max)}\n[…recortado]`);

export async function armarExpediente(tema: Tema, catalogo: Catalogo): Promise<Expediente> {
  const f = featurePorSlug(tema.feature);
  const r = paginasRubro.find((x) => x.slug === tema.rubro);
  if (!f || !r) throw new Error(`Tema inválido: ${tema.rubro} × ${tema.feature}`);

  /* Guías de la ayuda de esa función (con su texto) y el resto del catálogo, solo como índice. */
  const propias = catalogo.guias.filter((g) => featureDeGuia(g) === tema.feature);
  const guiasElegidas = (propias.length > 0 ? propias : catalogo.guias.filter((g) => g.seccion === "empezar")).slice(0, 3);
  const textos = await Promise.all(guiasElegidas.map(async (g) => `### ${g.titulo}\nURL: ${g.url}${g.plan ? ` · desde el plan ${g.plan}` : ""}\n${recortar(await leerGuia(g), 3500)}`));
  const indiceAyuda = catalogo.guias
    .filter((g) => g.seccion !== "rutas")
    .map((g) => `- ${g.url} — ${g.titulo}`)
    .join("\n");

  const imagenes = [
    ...(CAPTURAS_DE[tema.feature] ?? []).filter((id) => id in capturas).map((id) => ({ id, src: `/app/${id}.webp`, alt: capturas[id as keyof typeof capturas] })),
    ...(FOTO_DE_RUBRO[tema.rubro] ? [{ id: `foto-${FOTO_DE_RUBRO[tema.rubro]}`, src: fotos[FOTO_DE_RUBRO[tema.rubro]].src, alt: fotos[FOTO_DE_RUBRO[tema.rubro]].alt }] : []),
  ];

  const novedades = await leerNovedades();
  const piezas = r.setup?.piezas.map((p) => `- ${p.titulo}: ${p.texto} (${p.etiqueta})`).join("\n") ?? "";
  const momentos = r.dia?.momentos.map((m) => `- ${m.momento}: ${m.titulo}. ${m.texto}`).join("\n") ?? "";
  const planesTxt = planes.map((p) => `- ${p.nombre}: ${p.paraQuien}`).join("\n");
  const previas = articulos.map((a) => `- /blog/${a.slug} — ${a.titulo}`).join("\n");
  const tiendaTxt = [
    `- ${site.urls.shop}/ — la tienda`,
    ...productos.map((p) => `- ${p.href} — ${p.nombre}`),
    ...formatos.map((x) => `- ${x.href} — ${x.nombre} (${x.medida})`),
  ].join("\n");

  const consultas = tema.consultas?.length
    ? `
## Búsquedas reales a las que esta nota tiene que responder
Son consultas de Google, Bing o preguntas a ChatGPT donde hoy no somos la respuesta. Usá su lenguaje tal cual en un H2, en la respuesta corta y en las preguntas frecuentes, sin repetirlas como lista de palabras clave. Que la nota responda de verdad lo que preguntan.
${tema.consultas.map((c) => `- ${c}`).join("\n")}
`
    : "";

  const texto = `# EXPEDIENTE (lo único que podés afirmar)
${consultas}
## La función: ${f.nombre}
Resumen: ${f.corto}. ${f.bajada}
Disponible desde el plan: ${f.desde}.
Planes (qué incluye cada uno de esta función): ${porPlan(f.slug) ?? "ver /precios"}
Casos de uso: ${f.casos.join("; ")}
Cómo funciona: ${f.pasos.map((p, i) => `${i + 1}) ${p.titulo}: ${p.texto}`).join(" ")}
${f.analogia ? `Analogía: ${f.analogia}` : ""}
Preguntas que la página ya responde:
${(f.faqs ?? []).map((q) => `- ${q.pregunta} ${q.respuesta}`).join("\n")}
Página: /producto/${f.slug}

## El rubro: ${r.nav} (/para/${r.slug})
${r.resumen} ${r.bajada}
Setup recomendado:
${piezas}
Un día con FlashTag:
${momentos}

## Los planes de FlashTag (sin precios: los precios los muestra /precios)
${planesTxt}

## Guías del Centro de ayuda (cómo se usa de verdad; los nombres de botones y pantallas, tal cual)
${textos.join("\n\n")}

${
  novedades
    ? `## Novedades que publicó la app en las últimas semanas (texto de my.flashtag.tech/novedades)
Si alguna es de la función principal, podés decir que "ahora" o "ya" se puede. No inventes fechas ni detalles que no estén acá o en la ayuda.
${novedades}

`
    : ""
}## Índice completo de la ayuda (enlazá SOLO a estas URLs)
${indiceAyuda}

## Tienda (enlazá SOLO a estas URLs)
${tienda.bajada}
${tiendaTxt}

## Notas que ya existen en el blog (enlazá a las que vengan al caso; no repitas su tema)
${previas}

## Páginas del sitio a las que podés enlazar
- /precios — planes y precios
- /como-funciona — los cuatro pasos para empezar
- /casos — comercios que usan FlashTag
- /activar-tu-flashtag — activar un cartel que ya compraste
- /producto/<slug> — una por función: ${(await import("@/content/features")).features.map((x) => x.slug).join(", ")}
- /para/<slug> — una por rubro: ${paginasRubro.map((x) => x.slug).join(", ")}

## Imágenes que podés ubicar con {{imagen:ID}} (solo estas)
${imagenes.map((i) => `- ${i.id}: ${i.alt}`).join("\n")}
`;
  return { texto, guiasElegidas, imagenes };
}
