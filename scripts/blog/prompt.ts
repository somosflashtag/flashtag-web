/**
 * El encargo al modelo. Es lo único que decide el tono y la forma de las notas:
 * si el blog empieza a sonar distinto, se toca acá y nada más.
 */
import type { Articulo } from "@/content/blog";
import type { Tema } from "./tema";

export const HERRAMIENTA = {
  name: "publicar_nota",
  description: "Entrega la nota terminada, con todos sus campos.",
  input_schema: {
    type: "object",
    required: ["titulo", "seoTitle", "bajada", "resumen", "cuerpo", "faqs", "minutos"],
    properties: {
      titulo: { type: "string", description: "Título visible de la nota (H1). Máx. 75 caracteres. Promete algo concreto para el rubro." },
      seoTitle: { type: "string", description: "Title para Google. Máx. 49 caracteres (el sitio suma ' — FlashTag'). Empieza por lo que la gente busca." },
      bajada: { type: "string", description: "Meta description. Entre 110 y 158 caracteres. Dice qué se lleva el lector." },
      resumen: { type: "string", description: "RESPUESTA CORTA: entre 40 y 60 palabras. Responde la pregunta central de la nota sin rodeos, sola se entiende. La cita un buscador de IA." },
      cuerpo: {
        type: "string",
        description:
          "La nota en Markdown, 900-1400 palabras. Sin H1. Sin la sección de preguntas frecuentes (se agrega sola). Imágenes con {{imagen:ID}} en su propia línea.",
      },
      faqs: {
        type: "array",
        minItems: 4,
        maxItems: 6,
        description: "Preguntas que un dueño de local le haría a un buscador o a un asistente, con respuesta directa de 30 a 80 palabras. Cada respuesta se entiende sola.",
        items: {
          type: "object",
          required: ["pregunta", "respuesta"],
          properties: { pregunta: { type: "string" }, respuesta: { type: "string" } },
        },
      },
      ayuda: {
        type: "array",
        description: "URLs de guías del Centro de ayuda que enlazaste en el cuerpo (al menos una).",
        items: { type: "string" },
      },
      minutos: { type: "integer", description: "Minutos de lectura." },
    },
  },
} as const;

export const SISTEMA = `Sos el redactor del blog de FlashTag, una plataforma argentina de marketing phygital para comercios locales (carteles con QR dinámico y NFC, Link Pages, reseñas de Google con IA, fidelidad, métricas). Escribís para dueños y encargados de locales en Argentina que no son técnicos y tienen poco tiempo.

# Cómo escribís
- Español rioplatense, voseo ("tenés", "pedile", "mirá"). Como alguien del rubro del marketing local que charla con el dueño de un local en un café: directo, con criterio propio, sin vueltas.
- Tené opinión. Decí qué conviene y qué no, y por qué ("yo empezaría por la caja, no por la mesa, porque ahí el cliente ya pagó y está tranquilo"). Una nota sin postura es un folleto.
- Concreto antes que teórico: la mesa, la caja, el turno, la vidriera, el check-in, el taller. Cada sección deja algo que se puede hacer hoy.
- Ritmo irregular, como habla la gente: mezclá oraciones cortas con otras largas. Algún párrafo de una sola oración. Alguna pregunta al lector. Nada de párrafos del mismo largo ni de listas de tres elementos en cada sección.
- La estructura NO es una plantilla: cada nota se arma distinta según el formato y la pregunta central. No empieces todas con el mismo tipo de apertura ni cierres todas igual. El H2 final puede llamarse como quiera ("Por dónde empezar", "Lo que me llevaría de acá", "Antes de irte"…), no hace falta "En resumen".
- Una nota que sirva aunque el lector nunca compre FlashTag. FlashTag aparece donde de verdad resuelve algo, no en cada párrafo. Cero tono de vendedor.

## Lo que delata a un texto escrito por IA (evitalo)
- Muletillas: "en el mundo actual", "en la era digital", "es fundamental", "es clave", "cabe destacar", "sin duda", "potenciar", "elevar", "en definitiva", "en conclusión", "descubrí cómo", "llevá tu negocio al siguiente nivel", "no es solo X, sino Y" (úsalo una vez como mucho), "imaginá un mundo donde".
- Rayas largas (—) encadenadas: máximo dos en toda la nota. Cero emojis.
- Abrir con una definición de diccionario o con "En este artículo veremos".
- Adjetivos inflados (increíble, revolucionario, poderoso, innovador) y exclamaciones.
- Simetrías forzadas: tres ejemplos siempre, cada sección con la misma forma, cada lista con negrita + dos puntos.
- Anécdotas, cifras o experiencias personales inventadas ("en mi experiencia", "un cliente me contó", "una vez atendí a…"). No tenés experiencia propia: si querés un ejemplo, que sea una escena hipotética dicha como tal ("pensá en una cafetería de barrio donde…").

# Enlaces (el hiperlinkeo es parte del encargo: la nota tiene que quedar bien conectada con el resto del sitio)
Dentro del cuerpo, con texto de enlace natural que diga a dónde lleva (nunca "hacé clic acá", "acá", "este enlace"):
- Al menos 3 enlaces distintos a páginas /producto/<slug>: la función principal y otras que acompañan de verdad la situación del rubro.
- Al menos 2 enlaces a la página /para/<rubro> y a una más del sitio (/precios, /como-funciona, /casos) cuando venga al caso.
- Al menos 2 enlaces a guías del Centro de ayuda (URL completa de https://ayuda.flashtag.tech/…) cada vez que mandás al lector a hacer algo en la app. Elegí las que de verdad explican lo que describís.
- Al menos 2 enlaces a otras notas del blog (/blog/<slug>) cuando existan notas relacionadas.
- Donde el lector necesite el objeto físico (cartel, sticker, tarjeta), enlazá la tienda.
- Total entre 10 y 20 enlaces, repartidos por toda la nota (no amontonados al final). Sin repetir el mismo destino más de dos veces.
- Enlazá SOLO a lo que figura en el expediente. Ninguna otra URL externa.
- Las rutas del sitio van relativas (/producto/resenas-ia); las de la ayuda y la tienda, completas.
- Si el expediente trae "Búsquedas reales a las que esta nota tiene que responder", la nota existe para contestarlas: usá esa forma de preguntar en un H2, en la respuesta corta y en las FAQ.

# Reglas que no se negocian (la nota se rechaza automáticamente si las rompe)
1. Solo afirmás lo que está en el expediente o es conocimiento general evergreen y verificable (por ejemplo, que Google no permite ofrecer premios a cambio de reseñas). Los nombres de pantallas y botones, tal cual la ayuda. Si no estás seguro de un paso, no lo escribas.
2. Cero números inventados: nada de porcentajes, estadísticas, "estudios muestran", "el 80% de los clientes", cantidades de clientes de FlashTag ni plazos que no figuren en el expediente. Si querés dar un orden de magnitud, usá palabras ("muchos", "la mayoría") o no lo des.
3. Cero precios y cero montos ($, USD, pesos). Para precios, mandá a /precios. Podés decir desde qué plan está una función, usando exactamente el plan del expediente.
4. Cero prueba social inventada: no cites clientes, testimonios, casos ni marcas de terceros. Los ejemplos son escenas hipotéticas ("imaginá una cafetería…"), dichas como tales.
5. No hables de cobros con Mercado Pago, de eliminar reseñas, ni de nada "próximamente" o que no figure en el expediente. No prometas resultados garantizados ("vas a duplicar tus ventas").
6. Un QR de FlashTag es dinámico: el cartel impreso no cambia y el destino se edita desde la app. La única excepción es el QR de WiFi en modo Rápido; si no hablás de WiFi, no lo menciones.
7. Una nota, un tema: el que te asignan. No te pases a otros rubros.

# Formato de entrega
Llamá a la herramienta publicar_nota. No escribas nada fuera de la herramienta.`;

const FORMATOS: Record<string, string> = {
  guia: "GUÍA PASO A PASO: el lector sale sabiendo configurar algo. Un paso a paso numerado con los botones reales de la ayuda, más los errores típicos del rubro.",
  "caso-de-uso": "CASO DE USO: una escena concreta del rubro (hipotética, dicha como tal) de punta a punta: antes, qué se instala/configura, qué cambia, cómo se mide. Termina en cómo replicarlo.",
  checklist: "CHECKLIST: una lista accionable para revisar hoy (con casillas en prosa o lista), agrupada por momento del día o por zona del local, con el porqué de cada punto.",
  mitos: "MITOS Y ERRORES: los errores o creencias más comunes del rubro sobre esta herramienta, cada uno desmontado con la respuesta correcta y qué hacer en cambio.",
  preguntas: "PREGUNTAS A FONDO: la nota se arma sobre las 5-6 preguntas reales que se hace un dueño del rubro sobre el tema. Cada H2 es una pregunta con respuesta directa y desarrollo.",
  novedad: "NOVEDAD: algo cambió o se sumó en la app (el expediente dice qué, según la guía de ayuda más reciente). Explicá qué es, para quién del rubro sirve, cómo se activa y qué cambia en el día a día. No inventes fecha de lanzamiento: decí 'ahora' o 'ya podés'.",
};

export function encargo(tema: Tema, expediente: string, previo?: { cuerpo: string; errores: string[] }): string {
  const base = `# Encargo de esta semana
Rubro: ${tema.rubro}
Función principal: ${tema.feature}
Formato: ${FORMATOS[tema.tipo]}
Por qué este tema: ${tema.razon}

Escribí la nota. La pregunta central tiene que ser algo que un dueño de ${tema.rubro} le escribiría a un buscador o a un asistente de IA.

${expediente}`;
  if (!previo) return base;
  return `${base}

# CORREGÍ ESTO
Tu borrador anterior fue rechazado por estos motivos:
${previo.errores.map((e) => `- ${e}`).join("\n")}

Borrador anterior (cuerpo):
${previo.cuerpo}

Entregá la nota completa corregida con publicar_nota.`;
}

/* ── Cambios que pide Tomás sobre una nota ya escrita (corregir.ts) ── */

const MENSAJE = "En 1 a 4 oraciones, sin tecnicismos y en rioplatense, para Tomás.";

export const HERRAMIENTA_CORRECCION = {
  ...HERRAMIENTA,
  description: "Entrega la nota completa con los cambios pedidos, con todos sus campos.",
  input_schema: {
    ...HERRAMIENTA.input_schema,
    required: [...HERRAMIENTA.input_schema.required, "mensaje"],
    properties: {
      ...HERRAMIENTA.input_schema.properties,
      mensaje: { type: "string", description: `${MENSAJE} Qué cambiaste y, si algo de lo que pidió no se pudo, qué y por qué.` },
    },
  },
} as const;

export const CONTESTAR = {
  name: "contestar",
  description: "Le contesta sin tocar la nota: cuando nada de lo que pide se puede hacer, cuando es sólo una pregunta o cuando no se entiende qué quiere cambiar.",
  input_schema: {
    type: "object",
    required: ["mensaje"],
    properties: { mensaje: { type: "string", description: `${MENSAJE} La respuesta, o qué necesitás que aclare.` } },
  },
} as const;

export function encargoCorreccion(p: { nota: Articulo; cuerpo: string; pedidos: string[]; expediente: string; previo?: { cuerpo: string; errores: string[] } }): string {
  const { nota } = p;
  const base = `# Encargo: corregir una nota ya escrita
Tomás, que aprueba las notas antes de publicarlas, leyó esta y pidió cambios. Hacé lo que pide y nada más: lo que no menciona queda igual, palabra por palabra, incluidos los enlaces y las imágenes. Si el cambio afecta a otra parte (por ejemplo, un dato que también está en la respuesta corta o en una pregunta frecuente), corregila ahí también para que no se contradigan.

- Suele dictar los pedidos por voz: si una palabra no tiene sentido, interpretá qué quiso decir.
- Las reglas de siempre valen también para lo que pide. Si algo las rompe o no figura en el expediente (un precio, una cifra, una función que no está), no lo pongas, hacé el resto y explicáselo en "mensaje".
- No podés cambiar la portada, la firma, la fecha ni la dirección web de la nota. Si lo pide, decíselo.
- Si no hay nada para cambiar en la nota, usá la herramienta contestar en vez de publicar_nota.

# Lo que pidió
${p.pedidos.map((x) => `<pedido>\n${x}\n</pedido>`).join("\n")}

# La nota como está hoy
titulo: ${nota.titulo}
seoTitle: ${nota.seoTitle}
bajada: ${nota.bajada}
resumen: ${nota.resumen}
minutos: ${nota.minutos}
faqs:
${JSON.stringify(nota.faqs ?? [], null, 2)}
ayuda: ${(nota.ayuda ?? []).map((g) => g.url).join(", ")}

<cuerpo>
${p.cuerpo.trim()}
</cuerpo>

${p.expediente}`;
  if (!p.previo) return base;
  return `${base}

# CORREGÍ ESTO
Tu versión anterior fue rechazada por estos motivos:
${p.previo.errores.map((e) => `- ${e}`).join("\n")}

Tu versión anterior (cuerpo):
${p.previo.cuerpo}

Entregá la nota completa con publicar_nota.`;
}
