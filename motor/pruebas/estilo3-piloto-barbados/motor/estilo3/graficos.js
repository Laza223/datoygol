// Gráficos de dato del estilo 3 (manual/animacion.md, sección 8; tiempos medidos en el desarme, sección 5).
//
//   import { crearKit } from "./motor/estilo3/graficos.js";
//   const kit = crearKit(svg, { palabras: tiempos.frases, particulas: fx });
//   kit.insignia({ palabra: "17", x: 270, y: 1320, numero: "17", etiqueta: "años" });
//   kit.panel({ palabra: "minutos", x: 270, y: 640, titulo: "MINUTOS JUGADOS", numero: "0", padre: detrasDelPersonaje });
//   alCuadro(tl, (t) => kit.actualizar(t), duracion);
//
// Cada pieza se programa con la palabra que la dispara (`palabra`, y `vez` si se repite) o con un
// tiempo (`t`). Entra en la sílaba fuerte: 0,2–0,4 s después de que la palabra empieza, nunca antes.
// El kit lleva la cuenta: nunca entran dos cosas en el mismo cuadro (si chocan, corre la segunda
// 4 cuadros y lo anota en kit.avisos). `hasta` (tiempo) la saca con un pop de 4 cuadros.
// Todo se calcula desde `t`: se puede saltar a cualquier cuadro y da siempre lo mismo.

import { hash, clamp } from "../azar.js";
import { oscurecer, aclarar } from "./color.js";
import { CORAZON, CHISPA } from "./particulas.js";

const NS = "http://www.w3.org/2000/svg";
const FPS = 30;
const n = (v) => Math.round(v * 10) / 10;
let cuenta = 0;
export const FUENTE = "Fredoka, Montserrat"; // la de los gráficos: Fredoka 700 (ver subtitulos.js); Montserrat de respaldo
const PESO = 700; // Fredoka llega hasta 700

function el(tag, attrs, padre) {
  const e = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  if (padre) padre.appendChild(e);
  return e;
}
function texto(padre, s, attrs) {
  const e = el("text", { "font-family": FUENTE, "font-weight": PESO, "text-anchor": "middle", "dominant-baseline": "central", ...attrs }, padre);
  e.textContent = s;
  return e;
}

// Curvas: valor en el cuadro f según claves [[cuadro, valor], ...], suavizado entre claves.
export function claves(f, lista) {
  if (f <= lista[0][0]) return lista[0][1];
  for (let i = 1; i < lista.length; i++) {
    const [f1, v1] = lista[i], [f0, v0] = lista[i - 1];
    if (f <= f1) { const u = (f - f0) / (f1 - f0); return v0 + (v1 - v0) * (0.5 - 0.5 * Math.cos(Math.PI * u)); }
  }
  return lista[lista.length - 1][1];
}
const mezclaColor = (a, b, k) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * k).toString(16).padStart(2, "0")).join("");
};
const normal = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ]/g, "");

export function crearKit(svg, { palabras = [], particulas = null } = {}) {
  const ids = `kit${++cuenta}`;
  const defs = el("defs", null, svg);
  const capa = el("g", { "data-kit": "" }, svg);
  const lista = palabras.flatMap ? palabras.flatMap((f) => f.palabras || [f]) : [];
  const vivos = [], reservas = [], avisos = [];

  // --- tiempos ---------------------------------------------------------------------------------------
  // Busca primero tal cual (con mayúsculas, tildes y puntuación: "Si" no es "sí"); si no, sin nada de eso.
  function palabra(txt, vez = 1) {
    let k = 0;
    for (const p of lista) if (p.texto === String(txt) && ++k === vez) return p;
    const buscada = normal(String(txt));
    k = 0;
    for (const p of lista) if (normal(p.texto) === buscada && ++k === vez) return p;
    throw new Error(`graficos: no encuentro la palabra "${txt}" (vez ${vez}) en los tiempos`);
  }
  // la sílaba fuerte: 0,2–0,4 s después del arranque (en palabras cortas, al final)
  function fuerte(txt, vez = 1) {
    const p = palabra(txt, vez);
    return p.desde + clamp(0.6 * (p.hasta - p.desde), 0.2, 0.4);
  }
  function reservar(t, quien) {
    let tt = Math.round(t * FPS) / FPS;
    for (let vuelta = 0; vuelta < 20; vuelta++) {
      const choca = reservas.find((r) => Math.abs(r - tt) < 4 / FPS - 1e-6);
      if (choca === undefined) break;
      tt = choca + 4 / FPS;
    }
    if (Math.abs(tt - t) > 1 / FPS) avisos.push(`${quien}: corrido de ${t.toFixed(2)} a ${tt.toFixed(2)} s para no entrar en el mismo cuadro que otra cosa`);
    reservas.push(tt);
    return tt;
  }
  const cuando = (op, quien) => reservar(op.t ?? fuerte(op.palabra, op.vez), quien);

  // Grupo con entrada y salida: devuelve f (cuadros desde la entrada) o null si no se ve.
  function pieza(op, padreDefecto = capa) {
    const g = el("g", null, op.padre || padreDefecto);
    g.style.display = "none";
    return g;
  }
  const salida = (t, hasta) => (hasta == null ? 1 : 1 - clamp((t - hasta) / (4 / FPS)) ** 2);
  function vivo(g, t0, hasta, fn) {
    vivos.push((t) => {
      const f = (t - t0) * FPS;
      const s = salida(t, hasta);
      if (f < 0 || s <= 0) { if (g.style.display !== "none") g.style.display = "none"; return; }
      g.style.display = "";
      fn(f, t, s);
    });
  }

  // --- piezas de dibujo comunes ------------------------------------------------------------------------
  const sombra = (() => {
    const f = el("filter", { id: `${ids}-sombra`, x: "-30%", y: "-30%", width: "160%", height: "170%" }, defs);
    el("feDropShadow", { dx: 0, dy: 8, stdDeviation: 8, "flood-color": "#000", "flood-opacity": 0.4 }, f);
    return `url(#${ids}-sombra)`;
  })();
  const halo = (() => {
    const f = el("filter", { id: `${ids}-halo`, x: "-60%", y: "-60%", width: "220%", height: "220%" }, defs);
    el("feGaussianBlur", { stdDeviation: 10 }, f);
    return `url(#${ids}-halo)`;
  })();
  const hechos = new Set();
  function degrade(id, paradas, x2 = 0, y2 = 1) {
    if (hechos.has(id)) return `url(#${ids}-${id})`;
    hechos.add(id);
    const g = el("linearGradient", { id: `${ids}-${id}`, x1: 0, y1: 0, x2, y2 }, defs);
    for (const [o, c] of paradas) el("stop", { offset: o, "stop-color": c }, g);
    return `url(#${ids}-${id})`;
  }
  const panelOscuro = (g, w, h) => {
    el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 26, fill: "#0A0A12", stroke: "#3A3D52", "stroke-width": 5, filter: sombra }, g);
    el("rect", { x: -w / 2 + 10, y: -h / 2 + 10, width: w - 20, height: h - 20, rx: 18, fill: degrade(`brilloPanel${w}`, [[0, "#1A1C2A"], [0.5, "#0C0D16"], [1, "#08080E"]]), opacity: 0.9 }, g);
  };
  function pelota(g, r) {
    el("circle", { r, fill: degrade("pelota", [[0, "#FFFFFF"], [1, "#C9CDD6"]], 0.6, 1), stroke: "#2A2C36", "stroke-width": r * 0.08 }, g);
    const pent = (cx, cy, s, rot) => `M${[0, 1, 2, 3, 4].map((i) => { const a = (rot + i * 72) * Math.PI / 180; return `${n(cx + Math.cos(a) * s)},${n(cy + Math.sin(a) * s)}`; }).join("L")}Z`;
    el("path", { d: pent(0, 0, r * 0.36, -90), fill: "#1E2028" }, g);
    for (let i = 0; i < 5; i++) {
      const a = (-90 + i * 72) * Math.PI / 180;
      el("path", { d: pent(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86, r * 0.26, -90 + i * 72 + 36), fill: "#1E2028", "clip-path": null }, g);
    }
    el("circle", { r, fill: "none", stroke: "#2A2C36", "stroke-width": r * 0.08 }, g);
    el("ellipse", { cx: -r * 0.35, cy: -r * 0.45, rx: r * 0.28, ry: r * 0.16, fill: "#FFFFFF", opacity: 0.7 }, g);
  }
  // pop genérico (0 → sobrepasa → 1) en `cuadros`
  const pop = (f, cuadros = 8, sobre = 1.25) => claves(f, [[0, 0], [cuadros * 0.62, sobre], [cuadros, 1]]);

  // --- 1. panel oscuro con número --------------------------------------------------------------------
  // Sube desde atrás del personaje y crece 60 % → 105 % → 100 % en 6 cuadros; el título aparece en 4;
  // el número se prende (de oscuro a rojo, con halo) en 6 más.
  function panel(op) {
    const t0 = cuando(op, "panel");
    const { x = 540, y = 640, w = 400, h = 250, titulo = "", numero = "0", color = "#FF4A2A", hasta } = op;
    const g = pieza(op);
    const cuerpo = el("g", null, g);
    panelOscuro(cuerpo, w, h);
    const tit = texto(cuerpo, titulo, { y: -h / 2 + 46, "font-size": 34, "letter-spacing": 1, fill: "#E8C15A" });
    const brillo = texto(cuerpo, numero, { y: 26, "font-size": 150, fill: color, filter: halo });
    const num = texto(cuerpo, numero, { y: 26, "font-size": 150, fill: color, stroke: oscurecer(color, 0.45), "stroke-width": 3 });
    vivo(g, t0, hasta, (f, t, s) => {
      const sube = (1 - claves(f, [[0, 0], [5, 1]])) * h * 0.7;
      const esc = claves(f, [[0, 0.6], [4, 1.05], [6, 1]]) * s;
      g.setAttribute("transform", `translate(${x},${n(y + sube)}) scale(${esc.toFixed(3)})`);
      tit.setAttribute("opacity", claves(f, [[3, 0], [7, 1]]).toFixed(2));
      const prende = claves(f, [[6, 0], [12, 1]]);
      num.setAttribute("fill", mezclaColor("#2A1410", color, prende));
      brillo.setAttribute("opacity", (prende * (0.85 + 0.15 * Math.sin(t * 6))).toFixed(2));
    });
    return { t: t0 };
  }

  // --- 2. insignia -------------------------------------------------------------------------------------
  // Nace en la cintura del personaje: 0 → 125 % → 100 % en 8 cuadros. `gris: true` para las de comparar.
  function insignia(op) {
    const t0 = cuando(op, "insignia");
    const { x = 540, y = 1300, lado = 170, numero = "17", etiqueta = "años", gris = false, borde = "#1E6A3A", hasta } = op;
    const g = pieza(op);
    const fondo = gris ? degrade("insGris", [[0, "#FFFFFF"], [1, "#D5DAE2"]]) : degrade("insOro", [[0, "#FFE066"], [0.5, "#FFD84A"], [1, "#F2B200"]]);
    const b = gris ? "#8A93A0" : borde, tinta = gris ? "#3A4250" : oscurecer(borde, 0.25);
    el("rect", { x: -lado / 2, y: -lado / 2, width: lado, height: lado, rx: lado * 0.18, fill: fondo, stroke: b, "stroke-width": 7, filter: sombra }, g);
    el("rect", { x: -lado / 2 + 10, y: -lado / 2 + 8, width: lado - 20, height: lado * 0.32, rx: lado * 0.12, fill: "#FFFFFF", opacity: 0.25 }, g);
    texto(g, numero, { y: -lado * 0.08, "font-size": lado * 0.52, fill: tinta });
    texto(g, etiqueta, { y: lado * 0.3, "font-size": lado * 0.17, "font-weight": PESO, fill: tinta });
    vivo(g, t0, hasta, (f, t, s) => {
      g.setAttribute("transform", `translate(${x},${y}) scale(${(pop(f, 8, 1.25) * s).toFixed(3)})`);
    });
    return { t: t0 };
  }

  // --- 3. tablero de casilleros -------------------------------------------------------------------------
  // Aparece como el panel; después una pelota por casillero vuela con estela desde abajo a la izquierda,
  // una cada ~5 cuadros (o en los tiempos de `llegadas`), y el aro se prende verde al recibirla.
  function tablero(op) {
    const t0 = cuando(op, "tablero");
    const { x = 540, y = 640, w = 860, h = 220, titulo = "", cant = 7, cada = 5 / FPS, desdeX = -90, desdeY = y + 140, hasta } = op;
    const primera = op.primera ?? t0 + 8 / FPS;
    const llegadas = op.llegadas || Array.from({ length: cant }, (_, i) => primera + i * cada);
    const g = pieza(op);
    const cuerpo = el("g", null, g);
    panelOscuro(cuerpo, w, h);
    texto(cuerpo, titulo, { y: -h / 2 + 42, "font-size": 32, fill: "#F4F2EA", "letter-spacing": 1 });
    const paso = (w - 80) / cant, r = Math.min(paso * 0.38, 46);
    const aros = [], pelotas = [];
    for (let i = 0; i < cant; i++) {
      const cx = -w / 2 + 40 + paso * (i + 0.5), cy = 28;
      const aro = el("circle", { cx, cy, r, fill: "#11131C", stroke: "#3A3D52", "stroke-width": 5 }, cuerpo);
      const luz = el("circle", { cx, cy, r: r + 6, fill: "none", stroke: "#3EE07A", "stroke-width": 8, filter: halo, opacity: 0 }, cuerpo);
      aros.push({ aro, luz, cx, cy });
    }
    // las pelotas vuelan en coordenadas de pantalla (fuera del panel, para poder venir de afuera)
    const vuelo = el("g", null, op.padre || capa);
    for (let i = 0; i < cant; i++) {
      const estela = [];
      for (let k = 4; k >= 1; k--) { const e = el("g", { opacity: 0 }, vuelo); pelota(e, r * 0.86); estela.push({ e, k }); }
      const pg = el("g", null, vuelo);
      pelota(pg, r * 0.86);
      pg.style.display = "none";
      pelotas.push({ pg, estela });
    }
    const VUELO = 6 / FPS;
    const pos = (i, u) => {
      const a = aros[i], fx = x + a.cx, fy = y + a.cy;
      const sx = desdeX, sy = desdeY;
      const e = 1 - (1 - u) ** 2;
      return [sx + (fx - sx) * e, sy + (fy - sy) * e - Math.sin(Math.PI * u) * 90, 1.3 - 0.3 * u];
    };
    // las pelotas se apagan junto con el tablero (viven fuera de su grupo)
    vivos.push((t) => {
      if (t >= t0 && salida(t, hasta) > 0) return;
      for (const P of pelotas) { if (P.pg.style.display !== "none") P.pg.style.display = "none"; P.estela.forEach((q) => q.e.setAttribute("opacity", 0)); }
    });
    vivo(g, t0, hasta, (f, t, s) => {
      const sube = (1 - claves(f, [[0, 0], [5, 1]])) * 80;
      g.setAttribute("transform", `translate(${x},${n(y + sube)}) scale(${(claves(f, [[0, 0.6], [4, 1.05], [6, 1]]) * s).toFixed(3)})`);
      for (let i = 0; i < cant; i++) {
        const tl = llegadas[i], u = (t - (tl - VUELO)) / VUELO;
        const P = pelotas[i], A = aros[i];
        const llego = clamp((t - tl) * FPS / 4);
        A.aro.setAttribute("stroke", mezclaColor("#3A3D52", "#3EE07A", llego));
        A.luz.setAttribute("opacity", (llego * 0.8).toFixed(2));
        if (u < 0) { P.pg.style.display = "none"; P.estela.forEach((q) => q.e.setAttribute("opacity", 0)); continue; }
        P.pg.style.display = "";
        const [px, py, ps] = pos(i, Math.min(1, u));
        const rebote = u >= 1 ? claves((t - tl) * FPS, [[0, 0.82], [3, 1.06], [5, 1]]) : ps;
        P.pg.setAttribute("transform", `translate(${n(px)},${n(py + (u >= 1 ? sube : 0))}) rotate(${n(Math.min(1, u) * 540)}) scale(${(rebote * (u >= 1 ? s : 1)).toFixed(3)})`);
        P.estela.forEach(({ e, k }) => {
          const uk = u - (k * 0.9) / 6;
          if (uk < 0 || u >= 1) { e.setAttribute("opacity", 0); return; }
          const [ex, ey, es] = pos(i, uk);
          e.setAttribute("opacity", (0.32 - k * 0.06).toFixed(2));
          e.setAttribute("transform", `translate(${n(ex)},${n(ey)}) scale(${(es * (1 - k * 0.08)).toFixed(3)})`);
        });
      }
    });
    return { t: t0, llegadas };
  }

  // --- 4. contador grande -------------------------------------------------------------------------------
  // Números con bisel; cada cambio salta (130 % → 100 % en 4 cuadros); el último se vuelve dorado.
  function contador(op) {
    const { x = 540, y = 680, tam = 230, hasta } = op;
    const valores = op.valores.map((v, i) => ({ ...v, t: i === 0 ? cuando({ ...op, ...v }, "contador") : v.t ?? fuerte(v.palabra, v.vez) }));
    const t0 = valores[0].t;
    const g = pieza(op);
    const azul = degrade("contAzul", [[0, "#BFE6FF"], [0.45, "#5BB8FF"], [1, "#1C5FD6"]]);
    const oro = degrade("contOro", [[0, "#FFF4B0"], [0.45, "#FFD21A"], [1, "#C98A00"]]);
    const sombraT = texto(g, "", { y: 10, "font-size": tam, fill: "#0E1A3A", opacity: 0.45 });
    const cuerpoT = texto(g, "", { "font-size": tam, fill: azul, stroke: "#0E2A6A", "stroke-width": tam * 0.035, "paint-order": "stroke" });
    const luzT = texto(g, "", { y: -tam * 0.03, "font-size": tam, fill: "none", stroke: "#FFFFFF", "stroke-width": tam * 0.012, opacity: 0.55 });
    let previo = null;
    vivo(g, t0, hasta, (f, t, s) => {
      let i = 0;
      for (let k = 0; k < valores.length; k++) if (t >= valores[k].t - 1e-6) i = k;
      const v = valores[i], ultimo = i === valores.length - 1;
      if (previo !== i) { for (const e of [sombraT, cuerpoT, luzT]) e.textContent = String(v.valor); cuerpoT.setAttribute("fill", ultimo && op.dorado !== false ? oro : azul); cuerpoT.setAttribute("stroke", ultimo && op.dorado !== false ? "#7A4E00" : "#0E2A6A"); previo = i; }
      const fc = (t - v.t) * FPS;
      const esc = i === 0 ? pop(fc, 6, 1.2) : claves(fc, [[0, 1.3], [4, 1]]);
      g.setAttribute("transform", `translate(${x},${y}) scale(${(esc * s).toFixed(3)})`);
    });
    return { t: t0, ultimo: valores[valores.length - 1].t };
  }

  // --- 5. marcador --------------------------------------------------------------------------------------
  // `cambios`: [{ fila, valor, palabra | t, vez }] → ese número salta (sale y vuelve a entrar 0 → 145 → 100 %
  // en 7 cuadros, amarillo que vuelve a blanco). Con el mismo valor, el número late (un número dicho otra vez).
  // Un número "" en `filas` arranca vacío y aparece con su primer cambio.
  function marcador(op) {
    const t0 = cuando(op, "marcador");
    const { x = 540, y = 640, titulo = "FINAL", filas = [["BARRIO", 3, "#D8392B"], ["VISITA", 2, "#1F3A93"]], hasta, cambios = [], tam = 1 } = op; // tam: escala de todo el marcador
    const w = op.w ?? 420, h = 90 + filas.length * 70;
    const g = pieza(op);
    panelOscuro(g, w, h);
    texto(g, titulo, { y: -h / 2 + 40, "font-size": 30, fill: "#E8C15A", "letter-spacing": 2 });
    const nums = filas.map(([eq, num, col], i) => {
      const fy = -h / 2 + 100 + i * 70;
      const cols = Array.isArray(col) ? col : [col];
      el("rect", { x: -w / 2 + 30, y: fy - 20, width: 40, height: 40, rx: 8, fill: cols[0], stroke: "#F4F2EA", "stroke-width": 3 }, g);
      if (cols[1]) el("rect", { x: -w / 2 + 30, y: fy - 2, width: 40, height: 22, rx: 6, fill: cols[1], stroke: "none" }, g);
      texto(g, eq, { x: -w / 2 + 90, y: fy, "font-size": 36, fill: "#F4F2EA", "text-anchor": "start" });
      const gn = el("g", { transform: `translate(${w / 2 - 50},${fy})` }, g);
      const tx = texto(gn, String(num), { "font-size": 50, fill: "#FFFFFF" });
      return { gn, tx, fy, hist: [[-Infinity, String(num)]] };
    });
    const cs = cambios.map((c) => ({ ...c, t: reservar(c.t ?? fuerte(c.palabra, c.vez), `marcador ${c.valor}`) })).sort((a, b) => a.t - b.t);
    for (const c of cs) nums[c.fila].hist.push([c.t, String(c.valor)]);
    vivo(g, t0, hasta, (f, t, s) => {
      g.setAttribute("transform", `translate(${x},${y}) scale(${(pop(f, 6, 1.1) * s * tam).toFixed(3)})`);
      for (const nm of nums) {
        let actual = nm.hist[0];
        for (const hh of nm.hist) if (t >= hh[0]) actual = hh;
        if (nm.tx.textContent !== actual[1]) nm.tx.textContent = actual[1];
        const fc = (t - actual[0]) * FPS;
        const esc = Number.isFinite(fc) ? pop(fc, 7, 1.45) : 1;
        const am = Number.isFinite(fc) ? clamp(1 - (fc - 4) / 10) : 0;
        nm.gn.setAttribute("transform", `translate(${w / 2 - 50},${nm.fy}) scale(${esc.toFixed(3)})`);
        nm.tx.setAttribute("fill", mezclaColor("#FFFFFF", "#FFD21A", am));
      }
    });
    return { t: t0, cambios: cs.map((c) => c.t) };
  }

  // --- 6. botones SÍ / NO ------------------------------------------------------------------------------
  // El primero crece con rebote; el segundo, 8 cuadros después (o con su propia palabra, si es más tarde).
  function botones(op) {
    const tSi = cuando(op, "botón SÍ");
    const tNo = reservar(Math.max(tSi + 8 / FPS, op.no?.palabra ? fuerte(op.no.palabra, op.no.vez) : 0), "botón NO");
    const piezas = [[op.si, "SÍ", ["#3BC46A", "#1E9A4A"], tSi], [op.no, "NO", ["#F0604F", "#C8322B"], tNo]];
    for (const [p, txt, [c1, c2], t0] of piezas) {
      const g = pieza(op);
      const w = p.w ?? 200, h = p.h ?? 96;
      el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2, fill: degrade(`boton${txt}`, [[0, c1], [1, c2]]), stroke: "#FFFFFF", "stroke-width": 7, filter: sombra }, g);
      el("rect", { x: -w / 2 + 16, y: -h / 2 + 10, width: w - 32, height: h * 0.3, rx: h * 0.15, fill: "#FFFFFF", opacity: 0.22 }, g);
      texto(g, txt, { y: 3, "font-size": h * 0.52, fill: "#FFFFFF", stroke: oscurecer(c2, 0.3), "stroke-width": 2 });
      vivo(g, t0, op.hasta, (f, t, s) => g.setAttribute("transform", `translate(${p.x},${p.y}) scale(${(pop(f, 7, 1.22) * s).toFixed(3)})`));
    }
    return { t: tSi, tNo };
  }

  // --- 7. burbujas de comentario -----------------------------------------------------------------------
  // Píldoras blancas con un avatar de color; una cada ~8 cuadros, en lugares alternados.
  function burbujas(op) {
    const t0 = cuando(op, "burbujas");
    const cada = op.cada ?? 8 / FPS;
    op.lista.forEach((b, i) => {
      const tb = i === 0 ? t0 : reservar(t0 + i * cada, "burbuja");
      const g = pieza(op);
      const fs = b.tam ?? 40, w = 100 + b.texto.length * fs * 0.62, h = fs * 1.9;
      el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2, fill: "#FFFFFF", stroke: "#D6DAE2", "stroke-width": 3, filter: sombra }, g);
      const ax = -w / 2 + h / 2;
      el("circle", { cx: ax, cy: 0, r: h * 0.36, fill: b.color ?? "#2F6FD6" }, g);
      el("circle", { cx: ax, cy: -h * 0.1, r: h * 0.12, fill: "#FFFFFF" }, g);
      el("path", { d: `M${n(ax - h * 0.2)},${n(h * 0.24)} Q${n(ax)},${n(-h * 0.02)} ${n(ax + h * 0.2)},${n(h * 0.24)}Z`, fill: "#FFFFFF" }, g);
      texto(g, b.texto, { x: ax + h * 0.5, y: 2, "font-size": fs, "font-weight": PESO, fill: "#1E2230", "text-anchor": "start" });
      vivo(g, tb, op.hasta, (f, t, s) => g.setAttribute("transform", `translate(${b.x},${b.y}) scale(${(pop(f, 7, 1.12) * s).toFixed(3)})`));
    });
    return { t: t0 };
  }

  // --- 8. corazón del like ------------------------------------------------------------------------------
  // Espera blanco con el corazón gris; con la palabra se pone rojo, el botón blanco se va en 3 cuadros y
  // el corazón queda grande (como en la referencia: ~2 veces el botón) y suelta 12–15 corazoncitos en 0,3–0,5 s.
  function corazon(op) {
    const tLike = cuando(op, "corazón");
    const { x = 540, y = 1240, r = 70, hasta } = op;
    const tAparece = op.aparece ?? tLike - 1.3;
    const g = pieza(op);
    const boton = el("circle", { r, fill: "#FFFFFF", stroke: "#D6DAE2", "stroke-width": 4, filter: sombra }, g);
    const cor = el("path", { d: CORAZON, fill: "#B8BEC9", stroke: "#FFFFFF", "stroke-width": 0 }, g);
    vivo(g, tAparece, hasta, (f, t, s) => {
      const fl = (t - tLike) * FPS;
      const rojo = clamp(fl / 2);
      cor.setAttribute("fill", mezclaColor("#B8BEC9", "#F0304F", rojo));
      const esc = fl < 0 ? 1 : claves(fl, [[0, 1], [2, 1.4], [5, 2.9], [9, 2.3]]);
      cor.setAttribute("transform", `scale(${(r * 0.13 * esc).toFixed(3)})`);
      cor.setAttribute("stroke-width", fl > 2 ? 0.35 : 0);
      const b = 1 - clamp((fl - 1) / 3);
      boton.setAttribute("opacity", b.toFixed(2));
      boton.setAttribute("transform", `scale(${(0.6 + 0.4 * b).toFixed(3)})`);
      g.setAttribute("transform", `translate(${x},${y}) scale(${(pop(f, 6, 1.12) * s).toFixed(3)})`);
    });
    if (particulas) particulas.emitir("corazoncitos", { t: tLike + 2 / FPS, x, y, n: 15 });
    return { t: tLike };
  }

  // --- 9. flechas y luz -----------------------------------------------------------------------------------
  function flechas(op) {
    const t0 = cuando(op, "flechas");
    const { x = 540, y = 1200, hasta } = op;
    const g = pieza(op);
    const luzG = el("radialGradient", { id: `${ids}-luz${t0}` }, defs);
    el("stop", { offset: 0, "stop-color": "#FFF6C8", "stop-opacity": 0.9 }, luzG);
    el("stop", { offset: 1, "stop-color": "#FFF6C8", "stop-opacity": 0 }, luzG);
    el("ellipse", { rx: 170, ry: 60, fill: `url(#${ids}-luz${t0})` }, g);
    const fl = [];
    for (const dx of [-110, 0, 110]) {
      const a = el("g", null, g);
      el("path", { d: "M-22,-110 H22 V-60 H46 L0,-10 L-46,-60 H-22Z", fill: "#FFD21A", stroke: "#8A6A00", "stroke-width": 5, "stroke-linejoin": "round" }, a);
      fl.push({ a, dx });
    }
    vivo(g, t0, hasta, (f, t, s) => {
      g.setAttribute("transform", `translate(${x},${y}) scale(${(pop(f, 6, 1.15) * s).toFixed(3)})`);
      fl.forEach(({ a, dx }, i) => a.setAttribute("transform", `translate(${dx},${n(-Math.abs(Math.sin(t * 6 + i * 0.9)) * 26 - (dx ? 20 : 40))}) rotate(${dx ? -dx * 0.15 : 0})`));
    });
    return { t: t0 };
  }

  // --- 10. cartel de LED ----------------------------------------------------------------------------------
  // Tablero de puntitos con texto de luces; sube como el panel.
  function led(op) {
    const t0 = cuando(op, "cartel LED");
    const { x = 540, y = 640, w = 520, h = 200, lineas = [{ texto: "¡ENTRA!", color: "#FF5A3A" }], hasta } = op;
    const g = pieza(op);
    const cuerpo = el("g", null, g);
    panelOscuro(cuerpo, w, h);
    const pat = el("pattern", { id: `${ids}-led${t0}`, width: 8, height: 8, patternUnits: "userSpaceOnUse" }, defs);
    el("circle", { cx: 4, cy: 4, r: 1.6, fill: "#2A2D3E" }, pat);
    el("rect", { x: -w / 2 + 14, y: -h / 2 + 14, width: w - 28, height: h - 28, rx: 12, fill: `url(#${ids}-led${t0})` }, cuerpo);
    const alto = (h - 40) / lineas.length;
    const txts = lineas.map((l, i) => {
      const yy = -h / 2 + 20 + alto * (i + 0.5);
      texto(cuerpo, l.texto, { y: yy, "font-size": alto * 0.7, fill: l.color, filter: halo, opacity: 0.8 });
      return texto(cuerpo, l.texto, { y: yy, "font-size": alto * 0.7, fill: l.color, "letter-spacing": 4 });
    });
    vivo(g, t0, hasta, (f, t, s) => {
      const sube = (1 - claves(f, [[0, 0], [5, 1]])) * h * 0.7;
      g.setAttribute("transform", `translate(${x},${n(y + sube)}) scale(${(claves(f, [[0, 0.6], [4, 1.05], [6, 1]]) * s).toFixed(3)})`);
      txts.forEach((e, i) => e.setAttribute("opacity", (claves(f, [[4 + i * 3, 0], [8 + i * 3, 1]]) * (0.9 + 0.1 * Math.sin(t * 20 + i))).toFixed(2)));
    });
    return { t: t0 };
  }

  // --- 11. sello DATO ✓ (nuestro) -------------------------------------------------------------------------
  // Baja de 180 % a 96 % en 3 cuadros (el golpe) y se sacude 2 cuadros; con `sacudir` sacude también otro
  // elemento (por ejemplo la escena entera).
  function sello(op) {
    const t0 = cuando(op, "sello DATO");
    const { x = 540, y = 700, giro = -9, color = "#C8322B", textoSello = "DATO", hasta, sacudir, tilde = true } = op;
    const g = pieza(op);
    const cuerpo = el("g", null, g);
    const w = op.ancho ?? 400, h = 150;
    el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 22, fill: "#FFF8EC", opacity: 0.9 }, cuerpo);
    el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 22, fill: "none", stroke: color, "stroke-width": 10 }, cuerpo);
    el("rect", { x: -w / 2 + 14, y: -h / 2 + 14, width: w - 28, height: h - 28, rx: 14, fill: "none", stroke: color, "stroke-width": 4 }, cuerpo);
    if (tilde) {
      texto(cuerpo, textoSello, { x: -62, y: 6, "font-size": 88, fill: color, "letter-spacing": 4 });
      el("path", { d: "M112,4 L138,32 L180,-26", fill: "none", stroke: color, "stroke-width": 20, "stroke-linecap": "round", "stroke-linejoin": "round" }, cuerpo);
    } else {
      // sin tilde: el texto solo, del tamaño que entre (Fredoka 700 mide ~0,62 em por letra en mayúsculas)
      texto(cuerpo, textoSello, { y: 6, "font-size": Math.min(88, (w - 70) / (textoSello.length * 0.66)), fill: color, "letter-spacing": 3 });
    }
    // tinta gastada: unos huecos claros
    for (let i = 0; i < 16; i++) el("circle", { cx: n((hash(i, 71) - 0.5) * w * 0.9), cy: n((hash(i, 72) - 0.5) * h * 0.8), r: n(2 + 5 * hash(i, 73)), fill: "#FFF8EC", opacity: 0.55 }, cuerpo);
    const SAC = [[0, 0], [9, -6], [-7, 5], [0, 0]];
    vivo(g, t0, hasta, (f, t, s) => {
      const esc = f < 3 ? 1.8 - (0.84 * f) / 3 : claves(f, [[3, 0.96], [6, 1]]);
      const [sx, sy] = f >= 3 && f < 5 ? SAC[Math.floor(f - 2)] : [0, 0];
      g.setAttribute("transform", `translate(${x + sx},${y + sy}) rotate(${giro}) scale(${(esc * s).toFixed(3)})`);
      g.setAttribute("opacity", clamp(f / 2).toFixed(2));
    });
    if (sacudir) {
      vivos.push((t) => {
        const f = (t - t0) * FPS;
        const [sx, sy] = f >= 3 && f < 5 ? SAC[Math.floor(f - 2)] : [0, 0];
        sacudir.setAttribute("transform", sx || sy ? `translate(${sx * 0.6},${sy * 0.6})` : "");
      });
    }
    return { t: t0 };
  }

  // --- 12. objeto literal que cae -------------------------------------------------------------------------
  // Cae girando (gravedad) y toca en `t` (el final de su palabra: "toca el piso al terminarla"), se aplasta
  // 2 cuadros, rebota 2 veces y queda balanceándose. `dibujo`: "ladrillo", "lata", "botin" o una función (g) => {}.
  function cae(op) {
    const p = op.palabra ? palabra(op.palabra, op.vez) : null;
    const toca = reservar(op.t ?? p.hasta, "objeto que cae");
    const { x = 540, y = 1300, desdeX = x + 260, desdeY = -200, caida = 7 / FPS, giro = 300, tam = 1, hasta } = op;
    const g = pieza(op);
    const obj = el("g", null, g);
    const dib = typeof op.dibujo === "function" ? op.dibujo : DIBUJOS[op.dibujo || "ladrillo"];
    dib(obj, { degrade, el });
    const destello = el("path", { d: CHISPA, fill: "#FFFFFF", opacity: 0 }, g);
    const t0 = toca - caida;
    const R1 = 9 / FPS, R2 = 6 / FPS, H1 = 70 * tam, H2 = 22 * tam;
    vivo(g, t0, hasta, (f, t, s) => {
      let px, py, rot, sx = 1, sy = 1;
      const dt = t - toca;
      if (dt < 0) {
        const u = (t - t0) / caida;
        px = desdeX + (x - desdeX) * u;
        py = desdeY + (y - desdeY) * u * u; // gravedad: arranca lento y llega rápido
        rot = giro * (1 - u);
      } else {
        px = x; rot = 0;
        if (dt < R1) { const u = dt / R1; py = y - 4 * H1 * u * (1 - u); rot = -8 * Math.sin(Math.PI * u); }
        else if (dt < R1 + R2) { const u = (dt - R1) / R2; py = y - 4 * H2 * u * (1 - u); rot = 4 * Math.sin(Math.PI * u); }
        else { py = y; const d2 = dt - R1 - R2; rot = (3 + 7 * Math.exp(-2.2 * d2)) * Math.sin(d2 * 5.2); }
        const golpe = dt * FPS;
        if (golpe < 2 || (dt >= R1 && dt < R1 + 1 / FPS)) { sx = 1.14; sy = 0.84; }
      }
      g.setAttribute("transform", `translate(${n(px)},${n(py)}) scale(${s.toFixed(3)})`);
      obj.setAttribute("transform", `rotate(${n(rot)}) scale(${n(sx * tam * 100) / 100},${n(sy * tam * 100) / 100})`);
      const dd = (t - toca - R1 - R2) * FPS; // brillo que pasa al asentarse
      destello.setAttribute("opacity", dd > 0 && dd < 8 ? Math.sin((Math.PI * dd) / 8).toFixed(2) : 0);
      destello.setAttribute("transform", `translate(${n(-40 * tam)},${n(-30 * tam)}) scale(${(2 * tam * Math.sin((Math.PI * clamp(dd / 8)))).toFixed(2)})`);
    });
    return { t: toca, t0 };
  }

  return {
    el: capa, avisos, palabra, fuerte, reservar,
    panel, insignia, tablero, contador, marcador, botones, burbujas, corazon, flechas, led, sello, cae,
    actualizar(t) { for (const f of vivos) f(t); },
  };
}

// Dibujos de objetos literales (centrados en 0,0; apoyan en y ≈ +alto/2).
export const DIBUJOS = {
  ladrillo(g, { degrade, el }) {
    const w = 150, h = 70;
    el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 8, fill: degrade("ladrillo", [[0, "#D4663C"], [1, "#9C3E22"]]), stroke: "#5E2412", "stroke-width": 5 }, g);
    el("rect", { x: -w / 2 + 8, y: -h / 2 + 6, width: w - 16, height: 10, rx: 5, fill: "#FFFFFF", opacity: 0.22 }, g);
    for (const [cx, cy] of [[-40, 8], [0, 8], [40, 8]]) el("rect", { x: cx - 12, y: cy - 9, width: 24, height: 18, rx: 6, fill: "#6E2A16", opacity: 0.85 }, g);
    // cara: ojitos y sonrisa de costado (como las marionetas, contorno fino)
    for (const ex of [-26, 26]) { el("ellipse", { cx: ex, cy: -12, rx: 9, ry: 10, fill: "#FFFFFF", stroke: "#5E2412", "stroke-width": 2.5 }, g); el("circle", { cx: ex + 2, cy: -10, r: 4.5, fill: "#1E1410" }, g); }
    el("path", { d: "M-18,10 Q0,26 20,8", fill: "none", stroke: "#3A1408", "stroke-width": 4, "stroke-linecap": "round" }, g);
  },
  lata(g, { degrade, el }) {
    const w = 90, h = 130;
    el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 12, fill: degrade("lata", [[0, "#E9EDF2"], [0.5, "#B9C1CC"], [1, "#7D8794"]], 1, 0), stroke: "#4C5560", "stroke-width": 5 }, g);
    el("rect", { x: -w / 2, y: -h / 4, width: w, height: h / 2, fill: "#D8392B", stroke: "#7A1C14", "stroke-width": 4 }, g);
    for (const ex of [-18, 18]) el("circle", { cx: ex, cy: -6, r: 6, fill: "#1E1410" }, g);
    el("path", { d: "M-16,12 Q0,24 16,12", fill: "none", stroke: "#1E1410", "stroke-width": 4, "stroke-linecap": "round" }, g);
  },
  botin(g, { degrade, el }) {
    el("path", { d: "M-80,-40 L-20,-40 L-10,0 L60,10 Q90,16 88,36 L-80,36 Z", fill: degrade("botin", [[0, "#3A3D48"], [1, "#16181E"]]), stroke: "#0A0B0E", "stroke-width": 5, "stroke-linejoin": "round" }, g);
    el("path", { d: "M-24,-20 L10,-6 M-24,-6 L20,4", stroke: "#F4F2EA", "stroke-width": 4 }, g);
    for (const cx of [-60, -30, 10, 50]) el("rect", { x: cx - 6, y: 36, width: 12, height: 12, rx: 3, fill: "#9AA0AA" }, g);
  },
};
