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
// Caras: "normal", "sorpresa", "sudor", "furia", "duda", "risa".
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
  for (const [ox, lado] of lista) {
    let rx = 33, ry = 42, pr = 15;
    if (cara === "sorpresa") { rx = 40; ry = 52; pr = 9; }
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
  const lista = perfil ? [[cx - 70, 0]] : [[cx - sep, -1], [cx + sep, 1]];
  for (const [ox, lado] of lista) {
    let y0 = cy - 62, inc = 0, arco = -6;
    if (cara === "sorpresa") { y0 = cy - 92; arco = -14; }
    if (cara === "furia") { y0 = cy - 44; inc = 24; arco = 2; }
    if (cara === "sudor") { y0 = cy - 66; inc = -18; }
    if (cara === "duda") { if (lado === -1) { y0 = cy - 48; inc = 8; } else { y0 = cy - 92; arco = -12; } }
    if (cara === "risa") { y0 = cy - 80; arco = -12; }
    const l = perfil ? -1 : lado;
    const a = [ox - 34, y0 + inc * (l === -1 ? -1 : 1) * -1 + temblor(1, 50 + lado)];
    const b = [ox + 34, y0 + inc * (l === -1 ? 1 : -1) * -1 + temblor(2, 50 + lado)];
    // la ceja interna baja en furia y sube en preocupación
    const inner = lado === -1 ? b : a;
    const outer = lado === -1 ? a : b;
    if (cara === "furia") { inner[1] = y0 + 18; outer[1] = y0 - 12; }
    if (cara === "sudor") { inner[1] = y0 - 14; outer[1] = y0 + 6; }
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
  } else if (cara === "furia") {
    x.beginPath();
    x.roundRect(bx - 46, by - 6, 92, 38, 10);
    rellenarYContornear(x, "#ffffff", 9);
    x.lineWidth = 5;
    x.beginPath();
    for (const dx of [-23, 0, 23]) { x.moveTo(bx + dx, by - 6); x.lineTo(bx + dx, by + 32); }
    x.moveTo(bx - 46, by + 13); x.lineTo(bx + 46, by + 13);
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
  if (cara === "furia") {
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
  x.__piel = cara === "furia" ? "#c9505a" : piel;
  const pielCara = x.__piel;
  const cam = o.camiseta;
  const salto = e.salto || 0;

  x.save();
  // estirar y aplastar desde los pies
  const sq = e.squash || 0;
  x.translate(CX, PIE);
  x.scale(1 + sq * 0.6, 1 - sq);
  x.translate(-CX, -PIE - salto);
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
    brazo(CX - 10, hombroY, brazos[0], false, 0.38);
  }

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
    if (cara !== "furia") {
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

// ---------- el personaje en el mundo ----------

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
  const carton = new THREE.Mesh(geo, mat);
  carton.castShadow = true;
  carton.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5,
  });
  const objeto = new THREE.Group();
  objeto.add(carton);

  // sombra de contacto: una mancha suave en el piso
  const cs = document.createElement("canvas");
  cs.width = cs.height = 64;
  const xs = cs.getContext("2d");
  const g = xs.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, "rgba(0,0,0,0.55)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  xs.fillStyle = g;
  xs.fillRect(0, 0, 64, 64);
  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(o.alto * 0.62, o.alto * 0.3),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs), transparent: true, depthWrite: false }),
  );
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = 0.02;
  sombra.renderOrder = 1;
  objeto.add(sombra);

  let ultimaClave = "";
  const _v = new THREE.Vector3();

  function actualizar(t, e, camara, tinte) {
    const boil = Math.floor(t * 12);
    const temblor = (i, s) => ruido1(i * 0.37 + boil * 1.71, s * 13 + o.sal * 101) * 2.4;
    const clave = JSON.stringify([e, boil]);
    if (clave !== ultimaClave) {
      ultimaClave = clave;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, pxAncho, pxAlto);
      x.setTransform(pxAlto / H, 0, 0, pxAlto / H, 0, 0);
      dibujar(x, o, e, t, temblor);
      tex.needsUpdate = true;
    }
    // mira a cámara girando solo en vertical (recorte de cartón)
    if (camara) {
      objeto.getWorldPosition(_v);
      const ang = Math.atan2(camara.position.x - _v.x, camara.position.z - _v.z);
      carton.rotation.y = ang - (objeto.rotation.y || 0);
    }
    carton.scale.x = e.espejo ? -1 : 1;
    if (tinte) mat.color.copy(tinte);
    sombra.visible = !e.sinSombra;
  }

  return { objeto, carton, actualizar, opciones: o, material: mat };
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
