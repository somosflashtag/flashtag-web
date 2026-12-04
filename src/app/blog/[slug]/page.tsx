import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticuloCard } from "@/components/ArticuloCard";
import { JsonLd } from "@/components/JsonLd";
import { Button } from "@/components/ui/Button";
import { Cierre } from "@/components/ui/Cierre";
import { Container } from "@/components/ui/Container";
import { HeroPagina } from "@/components/ui/HeroPagina";
import { Pagina } from "@/components/ui/Pagina";
import { Seccion } from "@/components/ui/Seccion";
import { Titulo } from "@/components/ui/Titulo";
import { articulos, articulosPublicables } from "@/content/blog";
import { autorPorSlug, firma } from "@/content/blog-autores";
import { featurePorSlug } from "@/content/features";
import { paginasRubro } from "@/content/rubros";
import { contarPalabras, epigrafe, leerMarkdown, renderizarCuerpo } from "@/lib/blog-render";
import { faqSchema, pageMeta } from "@/lib/seo";
import { cta, site } from "@/lib/site";

export function generateStaticParams() {
  return articulosPublicables.map((a) => ({ slug: a.slug }));
}

export const dynamicParams = false;

const fmt = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = articulos.find((x) => x.slug === slug);
  if (!a) return {};
  return pageMeta({
    title: a.seoTitle ?? a.titulo,
    description: a.bajada,
    path: `/blog/${a.slug}`,
  });
}

export default async function ArticuloPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const a = articulosPublicables.find((x) => x.slug === slug);
  if (!a?.cuerpo) notFound();

  const md = leerMarkdown(a.cuerpo);
  const html = renderizarCuerpo(md);
  const funciones = (a.features ?? []).flatMap((slug) => featurePorSlug(slug) ?? []);
  const rubros = (a.rubros ?? []).flatMap((slug) => paginasRubro.find((r) => r.slug === slug) ?? []);
  const principal = funciones[0];

  /* Para seguir leyendo: primero los del mismo rubro, después los de la misma
     función y por último los de la misma categoría. */
  const afinidad = (x: (typeof articulosPublicables)[number]) =>
    (x.rubros?.some((r) => a.rubros?.includes(r)) ? 4 : 0) +
    (x.features?.some((f) => a.features?.includes(f)) ? 2 : 0) +
    (x.categoria === a.categoria ? 1 : 0);
  const otros = articulosPublicables
    .filter((x) => x.slug !== a.slug)
    .sort((x, y) => afinidad(y) - afinidad(x))
    .slice(0, 3);

  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${site.domain}/blog/${a.slug}#articulo`,
    headline: a.titulo,
    description: a.bajada,
    datePublished: a.fecha,
    dateModified: a.actualizado ?? a.fecha,
    image: [
      `${site.domain}/blog/${a.slug}/opengraph-image`,
      ...(a.portada ? [`${site.domain}${a.portada.src}`] : []),
    ],
    inLanguage: site.lang,
    author: autorPorSlug(a.autor)
      ? { "@type": "Person", name: autorPorSlug(a.autor)!.nombre, worksFor: { "@id": `${site.domain}/#organization` } }
      : { "@id": `${site.domain}/#organization` },
    publisher: { "@id": `${site.domain}/#organization` },
    mainEntityOfPage: `${site.domain}/blog/${a.slug}`,
    isPartOf: { "@id": `${site.domain}/blog#lista` },
    articleSection: a.categoria,
    wordCount: a.palabras ?? contarPalabras(md),
    /* Las funciones y rubros de los que habla, con su página: así un motor de
       respuestas sabe de qué trata la nota y a dónde ir por el detalle. */
    ...(funciones.length + rubros.length > 0 && {
      about: [
        ...funciones.map((f) => ({ "@type": "Thing", name: f.nombre, url: `${site.domain}/producto/${f.slug}` })),
        ...rubros.map((r) => ({ "@type": "Thing", name: r.nav, url: `${site.domain}/para/${r.slug}` })),
      ],
      keywords: [...funciones.map((f) => f.nombre), ...rubros.map((r) => r.nav)].join(", "),
    }),
    ...(a.resumen && { abstract: a.resumen }),
  };

  return (
    <Pagina>
      <JsonLd id="ld-articulo" data={schema} />
      {a.faqs && a.faqs.length > 0 && <JsonLd id="ld-faq" data={faqSchema(a.faqs, `/blog/${a.slug}`)} />}

      <HeroPagina
        compacto
        largo
        confeti={false}
        migas={[{ label: "Inicio", href: "/" }, { label: "Blog", href: "/blog" }, { label: a.categoria }]}
        pagina={{ path: `/blog/${a.slug}`, nombre: a.titulo, mainEntity: `${site.domain}/blog/${a.slug}#articulo` }}
        etiqueta={a.categoria}
        titulo={a.titulo}
        bajada={a.bajada}
        pie={
          <p>
            <time dateTime={a.fecha}>{fmt.format(new Date(a.fecha))}</time>
            {/* La misma fecha que dateModified del schema: si el texto cambió, se ve. */}
            {a.actualizado && a.actualizado !== a.fecha && (
              <>
                {" · Actualizado el "}
                <time dateTime={a.actualizado}>{fmt.format(new Date(a.actualizado))}</time>
              </>
            )}
            {" · "}
            <span className="tnum">{a.minutos} min de lectura</span>
            {" · "}
            Por {firma(a.autor)}
          </p>
        }
      />

      <section className="py-12 md:py-20">
        <Container>
          {/* La respuesta corta va arriba de todo: es lo que cita un buscador de IA
              y lo que lee quien solo quiere saber si la nota le sirve. */}
          {a.resumen && (
            <aside
              id="respuesta-corta"
              aria-label="Respuesta corta"
              className="mx-auto mb-10 max-w-[720px] rounded-[2rem] bg-brand-soft/70 p-6 md:p-8"
            >
              <p className="eyebrow !bg-paper">Respuesta corta</p>
              <p className="mt-4 text-[1.0625rem] font-medium leading-relaxed text-ink md:text-[1.1875rem]">{a.resumen}</p>
            </aside>
          )}

          {a.portada && (
            <figure className="mx-auto mb-10 max-w-[720px]">
              <Image
                src={a.portada.src}
                alt={a.portada.alt}
                width={a.portada.ilustrativa ? 960 : 2240}
                height={a.portada.ilustrativa ? 1280 : 1600}
                sizes="(min-width: 768px) 720px, 100vw"
                className="mx-auto h-auto max-h-[520px] w-auto max-w-full rounded-[2rem] object-cover"
              />
              {epigrafe(a.portada.src) && <figcaption className="mt-3 text-center text-sm text-muted">{epigrafe(a.portada.src)}</figcaption>}
            </figure>
          )}

          <article
            className="legal mx-auto max-w-[720px]"
            /* Markdown del repositorio, renderizado en build. Sin input de usuario. */
            dangerouslySetInnerHTML={{ __html: html }}
          />

          {a.faqs && a.faqs.length > 0 && (
            <section id="preguntas-frecuentes" aria-labelledby="faq-titulo" className="legal mx-auto mt-12 max-w-[720px]">
              <h2 id="faq-titulo">Preguntas frecuentes</h2>
              {a.faqs.map((f) => (
                <div key={f.pregunta}>
                  <h3>{f.pregunta}</h3>
                  <p>{f.respuesta}</p>
                </div>
              ))}
            </section>
          )}

          {/* Los enlaces de abajo salen de los datos de la nota y no del texto: la
              función, el rubro, la guía paso a paso de la ayuda y la tienda quedan
              enlazados en toda nota, la haya escrito quien la haya escrito. */}
          {(funciones.length > 0 || rubros.length > 0 || (a.ayuda?.length ?? 0) > 0) && (
            <aside data-reveal aria-labelledby="llevalo-titulo" className="mx-auto mt-12 max-w-[720px] rounded-[2rem] bg-surface p-7 md:p-10">
              <p id="llevalo-titulo" className="font-display text-[1.375rem] font-bold leading-tight tracking-[-0.035em] md:text-[1.625rem]">
                Llevalo a tu local
              </p>
              <ul className="mt-5 grid gap-3 text-[15px] leading-relaxed md:text-base">
                {funciones.map((f) => (
                  <li key={f.slug}>
                    <Link href={`/producto/${f.slug}`} className="font-bold text-brand underline underline-offset-4">
                      {f.nombre}
                    </Link>
                    <span className="text-muted"> — {f.corto}. Desde el plan {f.desde}.</span>
                  </li>
                ))}
                {rubros.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/para/${r.slug}`} className="font-bold text-brand underline underline-offset-4">
                      FlashTag para {r.nav.toLowerCase()}
                    </Link>
                    <span className="text-muted"> — {r.resumen}</span>
                  </li>
                ))}
                {a.ayuda?.map((g) => (
                  <li key={g.url}>
                    <a href={g.url} className="font-bold text-brand underline underline-offset-4">
                      {g.titulo}
                    </a>
                    <span className="text-muted"> — guía paso a paso en el Centro de ayuda.</span>
                  </li>
                ))}
                <li>
                  <a href={site.urls.shop} className="font-bold text-brand underline underline-offset-4">
                    Tienda de FlashTag
                  </a>
                  <span className="text-muted"> — carteles, stickers y tarjetas con QR y NFC.</span>
                </li>
              </ul>
            </aside>
          )}

          <aside data-reveal className="mx-auto mt-12 max-w-[720px] rounded-[2rem] bg-brand-soft/70 p-7 md:p-10">
            <p className="font-display text-[1.5rem] font-bold leading-tight tracking-[-0.035em] md:text-[1.75rem]">
              {principal ? `¿Querés probar ${principal.nombre} en tu local?` : "¿Querés empezar con un QR dinámico en tu local?"}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button href={site.urls.shop} variant="primary" size="lg" arrow>
                Comprá tu cartel
              </Button>
              <Button href={cta.primary.href} variant="secondary" size="lg">
                {cta.primary.label}
              </Button>
            </div>
          </aside>

          <p className="mx-auto mt-8 max-w-[720px]">
            <Link href="/blog" className="inline-flex min-h-11 items-center gap-2 text-[15px] font-bold text-brand underline-offset-4 hover:underline">
              <span aria-hidden="true">←</span> Volver al blog
            </Link>
          </p>
        </Container>
      </section>

      {otros.length > 0 && (
        <Seccion tono="arena">
          <Titulo titulo="Seguí leyendo" />
          <ul className="carrusel mt-9 grid gap-4 md:mt-12 md:grid-cols-3">
            {otros.map((o, i) => (
              <li key={o.slug} data-reveal style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties}>
                <ArticuloCard articulo={o} />
              </li>
            ))}
          </ul>
        </Seccion>
      )}

      <Cierre titular="Empezá hoy." destacado="Es gratis." bajada="Sin tarjeta de crédito. Setup en minutos." />
    </Pagina>
  );
}
