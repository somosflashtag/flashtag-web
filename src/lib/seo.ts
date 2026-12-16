import type { Metadata } from "next";
import { features } from "@/content/features";
import { planes } from "@/content/planes";
import { conDescuento, type Promo } from "@/content/promos";
import { site } from "./site";

/** Google corta la meta description cerca de los 160 caracteres: se corta en una palabra entera. */
export function recortar(texto: string, max = 158): string {
  if (texto.length <= max) return texto;
  const corte = texto.slice(0, max - 1);
  return `${corte.slice(0, corte.lastIndexOf(" ")).replace(/[\s.,;:¿¡-]+$/, "")}…`;
}

/** Construye metadata por página: title, description, canonical y OG. */
export function pageMeta({
  title,
  description: descripcion,
  path,
  ogImage,
}: {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
}): Metadata {
  const url = `${site.domain}${path}`;
  const description = recortar(descripcion);
  /* El `template` del layout ("%s — FlashTag") sólo se aplica al <title>: Next no
     lo usa en `openGraph.title`. Sin esto, 58 de las 59 páginas se compartían en
     WhatsApp y LinkedIn sin la marca en el título (auditoría del 16/12/2026). */
  const social = title.includes(site.name) ? title : `${title} — ${site.name}`;

  /* La imagen OG la genera cada segmento con opengraph-image.tsx (ver lib/og).
     Solo se fuerza una acá cuando la página trae la suya. */
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: social,
      description,
      url,
      siteName: site.name,
      locale: site.locale,
      type: "website",
      ...(ogImage && { images: [{ url: ogImage, width: 1200, height: 630, alt: title }] }),
    },
    twitter: {
      card: "summary_large_image",
      title: social,
      description,
      ...(ogImage && { images: [ogImage] }),
    },
  };
}

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${site.domain}/#organization`,
  name: site.name,
  url: `${site.domain}/`,
  logo: `${site.domain}/marca/logo-flashtag.svg`,
  description: site.description,
  ...(site.proof.fundacion !== null && { foundingDate: String(site.proof.fundacion) }),
  founder: site.equipo
    .filter((p) => p.cargo === "Fundador")
    .map((p) => ({
      "@type": "Person",
      name: p.nombre,
      jobTitle: p.cargo,
      worksFor: { "@id": `${site.domain}/#organization` },
      ...(p.linkedin && { sameAs: [p.linkedin] }),
    })),
  address: {
    "@type": "PostalAddress",
    addressLocality: "Buenos Aires",
    addressCountry: "AR",
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "sales",
      url: site.urls.whatsapp,
      email: site.contacto.email,
      telephone: site.contacto.telefono,
      areaServed: "AR",
      availableLanguage: "es",
    },
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      url: site.urls.whatsapp,
      email: site.contacto.soporte,
      areaServed: "AR",
      availableLanguage: "es",
    },
    {
      "@type": "ContactPoint",
      contactType: "press",
      email: site.contacto.prensa,
      availableLanguage: "es",
    },
  ],
  sameAs: Object.values(site.social).filter(Boolean),
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${site.domain}/#website`,
  url: `${site.domain}/`,
  name: site.name,
  inLanguage: site.lang,
  publisher: { "@id": `${site.domain}/#organization` },
};

export function faqSchema(items: { pregunta: string; respuesta: string }[], path?: string) {
  const url = path !== undefined ? `${site.domain}${path}` : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(url && { "@id": `${url}#faq`, url, inLanguage: site.lang, isPartOf: { "@id": `${url}#webpage` } }),
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.pregunta,
      acceptedAnswer: { "@type": "Answer", text: f.respuesta },
    })),
  };
}

/** `hasta` es exclusivo y en UTC (promos.ts): el último día válido es el anterior, en hora argentina. */
const ultimoDiaPromo = (promo: Promo) => new Date(Date.parse(promo.hasta) - 3 * 3_600_000 - 1).toISOString().slice(0, 10);

/**
 * Una oferta por plan y por moneda, con el precio mensual que muestran las
 * tarjetas de /precios (pesos por defecto, dólares con el selector). Con una
 * promo vigente lleva el precio rebajado y hasta cuándo vale: lo que leen
 * Google y los asistentes tiene que coincidir con lo que ve el visitante.
 */
export function ofertasPlanes(promo: Promo | null) {
  return planes.flatMap((p) => {
    const rebaja = promo !== null && p.precioMensual > 0;
    return (
      [
        ["ARS", p.precioARS],
        ["USD", p.precioMensual],
      ] as const
    ).map(([moneda, lista]) => {
      const price = String(rebaja ? conDescuento(lista, promo) : lista);
      return {
        "@type": "Offer",
        name: `Plan ${p.nombre}`,
        description: p.paraQuien,
        price,
        priceCurrency: moneda,
        availability: "https://schema.org/InStock",
        url: `${site.domain}/precios`,
        ...(rebaja && { priceValidUntil: ultimoDiaPromo(promo) }),
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price,
          priceCurrency: moneda,
          valueAddedTaxIncluded: true,
          referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
        },
      };
    });
  });
}

/** Pasos numerados (HowTo): los motores de respuesta los citan como secuencia. */
export function howToSchema({
  nombre,
  descripcion,
  path,
  pasos,
}: {
  nombre: string;
  descripcion: string;
  path: string;
  pasos: { titulo: string; texto: string }[];
}) {
  const url = `${site.domain}${path}`;
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "@id": `${url}#howto`,
    isPartOf: { "@id": `${url}#webpage` },
    name: nombre,
    description: descripcion,
    inLanguage: site.lang,
    url,
    step: pasos.map((p, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: p.titulo,
      text: p.texto,
      url: `${url}#paso-${i + 1}`,
    })),
  };
}

/** El producto es uno solo: la home y /precios declaran el mismo nodo (mismo @id). */
export const SOFTWARE_ID = `${site.domain}/#software`;
export const ORGANIZACION_ID = `${site.domain}/#organization`;

export function softwareSchema(promo: Promo | null, extra: Record<string, unknown> = {}) {
  return {
    "@context": "https://schema.org",
    "@type": ["SoftwareApplication", "Product"],
    "@id": SOFTWARE_ID,
    name: site.name,
    description: site.description,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: site.urls.app,
    image: `${site.domain}/productos/gama.webp`,
    brand: { "@id": ORGANIZACION_ID },
    publisher: { "@id": ORGANIZACION_ID },
    featureList: features.map((f) => f.nombre),
    offers: ofertasPlanes(promo),
    ...extra,
  };
}

/**
 * Lo que cada página dice de sí misma en el JSON-LD: qué tipo de página es y
 * de qué trata. `HeroPagina` lo emite junto con las migas y los enlaza.
 */
export type PaginaSchema = {
  path: string;
  nombre: string;
  /** La misma description que recibe pageMeta(): una sola fuente. */
  descripcion?: string;
  tipo?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
  /** @id del tema de la página: SOFTWARE_ID u ORGANIZACION_ID. */
  about?: string;
  /** @id o nodo de la entidad principal (un ItemList, el producto). */
  mainEntity?: string | object;
  datePublished?: string;
  dateModified?: string;
};

export function webPageSchema(p: PaginaSchema, conMigas: boolean) {
  const url = `${site.domain}${p.path}`;
  return {
    "@context": "https://schema.org",
    "@type": p.tipo ?? "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: p.nombre,
    ...(p.descripcion && { description: recortar(p.descripcion) }),
    inLanguage: site.lang,
    isPartOf: { "@id": `${site.domain}/#website` },
    publisher: { "@id": ORGANIZACION_ID },
    ...(conMigas && { breadcrumb: { "@id": `${url}#migas` } }),
    /* El producto se define en la home y /precios; donde solo se lo
       referencia, va un nodo mínimo (sin precios) para que se resuelva acá. */
    ...(p.about && {
      about:
        p.about === SOFTWARE_ID
          ? { "@type": "SoftwareApplication", "@id": SOFTWARE_ID, name: site.name, url: site.urls.app, applicationCategory: "BusinessApplication" }
          : { "@id": p.about },
    }),
    ...(p.mainEntity && { mainEntity: typeof p.mainEntity === "string" ? { "@id": p.mainEntity } : p.mainEntity }),
    ...(p.datePublished && { datePublished: p.datePublished }),
    ...(p.dateModified && { dateModified: p.dateModified }),
  };
}
