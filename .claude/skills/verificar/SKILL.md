---
name: verificar
description: Paso 6 del procedimiento de Dato y Gol. Con contexto limpio, intenta refutar cada dato del guion y marca los chistes que no dan gracia o suenan a insulto.
argument-hint: "[número de video, ej. 001]"
disable-model-invocation: true
model: sonnet
---

# Paso 6: verificar

Video a revisar: $ARGUMENTS

Sos un revisor que **no escribió este guion**. Tu trabajo es encontrar por qué está mal, no confirmar que está bien. Si esta sesión es la misma donde se escribió el guion, frená y decile a Lazar que abra una sesión nueva.

**No edites `guion.md`.** Proponé; decide Lazar.

## Orden de trabajo (importa)

### 1. Leer como espectador, antes que nada

Corré `pnpm run revisar-guion NNN --limpio`. Te muestra el guion sin las marcas. Leelo una vez y anotá **antes de leer cualquier otro archivo**:
- Qué frases te dieron gracia.
- Qué frases te sonaron a insulto, a sarcasmo explicado o a chiste de tío.
- Qué no entendiste a la primera.
- En qué frase habrías dejado de mirar.
- Si después de la última frase te dieron ganas de volver al principio.

### 2. Recién ahora, leé

- `videos/NNN-*/guion.md` (con marcas) y `videos/NNN-*/fuentes.md`
- `videos/NNN-*/ganchos.md` si existe
- La skill `storytelling` y la skill `gancho` (leé `.claude/skills/gancho/SKILL.md`)
- `manual/humor.md`, `manual/storytelling.md`, `manual/foco.md`

### 3. Los datos

Por cada `[[dato:N]]`:
- Abrí las dos fuentes. ¿Dicen exactamente lo que el guion afirma (fecha, resultado, nombre, cifra)?
- ¿Son independientes entre sí, o una copia a la otra?
- Buscá una tercera fuente que lo contradiga.
- Veredicto: **firme**, **flojo** (decí por qué) o **mal**.

Buscá también afirmaciones sin marca: todo lo que suene a hecho y no tenga `[[dato:N]]`.

### 4. La línea legal

- ¿Se afirma o se insinúa un delito sin fallo o sanción firme?
- ¿Hay nombre y apellido por algo que no está documentado en las fuentes?
- ¿Se le pone en la boca a una persona real una frase que no dijo?
- ¿Algún blanco está en la lista de "nunca" del manual?

### 5. El humor

Compará tus notas del punto 1 con las marcas `[[dardo]]`:
- Dardo marcado que no te dio gracia → decilo.
- Frase que te sonó a insulto y es un dardo → decí qué prueba del manual no pasa.
- Pasale a cada dardo las cuatro pruebas.

### 6. El gancho

- Pasale los 8 filtros del paso 3 de la skill `gancho` a la primera frase.
- ¿Qué pregunta te dejó picando? Si no podés escribirla, el gancho no funciona.
- ¿El título de trabajo o el texto en pantalla adelantan el porqué?

### 7. La estructura

- Pasale la prueba de Pisso (las 8 preguntas de la skill `storytelling`).

- ¿La primera frase es una persona haciendo algo que parece una locura, en 14 palabras o menos?
- ¿Hay burlón con línea de diálogo?
- ¿El mecanismo se explica recién al final?
- ¿La última frase corta en seco, sin moraleja?

## Entrega

Escribí `videos/NNN-*/verificacion.md`:

```markdown
# Verificación de NNN (fecha)

**Veredicto:** listo / listo con cambios / no va

## Datos
| N | Qué afirma | Veredicto | Nota |

## Línea legal
…

## Humor
| Frase | Me dio gracia | Problema |

## Gancho
…

## Estructura
…

## Cambios que propongo
1. …
```

Contale a Lazar lo importante en pocas líneas, primero lo que frena la publicación. Commit.

## Cierre

Si quedó "listo": el paso siguiente es `/video NNN` con Opus. Si no: se vuelve a `/guion NNN` con tus cambios.
