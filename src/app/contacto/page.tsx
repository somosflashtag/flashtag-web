import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Cierre } from "@/components/ui/Cierre";
import { Glifo, type GlifoId } from "@/components/ui/Glifo";
import { HeroPagina } from "@/components/ui/HeroPagina";
import { IconoWhatsApp } from "@/components/ui/Iconos";
import { Pagina } from "@/components/ui/Pagina";
import { Seccion } from "@/components/ui/Seccion";
import { Titulo } from "@/components/ui/Titulo";
import { cn } from "@/lib/cn";
import { pageMeta, ORGANIZACION_ID } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMeta({
  title: "Contacto: ventas, soporte y demos",
  description:
    "Hablá con el equipo de FlashTag: reservá una demo, consultá por ventas, pedí soporte o escribinos por pedidos corporativos y de prensa.",
  path: "/contacto",
});

const canales: { titulo: string; texto: string; accion: string; href: string; tono: string; glifo: GlifoId }[] = [
  {
    titulo: "Ventas y demos",
    texto: "Querés ver la app funcionando o necesitás carteles para varios locales.",
    accion: site.contacto.email,
    href: `mailto:${site.contacto.email}`,
    tono: "paso-brand",
    glifo: "cartel",
  },
  {
    titulo: "Soporte",
    texto: "Ya sos cliente y necesitás una mano con tu cuenta, un código QR dinámico o un pedido.",
    accion: site.contacto.soporte,
    href: `mailto:${site.contacto.soporte}`,
    tono: "paso-teal",
    glifo: "escudo",
  },
  {
    titulo: "Prensa",
    texto: "Sos periodista y necesitás material, datos o una entrevista.",
    accion: site.contacto.prensa,
    href: `mailto:${site.contacto.prensa}`,
    tono: "paso-coral",
    glifo: "informe",
  },
];

export default function ContactoPage() {
  /* El WhatsApp se muestra solo cuando site.urls.whatsapp tiene el número
     real: un enlace a un placeholder es peor que no ofrecer el canal. */
  const whatsappListo = !site.urls.whatsapp.includes("XXXX");

  return (
    <Pagina>
      <HeroPagina
        migas={[{ label: "Inicio", href: "/" }, { label: "Contacto" }]}
        pagina={{ path: "/contacto", nombre: "Contacto", tipo: "ContactPage", about: ORGANIZACION_ID }}
        etiqueta="Contacto"
        glifo="celular"
        titulo="Hablemos."
        bajada="Somos un equipo chico, así que contesta una persona y contesta rápido. Soporte en castellano."
      >
        {whatsappListo && (
          <Button href={site.urls.whatsapp} variant="oro" size="lg">
            <IconoWhatsApp />
            Escribinos por WhatsApp
          </Button>
        )}
        <Button href={`mailto:${site.contacto.email}`} variant="claro" size="lg">
          {site.contacto.email}
        </Button>
      </HeroPagina>

      {/* ── CANALES ──────────────────────────────────────────── */}
      <Seccion>
        <Titulo titulo="Escribile a quien te puede ayudar" bajada="Tres casillas, según lo que necesites." />
        <ul className="carrusel mt-9 grid gap-4 md:mt-14 md:grid-cols-3">
          {canales.map((c, i) => (
            <li
              key={c.titulo}
              data-reveal
              style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties}
              className={cn("flex min-h-[320px] flex-col rounded-[2rem] p-6 text-paper md:p-8", c.tono)}
            >
              <span className="vidrio-claro flex size-12 items-center justify-center rounded-2xl">
                <Glifo id={c.glifo} size={22} />
              </span>
              <h3 className="mt-auto pt-10 font-display text-[1.75rem] font-bold leading-[1.05] tracking-[-0.04em]">{c.titulo}</h3>
              <p className="mt-2 text-[15px] leading-snug text-paper/85">{c.texto}</p>
              <Button href={c.href} variant="blanco" size="md" className="mt-5 self-start">
                {c.accion}
              </Button>
            </li>
          ))}
        </ul>
        <p data-reveal="blur" className="mx-auto mt-10 max-w-[60ch] text-center text-[15px] leading-relaxed text-muted md:text-base">
          Antes de escribir, quizás ya está respondido: mirá las{" "}
          <Link href="/precios#preguntas" className="font-semibold text-brand underline underline-offset-4">
            preguntas sobre planes y pagos
          </Link>
          ,{" "}
          <Link href="/como-funciona" className="font-semibold text-brand underline underline-offset-4">
            cómo funciona FlashTag
          </Link>{" "}
          o{" "}
          <Link href="/activar-tu-flashtag" className="font-semibold text-brand underline underline-offset-4">
            cómo activar tu cartel
          </Link>
          .
        </p>
      </Seccion>

      {/* ── WHATSAPP ─────────────────────────────────────────── */}
      {whatsappListo && (
        <Seccion tono="lila" aire="chico">
          <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <Titulo alineado="izq" tamano="chico" titulo="¿Preferís WhatsApp?" bajada="También atendemos por ahí. Te responde una persona del equipo." />
            <Button href={site.urls.whatsapp} variant="primary" size="lg" arrow className="w-full shrink-0 sm:w-auto">
              Escribinos por WhatsApp
            </Button>
          </div>
        </Seccion>
      )}

      <Cierre
        tamano="mega"
        titular="¿Preferís probarlo"
        destacado="primero?"
        bajada="Empezá gratis, sin tarjeta de crédito. Setup en minutos."
      />
    </Pagina>
  );
}
