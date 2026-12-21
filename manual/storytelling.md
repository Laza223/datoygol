# Storytelling: la estructura del guion

> **Versión 3 (2026-12-18).** Tres capas: la fórmula de Franco Pisso (el porqué, en la skill `storytelling`), el molde medido en 9 guiones de Ricks Clips (`investigacion/hoja-de-reglas.md`) y el arco del contexto maestro como chequeo. Cuando haya métricas propias, mandan las propias.

## El esqueleto (Franco Pisso)

Toda historia nuestra tiene que poder decirse así, una frase por parte:

- **Normal:** cómo eran las cosas un segundo antes.
- **Conflicto:** la trampa, el agujero o el absurdo, y qué le costaba a alguien.
- **Nuevo normal:** qué cambió para siempre.

Y lleva sí o sí: **una emoción** (una sola), **alguien con quien identificarse** (una persona, nunca "un equipo"), **simpleza** (una trampa, dos nombres, dos números dichos), **detalles específicos y verificados**, y **curiosidad** (se dice qué pasó; el porqué va al final).

El esqueleto no es el orden en que se cuenta: el video arranca con una punta del conflicto (el gancho), después da el normal, y el nuevo normal cierra.

## El molde medido (el orden en que se cuenta)

| Tramo | Qué pasa | Molde |
|---|---|---|
| 0–5 % | **Una persona hace algo que parece una locura.** Una frase, 14 palabras o menos. | "Iban ganando y patearon contra su propio arco." |
| 5–20 % | **"Resulta que..."** El mundo en 2 o 3 frases: quiénes, qué está en juego. | "Resulta que necesitaban ganar por dos goles." |
| 20–55 % | **Todos se le ríen, y la burla escala.** Alguien de la historia lo dice en voz alta. El protagonista no se defiende. | El hincha de atrás, el relator, el dirigente. |
| 55–70 % | **El giro.** "Entonces..." | Pasa lo que nadie esperaba. |
| 75–95 % | **"Resulta que..." El mecanismo,** en 2 o 3 frases concretas. | La regla, la cuenta, lo que veía el árbitro. |
| Última frase | **La consecuencia, y corta en seco.** Sin moraleja ni despedida. | "...y ya nadie se reía." |

- **Largo:** de 45 a 80 segundos (Lazar, 2026-12-21); hasta 90 solo con 4 o más giros reales, declarados en la cabecera con `- Giros: N`. La cantidad de palabras sale de la voz elegida (`motor/voz.json`); a 2,86 palabras por segundo son unas 130 a 230 palabras (unas 255 con el tope de 90 s).
- **El protagonista es una persona con nombre o con rol** ("el arquero", "el presidente de la AFA"), nunca "un equipo" o "el fútbol".
- **Hay un burlón** con al menos una línea de diálogo. Es el mejor lugar para un dardo.
- **El mecanismo no se explica antes del final.** Si se explica antes, no queda motivo para seguir mirando.
- Lo que rindió poco en la referencia: explicar algo sin protagonista ni burla.


## Antes de escribir una sola frase

1. **El gancho se elige primero**, con `/gancho`: 12 opciones, 3 finalistas, decide Lazar.
2. Contestar por escrito, arriba del guion:
   - **La contradicción** en 12 palabras o menos.
   - **Normal, conflicto y nuevo normal**, una frase cada uno.
   - **La emoción** (una): incredulidad, bronca, asombro, risa amarga.
   - **Con quién se identifica** el que mira.
   - **A quién se lo mandan** (un amigo concreto).
   - **Las dos preguntas.** La primera la abre el gancho. La segunda aparece cuando la primera se empieza a contestar.
   - **Qué entiende al final que lo haga querer ver el principio de nuevo.** Si no hay respuesta, no hay guion.

## El arco del contexto maestro (sirve de chequeo)

| Etapa | Qué hace | Ejemplo (Barbados 1994, sin verificar todavía) |
|---|---|---|
| **Anomalía** | Rompe una expectativa con un hecho concreto. Primera frase del video. | "Iban ganando 2 a 1 y se hicieron un gol en contra." |
| **Contexto mínimo** | Solo lo necesario: quién, cuándo, qué regla. | "Necesitaban ganar por dos." |
| **Conflicto** | Qué está en juego, tangible. | "Faltaban tres minutos y no llegaban." |
| **Segundo gancho** | Cuando la primera duda se aclara, una complicación nueva. | "El problema: ahora al rival le servía meter un gol en cualquier arco." |
| **Tensión** | El espectador anticipa qué va a pasar. | "Así que defendieron los dos arcos a la vez." |
| **Revelación** | Se resuelve con una prueba que se ve. | El mecanismo de la regla, mostrado. |
| **Remate** | Una consecuencia que cambia cómo se lee el principio. | El gol en contra fue la mejor jugada del partido. |

## Reglas de escritura

- **La primera frase es la persona haciendo la locura.** Nada de saludo, presentación ni "hoy te cuento".
- **Frases cortas.** Una idea por frase. La voz va un poco más rápida de lo normal y sin pausas largas.
- **Escenas, no adjetivos.**
  - No: "una decisión insólita". Sí: "le pidió al defensor que la metiera en contra".
  - No: "un momento de tensión". Sí: "dio dos pasos atrás y miró al arquero".
- **Cada frase tiene que poder verse.** Si la cámara no tiene adónde ir con esa frase, la frase sobra.
- **Los conectores solo cuando traen algo nuevo:** "el problema era que", "pero había un detalle", "y todavía faltaba algo", "ahora mirá de nuevo".
- **Voseo rioplatense.** Sin modismos que haya que explicar.
- **El número de la serie no se dice.** Va solo en pantalla.

## Lista negra

Prohibido en cualquier guion:
- "En el apasionante mundo del fútbol"
- "Una historia que desafía toda lógica"
- "Lo que sucedió después dejó al mundo sin palabras"
- "Te va a sorprender"
- "Quedate hasta el final" (y "quédate")
- "Una lección que trascendió el deporte"
- "No vas a creer"
- "¿Sabías que...?" como primera frase

## Orden de trabajo

0. Gancho elegido (`/gancho`).
1. Guion derecho, sin un solo chiste. Tiene que funcionar así. Pasarle la prueba de Pisso (skill `storytelling`).
2. Pasada de ácido (`manual/humor.md`).
3. Verificación de datos: cada dato marcado con su fuente.
4. Lectura en voz alta: lo que traba la lengua se reescribe.
