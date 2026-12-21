# 000 · El motor del estilo 3 (paso 2, 2026-12-20)

El motor de marionetas 2D por capas, armado y aprobado en una sesión. Se lee antes de hacer el próximo video. Las decisiones están en `docs/decisiones.md` ("Motor del estilo 3") y las piezas, en `motor/README.md`.

## Qué le gustó a Lazar

- **La marioneta A, semi-realista**, la más parecida a la referencia. No eligió la caricatura (B) ni la estilizada (C).
- **El elenco en el estadio, con la cámara:** "está muy bien todo: movimiento de cámara, animaciones, gestos, casi todo". El golpe de zoom con paralaje (la hinchada casi quieta y los personajes que crecen), los parpadeos, la respiración, las banderas y las caras que cambian de golpe.
- **El kit:** "me gustó". Los subtítulos letra por letra con karaoke, los números que saltan con rebote, el sello DATO y el ladrillo que cae y rebota.
- **Baloo 2** para los subtítulos: se probó primero Fredoka en los pilotos y Lazar eligió Baloo 2 (2026-12-21) mirando las dos lado a lado; es la más parecida a la de la referencia.
- **Los dos pilotos** (Barbados y River-Boca, 15 s cada uno), con lo que todavía falta: los aprobó.

## Qué no le gustó y cómo se arregló

- **"Las pupilas parecen ojos de anime."** El iris grande con dos brillos lo leyó como anime. Se arregló con un iris chico con blanco alrededor, pupila marcada y un solo brillo chico, como la referencia. **Regla:** el ojo es simpático pero creíble, nunca el de un dibujito japonés.
- **Pidió probar el motor con historias nuestras**, no con un texto inventado. En vez de un piloto, se hicieron dos con Barbados y River-Boca y sus voces reales. **Regla:** el piloto se prueba con una historia de verdad y su voz, no con relleno.

## Lo que frenó Claude antes de mostrárselo (para no repetirlo)

Cada ronda sacó algo que, mostrado tal cual, habría sonado a "hecho con Paint":

1. **Torso de caja con hombreras y brazos de palo.** El hombro tiene que bajar en curva desde el cuello y seguir con la manga en una sola forma. El brazo tiene volumen y el codo va apenas doblado.
2. **Ojos con borde negro grueso al acercar la cámara**, como antiparras. Pasaba porque el zoom engordaba los contornos. Ahora la cámara le avisa su zoom a cada capa y el trazo queda fino en pantalla.
3. **Hinchada con demasiado contraste**, que competía con los personajes. Tiene que leerse como una textura de multitud, apagada y con velo.
4. **Sentados que parecían parados** delante de los asientos. Lleva el muslo corto hacia la cámara, las rodillas a la altura del asiento y el respaldo detrás del torso.
5. **Golpe de zoom de 2,6×**, demasiado cerca. Lazar ya había rechazado los zooms que se meten en la cara. Quedó en 1,7× en 0,5 s.
6. **Dos frases de subtítulo pisadas en el cambio** ("La Sí ibuna opina"). El bloque viejo se apaga antes de que entre el nuevo.
7. **Objeto del chiste microscópico.** El ladrillo era un punto en los pies: el objeto literal tiene que ser protagonista, del tamaño de una cabeza, y la cámara ayuda.
8. **El subtítulo le cambiaba una cita:** "Es torneo más importante" en lugar de "Es el torneo más importante". El resumen sacaba artículos. Ahora solo saca "dale", "eh" y "bueno", y nunca toca nada entre comillas: **el dato y las citas no se tocan** (regla dura 2).

## Lo que todavía no llega a la referencia

- **Sonido:** los pilotos tienen solo la voz. Faltan los *whoosh* de los golpes de zoom, los *swish* de lo que se cuenta y los *pop* de los botones (`manual/animacion.md`, sección 11). Las ubicaciones están anotadas en las `escaleta.json` de los pilotos.
- **La luz que tiñe la cara** cuando algo brilla cerca (la copa).
- **Las tomas de grupo** de la referencia están más cerca (de pecho para arriba, varias caras grandes).
- **La pelota en la red** cae pero no rebota; los gestos de llanto y de "y bueno" son simples.
- **El perfil:** los brazos son los de frente girados; falta el muslo sentado de perfil.
- **`transiciones.js`** (flash y foto, atravesar la foto, paso del tiempo, revelación desde el cielo) no se armó: los pilotos no lo necesitaron. Va con el primer video que lo pida.
- **La hinchada roja y blanca** es más ruidosa que la amarilla y verde de la referencia; con otros colores cambia.

## Números

- Un piloto de 15 s: ~40 s en borrador (540×960) y ~1 min en final (1080×1920), a 0,06–0,12 s por cuadro.
- `pnpm exec hyperframes check`: 0 errores en todas las pruebas.
