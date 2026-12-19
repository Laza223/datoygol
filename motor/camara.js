// CÁMARA: recorridos suaves guiados por el tiempo.
// Una "toma" es un tramo sin corte; adentro, la cámara pasa por claves (posición, a dónde mira,
// lente) con una curva suave que respeta los tiempos de cada clave. Entre tomas hay corte seco.
//
//   const rec = crearRecorrido([
//     { id: "general", desde: 0, hasta: 4, temblor: 0.04, claves: [
//       { t: 0, pos: [0, 30, 60], mira: [0, 0, 0], fov: 40 },
//       { t: 4, pos: [-30, 2, 10], mira: [-48, 1, 0], fov: 50 },
//     ]},
//   ]);
//   const estado = rec.en(t);              // { pos, mira, fov, giro, toma }
//   rec.verificar(obstaculos)              // lista de cuadros donde la cámara toca algo

import * as THREE from "three";
import { ruido1 } from "./azar.js";

// Catmull-Rom no uniforme (los nudos son los tiempos de las claves): curva C1 que pasa por cada clave.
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
    // tangentes de Catmull-Rom con nudos no uniformes
    const m1 = ((p2[k] - p0[k]) / (t2 - t0)) * (t2 - t1);
    const m2 = ((p3[k] - p1[k]) / (t3 - t1)) * (t2 - t1);
    const u = (t - t1) / (t2 - t1);
    const u2 = u * u, u3 = u2 * u;
    out.push((2 * u3 - 3 * u2 + 1) * p1[k] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[k] + (u3 - u2) * m2);
  }
  return out;
}

export const curvas = {
  lineal: (u) => u,
  suave: (u) => u * u * (3 - 2 * u),
  entra: (u) => u * u * u,
  sale: (u) => 1 - Math.pow(1 - u, 3),
  // arranca rápido y frena largo (llegada de la cámara a un objeto)
  llega: (u) => 1 - Math.pow(1 - u, 4),
};

export function crearRecorrido(tomas) {
  const lista = tomas.map((tm) => {
    const ts = tm.claves.map((c) => c.t);
    return {
      ...tm,
      ts,
      pos: tm.claves.map((c) => c.pos),
      mira: tm.claves.map((c) => c.mira),
      fov: tm.claves.map((c) => [c.fov ?? 45]),
      giro: tm.claves.map((c) => [c.giro ?? 0]),
    };
  });

  function tomaEn(t) {
    let elegida = lista[0];
    for (const tm of lista) if (t >= tm.desde) elegida = tm;
    return elegida;
  }

  function en(t) {
    const tm = tomaEn(t);
    // deformación del tiempo dentro de la toma (por defecto lineal: la cámara nunca se frena del todo)
    const ease = curvas[tm.curva || "lineal"];
    const u = Math.min(1, Math.max(0, (t - tm.desde) / (tm.hasta - tm.desde)));
    const tt = tm.desde + ease(u) * (tm.hasta - tm.desde);
    const k = tm.ts[0] + ((tt - tm.desde) / (tm.hasta - tm.desde)) * (tm.ts[tm.ts.length - 1] - tm.ts[0]);
    const p = catmull(tm.ts, tm.pos, k);
    const m = catmull(tm.ts, tm.mira, k);
    const fov = catmull(tm.ts, tm.fov, k)[0];
    const giro = catmull(tm.ts, tm.giro, k)[0];
    const a = tm.temblor || 0;
    if (a) {
      // cámara en mano: ruido lento y suave, el mismo en cada render
      p[0] += ruido1(t * 0.9, 1) * a; p[1] += ruido1(t * 0.8, 2) * a; p[2] += ruido1(t * 0.7, 3) * a;
      m[0] += ruido1(t * 0.6, 4) * a * 0.6; m[1] += ruido1(t * 0.65, 5) * a * 0.6;
    }
    return {
      pos: new THREE.Vector3(p[0], p[1], p[2]),
      mira: new THREE.Vector3(m[0], m[1], m[2]),
      fov, giro, toma: tm.id, dof: tm.dof,
    };
  }

  // Revisa cuadro por cuadro (al doble de fps) que la cámara no entre en ningún obstáculo.
  // obstaculos: [{ nombre, caja: THREE.Box3 }]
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

  return { en, verificar, tomas: lista };
}
