import { Button } from "@/components/ui/Button";
import { Cierre } from "@/components/ui/Cierre";
import { HeroPagina } from "@/components/ui/HeroPagina";
import { Pagina } from "@/components/ui/Pagina";
import { Seccion } from "@/components/ui/Seccion";
import { Titulo } from "@/components/ui/Titulo";
import { JsonLd } from "@/components/JsonLd";
import { MapaComercios } from "@/components/MapaComercios";
import { CasosFiltro } from "@/components/home/CasosFiltro";
import { casosConDetalle, casosPublicables, rubros } from "@/content/casos";
import { mapaAbierto } from "@/lib/mapa";
import { pageMeta } from "@/lib/seo";
import { cta, site } from "@/lib/site";

export const metadata = pageMeta({
  title: "Casos de comercios argentinos con QR dinámicos y reseñas",
  description:
    "Comercios argentinos que usan FlashTag para sumar reseñas y contactos: qué hicieron, con qué herramienta y qué resultado tuvieron. Mirá los casos.",
  path: "/casos",
});

/** "a, b y c" */
const enumerar = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}` : items.join("");

/**
 * La respuesta corta a "¿quién usa FlashTag y para qué?": cuántos casos hay
 * publicados y de qué rubros, contados desde casos.ts. Es la cantidad de casos
 * con permiso, no la de comercios que usan FlashTag (eso es site.proof).
 */
const rubrosConCasos = rubros.filter((r) => casosPublicables.some((c) => c.rubro === r.id)).map((r) => r.label.toLowerCase());
const resumenCasos = `${casosPublicables.length} comercios y empresas argentinas (${enumerar(rubrosConCasos)}) cuentan qué hicieron con FlashTag y qué resultado tuvieron. Elegí un rubro y mirá los casos más cercanos al tuyo.`;

/** Los casos con página propia, como lista: así los buscadores ven la colección entera. */
const listaCasos = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "@id": `${site.domain}/casos#lista`,
  name: "Casos de comercios que usan FlashTag",
  itemListElement: casosConDetalle.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.negocio,
    url: `${site.domain}/casos/${c.slug}`,
  })),
};

export default async function CasosPage() {
  const hay = casosPublicables.length > 0;
  const mapa = await mapaAbierto();

  return (
    <Pagina>
      <HeroPagina
        migas={[{ label: "Inicio", href: "/" }, { label: "Casos" }]}
        pagina={{ path: "/casos", nombre: "Casos de comercios argentinos", tipo: "CollectionPage", mainEntity: `${site.domain}/casos#lista` }}
        etiqueta="Casos reales"
        glifo="trofeo"
        titulo="Locales que crecen"
        destacado="con FlashTag."
        bajada="De almacenes de barrio a marcas reconocidas. Casos reales de comercios argentinos."
        pie="Publicamos un caso solo con permiso del comercio. Las cifras salen de sus perfiles de Google y del panel de FlashTag."
      >
        <Button href={cta.primary.href} variant="oro" size="lg" arrow>
          {cta.primary.label}
        </Button>
        <Button href={cta.secondary.href} variant="claro" size="lg">
          {cta.secondary.label}
        </Button>
      </HeroPagina>

      <Seccion>
        {hay ? (
          <>
            <JsonLd id="ld-casos" data={listaCasos} />
            <Titulo titulo="Qué hicieron y qué les dio" bajada={resumenCasos} />
            <CasosFiltro casos={casosPublicables} rubros={rubros} limite={casosPublicables.length} columnas={3} />
          </>
        ) : (
          /* Sin casos autorizados no inventamos una grilla: se ofrece serlo.
             Ver AGENTS.md §4 y el flag `autorizado` en content/casos.ts. */
          <div className="mx-auto max-w-2xl rounded-[2rem] bg-brand-soft/70 p-8 text-center sm:p-12">
            <Titulo tamano="chico" titulo="Estamos preparando esta sección." />
            <p className="t-lead mt-4 text-muted">
              Publicamos un caso solo cuando el comercio nos autoriza a usar su nombre y los números están verificados
              contra el dashboard. Las historias están; los permisos, en camino.
            </p>
            <p className="mt-6 text-muted">
              ¿Tenés un local y querés que contemos el tuyo? Escribinos y lo armamos juntos.
            </p>
          </div>
        )}
      </Seccion>

      {/* Los locales que ya lo usan, sobre el mapa. Los rubros enlazan a #mapa. */}
      {mapa && (
        <Seccion tono="arena" id="mapa">
          <MapaComercios />
        </Seccion>
      )}

      <Cierre
        tamano="mega"
        titular={hay ? "¿Querés ser" : "Empezá hoy,"}
        destacado={hay ? "el próximo caso?" : "contalo mañana."}
        bajada="Empezá gratis, sin tarjeta de crédito."
      />
    </Pagina>
  );
}
