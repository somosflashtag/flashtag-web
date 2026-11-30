import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Probado el 30/11/2026: `experimental.inlineCss` empeoró el LCP de la home
     (mediana 4,4 s contra 4,0 s en A/B con Lighthouse). No volver a activarlo
     sin medir de nuevo. */
  images: {
    formats: ["image/avif", "image/webp"],
  },
  /**
   * Una sola URL por página: el dominio sin www y el alias de Vercel
   * redirigen (308) a www.flashtag.tech. Los canonicals ya apuntan ahí.
   */
  async redirects() {
    return ["flashtag.tech", "flashtag-web.vercel.app"].map((host) => ({
      source: "/:path*",
      has: [{ type: "host" as const, value: host }],
      destination: "https://www.flashtag.tech/:path*",
      permanent: true,
    }));
  },
};

export default nextConfig;
