import { notFound } from "next/navigation";
import { ArticuloCard } from "@/components/ArticuloCard";
import { JsonLd } from "@/components/JsonLd";
import { Button } from "@/components/ui/Button";
import { Cierre } from "@/components/ui/Cierre";
import { HeroPagina } from "@/components/ui/HeroPagina";
import { Pagina } from "@/components/ui/Pagina";
import { Seccion } from "@/components/ui/Seccion";
import { Titulo } from "@/components/ui/Titulo";
import { articulosDeRubro, rubrosConNotas } from "@/content/blog";
import { paginasRubro } from "@/content/rubros";
import { pageMeta } from "@/lib/seo";
import { cta, site } from "@/lib/site";

/** Una página por rubro que ya tenga notas: el índice temático que une las guías de ese rubro. */
export function generateStaticParams() {
  return rubrosConNotas.map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = paginasRubro.find((x) => x.slug === slug);
  if (!r) return {};
  return pageMeta({
    title: `Guías de marketing para ${r.nav.toLowerCase()}`,
    description: `Guías prácticas para ${r.nav.toLowerCase()} en Argentina: reseñas de Google, QR dinámicos, fidelidad y más, con las herramientas de FlashTag.`,
    path: `/blog/rubro/${r.slug}`,
  });
}

export default async function BlogRubroPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = paginasRubro.find((x) => x.slug === slug);
  const notas = articulosDeRubro(slug);
  if (!r || notas.length === 0) notFound();

  const lista = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${site.domain}/blog/rubro/${r.slug}#lista`,
    name: `Guías para ${r.nav.toLowerCase()}`,
    itemListElement: notas.map((a, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: a.titulo,
      url: `${site.domain}/blog/${a.slug}`,
    })),
  };

  return (
    <Pagina>
      <JsonLd id="ld-blog-rubro" data={lista} />
      <HeroPagina
        migas={[{ label: "Inicio", href: "/" }, { label: "Blog", href: "/blog" }, { label: r.nav }]}
        pagina={{ path: `/blog/rubro/${r.slug}`, nombre: `Guías para ${r.nav.toLowerCase()}`, tipo: "CollectionPage", mainEntity: `${site.domain}/blog/rubro/${r.slug}#lista` }}
        etiqueta={r.nav}
        glifo={r.glifo}
        titulo={`Guías para`}
        destacado={`${r.nav.toLowerCase()}.`}
        bajada={r.resumen}
      >
        <Button href={`/para/${r.slug}`} variant="oro" size="lg" arrow>
          Ver FlashTag para {r.nav.toLowerCase()}
        </Button>
      </HeroPagina>

      <Seccion>
        <Titulo titulo="Lo último para tu rubro" />
        <ul className="mt-9 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {notas.map((a, i) => (
            <li key={a.slug} data-reveal style={{ "--reveal-delay": `${(i % 3) * 80}ms` } as React.CSSProperties}>
              <ArticuloCard articulo={a} />
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button href="/blog" variant="secondary" size="lg">
            Ver todo el blog
          </Button>
          <Button href={cta.primary.href} variant="primary" size="lg">
            {cta.primary.label}
          </Button>
        </div>
      </Seccion>

      <Cierre />
    </Pagina>
  );
}
