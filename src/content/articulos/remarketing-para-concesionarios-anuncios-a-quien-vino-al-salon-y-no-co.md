Sábado a la mañana en una agencia de usados. Entra una pareja, da dos vueltas alrededor de un sedán, pregunta el kilometraje, se lleva una tarjeta de cartón del vendedor y dice "lo charlamos y te avisamos".

No avisan nunca.

Esa escena es de las más comunes del rubro, y casi siempre termina igual: la tarjeta queda en la guantera de otro auto y el vendedor no tiene cómo volver a escribirles. Lo que sigue es un caso hipotético, armado de punta a punta, para mostrar cómo una agencia de autos podría volver a cruzarse con esa pareja en Instagram la semana siguiente, sin pedirle el teléfono a nadie. Si tenés un concesionario, una agencia de usados o un taller, te va a sonar: es una de las piezas del armado que proponemos en [FlashTag para automotriz](/para/automotriz).

## ¿Cómo le muestro anuncios a la gente que vino al concesionario y no compró?

La respuesta corta: necesitás que esa gente deje una huella digital mientras está en el salón, y que esa huella llegue a Meta o a Google. Un QR escaneado es justamente eso. Si el QR tiene conectado tu píxel de Meta, cada escaneo cuenta como una visita más, y con esas visitas armás un público de remarketing.

Eso hace la función de [píxeles de Google y Meta](/producto/pixeles): pegás el ID de tu Meta Pixel o de tu tag de Google Analytics 4 una vez, y tus [QR dinámicos](/producto/qr-dinamicos), tus Link Pages y la ruleta empiezan a avisarles a esas plataformas. El cliente no nota nada. Escanea, mira lo que tiene que mirar y se va, la magia ocurre por detrás.

## El antes: anuncios para toda la zona

Pensá en esta agencia imaginaria. Invierte en Instagram todos los meses, con anuncios segmentados por barrio y edad. Llegan consultas, sí, pero el dueño no sabe si el que entró el sábado vio algún anuncio, ni si le conviene seguir pagando por mostrarle autos a gente que nunca pisó el salón.

En realidad tiene dos problemas. Le habla a mucha gente que no está buscando auto. Y no le vuelve a hablar a la que sí estuvo ahí, mirando una unidad concreta, que ya mostró un interés bastante claro.

## ¿Qué se instala en el salón?

Acá va mi opinión: el QR no va en el mostrador, va en el auto en formato de sticker o con uno de nuestros colgantes para autos. El mostrador es donde el cliente ya decidió hablar con alguien. El tablero es donde está curioseando solo, con el celular en la mano, y donde le resulta natural escanear. También sirve para una exhibición o evento.

Entonces, en esta agencia:

- Un [cartel de 14 × 14](https://shop.flashtag.tech/collections/carteles) en el tablero de cada unidad exhibida, que lleva a una Link Page con fotos, datos y el botón de WhatsApp.
- Un [sticker en la vidriera](https://shop.flashtag.tech/collections/stickers) para el que pasa un domingo con la agencia cerrada y mira de afuera.
- Una [FlashCard](/producto/flashcard) por vendedor, en lugar de la tarjeta de cartón. Ahora se puede armar una tarjeta madre de la empresa y una para cada vendedor, todas con la misma marca. La guía de [cómo armar tu FlashCard](https://ayuda.flashtag.tech/flashcard/crear-tu-flashcard) te lleva paso a paso.

La página a la que apunta cada cartel se arma con [Link Pages](/producto/link-pages); si nunca hiciste una, empezá por [cómo crear tu Link Page](https://ayuda.flashtag.tech/link-pages/crear-tu-link-page). Y cuando el auto se vende, no tirás el cartel: le cambiás el destino desde la app y lo pasás a la unidad que entró. Lo impreso queda igual. Está explicado en [cómo cambiar a dónde lleva un QR sin reimprimirlo](https://ayuda.flashtag.tech/carteles-y-qr/cambiar-destino).

## ¿Qué se configura en la app?

Una sola vez. Entrás a **Anuncios y medición**, en el menú. En **Conectá tus cuentas** cargás lo que uses. Con uno solo ya alcanza.
![Anuncios y medición en el panel de FlashTag: GA4, Meta Pixel y Tag Manager](/app/pixeles.webp)
Si tu agencia ya anuncia en Instagram, yo arrancaría por el Meta Pixel y nada más. Lo sacás de Meta Business Suite, en el Administrador de eventos: en la configuración del Pixel aparece el ID, que son solo números. Lo pegás en **Meta Pixel**, tocás **Guardar** y tiene que pasar a **Conectado**. Si dice **Revisar el ID**, copiaste algo de más o de menos: copialo de nuevo.

Si además usás Google Analytics 4, el ID de medición empieza con `G-` y está en Administrar, dentro de Flujos de datos. Ya se puede cargar también el Pixel de TikTok y tu Google Tag Manager; este último, junto con el seguimiento de los clics, se activa en el editor de cada Link Page.

¿Te maneja los anuncios un sobrino, una agencia o un freelance? Pasale la guía de [cómo mostrarle anuncios a los que escanearon tus carteles](https://ayuda.flashtag.tech/anuncios/conectar-pixel-y-analytics) y que lo haga él.

Antes de darlo por terminado, verificá. En Meta abrís Administrador de eventos → Probar eventos y escaneás uno de tus carteles. En Google Analytics, Informes → Tiempo real. Si aparece el escaneo, está andando.

## El público: "Escanearon mis carteles"

Con el píxel conectado, falta decirle a Meta a quién mostrarle. En el Administrador de anuncios: Públicos → Crear público → Público personalizado → Sitio web. Elegís tu Pixel, "Personas que visitaron páginas web específicas", con la URL que contiene `my.flashtag.tech`, y 90 días. Ponele un nombre que entiendas dentro de tres meses.

Un detalle que conviene saber antes de frustrarse: Meta necesita al menos 100 personas en un público para mostrarle anuncios. Una agencia de usados no junta eso en un fin de semana. Dejá que los carteles trabajen unos días tranquilos y no armes la campaña el mismo lunes.

Después el público se actualiza solo con cada escaneo.

## ¿Qué cambia en la práctica?

La pareja del sábado escaneó el cartel del sedán para ver la ficha técnica del vehículo. Ese escaneo entró a Meta. Días después, scrolleando Instagram, le aparece un anuncio de la agencia: el mismo tipo de auto, la financiación, el WhatsApp del vendedor.

Puede que vuelvan, puede que no. Lo que cambia es a quién le estás hablando: en vez de pagar por mostrarle autos a todo el barrio, le hablás a gente que ya estuvo parada frente a uno de tus autos. Si el presupuesto es corto, ese es el primer público donde lo pondría.

Hay dos usos más que valen la pena. Uno es armar un público parecido a tus escaneos, cerca de la agencia, para salir a buscar gente nueva con algo más de puntería que "hombres de 30 a 55 del barrio". El otro es excluir al que ya compró: si alguien retiró su unidad, no tiene sentido seguir mostrándole el mismo sedán, así que lo sacás de tus campañas para gente nueva.

## ¿Cómo se mide si sirvió?

Acá hay que ser honesto con el rubro: el auto se vende en el salón, con una firma, una seña y un apretón de manos, no en una tienda online. El píxel registra escaneos, visitas y clics, no la venta del auto.

Lo que sí podés hacer es mirar varias cosas juntas. En la app tenés las [métricas de escaneos](/producto/metricas): cuántas veces, cuándo y desde dónde escanearon cada cartel; está en [cómo ver cuántas veces escanearon tus QR](https://ayuda.flashtag.tech/metricas/estadisticas-de-escaneos). Así sabés qué unidades despiertan más curiosidad. En Google Analytics ves los escaneos al lado del tráfico de tus anuncios, en el mismo panel, y comparás el cartel del tablero contra lo que pusiste en Instagram. Y en el panel de Meta ves cómo le fue a la campaña dirigida a "Escanearon mis carteles".

Lo demás lo completa el vendedor, preguntando algo tan simple como "¿cómo nos conociste?". Si querés ordenar qué números mirar cada semana sin ahogarte, hay una nota sobre [las métricas que conviene revisar en un comercio local](/blog/5-metricas-comercio-local).

## ¿Cómo lo replico en mi agencia?

Si tuviera que hacerlo mañana, iría en este orden:

1. Conectá el Meta Pixel en **Anuncios y medición** y verificalo con Probar eventos. Hoy mismo.
2. Poné carteles en los autos que más consultas generan, no en todos de entrada. Que lleven a una Link Page con fotos y WhatsApp.
3. Armá el público "Escanearon mis carteles" y esperá a que junte gente.
4. Recién ahí, lanzá un anuncio chico solo para ese público y compará contra lo que venías haciendo.

Si además querés que el test drive y el service se reserven sin llamadas, sumá [reservas online](/producto/reservas), con recordatorio por mail. Para ver todo el armado del rubro junto (reseñas en la entrega, FlashCard, turnos del taller) volvé a la página de [concesionarios, usados y talleres](/para/automotriz), y si querés más ideas para sacarle jugo a cada QR, leé [cómo usar QR dinámicos para vender más](/blog/qr-dinamicos-para-vender-mas).

Los píxeles están disponibles desde el plan Starter; lo que incluye cada plan lo ves en [precios](/precios).
