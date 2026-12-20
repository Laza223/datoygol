# Piloto del estilo 2: el gol en contra (5,28 s)

Prueba de `manual/animacion.md` con el arranque del gol en contra de Barbados (voz: 5,17 a 10,45 s de
`videos/001-barbados/voz/voz-1.04.mp3`).

## Preparar y renderizar

```
node motor/pruebas/piloto-gol/preparar.mjs          # copia el motor y corta voz y sonidos
pnpm exec hyperframes check motor/pruebas/piloto-gol
pnpm run video:borrador motor/pruebas/piloto-gol    # renders/borrador.mp4, 540x960
pnpm run video:final motor/pruebas/piloto-gol       # renders/final.mp4, 1080x1920
```

## Tomas

| Toma | Tiempo | Qué pasa |
|---|---|---|
| A | 0,00–1,14 | El defensor ya viene corriendo con la pelota. Amague (pierna atrás, se agacha, sonrisa canchera), zapatazo: a 0,967 s el botín está sobre la pelota (marca de impacto chica en la pelota, destello suave, sacudón) y al cuadro siguiente la pelota sale con líneas de velocidad. |
| B1 | 1,14–1,72 | Desde atrás del que pateó, con lente largo (el arquero ~30 % más grande): la pelota se va al arco con líneas de velocidad; revienta la red a 1,65 s (estrella chica y corta, sacudón). El arquero ni se movió. |
| B2 | 1,72–2,56 | Plano abierto. La red sigue hundida con la pelota adentro y ondula; la pelota cae adentro del arco. El arquero se tira tarde: amague, vuela estirado, se estrola (polvo, sacudón). |
| B3 | 2,56–3,45 | Corte seco en "arquero" a plano medio: berrinche con cara de furia, tres palmadas contra el piso (2,62 / 2,80 / 2,98) con estrella, sacudón y sonido cada una, el cuerpo rebota y patalea; a 3,14 levanta la cabeza con cara de duda. |
| C | 3,45–5,28 | Corte seco en "Sí,": la red le devuelve la pelota a la cabeza (ojos desorbitados). "Gol": se incorpora con la cara roja y humo; el defensor llega con la gota y se encoge de hombros. "Contra.": el arquero se para de un salto gritándole con los puños arriba y el defensor salta del susto (ojos desorbitados); líneas de foco y sacudón. Plano abierto con torso y fondo. |

## Tiempos de render (PC de Lazar, 2026-12-19)

Mismo tramo (159 cuadros a 30 fps), 3 workers, de a uno. "Antes" = la composición de Barbados v2 (motor
con sombras y revelado) con `--start 5.17 --end 10.45`. Tiempo = el que informa HyperFrames.

| Qué | Tamaño | Placa | Tiempo | s por cuadro |
|---|---|---|---|---|
| Antes (Barbados) | 1080x1920 | SwiftShader | 5 min 45 s (345 s) | 2,17 |
| Antes (Barbados) | 1080x1920 | GPU | 106,5 s | 0,67 |
| Antes (Barbados) | 540x960 | SwiftShader | 341,8 s | 2,15 |
| Antes (Barbados) | 540x960 | GPU | 114,4 s | 0,72 |
| Piloto | 540x960 | SwiftShader | 38,2 s | 0,24 |
| Piloto | 540x960 | GPU | 84,9 s | 0,53 |
| Piloto | 1080x1920 | SwiftShader | 93,5 s* | 0,59 |
| Piloto | 1080x1920 | GPU | 106,6 s* | 0,67 |

\* con calidad `delivery` y grano. Con la calidad final (`looks`), sin grano y con viñeta: **80 s** (SwiftShader).

- El grano en CSS sumaba ~13 % al final (84,6 s contra 75,1 s) y duplicaba el mp4 (53 MB contra 23 MB):
  se sacó. La viñeta queda (casi gratis).
- Con la placa (`--browser-gpu`) todo queda cerca de 0,6–0,7 s por cuadro haga lo que haga la escena: el
  techo es la captura de cada cuadro, no el dibujo. Con el motor liviano conviene **SwiftShader** (sin flag).

### Ronda 2 (correcciones del juez, mismo día)

Sin placa (`--no-browser-gpu`), 3 workers, 159 cuadros:

| Qué | Tamaño | Tiempo total | s por cuadro | Peso |
|---|---|---|---|---|
| `video:borrador` | 540x960 | 61,7 s (HyperFrames 42,8 s) | 0,27 | 2,9 MB |
| `video:final` | 1080x1920 | 93,7 s (HyperFrames 78,1 s) | 0,49 | 22,4 MB |

El "total" suma el arranque del navegador y la mezcla de audio; lo comparable con la tabla de arriba es el
tiempo de HyperFrames. Contra la ronda 1 (37,0 s y 80,0 s): el borrador subió ~6 s (captura 32,8 → 35,9 s) y
el final bajó ~2 s. Es una sola corrida de cada uno, así que no se puede separar del ruido de la PC.

### Ronda 3 (segundo juez, mismo día)

Sin placa, 3 workers, 159 cuadros. Se renderizó dos veces seguidas (la segunda, después de un arreglo chico
en `impacto`) y salió 47,9 → 41,6 s el borrador y 83,9 → 80,3 s el final: unos 6 s de ruido entre corridas.

| Qué | Tamaño | HyperFrames | s por cuadro | Total | Peso |
|---|---|---|---|---|---|
| `video:borrador` | 540x960 | 41,6 s | 0,26 | 53,3 s | 3,1 MB |
| `video:final` | 1080x1920 | 80,3 s | 0,51 | 91,9 s | 23,8 MB |

