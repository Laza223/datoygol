// LUGAR: interiores chicos (una pieza, una sala de prensa, una oficina) y sus muebles.
// Sin techo: la cámara nunca mira para arriba adentro. Todo pintado por código, sin marcas.
//
//   const sala = crearSala({ ancho: 5, fondo: 4.5, pared: "#c9b99a", ventana: { x: -1, y: 1.5, w: 1.1, h: 1.2 } });
//   const cama = crearCama(); cama.grupo.position.set(...); sala.grupo.add(cama.grupo);
//   const lampara = crearLampara({ color: "#ffb35c" });  // lampara.luz es una PointLight (intensidad 0 al crear)
//   const libro = crearReglamento();  libro.pintar(paso, plan)  // paso 0: sin sello; 1: con el sello "x2"
//                                     // plan: cuántos de los 4 pasos del plan (página derecha) se ven (4 = todos)
//
// Ejes de la sala: el piso está en y = 0 con centro en el origen del grupo; la pared del fondo en
// z = -fondo/2; las paredes de los costados en x = ±ancho/2; el frente (z = +fondo/2) queda abierto.

import * as THREE from "three";
import { lienzo, textura } from "./texturas.js";
import { semilla } from "../azar.js";

const std = (opc) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...opc });
const FUENTE = '"Archivo Black", Montserrat, sans-serif';
const TINTA = "#141218";

// ---------- texturas ----------

function pintura(base, sal, { rayas = false } = {}) {
  const S = 512;
  const { c, x } = lienzo(S, S);
  const r = semilla(500 + sal);
  x.fillStyle = base;
  x.fillRect(0, 0, S, S);
  if (rayas) {
    x.fillStyle = "rgba(255,255,255,0.07)";
    for (let i = 0; i < 8; i++) x.fillRect(i * 64 + 8, 0, 24, S);
  }
  for (let i = 0; i < 500; i++) {
    const px = r() * S, py = r() * S, rad = 4 + r() * 30;
    x.fillStyle = r() < 0.6 ? `rgba(50,40,30,${0.015 + r() * 0.03})` : `rgba(255,250,240,${0.015 + r() * 0.03})`;
    x.beginPath(); x.arc(px, py, rad, 0, 7); x.fill();
  }
  return textura(c, { rep: [2, 1] });
}

function madera(base = "#7a5132", sal = 0) {
  const W = 512, H = 512;
  const { c, x } = lienzo(W, H);
  const r = semilla(520 + sal);
  const n = 6, h = H / n;
  for (let i = 0; i < n; i++) {
    const t = 0.85 + r() * 0.3;
    const col = new THREE.Color(base).multiplyScalar(t);
    x.fillStyle = "#" + col.getHexString();
    x.fillRect(0, i * h, W, h);
    x.strokeStyle = "rgba(30,15,5,0.25)";
    x.lineWidth = 1.2;
    for (let k = 0; k < 7; k++) {
      x.beginPath();
      const y0 = i * h + 6 + r() * (h - 12);
      x.moveTo(0, y0);
      for (let px = 0; px <= W; px += 32) x.lineTo(px, y0 + Math.sin(px * 0.02 + k) * 3);
      x.stroke();
    }
    x.fillStyle = "rgba(20,10,0,0.5)";
    x.fillRect(0, i * h, W, 2);
    const corte = r() * W;
    x.fillRect(corte, i * h, 2, h);
  }
  return textura(c, { rep: [1, 1] });
}

function tela(base, detalle, sal = 0, { cuadros = true } = {}) {
  const S = 256;
  const { c, x } = lienzo(S, S);
  x.fillStyle = base;
  x.fillRect(0, 0, S, S);
  if (cuadros) {
    x.fillStyle = detalle;
    x.globalAlpha = 0.35;
    for (let i = 0; i < 4; i++) { x.fillRect(i * 64 + 20, 0, 22, S); x.fillRect(0, i * 64 + 20, S, 22); }
    x.globalAlpha = 1;
  }
  const r = semilla(540 + sal);
  for (let i = 0; i < 1500; i++) {
    x.fillStyle = `rgba(0,0,0,${r() * 0.05})`;
    x.fillRect(r() * S, r() * S, 2, 2);
  }
  return textura(c, { rep: [2, 2] });
}

// ---------- la sala ----------

export function crearSala({ ancho = 5, fondo = 4.5, alto = 2.9, pared = "#c9b99a", piso = "#7a5132", ventana = null, sal = 0, rayas = false, fondoMat = null } = {}) {
  const grupo = new THREE.Group();
  const obstaculos = [];
  const matPared = std({ map: pintura(pared, sal, { rayas }) });
  const matPiso = std({ map: madera(piso, sal), roughness: 0.6 });
  matPiso.map.repeat.set(ancho / 1.5, fondo / 1.5);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(ancho, fondo), matPiso);
  p.rotation.x = -Math.PI / 2;
  p.receiveShadow = true;
  grupo.add(p);
  const e = 0.12;
  const muro = (w, h, x0, y0, z0, mat = matPared) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, e), mat);
    m.position.set(x0, y0, z0);
    m.receiveShadow = true;
    grupo.add(m);
    return m;
  };
  const zf = -fondo / 2;
  const mFondo = fondoMat || matPared;
  if (ventana) {
    const { x: vx, y: vy, w: vw, h: vh } = ventana;
    const izq = vx - vw / 2 + ancho / 2, der = ancho / 2 - (vx + vw / 2);
    muro(izq, alto, -ancho / 2 + izq / 2, alto / 2, zf, mFondo);
    muro(der, alto, ancho / 2 - der / 2, alto / 2, zf, mFondo);
    muro(vw, vy - vh / 2, vx, (vy - vh / 2) / 2, zf, mFondo);
    muro(vw, alto - (vy + vh / 2), vx, (alto + vy + vh / 2) / 2, zf, mFondo);
    // marco y vidrio, y la noche de afuera
    const mMarco = std({ color: "#e9e2d2" });
    for (const [w, h, dx, dy] of [[vw + 0.1, 0.08, 0, vh / 2], [vw + 0.1, 0.08, 0, -vh / 2], [0.08, vh, vw / 2, 0], [0.08, vh, -vw / 2, 0], [0.05, vh, 0, 0]]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.16), mMarco);
      m.position.set(vx + dx, vy + dy, zf + 0.02);
      grupo.add(m);
    }
    const { c, x } = lienzo(256, 256);
    const g = x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#0b0d33");
    g.addColorStop(1, "#2a2560");
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 256);
    const r = semilla(560 + sal);
    for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,${200 + r() * 40},${120 + r() * 60},${0.5 + r() * 0.5})`; x.fillRect(r() * 256, 140 + r() * 110, 3 + r() * 5, 4 + r() * 6); }
    for (let i = 0; i < 30; i++) { x.fillStyle = "rgba(255,255,255,0.8)"; x.fillRect(r() * 256, r() * 120, 1.5, 1.5); }
    const afuera = new THREE.Mesh(new THREE.PlaneGeometry(vw * 2.4, vh * 2.4), new THREE.MeshBasicMaterial({ map: textura(c, { rep: [1, 1] }), fog: false }));
    afuera.position.set(vx, vy, zf - 0.9);
    grupo.add(afuera);
  } else {
    muro(ancho, alto, 0, alto / 2, zf, mFondo);
  }
  muro(e, alto, -ancho / 2, alto / 2, 0).geometry = new THREE.BoxGeometry(e, alto, fondo);
  muro(e, alto, ancho / 2, alto / 2, 0).geometry = new THREE.BoxGeometry(e, alto, fondo);
  // zócalo
  const mZ = std({ color: "#5a3c28" });
  for (const [w, d, x0, z0] of [[ancho, 0.03, 0, zf + 0.075], [0.03, fondo, -ancho / 2 + 0.075, 0], [0.03, fondo, ancho / 2 - 0.075, 0]]) {
    const z = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), mZ);
    z.position.set(x0, 0.06, z0);
    grupo.add(z);
  }
  obstaculos.push(
    { nombre: "pared fondo", caja: new THREE.Box3(new THREE.Vector3(-ancho / 2, 0, zf - 0.2), new THREE.Vector3(ancho / 2, alto, zf + 0.15)) },
    { nombre: "pared izq", caja: new THREE.Box3(new THREE.Vector3(-ancho / 2 - 0.2, 0, -fondo / 2), new THREE.Vector3(-ancho / 2 + 0.15, alto, fondo / 2)) },
    { nombre: "pared der", caja: new THREE.Box3(new THREE.Vector3(ancho / 2 - 0.15, 0, -fondo / 2), new THREE.Vector3(ancho / 2 + 0.2, alto, fondo / 2)) },
  );
  return { grupo, obstaculos, ancho, fondo, alto };
}

// ---------- muebles ----------

export function crearCama({ frazada = "#3f6db0", detalle = "#e8d36a" } = {}) {
  const g = new THREE.Group();
  const mMad = std({ map: madera("#6b4426", 3) });
  const marco = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 2.05), mMad);
  marco.position.set(0, 0.32, 0);
  marco.castShadow = true;
  g.add(marco);
  for (const sx of [-0.5, 0.5]) for (const sz of [-0.97, 0.97]) {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.07), mMad);
    pata.position.set(sx, 0.1, sz);
    g.add(pata);
  }
  const respaldo = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.05, 0.08), mMad);
  respaldo.position.set(0, 0.6, -1.03);
  respaldo.castShadow = true;
  g.add(respaldo);
  const colchon = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.18, 1.95), std({ color: "#f0ece2" }));
  colchon.position.set(0, 0.58, 0);
  g.add(colchon);
  const almohada = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12), std({ color: "#f6f3ec" }));
  almohada.scale.set(0.9, 0.22, 0.42);
  almohada.position.set(0, 0.76, -0.8);
  g.add(almohada);
  // frazada: tapa desde la cintura para abajo (alta, para que tape las piernas del cartón)
  const fraz = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.5, 1.45), std({ map: tela(frazada, detalle, 1) }));
  fraz.position.set(0, 0.8, 0.3);
  fraz.castShadow = true;
  g.add(fraz);
  const doblez = new THREE.Mesh(new THREE.BoxGeometry(1.13, 0.12, 0.2), std({ color: "#f0ece2" }));
  doblez.position.set(0, 1.03, -0.36);
  g.add(doblez);
  return { grupo: g, cabecera: new THREE.Vector3(0, 0, -0.62), obstaculo: new THREE.Box3(new THREE.Vector3(-0.6, 0, -1.1), new THREE.Vector3(0.6, 1.2, 1.05)) };
}

export function crearMesita() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.58, 0.42), std({ map: madera("#7a5132", 5) }));
  m.position.y = 0.29;
  m.castShadow = true;
  g.add(m);
  const cajon = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.16, 0.02), std({ color: "#5e3d24" }));
  cajon.position.set(0, 0.42, 0.215);
  g.add(cajon);
  return { grupo: g, arriba: 0.58 };
}

export function crearLampara({ color = "#ffb35c", pantalla = "#e9c98f", alto = 0.5, verde = false } = {}) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.04, 16), std({ color: verde ? "#b08a3a" : "#3a3330", metalness: 0.5, roughness: 0.4 }));
  base.position.y = 0.02;
  g.add(base);
  const vara = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, alto, 8), std({ color: "#b08a3a", metalness: 0.7, roughness: 0.3 }));
  vara.position.y = alto / 2;
  g.add(vara);
  let pant;
  if (verde) {
    // lámpara de escritorio con pantalla verde
    // medio cilindro acostado (eje en x), abierto para abajo
    pant = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 20, 1, true, 0, Math.PI), new THREE.MeshStandardMaterial({ color: "#1f6b3a", side: THREE.DoubleSide, roughness: 0.3, emissive: "#0d3a1d", emissiveIntensity: 0.6 }));
    pant.rotation.set(0, 0, Math.PI / 2);
  } else {
    pant = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.2, 20, 1, true), new THREE.MeshStandardMaterial({ color: pantalla, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.9, roughness: 0.6 }));
  }
  pant.position.y = alto + (verde ? 0.02 : 0.04);
  g.add(pant);
  const foco = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), new THREE.MeshBasicMaterial({ color: "#fff2cf" }));
  foco.position.y = alto;
  g.add(foco);
  const luz = new THREE.PointLight(color, 0, 9, 1.4);
  luz.position.y = alto;
  g.add(luz);
  return { grupo: g, luz, pantalla: pant };
}

export function crearCalendario({ marca = "VIERNES" } = {}) {
  const W = 512, H = 640;
  const { c, x } = lienzo(W, H);
  x.fillStyle = "#f3efe4";
  x.fillRect(0, 0, W, H);
  x.fillStyle = "#b8202a";
  x.fillRect(0, 0, W, 120);
  x.fillStyle = "#ffffff";
  x.font = `900 62px ${FUENTE}`;
  x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText("SEMANA", W / 2, 62);
  const dias = ["L", "M", "M", "J", "V", "S", "D"];
  const cw = W / 7;
  x.font = `900 34px ${FUENTE}`;
  dias.forEach((d, i) => { x.fillStyle = i === 4 ? "#b8202a" : TINTA; x.fillText(d, cw * (i + 0.5), 160); });
  x.strokeStyle = "rgba(20,18,24,0.25)"; x.lineWidth = 2;
  for (let f = 0; f < 4; f++) for (let i = 0; i < 7; i++) x.strokeRect(cw * i + 4, 190 + f * 104, cw - 8, 96);
  // las tachaduras de los días que pasaron y el viernes con círculo
  x.strokeStyle = TINTA; x.lineWidth = 6; x.lineCap = "round";
  for (let i = 0; i < 4; i++) { const cx = cw * (i + 0.5), cy = 190 + 2 * 104 + 48; x.beginPath(); x.moveTo(cx - 24, cy - 24); x.lineTo(cx + 24, cy + 24); x.moveTo(cx + 24, cy - 24); x.lineTo(cx - 24, cy + 24); x.stroke(); }
  x.strokeStyle = "#c0182a"; x.lineWidth = 10;
  x.beginPath(); x.ellipse(cw * 4.5, 190 + 2 * 104 + 48, 52, 46, -0.2, 0, Math.PI * 2); x.stroke();
  x.save();
  x.translate(W / 2, 600);
  x.rotate(-0.05);
  x.font = `900 66px ${FUENTE}`;
  x.fillStyle = "#c0182a";
  x.fillText(marca, 0, 0);
  x.restore();
  const tex = textura(c, { rep: [1, 1] });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.625), std({ map: tex, roughness: 0.9 }));
  const g = new THREE.Group();
  g.add(m);
  const clavo = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), std({ color: "#888" }));
  clavo.position.set(0, 0.33, 0.01);
  g.add(clavo);
  return { grupo: g };
}

export function crearHacha() {
  const g = new THREE.Group();
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.95, 10), std({ map: madera("#8a5a30", 7) }));
  mango.position.y = 0.475;
  mango.castShadow = true;
  g.add(mango);
  const s = new THREE.Shape();
  s.moveTo(0, -0.05); s.lineTo(0.12, -0.07); s.quadraticCurveTo(0.24, -0.15, 0.26, -0.18);
  s.quadraticCurveTo(0.3, 0, 0.26, 0.18); s.quadraticCurveTo(0.24, 0.15, 0.12, 0.07); s.lineTo(0, 0.05); s.lineTo(-0.06, 0.05); s.lineTo(-0.06, -0.05);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2 });
  geo.translate(0, 0, -0.015);
  const hoja = new THREE.Mesh(geo, std({ color: "#9aa0a8", metalness: 0.85, roughness: 0.3 }));
  hoja.position.set(0, 0.86, 0);
  hoja.castShadow = true;
  g.add(hoja);
  return { grupo: g };
}

export function crearMesaPrensa({ ancho = 2.4, cartel = "GRANADA" } = {}) {
  const g = new THREE.Group();
  const mantel = std({ map: tela("#1d2e6b", "#2e4590", 3, { cuadros: false }) });
  const mesa = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.78, 0.8), mantel);
  mesa.position.y = 0.39;
  mesa.castShadow = true;
  mesa.receiveShadow = true;
  g.add(mesa);
  // micrófonos (sin marcas: solo colores)
  const mPie = std({ color: "#1b1b1f", metalness: 0.5, roughness: 0.4 });
  [[-0.35, "#c9c9c9"], [0, "#d8262b"], [0.32, "#ffd21a"]].forEach(([mx, col], i) => {
    const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.02, 14), mPie);
    pie.position.set(mx, 0.79, 0.12);
    g.add(pie);
    const vara = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.34, 8), mPie);
    vara.position.set(mx, 0.94, 0.12);
    vara.rotation.x = -0.35;
    g.add(vara);
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), std({ color: "#222226", roughness: 1 }));
    cab.position.set(mx, 1.1, 0.06 - i * 0.004);
    g.add(cab);
    const banda = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.07), std({ color: col }));
    banda.position.set(mx, 1.03, 0.08);
    banda.rotation.x = -0.35;
    g.add(banda);
  });
  // vaso de agua
  const vaso = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.11, 14), new THREE.MeshStandardMaterial({ color: "#cfe6ff", transparent: true, opacity: 0.55, roughness: 0.05 }));
  vaso.position.set(0.75, 0.835, 0.2);
  g.add(vaso);
  // cartelito con el nombre del equipo (no de la persona)
  const { c, x } = lienzo(512, 128);
  x.fillStyle = "#f3efe4"; x.fillRect(0, 0, 512, 128);
  x.fillStyle = TINTA; x.font = `900 72px ${FUENTE}`; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(cartel, 256, 68);
  const cart = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.13, 0.02), [std({ color: "#ddd" }), std({ color: "#ddd" }), std({ color: "#ddd" }), std({ color: "#ddd" }), std({ map: textura(c, { rep: [1, 1] }) }), std({ color: "#ddd" })]);
  cart.position.set(-0.75, 0.85, 0.3);
  cart.rotation.x = -0.2;
  g.add(cart);
  return { grupo: g, arriba: 0.78 };
}

// fondo de conferencia: paneles con un dibujo que se repite (sin marcas)
export function fondoPrensa() {
  const W = 1024, H = 512;
  const { c, x } = lienzo(W, H);
  x.fillStyle = "#16245a";
  x.fillRect(0, 0, W, H);
  x.font = `900 46px ${FUENTE}`;
  x.textAlign = "center"; x.textBaseline = "middle";
  for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) {
    const cx = k * 256 + (f % 2 ? 128 : 0), cy = f * 128 + 64;
    x.fillStyle = "rgba(255,210,26,0.85)";
    x.beginPath(); x.arc(cx - 86, cy, 16, 0, Math.PI * 2); x.fill();
    x.fillStyle = "rgba(255,255,255,0.8)";
    x.fillText("PRENSA", cx + 22, cy + 2);
  }
  const t = textura(c, { rep: [1.5, 1.5] });
  return std({ map: t, roughness: 0.7 });
}

export function crearEscritorio({ ancho = 1.6 } = {}) {
  const g = new THREE.Group();
  const mm = std({ map: madera("#5e3a22", 9), roughness: 0.5 });
  const tapa = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.05, 0.8), mm);
  tapa.position.y = 0.76;
  tapa.castShadow = true;
  tapa.receiveShadow = true;
  g.add(tapa);
  for (const sx of [-1, 1]) {
    const lado = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.74, 0.76), mm);
    lado.position.set(sx * (ancho / 2 - 0.23), 0.37, 0);
    lado.castShadow = true;
    g.add(lado);
    for (let k = 0; k < 3; k++) {
      const cajon = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.02), std({ color: "#4a2d1a" }));
      cajon.position.set(sx * (ancho / 2 - 0.23), 0.6 - k * 0.22, 0.39);
      g.add(cajon);
      const tirador = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.02), std({ color: "#c9a44a", metalness: 0.8, roughness: 0.3 }));
      tirador.position.set(sx * (ancho / 2 - 0.23), 0.6 - k * 0.22, 0.41);
      g.add(tirador);
    }
  }
  // carpeta de cuero
  const carpeta = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.01, 0.55), std({ color: "#2e4a2c", roughness: 0.6 }));
  carpeta.position.set(0, 0.79, 0);
  g.add(carpeta);
  return { grupo: g, arriba: 0.795 };
}

export function crearSilla() {
  // sillón de oficina de cuero con capitoné (botones), cabezal redondeado y apoyabrazos
  const g = new THREE.Group();
  const { c, x } = lienzo(256, 384);
  x.fillStyle = "#7a4a2c"; x.fillRect(0, 0, 256, 384);
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const cx = 32 + k * 64 + (f % 2 ? 32 : 0), cy = 32 + f * 64;
    const gr = x.createRadialGradient(cx, cy, 2, cx, cy, 40);
    gr.addColorStop(0, "rgba(10,5,3,0.7)"); gr.addColorStop(0.25, "rgba(90,60,40,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = gr; x.fillRect(cx - 40, cy - 40, 80, 80);
    x.fillStyle = "#1c110b"; x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill();
  }
  const cuero = std({ map: textura(c, { rep: [1, 1] }), roughness: 0.45 });
  const liso = std({ color: "#7a4a2c", roughness: 0.45 });
  const asiento = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.12, 0.54), liso);
  asiento.position.y = 0.5;
  g.add(asiento);
  const resp = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.72, 0.12), [liso, liso, liso, liso, cuero, liso]);
  resp.position.set(0, 0.92, -0.24);
  resp.castShadow = true;
  g.add(resp);
  const cabezal = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.58, 16), liso);
  cabezal.rotation.z = Math.PI / 2;
  cabezal.position.set(0, 1.3, -0.24);
  g.add(cabezal);
  for (const sx of [-1, 1]) {
    const brazo = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.06, 0.42), liso);
    brazo.position.set(sx * 0.31, 0.72, -0.02);
    g.add(brazo);
    const soporte = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.04), std({ color: "#333", metalness: 0.6 }));
    soporte.position.set(sx * 0.31, 0.6, 0.05);
    g.add(soporte);
  }
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), std({ color: "#333", metalness: 0.6 }));
  pie.position.y = 0.24;
  g.add(pie);
  for (let i = 0; i < 5; i++) {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.04), std({ color: "#333", metalness: 0.6 }));
    pata.position.y = 0.04;
    pata.rotation.y = (i / 5) * Math.PI * 2;
    pata.translateX(0.16);
    g.add(pata);
  }
  return { grupo: g };
}

export function crearTrofeo({ alto = 0.36 } = {}) {
  // copa dorada genérica (sin escudo ni texto): base, pie y copa con dos asas
  const g = new THREE.Group();
  const oro = std({ color: "#e0b23a", metalness: 0.85, roughness: 0.28, emissive: "#3a2600", emissiveIntensity: 0.25 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(alto * 0.42, alto * 0.14, alto * 0.42), std({ color: "#2a1a12", roughness: 0.5 }));
  base.position.y = alto * 0.07;
  g.add(base);
  const perfil = [[0.0, 0.14], [0.09, 0.14], [0.05, 0.2], [0.035, 0.36], [0.08, 0.42], [0.17, 0.52], [0.2, 0.7], [0.19, 0.78], [0.0, 0.78]]
    .map(([r, y]) => new THREE.Vector2(r * alto, y * alto));
  const copa = new THREE.Mesh(new THREE.LatheGeometry(perfil, 28), oro);
  copa.castShadow = true;
  g.add(copa);
  for (const sx of [-1, 1]) {
    const asa = new THREE.Mesh(new THREE.TorusGeometry(alto * 0.09, alto * 0.018, 8, 18, Math.PI * 1.2), oro);
    asa.position.set(sx * alto * 0.2, alto * 0.62, 0);
    asa.rotation.z = sx > 0 ? -Math.PI * 0.6 : Math.PI * 1.6;
    g.add(asa);
  }
  return { grupo: g };
}

export function crearCartelito(texto) {
  const { c, x } = lienzo(1024, 192);
  x.fillStyle = "#2a2018"; x.fillRect(0, 0, 1024, 192);
  x.strokeStyle = "#c9a44a"; x.lineWidth = 10; x.strokeRect(12, 12, 1000, 168);
  x.fillStyle = "#e8cf86"; x.font = `900 92px ${FUENTE}`; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(texto, 512, 100);
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.05), [std({ color: "#2a2018" }), std({ color: "#2a2018" }), std({ color: "#2a2018" }), std({ color: "#2a2018" }), std({ map: textura(c, { rep: [1, 1] }), roughness: 0.4 }), std({ color: "#2a2018" })]);
  return { grupo: m };
}

export function crearSello() {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.08), std({ color: "#5e3a22" }));
  base.position.y = 0.03;
  g.add(base);
  const goma = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.012, 0.075), std({ color: "#8a1a1a" }));
  goma.position.y = 0.006;
  g.add(goma);
  const mango = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), std({ map: madera("#7a5132", 11), roughness: 0.4 }));
  mango.scale.set(1, 1.3, 1);
  mango.position.y = 0.1;
  g.add(mango);
  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.05, 10), std({ color: "#6a4428" }));
  cuello.position.y = 0.065;
  g.add(cuello);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return { grupo: g };
}

// ---------- el reglamento ----------

// Libro abierto sobre la mesa. Las dos páginas se pintan por código:
//   izquierda: la regla (ALARGUE: 1 gol = 2) y, con paso >= 1, el sello rojo "x2";
//   derecha: el plan en cuatro cuadros (2-1, gol en contra -> 2-2 -> alargue -> un gol alcanza).
export function crearReglamento({ titulo = "REGLAMENTO", torneo = "COPA DEL CARIBE" } = {}) {
  const g = new THREE.Group();
  const PW = 0.3, PH = 0.42;
  const tapas = std({ color: "#6e1a1f", roughness: 0.6 });
  const tapa = new THREE.Mesh(new THREE.BoxGeometry(PW * 2 + 0.03, 0.012, PH + 0.02), tapas);
  tapa.position.y = 0.006;
  tapa.receiveShadow = true;
  g.add(tapa);
  const paginas = [];
  for (const lado of [-1, 1]) {
    const { c, x } = lienzo(1024, 1434);
    const tex = textura(c, { rep: [1, 1] });
    const hoja = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH, 8, 1), std({ map: tex, roughness: 0.95 }));
    // curvita del lomo: los vértices cerca del centro bajan un poco
    const pos = hoja.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = (pos.getX(i) / PW + 0.5); // 0..1
      const cerca = lado < 0 ? u : 1 - u; // 1 en el lomo
      pos.setZ(i, 0.012 + Math.sin(Math.PI * Math.min(1, (1 - cerca) * 1.4)) * 0.008 - cerca * cerca * 0.012);
    }
    hoja.geometry.computeVertexNormals();
    hoja.rotation.x = -Math.PI / 2;
    hoja.position.set(lado * (PW / 2 + 0.004), 0.012, 0);
    hoja.receiveShadow = true;
    g.add(hoja);
    // grosor de las hojas
    const bloque = new THREE.Mesh(new THREE.BoxGeometry(PW, 0.012, PH), std({ color: "#ece4cf" }));
    bloque.position.set(lado * (PW / 2 + 0.004), 0.009, 0);
    g.add(bloque);
    paginas.push({ c, x, tex });
  }
  let pasoActual = -1;

  function papel(x) {
    x.fillStyle = "#f2ebd8";
    x.fillRect(0, 0, 1024, 1434);
    const r = semilla(600);
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(120,90,40,${r() * 0.05})`; x.beginPath(); x.arc(r() * 1024, r() * 1434, 6 + r() * 40, 0, 7); x.fill(); }
  }
  function pelota(x, cx, cy, rr) {
    x.fillStyle = "#ffffff"; x.strokeStyle = TINTA; x.lineWidth = rr * 0.12;
    x.beginPath(); x.arc(cx, cy, rr, 0, Math.PI * 2); x.fill(); x.stroke();
    x.fillStyle = TINTA;
    const pent = (px, py, s) => { x.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5; x.lineTo(px + Math.cos(a) * s, py + Math.sin(a) * s); } x.closePath(); x.fill(); };
    pent(cx, cy, rr * 0.32);
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5; pent(cx + Math.cos(a) * rr * 0.8, cy + Math.sin(a) * rr * 0.8, rr * 0.2); }
  }
  function lamparitas(x, cx, cy, d) {
    // un dígito de lamparitas, como el marcador
    const D = { 1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"], 2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"] }[d];
    const p = 26;
    for (let fy = 0; fy < 7; fy++) for (let fx = 0; fx < 5; fx++) {
      const on = D[fy][fx] === "1";
      x.fillStyle = on ? "#f0a400" : "rgba(20,18,24,0.15)";
      x.beginPath(); x.arc(cx + (fx - 2) * p, cy + (fy - 3) * p, on ? 10 : 6, 0, Math.PI * 2); x.fill();
    }
  }
  function marcadorMini(x, cx, cy, a, b) {
    x.fillStyle = "#16141b"; x.strokeStyle = "#ffd21a"; x.lineWidth = 8;
    x.beginPath(); x.roundRect(cx - 170, cy - 70, 340, 140, 16); x.fill(); x.stroke();
    x.fillStyle = "#ffe46a"; x.font = `900 96px ${FUENTE}`; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(`${a} - ${b}`, cx, cy + 6);
  }
  function flecha(x, x0, y0, x1, y1) {
    x.strokeStyle = TINTA; x.fillStyle = TINTA; x.lineWidth = 12; x.lineCap = "round";
    x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
    const a = Math.atan2(y1 - y0, x1 - x0);
    x.beginPath(); x.moveTo(x1 + Math.cos(a) * 18, y1 + Math.sin(a) * 18);
    x.lineTo(x1 + Math.cos(a + 2.5) * 40, y1 + Math.sin(a + 2.5) * 40);
    x.lineTo(x1 + Math.cos(a - 2.5) * 40, y1 + Math.sin(a - 2.5) * 40);
    x.closePath(); x.fill();
  }
  function rotulo(x, t, cx, cy, px = 54, color = TINTA) {
    x.fillStyle = color; x.font = `900 ${px}px ${FUENTE}`; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(t, cx, cy);
  }

  let planActual = -1;
  function pintar(paso = 0, plan = 4) {
    if (paso === pasoActual && plan === planActual) return;
    const izqCambia = paso !== pasoActual;
    pasoActual = paso;
    planActual = plan;
    // izquierda: la regla
    if (izqCambia) {
      const { x, tex } = paginas[0];
      papel(x);
      rotulo(x, titulo, 512, 120, 64);
      rotulo(x, torneo, 512, 200, 40, "#6e1a1f");
      x.fillStyle = TINTA; x.fillRect(150, 250, 724, 6);
      rotulo(x, "ALARGUE", 512, 370, 110);
      // 1 pelota = 2 lamparitas
      pelota(x, 300, 700, 120);
      rotulo(x, "=", 512, 700, 150);
      lamparitas(x, 720, 700, 2);
      rotulo(x, "EL GOL DEL ALARGUE", 512, 960, 56);
      rotulo(x, "VALE DOBLE", 512, 1040, 76, "#6e1a1f");
      // renglones de letra chica (ilegible a propósito)
      x.fillStyle = "rgba(20,18,24,0.25)";
      for (let k = 0; k < 6; k++) x.fillRect(150, 1140 + k * 40, 724 - (k % 3) * 90, 12);
      if (paso >= 1) {
        x.save();
        x.translate(640, 560);
        x.rotate(-0.22);
        x.strokeStyle = "rgba(200,20,30,0.88)"; x.lineWidth = 18;
        x.beginPath(); x.roundRect(-190, -120, 380, 240, 26); x.stroke();
        x.fillStyle = "rgba(200,20,30,0.88)"; x.font = `900 200px ${FUENTE}`; x.textAlign = "center"; x.textBaseline = "middle";
        x.fillText("x2", 0, 10);
        x.globalCompositeOperation = "destination-out";
        const r = semilla(610);
        for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.6})`; x.fillRect(-200 + r() * 400, -130 + r() * 260, 2 + r() * 6, 2 + r() * 6); }
        x.restore();
      }
      tex.needsUpdate = true;
    }
    // derecha: el plan, de arriba para abajo
    {
      const { x, tex } = paginas[1];
      papel(x);
      if (plan >= 1) {
        marcadorMini(x, 512, 170, 2, 1);
        rotulo(x, "GOL EN CONTRA", 512, 300, 58, "#b8202a");
      }
      if (plan >= 2) {
        flecha(x, 512, 340, 512, 410);
        marcadorMini(x, 512, 500, 2, 2);
      }
      if (plan >= 3) {
        flecha(x, 512, 590, 512, 660);
        // reloj del alargue
        x.fillStyle = "#ffffff"; x.strokeStyle = TINTA; x.lineWidth = 12;
        x.beginPath(); x.arc(360, 790, 90, 0, Math.PI * 2); x.fill(); x.stroke();
        x.beginPath(); x.moveTo(360, 790); x.lineTo(360, 728); x.moveTo(360, 790); x.lineTo(410, 812); x.stroke();
        rotulo(x, "ALARGUE", 620, 795, 74);
      }
      if (plan >= 4) {
        flecha(x, 512, 910, 512, 980);
        pelota(x, 330, 1130, 95);
        rotulo(x, "= +2", 600, 1135, 120, "#6e1a1f");
        rotulo(x, "ALCANZA CON UNO", 512, 1320, 60);
      }
      tex.needsUpdate = true;
    }
  }
  pintar(0);
  // puntos de interés (locales): centro de cada página
  return { grupo: g, pintar, izquierda: new THREE.Vector3(-(PW / 2 + 0.004), 0.02, 0), derecha: new THREE.Vector3(PW / 2 + 0.004, 0.02, 0), PW, PH };
}
