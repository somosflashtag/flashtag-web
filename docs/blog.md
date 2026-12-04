# Blog automático — cómo funciona

Una nota por semana, escrita por un agente, validada por reglas y publicada por PR. Nadie la escribe a mano.

## El circuito (martes 10:20 ART, `.github/workflows/blog-semanal.yml`)

1. **Catálogo de ayuda** (`scripts/blog/ayuda.ts`): lee las guías de ayuda.flashtag.tech (o de `content/ayuda` de la app si está el secret `APP_REPO_TOKEN`) y guarda `src/content/ayuda-catalogo.json`.
2. **Tema** (`tema.ts`): sin azar. Prioriza una función cuya guía de ayuda se revisó en los últimos 14 días; si no, el par rubro × función con menos notas. El formato rota: guía, caso de uso, checklist, mitos, preguntas.
3. **Expediente** (`contexto.ts`): lo único que el agente puede afirmar: `features.ts`, `rubros.ts`, `planes.ts`, el texto de las guías de ayuda, las novedades públicas de la app y los links permitidos (producto, rubro, ayuda, tienda, otras notas).
4. **Redacción** (`prompt.ts`): Claude entrega la nota con la herramienta `publicar_nota` (título, respuesta corta, cuerpo, 4-6 FAQ, minutos).
5. **Validación** (`validar.ts`): si falla, el modelo recibe los errores y corrige (hasta 2 veces). Si no pasa, no se escribe nada.
6. **Guardado**: `src/content/articulos/<slug>.md` + entrada en `src/content/blog-auto.json` (`generado: true`).
7. **PR** con preview de Vercel. Con la variable `BLOG_AUTOMERGE=true` se mergea solo al pasar los checks.

## Qué lleva toda nota (SEO + AEO/LLM)

- **Respuesta corta** de 40-60 palabras arriba de todo (la cita un buscador de IA).
- H2 en forma de pregunta, cada uno abre con la respuesta; lista, pasos, "En resumen".
- **4-6 preguntas frecuentes** visibles y como `FAQPage`; `BlogPosting` con `about`, `keywords`, `wordCount`, imagen.
- **Hiperlinks**: ≥2 a `/producto/*`, ≥1 a `/para/<rubro>`, ≥1 a una guía de ayuda, ≥1 a otra nota, tienda; más la caja "Llevalo a tu local", que sale de los datos y no del texto.
- **Imágenes**: portada ilustrativa del rubro o captura real; 1-3 capturas de la app en el cuerpo, con epígrafe puesto por el sitio (AGENTS.md §4 y §5). No se generan imágenes con IA.
- Versiones para máquinas: `/blog/md/<slug>`, `/blog/llms-full.txt`, `/blog/rss.xml`, y `/llms.txt` con las guías.
- Hubs `/blog/rubro/<rubro>` (aparecen cuando el rubro tiene su primera nota) y sección "Guías para …" en cada `/para/<rubro>`.

## Reglas que rechazan una nota
Precios o montos, porcentajes y estudios sin fuente, prueba social o clientes, Mercado Pago, eliminar reseñas, "próximamente", garantías, enlaces rotos o a sitios externos, texto de enlace genérico, sin imágenes válidas, sin FAQ o con estructura floja. Detalle en `scripts/blog/validar.ts`.

## Comandos
```
npm run blog:generar                                   # la nota de la semana (necesita ANTHROPIC_API_KEY)
npm run blog:generar -- --dry --ver                    # qué tema y qué expediente, sin llamar a la API
npm run blog:generar -- --tema retail:fidelidad:mitos  # forzar tema
AYUDA_DIR=../flashtag-app/content/ayuda npm run blog:generar -- --dry   # ayuda desde el repo de la app
npm run blog:validar                                   # lo que corre el CI
```

## Setup (una sola vez)
Secrets: `ANTHROPIC_API_KEY` (obligatorio), `BLOG_BOT_TOKEN` (PAT; sin él el PR no dispara Lighthouse), `APP_REPO_TOKEN` (opcional). Variables: `BLOG_AUTOMERGE`, `BLOG_MODEL`.

## Para cambiar
Tono y formato → `prompt.ts`. Reglas → `validar.ts`. Cadencia → el cron. Un tema que no querés → cerrá el PR.
Rotar de rubro/función si cambia `features.ts` o `rubros.ts` es automático.
