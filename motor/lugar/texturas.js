// Texturas pintadas por código (canvas). Nada se baja de internet.
// Cada función devuelve un THREE.CanvasTexture listo para usar.

import * as THREE from "three";
import { semilla } from "../azar.js";

export function lienzo(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return { c, x: c.getContext("2d") };
}

export function textura(c, { rep = [1, 1], srgb = true, aniso = 8, mip = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.anisotropy = aniso;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = mip;
  t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  return t;
}

// Dibuja f(x, y) también del otro lado de los bordes, para que la textura se repita sin costura.
function envolver(w, h, x, y, r, f) {
  for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
    const X = x + dx, Y = y + dy;
    if (X + r < 0 || X - r > w || Y + r < 0 || Y - r > h) continue;
    f(X, Y);
  }
}

export function cesped() {
  const S = 512;
  const { c, x } = lienzo(S, S);
  const r = semilla(11);
  x.fillStyle = "#62b347";
  x.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) {
    const px = r() * S, py = r() * S, rad = 6 + r() * 26;
    const v = r();
    x.fillStyle = v < 0.5 ? `rgba(40,96,30,${0.05 + r() * 0.08})` : `rgba(140,190,80,${0.04 + r() * 0.07})`;
    envolver(S, S, px, py, rad, (X, Y) => { x.beginPath(); x.arc(X, Y, rad, 0, 7); x.fill(); });
  }
  // hojitas
  for (let i = 0; i < 9000; i++) {
    const px = r() * S, py = r() * S, l = 3 + r() * 6, a = -Math.PI / 2 + (r() - 0.5) * 0.9;
    const v = r();
    x.strokeStyle = v < 0.45 ? `rgba(30,80,25,0.35)` : v < 0.9 ? `rgba(120,185,70,0.35)` : `rgba(200,220,120,0.3)`;
    x.lineWidth = 1 + r();
    envolver(S, S, px, py, l, (X, Y) => {
      x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke();
    });
  }
  return textura(c, { rep: [60, 40] });
}

// Máscara del desgaste de la cancha (blanco = tierra pelada): área chica, punto del penal, mitad.
export function desgaste(largo, ancho) {
  const W = 1024, H = Math.round((1024 * ancho) / largo);
  const { c, x } = lienzo(W, H);
  const r = semilla(23);
  x.fillStyle = "#000000";
  x.fillRect(0, 0, W, H);
  const mancha = (cx, cy, rx, ry, n, a0, a1) => {
    for (let i = 0; i < n; i++) {
      const a = r() * 7, d = Math.sqrt(r());
      const px = cx + Math.cos(a) * rx * d, py = cy + Math.sin(a) * ry * d;
      const rad = (3 + r() * 10) * (1 - d * 0.5);
      x.fillStyle = `rgba(255,255,255,${a0 + r() * (a1 - a0)})`;
      x.beginPath(); x.ellipse(px, py, rad * 1.4, rad, r() * 3, 0, 7); x.fill();
    }
  };
  const m = W / largo; // píxeles por metro
  for (const lado of [-1, 1]) {
    const gx = W / 2 + lado * 50 * m;
    mancha(gx - lado * 3 * m, H / 2, 3 * m, 4.2 * m, 260, 0.04, 0.12); // área chica
    mancha(gx - lado * 11 * m, H / 2, 1.4 * m, 1.2 * m, 60, 0.05, 0.12); // punto del penal
    mancha(gx - lado * 0.6 * m, H / 2, 1.0 * m, 3.4 * m, 120, 0.06, 0.14); // frente al arco
  }
  mancha(W / 2, H / 2, 4 * m, 3.5 * m, 140, 0.03, 0.08);
  mancha(W / 2, H / 2, 30 * m, 2.5 * m, 200, 0.02, 0.05);
  return textura(c, { rep: [1, 1], aniso: 4, srgb: false });
}

export function hormigon(tono = "#b8aea0", sal = 3) {
  const S = 512;
  const { c, x } = lienzo(S, S);
  const r = semilla(31 + sal);
  x.fillStyle = tono;
  x.fillRect(0, 0, S, S);
  for (let i = 0; i < 1400; i++) {
    const px = r() * S, py = r() * S, rad = 2 + r() * 22;
    x.fillStyle = r() < 0.6 ? `rgba(60,50,45,${0.03 + r() * 0.05})` : `rgba(255,250,240,${0.03 + r() * 0.05})`;
    envolver(S, S, px, py, rad, (X, Y) => { x.beginPath(); x.arc(X, Y, rad, 0, 7); x.fill(); });
  }
  // chorreaduras de humedad
  for (let i = 0; i < 40; i++) {
    const px = r() * S, py = r() * S, l = 30 + r() * 120;
    const g = x.createLinearGradient(px, py, px, py + l);
    g.addColorStop(0, "rgba(50,45,40,0.18)");
    g.addColorStop(1, "rgba(50,45,40,0)");
    x.fillStyle = g;
    x.fillRect(px, py, 3 + r() * 6, l);
  }
  return textura(c, { rep: [1, 1] });
}

// Frente de un escalón de tribuna con butacas de colores.
export function butacas(colores, sal = 0) {
  const W = 1024, H = 64;
  const { c, x } = lienzo(W, H);
  const r = semilla(41 + sal);
  x.fillStyle = "#9d9488";
  x.fillRect(0, 0, W, H);
  const n = 32;
  for (let i = 0; i < n; i++) {
    const bloque = Math.floor(i / 8) % colores.length;
    const px = (i / n) * W + 3;
    const w = W / n - 6;
    x.fillStyle = colores[bloque];
    x.globalAlpha = 0.85 + r() * 0.15;
    x.beginPath();
    x.roundRect(px, 10, w, 40, 6);
    x.fill();
    x.globalAlpha = 1;
    x.fillStyle = "rgba(0,0,0,0.25)";
    x.fillRect(px, 42, w, 8);
    x.fillStyle = "rgba(255,255,255,0.18)";
    x.fillRect(px + 3, 13, w - 6, 5);
  }
  x.fillStyle = "rgba(0,0,0,0.2)";
  x.fillRect(0, 56, W, 8);
  return textura(c, { rep: [1, 1] });
}

const AVISOS = [
  { txt: "CORAL", fondo: "#e8262b", letra: "#ffffff", borde: "#ffd400" },
  { txt: "ISLA FM 94", fondo: "#1d3fbf", letra: "#ffd400", borde: "#ffffff" },
  { txt: "MANGO", fondo: "#ffb000", letra: "#1b1b1b", borde: "#e8262b" },
  { txt: "BARRACUDA", fondo: "#0b8a6a", letra: "#ffffff", borde: "#ffd400" },
  { txt: "SOL Y MAR", fondo: "#ffffff", letra: "#e8262b", borde: "#1d3fbf" },
  { txt: "PALMERAS", fondo: "#7a2bbf", letra: "#ffe14a", borde: "#ffffff" },
];

// Un cartel por aviso (12 m x 1 m), con letras grandes y un brillo de chapa.
export function avisos() {
  return AVISOS.map((a, i) => {
    const W = 1536, H = 128;
    const { c, x } = lienzo(W, H);
    x.fillStyle = a.fondo;
    x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(255,255,255,0.18)");
    g.addColorStop(0.5, "rgba(255,255,255,0)");
    g.addColorStop(1, "rgba(0,0,0,0.18)");
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.fillStyle = a.borde;
    x.fillRect(0, 0, W, 9);
    x.fillRect(0, H - 9, W, 9);
    x.font = `900 ${Math.round(H * 0.6)}px "Archivo Black", Montserrat, sans-serif`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    for (const cx of [W * 0.25, W * 0.75]) {
      x.lineWidth = 10; x.strokeStyle = "rgba(0,0,0,0.35)"; x.lineJoin = "round";
      x.strokeText(a.txt, cx + 4, H / 2 + 8, W * 0.44);
      x.fillStyle = a.letra;
      x.fillText(a.txt, cx, H / 2 + 4, W * 0.44);
    }
    x.fillStyle = "rgba(0,0,0,0.4)";
    x.fillRect(W / 2 - 2, 0, 4, H);
    const t = textura(c, { rep: [1, 1] });
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

// Red del arco: rombos con transparencia.
export function red() {
  const S = 128;
  const { c, x } = lienzo(S, S);
  x.clearRect(0, 0, S, S);
  x.strokeStyle = "rgba(255,255,255,1)";
  x.lineWidth = 7;
  x.beginPath();
  x.moveTo(0, S / 2); x.lineTo(S / 2, 0); x.lineTo(S, S / 2); x.lineTo(S / 2, S); x.closePath();
  x.stroke();
  const t = textura(c, { rep: [1, 1], aniso: 8 });
  return t;
}

export function corteza() {
  const W = 128, H = 512;
  const { c, x } = lienzo(W, H);
  const r = semilla(55);
  x.fillStyle = "#8a6a48";
  x.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 16) {
    x.fillStyle = `rgba(60,40,25,${0.35 + r() * 0.2})`;
    x.beginPath();
    x.moveTo(0, y + 10);
    for (let i = 0; i <= 8; i++) x.lineTo((i / 8) * W, y + 10 + Math.sin(i * 1.3 + y) * 2.5);
    x.lineTo(W, y + 16); x.lineTo(0, y + 16); x.fill();
    x.fillStyle = `rgba(200,170,120,${0.15 + r() * 0.15})`;
    x.fillRect(0, y + 2, W, 3);
  }
  return textura(c, { rep: [1, 6] });
}

// Hoja de palmera: un nervio con hojitas, con contorno oscuro.
export function hojaPalmera() {
  const W = 512, H = 128;
  const { c, x } = lienzo(W, H);
  const r = semilla(61);
  x.clearRect(0, 0, W, H);
  const dibujar = (relleno, ancho) => {
    for (let i = 0; i < 34; i++) {
      const u = i / 34;
      const px = 10 + u * (W - 30);
      const largo = (H * 0.48) * Math.sin(Math.PI * (0.15 + u * 0.85)) * (0.8 + r() * 0.2);
      for (const lado of [-1, 1]) {
        x.beginPath();
        x.moveTo(px, H / 2);
        x.quadraticCurveTo(px + 22, H / 2 + lado * largo * 0.5, px + 30, H / 2 + lado * largo);
        x.lineTo(px + 38, H / 2 + lado * largo * 0.9);
        x.quadraticCurveTo(px + 26, H / 2 + lado * largo * 0.4, px + 10, H / 2);
        x.closePath();
        if (ancho) { x.lineWidth = ancho; x.strokeStyle = relleno; x.stroke(); } else { x.fillStyle = relleno; x.fill(); }
      }
    }
    x.lineWidth = ancho ? ancho + 5 : 5;
    x.strokeStyle = ancho ? relleno : "#5d7a2a";
    x.beginPath(); x.moveTo(0, H / 2); x.lineTo(W - 10, H / 2); x.stroke();
  };
  dibujar("#1d2a12", 6);
  const g = x.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, "#3f7a2a");
  g.addColorStop(1, "#7fb83c");
  dibujar(g, 0);
  return textura(c, { rep: [1, 1], aniso: 4 });
}

export function chapa(tono = "#c9c4bb") {
  const W = 256, H = 256;
  const { c, x } = lienzo(W, H);
  x.fillStyle = tono;
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < W; i += 16) {
    const g = x.createLinearGradient(i, 0, i + 16, 0);
    g.addColorStop(0, "rgba(0,0,0,0.22)");
    g.addColorStop(0.5, "rgba(255,255,255,0.15)");
    g.addColorStop(1, "rgba(0,0,0,0.22)");
    x.fillStyle = g;
    x.fillRect(i, 0, 16, H);
  }
  const r = semilla(71);
  for (let i = 0; i < 60; i++) {
    x.fillStyle = `rgba(140,70,30,${0.05 + r() * 0.1})`;
    x.beginPath(); x.arc(r() * W, r() * H, 3 + r() * 14, 0, 7); x.fill();
  }
  return textura(c, { rep: [1, 1] });
}

// Grilla de lámparas de la torre de luz (se usa como emisiva).
export function lamparas() {
  const W = 256, H = 192;
  const { c, x } = lienzo(W, H);
  x.fillStyle = "#1c1c22";
  x.fillRect(0, 0, W, H);
  const cols = 6, filas = 4;
  for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) {
    const cx = (i + 0.5) * (W / cols), cy = (j + 0.5) * (H / filas);
    const g = x.createRadialGradient(cx, cy, 2, cx, cy, 18);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.55, "#fff2c8");
    g.addColorStop(1, "#6b6458");
    x.fillStyle = g;
    x.beginPath(); x.arc(cx, cy, 17, 0, 7); x.fill();
    x.strokeStyle = "#0d0d10"; x.lineWidth = 4; x.stroke();
  }
  return textura(c, { rep: [1, 1] });
}

export function fachada(base, sal = 0) {
  const W = 256, H = 256;
  const { c, x } = lienzo(W, H);
  const r = semilla(81 + sal);
  x.fillStyle = base;
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < 200; i++) {
    x.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.04})`;
    x.fillRect(r() * W, r() * H, 4 + r() * 30, 4 + r() * 30);
  }
  // ventana y puerta
  x.fillStyle = "#3b2a22"; x.fillRect(150, 140, 60, 116);
  x.fillStyle = "#ffffff"; x.fillRect(40, 90, 70, 60);
  x.fillStyle = "#2a4a6a"; x.fillRect(46, 96, 58, 48);
  x.fillStyle = "#ffffff"; x.fillRect(72, 96, 6, 48);
  x.strokeStyle = "rgba(0,0,0,0.5)"; x.lineWidth = 4; x.strokeRect(40, 90, 70, 60);
  return textura(c, { rep: [1, 1] });
}

// Paneles de colores para muros y frentes (franjas verticales con borde).
export function franjas(colores) {
  const W = 512, H = 64;
  const { c, x } = lienzo(W, H);
  const n = 4;
  for (let i = 0; i < n; i++) {
    x.fillStyle = colores[i % colores.length];
    x.fillRect((i / n) * W, 0, W / n, H);
    x.fillStyle = "rgba(255,255,255,0.85)";
    x.fillRect((i / n) * W, 0, 4, H);
  }
  x.fillStyle = "rgba(0,0,0,0.25)";
  x.fillRect(0, H - 6, W, 6);
  return textura(c, { rep: [1, 1] });
}

// Cemento de tribuna gastado: manchas de humedad, chorreaduras de óxido, pintura vieja saltada y grietas.
export function cementoGastado(sal = 0) {
  const S = 1024;
  const { c, x } = lienzo(S, S);
  const r = semilla(140 + sal);
  x.fillStyle = "#b9ae9c";
  x.fillRect(0, 0, S, S);
  // variación grande de tono
  for (let i = 0; i < 70; i++) {
    const px = r() * S, py = r() * S, rad = 60 + r() * 180;
    const g = x.createRadialGradient(px, py, 0, px, py, rad);
    const osc = r() < 0.6;
    g.addColorStop(0, osc ? `rgba(70,60,50,${0.08 + r() * 0.1})` : `rgba(240,232,215,${0.06 + r() * 0.08})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    envolver(S, S, px, py, rad, (X, Y) => x.fillRect(X - rad, Y - rad, rad * 2, rad * 2));
  }
  // grano fino
  for (let i = 0; i < 26000; i++) {
    x.fillStyle = r() < 0.5 ? `rgba(40,35,30,${0.05 + r() * 0.08})` : `rgba(255,250,235,${0.04 + r() * 0.06})`;
    x.fillRect(r() * S, r() * S, 1 + r() * 2.5, 1 + r() * 2.5);
  }
  // pintura vieja (azul y amarilla) saltada
  for (let i = 0; i < 16; i++) {
    const px = r() * S, py = r() * S;
    x.fillStyle = r() < 0.5 ? "rgba(40,80,190,0.55)" : "rgba(235,190,40,0.55)";
    x.beginPath();
    let a = 0;
    const base = 18 + r() * 40;
    x.moveTo(px + base, py);
    for (let k = 1; k <= 14; k++) { a = (k / 14) * Math.PI * 2; const rr = base * (0.55 + r() * 0.7); x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr * 0.7); }
    x.closePath(); x.fill();
  }
  // chorreaduras de óxido y humedad
  for (let i = 0; i < 70; i++) {
    const px = r() * S, py = r() * S, l = 40 + r() * 220, w = 2 + r() * 7;
    const oxido = r() < 0.45;
    const g = x.createLinearGradient(px, py, px, py + l);
    g.addColorStop(0, oxido ? "rgba(140,70,25,0.35)" : "rgba(45,40,35,0.25)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(px, py, w, l);
  }
  // grietas
  x.strokeStyle = "rgba(35,30,25,0.45)";
  for (let i = 0; i < 22; i++) {
    let px = r() * S, py = r() * S;
    x.lineWidth = 0.8 + r() * 1.4;
    x.beginPath(); x.moveTo(px, py);
    for (let k = 0; k < 8; k++) { px += (r() - 0.5) * 40; py += r() * 22; x.lineTo(px, py); }
    x.stroke();
  }
  return textura(c, { rep: [1, 1] });
}

// Nube de dibujo: bolas superpuestas con base plana, clara arriba y violeta abajo.
// `colores` = [arriba, medio, abajo] (por defecto la nube rosa-violeta de siempre).
export function nube(sal = 0, colores = ["#fff6ee", "#f3d6e6", "#a17ac4"]) {
  const W = 512, H = 256;
  const { c, x } = lienzo(W, H);
  const r = semilla(170 + sal);
  const bolas = [];
  const n = 5 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const rad = 40 + Math.sin(u * Math.PI) * 55 * (0.7 + r() * 0.5);
    bolas.push([60 + u * (W - 120) + (r() - 0.5) * 20, H - 40 - rad * 0.6, rad]);
  }
  const forma = () => {
    x.beginPath();
    for (const [bx, by, br] of bolas) { x.moveTo(bx + br, by); x.arc(bx, by, br, 0, Math.PI * 2); }
    x.rect(50, H - 70, W - 100, 32);
  };
  x.save();
  forma();
  x.clip();
  const g = x.createLinearGradient(0, 30, 0, H - 38);
  g.addColorStop(0, colores[0]);
  g.addColorStop(0.55, colores[1]);
  g.addColorStop(1, colores[2]);
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  // sombra suave abajo de cada bola
  for (const [bx, by, br] of bolas) {
    const gg = x.createRadialGradient(bx, by + br * 0.6, br * 0.2, bx, by + br * 0.6, br * 1.1);
    gg.addColorStop(0, "rgba(120,80,170,0.35)");
    gg.addColorStop(1, "rgba(120,80,170,0)");
    x.fillStyle = gg;
    x.fillRect(bx - br * 1.2, by - br, br * 2.4, br * 2.4);
  }
  x.restore();
  x.clearRect(0, H - 38, W, 38);
  return textura(c, { rep: [1, 1], mip: true });
}

// Halo de un foco: centro blanco, brillo cálido y destellos en cruz.
export function halo() {
  const S = 256;
  const { c, x } = lienzo(S, S);
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.12, "rgba(255,240,200,0.85)");
  g.addColorStop(0.4, "rgba(255,200,120,0.22)");
  g.addColorStop(1, "rgba(255,180,90,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, S, S);
  x.globalCompositeOperation = "lighter";
  for (const a of [0, Math.PI / 2]) {
    x.save();
    x.translate(S / 2, S / 2);
    x.rotate(a);
    const gl = x.createLinearGradient(-S / 2, 0, S / 2, 0);
    gl.addColorStop(0, "rgba(255,230,180,0)");
    gl.addColorStop(0.5, "rgba(255,240,210,0.7)");
    gl.addColorStop(1, "rgba(255,230,180,0)");
    x.fillStyle = gl;
    x.fillRect(-S / 2, -2, S, 4);
    x.restore();
  }
  return textura(c, { rep: [1, 1], srgb: true });
}
