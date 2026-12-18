# Dato y Gol (datoygol.ar)

Videos verticales cortos (Reels, Shorts, TikTok) sobre **las trampas del fútbol y el fútbol argentino absurdo**, con humor ácido, narrados en rioplatense. Personajes 2D simples dentro de un mundo 3D, hechos por código.

Lazar no es perfil técnico: su trabajo es elegir y decir qué le gusta. Todo se le explica en criollo.

## Leer antes de trabajar

| Para | Leer |
|---|---|
| Elegir o descartar una historia | `manual/foco.md` |
| Escribir un guion | `manual/storytelling.md`, `manual/narrador.md` |
| Meter humor | `manual/humor.md` |
| Animar | `investigacion/hoja-de-reglas.md` y todo `aprendizaje/` |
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
```

## El ciclo de un video

1. Historia del banco que pase `manual/foco.md`.
2. Guion derecho → pasada de ácido → verificación de datos → aprobación de Lazar.
3. Voz con ElevenLabs, con el segundo de cada palabra.
4. Animación: la cámara viaja al ritmo de la voz hacia lo que se nombra.
5. Borrador en baja calidad, revisado cuadro por cuadro.
6. Export 1080×1920.
7. Anotar en `aprendizaje/` qué gustó, qué no y por qué.

## Estado

Ver `docs/decisiones.md` para lo decidido y `.claude/ESTADO.md` para dónde quedó el trabajo.
