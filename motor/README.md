# El motor de Dato y Gol

> **Desde el 2026-12-20 manda el estilo 3** (marionetas 2D por capas, sin Three.js): `manual/animacion.md`. Sus piezas van en `motor/estilo3/` y todavía no están armadas (paso 2, `/personaje-y-motor`). Todo lo de abajo es el motor 3D de los estilos 1 y 2: queda **archivado** como referencia. Ya está la tipografía de los subtítulos: `fuentes/baloo2/` (ver `fuentes/CREDITOS.md`). Del estilo 3 se reusan `azar.js`, las herramientas de voz (`voz:tiempos`), de armado (`video:armar`) y de render (`video:borrador`, `video:final`).

Piezas de código que arman cada video: el lugar, los personajes, la cámara, la luz y las letras.
Cada video usa las mismas piezas; solo cambian la historia, el lugar y el elenco.

Todo se mueve con el reloj de HyperFrames (el segundo `t` que pide cada cuadro). No hay animaciones
sueltas ni azar sin semilla: el mismo cuadro sale siempre igual, aunque se dibuje fuera de orden.

## Estilo 2 (liviano y expresivo) — desde 2026-12-19

Manda `manual/animacion.md`. Las piezas nuevas (el piloto completo está en `pruebas/piloto-gol/`):

| Archivo | Qué hace | Cómo se usa |
|---|---|---|
| `nucleo.js` → `crearMotorLiviano` | Render directo al canvas, sin sombras reales ni revelado. Dibuja el 3D a la escala del modo (540x960 en borrador). `aPantalla(punto)` pasa un punto 3D a píxeles 1080x1920 para pegarle efectos 2D. | `crearMotorLiviano({ canvas })` → `escena`, `camara`, `ponerCamara`, `dibujar(t, camaraEn)`, `aPantalla` |
| `plano.js` | Materiales planos: `plano()` (MeshBasic con niebla), `dosTonos()` (luz/sombra fija tipo dibujo animado), `contorno()` (borde negro), `ovalo()` (sombra plana en el piso), `SOL` y `bordeDesdeSol(camara)`. | Ver el archivo. |
| `lugar/cancha.js` | Escenario base liviano: cielo en degradé de atardecer, niebla de color, sol, nubes, cerros y palmeras recortados, pasto pintado con líneas, arco con red que se infla, carteles y tribunas con hinchada que salta. | `crearCanchaLiviana(escena)` → `arco.golpe(k, z, y)`, `actualizar(t, camara)`. Arco en x = 0, cancha hacia +x. |
| `personaje.js` (agregado) | Nadie quieto (respira, se balancea, saltito si `habla`), aplastar/estirar, `giro`/`alzar`/`desliz` en 3D sin redibujar, borde de luz cálida, caras `desorbitados` y `roja`. Poses: `poseCorrida`, `posePatada` (amague → zapatazo → seguimiento), `poseEstirada` (el arquero que se tira). `punto(x, y)` da un punto del dibujo en el mundo. | `p.ponerBorde(bordeDesdeSol(camara))` en cada cuadro. |
| `pelota.js` | `crearPelota3D({ plana: true })`: dos tonos y sombra plana; `ubicar(pos, giro)`. | |
| `2d/comic.js` | Historieta encima del 3D, en la línea de tiempo: `destello`, `impacto`, `sacudon`, `lineasVelocidad`, `lineasFoco`, `polvo`; desde el reel #2 también `lluvia` (papelitos o billetes), `icono` (corazón, hic, ?, !, estrella), `marcoTele` (tele genérica con EN VIVO, sin marcas) y `estela` (líneas de velocidad quietas + huellas de frenada: "venía fuerte"). | Ver el encabezado del archivo. |
| `personaje.js` (reel #2) | Traje `faja` (banda en diagonal), caras `llanto`, `guiño`, `borracho`; extras `habano` y `panza` (pelota abajo de la camiseta); `manos()` da dónde están las manos en el mundo. Brazos: `brazos[0]` es el de la izquierda de pantalla; 0 abajo, π/2 horizontal, π arriba; las manos van detrás del torso y la cabeza (nada "mano en el pecho"). | Poses probadas en `videos/002-river-boca-titulos/video/escena.js`. |
| `2d/dibujos.js` | Utilería dibujada en canvas: copas genéricas (`sud`/`cla`/`lib`, con telaraña), balanza, podio, pedestal, marcador de lamparitas, mesa de prensa con micrófonos genéricos, globos, ecografía, botella, cheque (con `dorso`), cajón, retrato con moño negro, pañuelo, vela, alambrado, almanaque, araña, árbol (con curita), auto (chocado). Sin escudos ni logos reales. | Se usan a través de `utileria.js`. |
| `utileria.js` | `crearUtileria(tipo, opciones)` pone un dibujo de `dibujos.js` como cartón 3D con sombra plana y borde de luz; `sostener(cosa, personaje, camara, { mano })` la pega a una mano; `crearBalanza()` arma la balanza que se inclina (`angulo` > 0 baja el platillo derecho). | Ver el encabezado del archivo. |
| `letras.js` → `montarSubtitulos` | Subtítulos por frase en la franja de abajo (centro 1.380–1.520 px, ancho 120–780), palabras clave en amarillo con rebote. | Frases en el HTML con `data-desde/data-hasta` y `data-t` por palabra. |

Render: `pnpm run video:borrador <carpeta>` (540x960, 30 fps) y `pnpm run video:final <carpeta>` (1080x1920, 30 fps). Aceptan `--start/--end`, `--browser-gpu`, `--workers`, `-o`. Ver `herramientas/render.mjs`.

## Las piezas

| Archivo | Qué hace | Cómo se usa |
|---|---|---|
| `lugar/estadio.js` | Estadio caribeño de los 90 (genérico): cancha con franjas y desgaste, pista, tres tribunas de cemento gastado (manchas, óxido, pintura saltada, rincones oscuros) con butacas de plástico (algunas faltan o están descoloridas) y hinchada que se mueve, marcador de lamparitas, seis torres de luz que se prenden de a una (con halo y haz), carteles inventados, palmeras, cerros con casitas y el mar. | `crearEstadio({ local, visita, huecos })` → `grupo`, `marcador.poner(2, 1)`, `actualizar(t, { focos, noche })`, `obstaculos`. Todos sus materiales llevan borde iluminado; `noche` (0 a 1) oscurece lo que queda lejos de la cancha. |
| `lugar/calle.js` | Cancha argentina de noche vista desde la calle: pasto, paredón bajo con alambrado y visera, escalones de la popular, muro de afuera con "PROHIBIDO ESTACIONAR" y pintura saltada, vereda, cordón, asfalto, farol de sodio y una torre de luz. | `crearCalle()` → `grupo`, `escalon(i, x)` (dónde pararse en la popular), `luces.farol`, `luces.torre`, `obstaculos` |
| `lugar/auto.js` | Sedán viejo genérico (sin marca ni logo) con baúl hueco de verdad y tapa que se abre y se cierra; bajo oscuro como la sombra de abajo de un auto. | `crearSedan({ color })` → `grupo`, `tapa(k)`, `baul` (punto del piso del baúl), `obstaculos` |
| `lugar/interior.js` | Interiores: sala sin techo con ventana a la noche, cama, mesita, velador, lámpara verde de escritorio, almanaque con un día marcado, hacha, mesa de conferencia con micrófonos sin marca, fondo de prensa, escritorio, sillón de cuero, cartel, sello, copa genérica y el **reglamento**: un libro abierto pintado por código (regla, sello "x2" y un plan que se dibuja de a un paso). | `crearSala({...})`, `crearCama`, `crearReglamento()` → `pintar(sello, plan)`, etc. |
| `lugar/texturas.js` | Texturas pintadas por código (pasto, cemento gastado, carteles, red, corteza, hojas, chapa, nubes de dibujo, halo de los focos). | Las usa el estadio. |
| `personaje.js` | Los "cabezones": personajes planos con contorno negro grueso, cabeza grande, camiseta con mangas, short, medias con raya y botines. Vistas `frente`, `perfil`, `espalda`; caras `normal`, `sorpresa`, `sudor`, `furia`, `duda`, `risa`. Camiseta `traje` (saco y corbata) y `mangaLarga`; extras `capucha` (verdugo), `bufanda`, `termometro`, `taza`. En vista de frente o de espaldas acepta `piernas` (para patear de espaldas). Pelos: rulos, rapado, afro, vincha; piluso, bigote, bandera. `atlasHinchada()` dibuja 96 hinchas distintos (gestos: risa, grito, "o", bronca, dientes, cara de nada; anteojos, bigote, barba, bufanda, manos a la cabeza). El trazo "tiembla" 12 veces por segundo como dibujo a mano. | `crearPersonaje({ camiseta, short, medias, piel, pelo, ... })` → `objeto`, `actualizar(t, estado, camara, tinte)`. Para cambios de cara con "toma" (se encoge, cambia, rebota): `estadoEn(t, claves)`. |
| `pelota.js` | La pelota 3D de gajos (con contorno) y la **narradora**: plana, con cara (`seca`, `ceja`, `harta`) y una curita. | `crearPelota3D()`, `crearNarradora()` |
| `camara.js` | La cámara como la mueve un camarógrafo: **un movimiento por toma** (`fija`, `dolly`, `grua`, `paneo`, `sigue`), arranque y frenado suaves con peso, lente fijo (sin zoom que se mete), flota apenas como un steadicam. Para ir a otro lado o ver algo de cerca, se corta. Revisa obstáculos y que ninguna toma pase los `LIMITES` medidos en Ricks Clips (velocidad, aceleración, giro y cuánto cambia el encuadre). | `crearRecorrido(tomas)` → `en(t)`, `verificar(obstaculos)`, `fisica()`; `distanciaPara(alto, fraccion, fov)` para encuadrar |
| `luz.js` | Cielo (degradé, sol, estrellas) con nubes de dibujo como cartones lejanos, sol con sombras, luz ambiente, niebla y luces de estadio. Dos perillas: `hora` (0 atardecer, 0.5 crepúsculo, 1 noche) y `focos` (0 a 1). | `crearLuz(escena, { torres })` → `aplicar({ hora, focos, foco, radioSombra })` |
| `nucleo.js` | El renderizador y el "revelado": brillo en las luces, desenfoque de movimiento de cámara, desenfoque de fondo en planos cortos, color, viñeta y grano. Conecta la escena con HyperFrames. | `crearMotor({ canvas })`, `montar(clave, async () => dibujarEn)` |
| `letras.js` | Una palabra a la vez: blanca, muy gruesa, borde negro, un poco debajo del centro (dentro de la zona segura de Reels). | Palabras en el HTML con `data-desde`/`data-hasta`; `montarLetras(tl, contenedor)` |
| `azar.js` | Azar con semilla y ruido suave. | Lo usan todas las piezas. |
| `lib/` | Three.js 0.187.0 y GSAP 3.15.1 copiados de `node_modules`. | Se cargan con un `importmap` (ver abajo). |

## Cómo se arma un video o una prueba

1. La carpeta del video tiene su `index.html` (la composición de HyperFrames) y su `escena.js` (elenco, tomas de cámara, luz en el tiempo). Ejemplo completo: `pruebas/escena-01/`. En un video de verdad (`videos/NNN-*/video/`) el `index.html` no se escribe a mano: lo arma `pnpm run video:armar NNN` desde los tiempos de la voz, con letras, textos y sonidos (ver `videos/001-barbados/`).
2. HyperFrames solo sirve archivos de adentro de la carpeta del proyecto. Por eso el motor se **copia** adentro de cada video:
   `node motor/herramientas/copiar-motor.mjs <carpeta-del-video>`
   (cada video queda con la versión del motor con la que se hizo).
3. Revisar: `pnpm exec hyperframes check <carpeta>` y `pnpm exec hyperframes snapshot <carpeta> --at 1,4,9`.
4. Borrador: `pnpm exec hyperframes render <carpeta> --quality draft -o <carpeta>/../renders/x.mp4`.
5. Comparar con la referencia: `node motor/herramientas/comparar.mjs plan.json salida.png` (arma la hoja "lo nuestro | la referencia"; con `secuencia` arma tiras de cuadros seguidos para comparar el ritmo de cámara).

Fuera de HyperFrames, la escena también abre en un navegador común: `index.html?t=4.4` dibuja ese segundo.

## Por qué Three se carga con `importmap`

El lint de HyperFrames lee los scripts locales que importa la escena y marca `requestAnimationFrame` y
`setTimeout` aunque estén dentro de Three.js y no se usen (Three los trae para su propio bucle, que acá
no corre). La forma limpia: la escena importa `"three"` por nombre y un `importmap` dice dónde está.
El lint solo sigue rutas relativas (`./algo.js`), así que lee **nuestro** código (que sí tiene que
estar limpio) y no el de Three. No hay que renombrar ni minificar nada.

```html
<script type="importmap">{ "imports": { "three": "./motor/lib/three.module.js" } }</script>
```

## Reglas de las piezas

- Nada de `requestAnimationFrame`, `setTimeout`, `Date.now()` ni `Math.random()`: todo sale de `t` y de `azar.js`.
- Los personajes son propios: cabeza "bocha" con cachetes, ojos grandes con brillo, camiseta con mangas y botines. No se copian los de Ricks Clips (cabeza blanca redonda, cuerpo de píldora, piernas de palito).
- Nada se baja de internet: texturas, personajes y carteles se pintan por código. Los nombres de los carteles son inventados.
- La cámara no atraviesa nada: `camara.verificar()` avisa en la consola si algún cuadro toca una tribuna, un arco, una torre o una palmera.

## Tiempos de render (PC de Lazar)

Ver `pruebas/escena-01/NOTAS.md`.
