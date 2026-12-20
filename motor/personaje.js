// PERSONAJE: los "cabezones" de Dato y Gol.
// Planos, con contorno negro grueso, dibujados por código en un canvas y parados dentro del mundo 3D
// como recortes de cartón que miran a cámara. Cabeza grande con cachete, camiseta con mangas,
// short, medias con raya y botines: algo de figurita de álbum de los 90.
//
//   const p = crearPersonaje({ camiseta: { base: "#1b4fd8", detalle: "#ffd21a" }, pelo: "rulos" });
//   escena.add(p.objeto);
//   p.actualizar(t, { vista: "perfil", cara: "sorpresa", ... }, camara);  // en cada cuadro
//
// Vistas: "frente", "perfil" (mira a la izquierda; `espejo: true` lo da vuelta) y "espalda".
// Caras: "normal", "sorpresa", "sudor" (gota), "furia", "duda", "risa", "desorbitados" (ojos que se salen,
// grito) y "roja" (cara roja que sube como un termómetro, humo por las orejas). Se cambian de golpe.
// Movimiento: nadie queda quieto (respira, se balancea, da saltitos si `habla`); aplastar/estirar, giro,
// alzar y desliz se hacen en 3D sin redibujar. Poses listas: poseCorrida, posePatada, poseEstirada.
// Extras (opciones): capucha (verdugo), camiseta.diseno "traje" (saco, camisa y corbata) con mangaLarga,
// bufanda, termometro (en la boca) y taza (en la mano derecha, de frente).

import * as THREE from "three";
import { hash, ruido1, clamp } from "./azar.js";

const W = 760; // unidades lógicas del dibujo
const H = 1100;
const PIE = 1080;
const CX = 380;
const LINEA = "#121014";
const GROSOR = 12;

// ---------- utilidades de dibujo ----------

function oscurecer(hex, k) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return "#" + c.getHexString();
}

// Curva suave cerrada que pasa por los puntos (Catmull-Rom a Bézier).
function curva(x, pts, cerrada = true) {
  const n = pts.length;
  x.beginPath();
  x.moveTo(pts[0][0], pts[0][1]);
  const lim = cerrada ? n : n - 1;
  for (let i = 0; i < lim; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const a = cerrada || i > 0 ? p0 : p1;
    const d = cerrada || i < n - 2 ? p3 : p2;
    x.bezierCurveTo(
      p1[0] + (p2[0] - a[0]) / 6, p1[1] + (p2[1] - a[1]) / 6,
      p2[0] - (d[0] - p1[0]) / 6, p2[1] - (d[1] - p1[1]) / 6,
      p2[0], p2[1],
    );
  }
  if (cerrada) x.closePath();
}

function rellenarYContornear(x, relleno, grosor = GROSOR) {
  x.fillStyle = relleno;
  x.fill();
  x.lineWidth = grosor;
  x.strokeStyle = LINEA;
  x.lineJoin = "round";
  x.lineCap = "round";
  x.stroke();
}

// Miembro (brazo/pierna) como trazo grueso con contorno: primero negro ancho, después el color.
function miembro(x, pts, ancho, color) {
  x.lineCap = "round";
  x.lineJoin = "round";
  x.beginPath();
  x.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
  x.strokeStyle = LINEA;
  x.lineWidth = ancho + GROSOR * 2;
  x.stroke();
  x.strokeStyle = color;
  x.lineWidth = ancho;
  x.stroke();
}

function tramo(x, pts, ancho, color) {
  x.lineCap = "butt";
  x.lineJoin = "round";
  x.beginPath();
  x.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
  x.strokeStyle = color;
  x.lineWidth = ancho;
  x.stroke();
}

function elipse(cx, cy, rx, ry, n = 20, temblor = null, sal = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    let px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry;
    if (temblor) { px += temblor(i, sal); py += temblor(i, sal + 7); }
    pts.push([px, py]);
  }
  return pts;
}

// Cabeza "bocha": rectángulo muy redondeado, un poco más ancho en los cachetes.
function puntosCabeza(cx, cy, rx, ry, temblor) {
  const pts = [];
  const n = 28, e = 2.7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const c = Math.cos(a), s = Math.sin(a);
    let px = Math.sign(c) * Math.pow(Math.abs(c), 2 / e) * rx;
    let py = Math.sign(s) * Math.pow(Math.abs(s), 2 / e) * ry;
    if (s > 0) px *= 1 + 0.04 * s; // cachetes
    if (s < 0) px *= 1 - 0.05 * -s;
    pts.push([cx + px + temblor(i, 1), cy + py + temblor(i, 2)]);
  }
  return pts;
}

// ---------- caras ----------

function ojos(x, cx, cy, cara, mirar, sep, temblor, perfil) {
  const lista = perfil ? [[cx - 70, 0]] : [[cx - sep, -1], [cx + sep, 1]];
  if (cara === "risa") {
    // ojos cerrados de la risa: dos arcos hacia arriba
    for (const [ox, lado] of lista) {
      x.lineCap = "round"; x.strokeStyle = LINEA; x.lineWidth = 14;
      x.beginPath();
      x.moveTo(ox - 32, cy + 10 + temblor(1, 40 + lado));
      x.quadraticCurveTo(ox, cy - 34, ox + 32, cy + 10 + temblor(2, 40 + lado));
      x.stroke();
    }
    return;
  }
  if (cara === "llanto") {
    // ojos apretados del llanto: dos "v" acostadas que miran hacia la nariz
    for (const [ox, lado] of lista) {
      x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = LINEA; x.lineWidth = 14;
      const d = perfil ? 1 : lado;
      x.beginPath();
      x.moveTo(ox + d * 30, cy - 18 + temblor(1, 44 + lado));
      x.lineTo(ox - d * 22, cy + 2);
      x.lineTo(ox + d * 30, cy + 20 + temblor(2, 44 + lado));
      x.stroke();
    }
    return;
  }
  if (cara === "guiño") {
    // un ojo cerrado (arco) y el otro abierto mirando a cámara
    lista.forEach(([ox, lado], i) => {
      if (i === 0 && !perfil) {
        x.lineCap = "round"; x.strokeStyle = LINEA; x.lineWidth = 14;
        x.beginPath(); x.moveTo(ox - 32, cy + 4); x.quadraticCurveTo(ox, cy + 26, ox + 32, cy + 4); x.stroke();
        return;
      }
      curva(x, elipse(ox, cy, 36, 46, 14, temblor, 30 + lado));
      rellenarYContornear(x, "#ffffff", 9);
      x.fillStyle = LINEA; x.beginPath(); x.arc(ox - 4, cy + 4, 15, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#ffffff"; x.beginPath(); x.arc(ox - 9, cy - 2, 5, 0, Math.PI * 2); x.fill();
    });
    return;
  }
  if (cara === "borracho") {
    // ojos a media asta: párpado pesado que tapa la mitad de arriba, pupilas que no coinciden
    for (const [ox, lado] of lista) {
      const rx = 36, ry = 40, oy = cy + 6;
      curva(x, elipse(ox, oy, rx, ry, 14, temblor, 30 + lado));
      rellenarYContornear(x, "#fff4ec", 9);
      x.fillStyle = LINEA;
      x.beginPath(); x.arc(ox + (lado === -1 ? 10 : -6), oy + 16, 13, 0, Math.PI * 2); x.fill();
      x.save();
      curva(x, elipse(ox, oy, rx + 8, ry + 8, 14, () => 0, 0));
      x.clip();
      x.fillStyle = oscurecer(x.__piel, 0.88);
      x.fillRect(ox - rx - 10, oy - ry - 10, rx * 2 + 20, ry + 8 + (lado === -1 ? 4 : -4));
      x.restore();
      x.lineWidth = 11; x.strokeStyle = LINEA; x.lineCap = "round";
      x.beginPath(); x.moveTo(ox - rx, oy - 2 + (lado === -1 ? 4 : -4)); x.lineTo(ox + rx, oy - 2 + (lado === -1 ? 4 : -4)); x.stroke();
    }
    return;
  }
  if (cara === "roja") cara = "furia"; // la cara roja tiene los ojos de la furia (el rojo va en la piel)
  for (const [ox, lado] of lista) {
    let rx = 33, ry = 42, pr = 15;
    if (cara === "sorpresa") { rx = 40; ry = 52; pr = 9; }
    if (cara === "desorbitados") {
      // ojos que se salen de la cara: enormes, pupila mínima y venitas rojas
      rx = 60; ry = 74; pr = 8;
      const oy = cy - 14;
      curva(x, elipse(ox, oy, rx, ry, 16, temblor, 30 + lado));
      rellenarYContornear(x, "#ffffff", 11);
      x.save();
      curva(x, elipse(ox, oy, rx - 4, ry - 4, 16, temblor, 30 + lado));
      x.clip();
      x.strokeStyle = "#e0303a"; x.lineWidth = 4; x.lineCap = "round";
      for (let k = 0; k < 5; k++) {
        const a = k * 1.25 + lado;
        const r0 = ry - 2, r1 = ry * 0.45;
        x.beginPath();
        x.moveTo(ox + Math.cos(a) * r0, oy + Math.sin(a) * r0);
        x.quadraticCurveTo(ox + Math.cos(a + 0.2) * (r0 + r1) / 2, oy + Math.sin(a + 0.2) * (r0 + r1) / 2, ox + Math.cos(a) * r1, oy + Math.sin(a) * r1);
        x.stroke();
      }
      x.restore();
      const mx = clamp(mirar[0], -1, 1) * 10, my = clamp(mirar[1], -1, 1) * 10;
      x.fillStyle = LINEA;
      x.beginPath(); x.arc(ox + mx, oy + my, pr, 0, Math.PI * 2); x.fill();
      continue;
    }
    if (cara === "furia") { ry = 30; pr = 12; }
    if (cara === "duda") { if (lado === -1) { rx = 28; ry = 32; } else { rx = 38; ry = 48; } pr = 12; }
    const oy = cy + (cara === "furia" ? 8 : 0);
    curva(x, elipse(ox, oy, rx, ry, 14, temblor, 30 + lado));
    rellenarYContornear(x, "#ffffff", 9);
    const mx = clamp(mirar[0], -1, 1) * (rx - pr - 6), my = clamp(mirar[1], -1, 1) * (ry - pr - 6);
    x.fillStyle = LINEA;
    x.beginPath();
    x.arc(ox + mx, oy + my, pr, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = "#ffffff";
    x.beginPath();
    x.arc(ox + mx - pr * 0.35, oy + my - pr * 0.4, pr * 0.32, 0, Math.PI * 2);
    x.fill();
    if (cara === "furia") {
      // párpado de enojo
      x.fillStyle = x.__piel;
      x.beginPath();
      x.moveTo(ox - rx - 6, oy - ry - 8);
      x.lineTo(ox + rx + 6, oy - ry - 8);
      x.lineTo(ox + rx + 6, oy - ry * (lado === -1 ? 0.1 : 0.9));
      x.lineTo(ox - rx - 6, oy - ry * (lado === -1 ? 0.9 : 0.1));
      x.closePath();
      x.fill();
      x.lineWidth = 9; x.strokeStyle = LINEA;
      x.beginPath();
      x.moveTo(ox + rx + 4, oy - ry * (lado === -1 ? 0.1 : 0.9));
      x.lineTo(ox - rx - 4, oy - ry * (lado === -1 ? 0.9 : 0.1));
      x.stroke();
    }
  }
}

function cejas(x, cx, cy, cara, sep, perfil, temblor) {
  if (cara === "roja") cara = "furia";
  const lista = perfil ? [[cx - 70, 0]] : [[cx - sep, -1], [cx + sep, 1]];
  for (const [ox, lado] of lista) {
    let y0 = cy - 62, inc = 0, arco = -6;
    if (cara === "sorpresa") { y0 = cy - 92; arco = -14; }
    if (cara === "desorbitados") { y0 = cy - 108; arco = -20; }
    if (cara === "furia") { y0 = cy - 44; inc = 24; arco = 2; }
    if (cara === "sudor") { y0 = cy - 66; inc = -18; }
    if (cara === "duda") { if (lado === -1) { y0 = cy - 48; inc = 8; } else { y0 = cy - 92; arco = -12; } }
    if (cara === "risa" || cara === "guiño") { y0 = cy - 80; arco = -12; }
    if (cara === "llanto") { y0 = cy - 60; inc = -22; }
    if (cara === "borracho") { y0 = cy - 70; inc = lado === -1 ? 10 : -14; }
    const l = perfil ? -1 : lado;
    const a = [ox - 34, y0 + inc * (l === -1 ? -1 : 1) * -1 + temblor(1, 50 + lado)];
    const b = [ox + 34, y0 + inc * (l === -1 ? 1 : -1) * -1 + temblor(2, 50 + lado)];
    // la ceja interna baja en furia y sube en preocupación
    const inner = lado === -1 ? b : a;
    const outer = lado === -1 ? a : b;
    if (cara === "furia") { inner[1] = y0 + 18; outer[1] = y0 - 12; }
    if (cara === "sudor" || cara === "llanto") { inner[1] = y0 - 14; outer[1] = y0 + 6; }
    x.lineCap = "round";
    x.strokeStyle = LINEA;
    x.lineWidth = 17;
    x.beginPath();
    x.moveTo(a[0], a[1]);
    x.quadraticCurveTo(ox, (a[1] + b[1]) / 2 + arco, b[0], b[1]);
    x.stroke();
  }
}

function boca(x, cx, cy, cara, temblor, perfil) {
  const bx = perfil ? cx - 85 : cx;
  const by = cy + 92;
  x.lineCap = "round";
  x.strokeStyle = LINEA;
  if (cara === "normal") {
    x.lineWidth = 10;
    x.beginPath();
    x.moveTo(bx - 34, by - 4 + temblor(1, 60));
    x.quadraticCurveTo(bx, by + 16, bx + 34, by - 6 + temblor(2, 60));
    x.stroke();
  } else if (cara === "sorpresa") {
    curva(x, elipse(bx, by + 10, 24, 34, 12, temblor, 61));
    rellenarYContornear(x, "#5a1a22", 9);
    x.fillStyle = "#e8606a";
    x.beginPath(); x.ellipse(bx, by + 28, 14, 10, 0, 0, Math.PI * 2); x.fill();
  } else if (cara === "sudor") {
    x.lineWidth = 9;
    x.beginPath();
    x.moveTo(bx - 36, by + 6);
    for (let i = 1; i <= 6; i++) x.lineTo(bx - 36 + i * 12, by + 6 + (i % 2 ? -7 : 7));
    x.stroke();
  } else if (cara === "desorbitados") {
    // grito mudo: boca muy abierta, alta, con lengua
    curva(x, elipse(bx, by + 22, 34, 50, 14, temblor, 62));
    rellenarYContornear(x, "#4a1018", 10);
    x.fillStyle = "#e8606a";
    x.beginPath(); x.ellipse(bx, by + 52, 22, 14, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(bx - 22, by - 22, 44, 9);
  } else if (cara === "furia" || cara === "roja") {
    x.beginPath();
    x.roundRect(bx - 46, by - 6, 92, 38, 10);
    rellenarYContornear(x, "#ffffff", 9);
    x.lineWidth = 5;
    x.beginPath();
    for (const dx of [-23, 0, 23]) { x.moveTo(bx + dx, by - 6); x.lineTo(bx + dx, by + 32); }
    x.moveTo(bx - 46, by + 13); x.lineTo(bx + 46, by + 13);
    x.stroke();
  } else if (cara === "llanto") {
    // boca abierta hacia abajo, temblando (berrinche de llanto)
    const tb = temblor(3, 63) * 1.5;
    x.beginPath();
    x.moveTo(bx - 46, by + 40 + tb);
    x.quadraticCurveTo(bx, by - 20, bx + 46, by + 40 - tb);
    x.quadraticCurveTo(bx, by + 30, bx - 46, by + 40 + tb);
    x.closePath();
    rellenarYContornear(x, "#5a1a22", 9);
  } else if (cara === "borracho") {
    // sonrisa torcida y floja, con la lengua asomando de un lado
    x.lineWidth = 10;
    x.beginPath();
    x.moveTo(bx - 44, by + 2);
    x.bezierCurveTo(bx - 20, by + 30, bx + 20, by + 26, bx + 46, by - 14);
    x.stroke();
    x.beginPath(); x.ellipse(bx + 20, by + 26, 15, 12, 0.3, 0, Math.PI); rellenarYContornear(x, "#e8606a", 7);
  } else if (cara === "guiño") {
    // sonrisa pícara de costado
    x.lineWidth = 11;
    x.beginPath();
    x.moveTo(bx - 40, by + 4);
    x.quadraticCurveTo(bx + 4, by + 34, bx + 44, by - 10);
    x.stroke();
  } else if (cara === "risa") {
    // boca abierta en "D", con dientes arriba y lengua
    x.beginPath();
    x.moveTo(bx - 52, by - 8);
    x.quadraticCurveTo(bx, by - 2, bx + 52, by - 8);
    x.quadraticCurveTo(bx + 46, by + 62, bx, by + 66);
    x.quadraticCurveTo(bx - 46, by + 62, bx - 52, by - 8);
    x.closePath();
    rellenarYContornear(x, "#5a1a22", 9);
    x.save(); x.clip();
    x.fillStyle = "#ffffff"; x.fillRect(bx - 60, by - 12, 120, 20);
    x.fillStyle = "#e8606a"; x.beginPath(); x.ellipse(bx, by + 58, 30, 18, 0, 0, Math.PI * 2); x.fill();
    x.restore();
  } else if (cara === "duda") {
    x.lineWidth = 10;
    x.beginPath();
    x.moveTo(bx - 30, by + 10);
    x.bezierCurveTo(bx - 10, by - 6, bx + 8, by + 22, bx + 30, by);
    x.stroke();
  }
}

function extrasCara(x, cx, cy, cara, t, perfil) {
  if (cara === "llanto") {
    // dos chorros de lágrimas que saltan para los costados (de dibujo animado), a 12 por segundo
    const f = Math.floor(t * 12);
    for (const lado of perfil ? [-1] : [-1, 1]) {
      const ox = cx + lado * 64 * (perfil ? 1.1 : 1);
      for (let i = 0; i < 4; i++) {
        const k = ((f + i * 3) % 12) / 12;
        const gx = ox + lado * (30 + k * 150), gy = cy + 10 - Math.sin(k * Math.PI) * 60 + k * 120;
        curva(x, elipse(gx, gy, 18 - k * 6, 22 - k * 6, 10, () => 0, 0));
        rellenarYContornear(x, "#8fd3ff", 6);
      }
    }
  }
  if (cara === "borracho") {
    // cachetes y nariz colorados
    x.fillStyle = "rgba(230,40,60,0.45)";
    const cl = perfil ? [[cx - 60, cy + 64]] : [[cx - 105, cy + 64], [cx + 105, cy + 64]];
    for (const [px, py] of cl) { x.beginPath(); x.ellipse(px, py, 40, 26, 0, 0, Math.PI * 2); x.fill(); }
    x.beginPath(); x.ellipse(perfil ? cx - 150 : cx + 2, cy + 44, 24, 20, 0, 0, Math.PI * 2);
    rellenarYContornear(x, "#e0505e", 8);
  }
  if (cara === "sudor") {
    const gotas = [[cx + 150, cy - 90, 1], [cx + 172, cy - 10, 0.8], [cx - 160, cy - 60, 0.7]];
    gotas.forEach(([gx, gy, s], i) => {
      if (perfil && i === 2) return;
      const caida = ((t * 0.9 + i * 0.37) % 1) * 30;
      x.save();
      x.translate(gx, gy + caida);
      x.scale(s, s);
      x.beginPath();
      x.moveTo(0, -36);
      x.bezierCurveTo(14, -10, 22, 4, 22, 14);
      x.arc(0, 14, 22, 0, Math.PI);
      x.bezierCurveTo(-22, 4, -14, -10, 0, -36);
      rellenarYContornear(x, "#8fd3ff", 8);
      x.fillStyle = "#ffffff";
      x.beginPath(); x.ellipse(-8, 10, 5, 8, 0.4, 0, Math.PI * 2); x.fill();
      x.restore();
    });
  }
  if (cara === "desorbitados") {
    // rayitas de susto alrededor de la cabeza
    x.save();
    x.strokeStyle = LINEA; x.lineWidth = 10; x.lineCap = "round";
    const vib = Math.floor(t * 12) % 2 ? 6 : 0;
    for (const [a, r0] of [[-2.5, 205], [-2.1, 215], [-1.0, 215], [-0.6, 205]]) {
      if (perfil && a < -1.5) continue;
      x.beginPath();
      x.moveTo(cx + Math.cos(a) * (r0 + vib), cy + Math.sin(a) * (r0 + vib));
      x.lineTo(cx + Math.cos(a) * (r0 + 50 + vib), cy + Math.sin(a) * (r0 + 50 + vib));
      x.stroke();
    }
    x.restore();
  }
  if (cara === "roja") {
    // humo por las orejas: bolitas blancas que suben y crecen
    x.save();
    for (const lado of perfil ? [1] : [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const f = (t * 1.6 + i / 3) % 1;
        const ox = cx + lado * (perfil ? 60 : 178) + lado * f * 70, oy = cy + 10 - f * 150;
        const r = 16 + f * 30;
        x.globalAlpha = 1 - f * 0.7;
        curva(x, elipse(ox, oy, r, r * 0.85, 10, () => 0, 0));
        rellenarYContornear(x, "#f4f1f6", 7);
      }
    }
    x.restore();
  }
  if (cara === "furia" || cara === "roja") {
    // vena
    x.save();
    x.translate(cx + 105, cy - 120);
    x.strokeStyle = "#c0182a";
    x.lineWidth = 11;
    x.lineCap = "round";
    for (const r of [0, 1, 2, 3]) {
      const a = r * Math.PI / 2 + Math.PI / 4;
      x.beginPath();
      x.arc(Math.cos(a) * 22, Math.sin(a) * 22, 14, a + Math.PI * 0.6, a + Math.PI * 1.4);
      x.stroke();
    }
    x.restore();
  }
  if (cara === "duda") {
    const sube = Math.sin(t * 3) * 6;
    x.save();
    x.font = `900 150px "Archivo Black", Montserrat, sans-serif`;
    x.textAlign = "center";
    x.lineWidth = 16;
    x.strokeStyle = LINEA;
    x.lineJoin = "round";
    x.strokeText("?", cx + 200, cy - 150 + sube);
    x.fillStyle = "#ffd21a";
    x.fillText("?", cx + 200, cy - 150 + sube);
    x.restore();
  }
}

// ---------- pelo y sombreros ----------

function peloAtras(x, o, cx, cy, temblor) {
  if (o.pelo === "rulos") {
    // melena de los 90 que cae atrás de la cabeza
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI * (0.95 + i / 16 * 1.1);
      pts.push([cx + Math.cos(a) * 190 + temblor(i, 70), cy + Math.sin(a) * 175 + temblor(i, 71)]);
    }
    pts.push([cx + 185, cy + 150], [cx + 150, cy + 195], [cx - 150, cy + 195], [cx - 185, cy + 150]);
    curva(x, pts);
    rellenarYContornear(x, o.colorPelo);
  } else if (o.pelo === "afro") {
    const pts = [];
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const r = 215 + (i % 2 ? 12 : -6);
      pts.push([cx + Math.cos(a) * r, cy - 40 + Math.sin(a) * r * 0.92]);
    }
    curva(x, pts);
    rellenarYContornear(x, o.colorPelo);
  }
}

function peloAdelante(x, o, cx, cy, temblor, vista) {
  const c = o.colorPelo;
  if (o.pelo === "rulos" || o.pelo === "vincha") {
    const pts = [];
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (1.08 + (i / n) * 0.84);
      const r = 150 + (i % 2 ? 22 : 0);
      pts.push([cx + Math.cos(a) * r * 1.08 + temblor(i, 80), cy - 25 + Math.sin(a) * r + temblor(i, 81)]);
    }
    const flequillo = vista === "espalda" ? 140 : 40;
    pts.push([cx + 150, cy - 40], [cx + 90, cy - 105 + flequillo * 0.2], [cx, cy - 92 + flequillo * 0.3], [cx - 90, cy - 108 + flequillo * 0.2], [cx - 150, cy - 40]);
    curva(x, pts);
    rellenarYContornear(x, c);
    if (o.pelo === "vincha") {
      x.beginPath();
      x.moveTo(cx - 162, cy - 82);
      x.quadraticCurveTo(cx, cy - 128, cx + 162, cy - 82);
      x.lineTo(cx + 158, cy - 50);
      x.quadraticCurveTo(cx, cy - 96, cx - 158, cy - 50);
      x.closePath();
      rellenarYContornear(x, o.colorVincha || "#ffffff");
    }
  } else if (o.pelo === "rapado") {
    x.beginPath();
    x.moveTo(cx - 158, cy - 30);
    x.quadraticCurveTo(cx - 150, cy - 175, cx, cy - 178);
    x.quadraticCurveTo(cx + 150, cy - 175, cx + 158, cy - 30);
    x.quadraticCurveTo(cx + 120, cy - 110, cx, cy - 115);
    x.quadraticCurveTo(cx - 120, cy - 110, cx - 158, cy - 30);
    x.closePath();
    rellenarYContornear(x, c, 10);
  } else if (o.pelo === "afro") {
    x.beginPath();
    x.moveTo(cx - 160, cy - 40);
    x.quadraticCurveTo(cx, cy - 140, cx + 160, cy - 40);
    x.lineTo(cx + 150, cy - 150);
    x.lineTo(cx - 150, cy - 150);
    x.closePath();
    x.fillStyle = c;
    x.fill();
  }
  if (o.sombrero === "piluso") {
    const s = o.colorSombrero || "#ffd21a";
    x.beginPath();
    x.moveTo(cx - 205, cy - 70);
    x.quadraticCurveTo(cx, cy - 30, cx + 205, cy - 70);
    x.quadraticCurveTo(cx + 175, cy - 112, cx + 132, cy - 112);
    x.lineTo(cx - 132, cy - 112);
    x.quadraticCurveTo(cx - 175, cy - 112, cx - 205, cy - 70);
    x.closePath();
    rellenarYContornear(x, oscurecer(s, 0.92));
    x.beginPath();
    x.moveTo(cx - 135, cy - 105);
    x.bezierCurveTo(cx - 130, cy - 215, cx + 130, cy - 215, cx + 135, cy - 105);
    x.quadraticCurveTo(cx, cy - 92, cx - 135, cy - 105);
    rellenarYContornear(x, s);
    x.beginPath();
    x.moveTo(cx - 133, cy - 128);
    x.quadraticCurveTo(cx, cy - 115, cx + 133, cy - 128);
    x.lineTo(cx + 131, cy - 150);
    x.quadraticCurveTo(cx, cy - 138, cx - 131, cy - 150);
    x.closePath();
    rellenarYContornear(x, o.colorCinta || "#1b4fd8", 8);
  }
}

// cámara de fotos de los 90 (para los fotógrafos de atrás del arco)
function camaraDeFoto(x, cx, cy, t, o) {
  x.beginPath();
  x.roundRect(cx - 120, cy - 70, 240, 140, 22);
  rellenarYContornear(x, "#2a2a30");
  x.fillStyle = "#4a4a55";
  x.fillRect(cx - 108, cy - 58, 70, 22);
  // flash arriba
  x.beginPath();
  x.roundRect(cx - 60, cy - 128, 120, 58, 10);
  rellenarYContornear(x, "#d9d9de", 10);
  const destello = o.destellos && o.destellos.some((d) => t >= d && t < d + 0.07);
  x.fillStyle = destello ? "#ffffff" : "#f6f0c8";
  x.fillRect(cx - 46, cy - 118, 92, 36);
  // lente
  for (const [r, c] of [[84, "#1d1d22"], [64, "#3a3a44"], [42, "#0f1020"]]) {
    x.beginPath(); x.arc(cx + 10, cy + 6, r, 0, Math.PI * 2);
    rellenarYContornear(x, c, r === 84 ? GROSOR : 6);
  }
  x.fillStyle = "rgba(170,200,255,0.65)";
  x.beginPath(); x.ellipse(cx - 4, cy - 10, 14, 9, -0.6, 0, Math.PI * 2); x.fill();
  // manos a los costados
  for (const lado of [-1, 1]) {
    curva(x, elipse(cx + lado * 128, cy + 18, 30, 34, 12, () => 0, 0));
    rellenarYContornear(x, o.piel, 10);
  }
  return destello;
}

// ---------- el dibujo completo ----------

function dibujar(x, o, e, t, temblor) {
  const vista = e.vista || "frente";
  const perfil = vista === "perfil";
  const espalda = vista === "espalda";
  const cara = e.cara || "normal";
  const piel = o.piel;
  x.__piel = cara === "furia" ? "#c9505a" : cara === "roja" ? "#e0382c" : piel;
  const pielCara = x.__piel;
  const cam = o.camiseta;

  x.save();
  // aplastar/estirar (squash) y saltito (salto) ya no se dibujan acá: los hace el cartón en 3D
  // (crearPersonaje), así no hay que redibujar el canvas en cada cuadro.
  if (e.inclinar) {
    x.translate(CX, PIE);
    x.rotate(e.inclinar);
    x.translate(-CX, -PIE);
  }

  // sombra de contacto la pone el mundo; acá solo el dibujo
  const hx = CX, hy = 300; // centro de la cabeza
  const cadera = [CX, 735];

  // --- piernas ---
  const piernaAncho = 58;
  const dibujaPierna = (px, py, ang, rod, lejos) => {
    const l1 = 135, l2 = 165;
    const k = [px - Math.sin(ang) * l1, py + Math.cos(ang) * l1];
    const a2 = ang - rod;
    const p = [k[0] - Math.sin(a2) * l2, k[1] + Math.cos(a2) * l2];
    const tono = lejos ? 0.82 : 1;
    miembro(x, [[px, py], k, p], piernaAncho, oscurecer(piel, tono));
    // media
    const m0 = [k[0] - Math.sin(a2) * 28, k[1] + Math.cos(a2) * 28];
    tramo(x, [m0, p], piernaAncho, oscurecer(o.medias, tono));
    const r0 = [k[0] - Math.sin(a2) * 46, k[1] + Math.cos(a2) * 46];
    const r1 = [k[0] - Math.sin(a2) * 62, k[1] + Math.cos(a2) * 62];
    tramo(x, [r0, r1], piernaAncho, oscurecer(o.rayaMedia || cam.base, tono));
    // botín
    x.save();
    x.translate(p[0], p[1]);
    x.rotate(-a2 * 0.6);
    const adelante = perfil ? -1 : (px < CX ? -0.35 : 0.35);
    x.beginPath();
    x.moveTo(-34, -18);
    x.lineTo(34, -18);
    x.quadraticCurveTo(40 + adelante * 30, 22, 10 + adelante * 46, 26);
    x.lineTo(-30, 26);
    x.quadraticCurveTo(-40, 10, -34, -18);
    rellenarYContornear(x, oscurecer(o.botines, tono), 10);
    x.strokeStyle = "#f2f2f2";
    x.lineWidth = 6;
    x.beginPath(); x.moveTo(-20, 2); x.lineTo(14, -10); x.stroke();
    x.restore();
    return p;
  };

  let pies = [];
  if (perfil) {
    const pl = e.piernas || {};
    pies.push(dibujaPierna(cadera[0] + 10, cadera[1], pl.cadera2 ?? -0.1, pl.rodilla2 ?? 0.05, true));
  }

  // --- brazo de atrás (perfil) ---
  const hombroY = 495;
  const brazo = (sx, sy, ang, lejos, largoManga) => {
    const l = 235;
    const codo = [sx + Math.sin(ang) * l * 0.5, sy + Math.cos(ang) * l * 0.5];
    const ang2 = ang + (e.codo || 0) * Math.sign(ang || 1);
    const mano = [codo[0] + Math.sin(ang2) * l * 0.5, codo[1] + Math.cos(ang2) * l * 0.5];
    const tono = lejos ? 0.82 : 1;
    miembro(x, [[sx, sy], codo, mano], 50, oscurecer(piel, tono));
    const mangaFin = o.arquero || o.mangaLarga ? 0.92 : largoManga;
    const mf = [sx + (mano[0] - sx) * mangaFin, sy + (mano[1] - sy) * mangaFin];
    const codoManga = o.arquero || o.mangaLarga;
    miembro(x, [[sx, sy], codoManga ? codo : mf, ...(codoManga ? [mf] : [])], 64, oscurecer(cam.mangas || cam.base, tono));
    if (!o.arquero && cam.detalle) {
      const d0 = [sx + (mf[0] - sx) * 0.82, sy + (mf[1] - sy) * 0.82];
      tramo(x, [d0, mf], 64, oscurecer(cam.detalle, tono));
    }
    // mano
    const rm = o.arquero ? 40 : 29;
    curva(x, elipse(mano[0], mano[1] + 6, rm, rm * 1.05, 12, temblor, 90 + (lejos ? 1 : 0)));
    rellenarYContornear(x, o.arquero ? oscurecer(o.guantes || "#f4f4f4", tono) : oscurecer(piel, tono), 10);
    return mano;
  };

  const brazos = e.brazos || [0.12, 0.12];
  let manoBandera = null;
  if (perfil) brazo(CX + 18, hombroY, -(brazos[1] || 0), true, 0.38);
  else {
    // frente/espalda: dos brazos detrás del torso
    manoBandera = brazo(CX - 112, hombroY, -brazos[0], false, 0.38);
    x.__manoDer = brazo(CX + 112, hombroY, brazos[1], false, 0.38);
  }

  if (!perfil) {
    // de frente o de espaldas; con e.piernas se puede doblar una (ej.: de espaldas con la pierna atrás para patear)
    const ab = e.abrir || 0;
    const pl = e.piernas || {};
    pies.push(dibujaPierna(CX - 50, cadera[1], pl.cadera1 ?? -0.05 - ab, pl.rodilla1 ?? 0, false));
    pies.push(dibujaPierna(CX + 50, cadera[1], pl.cadera2 ?? 0.05 + ab, pl.rodilla2 ?? 0, false));
  }

  // --- short ---
  if (perfil) {
    x.beginPath();
    x.moveTo(CX - 95, 690);
    x.lineTo(CX + 95, 690);
    x.lineTo(CX + 100, 795);
    x.lineTo(CX - 100, 805);
    x.closePath();
  } else {
    x.beginPath();
    x.moveTo(CX - 130, 688);
    x.lineTo(CX + 130, 688);
    x.lineTo(CX + 140, 800);
    x.lineTo(CX + 8, 806);
    x.lineTo(CX, 770);
    x.lineTo(CX - 8, 806);
    x.lineTo(CX - 140, 800);
    x.closePath();
  }
  rellenarYContornear(x, o.short);

  // --- torso (camiseta) ---
  const tPts = perfil
    ? [[CX - 70, 455], [CX + 80, 455], [CX + 105, 520], [CX + 100, 720], [CX - 96, 724], [CX - 105, 520]]
    : [[CX - 62, 450], [CX + 62, 450], [CX + 150, 488], [CX + 138, 560], [CX + 132, 724], [CX - 132, 724], [CX - 138, 560], [CX - 150, 488]];
  const caminoTorso = () => {
    x.beginPath();
    x.moveTo(tPts[0][0], tPts[0][1]);
    for (const p of tPts.slice(1)) x.lineTo(p[0] + temblor(p[0], 3) * 0.5, p[1] + temblor(p[1], 4) * 0.5);
    x.closePath();
  };
  caminoTorso();
  rellenarYContornear(x, cam.base);
  // diseño de la camiseta (recortado al torso)
  x.save();
  x.clip();
  if (cam.diseno === "rayas") {
    x.fillStyle = cam.detalle;
    for (let i = -4; i <= 4; i++) x.fillRect(CX + i * 56 - 14, 440, 28, 300);
  } else if (cam.diseno === "banda") {
    x.fillStyle = cam.detalle;
    x.beginPath();
    x.moveTo(CX - 160, 470); x.lineTo(CX - 90, 450); x.lineTo(CX + 170, 700); x.lineTo(CX + 100, 740);
    x.closePath(); x.fill();
  } else if (cam.diseno === "costados" && !perfil) {
    x.fillStyle = cam.detalle;
    x.fillRect(CX - 150, 470, 36, 260);
    x.fillRect(CX + 114, 470, 36, 260);
  } else if (cam.diseno === "pecho") {
    x.fillStyle = cam.detalle;
    x.fillRect(CX - 160, 545, 320, 44);
  } else if (cam.diseno === "traje" && !espalda) {
    // camisa en V, corbata y solapas del saco
    x.fillStyle = "#f4f1ea";
    x.beginPath(); x.moveTo(CX - 62, 448); x.lineTo(CX + 62, 448); x.lineTo(CX + 14, 640); x.lineTo(CX - 14, 640); x.closePath(); x.fill();
    x.fillStyle = cam.corbata || "#b8202a";
    x.beginPath(); x.moveTo(CX - 16, 468); x.lineTo(CX + 16, 468); x.lineTo(CX + 26, 600); x.lineTo(CX, 640); x.lineTo(CX - 26, 600); x.closePath(); x.fill();
    x.lineWidth = 6; x.strokeStyle = LINEA; x.stroke();
    x.fillStyle = oscurecer(cam.base, 0.78);
    for (const lado of [-1, 1]) {
      x.beginPath();
      x.moveTo(CX + lado * 62, 448); x.lineTo(CX + lado * 92, 470); x.lineTo(CX + lado * 70, 540); x.lineTo(CX + lado * 16, 650); x.lineTo(CX + lado * 22, 600);
      x.closePath(); x.fill();
      x.lineWidth = 6; x.strokeStyle = LINEA; x.stroke();
    }
    x.fillStyle = "#e9e2cf";
    for (const by of [670, 705]) { x.beginPath(); x.arc(CX + 30, by, 7, 0, Math.PI * 2); x.fill(); }
    // faja cruzada (camiseta.faja = color): del hombro a la cadera, por encima del saco
    if (cam.faja) {
      x.beginPath();
      x.moveTo(CX - 150, 478); x.lineTo(CX - 96, 452); x.lineTo(CX + 150, 690); x.lineTo(CX + 132, 735); x.lineTo(CX + 96, 735);
      x.closePath();
      x.fillStyle = cam.faja; x.fill();
      x.lineWidth = 7; x.strokeStyle = LINEA; x.stroke();
      x.strokeStyle = "rgba(255,255,255,0.35)"; x.lineWidth = 6;
      x.beginPath(); x.moveTo(CX - 118, 470); x.lineTo(CX + 128, 706); x.stroke();
    }
  }
  // sombra de volumen (de un lado)
  x.fillStyle = "rgba(20,10,40,0.16)";
  x.beginPath();
  x.moveTo(CX + 60, 440); x.quadraticCurveTo(CX + 100, 600, CX + 70, 740); x.lineTo(CX + 200, 740); x.lineTo(CX + 200, 440);
  x.closePath(); x.fill();
  x.restore();
  // contorno del torso otra vez encima del diseño (antes repasaba el último camino dibujado, la sombra
  // de volumen, y quedaba un rectángulo fino al costado del personaje)
  caminoTorso();
  x.lineWidth = GROSOR; x.strokeStyle = LINEA; x.stroke();
  // la pelota abajo de la camiseta (el festejo del embarazo): estado `panza: true`
  if (e.panza && !espalda) {
    const px = perfil ? CX - 70 : CX, py = 630;
    x.beginPath(); x.ellipse(px, py, 128, 108, 0, 0, Math.PI * 2);
    x.fillStyle = cam.base; x.fill();
    x.save(); x.clip();
    if (cam.diseno === "banda") { x.fillStyle = cam.detalle; x.beginPath(); x.moveTo(px - 160, py - 160); x.lineTo(px - 90, py - 180); x.lineTo(px + 170, py + 70); x.lineTo(px + 100, py + 110); x.closePath(); x.fill(); }
    // la pelota se adivina debajo: gajos marcados en la tela
    x.strokeStyle = "rgba(20,16,20,0.28)"; x.lineWidth = 6;
    x.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i / 5) * Math.PI * 2; const qx = px + Math.cos(a) * 40, qy = py + Math.sin(a) * 40; i ? x.lineTo(qx, qy) : x.moveTo(qx, qy); } x.closePath(); x.stroke();
    x.fillStyle = "rgba(255,255,255,0.3)"; x.beginPath(); x.ellipse(px - 50, py - 44, 34, 22, -0.5, 0, Math.PI * 2); x.fill();
    x.restore();
    x.beginPath(); x.ellipse(px, py, 128, 108, 0, 0, Math.PI * 2);
    x.lineWidth = GROSOR; x.strokeStyle = LINEA; x.stroke();
  }
  // cuello
  if (!perfil) {
    x.beginPath();
    if (espalda) { x.moveTo(CX - 62, 452); x.quadraticCurveTo(CX, 472, CX + 62, 452); }
    else { x.moveTo(CX - 62, 452); x.lineTo(CX, 510); x.lineTo(CX + 62, 452); }
    x.lineWidth = 22; x.strokeStyle = cam.detalle || "#ffffff"; x.stroke();
    x.lineWidth = 8; x.strokeStyle = LINEA; x.stroke();
  }
  if (espalda && o.numero) {
    x.font = `900 170px "Archivo Black", Montserrat, sans-serif`;
    x.textAlign = "center"; x.textBaseline = "middle";
    x.lineWidth = 12; x.strokeStyle = LINEA; x.lineJoin = "round";
    x.strokeText(o.numero, CX, 600);
    x.fillStyle = cam.detalle || "#fff"; x.fillText(o.numero, CX, 600);
  }

  // brazo de adelante (perfil)
  if (perfil) {
    const pl = e.piernas || {};
    pies.push(dibujaPierna(cadera[0] - 10, cadera[1], pl.cadera1 ?? 0.1, pl.rodilla1 ?? 0.05, false));
    x.__manoDer = brazo(CX - 10, hombroY, brazos[0], false, 0.38);
  }
  // dónde quedaron las manos (unidades del dibujo): para que la utilería las siga (`personaje.manos()`)
  o.__manos = { izq: manoBandera || x.__manoDer, der: x.__manoDer || manoBandera };

  // bandera de hincha
  if (o.bandera && manoBandera) {
    const [mx, my] = manoBandera;
    const ond = Math.sin(t * 6) * 10;
    x.strokeStyle = LINEA; x.lineWidth = 16;
    x.beginPath(); x.moveTo(mx, my + 20); x.lineTo(mx - 10, my - 260); x.stroke();
    x.strokeStyle = "#c8a46a"; x.lineWidth = 8; x.stroke();
    x.beginPath();
    x.moveTo(mx - 10, my - 255);
    x.quadraticCurveTo(mx - 110, my - 255 + ond, mx - 210, my - 245);
    x.lineTo(mx - 210, my - 135);
    x.quadraticCurveTo(mx - 110, my - 145 - ond, mx - 10, my - 145);
    x.closePath();
    x.save(); x.clip();
    x.fillStyle = o.bandera[0]; x.fillRect(mx - 220, my - 270, 80, 140);
    x.fillStyle = o.bandera[1]; x.fillRect(mx - 145, my - 270, 75, 140);
    x.fillStyle = o.bandera[0]; x.fillRect(mx - 75, my - 270, 80, 140);
    x.restore();
    x.lineWidth = 10; x.strokeStyle = LINEA; x.stroke();
  }

  // --- cabeza ---
  x.save();
  const cabezazo = e.cabeza || 0;
  x.translate(hx, hy + 150);
  x.rotate(cabezazo);
  x.translate(-hx, -(hy + 150));
  // cuello
  x.beginPath();
  x.roundRect(hx - 42 + (perfil ? 12 : 0), hy + 130, 84, 70, 20);
  rellenarYContornear(x, oscurecer(piel, 0.86));
  peloAtras(x, o, hx, hy, temblor);
  // orejas
  const orejas = perfil ? [[hx + 48, 1]] : [[hx - 162, -1], [hx + 162, 1]];
  for (const [ox] of orejas) {
    curva(x, elipse(ox, hy + 18, 30, 38, 12, temblor, 95 + ox));
    rellenarYContornear(x, oscurecer(pielCara, 0.95), 10);
  }
  // cabeza
  const rx = perfil ? 152 : 160, ry = 170;
  curva(x, puntosCabeza(hx + (perfil ? 4 : 0), hy, rx, ry, temblor));
  rellenarYContornear(x, pielCara);
  // sombra suave del lado
  x.save();
  x.clip();
  x.fillStyle = "rgba(60,20,40,0.13)";
  x.beginPath();
  x.ellipse(hx + 150, hy + 60, 120, 200, 0.2, 0, Math.PI * 2);
  x.fill();
  if (cara === "roja") {
    // el rojo sube desde el cuello como un termómetro
    const g = x.createLinearGradient(0, hy + ry, 0, hy - ry);
    g.addColorStop(0, "rgba(120,0,10,0.55)");
    g.addColorStop(0.6, "rgba(180,10,20,0.15)");
    g.addColorStop(1, "rgba(255,120,60,0.0)");
    x.fillStyle = g;
    x.fillRect(hx - 200, hy - ry - 10, 400, ry * 2 + 20);
  }
  if (cara === "sudor") {
    const g = x.createLinearGradient(0, hy - ry, 0, hy - 40);
    g.addColorStop(0, "rgba(90,110,255,0.45)");
    g.addColorStop(1, "rgba(90,110,255,0)");
    x.fillStyle = g;
    x.fillRect(hx - 200, hy - ry - 10, 400, 150);
  }
  x.restore();
  x.lineWidth = GROSOR; x.strokeStyle = LINEA;
  curva(x, puntosCabeza(hx + (perfil ? 4 : 0), hy, rx, ry, temblor));
  x.stroke();
  if (perfil && !o.capucha) {
    // nariz
    x.beginPath();
    x.moveTo(hx - 140, hy - 4);
    x.quadraticCurveTo(hx - 186, hy + 26, hx - 146, hy + 46);
    x.fillStyle = pielCara; x.fill();
    x.lineWidth = 10; x.stroke();
  }
  if (o.capucha) capucha(x, o, hx, hy, temblor, espalda);
  if (o.bufanda) bufanda(x, o, hx, hy, temblor);

  if (!espalda && o.capucha) {
    // con capucha solo se ven los ojos, por los agujeros
    ojos(x, hx, hy - 4, cara, e.mirar || [0, 0], 64, temblor, false);
  } else if (!espalda) {
    // cachetes
    if (cara !== "furia" && cara !== "roja") {
      x.fillStyle = "rgba(255,90,90,0.22)";
      const cl = perfil ? [[hx - 60, hy + 70]] : [[hx - 105, hy + 68], [hx + 105, hy + 68]];
      for (const [px, py] of cl) { x.beginPath(); x.ellipse(px, py, 32, 20, 0, 0, Math.PI * 2); x.fill(); }
    }
    ojos(x, hx, hy, cara, e.mirar || [0, 0], 64, temblor, perfil);
    cejas(x, hx, hy, cara, 64, perfil, temblor);
    if (!perfil) {
      x.lineWidth = 8; x.strokeStyle = oscurecer(pielCara, 0.55);
      x.beginPath(); x.moveTo(hx - 6, hy + 30); x.quadraticCurveTo(hx + 12, hy + 46, hx - 2, hy + 56); x.stroke();
    }
    if (o.bigote) {
      x.beginPath();
      const bx = perfil ? hx - 90 : hx;
      x.moveTo(bx - 62, hy + 86);
      x.quadraticCurveTo(bx - 30, hy + 52, bx, hy + 66);
      x.quadraticCurveTo(bx + 30, hy + 52, bx + 62, hy + 86);
      x.quadraticCurveTo(bx, hy + 80, bx - 62, hy + 86);
      rellenarYContornear(x, o.colorPelo, 8);
    }
    boca(x, hx, hy, cara, temblor, perfil);
    if (o.termometro) termometro(x, hx, hy);
    if (e.habano) habano(x, hx, hy, t, perfil);
  }
  if (!o.capucha) peloAdelante(x, o, hx, hy, temblor, vista);
  if (!espalda) extrasCara(x, hx, hy, cara, t, perfil);
  if (o.fotografo && !espalda) camaraDeFoto(x, hx, hy + 30, t, o);
  x.restore();
  if (o.taza && x.__manoDer && !perfil && !espalda) taza(x, o, x.__manoDer, t);

  x.restore();
}

// ---------- extras de vestuario ----------

// capucha de verdugo: cubre la cabeza, termina en punta y cae sobre los hombros; dos agujeros para los ojos
function capucha(x, o, hx, hy, temblor, espalda) {
  const pts = [
    [hx - 210, hy + 225], [hx - 205, hy + 60], [hx - 180, hy - 110], [hx - 95, hy - 215], [hx, hy - 285],
    [hx + 95, hy - 215], [hx + 180, hy - 110], [hx + 205, hy + 60], [hx + 210, hy + 225], [hx, hy + 262],
  ].map(([px, py], i) => [px + temblor(i, 110), py + temblor(i, 111)]);
  curva(x, pts);
  const c = o.colorCapucha || "#211d27";
  rellenarYContornear(x, c);
  // brillo de tela de un lado
  x.save(); x.clip();
  x.fillStyle = "rgba(255,255,255,0.07)";
  x.beginPath(); x.ellipse(hx - 120, hy - 60, 70, 190, 0.25, 0, Math.PI * 2); x.fill();
  x.restore();
  if (espalda) return;
  for (const lado of [-1, 1]) {
    curva(x, elipse(hx + lado * 64, hy - 6, 60, 50, 14, temblor, 120 + lado));
    rellenarYContornear(x, x.__piel, 10);
  }
}

function bufanda(x, o, hx, hy, temblor) {
  const c = typeof o.bufanda === "string" ? o.bufanda : "#c0392b";
  // cola que cuelga sobre el pecho
  x.beginPath();
  x.moveTo(hx + 40, hy + 200); x.lineTo(hx + 110, hy + 200); x.lineTo(hx + 128, hy + 400); x.lineTo(hx + 62, hy + 406);
  x.closePath();
  rellenarYContornear(x, oscurecer(c, 0.9), 10);
  x.strokeStyle = "rgba(255,255,255,0.75)"; x.lineWidth = 12;
  x.beginPath(); x.moveTo(hx + 58, hy + 330); x.lineTo(hx + 122, hy + 326); x.stroke();
  // vuelta alrededor del cuello
  x.beginPath();
  x.roundRect(hx - 128 + temblor(1, 130), hy + 160, 256, 64, 30);
  rellenarYContornear(x, c, 10);
  x.strokeStyle = "rgba(255,255,255,0.75)"; x.lineWidth = 12;
  for (const dx of [-70, 0, 70]) { x.beginPath(); x.moveTo(hx + dx - 8, hy + 166); x.lineTo(hx + dx + 8, hy + 218); x.stroke(); }
}

// habano en la boca (estado `habano: true`), con la brasa y anillos de humo que suben
function habano(x, hx, hy, t, perfil) {
  x.save();
  const bx = perfil ? hx - 120 : hx + 30;
  x.translate(bx, hy + 100);
  x.rotate(perfil ? 0.15 + Math.PI : -0.18);
  x.beginPath(); x.roundRect(0, -14, 150, 28, 12);
  rellenarYContornear(x, "#7a4524", 7);
  x.fillStyle = "#d8b25a"; x.fillRect(22, -13, 18, 26);
  x.beginPath(); x.ellipse(150, 0, 10, 13, 0, 0, Math.PI * 2);
  x.fillStyle = "#ff7a2a"; x.fill();
  x.restore();
  // humo: tres bolitas que suben desde la punta (12 por segundo, de recorte)
  const tq = Math.floor(t * 12) / 12;
  const px = perfil ? hx - 270 : hx + 175, py = hy + 70;
  for (let i = 0; i < 3; i++) {
    const f = (tq * 0.9 + i / 3) % 1;
    x.globalAlpha = 0.9 - f * 0.7;
    curva(x, elipse(px + Math.sin(f * 6 + i) * 14, py - f * 200, 12 + f * 26, 10 + f * 20, 10, () => 0, 0));
    rellenarYContornear(x, "#f1eef4", 6);
    x.globalAlpha = 1;
  }
}

function termometro(x, hx, hy) {
  x.save();
  x.translate(hx + 24, hy + 104);
  x.rotate(0.32);
  x.beginPath(); x.roundRect(0, -11, 150, 22, 11);
  rellenarYContornear(x, "#f4f4f4", 7);
  x.fillStyle = "#d8262b"; x.fillRect(14, -3, 88, 6);
  x.restore();
}

function taza(x, o, [mx, my], t) {
  const c = typeof o.taza === "string" ? o.taza : "#e8e1d0";
  // vapor
  x.strokeStyle = "rgba(255,255,255,0.85)"; x.lineWidth = 9; x.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const ox = mx - 26 + i * 26, f = t * 2.2 + i * 1.7;
    x.beginPath();
    x.moveTo(ox, my - 92);
    x.bezierCurveTo(ox + Math.sin(f) * 16, my - 120, ox - Math.sin(f) * 16, my - 140, ox + Math.sin(f + 1) * 10, my - 168);
    x.stroke();
  }
  x.beginPath(); x.arc(mx + 50, my - 30, 26, -Math.PI / 2, Math.PI / 2);
  x.lineWidth = 26; x.strokeStyle = LINEA; x.stroke();
  x.lineWidth = 12; x.strokeStyle = c; x.stroke();
  x.beginPath(); x.roundRect(mx - 52, my - 84, 104, 112, 14);
  rellenarYContornear(x, c);
  x.fillStyle = "#b8202a"; x.fillRect(mx - 44, my - 50, 88, 18);
}

// ---------- secuencias: estados con "toma" al cambiar de cara ----------

// claves: [[t, {cara, ...}], ...]. Devuelve el estado en t, con anticipación y rebote al cambiar de cara.
export function estadoEn(t, claves) {
  let actual = claves[0][1];
  let tCambio = -10;
  for (let i = 0; i < claves.length; i++) {
    if (t >= claves[i][0]) {
      if (i > 0 && claves[i][1].cara && claves[i][1].cara !== (claves[i - 1][1].cara || actual.cara)) tCambio = claves[i][0];
      actual = { ...actual, ...claves[i][1] };
    }
  }
  const e = { ...actual };
  // anticipación (se encoge) y rebote amortiguado después del cambio
  let sq = 0;
  const proximo = claves.find((c) => c[0] > t && c[1].cara && c[1].cara !== actual.cara);
  if (proximo && proximo[0] - t < 0.09) sq += 0.05 * (1 - (proximo[0] - t) / 0.09);
  const d = t - tCambio;
  if (d >= 0 && d < 0.6) sq += -0.09 * Math.exp(-d * 7) * Math.cos(d * 22);
  e.squash = (e.squash || 0) + sq;
  return e;
}

// ---------- poses (estado listo para `actualizar`) ----------
// Todas son funciones puras del tiempo: el mismo t da la misma pose. Siguen los principios de
// manual/animacion.md: amague antes de actuar, aplastar y estirar, rebote al frenar.

const curvaSale = (k) => 1 - Math.pow(1 - k, 3); // power3.out
const curvaEntra = (k) => k * k * k; // power3.in
const tramoK = (a, b, x) => clamp((x - a) / (b - a));
const mezclar = (a, b, k) => a + (b - a) * k;
// rebote amortiguado (vale 1 en d = 0 y se apaga oscilando)
export const resorte = (d, frec = 18, amort = 7) => (d < 0 ? 0 : Math.exp(-d * amort) * Math.cos(d * frec));

// Corrida de perfil (mira a la izquierda). `pasos` por segundo; cada apoyo aplasta y cada vuelo estira.
// Va "en dos" (15 dibujos por segundo), como la animación de recorte.
export function poseCorrida(t, { pasos = 2.8, fase = 0, fuerza = 1 } = {}) {
  const tq = Math.floor(t * 15) / 15;
  const w = (tq * pasos + fase) * Math.PI;
  const s = Math.sin(w);
  const a = Math.abs(s);
  return {
    vista: "perfil",
    piernas: {
      cadera1: s * 0.75 * fuerza, cadera2: -s * 0.75 * fuerza,
      rodilla1: 0.35 + Math.max(0, -s) * 1.35, rodilla2: 0.35 + Math.max(0, s) * 1.35,
    },
    brazos: [s * 0.9 * fuerza, s * 0.9 * fuerza],
    codo: 0.8,
    inclinar: -0.13,
    salto: a * 26 * fuerza,
    squash: (1 - a) * (1 - a) * 0.07 - a * 0.035,
  };
}

// Patada de perfil: corrida → amague (pierna atrás, brazos abiertos, se agacha) → zapatazo (3 cuadros,
// estira) → seguimiento (la pierna sigue de más y vuelve con rebote, saltito). `tGolpe` = el pie toca la pelota.
export function posePatada(t, tGolpe, { amague = 0.36, corrida = {} } = {}) {
  const d = t - tGolpe;
  if (d < -amague) return poseCorrida(t, corrida);
  const b = poseCorrida(tGolpe - amague, corrida);
  const ATRAS = { cadera1: -1.15, rodilla1: 1.9, cadera2: 0.14, rodilla2: 0.3, brazos: [-2.0, -1.35], inclinar: 0.13, squash: 0.11 };
  if (d < -0.07) {
    const k = curvaSale(tramoK(-amague, -0.1, d));
    return {
      vista: "perfil", codo: mezclar(b.codo, 0.2, k),
      piernas: {
        cadera1: mezclar(b.piernas.cadera1, ATRAS.cadera1, k), rodilla1: mezclar(b.piernas.rodilla1, ATRAS.rodilla1, k),
        cadera2: mezclar(b.piernas.cadera2, ATRAS.cadera2, k), rodilla2: mezclar(b.piernas.rodilla2, ATRAS.rodilla2, k),
      },
      brazos: [mezclar(b.brazos[0], ATRAS.brazos[0], k), mezclar(b.brazos[1], ATRAS.brazos[1], k)],
      inclinar: mezclar(b.inclinar, ATRAS.inclinar, k),
      salto: mezclar(b.salto, 0, k),
      squash: mezclar(b.squash, ATRAS.squash, k),
      vida: 0,
    };
  }
  if (d < 0.02) {
    const k = curvaEntra(tramoK(-0.07, 0.02, d));
    return {
      vista: "perfil", codo: 0.2,
      piernas: { cadera1: mezclar(ATRAS.cadera1, 1.3, k), rodilla1: mezclar(ATRAS.rodilla1, 0.05, k), cadera2: 0.14, rodilla2: mezclar(0.3, 0.1, k) },
      brazos: [mezclar(ATRAS.brazos[0], 0.9, k), mezclar(ATRAS.brazos[1], 1.3, k)],
      inclinar: mezclar(ATRAS.inclinar, -0.09, k),
      squash: mezclar(ATRAS.squash, -0.15, k),
      vida: 0,
    };
  }
  const k = d - 0.02;
  // la pierna sube de más (1.3 → 1.6) y baja con rebote hasta apoyar
  const sube = k < 0.08 ? mezclar(1.3, 1.6, curvaSale(k / 0.08)) : mezclar(0.25, 1.6, Math.exp(-(k - 0.08) * 3.4));
  const e = Math.exp(-k * 3);
  return {
    vista: "perfil", codo: mezclar(0.5, 0.2, e),
    piernas: { cadera1: sube, rodilla1: mezclar(0.3, 0.05, e), cadera2: mezclar(0.05, 0.14, e), rodilla2: mezclar(0.15, 0.1, e) },
    brazos: [mezclar(0.25, 0.9, e) + 0.12 * resorte(k, 14, 5), mezclar(0.2, 1.3, e)],
    inclinar: mezclar(-0.03, -0.09, e),
    salto: k < 0.34 ? Math.sin((k / 0.34) * Math.PI) * 34 : 0,
    squash: -0.15 * resorte(k, 22, 7) + (k > 0.32 && k < 0.5 ? 0.06 * Math.sin(((k - 0.32) / 0.18) * Math.PI) : 0),
    vida: clamp((k - 0.5) * 2),
  };
}

// El arquero que se tira, de frente a cámara. `lado` -1: a la izquierda de la pantalla, 1: a la derecha.
// Atento → se agacha (amague) → vuela estirado → cae, aplasta y rebota → queda tirado.
// `piso` = altura de la cadera cuando queda acostado (m, relativa a la cadera parado).
export function poseEstirada(t, tSalto, { lado = -1, vuelo = 0.42, largo = 1.9, alto = 0.55, piso = -0.66 } = {}) {
  const d = t - tSalto;
  const g = -lado; // giro positivo = la cabeza va a la izquierda
  const ATENTO = { vista: "frente", brazos: [0.55, 0.55], abrir: 0.12, codo: 0.55 };
  if (d < -0.2) return { ...ATENTO, habla: true };
  if (d < 0) {
    const k = curvaSale(tramoK(-0.2, 0, d));
    return { ...ATENTO, brazos: [mezclar(0.55, 0.2, k), mezclar(0.55, 0.2, k)], abrir: 0.12 + 0.08 * k, squash: 0.17 * k, giro: -g * 0.06 * k, vida: 0 };
  }
  // brazos estirados hacia donde se tira (en el dibujo, "arriba")
  const BRAZOS = [2.75, 3.0];
  if (d < vuelo) {
    const k = tramoK(0, vuelo, d);
    const kg = curvaSale(Math.min(1, k * 1.5));
    return {
      vista: "frente", brazos: [mezclar(0.2, BRAZOS[0], kg), mezclar(0.2, BRAZOS[1], kg)], codo: 0, abrir: -0.02,
      piernas: { cadera1: -0.02, rodilla1: 0, cadera2: 0.1, rodilla2: mezclar(0, 0.7, kg) },
      giro: g * mezclar(0.06, 1.42, kg),
      alzar: Math.sin(k * Math.PI) * alto + piso * Math.pow(k, 1.8),
      desliz: lado * largo * curvaSale(k),
      squash: mezclar(0.17, -0.13, Math.min(1, k * 3)),
      vida: 0,
    };
  }
  const k = d - vuelo;
  const pique = k < 0.3 ? Math.sin((k / 0.3) * Math.PI) * 0.16 : 0;
  return {
    vista: "frente", brazos: [BRAZOS[0] + 0.15 * resorte(k, 15, 6), BRAZOS[1]], codo: 0.1 * (1 - Math.exp(-k * 4)), abrir: -0.02,
    // ya en el piso, la pierna patalea de a ratos (a 12 por segundo, de recorte): nunca queda muerto
    piernas: { cadera1: -0.02, rodilla1: 0, cadera2: 0.1 + 0.2 * resorte(k, 12, 5) + (k > 0.5 ? 0.22 * Math.max(0, Math.sin(Math.floor(t * 12) / 12 * 9)) : 0), rodilla2: 0.7 },
    giro: g * (1.42 + 0.07 * resorte(k, 16, 6)),
    alzar: piso + pique,
    desliz: lado * (largo + 0.3 * curvaSale(Math.min(1, k / 0.45))),
    squash: -0.17 * resorte(k, 20, 7),
    vida: k > 0.6 ? 0.6 : 0,
  };
}

// ---------- el personaje en el mundo ----------
//
// El cartón cuelga de dos grupos: `frente` (gira en vertical para mirar a cámara) y `pivote` (a la altura
// de la cadera: inclina el cartón en su plano y lo corre de costado; así se tira el arquero).
// Estos campos del estado se resuelven en 3D, sin redibujar el canvas (no cuestan nada):
//   squash  (+ aplasta, − estira; desde los pies)     salto  (unidades del dibujo: 960 = el alto)
//   giro    (radianes, en el plano del cartón, alrededor de la cadera; + = la cabeza a la izquierda)
//   alzar   (metros, sube o baja la cadera)            desliz (metros, de costado en el plano del cartón)
//   vida    (0 a 1.5, por defecto 1): respiración, balanceo y saltito de recorte, siempre andando.
//   habla   (true): el saltito se marca (cuando dice algo o reacciona).
//   espejo, sinSombra (como antes)
// Lo demás (vista, cara, brazos, piernas, inclinar...) se dibuja en el canvas, 12 veces por segundo o
// cuando cambia.

const CAMPOS_3D = new Set(["squash", "salto", "giro", "alzar", "desliz", "vida", "habla", "espejo", "sinSombra"]);

// Nadie queda congelado: respira, se balancea y (si habla o reacciona) da saltitos. A 12 por segundo.
function vidaEn(t, e, sal) {
  const k = e.vida ?? 1;
  if (k <= 0) return { sq: 0, giro: 0, alzar: 0 };
  const tq = Math.floor(t * 12) / 12;
  const f = hash(sal, 7) * 6.28;
  let sq = Math.sin(tq * 2 * Math.PI * 0.9 + f) * 0.016 * k;
  const giro = Math.sin(tq * 2 * Math.PI * 0.55 + f * 1.3) * 0.028 * k;
  let alzar = 0;
  if (e.habla) {
    const u = (tq * 2.4 + f) % 1;
    const b = Math.sin(u * Math.PI);
    alzar += b * 0.045 * k;
    sq += (u < 0.15 ? 0.035 : -0.015 * b) * k;
  }
  return { sq, giro, alzar };
}

export function crearPersonaje(opciones = {}) {
  const o = {
    piel: "#b98258",
    pelo: "rulos",
    colorPelo: "#1f150f",
    camiseta: { base: "#1b4fd8", detalle: "#ffd21a", diseno: "costados" },
    short: "#13328f",
    medias: "#1b4fd8",
    rayaMedia: "#ffd21a",
    botines: "#17171b",
    alto: 1.8,
    res: 1024,
    sal: 1,
    // borde de luz cálida (como el sol de atardecer de costado): lado de la luz en pantalla, fuerza y color
    borde: { lado: [-0.75, 0.66], fuerza: 0.7, color: "#ffc480" },
    ...opciones,
  };
  const pxAlto = o.res;
  const pxAncho = Math.round((o.res * W) / H);
  const c = document.createElement("canvas");
  c.width = pxAncho;
  c.height = pxAlto;
  const x = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;

  // tamaño del cartón en metros: el dibujo ocupa 960 de los 1100 de alto
  const altoCarton = (o.alto * H) / 960;
  const anchoCarton = (altoCarton * W) / H;
  const geo = new THREE.PlaneGeometry(anchoCarton, altoCarton);
  geo.translate(0, altoCarton / 2 - (altoCarton * (H - PIE)) / H, 0);
  const mat = new THREE.MeshBasicMaterial({
    map: tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, fog: true,
  });
  // borde de luz cálida: un pixel del dibujo se ilumina si, yendo hacia la luz, el contorno negro está
  // a entre 13 y 23 unidades (o sea: justo adentro del contorno, del lado de la luz). Dos lecturas de
  // textura por pixel; nada de luces de verdad.
  const borde = {
    uBordeA: { value: new THREE.Vector2() }, uBordeB: { value: new THREE.Vector2() },
    uBordeColor: { value: new THREE.Color(o.borde?.color || "#ffc480") }, uBordeFuerza: { value: o.borde ? o.borde.fuerza ?? 0.7 : 0 },
  };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, borde);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec2 uBordeA; uniform vec2 uBordeB; uniform vec3 uBordeColor; uniform float uBordeFuerza;")
      .replace("#include <opaque_fragment>", `#ifdef USE_MAP
        {
          float aA = texture2D(map, vMapUv + uBordeA).a;
          float aB = texture2D(map, vMapUv + uBordeB).a;
          float b = step(0.5, aA) * (1.0 - smoothstep(0.2, 0.8, aB)) * uBordeFuerza;
          vec3 pantalla = 1.0 - (1.0 - outgoingLight) * (1.0 - uBordeColor);
          outgoingLight = mix(outgoingLight, pantalla, b);
        }
        #endif
        #include <opaque_fragment>`);
  };
  const carton = new THREE.Mesh(geo, mat);
  const caderaM = o.alto * 0.5;
  const frente = new THREE.Group(); // mira a cámara
  const pivote = new THREE.Group(); // cadera: giro y desliz
  pivote.position.y = caderaM;
  carton.position.y = -caderaM;
  pivote.add(carton);
  frente.add(pivote);
  const objeto = new THREE.Group();
  objeto.add(frente);

  // sombra: un óvalo oscuro y plano en el piso (violeta oscuro, no negro: va con el atardecer)
  const cs = document.createElement("canvas");
  cs.width = 128; cs.height = 64;
  const xs = cs.getContext("2d");
  const g = xs.createRadialGradient(64, 32, 4, 64, 32, 31);
  g.addColorStop(0, "rgba(34,10,46,0.62)");
  g.addColorStop(0.7, "rgba(34,10,46,0.5)");
  g.addColorStop(1, "rgba(34,10,46,0)");
  xs.fillStyle = g;
  xs.setTransform(2, 0, 0, 1, 0, 0);
  xs.fillRect(0, 0, 64, 64);
  const sombraMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), transparent: true, depthWrite: false });
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(o.alto * 0.62, o.alto * 0.24), sombraMat);
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = 0.02;
  sombra.renderOrder = 1;
  frente.add(sombra);

  let ultimaClave = "";
  const _v = new THREE.Vector3();
  const metro = o.alto / 960; // metros por unidad del dibujo

  function actualizar(t, e, camara, tinte) {
    const boil = Math.floor(t * 12);
    const temblor = (i, s) => ruido1(i * 0.37 + boil * 1.71, s * 13 + o.sal * 101) * 2.4;
    const dibujo = {};
    for (const k in e) if (!CAMPOS_3D.has(k)) dibujo[k] = e[k];
    const clave = JSON.stringify([dibujo, boil]);
    if (clave !== ultimaClave) {
      ultimaClave = clave;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, pxAncho, pxAlto);
      x.setTransform(pxAlto / H, 0, 0, pxAlto / H, 0, 0);
      dibujar(x, o, dibujo, t, temblor);
      tex.needsUpdate = true;
    }
    // mira a cámara girando solo en vertical (recorte de cartón)
    if (camara) {
      objeto.getWorldPosition(_v);
      const ang = Math.atan2(camara.position.x - _v.x, camara.position.z - _v.z);
      frente.rotation.y = ang - (objeto.rotation.y || 0);
    }
    const v = vidaEn(t, e, o.sal);
    const sq = (e.squash || 0) + v.sq;
    const giro = e.giro || 0;
    const alzar = (e.alzar || 0) + v.alzar + (e.salto || 0) * metro;
    pivote.rotation.z = giro;
    pivote.position.set(e.desliz || 0, caderaM + alzar, 0);
    carton.rotation.z = v.giro; // el balanceo es sobre los pies
    const espejo = e.espejo ? -1 : 1;
    carton.scale.set(espejo * (1 + sq * 0.6), 1 - sq, 1);
    // borde de luz: la dirección de la luz pasada al dibujo (contando el espejo y el giro del cartón)
    const [lx, ly] = o.borde?.lado || [-0.75, 0.66];
    const gg = -(giro + v.giro);
    const dx = (lx * Math.cos(gg) - ly * Math.sin(gg)) * espejo, dy = lx * Math.sin(gg) + ly * Math.cos(gg);
    borde.uBordeA.value.set((dx * 13) / W, (dy * 13) / H);
    borde.uBordeB.value.set((dx * 23) / W, (dy * 23) / H);
    // sombra: debajo del cuerpo, más larga si está acostado y más chica y clara si está en el aire
    const aire = Math.max(0, alzar);
    sombra.position.x = e.desliz || 0;
    const acostado = Math.abs(Math.sin(giro));
    const achica = 1 / (1 + aire * 1.3);
    sombra.scale.set((1 + acostado * 1.5) * achica, achica, 1);
    sombraMat.opacity = achica;
    if (tinte) mat.color.copy(tinte);
    sombra.visible = !e.sinSombra;
  }

  // cambiar el borde de luz para una toma (lado de la luz en pantalla, fuerza, color)
  function ponerBorde({ lado, fuerza, color } = {}) {
    o.borde = { ...(o.borde || {}), ...(lado ? { lado } : {}), ...(fuerza != null ? { fuerza } : {}), ...(color ? { color } : {}) };
    if (fuerza != null) borde.uBordeFuerza.value = fuerza;
    if (color) borde.uBordeColor.value.set(color);
  }

  // un punto del dibujo (unidades 760x1100, pies en y = 1080; la cara está en (380, 300)) en el mundo,
  // tal como quedó en el último `actualizar` (sirve para pegarle efectos 2D o tirarle la pelota a la cabeza)
  function punto(ux = CX, uy = 300, destino = new THREE.Vector3()) {
    objeto.updateMatrixWorld(true);
    destino.set(((ux - CX) / W) * anchoCarton, ((PIE - uy) / H) * altoCarton, 0);
    return carton.localToWorld(destino);
  }

  // las manos en el mundo, tal como quedaron en el último dibujo (para que la utilería las siga)
  function manos() {
    const m = o.__manos || { izq: [CX - 140, 700], der: [CX + 140, 700] };
    return { izq: punto(m.izq[0], m.izq[1], new THREE.Vector3()), der: punto(m.der[0], m.der[1], new THREE.Vector3()) };
  }

  return { objeto, carton, actualizar, ponerBorde, punto, manos, opciones: o, material: mat };
}

// ---------- hinchada: atlas de muchos hinchas chiquitos ----------

export function atlasHinchada({ columnas = 16, filas = 6, celda = 160, paleta } = {}) {
  const c = document.createElement("canvas");
  c.width = columnas * celda;
  c.height = filas * celda * 1.5;
  const x = c.getContext("2d");
  const ch = celda * 1.5;
  const pieles = ["#f1c9a0", "#e2b48a", "#d9a074", "#b98258", "#8a5a3c", "#5e3a26", "#3f2618"];
  const pelos = ["#1f150f", "#1f150f", "#3a2416", "#6a4a2a", "#a8732f", "#d8c9a8", "#8a8a8a"];
  const cols = paleta || [
    ["#1b4fd8", "#ffd21a"], ["#ffd21a", "#1b4fd8"], ["#1b4fd8", "#ffffff"], ["#ffffff", "#1b4fd8"],
    ["#e8262b", "#ffd21a"], ["#0b8a6a", "#ffd21a"], ["#f4f0e6", "#9a9a9a"], ["#ff7a1a", "#ffffff"],
    ["#2a2a2a", "#ffd21a"], ["#e85a9a", "#ffffff"],
  ];
  let n = 0;
  for (let j = 0; j < filas; j++) for (let i = 0; i < columnas; i++, n++) {
    const r = (k) => hash(n, k);
    const ox = i * celda, oy = j * ch;
    x.save();
    x.translate(ox + celda / 2, oy + ch);
    const s = celda / 128;
    // un poco de variación de tamaño (flacos, gordos, chicos)
    const gordo = 0.88 + r(20) * 0.3, alto = 0.9 + r(21) * 0.14;
    x.scale(s * 0.92, s * 0.92 * alto);
    const piel = pieles[Math.floor(r(1) * pieles.length)];
    const [cb, cd] = cols[Math.floor(r(2) * cols.length)];
    const gesto = Math.floor(r(11) * 6); // 0 sonrisa, 1 grito, 2 "o", 3 bronca, 4 dientes, 5 cara de nada
    const brazosArriba = r(3) < 0.28 || (gesto === 1 && r(3) < 0.6);
    const manosCabeza = !brazosArriba && r(12) < 0.14;
    x.lineJoin = "round"; x.lineCap = "round";
    const brazo = (x0, y0, x1, y1, x2, y2) => {
      x.strokeStyle = LINEA; x.lineWidth = 21;
      x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(x1, y1, x2, y2); x.stroke();
      x.strokeStyle = cb; x.lineWidth = 12; x.stroke();
      x.fillStyle = piel; x.beginPath(); x.arc(x2, y2, 8, 0, 7); x.fill(); x.lineWidth = 4; x.strokeStyle = LINEA; x.stroke();
    };
    if (brazosArriba) {
      const ab = r(13) * 14;
      for (const lado of [-1, 1]) brazo(lado * 32 * gordo, -90, lado * (52 + ab), -130, lado * (40 + ab), -182);
    }
    // torso
    x.beginPath();
    x.moveTo(-46 * gordo, 0); x.lineTo(-44 * gordo, -88); x.quadraticCurveTo(0, -112, 44 * gordo, -88); x.lineTo(46 * gordo, 0);
    x.closePath();
    x.fillStyle = cb; x.fill();
    x.save(); x.clip();
    const dib = r(4);
    x.fillStyle = cd;
    if (dib < 0.3) x.fillRect(-60, -70, 120, 16);
    else if (dib < 0.5) for (let k = -3; k <= 3; k++) x.fillRect(k * 18 - 5, -110, 10, 120);
    else if (dib < 0.62) { x.beginPath(); x.moveTo(-60, -100); x.lineTo(60, 0); x.lineTo(60, -24); x.lineTo(-40, -110); x.fill(); }
    x.restore();
    x.lineWidth = 6; x.strokeStyle = LINEA; x.stroke();
    // bufanda
    if (r(14) < 0.22) {
      x.fillStyle = cd; x.beginPath(); x.roundRect(-34, -104, 68, 18, 8); x.fill(); x.lineWidth = 5; x.stroke();
      x.fillRect(14, -92, 14, 40); x.strokeRect(14, -92, 14, 40);
    }
    // cabeza
    const hy = -142;
    const ca = 37 + r(15) * 5, cl = 39 + r(16) * 4;
    const largo = r(5) < 0.16;
    const colPelo = pelos[Math.floor(r(6) * pelos.length)];
    if (largo) { // pelo largo: atrás de la cabeza
      x.fillStyle = colPelo; x.beginPath(); x.roundRect(-ca - 6, hy - 30, (ca + 6) * 2, 78, 22); x.fill(); x.lineWidth = 6; x.stroke();
    }
    x.beginPath();
    x.ellipse(0, hy, ca, cl, 0, 0, Math.PI * 2);
    x.fillStyle = piel; x.fill(); x.lineWidth = 6; x.strokeStyle = LINEA; x.stroke();
    // cachetes con color en los que gritan
    if (gesto === 1 || gesto === 3) { x.fillStyle = "rgba(220,70,60,0.35)"; x.beginPath(); x.arc(-22, hy + 12, 9, 0, 7); x.arc(22, hy + 12, 9, 0, 7); x.fill(); }
    // pintura de cara
    if (r(17) < 0.12) { x.fillStyle = cb; x.fillRect(-30, hy + 4, 14, 6); x.fillStyle = cd; x.fillRect(16, hy + 4, 14, 6); }
    const pelo = r(18);
    x.fillStyle = colPelo; x.strokeStyle = LINEA; x.lineWidth = 6;
    if (largo || pelo < 0.3) { x.beginPath(); x.ellipse(0, hy - 22, ca, 21, 0, Math.PI, 0); x.fill(); x.stroke(); }
    else if (pelo < 0.45) { // rulos
      for (let k = -2; k <= 2; k++) { x.beginPath(); x.arc(k * 14, hy - 32 + Math.abs(k) * 4, 13, 0, 7); x.fill(); x.stroke(); }
    } else if (pelo < 0.62) {
      // gorrita
      x.fillStyle = r(7) < 0.5 ? cb : cd;
      x.beginPath(); x.ellipse(0, hy - 20, ca + 1, 25, 0, Math.PI, 0); x.fill(); x.stroke();
      const v = r(19) < 0.5 ? 1 : -1;
      x.beginPath(); x.ellipse(v * 20, hy - 20, 30, 8, 0, 0, Math.PI * 2); x.fill(); x.stroke();
    } else if (pelo < 0.72) { // pelado
      x.strokeStyle = "rgba(255,255,255,0.45)"; x.lineWidth = 4; x.beginPath(); x.arc(-8, hy - 22, 12, Math.PI * 1.1, Math.PI * 1.5); x.stroke();
    } else if (pelo < 0.8) { // vincha
      x.beginPath(); x.ellipse(0, hy - 22, ca, 20, 0, Math.PI, 0); x.fill(); x.stroke();
      x.fillStyle = cd; x.fillRect(-ca, hy - 22, ca * 2, 9); x.strokeRect(-ca, hy - 22, ca * 2, 9);
    } else { // rapado
      x.fillStyle = colPelo; x.globalAlpha = 0.55; x.beginPath(); x.ellipse(0, hy - 18, ca - 2, 22, 0, Math.PI, 0); x.fill(); x.globalAlpha = 1;
    }
    // cara
    const mira = (r(8) - 0.5) * 8;
    const ojoY = hy + 2;
    const grande = gesto === 2 || gesto === 1;
    x.strokeStyle = LINEA;
    for (const lado of [-1, 1]) {
      const ex = lado * 13 + mira;
      if (gesto === 0 && r(22) < 0.5) { // ojos cerrados de risa
        x.lineWidth = 5; x.beginPath(); x.arc(ex, ojoY + 3, 6, Math.PI * 1.1, Math.PI * 1.9); x.stroke();
      } else {
        x.fillStyle = "#ffffff"; x.beginPath(); x.ellipse(ex, ojoY, grande ? 9 : 7, grande ? 10 : 8, 0, 0, 7); x.fill();
        x.lineWidth = 3.5; x.stroke();
        x.fillStyle = LINEA; x.beginPath(); x.arc(ex + mira * 0.3, ojoY + 1, grande ? 3.5 : 4, 0, 7); x.fill();
      }
      // cejas: el gesto está acá
      x.lineWidth = 6;
      x.beginPath();
      const cy = ojoY - (grande ? 17 : 14);
      if (gesto === 3) { x.moveTo(ex - lado * 10, cy - 3); x.lineTo(ex + lado * 9, cy + 6); }
      else if (gesto === 2 || gesto === 1) { x.moveTo(ex - 9, cy + 1); x.quadraticCurveTo(ex, cy - 8, ex + 9, cy + 1); }
      else if (gesto === 5) { x.moveTo(ex - 9, cy + 2); x.lineTo(ex + 9, cy + (lado > 0 ? -3 : 2)); }
      else { x.moveTo(ex - 8, cy); x.quadraticCurveTo(ex, cy - 4, ex + 8, cy); }
      x.stroke();
    }
    // bigote / barba
    const barba = r(23);
    if (barba < 0.14) { x.fillStyle = colPelo; x.beginPath(); x.ellipse(mira, hy + 30, 26, 14, 0, 0, Math.PI); x.fill(); }
    // boca
    const by = hy + 20;
    x.lineWidth = 5;
    if (gesto === 0) { x.beginPath(); x.arc(mira, by - 4, 12, 0.25, Math.PI - 0.25); x.stroke(); }
    else if (gesto === 1) { // grito: boca grande abierta con lengua
      x.fillStyle = "#4a1414"; x.beginPath(); x.ellipse(mira, by + 4, 13, 15, 0, 0, 7); x.fill(); x.stroke();
      x.fillStyle = "#e0606a"; x.beginPath(); x.ellipse(mira, by + 13, 8, 4, 0, 0, 7); x.fill();
      x.fillStyle = "#ffffff"; x.fillRect(mira - 9, by - 10, 18, 4);
    } else if (gesto === 2) { x.fillStyle = "#4a1414"; x.beginPath(); x.ellipse(mira, by + 3, 6, 8, 0, 0, 7); x.fill(); x.stroke(); }
    else if (gesto === 3) { x.beginPath(); x.moveTo(mira - 12, by + 8); x.quadraticCurveTo(mira, by - 2, mira + 12, by + 8); x.stroke(); }
    else if (gesto === 4) {
      x.fillStyle = "#ffffff"; x.beginPath(); x.moveTo(mira - 15, by - 2); x.quadraticCurveTo(mira, by + 18, mira + 15, by - 2); x.closePath(); x.fill(); x.stroke();
      x.lineWidth = 2.5; x.beginPath(); x.moveTo(mira - 14, by + 2); x.lineTo(mira + 14, by + 2); x.stroke();
    } else { x.beginPath(); x.moveTo(mira - 9, by + 2); x.lineTo(mira + 8, by); x.stroke(); }
    if (barba >= 0.14 && barba < 0.34) { // bigote
      x.fillStyle = colPelo === "#d8c9a8" ? "#8a7a5a" : colPelo;
      x.beginPath(); x.ellipse(mira - 8, by - 7, 10, 5, -0.2, 0, 7); x.ellipse(mira + 8, by - 7, 10, 5, 0.2, 0, 7); x.fill();
    }
    // anteojos
    if (r(24) < 0.13) {
      x.lineWidth = 4; x.strokeStyle = LINEA;
      const negros = r(25) < 0.5;
      for (const lado of [-1, 1]) {
        x.beginPath(); x.roundRect(lado * 13 + mira - 11, ojoY - 9, 22, 17, 5);
        if (negros) { x.fillStyle = "#1a1a24"; x.fill(); }
        x.stroke();
      }
      x.beginPath(); x.moveTo(mira - 2, ojoY - 2); x.lineTo(mira + 2, ojoY - 2); x.stroke();
    }
    // manos a la cabeza (el "nooo")
    if (manosCabeza) for (const lado of [-1, 1]) brazo(lado * 34 * gordo, -88, lado * 64, -120, lado * 36, hy - 18);
    // banderita
    if (r(10) < 0.12 && !brazosArriba && !manosCabeza) {
      x.strokeStyle = LINEA; x.lineWidth = 5;
      x.beginPath(); x.moveTo(40, -20); x.lineTo(40, -190); x.stroke();
      x.fillStyle = cb; x.fillRect(40, -190, 50, 34); x.strokeRect(40, -190, 50, 34);
      x.fillStyle = cd; x.fillRect(57, -190, 16, 34);
    }
    x.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { textura: tex, columnas, filas, aspecto: 1.5 };
}
