// LUGAR: estadio caribeño de los 90, genérico (sin escudos ni marcas reales).
// Cancha con franjas, pista de atletismo, tres tribunas con hinchada, marcador de lamparitas,
// cuatro torres de luz, carteles inventados, palmeras, cerros con casitas y el mar al oeste.
//
//   const est = crearEstadio({ local: "BARBADOS", visita: "GRANADA" });
//   escena.add(est.grupo);
//   est.marcador.poner(2, 1);           // cambia el tablero
//   est.actualizar(t, { focos, tinte }) // en cada cuadro (hinchada, palmeras, red, banderines)
//   est.obstaculos                      // cajas para que la cámara no las atraviese
//
// Ejes: la cancha mide 100 x 64 m, los arcos están en x = -50 (oeste) y x = +50 (este).
// La tribuna principal (techada) está al norte (z negativo). El sol se pone por el oeste, sobre el mar.

import * as THREE from "three";
import { semilla, hash } from "../azar.js";
import * as T from "./texturas.js";
import { atlasHinchada } from "../personaje.js";

export const CANCHA = { largo: 100, ancho: 64 };
let _halo = null;
const _cb = new THREE.Color();
const HALO = () => _halo || (_halo = T.halo());
const LX = 50, LZ = 32;

// Borde iluminado (como el rebote del cielo o de los focos en los contornos): lo regula la luz.
// `noche` (0 a 1) apaga lo que queda lejos de la cancha: de noche solo brilla el estadio.
export const BORDE = { color: { value: new THREE.Color("#ffd2b0") }, fuerza: { value: 0.25 }, noche: { value: 0 } };

// Agrega el borde iluminado a un material estándar (y un pedazo de shader extra opcional).
function conBorde(mat, extra = null) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uBordeColor = BORDE.color;
    sh.uniforms.uBordeFuerza = BORDE.fuerza;
    sh.uniforms.uNoche = BORDE.noche;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMundoB;")
      .replace("#include <project_vertex>", `#include <project_vertex>
        {
          vec4 mw = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
          mw = instanceMatrix * mw;
          #endif
          vMundoB = (modelMatrix * mw).xyz;
        }`);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uBordeColor; uniform float uBordeFuerza; uniform float uNoche; varying vec3 vMundoB;")
      .replace("#include <opaque_fragment>", `float fres = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0);
        outgoingLight += uBordeColor * fres * uBordeFuerza * diffuseColor.rgb;
        float pileta = mix(0.18, 1.0, 1.0 - smoothstep(92.0, 200.0, length(vMundoB.xz * vec2(0.85, 1.0))));
        outgoingLight *= mix(1.0, pileta, uNoche);
        #include <opaque_fragment>`);
    if (extra) extra(sh);
  };
  return mat;
}

function std(opc) {
  return conBorde(new THREE.MeshStandardMaterial({ roughness: 0.88, metalness: 0, ...opc }));
}

function caja(nombre, x0, y0, z0, x1, y1, z1) {
  return { nombre, caja: new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)) };
}

// ---------- cancha ----------

function crearCesped(grupo) {
  const largo = 112, ancho = 76;
  const geo = new THREE.PlaneGeometry(largo, ancho, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const desg = T.desgaste(largo, ancho);
  desg.wrapS = desg.wrapT = THREE.ClampToEdgeWrapping;
  const mat = std({ map: T.cesped(), color: "#ffffff", roughness: 0.95 });
  mat.onBeforeCompile = ((prev) => (sh) => {
    prev(sh);
    sh.uniforms.tDesgaste = { value: desg };
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMundo;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMundo;\nuniform sampler2D tDesgaste;")
      .replace(
        "#include <map_fragment>",
        `#include <map_fragment>
        // franjas de corte de pasto (a lo ancho) y un damero muy suave
        float fr = step(0.5, fract(vMundo.x / 10.0 + 0.5));
        float fr2 = step(0.5, fract(vMundo.z / 12.8 + 0.5));
        diffuseColor.rgb *= mix(0.80, 1.06, fr) * mix(0.97, 1.02, fr2);
        vec2 uvD = vec2(vMundo.x / 112.0 + 0.5, 0.5 - vMundo.z / 76.0);
        float dm = clamp(texture2D(tDesgaste, uvD).r * 1.3, 0.0, 1.0);
        vec3 tierra = vec3(0.36, 0.25, 0.12) * (0.75 + 0.5 * diffuseColor.g);
        diffuseColor.rgb = mix(diffuseColor.rgb, tierra, dm);
        // de noche: menos verde, franjas más marcadas y charcos de luz de cada torre (las puntas más oscuras)
        if (uNoche > 0.0) {
          float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
          vec3 noche = mix(diffuseColor.rgb, vec3(lum), 0.4) * mix(0.82, 1.1, fr);
          float pool = 0.0;
          pool += exp(-pow(length(vMundo.xz - vec2(-38.0, -26.0)) / 34.0, 2.0));
          pool += exp(-pow(length(vMundo.xz - vec2(38.0, -26.0)) / 34.0, 2.0));
          pool += exp(-pow(length(vMundo.xz - vec2(-38.0, 26.0)) / 34.0, 2.0));
          pool += exp(-pow(length(vMundo.xz - vec2(38.0, 26.0)) / 34.0, 2.0));
          pool += 0.5 * exp(-pow(length(vMundo.xz) / 30.0, 2.0));
          noche *= 0.55 + 0.45 * clamp(pool, 0.0, 1.3);
          diffuseColor.rgb = mix(diffuseColor.rgb, noche, uNoche);
        }
        `,
      );
  })(mat.onBeforeCompile);
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  grupo.add(m);
}

function crearLineas(grupo) {
  const mat = std({ color: "#f3f1ea", roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const a = 0.12;
  const geos = [];
  const rect = (x0, z0, x1, z1) => {
    const g = new THREE.PlaneGeometry(Math.abs(x1 - x0) || a, Math.abs(z1 - z0) || a);
    g.rotateX(-Math.PI / 2);
    g.translate((x0 + x1) / 2, 0.012, (z0 + z1) / 2);
    geos.push(g);
  };
  const linea = (x0, z0, x1, z1) => (x0 === x1 ? rect(x0 - a / 2, z0, x0 + a / 2, z1) : rect(x0, z0 - a / 2, x1, z0 + a / 2));
  const anillo = (cx, cz, r, a0 = 0, a1 = Math.PI * 2) => {
    const g = new THREE.RingGeometry(r - a / 2, r + a / 2, 96, 1, a0, a1 - a0);
    g.rotateX(-Math.PI / 2);
    g.translate(cx, 0.012, cz);
    geos.push(g);
  };
  linea(-LX, -LZ, LX, -LZ); linea(-LX, LZ, LX, LZ);
  linea(-LX, -LZ, -LX, LZ); linea(LX, -LZ, LX, LZ);
  linea(0, -LZ, 0, LZ);
  anillo(0, 0, 9.15);
  anillo(0, 0, 0.18, 0, Math.PI * 2);
  for (const s of [-1, 1]) {
    const gx = s * LX;
    linea(gx - s * 16.5, -20.16, gx - s * 16.5, 20.16);
    linea(Math.min(gx, gx - s * 16.5), -20.16, Math.max(gx, gx - s * 16.5), -20.16);
    linea(Math.min(gx, gx - s * 16.5), 20.16, Math.max(gx, gx - s * 16.5), 20.16);
    linea(gx - s * 5.5, -9.16, gx - s * 5.5, 9.16);
    linea(Math.min(gx, gx - s * 5.5), -9.16, Math.max(gx, gx - s * 5.5), -9.16);
    linea(Math.min(gx, gx - s * 5.5), 9.16, Math.max(gx, gx - s * 5.5), 9.16);
    anillo(gx - s * 11, 0, 0.16);
    // medialuna
    const ang = Math.acos(5.5 / 9.15);
    if (s < 0) anillo(gx - s * 11, 0, 9.15, -ang, ang);
    else anillo(gx - s * 11, 0, 9.15, Math.PI - ang, Math.PI + ang);
    for (const cz of [-LZ, LZ]) {
      const a0 = s < 0 ? (cz < 0 ? -Math.PI / 2 : 0) : (cz < 0 ? Math.PI : Math.PI / 2);
      anillo(gx, cz, 1, a0, a0 + Math.PI / 2);
    }
  }
  for (const g of geos) {
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    grupo.add(m);
  }
}

function rectRedondeado(w, h, r) {
  const s = new THREE.Shape();
  s.moveTo(-w + r, -h);
  s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r);
  s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  return s;
}

function crearPista(grupo) {
  const forma = rectRedondeado(63.5, 45.5, 12);
  forma.holes.push(rectRedondeado(56, 38, 4));
  const g = new THREE.ShapeGeometry(forma, 24);
  g.rotateX(-Math.PI / 2);
  const tex = T.hormigon("#b4523e", 9);
  tex.repeat.set(0.08, 0.08);
  const m = new THREE.Mesh(g, std({ map: tex, roughness: 0.95 }));
  m.position.y = 0.005;
  m.receiveShadow = true;
  grupo.add(m);
  // andariveles
  const matL = std({ color: "#efe9df", polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  for (let i = 1; i <= 5; i++) {
    const w = 56 + i * 1.25, h = 38 + i * 1.25, r = 4 + i * 1.6;
    const f = rectRedondeado(w + 0.05, h + 0.05, r);
    f.holes.push(rectRedondeado(w - 0.05, h - 0.05, r));
    const gl = new THREE.ShapeGeometry(f, 24);
    gl.rotateX(-Math.PI / 2);
    const ml = new THREE.Mesh(gl, matL);
    ml.position.y = 0.012;
    ml.receiveShadow = true;
    grupo.add(ml);
  }
  // explanada de cemento entre la pista y las tribunas, y el terreno de afuera
  const exp = new THREE.Mesh(new THREE.PlaneGeometry(170, 140), std({ map: (() => { const t = T.hormigon("#a49a8b", 4); t.repeat.set(10, 8); return t; })() }));
  exp.rotation.x = -Math.PI / 2;
  exp.position.y = -0.02;
  exp.receiveShadow = true;
  grupo.add(exp);
  const afuera = new THREE.Mesh(new THREE.PlaneGeometry(560, 900), std({ map: (() => { const t = T.cesped(); t.repeat.set(140, 140); return t; })(), color: "#c9d6a0" }));
  afuera.rotation.x = -Math.PI / 2;
  afuera.position.set(170, -0.06, 0);
  afuera.receiveShadow = true;
  grupo.add(afuera);
}

// ---------- arcos ----------

function crearArco(grupo, lado) {
  const g = new THREE.Group();
  const gx = lado * LX;
  const matPalo = std({ color: "#ffffff", roughness: 0.35 });
  const r = 0.06, alto = 2.44, medio = 3.66;
  const palo = (h) => new THREE.CylinderGeometry(r, r, h, 16);
  for (const z of [-medio, medio]) {
    const p = new THREE.Mesh(palo(alto), matPalo);
    p.position.set(gx, alto / 2, z);
    p.castShadow = true;
    g.add(p);
  }
  const trav = new THREE.Mesh(palo(medio * 2 + r * 2), matPalo);
  trav.rotation.x = Math.PI / 2;
  trav.position.set(gx, alto, 0);
  trav.castShadow = true;
  g.add(trav);
  // soportes de atrás
  const matSop = std({ color: "#d9d9d9", roughness: 0.5 });
  const prof = 2.0, profArriba = 0.9;
  for (const z of [-medio, medio]) {
    const pts = [new THREE.Vector3(gx, alto, z), new THREE.Vector3(gx + lado * profArriba, alto, z), new THREE.Vector3(gx + lado * prof, 0, z)];
    for (let i = 0; i < 2; i++) {
      const a = pts[i], b = pts[i + 1];
      const l = a.distanceTo(b);
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, l, 8), matSop);
      s.position.copy(a).add(b).multiplyScalar(0.5);
      s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      g.add(s);
    }
  }
  const bajo = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, medio * 2, 8), matSop);
  bajo.rotation.x = Math.PI / 2;
  bajo.position.set(gx + lado * prof, 0.03, 0);
  g.add(bajo);
  // red
  const texRed = T.red();
  const matRed = std({ map: texRed, alphaMap: null, transparent: false, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.9, color: "#f4f4f4" });
  matRed.map.repeat.set(1, 1);
  const red = [];
  const panel = (w, h, sx, sy) => {
    const geo = new THREE.PlaneGeometry(w, h, sx, sy);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 8, uv.getY(i) * h * 8);
    return geo;
  };
  // fondo inclinado (se deforma con el golpe)
  const lFondo = Math.hypot(prof - profArriba, alto);
  const fondo = new THREE.Mesh(panel(medio * 2, lFondo, 24, 12), matRed);
  fondo.position.set(gx + lado * (profArriba + prof) / 2, alto / 2, 0);
  fondo.rotation.set(Math.atan2(prof - profArriba, alto), lado < 0 ? Math.PI / 2 : -Math.PI / 2, 0, "YXZ");
  fondo.castShadow = true;
  fondo.receiveShadow = true;
  g.add(fondo);
  const base = fondo.geometry.attributes.position.array.slice();
  red.push({ malla: fondo, base });
  const techo = new THREE.Mesh(panel(medio * 2, profArriba, 12, 3), matRed);
  techo.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  techo.position.set(gx + lado * profArriba / 2, alto, 0);
  g.add(techo);
  for (const z of [-medio, medio]) {
    const f = new THREE.Shape();
    f.moveTo(0, 0); f.lineTo(prof, 0); f.lineTo(profArriba, alto); f.lineTo(0, alto); f.closePath();
    const geo = new THREE.ShapeGeometry(f);
    const uv = geo.attributes.uv;
    const p = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 8, p.getY(i) * 8);
    const lat = new THREE.Mesh(geo, matRed);
    lat.position.set(gx, 0, z);
    if (lado < 0) lat.scale.x = -1;
    g.add(lat);
  }
  grupo.add(g);
  return {
    grupo: g,
    // golpe de la pelota: inflar el fondo alrededor de (zLocal, yLocal) con amplitud k
    golpe(k, zl = 0, yl = 1.0) {
      const { malla, base: b } = red[0];
      const pos = malla.geometry.attributes.position;
      const lx = lado < 0 ? -zl : zl;
      for (let i = 0; i < pos.count; i++) {
        const px = b[i * 3], py = b[i * 3 + 1];
        const d2 = (px - lx) ** 2 + (py - (yl - alto / 2)) ** 2;
        pos.setZ(i, b[i * 3 + 2] - k * Math.exp(-d2 / 1.2));
      }
      pos.needsUpdate = true;
      malla.geometry.computeVertexNormals();
    },
  };
}

// ---------- tribunas ----------

function crearTribuna({ largo, filas, prof = 0.85, alzada = 0.5, base = 1.4, colores, ocupacion, sal, atlas, pos = [0, 0], rotY = 0, huecos = [], nombre = "tribuna" }) {
  const g = new THREE.Group();
  g.position.set(pos[0], 0, pos[1]);
  g.rotation.y = rotY;
  g.updateMatrixWorld(true);
  const aMundo = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(g.matrixWorld);
  // cajas escalonadas para que la cámara no se meta en la tribuna (cada 2 filas, con la gente encima)
  const obstaculos = [];
  for (let i = 0; i < filas; i += 2) {
    const a = aMundo(-largo / 2 - 0.5, 0, i === 0 ? 0.3 : -i * prof);
    const b = aMundo(largo / 2 + 0.5, base + (i + 1) * alzada + 1.3, -(Math.min(filas, i + 2) * prof) - (i + 2 >= filas ? 1.0 : 0));
    const bx = new THREE.Box3().setFromPoints([a, b]);
    obstaculos.push({ nombre: `${nombre} fila ${i + 1}`, caja: bx });
  }
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0, base);
  for (let i = 0; i < filas; i++) {
    s.lineTo((i + 1) * prof, base + i * alzada);
    s.lineTo((i + 1) * prof, base + (i + 1) * alzada);
  }
  const fondo = filas * prof;
  const tope = base + filas * alzada;
  s.lineTo(fondo + 0.4, tope);
  s.lineTo(fondo + 0.4, tope + 1.2);
  s.lineTo(fondo + 0.9, tope + 1.2);
  s.lineTo(fondo + 0.9, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: largo, bevelEnabled: false, steps: 1 });
  geo.rotateY(Math.PI / 2);
  geo.translate(-largo / 2, 0, 0);
  // uv por posición de mundo (metros)
  const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i));
    if (ay > 0.5) uv.setXY(i, p.getX(i) / 6, p.getZ(i) / 6);
    else if (ax > 0.5) uv.setXY(i, p.getZ(i) / 6, p.getY(i) / 6);
    else uv.setXY(i, p.getX(i) / 6, p.getY(i) / 6 + 0.37);
  }
  // cemento gastado (1 textura cada 4 m) con rincones oscuros donde el escalón toca la contrahuella
  const tex = T.cementoGastado(sal);
  tex.repeat.set(1.5, 1.5);
  const matT = conBorde(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }), (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLocal; varying vec3 vNorLocal;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLocal = position; vNorLocal = normal;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vLocal; varying vec3 vNorLocal;")
      .replace("#include <map_fragment>", `#include <map_fragment>
        float ao = 1.0;
        if (vNorLocal.y > 0.5) {
          float d = fract(-vLocal.z / ${prof.toFixed(3)});
          ao = mix(1.0, 0.42, smoothstep(0.55, 1.0, d));
        } else if (vNorLocal.z > 0.5) {
          float hr = fract((vLocal.y - ${base.toFixed(3)}) / ${alzada.toFixed(3)});
          ao = mix(0.5, 1.0, smoothstep(0.0, 0.5, hr));
        }
        // contra el piso de la explanada, el muro de adelante también se oscurece
        ao *= mix(0.6, 1.0, smoothstep(0.0, 0.6, vLocal.y));
        diffuseColor.rgb *= ao;`);
  });
  const m = new THREE.Mesh(geo, matT);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  // muro de adelante pintado
  const muro = new THREE.Mesh(
    new THREE.BoxGeometry(largo, base, 0.12),
    std({ map: (() => { const t = T.franjas(colores); t.repeat.set(largo / 16, 1); return t; })(), color: "#ffffff" }),
  );
  muro.position.set(0, base / 2, 0.06);
  muro.receiveShadow = true;
  g.add(muro);

  // butacas
  const porFila = Math.floor(largo / 0.56);
  const nB = filas * porFila;
  // butaca de plástico tipo "balde": asiento curvo y respaldo curvo (cáscaras), sobre una pata
  const asiento = new THREE.CylinderGeometry(0.22, 0.2, 0.36, 12, 1, true, Math.PI * 0.62, Math.PI * 0.76);
  asiento.rotateX(Math.PI / 2);
  asiento.scale(1, 0.35, 1);
  asiento.translate(0, 0.36, 0.02);
  const respaldo = new THREE.CylinderGeometry(0.23, 0.21, 0.4, 12, 1, true, Math.PI * 0.7, Math.PI * 0.6);
  respaldo.translate(0, 0.58, 0.05);
  const pata = new THREE.CylinderGeometry(0.03, 0.04, 0.32, 6);
  pata.translate(0, 0.16, 0);
  const geoB = mergeSimple([asiento, respaldo, pata]);
  const mb = new THREE.InstancedMesh(geoB, std({ roughness: 0.55, side: THREE.DoubleSide }), nB);
  const r = semilla(100 + sal);
  const mat4 = new THREE.Matrix4();
  const col = new THREE.Color();
  const lugares = [];
  let k = 0;
  for (let i = 0; i < filas; i++) for (let j = 0; j < porFila; j++, k++) {
    const x = -largo / 2 + 0.28 + j * 0.56;
    const y = base + i * alzada;
    const z = -(i * prof + prof * 0.55);
    // algunas rotas o faltantes, otras descoloridas por el sol
    const falta = r() < 0.05;
    mat4.makeTranslation(x, y, z);
    if (falta) mat4.scale(new THREE.Vector3(0.001, 0.001, 0.001));
    mb.setMatrixAt(k, mat4);
    const bloque = Math.floor(j / 14 + i / 5) % colores.length;
    col.set(colores[bloque]).lerp(new THREE.Color("#e8e2d4"), r() < 0.2 ? 0.35 + r() * 0.3 : r() * 0.12).multiplyScalar(0.55 + r() * 0.15);
    mb.setColorAt(k, col);
    const ocupa = r() < ocupacion;
    if (ocupa) {
      const w = aMundo(x, y, z);
      if (!huecos.some(([hx, hz, hr]) => Math.hypot(w.x - hx, w.z - hz) < hr)) lugares.push([x + (r() - 0.5) * 0.08, y, z + 0.05]);
    }
  }
  mb.castShadow = true;
  mb.receiveShadow = true;
  g.add(mb);

  // hinchada: cartones chiquitos con atlas, se mueven con el tiempo
  const ancho = 0.62, alto = 0.62 * atlas.aspecto;
  const qg = new THREE.PlaneGeometry(ancho, alto);
  qg.translate(0, alto / 2 + 0.05, 0);
  const ig = new THREE.InstancedBufferGeometry();
  ig.index = qg.index;
  ig.attributes.position = qg.attributes.position;
  ig.attributes.uv = qg.attributes.uv;
  ig.attributes.normal = qg.attributes.normal;
  const nH = lugares.length;
  const celda = new Float32Array(nH), fase = new Float32Array(nH);
  const total = atlas.columnas * atlas.filas;
  for (let i = 0; i < nH; i++) { celda[i] = Math.floor(r() * total); fase[i] = r() * 100; }
  ig.setAttribute("celda", new THREE.InstancedBufferAttribute(celda, 1));
  ig.setAttribute("fase", new THREE.InstancedBufferAttribute(fase, 1));
  const matH = new THREE.MeshBasicMaterial({ map: atlas.textura, alphaTest: 0.5, side: THREE.DoubleSide });
  const uni = { uTiempo: { value: 0 }, uAgite: { value: 0.3 } };
  matH.onBeforeCompile = (sh) => {
    sh.uniforms.uTiempo = uni.uTiempo;
    sh.uniforms.uAgite = uni.uAgite;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", `#include <common>
        attribute float celda; attribute float fase; uniform float uTiempo; uniform float uAgite;`)
      .replace("#include <uv_vertex>", `#include <uv_vertex>
        float col = mod(celda, ${atlas.columnas}.0); float fil = floor(celda / ${atlas.columnas}.0);
        vMapUv = (vMapUv + vec2(col, ${atlas.filas - 1}.0 - fil)) / vec2(${atlas.columnas}.0, ${atlas.filas}.0);`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        float ritmo = 5.0 + mod(fase, 3.0);
        float salto = max(0.0, sin(uTiempo * ritmo + fase)) * 0.16 * uAgite * step(0.55, fract(fase * 0.37));
        transformed.y += salto;
        transformed.x += sin(uTiempo * 1.7 + fase) * 0.03;`);
  };
  const mh = new THREE.Mesh(ig, matH);
  // InstancedBufferGeometry necesita matrices propias: usamos un atributo de offset
  const off = new Float32Array(nH * 3);
  lugares.forEach((l, i) => { off[i * 3] = l[0]; off[i * 3 + 1] = l[1]; off[i * 3 + 2] = l[2]; });
  ig.setAttribute("offset", new THREE.InstancedBufferAttribute(off, 3));
  ig.instanceCount = nH;
  matH.onBeforeCompile = ((prev) => (sh) => {
    prev(sh);
    sh.vertexShader = sh.vertexShader
      .replace("attribute float celda;", "attribute float celda; attribute vec3 offset;")
      .replace("transformed.x += sin(uTiempo * 1.7 + fase) * 0.03;", "transformed.x += sin(uTiempo * 1.7 + fase) * 0.03;\n        transformed += offset;");
  })(matH.onBeforeCompile);
  mh.frustumCulled = false;
  g.add(mh);
  return { grupo: g, fondo, tope, hinchada: { material: matH, uniformes: uni }, base, obstaculos, filaEnMundo: (i, x) => aMundo(x, base + i * alzada, -(i * prof + prof * 0.55)) };
}

// une geometrías no indexadas de forma simple (sin depender de addons)
function mergeSimple(geos) {
  const partes = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  const total = partes.reduce((a, g) => a + g.attributes.position.count, 0);
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2);
  let o = 0;
  for (const g of partes) {
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    uv.set(g.attributes.uv.array, o * 2);
    o += g.attributes.position.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return out;
}

function crearTecho(tribuna, largo) {
  const g = new THREE.Group();
  const prof = tribuna.fondo + 3.5;
  const yAtras = tribuna.tope + 4.2, yAdelante = tribuna.tope + 5.6;
  const chapa = T.chapa("#d8d2c6");
  chapa.repeat.set(largo / 4, 3);
  const losa = new THREE.Mesh(new THREE.BoxGeometry(largo + 2, 0.35, prof), std({ map: chapa, roughness: 0.6, metalness: 0.2 }));
  losa.position.set(0, (yAtras + yAdelante) / 2, -prof / 2 + 2.2);
  losa.rotation.x = -Math.atan2(yAdelante - yAtras, prof);
  losa.castShadow = true;
  losa.receiveShadow = true;
  g.add(losa);
  // frente del techo pintado con franjas
  const c = T.lienzo(1024, 64);
  for (let i = 0; i < 32; i++) { c.x.fillStyle = i % 2 ? "#ffd21a" : "#1b4fd8"; c.x.fillRect(i * 32, 0, 32, 64); }
  const tf = T.textura(c.c, { rep: [largo / 16, 1] });
  const frente = new THREE.Mesh(new THREE.BoxGeometry(largo + 2.2, 1.2, 0.3), std({ map: tf }));
  frente.position.set(0, yAdelante - 0.2, 2.2);
  frente.castShadow = true;
  g.add(frente);
  // columnas
  const matC = std({ color: "#e9e4da", roughness: 0.6 });
  for (let i = 0; i < 7; i++) {
    const x = -largo / 2 + 4 + i * ((largo - 8) / 6);
    const h = yAtras + 0.6;
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, h, 0.45), matC);
    col.position.set(x, h / 2, -tribuna.fondo - 0.2);
    col.castShadow = true;
    g.add(col);
    // ménsula
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, prof + 1), matC);
    v.position.set(x, yAtras + 0.3 + (yAdelante - yAtras) * 0.5, -prof / 2 + 2.2);
    v.rotation.x = -Math.atan2(yAdelante - yAtras, prof);
    v.castShadow = true;
    g.add(v);
  }
  tribuna.grupo.add(g);
  return g;
}

// ---------- marcador ----------

const DIGITOS = {
  0: ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  1: ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  2: ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  3: ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
};

function crearMarcador(local, visita) {
  const W = 1024, H = 512;
  const { c, x } = T.lienzo(W, H);
  const tex = T.textura(c, { rep: [1, 1], aniso: 8 });
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  const estado = { a: -1, b: -1, parpadeo: -1 };
  function lamparitas(d, ox, oy, paso, encendida) {
    const m = DIGITOS[d];
    for (let fy = 0; fy < 7; fy++) for (let fx = 0; fx < 5; fx++) {
      const on = m[fy][fx] === "1" && encendida;
      const cx = ox + fx * paso, cy = oy + fy * paso;
      if (on) {
        const g = x.createRadialGradient(cx, cy, 1, cx, cy, paso * 0.62);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.35, "#fff1a6");
        g.addColorStop(0.75, "#ffb21a");
        g.addColorStop(1, "rgba(255,140,0,0)");
        x.fillStyle = g;
        x.beginPath(); x.arc(cx, cy, paso * 0.62, 0, 7); x.fill();
      } else {
        x.fillStyle = "#2a2620";
        x.beginPath(); x.arc(cx, cy, paso * 0.3, 0, 7); x.fill();
      }
    }
  }
  function poner(a, b, parpadeo = 1) {
    const clave = `${a}-${b}-${parpadeo}`;
    if (clave === estado.clave) return;
    estado.clave = clave;
    x.fillStyle = "#0c0b0f";
    x.fillRect(0, 0, W, H);
    x.strokeStyle = "#ffd21a"; x.lineWidth = 14; x.strokeRect(10, 10, W - 20, H - 20);
    x.strokeStyle = "#1b4fd8"; x.lineWidth = 8; x.strokeRect(28, 28, W - 56, H - 56);
    x.font = `900 70px "Archivo Black", Montserrat, sans-serif`;
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillStyle = "#ffe46a";
    x.shadowColor = "#ffb21a"; x.shadowBlur = 18;
    x.fillText(local, W * 0.27, 110, 420);
    x.fillText(visita, W * 0.73, 110, 420);
    x.shadowBlur = 0;
    const paso = 40;
    lamparitas(a, W * 0.27 - paso * 2, 190, paso, true);
    lamparitas(b, W * 0.73 - paso * 2, 190, paso, parpadeo > 0.5);
    x.fillStyle = "#ffe46a";
    x.beginPath(); x.roundRect(W / 2 - 34, 300, 68, 20, 8); x.fill();
    tex.needsUpdate = true;
  }
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  mat.color.setScalar(1.6);
  return { textura: tex, material: mat, poner };
}

// ---------- torres de luz ----------

function crearTorre(grupo, pos, matLamp, conos, { alto = 34, mira = null } = {}) {
  const g = new THREE.Group();
  g.position.copy(pos);
  const matF = std({ color: "#8e939b", roughness: 0.5, metalness: 0.5 });
  const base = 1.6, arriba = 0.7;
  const pata = (sx, sz) => {
    const a = new THREE.Vector3(sx * base, 0, sz * base), b = new THREE.Vector3(sx * arriba, alto, sz * arriba);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, a.distanceTo(b), 8), matF);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    m.castShadow = true;
    g.add(m);
  };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pata(sx, sz);
  // riostras en zigzag
  const niveles = 14;
  for (let i = 0; i < niveles; i++) {
    const y0 = (i / niveles) * alto, y1 = ((i + 1) / niveles) * alto;
    const w0 = base + (arriba - base) * (i / niveles), w1 = base + (arriba - base) * ((i + 1) / niveles);
    const caras = [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]];
    for (const [[ax, az], [bx, bz]] of caras) {
      const a = new THREE.Vector3(ax * w0, y0, az * w0);
      const b = new THREE.Vector3(bx * w1, y1, bz * w1);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, a.distanceTo(b), 5), matF);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      g.add(m);
    }
  }
  // cabezal de lámparas mirando a la cancha
  const cab = new THREE.Group();
  cab.position.set(0, alto + 2, 0);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(7, 5, 0.5), [matF, matF, matF, matF, matLamp, matF]);
  cab.add(panel);
  g.add(cab);
  const dir = mira ? mira.clone().sub(pos).setY(-alto - 2) : new THREE.Vector3(-pos.x * 0.62, -alto - 2, -pos.z * 0.62);
  cab.lookAt(dir.clone().add(g.position).add(cab.position));
  // cono de luz (aditivo, se ve con la niebla de noche)
  const cono = new THREE.Mesh(new THREE.CylinderGeometry(3, 26, 70, 24, 1, true), conos);
  cono.geometry.translate(0, -35, 0);
  cono.geometry.rotateX(-Math.PI / 2);
  cono.position.copy(cab.position);
  cono.lookAt(new THREE.Vector3(0, 0, 0).sub(g.position).add(cab.position).multiplyScalar(1).add(g.position));
  cono.quaternion.copy(cab.quaternion);
  g.add(cono);
  // halo: el brillo de los focos visto desde lejos (se agranda con el brillo)
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: HALO(), color: "#ffe2b0", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 }));
  halo.scale.set(13, 13, 1);
  halo.position.copy(cab.position).add(new THREE.Vector3(0, 0, 0.8).applyQuaternion(cab.quaternion));
  g.add(halo);
  grupo.add(g);
  return { grupo: g, cabeza: new THREE.Vector3().copy(pos).add(cab.position), halo, cono };
}

// ---------- vegetación y alrededores ----------

function crearPalmeras(grupo, lista) {
  const matT = std({ map: T.corteza(), roughness: 0.9 });
  const hoja = T.hojaPalmera();
  const matH = std({ map: hoja, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75 });
  const geoH = new THREE.PlaneGeometry(4.6, 1.15, 10, 1);
  // la hoja se curva hacia abajo
  const p = geoH.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = (p.getX(i) + 2.3) / 4.6;
    p.setY(i, p.getY(i) * (1 - u * 0.3));
    p.setZ(i, -u * u * 1.9);
  }
  geoH.translate(2.3, 0, 0);
  geoH.rotateX(-Math.PI / 2);
  geoH.computeVertexNormals();
  const total = lista.length * 11;
  const hojas = new THREE.InstancedMesh(geoH, matH, total);
  hojas.castShadow = true;
  hojas.receiveShadow = true;
  const cocos = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 10, 8), std({ color: "#5a3a1e" }), lista.length * 3);
  const datos = [];
  const obst = [];
  const m4 = new THREE.Matrix4();
  lista.forEach(([x, z, h, inc, s], i) => {
    const r = semilla(500 + i);
    const ang = r() * Math.PI * 2;
    const dx = Math.cos(ang) * inc, dz = Math.sin(ang) * inc;
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, 0, z),
      new THREE.Vector3(x + dx * 0.3, h * 0.4, z + dz * 0.3),
      new THREE.Vector3(x + dx * 0.75, h * 0.75, z + dz * 0.75),
      new THREE.Vector3(x + dx, h, z + dz),
    ]);
    const tronco = new THREE.Mesh(new THREE.TubeGeometry(curva, 12, 0.24 * s, 8), matT);
    tronco.castShadow = true;
    tronco.receiveShadow = true;
    grupo.add(tronco);
    const tope = curva.getPoint(1);
    obst.push(caja("palmera", tope.x - 3, tope.y - 1.8, tope.z - 3, tope.x + 3, tope.y + 0.8, tope.z + 3));
    obst.push(caja("tronco", Math.min(x, tope.x) - 0.5, 0, Math.min(z, tope.z) - 0.5, Math.max(x, tope.x) + 0.5, tope.y, Math.max(z, tope.z) + 0.5));
    for (let k = 0; k < 11; k++) datos.push({ tope, yaw: (k / 11) * Math.PI * 2 + r() * 0.4, pitch: -0.5 + r() * 0.85, esc: s * (0.85 + r() * 0.3), fase: r() * 10 });
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + r();
      m4.makeTranslation(tope.x + Math.cos(a) * 0.3, tope.y - 0.35, tope.z + Math.sin(a) * 0.3);
      cocos.setMatrixAt(i * 3 + k, m4);
    }
  });
  grupo.add(hojas);
  grupo.add(cocos);
  const q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3();
  function mover(t) {
    datos.forEach((d, i) => {
      const viento = Math.sin(t * 1.3 + d.fase) * 0.06 + Math.sin(t * 2.9 + d.fase * 2) * 0.025;
      e.set(0, d.yaw + viento * 0.5, -d.pitch + viento, "YZX");
      q.setFromEuler(e);
      sc.setScalar(d.esc);
      m4.compose(d.tope, q, sc);
      hojas.setMatrixAt(i, m4);
    });
    hojas.instanceMatrix.needsUpdate = true;
  }
  mover(0);
  return { mover, obstaculos: obst };
}

function crearAlrededores(grupo) {
  // cerros al este y al sur, con niebla quedan como siluetas
  const r = semilla(900);
  const matC = std({ color: "#4f7a3a", roughness: 1, flatShading: true });
  const cerros = [[260, -60, 70, 26], [300, 80, 90, 34], [200, 180, 80, 22], [80, 260, 110, 30], [-60, 300, 90, 24], [330, -190, 120, 40], [120, -320, 100, 30],
    [-90, -260, 90, 34], [-40, -190, 60, 18], [-150, 230, 80, 26]];
  for (const [x, z, rad, h] of cerros) {
    const g = new THREE.SphereGeometry(rad, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, (p.getY(i) / rad) * h * (0.85 + r() * 0.3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, matC);
    m.position.set(x, -1, z);
    m.receiveShadow = true;
    grupo.add(m);
  }
  // casitas de colores
  const colores = ["#ff8fa3", "#ffd166", "#06d6a0", "#8ecae6", "#f4a261", "#ffffff", "#c77dff"];
  const n = 70;
  const casas = new THREE.InstancedMesh(new THREE.BoxGeometry(5, 3.6, 5), std({ roughness: 0.8 }), n);
  const tech = new THREE.InstancedMesh(new THREE.ConeGeometry(4.3, 2.2, 4), std({ color: "#b4462e", roughness: 0.8 }), n);
  const m4 = new THREE.Matrix4(), col = new THREE.Color(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    const cerro = cerros[i % cerros.length];
    const a = r() * Math.PI * 2, d = r() * cerro[2] * 0.75;
    const x = cerro[0] + Math.cos(a) * d, z = cerro[1] + Math.sin(a) * d;
    const hy = cerro[3] * Math.sqrt(Math.max(0, 1 - (d / cerro[2]) ** 2)) - 1;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 3);
    m4.compose(new THREE.Vector3(x, hy + 1.6, z), q, new THREE.Vector3(1, 1, 1));
    casas.setMatrixAt(i, m4);
    casas.setColorAt(i, col.set(colores[Math.floor(r() * colores.length)]));
    q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4));
    m4.compose(new THREE.Vector3(x, hy + 4.5, z), q, new THREE.Vector3(1, 1, 1));
    tech.setMatrixAt(i, m4);
  }
  casas.castShadow = true;
  grupo.add(casas);
  grupo.add(tech);
  // el mar al oeste, donde se pone el sol
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), std({ color: "#2b6fb3", roughness: 0.18, metalness: 0.1 }));
  mar.rotation.x = -Math.PI / 2;
  mar.position.set(-810, -0.4, 0);
  grupo.add(mar);
}

function crearAvisos(grupo) {
  const texs = T.avisos();
  const mats = texs.map((tx) => std({ map: tx, roughness: 0.55 }));
  const matBack = std({ color: "#2a2a33" });
  const seg = 12;
  const tramos = [];
  for (let x = -48; x < 48; x += seg) tramos.push([x + seg / 2, -35.5, 0], [x + seg / 2, 35.5, Math.PI]);
  for (let z = -24; z < 24; z += seg) tramos.push([-54.5, z + seg / 2, Math.PI / 2], [54.5, z + seg / 2, -Math.PI / 2]);
  tramos.forEach(([x, z, ry], i) => {
    const k = i % 6;
    const geo = new THREE.BoxGeometry(seg - 0.15, 1, 0.12);
    const m = new THREE.Mesh(geo, [matBack, matBack, matBack, matBack, mats[k], matBack]);
    m.position.set(x, 0.5, z);
    m.rotation.y = ry;
    m.castShadow = true;
    m.receiveShadow = true;
    grupo.add(m);
  });
}

function crearBanderines(grupo) {
  const lista = [];
  const matP = std({ color: "#ffffff", roughness: 0.4 });
  const matB = std({ color: "#ffd21a", side: THREE.DoubleSide, roughness: 0.7 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 6), matP);
    p.position.set(sx * LX, 0.75, sz * LZ);
    grupo.add(p);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.32, 6, 1), matB);
    b.geometry.translate(0.225, 0, 0);
    b.position.set(sx * LX, 1.32, sz * LZ);
    grupo.add(b);
    lista.push(b);
  }
  return (t) => lista.forEach((b, i) => { b.rotation.y = Math.sin(t * 2.2 + i) * 0.5 + i; });
}

// ---------- todo junto ----------

export function crearEstadio({ local = "BARBADOS", visita = "GRANADA", huecos = [] } = {}) {
  const grupo = new THREE.Group();
  const obstaculos = [];
  crearCesped(grupo);
  crearLineas(grupo);
  crearPista(grupo);
  const arcoOeste = crearArco(grupo, -1);
  const arcoEste = crearArco(grupo, 1);
  obstaculos.push(caja("arco oeste", -52.2, 0, -3.9, -49.9, 2.6, 3.9), caja("arco este", 49.9, 0, -3.9, 52.2, 2.6, 3.9));
  crearAvisos(grupo);
  obstaculos.push(caja("carteles norte", -49, 0, -35.8, 49, 1.1, -35.2), caja("carteles sur", -49, 0, 35.2, 49, 1.1, 35.8));
  obstaculos.push(caja("carteles oeste", -54.8, 0, -25, -54.2, 1.1, 25), caja("carteles este", 54.2, 0, -25, 54.8, 1.1, 25));
  const tickBanderines = crearBanderines(grupo);

  const atlas = atlasHinchada();
  // tribuna principal (norte, techada)
  const principal = crearTribuna({ largo: 96, filas: 16, colores: ["#1b4fd8", "#ffd21a", "#1b4fd8", "#e6e6e6"], ocupacion: 0.8, sal: 1, atlas, pos: [0, -47], huecos, nombre: "principal" });
  crearTecho(principal, 96);
  grupo.add(principal.grupo);
  obstaculos.push(...principal.obstaculos, caja("techo principal", -50, 9, -66, 50, 17.5, -44.5));
  // platea sur, sin techo
  const sur = crearTribuna({ largo: 96, filas: 13, colores: ["#e8e2d6", "#1b4fd8", "#e8e2d6", "#ffd21a"], ocupacion: 0.7, sal: 2, atlas, pos: [0, 47], rotY: Math.PI, huecos, nombre: "sur" });
  grupo.add(sur.grupo);
  obstaculos.push(...sur.obstaculos);
  // cabecera oeste, atrás del arco
  const oeste = crearTribuna({ largo: 70, filas: 9, colores: ["#ffd21a", "#1b4fd8"], ocupacion: 0.88, sal: 3, atlas, pos: [-65.5, 0], rotY: Math.PI / 2, huecos, nombre: "cabecera oeste" });
  grupo.add(oeste.grupo);
  obstaculos.push(...oeste.obstaculos);
  const tribunas = [principal, sur, oeste];

  // marcador de lamparitas sobre la cabecera oeste
  const marcador = crearMarcador(local, visita);
  const mg = new THREE.Group();
  mg.position.set(-79, 0, 0);
  mg.rotation.y = Math.PI / 2;
  const matEstr = std({ color: "#3a3d45", roughness: 0.5, metalness: 0.4 });
  const tablero = new THREE.Mesh(new THREE.BoxGeometry(17, 8.5, 0.8), [matEstr, matEstr, matEstr, matEstr, marcador.material, matEstr]);
  tablero.position.set(0, 14.5, 0);
  tablero.castShadow = true;
  mg.add(tablero);
  const marco = new THREE.Mesh(new THREE.BoxGeometry(18, 9.6, 0.6), std({ color: "#1b4fd8", roughness: 0.6 }));
  marco.position.set(0, 14.5, -0.25);
  mg.add(marco);
  const cartel = new THREE.Mesh(new THREE.BoxGeometry(18, 1.4, 0.7), std({ color: "#ffd21a" }));
  cartel.position.set(0, 19.9, 0);
  cartel.castShadow = true;
  mg.add(cartel);
  for (const sx of [-6, 6]) {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.9, 10.5, 0.9), matEstr);
    pata.position.set(sx, 5.25, -0.4);
    pata.castShadow = true;
    mg.add(pata);
  }
  grupo.add(mg);
  obstaculos.push(caja("marcador", -81, 0, -9.5, -77.5, 21, 9.5));

  // torres de luz
  const matLamp = std({ map: T.lamparas(), emissiveMap: T.lamparas(), emissive: "#ffffff", emissiveIntensity: 0, roughness: 0.4 });
  const conoTex = (() => {
    const c = T.lienzo(4, 256);
    const g = c.x.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.x.fillStyle = g; c.x.fillRect(0, 0, 4, 256);
    return T.textura(c.c, { srgb: false, mip: false });
  })();
  const matCono = new THREE.MeshBasicMaterial({
    color: "#ffe2b0", map: conoTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
  // el cono se desvanece en los bordes (se ve como un haz de luz, no como un plástico)
  matCono.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vNorV; varying vec3 vPosV;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvNorV = normalize(normalMatrix * normal); vPosV = -mvPosition.xyz;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vNorV; varying vec3 vPosV;")
      .replace("#include <opaque_fragment>", "diffuseColor.a *= pow(abs(dot(normalize(vNorV), normalize(vPosV))), 2.5);\n#include <opaque_fragment>");
  };
  // clone() no copia los parches de shader: se los vuelve a poner
  const clonar = (mt) => { const c = mt.clone(); c.onBeforeCompile = mt.onBeforeCompile; return c; };
  const posTorres = [[-70, -56], [70, -56], [-70, 56], [70, 56]].map(([x, z]) => new THREE.Vector3(x, 0, z));
  // cada torre tiene su propio material para prenderse a su tiempo
  const torres = posTorres.map((p) => crearTorre(grupo, p, clonar(matLamp), clonar(matCono)));
  for (const p of posTorres) obstaculos.push(caja("torre", p.x - 2.5, 0, p.z - 2.5, p.x + 2.5, 40, p.z + 2.5));
  // dos torres más bajas a los lados del marcador (se ven prenderse desde la cancha)
  for (const z of [-13, 13]) {
    const p = new THREE.Vector3(-86, 0, z);
    torres.unshift(crearTorre(grupo, p, clonar(matLamp), clonar(matCono), { alto: 24, mira: new THREE.Vector3(-30, 0, z * 0.3) }));
    obstaculos.push(caja("torre chica", p.x - 2.5, 0, p.z - 2.5, p.x + 2.5, 30, p.z + 2.5));
  }
  // orden de encendido (en fracción de la perilla `focos`): primero las del marcador
  const demora = [0, 0.12, 0.3, 0.42, 0.5, 0.6];

  // palmeras: atrás del marcador, en las esquinas y en el extremo abierto del este
  const listaP = [];
  const rp = semilla(77);
  for (let i = 0; i < 9; i++) listaP.push([-86 - rp() * 10, -40 + i * 10 + rp() * 4, 11 + rp() * 6, 1.2 + rp() * 1.5, 1 + rp() * 0.3]);
  for (let i = 0; i < 12; i++) listaP.push([68 + rp() * 22, -50 + i * 9 + rp() * 4, 9 + rp() * 7, 0.8 + rp() * 2, 0.9 + rp() * 0.3]);
  for (const [x, z] of [[-60, -42], [-60, 42], [60, -48], [60, 48]]) listaP.push([x + rp() * 2, z, 10 + rp() * 4, 1 + rp(), 1]);
  for (let i = 0; i < 10; i++) listaP.push([-40 + i * 9, 70 + rp() * 12, 10 + rp() * 6, 1 + rp() * 2, 1]);
  const palmeras = crearPalmeras(grupo, listaP);
  obstaculos.push(...palmeras.obstaculos);

  crearAlrededores(grupo);

  function actualizar(t, { focos = 0, tinteHinchada = null, agite = 0.3, noche = 0 } = {}) {
    BORDE.noche.value = noche;
    BORDE.fuerza.value = 0.25 + noche * 0.2 + focos * 0.15;
    BORDE.color.value.set("#ffd2b0").lerp(_cb.set("#ffe6c4"), focos);
    for (const tb of tribunas) {
      tb.hinchada.uniformes.uTiempo.value = t;
      tb.hinchada.uniformes.uAgite.value = agite;
      if (tinteHinchada) tb.hinchada.material.color.copy(tinteHinchada);
    }
    // la principal está bajo el techo: un poco más oscura
    if (tinteHinchada) principal.hinchada.material.color.multiplyScalar(0.78);
    torres.forEach((tr, i) => {
      const k = Math.min(1, Math.max(0, (focos - demora[i]) / 0.3));
      const lamp = tr.grupo.children.find((c) => c.isGroup).children[0].material[4];
      lamp.emissiveIntensity = k * 9;
      tr.cono.material.opacity = k * 0.05;
      tr.halo.material.opacity = k;
      tr.halo.material.color.setRGB(1.6, 1.3, 0.85).multiplyScalar(0.6 + k * 0.4);
    });
    palmeras.mover(t);
    tickBanderines(t);
  }

  return {
    grupo, obstaculos, marcador, arcos: { oeste: arcoOeste, este: arcoEste }, actualizar,
    // para la luz, las cuatro torres de las esquinas (las dos chicas van primero en la lista interna)
    torres: torres.slice(2).map((tr) => tr.cabeza), tribunas: { principal, sur, oeste }, BORDE,
  };
}
