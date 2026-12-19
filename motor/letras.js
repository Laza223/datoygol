// LETRAS: una palabra a la vez, blanca, muy gruesa, con borde negro, un poco debajo del centro.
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
