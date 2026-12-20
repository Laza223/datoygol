# REA: "Ronaldo ganó un Mundial limpiando zapatos" (@detrasdel_balon)

Desarme cuadro por cuadro del reel que Lazar eligió el 2026-12-20 como **la vara del estilo 3** ("es el contenido con el que quiero salir"). Las reglas que salen de acá están en `manual/animacion.md`; este archivo guarda **lo medido**, para poder volver a mirarlo sin el video.

- **Fuentes:** dos archivos que mandó Lazar, sin versionar, en `investigacion/descargas/detras-del-balon/`:
  - `reel-sin-audio.mp4`: el reel descargado (720×1280, 30 cuadros por segundo, 67,3 s), **sin sonido**. De acá sale todo lo visual. Los tiempos de este archivo (A) son los que usa todo el desarme.
  - `reel-con-audio-iphone.mp4`: grabación de pantalla del iPhone dentro de Instagram (1170×2532, 60 cuadros por segundo, 64,5 s), **con sonido**. Va **0,667 s adelantada** respecto de A (medido en los 11 cortes). De acá sale el sonido.
- **El reel dura 63,3 s y vuelve a empezar solo.** La placa final de 4 s con el logo de Instagram y el usuario, y la marca de agua que se mueve arriba a la derecha (con el nombre de la canción), **las agrega Instagram al descargar**: no son del video.
- **Cuenta:** @detrasdel_balon (Instagram). Español neutro ("¿Sabías…?", "tú", "mira").
- **Cómo se hizo (REA):** 100 % animación 2D: ilustración vectorial con sombreado suave, personajes de marioneta (partes que giran sobre bisagras) y escenarios en capas con una cámara que empuja y tira. Encima van subtítulos y gráficos compuestos aparte. Sin 3D, sin IA de video y sin filmación.
- **Herramienta:** `rea-video` (comandos al final). Sin modelo de visión externo: el "ojo" lo puso Claude con `review` / `apply-review`. El paquete corregido está en `rea-video/` (VIDEO.md y `video/*.md`).

## 1. Guion (de los subtítulos; lo que dice la voz va aparte)

| Desde | Frase | Palabras | Palabras/s |
|---|---|---|---|
| 0,0 | ¿Sabías que Ronaldo, Fenómeno, ganó un Mundial… limpiando zapatos? | 9 | 1,6 |
| 5,5 | ¡No jugó ni un solo minuto! | 6 | 2,6 |
| 7,8 | Era 1994. Ronaldo tenía 17 años y era el más chico de Brasil. | 13 | 2,1 |
| 14,0 | Usaba frenos en los dientes, y sus compañeros le decían: ¡boca de lata! | 13 | 3,0 |
| 18,3 | Y Romario, la gran estrella, lo mandaba por café… y le daba sus zapatos para que los limpiara. | 18 | 3,0 |
| 24,4 | Siete partidos jugó Brasil. Y los siete, Ronaldo los vio desde la banca. | 13 | 2,8 |
| 29,0 | Pero no perdía el tiempo: miraba cada movimiento de Romario, y aprendía. | 12 | 2,5 |
| 33,8 | Brasil ganó la final en penales… ¡y el chico de los zapatos levantó la copa! | 15 | 3,2 |
| 38,5 | Ocho años después volvió a ganar un Mundial. Pero esta vez metió ocho goles, ¡y dos de la final! | 19 | 2,9 |
| 45,0 | ¿Y sabes quién casi no jugó en ese equipo? Un chico de 20 años… ¡Kaká! | 15 | 2,9 |
| 50,2 | Así que si hoy te toca la banca, mira bien… aprende. Ya viene tu turno. | 15 | 3,1 |
| 55,1 | ¿Tú le habrías limpiado los zapatos a Romario? | 8 | 3,3 |
| 57,5 | ¿Quién sigue? ¿O Kaká otra vez? | 6 | 2,0 |
| 60,5 | Si te gustó este video, like. | 6 | 2,2 |

- **La voz dice un poco más que el subtítulo.** Transcripta con `faster-whisper`: "Ronaldo, **el** Fenómeno", "mira bien **y** aprende", "**Y los** dos de la final", "**Y** si te gustó este video, **dale** like". El subtítulo saca muletillas y conectores para quedar corto.
- **Ritmo medido en la voz:** 172 palabras en 61,7 s = **2,8 palabras por segundo** (3,1 sin contar las pausas; ~5 sílabas por segundo). La voz arranca en el cuadro 0 y termina en 62,05; a los 63,27 el reel vuelve a empezar con "¿Sabías…".
- **Pausas:** 16 de más de 0,25 s, con una mediana de 0,36 s. Van entre frases y casi nunca adentro. La más larga (1,06 s) es después de "Era 1994.", con la foto en pantalla. Siguen "minuto." → "Era" (0,52 s), "¿Quién sigue?" → "¿O…" (0,56 s) y las de cambio de bloque (0,44–0,46 s).
- Los "…" del subtítulo marcan esas pausas. La palabra que cierra cada frase suele ser la clave ("zapatos", "minuto", "lata", "copa", "Kaká").

## 2. Estructura

| Tramo | Qué hace | Imagen |
|---|---|---|
| 0–7,6 | **Gancho paradoja**: ganó un Mundial limpiando zapatos, sin jugar un minuto. | Ronaldo limpiando un botín embarrado; panel "MINUTOS JUGADOS 0". |
| 7,6–18,2 | **Contexto + burla**: el más chico, frenos, "boca de lata". | Foto 1994 → fila del plantel → insignia "17 años" → compañeros que se ríen → lata que cae. |
| 18,2–24,2 | **Humillación**: la estrella lo manda por café y a limpiar. | Romario en un trono; Ronaldo con el café y los botines. |
| 24,2–29 | **Lo que está en juego**: 7 partidos, todos desde la banca. | Tablero de 7 casilleros que se llena de pelotas; "0 min" en cada uno. |
| 29–33,6 | **Giro**: "Pero no perdía el tiempo". | Romario gambetea; Ronaldo mira desde la banca. |
| 33,7–38,4 | **Premio 1**: ganan en penales; el chico de los zapatos levanta la copa. | Penal, marcador, todos levantan los brazos, rayos y confeti. |
| 38,5–44,8 | **Premio 2 con salto de tiempo**: 8 años después, 8 goles, 2 en la final. | Contador de años 1994→2002, día→noche; contador de goles. |
| 44,9–50 | **Espejo**: "¿Y sabés quién casi no jugó…? Kaká". | Jugador de espaldas con "?" → Kaká. |
| 50–55 | **Mensaje al que mira**: "si hoy te toca la banca… ya viene tu turno". | Asiento vacío con flechas; cartel "¡ENTRA! TÚ". |
| 55–60,2 | **Preguntas para comentar**: SÍ / NO; "¿Quién sigue?". | Botones SÍ/NO; burbujas de comentarios falsas. |
| 60,2–63,3 | **Vuelta al principio + like**. | La toma del arranque, otra vez; botón de corazón. A los 63,27 el reel arranca de nuevo, sin costura. |

Es el molde de Ricks Clips (burla → giro → premio) con dos premios y una moraleja. No tiene chistes: el gancho emocional es la revancha.

## 3. Tomas y cámara (medido)

**11 cortes secos en 63 s** (7,63 · 18,23 · 24,2 · 33,67 · 35,53 · 38,47 · 41,1 · 44,87 · 55,1 · 57,47 · 60,23), más el salto al principio en 63,27. Además, unos **10 reencuadres hechos con la cámara** (golpes de zoom) dentro de una misma toma. Resultado: **algo cambia de encuadre cada 2,5 a 3 s**.

Medido con seguimiento de puntos (OpenCV), separando la hinchada del frente:

| Qué hace la cámara | Cuánto | Dónde |
|---|---|---|
| **Quieta del todo** | 0 % de zoom | Arranque (0,2–4,4), banca (51,6–54,6), vuelta final (60,4–62,9). Son tomas con una acción en bucle (limpiar, mirar). |
| **Empuje lento** | +6 a +12 % por segundo, solo en el frente | Preguntas y suspenso: "¿Y sabés quién…?" (+44 % en 3,6 s), los goles (+30 % en 3,3 s), "¿Tú le habrías…?" (+19 % en 2 s). |
| **Golpe de zoom** (reencuadre) | 15 a 64 % por segundo durante 0,3–0,6 s, con arranque y frenada suaves | 5,2 (sale de la cara a la banca), 13,6 (entra a la cara), 20,0 (sale del trono), 22,0 (entra a los botines), 50,0 (sale de Kaká). |
| **Giro leve** durante el golpe | 2 a 6° que se acomodan al frenar | 22,0 (−6°), 50,0 (+4°). Le da el toque de cámara en mano. |
| **Paralaje (el 2.5D)** | En un golpe de zoom, la hinchada escala ≤ 5 % y los personajes 15–60 % | 20,0–21,1: hinchada 0,99 / personajes 0,71. 30,0–30,6: 0,89 / 0,34. 50–51,2: 0,95 / 0,50. |

- Nunca hay vuelos raros ni travellings largos: o está quieta, o empuja lento, o da un golpe corto y se queda.
- El primer plano más cerrado (los frenos, 14,8 s) deja la cabeza en ~42 % del ancho.
- **El final es el principio**: 60,23 corta a la misma toma del segundo 0 (Ronaldo limpiando el botín). El reel se repite sin costura.

## 4. Subtítulos (medido)

- **Lugar: arriba.** Primera línea centrada en y ≈ 367 px y segunda en ≈ 435 px (en 1080×1920). Hasta 2 líneas, 3 a 6 palabras por línea, ancho máximo ~900 px, centrado. Las caras quedan siempre debajo (y ≈ 500–900).
- **Letra:** sans redondeada muy gruesa (tipo Fredoka / Baloo), altura de mayúscula ~45 px (cuerpo ~62 px), espaciado entre letras amplio. Crema (#F8F4E6) con sombra suave hacia abajo, **sin borde duro**. Detrás hay un velo azul oscuro que baja desde arriba para que se lea sobre la hinchada.
- **Entrada letra por letra, al ritmo de la voz:** cada letra sube ~25 px desde abajo, entra girada (±10–15°), chica (60 %) y transparente, y se acomoda en ~4 cuadros. Entre letra y letra hay 1 cuadro (33 ms): se ve una ola. Una palabra de 5 letras tarda ~8 cuadros en quedar completa.
- **Karaoke:** la palabra que se está diciendo va **amarilla** (#F5CB4A) y un ~8 % más grande. Cuando arranca la siguiente, vuelve a crema y a su tamaño en ~3 cuadros. La última palabra de la frase queda amarilla durante la pausa: por eso la clave va al final.
- **Maquetado fijo:** cada palabra aparece en su lugar final; la línea nunca se re-centra mientras se escribe.
- **Salida:** todo el bloque se desvanece en ~4 cuadros cuando arranca la frase siguiente (a veces se pisa 2 cuadros con la primera letra nueva).
- **Bloques por puntuación:** cambian en ".", "?", "!", ":" y "…".
- **Contra la voz:** cada palabra del subtítulo y cada gráfico llegan **0,2–0,4 s después de que la palabra empieza a decirse**: caen en la sílaba fuerte o al final de la palabra, nunca antes. Ejemplos: "17" se dice a los 10,49 y la insignia salta a los 10,79; "lata" va de 17,19 a 17,41 y la lata cae justo en ese tramo; "levantó" va de 36,63 a 37,39 y la copa aparece a los 37,05; "like" termina a los 62,05 y el corazón se pone rojo a los 62,03.
- **El subtítulo resume la voz:** saca "el", "y", "dale" y otros conectores.

## 5. Gráficos de dato (medido)

Todo número que se dice **aparece en pantalla**. Cada gráfico entra con rebote, nunca dos a la vez.

| Pieza | Cómo es | Cómo entra (cuadros a 30/s) |
|---|---|---|
| Panel oscuro con número ("MINUTOS JUGADOS 0") | Rectángulo redondeado casi negro (#0a0a12), borde fino más claro, título dorado, número rojo enorme con brillo. | Sube desde atrás del personaje y crece de 60 % a 105 % y a 100 % en 6 cuadros; el título aparece en 4; el número se prende (de oscuro a rojo con halo) en 6 más. |
| Insignia ("17 años") | Cuadrado redondeado amarillo con degradé (#FFD84A → #F2B200), borde verde, número grande y "años" chico. Para comparar, los demás llevan insignias blancas (26, 28, 30). | Nace en la cintura del personaje: 0 → 125 % → 100 % en 8 cuadros. |
| Tablero de casilleros ("PARTIDOS DE BRASIL") | 7 aros vacíos en un panel oscuro. | Una pelota por casillero entra volando desde abajo a la izquierda con estela, cada ~5 cuadros; el aro se prende verde al recibirla. Después aparece "0 min" debajo de cada uno. |
| Contador de goles | Números grandes con bisel y degradé azul. | Cambia en cada gol (1, 3, 4, 6, 8) con un salto de tamaño; el último se vuelve dorado, con confeti. |
| Contador de años | 1994 → 2002, con bisel. | Un año cada ~4 cuadros; el cielo pasa de día a noche mientras cuenta; 2002 se vuelve dorado con un salto. |
| Marcador de penales | Tablero chico oscuro: "PENALES / BRASIL 3 / ITALIA 2". | Aparece con el plano. |
| Botones SÍ / NO | Píldoras verde y roja con borde blanco. | SÍ crece con rebote; NO, 8 cuadros (0,27 s) después. |
| Burbujas de comentario | Píldoras blancas con un avatar de color y el texto ("¡Rivaldo!", "¡Zidane!", "¡Cafú!"). | Una cada ~8 cuadros, en lugares alternados. |
| Botón de like | Círculo blanco con corazón gris. | Espera 1,3 s; en la palabra "like" se vuelve corazón rojo que crece (100 → 140 → 110 %) y suelta 12–15 corazoncitos en 0,3–0,5 s. |
| Flechas y asiento vacío | Flechas amarillas que rebotan sobre un asiento iluminado. | Rebote continuo. |
| Cartel "¡ENTRA! TÚ" | Cartel de LED del cambio, con "TÚ" en verde. | Sube como el panel. |
| Objeto literal del apodo | "Boca de lata" → una lata con cara sonriente. | Cae girando desde arriba a la derecha (6 cuadros), pega en el hombro, rebota 2 veces y queda balanceándose con un brillo. |

## 6. Personajes y actuación (medido)

- **Diseño:** semi-realista y simpático. Cabeza algo grande (~1/5 del cuerpo), cara con nariz, orejas, cejas, pelo con volumen y piel con un lado más oscuro. Camiseta con número, cuello y escudo; short; medias; botines. Sin contorno negro grueso: el borde sale del sombreado.
- **Marioneta:** cabeza, torso, brazo en 2 partes, piernas; cada parte gira sobre su bisagra. Vistas de frente, de espaldas (el "?" y el que patea el penal) y de perfil para caminar.
- **Movimiento interpolado a 30 cuadros** (todos los cuadros cambian; no anima "a dos").
- **Quietud viva:** la cabeza casi no se mueve en el arranque; parpadeo cada 3–5 s (Ronaldo parpadea en 1,50–1,70: unos 6 cuadros). Las banderas de la hinchada flamean siempre y las nubes derivan.
- **Acciones en bucle:** el cepillado del botín es una pasada cada ~0,5 s, con trozos de barro que saltan con gravedad y giro, cada uno distinto.
- **Caras por estado:** sonrisa con frenos, risa de los compañeros (boca abierta, cabeza que rebota), Romario canchero (parpadeo lento, 5 cuadros cerrado, mentón arriba).
- **Reacciones de grupo en 3 cuadros:** en "levantó" todos levantan los brazos a la vez (37,05–37,15).
- **Luz que toca al personaje:** cuando el botín limpio refleja la copa (2,9 s), la cara de Ronaldo toma un tono dorado.
- **Transformación:** en el paso del tiempo el personaje gira y se convierte en el Ronaldo de 2002 (#9, rapado).

## 7. Escenarios y color (medido)

- **Capas, de atrás para adelante:** cielo (degradé, sol con halo, nubes planas) → hinchada (plancha de gente chiquita con banderas) → cartel de publicidad con el contexto ("BRASIL · MUNDIAL 94", después "MUNDIAL 2002") → banca de asientos azules o arco → pasto con franjas → personajes y utilería.
- **Paleta de día** (saturación ~60 %, brillo ~70 %): cielo #61A9E3 / #428ED5, azul profundo #2F5E98, pasto #3EA752 / #34803E, amarillo #E9C424, piel #9F704C, crema #F1F1E5, rojo #E33B4A.
- **Noche** (brillo ~48 %): azul noche #0A0F2E con halos de reflectores; el pasto y el amarillo siguen saturados.
- **Paneles** casi negros (#09080E) para que el número sea lo único que brilla.
- **Guion de color:** día en 1994, noche en 2002. El paso del tiempo se ve en el cielo.

## 8. Transiciones (medido)

1. **Corte seco** en el arranque de una frase nueva (la mayoría).
2. **Golpe de zoom** de 0,3–0,5 s para reencuadrar sin cortar.
3. **Flash blanco + polaroid** (7,63): 1 cuadro blanco que se apaga en ~0,3 s sobre una foto inclinada −3° en un fondo de rayas verdes; la foto deriva apenas; después la cámara **entra a través de la foto** (8,95–9,45) y la foto se vuelve la escena viva.
4. **Paso del tiempo** (38,47): contador de años, cielo de día a noche, el personaje cambia.
5. **Revelación desde el cielo** (57,47): corte al cielo azul y la cámara baja hasta los jugadores.
6. **Vuelta al principio** (60,23): la última toma es la primera. La placa negra de 63,27 en adelante es de Instagram, no del video.

## 9. Sonido (medido en la grabación con audio)

Separado en voz, música y efectos con `rea-video stems`. Tiempos pasados al archivo A.

**Mezcla**
- Todo el reel a **−14,1 LUFS** (lo que pide Instagram), con picos de +0,2 dB y muy comprimido (rango de 3 LU): suena parejo de punta a punta.
- **La voz manda:** sola mide −14,3 LUFS, casi lo mismo que la mezcla.
- **Música:** −28,6 LUFS, unos **14 dB por debajo de la voz**, pareja todo el video (sin subidas en los premios). Ritmo de ~112 por minuto. Baja un poco en los últimos 2 s y está baja al arrancar, así la vuelta al principio no se nota. El nombre que aparece en la marca de agua de la descarga es "Rock The World (Slow…)", de la biblioteca de Instagram.
- **Efectos:** −32,9 LUFS en total. Suenan solo el 10 % del tiempo, pocos y puntuales. No se separa una hinchada de fondo; si la hay, va metida en la música.

**Voz**
- Masculina, tono medio (mediana 152 Hz), con mucha melodía: se mueve en un rango de 12 semitonos (cuenta, no lee).
- Español neutro. Ritmo y pausas: sección 1.

**Qué suena y cuándo**

| Momento (s) | Qué se ve | Cómo suena |
|---|---|---|
| 3,22 | Brillo dorado del botín limpio | Tic agudo y cortito (chispa) |
| 5,27 | Golpe de zoom de la cara a la banca | *Whoosh* grave de 0,8 s |
| 5,96 / 6,51 / 6,74 | Sube el panel "MINUTOS JUGADOS" y se prende el 0 | *Whoosh* agudo que sube, y un golpe agudo cuando se prende el número |
| 7,81 / 9,11 | Flash de la foto / entrar a la foto | Muy suaves (casi no se oyen) |
| 14,25–14,8 | Empuje rápido a la cara con frenos | *Whoosh* agudo |
| 20,41 | Golpe de zoom del trono al plano abierto | *Whoosh* medio |
| 23,78 | Antes del corte al tablero | Golpe grave con cola |
| 24,62 → 26,03 | Las 7 pelotas entran a los casilleros | Un *swish* agudo por pelota, cada ~0,23 s |
| 30,33 | Golpe de zoom | Golpe grave corto |
| 31,31 / 31,95 | Romario toca la pelota | Toque medio con cola |
| 35,00 | El penal | Chasquido agudo |
| 36,49 | Medio segundo antes de la copa | **Golpe grave que sube** (el más fuerte del video): anticipa el premio |
| 41,57 → 43,12 | Cada gol de Ronaldo (contador) | Un *swish* agudo por gol, cada ~0,31 s |
| 52,34 | La pelota que rueda por la banca | Golpe seco |
| 55,71–56,77 | Botones SÍ y NO | *Swish* agudo en cada uno, cuando quedan de tamaño completo |
| 58,23–58,94 | Burbujas de comentario | *Pop* medio-grave en cada una |
| 61,03–62,04 | Botón de corazón y like | Dos golpes suaves y un brillo agudo cuando se pone rojo |
| 62,68 / 63,14 | Antes de volver al principio | Dos golpes secos graves |

**Lo que dice esto:** no todo lleva sonido. Suenan los movimientos de cámara (*whoosh*), las cosas que vuelan o se cuentan (un *swish* por objeto, al ritmo de la cuenta), los botones y burbujas (*pop*) y un golpe grave antes del premio. Los parpadeos, la lata, la chispa de Romario y la foto casi no suenan.

## 10. Cómo repetir el REA

```
$env:PYTHONUTF8 = "1"
rea-video --lang en decompose <video.mp4> -o <carpeta> --no-vlm --no-asr --ocr-lang en --lang en
rea-video --lang en review <carpeta>          # arma las tareas de revisión visual
# completar <carpeta>/review_answers.json mirando los cuadros
rea-video --lang en apply-review <carpeta> --by claude
rea-video --lang en clean-paths <carpeta> --apply   # antes de copiar texto al repo
```

- Sin `PYTHONUTF8=1`, la ayuda de `rea-video` se cae en la consola de Windows.
- El reconocimiento de voz de `rea-video` no hace castellano: la voz se transcribe aparte con `faster-whisper` (modelo `large-v3` ya bajado).
- Para separar voz, música y efectos: `rea-video --lang en stems <video> -o <carpeta>` (en el archivo sin audio no sirve, obvio).
- Para alinear dos copias del mismo reel, compará los cortes (`ffmpeg … select='gt(scene,0.15)',showinfo`).
- El paquete completo (cuadros, hojas, tiras, informe HTML, medición de cámara, las pistas separadas y la transcripción) quedó en `investigacion/descargas/detras-del-balon/`, sin versionar.
