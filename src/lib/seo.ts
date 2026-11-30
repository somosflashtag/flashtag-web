import type { Metadata } from "next";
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

  /* La imagen OG la genera cada segmento con opengraph-image.tsx (ver lib/og).
     Solo se fuerza una acá cuando la página trae la suya. */
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: site.name,
      locale: site.locale,
      type: "website",
      ...(ogImage && { images: [{ url: ogImage, width: 1200, height: 630, alt: title }] }),
    },
    twitter: {
      card: "summary_large_image",
      title,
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
      areaServed: "AR",
      availableLanguage: "es",
    },
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      url: site.urls.whatsapp,
      areaServed: "AR",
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

export function faqSchema(items: { pregunta: string; respuesta: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.pregunta,
      acceptedAnswer: { "@type": "Answer", text: f.respuesta },
    })),
  };
}
