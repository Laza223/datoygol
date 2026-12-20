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
