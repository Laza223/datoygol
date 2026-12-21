---
name: gancho
description: Escribe los ganchos de un video de Dato y Gol a partir de un hecho verificado. Cada gancho son los primeros segundos del video (golpe, segunda línea, primer cuadro y texto). Arma opciones desde distintas puertas de entrada, las prueba en frío y deja 3 para que Lazar elija. Usar antes de escribir el guion o cuando un gancho no convence.
argument-hint: "[número de video, ej. 001, o el hecho entre comillas]"
disable-model-invocation: true
---

# El gancho

Video o hecho: $ARGUMENTS

El gancho es lo más importante del video: si no frena el dedo, el resto no existe. **Se escribe antes que el guion** y se elige entre varias opciones, nunca la primera que sale.

**Por qué cambió esta skill (2026-12-20):** Lazar dijo que los ganchos eran "muy malos". La versión anterior armaba 12 frases sueltas a partir de 6 palancas sacadas de estudios sobre titulares de diarios, con tope de 14 palabras. Salían telegramas ("Minuto 87. Barbados gana 2 a 1.") o frases que había que releer. El único gancho que le gustó lo reescribió él.

## Qué es un gancho

**Cambió otra vez el 2026-12-21.** Lazar leyó el guion de prueba, que abría con "Vas ganando 2 a 1 y faltan tres minutos. ¿Qué hacés?", y dijo "gancho tibio". Su regla: **gancho de choque, sin preguntas y sin chistes.**

Son **los primeros segundos**, y tienen cuatro piezas:

1. **El golpe.** La primera frase, afirmada, en pasado o en presente: **[una acción imposible o absurda]**. La meta es que algo no cierre ya en los primeros 2 segundos y que lo absurdo esté dicho antes de terminar la frase; el primer cuadro lo muestra desde el segundo cero. Vara: "Faltando tres minutos y ganando 2 a 1, un defensor metió un gol en contra a propósito."
2. **La segunda línea.** **[Una consecuencia que rompe la lógica]**, que deja prometida la explicación sin darla. Vara: "Y fue la jugada más inteligente del partido."
3. **El primer cuadro.** Qué se ve en el segundo cero, ya con la locura en pantalla.
4. **El texto en pantalla.** De 1 a 3 palabras o un número ("38 A 38" vale).

Prohibido en el gancho:
- **Preguntas.** Ni "¿Sabías que…?", ni "¿Qué harías si…?", ni preguntarle nada al que mira.
- **Condicionales** ("Si tu defensor hace esto…"): son una pregunta disfrazada.
- **Chistes.** Los primeros 5 segundos son 100 % intriga y tensión.

Las cuatro piezas tienen que frenar el dedo juntas, y el cuadro más el texto tienen que funcionar sin sonido. De guía, golpe más segunda línea andan por los 8 a 10 segundos, contando los números como se dicen (la vara mide 8,4). Si un número obliga a sumar, la suma la hace el cuadro, no el que mira.

## Antes de empezar, leé

- `manual/gusto.md` (manda), `manual/guion-vara.md` (el arranque que Lazar dio por bueno) y `aprendizaje/juez.md`
- `investigacion/hoja-de-guion.md`, si existe: cómo abren los reels que eligió Lazar. Es la mejor fuente de formas de arrancar.
- La skill `storytelling` (curiosidad y detalle) y `manual/storytelling.md` (las tres clases de frase)
- `manual/humor.md` (a quién se le puede pegar y la línea legal)
- La ficha de la historia en `historias/banco.md` (si la carpeta del video tiene `ficha.md`, manda esa)
- Los `ganchos.md` de los videos anteriores (para no repetir la forma) y `aprendizaje/_resumen.md` si existe

## Paso 1: desarmar el hecho

Escribí, usando solo hecho duro (2 fuentes):
- **Lo esperable:** qué habría hecho cualquiera en esa situación.
- **Lo que pasó:** lo contrario, dicho con verbo y persona.
- **El porqué** (el mecanismo o la regla rara). En el gancho no se explica: se promete.
- **El detalle más chico y concreto** que haya: un minuto, una cifra, un objeto.
- **Quién queda mal parado** por algo documentado.
- **El puente:** por qué le importa a un hincha argentino. Un argentino adentro de la historia, una regla que acá se discute todos los domingos, o qué pasaría si eso mismo se hiciera en una cancha de acá. Sale de la ficha ("El ángulo para el hincha argentino").

Si no hay distancia entre lo esperable y lo que pasó, el hecho no tiene gancho: avisale a Lazar antes de seguir.

## Paso 2: opciones por puerta de entrada

La misma historia se puede abrir desde lugares distintos. Escribí **de 6 a 10 ganchos**, uno o dos por cada puerta que la historia permita. Todos con la misma forma: **acción absurda + consecuencia que rompe la lógica**, afirmadas.

| Puerta | Por dónde se entra | Ejemplo con hechos del banco |
|---|---|---|
| **El acto** | La persona haciendo la locura. | "Faltando tres minutos y ganando 2 a 1, un defensor metió un gol en contra a propósito. Y fue la jugada más inteligente del partido." |
| **La consecuencia** | Lo que le costó, pegado a lo que hizo. | "Se cortó la cara para ganar un partido y dejó a su país sin Mundial." |
| **El que lo sufrió** | La historia vista desde el rival o la víctima. | "Granada quiso hacerse un gol en contra y el rival no la dejó." |
| **El número** | Una cifra exacta que no cierra. | "Votaron 75 y el resultado fue 38 a 38." |
| **La frase dicha** | Una cita real que suena a locura. | "El técnico rival dijo que el que inventó esas reglas tenía que ser candidato al manicomio." |

Las puertas "la pregunta al que mira" y "el puente" (el condicional "si un defensor tuyo…") se sacaron el 2026-12-21: son preguntas.

Reglas para escribirlos:
- **Como se dicen.** Oraciones cortas, afirmadas, con el verbo de la acción adelante.
- Cada uno con sus cuatro piezas: golpe, segunda línea, primer cuadro, texto en pantalla.
- **No copies el molde del último gancho.** "Y fue la jugada más inteligente del partido" es de Barbados; en otra historia la segunda línea sale de esa historia.
- Anotá en cada gancho, aparte, qué palanca de `sesgos.md` usa. Es solo una etiqueta para medir después en `/aprender`; no se escribe a partir de la palanca.

## Paso 3: el filtro

Un gancho sigue solo si pasa todo esto:

0. **Tiene la forma.** Una acción absurda y una consecuencia que rompe la lógica. Un gancho que es verdad, afirma y se entiende, pero no choca, es tibio: cae acá.
1. **Es verdad tal cual está escrito.** El gancho es siempre hecho duro: sin dramatización, sin "nunca" ni "el único" si las fuentes no lo dicen. Una sentencia del narrador ("fue la jugada más inteligente del partido") es opinión y se puede, mientras no afirme un hecho nuevo ni deje a nadie como culpable. Una cuenta que hacés vos con dos datos se anota para el verificador.
2. **Promete la explicación y no la da; no gasta cómo termina.** Decir qué estaba en juego es contexto y se puede; explicar cómo funciona la trampa, no (eso viene enseguida, antes del clímax). Decir lo que costó ("dejó a su país sin Mundial") vale cuando lo que queda abierto es cómo se llegó a eso. Lo que no puede hacer es contestar la última pregunta del video. La segunda línea no adelanta una complicación que la historia explica más adelante ("ya faltaban dos", si recién se entiende en la línea 9): esa se guarda para cuando la historia choca contra ella.
3. **No es vago.** Prohibido "no vas a creer", "lo que pasó después", "esta historia", "un equipo", "un jugador". Tiene que haber un hecho que se pueda dibujar.
4. **Tiene a alguien haciendo algo.** Sujeto y verbo de acción. Mejor una persona ("el defensor") que un bando ("Barbados"). Un grupo con rol ("75 dirigentes") vale cuando el absurdo lo hizo el grupo y no una persona.
5. **Se entiende de un tirón.** Leelo una vez en voz alta. Si hay que releer para saber quién le hizo qué a quién, cae. (Cayó así: "puso el torneo local arriba de la Sudamericana que ganó Boca".)
6. **Palabras de todos los días.** Si hay que saber de reglamento para entenderlo, no sirve.
7. **Se sabe por qué importa.** El golpe o la segunda línea dejan claro qué está en juego o lo traen a la cancha del que mira.
8. **Funciona sin sonido:** primer cuadro más texto se entienden solos.
9. **No promete lo que el video no da.**
10. **Respeta `manual/humor.md`:** ningún delito no probado, ningún chiste con una víctima.
11. **No es una pregunta ni un condicional.** Afirma.
12. **No tiene chiste.** El humor empieza después del segundo 5.

Tachá los que caen y decí por qué número de filtro cayeron.

## Paso 4: la prueba en frío

Los que pasan el filtro se prueban con alguien que **no conoce la historia**. Lanzá un agente con contexto limpio (el `juez`, o uno de propósito general con Sonnet) y dale **solo** los ganchos: golpe, segunda línea y texto en pantalla. Ni la ficha, ni el título, ni esta skill. Tiene que contestar por cada uno:

- ¿Qué entendiste que pasó?
- ¿Qué pregunta te queda?
- ¿Seguirías mirando? ¿Por qué sí o por qué no?
- ¿Qué palabra o parte no entendiste?

Si entendió otra cosa, o no le queda ninguna pregunta, el gancho cae o se reescribe. Si corrés como subagente y no podés lanzar agentes, devolvé los ganchos y pedile la prueba en frío a quien te lanzó.

## Paso 5: tres finalistas, elige Lazar

Quedate con 3, **de puertas distintas**. Mostráselos con tu recomendado primero: golpe, segunda línea, primer cuadro y texto, más la pregunta que le quedó al lector en frío. Elige él. Si ninguno le frena el dedo, escribí otros desde puertas que no usaste; no lo convenzas.

## Paso 6: dejarlo escrito

En la carpeta del video, guardá `ganchos.md` con los 3 finalistas, cuál se eligió, de qué puerta salió, qué palanca usa, lo que dijo el lector en frío y los descartados con su motivo. Sirve para tres cosas: `/guion` toma de ahí el arranque, el próximo `/gancho` mira qué forma ya se usó, y `/aprender` compara la retención a los 3 segundos contra la puerta y la palanca.

## Reglas

- La única prueba real de un gancho es **la retención a los 3 segundos de nuestros propios videos**. Las puertas y las palancas son hipótesis (ver `sesgos.md`).
- No cites estudios ni porcentajes dentro de un guion.
- No uses como argumento: "8 segundos de atención", el efecto Zeigarnik ni la aversión a la pérdida. No tienen respaldo firme.
- El número de la serie no va en el gancho.

## Cierre

Decile qué gancho quedó, de qué puerta salió y que el paso siguiente es `/guion NNN`.
