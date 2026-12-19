// AUTO: sedán viejo genérico de los 80/90 (tres volúmenes: capó, cabina y baúl). Sin marca ni logo.
// El baúl es un hueco de verdad (se puede meter a alguien adentro) y la tapa se abre y se cierra.
//
//   const auto = crearSedan({ color: "#9c3b2f" });
//   escena.add(auto.grupo);           // mira hacia +x; las ruedas apoyan en y = 0
//   auto.tapa(0.8);                   // 0 = cerrada, 1 = abierta del todo
//   auto.baul                         // punto (local) en el centro del piso del baúl
//   auto.obstaculos                   // caja para que la cámara no lo atraviese (en coordenadas del grupo)

import * as THREE from "three";
import { lienzo, textura } from "./texturas.js";
import { semilla } from "../azar.js";

const LARGO = 4.15, ANCHO = 1.62;

// pintura gastada: color base con manchas de sol, óxido en los bordes y polvo abajo
function pintura(base, sal = 4) {
  const { c, x } = lienzo(512, 256);
  x.fillStyle = base;
  x.fillRect(0, 0, 512, 256);
  const r = semilla(sal);
  for (let i = 0; i < 70; i++) {
    const px = r() * 512, py = r() * 256, rad = 6 + r() * 40;
    const g = x.createRadialGradient(px, py, 0, px, py, rad);
    g.addColorStop(0, `rgba(255,240,220,${0.05 + r() * 0.08})`);
    g.addColorStop(1, "rgba(255,240,220,0)");
    x.fillStyle = g;
    x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 26; i++) {
    x.fillStyle = `rgba(110,60,30,${0.12 + r() * 0.2})`;
    x.beginPath();
    x.ellipse(r() * 512, 200 + r() * 56, 2 + r() * 8, 1 + r() * 4, r() * 3, 0, Math.PI * 2);
    x.fill();
  }
  const g = x.createLinearGradient(0, 150, 0, 256);
  g.addColorStop(0, "rgba(90,80,70,0)");
  g.addColorStop(1, "rgba(90,80,70,0.35)");
  x.fillStyle = g;
  x.fillRect(0, 150, 512, 106);
  return textura(c, { rep: [1, 1] });
}

export function crearSedan({ color = "#9c3b2f", sal = 4 } = {}) {
  const grupo = new THREE.Group();
  const mPint = new THREE.MeshStandardMaterial({ map: pintura(color, sal), roughness: 0.55, metalness: 0.15 });
  const mVidrio = new THREE.MeshStandardMaterial({ color: "#1b2433", roughness: 0.15, metalness: 0.4, emissive: "#0b1020", emissiveIntensity: 0.4 });
  const mCromo = new THREE.MeshStandardMaterial({ color: "#b9bcc2", roughness: 0.35, metalness: 0.7 });
  const mGoma = new THREE.MeshStandardMaterial({ color: "#151517", roughness: 0.9 });
  const mInterior = new THREE.MeshStandardMaterial({ color: "#2a2522", roughness: 0.95 });
  const mFaroD = new THREE.MeshStandardMaterial({ color: "#fff3c4", emissive: "#ffe08a", emissiveIntensity: 0.25, roughness: 0.3 });
  const mFaroT = new THREE.MeshStandardMaterial({ color: "#b3141c", emissive: "#ff2020", emissiveIntensity: 0.35, roughness: 0.3 });

  // perfil de costado (x = largo, y = alto). El baúl queda hueco: piso a 0.52 m.
  const B = 0.05; // bisel
  const s = new THREE.Shape();
  const p = [
    [2.02, 0.26], [2.04, 0.62], [1.96, 0.76], [0.86, 0.84], [0.22, 1.32], [-0.92, 1.34],
    [-1.42, 0.9], [-1.42, 0.56], [-1.94, 0.56], [-1.94, 0.84], [-2.02, 0.84], [-2.03, 0.6], [-2.02, 0.26],
  ];
  s.moveTo(p[0][0], p[0][1]);
  for (const q of p.slice(1)) s.lineTo(q[0], q[1]);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: ANCHO - 2 * B, bevelEnabled: true, bevelThickness: B, bevelSize: B, bevelSegments: 3, curveSegments: 4 });
  geo.translate(0, 0, -(ANCHO - 2 * B) / 2);
  // UV simples para la pintura: proyectar x e y
  const uv = geo.attributes.uv, pos = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 2.1) / 4.2, pos.getY(i) / 1.4);
  const carroceria = new THREE.Mesh(geo, mPint);
  carroceria.castShadow = true;
  carroceria.receiveShadow = true;
  grupo.add(carroceria);

  // costados del baúl (cierran el hueco) e interior oscuro
  for (const lado of [-1, 1]) {
    const pared = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.06), mPint);
    pared.position.set(-1.71, 0.72, lado * (ANCHO / 2 - 0.02));
    pared.castShadow = true;
    grupo.add(pared);
  }
  const fondoBaul = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, ANCHO - 0.12), mInterior);
  fondoBaul.position.set(-1.68, 0.575, 0);
  grupo.add(fondoBaul);

  // tapa del baúl, con bisagra adelante (al pie de la luneta)
  const bisagra = new THREE.Group();
  bisagra.position.set(-1.42, 0.9, 0);
  const tapaM = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.06, ANCHO - 0.02), mPint);
  tapaM.position.set(-0.31, 0, 0);
  tapaM.castShadow = true;
  bisagra.add(tapaM);
  const forro = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.02, ANCHO - 0.14), mInterior);
  forro.position.set(-0.31, -0.035, 0);
  bisagra.add(forro);
  grupo.add(bisagra);

  // vidrios: parabrisas, luneta y laterales (planos un poquito afuera de la chapa)
  const vidrio = (pts, z, flip) => {
    const sh = new THREE.Shape();
    sh.moveTo(pts[0][0], pts[0][1]);
    for (const q of pts.slice(1)) sh.lineTo(q[0], q[1]);
    sh.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), mVidrio);
    m.position.z = z;
    if (flip) m.rotation.y = Math.PI, m.position.x = 0;
    return m;
  };
  const lat = [[0.74, 0.9], [0.2, 1.28], [-0.86, 1.29], [-1.3, 0.92]];
  const v1 = vidrio(lat, ANCHO / 2 + 0.006, false);
  grupo.add(v1);
  const v2 = vidrio(lat.map(([a, b]) => [-a, b]), -ANCHO / 2 - 0.006, true);
  grupo.add(v2);
  // parante del medio
  for (const lado of [-1, 1]) {
    const par = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.02), mPint);
    par.position.set(-0.3, 1.08, lado * (ANCHO / 2 + 0.012));
    par.rotation.z = -0.12;
    grupo.add(par);
  }
  // vidrio inclinado entre dos puntos del perfil (a y b), de ancho `ancho` a lo largo de z
  const plano = (a, b, ancho, empuje) => {
    const A = new THREE.Vector3(a[0], a[1], 0), Bv = new THREE.Vector3(b[0], b[1], 0);
    const Y = Bv.clone().sub(A);
    const largo = Y.length() - 0.06;
    Y.normalize();
    const X = new THREE.Vector3(0, 0, 1);
    const Z = new THREE.Vector3().crossVectors(X, Y).normalize();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ancho, largo), mVidrio);
    m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    m.position.copy(A).add(Bv).multiplyScalar(0.5).addScaledVector(Z, empuje);
    if (Z.y < 0) m.material = mVidrio, m.material.side = THREE.DoubleSide;
    return m;
  };
  mVidrio.side = THREE.DoubleSide;
  grupo.add(plano([0.86, 0.84], [0.22, 1.32], ANCHO - 0.2, B + 0.012));
  grupo.add(plano([-0.92, 1.34], [-1.42, 0.9], ANCHO - 0.2, B + 0.012));

  // ruedas
  const ruedaGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.2, 22);
  ruedaGeo.rotateX(Math.PI / 2);
  const tazaGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.21, 18);
  tazaGeo.rotateX(Math.PI / 2);
  for (const rx of [1.32, -1.2]) for (const lado of [-1, 1]) {
    const r = new THREE.Mesh(ruedaGeo, mGoma);
    r.position.set(rx, 0.31, lado * (ANCHO / 2 - 0.08));
    r.castShadow = true;
    grupo.add(r);
    const t = new THREE.Mesh(tazaGeo, mCromo);
    t.position.copy(r.position).setZ(r.position.z + lado * 0.01);
    grupo.add(t);
    // pasarruedas oscuro
    const arco = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.02, 20, 1, false, 0, Math.PI), mInterior);
    arco.rotation.set(Math.PI / 2, 0, Math.PI / 2);
    arco.position.set(rx, 0.31, lado * (ANCHO / 2 + 0.01));
    grupo.add(arco);
  }

  // paragolpes, faros y patente lisa (sin letras)
  for (const [px, w] of [[2.08, 0.12], [-2.08, 0.12]]) {
    const pg = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, ANCHO + 0.04), mCromo);
    pg.position.set(px, 0.36, 0);
    grupo.add(pg);
  }
  for (const lado of [-1, 1]) {
    const fd = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.34), mFaroD);
    fd.position.set(2.07, 0.62, lado * 0.56);
    grupo.add(fd);
    const ft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.13, 0.36), mFaroT);
    ft.position.set(-2.06, 0.7, lado * 0.56);
    grupo.add(ft);
  }
  const patente = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.13, 0.42), new THREE.MeshStandardMaterial({ color: "#e9e6dc", roughness: 0.6 }));
  patente.position.set(-2.07, 0.52, 0);
  grupo.add(patente);

  // sombra de contacto
  const cs = lienzo(64, 64);
  const g = cs.x.createRadialGradient(32, 32, 4, 32, 32, 31);
  g.addColorStop(0, "rgba(0,0,0,0.6)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  cs.x.fillStyle = g;
  cs.x.fillRect(0, 0, 64, 64);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(LARGO + 0.8, ANCHO + 0.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cs.c), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = 0.015;
  grupo.add(sombra);

  function tapa(k) {
    // 0 cerrada, 1 abierta (unos 100 grados: queda apoyada hacia la luneta)
    bisagra.rotation.z = -1.72 * Math.min(1, Math.max(0, k));
  }
  tapa(0);

  // bajo del auto: un bloque oscuro entre la carrocería y el piso (la sombra de abajo de un auto real; además tapa
  // lo que haya adentro del baúl por debajo, si se ve desde atrás)
  const bajo = new THREE.Mesh(new THREE.BoxGeometry(LARGO - 0.2, 0.26, ANCHO - 0.34), new THREE.MeshBasicMaterial({ color: "#0b0b0d" }));
  bajo.position.set(0, 0.13, 0);
  grupo.add(bajo);

  return {
    grupo, tapa, mFaroT,
    baul: new THREE.Vector3(-1.68, 0.58, 0),
    obstaculos: [{ nombre: "auto", caja: new THREE.Box3(new THREE.Vector3(-2.2, 0, -ANCHO / 2 - 0.1), new THREE.Vector3(2.2, 1.45, ANCHO / 2 + 0.1)) }],
  };
}
