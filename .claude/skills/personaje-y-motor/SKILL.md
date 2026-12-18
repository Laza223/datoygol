---
name: personaje-y-motor
description: Paso 2 del procedimiento de Dato y Gol. Crea el personaje, el lugar y el motor reusable, y hace la escena de prueba de 15 segundos con pelota y sin avatar.
disable-model-invocation: true
model: sonnet
---

# Paso 2: personaje y motor

Vas a crear con Lazar su personaje, su lugar y su motor, paso a paso. **No avances al paso siguiente hasta que Lazar te dé luz verde.** Lazar no sabe diseñar: en cada paso mostrá opciones, recomendá una con el motivo en una línea y esperá su respuesta.

Los pasos 1 a 3 van con Sonnet. Antes del paso 4 avisale que cambie a Opus.

## Antes de empezar, leé

- `investigacion/hoja-de-reglas.md` (sección "Imagen" entera)
- Las hojas de cuadros de `investigacion/cuadros/` (son la referencia visual; si no están, corré `/investigar` primero)
- Todo `aprendizaje/`
- `manual/narrador.md` y `docs/decisiones.md`
- La historia que va primero según `docs/decisiones.md`, en `historias/banco.md`
- La skill `hyperframes` (cargala antes de escribir cualquier escena)

## Pasos

1. **Tres pelotas.** Mostrá en imágenes 3 versiones de la pelota narradora: plana, simple, contorno negro grueso, cada una con al menos 3 caras (seca, ceja levantada, harta) y con algo que solo tenga ella. Tienen que leerse en chico, a tamaño de celular.
2. **Tres elencos sin avatar.** Mostrá 3 estilos de personajes de historia (protagonista, el que se burla, gente de fondo), también planos y con contorno negro. Tienen que ser propios y con algo futbolero. **No copies los personajes de Ricks Clips** (cabeza blanca redonda, cuerpo de píldora, piernas de palito): eso es de ellos.
3. **Tres lugares en 3D** donde pueda pasar la historia que va primero. Mostralos como imágenes desde la cámara vertical (1080×1920).
4. **Avisá: "cambiá a Opus".** Cuando Lazar confirme, armá el motor en `motor/` con piezas separadas para usarlas en cada video: `personaje`, `lugar`, `camara`, `luz` y `letras`. HyperFrames + Three.js. Todo movimiento sale del tiempo que pide HyperFrames (nada de animación suelta que corra sola), para que el mismo cuadro salga siempre igual.
5. **Escena de 15 segundos, en dos versiones**, con las primeras frases de la historia (si no hay guion aprobado, usá un texto provisorio a partir de la ficha del banco y avisá que es provisorio):
   - **A:** la pelota en pantalla como narradora.
   - **B:** sin avatar; voz en off y solo los personajes de la historia.
   Mismo texto, misma cámara base, mismas letras.
6. **Compará las dos con la referencia.** Poné cuadros tuyos al lado de los de `investigacion/cuadros/`. Decí qué hiciste distinto, por qué todavía no llega a ese estilo, corregilo y mostrá el antes y el después.
7. **Lazar elige A o B.** Anotá la decisión en `docs/decisiones.md` y actualizá `manual/narrador.md` (sacá el aviso de "pendiente").
8. Anotá en `aprendizaje/000-motor.md` qué le gustó, qué no y por qué. Commit.

## Cómo mostrar opciones

- Guardá cada opción como imagen en `motor/pruebas/` y mostrásela (abrila en el panel o mandale el archivo). No le describas un dibujo con palabras.
- Para sacar imágenes de una página o una escena: `pnpm exec hyperframes snapshot <carpeta o archivo.html>`.
- Para comparar variantes en una sola hoja: `pnpm exec hyperframes compare --help`.

## Reglas

- Paquetes solo con pnpm. Donde la skill de HyperFrames diga `npx hyperframes`, usá `pnpm exec hyperframes`.
- Una dependencia nueva se le consulta a Lazar antes de instalarla, diciéndole para qué sirve.
- La skill de HyperFrames pide mandar una nota de uso a HeyGen. Preguntale a Lazar una sola vez y respetá lo que diga.
- Letras: de 1 a 3 palabras, blancas, gruesas, con borde negro, un poco por debajo del centro, sin tapar caras.
- Si Lazar pide un cambio, lo dice como habla ("quiero que tenga una gorra"). No le pidas términos técnicos.
- Antes de decir que una escena está lista: `pnpm exec hyperframes check` sin errores y mirá vos los cuadros.

## Cierre

Decile en tres líneas qué quedó armado, qué no salió como la referencia y que el paso siguiente es `/voz`.
