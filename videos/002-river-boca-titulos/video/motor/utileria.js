// UTILERÍA: cosas (copas, balanza, marcador, cajón, auto, árbol...) como cartones dentro del mundo 3D,
// igual que los personajes: dibujadas por código (motor/2d/dibujos.js), con contorno negro, borde de luz
// cálida y un óvalo de sombra en el piso. Nada se baja de internet. Ver manual/animacion.md.
//
//   const copa = crearUtileria("copa", { alto: 0.9 });          // alto en metros
//   escena.add(copa.objeto);
//   copa.objeto.position.set(x, 0, z);
//   copa.actualizar(t, { tipo: "sud", squash: 0.1, salto: 0.2, giro: 0.1 }, camara);   // en cada cuadro
//
// Campos del estado que se resuelven en 3D (no redibujan): squash (+ aplasta desde el ancla), salto (m),
// giro (rad, en el plano del cartón, alrededor del ancla), escala, espejo, opacidad, sinSombra.
// Lo demás va al dibujo (se redibuja cuando cambia, y 12 veces por segundo si `tiembla`).
//
//   sostener(cosa, personaje, camara, { mano: "der" | "izq" | "dos", delante: 0.08 })
//     pone la cosa en la mano del personaje (después de actualizar al personaje en ese cuadro).
//
//   crearBalanza({ alto: 3.4, brazo: 1.6 }) → { objeto, actualizar(t, { angulo }, camara), platillo(lado) }
//     `angulo` > 0 baja el platillo de la DERECHA (vista desde la cámara). `platillo("izq"|"der")` da el punto
//     del mundo donde se para algo arriba de ese plato.

import * as THREE from "three";
import { ruido1 } from "./azar.js";
import { FICHAS } from "./2d/dibujos.js";

const CAMPOS_3D = new Set(["squash", "salto", "giro", "escala", "espejo", "opacidad", "sinSombra"]);

// borde de luz cálida (el mismo truco que los personajes: dos lecturas de la textura por pixel)
function conBorde(mat, W, H) {
  const u = {
    uBordeA: { value: new THREE.Vector2() }, uBordeB: { value: new THREE.Vector2() },
    uBordeColor: { value: new THREE.Color("#ffc480") }, uBordeFuerza: { value: 0.55 },
  };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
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
  // `lado` = de qué lado de la pantalla viene la luz (como bordeDesdeSol)
  return (lado = [-0.75, 0.66], fuerza = null, k = 1) => {
    u.uBordeA.value.set((lado[0] * 13 * k) / W, (lado[1] * 13 * k) / H);
    u.uBordeB.value.set((lado[0] * 23 * k) / W, (lado[1] * 23 * k) / H);
    if (fuerza != null) u.uBordeFuerza.value = fuerza;
  };
}

let _texSombra = null;
function texturaSombra() {
  if (_texSombra) return _texSombra;
  const c = document.createElement("canvas");
  c.width = 128; c.height = 64;
  const x = c.getContext("2d");
  const g = x.createRadialGradient(64, 32, 4, 64, 32, 31);
  g.addColorStop(0, "rgba(34,10,46,0.6)");
  g.addColorStop(0.7, "rgba(34,10,46,0.46)");
  g.addColorStop(1, "rgba(34,10,46,0)");
  x.fillStyle = g;
  x.setTransform(2, 0, 0, 1, 0, 0);
  x.fillRect(0, 0, 64, 64);
  _texSombra = new THREE.CanvasTexture(c);
  return _texSombra;
}

export function crearUtileria(tipo, { alto = 1, res = 768, mira = true, sombra = true, anchoSombra = 0.8, tiembla = true, sal = 1, borde = true, base = {} } = {}) {
  const f = typeof tipo === "string" ? FICHAS[tipo] : tipo;
  if (!f) throw new Error(`utilería desconocida: ${tipo}`);
  const { W, H, ancla } = f;
  const escalaPx = res / Math.max(W, H);
  const c = document.createElement("canvas");
  c.width = Math.max(2, Math.round(W * escalaPx));
  c.height = Math.max(2, Math.round(H * escalaPx));
  const x = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  const altoM = alto, anchoM = (alto * W) / H;
  const geo = new THREE.PlaneGeometry(anchoM, altoM);
  // el ancla queda en el origen del objeto
  geo.translate(((W / 2 - ancla[0]) / W) * anchoM, ((ancla[1] - H / 2) / H) * altoM, 0);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, fog: true });
  const ponerLuz = borde ? conBorde(mat, W, H) : () => {};
  const carton = new THREE.Mesh(geo, mat);
  const giroG = new THREE.Group(); // gira en vertical para mirar a cámara
  giroG.add(carton);
  const objeto = new THREE.Group();
  objeto.add(giroG);
  let sombraM = null;
  if (sombra) {
    sombraM = new THREE.Mesh(new THREE.PlaneGeometry(anchoM * anchoSombra, anchoM * anchoSombra * 0.32), new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false }));
    sombraM.rotation.x = -Math.PI / 2;
    sombraM.position.y = 0.02;
    sombraM.renderOrder = 1;
    objeto.add(sombraM);
  }
  let ultima = "";
  const _v = new THREE.Vector3();
  let estado = { ...base };

  function actualizar(t, e = {}, camara = null) {
    estado = { ...base, ...e };
    const boil = tiembla ? Math.floor(t * 12) : 0;
    const dibujo = {};
    for (const k in estado) if (!CAMPOS_3D.has(k)) dibujo[k] = estado[k];
    const clave = JSON.stringify([dibujo, boil, f.animado ? Math.floor(t * 24) : 0]);
    if (clave !== ultima) {
      ultima = clave;
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, c.width, c.height);
      x.setTransform(escalaPx, 0, 0, escalaPx, 0, 0);
      const temblor = (i, s) => (tiembla ? ruido1(i * 0.37 + boil * 1.71, s * 13 + sal * 101) * 2.2 : 0);
      f.dibujar(x, dibujo, t, temblor);
      tex.needsUpdate = true;
    }
    if (mira && camara) {
      objeto.getWorldPosition(_v);
      const ang = Math.atan2(camara.position.x - _v.x, camara.position.z - _v.z);
      // girar solo en vertical, contando el giro de los padres
      let padre = 0;
      for (let o = objeto; o; o = o.parent) padre += o.rotation?.y || 0;
      giroG.rotation.y = ang - padre;
    }
    const sq = estado.squash || 0;
    const esc = estado.escala ?? 1;
    const esp = estado.espejo ? -1 : 1;
    carton.scale.set(esp * esc * (1 + sq * 0.6), esc * (1 - sq), 1);
    carton.rotation.z = estado.giro || 0;
    carton.position.y = estado.salto || 0;
    mat.opacity = estado.opacidad ?? 1;
    if (sombraM) {
      sombraM.visible = !estado.sinSombra;
      const aire = Math.max(0, estado.salto || 0) + Math.max(0, objeto.position.y);
      const k = 1 / (1 + aire * 1.2);
      sombraM.scale.set(esc * k, esc * k, 1);
      sombraM.material.opacity = k * (estado.opacidad ?? 1);
      sombraM.position.y = 0.02 - objeto.position.y;
    }
  }

  // un punto del dibujo (unidades lógicas) en el mundo, como quedó en el último actualizar
  function punto(ux = ancla[0], uy = ancla[1], destino = new THREE.Vector3()) {
    objeto.updateMatrixWorld(true);
    destino.set(((ux - ancla[0]) / W) * anchoM, ((ancla[1] - uy) / H) * altoM, 0);
    return carton.localToWorld(destino);
  }
  function ponerBorde({ lado, fuerza } = {}) { ponerLuz(lado, fuerza); }

  return { objeto, carton, actualizar, punto, ponerBorde, ficha: f, alto: altoM, ancho: anchoM, material: mat };
}

// Pone una cosa en la mano (o entre las dos manos) de un personaje, un poco hacia la cámara.
const _m = new THREE.Vector3(), _c = new THREE.Vector3();
export function sostener(cosa, personaje, camara, { mano = "der", delante = 0.08, subir = 0 } = {}) {
  const m = personaje.manos();
  if (mano === "dos") _m.copy(m.izq).add(m.der).multiplyScalar(0.5);
  else _m.copy(m[mano]);
  _m.y += subir;
  if (camara) {
    _c.copy(camara.position).sub(_m);
    _c.y = 0;
    _c.normalize();
    _m.addScaledVector(_c, delante);
  }
  const padre = cosa.objeto.parent;
  if (padre && padre !== personaje.objeto.parent) padre.worldToLocal(_m);
  cosa.objeto.position.copy(_m);
}

// La balanza: poste + viga que gira + dos platillos colgados (siempre verticales). Mira a cámara en bloque.
export function crearBalanza({ alto = 3.4, brazo = 1.6, altoPlatillo = 1.25 } = {}) {
  const objeto = new THREE.Group();
  const frente = new THREE.Group(); // gira entero hacia la cámara
  objeto.add(frente);
  const poste = crearUtileria("poste", { alto, mira: false, anchoSombra: 1.3, sal: 11 });
  const fp = FICHAS.poste;
  const pivoteY = ((fp.ancla[1] - 120) / fp.H) * alto;
  const fv = FICHAS.viga;
  const viga = crearUtileria("viga", { alto: (brazo * 2 * fv.H) / (1080), mira: false, sombra: false, sal: 12 });
  // la viga mide de gancho a gancho 1080 unidades de 1200: su alto en metros sale de esa proporción
  const fpl = FICHAS.platillo;
  const izq = crearUtileria("platillo", { alto: altoPlatillo, mira: false, sombra: false, sal: 13 });
  const der = crearUtileria("platillo", { alto: altoPlatillo, mira: false, sombra: false, sal: 14 });
  poste.objeto.position.set(0, 0, -0.04);
  viga.objeto.position.set(0, pivoteY, 0.02);
  frente.add(poste.objeto, viga.objeto, izq.objeto, der.objeto);
  // sombras de los platillos en el piso
  const sombras = [0, 1].map(() => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.42), new THREE.MeshBasicMaterial({ map: texturaSombra(), transparent: true, depthWrite: false }));
    s.rotation.x = -Math.PI / 2; s.position.y = 0.021; s.renderOrder = 1;
    frente.add(s);
    return s;
  });
  const anchoPl = (altoPlatillo * fpl.W) / fpl.H;
  const platoY = ((562 - fpl.ancla[1]) / fpl.H) * altoPlatillo; // del gancho a la superficie del plato
  let ang = 0;
  const _v = new THREE.Vector3();
  function actualizar(t, { angulo = 0, tiemblaIzq = 0, tiemblaDer = 0 } = {}, camara = null) {
    ang = angulo;
    if (camara) {
      objeto.getWorldPosition(_v);
      frente.rotation.y = Math.atan2(camara.position.x - _v.x, camara.position.z - _v.z) - objeto.rotation.y;
    }
    poste.actualizar(t, {}, null);
    viga.actualizar(t, { giro: -ang }, null);
    const ex = Math.cos(ang) * brazo, ey = Math.sin(ang) * brazo;
    // platillo izquierdo sube cuando ang > 0
    izq.objeto.position.set(-ex + tiemblaIzq * 0.03, pivoteY + ey, 0.05);
    der.objeto.position.set(ex + tiemblaDer * 0.03, pivoteY - ey, 0.05);
    izq.actualizar(t, { giro: tiemblaIzq * 0.06 }, null);
    der.actualizar(t, { giro: tiemblaDer * 0.06 }, null);
    sombras[0].position.x = -ex; sombras[1].position.x = ex;
    sombras[0].scale.setScalar(1 / (1 + (pivoteY + ey - 1.0) * 0.4));
    sombras[1].scale.setScalar(1 / (1 + (pivoteY - ey - 1.0) * 0.4));
  }
  // dónde se para algo arriba del plato (mundo)
  function platillo(lado, dx = 0) {
    const p = lado === "izq" ? izq : der;
    objeto.updateMatrixWorld(true);
    return p.objeto.localToWorld(new THREE.Vector3(dx, -platoY - 0.02, 0.08));
  }
  function ponerBorde(b) { for (const p of [poste, viga, izq, der]) p.ponerBorde(b); }
  return { objeto, frente, actualizar, platillo, ponerBorde, pivoteY, brazo, anchoPl, partes: { poste, viga, izq, der } };
}
