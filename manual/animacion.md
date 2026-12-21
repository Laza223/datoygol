# Animación: estilo 3, marionetas 2D con cámara de capas

> **Decidido por Lazar el 2026-12-20:** "es el contenido con el que quiero salir con Dato y Gol". Reemplaza al estilo 2 (cartones en Three.js), que queda archivado.
>
> - **La vara** es el reel de @detrasdel_balon sobre Ronaldo y los zapatos de Romario. El desarme medido cuadro por cuadro está en `investigacion/rea/detras-del-balon-ronaldo/desarme.md`.
> - Este manual **manda sobre `investigacion/hoja-de-reglas.md`** cuando se contradicen. El juez lo usa para revisar cada borrador.
> - Lo que dice "(propuesta)" lo decidió Claude para no frenar. Si Lazar dice otra cosa, se cambia acá.

## En una línea

Ilustración vectorial plana con sombreado suave. Personajes de marioneta (cada parte gira sobre una bisagra) en escenarios armados por capas. La cámara empuja y tira, y como el fondo se mueve menos que el frente, se ve profundidad: eso es el 2.5D. Los textos aparecen letra por letra arriba, al ritmo de la voz, y cada número que se dice salta a la pantalla con rebote.

**Por qué este estilo:** es barato, simple y rápido de hacer. Lo que atrapa son los detalles chiquitos y naturales (micro-interacciones), no la complejidad. Es todo 2D (SVG y HTML con GSAP dentro de HyperFrames): **no se usa Three.js**.

## 1. Formato y zonas seguras

- **1080×1920, 30 cuadros por segundo, de 1 a 2 minutos** (Lazar, 2026-12-20). La referencia dura 63 s de historia; arriba de 90 s, cada tramo tiene que ganarse su lugar.
- **La voz y la acción arrancan en el cuadro 0.** No hay intro ni logo.
- **Zonas** (en 1080×1920; los topes de Instagram que ya usábamos siguen):

| Franja | Qué va | Qué no |
|---|---|---|
| y 0–300 | Cielo, decorado | Nada que haya que leer (barra de arriba de Instagram) |
| y 320–500 | **Subtítulos** (2 líneas como máximo) | Caras |
| y 520–1.150 | **Caras** y la acción principal | Subtítulos |
| y 520–1.380 | Gráficos de dato, al lado o debajo de la cara | Gráficos sobre una cara |
| y > 1.380 | Solo decorado: cuerpos, pasto, utilería | Nada que haya que leer (descripción de 2 líneas de Reels) |
| x > 950, y 1.000–1.800 | Decorado | Nada que haya que leer (botones de la derecha) |

- **Cambio contra el estilo 2:** los subtítulos pasan de abajo a **arriba**, como en la referencia. En este estilo la composición está pensada así: arriba hay cielo y la hinchada (fondo calmo, se lee bien), al medio las caras y abajo los cuerpos y los gráficos. Así queda libre la zona de abajo que tapa Instagram. Si Lazar los quiere abajo, vuelve la franja de abajo con el tope de y = 1.380.

## 2. Qué copiamos y qué es nuestro

**Copiamos la forma de hacerlo:** marionetas, capas, cámara, subtítulos, gráficos con rebote, micro-interacciones, el ritmo, el sonido y la vuelta al principio (la última toma es la primera y el reel arranca de nuevo sin costura).

**Es nuestro (para no ser una copia de esa cuenta):**

1. **La voz y el humor:** rioplatense y ácido, casi negro (`manual/gusto.md`). La referencia es de superación; la nuestra termina en un golpe.
2. **Los personajes** (propuesta): la misma idea de marioneta, con nuestra cara: cachetes, ojos grandes con brillo y un **contorno fino oscuro** (3 px, del color de la pieza oscurecido, no negro puro). Es el toque de recorte que Lazar aprobó en los estilos anteriores. La referencia no tiene contorno.
3. **Los subtítulos:** la misma mecánica, con nuestros colores (crema y el amarillo Dato y Gol `#FFD21A`) y nuestra letra (ver 7).
4. **El sello "DATO"** (propuesta): cuando la voz dice el dato duro de la historia (el que tiene 2 fuentes), un sello chico "DATO ✓" se estampa al lado del gráfico, con un golpe. Es la firma de la cuenta y recuerda que lo que contamos es verdad.
5. **El "seguinos":** va escrito en pantalla durante el CTA (`manual/cta.md`), no en una placa al final. La placa de 4 s con el logo que se ve en las descargas la agrega Instagram; no se hace.
6. **Carteles con nombres inventados**, nunca marcas ni escudos reales. El cartel de publicidad del fondo dice el lugar y el año ("MUNDIAL 94", "APERTURA 2003").

## 3. El mundo: escenarios por capas

Cada escenario es una pila de capas. Cada capa tiene una **profundidad**: cuánto la afecta la cámara.

| Capa (atrás → adelante) | Qué tiene | Profundidad |
|---|---|---|
| Cielo | Degradé vertical, sol con halo, nubes planas que derivan 2–4 px/s | 0 (no se mueve) |
| Hinchada | Plancha de gente chiquita con los colores del equipo; **banderas que flamean siempre** | 0,05–0,1 |
| Cartel de publicidad / alambrado | Franja con el lugar y el año | 0,3 |
| Banca, arco, tribuna cercana | Asientos, red, carteles | 0,6 |
| Pasto | Franjas de corte, líneas de cal | 0,8 |
| Personajes y utilería | El elenco | 1 |
| Primer plano (opcional) | Algo que pasa cerca: pelota, botín, papelitos | 1,3 |

- Medido en la referencia: en un golpe de zoom la hinchada escala 5 % o menos mientras los personajes escalan 15–60 %.
- **La luz cuenta el tiempo de la historia:** día, atardecer o noche según el momento; un salto de años cambia el cielo. De noche: azul `#0A0F2E` con halos de reflectores, y el pasto y las camisetas siguen saturados.
- **Paleta de día de la referencia** (saturación ~60 %, brillo ~70 %): cielo `#61A9E3` / `#428ED5`, azul profundo `#2F5E98`, pasto `#3EA752` / `#34803E`, crema `#F1F1E5`. Las camisetas y los carteles toman los colores de los equipos de cada historia. **Nunca lavado:** si un cuadro baja de ~50 % de saturación de día, algo está mal.
- **Paneles casi negros** (`#09080E`) para que el número sea lo único que brilla.

## 4. Personajes: marionetas

- **Diseño:** semi-realista y simpático. Cabeza algo grande (~1/5 del alto), nariz, orejas, cejas, pelo con volumen. Piel y ropa con **un lado más oscuro** (sombreado suave por degradé, nunca textura). Camiseta con número y cuello, short, medias y botines. Se distinguen por piel, pelo, número, barba, anteojos y color de camiseta.
- **Partes y bisagras:** cabeza (gira en el cuello), torso, brazo y antebrazo con la mano, muslo y pierna con el botín. El brazo de atrás va detrás del torso. Vistas: **frente** (la principal), **espaldas** (el anónimo con "?", el que patea un penal) y **perfil** para caminar.
- **Cara por estados**, que cambian de golpe: normal, sonrisa, risa (boca abierta), canchero (ojos entrecerrados, mentón arriba), sorpresa, furia, gota de sudor, llanto. Cejas y boca cambian juntas.
- **Se mueve en los 30 cuadros**, interpolado (no "a dos").
- **Quietud viva** (nadie congelado, pero sin nervios):
  - parpadeo cada 3 a 5 s, de 6 cuadros (2 cierra, 2 cerrado, 2 abre), con tiempos distintos para cada personaje;
  - respiración: el torso crece 1 % en un ciclo de 2,5 s;
  - la cabeza se inclina ±1,5° despacio.
- **Acción en bucle** para las tomas quietas: limpiar el botín, mirar, aplaudir, hacer jueguito. Ejemplo medido: una pasada del cepillo cada ~0,5 s, con trozos de barro que saltan con gravedad y giro, cada uno distinto.
- **Reacciones de grupo en 3 cuadros:** en el triunfo, todos levantan los brazos a la vez.
- **La luz toca al personaje:** si algo brilla cerca (una copa, un reflector), la cara toma ese color mientras dura.
- **Transformaciones:** para un salto de tiempo, el personaje gira (de frente a espaldas y vuelta) y vuelve cambiado (más grande, otro pelo, otro número).

## 5. Cámara

Tres movimientos y el corte. Nada más.

| Movimiento | Cuánto | Cuándo |
|---|---|---|
| **Quieta** | 0 | Tomas con una acción en bucle; el arranque y la vuelta del final |
| **Empuje lento** | El frente crece 6–12 % por segundo; la hinchada casi nada | Preguntas, suspenso, antes de un remate |
| **Golpe de zoom** | 0,3–0,6 s, arranque y frenada suaves (`power3.inOut`), con un giro de 2–6° que se acomoda al frenar | Para pasar de una cara a un plano abierto (o al revés) sin cortar |
| **Corte seco** | — | Al empezar una frase nueva |

- **Algo cambia de encuadre cada 2,5 a 3 s** (con un corte o con un golpe). Nada queda igual más de 4 s.
- El plano más cerrado deja la cabeza en no más del **45 % del ancho**. Nunca se mete más.
- Sin vuelos raros ni travellings largos: la cámara tiene peso, como la de un camarógrafo (lo pidió Lazar en el estilo 2 y sigue valiendo).

## 6. Transiciones

1. **Corte seco** en el arranque de una frase. Es la más usada.
2. **Golpe de zoom** (ver 5).
3. **Flash + foto** para ir al pasado: 1 cuadro blanco que se apaga en ~0,3 s sobre una foto tipo polaroid inclinada −3° en un fondo de rayas; la foto deriva apenas. Después **la cámara entra a través de la foto** (~0,45 s) y la foto se vuelve la escena viva.
4. **Paso del tiempo:** un contador de años grande (un año cada ~4 cuadros), el cielo cambia de día a noche, el personaje se transforma y el último número se vuelve dorado con un salto.
5. **Revelación desde el cielo:** corte al cielo y la cámara baja hasta los personajes.
6. **Vuelta al principio:** la última toma es la primera, con la misma acción. El reel se repite sin costura.

## 7. Subtítulos

- **Lugar:** arriba, primera línea centrada en y ≈ 370 y segunda en ≈ 440. Ancho máximo 900 px, centrado. Hasta 2 líneas, de 3 a 6 palabras cada una.
- **Letra:** sans redondeada muy gruesa, con cuerpo de ~62 px y espaciado amplio. Crema `#F8F4E6` con sombra suave hacia abajo (4 px, desenfoque de 6 px, negro al 45 %). **Sin borde duro.** Detrás va un **velo** azul oscuro que baja desde arriba (opaco al 35 % arriba, transparente hacia y ≈ 600) para que se lea sobre la hinchada.
  - **Tipografía:** Fredoka 700 (redondeada, licencia OFL; permiso de Lazar el 2026-12-20; `motor/estilo3/fuentes/`). Cuerpo de 64 px = mayúscula de ~45 px, como la referencia. Los números de las camisetas y los carteles también salen en Fredoka: Montserrat nunca estuvo instalada (en las pruebas del elenco y el kit esos números salían con letra de respaldo).
- **Entrada letra por letra, con la voz:** cada palabra entra cuando se dice (sale de `tiempos.json`). Cada letra sube ~25 px desde abajo, entra girada ±12°, al 60 % de su tamaño y transparente, y se acomoda en 4 cuadros con un rebote chico (`back.out`). Entre letra y letra, 1 cuadro: se ve una ola.
- **Karaoke:** la palabra que se está diciendo va **amarilla** `#FFD21A` y un 8 % más grande. Cuando arranca la siguiente, vuelve a crema y a su tamaño en 3 cuadros. **La última palabra de la frase queda amarilla durante la pausa.** Por eso, en el guion, la palabra clave va al final de la frase.
- **Maquetado fijo:** cada palabra aparece en su lugar final. La línea nunca se re-centra mientras se escribe.
- **Contra la voz:** la palabra empieza a entrar cuando se empieza a decir y queda completa en su sílaba fuerte. En la referencia llega 0,2–0,4 s después del arranque de la palabra; nunca antes.
- **Puede resumir la voz:** el subtítulo saca muletillas y conectores ("el", "y", "dale") para quedar corto. Los datos y los nombres van siempre tal cual.
- **Salida:** todo el bloque se apaga en 4 cuadros cuando arranca el siguiente.
- **Bloques:** se cortan en ".", "?", "!", ":" y "…". Los "…" del guion son pausas dichas y se ven en el subtítulo.
- **Nunca sobre una cara.** Si una toma lo exige, se corre el encuadre, no el subtítulo.

## 8. Gráficos de dato (el kit)

**Todo número que dice la voz aparece en pantalla.** Cada gráfico entra con rebote (pasa su tamaño y vuelve) en 6 a 8 cuadros, con la palabra que lo nombra: **cae en la sílaba fuerte o al final de la palabra** (0,2–0,4 s después de que empieza), nunca antes. Si la palabra es un objeto que cae ("lata"), cae mientras se dice y toca el piso al terminarla. **Nunca entran dos cosas en el mismo cuadro:** entre una y otra van de 4 a 8 cuadros.

| Pieza | Para qué | Cómo entra |
|---|---|---|
| **Panel oscuro con número** | Un número que duele ("MINUTOS JUGADOS 0") | Sube desde atrás del personaje y crece de 60 % a 105 % y a 100 % en 6 cuadros; el título aparece en 4; el número se prende con halo en 6 más |
| **Insignia** | La edad, el sueldo o el dato de alguien | Nace en la cintura del personaje: 0 → 125 % → 100 % en 8 cuadros. Para comparar, los demás llevan insignias grises |
| **Tablero de casilleros** | Contar ("7 partidos", "8 títulos") | Un objeto vuela a cada casillero con estela, cada ~5 cuadros, al ritmo de la cuenta; el casillero se prende al recibirlo |
| **Contador grande** | Goles, años, puntos | Números con bisel; cada cambio salta; el último se vuelve dorado |
| **Marcador** | Un resultado | Tablero chico oscuro con equipos y números |
| **Botones SÍ / NO** | La pregunta para comentar | El primero crece con rebote; el segundo, 8 cuadros después |
| **Burbujas de comentario** | "¿Quién sigue?", opiniones de la hinchada | Una cada ~8 cuadros, en lugares alternados, con un avatar de color |
| **Corazón** | El like | Espera; con la palabra se pone rojo, crece y suelta 12–15 corazoncitos |
| **Flechas y luz** | Señalar un lugar ("tu asiento") | Flechas amarillas que rebotan sobre un lugar iluminado |
| **Cartel de LED** | Un cambio, un anuncio | Sube como el panel |
| **Sello DATO** | El dato duro con 2 fuentes | Se estampa con un golpe y una sacudida de 2 cuadros |
| **Objeto literal del chiste** | Cada apodo, metáfora o comparación se dibuja literal ("boca de lata" → una lata con cara) | Cae o entra con gravedad, rebota 2 veces y queda balanceándose |

**Recursos de festejo:** flash blanco de 1–2 cuadros, rayos de luz que giran detrás del objeto, confeti con los colores del equipo y la chispa de 4 puntas en una "estrella". Se usan en los premios y remates, no en cualquier lado.

## 9. Micro-interacciones: el chequeo de cada video

Esto es lo que Lazar ama de la referencia. Un borrador sin la mayoría de esto no se le muestra.

- [ ] Voz, subtítulo y acción desde el cuadro 0.
- [ ] Cada frase tiene **su imagen literal**: lo que dice la voz, se ve.
- [ ] Cada número dicho aparece, con rebote, en la sílaba fuerte de su palabra (nunca antes).
- [ ] Cada apodo o comparación tiene su objeto literal.
- [ ] Entradas escalonadas: nunca dos cosas en el mismo cuadro.
- [ ] Todo lo que cae rebota y se asienta; nada aparece o desaparece de golpe sin un pop, un flash o un corte.
- [ ] Partículas con física: barro, papelitos y confeti con gravedad y giro, cada pedazo distinto.
- [ ] Parpadeos, respiración y banderas: nadie congelado y el fondo vivo.
- [ ] El que habla o reacciona tiene su cara del momento; el grupo reacciona junto en 3 cuadros.
- [ ] La luz toca a los personajes cuando algo brilla cerca.
- [ ] Empuje lento en cada pregunta.
- [ ] El cartel del fondo dice dónde y cuándo.
- [ ] Algo cambia de encuadre cada 2,5–3 s.
- [ ] Festejo (flash, rayos, confeti) solo en premios y remates.
- [ ] Un *whoosh* en cada golpe de zoom y un *swish* por cada objeto que se cuenta; lo demás, casi en silencio.
- [ ] La última toma es la primera.

## 10. Ritmo y guion visual

- **Una idea por frase, una imagen por frase.** Antes de animar se arma la **escaleta**: una fila por frase con escena, cámara, acción, gráfico y gag. El constructor arma el video desde la escaleta y el kit, no desde cero.
- **Voz:** la referencia va a **2,8 palabras por segundo** (3,1 sin contar pausas). De 1 a 2 minutos son unas 170 a 330 palabras. Nuestra voz (`motor/voz.json`) ya va a 2,86: el mismo ritmo.
- **Pausas:** cortas y entre frases (0,3–0,5 s), nunca adentro de una frase. Una sola pausa larga (~1 s) en el momento de mirar algo: en la referencia, después de "Era 1994." con la foto en pantalla.
- **Un gráfico o un golpe visual cada 3 a 5 s.** En cada remate, un gag o un golpe (corte seco, cara nueva, objeto que cae, sello).

## 11. Sonido

Medido en la referencia (`desarme.md`, sección 9):

- **Mezcla a −14 LUFS**, comprimida y pareja. **La voz manda.**
- **Música:** una sola pista de fondo, unos **14 dB debajo de la voz**, pareja todo el video (sin subidas). Baja un poco en los últimos 2 s y arranca baja, así la vuelta al principio no se nota.
- **Efectos: pocos y con motivo.** Suenan solo en:
  - **movimientos de cámara:** un *whoosh* en cada golpe de zoom (grave al alejarse, agudo al acercarse);
  - **cosas que vuelan o se cuentan:** un *swish* por objeto, al ritmo de la cuenta (las 7 pelotas, cada gol);
  - **botones y burbujas:** un *pop* cuando quedan de tamaño completo;
  - **el número que se prende** en un panel: un golpe agudo;
  - **antes del premio:** un golpe grave que sube medio segundo antes (el más fuerte del video);
  - el corazón del like: un brillo agudo cuando se pone rojo.
- **Sin sonido:** parpadeos, respiración, la mayoría de las caídas chicas y los brillos de fondo. Si todo suena, nada se destaca.
- **Fuentes:** Earshot y Openverse solo CC0, nunca Epidemic, con permiso de Lazar antes de bajar (`.claude/skills/video/SKILL.md`). La música de la referencia es de la biblioteca de Instagram: no se usa.

## 12. Lo que no puede pasar

Del estilo 2 siguen valiendo (adaptadas a marionetas):

1. **Arranque quieto.** Hay acción y voz desde el cuadro 0.
2. **Acción sin impacto.** Patada, golpe o caída llevan amague, la acción, la trayectoria con estela y la reacción. Nunca se corta a la pelota quieta.
3. **Poses duras.** Nada de pose en T ni de mirar fijo sin parpadear.
4. **Remate sobre un plano muerto.** Cada remate tiene su gag o su golpe.
5. **Subtítulos que tapan caras.**
6. **Reacciones que se resetean.** Una reacción por momento, que escala en una sola dirección (confundido → golpe → explota). Nunca furia → normal → furia.
7. **Cuerpo que rota en bloque.** En saltos y al pararse, las partes de la marioneta pasan por poses intermedias y quedan asimétricas. Nadie aparece en cuadro de golpe: entra, se para o lo trae un corte.
8. **Continuidad.** La sombra es el óvalo suave debajo de quien la proyecta. La pelota no desaparece detrás de alguien antes de llegar.

Nuevas del estilo 3:

9. **Número dicho que no aparece**, o que aparece tarde (más de 4 cuadros después de la palabra).
10. **Gráfico que entra sin rebote** o junto con otro.
11. **Subtítulo sin karaoke**, que se re-centra o que no sigue la voz.
12. **Escenario plano**: sin capas o con el fondo moviéndose igual que el frente.
13. **Fondo muerto**: hinchada sin banderas, cielo sin nubes que deriven.
14. **Personajes que no parecen de la misma familia**: mismo estilo de trazo, sombreado y proporciones en todo el elenco.
15. **Parece hecho con Paint**: colores planos sin sombreado, formas torcidas, texto sin sombra.
16. **Un real reconocible haciendo algo ilegal**. Si el gag es negro, lo hace un personaje genérico (lección del reel #2).

## 13. Cómo se construye (el motor del estilo 3)

Todo 2D, determinista y reusable. El motor 3D anterior queda archivado en `motor/` (no se borra).

| Pieza (a construir en `motor/estilo3/`) | Qué hace |
|---|---|
| `escenario.js` | Arma un escenario por capas con su profundidad (estadio de día y de noche, banca, vestuario, oficina de dirigentes, tribuna, calle). |
| `camara.js` | Quieta, empuje lento, golpe de zoom y corte; aplica el paralaje a cada capa. |
| `marioneta.js` | Personaje SVG por partes con bisagras, caras por estado, parpadeo, respiración, vistas y poses; acciones en bucle. |
| `subtitulos.js` | Letra por letra y karaoke desde `tiempos.json`, con el maquetado fijo. |
| `graficos.js` | Las piezas del kit (sección 8), cada una con su entrada medida. |
| `particulas.js` | Barro, papelitos, confeti, corazones, chispas, rayos y flash, con azar de semilla. |
| `transiciones.js` | Flash + foto, atravesar la foto, paso del tiempo, revelación desde el cielo y vuelta al principio. |
| `videos/NNN-*/escaleta.json` | Por video: frase → escena, cámara, acción, gráfico y gag. |

- **Reglas de siempre:** el tiempo sale de HyperFrames (nada de `requestAnimationFrame`, `Date.now()` ni `Math.random()`; azar con `motor/azar.js`); los dibujos se hacen por código; nombres de carteles inventados.
- **Se reusa:** `motor/azar.js`, las herramientas de voz (`pnpm run voz:tiempos`), `pnpm run video:armar`, los sonidos y los dos modos de render (`video:borrador` 540×960 y `video:final` 1080×1920). Al ser todo 2D, el render tiene que ser más rápido que el del estilo 2.
- **El riesgo principal:** que los personajes dibujados por código lleguen a la calidad de la referencia (sombreado suave, proporciones lindas). Es lo primero que prueba el piloto: un elenco de 3 marionetas en el estadio de día, con 15 s del arranque de una historia nuestra, al lado de cuadros de la referencia.
