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
