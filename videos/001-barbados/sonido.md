# 001 · Plan de sonido

Decisión de Lazar: **solo Earshot y Openverse CC0. Epidemic no. Música no.** Créditos y licencias en
`creditos.md`.

## Cómo está armado

- Los sonidos viven en `videos/001-barbados/sonidos/` (Earshot) y `sonidos/openverse/` (CC0). No se versionan:
  los de Earshot se rehacen con `earshot make --spec videos/001-barbados/sonidos/earshot.json -o videos/001-barbados/sonidos`;
  los de Openverse se vuelven a bajar desde los links de `creditos.md`.
- `videos/001-barbados/sonidos.json` es la lista de momentos. Cada sonido está atado a una **palabra de la voz**
  (o a un corte entre frases), con un desfase en segundos. `pnpm run video:armar 001` los pone en la composición
  como clips de audio de HyperFrames (la mezcla la hace el render). Si cambia la voz, se corren solos.
- Cada golpe cae un cuadro después de su imagen (+0,03 s): la luz llega antes que el sonido.
- Volúmenes pensados para ir debajo de la voz (voz = 1): fondos 0,3 a 0,4; golpes 0,5 a 1. Con la voz real hay
  que escuchar el render y medirlo: `pnpm exec hyperframes audio videos/001-barbados/video/renders/<render>.mp4 --json`
  (que no sature y que quede cerca de −14 a −16 LUFS).
- La skill real-sfx no se usa para mezclar: su `mix.py` trabaja con su propia biblioteca (Epidemic). Sus
  `critique.py` y `levels.py` sirven para revisar una mezcla terminada si hace falta.

## Momentos

| Frase | Momento (atado a) | Sonido | Fuente |
|---|---|---|---|
| 1-3 | de 0 s al corte de la frase 4 | tribuna de estadio de fondo | Openverse CC0 `estadio-ambiente.mp3` |
| 1 | "rompe" | patada a la pelota | Earshot `patada.wav` (ball/kick) |
| 1 | "rompe" + 0,65 s (la pelota llega a la red) | golpe sordo en la red | Earshot `red.wav` (hurt/thud) |
| 3 | el primer "2" de "2 a 2" | el tablero que cambia | Earshot `tablero.wav` (switch/panel) |
| 4 | corte a la fantasía | whoosh grave (entrada a la fantasía) | Earshot `corte-fantasia.wav` (whoosh/low) |
| 4 | toda la fantasía | noche de calle | Openverse CC0 `calle-noche.mp3` |
| 4 | hasta "baúl" | la popular puteando | Openverse CC0 `hinchada-calle.mp3` |
| 4 | "Duna" | portazo del baúl | Earshot `baul.wav` (car_trunk/slam) |
| 5 | corte de vuelta al estadio | whoosh corto | Earshot `corte.wav` (whoosh/airy) |
| 5-8 | del corte de la frase 5 a "como" | tribuna de fondo (otra parte del archivo) | Openverse CC0 `estadio-ambiente.mp3` |
| 6 | "descontó" | el tablero 2-0 → 2-1 | Earshot `tablero.wav` |
| 6 | "y pasaba ella" | festejo de Granada, bajito | Openverse CC0 `estadio-gol.mp3` |
| 7 | "perdiendo" | se prenden las torres | Earshot `torres.wav` (switch/industrial) |
| 8 | "como" (la pieza) | cuchara en la taza | Earshot `cuchara.wav` (spoon/stir) |
| 8 | "gripe" | estornudo del enfermo | Earshot `estornudo.wav` (sneeze/person) |
| 8 | "viernes" | golpe grave (el remate del chiste) | Earshot `golpe-grave.wav` (boom/heavy) |
| 9 | el corte de la frase 9 en adelante | tribuna de fondo | Openverse CC0 `estadio-ambiente.mp3` |
| 9 | corte + 0,28 s | patada del gol de oro | Earshot `patada-2.wav` |
| 9 | "gol" + 0,13 s | la red | Earshot `red-2.wav` |
| 9 | "gol" | el grito de gol de la tribuna | Openverse CC0 `estadio-gol.mp3` |
| 9 | "gol" + 0,18 / 0,36 s | dos obturadores | Earshot `obturador-2/3.wav` (camera/shutter) |
| 10 | "doble" | el sello "x2" | Earshot `sello.wav` (hit/wood) |
| 11 | "gol", "empatando", "alargue", "alcanzaba" | lápiz que dibuja cada paso del plan | Earshot `lapiz.wav` (pencil/write) |
| 12 | los flashes de la conferencia | 7 obturadores, alternando tomas | Earshot `obturador-2/3.wav` |
| 13 | corte de la frase 13 | el sillón que gira solo | Earshot `silla.wav` (office_chair/roll) |
| 13 | fin de "ocurrió" | golpe grave corto (remate) | Earshot `golpe-grave.wav` |
| 14 | todo el CTA | noche de calle + la popular hasta "Y tiene" | Openverse CC0 |
| 14 | "Y tiene un Duna" | dos golpes en la tapa desde adentro | Earshot `golpe-baul.wav` (knock/hollow) |

## Lo que queda por hacer cuando llegue la voz

1. `pnpm run voz:tiempos 001 ruta/voz.mp3` (copia la voz, saca los tiempos y rearma la composición con los sonidos).
2. Render y escucharlo; medir con `hyperframes audio`. Ajustar volúmenes en `sonidos.json` si algún fondo tapa la voz.

## Riesgos

- `estadio-gol.mp3` viene saturado de origen; va muy bajo. Si se nota, se cambia por otro CC0.
- Los fondos de Openverse son grabaciones reales (suenan creíbles); los golpes de Earshot son sintetizados por
  modelos de grabaciones: en el celular suenan bien, en auriculares alguno puede sonar "de compu".
