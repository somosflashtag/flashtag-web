import { ArticuloCard } from "@/components/ArticuloCard";
import { JsonLd } from "@/components/JsonLd";
import { Button } from "@/components/ui/Button";
import { Cierre } from "@/components/ui/Cierre";
import { HeroPagina } from "@/components/ui/HeroPagina";
import { Pagina } from "@/components/ui/Pagina";
import { Seccion } from "@/components/ui/Seccion";
import { Titulo } from "@/components/ui/Titulo";
import Link from "next/link";
import { articulosPublicables, rubrosConNotas } from "@/content/blog";
import { paginasRubro } from "@/content/rubros";
import { pageMeta } from "@/lib/seo";
import { cta, site } from "@/lib/site";

export const metadata = pageMeta({
  title: "Blog de marketing para comercios: reseñas y QR dinámicos",
  description:
    "Guías y tips de marketing digital para comercios en Argentina: cómo usar QR dinámicos, responder reseñas de Google, medir resultados y fidelizar clientes.",
  path: "/blog",
});
/* El feed: los lectores de RSS y varios crawlers de IA lo descubren desde acá. */
metadata.alternates = { ...metadata.alternates, types: { "application/rss+xml": `${site.domain}/blog/rss.xml` } };

/** Los artículos que muestra la página, como lista: la misma fuente que las tarjetas. */
const listaArticulos = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "@id": `${site.domain}/blog#lista`,
  name: "Guías del blog de FlashTag",
  itemListElement: articulosPublicables.map((a, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: a.titulo,
    url: `${site.domain}/blog/${a.slug}`,
  })),
};

export default function BlogPage() {
  const [primero, ...resto] = articulosPublicables;

  return (
    <Pagina>
      <JsonLd id="ld-blog" data={listaArticulos} />
      <HeroPagina
        migas={[{ label: "Inicio", href: "/" }, { label: "Blog" }]}
        pagina={{ path: "/blog", nombre: "Blog de FlashTag", tipo: "CollectionPage", mainEntity: `${site.domain}/blog#lista` }}
        etiqueta="Blog"
        glifo="informe"
        titulo="Aprendé a crecer"
        destacado="tu local."
        bajada="Guías, tips y casos reales del marketing digital para comercios en Argentina."
      />

      <Seccion>
        {rubrosConNotas.length > 0 && (
          <nav aria-label="Guías por rubro" className="mb-8 flex flex-wrap items-center gap-2.5">
            <span className="text-sm font-semibold text-muted">Por rubro:</span>
            {paginasRubro
              .filter((r) => rubrosConNotas.includes(r.slug))
              .map((r) => (
                <Link key={r.slug} href={`/blog/rubro/${r.slug}`} className="eyebrow min-h-11 !inline-flex items-center hover:!bg-brand-soft">
                  {r.nav}
                </Link>
              ))}
          </nav>
        )}
        {primero ? (
          <>
            <div data-reveal="zoom">
              <ArticuloCard articulo={primero} destacada />
            </div>
            {resto.length > 0 && (
              <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {resto.map((a, i) => (
                  <li key={a.slug} data-reveal style={{ "--reveal-delay": `${(i % 3) * 80}ms` } as React.CSSProperties}>
                    <ArticuloCard articulo={a} />
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          /* Un índice que linkea a artículos sin texto son 404 nuevos. Ver content/blog.ts */
          <div className="mx-auto max-w-2xl rounded-[2rem] bg-brand-soft/70 p-8 text-center sm:p-12">
            <Titulo tamano="chico" titulo="Estamos escribiendo." />
            <p className="t-lead mt-4 text-muted">
              Las primeras guías salen pronto: QR dinámicos, reseñas con IA, métricas para comercios y programas de
              fidelidad.
            </p>
            <p className="mt-6 text-muted">Mientras tanto, los cursos ya están disponibles y son gratis.</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button href="/cursos" variant="primary" size="lg" arrow>
                Ver los cursos
              </Button>
              <Button href={cta.primary.href} variant="secondary" size="lg">
                {cta.primary.label}
              </Button>
            </div>
          </div>
        )}
      </Seccion>

      <Cierre />
    </Pagina>
  );
}
