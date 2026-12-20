// DIBUJOS: la utilería de los videos, pintada por código en un canvas (sin bajar nada de internet).
// Cada dibujo es una función pura `(x, e, t, temblor)` que pinta en unidades lógicas propias (la medida
// `W x H` de su ficha). Contorno negro grueso, dos tonos y un brillo, como los personajes.
// Se usan a través de `motor/utileria.js` (crearUtileria), que los pega en el mundo 3D como cartones.
//
//   FICHAS.copa      copa genérica: e.tipo "sud" (plateada, cintas azul y oro), "cla" (plateada, blanca y roja),
//                    "lib" (dorada, grande); e.texto en la plaqueta; e.telarana 0..1
//   FICHAS.poste / viga / platillo   la balanza (se arma en utileria.crearBalanza)
//   FICHAS.podio     tres escalones 1-2-3        FICHAS.pedestal   columna para una o dos copas
//   FICHAS.marcador  tablero de lamparitas: e.izq, e.der, e.gi, e.gd, e.extra, e.apaga (0..1 el número de la derecha)
//   FICHAS.mesa      mesa de conferencia con dos micrófonos (e.mic: salto del micrófono; e.tumba: se cae el de la izquierda)
//   FICHAS.fondoPrensa  telón de conferencia sin marcas
//   FICHAS.globos, ecografia (e.guino), botella, cheque, cajon, retrato, vela, alambrado (e.paso), almanaque (e.telarana),
//   FICHAS.arana, arbol (e.curita), auto (e.chocado, e.rueda), marcas (de frenada)
//
// Nada de escudos ni logos: los equipos se reconocen por los colores.

import { hash, ruido1 } from "../azar.js";

export const LINEA = "#121014";
const FUENTE = '"Archivo Black", Montserrat, sans-serif';

export function oscurecer(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `rgb(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)})`;
}
function rc(x, relleno, g = 10) {
  x.fillStyle = relleno;
  x.fill();
  x.lineJoin = "round";
  x.lineWidth = g;
  x.strokeStyle = LINEA;
  x.stroke();
}
function poli(x, pts, tb = null, s = 0) {
  x.beginPath();
  pts.forEach(([a, b], i) => {
    const px = a + (tb ? tb(i, s) : 0), py = b + (tb ? tb(i, s + 1) : 0);
    if (i) x.lineTo(px, py); else x.moveTo(px, py);
  });
  x.closePath();
}
function ovalo(x, cx, cy, rx, ry, rot = 0) {
  x.beginPath();
  x.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), rot, 0, Math.PI * 2);
}
function rrect(x, x0, y0, w, h, r) {
  x.beginPath();
  x.roundRect(x0, y0, w, h, r);
}
function texto(x, s, cx, cy, px, color, { borde = 0, colorBorde = LINEA, max = 0, peso = 900 } = {}) {
  x.font = `${peso} ${px}px ${FUENTE}`;
  x.textAlign = "center";
  x.textBaseline = "middle";
  if (borde) { x.lineWidth = borde; x.strokeStyle = colorBorde; x.lineJoin = "round"; max ? x.strokeText(s, cx, cy, max) : x.strokeText(s, cx, cy); }
  x.fillStyle = color;
  max ? x.fillText(s, cx, cy, max) : x.fillText(s, cx, cy);
}
// brillo: franja blanca translúcida recortada a la última forma
function brillo(x, x0, y0, w, h, a = 0.35, rot = -0.25) {
  x.save();
  x.clip();
  x.fillStyle = `rgba(255,255,255,${a})`;
  x.translate(x0 + w / 2, y0 + h / 2);
  x.rotate(rot);
  x.fillRect(-w / 2, -h / 2, w, h);
  x.restore();
}
function sombraLado(x, x0, y0, w, h, a = 0.18) {
  x.save();
  x.clip();
  x.fillStyle = `rgba(40,10,50,${a})`;
  x.fillRect(x0, y0, w, h);
  x.restore();
}

// ---------- copa ----------
const COPAS = {
  sud: { metal: "#dfe3ec", sombra: "#9ea6ba", cintas: ["#1b3fa8", "#ffd21a"], base: "#2a1d18", placa: "#e9c25a", texto: "SUDAMERICANA" },
  cla: { metal: "#e6e8ee", sombra: "#a3a8b8", cintas: ["#f4f4f4", "#d8262b"], base: "#2a1d18", placa: "#e9c25a", texto: "CLAUSURA" },
  lib: { metal: "#f6c63c", sombra: "#c48418", cintas: null, base: "#3a1f12", placa: "#fff1c4", texto: "LIBERTADORES" },
};
function copa(x, e, t, tb) {
  const c = COPAS[e.tipo || "sud"];
  const lib = e.tipo === "lib";
  // cintas (detrás de las asas)
  if (c.cintas) {
    for (const lado of [-1, 1]) {
      c.cintas.forEach((col, i) => {
        const x0 = 200 + lado * (128 + i * 26);
        const ond = Math.sin(t * 7 + i + lado) * 10;
        poli(x, [[x0 - 14, 230], [x0 + 14, 230], [x0 + 22 + ond, 360], [x0 + 6 + ond * 1.4, 470], [x0 + 22 + ond * 1.4, 520], [x0 - 8 + ond, 500], [x0 - 22 + ond, 360]], tb, 40 + i + lado * 5);
        rc(x, col, 7);
      });
    }
  }
  // asas
  x.lineCap = "round";
  for (const lado of [-1, 1]) {
    x.beginPath();
    x.moveTo(200 + lado * 120, 150);
    x.bezierCurveTo(200 + lado * 210, 140, 200 + lado * 215, 290, 200 + lado * 70, 310);
    x.lineWidth = 34; x.strokeStyle = LINEA; x.stroke();
    x.lineWidth = 18; x.strokeStyle = c.metal; x.stroke();
  }
  // base de dos escalones con plaqueta
  rrect(x, 76, 520, 248, 78, 8); rc(x, c.base, 10);
  rrect(x, 112, 474, 176, 54, 8); rc(x, oscurecer(c.base.replace("#", "#"), 1.35), 10);
  rrect(x, 92, 536, 216, 44, 6); rc(x, c.placa, 6);
  texto(x, e.texto ?? c.texto, 200, 559, 30, LINEA, { max: 196 });
  // pie
  poli(x, [[176, 474], [224, 474], [214, 392], [232, 366], [168, 366], [186, 392]], tb, 10);
  rc(x, c.metal, 10);
  poli(x, [[176, 474], [224, 474], [214, 392], [232, 366], [168, 366], [186, 392]], tb, 10);
  sombraLado(x, 205, 360, 40, 120, 0.25);
  // cuenco
  const ancho = lib ? 150 : 135;
  x.beginPath();
  x.moveTo(200 - ancho, 110 + tb(1, 20));
  x.lineTo(200 + ancho, 110 + tb(2, 20));
  x.bezierCurveTo(200 + ancho, 250, 245, 330, 222, 368);
  x.lineTo(178, 368);
  x.bezierCurveTo(155, 330, 200 - ancho, 250, 200 - ancho, 110 + tb(1, 20));
  x.closePath();
  rc(x, c.metal, 11);
  const cuenco = () => {
    x.beginPath();
    x.moveTo(200 - ancho, 110); x.lineTo(200 + ancho, 110);
    x.bezierCurveTo(200 + ancho, 250, 245, 330, 222, 368); x.lineTo(178, 368);
    x.bezierCurveTo(155, 330, 200 - ancho, 250, 200 - ancho, 110); x.closePath();
  };
  cuenco(); sombraLado(x, 230, 100, 200, 300, 0.22);
  cuenco(); brillo(x, 95, 120, 34, 260, 0.6, -0.12);
  // franja decorativa del cuenco
  x.save(); cuenco(); x.clip();
  x.fillStyle = c.sombra; x.fillRect(40, 196, 320, 22);
  if (lib) { for (let i = 0; i < 5; i++) { x.fillStyle = "#fff4c2"; x.beginPath(); x.arc(110 + i * 45, 270, 9, 0, Math.PI * 2); x.fill(); } }
  x.restore();
  // borde de arriba
  ovalo(x, 200, 110, ancho + 6, 20); rc(x, oscurecer(c.metal.replace("#", "#"), 0.92), 10);
  ovalo(x, 200, 112, ancho - 14, 10); x.fillStyle = c.sombra; x.fill();
  if (lib) {
    // la Libertadores lleva una figura arriba: una pelota sobre un pedestalito
    poli(x, [[184, 96], [216, 96], [210, 60], [190, 60]]); rc(x, c.metal, 8);
    ovalo(x, 200, 30, 34, 34); rc(x, c.metal, 9);
    x.strokeStyle = c.sombra; x.lineWidth = 5; x.beginPath(); x.moveTo(176, 22); x.quadraticCurveTo(200, 46, 226, 20); x.stroke();
  }
  // telarañas (el polvo de los años)
  if (e.telarana) {
    const k = e.telarana;
    x.save();
    x.globalAlpha = Math.min(1, k * 1.4);
    x.strokeStyle = "rgba(245,245,250,0.95)";
    x.lineWidth = 3;
    for (const [ax, ay, dir] of [[70, 110, 1], [330, 110, -1], [118, 474, 1]]) {
      const R = 120 * k;
      for (let i = 0; i <= 5; i++) {
        const a = (i / 5) * (Math.PI / 2);
        x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + dir * Math.cos(a) * R, ay + Math.sin(a) * R * (ay > 300 ? -1 : 1)); x.stroke();
      }
      for (let r = 0.3; r <= 1; r += 0.23) {
        x.beginPath();
        for (let i = 0; i <= 5; i++) {
          const a = (i / 5) * (Math.PI / 2);
          const px = ax + dir * Math.cos(a) * R * r, py = ay + Math.sin(a) * R * r * (ay > 300 ? -1 : 1);
          i ? x.lineTo(px, py) : x.moveTo(px, py);
        }
        x.stroke();
      }
    }
    x.restore();
  }
}

// ---------- balanza ----------
const BRONCE = "#e3a93c", BRONCE_S = "#a86d1c";
function poste(x, e, t, tb) {
  // base escalonada
  rrect(x, 30, 1010, 300, 86, 12); rc(x, "#5b2f4f", 11);
  rrect(x, 70, 960, 220, 60, 10); rc(x, "#7a3f67", 10);
  // columna
  poli(x, [[150, 960], [210, 960], [200, 170], [160, 170]], tb, 3); rc(x, BRONCE, 11);
  poli(x, [[150, 960], [210, 960], [200, 170], [160, 170]], tb, 3); sombraLado(x, 186, 160, 40, 820, 0.25);
  poli(x, [[150, 960], [210, 960], [200, 170], [160, 170]], tb, 3); brillo(x, 156, 170, 12, 800, 0.45, 0);
  for (const y of [300, 620, 900]) { rrect(x, 136, y, 88, 26, 10); rc(x, BRONCE, 8); }
  // perilla donde gira la viga
  ovalo(x, 180, 120, 52, 52); rc(x, BRONCE, 11);
  ovalo(x, 168, 106, 16, 14); x.fillStyle = "rgba(255,255,255,0.6)"; x.fill();
}
function viga(x, e, t, tb) {
  poli(x, [[60, 54], [600, 40], [1140, 54], [1140, 86], [600, 100], [60, 86]], tb, 5);
  rc(x, BRONCE, 11);
  poli(x, [[60, 54], [600, 40], [1140, 54], [1140, 86], [600, 100], [60, 86]], tb, 5);
  brillo(x, 60, 44, 1080, 14, 0.4, 0);
  for (const cx of [60, 1140]) { ovalo(x, cx, 70, 34, 34); rc(x, BRONCE, 10); ovalo(x, cx, 70, 12, 12); x.fillStyle = LINEA; x.fill(); }
  // flecha del fiel
  poli(x, [[586, 40], [614, 40], [600, -2]]); rc(x, BRONCE, 8);
}
function platillo(x, e, t, tb) {
  // gancho y cadenas
  ovalo(x, 280, 30, 24, 24); x.lineWidth = 16; x.strokeStyle = LINEA; x.stroke(); x.lineWidth = 8; x.strokeStyle = BRONCE; x.stroke();
  for (const px of [40, 280, 520]) {
    x.beginPath(); x.moveTo(280, 52); x.lineTo(px, 560);
    x.lineWidth = 14; x.strokeStyle = LINEA; x.stroke();
    x.setLineDash([22, 12]); x.lineWidth = 7; x.strokeStyle = "#f0c76a"; x.stroke(); x.setLineDash([]);
  }
  // plato
  x.beginPath();
  x.moveTo(14, 562); x.lineTo(546, 562);
  x.quadraticCurveTo(520, 634, 280, 636);
  x.quadraticCurveTo(40, 634, 14, 562);
  x.closePath();
  rc(x, BRONCE, 11);
  x.beginPath(); x.moveTo(14, 562); x.lineTo(546, 562); x.quadraticCurveTo(520, 634, 280, 636); x.quadraticCurveTo(40, 634, 14, 562); x.closePath();
  sombraLado(x, 0, 596, 560, 50, 0.25);
  ovalo(x, 280, 562, 268, 16); rc(x, "#f2c766", 9);
}

// ---------- podio y pedestal ----------
function podio(x, e, t, tb) {
  const bloques = [
    { n: "2", x0: 30, y0: 300, x1: 510, col: "#d9dde6" },
    { n: "3", x0: 990, y0: 400, x1: 1470, col: "#e2a26a" },
    { n: "1", x0: 500, y0: 130, x1: 1000, col: "#f6c63c" },
  ];
  for (const b of bloques) {
    poli(x, [[b.x0, b.y0], [b.x1, b.y0], [b.x1, 610], [b.x0, 610]], tb, b.x0);
    rc(x, "#f3ead8", 12);
    poli(x, [[b.x0, b.y0], [b.x1, b.y0], [b.x1, 610], [b.x0, 610]], tb, b.x0);
    sombraLado(x, b.x1 - 90, b.y0, 90, 620, 0.16);
    rrect(x, b.x0, b.y0, b.x1 - b.x0, 46, 6); rc(x, b.col, 10);
    texto(x, b.n, (b.x0 + b.x1) / 2, (b.y0 + 46 + 610) / 2 + 10, 190, b.col, { borde: 18 });
  }
}
function pedestal(x, e, t, tb) {
  rrect(x, 30, 40, 440, 56, 10); rc(x, "#7a2034", 11);
  poli(x, [[110, 96], [390, 96], [360, 470], [140, 470]], tb, 2); rc(x, "#f3ead8", 11);
  poli(x, [[110, 96], [390, 96], [360, 470], [140, 470]], tb, 2); sombraLado(x, 300, 90, 100, 400, 0.2);
  rrect(x, 70, 470, 360, 80, 10); rc(x, "#5b2f4f", 11);
}

// ---------- marcador de lamparitas ----------
const cacheLetras = new Map();
function grilla(s, filas) {
  const clave = s + "|" + filas;
  if (cacheLetras.has(clave)) return cacheLetras.get(clave);
  const c = document.createElement("canvas");
  const px = Math.round(filas * 1.3);
  const x = c.getContext("2d");
  x.font = `900 ${px}px ${FUENTE}`;
  const w = Math.ceil(x.measureText(s).width) + 2;
  c.width = w; c.height = filas + 2;
  x.font = `900 ${px}px ${FUENTE}`;
  x.textBaseline = "middle";
  x.fillStyle = "#fff";
  x.fillText(s, 1, (filas + 2) / 2 + 1);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  const puntos = [];
  for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (d[(j * c.width + i) * 4 + 3] > 110) puntos.push([i, j]);
  const r = { puntos, w: c.width, h: c.height };
  cacheLetras.set(clave, r);
  return r;
}
function lamparitas(x, s, cx, cy, alto, { filas = 9, on = "#ffd84a", apaga = 0, sal = 0, maxAncho = 0 } = {}) {
  const g = grilla(String(s), filas);
  let paso = alto / g.h;
  if (maxAncho && g.w * paso > maxAncho) paso = maxAncho / g.w;
  const x0 = cx - (g.w * paso) / 2, y0 = cy - (g.h * paso) / 2;
  g.puntos.forEach(([i, j], n) => {
    const px = x0 + (i + 0.5) * paso, py = y0 + (j + 0.5) * paso;
    const apagada = apaga > 0 && hash(n, sal + 77) < apaga;
    if (!apagada) {
      x.fillStyle = on.length === 7 ? on + "55" : on;
      x.beginPath(); x.arc(px, py, paso * 0.62, 0, Math.PI * 2); x.fill();
    }
    x.fillStyle = apagada ? "#3a3340" : on;
    x.beginPath(); x.arc(px, py, paso * 0.36, 0, Math.PI * 2); x.fill();
  });
}
function marcador(x, e, t, tb) {
  // patas
  for (const px of [300, 900]) { rrect(x, px - 26, 600, 52, 400, 8); rc(x, "#4a3f5c", 10); }
  // tablero
  rrect(x, 30, 30, 1140, 640, 26); rc(x, "#3d3350", 14);
  rrect(x, 66, 66, 1068, 568, 16); rc(x, "#15121b", 8);
  // lamparitas apagadas de fondo (la grilla)
  x.fillStyle = "#2a2433";
  for (let j = 0; j < 22; j++) for (let i = 0; i < 42; i++) { x.beginPath(); x.arc(92 + i * 25, 92 + j * 25, 5, 0, Math.PI * 2); x.fill(); }
  lamparitas(x, e.izq ?? "LOCAL", 330, 165, 92, { filas: 9, maxAncho: 430, on: "#fff3c4" });
  lamparitas(x, e.der ?? "VISITA", 870, 165, 92, { filas: 9, maxAncho: 430, on: "#fff3c4" });
  const parp = e.parpadea && Math.floor(t * 6) % 4 === 3;
  if (!parp) {
    lamparitas(x, e.gi ?? "0", 330, 375, 250, { filas: 11, on: "#ffcf2a", sal: 1 });
    lamparitas(x, e.gd ?? "0", 870, 375, 250, { filas: 11, on: "#ffcf2a", apaga: e.apaga || 0, sal: 2 });
  }
  lamparitas(x, "-", 600, 375, 120, { filas: 7, on: "#ffcf2a" });
  if (e.extra) lamparitas(x, e.extra, 600, 560, 80, { filas: 9, maxAncho: 900, on: "#ff9a3a", sal: 3 });
  // tornillos
  for (const [px, py] of [[60, 60], [1140, 60], [60, 640], [1140, 640]]) { ovalo(x, px, py, 10, 10); x.fillStyle = "#8d7fa3"; x.fill(); }
}

// ---------- conferencia ----------
function mesa(x, e, t, tb) {
  // micrófonos (detrás del mantel)
  [[520, 0], [900, 1]].forEach(([mx, i]) => {
    const s = i === 0 ? e.mic || 0 : (e.mic || 0) * 0.6;
    x.save(); x.translate(0, -s * 60);
    // e.tumba (0..1): el micrófono de la izquierda se cae de costado, girando sobre su base
    if (i === 0 && e.tumba) { x.translate(mx, 276); x.rotate(-1.45 * e.tumba); x.translate(-mx, -276); }
    x.lineCap = "round";
    x.beginPath(); x.moveTo(mx, 270); x.lineTo(mx + (i ? -40 : 40), 120);
    x.lineWidth = 22; x.strokeStyle = LINEA; x.stroke(); x.lineWidth = 10; x.strokeStyle = "#5c5866"; x.stroke();
    rrect(x, mx + (i ? -80 : 0), 60, 80, 110, 34); rc(x, "#2a2830", 10);
    x.strokeStyle = "#57525f"; x.lineWidth = 4;
    for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(mx + (i ? -72 : 8), 80 + k * 22); x.lineTo(mx + (i ? -8 : 72), 80 + k * 22); x.stroke(); }
    ovalo(x, mx, 276, 50, 14); rc(x, "#2a2830", 8);
    x.restore();
  });
  // mesa con mantel
  rrect(x, 20, 270, 1360, 40, 8); rc(x, "#6b4a3a", 10);
  poli(x, [[40, 300], [1360, 300], [1380, 556], [20, 556]], tb, 7); rc(x, "#8c1f2a", 12);
  poli(x, [[40, 300], [1360, 300], [1380, 556], [20, 556]], tb, 7); sombraLado(x, 0, 470, 1400, 100, 0.22);
  x.fillStyle = "#f2c766"; x.fillRect(40, 330, 1320, 14);
  // vaso de agua
  rrect(x, 1110, 190, 60, 84, 8); rc(x, "rgba(210,235,255,0.75)", 8);
}
function fondoPrensa(x, e, t, tb) {
  rrect(x, 10, 10, 1780, 1180, 10); rc(x, "#2b3a8f", 12);
  x.save(); rrect(x, 16, 16, 1768, 1168, 8); x.clip();
  for (let j = 0; j < 9; j++) for (let i = 0; i < 12; i++) {
    const cx = 80 + i * 150 + (j % 2) * 75, cy = 70 + j * 140;
    // estrellitas y rayitas genéricas (sin marcas)
    x.fillStyle = (i + j) % 3 ? "rgba(255,255,255,0.18)" : "rgba(255,210,26,0.55)";
    x.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 14 : 34;
      k ? x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    x.fill();
  }
  const g = x.createLinearGradient(0, 0, 1800, 1200);
  g.addColorStop(0, "rgba(255,255,255,0.12)"); g.addColorStop(1, "rgba(0,0,0,0.25)");
  x.fillStyle = g; x.fillRect(0, 0, 1800, 1200);
  x.restore();
}

// ---------- papá primerizo ----------
function globos(x, e, t, tb) {
  const g = [[150, 170, "#8fd3ff"], [330, 130, "#ffffff"], [250, 300, "#5bb8f0"]];
  g.forEach(([gx, gy, col], i) => {
    const dx = Math.sin(t * 2.1 + i * 2) * 14, dy = Math.cos(t * 1.7 + i) * 10;
    x.beginPath(); x.moveTo(gx + dx, gy + dy + 120); x.bezierCurveTo(gx + dx + 30, gy + 400, 230, 700, 250, 990);
    x.lineWidth = 6; x.strokeStyle = LINEA; x.stroke();
    ovalo(x, gx + dx, gy + dy, 100, 120); rc(x, col, 10);
    ovalo(x, gx + dx - 34, gy + dy - 44, 18, 30, 0.4); x.fillStyle = "rgba(255,255,255,0.7)"; x.fill();
    poli(x, [[gx + dx - 14, gy + dy + 128], [gx + dx + 14, gy + dy + 128], [gx + dx, gy + dy + 112]]); rc(x, col, 6);
  });
}
function ecografia(x, e, t, tb) {
  rrect(x, 10, 10, 620, 460, 18); rc(x, "#f4f1ea", 12);
  rrect(x, 40, 40, 560, 400, 10); rc(x, "#0e0d12", 6);
  x.save(); rrect(x, 40, 40, 560, 400, 10); x.clip();
  // abanico gris del ecógrafo
  const g = x.createRadialGradient(320, 30, 40, 320, 30, 420);
  g.addColorStop(0, "#3a3a40"); g.addColorStop(0.5, "#5d5d66"); g.addColorStop(1, "#2a2a30");
  x.fillStyle = g;
  x.beginPath(); x.moveTo(320, 40); x.arc(320, 40, 400, Math.PI * 0.22, Math.PI * 0.78); x.closePath(); x.fill();
  // granito
  for (let i = 0; i < 260; i++) {
    const a = Math.PI * 0.22 + hash(i, 5) * Math.PI * 0.56, r = 60 + hash(i, 6) * 330;
    x.fillStyle = `rgba(255,255,255,${0.05 + hash(i, 7) * 0.12})`;
    x.fillRect(320 + Math.cos(a) * r, 40 + Math.sin(a) * r, 3, 3);
  }
  // el bebé: cabezón, de costado, con la camiseta AZUL Y ORO puesta (el detalle que delata)
  x.save();
  x.translate(330, 260);
  x.rotate(-0.15);
  x.globalAlpha = 0.95;
  ovalo(x, -40, -40, 82, 76); rc(x, "#c9c9d2", 7);
  // rulos
  for (let i = 0; i < 7; i++) { ovalo(x, -100 + i * 22, -108 + Math.sin(i) * 6, 20, 20); rc(x, "#2b2730", 5); }
  // cuerpo con camiseta
  x.beginPath(); x.ellipse(50, 30, 92, 62, 0.35, 0, Math.PI * 2); rc(x, "#1b3fa8", 7);
  x.save(); x.beginPath(); x.ellipse(50, 30, 92, 62, 0.35, 0, Math.PI * 2); x.clip();
  x.fillStyle = "#ffd21a"; x.save(); x.rotate(0.35); x.fillRect(-60, 6, 260, 28); x.restore(); x.restore();
  // pierna y bracito
  x.beginPath(); x.ellipse(120, 60, 40, 22, 0.9, 0, Math.PI * 2); rc(x, "#c9c9d2", 6);
  x.beginPath(); x.ellipse(-10, 40, 34, 18, -0.6, 0, Math.PI * 2); rc(x, "#c9c9d2", 6);
  // pulgar arriba
  ovalo(x, -36, 8, 16, 16); rc(x, "#c9c9d2", 5);
  rrect(x, -42, -22, 12, 26, 6); rc(x, "#c9c9d2", 4);
  // cara: ojo (guiña) y sonrisa
  x.lineCap = "round"; x.strokeStyle = LINEA;
  if (e.guino) { x.lineWidth = 7; x.beginPath(); x.moveTo(-80, -40); x.quadraticCurveTo(-66, -30, -52, -40); x.stroke(); }
  else { ovalo(x, -66, -40, 10, 12); x.fillStyle = LINEA; x.fill(); }
  x.lineWidth = 6; x.beginPath(); x.moveTo(-96, -8); x.quadraticCurveTo(-80, 6, -62, -6); x.stroke();
  x.restore();
  x.restore();
  // marcas de la máquina (sin texto)
  x.fillStyle = "#f4f1ea";
  for (let i = 0; i < 5; i++) x.fillRect(60, 70 + i * 14, 40 + hash(i, 3) * 60, 6);
  x.beginPath(); x.moveTo(540, 70); x.lineTo(570, 70); x.moveTo(555, 55); x.lineTo(555, 85); x.lineWidth = 4; x.strokeStyle = "#f4f1ea"; x.stroke();
}
function botella(x, e, t, tb) {
  poli(x, [[52, 20], [88, 20], [88, 120], [124, 180], [124, 390], [16, 390], [16, 180], [52, 120]], tb, 4);
  rc(x, "#2f7a3a", 9);
  poli(x, [[52, 20], [88, 20], [88, 120], [124, 180], [124, 390], [16, 390], [16, 180], [52, 120]], tb, 4);
  brillo(x, 28, 160, 16, 220, 0.4, 0);
  rrect(x, 16, 230, 108, 90, 4); rc(x, "#f1e3b4", 6);
  x.fillStyle = "#b8202a"; x.fillRect(30, 262, 80, 24);
  rrect(x, 46, 6, 48, 26, 6); rc(x, "#e0c050", 6);
}
function cheque(x, e, t, tb) {
  poli(x, [[20, 30], [1480, 20], [1484, 680], [16, 690]], tb, 9);
  rc(x, "#d8f0d2", 14);
  x.save(); poli(x, [[20, 30], [1480, 20], [1484, 680], [16, 690]]); x.clip();
  x.strokeStyle = "rgba(60,140,90,0.22)"; x.lineWidth = 4;
  for (let j = 0; j < 14; j++) { x.beginPath(); for (let i = 0; i <= 60; i++) { const px = i * 25, py = 60 + j * 46 + Math.sin(i * 0.5 + j) * 10; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
  x.restore();
  rrect(x, 60, 60, 1380, 580, 16); x.lineWidth = 6; x.strokeStyle = "#3c8c5a"; x.stroke();
  if (e.dorso) return; // de espaldas: solo el papel (no se lee nada antes de tiempo)
  // renglones y el monto (sin cifras: signos)
  x.strokeStyle = "#3c6a4a"; x.lineWidth = 5;
  for (const y of [250, 360]) { x.beginPath(); x.moveTo(120, y); x.lineTo(900, y); x.stroke(); }
  rrect(x, 980, 170, 420, 150, 14); rc(x, "#ffffff", 9);
  texto(x, "$ $ $ $", 1190, 248, 96, "#1f6a3a");
  // firma (garabato) y un dibujito de la copa chiquita
  x.lineWidth = 7; x.strokeStyle = "#1c2a6a"; x.beginPath(); x.moveTo(980, 520);
  for (let i = 0; i < 9; i++) x.quadraticCurveTo(1010 + i * 40, 440 + (i % 2) * 120, 1030 + i * 40, 500);
  x.stroke();
  x.save(); x.translate(150, 380); x.scale(0.42, 0.42); copa(x, { tipo: "cla", texto: "" }, t, () => 0); x.restore();
  // sello rojo
  x.save(); x.translate(560, 470); x.rotate(-0.18);
  rrect(x, -240, -70, 480, 140, 16); x.lineWidth = 14; x.strokeStyle = "#d42a2a"; x.stroke();
  texto(x, "SEGURO", 0, 6, 104, "#d42a2a");
  x.restore();
}

// ---------- velorio ----------
function cajon(x, e, t, tb) {
  // caballete
  for (const px of [260, 1140]) { poli(x, [[px - 80, 690], [px - 50, 690], [px + 20, 420], [px - 10, 420]]); rc(x, "#3a2418", 9); poli(x, [[px + 80, 690], [px + 50, 690], [px - 20, 420], [px + 10, 420]]); rc(x, "#3a2418", 9); }
  // cajón de costado (hexágono alargado)
  const pts = [[60, 300], [200, 210], [1260, 210], [1360, 300], [1260, 430], [200, 430]];
  poli(x, pts, tb, 3); rc(x, "#6b3420", 13);
  poli(x, pts, tb, 3); sombraLado(x, 0, 330, 1400, 120, 0.25);
  poli(x, pts, tb, 3); brillo(x, 200, 222, 1000, 18, 0.25, 0);
  x.strokeStyle = "#3b1a10"; x.lineWidth = 6; x.beginPath(); x.moveTo(70, 300); x.lineTo(1350, 300); x.stroke();
  for (const px of [380, 700, 1020]) { rrect(x, px - 50, 330, 100, 30, 12); rc(x, "#e9c25a", 7); }
  // flores encima
  for (let i = 0; i < 9; i++) {
    const fx = 520 + i * 45, fy = 190 + Math.sin(i * 2.3) * 14;
    ovalo(x, fx, fy, 30, 26); rc(x, i % 3 === 1 ? "#d8262b" : "#f7f2ea", 7);
    ovalo(x, fx, fy, 9, 9); x.fillStyle = "#f2c23a"; x.fill();
  }
  for (const [lx, a] of [[500, -0.3], [930, 0.3]]) { ovalo(x, lx, 205, 50, 18, a); rc(x, "#3f8a2e", 7); }
}
function retrato(x, e, t, tb) {
  // atril
  for (const [a, b] of [[150, 360], [350, 140]]) { x.beginPath(); x.moveTo(a, 790); x.lineTo(b, 280); x.lineWidth = 20; x.strokeStyle = LINEA; x.stroke(); x.lineWidth = 10; x.strokeStyle = "#5a3a24"; x.stroke(); }
  // marco dorado con la foto: la Libertadores, con la cinta negra de luto
  rrect(x, 40, 20, 420, 520, 14); rc(x, "#e9c25a", 14);
  rrect(x, 80, 60, 340, 440, 6); rc(x, "#7ab6e0", 8);
  x.save(); rrect(x, 80, 60, 340, 440, 6); x.clip();
  const g = x.createLinearGradient(0, 60, 0, 500); g.addColorStop(0, "#9fd0f0"); g.addColorStop(1, "#e7c6e6");
  x.fillStyle = g; x.fillRect(80, 60, 340, 440);
  x.save(); x.translate(250 - 200 * 0.68, 470 - 600 * 0.68); x.scale(0.68, 0.68); copa(x, { tipo: "lib", texto: "" }, t, () => 0); x.restore();
  // cinta negra en la esquina
  poli(x, [[300, 60], [420, 60], [420, 180]]); x.fillStyle = "#121014"; x.fill();
  x.restore();
  poli(x, [[296, 52], [430, 52], [430, 186]]); x.lineWidth = 10; x.strokeStyle = LINEA; x.stroke();
}
function panuelo(x, e, t, tb) {
  // pañuelo blanco arrugado, colgando de la mano (ancla arriba), empapado
  const f = Math.floor(t * 12);
  const o = (i) => (hash(f + i, 9) - 0.5) * 10;
  poli(x, [[60, 10], [150, 20], [210, 120 + o(1)], [180, 260 + o(2)], [120, 230], [70, 280 + o(3)], [20, 150 + o(4)]], tb, 8);
  rc(x, "#f7f7fb", 9);
  x.strokeStyle = "rgba(120,140,180,0.45)"; x.lineWidth = 5;
  for (const [a, b, c, d] of [[80, 40, 70, 220], [130, 50, 150, 200], [170, 90, 175, 230]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); }
  x.fillStyle = "#8fd3ff";
  for (let i = 0; i < 3; i++) { const k = ((f + i * 4) % 12) / 12; ovalo(x, 90 + i * 40, 270 + k * 120, 10, 14); x.fill(); }
}
function vela(x, e, t, tb) {
  rrect(x, 30, 520, 60, 70, 10); rc(x, "#c8a04a", 8);
  poli(x, [[52, 520], [68, 520], [64, 260], [56, 260]]); rc(x, "#c8a04a", 8);
  rrect(x, 20, 240, 80, 26, 8); rc(x, "#c8a04a", 8);
  rrect(x, 40, 120, 40, 124, 6); rc(x, "#f7f0dc", 8);
  const f = Math.floor(t * 12);
  const h = 60 + hash(f, 3) * 22, l = (hash(f, 4) - 0.5) * 10;
  x.beginPath(); x.moveTo(60, 118); x.quadraticCurveTo(36 + l, 100, 60 + l, 118 - h); x.quadraticCurveTo(84 + l, 100, 60, 118); x.closePath();
  rc(x, "#ffb52e", 6);
  ovalo(x, 60 + l * 0.5, 100, 8, 14); x.fillStyle = "#fff5c0"; x.fill();
}

// ---------- alambrado ----------
function alambrado(x, e, t, tb) {
  // e.paso: lado del rombo en px (60 por defecto; más grande = se ve mejor lo que hay detrás)
  const paso = e.paso || 60;
  const malla = () => {
    for (let i = -Math.ceil(900 / paso); i < Math.ceil(3300 / paso); i++) {
      x.beginPath(); x.moveTo(i * paso, 80); x.lineTo(i * paso + 900, 980); x.stroke();
      x.beginPath(); x.moveTo(i * paso, 80); x.lineTo(i * paso - 900, 980); x.stroke();
    }
  };
  x.save(); x.beginPath(); x.rect(60, 80, 2280, 900); x.clip();
  x.lineWidth = 10; x.strokeStyle = LINEA; malla();
  x.lineWidth = 4; x.strokeStyle = "#b8bec8"; malla();
  x.restore();
  rrect(x, 60, 66, 2280, 28, 12); rc(x, "#9aa0ab", 9);
  for (const px of [80, 1200, 2320]) { rrect(x, px - 26, 40, 52, 960, 14); rc(x, "#8b92a0", 10); rrect(x, px - 26, 40, 52, 960, 14); brillo(x, px - 20, 40, 12, 960, 0.4, 0); }
}

// ---------- almanaque ----------
function almanaque(x, e, t, tb) {
  // atril
  for (const [a, b] of [[160, 300], [640, 500]]) { x.beginPath(); x.moveTo(a, 1090); x.lineTo(b, 700); x.lineWidth = 24; x.strokeStyle = LINEA; x.stroke(); x.lineWidth = 12; x.strokeStyle = "#6b4630"; x.stroke(); }
  // hoja amarillenta
  poli(x, [[90, 70], [710, 60], [716, 820], [84, 830]], tb, 2); rc(x, "#efe2b8", 12);
  x.save(); poli(x, [[90, 70], [710, 60], [716, 820], [84, 830]]); x.clip();
  // manchas de humedad
  for (let i = 0; i < 7; i++) { ovalo(x, 140 + hash(i, 1) * 520, 120 + hash(i, 2) * 650, 30 + hash(i, 3) * 50, 20 + hash(i, 4) * 40); x.fillStyle = "rgba(150,110,40,0.16)"; x.fill(); }
  x.fillStyle = "#c22a2a"; x.fillRect(84, 60, 640, 120);
  texto(x, e.anio || "2007", 400, 330, 220, "#1a1418");
  // grilla de días
  x.strokeStyle = "rgba(30,20,20,0.5)"; x.lineWidth = 4;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) x.strokeRect(120 + i * 80, 470 + j * 66, 74, 60);
  x.restore();
  // anillos de arriba
  for (let i = 0; i < 8; i++) { ovalo(x, 140 + i * 74, 66, 14, 28); x.lineWidth = 8; x.strokeStyle = LINEA; x.stroke(); }
  // telarañas en las esquinas
  const k = e.telarana ?? 1;
  if (k > 0) {
    x.save(); x.globalAlpha = Math.min(1, k * 1.2); x.strokeStyle = "rgba(250,250,255,0.95)"; x.lineWidth = 3.5;
    for (const [ax, ay, dx, dy] of [[90, 70, 1, 1], [710, 60, -1, 1], [84, 830, 1, -1]]) {
      const R = 220 * k;
      for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + dx * Math.cos(a) * R, ay + dy * Math.sin(a) * R); x.stroke(); }
      for (let r = 0.25; r <= 1; r += 0.18) { x.beginPath(); for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; const px = ax + dx * Math.cos(a) * R * r, py = ay + dy * Math.sin(a) * R * r; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    }
    x.restore();
  }
}
function arana(x, e, t, tb) {
  x.beginPath(); x.moveTo(120, 0); x.lineTo(120, 1220); x.lineWidth = 4; x.strokeStyle = "rgba(250,250,255,0.9)"; x.stroke();
  const by = 1290;
  const pata = Math.sin(Math.floor(t * 12) * 1.3) * 0.15;
  x.lineCap = "round";
  for (const lado of [-1, 1]) for (let i = 0; i < 4; i++) {
    const a = -0.9 + i * 0.55 + pata * (i % 2 ? 1 : -1);
    x.beginPath(); x.moveTo(120, by);
    x.quadraticCurveTo(120 + lado * 80, by - 60 + i * 30, 120 + lado * (90 + Math.cos(a) * 40), by + Math.sin(a) * 70 + 30);
    x.lineWidth = 12; x.strokeStyle = LINEA; x.stroke();
  }
  ovalo(x, 120, by - 10, 56, 60); rc(x, "#2a2430", 9);
  ovalo(x, 120, by + 50, 42, 34); rc(x, "#2a2430", 9);
  for (const dx of [-16, 16]) { ovalo(x, 120 + dx, by + 44, 12, 14); x.fillStyle = "#fff"; x.fill(); ovalo(x, 120 + dx, by + 48, 5, 6); x.fillStyle = LINEA; x.fill(); }
  x.lineWidth = 5; x.strokeStyle = "#fff"; x.beginPath(); x.moveTo(104, by + 70); x.quadraticCurveTo(120, by + 80, 136, by + 70); x.stroke();
}

// ---------- choque ----------
function arbol(x, e, t, tb) {
  // tronco con raíces
  poli(x, [[400, 1490], [430, 1300], [440, 760], [560, 760], [570, 1300], [610, 1490], [520, 1440], [470, 1450]], tb, 6);
  rc(x, "#7a4a2a", 13);
  poli(x, [[400, 1490], [430, 1300], [440, 760], [560, 760], [570, 1300], [610, 1490], [520, 1440], [470, 1450]], tb, 6);
  sombraLado(x, 520, 700, 120, 800, 0.25);
  x.strokeStyle = "#4e2c18"; x.lineWidth = 6; x.lineCap = "round";
  for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(460 + i * 16, 820 + i * 60); x.quadraticCurveTo(470 + i * 14, 900 + i * 60, 458 + i * 16, 980 + i * 60); x.stroke(); }
  // copa: nubes de hojas en dos tonos
  const bolas = [[500, 330, 250], [300, 470, 200], [700, 470, 200], [420, 620, 180], [600, 640, 180], [500, 170, 170], [330, 250, 150], [680, 260, 150]];
  for (const [bx, by, r] of bolas) { ovalo(x, bx + tb(bx, 7), by + tb(by, 8), r, r * 0.9); rc(x, "#3f9a2c", 12); }
  for (const [bx, by, r] of bolas) { ovalo(x, bx - r * 0.25, by - r * 0.25, r * 0.6, r * 0.5); x.fillStyle = "rgba(170,230,90,0.35)"; x.fill(); }
  // chichón con curita (le pegaron)
  if (e.curita) {
    ovalo(x, 434, 1080, 46, 52); rc(x, "#8c5634", 10);
    x.save(); x.translate(430, 1076); x.rotate(-0.6);
    rrect(x, -60, -18, 120, 36, 14); rc(x, "#f2c6a0", 7);
    x.rotate(1.2); rrect(x, -60, -18, 120, 36, 14); rc(x, "#f2c6a0", 7);
    x.restore();
  }
}
function auto(x, e, t, tb) {
  const ch = e.chocado || 0;
  const col = e.color || "#2f8f9a";
  // ruedas
  for (const wx of [330, 1150]) {
    ovalo(x, wx, 580, 118, 118); rc(x, "#1d1a20", 12);
    ovalo(x, wx, 580, 62, 62); rc(x, "#cfd3da", 9);
    const a = e.rueda || 0;
    x.lineWidth = 9; x.strokeStyle = LINEA;
    for (let k = 0; k < 3; k++) { const b = a + (k * Math.PI * 2) / 3; x.beginPath(); x.moveTo(wx, 580); x.lineTo(wx + Math.cos(b) * 56, 580 + Math.sin(b) * 56); x.stroke(); }
  }
  // carrocería (mira a la izquierda; al chocar, la trompa se arruga y se acorta)
  const frente = 40 + ch * 170;
  const capot = ch ? [[frente, 360], [frente + 60, 300 - ch * 30], [frente + 120, 350], [frente + 180, 280 - ch * 40], [frente + 260, 330], [430, 300]] : [[frente, 340], [430, 300]];
  const pts = [[frente, 560], [frente - 6, 420], ...capot, [560, 140], [1040, 140], [1220, 300], [1460, 330], [1470, 560]];
  poli(x, pts, tb, 2); rc(x, col, 13);
  poli(x, pts, tb, 2); sombraLado(x, 0, 470, 1500, 100, 0.25);
  poli(x, pts, tb, 2); brillo(x, 500, 300, 900, 22, 0.35, 0);
  // ventanas
  poli(x, [[590, 170], [780, 170], [780, 300], [470, 300]], tb, 4); rc(x, "#bfe3f2", 9);
  poli(x, [[810, 170], [1020, 170], [1170, 300], [810, 300]], tb, 5); rc(x, "#bfe3f2", 9);
  if (ch) { x.strokeStyle = "#ffffff"; x.lineWidth = 4; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(560, 220); x.lineTo(500 + i * 40, 170 + i * 30); x.stroke(); } }
  // puerta, manija, paragolpes
  x.strokeStyle = LINEA; x.lineWidth = 7; x.beginPath(); x.moveTo(796, 150); x.lineTo(796, 540); x.stroke();
  rrect(x, 860, 340, 70, 18, 8); rc(x, "#d0d4da", 6);
  rrect(x, 1400, 470, 80, 50, 10); rc(x, "#cfd3da", 8);
  rrect(x, frente - 20, 470, 90, 50, 10); rc(x, "#cfd3da", 8);
  // faro (colgando si chocó)
  if (ch) { x.beginPath(); x.moveTo(frente + 10, 400); x.lineTo(frente - 10, 470); x.lineWidth = 5; x.stroke(); ovalo(x, frente - 14, 490, 28, 24); rc(x, "#fff2a6", 8); }
  else { ovalo(x, frente + 26, 400, 30, 26); rc(x, "#fff2a6", 8); }
  // vapor del motor roto
  if (ch) {
    const f = Math.floor(t * 12) / 12;
    for (let i = 0; i < 4; i++) {
      const k = (f * 0.8 + i / 4) % 1;
      x.globalAlpha = 1 - k * 0.8;
      ovalo(x, frente + 150 + Math.sin(k * 5 + i) * 30, 270 - k * 260, 30 + k * 50, 24 + k * 40); rc(x, "#f3f0f6", 7);
      x.globalAlpha = 1;
    }
  }
}
function marcas(x, e, t, tb) {
  // dos huellas negras que se afinan hacia atrás (el árbol "frenó" de raíz)
  for (const y of [70, 200]) {
    x.beginPath(); x.moveTo(40, y + 20); x.lineTo(1600, y - 6); x.lineTo(1600, y + 66); x.lineTo(40, y + 34); x.closePath();
    x.fillStyle = "rgba(28,16,22,0.8)"; x.fill();
  }
}

// Fichas: medida lógica, de qué punto se cuelga (ancla) y el dibujo.
export const FICHAS = {
  copa: { W: 400, H: 600, ancla: [200, 598], dibujar: copa },
  poste: { W: 360, H: 1100, ancla: [180, 1096], dibujar: poste },
  viga: { W: 1200, H: 140, ancla: [600, 70], dibujar: viga },
  platillo: { W: 560, H: 660, ancla: [280, 30], dibujar: platillo },
  podio: { W: 1500, H: 620, ancla: [750, 610], dibujar: podio },
  pedestal: { W: 500, H: 560, ancla: [250, 550], dibujar: pedestal },
  marcador: { W: 1200, H: 1000, ancla: [600, 1000], dibujar: marcador },
  mesa: { W: 1400, H: 560, ancla: [700, 556], dibujar: mesa },
  fondoPrensa: { W: 1800, H: 1200, ancla: [900, 1190], dibujar: fondoPrensa },
  globos: { W: 500, H: 1000, ancla: [250, 990], dibujar: globos },
  ecografia: { W: 640, H: 480, ancla: [320, 240], dibujar: ecografia },
  botella: { W: 140, H: 400, ancla: [70, 300], dibujar: botella },
  cheque: { W: 1500, H: 700, ancla: [750, 350], dibujar: cheque },
  cajon: { W: 1400, H: 700, ancla: [700, 690], dibujar: cajon },
  retrato: { W: 500, H: 800, ancla: [250, 790], dibujar: retrato },
  vela: { W: 120, H: 600, ancla: [60, 590], dibujar: vela },
  panuelo: { W: 230, H: 420, ancla: [70, 20], dibujar: panuelo },
  alambrado: { W: 2400, H: 1000, ancla: [1200, 1000], dibujar: alambrado },
  almanaque: { W: 800, H: 1100, ancla: [400, 1090], dibujar: almanaque },
  arana: { W: 240, H: 1400, ancla: [120, 0], dibujar: arana },
  arbol: { W: 1000, H: 1500, ancla: [500, 1490], dibujar: arbol },
  auto: { W: 1500, H: 720, ancla: [750, 698], dibujar: auto },
  marcas: { W: 1600, H: 300, ancla: [1600, 150], dibujar: marcas },
};

export { ruido1 };
