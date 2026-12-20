// PLANO: materiales del estilo 2 (manual/animacion.md). Sin luces de verdad ni sombras reales:
// el color va pintado (MeshBasicMaterial) y el volumen, si hace falta, sale de dos tonos fijos
// (luz y sombra) según hacia dónde mira cada cara, como un dibujo animado. Contorno negro con
// la cáscara de atrás (back faces) un poco más grande. Todo esto cuesta casi nada.

import * as THREE from "three";

export const LINEA = "#121014";

// Dirección del sol (mundo). La escena la puede cambiar: es compartida por todos los materiales.
export const SOL = { dir: { value: new THREE.Vector3(-0.6, 0.45, 0.66).normalize() } };

// Borde de luz de los cartones según dónde está el sol visto desde la cámara: de qué lado de la pantalla
// viene la luz y cuánta (más fuerte a contraluz, como el sol de atardecer detrás). Para personaje.ponerBorde.
const _s = new THREE.Vector3();
export function bordeDesdeSol(camara) {
  _s.copy(SOL.dir.value).transformDirection(camara.matrixWorldInverse);
  const l = Math.hypot(_s.x, _s.y) || 1;
  return { lado: [_s.x / l, _s.y / l], fuerza: 0.32 + 0.33 * Math.max(0, -_s.z) };
}

// Material plano con su color o su textura (y niebla).
export function plano(opc = {}) {
  return new THREE.MeshBasicMaterial({ fog: true, ...opc });
}

// Dos tonos: lo que mira al sol queda con su color, lo de atrás se tiñe con `sombra` (violeta de atardecer).
// `corte` = dónde cambia el tono (−1 a 1); `suave` = cuánto se funde el borde.
export function dosTonos(mat, { sombra = "#5b3a8c", fuerza = 0.42, corte = 0.05, suave = 0.12, brillo = "#fff1d6", fuerzaBrillo = 0.25 } = {}) {
  const u = {
    uSol: SOL.dir, uSombra: { value: new THREE.Color(sombra) }, uFuerza: { value: fuerza },
    uCorte: { value: corte }, uSuave: { value: suave }, uBrillo: { value: new THREE.Color(brillo) }, uFuerzaBrillo: { value: fuerzaBrillo },
  };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vNormalMundo;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvNormalMundo = normalize(mat3(modelMatrix) * normal);");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vNormalMundo; uniform vec3 uSol; uniform vec3 uSombra; uniform float uFuerza; uniform float uCorte; uniform float uSuave; uniform vec3 uBrillo; uniform float uFuerzaBrillo;")
      .replace("#include <opaque_fragment>", `{
          float l = dot(normalize(vNormalMundo), uSol);
          float k = smoothstep(uCorte - uSuave, uCorte + uSuave, l);
          outgoingLight = mix(outgoingLight * mix(vec3(1.0), uSombra * 1.6, uFuerza), outgoingLight, k);
          float b = smoothstep(0.82, 0.9, l) * uFuerzaBrillo;
          outgoingLight = mix(outgoingLight, 1.0 - (1.0 - outgoingLight) * (1.0 - uBrillo), b);
        }
        #include <opaque_fragment>`);
  };
  return mat;
}

// Contorno negro: una copia de la malla un poco más grande que solo muestra su parte de atrás.
// Sirve para cosas convexas (pelota, palos del arco).
export function contorno(malla, { grosor = 0.03, color = LINEA, escala = null } = {}) {
  const m = new THREE.Mesh(malla.geometry, new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, fog: true }));
  if (escala) m.scale.setScalar(escala);
  else {
    malla.geometry.computeBoundingSphere();
    const r = malla.geometry.boundingSphere.radius || 1;
    m.scale.setScalar(1 + grosor / r);
  }
  malla.add(m);
  return m;
}

// Óvalo oscuro y plano en el piso (la "sombra" de las cosas sin sombras reales).
let _texOvalo = null;
export function ovalo({ ancho = 1, largo = 0.5, opacidad = 1 } = {}) {
  if (!_texOvalo) {
    const c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    const x = c.getContext("2d");
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, "rgba(34,10,46,0.62)");
    g.addColorStop(0.7, "rgba(34,10,46,0.5)");
    g.addColorStop(1, "rgba(34,10,46,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    _texOvalo = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(ancho, largo),
    new THREE.MeshBasicMaterial({ map: _texOvalo, transparent: true, depthWrite: false, opacity: opacidad }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.02;
  m.renderOrder = 1;
  return m;
}
