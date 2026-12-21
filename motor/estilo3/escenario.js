// Escenarios del estilo 3 (manual/animacion.md, sección 3): una pila de capas, cada una con su
// profundidad (cuánto la afecta la cámara; ver camara.js).
//
//   import { crearEstadio, crearBanca } from "./motor/estilo3/escenario.js";
//   const est = crearEstadio(svg, { hora: "noche", cartel: "TORNEO DEL BARRIO · 2026", cercana: "arco" });
//   est.capas.personajes.appendChild(marioneta.el);
//   const camara = crearCamara(est.lista);         // camara.js
//   alCuadro(tl, (t) => { est.actualizar(t); camara.aplicar(); ... }, duracion);
//
// Capas (atrás → adelante) y profundidad:
//   cielo 0 · hinchada 0,025 · cartel 0,3 · cercana 0,6 · pasto 0,85 · personajes 1 · frente 1,3
// Cada capa se dibuja más grande que el cuadro (sobra arriba, abajo y a los costados) para que el
// golpe de zoom con giro nunca deje ver un borde. Las capas de atrás siguen hacia abajo por debajo
// de las de adelante, así nunca queda un agujero.
//
// Día: paleta de la referencia (cielo #61A9E3/#428ED5, pasto #3EA752/#34803E, saturación ~60 %).
// Noche: cielo #0A0F2E con estrellas, reflectores con halo; el pasto y las camisetas siguen saturados.
// La hinchada es una plancha ordenada de gente chiquita; para que pese poco, toda la gente de un
// mismo color va en un solo trazo (unos 20 elementos en vez de miles). Las banderas flamean siempre
// y las nubes derivan 2–4 px/s. Todo sale de `t` y de la semilla.

import { hash } from "../azar.js";
import { oscurecer, aclarar, mezclar } from "./color.js";

const NS = "http://www.w3.org/2000/svg";
let cuenta = 0;
const n = (v) => Math.round(v * 10) / 10;
function el(tag, attrs, padre) {
  const e = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  if (padre) padre.appendChild(e);
  return e;
}

export const PROFUNDIDAD = { cielo: 0, hinchada: 0.025, cartel: 0.3, cercana: 0.6, pasto: 0.85, personajes: 1, frente: 1.3 };

// Colores de equipos inventados (sin escudos ni marcas reales).
export const EQUIPOS = {
  barrio: ["#D8392B", "#F4F2EA"], // rojo y blanco
  visita: ["#1F3A93", "#F28C28"], // azul marino y naranja
};

const IZQ = -420, DER = 1500; // lo que se dibuja de ancho, con margen para el giro y el paneo

export function crearEstadio(svg, op = {}) {
  const ids = `est${++cuenta}`;
  const noche = op.hora === "noche";
  const sal = op.semilla ?? 7;
  const local = op.local || EQUIPOS.barrio, visita = op.visita || EQUIPOS.visita;
  const PISO = op.piso ?? 1340; // donde empieza el pasto (en el encuadre abierto)
  const defs = el("defs", null, svg);
  const capas = {}, lista = [];
  for (const nombre of Object.keys(PROFUNDIDAD)) {
    const g = el("g", { "data-capa": nombre }, svg);
    capas[nombre] = g;
    lista.push({ nombre, g, profundidad: PROFUNDIDAD[nombre] });
  }
  const grad = (id, paradas, vertical = true, extra = {}) => {
    const g = el("linearGradient", { id: `${ids}-${id}`, x1: 0, y1: 0, x2: vertical ? 0 : 1, y2: vertical ? 1 : 0, ...extra }, defs);
    for (const [o, c, a = 1] of paradas) el("stop", { offset: o, "stop-color": c, "stop-opacity": a }, g);
    return `url(#${ids}-${id})`;
  };
  const radial = (id, paradas) => {
    const g = el("radialGradient", { id: `${ids}-${id}` }, defs);
    for (const [o, c, a = 1] of paradas) el("stop", { offset: o, "stop-color": c, "stop-opacity": a }, g);
    return `url(#${ids}-${id})`;
  };
  const vivos = []; // cosas que se mueven con t

  // --- cielo -----------------------------------------------------------------------------------
  {
    const g = capas.cielo;
    const cielo = noche
      ? grad("cielo", [[0, "#060A22"], [0.55, "#0A0F2E"], [1, "#1A2660"]])
      : grad("cielo", [[0, "#5AA4E1"], [0.5, "#61A9E3"], [0.8, "#428ED5"], [1, "#2F5E98"]]);
    el("rect", { x: IZQ, y: -500, width: DER - IZQ, height: 1500, fill: cielo }, g);
    if (noche) {
      for (let i = 0; i < 70; i++) {
        el("circle", { cx: n(IZQ + (DER - IZQ) * hash(i, sal + 1)), cy: n(-300 + 820 * hash(i, sal + 2)), r: n(0.8 + 1.6 * hash(i, sal + 3)), fill: "#FFFFFF", opacity: n(0.35 + 0.5 * hash(i, sal + 4)) }, g);
      }
    } else {
      el("circle", { cx: 820, cy: 150, r: 230, fill: radial("halo", [[0, "#FFFBE6", 0.9], [0.3, "#FFF6D0", 0.35], [1, "#FFF6D0", 0]]) }, g);
      el("circle", { cx: 820, cy: 150, r: 54, fill: "#FFF8DC" }, g);
      for (const [x, y, s] of [[160, 120, 1], [600, 60, 0.8], [1000, 250, 0.62], [-200, 200, 0.9], [1300, 100, 0.85]]) {
        const nube = el("g", null, g);
        const bolas = [[-50, 8, 34], [0, -10, 46], [52, 4, 36], [100, 12, 26]];
        for (const [dx, dy, r] of bolas) el("circle", { cx: dx * s, cy: dy * s + 10, r: r * s, fill: "#C2D8EE" }, nube);
        for (const [dx, dy, r] of bolas) el("circle", { cx: dx * s, cy: dy * s, r: r * s, fill: "#FFFFFF" }, nube);
        vivos.push((t) => nube.setAttribute("transform", `translate(${n(x + t * (2 + 2 * s))},${y})`));
      }
    }
  }

  // --- hinchada ----------------------------------------------------------------------------------
  {
    const g = capas.hinchada;
    const apagar = (c, k = 0.3) => mezclar(c, "#8C9AB0", k);
    const paleta = [...Array(9).fill(apagar(local[0], 0.22)), ...Array(5).fill(apagar(local[1], 0.32)), apagar(oscurecer(local[0], 0.12), 0.25), apagar(oscurecer(local[0], 0.12), 0.25), apagar(local[1], 0.45), apagar(visita[0], 0.3), "#6C7386"];
    const pieles = ["#E6C2A8", "#D0A283", "#AE8165", "#86644F", "#DDB497"];
    const pelos = ["#4A3A34", "#5E4636", "#B79C6E", "#3E3430"];
    const sombra = (c) => (noche ? mezclar(oscurecer(c, 0.16), "#1A2660", 0.12) : c);
    // una bandeja: filas ordenadas, la gente crece un poco hacia abajo (perspectiva)
    function bandeja(y0, y1, paso, e0, e1, fondo, semilla, velo = 0) {
      el("rect", { x: IZQ, y: y0 - 14, width: DER - IZQ, height: 2400 - y0, fill: sombra(fondo) }, g);
      const trazos = {}; // color → path d
      const add = (c, d) => { trazos[c] = (trazos[c] || "") + d; };
      let fila = 0;
      for (let y = y0; y < y1; fila++) {
        const k = (y - y0) / (y1 - y0), e = e0 + (e1 - e0) * k, p = paso * e;
        for (let x = IZQ + ((fila % 2) * p) / 2; x < DER; x += p) {
          const i = fila * 211 + Math.round(x * 3);
          const c = paleta[Math.floor(hash(i, semilla) * paleta.length)];
          const pi = pieles[Math.floor(hash(i, semilla + 1) * pieles.length)];
          const dx = (hash(i, semilla + 2) - 0.5) * p * 0.2, dy = (hash(i, semilla + 3) - 0.5) * 3 * e;
          const cx = x + dx, cy = y + dy, r = 5.4 * e, tw = 6.5 * e;
          // torso con hombros redondos
          add(c, `M${n(cx - tw)},${n(cy + 22 * e)}V${n(cy + 13 * e)}a${n(tw)},${n(tw * 0.8)} 0 0 1 ${n(2 * tw)},0V${n(cy + 22 * e)}Z`);
          // cabeza y pelo
          add(pi, `M${n(cx - r)},${n(cy + 2 * e)}a${n(r)},${n(r)} 0 1 0 ${n(2 * r)},0a${n(r)},${n(r)} 0 1 0 ${n(-2 * r)},0Z`);
          if (hash(i, semilla + 5) < 0.7) add(pelos[Math.floor(hash(i, semilla + 6) * pelos.length)], `M${n(cx - r)},${n(cy + 1 * e)}a${n(r)},${n(r * 0.9)} 0 0 1 ${n(2 * r)},0Z`);
          // algunos con los brazos arriba
          if (hash(i, semilla + 4) < 0.14) {
            add(pi, `M${n(cx + tw - 2 * e)},${n(cy + 14 * e)}l${n(5 * e)},${n(-16 * e)}l${n(3 * e)},${n(1 * e)}l${n(-4 * e)},${n(16 * e)}Z`);
            add(pi, `M${n(cx - tw + 2 * e)},${n(cy + 14 * e)}l${n(-5 * e)},${n(-16 * e)}l${n(-3 * e)},${n(1 * e)}l${n(4 * e)},${n(16 * e)}Z`);
          }
        }
        y += paso * e * 0.78;
      }
      for (const c in trazos) el("path", { d: trazos[c], fill: sombra(c) }, g);
      // banderitas en alto (una cada ~14 personas), en trazos por color que se rearman con t
      const lista = [];
      for (let i = 0; i < 400; i++) {
        if (hash(i, semilla + 40) > 0.38) continue;
        const k = hash(i, semilla + 41), e = e0 + (e1 - e0) * k;
        lista.push({ x: IZQ + (DER - IZQ) * hash(i, semilla + 42), y: y0 + (y1 - y0) * k - 16 * e, e, f: hash(i, semilla + 43) * 6.28, col: hash(i, semilla + 44) < 0.88 ? local : visita });
      }
      const palos = lista.map(({ x, y, e }) => `M${n(x)},${n(y)}v${n(30 * e)}h${n(1.6 * e)}v${n(-30 * e)}Z`).join("");
      el("path", { d: palos, fill: noche ? "#2A2638" : "#4A3E34" }, g);
      const telas = {};
      for (const col of [local, visita]) for (const c of col) telas[c] = el("path", { fill: sombra(apagar(c, 0.2)) }, g);
      vivos.push((t) => {
        const d = {};
        for (const b of lista) {
          const ond = Math.sin(t * 7 + b.f) * 3 * b.e, w = 18 * b.e, hh = 5.5 * b.e;
          const x1 = b.x + w * (0.92 + 0.08 * Math.cos(t * 7 + b.f));
          const arriba = `M${n(b.x)},${n(b.y)}L${n(x1)},${n(b.y + ond)}L${n(x1)},${n(b.y + ond + hh)}L${n(b.x)},${n(b.y + hh)}Z`;
          const abajo = `M${n(b.x)},${n(b.y + hh)}L${n(x1)},${n(b.y + ond + hh)}L${n(x1)},${n(b.y + ond + 2 * hh)}L${n(b.x)},${n(b.y + 2 * hh)}Z`;
          d[b.col[0]] = (d[b.col[0]] || "") + arriba;
          d[b.col[1]] = (d[b.col[1]] || "") + abajo;
        }
        for (const c in telas) telas[c].setAttribute("d", d[c] || "M0,0");
      });
      // aire: la tribuna queda un paso atrás de los personajes (más lejos, más velo)
      el("rect", { x: IZQ, y: y0 - 30, width: DER - IZQ, height: y1 - y0 + 40, fill: noche ? "#1A2660" : "#A9CDEB", opacity: velo }, g);
      // luz: arriba más clara, abajo la sombra de la bandeja de arriba
      el("rect", { x: IZQ, y: y0 - 14, width: DER - IZQ, height: (y1 - y0) * 0.35, fill: grad(`bLuz${semilla}`, [[0, "#000000", noche ? 0.4 : 0.22], [1, "#000000", 0]]) }, g);
      el("rect", { x: IZQ, y: y1 - (y1 - y0) * 0.3, width: DER - IZQ, height: (y1 - y0) * 0.3 + 20, fill: grad(`bSom${semilla}`, [[0, "#000000", 0], [1, "#000000", noche ? 0.3 : 0.16]]) }, g);
    }
    bandeja(520, 760, 17, 0.72, 0.88, "#6A88AE", sal + 10, 0.4);
    // el anillo entre bandejas
    el("rect", { x: IZQ, y: 756, width: DER - IZQ, height: 50, fill: noche ? "#1C2A5E" : "#4A78B0" }, g);
    el("rect", { x: IZQ, y: 756, width: DER - IZQ, height: 8, fill: noche ? "#16224E" : "#3D6699" }, g);
    el("rect", { x: IZQ, y: 798, width: DER - IZQ, height: 5, fill: noche ? "#2A3A78" : "#6A95C8" }, g);
    bandeja(818, 1290, 18, 1.05, 1.35, "#5D7DA6", sal + 20, 0.24);
    // banderas en palo, con los colores de los equipos, que flamean siempre
    for (let i = 0; i < 14; i++) {
      const arriba = i % 2 === 0;
      const x = IZQ + 60 + i * ((DER - IZQ - 120) / 14) + (hash(i, sal + 30) - 0.5) * 50;
      const y = arriba ? 540 + hash(i, sal + 31) * 120 : 840 + hash(i, sal + 32) * 150;
      const e = arriba ? 0.75 : 1.05;
      const col = hash(i, sal + 33) < 0.8 ? local : visita;
      const gb = el("g", { transform: `translate(${n(x)},${n(y)}) scale(${e})` }, g);
      el("rect", { x: -1.5, y: 0, width: 3, height: 50, fill: noche ? "#3A3550" : "#5A4A3A" }, gb);
      const tela = el("g", null, gb);
      el("rect", { x: 0, y: 0, width: 42, height: 14, fill: sombra(apagar(col[0], 0.15)) }, tela);
      el("rect", { x: 0, y: 14, width: 42, height: 14, fill: sombra(apagar(col[1], 0.2)) }, tela);
      const fase = hash(i, sal + 34) * 6.28, vel = 6 + 2 * hash(i, sal + 35);
      vivos.push((t) => {
        const k = Math.sin(t * vel + fase);
        tela.setAttribute("transform", `skewY(${n(k * 10)}) scale(${(0.9 + 0.1 * Math.cos(t * vel + fase)).toFixed(3)},1)`);
      });
    }
    if (noche) {
      // reflectores: torres con lámparas y halos; la luz baña la tribuna de arriba
      for (const x of [-120, 260, 820, 1200]) {
        el("circle", { cx: x, cy: 470, r: 260, fill: radial(`haloR${x}`, [[0, "#FFF7DA", 0.55], [0.25, "#FFF0C0", 0.22], [1, "#FFF0C0", 0]]) }, g);
        el("rect", { x: x - 50, y: 440, width: 100, height: 46, rx: 6, fill: "#22284A" }, g);
        for (let j = 0; j < 4; j++) el("circle", { cx: x - 36 + j * 24, cy: 462, r: 9, fill: "#FFFDF0" }, g);
        el("path", { d: `M${x - 70},462 L${x + 70},462 M${x},400 L${x},524`, stroke: "#FFFDF0", "stroke-width": 2, opacity: 0.5 }, g);
      }
    }
  }

  // --- cartel de publicidad (dónde y cuándo) --------------------------------------------------------
  {
    const g = capas.cartel;
    const y = PISO - 92;
    el("rect", { x: IZQ, y, width: DER - IZQ, height: 2400 - y, fill: noche ? "#0F3A22" : "#1E6A3A" }, g);
    el("rect", { x: IZQ, y, width: DER - IZQ, height: 92, fill: grad("cartel", noche ? [[0, "#1F6B3E"], [1, "#13502C"]] : [[0, "#2C8A4E"], [1, "#1E6A3A"]]) }, g);
    el("rect", { x: IZQ, y, width: DER - IZQ, height: 8, fill: noche ? "#0B2E1A" : "#16512C" }, g);
    el("rect", { x: IZQ, y: y + 84, width: DER - IZQ, height: 8, fill: noche ? "#0B2E1A" : "#16512C" }, g);
    const texto = op.cartel || "TORNEO DEL BARRIO · 2026";
    for (const x of [540 - 1060, 540, 540 + 1060]) {
      const tx = el("text", { x, y: y + 58, "text-anchor": "middle", "font-family": "Montserrat, Fredoka, sans-serif", "font-weight": 700, "font-size": 44, "letter-spacing": 6, fill: noche ? "#D7EBDA" : "#EAF4E6" }, g);
      tx.textContent = texto;
    }
  }

  // --- cercana: arco (o nada; la banca va en la capa de personajes) -----------------------------------
  if (op.cercana === "arco") {
    const g = el("g", { transform: `translate(${op.arcoX ?? -40},${PISO + 70})` }, capas.cercana);
    const W = 360, H = 170, blanco = "#F4F4EE";
    const red = el("g", { opacity: noche ? 0.5 : 0.6 }, g);
    for (let i = 0; i <= 18; i++) el("path", { d: `M${(i * W) / 18},${-H} L${(i * W) / 18 + 26},${-H + 40} L${(i * W) / 18 + 26},0`, fill: "none", stroke: "#FFFFFF", "stroke-width": 1.4 }, red);
    for (let j = 1; j <= 8; j++) el("path", { d: `M0,${-H + (j * H) / 8} L${W + 26},${-H + (j * H) / 8}`, fill: "none", stroke: "#FFFFFF", "stroke-width": 1.4 }, red);
    el("path", { d: `M0,0 V${-H} H${W} V0`, fill: "none", stroke: oscurecer(blanco, 0.35), "stroke-width": 13, "stroke-linejoin": "round" }, g);
    el("path", { d: `M0,0 V${-H} H${W} V0`, fill: "none", stroke: blanco, "stroke-width": 9, "stroke-linejoin": "round" }, g);
  }

  // --- pasto ------------------------------------------------------------------------------------------
  {
    const g = capas.pasto;
    const base = noche ? ["#2C8F44", "#237536"] : ["#3EA752", "#34803E"];
    el("rect", { x: IZQ, y: PISO, width: DER - IZQ, height: 2400 - PISO, fill: grad("pasto", [[0, oscurecer(base[0], 0.18)], [0.12, base[0]], [1, base[0]]]) }, g);
    let y = PISO, alto = 30;
    for (let i = 0; y < 2400; i++) {
      if (i % 2) el("rect", { x: IZQ, y, width: DER - IZQ, height: alto, fill: base[1], opacity: 0.55 }, g);
      y += alto; alto *= 1.2;
    }
    el("rect", { x: IZQ, y: PISO + 16, width: DER - IZQ, height: 7, fill: "#F1F1E5", opacity: 0.9 }, g);
    el("path", { d: `M${IZQ},${PISO + 170} L${DER},${PISO + 120}`, stroke: "#F1F1E5", "stroke-width": 8, opacity: 0.5 }, g);
    if (noche) {
      // el pasto sigue saturado; la luz de los reflectores cae en el centro y los bordes quedan oscuros
      el("ellipse", { cx: 540, cy: 1700, rx: 900, ry: 420, fill: radial("luzPasto", [[0, "#E8FFE0", 0.18], [1, "#E8FFE0", 0]]) }, g);
      el("rect", { x: IZQ, y: PISO, width: DER - IZQ, height: 2400 - PISO, fill: grad("vinetaPasto", [[0, "#04101E", 0.05], [0.6, "#04101E", 0], [1, "#04101E", 0.35]]) }, g);
    }
  }

  return {
    capas,
    lista,
    noche,
    piso: PISO,
    actualizar(t) { for (const f of vivos) f(t); },
  };
}

// Banca de suplentes: una fila de asientos de plástico sobre una tarima. Se dibuja en la capa de
// los personajes (así escala con ellos en el golpe de zoom) y antes que ellos (queda detrás).
//   const asientos = crearBanca(est.capas.personajes, { x: 540, pies: 1720, escala: 1, n: 5 });
//   asientos[i] = { x, pies } → donde va cada personaje sentado (pose.sentado = 1).
export function crearBanca(capa, { x = 540, pies = 1720, escala = 1, n: cant = 5, separacion = 300, color = "#2F6FD6" } = {}) {
  const g = el("g", { transform: `translate(${x},${pies}) scale(${escala})` }, capa);
  const ancho = (cant - 1) * separacion + 300;
  const claro = aclarar(color, 0.18), osc = oscurecer(color, 0.3);
  const id = `banca${++cuenta}`;
  const defs = el("defs", null, g);
  const lg = el("linearGradient", { id, x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
  el("stop", { offset: 0, "stop-color": claro }, lg);
  el("stop", { offset: 0.55, "stop-color": color }, lg);
  el("stop", { offset: 1, "stop-color": osc }, lg);
  // pared baja de atrás y tarima
  el("rect", { x: -ancho / 2 - 40, y: -330, width: ancho + 80, height: 300, fill: oscurecer(color, 0.5) }, g);
  el("rect", { x: -ancho / 2 - 40, y: -330, width: ancho + 80, height: 14, fill: oscurecer(color, 0.35) }, g);
  el("rect", { x: -ancho / 2 - 40, y: -34, width: ancho + 80, height: 44, rx: 6, fill: "#6E7A86", stroke: "#4A535C", "stroke-width": 3 }, g);
  const asientos = [];
  for (let i = 0; i < cant; i++) {
    const sx = -((cant - 1) * separacion) / 2 + i * separacion;
    const s = el("g", { transform: `translate(${sx},0)` }, g);
    // respaldo tipo butaca (redondeado), asiento con borde y pata central
    el("path", { d: "M-128,-232 V-440 Q-128,-500 -70,-500 H70 Q128,-500 128,-440 V-232 Z", fill: `url(#${id})`, stroke: osc, "stroke-width": 4 }, s);
    el("path", { d: "M-104,-300 V-430 Q-104,-474 -60,-474 H60 Q104,-474 104,-430 V-300 Z", fill: "#FFFFFF", opacity: 0.08 }, s);
    el("rect", { x: -138, y: -262, width: 276, height: 44, rx: 18, fill: claro, stroke: osc, "stroke-width": 4 }, s);
    el("rect", { x: -14, y: -218, width: 28, height: 190, fill: "#59636D", stroke: "#3E464E", "stroke-width": 3 }, s);
    asientos.push({ x: x + sx * escala, pies });
  }
  return asientos;
}
