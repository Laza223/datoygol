---
name: historia
description: Paso 4 del procedimiento de Dato y Gol. Propone la próxima historia del banco o busca y verifica historias nuevas con dos fuentes. Con "lote", corre 6 investigadores en paralelo que entregan 12 briefs JSON para el juez.
argument-hint: "[tema o pista, o \"lote\" para 12 briefs nuevos; opcional]"
disable-model-invocation: true
model: sonnet
---

# Paso 4: la historia

Pista o tema que pidió Lazar (puede venir vacío): $ARGUMENTS

## Antes de empezar, leé

- `manual/foco.md` (qué entra, las 3 puertas, qué no entra)
- `manual/humor.md` (a quién se le puede pegar y la línea legal)
- `historias/banco.md` entero
- `investigacion/hoja-de-reglas.md`, sección "Guion"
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

Mostrale una tabla corta con las historias del banco que todavía no se hicieron, más los briefs en estado `aprobado` de `historias/historial_temas.json`: número o id, título, la contradicción y la solidez. Recomendá una y decí por qué en una línea. La mejor candidata es la que calza con el molde medido: **una persona hace algo que parece una locura, alguien se le ríe, y al final se ve el mecanismo.**

## Si pasó una pista, o el banco se está quedando corto

Buscá y verificá historias nuevas. Rigor:

- Cada dato concreto (fecha, resultado, minuto, nombre, sanción, cifra) necesita **2 fuentes independientes que abriste y leíste en esta sesión**. Wikipedia vale como una de las dos, nunca como las dos.
- Nada de memoria. Si no pudiste abrir una fuente, decilo.
- Si dos fuentes se contradicen, anotá la contradicción y cuál es más confiable.
- Un dato con una sola fuente se marca "SIN VERIFICAR" y no entra en el resumen.
- Si la historia depende de algo nunca probado (un arreglo, una anécdota que solo cuenta el protagonista), o no entra, o entra separando clarísimo hecho de versión.
- Preferí 3 historias sólidas a 10 flojas.

Agregalas a `historias/banco.md` con el mismo formato de las fichas existentes y actualizá la tabla resumen. Las pistas descartadas van al final, con el motivo en una línea.

## Cuando Lazar elige

1. Anotala en `docs/decisiones.md`.
2. Creá la carpeta `videos/NNN-nombre-corto/` (NNN es el número siguiente, con tres cifras).
3. Si la ficha tiene datos con una sola fuente que el guion va a necesitar, intentá conseguir la segunda ahora y decile cuáles quedaron sin confirmar.
4. Commit.

## Cierre

Decile qué historia quedó, qué datos siguen flojos y que el paso siguiente es `/guion NNN`.
