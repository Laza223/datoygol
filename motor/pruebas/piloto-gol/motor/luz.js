// LUZ: cielo, sol, luz ambiente, niebla y luces de estadio.
// Todo depende de dos perillas: `hora` (0 = atardecer dorado, 0.5 = crepúsculo violeta,
// 1 = noche) y `focos` (0 = torres apagadas, 1 = prendidas). La escena las mueve con el tiempo.

import * as THREE from "three";
import { clamp, mezcla, semilla } from "./azar.js";
import { nube } from "./lugar/texturas.js";

const PALETAS = [
  {
    h: 0.0,
    zen: "#3b2f9e", mid: "#c4529a", hor: "#ffb36e", sol: "#ffd7a0",
    solI: 3.6, elev: 16, glow: 1.0,
    hemiCielo: "#e2d4ff", hemiSuelo: "#8a7a4a", hemiI: 2.3,
    niebla: "#f2a585", nieblaDens: 0.0042,
    nube: "#ffd2b0", nubeSombra: "#8a4f9e", estrellas: 0,
  },
  {
    h: 0.5,
    zen: "#1d1a72", mid: "#6e2f94", hor: "#ff7d6c", sol: "#ff9466",
    solI: 1.6, elev: 4, glow: 0.9,
    hemiCielo: "#b8a8f0", hemiSuelo: "#4a4448", hemiI: 1.45,
    niebla: "#b86a8e", nieblaDens: 0.0048,
    nube: "#ff9c8a", nubeSombra: "#4b2a78", estrellas: 0.0,
  },
  {
    h: 1.0,
    zen: "#05062e", mid: "#14116a", hor: "#352c8e", sol: "#9fb4ff",
    solI: 0.45, elev: 38, glow: 0.15,
    hemiCielo: "#4a58b0", hemiSuelo: "#1c1a2c", hemiI: 0.5,
    niebla: "#1a1652", nieblaDens: 0.005,
    nube: "#4a3a9a", nubeSombra: "#160f4a", estrellas: 1,
  },
];

const _c1 = new THREE.Color();
const _c2 = new THREE.Color();
function colorEn(clave, hora, destino) {
  const k = clamp(hora);
  let a = PALETAS[0];
  let b = PALETAS[PALETAS.length - 1];
  for (let i = 0; i < PALETAS.length - 1; i++) {
    if (k >= PALETAS[i].h && k <= PALETAS[i + 1].h) {
      a = PALETAS[i];
      b = PALETAS[i + 1];
      break;
    }
  }
  const f = (k - a.h) / Math.max(1e-6, b.h - a.h);
  if (typeof a[clave] === "number") return mezcla(a[clave], b[clave], f);
  _c1.set(a[clave]);
  _c2.set(b[clave]);
  return destino.copy(_c1).lerp(_c2, f);
}

const CIELO_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}`;

const CIELO_FRAG = /* glsl */ `
uniform vec3 cZen; uniform vec3 cMid; uniform vec3 cHor; uniform vec3 cSol;
uniform vec3 cNube; uniform vec3 cNubeSombra;
uniform vec3 solDir; uniform float solVis; uniform float glow;
uniform float estrellas; uniform float tiempo;
varying vec3 vDir;

float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}

void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(cHor, cMid, smoothstep(-0.02, 0.24, h));
  col = mix(col, cZen, smoothstep(0.2, 0.85, h));

  vec3 sd = normalize(solDir);
  vec2 az1 = normalize(d.xz + 1e-5); vec2 az2 = normalize(sd.xz + 1e-5);
  float az = max(dot(az1, az2), 0.0);
  col += cSol * pow(az, 3.0) * (1.0 - smoothstep(-0.05, 0.5, h)) * 0.55 * glow;

  // rayos de sol (abanico suave alrededor del sol, como en un atardecer de dibujo)
  vec3 sdn = normalize(solDir);
  vec3 eu = normalize(cross(sdn, vec3(0.0, 1.0, 0.0)));
  vec3 ev = cross(eu, sdn);
  float ang = atan(dot(d, ev), dot(d, eu));
  float rayos = pow(0.5 + 0.5 * sin(ang * 13.0 + sin(ang * 4.0) * 1.7), 5.0);
  float cercaSol = pow(max(dot(d, sdn), 0.0), 5.0);
  col += cSol * rayos * cercaSol * 0.32 * solVis * glow;

  float cob = 0.0; // las nubes ahora son dibujos aparte (sprites), no manchas del shader

  // sol: disco y halo
  float s = max(dot(d, sd), 0.0);
  col += cSol * (pow(s, 14.0) * 0.45 + pow(s, 220.0) * 1.4) * solVis * glow;
  col += cSol * smoothstep(0.99935, 0.99965, s) * 6.0 * solVis;

  // estrellas (fijas al cielo, del tamaño de 2 o 3 píxeles)
  if (estrellas > 0.001) {
    vec2 q = vec2(atan(d.z, d.x), asin(clamp(h, -1.0, 1.0))) * 57.3;
    vec2 cel = floor(q); vec2 f = fract(q) - 0.5;
    float r = h21(cel);
    vec2 off = (vec2(h21(cel + 3.1), h21(cel + 7.7)) - 0.5) * 0.6;
    float st = step(0.93, r) * smoothstep(0.16, 0.02, length(f - off));
    st *= smoothstep(0.05, 0.3, h) * (1.0 - cob);
    col += vec3(0.95, 0.95, 1.0) * st * estrellas * (0.6 + 1.6 * h21(cel + 1.3));
  }
  gl_FragColor = vec4(col, 1.0);
}`;

export function crearLuz(escena, { torres = [] } = {}) {
  const uniforms = {
    cZen: { value: new THREE.Color() },
    cMid: { value: new THREE.Color() },
    cHor: { value: new THREE.Color() },
    cSol: { value: new THREE.Color() },
    cNube: { value: new THREE.Color() },
    cNubeSombra: { value: new THREE.Color() },
    solDir: { value: new THREE.Vector3(0, 1, 0) },
    solVis: { value: 1 },
    glow: { value: 1 },
    estrellas: { value: 0 },
    tiempo: { value: 0 },
  };
  const cielo = new THREE.Mesh(
    new THREE.SphereGeometry(900, 48, 24),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: CIELO_VERT,
      fragmentShader: CIELO_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    }),
  );
  cielo.frustumCulled = false;
  cielo.renderOrder = -10;
  escena.add(cielo);

  // nubes de dibujo: cartones lejanos alrededor del estadio, más en el oeste (donde se pone el sol)
  const nubes = [];
  const rn = semilla(310);
  for (let i = 0; i < 16; i++) {
    const ang = Math.PI + (rn() - 0.5) * Math.PI * (i < 9 ? 0.9 : 2.0);
    const dist = 520 + rn() * 220;
    const elev = THREE.MathUtils.degToRad(5 + rn() * 14);
    const tex = nube(i % 6);
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
    const ancho = 120 + rn() * 170;
    sp.scale.set(ancho, ancho / 2, 1);
    sp.position.set(Math.cos(ang) * dist, Math.tan(elev) * dist, Math.sin(ang) * dist);
    sp.renderOrder = -9;
    escena.add(sp);
    nubes.push(sp);
  }

  const hemi = new THREE.HemisphereLight("#ffffff", "#444444", 1);
  escena.add(hemi);

  // Luz principal con sombra: es el sol al atardecer y se vuelve la torre de luz de noche.
  const sol = new THREE.DirectionalLight("#ffffff", 3);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.03;
  sol.shadow.camera.near = 1;
  sol.shadow.camera.far = 400;
  escena.add(sol);
  escena.add(sol.target);

  // Relleno de las torres (sin sombra, baratas).
  const rellenos = torres.slice(0, 3).map((p) => {
    const l = new THREE.DirectionalLight("#fff1d6", 0);
    l.position.copy(p);
    l.target.position.set(0, 0, 0);
    escena.add(l);
    escena.add(l.target);
    return l;
  });

  escena.fog = new THREE.FogExp2("#ffffff", 0.004);

  // Hacia dónde está el sol (oeste-suroeste, bajo).
  const azSol = new THREE.Vector3(-0.74, 0, 0.67).normalize();
  const dirSol = new THREE.Vector3();
  const dirTorre = torres[0]
    ? torres[0].clone().setY(0).normalize().setY(1.05).normalize()
    : new THREE.Vector3(0.4, 1, 0.3).normalize();
  const dirKey = new THREE.Vector3();
  const tmp = new THREE.Color();
  const estado = { hora: 0, focos: 0 };

  function aplicar({ hora = 0, focos = 0, foco = new THREE.Vector3(), radioSombra = 30, tiempo = 0 }) {
    estado.hora = hora;
    estado.focos = focos;
    colorEn("zen", hora, uniforms.cZen.value);
    colorEn("mid", hora, uniforms.cMid.value);
    colorEn("hor", hora, uniforms.cHor.value);
    colorEn("sol", hora, uniforms.cSol.value);
    colorEn("nube", hora, uniforms.cNube.value);
    colorEn("nubeSombra", hora, uniforms.cNubeSombra.value);
    uniforms.estrellas.value = colorEn("estrellas", hora);
    uniforms.glow.value = colorEn("glow", hora);
    uniforms.tiempo.value = tiempo;

    const elev = THREE.MathUtils.degToRad(colorEn("elev", hora));
    // de noche la "luz del cielo" es la luna: alta y del lado opuesto
    const noche = clamp((hora - 0.55) / 0.45);
    const az = azSol.clone().lerp(new THREE.Vector3(0.5, 0, -0.85), noche).normalize();
    dirSol.set(az.x * Math.cos(elev), Math.sin(elev), az.z * Math.cos(elev)).normalize();
    uniforms.solDir.value.copy(dirSol);
    uniforms.solVis.value = 1 - noche;

    hemi.color.copy(colorEn("hemiCielo", hora, tmp));
    hemi.groundColor.copy(colorEn("hemiSuelo", hora, tmp));
    hemi.intensity = colorEn("hemiI", hora) + focos * 0.25;

    // luz clave: sol -> torre según los focos
    const solI = colorEn("solI", hora);
    const torreI = 3.6 * focos;
    dirKey.copy(dirSol).multiplyScalar(solI).addScaledVector(dirTorre, torreI).normalize();
    sol.intensity = Math.max(solI, 0) * (1 - focos * 0.85) + torreI;
    sol.color.copy(colorEn("sol", hora, tmp)).lerp(_c1.set("#ffd6a0"), clamp(focos * 1.2));
    sol.position.copy(foco).addScaledVector(dirKey, 160);
    sol.target.position.copy(foco);
    const cam = sol.shadow.camera;
    cam.left = -radioSombra; cam.right = radioSombra;
    cam.top = radioSombra; cam.bottom = -radioSombra;
    cam.updateProjectionMatrix();

    rellenos.forEach((l, i) => { l.intensity = focos * (i === 0 ? 1.0 : 0.7); l.color.set(i === 1 ? "#ffe6c0" : "#ffcf94"); });
    // nubes: color según la hora (de día claras, de noche casi siluetas)
    nubes.forEach((n) => n.material.color.copy(colorEn("nube", hora, tmp)).multiplyScalar(1.15));

    escena.fog.color.copy(colorEn("niebla", hora, tmp));
    escena.fog.density = colorEn("nieblaDens", hora);
    return estado;
  }

  return { cielo, sol, hemi, aplicar, estado, uniforms };
}
