---
name: gancho
description: Escribe los ganchos de un video de Dato y Gol a partir de un hecho verificado. Genera 12 opciones con 6 palancas psicológicas, las filtra y deja 3 para que Lazar elija. Usar antes de escribir el guion o cuando un gancho no convence.
argument-hint: "[número de video, ej. 001, o el hecho entre comillas]"
disable-model-invocation: true
---

# El gancho

Video o hecho: $ARGUMENTS

El gancho es lo más importante del video: si no frena el dedo en los primeros 2 o 3 segundos, el resto no existe. **Se escribe antes que el guion** y se elige entre muchas opciones, nunca la primera que sale.

Un gancho son tres cosas a la vez: **lo que se oye** (la primera frase), **lo que se ve** (el primer cuadro) y **lo que se lee** (el texto en pantalla). Las tres tienen que frenar el dedo por separado, porque muchos miran sin sonido.

## Antes de empezar, leé

- La skill `storytelling` (sobre todo curiosidad y específico)
- `sesgos.md`, en esta misma carpeta (qué palanca tiene respaldo y cuál es solo inspiración)
- `manual/humor.md` (a quién se le puede pegar y la línea legal)
- La ficha de la historia en `historias/banco.md`
- `aprendizaje/_resumen.md` si existe (qué ganchos retuvieron mejor)

## Paso 1: desarmar el hecho

Escribí, usando solo datos con 2 fuentes:
- **Lo esperable:** qué habría hecho cualquiera en esa situación.
- **Lo que pasó:** lo contrario, dicho con verbo y persona.
- **El porqué** (el mecanismo). **Esto queda prohibido en el gancho.**
- **El detalle más chico y concreto** que haya en las fuentes: un minuto, una cifra, un objeto.
- **Quién queda mal parado** por algo documentado.

Si no hay distancia entre lo esperable y lo que pasó, el hecho no tiene gancho: avisale a Lazar antes de seguir.

## Paso 2: 12 ganchos, 2 por palanca

| Palanca | Qué hace | Molde | Ejemplo con hechos del banco |
|---|---|---|---|
| **1. Contradicción** | Rompe lo que el cerebro esperaba. | "[Situación normal] y [hizo lo contrario]." | "Iban ganando y patearon contra su propio arco." |
| **2. Hueco justo** | Da el qué y esconde el porqué. Ni vago ni completo. | "[Hecho concreto e incompleto]." | "Empataron 2 a 2 y después patearon 44 penales." |
| **3. Número seco** | Un número exacto, en dígitos, que no cierra. | "[Número]. [Número que lo contradice]." | "75 votantes. 38 votos para cada uno." |
| **4. Lo malo primero** | Arranca por la caída, la sanción o la pérdida. | "[Logro] y [castigo]." | "Salió campeón de Europa y lo mandaron al descenso." |
| **5. Nosotros y ellos** | Nombra a un bando: un club, la AFA, la FIFA, los hinchas. | "[Institución con nombre] [hizo algo que te toca]." | "La AFA contó los votos y le sobró uno." |
| **6. Adiviná** | Hace que el que mira apueste antes de ver la respuesta. | "[Dato]. Adiviná [lo que falta]." | "Votaron 75. Adiviná cuánto dio la suma." |

Para cada gancho escribí las tres capas: **frase** (14 palabras o menos), **primer cuadro** (qué se ve en el segundo cero, ya con la locura en pantalla) y **texto en pantalla** (de 1 a 3 palabras o un número).

## Paso 3: el filtro

Un gancho sigue solo si pasa todo esto:

1. **Es verdad tal cual está escrito.** Sin exagerar, sin "nunca" ni "el único" si las fuentes no lo dicen. El dato no se toca.
2. **No adelanta el porqué.** Si con el gancho ya se entiende el mecanismo, no queda motivo para seguir mirando.
3. **No es vago.** Prohibido "no vas a creer", "lo que pasó después", "esta historia", "un equipo", "un jugador". Tiene que haber un hecho que se pueda dibujar.
4. **Tiene una persona o un bando haciendo algo.** Sujeto y verbo de acción.
5. **Palabras de todos los días.** Si hay que saber de reglamento para entenderlo, no sirve.
6. **Funciona sin sonido:** primer cuadro más texto se entienden solos.
7. **No promete lo que el video no da.**
8. **Respeta `manual/humor.md`:** ningún delito no probado, ningún blanco de la lista de "nunca", nada contra una hinchada entera.

Tachá los que caen y decí por qué número de filtro cayeron.

## Paso 4: la prueba del amigo

De los que quedan, quedate con 3. Para cada uno contestá en una línea:
- ¿Qué pregunta le queda picando al que lo escucha? (Si no podés escribir la pregunta, no hay gancho.)
- ¿A quién se lo mandaría?
- ¿Qué palanca usa? (Mejor si combina dos: contradicción + número, por ejemplo.)

## Paso 5: elige Lazar

Mostrale los 3 con tu recomendado primero y el motivo en una línea. Elige él. Si ninguno le frena el dedo, escribí otros 12 con palancas distintas; no lo convenzas.

## Paso 6: dejarlo escrito

En la carpeta del video, guardá `ganchos.md` con los 3 finalistas, cuál se eligió, qué palancas usa y los descartados con su motivo. Sirve para dos cosas: `/guion` toma de ahí la primera frase, y `/aprender` compara después la retención a los 3 segundos contra la palanca usada.

## Reglas

- La única prueba real de un gancho es **la retención a los 3 segundos de nuestros propios videos**. Las palancas son hipótesis con algo de respaldo, no garantías (ver `sesgos.md`).
- No cites estudios ni porcentajes dentro de un guion.
- No uses como argumento: "8 segundos de atención", el efecto Zeigarnik ni la aversión a la pérdida. No tienen respaldo firme.
- El número de la serie no va en el gancho.

## Cierre

Decile qué gancho quedó, qué palanca usa y que el paso siguiente es `/guion NNN`.
