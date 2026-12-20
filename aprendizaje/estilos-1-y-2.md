# Lo que aprendimos con los estilos 1 y 2 (Barbados y el reel #2)

Resumen de la sesión "Automatizar reel con juez de gusto" (2026-12-19 y 20), guardado el 2026-12-20 cuando Lazar cambió al estilo 3. Todo su trabajo quedó en esta rama (28 commits). Este archivo dice **qué sigue valiendo y dónde está**, para no volver a aprenderlo.

## Lo que pasó, en corto

1. **Estilo 1** (motor 3D con sombras y "revelado", Barbados v2, 67 s): arranque quieto, acciones sin impacto, poses duras y renders lentísimos (~2 s por cuadro). Lazar pidió evolucionar.
2. **Estilo 2** (cartones en Three.js, liviano): Lazar aprobó el piloto de 5 s como base, y el reel #2 (Polémica River-Boca, 44,6 s) se hizo entero en ese estilo.
3. **Estilo 3** (2026-12-20): al ver el borrador del reel #2, Lazar dijo que no era el estilo que quería y eligió el de @detrasdel_balon. Ver `manual/animacion.md`.

## Sigue valiendo (y dónde está)

**El gusto y el humor**
- Humor fuerte, casi negro, que no se ve venir: comparaciones negras de la vida privada (el viudo y el seguro, el embarazo "sin haberla tocado", el borracho y "el árbol venía fuerte"). Lo tibio se descarta aunque pase las pruebas. → `manual/gusto.md`, `manual/humor.md`.
- Narración con su tono de relato, fluida, con una confirmación irónica corta ("Sí, gol en contra."). Nada de telegrama. → `manual/gusto.md`.
- La violencia hipotética se puede; las víctimas reales y concretas, no. → `manual/humor.md`.
- **Un real reconocible no puede aparecer cometiendo un delito en un gag**, aunque el chiste lo diga como comparación: el gag negro lo hace un personaje genérico (arreglo del reel #2). → `manual/animacion.md`, regla 16.

**La imagen y el movimiento** (pasan al estilo 3, en `manual/animacion.md`, sección 12)
- Acción desde el cuadro 0; amague e impacto; nadie congelado; un gag por remate.
- Reacciones que escalan en una dirección; nada de pose en T ni de cuerpos que rotan en bloque.
- Cámara con peso, sin vuelos ni zooms que se meten en la cara.
- Sin narrador en pantalla: la pelota narradora se descartó.
- Nunca mostrarle a Lazar una imagen que no salga del motor ("parece hecho con Paint").
- **Lección nueva:** que apruebe un piloto de 5 s no quiere decir que apruebe un video entero en ese estilo. En 45 s se nota si faltan los detalles. → `aprendizaje/juez.md`.

**El sistema**
- `/reel` con el juez, los agentes (`.claude/agents/`), los frenos y el modo aprendizaje (el juez todavía no acertó 3 reels seguidos). → `.claude/skills/reel/SKILL.md`, `aprendizaje/juez.md`.
- Dos formatos, Dato y Polémica, con el veneno en la opinión y nunca en el dato. → `manual/formatos.md`.
- CTA: una acción por canal (voz: que lo manden o comenten; pantalla: que nos sigan; post: una pregunta). → `manual/cta.md`.
- `pnpm run revisar-guion NNN` con el largo de cada formato (desde el estilo 3: de 1 a 2 minutos).

**La voz**
- ElevenLabs a mano en la web (plan Free), voz "Sam Adam – Captivating and Energetic", estabilidad y similitud en 50. En la mezcla se acelera a 1,04 y las pausas entre frases se recortan a 0,22 s. Ritmo medido: 2,86 palabras por segundo. → `motor/voz.json`.
- `pnpm run voz:tiempos NNN voz.mp3` saca los tiempos de cada palabra desde el audio (sin API) y deja `tiempos.json`. Sirve igual para el karaoke de los subtítulos del estilo 3.
- El plan Free no permite uso comercial: para monetizar hace falta Starter. Siempre con la etiqueta de IA de Instagram.

**El sonido**
- Earshot (fabrica los efectos, MIT) y Openverse solo CC0. Epidemic no. Permiso de Lazar antes de bajar. Cada sonido anotado en `creditos.md`. Mezcla a −14 LUFS. → `docs/decisiones.md`, `.claude/skills/video/SKILL.md`.

**Las herramientas**
- `pnpm run video:armar NNN`: arma la composición desde los tiempos, con letras, textos y sonidos.
- `pnpm run video:borrador` (540×960) y `pnpm run video:final` (1080×1920).
- **Exportador rápido** (`herramientas/exportar.cjs`): Chrome con la placa + WebCodecs. El borrador del reel #2 salió en 2,5 minutos contra más de una hora del motor viejo. Hoy compone un canvas WebGL más capas HTML; para el estilo 3 (sin WebGL) hay que adaptarlo o usar el render de HyperFrames. **Dejarlo fijo en el procedimiento es decisión de Lazar (pendiente).**
- Tiempos de render del estilo 2 (piloto de 159 cuadros): 0,26 s por cuadro en borrador y 0,5 s en final, sin placa. → `motor/pruebas/piloto-gol/NOTAS.md`.

## Lo que se archiva

- El motor 3D (`motor/*.js`, `motor/lugar/`, `motor/lib/three*`): queda como referencia, no se usa en el estilo 3.
- **Barbados (001):** archivado como prueba de laboratorio; no se publica.
- **Reel #2 (002, River-Boca):** guion, verificación, voz y tiempos siguen sirviendo. El borrador quedó en el estilo 2 y no se publica así. Con el estilo 3 dura poco: 44,6 s contra el mínimo nuevo de 1 minuto. Si se rehace, hay que estirar el guion.

## Pendientes que quedaron de esa sesión

- El texto "SEGUÍ A DATO Y GOL" duraba solo 1,8 s en pantalla porque la voz terminaba ahí.
- La mezcla del reel #2 estaba medida pero nadie la escuchó.
- Decidir si el exportador rápido queda fijo.
