---
name: guion
description: Paso 5 del procedimiento de Dato y Gol. Escribe el guion de una historia del banco con la estructura medida, primero derecho y después con la pasada de ácido.
argument-hint: "[número de video, ej. 001]"
disable-model-invocation: true
---

# Paso 5: el guion

Video a escribir: $ARGUMENTS (si viene vacío, preguntá cuál o tomá el último de `videos/` que no tenga `guion.md`).

Este paso tiene tres etapas con dos frenos. **No pases de etapa sin el visto bueno de Lazar.** El orden no se cambia: primero el guion derecho, después el humor.

## Antes de empezar, leé (todo, no por arriba)

- `manual/storytelling.md` (el molde medido manda)
- `manual/humor.md`
- `manual/narrador.md`
- `investigacion/hoja-de-reglas.md`, sección "Guion", y 2 o 3 guiones de `investigacion/guiones/` para oír el ritmo (no para copiar frases)
- Todo `aprendizaje/` (qué dardos funcionaron y cuáles no)
- La ficha de la historia en `historias/banco.md`
- `motor/voz.json` si existe (cuántas palabras por segundo dice la voz)

## Etapa 1: guion derecho

1. **Chequeo de datos.** De la ficha, usá solo datos con 2 fuentes. Si la historia necesita uno marcado "SIN VERIFICAR" o "1 fuente", frená y decíselo a Lazar: se consigue la segunda fuente o se escribe sin ese dato.
2. **Las cinco respuestas**, escritas arriba del guion: la contradicción (12 palabras o menos), la reacción que buscás (una sola), a quién se lo mandan, las dos preguntas, y qué entiende al final que lo haga volver a ver el principio.
3. **Elegí al protagonista** (una persona con nombre o con rol) **y al burlón** (alguien de la historia que se le ríe).
4. **Escribí el guion sin un solo chiste**, siguiendo el molde tramo por tramo. Una frase por línea. Marcá cada dato con `[[dato:N]]`.
5. **Largo:** entre 45 y 65 segundos. Con `motor/voz.json`, multiplicá por sus palabras por segundo. Sin ese archivo, apuntá a 130–180 palabras y avisá que el número es provisorio.
6. Leelo "en voz alta": lo que traba la lengua o necesita entonación fina para entenderse se reescribe.
7. **Freno.** Mostrale el guion a Lazar con las cinco respuestas. Esperá cambios o el visto bueno.

## Etapa 2: pasada de ácido

1. Marcá los tres lugares: arranque, giro y remate. Al menos uno de los tres va **en boca del burlón**, como línea de diálogo.
2. Para cada lugar escribí **5 alternativas**, cada una con una forma distinta de la tabla de `manual/humor.md`.
3. Pasales las cuatro pruebas del manual. Tachá las que no pasan y decí por cuál prueba cayeron.
4. Revisá la línea legal: nombre y apellido solo por algo documentado en la ficha; ningún delito no probado.
5. **Freno.** Mostrale a Lazar las alternativas que sobrevivieron, con tu recomendada primero. Elige él, de oído. Si ninguna le da gracia en algún lugar, escribí otras 5 para ese lugar; no lo convenzas.

## Etapa 3: dejarlo escrito

Guardá `videos/NNN-nombre/guion.md` con este formato exacto (lo lee un script):

```markdown
# NNN · Título de trabajo

- Historia del banco: n.º X
- Contradicción: …
- Reacción buscada: …
- A quién se lo mandan: …
- Las dos preguntas: …
- Por qué volvería a ver el principio: …
- Protagonista: …
- Burlón: …

## Guion

Primera frase del video. [[dato:1]]
Segunda frase.
—Línea de diálogo del burlón. [[dardo]]
…
Última frase. [[dardo]]
```

Y `videos/NNN-nombre/fuentes.md`:

```markdown
# Fuentes de NNN

## dato:1
- Qué afirma: …
- https://…
- https://…
```

Después corré `pnpm run revisar-guion NNN` y arreglá lo que marque en rojo. Mostrale la salida a Lazar tal cual. Commit.

## Reglas

- El dato nunca se toca; el chiste es el comentario.
- Nada de la lista negra de `manual/storytelling.md`.
- El número de la serie no se dice en el guion.
- No inventes diálogo de personas reales como si fuera una cita. El burlón es un personaje sin nombre (un hincha, el de la platea) o dice algo que no se le atribuye a nadie real.

## Cierre

Decile cuántas palabras y cuántos segundos estimados tiene, qué dato quedó sin usar por falta de fuente y que el paso siguiente es `/verificar NNN` **en una sesión nueva**.
