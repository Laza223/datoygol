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
- **Contala de vuelta en dos frases.** Si no te sale, anotalo: el guion no se entiende.
- Qué frases tuviste que releer o te obligaron a hacer una cuenta.
- En qué frase habrías dejado de mirar.
- Qué frases te dieron gracia.
- Qué frases te sonaron a insulto, a sarcasmo explicado o a chiste de tío, y cuáles sentiste que cortaban la historia.
- Si después de la última frase te dieron ganas de volver al principio.

### 2. Recién ahora, leé

- `videos/NNN-*/guion.md` (con marcas) y `videos/NNN-*/fuentes.md`
- `videos/NNN-*/ganchos.md` si existe
- **La ficha de la historia en `historias/banco.md`** (el número está en la cabecera del guion; si existe `videos/NNN-*/ficha.md`, manda esa (es la completada y verificada para este video); la del banco es la vieja): lo que la ficha marca como contradicho o como "cuidado", y lo que marca "no usar" por ser hecho duro con una sola fuente, no puede aparecer en el guion con ninguna marca. Ojo con las fichas anteriores al 2026-12-20: ahí un "1 fuente: no usar" que es color (pasa la prueba de abajo) sí puede ir, como `[[color:N]]`
- La skill `storytelling` y la skill `gancho` (leé `.claude/skills/gancho/SKILL.md`)
- `manual/gusto.md`, `manual/humor.md`, `manual/storytelling.md` (sobre todo "Las tres clases de frase") y `manual/foco.md`

### 3. Los datos, el color y la dramatización

El guion marca cada frase con su clase (`manual/storytelling.md`). Cada una se revisa distinto.

Por cada `[[dato:N]]` (hecho duro, 2 fuentes):
- Abrí las dos fuentes. ¿Dicen exactamente lo que el guion afirma (fecha, resultado, nombre, cifra)? **Revisá la línea cláusula por cláusula:** la marca no cubre un motivo, una decisión o un "en vez de" que la fuente no dice.
- ¿Alguna de las fuentes listadas dice otra cosa? Una fuente que contradice no cuenta como respaldo: tiene que salir de la lista y quedar anotada como contradicción.
- Si es una cuenta hecha con dos datos ("le faltaba un gol"), rehacela vos y fijate que `fuentes.md` diga que es una cuenta nuestra. Vale como hecho duro si los datos de los que sale tienen sus 2 fuentes y la cuenta no admite otra lectura.
- **Un motivo que alguien dio no es un hecho:** "se negó porque el estatuto no lo permitía" tiene que ser "dijo que el estatuto no lo permitía".
- **"Cada uno acusó al otro" y frases así** se sostienen igual que cualquier dato: quién dijo qué, cuándo, y que de verdad sean los dos lados.
- ¿Son independientes entre sí, o una copia a la otra?
- Buscá una tercera fuente que lo contradiga.
- Veredicto: **firme**, **flojo** (decí por qué) o **mal**.

Por cada `[[color:N]]` (detalle publicado, 1 fuente):
- Abrí la fuente. ¿Lo dice?
- ¿Es de verdad color? La prueba: si este detalle resultara falso, ¿cambia la historia o alguien queda mal? Si sí, **no es color**: pide 2 fuentes. El minuto de una jugada, el lugar o el clima son color. Lo que una persona real hizo o decidió, una sanción, un resultado, una cantidad, o cualquier cosa que acuse a un tercero o que esté en el gancho o en el porqué, no.
- Si es una frase dicha: ¿la fuente la trae **textual**?, ¿el guion nombra el medio donde la dijo, en la voz o en el texto en pantalla?, ¿acusa a alguien? (si acusa, no es color).

Por cada `[[drama]]` (dramatización, sin fuente), pasale el tope. **No va** si:
- es un diálogo o una frase en boca de alguien, tenga nombre o no (desde el 2026-12-21 solo se citan frases reales documentadas);
- cambia lo que pasó, o agrega un número, un resultado o una fecha;
- le inventa a una persona real una frase, una decisión o una intención. Persona real es la que tiene nombre o se puede ubicar por su rol ("el técnico de Barbados", "el árbitro", "los de Granada"); gente sin nombre es un hincha, un utilero, un vecino;
- inventa cómo fue un delito, una muerte, una lesión o el sufrimiento de alguien real;
- deja a alguien como culpable de algo, o afirma un delito (punto 4);
- está en el gancho (el golpe y la segunda línea) o en la explicación de la regla.

Buscá también afirmaciones sin marca: todo lo que suene a hecho y no tenga `[[dato:N]]` ni `[[color:N]]`. Una sentencia del narrador que comenta un dato ya marcado ("Y fue la jugada más inteligente del partido.") puede ir sin marca, como opinión; si agrega algo, tiene que llevar la suya y pasar el tope. `[[dardo]]` y `[[cta]]` no son clases: ninguna de las dos puede afirmar un hecho nuevo. Una frase que suena a hecho y está marcada `[[drama]]` es el caso más grave: decilo primero.

### 4. La línea legal

- ¿Se afirma o se insinúa un delito sin fallo o sanción firme? Una acusación documentada puede ir, **dicha como acusación**, con quién acusó **y en qué quedó**.
- ¿Hay nombre y apellido por algo que no está documentado en las fuentes?
- ¿Se le pone en la boca a una persona real una frase que no dijo?
- ¿Algún chiste le pega a una víctima, o a otro blanco de la lista de "nunca" del manual?

### 5. El humor

- **Contá los golpes ácidos** (`[[dardo]]`). Máximo uno; dos solo si el segundo es el cierre. Si hay más, decilo primero.
- **¿Alguno es de los que ya no van?** Comparación traída de otro mundo, violencia de caricatura o estereotipo ("el baúl de un Duna"), meme viejo, o un comentario pegado debajo de una cita real. Si sí, **no va**.
- **¿Alguno cae en los primeros 5 segundos, tapa una escena o corta la explicación de la regla?** Compará con tus notas del punto 1.
- Pasale a cada uno las seis pruebas de `manual/humor.md`. La quinta es la que más importa: si sin él el guion fluye igual o mejor, proponé sacarlo.
- **Humor sin marca:** ¿hay alguna frase que es un chiste armado (un comentario del narrador) y no lleva `[[dardo]]`? Cuenta igual. Un hecho real dicho seco que hace de remate no cuenta: es tono (`manual/humor.md`).

### 6. El gancho

- Pasale los filtros del paso 3 de la skill `gancho` al arranque (golpe y segunda línea).
- **¿Es una afirmación?** Si arranca con una pregunta o un condicional, no va.
- **¿Tiene la forma?** Una acción absurda y una consecuencia que rompe la lógica. Sin chiste.
- ¿Qué pregunta te dejó picando? Si no podés escribirla, el gancho no funciona.
- ¿El título de trabajo o el texto en pantalla explican la regla antes de tiempo?

### 7. El guion entero

- Pasale la prueba de oído (las cuatro preguntas del final de la skill `storytelling`), con tus notas del punto 1.
- ¿Hay una persona, y se sabe qué arriesga?
- **¿La regla rara se explica antes del clímax, una sola vez y sin cuentas?** Si el caos llega antes de que se entienda por qué pasa, decilo.
- **¿Hay segundo gancho?** Una frase corta de quiebre entre el segundo 10 y el 15.
- **La tijera:** marcá cada oración que no avanza, no suma un dato nuevo ni escala, y cada cosa que se dice dos veces (también si el gancho ya la contó). No marques un detalle concreto que pinta la escena: ese se queda.
- **Escalada:** partí el guion en bloques de 10 a 15 segundos. ¿Cada uno trae un obstáculo, un giro o una escalada? Marcá los tramos que son lista de hechos ("y después…", "y además…").
- **Spoiler anticipado:** ¿el gancho o la línea 2 adelantan una complicación que se explica recién más adelante? Decí cuál y dónde va.
- **¿El cierre es una sentencia seca o una postura picante?** Si la voz termina con un pedido ("mandáselo al que…", "seguime"; el "SEGUÍ A DATO Y GOL" escrito en pantalla es aparte y sí va), con una pregunta de encuesta o con un comentario pegado a una cita real, no va.
- **El largo de verdad:** ¿en qué renglón te habrías ido? Lo habitual es de 45 a 80 segundos; si pasa de 80, decí qué bloque no escala.
- ¿Suena a alguien contándolo? Marcá las líneas que suenan a telegrama o a acta.

## Entrega

Escribí `videos/NNN-*/verificacion.md`:

```markdown
# Verificación de NNN (fecha)

**Veredicto:** listo / listo con cambios / no va

## Datos
| N | Qué afirma | Veredicto | Nota |

## Color
| N | Qué afirma | ¿Es color? | Fuente |

## Dramatización
| Frase | ¿Pasa el tope? | Problema |

## Línea legal
…

## Humor
Golpes ácidos: N.
| Frase | Me dio gracia | Problema |

## Gancho
…

## El guion entero
Contada de vuelta en dos frases: …
…

## Cambios que propongo
1. …
```

Contale a Lazar lo importante en pocas líneas, primero lo que frena la publicación. Commit.

## Cierre

Si quedó "listo": el paso siguiente es `/video NNN` con Opus. Si no: se vuelve a `/guion NNN` con tus cambios.
