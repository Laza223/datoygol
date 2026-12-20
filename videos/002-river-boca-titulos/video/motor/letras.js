// LETRAS: una palabra a la vez, blanca, muy gruesa, con borde negro, un poco debajo del centro (estilo 1).
// Para el estilo 2 (manual/animacion.md) usar montarSubtitulos, más abajo.
// Las palabras se escriben en el HTML de la escena (así se pueden editar a mano):
//
//   <div id="letras" class="clip" data-start="0" data-duration="15" data-track-kind="captions">
//     <div class="palabra" data-desde="0.20" data-hasta="0.50"><span>Iban</span></div>
//     ...
//   </div>
//
// y en el script: montarLetras(tl, document.getElementById("letras"));
// Cuando haya voz, `data-desde`/`data-hasta` salen de los tiempos de cada palabra.

const CSS = `
#letras { position: absolute; inset: 0; pointer-events: none; z-index: 10; }
#letras .palabra {
  position: absolute; left: 120px; width: 660px; text-align: center; opacity: 0;
  font-family: "Montserrat", sans-serif; font-weight: 900; line-height: 1;
  color: #ffffff; -webkit-text-stroke: 18px #0b0a0e; paint-order: stroke fill;
  text-shadow: 0 10px 0 #0b0a0e, 0 14px 18px rgba(0,0,0,0.35);
  letter-spacing: -0.01em; white-space: nowrap;
}
#letras .palabra span { display: inline-block; transform-origin: 50% 60%; }
`;

function medir(texto, px) {
  const c = medir.c || (medir.c = document.createElement("canvas").getContext("2d"));
  c.font = `900 ${px}px Montserrat`;
  return c.measureText(texto).width + 18 * 2;
}

// centroY: dónde va el centro de la palabra (1080x1920: 1130 = un poco debajo del centro,
// dentro de la zona segura de Reels/TikTok/Shorts: alto hasta 1248 y, por la barra de TikTok,
// de 120 a 780 px de ancho. Por eso la palabra se centra en esa franja y no en toda la pantalla).
export function montarLetras(tl, contenedor, { centroY = 1130, base = 124, minimo = 70, anchoMax = 640 } = {}) {
  if (!document.getElementById("letras-css")) {
    const s = document.createElement("style");
    s.id = "letras-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  const palabras = [...contenedor.querySelectorAll(".palabra")];
  for (const el of palabras) {
    const span = el.querySelector("span");
    const texto = span.textContent;
    let px = base;
    while (px > minimo && medir(texto, px) > anchoMax) px -= 2;
    el.style.fontSize = px + "px";
    el.style.top = Math.round(centroY - px * 0.55) + "px";
    const desde = parseFloat(el.dataset.desde);
    const hasta = parseFloat(el.dataset.hasta);
    // aparece de golpe con un pequeño salto (como la referencia) y se corta seco
    tl.set(el, { opacity: 1 }, desde);
    tl.fromTo(span, { scale: 0.78, y: 14 }, { scale: 1, y: 0, duration: 0.14, ease: "back.out(2.6)", immediateRender: false }, desde);
    tl.set(el, { opacity: 0 }, hasta);
  }
  return palabras.length;
}

// ---------- SUBTÍTULOS (estilo 2, manual/animacion.md) ----------
// Por frase corta (2 a 5 palabras), en la franja segura de abajo. Se ubica desde abajo: el borde inferior
// de la tinta de la última línea (letra, borde negro, sombra, coma y el rebote de la palabra clave) queda
// por encima de `borde` = 1.380 px, para no chocar con las descripciones de dos líneas de Instagram Reels
// (Lazar, 2026-12-19). Con letra de 88 px, una línea queda centrada en ~1.320. De 120 a 780 px de ancho. Nunca sobre una cara: si la toma lo exige, se
// corre el encuadre, no el subtítulo. Blancas, gruesas, borde negro. La frase entra entera, ya armada en su
// lugar final (nada de palabras sueltas ni huecos que se van llenando); las clave (1 o 2 por frase,
// `class="clave"`) ya ocupan su lugar en blanco y, cuando se dicen, se ponen amarillas con un rebote en su sitio.
// Si la frase entra en una línea con letra de 68 px o más, va en una; si no, en dos.
// Como la frase se ve entera desde que entra, se corta antes del remate: el remate no se lee antes de oírse
// ("Sí," sola y después "gol en contra.").
// Siempre quedan por encima de la imagen y de los efectos de historieta (z-index 50).
//
//   <div id="subtitulos" class="clip" data-start="0" data-duration="5.3" data-track-kind="captions">
//     <div class="frase" data-desde="0.73" data-hasta="1.83">
//       <span data-t="0.73">le</span> <span class="clave" data-t="0.91">rompe</span> ...
//     </div>
//   </div>
//
//   montarSubtitulos(tl, document.getElementById("subtitulos"));

// Separación entre palabras: el borde negro (15 px) se come parte del espacio y la palabra clave entra
// con rebote (crece un poco más de su tamaño); por eso el espacio es generoso.
const ESPACIO = 0.46; // em
const CSS_SUB = `
#subtitulos { position: absolute; inset: 0; pointer-events: none; z-index: 50; }
#subtitulos .frase {
  position: absolute; display: flex; flex-wrap: wrap; align-items: center; justify-content: center;
  align-content: center; column-gap: ${ESPACIO}em; row-gap: 0; opacity: 0;
  font-family: "Montserrat", sans-serif; font-weight: 900; text-transform: uppercase;
  color: #ffffff; -webkit-text-stroke: 15px #0b0a0e; paint-order: stroke fill;
  text-shadow: 0 8px 0 #0b0a0e; letter-spacing: -0.01em; text-align: center;
}
#subtitulos .frase span { display: inline-block; transform-origin: 50% 60%; white-space: nowrap; }
#subtitulos .frase .clave { color: #ffd21a; font-size: 1.2em; }
`;

function medirSub(texto, px) {
  const c = medirSub.c || (medirSub.c = document.createElement("canvas").getContext("2d"));
  c.font = `900 ${px}px Montserrat`;
  return c.measureText(texto.toUpperCase()).width + 15;
}

// Cuántas líneas ocupa la frase con letra de `px` en un ancho dado (corte por palabras).
function lineas(palabras, px, ancho) {
  let n = 1, x = 0;
  const esp = px * ESPACIO;
  for (const p of palabras) {
    const w = medirSub(p.texto, px * (p.clave ? 1.2 : 1));
    if (x > 0 && x + esp + w > ancho) { n++; x = w; } else x += (x > 0 ? esp : 0) + w;
  }
  return n;
}

// Cuánta tinta queda por debajo del centro de una línea con letra de `px`: media altura de mayúscula de una
// palabra clave (1,2 em × 0,72 / 2), la coma que baja (0,12 em), medio borde negro (7,5 px), la sombra (8 px)
// y lo que crece la clave al rebotar (6 px).
function tintaDebajo(px) {
  return px * 1.2 * 0.36 + px * 0.12 + 7.5 + 8 + 6;
}

// `borde`: nada de la frase pasa más abajo de esta altura. `interlinea`: distancia entre líneas, en em.
export function montarSubtitulos(tl, contenedor, { borde = 1380, interlinea = 1.15, izq = 120, ancho = 660, base = 88, minimo = 56, unaLinea = 68 } = {}) {
  if (!document.getElementById("subtitulos-css")) {
    const s = document.createElement("style");
    s.id = "subtitulos-css";
    s.textContent = CSS_SUB;
    document.head.appendChild(s);
  }
  const frases = [...contenedor.querySelectorAll(".frase")];
  for (const f of frases) {
    const spans = [...f.querySelectorAll("span")];
    const palabras = spans.map((s) => ({ texto: s.textContent, clave: s.classList.contains("clave") }));
    let px = base;
    while (px > unaLinea && lineas(palabras, px, ancho) > 1) px -= 2;
    if (lineas(palabras, px, ancho) > 1) {
      px = base;
      while (px > minimo && lineas(palabras, px, ancho) > 2) px -= 2;
    }
    const n = lineas(palabras, px, ancho);
    const paso = Math.round(px * interlinea);
    // se arma desde abajo: centro de la última línea y, arriba de ella, las demás
    const centroUltima = borde - tintaDebajo(px);
    const arriba = centroUltima - paso / 2 - (n - 1) * paso;
    Object.assign(f.style, {
      left: `${izq}px`, width: `${ancho}px`, top: `${Math.floor(arriba)}px`, height: `${n * paso}px`,
      fontSize: `${px}px`, lineHeight: `${Math.round(paso)}px`,
    });
    const desde = parseFloat(f.dataset.desde);
    const hasta = parseFloat(f.dataset.hasta);
    tl.set(f, { opacity: 1 }, desde);
    tl.set(f, { opacity: 0 }, hasta);
    // la frase entera entra de un golpe (toda junta, ya en su lugar)
    tl.fromTo(f, { scale: 0.9, y: 10 }, { scale: 1, y: 0, duration: 0.12, ease: "back.out(2)", immediateRender: false }, desde);
    for (const s of spans) {
      if (!s.classList.contains("clave")) continue;
      const t = Number.isFinite(parseFloat(s.dataset.t)) ? parseFloat(s.dataset.t) : desde;
      // espera en blanco en su lugar; cuando se dice, se pone amarilla y rebota ahí mismo
      if (t > desde + 0.02) {
        tl.set(s, { color: "#ffffff" }, desde);
        tl.set(s, { color: "#ffd21a" }, t);
      }
      tl.fromTo(s, { scale: 1.12, y: -16, rotation: -3 }, { scale: 1, y: 0, rotation: 0, duration: 0.22, ease: "back.out(2.4)", immediateRender: false }, t);
    }
  }
  return frases.length;
}
