// Engancha funciones de dibujo al tiempo de HyperFrames.
//
//   alCuadro(tl, (t) => { marioneta.actualizar(t); }, duracion);
//
// HyperFrames busca cada cuadro moviendo la línea de tiempo pausada; el onUpdate de la línea corre
// en cada búsqueda (probado con hyperframes 0.10.46) y el evento "hf-seek" llega después, con los
// valores de GSAP ya puestos. Usamos los dos: dibujar es idempotente, así que repetir no cambia nada.
// `duracion` estira la línea de tiempo hasta el final del video: si la línea fuera más corta,
// tl.time() quedaría clavado al final y los personajes se congelarían.

export function alCuadro(tl, fn, duracion) {
  if (!tl.__alCuadro) {
    const lista = (tl.__alCuadro = []);
    const correr = () => {
      const t = tl.time();
      for (const f of lista) f(t);
    };
    tl.eventCallback("onUpdate", correr);
    window.addEventListener("hf-seek", correr);
  }
  if (duracion) tl.to({}, { duration: duracion }, 0);
  tl.__alCuadro.push(fn);
  fn(tl.time());
}

// Una pista de claves para animar un valor desde `t` sin GSAP (útil para poses que cambian por toma):
//   pista(t, [[0, 10], [1.2, 40], [1.5, 0, "salto"]])
// Antes de la primera clave vale la primera; después de la última, la última. Entre dos claves pasa
// con una curva suave (seno); con "lineal" en línea recta; con "salto" cambia de golpe al llegar a la
// clave (para los cortes); con "out" frena al llegar; con "back" se pasa un poco y vuelve.
export function pista(t, claves) {
  if (t <= claves[0][0]) return claves[0][1];
  for (let i = 1; i < claves.length; i++) {
    const [t1, v1, modo] = claves[i];
    if (t < t1) {
      const [t0, v0] = claves[i - 1];
      if (modo === "salto") return v0;
      const u = (t - t0) / (t1 - t0);
      const k = modo === "lineal" ? u
        : modo === "out" ? 1 - (1 - u) ** 3
        : modo === "back" ? 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2
        : 0.5 - 0.5 * Math.cos(Math.PI * u);
      return v0 + (v1 - v0) * k;
    }
  }
  return claves[claves.length - 1][1];
}

// Aplica varias pistas a un objeto (una pose): animar(m.pose, t, { x: [[0, 300], [2, 500]], cuerpo: [...] }).
export function animar(obj, t, pistas) {
  for (const k in pistas) obj[k] = pista(t, pistas[k]);
}
