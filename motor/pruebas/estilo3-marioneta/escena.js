// Prueba de la marioneta del estilo 3: las tres variantes (A, B, C), cada una 6 s:
//   0–4 s  plano medio (la cabeza en ~40 % del ancho, como el arranque de la referencia),
//          la cara cambia cada 1 s: normal, risa, canchero, sorpresa;
//   4–6 s  cuerpo entero de frente (saluda con el brazo) y de espaldas (festeja).
// Fondo simple con la paleta de día de manual/animacion.md (sección 3): cielo, hinchada plana con
// banderas que flamean, cartel y pasto. El estadio por capas es del paso siguiente.

import { crearMarioneta, VARIANTES } from "./motor/estilo3/marioneta.js";
import { alCuadro } from "./motor/estilo3/reloj.js";
import { hash } from "./motor/azar.js";

const NS = "http://www.w3.org/2000/svg";
const DURACION = 18;
const el = (tag, attrs, padre) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (padre) padre.appendChild(e);
  return e;
};

// El mismo jugador en las tres variantes, para que se compare el dibujo y no los colores.
const JUGADOR = { piel: "trigueña", pelo: { tipo: "corto", color: "negro" }, camiseta: "#D8392B", detalle: "#FFFFFF", short: "#F4F2EA", medias: "#F4F2EA", numero: 10 };
const ESPALDA = { piel: "morena", pelo: { tipo: "rulos", color: "negro" }, camiseta: "#D8392B", detalle: "#FFFFFF", short: "#F4F2EA", medias: "#F4F2EA", numero: 7 };

// --- fondo -----------------------------------------------------------------------------------
function fondo(svg) {
  const defs = el("defs", {}, svg);
  const cielo = el("linearGradient", { id: "f-cielo", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el("stop", { offset: 0, "stop-color": "#61A9E3" }, cielo);
  el("stop", { offset: 0.62, "stop-color": "#428ED5" }, cielo);
  el("stop", { offset: 1, "stop-color": "#2F5E98" }, cielo);
  const halo = el("radialGradient", { id: "f-halo" }, defs);
  el("stop", { offset: 0, "stop-color": "#FFFBE6", "stop-opacity": 0.9 }, halo);
  el("stop", { offset: 0.35, "stop-color": "#FFF6D0", "stop-opacity": 0.35 }, halo);
  el("stop", { offset: 1, "stop-color": "#FFF6D0", "stop-opacity": 0 }, halo);
  const pasto = el("linearGradient", { id: "f-pasto", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el("stop", { offset: 0, "stop-color": "#2F7A3B" }, pasto);
  el("stop", { offset: 0.25, "stop-color": "#3EA752" }, pasto);
  el("stop", { offset: 1, "stop-color": "#3A9C4C" }, pasto);

  el("rect", { x: 0, y: 0, width: 1080, height: 620, fill: "url(#f-cielo)" }, svg);
  el("circle", { cx: 820, cy: 170, r: 190, fill: "url(#f-halo)" }, svg);
  el("circle", { cx: 820, cy: 170, r: 52, fill: "#FFF8DC" }, svg);
  const nubes = [];
  for (const [x, y, s] of [[180, 150, 1], [700, 90, 0.8], [980, 260, 0.6]]) {
    const g = el("g", {}, svg);
    for (const [dx, dy, r] of [[-50, 8, 34], [0, -10, 46], [52, 4, 36], [100, 12, 26]]) el("circle", { cx: dx * s, cy: dy * s + 10, r: r * s, fill: "#C9DDF0" }, g);
    for (const [dx, dy, r] of [[-50, 8, 34], [0, -10, 46], [52, 4, 36], [100, 12, 26]]) el("circle", { cx: dx * s, cy: dy * s, r: r * s, fill: "#FFFFFF" }, g);
    nubes.push({ g, x, y });
  }

  // hinchada: dos bandejas de gente chiquita (cabeza y torso), con los colores de los dos equipos
  const colores = ["#D8392B", "#D8392B", "#D8392B", "#C42F25", "#F4F2EA", "#F4F2EA", "#F4F2EA", "#E8E2D2", "#2F5E98", "#8FB7E0", "#E8C547"];
  const pieles = ["#F3CDB0", "#DCA47E", "#B57C55", "#7E5136", "#E8B894"];
  function bandeja(y0, y1, paso, esc, fondoColor, sal) {
    el("rect", { x: 0, y: y0 - 10, width: 1080, height: y1 - y0 + 10, fill: fondoColor }, svg);
    const g = el("g", {}, svg);
    let fila = 0;
    for (let y = y0; y < y1; y += paso * 0.82, fila++) {
      for (let x = -10 + (fila % 2) * paso * 0.5; x < 1090; x += paso) {
        const i = fila * 97 + Math.round(x);
        const c = colores[Math.floor(hash(i, sal) * colores.length)];
        const p = pieles[Math.floor(hash(i, sal + 1) * pieles.length)];
        const dx = (hash(i, sal + 2) - 0.5) * paso * 0.3, dy = (hash(i, sal + 3) - 0.5) * 4;
        el("rect", { x: x + dx - 6 * esc, y: y + dy + 5 * esc, width: 12 * esc, height: 15 * esc, rx: 4 * esc, fill: c }, g);
        el("circle", { cx: x + dx, cy: y + dy + 1 * esc, r: 5.2 * esc, fill: p }, g);
        if (hash(i, sal + 4) < 0.12) el("rect", { x: x + dx + 4 * esc, y: y + dy - 10 * esc, width: 3 * esc, height: 12 * esc, rx: 1.5 * esc, fill: p }, g); // brazo arriba
      }
    }
    return g;
  }
  bandeja(560, 860, 22, 0.85, "#6C8FB8", 5);
  el("rect", { x: 0, y: 852, width: 1080, height: 44, fill: "#2F5E98" }, svg);
  el("rect", { x: 0, y: 852, width: 1080, height: 8, fill: "#24497A" }, svg);
  bandeja(900, 1250, 28, 1.1, "#5D7FA8", 9);
  // banderas que flamean
  const banderas = [];
  for (let i = 0; i < 14; i++) {
    const x = 40 + i * 76 + hash(i, 21) * 30, y = i % 2 ? 600 : 930, c = i % 3 === 0 ? ["#F4F2EA", "#D8392B"] : ["#D8392B", "#F4F2EA"];
    const g = el("g", { transform: `translate(${x},${y})` }, svg);
    el("rect", { x: -1.5, y: 0, width: 3, height: 46, fill: "#5A4A3A" }, g);
    const tela = el("g", {}, g);
    el("rect", { x: 0, y: 0, width: 40, height: 13, fill: c[0] }, tela);
    el("rect", { x: 0, y: 13, width: 40, height: 13, fill: c[1] }, tela);
    banderas.push({ tela, fase: hash(i, 22) * 6.28 });
  }
  // cartel con nombre inventado
  el("rect", { x: 0, y: 1250, width: 1080, height: 86, fill: "#1E6A3A" }, svg);
  el("rect", { x: 0, y: 1250, width: 1080, height: 8, fill: "#16512C" }, svg);
  const cartel = el("text", { x: 540, y: 1306, "text-anchor": "middle", "font-family": "Montserrat", "font-weight": 900, "font-size": 46, fill: "#EAF4E6", "letter-spacing": 6 }, svg);
  cartel.textContent = "TORNEO DEL BARRIO · 2026";
  // pasto con franjas de corte
  el("rect", { x: 0, y: 1336, width: 1080, height: 584, fill: "url(#f-pasto)" }, svg);
  let y = 1336, alto = 34;
  for (let i = 0; y < 1920; i++) {
    if (i % 2) el("rect", { x: 0, y, width: 1080, height: alto, fill: "#34803E", opacity: 0.5 }, svg);
    y += alto; alto *= 1.22;
  }
  el("rect", { x: 0, y: 1352, width: 1080, height: 6, fill: "#F1F1E5", opacity: 0.85 }, svg);

  return (t) => {
    for (const n of nubes) n.g.setAttribute("transform", `translate(${(n.x + t * 3).toFixed(2)},${n.y})`);
    for (const b of banderas) {
      const k = Math.sin(t * 7 + b.fase);
      b.tela.setAttribute("transform", `skewY(${(k * 9).toFixed(2)}) scale(${(0.92 + 0.08 * Math.cos(t * 7 + b.fase)).toFixed(3)},1)`);
    }
  };
}

// --- tomas -----------------------------------------------------------------------------------
function planoMedio(svg, variante, o) {
  const V = VARIANTES[variante];
  const m = crearMarioneta({ ...JUGADOR, variante, semilla: 11 });
  svg.appendChild(m.el);
  const anchoCabeza = 2 * V.cara.w * 1.08;
  m.pose.escala = (0.4 * 1080) / anchoCabeza;
  m.pose.x = 540;
  m.pose.y = 770 - (V.cuerpo.menton - 0.5 * V.cara.h) * m.pose.escala;
  m.caras([[o, "normal"], [o + 1, "risa"], [o + 2, "canchero"], [o + 3, "sorpresa"]]);
  return m;
}

function cuerpoEntero(svg, variante, o, tl) {
  const V = VARIANTES[variante];
  const alto = -(V.cuerpo.menton - V.cara.h * 1.12);
  const escala = 1080 / alto;
  const frente = crearMarioneta({ ...JUGADOR, variante, semilla: 11 });
  const espalda = crearMarioneta({ ...ESPALDA, variante, semilla: 4 });
  svg.appendChild(espalda.el);
  svg.appendChild(frente.el);
  Object.assign(frente.pose, { x: 300, y: 1770, escala });
  Object.assign(espalda.pose, { x: 790, y: 1770, escala, vista: 1 });
  frente.caras([[o, "normal"], [o + 4.35, "risa"]]);

  // saludo: amague, sube el brazo con rebote, saluda con el antebrazo y baja
  const t0 = o + 4.1;
  tl.fromTo(frente.pose, { hombroDer: 14, codoDer: -12 }, { hombroDer: -6, codoDer: -14, duration: 0.12, ease: "power2.in", immediateRender: false }, t0);
  tl.to(frente.pose, { hombroDer: 152, codoDer: 30, duration: 0.3, ease: "back.out(1.8)" }, t0 + 0.12);
  tl.to(frente.pose, { cuerpo: 3, hombroIzq: 22, duration: 0.3, ease: "power2.out" }, t0 + 0.12);
  for (let i = 0; i < 4; i++) {
    tl.to(frente.pose, { codoDer: -18, duration: 0.14, ease: "sine.inOut" }, t0 + 0.45 + i * 0.28);
    tl.to(frente.pose, { codoDer: 30, duration: 0.14, ease: "sine.inOut" }, t0 + 0.59 + i * 0.28);
  }
  tl.to(frente.pose, { hombroDer: 14, codoDer: -12, cuerpo: 0, hombroIzq: 14, duration: 0.3, ease: "power2.inOut" }, t0 + 1.6);

  // el de espaldas festeja: brazos arriba en 3 cuadros, salta y vuelve
  const t1 = o + 4.5;
  tl.fromTo(espalda.pose, { hombroIzq: 14, hombroDer: 14, codoIzq: -12, codoDer: -12 }, { hombroIzq: 165, hombroDer: 160, codoIzq: 12, codoDer: 18, duration: 0.1, ease: "power3.out", immediateRender: false }, t1);
  tl.to(espalda.pose, { salto: -40, caderaIzq: 10, caderaDer: 8, rodillaIzq: 14, rodillaDer: 10, duration: 0.18, ease: "power2.out" }, t1 + 0.05);
  tl.to(espalda.pose, { salto: 0, caderaIzq: 3, caderaDer: 3, rodillaIzq: -2, rodillaDer: -2, duration: 0.2, ease: "power2.in" }, t1 + 0.23);
  tl.to(espalda.pose, { hombroIzq: 150, hombroDer: 148, duration: 0.5, ease: "sine.inOut" }, t1 + 0.45);
  return [frente, espalda];
}

export function iniciar(tl) {
  const actualizarFondo = fondo(document.getElementById("svg-fondo"));
  const marionetas = [];
  ["A", "B", "C"].forEach((v, i) => {
    const o = i * 6;
    const id = v.toLowerCase();
    marionetas.push(planoMedio(document.getElementById(`svg-${id}-cerca`), v, o));
    marionetas.push(...cuerpoEntero(document.getElementById(`svg-${id}-entero`), v, o, tl));
  });
  alCuadro(tl, (t) => {
    actualizarFondo(t);
    for (const m of marionetas) m.actualizar(t);
  }, DURACION);
}
