# Escena 01: prueba del motor (15 s)

Texto PROVISORIO (no es el guion; no hay voz): "Iban ganando 2 a 1 y se hicieron un gol en contra. A propósito. Resulta que Barbados necesitaba ganar por dos."
Las letras van a mano, a unas 3 palabras por segundo con pausas.

- `b-sin-avatar/`: sin narrador en pantalla.
- `a-pelota/`: lo mismo + la pelota narradora en dos momentos (en la red con la ceja levantada, y al lado del hincha, harta).
- `escena.js`: la escena (elenco, tomas, luz). `preparar.mjs` copia el motor y la escena adentro de las dos carpetas.
- `comparacion-1.png` (ronda 1) y `comparacion-2.png` (ronda 2): nuestros cuadros al lado de la referencia. Tienen cuadros de otros canales: son para estudiar, no se publican.

## Tomas

| Segundos | Toma | Qué pasa |
|---|---|---|
| 0 – 5.3 | viaje | Plano general del estadio al atardecer → el marcador 2-1 → baja a la cancha → el de Barbados patea a su propio arco → la cámara sigue la pelota hasta la red (los fotógrafos disparan). |
| 5.3 – 7.15 | arquero | Primerísimo plano del arquero sorprendido → viaje hasta la pelota en la red (en A: la narradora levanta la ceja). |
| 7.15 – 9.6 | marcador | Contrapicado desde la cancha: el arco adelante, la hinchada y el marcador pasa de 2-1 a 2-2. Se prenden las torres de luz. |
| 9.6 – 15 | hincha | Hincha en la cabecera, sin entender (aparece un "?"); en A la pelota cae al lado, harta. Al final la cámara se aleja y se ve el estadio de noche con el 2-2. |

## Cómo se prepara y se renderiza

```
node motor/pruebas/escena-01/preparar.mjs
pnpm exec hyperframes snapshot motor/pruebas/escena-01/b-sin-avatar --at 0.3,3.5,5.6,8.9,11.6
pnpm exec hyperframes render motor/pruebas/escena-01/b-sin-avatar --quality draft -o motor/pruebas/escena-01/renders/b-sin-avatar.mp4
```

## Tiempos de render (esta PC)

- Borrador de 15 s (450 cuadros, 1080x1920): **12 min 28 s (B) y 12 min 42 s (A)**. WebGL por software (SwiftShader), 3 procesos de Chrome; ~2,4 s por cuadro por proceso.
- Con `--browser-gpu` (la placa de la PC): 2 s de video en 75 s de captura (~37 s por segundo de video, contra ~48 por software). Mejora poco: el cuello es leer cada cuadro de la placa.
- `hyperframes check`: ~1 min. `snapshot` de 4 cuadros: ~30 s.
- Para bajar: renders de trabajo a 15 cuadros por segundo (`--fps 15`, la mitad), sombras de 1024 en planos generales, y borradores de un solo tramo con `--start/--end`.

## Comparación con la referencia

### Ronda 1 (`comparacion-1.png`)
- Pasto casi negro en las zonas en sombra: luz ambiente violeta sobre pasto verde = casi nada, y el "desgaste" del área multiplicaba en lineal. → luz ambiente más clara, sol más alto (16°), el desgaste pasa a ser una máscara que mezcla con color tierra.
- Personajes oscuros (el arquero se leía como mancha): los cartones planos pasan por el revelado (ACES) y se apagan. → tinte de luz por encima de 1 en los cartones.
- La acción quedaba chica en cuadro (el de Barbados era un muñequito); en Ricks Clips el personaje ocupa medio cuadro. → cámara más cerca en la patada.
- Butacas como cubos amarillos saturados en primer plano. → butacas con respaldo redondo, pata y colores apagados.
- Fondo sin profundidad en planos cortos. → desenfoque de fondo (profundidad de campo) automático en planos cortos.
- Cielo plano. → rayos de sol y nubes de dibujo con borde iluminado.
- Toma del arquero mal encuadrada y el marcador cortado en el contrapicado. → reencuadres.
- Sumado: fotógrafos de los 90 al costado del arco que disparan con el gol.

### Ronda 2 (`comparacion-2.png`)
Qué ya se parece: el cielo de atardecer y la paleta violeta-naranja del faro; personajes planos con contorno grueso dentro de un mundo 3D con sombras; cámara que viaja sin parar con desenfoque de movimiento; primerísimos planos con fondo desenfocado; letras una por vez.

Qué todavía no llega (honesto):
- **El mundo de Ricks Clips tiene muchísimo más detalle y material**: piedra, tela, oro, velas, ventanales, cada superficie con textura pintada y luz que rebota. Nuestro estadio tiene volumen y gente, pero las superficies son simples (cemento, pasto, chapa) y se nota "hecho por código" en los primeros planos de las tribunas.
- **La luz de Ricks Clips tiene rebote y oclusión** (rincones oscuros, bordes iluminados). La nuestra es sol + ambiente + sombras: se ve más plana.
- **La noche** nuestra es azul parejo; la de ellos tiene luna, faroles cálidos y contraste fuerte entre luz y sombra.
- **El faro (Cimientos)** está más cerca de nuestro nivel que Ricks Clips: modelos simples con textura y mucho color. En eso estamos parejos o arriba en cantidad de elementos; ellos ganan en la gradación de color (todo tirado a rosa) y en el desenfoque de movimiento más fuerte.
- La hinchada de lejos funciona; de cerca son caritas simples. Está bien para el fondo, no para un primer plano.

### Ronda 3 (`comparacion-3.png`, solo la B)
Lazar eligió la B (sin avatar, voz en off). La A quedó como está, sin tocar.
Render: `renders/b-sin-avatar-r3.mp4`, 30 fps, 1080x1920, 15 s, **14 min 30 s**.

Qué se hizo, en el orden pedido:
1. **Tribunas**: cemento gastado pintado por código (manchas de humedad, chorreaduras de óxido, pintura azul y amarilla saltada, grietas) y rincones oscuros donde el escalón toca la contrahuella y donde el muro toca el piso. Butacas nuevas tipo "balde" (asiento y respaldo curvos sobre una pata), 5 % faltantes y 20 % descoloridas por el sol.
2. **Luz**: borde iluminado en todos los materiales del estadio (más fuerte de noche y con los focos). El rebote quedó falso (oclusión pintada en el shader de la tribuna), no calculado.
3. **Noche**: cielo más oscuro, menos luz ambiente, luz de torres cálida. Dos torres nuevas a los costados del marcador que se ven prender en el contrapicado; las seis se prenden de a una, con halo en el foco y haz que se desvanece en los bordes. Lo que queda lejos de la cancha se oscurece de noche (el estadio es la única isla de luz).
4. **Hinchada**: 96 hinchas distintos (antes 64) con ojos con blanco, cejas que marcan el gesto (risa, grito con lengua, "o", bronca, dientes, cara de nada), anteojos, bigote, barba, bufanda, pelo largo, rulos, pelados, vinchas, pintura de cara, manos a la cabeza, cuerpos más gordos o flacos.
5. **Final**: grúa que sale del hincha y sube hasta ver el estadio entero de noche, con el mar y los cerros oscuros atrás.
6. **Nubes**: fuera las manchas del cielo; ahora son nubes de dibujo (bolas con base plana, claras arriba y violetas abajo) como cartones lejanos que toman el color de la hora.

Qué mejoró (se ve en la hoja): la hinchada de cerca dejó de ser caritas iguales, cada uno reacciona distinto; el contrapicado tiene torres que se prenden con halo; el final muestra el estadio entero; las nubes se leen como nubes.

Qué todavía no llega (honesto):
- **Ricks Clips sigue arriba en material y luz.** Lo nuestro mejoró en los primeros planos de tribuna, pero el cemento casi no se ve porque la gente lo tapa, y las butacas vacías en primer plano (toma del hincha) se ven como formas amarillas dobladas, no como plástico. Ellos tienen piedra, tela y oro con textura pintada a mano; nosotros, cemento y plástico procedurales.
- **El rebote de luz es falso.** Rincones oscuros pintados en las tribunas y borde iluminado; no hay luz que rebote de verdad. Los personajes son cartones planos: no reciben el borde iluminado.
- **La noche del final**: el pasto iluminado sigue muy verde y parejo; se lee "estadio de noche" por el cielo, el fondo oscuro y las torres, pero el contraste dentro de la cancha es bajo. En el último cuadro el marcador 2-2 queda fuera de cuadro (antes dominaba; ahora no aparece).
- En la subida de la grúa (13 a 14 s) el desenfoque de movimiento es fuerte: queda cinematográfico, pero un cuadro suelto se ve borroso.
- `check`: 0 errores. Aviso: `canvas_content_at_edge` (el 3D va a sangre, es a propósito).

### Ronda 4 (`comparacion-4.png`): la cámara
Lazar, sobre la ronda 3: "los movimientos de cámara son antinaturales, me molesta verlos; a veces parece que hace un zoom muy acercado".
Render: `renders/b-sin-avatar-r4.mp4`, 30 fps, 1080x1920, 15 s, **13 min 8 s**.

**Medición** (flujo óptico con OpenCV sobre cuadros a 15 por segundo; el script quedó fuera del repo porque es de una sola vez):

| | Ricks Clips VS1Z (0–30 s) | Ricks Clips 7xS8 (0–30 s) | Nosotros ronda 3 | Nosotros ronda 4 |
|---|---|---|---|---|
| Tomas detectadas | 14 | 18 | 9 | 10 |
| Duración media de toma | 1,85 s | 1,0 s | 1,4 s | 1,4 s |
| Cambio de encuadre por toma (zoom, log) | 0,12 | 0,21 | **0,33** (la grúa final 1,44 = 4 veces; el hincha 0,49) | 0,06 (final 0,20) |
| Movimiento de imagen medio (anchos de cuadro/s) | 0,38 | 0,72 | 0,77 | 0,10 |

Ojo: en Ricks Clips el "movimiento de imagen" incluye la animación de los personajes y las transiciones, así que exagera cuánto se mueve su cámara. A ojo (`comparacion-4.png`), sus tomas son: **un solo movimiento suave por toma, que arranca y frena con peso y muchas veces termina quieto**. El primer plano más cerrado deja ver el torso y el fondo (la cabeza ocupa un 30–45 % del ancho). Corta cada 1 a 2 s, a veces con un fundido corto. Cuando muestra un lugar enorme, la grúa sube por detrás del personaje en algo más de 1 s y se queda quieta.

**Qué se cambió:**
- `camara.js` nuevo: un movimiento por toma (`fija`, `dolly`, `grua`, `paneo`, `sigue`). La velocidad sube y baja en forma de S, sin tirones. El lente queda fijo dentro de la toma, la cámara flota como steadicam (2 cm, lento) en vez de temblar, y hay `fisica()`, que mide cada toma contra `LIMITES` (velocidad y aceleración relativas a la distancia, giro de la mirada y cambio de encuadre ≤ 0,25; 0,4 si la toma "revela"). La escena avisa en la consola si una toma se pasa. Las 10 tomas de la escena pasan.
- Escena: 10 tomas en vez de 4. Donde antes la cámara volaba (del aire a la cancha, del arquero a la pelota, del hincha al estadio), ahora **corta**. El arquero y el hincha se ven más lejos (el arquero de cuerpo entero con el arco; el hincha primero entero entre la gente y después, por corte, de las rodillas para arriba). El final ya no sale del hincha: es una grúa lenta que sube y se abre con el 2-2 en cuadro.
- Desenfoque de movimiento: obturador de 0,5 a 0,3 y tope del 2 % del cuadro (antes 5 %).
- Lo pendiente de la ronda 3: de noche la cancha pierde verde, se marcan más las franjas y tiene charcos de luz de cada torre con las puntas más oscuras. El 2-2 queda dentro del último cuadro. Las butacas vacías alrededor del hincha ya no están (el hueco en la hinchada es solo su lugar).

**Qué todavía no llega (honesto):**
- **Ahora nos quedamos cortos de movimiento.** La ronda 4 se mueve bastante menos que Ricks Clips (cambio de encuadre 0,06 contra 0,12–0,21). Se siente calma y natural, pero puede leerse quieta. Si a Lazar le parece estática, el próximo paso es subir el recorrido de cada toma hasta el nivel de Ricks Clips (encuadre 0,12–0,2) sin cambiar la forma del movimiento.
- **La grúa final se queda corta frente a su "revelación".** Ellos arrancan detrás del personaje y suben hasta mostrar el lugar; la nuestra arranca ya abierta y sube poco. Se ve el estadio y el 2-2, pero no hay sorpresa.
- **En la toma abierta del hincha (9,6 a 10,85 s) el hincha se pierde** entre la gente con los brazos arriba de la fila de adelante. El corte a más cerca lo resuelve, pero esa primera toma es floja.
- Ricks Clips usa fundidos y barridos cortos entre algunas tomas; nosotros solo corte seco.
- `check`: 0 errores. Avisos: `nested_structure_needs_subcomposition` (#letras) y `canvas_content_at_edge` (el 3D llena todo el cuadro hasta los bordes, a propósito).
