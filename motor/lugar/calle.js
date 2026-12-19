// LUGAR: una cancha argentina de barrio, de noche, en dos lados de la misma pared.
//   - Del lado de la cancha: el paredón bajo con el alambrado (con su visera), la popular de cemento
//     atrás y una torre de luz fría.
//   - Del lado de la calle: el paredón de atrás de la popular, pintado y gastado ("PROHIBIDO ESTACIONAR"),
//     la vereda de baldosas, el asfalto con el cordón y un farol de luz de sodio (naranja).
// Todo inventado: sin escudos, sin nombres de clubes, sin marcas.
//
//   const calle = crearCalle();
//   escena.add(calle.grupo);           // ubicar con calle.grupo.position
//   calle.escalon(i, x)                // dónde pararse en el escalón i de la popular (coordenadas del grupo)
//   calle.luces                        // { farol, torre } para prender/apagar
//   calle.obstaculos                   // cajas (en coordenadas del grupo)
//
// Ejes del grupo: el alambrado corre sobre x (de -14 a 14) en z = 0. La cancha está en z > 0; la popular
// sube hacia z negativo y termina en el paredón de afuera (z = -7.4). La vereda y la calle, en z < -7.4.

import * as THREE from "three";
import { lienzo, textura, cementoGastado, hormigon, halo } from "./texturas.js";
import { semilla } from "../azar.js";

const LARGO = 28;
const FONDO = -7.4;

function std(opc) {
  return new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...opc });
}

// alambrado romboidal (transparente)
function alambre() {
  const S = 128;
  const { c, x } = lienzo(S, S);
  x.clearRect(0, 0, S, S);
  x.strokeStyle = "rgba(205,210,215,1)";
  x.lineWidth = 5;
  x.beginPath();
  x.moveTo(0, S / 2); x.lineTo(S / 2, 0); x.lineTo(S, S / 2); x.lineTo(S / 2, S); x.closePath();
  x.stroke();
  x.strokeStyle = "rgba(120,110,100,0.9)";
  x.lineWidth = 1.5;
  x.stroke();
  return textura(c, { rep: [1, 1], aniso: 8 });
}

function asfalto() {
  const S = 1024;
  const { c, x } = lienzo(S, S);
  const r = semilla(401);
  x.fillStyle = "#3a3a3e";
  x.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) {
    const v = 40 + r() * 50;
    x.fillStyle = `rgba(${v},${v},${v + 4},${0.25 + r() * 0.4})`;
    x.fillRect(r() * S, r() * S, 1 + r() * 3, 1 + r() * 3);
  }
  // parches y grietas
  for (let i = 0; i < 10; i++) {
    x.fillStyle = `rgba(20,20,24,${0.25 + r() * 0.2})`;
    x.beginPath();
    x.ellipse(r() * S, r() * S, 40 + r() * 120, 20 + r() * 60, r() * 3, 0, Math.PI * 2);
    x.fill();
  }
  x.strokeStyle = "rgba(15,15,18,0.8)";
  x.lineWidth = 2.5;
  for (let i = 0; i < 18; i++) {
    let px = r() * S, py = r() * S;
    x.beginPath(); x.moveTo(px, py);
    for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 80; py += (r() - 0.5) * 80; x.lineTo(px, py); }
    x.stroke();
  }
  return textura(c, { rep: [6, 3] });
}

// baldosas de vereda porteña (la de vainillas, con 9 cuadraditos en relieve)
function baldosas() {
  const S = 512;
  const { c, x } = lienzo(S, S);
  const r = semilla(402);
  x.fillStyle = "#a89e8f";
  x.fillRect(0, 0, S, S);
  const n = 4, b = S / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const t = 150 + r() * 30;
    x.fillStyle = `rgb(${t},${t - 8},${t - 20})`;
    x.fillRect(i * b + 3, j * b + 3, b - 6, b - 6);
    for (let a = 0; a < 3; a++) for (let d = 0; d < 3; d++) {
      x.fillStyle = "rgba(255,250,240,0.12)";
      x.fillRect(i * b + 14 + a * 36, j * b + 14 + d * 36, 26, 26);
      x.fillStyle = "rgba(40,30,20,0.18)";
      x.fillRect(i * b + 14 + a * 36, j * b + 36 + d * 36, 26, 4);
    }
    if (r() < 0.25) { x.fillStyle = "rgba(40,35,30,0.35)"; x.fillRect(i * b + 10, j * b + 50, b - 30, 3); }
  }
  return textura(c, { rep: [14, 1] });
}

// paredón de afuera: pintura vieja, humedad, y un cartel pintado a mano
function paredon() {
  const W = 2048, H = 512;
  const { c, x } = lienzo(W, H);
  const r = semilla(403);
  x.fillStyle = "#cdbf9c";
  x.fillRect(0, 0, W, H);
  // pintura saltada que deja ver el ladrillo
  for (let i = 0; i < 34; i++) {
    const px = r() * W, py = r() * H, w = 30 + r() * 140, h = 16 + r() * 60;
    x.fillStyle = "#9a5a3e";
    x.beginPath(); x.ellipse(px, py, w / 2, h / 2, r() * 0.5, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "rgba(240,230,200,0.5)"; x.lineWidth = 2; x.stroke();
    x.strokeStyle = "rgba(60,30,20,0.35)"; x.lineWidth = 1.5;
    for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(px - w / 2, py - h / 2 + k * 10); x.lineTo(px + w / 2, py - h / 2 + k * 10); x.stroke(); }
  }
  // humedad de abajo y chorreaduras
  const g = x.createLinearGradient(0, H * 0.55, 0, H);
  g.addColorStop(0, "rgba(60,55,40,0)");
  g.addColorStop(1, "rgba(60,55,40,0.55)");
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) {
    const px = r() * W, l = 40 + r() * 200;
    const gg = x.createLinearGradient(px, 0, px, l);
    gg.addColorStop(0, "rgba(70,60,45,0.3)");
    gg.addColorStop(1, "rgba(70,60,45,0)");
    x.fillStyle = gg;
    x.fillRect(px, 0, 3 + r() * 7, l);
  }
  // franja pintada abajo
  x.fillStyle = "rgba(40,60,110,0.75)";
  x.fillRect(0, H - 92, W, 40);
  // cartel a mano
  x.save();
  x.translate(W * 0.36, H * 0.38);
  x.rotate(-0.025);
  x.font = '900 118px "Archivo Black", Montserrat, sans-serif';
  x.textAlign = "center"; x.textBaseline = "middle";
  x.fillStyle = "rgba(150,24,28,0.9)";
  x.fillText("PROHIBIDO", 0, -64);
  x.fillText("ESTACIONAR", 0, 62);
  // que se note el pincel: rayas claras encima
  x.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(0,0,0,${0.2 + r() * 0.5})`; x.fillRect(-520 + r() * 1040, -130 + r() * 260, 2 + r() * 10, 1 + r() * 3); }
  x.restore();
  // garabatos de aerosol (abstractos, sin texto)
  x.lineCap = "round";
  for (let i = 0; i < 7; i++) {
    x.strokeStyle = ["rgba(30,30,30,0.6)", "rgba(40,90,160,0.55)", "rgba(20,120,60,0.5)"][i % 3];
    x.lineWidth = 6 + r() * 6;
    let px = W * 0.62 + r() * W * 0.35, py = 90 + r() * 260;
    x.beginPath(); x.moveTo(px, py);
    for (let k = 0; k < 5; k++) { px += (r() - 0.3) * 70; py += (r() - 0.5) * 60; x.quadraticCurveTo(px - 20, py - 30, px, py); }
    x.stroke();
  }
  return textura(c, { rep: [1, 1] });
}

export function crearCalle() {
  const grupo = new THREE.Group();
  const obstaculos = [];
  const caja = (nombre, x0, y0, z0, x1, y1, z1) => obstaculos.push({ nombre, caja: new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)) });

  // piso: pasto de la cancha (z > 0), vereda y asfalto
  const pasto = new THREE.Mesh(new THREE.PlaneGeometry(LARGO + 20, 14), std({ color: "#2f5a2a", roughness: 1 }));
  pasto.rotation.x = -Math.PI / 2;
  pasto.position.set(0, 0, 7);
  pasto.receiveShadow = true;
  grupo.add(pasto);
  const vereda = new THREE.Mesh(new THREE.BoxGeometry(LARGO + 20, 0.16, 2.2), std({ map: baldosas() }));
  vereda.position.set(0, 0.08, FONDO - 1.1);
  vereda.receiveShadow = true;
  grupo.add(vereda);
  const cordon = new THREE.Mesh(new THREE.BoxGeometry(LARGO + 20, 0.18, 0.18), std({ color: "#c9c3b5" }));
  cordon.position.set(0, 0.09, FONDO - 2.25);
  grupo.add(cordon);
  const calle = new THREE.Mesh(new THREE.PlaneGeometry(LARGO + 40, 16), std({ map: asfalto(), roughness: 0.95 }));
  calle.rotation.x = -Math.PI / 2;
  calle.position.set(0, 0.005, FONDO - 10.3);
  calle.receiveShadow = true;
  grupo.add(calle);

  // popular: escalones de cemento desde el alambrado hasta el paredón de afuera
  const matEsc = std({ map: cementoGastado(7) });
  matEsc.map.repeat.set(6, 1);
  const ESC = 8, prof = (Math.abs(FONDO) - 0.8) / ESC, alz = 0.48;
  for (let i = 0; i < ESC; i++) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(LARGO, 0.3 + i * alz, prof), matEsc);
    e.position.set(0, (0.3 + i * alz) / 2, -0.8 - prof * (i + 0.5));
    e.castShadow = true;
    e.receiveShadow = true;
    grupo.add(e);
  }
  // paredón bajo del lado de la cancha
  const bajo = new THREE.Mesh(new THREE.BoxGeometry(LARGO, 1.15, 0.3), std({ map: hormigon("#b7ad9c", 8) }));
  bajo.position.set(0, 0.575, -0.15);
  bajo.castShadow = true;
  bajo.receiveShadow = true;
  grupo.add(bajo);
  // franja pintada en el paredón bajo (genérica)
  const franja = new THREE.Mesh(new THREE.PlaneGeometry(LARGO, 0.22), std({ color: "#3c5aa8" }));
  franja.position.set(0, 0.85, 0.006);
  grupo.add(franja);
  caja("paredón bajo", -LARGO / 2, 0, -0.35, LARGO / 2, 1.2, 0.05);

  // alambrado: postes cada 2,5 m, malla y visera inclinada hacia la cancha
  const matPoste = std({ color: "#8d9096", metalness: 0.5, roughness: 0.5 });
  const malla = alambre();
  malla.repeat.set(LARGO / 0.2, 3.2 / 0.2);
  const matMalla = new THREE.MeshStandardMaterial({ map: malla, transparent: false, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.5 });
  const alto = 3.2;
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(LARGO, alto), matMalla);
  tela.position.set(0, 1.15 + alto / 2, 0.02);
  tela.castShadow = true;
  grupo.add(tela);
  const mallaV = malla.clone();
  mallaV.repeat.set(LARGO / 0.2, 1.1 / 0.2);
  mallaV.needsUpdate = true;
  const visera = new THREE.Mesh(new THREE.PlaneGeometry(LARGO, 1.1), new THREE.MeshStandardMaterial({ map: mallaV, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.5 }));
  visera.position.set(0, 1.15 + alto + 0.39, 0.39);
  visera.rotation.x = -Math.PI / 4;
  grupo.add(visera);
  for (let px = -LARGO / 2; px <= LARGO / 2 + 1e-6; px += 2.5) {
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, alto, 8), matPoste);
    poste.position.set(px, 1.15 + alto / 2, 0.04);
    poste.castShadow = true;
    grupo.add(poste);
    const brazo = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8), matPoste);
    brazo.position.set(px, 1.15 + alto + 0.39, 0.43);
    brazo.rotation.x = Math.PI / 4;
    grupo.add(brazo);
  }
  for (const y of [1.18, 1.15 + alto]) {
    const caño = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, LARGO, 8), matPoste);
    caño.rotation.z = Math.PI / 2;
    caño.position.set(0, y, 0.04);
    grupo.add(caño);
  }
  caja("alambrado", -LARGO / 2, 0, -0.1, LARGO / 2, 5.2, 1.0);

  // paredón de afuera (lo que se ve desde la calle)
  const altoP = 0.3 + ESC * alz + 1.2;
  const matPared = std({ map: paredon() });
  const matCanto = std({ map: hormigon("#b0a38a", 9) });
  const pared = new THREE.Mesh(new THREE.BoxGeometry(LARGO, altoP, 0.35), [matCanto, matCanto, matCanto, matCanto, matCanto, matPared]);
  // la cara -z (calle) es el índice 5 de BoxGeometry: +x,-x,+y,-y,+z,-z
  pared.position.set(0, altoP / 2, FONDO + 0.175);
  pared.castShadow = true;
  pared.receiveShadow = true;
  grupo.add(pared);
  caja("paredón", -LARGO / 2, 0, FONDO - 0.1, LARGO / 2, altoP + 0.5, 0);

  // farol de calle (sodio)
  const farolPos = new THREE.Vector3(3.2, 0, FONDO - 2.0);
  const matFarol = std({ color: "#4a4d52", metalness: 0.6, roughness: 0.4 });
  const columna = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 6.2, 10), matFarol);
  columna.position.copy(farolPos).setY(3.1);
  columna.castShadow = true;
  grupo.add(columna);
  const brazoF = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), matFarol);
  brazoF.rotation.x = Math.PI / 2 - 0.25;
  brazoF.position.copy(farolPos).add(new THREE.Vector3(0, 6.3, -0.75));
  grupo.add(brazoF);
  const cabeza = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.7), matFarol);
  cabeza.position.copy(farolPos).add(new THREE.Vector3(0, 6.45, -1.5));
  grupo.add(cabeza);
  const lampara = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.56), new THREE.MeshStandardMaterial({ color: "#ffd28a", emissive: "#ff9a2e", emissiveIntensity: 6 }));
  lampara.position.copy(cabeza.position).add(new THREE.Vector3(0, -0.08, 0));
  grupo.add(lampara);
  const haloF = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color: "#ffae55", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  haloF.scale.set(3.2, 3.2, 1);
  haloF.position.copy(lampara.position).add(new THREE.Vector3(0, -0.1, 0));
  grupo.add(haloF);
  const farol = new THREE.SpotLight("#ffa245", 0, 22, 0.95, 0.6, 1.2);
  farol.position.copy(lampara.position);
  farol.target.position.copy(farolPos).add(new THREE.Vector3(-2.6, 0, -0.8));
  // sin sombra propia (sería otro mapa de sombras en cada cuadro): la sombra la da la luz principal
  grupo.add(farol, farol.target);
  caja("farol", farolPos.x - 0.3, 0, farolPos.z - 0.3, farolPos.x + 0.3, 7, farolPos.z + 0.3);

  // torre de luz de la cancha (se ve por encima de la popular, luz fría sobre el alambrado)
  const torrePos = new THREE.Vector3(-9, 0, 9);
  const matT = std({ color: "#7d838c", metalness: 0.5, roughness: 0.5 });
  const mastil = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 16, 10), matT);
  mastil.position.copy(torrePos).setY(8);
  grupo.add(mastil);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 0.3), new THREE.MeshStandardMaterial({ color: "#f4f6ff", emissive: "#e8eeff", emissiveIntensity: 5 }));
  panel.position.copy(torrePos).setY(16.6);
  panel.lookAt(new THREE.Vector3(0, 2, -2));
  grupo.add(panel);
  const haloT = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color: "#dfe6ff", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  haloT.scale.set(10, 10, 1);
  haloT.position.copy(panel.position);
  grupo.add(haloT);
  const torre = new THREE.SpotLight("#dfe8ff", 0, 60, 0.6, 0.5, 1.0);
  torre.position.copy(panel.position);
  torre.target.position.set(0, 1.5, -1.5);
  grupo.add(torre, torre.target);

  // dónde se para un hincha en el escalón i (coordenadas del grupo)
  const escalon = (i, x) => new THREE.Vector3(x, 0.3 + i * alz, -0.8 - prof * (i + 0.45));

  return { grupo, obstaculos, escalon, luces: { farol, torre }, halos: { farol: haloF, torre: haloT }, farolPos, FONDO };
}
