// NÚCLEO: arma el renderizador, la cámara de Three y el "revelado" final
// (brillo de las luces, desenfoque de movimiento de cámara, color, viñeta y grano).
// También conecta la escena al reloj de HyperFrames: cada cuadro se dibuja con `dibujar(t)`.

import * as THREE from "three";

const VERT_PANTALLA = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const FRAG_BRILLO = /* glsl */ `
uniform sampler2D tFuente; uniform float umbral;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tFuente, vUv).rgb;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float k = smoothstep(umbral, umbral * 1.8, l);
  gl_FragColor = vec4(c * k, 1.0);
}`;

const FRAG_BLUR = /* glsl */ `
uniform sampler2D tFuente; uniform vec2 paso;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tFuente, vUv).rgb * 0.227;
  c += texture2D(tFuente, vUv + paso * 1.385).rgb * 0.316;
  c += texture2D(tFuente, vUv - paso * 1.385).rgb * 0.316;
  c += texture2D(tFuente, vUv + paso * 3.231).rgb * 0.070;
  c += texture2D(tFuente, vUv - paso * 3.231).rgb * 0.070;
  gl_FragColor = vec4(c, 1.0);
}`;

const FRAG_FINAL = /* glsl */ `
uniform sampler2D tEscena; uniform sampler2D tProf; uniform sampler2D tBrillo1; uniform sampler2D tBrillo2;
uniform sampler2D tDesenfoque; uniform float cerca; uniform float lejos; uniform float focoDist; uniform float dof;
uniform mat4 invVP; uniform mat4 prevVP;
uniform float obturador; uniform float exposicion; uniform float saturacion; uniform float contraste;
uniform float brillo; uniform float vineta; uniform float grano; uniform float cuadro;
uniform vec3 tonoSombras; uniform vec3 tonoLuces; uniform vec2 res;
varying vec2 vUv;

vec3 aces(vec3 x) {
  const float a = 2.51; const float b = 0.03; const float c = 2.43; const float d = 0.59; const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}
float h12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

void main() {
  // desenfoque de movimiento: dónde estaba este punto un instante antes
  float z = min(texture2D(tProf, vUv).r, 0.99995);
  vec4 ndc = vec4(vUv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0);
  vec4 wp = invVP * ndc; wp /= wp.w;
  vec4 pv = prevVP * wp; pv.xy /= pv.w;
  vec2 vel = (vUv - (pv.xy * 0.5 + 0.5)) * obturador;
  float lv = length(vel);
  if (lv > 0.02) vel *= 0.02 / lv; // tope: nunca se borronea más de 2 % del cuadro
  vec3 col = vec3(0.0);
  const int N = 10;
  for (int i = 0; i < N; i++) {
    float k = float(i) / float(N - 1) - 0.5;
    col += texture2D(tEscena, vUv - vel * k).rgb;
  }
  col /= float(N);

  // profundidad de campo: lo que está lejos del foco se va al desenfoque (solo en planos cortos)
  if (dof > 0.001) {
    float zn = texture2D(tProf, vUv).r * 2.0 - 1.0;
    float lin = (2.0 * cerca * lejos) / (lejos + cerca - zn * (lejos - cerca));
    float coc = clamp((abs(lin - focoDist) / max(focoDist, 0.1) - 0.2) * 1.4, 0.0, 1.0);
    col = mix(col, texture2D(tDesenfoque, vUv).rgb, coc * dof);
  }

  col += texture2D(tBrillo1, vUv).rgb * brillo * 0.6 + texture2D(tBrillo2, vUv).rgb * brillo;
  col *= exposicion;
  col = aces(col);

  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(l), col, saturacion);
  col = clamp((col - 0.5) * contraste + 0.5, 0.0, 1.0);
  col *= mix(tonoSombras, vec3(1.0), smoothstep(0.0, 0.55, l));
  col = mix(col, col * tonoLuces, smoothstep(0.45, 1.0, l));

  vec2 q = vUv - 0.5; q.x *= res.x / res.y;
  col *= 1.0 - vineta * smoothstep(0.35, 0.95, length(q) * 1.25);

  col = pow(max(col, 0.0), vec3(1.0 / 2.2));
  col += (h12(vUv * res + cuadro * 17.0) - 0.5) * grano;
  gl_FragColor = vec4(col, 1.0);
}`;

function pasada(material) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const m = new THREE.Mesh(geo, material);
  m.frustumCulled = false;
  const s = new THREE.Scene();
  s.add(m);
  return s;
}

export function crearMotor({ canvas, ancho = 1080, alto = 1920, fps = 30, muestras = 4 }) {
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance",
  });
  renderer.setPixelRatio(1);
  renderer.setSize(ancho, alto, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(45, ancho / alto, 0.1, 2000);
  const camFantasma = camara.clone();

  const prof = new THREE.DepthTexture(ancho, alto);
  prof.type = THREE.UnsignedIntType;
  const rtEscena = new THREE.WebGLRenderTarget(ancho, alto, {
    type: THREE.HalfFloatType, samples: muestras, depthTexture: prof,
  });
  const q1 = [ancho >> 2, alto >> 2];
  const q2 = [ancho >> 3, alto >> 3];
  const opt = { type: THREE.HalfFloatType, depthBuffer: false };
  const rtB1a = new THREE.WebGLRenderTarget(q1[0], q1[1], opt);
  const rtB1b = new THREE.WebGLRenderTarget(q1[0], q1[1], opt);
  const rtB2a = new THREE.WebGLRenderTarget(q2[0], q2[1], opt);
  const rtB2b = new THREE.WebGLRenderTarget(q2[0], q2[1], opt);
  const rtDa = new THREE.WebGLRenderTarget(q1[0], q1[1], opt);
  const rtDb = new THREE.WebGLRenderTarget(q1[0], q1[1], opt);

  const matBrillo = new THREE.ShaderMaterial({
    uniforms: { tFuente: { value: null }, umbral: { value: 1.2 } },
    vertexShader: VERT_PANTALLA, fragmentShader: FRAG_BRILLO, depthTest: false, depthWrite: false,
  });
  const matBlur = new THREE.ShaderMaterial({
    uniforms: { tFuente: { value: null }, paso: { value: new THREE.Vector2() } },
    vertexShader: VERT_PANTALLA, fragmentShader: FRAG_BLUR, depthTest: false, depthWrite: false,
  });
  const revelado = {
    tEscena: { value: rtEscena.texture }, tProf: { value: prof },
    tBrillo1: { value: rtB1a.texture }, tBrillo2: { value: rtB2a.texture },
    invVP: { value: new THREE.Matrix4() }, prevVP: { value: new THREE.Matrix4() },
    obturador: { value: 0.3 }, exposicion: { value: 1.0 }, saturacion: { value: 1.18 },
    contraste: { value: 1.06 }, brillo: { value: 0.55 }, vineta: { value: 0.22 },
    grano: { value: 0.022 }, cuadro: { value: 0 },
    tDesenfoque: { value: rtDa.texture }, cerca: { value: 0.1 }, lejos: { value: 2000 }, focoDist: { value: 10 }, dof: { value: 0 },
    tonoSombras: { value: new THREE.Color("#c4b6ec") }, tonoLuces: { value: new THREE.Color("#fff0dc") },
    res: { value: new THREE.Vector2(ancho, alto) },
  };
  const matFinal = new THREE.ShaderMaterial({
    uniforms: revelado, vertexShader: VERT_PANTALLA, fragmentShader: FRAG_FINAL,
    depthTest: false, depthWrite: false,
  });
  const sBrillo = pasada(matBrillo);
  const sBlur = pasada(matBlur);
  const sFinal = pasada(matFinal);
  const camPost = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  function blur(desde, a, b, w, h, veces) {
    let src = desde;
    for (let i = 0; i < veces; i++) {
      matBlur.uniforms.tFuente.value = src.texture;
      matBlur.uniforms.paso.value.set(1 / w, 0);
      renderer.setRenderTarget(b);
      renderer.render(sBlur, camPost);
      matBlur.uniforms.tFuente.value = b.texture;
      matBlur.uniforms.paso.value.set(0, 1 / h);
      renderer.setRenderTarget(a);
      renderer.render(sBlur, camPost);
      src = a;
    }
  }

  // Pone una cámara de Three en el estado {pos, mira, fov, giro}.
  function ponerCamara(cam, e) {
    cam.position.copy(e.pos);
    cam.up.set(Math.sin(e.giro || 0), Math.cos(e.giro || 0), 0);
    cam.lookAt(e.mira);
    cam.fov = e.fov;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
  }

  // Dibuja un cuadro. `camaraEn(t)` es la función pura de la cámara; con ella sale el desenfoque.
  function dibujar(t, camaraEn) {
    const ahora = camaraEn(t);
    // foco: a dónde mira la cámara; el desenfoque de fondo solo entra en planos cortos
    const foco = ahora.focoDist ?? ahora.pos.distanceTo(ahora.mira);
    revelado.focoDist.value = foco;
    revelado.dof.value = ahora.dof ?? Math.min(1, Math.max(0, (9 - foco) / 5));
    ponerCamara(camara, ahora);
    const antes = camaraEn(Math.max(0, t - 1 / fps));
    // si en ese instante hubo un corte, no se desenfoca a través del corte
    const corte = antes.toma !== ahora.toma;
    ponerCamara(camFantasma, corte ? ahora : antes);

    renderer.setRenderTarget(rtEscena);
    renderer.clear();
    renderer.render(escena, camara);

    matBrillo.uniforms.tFuente.value = rtEscena.texture;
    renderer.setRenderTarget(rtB1a);
    renderer.render(sBrillo, camPost);
    blur(rtB1a, rtB1a, rtB1b, q1[0], q1[1], 2);
    matBlur.uniforms.tFuente.value = rtB1a.texture;
    matBlur.uniforms.paso.value.set(0, 0);
    renderer.setRenderTarget(rtB2a);
    renderer.render(sBlur, camPost);
    blur(rtB2a, rtB2a, rtB2b, q2[0], q2[1], 3);
    if (revelado.dof.value > 0.001) {
      matBlur.uniforms.tFuente.value = rtEscena.texture;
      matBlur.uniforms.paso.value.set(0, 0);
      renderer.setRenderTarget(rtDa);
      renderer.render(sBlur, camPost);
      blur(rtDa, rtDa, rtDb, q1[0], q1[1], 2);
    }

    revelado.invVP.value.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse).invert();
    revelado.prevVP.value.multiplyMatrices(camFantasma.projectionMatrix, camFantasma.matrixWorldInverse);
    revelado.cuadro.value = Math.round(t * fps);
    revelado.cerca.value = camara.near;
    revelado.lejos.value = camara.far;
    renderer.setRenderTarget(null);
    renderer.render(sFinal, camPost);
  }

  return { renderer, escena, camara, dibujar, revelado, ancho, alto, fps };
}

// ---------- motor liviano (estilo 2, manual/animacion.md) ----------
// Sin sombras reales, sin revelado (brillo, desenfoques, desenfoque de movimiento) y pensado para
// materiales planos (MeshBasicMaterial con el color ya pintado). Dibuja directo al canvas.
// El look (viñeta, grano) va en CSS encima del canvas: no cuesta nada al render 3D.

// Escala de render según el modo: la raíz de la composición dice su tamaño (data-width). En el borrador
// (herramientas/render.mjs) vale 540 y todo está maquetado en 1080: dibujamos el 3D a la mitad.
export function escalaDeRender(anchoDiseno = 1080) {
  const raiz = document.querySelector("[data-composition-id]");
  const w = Number(raiz?.dataset.width) || anchoDiseno;
  const pedido = parseFloat(new URLSearchParams(location.search).get("escala"));
  return Number.isFinite(pedido) ? pedido : Math.min(1, w / anchoDiseno);
}

export function crearMotorLiviano({ canvas, ancho = 1080, alto = 1920, fps = 30, escala = escalaDeRender(ancho), fondo = "#000000" }) {
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance", alpha: false,
  });
  renderer.setPixelRatio(1);
  // el buffer va a la escala del modo; el canvas sigue ocupando 1080x1920 en el maquetado
  renderer.setSize(Math.round(ancho * escala), Math.round(alto * escala), false);
  renderer.shadowMap.enabled = false;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(fondo);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(45, ancho / alto, 0.1, 2000);

  function ponerCamara(cam, e) {
    cam.position.copy(e.pos);
    cam.up.set(Math.sin(e.giro || 0), Math.cos(e.giro || 0), 0);
    cam.lookAt(e.mira);
    cam.fov = e.fov;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
  }

  // Dibuja un cuadro con la cámara en el estado {pos, mira, fov, giro}.
  function dibujar(t, camaraEn) {
    ponerCamara(camara, camaraEn(t));
    renderer.setRenderTarget(null);
    renderer.render(escena, camara);
  }

  // De un punto del mundo a píxeles del maquetado (1080x1920), para pegarle efectos 2D encima.
  const _p = new THREE.Vector3();
  function aPantalla(v, cam = camara) {
    _p.copy(v).project(cam);
    return { x: (_p.x * 0.5 + 0.5) * ancho, y: (0.5 - _p.y * 0.5) * alto, delante: _p.z < 1 };
  }

  return { renderer, escena, camara, dibujar, ponerCamara, aPantalla, ancho, alto, fps, escala };
}

// Conecta una escena con HyperFrames. `construir` es async y devuelve `dibujarEn(t)`.
export function montar(clave, construir) {
  window.__hf = window.__hf || {};
  window.__hf.buildReady = window.__hf.buildReady || {};
  let dibujarEn = null;
  // fuera de HyperFrames (navegador común) se puede pedir un instante con ?t=4.4
  const pedido = parseFloat(new URLSearchParams(location.search).get("t"));
  let pendiente = Number.isFinite(pedido) ? pedido : 0;
  window.addEventListener("hf-seek", (e) => {
    pendiente = e.detail.time;
    if (dibujarEn) dibujarEn(pendiente);
  });
  window.__hf.buildReady[clave] = (async () => {
    dibujarEn = await construir();
    window.__motorDibujar = dibujarEn; // para revisar a mano desde la consola
    dibujarEn(pendiente);
  })();
  return window.__hf.buildReady[clave];
}
