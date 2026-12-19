---
name: guion
description: Paso 5 del procedimiento de Dato y Gol. Escribe el guion de una historia del banco con la fórmula de storytelling (Pisso + molde medido), empezando por el gancho, después el guion derecho y por último la pasada de ácido.
argument-hint: "[número de video, ej. 001]"
disable-model-invocation: true
---

# Paso 5: el guion

Video a escribir: $ARGUMENTS (si viene vacío, preguntá cuál o tomá el último de `videos/` que no tenga `guion.md`).

Este paso tiene cuatro etapas con tres frenos. **No pases de etapa sin el visto bueno de Lazar.** El orden no se cambia: gancho, guion derecho, humor, dejarlo escrito.

## Antes de empezar, leé (todo, no por arriba)

- La skill `storytelling` (la fórmula de Pisso adaptada: el porqué de todo lo demás)
- `manual/storytelling.md` (esqueleto, molde con tiempos, reglas y lista negra)
- `manual/humor.md` y `manual/narrador.md`
- `investigacion/hoja-de-reglas.md`, sección "Guion", y 2 o 3 guiones de `investigacion/guiones/` para oír el ritmo (no para copiar frases)
- Todo `aprendizaje/` (qué ganchos retuvieron y qué dardos funcionaron)
- La ficha de la historia en `historias/banco.md`
- `motor/voz.json` si existe (cuántas palabras por segundo dice la voz)

## Etapa 0: el gancho

Si en la carpeta del video no hay `ganchos.md` con un gancho elegido por Lazar, hacé ahora el procedimiento completo de la skill `gancho` (leé `.claude/skills/gancho/SKILL.md` y seguilo): 12 opciones, filtro, 3 finalistas. **Freno:** elige Lazar.

La frase elegida es la primera línea del guion, tal cual. No se retoca después sin avisarle.

## Etapa 1: guion derecho

1. **Chequeo de datos.** De la ficha, usá solo datos con 2 fuentes. Si la historia necesita uno marcado "SIN VERIFICAR" o "1 fuente", frená y decíselo a Lazar: se consigue la segunda fuente o se escribe sin ese dato.
2. **La cabecera**, escrita antes que el guion: contradicción, normal, conflicto, nuevo normal (una frase cada uno), la emoción (una sola), con quién se identifica el que mira, a quién se lo mandan, las dos preguntas y por qué volvería a ver el principio.
3. **Elegí al protagonista** (una persona con nombre o con rol) **y al burlón** (alguien de la historia que se le ríe).
4. **Escribí el guion sin un solo chiste**, siguiendo el molde tramo por tramo. Una frase por línea. Marcá cada dato con `[[dato:N]]`.
   - El porqué (el mecanismo) va en el último cuarto. Antes, cada frase contesta un poco y abre otra pregunta.
   - Dos detalles específicos como mínimo, los dos con fuente.
   - Una sola trampa, no más de dos personas con nombre, no más de dos números dichos en voz.
5. **Largo:** entre 45 y 65 segundos. Con `motor/voz.json`, multiplicá por sus palabras por segundo. Sin ese archivo, apuntá a 130–180 palabras y avisá que el número es provisorio.
6. **Prueba de Pisso:** contestá por escrito las 8 preguntas del final de la skill `storytelling`. Lo que no pase, se corrige antes de mostrar.
7. Leelo "en voz alta": lo que traba la lengua o necesita entonación fina para entenderse se reescribe.
8. **Freno.** Mostrale a Lazar el guion, la cabecera y las respuestas de la prueba. Esperá cambios o el visto bueno.

## Etapa 2: pasada de ácido

1. Marcá los tres lugares: arranque, giro y remate. Al menos uno de los tres va **en boca del burlón**, como línea de diálogo. El dardo del arranque va **después** del gancho, no lo reemplaza.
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
- Palanca del gancho: …
- Normal: …
- Conflicto: …
- Nuevo normal: …
- Emoción: …
- Se identifica con: …
- A quién se lo mandan: …
- Las dos preguntas: …
- Por qué volvería a ver el principio: …
- Protagonista: …
- Burlón: …

## Guion

Primera frase del video: el gancho elegido. [[dato:1]]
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

**CTA (siempre).** Leé `manual/cta.md`. Sumá al final del guion, después del remate, la línea de CTA en voz ("Mandáselo al que…", con la persona de "A quién se lo mandan") marcada con `[[cta]]`. Guardá `videos/NNN-nombre/publicacion.md` con:
- el texto del post;
- el comentario fijado (una pregunta que divida opiniones);
- el texto de pantalla para seguir.

Después corré `pnpm run revisar-guion NNN` y arreglá lo que marque en rojo. Mostrale la salida a Lazar tal cual. Commit.

## Reglas

- El dato nunca se toca; el chiste es el comentario.
- Un detalle inventado para que suene creíble es mentir. Si no está en las fuentes, no va.
- Nada de la lista negra de `manual/storytelling.md`.
- El número de la serie no se dice en el guion.
- No inventes diálogo de personas reales como si fuera una cita. El burlón es un personaje sin nombre (un hincha, el de la platea) o dice algo que no se le atribuye a nadie real.

## Cierre

Decile cuántas palabras y cuántos segundos estimados tiene, qué dato quedó sin usar por falta de fuente y que el paso siguiente es `/verificar NNN` **en una sesión nueva**.
