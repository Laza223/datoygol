// Subtítulos del estilo 3 (manual/animacion.md, sección 7; medidos en el desarme, sección 4).
//
//   import { crearSubtitulos } from "./motor/estilo3/subtitulos.js";
//   const subs = crearSubtitulos(document.getElementById("subs"), tiempos.frases);
//   alCuadro(tl, (t) => subs.actualizar(t), duracion);
//
// - Arriba: línea 1 centrada en y ≈ 370 y línea 2 en ≈ 440, ancho máximo 900, centrado.
// - Letra redondeada gruesa (Baloo 2 ExtraBold; FUENTE, abajo), 62 px, espaciado +3 %, crema #F8F4E6 con sombra suave
//   (4 px, desenfoque 6 px, negro al 45 %), sin borde duro. Detrás, un velo azul oscuro que baja desde arriba.
// - Letra por letra: cada letra sube ~25 px, entra girada ±12°, al 60 % y transparente, y se acomoda en
//   4 cuadros con back.out; 1 cuadro entre letras. La palabra empieza cuando se dice.
// - Karaoke: la palabra que se dice va amarilla #FFD21A y 8 % más grande; cuando arranca la siguiente
//   vuelve en 3 cuadros. La última del bloque queda amarilla en la pausa.
// - Maquetado fijo: cada palabra ya ocupa su lugar final (las que no llegaron son invisibles).
// - Bloques cortados en . ? ! : … ; si un bloque no entra en 2 líneas se parte en el corte más natural.
// - Salida: el bloque se apaga en 4 cuadros cuando arranca el siguiente.
// `contenedor` es un div de 1080×1920 (posición absoluta) encima de la escena.

import { clamp, hash } from "../azar.js";

// Baloo 2 (redondeada, OFL; permiso de Lazar el 2026-12-20, ver fuentes/CREDITOS.md). La carga cada
// index.html con @font-face desde su copia del motor (motor/estilo3/fuentes/Baloo2-*.woff2: 800 y 700).
// Si alguna vez se ve una letra distinta en los subtítulos, la @font-face no cargó.
export const FUENTE = '"Baloo 2", sans-serif';
export const PESO = 800; // ExtraBold; los textos chicos de los gráficos van en 700
const FPS = 30;
const CREMA = [248, 244, 230], AMARILLO = [255, 210, 26];
const CARACTERES_POR_LINEA = 21; // a 62 px de Baloo 2 entran ~21 caracteres en 900 px
const CORTE = /[.?!:…]$/;
// lo que el subtítulo puede sacar cuando el bloque no entra (manual, sección 7: "puede resumir la voz").
// Solo muletillas de verdad: los artículos y los conectores se quedan, porque sacarlos rompe la frase
// ("arriba de Sudamericana"). Y nunca se toca nada adentro de una cita entre comillas.
const MULETILLAS = new Set(["dale", "eh", "bueno"]);
const ABRE_CITA = /^["“«]/, CIERRA_CITA = /["”»][.,;:!?…]*$/;
const sacables = (ws) => {
  let enCita = false;
  return ws.filter((w) => {
    if (ABRE_CITA.test(w.texto)) enCita = true;
    const fuera = !enCita;
    if (CIERRA_CITA.test(w.texto)) enCita = false;
    return !(fuera && MULETILLAS.has(w.texto.toLowerCase().replace(/[.,;:!?…]+$/, "")));
  });
};

const css = (e, estilos) => Object.assign(e.style, estilos);
const div = (padre, estilos, texto) => {
  const e = document.createElement("div");
  css(e, estilos);
  if (texto != null) e.textContent = texto;
  padre.appendChild(e);
  return e;
};
const backOut = (p, s = 1.70158) => 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2;
const color = (k) => `rgb(${CREMA.map((c, i) => Math.round(c + (AMARILLO[i] - c) * k)).join(",")})`;

// Parte la lista de palabras en bloques: por puntuación y, si no entra en 2 líneas, en el corte más natural
// (después de una coma, o a la mitad).
export function armarBloques(palabras) {
  const bloques = [];
  let actual = [];
  const largo = (ws) => ws.reduce((s, w) => s + w.texto.length + 1, -1);
  for (const w of palabras) {
    actual.push(w);
    if (CORTE.test(w.texto) || w.texto.endsWith("...")) { bloques.push(actual); actual = []; }
  }
  if (actual.length) bloques.push(actual);
  const salida = [];
  for (const b0 of bloques) {
    // si no entra en 2 líneas, primero se sacan las muletillas (los datos y los nombres quedan)
    const sinMuletillas = sacables(b0);
    const b = largo(b0) > CARACTERES_POR_LINEA * 2 - 2 && sinMuletillas.length ? sinMuletillas : b0;
    const pila = [b];
    while (pila.length) {
      const x = pila.shift();
      if (largo(x) <= CARACTERES_POR_LINEA * 2 - 2 || x.length < 2) { salida.push(x); continue; }
      // corte: la coma más cerca de la mitad; si no hay, la mitad
      let mejor = Math.floor(x.length / 2), puntaje = Infinity;
      for (let i = 1; i < x.length; i++) {
        const coma = /,$/.test(x[i - 1].texto) ? 0 : 6;
        const p = Math.abs(largo(x.slice(0, i)) - largo(x.slice(i))) + coma;
        if (p < puntaje) { puntaje = p; mejor = i; }
      }
      pila.unshift(x.slice(mejor));
      pila.unshift(x.slice(0, mejor));
    }
  }
  // en cada bloque: 1 o 2 líneas parejas (la de arriba puede ser un poco más larga)
  return salida.map((ws) => {
    if (largo(ws) <= CARACTERES_POR_LINEA) return [ws];
    let mejor = 1, puntaje = Infinity;
    for (let i = 1; i < ws.length; i++) {
      const a = largo(ws.slice(0, i)), b = largo(ws.slice(i));
      const p = Math.abs(a - b) + (a < b ? 2 : 0) + (Math.max(a, b) > CARACTERES_POR_LINEA ? 40 : 0);
      if (p < puntaje) { puntaje = p; mejor = i; }
    }
    return [ws.slice(0, mejor), ws.slice(mejor)];
  });
}

export function crearSubtitulos(contenedor, frases, op = {}) {
  const { y1 = 370, y2 = 440, ancho = 900, tam = 62, velo = true } = op;
  const palabras = frases.flatMap((f) => f.palabras);
  css(contenedor, { pointerEvents: "none" });
  if (velo) div(contenedor, { position: "absolute", left: 0, top: 0, width: "1080px", height: "600px", background: "linear-gradient(to bottom, rgba(10,18,52,0.35), rgba(10,18,52,0))" });

  const bloques = armarBloques(palabras).map((lineas, b) => {
    const caja = div(contenedor, { position: "absolute", left: 0, top: 0, width: "1080px", height: "600px", display: "none" });
    const ws = [];
    lineas.forEach((linea, li) => {
      const fila = div(caja, {
        position: "absolute", left: `${(1080 - ancho) / 2}px`, width: `${ancho}px`, top: `${(li === 0 && lineas.length === 1 ? y1 : [y1, y2][li]) - tam * 0.62}px`,
        textAlign: "center", whiteSpace: "nowrap", fontFamily: FUENTE, fontWeight: PESO, fontSize: `${tam}px`, lineHeight: `${tam * 1.24}px`,
        letterSpacing: "0.03em", color: color(0), textShadow: "0 4px 6px rgba(0,0,0,0.45)",
      });
      linea.forEach((w, wi) => {
        const pal = div(fila, { display: "inline-block", transformOrigin: "50% 75%", marginRight: wi < linea.length - 1 ? "0.38em" : 0 });
        const letras = [...w.texto].map((ch, i) => {
          const s = div(pal, { display: "inline-block", opacity: 0, transformOrigin: "50% 80%" }, ch);
          return { s, giro: (hash(i + ws.length * 31, b + 7) < 0.5 ? -1 : 1) * (9 + 4 * hash(i, b + 11)) };
        });
        // 1 cuadro entre letras; si la palabra es muy larga para su duración, se aprieta (nunca menos de medio cuadro)
        const dur = Math.max(0.1, w.hasta - w.desde);
        const paso = Math.max(0.5 / FPS, Math.min(1 / FPS, (dur * 0.9) / Math.max(1, letras.length)));
        ws.push({ ...w, pal, letras, paso, previo: "" });
      });
    });
    return { caja, ws, desde: ws[0].desde };
  });
  // el bloque viejo se apaga en 4 cuadros y termina, como mucho, 1 cuadro después de la primera letra nueva:
  // dos bloques mezclados en el mismo lugar no se leen
  bloques.forEach((b, i) => { b.hasta = bloques[i + 1] ? bloques[i + 1].desde - 3 / FPS : Infinity; });

  function actualizar(t) {
    for (let bi = 0; bi < bloques.length; bi++) {
      const B = bloques[bi];
      const sale = 1 - clamp((t - B.hasta) / (4 / FPS));
      if (t < B.desde || sale <= 0) { if (B.caja.style.display !== "none") B.caja.style.display = "none"; continue; }
      B.caja.style.display = "";
      B.caja.style.opacity = sale.toFixed(3);
      // palabra que se está diciendo
      let activa = -1;
      for (let i = 0; i < B.ws.length; i++) if (t >= B.ws[i].desde) activa = i;
      B.ws.forEach((w, i) => {
        // karaoke: amarilla mientras se dice; vuelve en 3 cuadros cuando arranca la siguiente; la última queda
        let k = 0;
        if (i === activa) k = 1;
        else if (i < activa) k = 1 - clamp((t - B.ws[i + 1].desde) / (3 / FPS));
        const estiloPal = `${color(k)}|${(1 + 0.08 * k).toFixed(3)}`;
        if (estiloPal !== w.previo) {
          w.pal.style.color = color(k);
          w.pal.style.transform = k ? `scale(${(1 + 0.08 * k).toFixed(3)})` : "";
          w.previo = estiloPal;
        }
        w.letras.forEach((L, li) => {
          const p = clamp((t - (w.desde + li * w.paso)) / (4 / FPS));
          if (p >= 1) { if (L.listo) return; L.s.style.opacity = 1; L.s.style.transform = ""; L.listo = true; return; }
          L.listo = false;
          const e = backOut(p);
          L.s.style.opacity = clamp(p * 1.7).toFixed(2);
          L.s.style.transform = p <= 0 ? "translateY(25px) rotate(0deg) scale(0.6)" : `translateY(${(25 * (1 - e)).toFixed(1)}px) rotate(${(L.giro * (1 - e)).toFixed(1)}deg) scale(${(0.6 + 0.4 * e).toFixed(3)})`;
        });
      });
    }
  }
  return { bloques, actualizar };
}
