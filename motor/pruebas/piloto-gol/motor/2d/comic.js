// CÓMIC 2D: recursos de historieta que van ENCIMA de la imagen 3D, hechos en HTML/SVG y animados en la
// línea de tiempo de GSAP que maneja HyperFrames (deterministas: todo sale del tiempo, nada de azar suelto).
// No cuestan nada al render 3D. Ver manual/animacion.md ("Recursos de cómic").
//
//   <div id="plano">  canvas 3D + <div id="comic"></div>  </div>   (el sacudón mueve #plano entero)
//
//   const capa = montarComic(document.getElementById("comic"));
//   destello(tl, capa, 1.0, { cuadros: 2 });                      // pantalla blanca 1 o 2 cuadros
//   impacto(tl, capa, 1.0, { x: 540, y: 1200, tam: 380 });        // estrella de golpe con contorno
//   sacudon(tl, document.getElementById("plano"), 1.0, { fuerza: 26, dura: 0.25 });   // < 0,3 s
//   lineasVelocidad(tl, capa, { desde: 1.0, hasta: 1.6, punto: (t) => ({ x, y }) });   // detrás de algo que vuela
//   lineasFoco(tl, capa, 4.1, { dura: 0.8, x: 540, y: 700 });     // líneas de foco de manga (remate)
//   polvo(tl, capa, 2.3, { x: 400, y: 1300 });                      // nubecitas al caer
//
// Coordenadas: píxeles del maquetado 1080x1920 (en el borrador todo se achica junto con la raíz).

import { hash } from "../azar.js";

const NS = "http://www.w3.org/2000/svg";
const LINEA = "#121014";
const FPS = 30;

const CSS = `
.comic { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.comic > * { position: absolute; }
.comic .destello { inset: 0; opacity: 0; }
.comic svg { overflow: visible; }
`;

function svg(w, h) {
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("width", w);
  s.setAttribute("height", h);
  s.setAttribute("viewBox", `${-w / 2} ${-h / 2} ${w} ${h}`);
  return s;
}
function nodo(tipo, attrs, padre) {
  const n = document.createElementNS(NS, tipo);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (padre) padre.appendChild(n);
  return n;
}
const cuadro = (t) => Math.round(t * FPS) / FPS;

export function montarComic(contenedor) {
  if (!document.getElementById("comic-css")) {
    const s = document.createElement("style");
    s.id = "comic-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  contenedor.classList.add("comic");
  return { el: contenedor, n: 0 };
}

// Pantalla en blanco (o de un color) durante 1 o 2 cuadros: el golpe "se siente".
export function destello(tl, capa, t, { cuadros = 2, color = "#fff8e6", fuerza = 0.85 } = {}) {
  const d = document.createElement("div");
  d.className = "destello";
  d.style.background = color;
  capa.el.appendChild(d);
  const t0 = cuadro(t);
  tl.set(d, { opacity: fuerza }, t0);
  if (cuadros > 1) tl.set(d, { opacity: fuerza * 0.45 }, t0 + 1 / FPS);
  tl.set(d, { opacity: 0 }, t0 + cuadros / FPS);
  return d;
}

// Estrella de impacto: puntas irregulares, amarilla con centro blanco y contorno negro grueso,
// más rayitas alrededor. Entra de golpe con rebote y se va estirándose.
export function impacto(tl, capa, t, { x, y, tam = 360, color = "#ffd21a", sal = capa.n++, dura = 0.32, rot = 0 } = {}) {
  const s = svg(tam * 1.6, tam * 1.6);
  s.style.left = `${x - tam * 0.8}px`;
  s.style.top = `${y - tam * 0.8}px`;
  s.style.opacity = 0;
  const puntas = 11;
  const estrella = (r0, r1, k) => {
    const p = [];
    for (let i = 0; i < puntas * 2; i++) {
      const a = (i / (puntas * 2)) * Math.PI * 2 + rot;
      const r = i % 2 ? r0 * (0.9 + hash(i, sal + k) * 0.2) : r1 * (0.75 + hash(i, sal + k + 9) * 0.5);
      p.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
    }
    return p.join(" ");
  };
  const R = tam / 2;
  const g = nodo("g", {}, s);
  // rayitas de acción alrededor
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + hash(i, sal + 3) * 0.4;
    const r0 = R * 1.05, r1 = R * (1.35 + hash(i, sal + 4) * 0.25);
    nodo("line", { x1: Math.cos(a) * r0, y1: Math.sin(a) * r0, x2: Math.cos(a) * r1, y2: Math.sin(a) * r1, stroke: LINEA, "stroke-width": 9, "stroke-linecap": "round" }, g);
  }
  nodo("polygon", { points: estrella(R * 0.42, R, 0), fill: color, stroke: LINEA, "stroke-width": 11, "stroke-linejoin": "round" }, g);
  nodo("polygon", { points: estrella(R * 0.22, R * 0.55, 20), fill: "#ffffff" }, g);
  capa.el.appendChild(s);
  const t0 = cuadro(t);
  tl.set(s, { opacity: 1 }, t0);
  tl.fromTo(g, { scale: 0.25, rotation: -14, svgOrigin: "0 0" }, { scale: 1, rotation: 0, duration: Math.min(0.12, dura * 0.55), ease: "back.out(3)", immediateRender: false }, t0);
  // la salida arranca recién cuando terminó la entrada (si no, con estrellas cortas se pisan)
  tl.to(g, { scale: 1.25, opacity: 0, duration: dura * 0.45, ease: "power2.in" }, t0 + dura * 0.55);
  tl.set(s, { opacity: 0 }, t0 + dura);
  return s;
}

// Sacudón corto de cámara: mueve el plano entero (canvas 3D + cómic), se apaga solo. Agranda un poquito
// el plano mientras dura para que no se vean los bordes. Cuadro a cuadro, con ruido fijo.
export function sacudon(tl, el, t, { fuerza = 24, dura = 0.25, giro = 0.8, sal = 1 } = {}) {
  const t0 = cuadro(t);
  const n = Math.max(2, Math.round(dura * FPS));
  for (let i = 0; i < n; i++) {
    const k = Math.pow(1 - i / n, 1.6);
    const dx = (hash(i, sal) * 2 - 1) * fuerza * k;
    const dy = (hash(i, sal + 5) * 2 - 1) * fuerza * k;
    const r = (hash(i, sal + 11) * 2 - 1) * giro * k;
    tl.set(el, { x: dx, y: dy, rotation: r, scale: 1 + (fuerza * 2.2 * k) / 1080 }, t0 + i / FPS);
  }
  tl.set(el, { x: 0, y: 0, rotation: 0, scale: 1 }, t0 + n / FPS);
}

// Líneas de velocidad detrás de algo que vuela. `punto(t)` da dónde está (píxeles) en cada cuadro;
// las líneas se orientan con la dirección del movimiento y se alargan con la velocidad.
// Titilan (3 dibujos que se alternan) como en la historieta.
export function lineasVelocidad(tl, capa, { desde, hasta, punto, n = 7, ancho = 150, largo = 1, color = "#ffffff", sal = capa.n++ } = {}) {
  const s = svg(10, 10);
  s.setAttribute("viewBox", "0 0 10 10");
  s.style.left = "0px";
  s.style.top = "0px";
  s.style.opacity = 0;
  const grupo = nodo("g", {}, s);
  const variantes = [0, 1, 2].map((v) => {
    const g = nodo("g", { opacity: 0 }, grupo);
    for (let i = 0; i < n; i++) {
      const off = ((i + 0.5) / n - 0.5) * ancho + (hash(i, sal + v * 13) - 0.5) * 18;
      const L = (220 + hash(i, sal + v * 7) * 260) * (1 - Math.abs(off) / ancho * 0.9);
      const w = 6 + hash(i, sal + v) * 6;
      const x0 = -40 - hash(i, sal + v * 3) * 50;
      const pts = `${x0},${off - w} ${x0},${off + w} ${x0 - L},${off}`;
      nodo("polygon", { points: pts, fill: color, stroke: LINEA, "stroke-width": 5, "stroke-linejoin": "round", class: "veloz" }, g);
    }
    return g;
  });
  capa.el.appendChild(s);
  const t0 = cuadro(desde), t1 = cuadro(hasta);
  tl.set(s, { opacity: 1 }, t0);
  let f = 0;
  for (let t = t0; t < t1 - 1e-6; t += 1 / FPS, f++) {
    const p = punto(t);
    // dirección: con el cuadro de antes o el de después, el que esté más cerca (si hay un corte de
    // cámara en el medio, el otro salta lejos)
    const a = punto(t - 1 / FPS), b = punto(t + 1 / FPS);
    const da = Math.hypot(p.x - a.x, p.y - a.y), db = Math.hypot(b.x - p.x, b.y - p.y);
    const dx = da <= db ? p.x - a.x : b.x - p.x, dy = da <= db ? p.y - a.y : b.y - p.y;
    const vel = Math.hypot(dx, dy);
    const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
    const esc = Math.min(1.6, Math.max(0.5, (vel / 40) * largo));
    // el transform va como atributo SVG (no con las transformaciones de GSAP, que en SVG corrigen el origen solas)
    tl.set(grupo, { attr: { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${esc.toFixed(3)} 1)` } }, t);
    variantes.forEach((g, v) => tl.set(g, { opacity: v === f % 3 ? 1 : 0 }, t));
  }
  tl.set(s, { opacity: 0 }, t1);
  return s;
}

// Líneas de foco de manga: cuñas negras desde los bordes hacia un punto, con un hueco limpio en el medio.
// Para marcar un remate sin tapar la cara (el hueco va sobre la cara).
export function lineasFoco(tl, capa, t, { dura = 0.7, x = 540, y = 760, hueco = 360, n = 46, color = LINEA, sal = capa.n++ } = {}) {
  const W = 1080, H = 1920;
  const s = svg(W, H);
  s.style.left = "0px";
  s.style.top = "0px";
  s.setAttribute("viewBox", `0 0 ${W} ${H}`);
  s.style.opacity = 0;
  const R = Math.hypot(W, H);
  const variantes = [0, 1].map((v) => {
    const g = nodo("g", { opacity: 0 }, s);
    for (let i = 0; i < n; i++) {
      const a = ((i + hash(i, sal + v) * 0.6) / n) * Math.PI * 2;
      const da = 0.012 + hash(i, sal + v + 4) * 0.02;
      const r0 = hueco * (1 + hash(i, sal + v + 8) * 0.55);
      const p = (aa, r) => `${(x + Math.cos(aa) * r).toFixed(1)},${(y + Math.sin(aa) * r).toFixed(1)}`;
      nodo("polygon", { points: `${p(a - da, R)} ${p(a + da, R)} ${p(a, r0)}`, fill: color }, g);
    }
    return g;
  });
  capa.el.appendChild(s);
  const t0 = cuadro(t);
  tl.set(s, { opacity: 1 }, t0);
  const nCuadros = Math.round(dura * FPS);
  for (let i = 0; i < nCuadros; i++) variantes.forEach((g, v) => tl.set(g, { opacity: v === Math.floor(i / 2) % 2 ? 0.85 : 0 }, t0 + i / FPS));
  tl.set(s, { opacity: 0 }, t0 + dura);
  return s;
}

// Nubecitas de polvo (al caer o al frenar): bolitas con contorno que se abren y se desinflan.
// `dura`: cortarlo antes (por ejemplo, si hay un corte de cámara: si no, queda flotando en el plano nuevo).
export function polvo(tl, capa, t, { x, y, tam = 1, n = 5, color = "#f3dcc0", sal = capa.n++, dura = 0.65 } = {}) {
  const s = svg(600 * tam, 300 * tam);
  s.style.left = `${x - 300 * tam}px`;
  s.style.top = `${y - 150 * tam}px`;
  s.style.opacity = 0;
  capa.el.appendChild(s);
  const t0 = cuadro(t);
  tl.set(s, { opacity: 1 }, t0);
  for (let i = 0; i < n; i++) {
    const lado = i % 2 ? 1 : -1;
    const r = (34 + hash(i, sal) * 26) * tam;
    const c = nodo("circle", { cx: 0, cy: 0, r, fill: color, stroke: LINEA, "stroke-width": 6 }, s);
    const dx = lado * (60 + hash(i, sal + 2) * 180) * tam, dy = -(10 + hash(i, sal + 3) * 70) * tam;
    tl.fromTo(c, { x: 0, y: 0, scale: 0.3, transformOrigin: "50% 50%" }, { x: dx, y: dy, scale: 1, duration: 0.22, ease: "power3.out", immediateRender: false }, t0 + i * 0.015);
    tl.to(c, { scale: 0, duration: 0.25, ease: "power2.in" }, t0 + 0.26 + i * 0.02);
  }
  tl.set(s, { opacity: 0 }, t0 + Math.min(0.65, dura));
  return s;
}
