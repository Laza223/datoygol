// PELOTA: la de verdad (3D, gajos clásicos y contorno negro) y la NARRADORA
// (plana, con cara, contorno grueso y una curita: la patearon todos).
//
//   const p = crearPelota3D();          escena.add(p.objeto);  p.objeto.position...
//   const n = crearNarradora();         escena.add(n.objeto);  n.actualizar(t, { cara: "ceja" }, camara)
// Caras de la narradora: "seca", "ceja", "harta".

import * as THREE from "three";
import { ruido1 } from "./azar.js";
import { dosTonos, ovalo } from "./plano.js";

const LINEA = "#121014";

// Textura equirectangular de la pelota de gajos (12 pentágonos negros, costuras grises).
function texturaGajos() {
  const W = 512, H = 256;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  const img = x.createImageData(W, H);
  const f = (1 + Math.sqrt(5)) / 2;
  const ico = [[-1, f, 0], [1, f, 0], [-1, -f, 0], [1, -f, 0], [0, -1, f], [0, 1, f], [0, -1, -f], [0, 1, -f], [f, 0, -1], [f, 0, 1], [-f, 0, -1], [-f, 0, 1]]
    .map((v) => new THREE.Vector3(...v).normalize());
  const dod = [];
  for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) for (const s3 of [-1, 1]) dod.push(new THREE.Vector3(s1, s2, s3).normalize());
  const g = 1 / f;
  for (const s1 of [-1, 1]) for (const s2 of [-1, 1]) {
    dod.push(new THREE.Vector3(0, s1 * g, s2 * f).normalize());
    dod.push(new THREE.Vector3(s1 * g, s2 * f, 0).normalize());
    dod.push(new THREE.Vector3(s1 * f, 0, s2 * g).normalize());
  }
  const centros = [...ico.map((v) => ({ v, p: true })), ...dod.map((v) => ({ v, p: false }))];
  const d = new THREE.Vector3();
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const lon = (i / W) * Math.PI * 2, lat = (0.5 - j / H) * Math.PI;
    d.set(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon));
    let b1 = -2, b2 = -2, p1 = false;
    for (const c0 of centros) {
      const k = d.dot(c0.v) + (c0.p ? -0.012 : 0);
      if (k > b1) { b2 = b1; b1 = k; p1 = c0.p; } else if (k > b2) b2 = k;
    }
    let col = p1 ? [26, 24, 30] : [246, 244, 238];
    if (b1 - b2 < 0.012) col = [120, 118, 125];
    const o = (j * W + i) * 4;
    img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function crearPelota3D({ radio = 0.22, plana = false } = {}) {
  const objeto = new THREE.Group();
  // plana (estilo 2): color pintado con dos tonos fijos, sin luces de verdad ni sombra real
  const mat = plana
    ? dosTonos(new THREE.MeshBasicMaterial({ map: texturaGajos(), fog: true }), { fuerza: 0.5, corte: -0.05, fuerzaBrillo: 0.35 })
    : new THREE.MeshStandardMaterial({ map: texturaGajos(), roughness: 0.45, metalness: 0 });
  const bola = new THREE.Mesh(new THREE.SphereGeometry(radio, plana ? 28 : 40, plana ? 18 : 24), mat);
  bola.castShadow = !plana;
  const contorno = new THREE.Mesh(
    new THREE.SphereGeometry(radio * 1.07, 32, 18),
    new THREE.MeshBasicMaterial({ color: LINEA, side: THREE.BackSide }),
  );
  bola.add(contorno);
  objeto.add(bola);
  // sombra plana en el piso (va suelta en la escena: queda en el piso aunque la pelota vuele)
  const sombra = plana ? ovalo({ ancho: radio * 3.2, largo: radio * 2.4 }) : null;
  // pone la pelota en `pos` (y su sombra abajo, más chica y clara cuanto más alto vuela)
  function ubicar(pos, giro = 0) {
    objeto.position.copy(pos);
    bola.rotation.set(0, 0, giro);
    if (sombra) {
      const alto = Math.max(0, pos.y - radio);
      sombra.position.set(pos.x, 0.02, pos.z);
      const k = 1 / (1 + alto * 0.9);
      sombra.scale.setScalar(k);
      sombra.material.opacity = k;
      sombra.visible = objeto.visible;
    }
  }
  return { objeto, bola, radio, sombra, ubicar };
}

// ---------- la narradora ----------

function dibujarNarradora(x, S, cara, t, boil) {
  const temblor = (i, s) => ruido1(i * 0.41 + boil * 1.9, s * 7 + 300) * 2.2;
  const cx = S / 2, cy = S / 2 + S * 0.04, r = S * 0.36;
  x.lineJoin = "round"; x.lineCap = "round";
  // cuerpo
  x.beginPath();
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const px = cx + Math.cos(a) * (r + temblor(i, 1)), py = cy + Math.sin(a) * (r + temblor(i, 2));
    i ? x.lineTo(px, py) : x.moveTo(px, py);
  }
  x.closePath();
  x.fillStyle = "#f7f4ec";
  x.fill();
  x.save();
  x.clip();
  // gajos negros aplastados (los de los bordes se ven cortados)
  const pent = (px, py, rr, rot) => {
    x.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = rot + (i / 5) * Math.PI * 2;
      x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr);
    }
    x.closePath();
    x.fillStyle = "#1b1a20";
    x.fill();
  };
  pent(cx - r * 0.95, cy - r * 0.2, r * 0.3, 0.3);
  pent(cx + r * 0.98, cy + r * 0.15, r * 0.3, 0.9);
  pent(cx - r * 0.25, cy + r * 1.02, r * 0.28, 1.2);
  pent(cx + r * 0.5, cy - r * 0.98, r * 0.26, 0.1);
  // costuras
  x.strokeStyle = "rgba(40,40,50,0.35)";
  x.lineWidth = S * 0.008;
  for (const [a, b] of [[-0.7, -0.2], [0.8, 0.15], [-0.25, 0.75], [0.5, -0.7]]) {
    x.beginPath();
    x.moveTo(cx + a * r, cy + b * r);
    x.lineTo(cx + a * r * 0.55, cy + b * r * 0.55);
    x.stroke();
  }
  // sombra de volumen
  x.fillStyle = "rgba(70,60,120,0.16)";
  x.beginPath();
  x.arc(cx + r * 0.35, cy + r * 0.35, r * 0.95, 0, Math.PI * 2);
  x.fill();
  x.restore();
  x.lineWidth = S * 0.028;
  x.strokeStyle = LINEA;
  x.stroke();

  // cara
  const ey = cy - r * 0.05, sep = r * 0.34, er = r * 0.2;
  for (const lado of [-1, 1]) {
    const ex = cx + lado * sep;
    x.beginPath();
    x.ellipse(ex, ey, er * 0.85, er, 0, 0, Math.PI * 2);
    x.fillStyle = "#ffffff"; x.fill();
    x.lineWidth = S * 0.018; x.strokeStyle = LINEA; x.stroke();
    // pupila
    const mira = cara === "harta" ? [0, -0.6] : [0.15, 0.1];
    x.fillStyle = LINEA;
    x.beginPath();
    x.arc(ex + mira[0] * er * 0.4, ey + mira[1] * er * 0.5, er * 0.36, 0, Math.PI * 2);
    x.fill();
    // párpado: seco = medio cerrado; ceja = uno levantado; harta = muy cerrado
    let cierre = 0.45;
    if (cara === "ceja") cierre = lado === -1 ? 0.5 : 0.05;
    if (cara === "harta") cierre = 0.62;
    x.save();
    x.beginPath();
    x.ellipse(ex, ey, er * 0.85 + 2, er + 2, 0, 0, Math.PI * 2);
    x.clip();
    x.fillStyle = "#e9e4d8";
    x.fillRect(ex - er, ey - er - 2, er * 2, er * 2 * cierre + 2);
    x.restore();
    x.lineWidth = S * 0.016;
    x.beginPath();
    x.moveTo(ex - er * 0.85, ey - er + er * 2 * cierre);
    x.lineTo(ex + er * 0.85, ey - er + er * 2 * cierre);
    x.stroke();
    // cejas
    x.lineWidth = S * 0.026;
    x.beginPath();
    let by = ey - er * 1.35, inc = 0;
    if (cara === "ceja" && lado === 1) { by = ey - er * 1.85; inc = -er * 0.2; }
    if (cara === "harta") { by = ey - er * 1.2; inc = lado * er * 0.15; }
    x.moveTo(ex - er * 0.8, by + inc * lado);
    x.quadraticCurveTo(ex, by - er * 0.25, ex + er * 0.8, by - inc * lado);
    x.stroke();
  }
  // boca
  x.lineWidth = S * 0.02;
  x.beginPath();
  const my = cy + r * 0.42;
  if (cara === "seca") { x.moveTo(cx - r * 0.16, my); x.lineTo(cx + r * 0.14, my - r * 0.02); }
  if (cara === "ceja") { x.moveTo(cx - r * 0.2, my + r * 0.02); x.quadraticCurveTo(cx, my + r * 0.04, cx + r * 0.22, my - r * 0.08); }
  if (cara === "harta") { x.moveTo(cx - r * 0.18, my + r * 0.05); x.quadraticCurveTo(cx, my - r * 0.06, cx + r * 0.18, my + r * 0.05); }
  x.stroke();
  // curita: lo que solo tiene ella
  x.save();
  x.translate(cx + r * 0.52, cy - r * 0.62);
  x.rotate(-0.6);
  x.beginPath();
  x.roundRect(-r * 0.32, -r * 0.1, r * 0.64, r * 0.2, r * 0.1);
  x.fillStyle = "#f2b48a"; x.fill();
  x.lineWidth = S * 0.012; x.strokeStyle = LINEA; x.stroke();
  x.fillStyle = "#e39a6e";
  x.fillRect(-r * 0.09, -r * 0.08, r * 0.18, r * 0.16);
  x.fillStyle = "rgba(120,60,40,0.5)";
  for (const dx of [-0.05, 0.03]) for (const dy of [-0.03, 0.03]) {
    x.beginPath(); x.arc(dx * r, dy * r, r * 0.012, 0, 7); x.fill();
  }
  x.restore();
  // resoplido de harta
  if (cara === "harta") {
    const k = (t * 1.4) % 1;
    x.globalAlpha = 1 - k;
    x.fillStyle = "#ffffff"; x.strokeStyle = LINEA; x.lineWidth = S * 0.01;
    x.beginPath(); x.arc(cx - r * 0.55 - k * r * 0.4, my + r * 0.2 + k * r * 0.2, r * (0.09 + k * 0.08), 0, 7);
    x.fill(); x.stroke();
    x.globalAlpha = 1;
  }
}

export function crearNarradora({ tamano = 0.9, res = 768 } = {}) {
  const c = document.createElement("canvas");
  c.width = c.height = res;
  const x = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide });
  const carton = new THREE.Mesh(new THREE.PlaneGeometry(tamano, tamano), mat);
  carton.castShadow = true;
  carton.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
  const objeto = new THREE.Group();
  objeto.add(carton);
  let ultima = "";
  const _v = new THREE.Vector3();
  function actualizar(t, e, camara, tinte) {
    const boil = Math.floor(t * 12);
    const clave = e.cara + boil + (e.cara === "harta" ? Math.floor(t * 30) : "");
    if (clave !== ultima) {
      ultima = clave;
      x.clearRect(0, 0, res, res);
      dibujarNarradora(x, res, e.cara || "seca", t, boil);
      tex.needsUpdate = true;
    }
    if (camara) {
      objeto.getWorldPosition(_v);
      carton.lookAt(camara.position);
    }
    const sq = e.squash || 0;
    carton.scale.set(1 + sq * 0.7, 1 - sq, 1);
    carton.rotation.z += e.giro || 0;
    if (tinte) mat.color.copy(tinte);
  }
  return { objeto, carton, actualizar };
}
