import type { MetadataRoute } from "next";
import { articulosPublicables } from "@/content/blog";
import { rutas } from "@/lib/nav";
import { site } from "@/lib/site";

/** Solo los artículos tienen una fecha real; al resto no se le inventa una. */
const fechas = new Map(
  articulosPublicables.map((a) => [`/blog/${a.slug}`, new Date(a.actualizado ?? a.fecha)]),
);

/** El sitemap sale de lib/nav.ts: si una ruta no existe, no se declara. */
export default function sitemap(): MetadataRoute.Sitemap {
  return rutas.map((r) => ({
    url: `${site.domain}${r === "/" ? "" : r}`,
    ...(fechas.has(r) && { lastModified: fechas.get(r) }),
    changeFrequency: r === "/" ? "weekly" : "monthly",
    priority: r === "/" ? 1 : 0.8,
  }));
}
