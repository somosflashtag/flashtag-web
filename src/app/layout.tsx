import {
  GoogleTagManager,
  GoogleTagManagerNoscript,
} from "@/components/analytics/GoogleTagManager";
import { AtribucionCookie } from "@/components/analytics/AtribucionCookie";
import { Medicion } from "@/components/analytics/Medicion";
import { JsonLd } from "@/components/JsonLd";
import type { Metadata, Viewport } from "next";
import { Poppins, Roboto } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StickyCTA } from "@/components/StickyCTA";
import { Reveal } from "@/components/Reveal";
import { site } from "@/lib/site";
import { organizationSchema, websiteSchema } from "@/lib/seo";
import { promoVigente } from "@/content/promos";

/* Manual de marca: Poppins Bold en titulos, Roboto en cuerpo. */
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});
const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

/**
 * ISR de una hora para todo el sitio. Las páginas siguen siendo estáticas,
 * pero se vuelven a renderizar como mucho una hora después de cada visita
 * que las encuentre vencidas: así una promo con fecha (`content/promos.ts`)
 * aparece y desaparece sola, sin deploy. La hora de gracia la cubre
 * `usePromoVigente` en el navegador.
 */
export const revalidate = 3600;

/** El fix #1 del brief: viewport real, no width=1440. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2d014b",
};

export const metadata: Metadata = {
  metadataBase: new URL(site.domain),
  title: {
    default: "FlashTag — QR dinámicos y reseñas con IA para tu local",
    template: "%s — FlashTag",
  },
  description: site.description,
  applicationName: site.name,
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const promo = promoVigente();
  return (
    <html
      lang={site.lang}
      className={`${poppins.variable} ${roboto.variable} h-full antialiased`}
    >
      <GoogleTagManager />
      <body className="flex min-h-full flex-col">
        <GoogleTagManagerNoscript />
        <AtribucionCookie />
        <Medicion />
        <JsonLd id="ld-org" data={organizationSchema} />
        <JsonLd id="ld-website" data={websiteSchema} />
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          Saltar al contenido
        </a>
        <Header promo={promo} />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <Footer />
        <StickyCTA />
        <Reveal />
      </body>
    </html>
  );
}
