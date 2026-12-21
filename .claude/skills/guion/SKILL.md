---
name: guion
description: Paso 5 del procedimiento de Dato y Gol. Escribe el guion de una historia del banco con las reglas de Lazar. Primero el gancho de choque, después el guion entero (la regla rara antes del clímax, una idea por oración, humor con cara de piedra y cierre seco).
argument-hint: "[número de video, ej. 001]"
disable-model-invocation: true
---

# Paso 5: el guion

Video a escribir: $ARGUMENTS (si viene vacío, preguntá cuál o tomá el último de `videos/` que no tenga `guion.md`).

Este paso tiene tres etapas con dos frenos (el gancho y el guion). **No pases de etapa sin el visto bueno de Lazar.** El orden no se cambia: gancho, guion, dejarlo escrito.

**Qué se busca.** Lazar, 2026-12-20: que se entienda a la primera, que dé curiosidad de seguir y que suene natural. Lazar, 2026-12-21, sobre el primer guion del sistema nuevo: "gancho tibio, exceso de chistes forzados que cortan el ritmo, revelación tardía de la regla y frases redundantes". Sus reglas están en `manual/storytelling.md` ("Las reglas de Lazar") y mandan sobre todo lo de acá.

## Antes de empezar, leé (todo, no por arriba)

- `manual/gusto.md`: el criterio de Lazar. Manda sobre todo lo demás.
- `manual/guion-vara.md`: el guion que Lazar dio por bueno. Es la vara de orden, ritmo y tono. Sus frases no se copian en otra historia.
- `investigacion/hoja-de-guion.md`, si existe: cómo suenan los reels que él eligió. Es la vara del tono. No se copian frases.
- La skill `storytelling` (el porqué) y `manual/storytelling.md` (cómo se escribe y las tres clases de frase)
- `manual/narrador.md`, `manual/humor.md`, `manual/formatos.md` y `manual/cta.md`
- Todo `aprendizaje/` (qué ganchos retuvieron y qué dardos funcionaron)
- La ficha de la historia en `historias/banco.md` (o en `historias/polemicas.md`); si la carpeta del video tiene `ficha.md`, manda esa
- `motor/voz.json` si existe (cuántas palabras por segundo dice la voz)

## Etapa 0: el gancho

Si en la carpeta del video no hay `ganchos.md` con un gancho elegido por Lazar, hacé ahora el procedimiento completo de la skill `gancho` (leé `.claude/skills/gancho/SKILL.md` y seguilo). **Freno:** elige Lazar.

Lo elegido abre el guion, tal cual. Si la prueba en frío mostró que una parte no se entiende de oído, se corrige la redacción sin tocar los hechos y se le avisa a Lazar qué cambió.

## Etapa 1: el guion

El tono va desde la primera línea: sobrio y afilado, un amigo que te cuenta una locura real tomando algo. El guion tiene que funcionar entero **sin ningún chiste**.

1. **Separá el material de la ficha en tres pilas:** hecho duro (2 fuentes), color (1 fuente) y lo poco que vas a dramatizar (ambiente y gestos de gente sin nombre; **ningún diálogo inventado**). Si la historia necesita un hecho duro que no tiene 2 fuentes, frená y decíselo a Lazar: se consigue la segunda o se cuenta sin eso.
2. **El brief, en cinco líneas:** quién, qué hizo, qué estaba en juego, la pregunta que sostiene el video y el final.
3. **Contala de corrido.** Un párrafo, como se la contarías a un amigo que no sabe nada. Si de corrido no atrapa, no sigas: cambiá el orden o avisale a Lazar que la historia no da.
4. **Ordenala como la vara** (`manual/guion-vara.md`): el choque → quiénes son y qué se jugaba → **el segundo gancho** (entre el segundo 10 y el 15, una frase corta de quiebre) → **la regla rara, explicada una sola vez y antes del clímax** → el hecho → el caos, contado mientras pasa → cómo terminó → el cierre.
5. **Pasala a líneas.** Oraciones cortas y visuales, una idea y una escena cada una. Marcá cada línea con su clase: `[[dato:N]]`, `[[color:N]]` o `[[drama]]` (las de puro enlace van sin marca).
   - La regla es siempre hecho duro, igual que el gancho. No se le inventa a nadie una cuenta ni un motivo que las fuentes no digan.
   - La marca cubre solo lo que la fuente dice, cláusula por cláusula.
6. **La tijera.** Releé oración por oración. ¿Avanza la historia, suma un dato nuevo o escala el conflicto? Si no, se borra. ¿Dice algo que ya se dijo, aunque sea con otras palabras? Se borra. ¿Vuelve a presentar como novedad algo que ya contó el gancho? Se reescribe. **Lo que no se corta:** un detalle concreto que pinta la escena ("tenía que tomar un avión"), aunque no sea un dato clave. **Lo que se mueve:** una complicación que aparece antes de que la historia choque contra ella (ni el gancho ni la línea 2 adelantan lo que se explica más adelante). Después, partilo en bloques de 10 a 15 segundos: cada uno tiene que traer un obstáculo, un giro o una escalada ("pero", "por lo tanto"), no un "y después".
7. **El cierre.** La última frase es una sentencia seca o una postura un poco picante, que dé ganas de discutir; o la cita real que lo dice mejor, sin comentario abajo. Sin "mandáselo al que…", sin "seguime" y sin pregunta de encuesta (`manual/cta.md`).
8. **Largo:** el que pida la historia; lo habitual, de 45 a 80 segundos (115 a 200 palabras con la voz actual). Pasar de 80 vale solo si cada bloque escala. La vara dura unos 70 segundos. Con `motor/voz.json`, multiplicá por sus palabras por segundo; sin ese archivo, avisá que es provisorio. Los números se cuentan como se dicen ("38 a 38" son siete palabras): el revisor ya lo hace.
9. **Prueba de oído:** las cuatro preguntas del final de la skill `storytelling`. Lo que falle se corrige antes de mostrar.

## Etapa 2: el golpe ácido (uno, o ninguno)

No hay pasada de chistes ni tandas de opciones (`manual/humor.md`).

1. Si escribiendo apareció un golpe ácido que sale de la jugada, dejalo marcado con `[[dardo]]`. **Máximo uno; dos solo si el segundo es el cierre.** Nunca en los primeros 5 segundos, nunca pegado a una cita real, nunca cortando la explicación de la regla.
2. Pasale las seis pruebas del manual con el guion entero. Si no las pasa, sale y no se reemplaza.
3. Revisá la línea legal: nombre y apellido solo por algo documentado en la ficha; ningún delito no probado, ni insinuado sobre una persona con nombre.
4. **Freno.** Mostrale a Lazar el guion como se oye (sin marcas), el brief, cuál línea es el golpe ácido (si hay) y cuáles son dramatización. Esperá cambios o el visto bueno. Si un golpe no le gusta, sale.

## Etapa 3: dejarlo escrito

Guardá `videos/NNN-nombre/guion.md` con este formato exacto (lo lee un script):

```markdown
# NNN · Título de trabajo

- Historia del banco: n.º X
- Formato: Dato
- Quién: …
- Qué hizo: …
- Qué estaba en juego: …
- La pregunta: …
- El final: …

## Guion

El golpe: la acción absurda. [[dato:1]]
La segunda línea: la consecuencia que rompe la lógica.
Quiénes son y qué se jugaba. [[dato:2]]
El segundo gancho: una frase corta de quiebre (segundo 10 a 15).
La regla rara, una sola vez. [[dato:3]]
El hecho, ahora que se entiende. [[dato:1]]
Un detalle publicado. [[color:1]]
El caos, mientras pasa. [[dato:4]]
Un golpe ácido, si salió uno. [[dardo]]
Cómo terminó. [[dato:5]]
El cierre: una sentencia seca o una cita real. [[dato:6]]

## Pantalla (no es voz)

- El medio de cada cita de color ("El Observador").
- Nombres y números que salieron de la voz y van escritos.
```

Y `videos/NNN-nombre/fuentes.md`:

```markdown
# Fuentes de NNN

## dato:1
- Qué afirma: …
- https://…
- https://…

## color:1
- Qué afirma: …
- https://…
```

**Cierre y publicación.** Leé `manual/cta.md`. La voz no pide nada: el guion termina en su sentencia. Guardá `videos/NNN-nombre/publicacion.md` con:
- el texto del post;
- el comentario fijado (una pregunta que divida opiniones);
- el texto de pantalla para seguir.

Después corré `pnpm run revisar-guion NNN` y arreglá lo que marque en rojo. Mostrale la salida a Lazar tal cual. Commit.

## Reglas

- El hecho duro nunca se toca ni se inventa; el chiste es el comentario.
- No inventes frases ni decisiones de nadie. Los diálogos inventados no van, ni en boca de gente sin nombre: solo citas reales documentadas.
- Nada de la lista negra de `manual/storytelling.md`.
- El número de la serie no se dice en el guion.
- No escribas la cabecera para cumplir: si el brief no te sale en cinco líneas, el problema es la historia.

## Cierre

Decile cuántas palabras y cuántos segundos estimados tiene, cuántos dardos quedaron, qué líneas son dramatización, qué dato quedó sin usar por falta de fuente y que el paso siguiente es `/verificar NNN` **en una sesión nueva**.
