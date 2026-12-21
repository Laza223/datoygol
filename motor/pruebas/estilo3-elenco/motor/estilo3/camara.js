// Cámara del estilo 3 (manual/animacion.md, sección 5): quieta, empuje lento, golpe de zoom y corte.
// Nada más: la cámara tiene peso, como la de un camarógrafo.
//
//   import { crearCamara } from "./motor/estilo3/camara.js";
//   const cam = crearCamara(estadio.lista);
//   const abierto = { x: 540, y: 960, zoom: 1 };
//   const cerca = cam.encuadre({ x: 300, y: 1080, ancho: 420 });   // lo que entra de ancho en el cuadro
//   cam.corte(tl, 0, abierto);                 // arranca así (y cada corte seco es igual)
//   cam.golpe(tl, 2.2, medio, cerca);           // golpe de zoom (0,3–0,6 s, power3.inOut, giro que se acomoda).
//                                               // Que no se meta de más: 1,6–1,8× y la cabeza en 35–42 % del ancho.
//   cam.empuje(tl, 5, 2, cerca, { porSegundo: 0.08 }); // el frente crece 8 % por segundo
//   alCuadro(tl, () => cam.aplicar(), duracion);
//
// El paralaje: cada capa tiene una profundidad d (escenario.js). Con la cámara en zoom z mirando el
// punto (x, y), la capa escala 1 + (z − 1)·d y se corre (x − 540)·d. La hinchada (d = 0,025) casi no
// cambia: con un golpe de zoom de 1 a 2,6 crece 4 %, mientras los personajes crecen 160 %.

const W = 1080, H = 1920, CX = W / 2, CY = H / 2;
const n = (v) => Math.round(v * 1000) / 1000;

export function crearCamara(capas) {
  const estado = { x: CX, y: CY, zoom: 1, giro: 0 };
  let previo = "";

  function aplicar() {
    const { x, y, zoom, giro } = estado;
    const clave = `${n(x)}|${n(y)}|${n(zoom)}|${n(giro)}`;
    if (clave === previo) return;
    previo = clave;
    for (const c of capas) {
      const d = c.profundidad;
      const z = 1 + (zoom - 1) * d;
      const px = CX + (x - CX) * d, py = CY + (y - CY) * d;
      c.g.setAttribute("transform", `translate(${CX},${CY}) rotate(${n(giro)}) scale(${n(z)}) translate(${n(-px)},${n(-py)})`);
      // los contornos de las marionetas engordan poco al acercarse (z^0,15): siguen finos en el primer plano
      c.g.style.setProperty("--zoom-cam", n(z ** 0.85));
    }
  }

  // Un encuadre: el centro (x, y) y cuánto ancho del mundo entra en el cuadro.
  function encuadre({ x = CX, y = CY, ancho = W, zoom } = {}) {
    return { x, y, zoom: zoom ?? W / ancho, giro: 0 };
  }

  // Corte seco (o quieta): a partir de t la cámara está en ese encuadre.
  function corte(tl, t, enc) {
    tl.set(estado, { x: enc.x, y: enc.y, zoom: enc.zoom, giro: enc.giro ?? 0 }, t);
  }

  // Golpe de zoom: arranque y frenada suaves, con un giro que se acomoda al frenar.
  function golpe(tl, t, desde, hasta, { duracion = 0.5, giro = 4 } = {}) {
    tl.fromTo(estado, { x: desde.x, y: desde.y, zoom: desde.zoom }, { x: hasta.x, y: hasta.y, zoom: hasta.zoom, duration: duracion, ease: "power3.inOut", immediateRender: false }, t);
    tl.fromTo(estado, { giro: 0 }, { giro, duration: duracion * 0.5, ease: "power2.out", immediateRender: false }, t);
    tl.to(estado, { giro: 0, duration: duracion * 0.75, ease: "power2.inOut" }, t + duracion * 0.5);
  }

  // Empuje lento: el frente crece `porSegundo` por segundo (6–12 % según el manual).
  function empuje(tl, t, duracion, desde, { porSegundo = 0.08, hacia = null } = {}) {
    const zoom = desde.zoom * (1 + porSegundo * duracion);
    tl.fromTo(estado, { x: desde.x, y: desde.y, zoom: desde.zoom }, { x: hacia?.x ?? desde.x, y: hacia?.y ?? desde.y, zoom, duration: duracion, ease: "sine.inOut", immediateRender: false }, t);
    return { x: hacia?.x ?? desde.x, y: hacia?.y ?? desde.y, zoom, giro: 0 };
  }

  return { estado, aplicar, encuadre, corte, golpe, empuje };
}
