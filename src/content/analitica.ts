/**
 * ANALÍTICA — un dato, una fuente.
 *
 * Lo que la app mide de cada escaneo y con qué herramientas se conecta.
 * Lo consumen el bloque <Analitica /> de la home, las páginas de
 * /producto/[slug] y el FAQ. Si la app suma una métrica o una integración,
 * se cambia acá y aparece en todos lados.
 *
 * ⚠️ Nada de esto es aspiracional. Si una integración todavía no está en
 * producción, no se lista (AGENTS.md §6: nada de "próximamente" en el sitio).
 * Lo mismo con las métricas: si la app no la muestra, no se lista.
 */

export type DatoMedido = { titulo: string; texto: string };

/** Lo que queda registrado en cada escaneo, toque NFC o clic. */
export const datosMedidos: DatoMedido[] = [
  {
    titulo: "Escaneos, únicos y visitas",
    texto:
      "Los totales incluyen los escaneos repetidos del mismo teléfono; los únicos cuentan una vez por dispositivo. Son tres números distintos y los tres importan.",
  },
  {
    titulo: "Día y hora",
    texto:
      "Un mapa de calor cruza las horas del día con los siete días de la semana. El cuadrado más oscuro es tu mejor momento para lanzar la promo.",
  },
  {
    titulo: "Ciudad y país",
    texto:
      "Un ranking ordenado de mayor a menor, con los escaneos de cada ciudad y su porcentaje sobre el total. Si tu zona es turística, lo vas a ver ahí.",
  },
  {
    titulo: "Dispositivo, sistema e idioma",
    texto:
      "Android, iOS, Windows o macOS, con el porcentaje de cada uno. Más el navegador y el idioma del teléfono: así sabés cómo te ven del otro lado.",
  },
  {
    titulo: "Qué producto lo generó",
    texto:
      "El cartel del mostrador, el sticker de la vidriera, la tarjeta o un QR dinámico suelto. Cada pieza con su propio número.",
  },
  {
    titulo: "En tiempo real",
    texto:
      "El dato entra en segundos. Escaneás vos para probar y ya lo ves reflejado en el panel, sin esperar al día siguiente.",
  },
];

/**
 * QUÉ HACÉS CON EL PANEL — la capa de arriba del dato crudo.
 *
 * `confirmado: false` NO se publica: el componente lo filtra. Es el mismo
 * criterio que `site.proof.locales` o `casos.autorizado`. Se pone en `true`
 * recién cuando la capacidad está verificada en my.flashtag.tech.
 */
export type CapacidadPanel = {
  titulo: string;
  texto: string;
  confirmado: boolean;
  /** Plan mínimo, cuando la capacidad no está en todos. */
  desde?: "Starter" | "Full";
};

/** Título de la franja de capacidades, en el bloque <Analitica />. */
export const capacidadesTitulo = "Y lo leés como te sirve";

/** Título de la tarjeta de `foco`, cuando el bloque está en un producto. */
export const focoTitulo = "Qué decidís con eso";

export const capacidadesPanel: CapacidadPanel[] = [
  {
    titulo: "Por día, por mes o por año",
    texto:
      "Cambiás la granularidad y comparás esta semana con la anterior, o este mes con el mismo mes del año pasado. En gráfico de líneas o de barras, como prefieras leerlo.",
    confirmado: true,
  },
  {
    titulo: "Las tres series, juntas o por separado",
    texto:
      "Prendés y apagás totales, únicos y visitas sobre el mismo gráfico. Ahí se ve si tenés mucha gente distinta o poca gente que escanea muchas veces.",
    confirmado: true,
  },
  {
    titulo: "Elegís el período",
    texto:
      "Un rango de fechas a medida: esta semana, el mes pasado, la temporada entera. El panel recalcula todo sobre lo que elegiste.",
    confirmado: true,
  },
  {
    titulo: "Exportás a CSV",
    texto:
      "Te llevás el dato a tu planilla para cruzarlo con tus ventas, armar tu propio reporte o pasárselo a tu agencia.",
    confirmado: true,
    desde: "Starter",
  },
  {
    titulo: "Reiniciás el contador",
    texto:
      "Arrancás una campaña nueva desde cero sin perder el cartel ni cambiar el QR dinámico: volvés el contador a cero y medís limpio.",
    confirmado: true,
  },
];

/**
 * PUENTE A /producto/pixeles — no la explicación.
 *
 * Este bloque sale en la home y en cada página de producto con analítica, así
 * que describir acá GA4, Meta y GTM significaba repetir en cinco URLs lo que
 * /producto/pixeles explica campo por campo: las dos páginas terminaban
 * compitiendo por la misma búsqueda. Acá va el titular y el link; el detalle
 * vive en `content/pixeles.ts` y en ningún otro lado.
 *
 * La división: /producto/metricas es LEER el dato, /producto/pixeles es
 * ACTIVARLO en tus campañas.
 */
export const integraciones = {
  titulo: "Y si querés, el dato sale de FlashTag",
  /** Mismo criterio que `Feature.desde`: el plan en el que se habilita. */
  desde: "Starter" as const,
  texto:
    "Pegás el ID de Google Analytics o de tu píxel de Meta y cada escaneo llega a las herramientas que ya usás. Ahí armás públicos de remarketing con quien pasó por tu local y comparás el cartel contra tus anuncios.",
  href: "/producto/pixeles",
  cta: "Ver cómo se conecta",
} as const;

/**
 * POR QUÉ MEDIR — el argumento que va antes de la lista de features.
 * Nadie paga por "analítica": pagan por dejar de decidir a ciegas.
 */
export const beneficiosIntro = {
  titular: "Qué cambia en tu negocio cuando medís",
  bajada:
    "Un cartel sin métricas es un volante: lo ponés y esperás. Con métricas sabés si funciona, cuándo funciona y qué conviene cambiar. Eso es lo que hacés distinto la semana que viene.",
};

export const beneficios = [
  {
    titulo: "Sabés a quién le estás hablando",
    texto:
      "Ciudad, horario, dispositivo e idioma de quien te escanea. Dejás de suponer quién es tu cliente y empezás a verlo.",
  },
  {
    titulo: "Sabés qué te trae gente y qué no",
    texto:
      "Cuál de tus carteles, QR dinámicos o campañas genera interacción real. Ahí decidís dónde poner la plata el mes que viene.",
  },
  {
    titulo: "Detectás dónde se te cae la gente",
    texto:
      "Si un QR dinámico tiene muchos escaneos y pocas visitas, algo falla entre el escaneo y el destino. El número te avisa antes de que lo notes vos.",
  },
  {
    titulo: "Medís el impacto de cada cambio",
    texto:
      "Moviste el cartel, cambiaste el destino, lanzaste una promo: comparás el antes y el después con el dato al lado, no de memoria.",
  },
  {
    titulo: "Sabés cuándo reforzar y cuándo aflojar",
    texto:
      "El mapa de calor te marca las horas que rinden y las que no. Ahí decidís turnos, stock y en qué momento lanzar la promo.",
  },
  {
    titulo: "Te ponés objetivos que se pueden cumplir",
    texto:
      "Con tu propio historial sabés qué es un buen mes para tu local. Dejás de compararte contra un número inventado.",
  },
];

/** Dónde se entra a ver todo esto. Baja la fricción de "¿será complicado?". */
export const dondeSeVe = {
  titulo: "Dónde lo mirás",
  items: [
    {
      titulo: "En Métricas",
      texto: "El panel de toda tu cuenta, con el total del período que elijas.",
    },
    {
      titulo: "En cada producto",
      texto: "Entrás a un cartel o a un QR dinámico y ves su detalle, solo el de esa pieza.",
    },
    {
      titulo: "Desde el celular",
      texto: "El mismo panel, sin instalar nada y sin pedirle nada a nadie.",
    },
  ],
};

/** El encuadre por feature: el mismo bloque, con el foco de cada producto. */
export type AnaliticaFeature = {
  titular: string;
  bajada: string;
  /** Tres decisiones concretas que se toman con ese dato. */
  foco: string[];
};

export const analiticaPorFeature: Record<string, AnaliticaFeature> = {
  "qr-dinamicos": {
    titular: "Cada QR dinámico te dice cuántos lo escanearon, cuándo y desde dónde",
    bajada:
      "Un QR dinámico de FlashTag no solo abre un link: registra cada escaneo. Cuántos fueron, cuántas personas distintas, a qué hora, desde qué ciudad y con qué teléfono. Y como el destino lo cambiás vos, podés comparar el antes y el después de cada cambio.",
    foco: [
      "El mismo QR dinámico en la vidriera y en el mostrador: cuál de los dos rinde",
      "Si cambiar el destino movió la aguja, con el número al lado",
      "Qué flyer, packaging o campaña trajo gente de verdad",
    ],
  },
  "link-pages": {
    titular: "Visitas, clics por botón y de dónde llegó cada uno",
    bajada:
      "Tu Link Page cuenta visitas, pero sobre todo cuenta clics: qué botón se toca y cuál no toca nadie. Si nadie aprieta «Reservar», no es que no quieran reservar — es que el botón está en el lugar equivocado.",
    foco: [
      "Qué botón se lleva los clics y cuál conviene sacar",
      "Qué canal trae más visitas: el cartel, la bio de Instagram o la vidriera",
      "A qué hora entra la gente a tu página",
    ],
  },
  ruleta: {
    titular: "Cuántos giran, a qué hora y qué premio se llevan",
    bajada:
      "La ruleta no es solo un juego: es una fuente de datos. Cada giro queda registrado con su premio y su horario, así ajustás los porcentajes de suerte con evidencia y no a ojo.",
    foco: [
      "Cuántos giros por día y en qué franja horaria",
      "Qué premio sale más y cuántos se canjean de verdad",
      "Qué QR dinámico o cartel alimenta la ruleta",
    ],
  },
  metricas: {
    titular: "Analítica completa de cada escaneo, en un solo panel",
    bajada:
      "Todo lo que pasa con tus productos, tus QR dinámicos, tus Link Pages, tu ruleta y tu programa de fidelidad, junto y en tiempo real. Un solo lugar para entender qué mueve tu local, sin abrir cinco pantallas.",
    foco: [
      "Qué producto genera más interacción y cuál conviene mover de lugar",
      "Qué horarios y qué días concentran los escaneos",
      "Cuántos clientes vuelven, giran la ruleta o entran al programa de fidelidad",
    ],
  },
};

/** El encuadre genérico, para la home y cualquier página sin feature. */
export const analitica = {
  eyebrow: "Analítica",
  titular: "Cada escaneo deja un dato. Y el dato es tuyo.",
  bajada:
    "No alcanza con que el QR dinámico funcione: necesitás saber si está funcionando. FlashTag mide cada escaneo, cada toque NFC y cada clic, y te lo muestra en un panel en tiempo real. Después lo conectás con tu píxel y tu analítica para cerrar el círculo con tus campañas.",
} as const;

export const analiticaPara = (slug: string): AnaliticaFeature | undefined =>
  analiticaPorFeature[slug];

/** Lo único publicable: nada sale al sitio sin estar confirmado en la app. */
export const capacidadesPublicadas = capacidadesPanel.filter((c) => c.confirmado);

/**
 * VISTA CONSOLIDADA — la sección de estadísticas de toda la cuenta, no la de
 * un producto suelto. Es el argumento que le importa a quien tiene varios
 * locales o varios clientes: no entrar uno por uno.
 */
export const consolidado = {
  etiqueta: "Vista general",
  titular: "Todo junto, en un solo panel",
  bajada:
    "No tenés que entrar producto por producto. Elegís el período y ves el total de tu cuenta: cuántos productos tenés activos, cuántos escaneos sumaron entre todos, cuántas personas distintas fueron y cuántas terminaron entrando. Después filtrás por lo que te interese mirar.",
  /** Los números son de un comercio ficticio: es una demo, no prueba social. */
  aviso: "Datos de ejemplo",
  periodoLabel: "Período analizado",
  periodo: "1 al 30 de septiembre",
  resumen: [
    { label: "Productos activos", valor: "12" },
    { label: "Escaneos", valor: "3.410" },
    { label: "Escaneos únicos", valor: "2.180" },
    { label: "Visitas", valor: "1.640" },
  ],
  filtros: [
    "Por producto o por QR dinámico",
    "Por sucursal",
    "Por sistema operativo",
    "Por país o ciudad",
  ],
} as const;

/**
 * LAS PREGUNTAS QUE CONTESTA — el panel traducido al idioma del comerciante.
 * Nadie entra al dashboard a "ver métricas": entra a resolver una duda.
 */
export const preguntasIntro = {
  etiqueta: "Para qué lo usan",
  titular: "Nadie entra al panel a mirar números. Entra a resolver una duda.",
  bajada:
    "Estas son las preguntas que un comercio se hace todas las semanas, y dónde está la respuesta.",
};

export const preguntasDelPanel = [
  {
    pregunta: "¿Me conviene abrir los domingos?",
    respuesta:
      "El mapa de calor te dice cuántos escaneos entran cada día y a qué hora. Si el domingo está en blanco, ya tenés la respuesta. Si está encendido a las 11, el problema es que abrís a las 13.",
  },
  {
    pregunta: "¿El cartel de la vidriera sirve o lo estoy desperdiciando?",
    respuesta:
      "Cada producto mide por separado. Si el del mostrador se lleva el 60% y el de la vidriera el 5%, no es que la vidriera no funcione: está mal puesto. Movelo y volvé a mirar en una semana.",
  },
  {
    pregunta: "¿La promo del martes movió algo?",
    respuesta:
      "Cambiás el destino del QR dinámico el lunes, comparás martes contra martes y el número te lo dice. Sin encuestas ni suposiciones: escaneos antes y escaneos después.",
  },
  {
    pregunta: "¿Cuánta gente nueva entra y cuánta ya me conocía?",
    respuesta:
      "Lo ves comparando los escaneos totales con los escaneos únicos. Si los totales crecen y los únicos no, no estás llegando a gente nueva: estás cansando a la de siempre.",
  },
  {
    pregunta: "¿Mis clientes son del barrio o vienen de afuera?",
    respuesta:
      "El ranking de ciudades te lo muestra ordenado. Cambia todo: si son del barrio, jugás a la recurrencia; si vienen de afuera, jugás a que te dejen la reseña antes de irse.",
  },
  {
    pregunta: "¿Qué le muestro a mi agencia o a mi socio?",
    respuesta:
      "El panel consolidado del período, con todos los productos juntos, o el CSV exportado si prefiere trabajarlo en su propia planilla.",
  },
];
