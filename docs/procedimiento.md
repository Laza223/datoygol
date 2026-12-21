# El procedimiento

Es el método del video de Cimientos IA ("Cómo hago videos 3D como los de Ricks Clips con Claude"), adaptado a Dato y Gol y partido en pasos. Cada paso es un comando que escribís en Claude Code. Tu trabajo en todos es el mismo: **elegir y decir qué te gusta y qué no**.

## Cómo se usa

1. Abrí la carpeta `datoygol` en Claude Code.
2. **Sesión nueva** para cada paso (así Claude arranca limpio y lee lo último).
3. Elegí el modelo que dice la tabla.
4. Escribí el comando. Claude te va frenando en cada punto donde tenés que elegir.

## Qué modelo para qué

| Modelo | Para qué | Por qué |
|---|---|---|
| **Sonnet** | Dirigir: investigar, proponer, mostrarte opciones, revisar. | Piensa con vos y gasta poco. |
| **Opus** | Construir: armar el motor y animar el video. | Es el trabajo pesado. Gasta más de tu plan. |
| **El mejor que tengas** | Escribir el gancho y el guion. | Es poco texto (gasta poco) y es donde más se nota la calidad. |

## Se hace una sola vez

| Paso | Comando | Modelo | Qué hace | Qué elegís vos | Estado |
|---|---|---|---|---|---|
| 1 | `/investigar` | Sonnet | Estudia videos que ya funcionan y escribe la hoja de reglas de una página. | Leés la hoja y decís si algo no te cierra. | Hecho el 18/12/2026. Repetir cada 1 o 2 semanas. |
| 2 | `/personaje-y-motor` | Sonnet dirige y Opus construye | Arma el motor del estilo 3 (marionetas 2D por capas): marioneta, elenco, escenarios, kit de gráficos y subtítulos, y un piloto de 15 segundos al lado de la referencia. | La marioneta, el elenco y si el piloto llega a la referencia. | Hecho el 2026-12-20: Lazar eligió la marioneta A y aprobó el elenco, el kit y los dos pilotos (Barbados y River-Boca). Ver `aprendizaje/000-motor-estilo3.md`. |
| 3 | `/voz` | Sonnet | Arma una página para escuchar voces de ElevenLabs. | La voz. | Pendiente. Necesita tu clave de ElevenLabs. |

## Se hace en cada video

| Paso | Comando | Modelo | Qué hace | Qué elegís vos |
|---|---|---|---|---|
| 4 | `/historia` (o `/historia lote`) | Sonnet | Te propone historias del banco, ordenadas por fuerza, o busca nuevas y las deja listas para contar (secuencia, detalles, el puente argentino). Con `lote`, 6 investigadores traen 12 briefs (2 por pilar) y el juez te deja los 3 mejores. | Cuál se hace. |
| 5 | `/guion` | El mejor que tengas | Primero te da 3 ganchos para elegir (de choque, sin preguntas, ya probados en frío). Después escribe el guion: la regla rara antes del clímax, una idea por oración, humor con cara de piedra (como mucho un golpe ácido) y cierre seco. | El gancho y el guion. |
| 6 | `/verificar` | Sonnet, **sesión nueva** | Con la cabeza limpia intenta refutar cada dato y marca los chistes que no dan gracia. | Qué se corrige. |
| 7 | `/video` | Opus | Graba la voz, anima, pone letras y sonidos, te muestra un borrador y exporta. | Mirás el borrador dos veces (una mirando, otra solo escuchando) y decís qué cambiar. |
| 8 | `/aprender` | Sonnet | Anota qué te gustó, qué no y por qué. Lo lee el próximo video. | Le contás qué te pareció. |

## Varios reels a la vez: `/tanda`

Hace 10 reels juntos (o los que pidas), etapa por etapa: historias, ganchos, guiones, plata de la voz y borradores. En cada etapa trabajan muchos agentes a la vez y a vos te llega **una sola hoja para toda la tanda** ("todos el recomendado salvo el 006: B"). Abrí una sesión nueva por etapa y escribí `/tanda sigue`: retoma desde `tandas/TNN/estado.md`. La voz y el video se hacen de a uno, porque usan toda la máquina.

## Dos comandos sueltos

- `/gancho NNN` (o `/gancho "un hecho"`): solo los ganchos. Los primeros segundos del video (golpe, segunda línea, primer cuadro y texto), abiertos desde distintas puertas, con filtro, prueba en frío y 3 finalistas. `/guion` ya lo hace adentro; usalo aparte cuando un gancho no te convence o querés probar un hecho antes de decidir si se hace.
- La skill `storytelling` no se llama: Claude la lee sola cada vez que escribe o revisa un guion. Tiene la fórmula de Franco Pisso adaptada a Dato y Gol y la prueba de oído.

## Dónde queda cada cosa

| Carpeta | Qué guarda | Quién la escribe |
|---|---|---|
| `investigacion/` | Videos estudiados, mediciones y `hoja-de-reglas.md`. | `/investigar` |
| `motor/` | Tu personaje, tus lugares, la cámara, la luz y las letras, en piezas. | `/personaje-y-motor` y `/video` |
| `historias/banco.md` | Ideas verificadas con sus fuentes. | `/historia` |
| `historias/lotes/` y `historias/historial_temas.json` | Los briefs JSON de cada lote y el índice de todo lo ya tocado (para no repetir). | `/historia lote` |
| `videos/NNN-nombre/` | Guion, fuentes, voz y video de cada uno. | `/guion`, `/verificar`, `/video` |
| `aprendizaje/` | Lo que gustó y lo que no. Es la bola de nieve: cada video deja mejor al siguiente. | `/aprender` |
| `manual/` | Foco, storytelling, humor y narrador. | Se tocan solo cuando vos decidís cambiar una regla. |

## Consejos del video que conviene respetar

- **Decile a Claude qué hizo mal.** Sabe trabajar pero no adivina. Si una escena no quedó, preguntale por qué no se parece a la referencia y qué puede mejorar.
- **Mandá todos los cambios juntos en un solo mensaje.** Gasta menos.
- **Anotá el segundo** donde pasa lo que no te gusta. Así corrige solo esa parte.
- **Que el personaje y las historias sean tuyos.** Copiar el formato sirve; copiar la idea completa, no.
- **La clave de ElevenLabs no se pega en el chat.** Va guardada en tu computadora (el paso `/voz` te dice cómo).

## Lo que este procedimiento todavía no probó

Ningún paso se corrió todavía tal como está escrito (la primera investigación y el banco se hicieron antes de armar los comandos). La primera vez que los uses van a aparecer cosas para ajustar; cada comando termina anotando lo que falló para que la próxima salga mejor.
