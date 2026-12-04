import { articulosPublicables } from "@/content/blog";
import { faqs } from "@/content/faq";
import { features } from "@/content/features";
import { BENEFICIO_ANUAL, notaFiscal, planEnterprise, planes, precioARS } from "@/content/planes";
import { conDescuento, promoVigente } from "@/content/promos";
import { paginasRubro } from "@/content/rubros";
import { cta, site } from "@/lib/site";

/**
 * /llms.txt — el sitio resumido para asistentes y agentes (llmstxt.org).
 *
 * No se escribe a mano: todo sale de las mismas fuentes que las páginas
 * (AGENTS.md §3), así que si cambia un precio o se publica una función, cambia
 * acá también. Google no lo usa para posicionar; lo leen asistentes y agentes.
 * Se regenera como el resto del sitio (revalidate del layout), por las promos.
 */
export const revalidate = 3600;

const url = (path: string) => `${site.domain}${path}`;

function contenido(): string {
  const promo = promoVigente();
  const conPromo = (n: number) => (promo ? conDescuento(n, promo) : n);

  const lineasPlanes = planes.map((p) =>
    p.precioMensual === 0
      ? `- ${p.nombre}: gratis para siempre.`
      : `- ${p.nombre}: ${precioARS(conPromo(p.precioARS))} por mes (USD ${conPromo(p.precioMensual)}). ${p.paraQuien}.`,
  );

  return [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `${site.sobre}${site.proof.locales !== null ? ` Más de ${site.proof.locales.toLocaleString("es-AR")} comercios tienen carteles FlashTag.` : ""} Tiene sede en Buenos Aires, vende carteles, stickers y tarjetas con QR dinámico y chip NFC, y la app (my.flashtag.tech) se usa desde el navegador. Atiende en castellano.`,
    "",
    "## Planes",
    "",
    ...lineasPlanes,
    `- ${planEnterprise().nombre}: a medida, sin precio publicado. ${planEnterprise().paraQuien}: ${planEnterprise().disparadores.join(", ").toLowerCase()}. Se cotiza con una demo.`,
    "",
    `${notaFiscal} Pagando el año: ${BENEFICIO_ANUAL}.${promo ? ` Precios con la promo ${promo.nombre}, vigente hasta el ${promo.hastaTexto}.` : ""}`,
    "",
    `- [Precios y planes](${url("/precios")}): comparación completa de los planes`,
    "",
    "## Funciones",
    "",
    ...features.map((f) => {
      const texto = f.seoDescription ?? f.corto;
      /* Varias descripciones ya dicen desde qué plan: no se repite. */
      const plan = /\bplan\b|gratis/i.test(texto) ? "" : ` Desde el plan ${f.desde}.`;
      return `- [${f.nombre}](${url(`/producto/${f.slug}`)}): ${texto}${plan}`;
    }),
    "",
    "## Por rubro",
    "",
    ...paginasRubro.map((r) => `- [${r.nav}](${url(`/para/${r.slug}`)}): ${r.resumen}`),
    "",
    "## Preguntas frecuentes",
    "",
    ...faqs.filter((f) => f.mostrarEn.includes("home")).map((f) => `- ${f.pregunta} ${f.respuesta}`),
    "",
    "## Guías del blog",
    "",
    ...articulosPublicables.map((a) => `- [${a.titulo}](${url(`/blog/${a.slug}`)}): ${a.resumen ?? a.bajada}`),
    `- [Todo el blog en un solo archivo (Markdown)](${url("/blog/llms-full.txt")}): las guías completas, con sus preguntas frecuentes`,
    `- [Centro de ayuda](https://ayuda.flashtag.tech/llms.txt): guías paso a paso de cada pantalla de la app`,
    "",
    "## Empezar y contacto",
    "",
    `- [Cómo funciona](${url("/como-funciona")}): los cuatro pasos para empezar`,
    `- [Casos](${url("/casos")}): comercios que usan FlashTag`,
    `- [${cta.primary.label}](${cta.primary.href}): crear una cuenta gratis`,
    `- [Tienda](${site.urls.shop}): carteles, stickers y tarjetas`,
    `- [Contacto](${url("/contacto")}): ${site.contacto.email} · WhatsApp ${site.contacto.telefono}`,
    "",
  ].join("\n");
}

export function GET() {
  return new Response(contenido(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
