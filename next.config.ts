import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* El CSS va inline en el HTML: sin la hoja que bloquea el render antes de
     pintar el hero (era lo que más pesaba en el LCP de la home). */
  experimental: {
    inlineCss: true,
  },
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
