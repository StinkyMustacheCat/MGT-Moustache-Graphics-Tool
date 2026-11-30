# MGT Transition Contract v1 — intercambio visual A/B

Este contrato pertenece al **motor MGT**, no a la interfaz ni a un modelo de proyecto anfitrión. Cada aplicación debe implementar su propia integración. El motor recibe los fotogramas visuales A (saliente) y B (entrante) que el anfitrión ya sabe renderizar y devuelve un PNG de transición por cada fotograma solicitado. No necesita que A/B sean archivos de vídeo: pueden proceder de vídeos, imágenes, composiciones u otros renderizables. No mezcla audio.

## Identidad y compatibilidad

- Un documento de transición `.mgt.json` exige `kind:"transition"`, `contractVersion:1` e `id` estable. No se deduce el tipo del nombre, la extensión ni la presencia de dos entradas.
- Una composición nueva puede declarar `kind:"composition"`; las composiciones antiguas sin `kind` siguen siendo composiciones. Importar una transición por `/api/asset/v2/import` o una composición por `/api/transition/v1/import` produce error explícito.
- Un `.mgtproj` sigue siendo **una composición completa**. Los proyectos nuevos guardan `kind:"composition"`; los anteriores sin el campo se aceptan. El contrato de assets v2 conserva sus endpoints y campos; sus respuestas incluyen ahora `kind:"composition"` de forma aditiva.
- Las transiciones no se colocan en la línea de tiempo interna de MGT, no tienen preview interactiva en su editor y no se exportan como MOV por la API de assets. Se invocan mediante el contrato por fotograma descrito aquí. El menú «Copiar prompt» ofrece un prompt separado para generarlas.

## Manifiesto de transición

Véase [`../examples/transiciones/crossfade.mgt.json`](../examples/transiciones/crossfade.mgt.json) en el código fuente, o `../ejemplos/transiciones/crossfade.mgt.json` en el motor distribuido. El esquema está en `../motor/schemas/mgt-transition-v1.schema.json` (o `../motor/schemas/` en el motor distribuido). Campos superiores admitidos: `kind`, `contractVersion`, `id`, `version`, `name`, `seed`, `recommended`, `duration`, `output`, `parameters`, `html`, `css`, `render`, `metadata`.

`duration:{"min":0.2,"max":4,"adaptation":"stretch"}` expresa segundos permitidos; `recommended.duration` debe estar dentro del rango. El anfitrión elige una cantidad entera `frames` a uno de los FPS 15/24/30/60. `ctx.progress` avanza exactamente de 0 a 1, incluso si se cambia la duración; `ctx.authoredTime=ctx.progress×recommended.duration`. `ctx.time=frame/fps` y `ctx.duration=frames/fps` representan tiempo físico de salida. Una transición que quiera estirarse debe basar su fase en `ctx.progress` o `ctx.authoredTime`, no en un reloj externo.

`output` es obligatorio y, en v1, solo admite `{"alpha":"straight","colorSpace":"srgb-bt709-sdr"}`. El anfitrión negocia ancho, alto y FPS para cada perfil; ambos lados deben estar previamente escalados y convertidos a ese tamaño y a **PNG RGBA de 8 bits**. Dimensiones pares, mínimo 16×16, máximo 4096 por lado y 8.294.400 píxeles. El píxel es cuadrado (`pixelAspectRatio=1:1`) y preflight devuelve la relación de aspecto de visualización como fracción reducida (`displayAspectRatio`). El motor procesa en Chromium con lienzo sRGB y devuelve PNG con alfa straight; no hay HDR ni gestión de color avanzada. El anfitrión es responsable de convertir fuentes con otro espacio de color y de mantener el alfa al componer o codificar.

La v1 admite HTML, CSS, SVG inline y Canvas 2D, sin recursos embebidos/externos, 3D, subtítulos, paradas o audio. Los parámetros editables son `text`, `number`, `color`, `boolean`, `select` y `font`, validados por las reglas MGT existentes. `render` es síncrono y recibe `ctx.root`, `ctx.inputA`, `ctx.inputB`, `ctx.params`, `ctx.width`, `ctx.height`, `ctx.frame`, `ctx.fps`, `ctx.time`, `ctx.duration`, `ctx.progress`, `ctx.authoredTime`, `ctx.recommendedDuration`, `ctx.cutOffsetFrames`, `ctx.cutOffsetSeconds`, `ctx.seed` y `ctx.random(index)`. A/B son imágenes decodificadas listas para `drawImage`. El código debe reconstruir cada fotograma sin depender del orden de llamadas. El importador rechaza patrones evidentes de relojes, red, interacción y animaciones CSS autónomas; **no puede demostrar** que JavaScript arbitrario sea determinista.

## Tiempo y handles alrededor del corte

La posición `cutFrame` es el primer fotograma del clip entrante en la línea de tiempo del anfitrión. Para `N=frames`, `preFrames=ceil(N/2)` y `postFrames=N-preFrames`. El fotograma de salida `i` (0..N−1) ocupa la posición `cutFrame-preFrames+i`, y su `offset=i-preFrames` respecto al corte. Ejemplo: N=30, corte=120 ⇒ salida 105..134, offsets −15..14.

El anfitrión debe entregar **ambas** imágenes A/B para cada `i`, correspondientes a esa misma posición de línea de tiempo, incluso cuando una de ellas cae fuera del tramo normalmente visible del clip. Eso requiere handles: A después de su salida y B antes de su entrada. El anfitrión aplica sus propias reglas de velocidad, fuente, efectos y búsqueda para obtenerlas. MGT no adivina ni repite fotogramas faltantes. `available.A/B.firstOffset` y `lastOffset` son declaraciones de cobertura; preflight rechaza rangos insuficientes. La petición de fotograma verifica que A y B realmente estén presentes, tengan el tamaño/pixel format correcto y que `offset` coincida con el índice. La cobertura declarada no prueba por sí sola que el anfitrión eligió el contenido correcto de cada origen.

Si el corte ocurre demasiado pronto para el rango solicitado (`cutFrame<preFrames`), preflight falla. Si un extremo carece de handles, el anfitrión puede elegir otra duración o ubicación **antes** de invocar MGT; no hay relleno silencioso. El audio del corte permanece en el mezclador/transición de audio del anfitrión.

## API local

El servidor escucha solo en loopback. Todas las llamadas POST usan `Origin: <url-local>`, `X-Motion-Token: <token de GET /api/info>` y `Content-Type: application/json`. Las respuestas de error son JSON `{ "error": "..." }`. No se permite acceso externo ni URLs arbitrarias como entrada. Por ahora, máximo cuatro transiciones importadas y una solicitud de fotograma activa por sesión; no envíes renders paralelos de la misma sesión. Libera las sesiones al terminar; se podan tras una hora inactiva.

1. `GET /api/transition/v1/capabilities` devuelve versión de motor, `transitionContracts:[1]`, perfiles, FPS, formato A/B, salida, color, alfa y límites. Es independiente de `/api/asset/v2/capabilities`.
2. `POST /api/transition/v1/import` con `{ "document": <manifiesto de transición> }` devuelve 201 y un `transitionId` **temporal**, además de identidad, parámetros, rango de duración y salida. Conserva el JSON original en el proyecto anfitrión y reimpórtalo en otra sesión.
3. `POST /api/transition/v1/preflight` con configuración y cobertura devuelve 200, parámetros normalizados, metadatos de salida, `requiredOffsets`, ubicación temporal y `fingerprint`. No inicia Chromium ni valida fotogramas aún. [`../examples/transiciones/preflight.json`](../examples/transiciones/preflight.json) muestra el cuerpo.
4. `POST /api/transition/v1/frame` con los mismos campos de preflight más `frameIndex`, `offset` e `inputs:{"A":"<PNG base64>","B":"<PNG base64>"}` devuelve 200 `image/png`, con `X-MGT-Frame-Index`, `X-MGT-Cut-Offset` y `X-MGT-Transition-Fingerprint`. A/B pueden generarse por el anfitrión justo antes de cada solicitud; no se guardan como vídeos. [`../examples/transiciones/frame.json`](../examples/transiciones/frame.json) muestra el cuerpo. El tamaño máximo del cuerpo es 70 MiB y cada PNG comprimido no puede superar 24 MiB.
5. `POST /api/transition/v1/release` con `{ "transitionId":"..." }` cierra el renderizador de la sesión. Si hay un fotograma en curso devuelve 409. `POST /api/shutdown` también cierra las transiciones inactivas.

Campos de preflight: `transitionId`, `profile` (`preview`/`final`), `fps`, `width`, `height`, `frames`, `cutFrame`, `available:{A:{firstOffset,lastOffset},B:{firstOffset,lastOffset}}`, `params`. `frames` debe equivaler a una duración dentro de `duration.min..max`. Ambos perfiles usan la **misma fórmula de tiempo y el mismo render(ctx)**. Preview puede pedir menos resolución, pero debe conservar FPS, `frames`, `cutFrame`, cobertura y parámetros si se compara con final. El anfitrión vuelve a renderizar A/B a la resolución elegida para cada perfil. El resultado será temporalmente equivalente; distinta resolución puede alterar rasterización y no se promete igualdad binaria entre tamaños diferentes.

`fingerprint` incluye documento, versión del motor, perfil, tamaño, FPS, cantidad de fotogramas, corte y parámetros. **No incluye los píxeles A/B recibidos después**: la caché del anfitrión debe combinar esta huella con identidades/revisiones de ambas fuentes y sus efectos, o con hashes de los fotogramas. Cambiar el JSON exige reimportar y descartar la caché previa.

## Reproducción, exportación y errores

Preview, seek y exportación llaman al mismo endpoint `frame`; el índice puede llegar en cualquier orden. El anfitrión coloca cada PNG en `cutFrame-preFrames+i` y codifica/compone con su motor. La salida PNG es un fotograma completo del tamaño solicitado; el anfitrión decide cómo usar su alfa sobre otras pistas. La v1 no entrega MOV autónomo ni audio, y no implementa todavía transiciones con más de dos entradas, efectos del anfitrión dentro de `render(ctx)` ni librerías web externas.

Se rechazan con mensajes explícitos el tipo/versión equivocado, duración o FPS fuera de rango, dimensiones incompatibles, parámetros inválidos, handles insuficientes, `offset` incorrecto, A o B ausente, PNG incorrecto o un `render` que falla. Preflight solo verifica estructura y cobertura declarada; un PNG dañado puede fallar durante `frame`. No se sustituyen errores de final por resultados de preview.

## Prueba mínima

La prueba `tests/transition.integration.cjs` del repositorio importa una composición antigua y una transición distinta, comprueba que no se crucen contratos, provoca un error de handles, genera A rojo y B azul, solicita último/primer/medio en orden no secuencial, compara dos solicitudes iguales y compara preview/final al mismo tamaño, además de verificar el color del primer, último y fotograma intermedio.
