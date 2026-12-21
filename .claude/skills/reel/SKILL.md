---
name: reel
description: Hace un reel de Dato y Gol de punta a punta, solo, y frena únicamente donde decide el gusto de Lazar. Usar cuando Lazar pide un reel o un video ("haceme un reel de X", "el próximo video", "/reel"). Orquesta los pasos con subagentes y un juez con su gusto.
argument-hint: "[historia, tema o número del banco, opcional]"
---

# /reel: un reel de punta a punta

Para varios reels a la vez está `/tanda` (`.claude/skills/tanda/SKILL.md`): usa este mismo flujo, por etapas y con los frenos juntos.

Pedido: $ARGUMENTS (puede venir vacío o como mensaje normal: "haceme un reel de Barbados").

Vos sos el **director**: no escribís ganchos ni guiones, no animás. Lanzás subagentes (`.claude/agents/`), pasás todo por el **juez** y le mostrás a Lazar **solo lo que pasó el juez**. Los subagentes no pueden hablar con Lazar: los frenos son tuyos.

## Antes de arrancar

1. Leé `CLAUDE.md`, `docs/decisiones.md`, `manual/gusto.md` y `aprendizaje/juez.md`.
2. Comprobá, sin mostrar el valor, si existe `ELEVENLABS_API_KEY`. Si no está, avisale a Lazar **al principio** y avanzá con todo lo que no la necesita.
3. Mirá qué hay hecho: `motor/` (¿está el motor del estilo 3, `motor/estilo3/`? el 3D es del estilo 2 y está archivado), `motor/voz.json` (¿hay voz?) y `videos/` (¿hay una carpeta empezada para esta historia?). Retomá donde quedó; no rehagas lo que ya está aprobado.

## El formato

Antes de arrancar, decidí si es **Dato** o **Polémica** (`manual/formatos.md`), según el pedido o la ficha del banco. Pasale el formato a cada agente: cambia el molde, la duración, el CTA y la vara del juez. En las Polémicas de actualidad, el verificador usa el carril rápido y chequea que el tema siga vigente.

## El modo de frenos

Leé el final de `aprendizaje/juez.md`:
- **Modo aprendizaje** (por defecto): frenos en el gancho, en el guion y en el borrador.
- **Modo solo final**: se activa cuando el juez acertó lo que eligió Lazar en 3 reels seguidos. Ahí el único freno es el borrador final. Igual le mostrás el gancho y el guion elegidos dentro del mensaje del borrador.

## El flujo

Lo que está en la misma fila corre **en paralelo**: lanzá esos subagentes en un solo mensaje.

| # | Qué | Quién (agente) | Freno |
|---|---|---|---|
| 0 | Solo la primera vez: motor del estilo 3 (`/personaje-y-motor`) / casting de voz | `constructor` / sesión con la skill `voz` | Una vez: el motor y la voz |
| 1 | Elegir la historia y crear la carpeta del video | `investigador` (o el modo lote, ver abajo) | Solo si Lazar no nombró una historia: elige él |
| 2 | Ganchos ‖ verificar los datos de la ficha | `guionista` ‖ `verificador` (modo A) | — |
| 3 | Prueba en frío y juicio de los ganchos; de ahí salen los 3 finalistas | `juez` (recibe **solo** los ganchos, sin la ficha) | **Gancho:** Lazar elige entre 3 |
| 4 | Guion entero, con el tono puesto (y el golpe ácido, si salió uno) | `guionista` | — |
| 5 | Leer en frío y juzgar el guion ‖ verificarlo | `juez` ‖ `verificador` (modo B) | — |
| 6 | Correcciones del juez y del verificador, `pnpm run revisar-guion NNN` sin rojos y `publicacion.md` | `guionista` | **Guion:** Lazar lo lee como se oye y lo aprueba o pide cambios |
| 7 | Voz + video borrador (necesita la clave) | `constructor` | — |
| 8 | Juzgar el borrador | `juez` | **Borrador:** Lazar lo mira |
| 9 | Correcciones y export 1080×1920 | `constructor` | — |
| 10 | Anotar todo y commit | vos | — |

### Paso 1 cuando Lazar no nombró una historia (Dato)

1. Ofrecele los briefs `aprobado` de `historias/historial_temas.json` y las historias del banco que no se hicieron.
2. Si entre las dos cosas hay menos de 3, corré antes el **modo lote** de `.claude/skills/historia/SKILL.md` (sección "Si la pista es `lote`"). Lo corrés vos: un subagente no puede lanzar a otros.
3. Si eligió un brief, la carpeta lleva `brief.json` y de ahí en adelante esa es la ficha (guionista, verificador y juez ya lo saben).

### El ciclo del juez (pasos 3, 5, 6 y 8)

1. Lanzá al `juez` con la pieza y qué tipo de pieza es (gancho, guion o borrador). **Pasale la pieza pelada:** pelada quiere decir sin contexto, no sin marcas. El juez la lee en frío antes de abrir la ficha, así que no le cuentes de qué va la historia ni cuál es tu favorita. El guion va con sus marcas (`[[dato]]`, `[[color]]`, `[[drama]]`, `[[dardo]]`): para leerlo como se oye, el juez corre `pnpm run revisar-guion NNN --limpio`. Para los ganchos, pegale en el mensaje solo el golpe, la segunda línea y el texto en pantalla de cada uno. Un juez nuevo por vuelta: el que ya leyó la historia no puede leer en frío.
2. Si dice **corregir** o **no va**, volvé a lanzar al autor (`guionista` o `constructor`) con lo que pidió el juez, textual.
3. **Hasta 3 vueltas.** Si a la tercera no pasa, no lo escondas: mostrale a Lazar la mejor versión, qué objeta el juez y preguntale.
4. Cuando hay opciones (ganchos), anotá en `aprendizaje/juez.md` cuál predijo el juez **antes** de mostrárselas a Lazar.
5. **Ganchos:** vos (el director) copiás en `videos/NNN-*/ganchos.md` lo que dijo el juez en frío de cada uno (qué entendió, qué pregunta le quedó, si seguiría mirando) y marcás ahí los 3 finalistas. El guionista no los elige: los elige la prueba en frío.

### Cómo mostrarle algo a Lazar

- Corto y al final del mensaje. El contexto va dentro de la pregunta.
- Ganchos: los 3 finalistas con tu recomendado primero (golpe, segunda línea, primer cuadro, texto en pantalla) y la pregunta que le quedó al juez en frío, sin la palanca técnica salvo que la pida.
- Guion: el texto como se oye, sin marcas. Decile si tiene un golpe ácido y cuál es, y qué líneas son dramatización. **No le des chistes para elegir.** Aparte, una línea por dato que no se pudo usar.
- Borrador: el mp4 (con `SendUserFile`) y qué no se pudo resolver.
- **Imágenes: solo cuadros que salieron del motor.** Nunca dibujos hechos a mano.

### Cada vez que Lazar rechaza, cambia o elige

0. Si eligió un gancho, escribí `Elegido por Lazar:` con el gancho en `videos/NNN-*/ganchos.md` antes de pedir el guion (si no, el guionista rehace los ganchos).
1. Anotá en `manual/gusto.md` → "Registro de rechazos": qué se le mostró, qué dijo, por qué y qué regla deja. Si deja una regla nueva, sumala a la lista correspondiente.
2. Anotá en `aprendizaje/juez.md` si el juez acertó o no.
3. Si no da el porqué, preguntáselo en una línea; si no quiere, anotá "no lo dijo".

## Reglas (las de CLAUDE.md, más estas)

- Cada agente usa su modelo fijo. No lances uno con un modelo más caro.
- Antes de gastar plata (ElevenLabs, créditos) o de bajar un sonido, música o tipografía, preguntale a Lazar.
- Antes de instalar una dependencia, preguntale.
- La clave de ElevenLabs no se muestra ni se escribe en ningún lado.
- Al entregar el video final, recordale lo de publicar: la etiqueta de IA de Instagram activada y que publica él.
- Commit al final de cada freno aprobado (conventional commits en español). Los mp4 y las hojas de comparación no se versionan.

## Cierre

Decile dónde quedó el video, qué no se pudo resolver, cuánto acertó el juez y que el paso siguiente es `/aprender NNN` cuando tenga las métricas.
