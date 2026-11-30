import type { MetadataRoute } from "next";
import { articulosPublicables } from "@/content/blog";
import { leerLegal } from "@/lib/legal";
import { rutas } from "@/lib/nav";
import { site } from "@/lib/site";

/**
 * Solo llevan fecha las páginas que tienen una real: los artículos y los
 * legales (la versión vigente, la misma del dateModified). Al resto no se le
 * inventa una.
 */
const fechas = new Map<string, Date>([
  ...articulosPublicables.map((a) => [`/blog/${a.slug}`, new Date(a.actualizado ?? a.fecha)] as const),
  ...(["terminos", "privacidad"] as const).flatMap((n) => {
    const iso = leerLegal(n).vigenciaISO;
    return iso ? [[`/${n}`, new Date(iso)] as const] : [];
  }),
]);

/** El sitemap sale de lib/nav.ts: si una ruta no existe, no se declara. */
export default function sitemap(): MetadataRoute.Sitemap {
  return rutas.map((r) => ({
    url: `${site.domain}${r === "/" ? "" : r}`,
    ...(fechas.has(r) && { lastModified: fechas.get(r) }),
    changeFrequency: r === "/" ? "weekly" : "monthly",
    priority: r === "/" ? 1 : 0.8,
  }));
}
