// Partículas del estilo 3 (manual/animacion.md, secciones 8 y 9): barro, papelitos, confeti,
// corazoncitos, chispas de 4 puntas, rayos que giran y flash. Todo con física simple (gravedad, giro,
// aleteo) y azar de semilla: cada pedazo es distinto pero el mismo cuadro siempre da lo mismo.
//
//   import { crearParticulas } from "./motor/estilo3/particulas.js";
//   const fx = crearParticulas(svgOGrupo, { semilla: 3 });
//   fx.emitir("confeti", { t: 4.2, x: 540, y: 700, colores: ["#D8392B", "#F4F2EA"] });
//   fx.emitir("rayos", { t: 4.2, hasta: 5.4, x: 540, y: 700, radio: 420 });
//   fx.emitir("flash", { t: 4.2 });
//   alCuadro(tl, (t) => fx.actualizar(t), duracion);
//
// Cada emisión crea sus elementos una sola vez y después solo mueve atributos según `t`.
// Fuera de su vida, cada pedazo queda oculto (display: none).

import { hash, clamp } from "../azar.js";

const NS = "http://www.w3.org/2000/svg";
const n = (v) => Math.round(v * 10) / 10;
function el(tag, attrs, padre) {
  const e = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  if (padre) padre.appendChild(e);
  return e;
}

export const CORAZON = "M0,3.2 C-1.2,1.6 -3.4,0.6 -3.4,-1.2 C-3.4,-2.6 -2.3,-3.4 -1.2,-3.4 C-0.5,-3.4 -0.1,-3 0,-2.6 C0.1,-3 0.5,-3.4 1.2,-3.4 C2.3,-3.4 3.4,-2.6 3.4,-1.2 C3.4,0.6 1.2,1.6 0,3.2Z";
export const CHISPA = "M0,-10 Q1.2,-1.2 10,0 Q1.2,1.2 0,10 Q-1.2,1.2 -10,0 Q-1.2,-1.2 0,-10Z";

// Cada tipo: cuántos, cómo salen y qué física tienen. Las unidades son px y segundos.
const TIPOS = {
  barro: { n: 18, vida: 1.1, g: 2000, fuerza: [380, 820], angulo: -90, abanico: 70, tam: [7, 16], giro: 400, colores: ["#6B4A2E", "#7E5A38", "#5A3C24", "#8C6A44"] },
  papelitos: { n: 40, vida: 3.2, g: 160, fuerza: [10, 60], angulo: 90, abanico: 40, tam: [8, 13], giro: 260, aleteo: 38, colores: ["#F4F2EA", "#FFFFFF", "#E9E4D4"] },
  confeti: { n: 46, vida: 1.8, g: 1100, fuerza: [520, 980], angulo: -90, abanico: 55, tam: [9, 15], giro: 720, aleteo: 22, colores: ["#D8392B", "#F4F2EA", "#FFD21A", "#2F6FD6", "#3EA752"] },
  corazoncitos: { n: 14, vida: 0.9, g: -120, fuerza: [700, 1300], angulo: -90, abanico: 180, tam: [4.5, 8], giro: 90, freno: 4.5, colores: ["#FF4D6D", "#FF6B81", "#E8364F"] },
  chispa: { n: 4, vida: 0.32, tam: [0.9, 1.6], colores: ["#FFF7C2", "#FFFFFF"] },
};

export function crearParticulas(padre, { semilla = 1 } = {}) {
  const g = el("g", { "data-particulas": "" }, padre);
  const vivos = [];
  let cuenta = 0;

  function emitir(tipo, op = {}) {
    const k = ++cuenta;
    const sal = semilla * 97 + k * 13;
    if (tipo === "flash") return flash(op);
    if (tipo === "rayos") return rayos(op, sal);
    const T = { ...TIPOS[tipo], ...op };
    const t0 = op.t ?? 0, x0 = op.x ?? 540, y0 = op.y ?? 960;
    const ancho = op.ancho ?? 0; // papelitos: caen desde una franja, no desde un punto
    const grupo = el("g", null, g);
    const piezas = [];
    for (let i = 0; i < T.n; i++) {
      const r = (j) => hash(i * 7 + j, sal);
      const ang = ((T.angulo ?? -90) + (r(1) - 0.5) * 2 * (T.abanico ?? 60)) * (Math.PI / 180);
      const v = T.fuerza ? T.fuerza[0] + (T.fuerza[1] - T.fuerza[0]) * r(2) : 0;
      const tam = T.tam[0] + (T.tam[1] - T.tam[0]) * r(3);
      const color = T.colores[Math.floor(r(4) * T.colores.length)];
      const retraso = tipo === "chispa" ? i * 0.07 : tipo === "papelitos" ? r(9) * 0.8 : r(8) * 0.05;
      let e;
      if (tipo === "barro") {
        const pts = Array.from({ length: 7 }, (_, j) => { const a = (j / 7) * Math.PI * 2, rr = tam * (0.7 + 0.5 * hash(j, sal + i)); return `${n(Math.cos(a) * rr)},${n(Math.sin(a) * rr * 0.8)}`; });
        e = el("path", { d: `M${pts.join("L")}Z`, fill: color, stroke: "#3E2A18", "stroke-width": 1.5, "stroke-linejoin": "round" }, grupo);
      } else if (tipo === "corazoncitos") {
        e = el("path", { d: CORAZON, fill: color, stroke: "#B8233A", "stroke-width": 0.25 }, grupo);
      } else if (tipo === "chispa") {
        e = el("path", { d: CHISPA, fill: color }, grupo);
      } else if (tipo === "confeti" && r(5) < 0.3) {
        e = el("circle", { r: tam * 0.4, fill: color }, grupo);
      } else {
        e = el("rect", { x: -tam / 2, y: -tam * 0.32, width: tam, height: tam * 0.64, fill: color, stroke: tipo === "papelitos" ? "#CFC8B4" : "none", "stroke-width": 0.8 }, grupo);
      }
      e.style.display = "none";
      piezas.push({
        e, t0: t0 + retraso, vida: T.vida * (0.75 + 0.5 * r(6)),
        x: x0 + (ancho ? (r(10) - 0.5) * ancho : (r(11) - 0.5) * 10) + (tipo === "chispa" ? (r(12) - 0.5) * (op.radio ?? 80) * 2 : 0),
        y: y0 + (tipo === "chispa" ? (r(13) - 0.5) * (op.radio ?? 80) * 2 : 0),
        vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, giro: (r(7) - 0.5) * 2 * (T.giro ?? 0), rot: r(14) * 360,
        tam, fase: r(15) * 6.28,
      });
    }
    vivos.push((t) => {
      for (const p of piezas) {
        const dt = t - p.t0;
        if (dt < 0 || dt > p.vida) { if (p.e.style.display !== "none") p.e.style.display = "none"; continue; }
        p.e.style.display = "";
        const u = dt / p.vida;
        if (tipo === "chispa") {
          const s = Math.sin(Math.PI * u) * p.tam;
          p.e.setAttribute("transform", `translate(${n(p.x)},${n(p.y)}) rotate(${n(p.rot + dt * 180)}) scale(${s.toFixed(3)})`);
          continue;
        }
        // freno: corazoncitos salen rápido y se frenan en el aire
        const fr = T.freno ?? 0;
        const avance = fr ? (1 - Math.exp(-fr * dt)) / fr : dt;
        let x = p.x + p.vx * avance, y = p.y + p.vy * avance + 0.5 * T.g * dt * dt;
        let sx = 1;
        if (T.aleteo) { x += Math.sin(dt * 7 + p.fase) * T.aleteo * Math.min(1, dt * 2); sx = Math.cos(dt * 9 + p.fase); }
        const escala = tipo === "corazoncitos" ? p.tam * (0.6 + 0.4 * Math.min(1, dt * 8)) : 1;
        p.e.setAttribute("transform", `translate(${n(x)},${n(y)}) rotate(${n(p.rot + p.giro * dt)}) scale(${(sx * escala).toFixed(3)},${escala.toFixed(3)})`);
        p.e.setAttribute("opacity", (1 - clamp((u - 0.7) / 0.3)).toFixed(2));
      }
    });
    return { t: t0 };
  }

  // Rayos de luz que giran detrás de un objeto (premios y remates).
  function rayos({ t = 0, hasta = t + 1.2, x = 540, y = 960, radio = 460, cant = 12, color = "#FFF4C4", vel = 24 }, sal) {
    const grupo = el("g", { opacity: 0 }, g);
    const gr = el("radialGradient", { id: `rayos${sal}` }, grupo);
    el("stop", { offset: 0, "stop-color": color, "stop-opacity": 0.85 }, gr);
    el("stop", { offset: 1, "stop-color": color, "stop-opacity": 0 }, gr);
    const giro = el("g", null, grupo);
    const a = Math.PI / cant / 1.4;
    let d = "";
    for (let i = 0; i < cant; i++) {
      const b = (i / cant) * Math.PI * 2;
      d += `M0,0L${n(Math.cos(b - a) * radio)},${n(Math.sin(b - a) * radio)}L${n(Math.cos(b + a) * radio)},${n(Math.sin(b + a) * radio)}Z`;
    }
    el("path", { d, fill: `url(#rayos${sal})` }, giro);
    grupo.style.display = "none";
    vivos.push((tt) => {
      if (tt < t || tt > hasta + 0.2) { grupo.style.display = "none"; return; }
      grupo.style.display = "";
      const op = clamp((tt - t) / 0.2) * (1 - clamp((tt - hasta) / 0.2));
      grupo.setAttribute("opacity", op.toFixed(2));
      giro.setAttribute("transform", `translate(${x},${y}) rotate(${n((tt - t) * vel)}) scale(${(0.7 + 0.3 * clamp((tt - t) / 0.25)).toFixed(3)})`);
    });
    return { t };
  }

  // Flash blanco: 1–2 cuadros llenos y se apaga en 2.
  function flash({ t = 0, cuadros = 2, color = "#FFFFFF", fuerza = 0.85 }) {
    const r = el("rect", { x: -200, y: -200, width: 1480, height: 2320, fill: color, opacity: 0 }, g);
    r.style.display = "none";
    const lleno = cuadros / 30, apaga = 2 / 30;
    vivos.push((tt) => {
      const dt = tt - t;
      if (dt < 0 || dt > lleno + apaga) { r.style.display = "none"; return; }
      r.style.display = "";
      r.setAttribute("opacity", (fuerza * (dt <= lleno ? 1 : 1 - (dt - lleno) / apaga)).toFixed(2));
    });
    return { t };
  }

  return {
    el: g,
    emitir,
    actualizar(t) { for (const f of vivos) f(t); },
  };
}
