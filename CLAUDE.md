# Dato y Gol (datoygol.ar)

Videos verticales de 45 a 80 segundos (Reels, Shorts, TikTok) sobre **las trampas del fútbol y el fútbol absurdo** (de todo el mundo, con mucho de Argentina y Sudamérica), con humor ácido, narrados en rioplatense. Personajes 2D de marioneta en escenarios por capas (2.5D), hechos por código.

Lazar no es perfil técnico: su trabajo es elegir y decir qué le gusta. Todo se le explica en criollo.

## Leer antes de trabajar

| Para | Leer |
|---|---|
| Elegir o descartar una historia | `manual/foco.md` |
| Escribir un guion | la skill `storytelling`, `manual/storytelling.md`, `manual/narrador.md` |
| Escribir un gancho | la skill `gancho` y su `sesgos.md` |
| Meter humor | `manual/humor.md` |
| El gusto de Lazar (manda sobre todo) | `manual/gusto.md` |
| El CTA de cada video | `manual/cta.md` |
| Los dos formatos (Dato y Polémica) y la actualidad | `manual/formatos.md` |
| Animar | `manual/animacion.md` (estilo 3, manda), `investigacion/rea/detras-del-balon-ronaldo/desarme.md`, `investigacion/hoja-de-reglas.md` y todo `aprendizaje/` |
| Saber qué se decidió y por qué | `docs/decisiones.md` |

`docs/contexto-maestro.md` es el documento original de Lazar. Sirve de fuente, pero **`docs/decisiones.md` y `manual/` mandan** cuando se contradicen.

## Reglas duras

1. **Nunca inventar** datos, fechas, citas ni resultados. Cada dato de un guion lleva 2 fuentes independientes en el `fuentes.md` de ese video. Lo que no se pudo verificar se dice.
2. **El dato nunca se toca; el chiste es el comentario.**
3. **Nunca afirmar un delito no probado.**
4. Guion primero derecho, después la pasada de ácido. Nunca al revés.
5. Todo video con voz de ElevenLabs se publica con la **etiqueta de IA** de Instagram activada.
6. La clave de ElevenLabs vive en la variable de entorno `ELEVENLABS_API_KEY`. No se muestra, no se escribe en archivos, no se commitea.
7. Paquetes solo con **pnpm** (`pnpm add -E`, `pnpm exec`, `pnpm dlx`). Nunca npm ni npx.
8. Sonidos, música y tipografías: solo con licencia que permita videos monetizados. Se anota de dónde sale cada uno y se pide permiso antes de bajarlo.
9. Los videos de otros canales se bajan solo para estudiarlos. No se reusa su material ni se copian sus guiones.

## Carpetas

```
docs/           contexto original y decisiones
manual/         foco, storytelling, humor, narrador
investigacion/  videos de referencia, mediciones, hoja-de-reglas.md
aprendizaje/    qué gustó y qué no de cada video; se lee antes de hacer el siguiente
historias/      banco.md: ideas con sus puertas y fuentes
motor/          personaje, lugares, cámara, luz y letras, en piezas separadas
videos/NNN-slug/  guion, fuentes, voz, escenas y video final
herramientas/   scripts del sistema (revisar-guion)
.claude/skills/ los comandos de cada paso + las skills de HyperFrames
```

## El procedimiento (cómo se trabaja acá)

El contenido se hace **por pasos, con el comando de cada paso**, no a mano. El mapa completo, en criollo, está en `docs/procedimiento.md`.

| Paso | Comando | Modelo |
|---|---|---|
| 1. Investigar (cada 1 o 2 semanas) | `/investigar` | Sonnet |
| 2. Personaje y motor (una vez) | `/personaje-y-motor` | Sonnet; Opus para armar el motor |
| 3. Voz (una vez) | `/voz` | Sonnet |
| 4. Historia | `/historia` | Sonnet |
| 5. Gancho + guion + pasada de ácido | `/guion NNN` (solo ganchos: `/gancho NNN`) | el mejor disponible |
| 6. Verificar (sesión nueva) | `/verificar NNN` | Sonnet |
| 7. Video | `/video NNN` | Opus |
| 8. Aprender | `/aprender NNN` | Sonnet |

**Lo normal es `/reel`** (o un mensaje como "haceme un reel de X"): hace todos los pasos de abajo solo, con subagentes (`.claude/agents/`), y los pasa por el **juez**, que usa el gusto de Lazar (`manual/gusto.md`). Frena solo donde decide él. Los pasos sueltos de la tabla quedan para rehacer una parte.

- Si Lazar pide contenido sin nombrar un paso, usá `/reel`. Si pide una parte puntual, decile qué comando corresponde y corré ese paso. **No produzcas personajes, escenas ni videos por fuera del procedimiento.**
- Sonnet dirige y Opus construye. No uses un modelo más caro que el que marca la tabla, salvo en el guion.
- Cada paso frena donde Lazar tiene que elegir. No elijas por él.
- `pnpm run revisar-guion NNN` revisa un guion contra los manuales (lista negra, largo, dardos, fuentes).

## Estado

Ver `docs/procedimiento.md` (columna "Estado"), `docs/decisiones.md` para lo decidido y `.claude/ESTADO.md` para dónde quedó el trabajo.
