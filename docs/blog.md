# Blog automático — cómo funciona

Tres notas por semana (lunes, miércoles y viernes), escritas por un agente, validadas por reglas y publicadas por PR. Nadie las escribe a mano. Los temas salen de lo que la gente busca (Search Console, Bing, ChatGPT) y, sin esos datos, del mapa rubro × función.

## El circuito (lun/mié/vie 10:20 ART, `.github/workflows/blog-semanal.yml`)

1. **Catálogo de ayuda** (`scripts/blog/ayuda.ts`): lee las guías de ayuda.flashtag.tech (o de `content/ayuda` de la app si está el secret `APP_REPO_TOKEN`) y guarda `src/content/ayuda-catalogo.json`.
2. **Señales** (`senales.ts`, opcional): consultas de Search Console y Bing y preguntas a ChatGPT → `.blog-senales.json` (no se commitea).
3. **Tema** (`tema.ts`): sin azar. Primero, búsquedas reales donde estamos entre el puesto 8 y el 40 o ChatGPT no nos cita (la nota recibe esas consultas para responderlas con sus palabras); salta los temas con PR abierto. Después, una función cuya guía de ayuda se revisó en los últimos 14 días; si no, el par rubro × función con menos notas. El formato rota: guía, caso de uso, checklist, mitos, preguntas.
4. **Expediente** (`contexto.ts`): lo único que el agente puede afirmar: `features.ts`, `rubros.ts`, `planes.ts`, el texto de las guías de ayuda, las novedades públicas de la app y los links permitidos (producto, rubro, ayuda, tienda, otras notas).
5. **Redacción** (`prompt.ts`): Claude entrega la nota con la herramienta `publicar_nota` (título, respuesta corta, cuerpo, 4-6 FAQ, minutos).
6. **Validación** (`validar.ts`): si falla, el modelo recibe los errores y corrige (hasta 2 veces). Si no pasa, no se escribe nada.
7. **Guardado**: `src/content/articulos/<slug>.md` + entrada en `src/content/blog-auto.json` (`generado: true`).
8. **PR** con preview de Vercel. Con la variable `BLOG_AUTOMERGE=true` se mergea solo al pasar los checks.

## Qué lleva toda nota (SEO + AEO/LLM)

- **Respuesta corta** de 40-60 palabras arriba de todo (la cita un buscador de IA).
- H2 en forma de pregunta, cada uno abre con la respuesta; lista, pasos, "En resumen".
- **4-6 preguntas frecuentes** visibles y como `FAQPage`; `BlogPosting` con `about`, `keywords`, `wordCount`, imagen.
- **Hiperlinks**: ≥2 a `/producto/*`, ≥1 a `/para/<rubro>`, ≥1 a una guía de ayuda, ≥1 a otra nota, tienda; más la caja "Llevalo a tu local", que sale de los datos y no del texto.
- **Imágenes**: portada ilustrativa del rubro o captura real; 1-3 capturas de la app en el cuerpo, con epígrafe puesto por el sitio (AGENTS.md §4 y §5). No se generan imágenes con IA.
- Versiones para máquinas: `/blog/md/<slug>`, `/blog/llms-full.txt`, `/blog/rss.xml`, y `/llms.txt` con las guías.
- Hubs `/blog/rubro/<rubro>` (aparecen cuando el rubro tiene su primera nota) y sección "Guías para …" en cada `/para/<rubro>`.

## Voz y enlaces
El prompt (`prompt.ts`) pide voz de alguien del rubro, con postura, ritmo irregular y estructura distinta por nota. El validador rechaza muletillas de IA ("es fundamental", "en el mundo actual"…), anécdotas o experiencias inventadas, más de 3 rayas largas y emojis; avisa si el ritmo es parejo. Enlaces por nota: entre 10 y 22; ≥3 a `/producto`, ≥2 a notas del blog, ≥1 (objetivo 2) a ayuda, ≥1 a `/para`, y la tienda.
**Firmas** (`blog-autores.ts`): las notas nuevas rotan entre Rocío, Tomás, Jeremías y Juanchi (Person en el schema). La firma rota para dar variedad; **todas las notas las aprueba Tomás** antes de mergear (22/12/2026). Si alguien no quiere firmar, se saca de `autores`. Las notas viejas siguen firmadas por el equipo. Sumar apellido, cargo y LinkedIn de cada uno refuerza E-E-A-T, cuando lo confirmen.
**Aviso** (`avisar.ts`): al abrir el PR le llega un mail a Tomás con el link a la nota. Necesita `RESEND_API_KEY` y `BLOG_AVISO_MAIL` (una o varias direcciones separadas por coma); sin ellos la nota sale igual y la corrida deja una advertencia. Las direcciones van en el secret porque este repo es público.

## Aprobar o pedir cambios (`blog-cambios.yml`)
Tomás contesta en el PR de la nota; el mail lo lleva a la caja de comentarios. Sólo cuentan los comentarios de `somosflashtag` y `jsampieri`.
- **«ok», «dale», «publicala»…** (todo el mensaje, `pedidos.ts`): valida, compila, mergea y le avisa que salió.
- **Cualquier otro texto** es un pedido de cambio: `corregir.ts` le pasa la nota y el pedido a Claude, que cambia sólo eso. Pasa la misma validación que una nota nueva, se actualiza el PR y le llega la versión nueva. Lo que rompe una regla (un precio, una cifra) no se hace, y se le explica.
- Varios mensajes seguidos se juntan. Un ok escrito antes de que saliera la versión nueva no la publica: se le pide de nuevo.
- La portada, la firma, la fecha y la URL no se cambian por acá.
- Con dos notas abiertas, publicar una deja a la otra en conflicto en `blog-auto.json`: `sincronizar.ts` lo resuelve al contestar «ok». Con el botón «Merge pull request» no.

## Retroalimentación con buscadores
| Fuente | Qué da | Variables |
|---|---|---|
| Search Console | consultas y páginas del blog | `GSC_SERVICE_ACCOUNT_JSON`, `GSC_SITE_URL` |
| Bing Webmaster | consultas en Bing (alimenta Copilot y ChatGPT search) | `BING_WEBMASTER_API_KEY`, `BING_SITE_URL` |
| ChatGPT | si nos cita y qué sitios citan en nuestro lugar (muestra de ~10 preguntas por semana, no una medición exacta) | `OPENAI_API_KEY`, `OPENAI_MODEL` |
- **IndexNow** (`blog-indexnow.yml`): al mergear una nota se avisa a Bing. Clave en `public/<clave>.txt`.
- **Refresco** (`blog-refrescar.yml`, domingos): reescribe title y description de notas en el top 10 con CTR bajo.
- `robots.ts` ya permite Bingbot, OAI-SearchBot y GPTBot.
- Para Search Console: crear una cuenta de servicio en Google Cloud, agregar su mail como usuario (Restringido) en la propiedad y pegar el JSON como secret.

## Reglas que rechazan una nota
Precios o montos, porcentajes y estudios sin fuente, prueba social o clientes, Mercado Pago, eliminar reseñas, "próximamente", garantías, enlaces rotos o a sitios externos, texto de enlace genérico, sin imágenes válidas, sin FAQ o con estructura floja. Detalle en `scripts/blog/validar.ts`.

## Comandos
```
npm run blog:generar                                   # la nota de la semana (necesita ANTHROPIC_API_KEY)
npm run blog:generar -- --dry --ver                    # qué tema y qué expediente, sin llamar a la API
npm run blog:generar -- --tema retail:fidelidad:mitos  # forzar tema
AYUDA_DIR=../flashtag-app/content/ayuda npm run blog:generar -- --dry   # ayuda desde el repo de la app
npm run blog:validar                                   # lo que corre el CI
npm run blog:senales                                   # junta Search Console, Bing y ChatGPT
npm run blog:refrescar -- --dry                        # notas con buen puesto y poco clic
npm run blog:indexnow -- --todo                        # avisarle a Bing de todo el blog
```

## Setup (una sola vez)
Secrets: `ANTHROPIC_API_KEY` (obligatorio), `BLOG_BOT_TOKEN` (PAT; sin él el PR no dispara Lighthouse), `APP_REPO_TOKEN` (opcional), `RESEND_API_KEY` y `BLOG_AVISO_MAIL` (el aviso a Tomás). Variables: `BLOG_AUTOMERGE`, `BLOG_MODEL`.

## Para cambiar
Tono y formato → `prompt.ts`. Reglas → `validar.ts`. Cadencia → el cron (`blog-semanal.yml`). Un tema que no querés → cerrá el PR.
Rotar de rubro/función si cambia `features.ts` o `rubros.ts` es automático.
