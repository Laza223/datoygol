// LUGAR LIVIANO: una cancha de atardecer para el estilo 2 (manual/animacion.md). Es el escenario base que
// se reusa: un arco con red que se infla, el pasto con sus líneas, carteles, una tribuna con hinchada que
// salta, palmeras, torres de luz y cerros recortados contra un cielo en degradé.
//
// Todo con materiales planos (el color va pintado), sin luces ni sombras reales. La profundidad sale de:
//   - el cielo en degradé (violeta arriba, rosa, durazno en el horizonte) con el sol bajo;
//   - una niebla de color durazno-rosa que apaga lo lejano;
//   - las capas: cerros y palmeras como recortes cada vez más apagados; el frente, saturado;
//   - la luz pintada en el pasto (más cálido del lado del sol).
//
//   const c = crearCanchaLiviana(escena);
//   c.arco.golpe(k, z, y)    // infla el fondo de la red (k en metros) alrededor de (z, y)
//   c.actualizar(t, camara)  // hinchada que salta, sol y nubes de frente a cámara
//   c.obstaculos             // cajas para que la cámara no atraviese nada
//
// Ejes: la línea de gol del arco está en x = 0; la cancha sigue hacia +x. z = a lo ancho (0 = centro del arco).
// El sol se pone del lado del arco, a la izquierda (x y z negativos).

import * as THREE from "three";
import { semilla, hash } from "../azar.js";
import * as T from "./texturas.js";
import { atlasHinchada } from "../personaje.js";
import { plano, contorno, SOL, LINEA } from "../plano.js";

export const PALETA = {
  // de arriba al horizonte: violeta → magenta → rosa → naranja → dorado (el atardecer de Barbados v2)
  cielo: ["#4d1a7f", "#8e2a9c", "#d24f8e", "#f2834f", "#ffc25a"],
  sol: "#fff0c0",
  niebla: "#f2a98c", // durazno cálido: lo lejano se funde con el horizonte
  nube: ["#fff4dc", "#ffc58e", "#d77fa6"], // de arriba (dorada, le pega el sol) a abajo (rosa-violeta)
  cerroLejos: "#c46aa6",
  cerroMedio: "#9a4296",
  recorte: "#57205f", // palmeras y torres lejanas
  pasto: ["#4a9e12", "#66be22"], // damero de corte (verde limpio y cálido)
  linea: "#f6f1e4",
};

const ARCO = { medio: 3.66, alto: 2.44, prof: 2.0, profArriba: 0.9, r: 0.06 };

function cielo(escena) {
  const geo = new THREE.SphereGeometry(900, 48, 24);
  const col = [];
  const cs = PALETA.cielo.map((h) => new THREE.Color(h));
  const sol = SOL.dir.value;
  const solC = new THREE.Color(PALETA.sol);
  const p = geo.attributes.position;
  const v = new THREE.Vector3();
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    // altura sobre el horizonte (0 a 1) con más resolución abajo
    const h = Math.max(0, v.y);
    const u = Math.pow(h, 0.55) * (cs.length - 1);
    const k = Math.min(cs.length - 2, Math.floor(u));
    c.copy(cs[cs.length - 1 - k]).lerp(cs[cs.length - 2 - k], u - k);
    // resplandor del sol
    const s = Math.max(0, v.dot(sol));
    c.lerp(solC, Math.pow(s, 10) * 0.75 + Math.pow(s, 3) * 0.12);
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = -10;
  escena.add(m);
  return m;
}

function texturaSol() {
  const { c, x } = T.lienzo(256, 256);
  const g = x.createRadialGradient(128, 128, 30, 128, 128, 128);
  g.addColorStop(0, "rgba(255,248,220,1)");
  g.addColorStop(0.28, "rgba(255,236,180,1)");
  g.addColorStop(0.32, "rgba(255,200,140,0.55)");
  g.addColorStop(1, "rgba(255,160,140,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return T.textura(c, { mip: true });
}

// Pasto: franjas, líneas y la luz del atardecer pintadas en una sola textura (la mitad de la cancha).
function texturaPasto(L, A) {
  const PX = 30; // píxeles por metro
  const { c, x } = T.lienzo(Math.round(L * PX), Math.round(A * PX));
  const X = (m) => (m + 6) * PX; // x = -6 en el borde
  const Z = (m) => (m + A / 2) * PX;
  // corte de pasto en damero: franjas de 5 m a lo largo cruzadas por franjas de 5 m a lo ancho
  // (así el pasto cercano también tiene dibujo, mire hacia donde mire la cámara)
  for (let i = 0; i * 5 < L; i++) {
    x.fillStyle = PALETA.pasto[i % 2];
    x.fillRect(X(-6 + i * 5), 0, 5 * PX, A * PX);
  }
  for (let j = 0; j * 5 < A; j++) {
    x.fillStyle = j % 2 ? "rgba(255,240,150,0.07)" : "rgba(10,60,10,0.07)";
    x.fillRect(0, j * 5 * PX, L * PX, 5 * PX);
  }
  // marcas de la cortadora: rayitas finas a lo largo de cada franja
  const rr = semilla(77);
  for (let k = 0; k < 900; k++) {
    const px = rr() * L * PX, py = rr() * A * PX;
    x.strokeStyle = rr() < 0.5 ? "rgba(20,70,10,0.10)" : "rgba(220,255,140,0.10)";
    x.lineWidth = 0.08 * PX;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + (0.8 + rr() * 1.6) * PX, py); x.stroke();
  }
  // manchas suaves (pasto gastado y más tupido)
  const r = semilla(41);
  for (let i = 0; i < 260; i++) {
    const px = r() * c.width, py = r() * c.height, rad = (1 + r() * 4) * PX;
    const g = x.createRadialGradient(px, py, 0, px, py, rad);
    const claro = r() < 0.5;
    g.addColorStop(0, claro ? "rgba(170,210,60,0.16)" : "rgba(20,70,20,0.16)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = g;
    x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }
  // tierra gastada delante del arco
  const g0 = x.createRadialGradient(X(1.5), Z(0), 0, X(1.5), Z(0), 4 * PX);
  g0.addColorStop(0, "rgba(176,130,80,0.75)");
  g0.addColorStop(0.6, "rgba(176,130,80,0.35)");
  g0.addColorStop(1, "rgba(176,130,80,0)");
  x.fillStyle = g0;
  x.fillRect(X(-3), Z(-6), 10 * PX, 12 * PX);
  // líneas
  x.strokeStyle = PALETA.linea;
  x.lineWidth = 0.13 * PX;
  x.lineJoin = "miter";
  const rect = (x0, z0, x1, z1) => { x.strokeRect(X(x0), Z(z0), (x1 - x0) * PX, (z1 - z0) * PX); };
  x.beginPath(); x.moveTo(X(0), 0); x.lineTo(X(0), A * PX); x.stroke(); // línea de gol
  rect(0, -20.16, 16.5, 20.16); // área grande
  rect(0, -9.16, 5.5, 9.16); // área chica
  x.fillStyle = PALETA.linea;
  x.beginPath(); x.arc(X(11), Z(0), 0.16 * PX, 0, 7); x.fill(); // punto del penal
  x.beginPath(); x.arc(X(11), Z(0), 9.15 * PX, -0.93, 0.93); x.stroke(); // medialuna
  if (L - 6 > 50) { x.beginPath(); x.moveTo(X(50), 0); x.lineTo(X(50), A * PX); x.stroke(); }
  // luz del atardecer pintada: más cálida del lado del sol, más fría y oscura lejos
  const gl = x.createLinearGradient(0, 0, 0, A * PX);
  gl.addColorStop(0, "rgba(255,190,90,0.06)");
  gl.addColorStop(0.5, "rgba(255,190,90,0.0)");
  gl.addColorStop(1, "rgba(255,200,90,0.20)");
  x.fillStyle = gl;
  x.fillRect(0, 0, c.width, c.height);
  return T.textura(c, { aniso: 16 });
}

// Detalle fino del pasto (gris alrededor de 1): se multiplica encima, repetido.
function texturaDetalle() {
  const S = 256;
  const { c, x } = T.lienzo(S, S);
  const r = semilla(12);
  x.fillStyle = "#ececec";
  x.fillRect(0, 0, S, S);
  for (let i = 0; i < 3200; i++) {
    const px = r() * S, py = r() * S, l = 2 + r() * 4;
    const v = r();
    x.strokeStyle = v < 0.5 ? "rgba(150,150,150,0.5)" : "rgba(255,255,255,0.55)";
    x.lineWidth = 1 + r();
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 2, py - l); x.stroke();
  }
  const t = T.textura(c, { rep: [1, 1], srgb: false });
  return t;
}

function crearArco(grupo) {
  const g = new THREE.Group();
  const { medio, alto, prof, profArriba, r } = ARCO;
  const blanco = plano({ color: "#fbf7ee" });
  const palo = (h) => new THREE.CylinderGeometry(r, r, h, 12);
  for (const z of [-medio, medio]) {
    const p = new THREE.Mesh(palo(alto), blanco);
    p.position.set(0, alto / 2, z);
    contorno(p, { escala: 1.55 });
    g.add(p);
  }
  const trav = new THREE.Mesh(palo(medio * 2 + r * 2), blanco);
  trav.rotation.x = Math.PI / 2;
  trav.position.set(0, alto, 0);
  contorno(trav, { escala: 1.0 });
  trav.children[0].scale.set(1.55, 1.0, 1.55);
  g.add(trav);
  // soportes de atrás
  const gris = plano({ color: "#cfc8d8" });
  for (const z of [-medio, medio]) {
    const pts = [new THREE.Vector3(0, alto, z), new THREE.Vector3(-profArriba, alto, z), new THREE.Vector3(-prof, 0, z)];
    for (let i = 0; i < 2; i++) {
      const a = pts[i], b = pts[i + 1];
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, a.distanceTo(b), 6), gris);
      s.position.copy(a).add(b).multiplyScalar(0.5);
      s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      g.add(s);
    }
  }
  // red: rombos con transparencia, planos (sin luz)
  const texRed = T.red();
  const matRed = new THREE.MeshBasicMaterial({ map: texRed, alphaTest: 0.35, side: THREE.DoubleSide, color: "#fff4f4", fog: true });
  const panel = (w, h, sx, sy) => {
    const geo = new THREE.PlaneGeometry(w, h, sx, sy);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 7, uv.getY(i) * h * 7);
    return geo;
  };
  const lFondo = Math.hypot(prof - profArriba, alto);
  const fondo = new THREE.Mesh(panel(medio * 2, lFondo, 28, 14), matRed);
  fondo.position.set(-(profArriba + prof) / 2, alto / 2, 0);
  fondo.rotation.set(Math.atan2(prof - profArriba, alto), Math.PI / 2, 0, "YXZ");
  g.add(fondo);
  const base = fondo.geometry.attributes.position.array.slice();
  const techo = new THREE.Mesh(panel(medio * 2, profArriba, 14, 3), matRed);
  techo.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  techo.position.set(-profArriba / 2, alto, 0);
  g.add(techo);
  for (const z of [-medio, medio]) {
    const f = new THREE.Shape();
    f.moveTo(0, 0); f.lineTo(prof, 0); f.lineTo(profArriba, alto); f.lineTo(0, alto); f.closePath();
    const geo = new THREE.ShapeGeometry(f);
    const uv = geo.attributes.uv;
    const p = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 7, p.getY(i) * 7);
    const lat = new THREE.Mesh(geo, matRed);
    lat.position.set(0, 0, z);
    lat.scale.x = -1;
    g.add(lat);
  }
  grupo.add(g);
  return {
    grupo: g,
    // golpe de la pelota: inflar el fondo hacia atrás alrededor de (z, y) con amplitud k (metros)
    // `onda` = { a, fase }: además, una onda que corre por toda la red desde el golpe (a en metros)
    golpe(k, z = 0, y = 1.0, onda = null) {
      const pos = fondo.geometry.attributes.position;
      const lx = -z;
      for (let i = 0; i < pos.count; i++) {
        const px = base[i * 3], py = base[i * 3 + 1];
        const d2 = (px - lx) ** 2 + (py - (y - alto / 2)) ** 2;
        let dz = -k * Math.exp(-d2 / 1.1);
        if (onda && onda.a) { const r = Math.sqrt(d2); dz += onda.a * Math.sin(r * 4.5 - onda.fase) * Math.exp(-r * 0.3); }
        pos.setZ(i, base[i * 3 + 2] + dz);
      }
      pos.needsUpdate = true;
    },
  };
}

// Recorte plano (cartón lejano) con un dibujo de canvas: siempre de frente a la cámara en vertical.
function recorte(tex, ancho, alto, color = null) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, alto).translate(0, alto / 2, 0),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.3, fog: false, color: color || "#ffffff", depthWrite: true }),
  );
  return m;
}

function texturaPalmera(sal) {
  const { c, x } = T.lienzo(256, 512);
  const r = semilla(300 + sal);
  x.fillStyle = "#ffffff";
  x.strokeStyle = "#ffffff";
  // tronco curvo
  const curva = (r() - 0.5) * 70;
  x.lineCap = "round";
  x.lineWidth = 16;
  x.beginPath(); x.moveTo(128, 512); x.quadraticCurveTo(128 + curva, 300, 128 + curva * 0.6, 150); x.stroke();
  const tx = 128 + curva * 0.6, ty = 150;
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i / 7 - 0.5) * 3.4 + (r() - 0.5) * 0.3;
    const L = 80 + r() * 40;
    const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.6 + 40;
    x.beginPath();
    x.moveTo(tx, ty);
    x.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.5 - 22, ex, ey);
    x.quadraticCurveTo(tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.4 - 4, tx, ty + 8);
    x.fill();
  }
  return T.textura(c, { mip: true });
}

function texturaTorre() {
  const { c, x } = T.lienzo(256, 1024);
  x.strokeStyle = "#ffffff";
  x.fillStyle = "#ffffff";
  x.lineWidth = 8;
  // dos patas que se juntan arriba, con cruces
  x.beginPath(); x.moveTo(70, 1024); x.lineTo(118, 200); x.moveTo(186, 1024); x.lineTo(138, 200); x.stroke();
  x.lineWidth = 4;
  for (let y = 1000; y > 220; y -= 60) {
    const k = (1024 - y) / 824;
    const a = 70 + 48 * k, b = 186 - 48 * k;
    const k2 = (1024 - (y - 60)) / 824;
    x.beginPath(); x.moveTo(a, y); x.lineTo(186 - 48 * k2, y - 60); x.moveTo(b, y); x.lineTo(70 + 48 * k2, y - 60); x.stroke();
  }
  // cabezal de focos
  x.fillRect(40, 60, 176, 140);
  return T.textura(c, { mip: true });
}

// Una tribuna: plano inclinado con hinchada pintada (filas del atlas de hinchas), dividida en franjas
// que saltan cada una a su ritmo. Cemento abajo y un borde arriba.
function crearTribuna({ largo = 60, filas = 9, alzada = 0.55, prof = 0.8, sal = 0, apagado = 0.82 } = {}) {
  const g = new THREE.Group();
  const atlas = atlasHinchada({ columnas: 16, filas: 6, celda: 96 });
  const fuente = atlas.textura.image;
  const celdaW = fuente.width / atlas.columnas, celdaH = fuente.height / atlas.filas;
  const franjas = [];
  const filasPorFranja = 3;
  const alto = filas * alzada, fondo = filas * prof;
  const ang = Math.atan2(alto, fondo);
  const filaM = Math.hypot(alzada, prof); // metros por fila, sobre la pendiente
  const u = new THREE.Vector3(0, alzada, -prof).normalize(); // sube por la tribuna
  const nrm = new THREE.Vector3(0, prof, alzada).normalize(); // hacia afuera de la tribuna
  // cemento (debajo de la hinchada)
  const cemento = new THREE.Mesh(new THREE.PlaneGeometry(largo, filaM * filas + 1.2), plano({ color: "#8a6f8e" }));
  cemento.rotation.x = ang - Math.PI / 2;
  cemento.position.copy(u).multiplyScalar((filaM * filas) / 2);
  g.add(cemento);
  // la hinchada se pinta en un tramo de 20 m que se repite a lo largo (100 px por metro)
  const TRAMO = 20, W = 2048, PXM = W / TRAMO;
  const filaPx = Math.round(filaM * PXM);
  const porFila = Math.round(TRAMO / 0.62);
  const EXTRA = 0.45; // lugar arriba para las cabezas de la última fila
  for (let f0 = 0; f0 < filas; f0 += filasPorFranja) {
    const nF = Math.min(filasPorFranja, filas - f0);
    const H = Math.round(filaPx * (nF + EXTRA));
    const { c, x } = T.lienzo(W, H);
    for (let j = nF - 1; j >= 0; j--) { // de atrás para adelante: las cabezas de adelante tapan a los de atrás
      const fila = f0 + j;
      for (let i = 0; i < porFila; i++) {
        if (hash(i * 31 + fila, sal + 9) < 0.07) continue; // huecos
        const n = Math.floor(hash(i + fila * 101, sal) * atlas.columnas * atlas.filas);
        const sx = (n % atlas.columnas) * celdaW, sy = Math.floor(n / atlas.columnas) * celdaH;
        const w = (W / porFila) * 1.3, h = w * 1.5;
        const px = (i / porFila) * W - w * 0.15 + (hash(i, fila) - 0.5) * 8;
        const py = H - j * filaPx - h + filaPx * 0.15;
        x.drawImage(fuente, sx, sy, celdaW, celdaH, px, py, w, h);
      }
    }
    const tex = T.textura(c, { mip: true });
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(largo / TRAMO, 1);
    tex.offset.set(hash(f0, sal + 3), 0);
    const altoM = filaM * (nF + EXTRA);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(largo, altoM),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.3, fog: true, color: new THREE.Color(apagado * 0.92, apagado * 0.7, apagado * 0.8) }),
    );
    m.rotation.x = ang - Math.PI / 2;
    m.position.copy(u).multiplyScalar(f0 * filaM + altoM / 2).addScaledVector(nrm, 0.12 + f0 * 0.01);
    g.add(m);
    franjas.push({ malla: m, y0: m.position.y, fase: hash(f0, sal + 2) * 6.28 });
  }
  // viga de arriba
  const viga = new THREE.Mesh(new THREE.BoxGeometry(largo, 0.5, 0.5), plano({ color: "#5e3f73" }));
  viga.position.set(0, alto + 1.0, -fondo - 0.2);
  g.add(viga);
  return {
    grupo: g, alto, fondo,
    // saltan "en dos" (12 por segundo), cada franja con su ritmo
    actualizar(t, agite = 1) {
      const tq = Math.floor(t * 12) / 12;
      for (const f of franjas) f.malla.position.y = f.y0 + Math.abs(Math.sin(tq * 7 + f.fase)) * 0.09 * agite;
    },
  };
}

export function crearCanchaLiviana(escena, { local = "BARBADOS" } = {}) {
  const grupo = new THREE.Group();
  escena.add(grupo);
  escena.fog = new THREE.Fog(PALETA.niebla, 10, 110);
  // el sol, bajo, detrás del arco y un poco a la izquierda vista desde la cancha
  SOL.dir.value.set(-0.8, 0.12, 0.42).normalize();
  cielo(escena);

  // sol: un disco con halo, bajo, del lado del arco
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshBasicMaterial({ map: texturaSol(), transparent: true, depthWrite: false, fog: false }));
  sol.position.copy(SOL.dir.value).multiplyScalar(820);
  sol.renderOrder = -9;
  grupo.add(sol);

  // nubes grandes de dibujo, con la luz cálida del sol bajo; puestas donde miran las tomas
  // (ángulo alrededor de la cancha: −1,57 = detrás del costado norte, ±3,14 = detrás del arco)
  const nubes = [];
  const NUBES = [
    { a: -1.45, y: 118, w: 560, h: 210 }, { a: -1.9, y: 175, w: 400, h: 150 },
    { a: -2.62, y: 112, w: 600, h: 220 }, { a: -2.28, y: 185, w: 420, h: 150 }, { a: -3.0, y: 160, w: 460, h: 170 },
    { a: 0.4, y: 120, w: 500, h: 190 },
  ];
  NUBES.forEach((n, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(n.w, n.h), new THREE.MeshBasicMaterial({ map: T.nube(i, PALETA.nube), transparent: true, depthWrite: false, fog: false, opacity: 0.96 }));
    m.position.set(Math.cos(n.a) * 560, n.y, Math.sin(n.a) * 560);
    m.renderOrder = -8;
    grupo.add(m);
    nubes.push(m);
  });

  // cerros en capas, recortados (cada capa más apagada que la de adelante)
  const cerros = (radio, alturaMax, color, sal) => {
    const s = new THREE.Shape();
    const n = 40;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const h = alturaMax * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(u * 9 + sal) * Math.sin(u * 3.3 + sal * 2)));
      pts.push([u, h]);
    }
    const ancho = radio * 3.4;
    s.moveTo(-ancho / 2, -5);
    for (const [u, h] of pts) s.lineTo(-ancho / 2 + u * ancho, h);
    s.lineTo(ancho / 2, -5);
    s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color, fog: false }));
    return m;
  };
  const cerroL = cerros(420, 55, PALETA.cerroLejos, 1);
  cerroL.position.set(-420, 0, 0); cerroL.rotation.y = Math.PI / 2; cerroL.renderOrder = -7;
  const cerroM = cerros(300, 34, PALETA.cerroMedio, 4);
  cerroM.position.set(-300, 0, 0); cerroM.rotation.y = Math.PI / 2; cerroM.renderOrder = -6;
  const cerroS = cerros(420, 48, PALETA.cerroLejos, 7);
  cerroS.position.set(0, 0, -420); cerroS.renderOrder = -7;
  grupo.add(cerroL, cerroM, cerroS);

  // palmeras y torres de luz: recortes oscuros contra el cielo (dos distancias)
  const recortes = [];
  const palmeras = [0, 1, 2].map((i) => texturaPalmera(i));
  const torre = texturaTorre();
  const ponerRecorte = (tex, x, z, alto, color) => {
    const m = recorte(tex, alto * 0.5, alto, color);
    m.position.set(x, 0, z);
    grupo.add(m);
    recortes.push(m);
    return m;
  };
  for (let i = 0; i < 9; i++) {
    const z = -50 + i * 12 + hash(i, 40) * 6;
    ponerRecorte(palmeras[i % 3], -32 - hash(i, 41) * 16, z, 17 + hash(i, 42) * 8, i % 2 ? "#6a2a6e" : "#5a2262");
  }
  for (let i = 0; i < 7; i++) {
    const x = -20 + i * 14 + hash(i, 50) * 5;
    ponerRecorte(palmeras[(i + 1) % 3], x, -58 - hash(i, 51) * 14, 17 + hash(i, 52) * 8, "#64286a");
  }
  ponerRecorte(torre, -38, -34, 36, PALETA.recorte);
  ponerRecorte(torre, -38, 34, 36, PALETA.recorte);
  ponerRecorte(torre, 34, -56, 36, PALETA.recorte);

  // pasto
  const L = 66, A = 80;
  const pasto = new THREE.Mesh(
    new THREE.PlaneGeometry(L, A),
    new THREE.MeshBasicMaterial({ map: texturaPasto(L, A), fog: true }),
  );
  const det = texturaDetalle();
  det.channel = 0;
  det.repeat.set(L / 3, A / 3);
  pasto.material.lightMap = det;
  pasto.material.lightMapIntensity = Math.PI * 1.1;
  pasto.rotation.x = -Math.PI / 2;
  pasto.position.set(-6 + L / 2, 0, 0);
  grupo.add(pasto);
  // pasto que sigue lejos (sin líneas)
  const lejos = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), plano({ color: "#3d8a1c" }));
  lejos.rotation.x = -Math.PI / 2;
  lejos.position.set(0, -0.02, 0);
  grupo.add(lejos);
  // pista de afuera, color ladrillo apagado
  const pista = new THREE.Mesh(new THREE.PlaneGeometry(10, 120), plano({ color: "#b5584a" }));
  pista.rotation.x = -Math.PI / 2;
  pista.position.set(-11, 0.005, 0);
  grupo.add(pista);

  const arco = crearArco(grupo);

  // carteles detrás del arco y al costado
  const avisos = T.avisos();
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 1), plano({ map: avisos[i % avisos.length] }));
    m.position.set(-5.2, 0.5, -30 + i * 12);
    m.rotation.y = Math.PI / 2;
    grupo.add(m);
  }
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 1), plano({ map: avisos[(i + 2) % avisos.length] }));
    m.position.set(2 + i * 12, 0.5, -36);
    grupo.add(m);
  }

  // tribunas: detrás del arco y al costado (lado norte, z negativo)
  const tribunaFondo = crearTribuna({ largo: 70, filas: 12, sal: 1, apagado: 0.8 });
  tribunaFondo.grupo.rotation.y = Math.PI / 2;
  tribunaFondo.grupo.position.set(-14, 0.6, 0);
  grupo.add(tribunaFondo.grupo);
  const tribunaCostado = crearTribuna({ largo: 80, filas: 12, sal: 2, apagado: 0.84 });
  tribunaCostado.grupo.position.set(30, 0.6, -42);
  grupo.add(tribunaCostado.grupo);

  const obstaculos = [
    { nombre: "arco", caja: new THREE.Box3(new THREE.Vector3(-2.2, 0, -3.9), new THREE.Vector3(0.1, 2.6, 3.9)) },
  ];

  const _v = new THREE.Vector3();
  function actualizar(t, camara, { agite = 1 } = {}) {
    tribunaFondo.actualizar(t, agite);
    tribunaCostado.actualizar(t, agite);
    if (camara) {
      sol.lookAt(camara.position);
      for (const n of nubes) n.lookAt(_v.set(camara.position.x, n.position.y, camara.position.z));
      for (const r of recortes) r.rotation.y = Math.atan2(camara.position.x - r.position.x, camara.position.z - r.position.z);
    }
  }

  return { grupo, arco, obstaculos, actualizar, ARCO, sol };
}
