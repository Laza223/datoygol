// Utilería del estilo 3: los objetos literales que se repiten entre videos (copas, podio, arco con red
// que se infla, pelota con estela, tele, mesa de conferencia). Todo dibujado por código, sin escudos,
// logos ni marcas. Mismo lenguaje que las marionetas: degradé con la luz de la izquierda y un contorno
// fino del color de la pieza oscurecido.
//
//   import { crearCopa, crearPodio, crearArco, crearTiro, crearTele, crearMesa, saltito } from "./motor/estilo3/utileria.js";
//
// Cada pieza devuelve { g, ... } y, si se mueve, un actualizar(t) que sale solo de `t` (determinista).

import { clamp } from "../azar.js";
import { oscurecer, aclarar } from "./color.js";

const NS = "http://www.w3.org/2000/svg";
const n = (v) => Math.round(v * 10) / 10;
let cuenta = 0;
function el(tag, attrs, padre) {
  const e = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  if (padre) padre.appendChild(e);
  return e;
}
function defsDe(g) {
  const svg = g.ownerSVGElement || g.closest?.("svg") || g;
  let d = svg.querySelector(":scope > defs[data-utileria]");
  if (!d) { d = el("defs", { "data-utileria": "" }); svg.insertBefore(d, svg.firstChild); }
  return d;
}
function degrade(padre, paradas, horizontal = true) {
  const id = `ut${++cuenta}`;
  const g = el("linearGradient", { id, x1: 0, y1: 0, x2: horizontal ? 1 : 0, y2: horizontal ? 0 : 1 }, defsDe(padre));
  for (const [o, c, a = 1] of paradas) el("stop", { offset: o, "stop-color": c, "stop-opacity": a }, g);
  return `url(#${id})`;
}
const FUENTE = "Fredoka, Montserrat";

// Rebote de "cae y se asienta" (el mismo del kit): u de 0 a 1 en el aire, después 2 rebotes.
// Devuelve { x, y, giro, aplastado } para un objeto que va de `desde` a `hasta` entre t0 y t1.
export function saltito(t, t0, t1, desde, hasta, { alto = 120, rebote = 1 } = {}) {
  if (t <= t0) return { x: desde[0], y: desde[1], giro: 0, aplastado: 0 };
  if (t < t1) {
    const u = (t - t0) / (t1 - t0);
    return { x: desde[0] + (hasta[0] - desde[0]) * u, y: desde[1] + (hasta[1] - desde[1]) * u - 4 * alto * u * (1 - u), giro: (hasta[0] - desde[0] > 0 ? 1 : -1) * 14 * Math.sin(Math.PI * u), aplastado: 0 };
  }
  const dt = t - t1, R1 = 9 / 30, R2 = 6 / 30;
  let y = hasta[1], giro = 0;
  if (dt < R1) { const u = dt / R1; y -= 4 * 46 * rebote * u * (1 - u); giro = -5 * Math.sin(Math.PI * u); }
  else if (dt < R1 + R2) { const u = (dt - R1) / R2; y -= 4 * 14 * rebote * u * (1 - u); giro = 3 * Math.sin(Math.PI * u); }
  else { const d2 = dt - R1 - R2; giro = 4 * Math.exp(-2.5 * d2) * Math.sin(d2 * 9); }
  const aplastado = dt * 30 < 2 || (dt >= R1 && dt < R1 + 1 / 30) ? 1 : 0;
  return { x: hasta[0], y, giro, aplastado };
}

// --- copa genérica -----------------------------------------------------------------------------------
// Apoya en (0, 0); mide ~300 de alto a escala 1. `metal`: "plata" u "oro". `cintas`: dos colores que
// cuelgan de las asas (los del equipo que la ganó). `placa`: el nombre inventado del torneo.
const METALES = {
  plata: ["#FBFCFD", "#D3D8DF", "#9AA3AF", "#5E6773"],
  oro: ["#FFF4B8", "#F6CF3A", "#D29E12", "#8A5E06"],
};
export function crearCopa(padre, { metal = "plata", cintas = ["#F4F2EA", "#D8392B"], placa = "", grande = 1 } = {}) {
  const g = el("g", null, padre);
  const M = METALES[metal] || METALES.plata;
  const brillo = degrade(g, [[0, M[0]], [0.35, M[1]], [0.75, M[2]], [1, M[3]]]);
  const borde = oscurecer(M[2], 0.45);
  const w = 92 * grande; // medio ancho de la copa
  // base de madera con la placa
  el("path", { d: "M-74,0 L-64,-58 L64,-58 L74,0 Z", fill: degrade(g, [[0, "#6A4128"], [0.6, "#4A2A18"], [1, "#2E190E"]]), stroke: "#22120A", "stroke-width": 4, "stroke-linejoin": "round" }, g);
  el("rect", { x: -48, y: -46, width: 96, height: 30, rx: 5, fill: degrade(g, [[0, "#FFF0A8"], [1, "#B88A1A"]]), stroke: "#6E4E08", "stroke-width": 2.5 }, g);
  if (placa) {
    const tx = el("text", { x: 0, y: -26, "text-anchor": "middle", "dominant-baseline": "central", "font-family": FUENTE, "font-weight": 700, "font-size": placa.length > 10 ? 11 : 13, fill: "#3E2A04" }, g);
    tx.textContent = placa;
  }
  // pie y tallo
  el("path", { d: "M-46,-58 Q-40,-80 -16,-88 L-12,-130 Q0,-138 12,-130 L16,-88 Q40,-80 46,-58 Z", fill: brillo, stroke: borde, "stroke-width": 4, "stroke-linejoin": "round" }, g);
  el("ellipse", { cx: 0, cy: -128, rx: 22, ry: 8, fill: M[1], stroke: borde, "stroke-width": 3 }, g);
  // asas
  for (const s of [-1, 1]) {
    el("path", { d: `M${s * w * 0.82},${n(-270 * grande)} C${s * (w + 64)},${n(-290 * grande)} ${s * (w + 64)},${n(-170 * grande)} ${s * w * 0.4},${n(-160 * grande)}`, fill: "none", stroke: borde, "stroke-width": 16, "stroke-linecap": "round" }, g);
    el("path", { d: `M${s * w * 0.82},${n(-270 * grande)} C${s * (w + 64)},${n(-290 * grande)} ${s * (w + 64)},${n(-170 * grande)} ${s * w * 0.4},${n(-160 * grande)}`, fill: "none", stroke: s < 0 ? M[1] : M[2], "stroke-width": 10, "stroke-linecap": "round" }, g);
  }
  // cuerpo de la copa
  const top = -282 * grande;
  el("path", { d: `M${-w},${n(top)} Q${-w},${n(-150 * grande)} 0,${n(-132)} Q${w},${n(-150 * grande)} ${w},${n(top)} Z`, fill: brillo, stroke: borde, "stroke-width": 4.5, "stroke-linejoin": "round" }, g);
  el("ellipse", { cx: 0, cy: n(top), rx: w, ry: 16, fill: M[2], stroke: borde, "stroke-width": 4 }, g);
  el("ellipse", { cx: 0, cy: n(top + 3), rx: w - 12, ry: 10, fill: M[3], opacity: 0.6 }, g);
  // brillo vertical (la luz de la izquierda)
  el("path", { d: `M${n(-w * 0.62)},${n(top + 26)} Q${n(-w * 0.6)},${n(-190 * grande)} ${n(-w * 0.2)},${n(-150 * grande)}`, fill: "none", stroke: "#FFFFFF", "stroke-width": 9, "stroke-linecap": "round", opacity: 0.75 }, g);
  el("path", { d: `M${n(-w * 0.35)},${n(top + 30)} L${n(-w * 0.32)},${n(top + 70)}`, fill: "none", stroke: "#FFFFFF", "stroke-width": 6, "stroke-linecap": "round", opacity: 0.55 }, g);
  // cintas que cuelgan de las asas
  cintas.forEach((c, i) => {
    const s = i === 0 ? -1 : 1;
    const x0 = s * (w + 30);
    el("path", { d: `M${x0 - 10},${n(-236 * grande)} L${x0 + 10},${n(-236 * grande)} L${x0 + 16 + s * 6},${n(-120 * grande)} L${x0 + 4 + s * 6},${n(-132 * grande)} L${x0 - 6 + s * 6},${n(-116 * grande)} Z`, fill: c, stroke: oscurecer(c, 0.4), "stroke-width": 3, "stroke-linejoin": "round" }, g);
    el("path", { d: `M${x0 + 14},${n(-236 * grande)} L${x0 + 30},${n(-236 * grande)} L${x0 + 40 + s * 4},${n(-140 * grande)} L${x0 + 28 + s * 4},${n(-150 * grande)} L${x0 + 20 + s * 4},${n(-136 * grande)} Z`, fill: cintas[1 - i], stroke: oscurecer(cintas[1 - i], 0.4), "stroke-width": 3, "stroke-linejoin": "round" }, g);
  });
  return { g, alto: 300 * grande };
}

// --- podio 2-1-3 -------------------------------------------------------------------------------------
// Tres escalones (de izquierda a derecha: 2.°, 1.°, 3.°) que apoyan en y = `piso`. `entra`: los tiempos
// en que crece cada escalón (en el orden 1.°, 2.°, 3.°), con rebote 0 → 108 → 100 % en 6 cuadros.
export function crearPodio(padre, { x = 540, piso = 1800, ancho = 230, alturas = [250, 175, 120], color = "#2F6FD6", entra = [0, 0, 0] } = {}) {
  const g = el("g", null, padre);
  const orden = [[1, -1], [0, 0], [2, 1]]; // [puesto (0 = primero), columna]
  const escalones = [];
  for (const [puesto, col] of orden) {
    const h = alturas[puesto], cx = x + col * ancho;
    const e = el("g", null, g);
    const cuerpo = el("g", null, e);
    el("rect", { x: -ancho / 2, y: -h, width: ancho, height: h, rx: 6, fill: degrade(g, [[0, aclarar(color, 0.18)], [0.7, color], [1, oscurecer(color, 0.2)]]), stroke: oscurecer(color, 0.45), "stroke-width": 4 }, cuerpo);
    el("rect", { x: -ancho / 2, y: -h, width: ancho, height: 18, rx: 6, fill: aclarar(color, 0.35), stroke: oscurecer(color, 0.45), "stroke-width": 4 }, cuerpo);
    const tx = el("text", { x: 0, y: n(-h * 0.45 + 10), "text-anchor": "middle", "dominant-baseline": "central", "font-family": FUENTE, "font-weight": 700, "font-size": Math.min(110, h * 0.55), fill: "#FFFFFF", stroke: oscurecer(color, 0.45), "stroke-width": 3, "paint-order": "stroke" }, cuerpo);
    tx.textContent = String(puesto + 1);
    escalones[puesto] = { g: e, cx, h, t: entra[puesto] ?? 0 };
  }
  return {
    g,
    tope: (puesto) => ({ x: escalones[puesto].cx, y: piso - escalones[puesto].h }),
    actualizar(t) {
      for (const e of escalones) {
        const f = (t - e.t) * 30;
        const k = f <= 0 ? 0 : f < 4 ? (f / 4) * 1.08 : f < 6 ? 1.08 - ((f - 4) / 2) * 0.08 : 1;
        e.g.setAttribute("transform", `translate(${n(e.cx)},${piso}) scale(1,${k.toFixed(3)})`);
        e.g.style.display = k > 0 ? "" : "none";
      }
    },
  };
}

// --- arco de frente con la red que se infla ----------------------------------------------------------
// Postes en x0 y x1, travesaño en `arriba`, línea en `piso`. La red de atrás se ve más chica (fondo).
// `inflar(t0, x, y)`: en t0 la pelota pega en (x, y) y la red se estira hacia atrás ~0,5 s.
// `romper(t0, x)`: desde t0 el travesaño queda partido alrededor de x (con la astilla que se cae aparte).
export function crearArco(padre, { x0 = 120, x1 = 1300, arriba = 880, piso = 1620, fondo = 70 } = {}) {
  const g = el("g", null, padre);
  const red = el("path", { fill: "none", stroke: "#FFFFFF", "stroke-width": 2.2, opacity: 0.75 }, g);
  const sombraRed = el("ellipse", { rx: 0, ry: 0, fill: "#0E2A14", opacity: 0 }, g);
  const blanco = "#F6F6F0";
  const palos = el("g", null, g);
  const golpes = [];
  let rotura = null;
  const bx0 = x0 + fondo, bx1 = x1 - fondo * 0.4, by0 = arriba + fondo * 0.8; // fondo de la red
  function dibujarPalos() {
    palos.innerHTML = "";
    const grueso = 26;
    const tramos = rotura ? [[x0, rotura.x - 46], [rotura.x + 40, x1]] : [[x0, x1]];
    // sombra de los palos en el pasto
    el("ellipse", { cx: x0, cy: piso + 4, rx: 40, ry: 8, fill: "#0E2A14", opacity: 0.3 }, palos);
    for (const a of [x0, x1]) el("rect", { x: a - grueso / 2, y: arriba - grueso / 2, width: grueso, height: piso - arriba + grueso / 2, rx: grueso / 2, fill: degrade(g, [[0, "#FFFFFF"], [0.6, blanco], [1, "#B9BDB4"]]), stroke: "#7C8078", "stroke-width": 3.5 }, palos);
    for (const [a, b] of tramos) {
      el("rect", { x: a - grueso / 2, y: arriba - grueso / 2, width: b - a + grueso / 2, height: grueso, rx: grueso / 2, fill: degrade(g, [[0, "#FFFFFF"], [0.6, blanco], [1, "#BFC3BA"]], false), stroke: "#7C8078", "stroke-width": 3.5 }, palos);
    }
    if (rotura) {
      // astillas en los bordes partidos
      for (const [px, s] of [[rotura.x - 46, 1], [rotura.x + 40, -1]]) {
        el("path", { d: `M${px},${arriba - 13} L${px + s * 10},${arriba - 4} L${px + s * 2},${arriba + 2} L${px + s * 12},${arriba + 13} L${px},${arriba + 13} Z`, fill: "#E9E6DA", stroke: "#7C8078", "stroke-width": 3, "stroke-linejoin": "round" }, palos);
      }
    }
  }
  dibujarPalos();
  // la red: líneas verticales y horizontales del fondo + los laterales, con un estirón local (el golpe)
  function puntoRed(px, py, t) {
    let dx = 0, dy = 0;
    for (const gp of golpes) {
      const dt = t - gp.t;
      if (dt < 0 || dt > 0.9) continue;
      const k = dt < 0.1 ? dt / 0.1 : Math.exp(-(dt - 0.1) * 5) * Math.cos((dt - 0.1) * 14);
      const ex = px - gp.x, ey = py - gp.y, d2 = ex * ex + ey * ey;
      const f = k * 0.55 * Math.exp(-d2 / (2 * 150 * 150));
      dx += ex * f; dy += ey * f;
    }
    if (rotura && py < arriba + 160 && t >= rotura.t) {
      const cae = Math.exp(-((px - rotura.x) ** 2) / (2 * 70 * 70));
      dy += cae * (arriba + 160 - py) * 0.5 * clamp((t - rotura.t) / 0.2);
    }
    return [px + dx, py + dy];
  }
  function dibujarRed(t) {
    let d = "";
    const paso = 36;
    for (let x = bx0; x <= bx1; x += paso) {
      d += "M";
      for (let y = by0; y <= piso; y += 30) { const [a, b] = puntoRed(x, y, t); d += `${n(a)},${n(b)} `; }
    }
    for (let y = by0; y <= piso; y += paso) {
      d += "M";
      for (let x = bx0; x <= bx1; x += 30) { const [a, b] = puntoRed(x, y, t); d += `${n(a)},${n(b)} `; }
    }
    // techo de la red (del travesaño al fondo) y el lateral izquierdo
    for (let x = x0; x <= x1; x += paso) d += `M${n(x)},${arriba} L${n(bx0 + ((x - x0) * (bx1 - bx0)) / (x1 - x0))},${n(by0)} `;
    for (let y = arriba; y <= piso; y += paso) d += `M${x0},${n(y)} L${bx0},${n(by0 + (y - arriba) * ((piso - by0) / (piso - arriba)))} `;
    return d;
  }
  let previo = null;
  return {
    g,
    inflar(t0, x, y) { golpes.push({ t: t0, x, y }); },
    romper(t0, x) { rotura = { t: t0, x }; },
    actualizar(t) {
      const roto = rotura && t >= rotura.t;
      const clave = `${golpes.map((gp) => (t >= gp.t && t - gp.t < 0.9 ? Math.round((t - gp.t) * 30) : -1)).join(",")}|${roto ? Math.round(clamp((t - rotura.t) / 0.2) * 30) : -1}`;
      if (clave !== previo) {
        previo = clave;
        red.setAttribute("d", dibujarRed(t));
        const activo = golpes.find((gp) => t >= gp.t && t - gp.t < 0.6);
        if (activo) {
          const k = clamp(1 - (t - activo.t) / 0.6);
          sombraRed.setAttribute("cx", activo.x); sombraRed.setAttribute("cy", activo.y);
          sombraRed.setAttribute("rx", n(120 * k)); sombraRed.setAttribute("ry", n(90 * k));
          sombraRed.setAttribute("opacity", (0.25 * k).toFixed(2));
        } else sombraRed.setAttribute("opacity", 0);
        if (palos.dataset.roto !== String(!!roto)) {
          const r = rotura; if (!roto) rotura = null; dibujarPalos(); rotura = r;
          palos.dataset.roto = String(!!roto);
        }
      }
    },
  };
}

// El pedazo de travesaño que se cae (para kit.cae({ dibujo: astilla })).
export function astilla(g) {
  el("rect", { x: -60, y: -13, width: 120, height: 26, rx: 12, fill: "#F6F6F0", stroke: "#7C8078", "stroke-width": 4 }, g);
  for (const s of [-1, 1]) el("path", { d: `M${s * 60},-13 L${s * 72},-4 L${s * 62},2 L${s * 74},12 L${s * 60},13 Z`, fill: "#E9E6DA", stroke: "#7C8078", "stroke-width": 3, "stroke-linejoin": "round" }, g);
  el("rect", { x: -50, y: -9, width: 100, height: 5, rx: 2.5, fill: "#FFFFFF", opacity: 0.8 }, g);
}

// --- pelota con estela --------------------------------------------------------------------------------
// Un tiro: quieta en `desde` hasta t0, vuela hasta `hasta` en t1 (con comba `alto` y achicándose de r0 a
// r1 si se aleja), deja una estela blanca que se afina. Después de t1 sigue con `despues(t)` → [x, y, r]
// (por ejemplo, cae dentro de la red), o queda en `hasta`.
export function crearTiro(padre, { t0, t1, desde, hasta, alto = 0, r0 = 26, r1 = 26, despues = null, oculta = null } = {}) {
  const g = el("g", null, padre);
  const estela = el("path", { fill: degrade(g, [[0, "#FFFFFF", 0], [1, "#FFFFFF", 0.85]]), stroke: "none" }, g);
  const bola = el("g", null, g);
  el("circle", { r: 1, fill: degrade(g, [[0, "#FFFFFF"], [1, "#C9CDD6"]]), stroke: "#2A2C36", "stroke-width": 0.08 }, bola);
  el("path", { d: "M0,-0.36 L0.34,-0.11 L0.21,0.29 L-0.21,0.29 L-0.34,-0.11 Z", fill: "#1E2028" }, bola);
  for (const a of [0, 72, 144, 216, 288]) {
    const r = (a - 90) * (Math.PI / 180);
    el("path", { d: `M${n(Math.cos(r) * 0.62 * 10) / 10},${n(Math.sin(r) * 0.62 * 10) / 10} L${n(Math.cos(r) * 0.98 * 10) / 10},${n(Math.sin(r) * 0.98 * 10) / 10}`, stroke: "#1E2028", "stroke-width": 0.12 }, bola);
  }
  el("ellipse", { cx: -0.35, cy: -0.45, rx: 0.28, ry: 0.16, fill: "#FFFFFF", opacity: 0.7 }, bola);
  function pos(t) {
    if (t <= t0) return [desde[0], desde[1], r0];
    if (t < t1) {
      const u = (t - t0) / (t1 - t0);
      return [desde[0] + (hasta[0] - desde[0]) * u, desde[1] + (hasta[1] - desde[1]) * u - 4 * alto * u * (1 - u), r0 + (r1 - r0) * u];
    }
    return despues ? despues(t - t1) : [hasta[0], hasta[1], r1];
  }
  return {
    g,
    pos,
    actualizar(t) {
      const visible = !(oculta && oculta(t));
      g.style.display = visible ? "" : "none";
      if (!visible) return;
      const [x, y, r] = pos(t);
      const giro = t > t0 ? (t - t0) * 1400 : 0;
      bola.setAttribute("transform", `translate(${n(x)},${n(y)}) rotate(${n(giro % 360)}) scale(${n(r)})`);
      // estela: los últimos 0,16 s del vuelo, como una cinta que se afina
      if (t > t0 && t < t1 + 0.12) {
        const pts = [];
        for (let k = 0; k <= 8; k++) {
          const tt = Math.max(t0, Math.min(t, t1) - (k / 8) * 0.16);
          pts.push(pos(tt));
        }
        const izq = [], der = [];
        for (let k = 0; k < pts.length; k++) {
          const [px, py, pr] = pts[k];
          const [qx, qy] = pts[Math.min(k + 1, pts.length - 1)];
          let vx = px - qx, vy = py - qy;
          const L = Math.hypot(vx, vy) || 1;
          vx /= L; vy /= L;
          const a = pr * 0.9 * (1 - k / pts.length) * (t > t1 ? clamp(1 - (t - t1) / 0.12) : 1);
          izq.push(`${n(px - vy * a)},${n(py + vx * a)}`);
          der.unshift(`${n(px + vy * a)},${n(py - vx * a)}`);
        }
        estela.setAttribute("d", `M${izq.join(" L")} L${der.join(" L")} Z`);
        estela.style.display = "";
      } else estela.style.display = "none";
    },
  };
}

// --- tele genérica (sin canal ni marca) ---------------------------------------------------------------
// La pared del living con el agujero de la pantalla y el mueble alrededor. Va en una capa adelante de la
// escena que se ve "en la tele"; con un golpe de zoom la cámara entra por la pantalla.
export function crearTele(padre, { x = 540, y = 900, ancho = 900, alto = 700, envivo = true } = {}) {
  const g = el("g", null, padre);
  const L = x - ancho / 2, T = y - alto / 2, R = x + ancho / 2, B = y + alto / 2;
  const pantalla = `M${L},${T + 30} Q${L},${T} ${L + 30},${T} L${R - 30},${T} Q${R},${T} ${R},${T + 30} L${R},${B - 30} Q${R},${B} ${R - 30},${B} L${L + 30},${B} Q${L},${B} ${L},${B - 30} Z`;
  // pared y mueble (con el agujero de la pantalla)
  el("path", { d: `M-1600,-1600 H2700 V3600 H-1600 Z ${pantalla}`, "fill-rule": "evenodd", fill: degrade(g, [[0, "#E9D7B8"], [1, "#C9B08C"]], false) }, g);
  el("rect", { x: -1600, y: B + 170, width: 4300, height: 3000, fill: degrade(g, [[0, "#7A4E30"], [0.2, "#5E3A22"], [1, "#3A2414"]], false) }, g);
  el("rect", { x: -1600, y: B + 160, width: 4300, height: 16, fill: "#9A6A44" }, g);
  // la tele: marco grueso de plástico oscuro
  const m = 46;
  el("path", { d: `M${L - m},${T - m + 40} Q${L - m},${T - m} ${L - m + 40},${T - m} L${R + m - 40},${T - m} Q${R + m},${T - m} ${R + m},${T - m + 40} L${R + m},${B + m + 30} Q${R + m},${B + m + 70} ${R + m - 40},${B + m + 70} L${L - m + 40},${B + m + 70} Q${L - m},${B + m + 70} ${L - m},${B + m + 30} Z ${pantalla}`, "fill-rule": "evenodd", fill: degrade(g, [[0, "#4A4E5A"], [0.5, "#2B2E36"], [1, "#16181E"]]), stroke: "#0C0D10", "stroke-width": 5 }, g);
  el("circle", { cx: R + m - 40, cy: B + m + 34, r: 8, fill: "#3EE07A" }, g);
  el("path", { d: `M${x - 120},${B + m + 70} L${x - 160},${B + 170} L${x + 160},${B + 170} L${x + 120},${B + m + 70} Z`, fill: "#22252C", stroke: "#0C0D10", "stroke-width": 4 }, g);
  // reflejo del vidrio
  el("path", { d: `M${L + 20},${T + 20} L${L + ancho * 0.42},${T + 20} L${L + 20},${T + alto * 0.5} Z`, fill: "#FFFFFF", opacity: 0.07 }, g);
  if (envivo) {
    const b = el("g", { transform: `translate(${L + 40},${T + 40})` }, g);
    el("rect", { width: 190, height: 56, rx: 10, fill: "#D8262B", stroke: "#7A0E12", "stroke-width": 3 }, b);
    el("circle", { cx: 30, cy: 28, r: 10, fill: "#FFFFFF" }, b);
    const tx = el("text", { x: 112, y: 30, "text-anchor": "middle", "dominant-baseline": "central", "font-family": FUENTE, "font-weight": 700, "font-size": 32, "word-spacing": 10, fill: "#FFFFFF" }, b);
    tx.textContent = "EN VIVO";
  }
  return { g, pantalla: { L, T, R, B } };
}

// --- mesa de conferencia con micrófonos ---------------------------------------------------------------
// La mesa tapa al personaje de la cintura para abajo. `saltan(t)`: con el golpe en la mesa los micrófonos
// saltan y se acomodan.
export function crearMesa(padre, { x = 540, y = 1420, ancho = 1300, mics = [[-150, "#2F6FD6"], [-40, "#E8E8E8"], [90, "#D8392B"]] } = {}) {
  const g = el("g", null, padre);
  const micsG = [];
  for (const [dx, color] of mics) {
    const m = el("g", null, g);
    el("path", { d: "M0,0 L0,-120", stroke: "#2A2C34", "stroke-width": 8, "stroke-linecap": "round" }, m);
    el("ellipse", { cx: 0, cy: 2, rx: 30, ry: 9, fill: "#2A2C34" }, m);
    el("rect", { x: -20, y: -190, width: 40, height: 76, rx: 20, fill: degrade(g, [[0, aclarar(color, 0.25)], [1, oscurecer(color, 0.3)]]), stroke: oscurecer(color, 0.5), "stroke-width": 3.5 }, m);
    micsG.push({ g: m, x: x + dx, y });
  }
  el("rect", { x: x - ancho / 2, y, width: ancho, height: 900, fill: degrade(g, [[0, "#2B3550"], [0.15, "#1E2740"], [1, "#141A2C"]], false) }, g);
  el("rect", { x: x - ancho / 2, y: y - 14, width: ancho, height: 24, rx: 6, fill: "#3A4566", stroke: "#10141F", "stroke-width": 3 }, g);
  // vaso de agua
  el("path", { d: `M${x + 230},${y - 8} L${x + 224},${y - 86} L${x + 276},${y - 86} L${x + 270},${y - 8} Z`, fill: "#CFE6F2", opacity: 0.75, stroke: "#7E9CAE", "stroke-width": 3 }, g);
  const golpes = [];
  return {
    g,
    saltan(t0) { golpes.push(t0); },
    actualizar(t) {
      micsG.forEach((m, i) => {
        let dy = 0, giro = 0;
        for (const t0 of golpes) {
          const dt = t - t0 - i * 0.03;
          if (dt > 0 && dt < 0.6) { dy -= 60 * Math.exp(-dt * 6) * Math.abs(Math.sin(dt * 14)); giro += 10 * Math.exp(-dt * 5) * Math.sin(dt * 18) * (i % 2 ? 1 : -1); }
        }
        m.g.setAttribute("transform", `translate(${m.x},${n(m.y + dy)}) rotate(${n(giro)})`);
      });
    },
  };
}

// --- estudio: el telón detrás de la mesa (sin marcas) ------------------------------------------------
export function crearTelon(padre, { color = "#1B2A4A" } = {}) {
  const g = el("g", null, padre);
  el("rect", { x: -1600, y: -1600, width: 4300, height: 4800, fill: degrade(g, [[0, aclarar(color, 0.12)], [0.6, color], [1, oscurecer(color, 0.3)]], false) }, g);
  for (let i = 0; i < 28; i++) {
    const x = -400 + i * 70;
    el("rect", { x, y: -1600, width: 34, height: 4800, fill: "#FFFFFF", opacity: 0.035 }, g);
  }
  el("ellipse", { cx: 540, cy: 900, rx: 640, ry: 520, fill: "#FFFFFF", opacity: 0.06 }, g);
  return { g };
}
