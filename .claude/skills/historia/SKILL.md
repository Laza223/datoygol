---
name: historia
description: Paso 4 del procedimiento de Dato y Gol. Propone la próxima historia del banco o busca y verifica historias nuevas con dos fuentes.
argument-hint: "[tema o pista, opcional]"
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

## Si Lazar no pasó ninguna pista

Mostrale una tabla corta con las historias del banco que todavía no se hicieron: número, título, la contradicción y la solidez. Recomendá una y decí por qué en una línea. La mejor candidata es la que calza con el molde medido: **una persona hace algo que parece una locura, alguien se le ríe, y al final se ve el mecanismo.**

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
