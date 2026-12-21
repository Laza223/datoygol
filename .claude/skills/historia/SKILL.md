---
name: historia
description: Paso 4 del procedimiento de Dato y Gol. Propone la próxima historia del banco, ordenada por fuerza, o busca historias nuevas y las deja en una ficha lista para contar (secuencia, detalles, frases, el ángulo argentino) con sus fuentes. Con "lote", corre 6 investigadores en paralelo que entregan 12 briefs JSON para el juez.
argument-hint: "[tema o pista, o \"lote\" para 12 briefs nuevos; opcional]"
disable-model-invocation: true
model: sonnet
---

# Paso 4: la historia

Pista o tema que pidió Lazar (puede venir vacío): $ARGUMENTS

**Por qué cambió esta skill (2026-12-20):** el investigador verificaba bien, pero entregaba mal para contar. Las fichas eran datos más una lista de prohibiciones, sin la secuencia ni los detalles que hacen una historia; no decían por qué le importa a un hincha argentino (9 de 14 eran rarezas de afuera) y se ordenaban por solidez de fuentes, no por cuánto atrapan. Además se descartaba todo detalle con una sola fuente y toda historia sensible.

## Antes de empezar, leé

- `manual/foco.md` (los carriles, las puertas, **la fuerza**, el puente y qué entra ahora)
- `manual/gusto.md` (qué lo atrapa y qué descarta)
- `manual/storytelling.md`, sección "Las tres clases de frase"
- `manual/humor.md` (a quién se le puede pegar y la línea legal) y `manual/formatos.md`
- `historias/banco.md` entero y `historias/polemicas.md`
- `docs/decisiones.md` (qué historias ya están elegidas) y la lista de carpetas de `videos/` (qué ya se hizo)

## Si la pista es `lote`: el modo lote (12 briefs → juez → Lazar)

Sirve para llenar el banco de historias tipo Dato. Vos sos el director: los subagentes no hablan con Lazar.

1. **Cuota.** Leé `historias/historial_temas.json`. Si `metricas_por_pilar` tiene números de al menos 3 videos publicados, repartí los 12 lugares dándole más a los pilares que mejor rinden (mínimo 1 por pilar). Si no, van 2 por pilar.
2. **Ids.** Reservá los `CAND_NNN` siguientes a `ultimo_cand` y repartilos por pilar.
3. **6 `investigador` en paralelo**, en un solo mensaje y uno por pilar. A cada uno pasale el pilar, la cuota, los ids, la fecha (`AAAA-MM-DD`) y esta orden: "Seguí la sección Modo lote de tu archivo". Cada uno escribe `historias/lotes/AAAA-MM-DD/<pilar>.json`.
4. **Unir** los 6 en `historias/lotes/AAAA-MM-DD.json` (un solo array) y correr `pnpm run revisar-lote historias/lotes/AAAA-MM-DD.json`. Si algo queda en ROJO, relanzá **solo ese pilar** con el error textual, hasta 2 vueltas. Si sigue en rojo, ese brief se saca del lote y se anota por qué. Un AMARILLO de "se parece a…" se revisa a mano: si es el mismo evento, se saca.
5. **Historial:** agregá los briefs como `propuesto` (con `donde` apuntando al lote), las pistas descartadas por los investigadores como `descartado` con su motivo, y actualizá `ultimo_cand`.
6. **Juez:** lanzá al `juez` con el lote y "es un lote de historias".
7. **Predicción:** antes de mostrarle nada a Lazar, anotá en `aprendizaje/juez.md` la fila del juez (su top 3 y cuál cree que elige Lazar).
8. **Freno: Lazar elige entre el top 3.** Por cada uno: título, el gancho en tono de relato, los giros en una línea y por qué lo puso el juez. El contexto va dentro de la pregunta.
9. **Con la elegida:**
   - creá `videos/NNN-slug/` y copiá ahí el brief **intacto** como `brief.json` (sin reescribir nada);
   - en el historial: la elegida pasa a `elegido` (con `donde` = la carpeta), los otros aprobados a `aprobado` y los vetados a `descartado` con el motivo del juez;
   - anotá en `docs/decisiones.md` qué eligió y del lote de qué fecha;
   - si eligió otra distinta de la que predijo el juez, o ninguna, anotalo en `aprendizaje/juez.md` y en el registro de `manual/gusto.md`, con el porqué si lo da.
10. Commit. El paso siguiente es `/guion NNN` (o seguir con `/reel`).

Los briefs aprobados que no se eligen quedan en espera: la próxima vez que se pida una historia, se ofrecen antes de correr otro lote.

## Si Lazar no pasó ninguna pista

Mostrale una tabla corta con las historias del banco que todavía no se hicieron, **ordenadas por fuerza**, más los briefs en estado `aprobado` de `historias/historial_temas.json`: número o id, título, la historia en una frase, fuerza (o puntaje del juez), solidez y el puente argentino. Recomendá una y decí por qué en una línea.

## Si pasó una pista, o el banco se está quedando corto

### Dónde buscar

1. **Lo que ya probó que atrapa.** Historias de fútbol que ya fueron virales en otras cuentas u otros idiomas: la demanda está probada y lo nuestro es contarlas en rioplatense y mostrar el mecanismo. Se usa la idea, no el guion; los hechos se verifican aparte.
2. **El archivo argentino.** El Gráfico, las efemérides de Olé, Clarín y La Nación ("un día como hoy"), RSSSF para torneos raros de la AFA, fallos del Tribunal de Disciplina, libros y entrevistas largas.
3. **Lo que todo hincha cree saber.** Reglas (el texto de la IFAB), frases hechas y mitos de cancha que no son como se cuentan.
4. **La actualidad**, para las Polémicas (`manual/formatos.md`).

**Prioridad:** clubes, ídolos y reglas que un hincha argentino conoce. Una rareza de afuera entra solo si tiene puente (`manual/foco.md`).

### Qué anotar mientras leés

No alcanza con el resumen. De cada fuente, levantá lo que sirve para **contar**:
- la secuencia, momento por momento;
- los detalles chicos: un objeto, un gesto, un número, el clima, qué había en la tribuna;
- lo que dijo cada uno, textual, y dónde lo dijo;
- qué pasó después con cada persona;
- cuál es el momento que mejor se ve dibujado.

### El rigor (tres clases)

- **Hecho duro** (qué pasó y quién lo hizo, resultados, fechas, sanciones, lo que una persona real hizo o decidió, y todo número o frase que vaya en el gancho o en el porqué): **2 fuentes independientes que abriste y leíste en esta sesión.** Wikipedia vale como una de las dos, nunca como las dos.
- **Color** (un detalle que, si estuviera mal, no cambia la historia ni deja mal a nadie: el minuto de una jugada, el lugar, el clima, el ambiente, o un gesto o movimiento menor de alguien (dónde se paró, cómo festejó). También una frase dicha en una entrevista, si la fuente la trae textual, el guion nombra el medio (en la voz o en el texto en pantalla), no acusa a nadie y no va en el gancho ni en el porqué): **1 fuente buena**, abierta en esta sesión. Se anota con su fuente, y si es una frase dicha, **textual y con el medio**. Ya no se descarta.
- **La prueba para separarlos:** si este detalle resultara falso, ¿cambia la historia o alguien queda mal? Si sí, es hecho duro.
- **Dramatización:** no es tuya. La escribe el guionista.
- Nada de memoria. Si no pudiste abrir una fuente, decilo.
- Si dos fuentes se contradicen, anotá la contradicción y cuál es más confiable. Ese dato no se usa.
- Una frase con una sola fuente que acusa a un tercero no es color: 2 fuentes o no va.
- **Lo sensible entra** (muertes, tragedias, causas judiciales), si los hechos son firmes: se cuenta en serio y el chiste nunca va a la víctima. Una acusación documentada se anota como acusación: quién acusó, dónde y en qué quedó. Nunca se afirma un delito no probado.
- Preferí 3 historias fuertes a 10 flojas.

### La ficha

Agregalas a `historias/banco.md` con este formato, y actualizá la tabla resumen (ordenada por fuerza). Arriba va lo que se puede contar; las advertencias, al final y cortas.

```markdown
## N. Título de trabajo
- **En una frase** (como se la contás a un amigo): …
- **Carril y formato:** trampa / vacío legal / mecanismo / argentino absurdo · Dato o Polémica
- **Fuerza:** N/5 (cara sí/no · pierde algo sí/no · giro sí/no · asado sí/no · le toca al hincha argentino sí/no)
- **Solidez:** alta / media / baja, y por qué
- **El puente argentino:** …
- **La secuencia** (escena por escena, en orden):
  1. … [dato]
  2. … [color]
- **Detalles para contar:** cada uno con su clase ([dato] o [color]) y su fuente
- **Frases dichas:** quién, qué dijo textual, dónde lo dijo
- **El después:** qué fue de cada uno
- **El momento más visual:** …
- **El porqué** (el mecanismo o la regla rara, en una oración; en el guion se explica antes del clímax): …
- **Puertas:** 1 sí/no · 2 sí/no · 3 sí/no
- **A qué amigo se lo mandan:** …
- **Blancos para el humor:** …
- **Cuidado:** una o dos líneas con lo que no se puede afirmar y las contradicciones entre fuentes
- **Fuentes:** qué afirma cada una
```

Las pistas descartadas van al final del banco, con el motivo en una línea.

## Cuando Lazar elige

1. Anotala en `docs/decisiones.md`.
2. Creá la carpeta `videos/NNN-nombre-corto/` (NNN es el número siguiente, con tres cifras).
3. Si a la ficha le falta la secuencia o tiene pocos detalles para contar (las fichas anteriores al 2026-12-20 están así), completala ahora volviendo a las fuentes, y decile qué hecho duro quedó con una sola fuente.
4. Commit.

## Cierre

Decile qué historia quedó, su fuerza, cuál es el puente argentino, qué hechos siguen flojos y que el paso siguiente es `/guion NNN`.
