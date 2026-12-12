import Image from "next/image";
import { Suspense } from "react";
import { AlVer } from "@/components/ui/AlVer";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Glifo } from "@/components/ui/Glifo";
import { Faq } from "@/components/Faq";
import { Pricing } from "@/components/Pricing";
import { MapaComercios } from "@/components/MapaComercios";
import { Clientes } from "@/components/Clientes";
import { Pilares, type Desde } from "@/components/home/Pilares";
import { FlashyChat } from "@/components/home/FlashyChat";
import { CasosFiltro } from "@/components/home/CasosFiltro";
import { SimuladorMaps } from "@/components/home/SimuladorMaps";
import { Jugar } from "@/components/home/Jugar";
import { Contador } from "@/components/home/Contador";
import { FraseRota } from "@/components/home/FraseRota";
import { Confeti, type Pieza } from "@/components/ui/Confeti";
import { Cierre } from "@/components/ui/Cierre";
import { Pagina } from "@/components/ui/Pagina";
import { Titulo } from "@/components/ui/Titulo";
import { RubrosTabs } from "@/components/home/RubrosTabs";
import { PhoneFrame } from "@/components/app/PhoneFrame";
import { Mock, type MockId } from "@/components/app/mocks";
import { pantallasPilares, telefonosRubro } from "@/components/app/panel";
import { casosConDetalle, rubros as rubrosCasos } from "@/content/casos";
import { features } from "@/content/features";
import { faqs } from "@/content/faq";
import { precioARS, productos, tienda } from "@/content/productos";
import { promoVigente } from "@/content/promos";
import { paginasRubro } from "@/content/rubros";
import {
  actividad,
  datos,
  faqHome,
  flashy,
  hero,
  juego,
  loop,
  paraVos,
  pilares,
  pilaresIntro,
  rubrosIntro,
  tiendaHome,
} from "@/content/home";
import { cta, site } from "@/lib/site";
import { mapaAbierto } from "@/lib/mapa";
import { faqSchema, pageMeta, softwareSchema, SOFTWARE_ID, webPageSchema } from "@/lib/seo";
import { cn } from "@/lib/cn";

export const metadata = pageMeta({
  title: "App para tu local: reseñas con IA, fidelidad y QR dinámicos — FlashTag",
  description:
    "Mucho más que un cartel: la app para tu local que responde reseñas de Google con IA, arma tu programa de fidelidad en la Wallet, publica tu carta digital y mide cada visita. Probala gratis.",
  path: "/",
});

const faqsHome = faqs.filter((f) => f.mostrarEn.includes("home"));

/** La home: de qué trata (el producto) y dónde está la definición corta. */
const homeSchema = webPageSchema({ path: "/", nombre: site.name, about: SOFTWARE_ID }, false);

/** "Desde qué plan" de cada funcionalidad con página propia. */
const desde: Desde = Object.fromEntries(
  features.map((f) => [f.slug, { desde: f.desde, href: `/producto/${f.slug}`, nombre: f.nombre }]),
);

/** Casos de la home: autorizados, con página propia y cifras verificadas. */
const casosHome = casosConDetalle.filter((c) => c.metricaVerificada);

const pad = "py-16 md:py-28";

/** Aviso de vidrio pegado a una foto del hero. Demo, no prueba social. */
function Aviso({ item, className }: { item: (typeof actividad)[number]; className?: string }) {
  return (
    <figcaption
      aria-hidden="true"
      className={cn(
        "vidrio ft-float absolute flex items-center gap-2 whitespace-nowrap rounded-2xl py-1.5 pl-1.5 pr-3 text-left text-[11px] font-semibold md:text-[13px]",
        className,
      )}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-[10px] bg-gold text-ink">
        <Glifo id={item.glifo} size={15} />
      </span>
      {item.titulo}
    </figcaption>
  );
}

const confetiHero: Pieza[] = [
  { forma: "destello", pos: "left-[15%] top-[58%]", lado: 120, tono: "gold", soloMd: true },
  { forma: "onda", pos: "right-[17%] top-[11%]", lado: 110, tono: "teal", giro: -10, soloMd: true },
  { forma: "chispa", pos: "left-[26%] top-[15%]", lado: 40, tono: "coral", soloMd: true },
  { forma: "media", pos: "right-[25%] top-[70%]", lado: 54, tono: "brand", giro: 28, soloMd: true },
  { forma: "chispa", pos: "right-[6%] top-[7%]", lado: 20, tono: "paper", giro: 12 },
];

/** Qué se ve arriba de cada tarjeta de "cómo funciona", en orden. */
const mocksPasos: (MockId | null)[] = [null, "links", "resenas", "metricas"];

export default async function Home() {
  const mapa = await mapaAbierto();
  const promo = promoVigente();

  /* Solo la pantalla y el teléfono que se ven al cargar; el resto lo trae
     `usePanel` cuando el visitante se acerca a las pestañas. */
  const PantallaInicial = pantallasPilares[pilares[0].funciones[0].pantalla];
  const rubros = paginasRubro.map((r) => ({
    slug: r.slug,
    nombre: r.nav,
    glifo: r.glifo,
    resumen: r.resumen,
    promesa: `${r.titular} ${r.destacado}`,
    claves: r.claves,
    foto: rubrosIntro.fotos[r.slug],
  }));
  const TelefonoInicial = telefonosRubro[rubros[0].slug];

  return (
    <Pagina>
      <div aria-hidden="true" className="ft-progreso fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gold" />
      <JsonLd id="ld-software" data={softwareSchema(promo)} />
      <JsonLd id="ld-pagina" data={homeSchema} />
      <JsonLd id="ld-faq-home" data={faqSchema(faqsHome, "/")} />

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section data-hero data-tono="noche" className="noche-hero grano relative overflow-hidden rounded-b-[2rem] md:rounded-b-[3rem]">
        <Confeti piezas={confetiHero} />
        <Container className="relative z-10">
          <div className="mx-auto max-w-[760px] pt-[104px] text-center md:pt-[136px] xl:pt-[148px]">
            {/* El h1 trae solo la oración completa; el titular que rota es visual y va aparte,
                así buscadores y lectores no leen las seis frases pegadas. */}
            <p aria-hidden="true" className="eyebrow-noche ft-llega mb-5">
              {hero.etiqueta}
            </p>
            <h1 className="sr-only">{hero.accesible}</h1>
            <div
              aria-hidden="true"
              className="font-display text-[clamp(1.75rem,0.75rem+4.6vw,4.5rem)] font-bold leading-[1.04] tracking-[-0.045em]"
            >
              <span className="ft-llega block">{hero.titular}</span>
              <FraseRota frases={hero.frases} />
            </div>
            <p
              className="ft-llega t-lead mx-auto mt-5 max-w-[46ch] text-paper/80 md:mt-7"
              style={{ animationDelay: "120ms" }}
            >
              {hero.bajada}
            </p>
            <div
              className="ft-llega mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row md:mt-9"
              style={{ animationDelay: "220ms" }}
            >
              <Button href={cta.primary.href} variant="oro" size="lg" arrow className="w-full sm:w-auto">
                {cta.primary.label}
              </Button>
              <Button href={cta.secondary.href} variant="claro" size="lg" className="w-full sm:w-auto">
                {cta.secondary.label}
              </Button>
            </div>
            <ul
              className="ft-llega mt-5 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[13px] text-paper/75 sm:gap-x-5 sm:text-sm"
              style={{ animationDelay: "300ms" }}
            >
              {hero.checks.map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Glifo id="check" size={14} className="text-gold" />
                  {t}
                </li>
              ))}
            </ul>

            {/* La activación vive en la app: acá solo se recibe el código y se deriva. */}
            <form
              action={site.urls.login}
              method="get"
              className="ft-llega vidrio-claro mx-auto mt-7 flex max-w-[460px] flex-wrap items-center gap-x-2 gap-y-1 rounded-[1.75rem] py-1.5 pl-5 pr-1.5 text-left"
              style={{ animationDelay: "380ms" }}
            >
              <label htmlFor="codigo-hero" className="text-[13px] font-bold">
                {hero.activar}
              </label>
              <input
                id="codigo-hero"
                name="codigo"
                type="text"
                autoComplete="off"
                spellCheck={false}
                placeholder="Ej: FT-A1B2C3"
                pattern="[A-Za-z0-9\-]{4,20}"
                required
                className="min-h-11 min-w-0 flex-1 bg-transparent font-mono text-sm tracking-wide text-paper outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-paper/65"
              />
              <Button type="submit" variant="blanco" size="md">
                Activar
              </Button>
            </form>

            <a
              href="#como-funciona"
              className="mt-8 hidden min-h-11 items-center gap-1.5 text-sm font-bold text-paper/85 underline decoration-gold/70 decoration-2 underline-offset-[6px] transition-colors hover:text-paper md:inline-flex"
            >
              {hero.seguir}
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
                <path d="M8 3v10M4 9l4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </Container>

        {/* Fotos: a los costados en pantallas anchas, en par debajo del texto en el resto. */}
        <div className="relative mx-auto mt-10 flex max-w-[520px] justify-center gap-5 px-7 pb-6 xl:pointer-events-none xl:absolute xl:inset-0 xl:mt-0 xl:max-w-none xl:px-0 xl:pb-0">
          <figure
            className="ft-sube relative aspect-[4/5] w-1/2 max-sm:w-[36%] xl:absolute xl:left-[2.5%] xl:top-[15%] xl:w-[19vw] xl:max-w-[290px]"
            style={{ "--viaje": "-70px" } as React.CSSProperties}
          >
            <div className="foto-b relative size-full overflow-hidden shadow-[var(--shadow-device)]">
              <Image src={hero.fotos[0].src} alt={hero.fotos[0].alt} fill priority fetchPriority="high" sizes="(min-width: 1280px) 290px, 45vw" className="object-cover" />
            </div>
            <Aviso item={actividad[0]} className="-right-4 bottom-[12%] xl:-right-12" />
          </figure>
          <figure
            className="ft-sube relative mt-7 aspect-[4/5] w-1/2 max-sm:w-[36%] xl:absolute xl:right-[2.5%] xl:top-[36%] xl:mt-0 xl:w-[19vw] xl:max-w-[290px]"
            style={{ "--viaje": "-140px" } as React.CSSProperties}
          >
            <div className="foto-a relative size-full overflow-hidden shadow-[var(--shadow-device)]">
              {/* Una sola imagen con prioridad (la primera, que es el LCP): dos compiten por la red. */}
              <Image src={hero.fotos[1].src} alt={hero.fotos[1].alt} fill loading="eager" sizes="(min-width: 1280px) 290px, 45vw" className="object-cover" />
            </div>
            <Aviso item={actividad[1]} className="-left-4 top-[14%] [animation-delay:-2.5s] xl:-left-14" />
          </figure>
        </div>

        {/* Logos: van adentro del hero, sobre el mismo ink. */}
        <Clientes
          variante="marquesina"
          titulo="Marcas que ya lo usan todos los días"
          className="relative z-10 mx-0 bg-transparent pb-10 pt-8 md:pb-12 md:pt-14 xl:pt-20"
        />
      </section>

      {/* ── CÓMO FUNCIONA: cuatro tarjetas que se ensanchan ──── */}
      <Suspense>
      <section id="como-funciona" className={cn("scroll-mt-24", pad)}>
        <Container>
          <Titulo titulo={loop.titular} bajada={loop.bajada} />
          {/* La definición corta, la misma de /prensa y /llms.txt (site.sobre). */}
          <p data-reveal="blur" className="measure mx-auto mt-4 text-center text-[15px] leading-relaxed text-muted md:text-base">
            {site.sobre}
          </p>
          <ol className="pasos carrusel carrusel-ancho mt-9 gap-4 md:mt-14 md:grid md:grid-cols-2" data-reveal>
            {loop.pasos.map((p, i) => {
              const mock = mocksPasos[i];
              return (
                <li
                  key={p.titulo}
                  tabIndex={0}
                  className={cn(
                    "paso relative flex h-[470px] flex-col justify-end overflow-hidden rounded-[2rem] p-6 text-paper outline-offset-4 md:h-[500px] lg:h-auto lg:p-7",
                    `paso-${p.tono}`,
                  )}
                >
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                    {mock ? (
                      <div className="paso-visual absolute left-1/2 top-7 w-[300px] origin-top -translate-x-1/2 -rotate-6 scale-[0.78] text-ink">
                        <PhoneFrame glow={false}>
                          <Mock id={mock} />
                        </PhoneFrame>
                      </div>
                    ) : (
                      <Image
                        src="/carteles/google.webp"
                        alt=""
                        width={600}
                        height={600}
                        sizes="340px"
                        className="absolute left-1/2 top-6 w-[82%] max-w-[330px] -translate-x-1/2 -rotate-6 drop-shadow-[0_30px_40px_rgb(0_0_0/0.35)]"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-ink from-35% via-ink/80 to-transparent" />
                  </div>
                  <div className="relative">
                    <span aria-hidden="true" data-n={`0${i + 1}`} className="block font-display text-[2.75rem] font-bold leading-none tracking-[-0.05em] text-gold tnum before:content-[attr(data-n)]" />
                    <h3 className="mt-2 font-display text-[1.5rem] font-bold leading-[1.08] tracking-[-0.035em]">{p.titulo}</h3>
                    <div className="paso-texto">
                      <div>
                        <p className="pt-2 text-[15px] leading-snug text-paper/85 lg:max-w-[40ch]">{p.texto}</p>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <ul className="carrusel carrusel-angosto mt-4 grid gap-4 md:grid-cols-3">
            {datos.map((d, i) => (
              <li
                key={d.valor}
                data-reveal
                style={{ "--reveal-delay": `${i * 80}ms` } as React.CSSProperties}
                className={cn(
                  "group relative overflow-hidden rounded-[2rem] px-5 pb-5 pt-5 text-paper transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:-rotate-1 hover:shadow-[var(--shadow-float)] md:px-7 md:pb-7 md:pt-6",
                  `dato-${d.tono}`,
                )}
              >
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-white/20 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110 md:size-12 md:rounded-2xl">
                  <Glifo id={d.glifo} size={24} />
                </span>
                <b className="mb-2 mt-3 block font-display text-[2.125rem] font-bold leading-none tracking-[-0.045em] tnum md:text-[3.5rem]">
                  <Contador valor={d.valor} />
                </b>
                <span className="relative z-10 text-sm text-white/90 md:text-[15px]">{d.texto}</span>
                <i
                  aria-hidden="true"
                  className="absolute -bottom-12 -right-10 size-[170px] rounded-full bg-white/15 transition-transform duration-500 group-hover:-translate-x-5 group-hover:-translate-y-5 group-hover:scale-[1.4]"
                />
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center">
            <Link href="/como-funciona" className="t-caption font-semibold text-brand underline underline-offset-4">
              Ver cómo funciona, paso a paso
            </Link>
          </p>
        </Container>
      </section>
      </Suspense>

      {/* ── LO QUE PASA EN EL LOCAL: seis problemas y qué cambia ── */}
      <Suspense>
      <section id="problemas" data-tono="noche" className="blk noche grano scroll-mt-24 overflow-hidden py-14 md:py-24">
        <Container>
          <div className="max-w-3xl">
            <h2 data-reveal="blur" className="t-mega text-balance">
              {paraVos.titular}
            </h2>
            <p
              data-reveal="blur"
              style={{ "--reveal-delay": "120ms" } as React.CSSProperties}
              className="t-lead mt-4 max-w-[44ch] text-paper/80"
            >
              {paraVos.bajada}
            </p>
          </div>
          <ul data-reveal-hijos className="carrusel mt-7 grid gap-4 md:mt-12 md:grid-cols-2 lg:grid-cols-3">
            {paraVos.dolores.map((d) => (
              <li key={d.etiqueta}>
                <article className="flex h-full flex-col overflow-hidden rounded-[2rem] bg-paper/[0.08] ring-1 ring-inset ring-paper/15">
                  <div className="relative aspect-[16/10] overflow-hidden bg-ink">
                    <Image src={d.foto.src} alt={d.foto.alt} fill sizes="(min-width: 1024px) 400px, (min-width: 768px) 46vw, 82vw" className="object-cover" />
                    <span className="absolute left-4 top-4 rounded-full bg-gold px-3 py-1 text-[13px] font-bold text-ink">{d.etiqueta}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-6 md:p-7">
                    <h3 className="font-display text-[1.375rem] font-semibold leading-[1.14] tracking-[-0.035em] text-paper/80 md:text-[1.5rem]">
                      {d.dolor} <b className="font-bold text-paper">{d.remate}</b>
                    </h3>
                    <p className="mt-4 flex gap-2 border-t border-paper/15 pt-4 text-[15px] leading-snug text-paper/90">
                      <Glifo id="check" size={18} className="mt-0.5 shrink-0 text-gold" />
                      {d.solucion}
                    </p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </Container>
      </section>
      </Suspense>

      {/* ── PILARES: la app por dentro ───────────────────────── */}
      <Suspense>
      <section id="producto" className={cn("blk scroll-mt-24 bg-brand-soft", pad)}>
        <Container>
          <Titulo titulo={pilaresIntro.titular} bajada={pilaresIntro.bajada} />
          <div data-reveal style={{ "--reveal-delay": "100ms" } as React.CSSProperties}>
            <Pilares pilares={pilares} inicial={PantallaInicial ? <PantallaInicial /> : null} desde={desde} />
          </div>
        </Container>
      </section>
      </Suspense>

      {/* ── PROBALO VOS: el juego ───────────────────────────── */}
      <Suspense>
      <section id="probalo" data-tono="noche" className="blk noche grano relative scroll-mt-24 overflow-hidden py-14 md:py-24">
        <Container className="relative">
          <div className="mx-auto max-w-4xl text-center">
            <span data-reveal className="eyebrow !bg-white/10 !text-gold">
              <Glifo id="chispa" size={13} /> {juego.eyebrow}
            </span>
            <h2 data-reveal="blur" className="t-mega mt-4 text-balance">
              {juego.titular}
            </h2>
            <p data-reveal="blur" className="t-lead measure mx-auto mt-4 text-paper/80 md:mt-6">
              {juego.bajada}
            </p>
          </div>
          <div className="mt-8 md:mt-12" data-reveal="zoom">
            <AlVer reserva="min-h-[1010px] sm:min-h-[1039px] lg:min-h-[590px]">
              <Jugar />
            </AlVer>
          </div>
        </Container>
      </section>
      </Suspense>

      {/* ── RUBROS: pestañas con foto y teléfono ─────────────── */}
      <Suspense>
      <section id="rubros" className={cn("blk scroll-mt-24 bg-surface", pad)}>
        <Container>
          <h2 data-reveal="blur" className="t-mega max-w-[19ch] text-balance">
            {rubrosIntro.titular} <span className="text-brand">{rubrosIntro.titular2}</span>
          </h2>
          <div data-reveal style={{ "--reveal-delay": "100ms" } as React.CSSProperties}>
            <RubrosTabs rubros={rubros} inicial={TelefonoInicial ? <TelefonoInicial /> : null} nota={rubrosIntro.bajada} />
          </div>
        </Container>
      </section>
      </Suspense>

      {/* ── SIMULADOR DE MAPS ────────────────────────────────── */}
      <Suspense>
      <section id="simulador" className={pad}>
        <Container>
          <Titulo
            titulo="Buscá como tu cliente y mirá dónde aparecés"
            bajada="Elegí tu rubro: te mostramos en qué puesto salís en 49 puntos alrededor de tu local, quién te gana en cada uno y qué hacer para subir."
          />
          <div data-reveal="zoom">
            <AlVer reserva="min-h-[2300px] md:min-h-[2580px] lg:min-h-[1450px] xl:min-h-[1483px]">
              <SimuladorMaps />
            </AlVer>
          </div>
          <div className="mt-6 flex flex-col items-center gap-2 text-center">
            <Button href={cta.primary.href} variant="primary" size="lg" arrow>
              Medí tu local de verdad
            </Button>
            <p className="text-[13px] text-muted">En la app, con tu ficha de Google y tus competidores reales.</p>
          </div>
        </Container>
      </section>
      </Suspense>

      {/* ── FLASHY ───────────────────────────────────────────── */}
      <Suspense>
      <section data-tono="noche" className="blk noche grano relative overflow-hidden">
        <Container>
          <div className="relative grid items-center gap-8 py-14 md:gap-12 md:py-24 lg:grid-cols-2">
            <div>
              <span data-reveal className="eyebrow !bg-white/10 !text-muted-dark">
                <Glifo id="chispa" size={13} /> {flashy.eyebrow}
              </span>
              <h2 data-reveal="blur" className="t-mega mt-4 text-balance !text-[clamp(2rem,1.2rem+3.2vw,3.75rem)]">
                {flashy.titular} <span className="text-gold">{flashy.nombre}</span>
                {flashy.titular2}
              </h2>
              <p data-reveal="blur" className="t-lead mb-7 mt-4 text-paper/80">
                {flashy.bajada}
              </p>
              <Button href={cta.primary.href} variant="oro" size="lg" arrow>
                {flashy.cta}
              </Button>
            </div>
            <div data-reveal="der" style={{ "--reveal-delay": "150ms" } as React.CSSProperties}>
              <FlashyChat charla={flashy.charla} />
            </div>
          </div>
        </Container>
      </section>
      </Suspense>

      {/* ── CASOS ────────────────────────────────────────────── */}
      <Suspense>
      <section id="casos" className={cn("blk scroll-mt-24 bg-surface", pad)}>
        <Container>
          <Titulo
            titulo="De pastelerías de barrio a cadenas nacionales"
            bajada="Casos reales. Los números salen de sus perfiles de Google y del panel de FlashTag."
          />
          <CasosFiltro casos={casosHome} rubros={rubrosCasos} />
          <p className="mt-8 text-center">
            <Link href="/casos" className="t-caption font-semibold text-brand underline underline-offset-4">
              Ver todos los casos
            </Link>
          </p>
          {mapa && (
            <div id="mapa" className="mt-16 scroll-mt-24 md:mt-24">
              <MapaComercios tamano="chico" />
            </div>
          )}
        </Container>
      </section>
      </Suspense>

      {/* ── TIENDA ───────────────────────────────────────────── */}
      <Suspense>
      <section id="tienda" className={pad}>
        <Container>
          <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-[1fr_2fr] lg:gap-10">
            <div>
              <span data-reveal className="eyebrow">{tiendaHome.eyebrow}</span>
              <h2 data-reveal="blur" className="t-mega mt-4 !text-[clamp(2rem,1.2rem+3.2vw,3.5rem)]">
                {tiendaHome.titular}
              </h2>
              <p data-reveal="blur" className="t-lead mb-6 mt-4 text-muted">
                {tiendaHome.bajada}
              </p>
              <Button href={tienda.href} variant="primary" size="lg" arrow>
                Ir a la tienda
              </Button>
            </div>
            <ul data-reveal-hijos className="carrusel carrusel-angosto grid gap-4 sm:grid-cols-3">
              {productos.map((p) => (
                <li key={p.slug}>
                  <a
                    href={p.href}
                    className="card-lift group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-paper"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      {p.etiqueta && (
                        <span className="absolute left-3 top-3 z-10 rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-paper">
                          {p.etiqueta}
                        </span>
                      )}
                      <Image
                        src={p.foto}
                        alt={p.alt}
                        fill
                        sizes="(min-width: 1024px) 240px, (min-width: 640px) 30vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-1 p-4">
                      <b className="text-[15px] leading-snug">{p.nombre}</b>
                      {p.precioARS && (
                        <span className="mt-auto pt-2 font-display text-[19px] font-bold tnum">{precioARS(p.precioARS)}</span>
                      )}
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
      </Suspense>

      {/* ── PRECIOS ──────────────────────────────────────────── */}
      <Suspense>
      <section id="precios" className={cn("blk bg-brand-soft", pad)}>
        <Container>
          <Titulo
            titulo="Precios claros, sin letra chica"
            bajada="Sin permanencia. Empezás gratis y subís de plan cuando te empiece a rendir."
          />
          <div className="mt-10" data-reveal="zoom">
            <Pricing promo={promo} />
          </div>
          <p className="mt-8 text-center">
            <Link href="/precios" className="text-[0.9375rem] font-semibold text-brand underline underline-offset-4">
              Comparar todos los planes en detalle
            </Link>
          </p>
        </Container>
      </section>
      </Suspense>

      {/* ── FAQ: una columna centrada y, al pie, el contacto ──── */}
      <Suspense>
      <section id="faq" className={cn("scroll-mt-24", pad)}>
        <Container>
          <Titulo titulo={`${faqHome.titular} ${faqHome.titular2}`} bajada={faqHome.bajada} />
          <div data-reveal className="mx-auto mt-9 max-w-3xl md:mt-14">
            <Faq items={faqsHome} inicial={6} variante="tarjetas" />
            <div className="mt-8 flex flex-col gap-4 rounded-[2rem] bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <h3 className="font-display text-[1.375rem] font-bold leading-tight tracking-[-0.035em]">{faqHome.otra}</h3>
                <p className="mt-1 text-[15px] text-muted">{faqHome.otraBajada}</p>
              </div>
              <Button href={site.urls.whatsapp} variant="primary" size="md" arrow className="w-full shrink-0 sm:w-auto">
                {faqHome.otraCta}
              </Button>
            </div>
          </div>
        </Container>
      </section>
      </Suspense>

      {/* ── CIERRE ───────────────────────────────────────────── */}
      <Cierre />
    </Pagina>
  );
}
