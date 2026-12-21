---
name: personaje-y-motor
description: Paso 2 del procedimiento de Dato y Gol. Arma el motor del estilo 3 (marionetas 2D por capas): elenco, escenarios, kit de gráficos y subtítulos, y un piloto de 15 segundos comparado con la referencia.
disable-model-invocation: true
model: sonnet
---

# Paso 2: personaje y motor (estilo 3)

Vas a armar con Lazar el motor del **estilo 3**, paso a paso. **No avances al paso siguiente hasta que Lazar te dé luz verde.** Lazar no sabe diseñar: en cada paso mostrá cuadros, recomendá uno con el motivo en una línea y esperá su respuesta.

Vos dirigís (Sonnet). Lo que se construye lo hace el agente `constructor` (Opus): lanzalo con el pedido concreto de cada paso y revisá lo que devuelve antes de mostrarlo.

## Antes de empezar, leé

- `manual/animacion.md` entero: es el estilo 3 y manda. La sección 13 dice qué piezas tiene el motor.
- `investigacion/rea/detras-del-balon-ronaldo/desarme.md`: la referencia medida.
- Los cuadros de la referencia en `investigacion/descargas/detras-del-balon/` (`hojas/` cada 0,5 s y `tiras/` a 30 cuadros). Si no están, pedile a Lazar el reel otra vez.
- `manual/gusto.md`, todo `aprendizaje/` y `docs/decisiones.md` (Look y Estilo 3).
- La skill `hyperframes` (cargala antes de escribir cualquier escena).

## Ya está decidido (no lo vuelvas a preguntar)

- Sin narrador en pantalla: voz en off.
- Estilo 3: marionetas 2D por capas, todo SVG/HTML + GSAP, sin Three.js.
- Videos de 45 a 80 segundos (hasta 90 con 4 o más giros reales), 1080×1920 a 30 cuadros por segundo.

## Pasos

1. **La marioneta.** El constructor dibuja por código un jugador de marioneta (cabeza, torso, brazos y piernas en 2 partes, con bisagras), con sombreado suave y nuestra identidad (cachetes, ojos con brillo, contorno fino). Tres variantes de cara y proporciones, cada una con 4 estados (normal, risa, canchero, sorpresa) y vistas de frente y de espaldas. Mostralas al lado de cuadros de la referencia. Lazar elige una.
2. **El elenco y el escenario.** Con la variante elegida: 3 personajes distintos (piel, pelo, número, barba o anteojos) en el estadio por capas de día y de noche, y la banca. Mostrá cuadros con la cámara en dos encuadres (abierto y primer plano) para que se vea el paralaje.
3. **El kit.** Una prueba de 10 s con los subtítulos letra por letra con karaoke y cada gráfico del kit (panel, insignia, tablero, contador, botones, burbujas, corazón, sello DATO, objeto que cae), con los tiempos de la sección 8 de `manual/animacion.md`. Poné tiras de cuadros nuestras al lado de las tiras de la referencia.
4. **Piloto de 15 segundos.** El arranque de la próxima historia del procedimiento (si no hay guion aprobado, un texto provisorio desde la ficha del banco, y avisá que es provisorio), con voz provisoria y todo: acción desde el cuadro 0, un golpe de zoom, un gráfico, un objeto literal y la lista de micro-interacciones. Medí cuánto tarda en renderizar en borrador y en final.
5. **Comparación honesta.** Hoja lado a lado (`pnpm run motor:comparar`) con cuadros de la referencia. Decí qué ya llega, qué no y por qué. Corregí y mostrá el antes y el después. Mínimo 2 rondas antes de mostrárselo a Lazar.
6. **Lazar aprueba el motor.** Anotá en `docs/decisiones.md` lo que eligió, en `aprendizaje/000-motor-estilo3.md` qué le gustó, qué no y por qué, y actualizá `motor/README.md` con las piezas nuevas. Commit.

## Cómo mostrar opciones

- Solo cuadros que salieron del motor. Nunca un dibujo hecho a mano en el chat ni una descripción con palabras.
- Para sacar imágenes: `pnpm exec hyperframes snapshot <carpeta o archivo.html>`.
- Las hojas con cuadros de la referencia van en `comparacion-*.png` y no se commitean.

## Reglas

- Paquetes solo con pnpm. Donde la skill de HyperFrames diga `npx hyperframes`, usá `pnpm exec hyperframes`.
- Una dependencia nueva se le consulta a Lazar antes de instalarla, diciéndole para qué sirve.
- Tipografía: Baloo 2 (ExtraBold para subtítulos, Bold para gráficos), ya en `motor/estilo3/fuentes/` con su licencia. Otra tipografía se baja solo con permiso de Lazar (regla 8 de `CLAUDE.md`) y se anota en `motor/estilo3/fuentes/CREDITOS.md`.
- Todo determinista: el tiempo sale de HyperFrames y el azar de `motor/azar.js`.
- Personajes y carteles propios: no se copian los dibujos de la referencia ni de nadie; ni escudos ni marcas reales.
- Si Lazar pide un cambio, lo dice como habla ("quiero que tenga una gorra"). No le pidas términos técnicos.
- Antes de decir que algo está listo: `pnpm exec hyperframes check` sin errores y mirá vos los cuadros.

## Cierre

Decile en tres líneas qué quedó armado, qué no llega todavía a la referencia y que el paso siguiente es `/voz` (o `/historia`, si la voz ya está).
