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

// ---------- agregados para el reel #2 (Polémicas) ----------
//
//   lluvia(tl, capa, { desde, hasta, tipo: "confeti" | "billetes", colores, n })   // cae de arriba, se mece
//   icono(tl, capa, t, { tipo: "corazon" | "hic" | "pregunta" | "nota", x, y, tam, dura })   // aparece con rebote y sube
//   marcoTele(tl, capa, { desde, hasta })   // televisor genérico encima de todo el cuadro (sin marcas), con "EN VIVO"

const CSS2 = `
`;
function css2() {
  if (document.getElementById("comic-css2")) return;
  const s = document.createElement("style");
  s.id = "comic-css2";
  s.textContent = CSS2;
  document.head.appendChild(s);
}

export function lluvia(tl, capa, { desde, hasta, tipo = "confeti", colores = ["#ffd21a", "#1b3fa8", "#ffffff"], n = 34, sal = capa.n++, ancho = 1080, caida = 900 } = {}) {
  const s = svg(10, 10);
  s.setAttribute("viewBox", "0 0 10 10");
  s.style.left = "0px";
  s.style.top = "0px";
  s.style.opacity = 0;
  const piezas = [];
  for (let i = 0; i < n; i++) {
    const g = nodo("g", {}, s);
    const col = colores[i % colores.length];
    if (tipo === "billetes") {
      nodo("rect", { x: -44, y: -22, width: 88, height: 44, rx: 6, fill: "#9ed88a", stroke: LINEA, "stroke-width": 5 }, g);
      nodo("circle", { cx: 0, cy: 0, r: 13, fill: "#5fae55", stroke: LINEA, "stroke-width": 3 }, g);
      const tx = nodo("text", { x: 0, y: 8, "text-anchor": "middle", "font-size": 22, "font-weight": 900, fill: LINEA, "font-family": "Archivo Black, Montserrat, sans-serif" }, g);
      tx.textContent = "$";
    } else {
      nodo("rect", { x: -12, y: -7, width: 24, height: 14, rx: 3, fill: col, stroke: LINEA, "stroke-width": 3 }, g);
    }
    piezas.push({ g, x0: hash(i, sal) * ancho, v: caida * (0.7 + hash(i, sal + 1) * 0.6), d: hash(i, sal + 2) * 0.5, giro: (hash(i, sal + 3) - 0.5) * 900, mece: 20 + hash(i, sal + 4) * 50, f: hash(i, sal + 5) * 6 });
  }
  capa.el.appendChild(s);
  const t0 = cuadro(desde), t1 = cuadro(hasta);
  tl.set(s, { opacity: 1 }, t0);
  for (let t = t0; t < t1 - 1e-6; t += 1 / FPS) {
    const d = t - t0;
    for (const p of piezas) {
      const y = -80 - p.d * 500 + p.v * d;
      const x = p.x0 + Math.sin(d * 3 + p.f) * p.mece;
      const r = p.giro * d;
      tl.set(p.g, { attr: { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)}) scale(${(0.6 + 0.4 * Math.abs(Math.cos(d * 5 + p.f))).toFixed(2)} 1)` } }, t);
    }
  }
  tl.set(s, { opacity: 0 }, t1);
  return s;
}

export function icono(tl, capa, t, { tipo = "corazon", x = 540, y = 700, tam = 120, dura = 0.8, sube = 160, color = null, sal = capa.n++ } = {}) {
  const s = svg(tam * 2, tam * 2);
  s.style.left = `${x - tam}px`;
  s.style.top = `${y - tam}px`;
  s.style.opacity = 0;
  const g = nodo("g", {}, s);
  const R = tam / 2;
  if (tipo === "corazon") {
    nodo("path", { d: `M0 ${R * 0.9} C ${-R * 1.4} ${-R * 0.1}, ${-R * 0.7} ${-R * 1.2}, 0 ${-R * 0.45} C ${R * 0.7} ${-R * 1.2}, ${R * 1.4} ${-R * 0.1}, 0 ${R * 0.9} Z`, fill: color || "#ff3a5a", stroke: LINEA, "stroke-width": 9, "stroke-linejoin": "round" }, g);
    nodo("ellipse", { cx: -R * 0.42, cy: -R * 0.35, rx: R * 0.16, ry: R * 0.24, fill: "#ffffff", opacity: 0.75, transform: "rotate(-30)" }, g);
  } else if (tipo === "hic") {
    nodo("circle", { cx: 0, cy: 0, r: R * 0.8, fill: color || "#dff4ff", stroke: LINEA, "stroke-width": 7 }, g);
    nodo("ellipse", { cx: -R * 0.3, cy: -R * 0.3, rx: R * 0.15, ry: R * 0.22, fill: "#ffffff" }, g);
    const tx = nodo("text", { x: 0, y: R * 0.22, "text-anchor": "middle", "font-size": R * 0.6, "font-weight": 900, fill: LINEA, "font-family": "Archivo Black, Montserrat, sans-serif" }, g);
    tx.textContent = "HIC";
  } else if (tipo === "pregunta" || tipo === "exclamacion") {
    const tx = nodo("text", { x: 0, y: R * 0.7, "text-anchor": "middle", "font-size": R * 2.2, "font-weight": 900, fill: color || "#ffd21a", stroke: LINEA, "stroke-width": 12, "paint-order": "stroke fill", "font-family": "Archivo Black, Montserrat, sans-serif" }, g);
    tx.textContent = tipo === "pregunta" ? "?" : "!";
  } else if (tipo === "estrella") {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? R * 0.42 : R; p.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`); }
    nodo("polygon", { points: p.join(" "), fill: color || "#ffd21a", stroke: LINEA, "stroke-width": 8, "stroke-linejoin": "round" }, g);
  }
  capa.el.appendChild(s);
  const t0 = cuadro(t);
  tl.set(s, { opacity: 1 }, t0);
  tl.fromTo(g, { scale: 0.2, rotation: (hash(1, sal) - 0.5) * 40, svgOrigin: "0 0" }, { scale: 1, rotation: 0, duration: 0.18, ease: "back.out(3)", immediateRender: false }, t0);
  tl.to(s, { y: -sube, duration: dura, ease: "power1.out" }, t0);
  tl.to(g, { opacity: 0, duration: 0.2, ease: "power1.in" }, t0 + dura - 0.2);
  tl.set(s, { opacity: 0 }, t0 + dura);
  return s;
}

export function marcoTele(tl, capa, { desde, hasta, x0 = 70, y0 = 230, x1 = 1010, y1 = 1440 } = {}) {
  css2();
  const W = 1080, H = 1920;
  const caja = document.createElement("div");
  caja.style.cssText = "position:absolute;inset:0;opacity:0;";
  const s = svg(W, H);
  s.setAttribute("viewBox", `0 0 ${W} ${H}`);
  s.style.left = "0px";
  s.style.top = "0px";
  const r = 60;
  const hueco = `M${x0 + r},${y0} H${x1 - r} Q${x1},${y0} ${x1},${y0 + r} V${y1 - r} Q${x1},${y1} ${x1 - r},${y1} H${x0 + r} Q${x0},${y1} ${x0},${y1 - r} V${y0 + r} Q${x0},${y0} ${x0 + r},${y0} Z`;
  const defs = nodo("defs", {}, s);
  const gr = nodo("linearGradient", { id: "tele-g", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  nodo("stop", { offset: 0, "stop-color": "#4a3a52" }, gr);
  nodo("stop", { offset: 1, "stop-color": "#231a2a" }, gr);
  // líneas de barrido de la pantalla (en SVG, así el exportador rápido también las dibuja)
  const pat = nodo("pattern", { id: "tele-scan", width: 8, height: 7, patternUnits: "userSpaceOnUse" }, defs);
  nodo("rect", { x: 0, y: 0, width: 8, height: 3, fill: "#000000", opacity: 0.1 }, pat);
  nodo("path", { d: hueco, fill: "url(#tele-scan)" }, s);
  nodo("path", { d: `M0,0 H${W} V${H} H0 Z ${hueco}`, "fill-rule": "evenodd", fill: "url(#tele-g)" }, s);
  nodo("path", { d: hueco, fill: "none", stroke: LINEA, "stroke-width": 18 }, s);
  nodo("path", { d: hueco, fill: "none", stroke: "#8a7a98", "stroke-width": 5, transform: "translate(0 -6)", opacity: 0.6 }, s);
  // reflejo del vidrio
  nodo("path", { d: `M${x0 + 40},${y0 + 20} L${x0 + 380},${y0 + 20} L${x0 + 40},${y0 + 520} Z`, fill: "#ffffff", opacity: 0.06 }, s);
  // perillas y parlante abajo (bajo la franja de los subtítulos, fuera de la pantalla)
  for (const [cx, rr] of [[860, 44], [970, 34]]) {
    nodo("circle", { cx, cy: 1560, r: rr, fill: "#c9b48a", stroke: LINEA, "stroke-width": 9 }, s);
    nodo("line", { x1: cx, y1: 1560, x2: cx + rr * 0.6, y2: 1560 - rr * 0.6, stroke: LINEA, "stroke-width": 8, "stroke-linecap": "round" }, s);
  }
  for (let i = 0; i < 6; i++) nodo("rect", { x: 120, y: 1520 + i * 22, width: 300, height: 9, rx: 4, fill: "#15101a" }, s);
  // "EN VIVO" (genérico, sin canal)
  const ev = nodo("g", { transform: `translate(${x0 + 40} ${y0 + 40})` }, s);
  nodo("rect", { x: 0, y: 0, width: 250, height: 70, rx: 14, fill: "#d8262b", stroke: LINEA, "stroke-width": 7 }, ev);
  const punto = nodo("circle", { cx: 40, cy: 35, r: 14, fill: "#ffffff" }, ev);
  const tx = nodo("text", { x: 150, y: 48, "text-anchor": "middle", "font-size": 38, "font-weight": 900, fill: "#ffffff", "font-family": "Archivo Black, Montserrat, sans-serif" }, ev);
  tx.textContent = "EN VIVO";
  caja.appendChild(s);
  capa.el.appendChild(caja);
  const t0 = cuadro(desde), t1 = cuadro(hasta);
  tl.set(caja, { opacity: 1 }, t0);
  for (let t = t0, i = 0; t < t1; t += 0.5, i++) tl.set(punto, { attr: { opacity: i % 2 ? 0.2 : 1 } }, t);
  tl.set(caja, { opacity: 0 }, t1);
  return caja;
}

// Estela: líneas de velocidad quietas detrás de algo que "venía fuerte" (aunque ya esté parado).
// `lado` -1: la estela queda a la izquierda del punto (venía de la izquierda). Titilan como en la historieta.
export function estela(tl, capa, { desde, hasta, x, y, alto = 600, largo = 420, lado = -1, n = 9, sal = capa.n++, huellas = null } = {}) {
  const s = svg(1080, 1920);
  s.setAttribute("viewBox", "0 0 1080 1920");
  s.style.left = "0px"; s.style.top = "0px"; s.style.opacity = 0;
  const vs = [0, 1, 2].map((v) => {
    const g = nodo("g", { opacity: 0 }, s);
    for (let i = 0; i < n; i++) {
      const yy = y - alto / 2 + ((i + 0.5) / n) * alto + (hash(i, sal + v) - 0.5) * 30;
      const L = largo * (0.55 + hash(i, sal + v * 7) * 0.6), w = 9 + hash(i, sal + v * 3) * 9;
      const x0 = x + lado * (10 + hash(i, sal + v * 5) * 40);
      nodo("polygon", { points: `${x0},${yy - w} ${x0},${yy + w} ${x0 + lado * L},${yy}`, fill: "#ffffff", stroke: LINEA, "stroke-width": 5, "stroke-linejoin": "round" }, g);
    }
    return g;
  });
  // huellas de frenada en el piso: { x, y, largo, sep } (dos franjas oscuras que se afinan)
  if (huellas) {
    const { x: hx, y: hy, largo: hl = 500, sep = 46 } = huellas;
    for (const dy of [-sep / 2, sep / 2]) {
      const y0 = hy + dy * (1 + 0.0), x1 = hx + lado * hl;
      nodo("polygon", { points: `${hx},${y0 - 17} ${hx},${y0 + 17} ${x1},${y0 + dy * 0.35 + 3} ${x1},${y0 + dy * 0.35 - 3}`, fill: "rgba(30,16,22,0.72)" }, s);
    }
  }
  capa.el.appendChild(s);
  const t0 = cuadro(desde), t1 = cuadro(hasta);
  tl.set(s, { opacity: 1 }, t0);
  let f = 0;
  for (let t = t0; t < t1 - 1e-6; t += 1 / FPS, f++) vs.forEach((g, v) => tl.set(g, { opacity: v === Math.floor(f / 2) % 3 ? 1 : 0 }, t));
  tl.set(s, { opacity: 0 }, t1);
  return s;
}
