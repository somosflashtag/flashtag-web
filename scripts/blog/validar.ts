/**
 * La aduana del blog. Una nota que escribe un agente no se publica si rompe
 * una regla de AGENTS.md o una de SEO/AEO. Corre en tres lugares: cuando el
 * generador termina de escribir (y si falla le devuelve los errores al modelo),
 * en el workflow de la nota antes de abrir el PR, y en cada PR que toque el
 * blog (`npm run blog:validar`).
 *
 * Errores frenan; avisos se muestran y no frenan.
 */
import fs from "node:fs";
import path from "node:path";
import { articulos, rubrosConNotas, type Articulo } from "@/content/blog";
import { autorPorSlug } from "@/content/blog-autores";
import { casosConDetalle } from "@/content/casos";
import { features } from "@/content/features";
import { formatos, productos } from "@/content/productos";
import { paginasRubro } from "@/content/rubros";
import { contarPalabras, imagenesPermitidas } from "@/lib/blog-render";
import { site } from "@/lib/site";
import { leerCatalogo, URL_AYUDA } from "./ayuda";
import { CATEGORIA } from "./tema";

export type Resultado = { errores: string[]; avisos: string[] };

const palabras = (t: string) => (t.match(/[\p{L}\p{N}]+/gu) ?? []).length;

const RUTAS_FIJAS = new Set(["/", "/precios", "/como-funciona", "/casos", "/contacto", "/cursos", "/nosotros", "/activar-tu-flashtag", "/blog"]);

/** Todo lo que una nota puede enlazar. Sale de los mismos archivos que las páginas. */
export function destinosValidos(slugsBlog: string[]) {
  const catalogo = leerCatalogo();
  return {
    internos: new Set<string>([
      ...RUTAS_FIJAS,
      ...features.map((f) => `/producto/${f.slug}`),
      ...paginasRubro.map((r) => `/para/${r.slug}`),
      ...casosConDetalle.map((c) => `/casos/${c.slug}`),
      ...rubrosConNotas.map((s) => `/blog/rubro/${s}`),
      ...slugsBlog.map((s) => `/blog/${s}`),
    ]),
    ayuda: new Set((catalogo?.guias ?? []).map((g) => g.url)),
    tienda: new Set<string>([`${site.urls.shop}/`, site.urls.shop, ...productos.map((p) => p.href), ...formatos.map((x) => x.href)]),
    hayCatalogo: catalogo !== null,
  };
}

const PROHIBIDAS: { re: RegExp; msg: string }[] = [
  { re: /pr[oó]ximamente|muy pronto|pr[oó]xim[oa]s? (lanzamiento|funci[oó]n)/i, msg: "habla de algo 'próximamente': el sitio no vende lo que no existe (AGENTS.md §6)" },
  { re: /mercado ?pago/i, msg: "menciona Mercado Pago: los cobros con MP no se venden hasta que se abra el flag (AGENTS.md §6)" },
  { re: /(eliminar|borrar|sacar|remover)\s+(las\s+|tus\s+)?(rese[ñn]as|opiniones)/i, msg: "habla de eliminar reseñas: no se vende (AGENTS.md §6)" },
  { re: /\$\s?\d|\bUSD\b|\bARS\b|\d[\d.,]*\s?(pesos|d[oó]lares)/i, msg: "tiene precios o montos: los precios salen de planes.ts, se manda a /precios (AGENTS.md §3)" },
  { re: /\d\s?%|por ciento|\d+\s+de cada\s+\d+/i, msg: "tiene porcentajes o proporciones: no se inventan cifras (AGENTS.md §4)" },
  { re: /seg[uú]n (un |una |el |la |los |las )?(estudios?|encuestas?|informes?|investigaci[oó]n|investigaciones)|(estudios|encuestas|investigaciones)\s+(muestran|demuestran|indican)/i, msg: "cita estudios o encuestas sin fuente (AGENTS.md §4)" },
  { re: /garantiz|n[uú]mero 1|#1|(el|la) (mejor|primer[oa]?) (software|app|aplicaci[oó]n|plataforma|herramienta)|100\s?% (seguro|efectivo)|duplic[aá](r|s|rás)? (tus )?(ventas|clientes|rese[ñn]as)/i, msg: "promete resultados garantizados o superlativos que no se pueden sostener" },
  { re: /nuestros clientes|clientes de FlashTag|testimonio|caso de [éeÉE]xito de|comercios? que (ya )?(usan|conf[ií]an en) FlashTag/i, msg: "habla de clientes o testimonios de FlashTag: no hay prueba social verificada (AGENTS.md §4)" },
  { re: /\{\{|\}\}|lorem ipsum|\bTODO\b(?!\s+(el|la|los|las|lo|un|una)\b)|\[…/, msg: "quedó un marcador sin resolver ({{…}}, TODO o […)" },
];

/** Tics de texto generado. Los frena el validador y el prompt los pide evitar (prompt.ts). */
const TICS: RegExp[] = [
  /en el mundo (actual|digital|de hoy)|en la era digital|hoy en d[ií]a/i,
  /es (fundamental|clave|crucial|esencial|vital) (que|para|contar)/i,
  /cabe (destacar|mencionar|señalar)|sin (lugar a )?dudas?\b|en definitiva|en conclusi[oó]n|a modo de conclusi[oó]n/i,
  /potenci(ar|á|a)\b|elev(ar|á) tu negocio|siguiente nivel|revolucion|innovador|poderos[oa] herramienta|incre[ií]ble/i,
  /en este (art[ií]culo|post|nota) (vamos|ver|te)|descubr[ií] c[oó]mo|imagin[aá] un mundo/i,
  /en mi experiencia|un cliente me (cont[oó]|dijo)|una vez (atend[ií]|trabaj[eé])|en mis (años|a[ñn]os) de/i,
];

const enlaces = (md: string) => [...md.matchAll(/(?<!!)\[([^\]]+)\]\(([^)\s]+)\)/g)].map((m) => ({ texto: m[1], href: m[2] }));

/** Chequeos de enlaces: sirven a cualquier nota, vieja o nueva. */
export function validarEnlaces(md: string, slugsBlog: string[]): string[] {
  const d = destinosValidos(slugsBlog);
  const errores: string[] = [];
  for (const { href } of enlaces(md)) {
    const limpio = href.split("#")[0].replace(/\/$/, "") || "/";
    if (href.startsWith("/")) {
      if (!d.internos.has(limpio)) errores.push(`enlace interno roto: ${href}`);
    } else if (href.startsWith(URL_AYUDA)) {
      if (d.hayCatalogo && !d.ayuda.has(href.split("#")[0].replace(/\/$/, ""))) errores.push(`enlace a una guía de ayuda que no existe en el catálogo: ${href}`);
    } else if (href.startsWith(site.urls.shop)) {
      if (!d.tienda.has(href.split("#")[0])) errores.push(`enlace a la tienda que no está en productos.ts: ${href}`);
    } else if (href.startsWith(site.domain)) {
      errores.push(`enlace absoluto al propio sitio (usá la ruta relativa): ${href}`);
    } else {
      errores.push(`enlace externo no permitido (solo sitio, ayuda y tienda): ${href}`);
    }
  }
  return errores;
}

/** Reglas completas para una nota que escribe el agente. */
export function validarNota(a: Articulo, md: string, slugsBlog: string[]): Resultado {
  const errores: string[] = [];
  const avisos: string[] = [];

  /* ── Metadatos ── */
  if (a.titulo.length > 75) errores.push(`titulo de ${a.titulo.length} caracteres (máx. 75)`);
  if (!a.seoTitle || a.seoTitle.length > 49) errores.push(`seoTitle ausente o de más de 49 caracteres (${a.seoTitle?.length ?? 0})`);
  if (a.bajada.length < 110 || a.bajada.length > 158) errores.push(`bajada de ${a.bajada.length} caracteres (tiene que estar entre 110 y 158)`);
  const nResumen = palabras(a.resumen ?? "");
  if (nResumen < 35 || nResumen > 65) errores.push(`la respuesta corta tiene ${nResumen} palabras (tiene que tener entre 40 y 60)`);
  if (!Object.values(CATEGORIA).includes(a.categoria)) errores.push(`categoría "${a.categoria}" no es una de las del blog`);
  if (!a.rubros?.length || a.rubros.some((r) => !paginasRubro.some((p) => p.slug === r))) errores.push("rubros vacío o con un rubro que no existe");
  if (!a.features?.length || a.features.some((f) => !features.some((x) => x.slug === f))) errores.push("features vacío o con una función que no existe");
  if (a.autor && !autorPorSlug(a.autor)) errores.push(`autor "${a.autor}" no está en blog-autores.ts`);
  if (articulos.some((x) => x.slug === a.slug && x !== a) ) errores.push(`el slug "${a.slug}" ya existe`);

  /* ── Estructura (SEO + AEO) ── */
  const n = contarPalabras(md);
  if (n < 850 || n > 1700) errores.push(`el cuerpo tiene ${n} palabras (entre 850 y 1700)`);
  if (/^# /m.test(md)) errores.push("el cuerpo tiene un H1: el título lo pone la página");
  if (/^#{4,}/m.test(md)) avisos.push("hay encabezados de nivel 4 o más");
  const h2 = [...md.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  if (h2.length < 5 || h2.length > 9) errores.push(`${h2.length} secciones H2 (entre 5 y 9)`);
  if (h2.filter((t) => t.includes("¿")).length < 3) errores.push("menos de 3 H2 escritos como pregunta");
  if (h2.some((t) => /preguntas frecuentes/i.test(t))) errores.push('el cuerpo trae "Preguntas frecuentes": la página las agrega desde faqs');
  if (!/^## .+/m.test(md.trim().split("\n").filter((l) => l.startsWith("## ")).slice(-1)[0] ?? "")) errores.push("no hay secciones H2");
  /* Respuesta primero: tras cada H2 tiene que venir una oración, no una lista ni una imagen. */
  for (const m of md.matchAll(/^## (.+)\n+(.+)/gm)) {
    if (/^(- |\* |\d+[.)] |\||!\[|\{\{|>|#)/.test(m[2])) errores.push(`el H2 "${m[1]}" no abre con una oración que responda`);
  }
  if (!/^(- |\d+\. )/m.test(md)) errores.push("no tiene ninguna lista");

  /* ── Preguntas y respuestas ── */
  const faqs = a.faqs ?? [];
  if (faqs.length < 4 || faqs.length > 6) errores.push(`${faqs.length} preguntas frecuentes (entre 4 y 6)`);
  for (const f of faqs) {
    if (!/^¿.+\?$/.test(f.pregunta.trim())) errores.push(`la pregunta "${f.pregunta}" no empieza con ¿ y termina con ?`);
    const p = palabras(f.respuesta);
    if (p < 20 || p > 100) errores.push(`la respuesta de "${f.pregunta}" tiene ${p} palabras (entre 20 y 100)`);
    for (const { re, msg } of PROHIBIDAS) if (re.test(f.respuesta) || re.test(f.pregunta)) errores.push(`FAQ "${f.pregunta}": ${msg}`);
  }
  if (new Set(faqs.map((f) => f.pregunta)).size !== faqs.length) errores.push("hay preguntas repetidas");

  /* ── Voz: tics de IA, rayas largas, ritmo ── */
  for (const re of TICS) {
    const m = re.exec(md);
    if (m) errores.push(`suena a texto de IA o inventa experiencia propia: "${m[0]}"`);
  }
  const rayas = (md.match(/—/g) ?? []).length;
  if (rayas > 3) errores.push(`${rayas} rayas largas (—): máximo 3 en toda la nota`);
  if (/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(md)) errores.push("tiene emojis");
  const oraciones = md.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").split(/(?<=[.?!])\s+/).map((o) => palabras(o)).filter((n) => n > 2);
  const media = oraciones.reduce((a, b) => a + b, 0) / Math.max(oraciones.length, 1);
  const desvio = Math.sqrt(oraciones.reduce((a, b) => a + (b - media) ** 2, 0) / Math.max(oraciones.length, 1));
  if (desvio < 6) avisos.push(`ritmo parejo (desvío ${desvio.toFixed(1)}): mezclá oraciones cortas y largas`);
  const aperturas = md.split("\n").filter((l) => /^[A-ZÁÉÍÓÚ¿]/.test(l)).map((l) => l.split(" ").slice(0, 2).join(" "));
  const repetida = [...new Set(aperturas)].find((a) => aperturas.filter((x) => x === a).length >= 4);
  if (repetida) avisos.push(`4 o más párrafos arrancan igual ("${repetida}")`);

  /* ── Contenido prohibido ── */
  for (const { re, msg } of PROHIBIDAS) if (re.test(md) || re.test(a.titulo) || re.test(a.bajada) || re.test(a.resumen ?? "")) errores.push(msg);

  /* ── Hiperlinks ── */
  errores.push(...validarEnlaces(md, slugsBlog));
  const links = enlaces(md);
  const cuenta = (f: (h: string) => boolean) => new Set(links.filter((l) => f(l.href)).map((l) => l.href)).size;
  if (cuenta((h) => h.startsWith("/producto/")) < 3) errores.push("menos de 3 enlaces distintos a páginas /producto/…");
  if (cuenta((h) => h.startsWith("/para/")) < 1) errores.push("ningún enlace a la página /para/<rubro>");
  if (cuenta((h) => h.startsWith(URL_AYUDA)) < 1) errores.push("ningún enlace a una guía del Centro de ayuda");
  else if (cuenta((h) => h.startsWith(URL_AYUDA)) < 2) avisos.push("un solo enlace a la ayuda (el objetivo son 2 o más)");
  const otrasNotas = Math.min(2, slugsBlog.length);
  if (cuenta((h) => h.startsWith("/blog/")) < otrasNotas) errores.push(`menos de ${otrasNotas} enlaces a otras notas del blog`);
  if (links.length < 10) errores.push(`${links.length} enlaces: pocos (mínimo 10)`);
  if (links.length > 22) errores.push(`${links.length} enlaces: demasiados (máx. 22)`);
  if (cuenta((h) => h.startsWith(site.urls.shop)) < 1) avisos.push("no enlaza la tienda en el cuerpo (la caja final igual la lleva)");
  if (links.some((l) => /^(clic|click|hac[eé] clic|ac[aá]|aqu[ií]|ver m[aá]s|este enlace)/i.test(l.texto.trim()))) errores.push("hay enlaces con texto genérico (“acá”, “clic aquí”): usá un texto que diga a dónde lleva");
  if (!a.ayuda?.length || a.ayuda.some((g) => !g.url.startsWith(URL_AYUDA))) errores.push("el campo ayuda está vacío o tiene URLs que no son de la ayuda");

  /* ── Imágenes ── */
  const imgs = [...md.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)];
  const permitidas = new Set(Object.values(imagenesPermitidas).map((i) => i.src));
  if (imgs.length < 1 || imgs.length > 3) errores.push(`${imgs.length} imágenes en el cuerpo (entre 1 y 3)`);
  for (const [, alt, src] of imgs) {
    if (!permitidas.has(src)) errores.push(`imagen que no es una captura ni una foto del sitio: ${src}`);
    else if (!fs.existsSync(path.join(process.cwd(), "public", src))) errores.push(`la imagen ${src} no existe en public/`);
    if (alt.length < 20) errores.push(`alt demasiado corto en ${src}`);
  }
  if (new Set(imgs.map((i) => i[2])).size !== imgs.length) errores.push("repite una imagen");
  if (!a.portada || !permitidas.has(a.portada.src)) errores.push("portada ausente o que no es una imagen del sitio");

  return { errores: [...new Set(errores)], avisos };
}
