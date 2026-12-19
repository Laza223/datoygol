# 001 · Créditos de sonido

Regla del canal: solo sonidos con licencia que permita videos monetizados. Acá: **Earshot** (los fabrica la
compu, sin grabaciones de nadie) y **Openverse con licencia CC0** (dominio público: no pide crédito ni
permiso, pero se anota igual). Epidemic no se usa. Música, ninguna.

## Openverse (CC0)

Bajados el 2026-12-19 a `videos/001-barbados/sonidos/openverse/`. Son las vistas previas en mp3 de
Freesound que entrega Openverse; la licencia la informa Openverse (`license: cc0`, versión 1.0).
Revisados con ffprobe: los cuatro son audio mp3.

| Archivo | Original | Autor | Licencia | Fecha | Uso en el video |
|---|---|---|---|---|---|
| `estadio-ambiente.mp3` | "Soccer Stadium 02.wav" · https://freesound.org/people/Sandermotions/sounds/494350 | Sandermotions | CC0 1.0 | 2026-12-19 | fondo de estadio (frases 1-3, 5-8, 9) |
| `estadio-gol.mp3` | "Goal.wav" · https://freesound.org/people/Sandermotions/sounds/494352 | Sandermotions | CC0 1.0 | 2026-12-19 | festejo de gol (frase 6, bajito; frase 9) |
| `hinchada-calle.mp3` | "Soccer Supporters in the Street.wav" · https://freesound.org/people/Julien%20Matthey/sounds/99496 | Julien Matthey | CC0 1.0 | 2026-12-19 | la popular puteando (frases 4 y 14) |
| `calle-noche.mp3` | "Street_Sounds_Night.wav" · https://freesound.org/people/ivolipa/sounds/328194 | ivolipa | CC0 1.0 | 2026-12-19 | noche de la calle (frases 4 y 14) |

Ojo: `estadio-gol.mp3` viene saturado de origen (pasa 0 dB en el grito). Va muy bajo (0,12 a 0,16) y no se nota,
pero si molesta, se cambia por otro CC0.

## Earshot

Fabricados en la compu con `earshot make --spec videos/001-barbados/sonidos/earshot.json` (Earshot, licencia
MIT; los sonidos que hace son propios, sin derechos de terceros). Se vuelven a hacer iguales con el mismo comando.
patada, red, obturadores, tablero, torres, baúl, golpes en la tapa, estornudo, cuchara, golpe grave, sello, lápiz,
silla y los whoosh de los cortes.
