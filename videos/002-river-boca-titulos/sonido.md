# 002 · Plan de sonido

Decisión de Lazar: **solo Earshot y Openverse CC0, música no.** En este reel no se bajó nada: Earshot para
los efectos y los dos CC0 que ya estaban de Barbados. Créditos en `creditos.md`.

## Cómo está armado

- `sonidos.json` es la lista de momentos, cada uno atado a una **palabra de la voz** (o al corte entre dos
  frases), con un desfase en segundos. `pnpm run video:armar 002` los pone en la composición. Si cambia la voz,
  se corren solos.
- Un sonido por acción (la caída, el aplastón, la patada, la red, el puñetazo, el cheque, el choque, el bonk) y
  una cama suave de tribuna (0,2 a 0,26). En la primera tele (8,8 a 12,2 s) la cama se corta: es un estudio.
- Cada golpe cae un cuadro después de su imagen (+0,03 a +0,06 s).
- Mezcla: `mezcla.json` (`general`) baja o sube todo junto para quedar cerca de −14 LUFS en la mezcla de
  HyperFrames; el export final se normaliza a −14 LUFS integrados con tope de −1 dBTP.

## Momentos (resumen)

| Frase | Atado a | Sonido |
|---|---|---|
| 1 | 0,30 s (cae el de River) | cae-pesado + metal + boing + vuela |
| 1 | "arriba" | aplasta + metal-2 |
| 1 | "Sudamericana" / +0,38 | pasos / frena |
| 1 | "Boca" | boom (se pone rojo) |
| 1 | "Sí," | tablero |
| 1 | "ganó" (2.º) / "penales" / +0,43 | silbato / patada + whoosh / red + festejo CC0 |
| 1 | "¿Tiene" | metal (la balanza) |
| 2 | corte / "importante" | tele / piña |
| 2 | "después" → "Copa" | coro (platillo al revés) → aplasta + brillo; la Sudamericana al 3: metal-2 |
| 3 | corte / "un" | popper / boing (la panza) |
| 4 | corte / "embarazo" / "haberla" | whoosh + descorche / globo / brillo + beso |
| 5 | "2" / "0" | tablero ×2 + popper |
| 6 | "River" / "y" / "ganar" | alambrado / tele / beso |
| 7 | corte / "seguro" | whoosh + bronce triste / caja registradora |
| 8 | "2007" | boom |
| 9 | corte / "pesa" | cae-aire / vuela + cae-pesado + metal + boing |
| 10 | corte / "chocó" / "borracho" / "explicando" / "el árbol" / "fuerte" | whoosh / frenada + choque + vidrio + bocina + hojas / hipo / hipo / vuela / frena |
| 11 | corte / "Mandáselo" / "River" | cae-aire / tierra + cae-pesado / bonk + metal |

Agregados después del juez:
- `se-para` (frena, en "torneo");
- `micro-cae` (bonk, se cae el micrófono);
- `river-vuela` (vuela) y `river-estrellita` (brillo), cuando sale catapultado.

Se bajaron el `boom` de "Boca" y los `tablero`: el clic del tablero pasaba 0 dBFS en el AAC.

