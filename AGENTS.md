# FlashTag — sitio público

Next.js 16 (App Router, Turbopack) + Tailwind v4. Español rioplatense (`es-AR`),
voseo. Deploy en Vercel: cada push a `main` publica.

```bash
npm run dev     # localhost:3000
npm run build   # obligatorio antes de pushear
```

## Cómo entra el trabajo — rama y pull request

`main` publica. Por eso acá **el trabajo entra por rama y PR**, nunca directo
a `main` (decisión de Tomás, 21/09/2026).

- Una rama por tarea (`claude/lo-que-sea`), PR contra `main`.
- Vercel deja un **preview en cada PR**: ese link es la revisión. Mirar la
  página que se tocó y, si se movió copy compartido, también la home y el FAQ.
- `npm run build` local antes de pushear igual. El preview no lo reemplaza:
  llega tarde y cuesta un ciclo.
- ~~**El merge lo decide Tomás.** Un PR verde no se mergea solo.~~
  `@deprecated 2026-09-21: Tomás pidió "siempre mergeá". La sesión que abre
  el PR lo mergea ella misma en cuanto el preview está READY y el build
  local pasó. El PR sigue existiendo por el preview y por el registro de qué
  cambió y por qué; lo que ya no hay es espera.`
- **La sesión mergea su propio PR** cuando el build local y el preview de
  Vercel están en verde. No se pide confirmación.

No confundir con la app (`flashtag-app`, my.flashtag.tech), que tiene la regla
opuesta escrita en su `CLAUDE.md`: ahí **todo va directo a `main` y no se abren
PRs**. Son dos flujos distintos a propósito. Lo que se publica acá lo lee
alguien que todavía no es cliente, y un error en el sitio público se ve; en la
app, el que lo ve ya compró y el costo de esperar una revisión es más alto que
el de corregir en caliente.

## Reglas innegociables

**1. El logo no se toca.** Ni los colores, ni el espaciado, ni la tipografía,
ni las proporciones. No se le agregan contornos, sombras, degradados ni
rotaciones (prohibiciones explícitas del Manual de Marca, p. 9). Si hace falta
una variante que no existe, se pide — no se improvisa.
El único archivo que lo define es `src/components/ui/Logo.tsx`: los vectores
del `LogoFlashTag.eps` original. El isotipo "ft" (`FT_Violeta.eps`) vive en
`src/app/icon.svg` y `apple-icon.png`, sobre un tile arena, sin tocar los trazos.
Los vectores del wordmark, con sus dos colores propios (`#25164b` y
`#5052a3`, que NO son tokens de UI) y la variante en blanco. Todo el sitio
lo consume desde ahí; `LogoOG.tsx` repite los trazos para las imágenes OG.

**2. Los colores salen del manual, no de la intuición.** Se cambian en
`src/app/globals.css`, en el bloque `@theme`, y en ningún otro lugar. Un hex
hardcodeado en un `.tsx` es un bug.

| Token | Hex | Uso |
|---|---|---|
| `--color-ink` | `#2d014b` | Titulares, superficies oscuras |
| `--color-brand` | `#613ec4` | CTAs, links, foco |
| `--color-surface` | `#efe7d6` | Fondos de sección (arena) |
| `--color-coral` | `#db4f45` | Acento. Nunca texto chico: no llega a 4.5:1 |
| `--color-gold` | `#ffc64a` | Acento (estrellas, destacados) |
| `--color-teal` | `#0094a5` | Acento (datos, métricas) |

Tipografías: **Poppins** (títulos) + **Roboto** (cuerpo).
*La Rose Display* aparece en el manual para títulos creativos pero no está en
Google Fonts — hay que licenciarla antes de usarla.

**3. Un dato, una fuente.** Precios y features salen de `src/content/planes.ts`.
Dominios, CTAs y prueba social, de `src/lib/site.ts`. Si un número aparece
escrito a mano en un componente, es un bug esperando a desincronizarse.

**4. Nada de prueba social inventada.** `site.proof.locales` es `null` hasta
tener el número real, y mientras sea `null` ningún componente lo muestra.
Preferimos no mostrar nada antes que mostrar un número que no podemos sostener.
Las fotos de `public/fotos/` son **ilustrativas**: escenas de rubro
generadas para el sitio, sin marcas ni carteles a la vista. Se listan en
`content/fotos.ts`. No retratan clientes y nunca acompañan un
testimonio, un nombre de comercio ni una cifra. La foto de un cliente real
va en `public/locales/` y solo con su autorización (`casos.ts`).

**5. La app se muestra con capturas reales, y las capturas salen de un
comando.** Las pantallas de my.flashtag.tech que muestra el sitio son
capturas de la app de verdad, con el comercio de demostración ("Café Rivas",
ficticio: es demo, no prueba social). Viven en `public/app/*.webp` y se listan
en `src/content/capturas.ts`. Tres familias:

- **Teléfono** (`tel-*`, 780×1648): van dentro de `PhoneFrame` vía `Mock`
  (`components/app/mocks.tsx`). Son la app en celular o lo que ve el cliente
  al escanear (Link Page, carta, ruleta, tarjeta de sellos, FlashCard).
- **Panel** (un id por función de `home.ts`, 2240×1600, más su variante `-m`
  de 780×1120 para el sitio visto en celular): `pantallasPilares` en
  `components/app/panel.tsx`.
- **Rubros** (`rubro-*`): la Link Page real de un comercio inventado por
  rubro, en `telefonosRubro`.
- **Fidelidad** (`tel-fid-*`, 10/12/2026): la tarjeta real de cada una de las
  ocho modalidades de `/producto/fidelidad`, cada una con su comercio
  ficticio (Spa Río, Flor Market, Iconic…; seed
  `supabase/local/demo-web/35_fidelidad_modalidades.sql` allá). Reemplazan
  las tarjetas que dibujaba `WalletCard.tsx`, que ya no existe.
- **Segundos diseños** (`tel-links-2`, `tel-ruleta-2`, `tel-flashcard-2`):
  el mismo producto con otra marca. En el hero de `/producto/*` van detrás del
  primero (`mock2` en `features.ts`), sólo en escritorio.

**No se sacan a mano ni se sube un PNG suelto.** Las genera
`scripts/capturas-web.mjs` de flashtag-app contra la app corriendo en local
con datos sembrados (`scripts/sembrar-demo-web.mjs` allá; nunca producción ni
datos de clientes). ~~Si la app cambia una pantalla, se vuelve a correr el
script y se commitean los `.webp`.~~ `@deprecated 2026-12-10: ahora es
automático (pedido de Tomás).`

**Se actualizan solas.** Todos los días (04:17) y a mano desde Actions,
`.github/workflows/capturas-app.yml` clona la app, la levanta con Café Rivas,
saca todas, compara píxel a píxel con las de `public/app` y, si alguna cambió
de verdad (umbral 0,4 %), la sube a la rama `capturas/automaticas` con su PR
(«chore(capturas): …»). Vive acá y no en la app porque este repo es público y
sus minutos de Actions no se cobran. Necesita el secret
`FLASHTAG_CAPTURAS_TOKEN` (detalle en el encabezado del workflow). Ese PR se
mergea solo cuando Lighthouse, `validar` y el preview están en verde. Si
cambiaron más de 15 a la vez, queda abierto para que lo mire alguien: un
rediseño o algo roto en todas. Una sesión que lo encuentre abierto mira el
preview y decide. No se editan a mano los `.webp` de esa rama.

Sumar una captura **nueva** sigue siendo a mano y en las dos listas:
`capturas-web.lista.mjs` allá y `content/capturas.ts` acá (el robot sólo
actualiza las que el sitio ya tiene).
Solo se captura lo que un cliente tiene abierto (§6): el sembrador deja los
feature flags como en producción.
En el hero de celular la captura no puede asomar al cargar (pasa a ser el LCP,
ver «Performance»): `HeroPagina` tiene `visualBajoElPliegue` para eso.
El simulador de Maps de la home (`SimuladorMaps`) sigue dibujado en código:
es un juego interactivo, no una pantalla de la app.

~~**5. La app se muestra en código, no en capturas.** Las pantallas vivían
dibujadas a mano en `mocks.tsx` y `panel.tsx`, con tokens y sin JS; "nunca se
sube un PNG que envejece".~~
`@deprecated 2026-11-30: Tomás pidió que el sitio muestre la herramienta real
y no maquetas. El miedo de la regla vieja (una captura que envejece) se
resuelve generándolas con un script en vez de prohibirlas.`

**6. Fidelidad, ruleta y píxeles son features publicadas.** Se venden como el
resto: página propia en `/producto/`, lugar en el bento y el tour, plan en
`planes.ts`. Nada de "próximamente" en el sitio.
Los píxeles (`/producto/pixeles`) describen los tres campos que tiene la app
(GA4 y Meta Pixel en "Anuncios y medición", para toda la cuenta; GTM sólo en
cada Link Page) y los eventos que manda. ~~Los tres en "Análisis de
seguimiento".~~ `@deprecated 2026-12-03: el sitio prometía GTM desde los QR.`
El copy de `content/pixeles.ts` es la promesa pública: si la app no manda un
evento, no se lista acá.
**Antes de vender una funcionalidad, se verifica que esté abierta a
clientes.** En la app, un módulo puede existir en el código y estar detrás de
un feature flag (tabla `feature_flags`: `admins`, `planes` con plan mínimo, o
`todos`). Solo se publica lo que está en `todos` o en `planes`, y con el plan
mínimo real. Estado al 26/11/2026: Posición en Maps (`seo_local`, desde
Starter), Ficha de Google (`ficha_completa`, todos) y FlashCard
(`flashcard_enabled`, todos) tienen página propia. **No se venden** hasta que
se abran: los cobros con Mercado Pago (`mercadopago_integracion`, solo
administradores) y «eliminar reseñas» (en la app es una pantalla de
demostración).
**Reservas** (`reservas`, abierto desde Starter el 14/12/2026 por decisión de
Tomás) tiene página en `/producto/reservas` y entra en los rubros: mesas,
turnos y clases, recordatorio y lista de espera **por mail**, plano de mesas,
historial del cliente y pedido de reseña después de la visita. Topes de
agendas: Starter 1, Full 3, Evolution 10. **No se vende** lo que cuelga de
flags cerrados o pendientes: la seña y el cobro de packs con Mercado Pago,
Google Calendar (`reservas_google_calendar`), WhatsApp, Reserve with Google y
sectores. Todavía no tiene captura (el sembrador de Café Rivas no siembra
reservas): su hero va en una columna y no está en los pilares de la home.
**Páginas de rubro** (14/12/2026): además del setup, cada rubro tiene
`soluciones` (problema del dueño → qué hace la app → qué cambia) y un bloque
de Google y estadísticas (`google.busquedas`: ejemplos de palabras clave para
medir en Maps; `medicion`: lo que ve en el panel). Se escriben con lo que la
app hace hoy: si una función cambia, se corrige ahí.
La carta digital (`carta_digital`) está abierta desde Starter
(confirmado por Tomás el 30/11/2026; coincide con `planes.ts`) y tiene página
en `/producto/carta-digital`, con la captura `tel-carta`: lo que ve el
cliente al escanear (secciones, platos y precios), sin prometer funciones que
no estén confirmadas.

**El mapa de comercios** (`components/MapaComercios.tsx`) es un iframe de la
app (`my.flashtag.tech/mapa?embed=1`): los puntos y las cifras salen de allá y
se actualizan solos, así que acá no se escribe ningún número. Está en la home
(dentro de casos), en `/casos#mapa` y como botón al pie de cada rubro. Va solo
sobre papel o arena (no tiene versión oscura) y se carga recién al acercarse
(`MapaMarco`). La app lo tiene detrás del flag `mapa_comercios`: mientras
esté cerrado, `mapaAbierto()` (`lib/mapa.ts`) da `false` y el sitio no dibuja
ni la sección ni el botón; al abrirlo aparece solo, sin deploy, en 15 a 30 minutos (vence la respuesta
guardada y después se regenera cada página).

**Logos de clientes** (`public/logos/*.webp`): son monocromos en arena, hechos
para fondo violeta. Van siempre sobre `ink`, tal cual vienen: nada de
grayscale, invert ni opacidad para meterlos sobre blanco.

**7. Marcas de terceros solo con autorización.** En el footer
(`MediosDePago.tsx`) Mercado Pago y Stripe usan sus logos oficiales en
blanco (`public/pagos/*.svg`, de los kits que nos pasaron); las tarjetas son
badges tipográficos hasta tener sus kits. No se listan logos ni nombres
de empresas (clientes, integraciones, medios) sin permiso escrito y sin que la
integración exista de verdad en producción.
Excepción (Tomás, 02/12/2026): los logos de los asistentes de IA del footer
(«Preguntale a la IA», `public/ia/*.svg`, `content/asistentes.ts`). Son una
mención que dice a dónde lleva cada botón, no una integración ni un aval; van
tal cual los usa cada marca, sin recolorear.
Lo mismo para redes y contacto del footer (`public/redes/*.svg`: Instagram,
YouTube, TikTok, WhatsApp y Gmail, en sus colores oficiales; Tomás, 02/12/2026).

## Sistema visual — cómo se arma una página

Desde diciembre de 2026 todo el sitio comparte un sistema: titulares enormes
y apretados, bloques que alternan de tono, fotos y maquetas, y cosas que
llegan desenfocadas y se aclaran. Las páginas se arman con las piezas de
`src/components/ui/`; no se inventan variantes por página. El modelo de
terminación es la home (`src/app/page.tsx`).

**Esqueleto de toda `page.tsx`:**

```tsx
<Pagina>                 {/* transición entre páginas */}
  <HeroPagina … />       {/* siempre primero: bloque ink con el único h1 */}
  <Seccion tono="papel">…</Seccion>
  <Seccion tono="lila">…</Seccion>
  <Cierre … />           {/* siempre último: se funde con el footer */}
</Pagina>
```

| Pieza | Para qué |
|---|---|
| `Pagina` | Envuelve el contenido de cada `page.tsx`: lo que se va se desenfoca, lo que llega sube y se aclara (`<ViewTransition>` de React). |
| `Viaja` | Un elemento que viaja entre dos páginas (la foto de un rubro, el logo de un caso). Mismo `nombre` en los dos extremos, único por página. |
| `HeroPagina` | Hero oscuro: `titulo` + `destacado` (gold), `bajada`, botones (`children`), `visual`, `migas` (emite el JSON-LD de migas), `etiqueta`, `compacto`. |
| `Seccion` | Bloque de página. `tono`: `papel` (blanco, ancho completo), `noche` (ink con halos y grano), `arena`, `lila`. Lo que no es papel va redondeado y despegado de los bordes. |
| `Titulo` | Encabezado de sección: h2 `t-mega` que entra desenfocado, con bajada. `claro` sobre `noche`; `alineado="izq"` cuando hay otra columna. |
| `Button` | Siempre píldora. Sobre claro: `primary` (el CTA), `secondary`, `ghost`. Sobre oscuro: `oro` (el CTA), `claro`, `blanco`. Un solo CTA principal por bloque. |
| `Cierre` | Último bloque: titular gigante (`titular` + `destacado`), bajada y los dos CTAs del sitio. Cada página puede pasar su texto. |
| `Confeti` | Formas del manual que flotan (destello, chispa, onda, media luna, píldora). Solo en hero y cierre. Nunca cuadraditos redondeados sueltos (ver «Parecidos»). |

**Cómo se compone:**

- **Ritmo.** Alternar tonos. Nunca dos `noche` seguidos ni dos bloques del
  mismo tono seguidos. Una idea por sección; entre 4 y 7 secciones por página.
- **Titulares.** `t-hero` (el h1, lo pone `HeroPagina`), `t-mega` (h2),
  `t-giga` (cierre). Cortos. Como mucho una parte resaltada: `text-gold` sobre
  oscuro, `text-brand` sobre claro.
- **Movimiento.** Lo que entra al scrollear lleva `data-reveal`: `"blur"` en
  titulares y párrafos, sin valor en tarjetas, `"zoom"` en piezas grandes;
  se escalona con `--reveal-delay`. Curva `ease-fluida`, 500 a 900 ms. Las
  clases del kit ya contemplan `prefers-reduced-motion`.
- **Tarjetas.** Radio `rounded-[2rem]` (las chicas, `1.5rem`), sin bordes
  finos grises. Tres recetas: de color (`paso-brand|coral|teal|gold`,
  `dato-brand|coral|teal`, texto blanco); de foto (imagen `fill object-cover`
  + `<span className="velo absolute inset-0" />` + texto blanco abajo); clara
  (`bg-paper` sobre un bloque lila o arena, `bg-brand-soft/70` sobre papel).
- **Chips.** `eyebrow` sobre claro, `eyebrow-noche` sobre oscuro, `vidrio` y
  `vidrio-claro` sobre foto o sobre oscuro.
- **Fotos.** Solo las de `content/fotos.ts` (§4), con `foto-a` / `foto-c`
  (globo de diálogo) o `foto-b` (arco). Derechas: no se inclinan.
- **La app.** Capturas reales vía `components/app/` (§5).
- **Mobile.** Las listas de tarjetas se deslizan (`carrusel`), los CTAs van
  a todo el ancho y nada baja de 44px de alto.
- **Header.** Es una píldora flotante que mide cero de alto y lee `data-tono`
  del bloque que tiene debajo (lo ponen las piezas del kit). Un bloque oscuro
  armado a mano lleva `data-tono="noche"`.
- **Lienzo.** El fondo de `html` es `ink` y el blanco lo pone el `body`. Es lo
  que aparece cuando el celular o el trackpad estiran la página más allá del
  principio o del final: así el rebote continúa el hero y el footer, que son
  oscuros. Por eso toda página arranca con un hero oscuro y termina en `Cierre`.
- **Estilos.** Utilidades de Tailwind y clases del kit (`globals.css`, desde
  «HOME FLUIDA»). No se agrega CSS por página.
- **Fuera de uso:** `ui/Section`, `.t-display`, `.t-h2`, `.hero-halo`,
  `.cta-final`, `.text-glow`, `.text-glow-warm`. No usarlos en código nuevo.

## Skills y plugins de Claude (11/12/2026)

En `.claude/settings.json`, además de `claude-seo-ai`, están dos plugins de
diseño:

- **`taste-skill`**: criterio para sitios de empresa (layout, fotos, copy) y
  una revisión en un Chrome real. Pide Node 22 y Chrome.
- **`impeccable`**: vocabulario para criticar, auditar y pulir una interfaz
  (`/impeccable critique`, `/impeccable audit`, `/impeccable polish`). Su
  detector automático, que revisa cada archivo de interfaz que se edita, está
  apagado en `.impeccable/config.json`; se corre a mano con
  `/impeccable audit`.

Los dos proponen; mandan el sistema visual de arriba y el Manual de Marca. No
traen paletas, tipografías, piezas ni variantes nuevas: lo que sugieran se
arma con las piezas de `src/components/ui/`.

Para programar hay skills en `.claude/skills/` (instaladas con el CLI
`skills`, en `skills-lock.json`): `karpathy-guidelines` (cuatro reglas al
escribir código), `/grill-me` (preguntas por rondas antes de decidir) y
`/handoff` (traspaso a otra sesión).

## Parecidos con otros sitios (10/12/2026)

Qubierto (qubierto.app) nos pasó una auditoría: la home se parecía demasiado a
la suya, que Tomás había dado como referencia. Se cambió lo que era calcado y
no se vuelve atrás:

- **Adornos = elementos gráficos del manual** (p. 22: destello, chispa, onda,
  media luna, píldora, globo). Los cuadraditos redondeados e inclinados son el
  isotipo de Qubierto: no se usan como adorno.
- **Hero:** la frase que rota va en una etiqueta dorada (el "tag"), sin ícono
  adelante; las fotos van derechas, en arco y en globo.
- **«Lo que pasa en cualquier local»** (`#problemas`, antes `#para-vos`): grilla
  fija de tarjetas, sin marquesina ni texto que se despliega al pasar el mouse.
- **FAQ** (`#faq`): una columna, sin numerar, con flecha en vez de «+».
- No se reusan sus frases («… es para vos si…», «se hizo pensando en vos», «lo
  que más nos preguntan los dueños», «¿te quedó otra duda?»).

Una referencia sirve para entender qué funciona, no para copiar el armado, los
textos ni los valores. Si un bloque nuevo sale de mirar otro sitio, se rehace
con las piezas del kit y los elementos del manual.

## Performance — piso 95 en celular y escritorio

Cada PR corre Lighthouse (`.github/workflows/lighthouse.yml`): seis páginas,
mobile y desktop, mediana de tres corridas. Si alguna baja de 95, el check
falla y el PR no se mergea. Lo que lo rompió alguna vez:

- **Una imagen como LCP en celular.** (Volvió a pasar el 30/11/2026 con las
  capturas de la app en el hero de `/producto/*` y `/como-funciona`: 92 y 86.
  Se resolvió con `visualBajoElPliegue`.) Con texto, el LCP da ~1,2 s; con una
  foto, ~3,5 s. En el hero de celular el titular tiene que ser lo más grande
  que se ve: fotos y visuales chicos o fuera (`max-sm:`), y nada de tiles de
  fondo de más de ~150 px (el grano es de 96 px por esto).
- **Blur sobre texto grande en la entrada del hero.** `ft-llega` en celular
  solo sube.
- **HTML pesado.** Todo lo que el server renderiza viaja dos veces (HTML +
  payload RSC). Pantallas que no se ven al cargar no van como props:
  `usePanel` o `ui/AlVer` (monta al acercarse, reservando el alto).
- **GTM al cargar.** Se carga en la primera interacción o a los 8 s
  (`analytics/GoogleTagManager.tsx`).

## Blog automático

Tres notas por semana las escribe un agente (`.github/workflows/blog-semanal.yml`,
`scripts/blog/`, explicado en `docs/blog.md`) y entra por PR como todo lo demás.
Las notas del agente están en `src/content/blog-auto.json` (`generado: true`) y
las valida `npm run blog:validar` en cada PR: sin precios, cifras, clientes ni
funciones cerradas (§3, §4, §6), con enlaces a producto, rubro, ayuda y tienda.
**Una función nueva en la app no aparece en el blog hasta que está en
`features.ts`** (§6): el agente solo conoce lo publicado. No editar a mano las
entradas `generado`; si una nota está mal, se cierra el PR o se tacha.

## Atribución de anuncios (04/12/2026)

`components/analytics/AtribucionCookie.tsx` (montado en `layout.tsx`) guarda en la
cookie `ft_attr` (`.flashtag.tech`, 90 días) los `utm_*`, `gclid/gbraid/wbraid`,
`fbclid`, `ttclid` y `_fbp/_fbc/_ttp` de quien llega de un anuncio. La app la lee
en el alta (`/auth/callback`) y la cruza con trials y pagos; contrato y variables
en `flashtag-app/docs/producto/atribucion-y-conversiones.md`. Reglas:

- **No depende de GTM** (carga tarde a propósito). No moverla ahí.
- Los nombres de las claves son los de la URL: si se suma un parámetro, se suma
  también en `flashtag-app/lib/atribucion.ts`.
- Los anuncios apuntan a cualquier página del sitio (landings por rubro o
  producto incluidas) con los UTMs; **nunca directo a my.flashtag.tech**.
- Los CTAs siguen yendo a `site.urls.login`: la cookie viaja sola por ser el
  mismo dominio padre.
- **Canal «Marca en el producto»** (12/12/2026): los «Creado con / Powered by
  FlashTag» que ven los clientes de nuestros clientes (reservas, FlashCards,
  ruletas, Link Pages, landings de QR, mails) traen a la home
  `?utm_source=powered_by&utm_medium=pie|email&utm_campaign=<origen>`. Los arma
  `urlFlashTag()` en `flashtag-app/lib/marca-flashtag.ts`; acá no hace falta
  nada: esta cookie los guarda como cualquier otro `utm_source` y la app los
  muestra en `/admin/atribucion` como plataforma «Marca en el producto». No
  cambiar `utm_source=powered_by` de un solo lado.

## Medición: GTM carga, el código mide (04/12/2026)

El sitio y la app comparten **un** contenedor de GTM (`GTM-58KGD6L2`), **un** GA4
(`G-0T6PJ4DZ1T`) y **un** Pixel de Meta: los de acá (decisión de Tomás). Los ids
viven en `src/lib/medicion.ts` y, repetidos, en `flashtag-app/lib/medicion-ids.ts`.
La tabla completa de eventos de los dos lados y los pasos en cada plataforma
están en `flashtag-app/docs/producto/atribucion-y-conversiones.md`. Reglas:

- **GTM trae sólo los tags base** (el que carga cada plataforma y cuenta la
  página vista). **Los eventos salen del código** (`lib/medicion.ts`). Un tag de
  GA4, Meta o TikTok armado en GTM para estos mismos eventos cuenta doble.
- **Los clics se miden solos**: `components/analytics/Medicion.tsx` tiene un
  único listener y mide todo enlace que vaya a la app, a la tienda, a WhatsApp o
  a la agenda de demos (`destinoDe`). Un botón nuevo no necesita nada; un
  **destino** nuevo se suma en `destinoDe`.
- **De qué bloque salió el clic** lo dice `data-zona` en un ancestro (`Cierre`,
  `StickyCTA`, el menú del celular y cada tarjeta de `Pricing`); sin eso, `hero`,
  `header`, `footer` o `contenido`. Un bloque nuevo con CTA propio lleva su
  `data-zona`.
- **Lo que pasa antes de que cargue GTM no se pierde**: los clics quedan en la
  cookie `ft_pend` (`.flashtag.tech`, 30 minutos) y los manda la primera página
  que cargue GTM, del sitio **o de la app**. El formato de esa cookie es un
  contrato con la app (`leerPendientesDeLaWeb`): si cambia acá, cambia allá.
- A GA4 los eventos van con `send_to`: sin eso no llegan al GA4 que carga GTM.
- `npm run test:medicion` prueba qué se mide y la cola de la cookie.

## Lo que se ve al compartir un link (16/12/2026)

Título, bajada e imagen de cada página en WhatsApp, LinkedIn, Instagram y X.

- **Toda ruta lleva su `opengraph-image.tsx`** con `ogImage()` (`lib/og.tsx`).
  No se hereda del segmento de arriba: `/blog/rubro/*` salió sin imagen por eso.
- **Las páginas de rubro llevan su tarjeta propia**: `resumen` arriba, el titular
  del hero con el `destacado` en dorado y las tres `claves` al pie. La de
  gastronomía no es igual a la de concesionarios.
- **`pageMeta()` le suma " — FlashTag" al título para compartir.** El `template`
  del layout sólo se aplica al `<title>`; Next no lo usa en `og:title`.
- **La app y la ayuda se comparten con esta misma cara.** La tarjeta por defecto
  de my.flashtag.tech es una copia de la de la home (`src/app/opengraph-image.tsx`)
  y las de ayuda.flashtag.tech repiten el diseño
  (`flashtag-app/lib/seo/og-flashtag.tsx`). Si cambia la de la home o el diseño
  de `ogImage()`, se actualiza allá: `flashtag-app/public/og-flashtag.jpg`.

## Accesibilidad — piso, no aspiración

- Contraste AA (4.5:1 texto normal, 3:1 texto grande). Verificar al cambiar color.
- Un solo `<h1>` por página.
- Tap targets de 44px mínimo en phone.
- `:focus-visible` siempre visible.
- Respetar `prefers-reduced-motion`.
- Cero scroll horizontal a 390px de ancho.

## Pendientes

- [ ] Fotos ilustrativas para `/para/automotriz` y `/para/hoteleria`
      (`fotos.ts` + `rubrosIntro.fotos`): hoy salen sin foto
- [ ] `site.proof.locales` — número real de comercios
- [ ] Cobros con Mercado Pago: volver a sumarlos al sitio (pilar de FlashCard
      en `home.ts`, setup de retail en `rubros.ts`, `fidelidad.ts`) cuando el
      flag `mercadopago_integracion` se abra a clientes
- [ ] Imagen del QR de Data Fiscal → `site.dataFiscal`
- [ ] Autorización escrita de los comercios → `casos.ts` (`autorizado`)
- [ ] URLs de las notas de prensa → `prensa.ts` (`verificada`)
- [ ] Aval institucional UBA → `cursos.ts` (`avalPendiente`)
- [ ] Sanity Studio (las deps se quitaron hasta montarlo)
- [ ] Imágenes OG (`lib/og.tsx`) sin Poppins: Satori necesita el archivo de
      la fuente

## Documentos legales

`/terminos` y `/privacidad` se renderizan desde `src/content/legal/*.md`.
Esos archivos son un **export de la app** (`scripts/extraer-legales.mjs` en
my.flashtag.tech): la fuente de verdad es el TSX de la app, no esta copia.

Para actualizarlos: volver a correr el script allá y pisar el `.md` acá.
No editarlos a mano — Google compara el texto publicado en el dominio del
consent screen contra el de la app, y si difieren puede rechazar la
verificación del scope de Google Business Profile.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
