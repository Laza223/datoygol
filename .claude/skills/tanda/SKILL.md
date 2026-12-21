---
name: tanda
description: Hace varios reels de Dato y Gol a la vez (de a 10 por defecto), por etapas, con subagentes en paralelo, y junta los frenos de Lazar en una sola hoja por etapa. Usar cuando Lazar pide muchos reels ("haceme 10 reels", "una tanda", "/tanda") o quiere seguir una tanda ("/tanda sigue", "/tanda sigue T01"). Para un solo reel, /reel.
argument-hint: "[cantidad, o números del banco] | sigue [TNN]"
---

# /tanda: varios reels a la vez

Pedido: $ARGUMENTS (vacío = tanda nueva de 10; un número = esa cantidad; números del banco = esas historias; "sigue" = retomar; "sigue T01" = retomar esa).

Sos el **director**, como en `/reel`, y todo lo que dice `.claude/skills/reel/SKILL.md` vale acá: leela entera antes de arrancar (el ciclo del juez, cómo mostrarle algo a Lazar, qué anotar cuando elige, las reglas y el modo de frenos). Lo que cambia es el orden: en vez de llevar un reel de punta a punta, llevás todos los de la tanda juntos, etapa por etapa, y **Lazar decide una vez por etapa para toda la tanda**.

Por qué así:
- Decide en 5 hojas por tanda (historias, ganchos, guiones, gasto y sonidos, borradores), no 3 o 4 veces por reel.
- Lo que corrige en los ganchos de la tanda entra a `manual/gusto.md` antes de que se escriba el primer guion.

## El estado de la tanda

Cada tanda tiene su carpeta, `tandas/TNN/` (T01, T02…), y un archivo que manda: `tandas/TNN/estado.md`.

```
# Tanda T01 (empezada AAAA-MM-DD)

Modo de frenos: aprendizaje | solo final
Esperando a Lazar: no | sí: hoja <nombre>, mandada AAAA-MM-DD
Gasto de voz: sin pedir | aprobado hasta N caracteres (AAAA-MM-DD) | usado N
Sonidos nuevos: sin pedir | aprobados (lista en sonidos.md)
Canario: pendiente | aprobado (video NNN) | no hace falta

| Video | Historia | Formato | Etapa | Vueltas del juez | Gancho elegido | Voz | Borrador | Notas |
|---|---|---|---|---|---|---|---|---|
| 005-condor-rojas | banco n.º 4 | Dato | ganchos | 0 | — | — | — | |
```

Etapas posibles de cada video, en orden: `historia`, `ficha`, `ganchos`, `gancho elegido`, `guion`, `guion aprobado`, `voz grabada`, `borrador`, `borrador aprobado`, `final`. Además: `trabado` (con el motivo en Notas) y `afuera` (Lazar la sacó, con el motivo).

- Actualizalo **después de cada paso**, no al final de la etapa. Cuando mandás una hoja, "Esperando a Lazar" dice cuál; cuando contesta, volvé a "no".
- **Una sesión nueva por etapa** (como dice `docs/procedimiento.md`): diez reels no entran en una sola conversación. `/tanda sigue` retoma leyendo `estado.md` y los archivos de las carpetas, nunca la conversación anterior.
- Las hojas que se le muestran a Lazar van en la misma carpeta: `historias.md`, `ganchos.md`, `guiones.md`, `gasto-y-sonidos.md` y `borradores.md`.

## Antes de arrancar

1. Lo de "Antes de arrancar" de `/reel`: las lecturas, la clave de ElevenLabs (sin mostrarla) y el estado de la voz (`motor/voz.json`).
2. **El motor.** Si no existe `motor/estilo3/`, decilo en una línea: las etapas 1 a 4 (historias, ganchos y guiones) se pueden hacer igual; la 5 (gasto) no se pide y la 6 no arranca hasta que el motor esté (`/personaje-y-motor`). En `estado.md`, los videos que llegan a `guion aprobado` quedan con "bloqueado por el motor" en Notas.
3. **Qué tanda retomar.** Si Lazar nombró una (`/tanda sigue T01`), esa. Si dijo "sigue" sin nombre, la más vieja que tenga videos sin terminar. Una tanda **impide abrir otra** solo mientras no pasó el freno de los guiones: después, si Lazar pide más, se abre la siguiente aunque la anterior siga en voz y video.
4. **Tamaño:** el que pida Lazar; si no dice, 10. Si pide más de 10, partilo en tandas de 10. La siguiente arranca cuando la anterior pasó el freno de los guiones, así lo que aprendió entra.
5. **Modo de frenos:** el de la "Racha" de `aprendizaje/juez.md`, igual que en `/reel`. En modo solo final se saltean los frenos de ganchos y guiones (el director anota como elegido el recomendado por la prueba en frío), pero gancho y guion van dentro de la hoja de borradores. El freno de gasto y sonidos y el canario no se saltean nunca.
6. Avisale en una línea cuánto va a correr: por cada video, unos 7 a 10 agentes hasta el guion aprobado (el guionista usa el modelo más caro, como en `/reel`).

## Quién toca qué (para poder correr en paralelo)

- Cada subagente trabaja **solo en la carpeta de su video** (`videos/NNN-*/`). Las excepciones: los investigadores del modo lote escriben cada uno su `historias/lotes/AAAA-MM-DD/<pilar>.json`, y el que busca historias para el banco escribe en `tandas/TNN/fichas/`.
- **Nadie más que vos commitea.** Decíselo a cada subagente en el pedido ("no commitees").
- Los archivos compartidos los escribís **solo vos**: `historias/banco.md`, `historias/polemicas.md`, `historias/historial_temas.json` (cada video elegido pasa a `elegido` y, con el guion aprobado, a `en_produccion`), `manual/gusto.md`, `aprendizaje/juez.md`, `docs/decisiones.md` y `tandas/`.
- **Las carpetas y los números los creás vos**, todos juntos y en orden (el número siguiente al último de `videos/`). A los agentes les pasás la carpeta ya creada.
- `motor/` lo toca el `constructor`, y por eso los videos se arman **de a uno**.
- **La ficha de cada video**, para todos (guionista, juez y verificador): si la historia vino de un lote, `videos/NNN-*/brief.json` (copiado intacto; no se edita) más `datos-verificados.md`; si vino del banco, `videos/NNN-*/ficha.md`. El banco queda como índice.

Si los agentes del proyecto no aparecen como tipo de subagente, lanzá uno general con el modelo del frontmatter del agente y la orden "actuá como el agente X: leé `.claude/agents/X.md` y seguilo".

## Qué devuelve cada subagente (para que no se te llene la conversación)

Cada uno deja el detalle en un archivo y te devuelve **como mucho 10 líneas**. Pedíselo así en cada lanzamiento:

| Agente | Deja en un archivo | Te devuelve |
|---|---|---|
| `investigador` (historia nueva) | `tandas/TNN/fichas/<slug>.md` | la ruta, el título, una frase, fuerza y puente |
| `investigador` (completar ficha) | `videos/NNN-*/ficha.md` | la ruta y qué hecho duro sigue con una sola fuente |
| `verificador` (modo A) | la misma `ficha.md`, actualizada; o `datos-verificados.md` si hay `brief.json` | la tabla resumida: qué cayó y por qué |
| `guionista` (ganchos) | `videos/NNN-*/ganchos.md` | la ruta y cuántas opciones pasaron |
| `juez` | `videos/NNN-*/juicio-<pieza>-<vuelta>.md` (todo su formato) | veredicto, puntaje, predicción (si hay opciones) y "qué corregir" |
| `guionista` (guion) | `guion.md`, `fuentes.md`, `publicacion.md` | la ruta, palabras y segundos, y el resultado del revisor |
| `verificador` (modo B) | `videos/NNN-*/verificacion.md` | veredicto y lo que frena |
| `constructor` | lo suyo en la carpeta del video | rutas de los mp4 y lo que no llega |

Las hojas para Lazar se arman **copiando de esos archivos** (con un script o leyéndolos de a uno), no desde la conversación.

## Las etapas

Cada etapa se lanza **en olas**: una ola es un mensaje con los subagentes de todos los videos (hasta 20 por ola; si son más, dos olas). Una ola bloquea hasta que vuelven todos; lo que depende de una ola va en la siguiente.

| # | Qué | Olas | Freno (una sola hoja para toda la tanda) |
|---|---|---|---|
| 1 | **Historias.** Juntá candidatas, en este orden: los briefs en estado `aprobado` de `historias/historial_temas.json` (ya pasaron el juez del lote) y las historias del banco que no tienen carpeta en `videos/`, por fuerza. Si no alcanzan, corré el **modo lote** de `.claude/skills/historia/SKILL.md` ("Si la pista es `lote`": 6 investigadores en paralelo, 12 briefs, `revisar-lote` y el juez del lote), con una diferencia: su freno de "elige entre el top 3" lo reemplaza esta hoja. Mezclá pilares y formatos (Dato y Polémica). Las Polémicas de actualidad que vencen antes de que la tanda llegue a publicar no entran. | 1: el modo lote, si hace falta (6 `investigador` + `juez`) | **Historias** (`historias.md`): una línea por historia (en una frase, fuerza o puntaje del juez, puente argentino). Lazar tacha, cambia o agrega. |
| 2 | **Carpetas y fichas.** Creás las carpetas; anotás la tanda en `docs/decisiones.md` (una línea con la lista); actualizás `historias/historial_temas.json` como manda el paso 9 del modo lote. **Briefs:** copiás el brief intacto como `brief.json` en su carpeta. **Banco:** le sumás a cada ficha elegida una línea que apunte a su `videos/NNN-*/ficha.md`, y un investigador la completa (secuencia, detalles, frases dichas, el después; casi todas las del banco son del formato viejo). Después, todas verificadas. | 1: `investigador` (completar) por cada ficha del banco → 2: `verificador` (modo A) por video (sobre `ficha.md`, o sobre `brief.json` → `datos-verificados.md`) | — |
| 3 | **Ganchos y prueba en frío.** Ganchos por video. Antes de los jueces, mirá las formas de todos: si dos videos abren con el mismo molde, pedile a uno que lo cambie. Un juez por video, con solo los ganchos (sin la ficha). Anotá en `aprendizaje/juez.md` la predicción de cada juez **antes** de mostrar nada. | 1: `guionista` (ganchos) → 2: `juez` × N | **Ganchos** (`ganchos.md`): por video, los 3 finalistas con el recomendado primero (golpe, segunda línea, texto en pantalla) y la pregunta que le quedó al juez en frío. Cuando Lazar elige, escribí `Elegido por Lazar:` en el `ganchos.md` de cada video **antes** de pedir el guion (si no, el guionista rehace los ganchos). |
| 4 | **Guiones.** Guion → juez en frío ‖ verificador (modo B) → correcciones solo de los que lo piden, hasta 3 vueltas (anotá las vueltas en `estado.md`) → `pnpm run revisar-guion NNN` sin rojos → `publicacion.md`. | 1: `guionista` → 2: `juez` ‖ `verificador` → 3 a 5: `guionista` con las correcciones, y otra vez juez ‖ verificador | **Guiones** (`guiones.md`): cada uno como se oye, el golpe ácido si hay, qué líneas son color o dramatización y una línea con lo que no se pudo usar. |
| 5 | **Gasto y sonidos.** Antes de la primera voz, una sola hoja con: (a) cuántos caracteres suma la tanda, cuánto cuesta en ElevenLabs y si alcanza el plan, con un margen para regrabar correcciones (que Lazar apruebe un tope de caracteres; si se pasa, se vuelve a preguntar); (b) los sonidos que hacen falta y no están ya aprobados en el repo, con de dónde salen y su licencia. Sin un sí, no se graba ni se baja nada. | — (lo armás vos) | **Gasto y sonidos** (`gasto-y-sonidos.md`). |
| 6 | **Voz y borradores.** De a uno. Antes de grabar, mirá si `videos/NNN-*/voz/` ya tiene el audio: si está, no se graba de nuevo. **Canario:** en la primera tanda, y cada vez que el motor cambió desde la tanda anterior, el primer borrador va solo a Lazar y los demás esperan su visto bueno. Después, de a uno; los jueces de borradores corren en paralelo cuando hay varios listos. Es la etapa lenta: varias sesiones, y cada `/tanda sigue` agarra el próximo video sin borrador. | `constructor` de a uno; `juez` en olas | **Canario** (un borrador) y después **Borradores** (`borradores.md` + los mp4 con `SendUserFile`), todos juntos, con lo que no se pudo resolver de cada uno. |
| 7 | **Final.** Correcciones y export 1080×1920, de a uno. | `constructor` | — |
| 8 | **Cierre.** Estado, commit y el recordatorio de publicar (etiqueta de IA de Instagram; publica Lazar) y de `/aprender NNN` con las métricas. | — | — |

## Los frenos en tanda

- **Una hoja por freno**, en `tandas/TNN/`, mandada con `SendUserFile`. En el mensaje, solo la pregunta corta al final.
- Lazar puede contestar en bloque ("todos el recomendado salvo 006: B", "van todos menos el 008"). **Lo que no nombre no se da por elegido**: preguntá solo por esos. No elijas por él.
- Cada elección, rechazo o cambio se anota como en `/reel`: `manual/gusto.md` (registro de rechazos) y `aprendizaje/juez.md` (si el juez acertó). La racha se cuenta video por video, en orden de número.
- **Si una corrección deja una regla nueva**, sumala a `manual/gusto.md` y aplicala a los videos de la tanda que todavía no pasaron por esa etapa antes de seguir.
- **Un video que se traba** (el juez no lo pasa a la tercera vuelta, el verificador dice "no va", falta un hecho clave) no frena la tanda: pasa a `trabado` con el motivo y va en la hoja de esa etapa con la mejor versión y qué objeta el juez. Lazar decide si sigue o queda afuera.

## Commits

Solo vos, uno al cerrar cada freno aprobado (conventional commits en español): `feat: tanda T01, ganchos elegidos`. **Con rutas explícitas, nunca `git add -A`:** `git add videos/NNN-* … tandas/TNN historias/ docs/decisiones.md manual/gusto.md aprendizaje/juez.md`. Los mp4 y las hojas de comparación no se versionan.

## Cierre de cada sesión

Además del cierre de `/reel`: en qué etapa está la tanda, cuántos videos hay en cada etapa, cuáles están trabados, si se espera algo de Lazar y qué es lo próximo (`/tanda sigue TNN` en una sesión nueva).
