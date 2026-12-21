# Dato y Gol (datoygol.ar)

Videos verticales de 45 a 80 segundos (Reels, Shorts, TikTok) sobre **las trampas del fútbol y el fútbol absurdo** (de todo el mundo, con mucho de Argentina y Sudamérica), con humor ácido, narrados en rioplatense. Personajes 2D de marioneta en escenarios por capas (2.5D), hechos por código.

Lazar no es perfil técnico: su trabajo es elegir y decir qué le gusta. Todo se le explica en criollo.

## Leer antes de trabajar

| Para | Leer |
|---|---|
| Elegir o descartar una historia | `manual/foco.md` (las puertas, la fuerza y el puente argentino) |
| Escribir un guion | `manual/gusto.md`, `manual/guion-vara.md` (la vara), la skill `storytelling`, `manual/storytelling.md`, `manual/narrador.md` y `investigacion/hoja-de-guion.md` (cómo suenan los reels que eligió Lazar; cuando exista) |
| Escribir un gancho | la skill `gancho` (los primeros segundos, con prueba en frío) y su `sesgos.md` |
| Meter humor | `manual/humor.md` |
| El gusto de Lazar (manda sobre todo) | `manual/gusto.md` |
| El CTA de cada video | `manual/cta.md` |
| Los dos formatos (Dato y Polémica) y la actualidad | `manual/formatos.md` |
| Animar | `manual/animacion.md` (estilo 3, manda), `investigacion/rea/detras-del-balon-ronaldo/desarme.md`, `investigacion/hoja-de-reglas.md` y todo `aprendizaje/` |
| Saber qué se decidió y por qué | `docs/decisiones.md` |

`docs/contexto-maestro.md` es el documento original de Lazar. Sirve de fuente, pero **`docs/decisiones.md` y `manual/` mandan** cuando se contradicen.

## Reglas duras

1. **Nunca inventar un hecho.** Hay tres clases de frase y cada una va marcada en el guion (`manual/storytelling.md`):
   - **Hecho duro** (qué pasó y quién lo hizo, resultados, fechas, sanciones, lo que una persona real hizo o decidió, y todo número o frase que vaya en el gancho o en el porqué): 2 fuentes independientes en el `fuentes.md` del video. Nunca se inventa.
   - **Color** (un detalle que, si estuviera mal, no cambia la historia ni deja mal a nadie: el minuto de una jugada, el lugar, el clima, el ambiente, o un gesto o movimiento menor de alguien (dónde se paró, cómo festejó). También una frase dicha en una entrevista, si la fuente la trae textual, el guion nombra el medio (en la voz o en el texto en pantalla), no acusa a nadie y no va en el gancho ni en el porqué): 1 fuente buena.
   - **Dramatización** (ambiente y gestos de gente sin nombre; **sin diálogos inventados** desde el 2026-12-21): sin fuente. **Tope:** no cambia lo que pasó, no agrega números ni resultados, no le pone una frase, una decisión ni una intención a una persona real, y no inventa cómo fue un delito, una muerte, una lesión o el sufrimiento de alguien real.

   Lo que no se pudo verificar se dice.
2. **El dato nunca se toca; el chiste es el comentario.** El humor sale del hecho, dicho con cara de piedra: como mucho un golpe ácido por video (dos si el segundo es el cierre) y nunca le saca lugar a la historia (`manual/humor.md`).
3. **Nunca afirmar un delito no probado.** Una acusación documentada se cuenta como acusación. Ningún chiste con una víctima.
4. El guion tiene que funcionar sin ningún chiste, y sigue "Las reglas de Lazar" de `manual/storytelling.md`: gancho de choque sin preguntas, la regla rara antes del clímax, cada bloque de 10 a 15 segundos escala, ninguna complicación adelantada, una idea por oración (los detalles que pintan la escena se quedan) y cierre seco, sin pedidos en la voz.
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
tandas/TNN/     estado de cada tanda de /tanda y las hojas que se le muestran a Lazar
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
| 5. Gancho + guion | `/guion NNN` (solo ganchos: `/gancho NNN`) | el mejor disponible |
| 6. Verificar (sesión nueva) | `/verificar NNN` | Sonnet |
| 7. Video | `/video NNN` | Opus |
| 8. Aprender | `/aprender NNN` | Sonnet |

**Lo normal es `/reel`** (para varios a la vez, **`/tanda`**: de a 10, por etapas, con subagentes en paralelo y un solo freno por etapa para toda la tanda) (o un mensaje como "haceme un reel de X"): hace todos los pasos de abajo solo, con subagentes (`.claude/agents/`), y los pasa por el **juez**, que usa el gusto de Lazar (`manual/gusto.md`). Frena solo donde decide él. Los pasos sueltos de la tabla quedan para rehacer una parte.

- Si Lazar pide contenido sin nombrar un paso, usá `/reel` (o `/tanda` si pide varios). Si pide una parte puntual, decile qué comando corresponde y corré ese paso. **No produzcas personajes, escenas ni videos por fuera del procedimiento.**
- Sonnet dirige y Opus construye. No uses un modelo más caro que el que marca la tabla, salvo en el guion.
- Cada paso frena donde Lazar tiene que elegir. No elijas por él.
- `pnpm run revisar-guion NNN` revisa un guion contra los manuales (lista negra, largo, dardos, fuentes).

## Estado

Ver `docs/procedimiento.md` (columna "Estado"), `docs/decisiones.md` para lo decidido y `.claude/ESTADO.md` para dónde quedó el trabajo.
