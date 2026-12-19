// CÁMARA: se mueve como la mueve un camarógrafo de verdad.
//
// Una "toma" es un tramo sin corte. Adentro hay UN movimiento, con peso:
//   - arranca suave, viaja parejo y frena suave (nunca un tirón ni un cambio de dirección);
//   - el lente no cambia dentro de la toma (nada de zoom que se mete): para ver algo de cerca, se corta;
//   - flota apenas, como un steadicam (centímetros, lento), no tiembla.
// Si hay que llegar a otro lado lejos, se corta: no se vuela.
//
// Movimientos (campo `mov`):
//   "fija"    : no se mueve (solo flota).
//   "dolly"   : de `desdePos` a `hastaPos` en línea recta (riel). La mirada va de `desdeMira` a `hastaMira`.
//   "grua"    : como dolly, pero el camino es una curva suave que pasa cerca de `via` (sube y se abre).
//   "paneo"   : la cámara queda en su lugar y gira la mirada de `desdeMira` a `hastaMira`.
//   "sigue"   : acompaña a algo que se mueve (función `sujeto(t)`): la cámara va con un poco de atraso,
//               como un operador que reacciona (no pegada al sujeto). `offset` = dónde va la cámara
//               respecto del sujeto y `miraOffset` = a qué parte del sujeto mira.
//
//   const rec = crearRecorrido([
//     { id: "general", desde: 0, hasta: 2, mov: "dolly", fov: 40,
//       desdePos: [0, 20, 40], hastaPos: [0, 18, 36], desdeMira: [-60, 8, 0], hastaMira: [-60, 8, 0] },
//   ]);
//   rec.en(t)                 // { pos, mira, fov, giro, toma, dof }
//   rec.verificar(obstaculos) // cuadros donde la cámara entra en algo
//   rec.fisica()              // velocidad, aceleración y giro máximos de cada toma (para revisar que sea "humana")
//
// Las tomas viejas con `claves` siguen andando (curva por claves), pero no se recomiendan.

import * as THREE from "three";
import { ruido1 } from "./azar.js";

// ---------- límites de un camarógrafo (medidos en Ricks Clips, ver pruebas/escena-01/NOTAS.md, ronda 4) ----------
// Se miden relativos a la distancia a lo que se mira: 1 m/s cerca de una cara es mucho; lejos de un estadio, nada.
export const LIMITES = {
  velocidad: 0.25, // la cámara recorre como mucho 1/4 de la distancia al sujeto por segundo
  aceleracion: 0.6, // cambio de esa velocidad por segundo (arranques y frenadas suaves)
  giro: 30, // grados por segundo que gira la mirada
  encuadre: 0.25, // cuánto cambia el tamaño del sujeto en una toma (0.25 ≈ 28 %): más que eso es "zoom que se mete"
  revela: 0.4, // en una toma marcada `revela` (la cámara se aleja para mostrar el lugar) se permite un poco más
};

// Perfil de velocidad "con peso": la velocidad sube con forma de S, se mantiene y baja con forma de S.
// `a` y `f` = fracción de la toma que tarda en arrancar y en frenar. Si a = 0, la toma ya entra en movimiento
// (se cortó "en marcha"); si f = 0, sale en movimiento (corta antes de frenar).
export function perfil(u, a = 0.35, f = 0.35) {
  u = Math.min(1, Math.max(0, u));
  // área de la curva de velocidad sin normalizar: arranque y frenado valen la mitad de su duración
  const area = 1 - a / 2 - f / 2;
  let s;
  if (a > 0 && u < a) s = u / 2 - (a / (2 * Math.PI)) * Math.sin((Math.PI * u) / a);
  else if (f > 0 && u > 1 - f) {
    const r = 1 - u;
    s = area - (r / 2 - (f / (2 * Math.PI)) * Math.sin((Math.PI * r) / f));
  } else s = a / 2 + (u - a);
  return s / area;
}

// Curva cuadrática que pasa por el medio cerca de `via` (no por encima: suaviza).
function bezier(p0, c, p1, u) {
  const v = 1 - u;
  return p0.map((x, k) => v * v * x + 2 * u * v * c[k] + u * u * p1[k]);
}

// Tabla para recorrer la curva a velocidad pareja (si no, la curva acelera sola en las puntas).
function tablaLargo(p0, c, p1, n = 64) {
  const largos = [0];
  let prev = p0;
  for (let i = 1; i <= n; i++) {
    const q = bezier(p0, c, p1, i / n);
    largos.push(largos[i - 1] + Math.hypot(q[0] - prev[0], q[1] - prev[1], q[2] - prev[2]));
    prev = q;
  }
  const total = largos[n] || 1;
  return (s) => {
    const objetivo = s * total;
    let i = 1;
    while (i < n && largos[i] < objetivo) i++;
    const tramo = largos[i] - largos[i - 1] || 1;
    return (i - 1 + (objetivo - largos[i - 1]) / tramo) / n;
  };
}

const mezclar = (a, b, s) => a.map((x, k) => x + (b[k] - x) * s);

// Catmull-Rom no uniforme (solo para las tomas viejas con `claves`).
function catmull(ts, vals, t) {
  const n = ts.length;
  if (n === 1) return vals[0].slice();
  if (t <= ts[0]) return vals[0].slice();
  if (t >= ts[n - 1]) return vals[n - 1].slice();
  let i = 0;
  while (i < n - 2 && t > ts[i + 1]) i++;
  const t1 = ts[i], t2 = ts[i + 1];
  const p1 = vals[i], p2 = vals[i + 1];
  const t0 = i > 0 ? ts[i - 1] : t1 - (t2 - t1);
  const p0 = i > 0 ? vals[i - 1] : p1.map((v, k) => 2 * v - p2[k]);
  const t3 = i < n - 2 ? ts[i + 2] : t2 + (t2 - t1);
  const p3 = i < n - 2 ? vals[i + 2] : p2.map((v, k) => 2 * v - p1[k]);
  const out = [];
  for (let k = 0; k < p1.length; k++) {
    const m1 = ((p2[k] - p0[k]) / (t2 - t0)) * (t2 - t1);
    const m2 = ((p3[k] - p1[k]) / (t3 - t1)) * (t2 - t1);
    const u = (t - t1) / (t2 - t1);
    const u2 = u * u, u3 = u2 * u;
    out.push((2 * u3 - 3 * u2 + 1) * p1[k] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[k] + (u3 - u2) * m2);
  }
  return out;
}

// El operador que sigue a alguien: un resorte críticamente amortiguado (llega sin pasarse).
// Se simula desde el arranque de la toma, así el mismo t da siempre lo mismo.
function seguirAmortiguado(fn, desde, t, tau) {
  const paso = 1 / 120;
  let x = fn(desde).slice();
  let v = [0, 0, 0];
  const w = 2 / Math.max(tau, 0.01);
  for (let s = desde + paso; s <= t + 1e-9; s += paso) {
    const obj = fn(s);
    for (let k = 0; k < 3; k++) {
      const acc = w * w * (obj[k] - x[k]) - 2 * w * v[k];
      v[k] += acc * paso;
      x[k] += v[k] * paso;
    }
  }
  return x;
}

const arr = (v) => (v && v.isVector3 ? [v.x, v.y, v.z] : v);

export function crearRecorrido(tomas) {
  const lista = tomas.map((tm) => {
    const r = { ...tm };
    if (tm.claves) {
      r.ts = tm.claves.map((c) => c.t);
      r.cPos = tm.claves.map((c) => c.pos);
      r.cMira = tm.claves.map((c) => c.mira);
      r.cFov = tm.claves.map((c) => [c.fov ?? 45]);
      r.cGiro = tm.claves.map((c) => [c.giro ?? 0]);
    }
    if (tm.mov === "grua" && tm.via) r.largo = tablaLargo(tm.desdePos, tm.via, tm.hastaPos);
    return r;
  });

  function tomaEn(t) {
    let elegida = lista[0];
    for (const tm of lista) if (t >= tm.desde) elegida = tm;
    return elegida;
  }

  function base(tm, t) {
    const dur = tm.hasta - tm.desde;
    const u = (t - tm.desde) / dur;
    if (tm.claves) {
      const k = tm.ts[0] + Math.min(1, Math.max(0, u)) * (tm.ts[tm.ts.length - 1] - tm.ts[0]);
      return { p: catmull(tm.ts, tm.cPos, k), m: catmull(tm.ts, tm.cMira, k), fov: catmull(tm.ts, tm.cFov, k)[0], giro: catmull(tm.ts, tm.cGiro, k)[0] };
    }
    const s = perfil(u, tm.arranca ?? 0.35, tm.frena ?? 0.35);
    const fov = tm.fov ?? 45;
    const giro = tm.giro ?? 0;
    switch (tm.mov) {
      case "dolly":
        return { p: mezclar(tm.desdePos, tm.hastaPos, s), m: mezclar(tm.desdeMira, tm.hastaMira ?? tm.desdeMira, s), fov, giro };
      case "grua": {
        const w = tm.largo ? tm.largo(s) : s;
        return { p: bezier(tm.desdePos, tm.via, tm.hastaPos, w), m: mezclar(tm.desdeMira, tm.hastaMira ?? tm.desdeMira, s), fov, giro };
      }
      case "paneo":
        return { p: tm.desdePos.slice(), m: mezclar(tm.desdeMira, tm.hastaMira, s), fov, giro };
      case "sigue": {
        const tau = tm.atraso ?? 0.35;
        const off = tm.offset ?? [0, 1.6, 5];
        const mo = tm.miraOffset ?? [0, 1.2, 0];
        const suj = (x) => arr(tm.sujeto(x));
        const p = seguirAmortiguado((x) => { const q = suj(x); return [q[0] + off[0], q[1] + off[1], q[2] + off[2]]; }, tm.desde, t, tau * 1.6);
        const m = seguirAmortiguado((x) => { const q = suj(x); return [q[0] + mo[0], q[1] + mo[1], q[2] + mo[2]]; }, tm.desde, t, tau);
        return { p, m, fov, giro };
      }
      default: // "fija"
        return { p: tm.desdePos.slice(), m: tm.desdeMira.slice(), fov, giro };
    }
  }

  function en(t) {
    const tm = tomaEn(t);
    const { p, m, fov, giro } = base(tm, t);
    // flota como un steadicam: pocos centímetros, lento, el mismo en cada render
    const a = tm.flota ?? tm.temblor ?? 0.02;
    if (a) {
      p[0] += ruido1(t * 0.31, 1) * a; p[1] += ruido1(t * 0.27, 2) * a * 0.7; p[2] += ruido1(t * 0.23, 3) * a;
      m[0] += ruido1(t * 0.19, 4) * a * 0.5; m[1] += ruido1(t * 0.17, 5) * a * 0.35;
    }
    return {
      pos: new THREE.Vector3(p[0], p[1], p[2]),
      mira: new THREE.Vector3(m[0], m[1], m[2]),
      fov, giro, toma: tm.id, dof: tm.dof,
    };
  }

  // Revisa cuadro por cuadro (al doble de fps) que la cámara no entre en ningún obstáculo.
  function verificar(obstaculos, { fps = 30, margen = 0.3 } = {}) {
    const fin = lista[lista.length - 1].hasta;
    const problemas = [];
    const caja = new THREE.Box3();
    for (let f = 0; f <= fin * fps * 2; f++) {
      const t = f / (fps * 2);
      const e = en(t);
      for (const o of obstaculos) {
        caja.copy(o.caja).expandByScalar(margen);
        if (caja.containsPoint(e.pos)) {
          problemas.push({ t: +t.toFixed(3), toma: e.toma, obstaculo: o.nombre });
          break;
        }
      }
    }
    return problemas;
  }

  // Mide cada toma: velocidad y aceleración (relativas a la distancia), giro de la mirada y cuánto
  // cambia el encuadre. Marca con ok:false lo que pasa los LIMITES.
  function fisica({ fps = 60 } = {}) {
    const dt = 1 / fps;
    return lista.map((tm) => {
      let vMax = 0, aMax = 0, gMax = 0, vPrev = null;
      const dir = (e) => e.mira.clone().sub(e.pos).normalize();
      for (let t = tm.desde + dt; t < tm.hasta - dt; t += dt) {
        const e0 = en(t - dt), e1 = en(t);
        const v = e1.pos.distanceTo(e0.pos) / dt / Math.max(0.5, e1.pos.distanceTo(e1.mira));
        vMax = Math.max(vMax, v);
        if (vPrev !== null) aMax = Math.max(aMax, Math.abs(v - vPrev) / dt);
        vPrev = v;
        gMax = Math.max(gMax, THREE.MathUtils.radToDeg(dir(e0).angleTo(dir(e1))) / dt);
      }
      const a = en(tm.desde), b = en(tm.hasta - 1e-4);
      const encuadre = Math.abs(Math.log(a.pos.distanceTo(a.mira) / b.pos.distanceTo(b.mira)) + Math.log(Math.tan(THREE.MathUtils.degToRad(a.fov) / 2) / Math.tan(THREE.MathUtils.degToRad(b.fov) / 2)));
      const r = { toma: tm.id, dura: +(tm.hasta - tm.desde).toFixed(2), vel: +vMax.toFixed(3), acel: +aMax.toFixed(2), giro: +gMax.toFixed(1), encuadre: +encuadre.toFixed(3) };
      r.ok = vMax <= LIMITES.velocidad && aMax <= LIMITES.aceleracion && gMax <= LIMITES.giro && encuadre <= (tm.revela ? LIMITES.revela : LIMITES.encuadre);
      return r;
    });
  }

  return { en, verificar, fisica, tomas: lista };
}

// A qué distancia poner la cámara para que algo de `alto` metros ocupe `fraccion` del alto del cuadro.
// Ej.: plano medio de un personaje de 1,8 m (de la cintura para arriba ≈ 1 m) al 60 %: distanciaPara(1, 0.6, 40).
export function distanciaPara(alto, fraccion, fov) {
  return alto / (fraccion * 2 * Math.tan(THREE.MathUtils.degToRad(fov) / 2));
}
