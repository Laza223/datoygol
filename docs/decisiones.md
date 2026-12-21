# Decisiones y verificaciones

Lo que está acá manda sobre `docs/contexto-maestro.md` cuando se contradicen.

## Decisiones de Lazar (2026-12-18)

| Tema | Decisión | Reemplaza a |
|---|---|---|
| Foco | Las trampas del fútbol (vacíos legales, mecanismos, cómo alguien burló el reglamento) + fútbol argentino absurdo (AFA, promedios, torneos raros, dirigentes). | "Curiosidades, reglas raras, táctica, física" del contexto maestro. |
| Formato visual | Personajes 2D simples con contorno negro dentro de un mundo 3D, estilo Ricks Clips, siguiendo el video de Cimientos IA. | Cancha esquemática O/X, vista cenital, Voronoi (sección 5 del contexto). |
| Motor | HyperFrames + Three.js. | Remotion (plan anterior, rechazado). |
| Humor | Ácido y picante, con nombre y apellido. Reglas en `manual/humor.md`. | "Cero tono de tráiler épico" sigue vigente; el humor es nuevo. |
| Narrador | Sin decidir. Se prueba la misma escena con la pelota en pantalla y sin avatar. | — |
| Voz | ElevenLabs texto a voz. | La recomendación del contexto (voz propia o Voice Changer). Riesgo asumido. |
| Letras | De 1 a 3 palabras, blancas con borde negro, un poco debajo del centro (así lo hace la referencia, medido). Se ajusta al ver la escena. | Subtítulos de 2 o 3 palabras. |
| Alcance de la primera tanda | Sistema completo + video #1. | Lote de 5 Reels. |
| Paquetes | Solo pnpm. Nunca npm ni npx. | — |
| Cómo se produce | Primero el sistema repetible: el procedimiento del video de Cimientos IA en pasos con comando propio (`docs/procedimiento.md`). Sonnet dirige, Opus construye. El modelo más caro no produce personajes, motor ni videos; a lo sumo escribe guiones, y siguiendo la estructura de los manuales. | El plan donde la sesión hacía todo de corrido. |

## Storytelling y ganchos (2026-12-18)

- La fórmula base es la de Franco Pisso: normal → conflicto → nuevo normal; emoción, identificación y simpleza; específico y curiosidad. Adaptada en la skill `storytelling`.
- El gancho se escribe antes que el guion y se elige entre 12 opciones armadas con 6 palancas (skill `gancho`). Respaldo y límites de cada palanca en `.claude/skills/gancho/sesgos.md`.
- Ninguna palanca está probada en video corto: la prueba es nuestra retención a los 3 segundos, que se anota en `aprendizaje/`.
- Las cifras "70 % de atención y 47 % de retención, según Harvard" del video de Pisso no se usan: no encontramos la fuente.

## Primeras historias (elegidas por Lazar, 2026-12-18)

1. **Barbados–Granada 1994** (n.º 1 del banco). Va primero y es la de la escena de prueba.
2. La elección de la AFA 38 a 38 (n.º 10).
3. El Cóndor Rojas y la navaja (n.º 4).
4. 1988/89: penales en cada empate (n.º 11).

Pendiente antes de escribir el guion de Barbados: el minuto del gol en contra (87) y la fecha exacta (27/1/1994) tienen una sola fuente.

## Investigador en lote (Lazar, 2026-12-21)

- **El Investigador trabaja en lote:** 12 candidatos por corrida, 2 por pilar, como briefs JSON (`historias/brief_candidato.json`). El Juez los veta o los puntúa, Lazar elige entre los 3 mejores y el brief elegido le llega **intacto** al Guionista (`videos/NNN-*/brief.json`). Se corre con `/historia lote`, o solo desde `/reel` cuando el banco está corto.
- **El esquema es el de Lazar, con un campo más:** `datos_verificados`, cada dato con sus 2 links. Así el Juez y el Guionista saben qué fuente respalda qué dato (regla dura 1).
- **Los 6 pilares son ángulos, no carriles nuevos.** Toda historia pasa por el ADN del canal: trampa, vacío legal, avivada, mecanismo oculto o absurdo real. Si no lo tiene, el Juez la veta. Límites: `micro_tactica` solo para engaños, avivadas o trampas tácticas; `datos_contraintuitivos` solo para paradojas que exponen un sistema roto; `efecto_mariposa` solo si lo dispara un papelón, un error insólito o una avivada. Detalle en `manual/foco.md`.
- **El absurdo se abre a todo el mundo**, con buena cuota argentina y sudamericana. La promesa del canal no cambia.
- **Duración: de 45 a 80 segundos** para los dos formatos; reemplaza 1 a 2 minutos. Hasta 90 s solo en un Dato con 4 o más giros reales sin relleno. El motivo: retención y velocidad de producción en lote. Las reglas visuales y de animación del estilo 3 no cambian. *Que la Polémica también vaya a 45–80 s lo asumió Claude, porque Lazar pidió cambiar "el rango" de `revisar-guion`.*
- **Historial de temas:** `historias/historial_temas.json` lista todo lo que ya se tocó (publicado, en producción, en banco, aprobado, descartado) para no repetir. `/aprender` le suma las métricas de cada pilar, y con eso los lotes siguientes reparten la cuota.
- **Primer lote (2026-12-21):** 12 briefs, 6 aprobados por el juez. Lazar eligió **West Ham y Tevez** (CAND_001) para el video 003 (`videos/003-west-ham-tevez/brief.json`). Quedan aprobados en espera: pelota de playa (005), el Togo falso (004), el gol fantasma de Helmer (006), el príncipe de Kuwait (003) y el pase atrás (010).
- **Validador:** `pnpm run revisar-lote <archivo>` chequea el esquema, los 6 pilares, los 3 giros, los 2 detalles, las 2 fuentes por dato y los repetidos.

## Look (elegido por Lazar, 2026-12-19)

- **Sin avatar.** No hay narrador en pantalla: la voz narradora va de fondo, en off, sobre un mundo 3D con personajes planos con contorno negro. Se descartó la pelota narradora.
- La vara visual es el faro de Cimientos IA y, por encima, Ricks Clips. Nunca se le muestra a Lazar una imagen que no salga del motor.
- Motor: `motor/` (HyperFrames + Three.js). Prueba de referencia: `motor/pruebas/escena-01/`.
- **Estilo 2 (2026-12-19, reemplazado por el estilo 3 el 2026-12-20):** 2.5D de recorte liviano. Sin sombras reales, sin luces realistas, sin revelado; 2D (HTML/SVG + GSAP) por defecto; expresividad por timing y actuación; subtítulos abajo. Paleta cálida de atardecer como en Barbados. Reglas en `manual/animacion.md`. Render en dos modos: borrador 540×960 y final 1080×1920, ambos a 30 cuadros por segundo.
- **Barbados (001) archivado como prueba de laboratorio** (Lazar, 2026-12-19): no se publica ni se rehace con el guion viejo. Sirvió para armar el sistema, el juez y el estilo 2. El próximo es el reel #2, con guion de 40 a 45 s.

## Estilo 3: marionetas 2D con cámara de capas (Lazar, 2026-12-20)

- **Reemplaza al estilo 2.** Después de ver el borrador del reel #2, Lazar dijo que no era el estilo que quería. Eligió como vara un reel de @detrasdel_balon (Ronaldo limpiando los zapatos de Romario): "es el contenido con el que quiero salir con Dato y Gol… es fácil y rápido de hacer… no más vueltas".
- **Qué es:** ilustración vectorial con sombreado suave, personajes de marioneta, escenarios por capas con paralaje (2.5D), subtítulos arriba letra por letra con karaoke, gráficos con rebote para cada número y la vuelta al principio al final. Todo 2D (SVG/HTML + GSAP en HyperFrames), **sin Three.js**. Reglas en `manual/animacion.md`; desarme medido en `investigacion/rea/detras-del-balon-ronaldo/desarme.md`.
- **Muy parecido, pero nuestro:** voz rioplatense y humor ácido, personajes propios (cachetes, ojos con brillo, contorno fino), colores propios en los subtítulos y el sello "DATO". Como la referencia, la última toma es la primera y el reel vuelve a empezar solo.
- ~~**Duración: de 1 a 2 minutos** para los dos formatos.~~ Reemplazado el 2026-12-21 por 45 a 80 s (ver "Investigador en lote").
- **Zonas seguras:** siguen los topes de Instagram. Los subtítulos pasan **arriba** (y 320–500), como en la referencia. Nada que haya que leer debajo de y = 1.380 ni sobre los botones de la derecha. *Lo decidió Claude; si Lazar los quiere abajo, se vuelve a la franja de abajo.*
- **Se mantiene de los estilos anteriores:** sin narrador en pantalla, humor fuerte, reglas de actuación (nadie congelado, reacciones que escalan, sin poses en T), cámara con peso, un gag por remate, render en dos modos y todo determinista.
- **Sonido medido** con una segunda grabación con audio (2026-12-20): mezcla a −14 LUFS, música 14 dB debajo de la voz y pareja, efectos pocos y con motivo. Reglas en `manual/animacion.md`, sección 11. La placa final de 4 s y la marca de agua de la descarga son de Instagram, no del video: el reel dura 63,3 s y vuelve a empezar solo.
- El motor 3D (`motor/`, estilo 2) queda archivado.

## Motor del estilo 3 (aprobado por Lazar, 2026-12-20)

Paso 2 (`/personaje-y-motor`) corrido entero. Piezas en `motor/estilo3/`; qué hace cada una, en `motor/README.md`.

- **La marioneta: la variante A, semi-realista** (cabeza de 1/5 del alto, la más parecida a la referencia). B (cabezona) y C (estilizada) quedan en el código como opciones, sin usarse.
- **Ojos más reales, no de anime** (pedido de Lazar al ver el elenco): iris chico con blanco alrededor, pupila marcada y un solo brillo chico.
- **Elenco y estadio aprobados:** "está muy bien todo: movimiento de cámara, animaciones, gestos, casi todo". El estadio va por capas, de día y de noche, y hay banca. El golpe de zoom es de 1,7× en 0,5 s y deja la cabeza en el 35 a 42 % del ancho.
- **Kit aprobado:** subtítulos letra por letra con karaoke y los 12 gráficos con rebote ("me gustó").
- **Letra: Baloo 2** (OFL, permiso de Lazar el 2026-12-20): ExtraBold para los subtítulos y Bold para los gráficos, los números de las camisetas y los carteles. Está en `motor/estilo3/fuentes/` con sus créditos. Se probó primero Fredoka en los pilotos; **Lazar eligió Baloo 2 mirando las dos lado a lado (2026-12-21)** y Fredoka se descartó.
- **Los pilotos se hicieron con historias que ya teníamos** (pedido de Lazar): los primeros 13 a 15 s de Barbados y de River-Boca, con las voces reales. Están en `motor/pruebas/estilo3-piloto-*`. Lazar aprobó el motor con esos dos pilotos.
- **El subtítulo resume la voz solo sacando muletillas** ("dale", "eh", "bueno"). Los artículos y los conectores no se sacan, y **una cita entre comillas no se toca nunca**: en el primer piloto salió "Es torneo más importante" y lo frenó Claude.
- Render: un piloto de 15 s sale en ~40 s en borrador y ~1 min en final (1080×1920). Es entre 15 y 30 veces más rápido que el estilo 1, que tardaba ~2 s por cuadro.


## Formatos y actualidad (Lazar, 2026-12-19)

- Dos formatos: **Dato** (historias como Barbados) y **Polémica** (comparaciones, "quién es más grande", mitos para bajar, con opinión venenosa). Detalle en `manual/formatos.md`.
- La actualidad entra por un carril rápido: solo datos firmes, 2 fuentes del día y sin rumores.
- El veneno va en la opinión, nunca en el dato. Sigue sin afirmarse ningún delito no probado.
- En las Polémicas se puede cargar a hinchadas enteras.
- Meta: 2 videos por día (un Dato y una Polémica). Se arranca con uno de cada uno cada dos días.

## Sonido y voz (Lazar, 2026-12-19)

- **Sonidos: Earshot y Openverse, solo CC0.** Earshot fabrica los efectos sin grabaciones ajenas (licencia MIT). Openverse se usa para lo que Earshot no logra, y solo con archivos CC0. Cada sonido se anota en `videos/NNN-*/creditos.md`. **Epidemic no** (la biblioteca de real-sfx de la fábrica de contenido no se usa acá).
- **Voz del reel #1:** la genera Lazar a mano en la web de ElevenLabs, plan Free. Ojo: el plan Free no permite uso comercial y pide dar crédito; para monetizar hace falta Starter. Igual va la etiqueta de IA al publicar.
- **CTA en todos los videos:** ver `manual/cta.md`.

## Lo que sigue vigente del contexto maestro

- Rigor: nunca inventar datos, fechas, citas ni resultados. Lo no verificado se dice.
- Las 3 puertas binarias (sección 4.1).
- El arco de 7 etapas (sección 4.2) como chequeo. El molde principal sale de `investigacion/hoja-de-reglas.md`; la duración es de 45 a 80 segundos desde el 2026-12-21 (antes, 1 a 2 minutos con el estilo 3).
- Lenguaje concreto y lista negra (sección 4.3).
- La numeración de la serie va solo en pantalla.
- No copiar el melodrama de Elefutbol.

## Verificaciones (2026-12-18)

- **Meta y la etiqueta de IA.** El artículo de Meta de abril de 2024 tiene una actualización fechada el 2 de diciembre de 2026: desde ese día el contenido realista de IA sin etiqueta, y en algunos casos el perfil que lo sube, deja de aparecer en recomendaciones de Instagram y Facebook. Nombra el audio que suena real. No dice que el contenido etiquetado pierda alcance, ni que no lo pierda. Fuente: https://about.fb.com/news/2024/04/metas-approach-to-labeling-ai-generated-content-and-manipulated-media/
  → Regla: todo video con voz de ElevenLabs se publica con la etiqueta de IA activada.
- **ElevenLabs.** El plan Free no permite uso comercial y obliga a dar crédito. Starter: USD 6 por mes, 30.000 créditos, licencia comercial. Fuente: https://elevenlabs.io/pricing
- **HyperFrames.** Es de HeyGen, de código abierto, pide Node 22.19+ y FFmpeg. Fuente: https://github.com/heygen-com/hyperframes
- **yt-dlp.** El comando de la sección 6.3 del contexto tiene el link mal pegado (formato markdown dentro de las comillas). Además, el listado rápido (`--flat-playlist`) no trae las vistas en `/shorts`; en `/videos` sí.
- **Ricks Clips.** Vistas y duración de sus últimos 45 videos en `investigacion/datos/ricksclips-shorts.tsv`. Chistes cortos (hasta julio): mediana 110.000 vistas. Historias de 40 a 68 segundos (desde octubre): mediana 8 millones.
- **Zonas seguras de Instagram.** No hay cifra oficial para Reels orgánicos. Las cifras que circulan (14 % arriba, 35 % abajo, 6 % a los costados) vienen de la guía de anuncios de Meta.

## Sin verificar todavía

- Las cifras del informe original (sección 2 del contexto maestro) no las revisé.
- La cifra de 300 millones de vistas de Ricks Clips sale del video de Cimientos IA.
