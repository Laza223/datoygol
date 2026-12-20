# Animación: cómo se ve y cómo se mueve un reel

> Lazar lo pidió el 2026-12-19, después de ver el primer reel (Barbados). **Manda sobre `investigacion/hoja-de-reglas.md`** cuando se contradicen. El juez lo usa para revisar cada borrador.
>
> **Base oficial (aprobada por Lazar, 2026-12-19):** el motor liviano y la estética del piloto `motor/pruebas/piloto-gol/` (atardecer cálido, cartones con contorno, efectos de cómic, tiempos de render). La vara de movimiento es su tramo 0:00–0:02.4: arranque corriendo, amague, zapatazo, pelota a la red.

## Lo que se mantiene

- **2.5D de recorte** (Paper Mario, South Park): personajes planos ilustrados, contorno negro grueso, paleta vibrante, humor visual directo.
- **Gráficos 2D limpios** para reglas, marcadores, flechas tácticas y cuentas. Fue lo más claro del primer reel.
- **Paleta cálida de atardecer** con contraste fuerte, como en Barbados. Sin sombras reales y sin luces realistas tiene que verse igual de rico, nunca lavado ni barato. La profundidad sale de:
  - el degradé del cielo y una niebla de color;
  - las capas (fondo apagado, frente saturado);
  - el borde de luz cálida en los cartones;
  - la cámara.

## Lo que no puede pasar (errores del primer reel)

1. **Arranque quieto.** Los primeros 3 segundos nunca son un personaje congelado con un paneo lento. Hay acción física desde el cuadro 0.
2. **Acción sin impacto.** Si el guion dice "le rompe el arco", se ven:
   - el amague (toma impulso);
   - el zapatazo;
   - la pelota volando con líneas de velocidad;
   - la red y el arquero reaccionando.

   Nunca se corta directo a la pelota quieta.
3. **Poses duras.** Nada de personajes en T ni mirando fijo sin moverse.
4. **Plano muerto en un remate.** Mientras suena un chiste fuerte, nunca va un fondo vacío ni un paneo lento. Cada remate tiene su gag visual o su golpe (corte seco, cara nueva, sacudón, objeto que entra).
5. **Subtítulos que tapan.** Van en la franja segura de abajo, nunca sobre una cara.
6. **Reacciones que se resetean.** Un solo arco de reacción por beat, que escala en una sola dirección. Nunca ir y volver, como furia roja → cara normal con "?" → furia roja otra vez en 2 segundos. Ejemplo bueno: cae confundido → le pega la pelota → explota rojo en el remate. Una cara que ya subió no vuelve a bajar dentro del mismo beat.
7. **Pose en T o rotación en bloque al levantarse o saltar.** Fue el error del remate del piloto, en 0:04.8–0:05.2: brazos rectos horizontales y piernas pegadas flotando. En saltos y al pararse van:
   - poses asimétricas (puños arriba o adelante, un brazo distinto del otro);
   - piernas abiertas o dobladas;
   - el cuerpo que pasa por poses intermedias.

   Un personaje **nunca aparece en cuadro de golpe** ni se teletransporta: entra, se levanta o lo trae un corte.
8. **Manchas y continuidad.**
   - Nada de rectángulos grises ni sombras rotas en el piso (en el piloto, en 0:03.2–0:03.8). La sombra es siempre el óvalo suave debajo de quien la proyecta, y se revisa cuadro por cuadro.
   - La pelota no desaparece detrás de un personaje antes de golpearlo. Se ve llegar hasta el contacto.

## Cómo se mueve todo

- **Principios en cada movimiento:**
  - amague antes de actuar;
  - aplastar y estirar sutil;
  - rebote leve al frenar.

  Curvas enérgicas de GSAP (`back.out`, `power3.inOut`, `expo.out`). **Nunca interpolación lineal** salvo en algo mecánico.
- **Nadie queda congelado.** Todo personaje en cuadro respira, se balancea o da saltitos de recorte de papel, más marcado cuando habla o reacciona.
- **Caras por capas, de golpe.** Se cambian estados completos (normal, sorpresa, furia, ojos desorbitados, gota de sudor, cara roja), sin deformaciones. El cambio es seco, con un amague y un rebote.
- **Recursos de cómic:**
  - líneas de velocidad;
  - marcas de impacto;
  - destello de 1 o 2 cuadros;
  - sacudón corto de cámara (menos de 0,3 s) en golpes y goles;
  - cortes secos para marcar un remate.

## Subtítulos

- **Lugar:** franja inferior segura (en 1080×1920). **Tope duro: el borde inferior de la última línea queda por encima de y = 1.380**, así no choca con las descripciones de dos líneas de Instagram Reels (Lazar, 2026-12-19). Una línea va centrada en ~1.320; dos líneas, en ~1.230 y ~1.320. Conviene que las frases entren en una línea. Los personajes se encuadran con los pies por encima de ~1.180, para que el texto no los pise. A los costados, dentro de 120 a 780 px de ancho, lejos de los botones de la derecha. Nunca sobre una cara: si la toma lo exige, se corre el encuadre, no el subtítulo.
- **Corte y estilo:** por frase corta (2 a 5 palabras), no palabra por palabra gigante. Letra blanca, gruesa, con borde negro.
- **Palabras clave:** 1 o 2 por frase en amarillo (`#ffd21a`), algo más grandes, con un pequeño rebote al entrar.

## Rendimiento (escenas livianas)

- **2D puro (HTML/SVG + GSAP) por defecto** para placas, reglas, esquemas tácticos, comparativas y gags que no necesitan girar la cámara en 3D.
- **Lo que queda en Three.js va liviano:**
  - materiales planos, sin luz realista (`MeshBasicMaterial`, con el color ya pintado);
  - sin sombras reales (`shadowMap`): debajo de cada personaje, un óvalo oscuro en el piso;
  - sin post-procesado pesado (brillo, desenfoques, desenfoque de movimiento);
  - escenarios base livianos y reusados, sin rearmar un mundo por toma.
- **Dos modos de render:**
  - `pnpm run video:borrador`: 540×960 a 30 cuadros por segundo, para revisar ritmo y actuación rápido;
  - `pnpm run video:final`: 1080×1920 a 30 cuadros por segundo.
