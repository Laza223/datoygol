// Azar con semilla: el mismo número de semilla da siempre la misma secuencia.
// Nada del motor usa Math.random(): así el mismo cuadro sale siempre igual.

export function semilla(n) {
  let a = n >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Número fijo en [0, 1) para un índice (y una sal opcional).
export function hash(i, sal = 0) {
  let h = (Math.imul(i | 0, 374761393) + Math.imul(sal | 0, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Ruido suave 1D (para temblor de cámara, viento, respiración).
export function ruido1(x, sal = 0) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  const a = hash(i, sal) * 2 - 1;
  const b = hash(i + 1, sal) * 2 - 1;
  return a + (b - a) * u;
}

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mezcla = (a, b, k) => a + (b - a) * k;
export const suave = (a, b, x) => {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
};
