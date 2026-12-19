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

- `investigacion/hoja-de-reglas.md` entera
- Todo `aprendizaje/` (lo que le gustó y lo que no en videos anteriores)
- `motor/` (qué piezas hay y cómo se usan)
- `manual/narrador.md`
- Las skills `hyperframes` y `media-use`

## Pasos

1. **Voz.** Tomá el texto de `guion.md` sin marcas. Antes de generar, decile a Lazar cuántos caracteres gasta. Grabá toda la narración con la voz de `motor/voz.json`, un poco más rápida de lo normal y sin pausas largas, pidiendo los tiempos (en qué segundo empieza cada palabra). Si la voz no trae ese dato, sacalo del audio. Guardá audio y tiempos en la carpeta del video. Si la llamada falla, fijate si ya gastó créditos antes de reintentar.
2. **Animá con esa voz.** La cámara se mueve al ritmo de la voz: en cada frase viaja hacia lo que se está diciendo, casi sin cortes.
   - Alterná tomas lejanas y muy cercanas.
   - Llená la pantalla con el objeto importante.
   - Acercate despacio en las pausas.
   - Nunca atravieses paredes, personajes ni objetos.
   - Cambiá la luz a medida que avanza la historia.
   - El final se mete **adentro del mecanismo**: el reglamento abierto, la tabla, lo que veía el árbitro.
3. **Letras.** Por frase corta (2 a 5 palabras), blancas, gruesas, con borde negro, en la franja segura de abajo, con 1 o 2 palabras clave en amarillo. Nunca tapan una cara (detalle en `manual/animacion.md`).
3b. **CTA en pantalla.** Durante la línea `[[cta]]` va el texto de seguir de `publicacion.md` (ver `manual/cta.md`), dentro de la zona segura y lejos de los botones de abajo a la derecha.
4. **Sonido.** Las fuentes son `earshot make`, que fabrica cada efecto, y Openverse para lo que Earshot no logra, solo CC0: `api.openverse.org/v1/audio/?q=…&license=cc0` (sin `category`: con Freesound devuelve 0 resultados). Epidemic no se usa (decisión de Lazar, 2026-12-19). Un sonido por acción y música suave. Todo con licencia que permita videos que ganan plata. Decile a Lazar de dónde sale cada uno y **pedile permiso antes de bajarlo**. Anotá origen y licencia en `videos/NNN-*/creditos.md`.
5. **Borrador en baja calidad** (`pnpm run video:borrador`, 540×960). Antes de animar, leé `manual/animacion.md`: acción desde el cuadro 0, amague e impacto, nadie congelado, un gag por remate. Antes de mostrárselo, revisalo vos cuadro por cuadro (`pnpm exec hyperframes check` y `pnpm exec hyperframes snapshot --review`): cámara que atraviesa algo, letras sobre una cara, personajes cortados, tramos quietos de más de 4 segundos. Corregí y recién ahí mostráselo.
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
