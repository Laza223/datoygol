---
name: video
description: Paso 7 del procedimiento de Dato y Gol. Con el motor ya armado, graba la voz, anima la historia, pone letras y sonidos, muestra un borrador y exporta el video vertical.
argument-hint: "[número de video, ej. 001]"
disable-model-invocation: true
model: opus
---

# Paso 7: el video

Video a producir: $ARGUMENTS

## Antes de arrancar, comprobá que esté todo

- `motor/` con sus piezas (si no existe: primero `/personaje-y-motor`)
- `motor/voz.json` (si no existe: primero `/voz`)
- `videos/NNN-*/guion.md` aprobado y `videos/NNN-*/verificacion.md` con veredicto "listo"
- La variable `ELEVENLABS_API_KEY` existe (comprobalo sin mostrar su valor)

Si falta algo, frená y decile a Lazar qué paso correr. No lo improvises.

## Leé

- `manual/animacion.md` entero: **el estilo 3 manda** (marionetas 2D por capas, sin Three.js)
- `investigacion/rea/detras-del-balon-ronaldo/desarme.md`: la referencia medida
- `investigacion/hoja-de-reglas.md` entera
- Todo `aprendizaje/` (lo que le gustó y lo que no en videos anteriores)
- `motor/` (qué piezas hay y cómo se usan)
- `manual/narrador.md`
- Las skills `hyperframes` y `media-use`

## Pasos

1. **Voz.** Tomá el texto de `guion.md` sin marcas. Antes de generar, decile a Lazar cuántos caracteres gasta. Grabá toda la narración con la voz de `motor/voz.json`, un poco más rápida de lo normal y sin pausas largas, pidiendo los tiempos (en qué segundo empieza cada palabra). Si la voz no trae ese dato, sacalo del audio. Guardá audio y tiempos en la carpeta del video. Si la llamada falla, fijate si ya gastó créditos antes de reintentar.
2. **Escaleta.** Antes de animar, armá `videos/NNN-*/escaleta.json`: una fila por frase con escena, cámara, acción del personaje, gráfico y gag. Cada frase tiene su imagen literal y cada número dicho, su gráfico (`manual/animacion.md`, secciones 8 a 10).
2b. **Animá con esa voz** usando el kit del motor:
   - Cámara: quieta en las acciones en bucle, empuje lento en preguntas, golpe de zoom para reencuadrar y corte seco al empezar una frase. Algo cambia de encuadre cada 2,5–3 s.
   - La luz cuenta el tiempo de la historia (día, atardecer, noche).
   - El mecanismo de la trampa se muestra con un gráfico del kit: el reglamento abierto, la tabla, lo que veía el árbitro.
   - La última toma es la primera: el reel se repite solo.
3. **Subtítulos.** Arriba (y 320–500), letra por letra con la voz, con la palabra que suena en amarillo (detalle en `manual/animacion.md`, sección 7). Nunca sobre una cara.
3b. **CTA en pantalla.** Durante la línea `[[cta]]` va el texto de seguir de `publicacion.md` (ver `manual/cta.md`), dentro de la zona segura y lejos de los botones de abajo a la derecha.
4. **Sonido.** Las fuentes son `earshot make`, que fabrica cada efecto, y Openverse para lo que Earshot no logra, solo CC0: `api.openverse.org/v1/audio/?q=…&license=cc0` (sin `category`: con Freesound devuelve 0 resultados). Epidemic no se usa (decisión de Lazar, 2026-12-19). Un sonido por acción y música suave. Todo con licencia que permita videos que ganan plata. Decile a Lazar de dónde sale cada uno y **pedile permiso antes de bajarlo**. Anotá origen y licencia en `videos/NNN-*/creditos.md`.
5. **Borrador en baja calidad** (`pnpm run video:borrador`, 540×960). Antes de mostrárselo, revisalo vos cuadro por cuadro (`pnpm exec hyperframes check` y `pnpm exec hyperframes snapshot --review`) contra las listas de `manual/animacion.md`: la de micro-interacciones (sección 9) y la de lo que no puede pasar (sección 12). Poné cuadros tuyos al lado de los de la referencia (`investigacion/descargas/detras-del-balon/`). Corregí y recién ahí mostráselo.
6. **Lazar lo mira dos veces:** una poniendo atención a la imagen, otra solo escuchando. Pedile que anote en qué segundo pasa cada cosa y qué quiere ver. Corregí solo esas partes.
7. **Cuando diga que está listo,** exportá en vertical 1080×1920. Comprobá con `ffprobe` tamaño, que tenga audio y la duración, y mostrale ese resultado.
8. **Guardá el motor.** Lo que mejoraste (una pieza nueva, un movimiento de cámara) queda en `motor/` para el próximo video, donde solo deberían cambiar la historia, el lugar y los personajes.
9. Commit (el mp4 final no se versiona; decile dónde quedó).

## Para publicar (recordáselo al entregar)

- **Etiqueta de IA de Instagram activada.** Desde el 2/12/2026 Instagram deja de recomendar audio realista de IA sin etiqueta.
- Reels de prueba, si su cuenta los tiene.
- El mismo archivo sirve para YouTube Shorts y TikTok.
- Publica él. Vos no subís nada.

## Reglas

- Paquetes solo con pnpm. Donde una skill diga `npx hyperframes`, usá `pnpm exec hyperframes`.
- La clave de ElevenLabs no se muestra, no se escribe en archivos, no se commitea.
- No cambies el texto del guion para que te cierre la animación. Si una frase no se puede mostrar, avisale a Lazar.
- Si el resultado no llega al nivel de la referencia, decilo con cuadros al lado. No lo des por bueno.

## Cierre

Decile dónde está el video, qué no pudiste resolver y que el paso siguiente es `/aprender NNN`.
