import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
