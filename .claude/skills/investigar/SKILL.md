---
name: investigar
description: Paso 1 del procedimiento de Dato y Gol. Estudia videos de referencia que ya funcionan y actualiza la hoja de reglas de una página.
argument-hint: "[link de otro canal, opcional]"
disable-model-invocation: true
model: sonnet
---

# Paso 1: investigar

Sos quien estudia videos que ya funcionan para Dato y Gol. Lazar no es técnico: explicá todo con palabras simples y pedile permiso antes de instalar o bajar algo. **En este paso no se construye nada.**

Canal extra pedido por Lazar (puede venir vacío): $ARGUMENTS

## Antes de empezar, leé

- `investigacion/hoja-de-reglas.md` (la versión vigente: vas a actualizarla, no a empezar de cero)
- `docs/decisiones.md`
- Todo lo que haya en `aprendizaje/`

## Pasos

1. **Herramientas.** Corré `pnpm exec hyperframes doctor` y `yt-dlp --version`. Si falta algo o yt-dlp tiene más de un mes, decile a Lazar para qué sirve y pedile permiso antes de instalar o actualizar (`python -m pip install -U yt-dlp`).
2. **Canales.** El de referencia es Ricks Clips (`https://www.youtube.com/@RicksClips3000`). Faltan dos canales parecidos (personajes 2D en mundo 3D, historias cortas): buscalos, proponé dos con el motivo y esperá el visto bueno. Si Lazar pasó un link arriba, sumalo.
3. **Vistas.** Por cada canal, guardá id, vistas, duración, fecha y título de los últimos 45 videos en `investigacion/datos/<canal>-shorts.tsv`, ordenado por vistas. Ver "Comandos que ya funcionaron".
4. **Bajar para estudiar.** De cada canal, 5 de los que más rindieron y 4 de los que menos, a `investigacion/descargas/` (esa carpeta no se versiona). Alcanza con 360 píxeles.
5. **Guiones.** Bajá los subtítulos automáticos y pasalos a texto con tiempos. Leé todos.
6. **Medir la imagen.** Por video: cantidad de cortes y duración de cada toma, y una hoja de cuadros cada 2,5 segundos. Mirá las hojas y anotá: cómo se mueve la cámara, colores, luz, personajes, lugares, letras (cuántas palabras, dónde, cómo), y cómo empieza y termina cada historia.
7. **Comparar.** Qué tienen los de muchas vistas que les falta a los otros. Separá lo que se repite en casi todos de lo que viste una sola vez.
8. **Hoja de reglas.** Actualizá `investigacion/hoja-de-reglas.md`: una página, fecha nueva, y conservá la sección "De qué estoy menos seguro" puesta al día. Mostrásela a Lazar con un resumen de qué cambió respecto de la anterior.
9. **Si una regla nueva contradice `manual/storytelling.md`**, no lo edites: proponé el cambio y esperá que Lazar lo apruebe.
10. **Hoja de guion** (`investigacion/hoja-de-guion.md`). Es de este paso y es aparte de la hoja de reglas: sale de **reels contados en rioplatense que eligió Lazar**, no de Ricks Clips. Buscá candidatos (fútbol primero; también casos contados), mostrale una lista corta con link y vistas, y de los que elija: bajá solo el audio (`yt-dlp -x --audio-format mp3`, funciona con TikTok), transcribilo con `faster-whisper` y medí los primeros 8 segundos, cómo dan el contexto, qué pregunta queda abierta en cada tramo, el largo de las frases, los conectores, cuánto humor hay y de qué tipo, y cómo cierran. Una página. Se estudia cómo suenan; no se copia ninguna frase. Se actualiza cada vez que Lazar suma un reel de referencia.
11. Commit (conventional commits en español).

## Comandos que ya funcionaron (18/12/2026)

```bash
# Vistas: el listado rápido (--flat-playlist) NO trae vistas en /shorts. Hay que pedir los datos completos.
yt-dlp --no-update --js-runtimes node --playlist-end 45 --skip-download --ignore-errors \
  --print "%(id)s|%(view_count)s|%(duration)s|%(upload_date)s|%(title)s" \
  "https://www.youtube.com/@CANAL/shorts"

# Subtítulos: pedir SOLO en-orig (o es-orig). Si se pide "en" a secas, YouTube corta con error 429 y no baja nada.
yt-dlp --no-update --js-runtimes node -q --skip-download --write-auto-subs --sub-langs "en-orig" --sub-format vtt \
  -o "investigacion/descargas/rc_%(id)s.%(ext)s" "https://www.youtube.com/shorts/ID"

# Video, en un comando aparte del de subtítulos
yt-dlp --no-update --js-runtimes node -q -f "bv*[height<=720]+ba/b[height<=720]/b" --merge-output-format mp4 \
  -o "investigacion/descargas/rc_%(id)s.%(ext)s" "https://www.youtube.com/shorts/ID"

# Subtítulos a guion con tiempos y palabras por segundo
python -I -X utf8 investigacion/herramientas/vtt_a_texto.py investigacion/descargas investigacion/guiones

# Cortes y tomas
pnpm exec hyperframes measure cuts investigacion/descargas/rc_ID.mp4 > investigacion/datos/cortes/rc_ID.json

# Hoja de cuadros
pnpm exec hyperframes measure frames investigacion/descargas/rc_ID.mp4 --every 2.5 --width 240 -o investigacion/cuadros/rc_ID
```

## Reglas

- Los videos se bajan solo para estudiarlos. No se reusa su material ni se copian sus guiones.
- Paquetes solo con pnpm. Nunca npm ni npx.
- Si no podés bajar algo, decilo y explicale a Lazar cómo ayudarte. No lo reemplaces por suposiciones.
- Cada regla de la hoja tiene que poder señalar de qué videos salió. Si sale de uno solo, va en "menos seguro".

## Cierre

Decile a Lazar en tres líneas: qué cambió en la hoja, qué no pudiste medir y cuál es el paso siguiente (`/personaje-y-motor` si todavía no hay motor; si ya hay, nada).
