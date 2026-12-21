---
name: aprender
description: Paso 8 del procedimiento de Dato y Gol. Anota qué le gustó y qué no a Lazar de un video (y cómo rindió) para que el siguiente salga mejor.
argument-hint: "[número de video, ej. 001]"
disable-model-invocation: true
model: sonnet
---

# Paso 8: aprender

Video: $ARGUMENTS

Esta carpeta es la bola de nieve del sistema: lo que se anota acá lo leen `/guion`, `/personaje-y-motor` y `/video` antes de trabajar. Anotá poco y concreto.

## Pasos

1. Leé `videos/NNN-*/guion.md`, `verificacion.md` si existe, y lo que ya haya en `aprendizaje/`.
2. **Preguntale a Lazar** (todo junto, en un mensaje):
   - ¿Qué te gustó del video?
   - ¿Qué no, y en qué segundo?
   - ¿El arranque te frenó el dedo?
   - ¿Se entendió a la primera? ¿En qué parte te perdiste o te aburriste?
   - Del golpe ácido (si hubo), ¿te hizo reír o sobró?
   - Si ya lo publicaste: retención a los 3 segundos, tiempo medio de reproducción, envíos y seguidores nuevos cada 1.000 cuentas alcanzadas, y los comentarios que más se repiten.
3. Escribí `aprendizaje/NNN-nombre.md`:

```markdown
# Aprendizaje de NNN (fecha)

## Le gustó
- … (y por qué)

## No le gustó
- … (segundo, y por qué)

## Gancho
- Frase: …
- Palanca: …
- Retención a los 3 segundos (si hay): …

## Humor
| Dardo | Forma | Funcionó | Señal (se rió, lo citaron en comentarios, nada) |

## Números (si hay)
…

## Para el próximo
- Hacer: …
- No hacer más: …
```

4. Actualizá `aprendizaje/_resumen.md`: las reglas que se repiten en dos o más videos, en una línea cada una, y una tabla con cada gancho publicado, su palanca y su retención a los 3 segundos. Es lo primero que se lee.
5. **Historial y pilares.** En `historias/historial_temas.json`, pasá el tema del video a `publicado` (si ya salió). Si el video vino de un brief (`brief.json`), sumá sus números a `metricas_por_pilar[<pilar>]`: una entrada con video, fecha, retención a los 3 s, tiempo medio, envíos y seguidores cada 1.000 cuentas, separados por plataforma. Con 3 o más videos publicados, `/historia lote` reparte la cuota según esto.
6. **Si un aprendizaje contradice un manual** (`manual/`), no edites el manual: proponele el cambio a Lazar y esperá su sí.
7. Commit.

## Reglas

- Anotá lo que dijo Lazar, no lo que te parece a vos. Si agregás una observación tuya, marcala como tuya.
- Un solo video no prueba una regla. A `_resumen.md` va solo lo que se repite.
- Las métricas de Instagram, YouTube y TikTok no se mezclan.
