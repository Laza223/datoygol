# 002 · Escenas (guion gráfico)

Formato **Polémica** (`manual/formatos.md`): escenas simples y reutilizables. Motor liviano del estilo 2
(`manual/animacion.md`): la cancha de atardecer del piloto como fondo, personajes y utilería en cartón
(`motor/personaje.js`, `motor/utileria.js`, `motor/2d/dibujos.js`), efectos de historieta encima
(`motor/2d/comic.js`). Narrador solo en off. Tiempos: `tiempos.json` (voz final, 44,6 s).

## Elenco (sin caras reales, sin escudos ni logos)

- **El de River**: hincha con camiseta blanca y banda roja, short negro, rapado.
- **El de Boca**: hincha con camiseta azul y franja oro, rulos.
- **El presidente de River**: cartón genérico de traje azul oscuro, corbata roja y **faja roja** cruzada, pelo gris y bigote. Sin nombre en pantalla. En el velorio, el mismo de traje negro.
- **Copas genéricas**: plateada con cintas azul y oro (plaqueta "SUDAMERICANA"); plateada con cintas blanca y roja ("CLAUSURA"); dorada grande ("LIBERTADORES").
- Televisor genérico con "EN VIVO" (sin canal, sin el logo de ESPN).

## Lugares (todos en la cancha del piloto, se reusan)

| Lugar | Dónde | Se usa en |
|---|---|---|
| Balanza gigante | pasto, con la tribuna atrás | gancho, "¿Tiene razón?", "Para mí no", "pesa más", CTA |
| Pedestal y podio | pasto, tribuna atrás | presidente aplasta la copa, el orden de los títulos |
| Marcador de lamparitas | pasto, plano contrapicado | 0-0, penales 4-2, 2-0 |
| Arco | el arco del piloto, a contraluz | el penal |
| Mesa de conferencia en la tele | telón sin marcas | "Dijo en ESPN", "lo más importante" |
| Alambrado | pasto | River afuera de la Libertadores |
| Velorio | pasto a contraluz | el viudo |
| Almanaque | pasto | "desde 2007" |
| Árbol y auto | pasto | el borracho |

## Tomas (corte seco en cada una; acción desde el cuadro 0)

| # | Desde–hasta (s) | Voz | Qué se ve | Gag / golpe | Sonido |
|---|---|---|---|---|---|
| 1 | 0,00–1,62 | "El presidente de River" | **Gancho.** Balanza gigante al atardecer, tribuna atrás. En el cuadro 0 el de River ya viene cayendo de un salto sobre su platillo (vacío y arriba); el de Boca, al lado de su platillo (abajo, con la Sudamericana). Cae a 0,30: el platillo de River se hunde de golpe, sacudón y estrella; el de Boca sube de un tirón, la Sudamericana sale disparada al cielo con líneas de velocidad y el de Boca queda colgado del borde, pataleando. Texto: **¿CUÁL PESA MÁS?** | Caída + catapulta | golpe pesado, boing de la balanza, whoosh de la copa |
| 2 | 1,62–3,40 | "puso el torneo local arriba de la" | El presidente junto a un pedestal con la Sudamericana. Levanta la Clausura con las dos manos (amague, se estira para atrás) y en "arriba" la clava encima de la Sudamericana: la aplasta (estrella, sacudón). Queda sonriendo, la copa de abajo chata. | La copa de Boca aplastada | golpe metálico |
| 3 | 3,40–5,48 | "Sudamericana que ganó Boca." | Plano más abierto del pedestal: el de Boca entra corriendo de la derecha, frena con polvo y ve su copa chata: sorpresa → furia → **roja con humo** en "Boca" (escala en una sola dirección). El presidente le sonríe al lado. | La reacción que sube | pasos, frenada |
| 4 | 5,48–6,36 | "Sí, justo el que" | Marcador de lamparitas, contrapicado: RIVER 0 - 0 CENTRAL, los ceros titilan. | El 0-0 | tablero |
| 5 | 6,36–7,98 | "ganó River por penales." | El penal: el de River (con la camiseta) toma carrera, amague y zapatazo en "penales"; la pelota con líneas de velocidad revienta la red; el arquero genérico se tira para el otro lado. En el marcador de fondo: PENALES 4-2 (no se ve; va en la toma 4 si entra). | Amague, impacto, red | patada, red, festejo bajito |
| 6 | 7,98–8,80 | "¿Tiene razón?" | Vuelta a la balanza: el de River sentado abajo con la Clausura, canchero; el de Boca colgado arriba mira al cielo (donde se fue su copa). | Se planta la pregunta | crujido de la balanza |
| 7 | 8,80–11,11 | "Dijo en ESPN: “Es el torneo" | Televisor genérico "EN VIVO": el presidente en una mesa de conferencia con dos micrófonos, telón sin marcas, hablando con las manos. | — | prende la tele |
| 8 | 11,11–12,21 | "más importante" | Más cerca: golpe con el puño en la mesa en "importante", los micrófonos saltan. | Puñetazo | golpe en la mesa |
| 9 | 12,21–14,76 | "después de la Copa Libertadores”." | Podio 1-2-3. En "Copa" baja del cielo la Libertadores dorada y se planta en el 1 (destello, sacudón); el presidente pone la Clausura en el 2 y con el pie empuja la Sudamericana al 3. | El orden de los títulos | coro/brillo, golpe |
| 10 | 14,76–17,25 | "River ganó la final sin hacer un gol." | Marcador RIVER 0 - 0 CENTRAL, PENALES 4-2. Adelante, el de River festeja a lo loco y en "gol" se mete la pelota abajo de la camiseta y se chupa el dedo (el festejo del embarazo, sin gol). | El festejo del embarazo, sin gol | cornetas no; tablero, popper |
| 11 | 17,25–18,85 | "Como festejar el embarazo" | **Dardo 1.** El de River de padre primerizo: habano con humo, globos celestes, abraza la ecografía, salta. | Padre feliz | descorche |
| 12 | 18,85–19,45 | "de tu mujer" | La ecografía de cerca: el bebé tiene **rulos y la camiseta azul y oro**, y levanta el pulgar. | El detalle que delata | — |
| 13 | 19,45–20,60 | "sin haberla tocado." | El de River besa la ecografía, feliz; detrás pasa el de Boca (rulos iguales a los del bebé), en puntas de pie, y le guiña a cámara. | No es suyo | silbido, beso |
| 14 | 20,60–22,71 | "Boca ganó la suya 2 a 0." | El de Boca levanta la Sudamericana entera con los dos brazos; el marcador de atrás pasa a BOCA 2 - 0 MINEIRO (el 2 y el 0 se prenden en "2" y en "0"); papelitos azul y oro. | — | tablero ×2, popper |
| 15 | 22,71–25,27 | "River no jugó la Libertadores este año" | El de River del lado de afuera de un alambrado, con la cara aplastada contra la malla; adelante, la Libertadores dorada brilla, inalcanzable. Estira el brazo por la malla. | Afuera | alambrado sacudido |
| 16 | 25,27–26,41 | "y esto era “lo más" | Tele: el presidente se encoge de hombros y levanta la Clausura. | — | — |
| 17 | 26,41–28,64 | "importante que teníamos para ganar”." | El presidente acuna la Clausura como a un bebé, corazones; en "ganar" le da un beso. | Ternura de consolación | beso |
| 18 | 28,64–30,26 | "Es el viudo jurando que lo mejor" | **Dardo 2.** Velorio a contraluz: cajón con flores, velas, y en el atril el retrato de la Libertadores con la cinta negra. El presidente de traje negro (y la faja roja) llora a chorros con la mano en el pecho. | Viudo | campanada |
| 19 | 30,26–31,61 | "del matrimonio fue el" | Más cerca: sigue llorando, pero con la otra mano esconde algo atrás (asoma la punta del cheque). | Lo que esconde | — |
| 20 | 31,61–32,39 | "seguro." | Saca el **cheque gigante** ("SEGURO") con las dos manos, sonrisa enorme; llueven billetes. | El seguro | caja registradora |
| 21 | 32,39–34,57 | "Pero Boca no gana la Libertadores" | El de Boca canchero lustrando su Sudamericana; atrás, un almanaque viejo y amarillo. | — | — |
| 22 | 34,57–35,64 | "desde 2007." | El almanaque dice **2007**, lleno de telarañas; baja una araña delante de la cara del de Boca: gota de sudor. | Las telarañas | — |
| 23 | 35,64–36,84 | "Para mí no." | Balanza: el de Boca sigue colgado; en su platillo crece una sombra (algo viene del cielo). | Lo que se viene | silbido de caída |
| 24 | 36,84–38,93 | "Una copa internacional pesa más." | La Sudamericana cae del cielo con líneas de velocidad y en "pesa" se clava en el platillo de Boca: la balanza se da vuelta y **el de River sale catapultado** con su Clausura. | La revancha de la balanza | golpe enorme, boing |
| 25 | 38,93–40,42 | "Es el que chocó borracho" | **Dardo 3.** Un auto viejo entra rápido y en "chocó" se estrola contra un árbol (sacudón, estrella, vapor); en "borracho" sale el presidente tambaleando, botella en mano, cara de borracho, burbujas de hipo. | El choque | frenada, choque, bocina trabada |
| 26 | 40,42–41,45 | "explicando que" | El presidente explica con el dedo levantado, hipo. | — | hipo |
| 27 | 41,45–42,77 | "el árbol venía fuerte." | El árbol, con **líneas de velocidad quietas detrás y dos huellas de frenada en el pasto**, como si hubiera venido él; tierra que salta y una curita en el tronco. El presidente lo señala, convencido. | El árbol que venía | vuela, frena |
| 28 | 42,77–44,61 | "Mandáselo a tu amigo de River." | CTA. Al lado de la balanza, el de River cae del cielo (el que salió catapultado) y se estrola en el pasto; en "River" le cae la Clausura en la cabeza. Arriba: **SEGUÍ A DATO Y GOL / TRAMPAS Y ABSURDOS DEL FÚTBOL**. | Cae lo que subió | silbido, golpe, bonk |

## Datos que aparecen escritos (todos de `fuentes.md`)

- Marcador "RIVER 0 - 0 CENTRAL" y "PENALES 4-2" (dato:3).
- Marcador "BOCA 2 - 0 MINEIRO" (dato:4).
- Plaquetas "SUDAMERICANA", "CLAUSURA", "LIBERTADORES"; podio 1 Libertadores, 2 torneo local, 3 Sudamericana (dato:2, paráfrasis).
- Almanaque "2007" (dato:6).
- Nada más: el cheque no tiene cifras ($ $ $ $) y el televisor no tiene canal.

## Cambios después del juez (7/10)

- **Dardos 2 y 3 con cartones genéricos** (regla dura: nunca afirmar un delito no probado, tampoco con un dibujo). El viudo de las tomas 18–20 es un hombre de traje negro, pelo oscuro, sin faja ni bigote. El que choca en las tomas 25–27 es un tipo de camisa naranja y rulos colorados. Ninguno se puede confundir con el presidente, que solo aparece en burlas de actitud: clavar la Clausura, el piñazo en la mesa, acunar la copa, el podio.
- **Toma 7:** en "torneo" el presidente se para de golpe y levanta el dedo, con un "!".
- **Toma 8:** en el piñazo se cae un micrófono. El plano es más abierto, así "MÁS IMPORTANTE" queda debajo del mentón.
- **Toma 24 partida en dos:** "cae" termina con el de River catapultado. La toma nueva, "vuelo" (unos 0,7 s), lo muestra en el aire contra el cielo, con líneas de velocidad, achicándose hasta ser una estrellita. Por eso en el CTA ya se sabe de dónde cae.
- **Reencuadres:**
  - toma 1: nadie toca el borde en el cuadro 0;
  - toma 12: la ecografía, en alto al lado de la cara, queda limpia arriba del texto;
  - toma 15: plano más cerrado y malla más abierta;
  - toma 19: entra la cabeza;
  - toma 22: el subtítulo queda debajo de la copa;
  - toma 23: el de Boca, más cerca.
