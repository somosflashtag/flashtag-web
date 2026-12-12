/**
 * FLASHTAG — Configuración global del sitio.
 * Fuente única de verdad para dominios, CTAs y prueba social.
 */

export const site = {
  name: "FlashTag",
  domain: "https://www.flashtag.tech",
  locale: "es_AR",
  lang: "es-AR",
  /**
   * Qué es FlashTag, en un párrafo que se entiende solo. Lo usan la home,
   * /prensa y /llms.txt: es la respuesta a "¿qué es FlashTag?".
   */
  sobre:
    "FlashTag es una plataforma argentina de marketing phygital para comercios locales. Combina carteles con QR dinámicos y NFC con una app que responde reseñas de Google con IA, arma programas de fidelidad en la Wallet, publica la carta digital y Link Pages, y mide cada visita en tiempo real.",
  description:
    "Plataforma de marketing phygital para comercios locales: reseñas de Google respondidas con IA, programa de fidelidad, carta digital, QR dinámicos y métricas.",

  urls: {
    app: "https://my.flashtag.tech",
    /** Portal de la app. Es el destino de TODO CTA de "probar / empezar". */
    login: "https://my.flashtag.tech/login",
    shop: "https://shop.flashtag.tech",
    whatsapp: "https://wa.me/541132132506",
    /**
     * WhatsApp de VENTAS (otro número que el general, a propósito: del otro
     * lado hay alguien cerrando una venta). Mismo número que la app
     * (WHATSAPP_VENTAS en flashtag-app/lib/marca.ts).
     * @deprecated 2026-12-01: sin uso desde que la demo Enterprise va a la
     * agenda de Google Calendar (`cta.demoEnterprise`). Queda por si se vuelve
     * a ofrecer WhatsApp; el de Enterprise es el de Tomás, +54 9 11 3632-5376.
     */
    whatsappVentas: "https://wa.me/541136325376",
    /** Mapa público de comercios, servido por la app. Ver lib/mapa.ts. */
    mapa: "https://my.flashtag.tech/mapa",
  },

  /** Redes públicas. YouTube y TikTok PENDIENTES de confirmar. */
  social: {
    instagram: "https://www.instagram.com/flashtag.tech/",
    youtube: "https://www.youtube.com/@Somos_FlashTag",
    tiktok: "https://www.tiktok.com/@somosflashtag",
    linkedin: "",
  },

  /**
   * Quiénes están detrás (confirmado por Tomás el 30/11/2026). Solo personas
   * que aceptaron aparecer. `linkedin` va cuando se confirme la URL: no se
   * adivina.
   */
  equipo: [{ nombre: "Tomás Martín Cazalá", cargo: "Fundador", linkedin: null as string | null }],

  contacto: {
    email: "hola@flashtag.tech",
    soporte: "soporte@flashtag.tech",
    prensa: "prensa@flashtag.tech",
    telefono: "+54 11 3213 2506",
  },

  /** Imagen del QR de Data Fiscal (AFIP). `null` hasta subir el archivo. */
  dataFiscal: null as { src: string; href: string } | null,

  /**
   * ⚠️ PRUEBA SOCIAL — un solo número en todo el sitio.
   * Mientras sea `null`, ningún componente muestra el contador.
   * Es preferible no mostrar nada a mostrar tres números distintos.
   */
  proof: {
    /**
     * Comercios con carteles FlashTag: "más de 3.000" (Tomás, 30/11/2026).
     * Se ven en el mapa de comercios (/casos#mapa), que sale de la app.
     * Se muestra como piso ("3.000+"), nunca como número exacto.
     */
    locales: 3000 as number | null,
    fundacion: 2024 as number | null,
  },
} as const;

/** CTAs: el mismo nombre para la misma acción en todo el sitio. */
export const cta = {
  primary: { label: "Probá la app gratis", href: site.urls.login },
  secondary: { label: "Comprá tu cartel", href: site.urls.shop },
  demo: { label: "Reservá una demo", href: "/contacto?motivo=demo" },
  /**
   * Demo del plan Enterprise a medida (01/12/2026): la agenda de citas de
   * ventas de Google Calendar, sin pasar por /contacto. Mismo destino que
   * DEMO_ENTERPRISE_URL en la app.
   */
  /**
   * Debajo del botón de pago de cada plan pago (pedido de Tomás, 02/12/2026):
   * la alternativa a pagar ya. La prueba de 7 días arranca al crear la cuenta
   * en la app, sin tarjeta.
   */
  trialPlanes: { label: "Probar gratis 7 días", href: site.urls.login },
  demoEnterprise: {
    label: "Agendar una demo",
    // ~~WhatsApp de ventas con el pedido escrito.~~ @deprecated 2026-12-01:
    // Tomás pasó la agenda de citas de ventas; el lead reserva el horario solo.
    href: "https://calendar.app.google/CXcZnKGjhhE34dKK6",
  },
} as const;

/** El cierre general del sitio (components/ui/Cierre.tsx). Cada página puede pasar el suyo. */
export const cierre = {
  titular: "Probalo",
  destacado: "gratis.",
  bajada: "Sin tarjeta, sin permanencia y sin instalar nada. Si ya tenés tu cartel, lo activás en dos minutos.",
} as const;
