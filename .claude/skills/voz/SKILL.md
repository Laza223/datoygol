---
name: voz
description: Paso 3 del procedimiento de Dato y Gol. Conecta ElevenLabs y arma una página para que Lazar escuche voces y elija la del narrador.
disable-model-invocation: true
model: sonnet
---

# Paso 3: la voz

Elegir bien la voz es de lo más importante del video. No hay apuro: si ninguna convence, se piden otras.

## Antes de empezar, leé

- `manual/narrador.md` (cómo habla el narrador: seco, corto, rioplatense)
- `docs/decisiones.md`
- La documentación vigente de ElevenLabs para cada endpoint que uses (buscala; no los escribas de memoria)

## Pasos

1. **La clave.** Fijate si existe la variable `ELEVENLABS_API_KEY` **sin mostrar su valor** (por ejemplo, en PowerShell: `if ($env:ELEVENLABS_API_KEY) { 'ok' } else { 'falta' }`).
   - Si falta, explicale a Lazar: entrar a ElevenLabs → Eleven API → claves de API → crear una. Después, que él mismo corra esto en PowerShell con su clave en lugar del ejemplo, y que cierre y vuelva a abrir Claude:
     ```powershell
     [Environment]::SetEnvironmentVariable('ELEVENLABS_API_KEY', 'PEGA_ACA_TU_CLAVE', 'User')
     ```
   - **Nunca** le pidas que pegue la clave en el chat. Nunca la muestres ni la escribas en un archivo.
2. **El plan.** Recordale que el plan Free no permite uso comercial; hace falta Starter o más. Lo contrata él.
3. **Candidatas.** Juntá de 6 a 8 voces en español:
   - de la biblioteca de ElevenLabs, filtrando por acento argentino o rioplatense si existe el filtro, y descartando las que cobran tarifa extra;
   - 2 o 3 diseñadas con Voice Design a partir de la descripción de `manual/narrador.md`.
4. **Antes de generar audio**, decile cuántos caracteres vas a gastar en total y esperá su visto bueno.
5. **Mismo texto para todas.** Usá un párrafo del guion aprobado si hay; si no, el ejemplo de `manual/storytelling.md`. Generá un audio por voz en `voces/`, con nombres `voz-1.mp3`, `voz-2.mp3`… sin el nombre de la voz, para que elija de oído.
6. **Página para escuchar.** Armá `voces/index.html` con un reproductor por voz y abrísela. Guardá aparte `voces/_clave.json` con qué número es cada voz (solo ids, nada secreto).
7. **Elige Lazar.** Si ninguna le gusta, pedile qué no le gustó (muy locutor, muy lenta, acento raro) y traé otras.
8. **Guardar.** Escribí `motor/voz.json` con el id de la voz, el modelo y los ajustes. Medí cuántas palabras por segundo dice esa voz a ritmo un poco más rápido de lo normal y anotalo ahí (`palabras_por_segundo`): lo usan `/guion` y `/video`.
9. Commit (sin los mp3: `voces/*.mp3` no se versiona).

## Reglas

- Todo video con voz de ElevenLabs se publica con la etiqueta de IA de Instagram activada. Recordáselo al cerrar.
- Evitá voces que actúan emoción. El narrador es seco: la gracia está en las palabras.
- Si un endpoint devuelve error, no reintentes a ciegas: fijate primero si el intento anterior ya gastó créditos.

## Cierre

Decile qué voz quedó, cuántas palabras por segundo dice y que el paso siguiente es `/historia` o `/guion`.
