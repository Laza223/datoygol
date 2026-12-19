// 001 · Barbados–Granada 1994. La escena completa del video.
// Guion gráfico: videos/001-barbados/escenas.md. Cada toma está atada a una frase (o a una palabra) de
// tiempos.js: si cambia la voz, las tomas se corren solas. Todo sale del tiempo t (mismo cuadro, misma imagen).
//
// Lugares: el estadio (motor/lugar/estadio.js), la cancha argentina de noche con el auto (calle.js y
// auto.js) y tres interiores (interior.js): la pieza del verdugo, la sala de prensa y la oficina del reglamento.
// Cada lugar vive lejos de los otros y solo se ve el de la toma actual.

import * as THREE from "three";
import T from "./tiempos.js";
import { crearMotor, montar } from "./motor/nucleo.js";
import { crearLuz } from "./motor/luz.js";
import { crearEstadio } from "./motor/lugar/estadio.js";
import { crearCalle } from "./motor/lugar/calle.js";
import { crearSedan } from "./motor/lugar/auto.js";
import * as I from "./motor/lugar/interior.js";
import { crearPersonaje, estadoEn } from "./motor/personaje.js";
import { crearPelota3D } from "./motor/pelota.js";
import { crearRecorrido } from "./motor/camara.js";
import { clamp, mezcla, suave } from "./motor/azar.js";

// ---------- tiempos de la voz ----------
const F = (n) => T.frases[n - 1];
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
// la k-ésima vez que aparece `palabra` en la frase n: { desde, hasta }
function P(n, palabra, k = 0) {
  const ws = F(n).palabras.filter((w) => norm(w.texto) === norm(palabra));
  const w = ws[Math.min(k, ws.length - 1)];
  if (!w) throw new Error(`No encuentro "${palabra}" en la frase ${n}`);
  return w;
}
// el corte antes de la frase n: en el medio de la pausa
const corte = (n) => (n <= 1 ? 0 : n > T.frases.length ? T.duracion : (F(n - 1).hasta + F(n).desde) / 2);
const FIN = T.duracion;
const entre = (a, b, k) => a + (b - a) * k;

// ---------- momentos clave ----------
const C1a = P(1, "estaba").desde - 0.08; // corte al marcador 2-1
const C1b = P(1, "hasta").desde - 0.06; // corte a la corrida
const PATADA = P(1, "rompe").desde; // contacto con la pelota
const C1c = PATADA - 0.32; // corte a la patada (entra con la pierna atrás)
const GOL = PATADA + 0.62; // la pelota toca la red
const C1d = Math.max(GOL + 0.25, P(1, "propio").desde - 0.05); // corte al arquero
const CAMBIO_22 = P(3, "2", 0).desde; // el marcador pasa a 2-2
const BAUL = P(4, "baúl").desde; // corte al auto
const TAPA = P(4, "duna").desde; // la tapa se cierra
const C4a = P(4, "y", 0).desde - 0.05; // "y el partido termina 2 a 2"
const C4b = P(4, "pero").desde - 0.05; // "pero vos terminás"
const C5a = P(5, "en", 0).desde - 0.05; // "en esa Copa del Caribe"
const DESCUENTO = P(6, "descontó").desde; // 2-0 -> 2-1
const C6a = P(6, "y", 0).desde - 0.05; // "y pasaba ella"
const C7a = P(7, "y", 0).desde - 0.05; // "y fue por su gol en contra"
const C8a = P(8, "como").desde - 0.05; // al verdugo
const C8b = P(8, "te", 1).desde - 0.05; // "te necesita sano para el viernes"
const GOL_ORO = P(9, "gol").desde + 0.1; // la pelota entra en el arco de Granada
const C9a = P(9, "la").desde - 0.05; // "la dejó afuera"
const C10a = P(10, "el", 0).desde - 0.05; // "el gol del alargue valía doble"
const SELLO = P(10, "doble").desde; // el sello "x2"
const C12a = P(12, "que", 0).desde - 0.05;
const C12b = P(12, "era").desde - 0.05;
const C13a = P(13, "ahí").desde - 0.05;
const C14a = P(14, "y", 0).desde - 0.05; // "Y tiene un Duna"

// ---------- lugares (lejos uno de otro) ----------
const CALLE = new THREE.Vector3(0, 0, 330);
const CUARTO = new THREE.Vector3(70, 0, 330);
const PRENSA = new THREE.Vector3(110, 0, 330);
const OFICINA = new THREE.Vector3(150, 0, 330);
const en = (base, x, y, z) => [base.x + x, base.y + y, base.z + z];

// estadio (ver motor/pruebas/escena-01): arco oeste de Barbados en x = -50
const PROTA_G = new THREE.Vector3(-33.5, 0, 4.2); // el defensor en el primer cuadro: de espaldas, pierna atrás
const PROTA0 = new THREE.Vector3(-31.9, 0, 6.4); // arranque de la corrida
const PROTA1 = new THREE.Vector3(-35.2, 0, 6.0); // donde patea
const IMPACTO = new THREE.Vector3(-50.75, 1.05, 1.55);
const ARQUERO = new THREE.Vector3(-49.25, 0, -0.55);
const ARCO_G = new THREE.Vector3(50, 0, 0); // arco de Granada (este)
const ARQUERO_G = new THREE.Vector3(49.2, 0, 0.4);

// ---------- tomas ----------
// Un movimiento suave por toma (motor/camara.js). Para ir a otro lado, se corta.
const tomas = [
  // FRASE 1: "Minuto 87 y el equipo de Barbados..." primer cuadro: el defensor con la pierna atrás, el 2-1 arriba
  // (encuadre calculado: defensor a la izquierda de espaldas, arquero a la derecha fuera de las letras, marcador arriba)
  { id: "gancho", lugar: "estadio", desde: 0, hasta: C1a, mov: "dolly", fov: 52, arranca: 0.2, frena: 0.5,
    desdePos: [-29.1, 1.2, 4.31], hastaPos: [-30.0, 1.2, 4.25], desdeMira: [-69.25, 6.07, 0.81], hastaMira: [-69.25, 6.07, 0.81] },
  // "...estaba ganando 2 a 1": el marcador y la hinchada de Barbados contenta
  { id: "marcador-21", lugar: "estadio", desde: C1a, hasta: C1b, mov: "dolly", fov: 54,
    desdePos: [-49.0, 5.2, 9.0], hastaPos: [-50.2, 5.5, 8.0], desdeMira: [-79, 10.8, 0.4], hastaMira: [-79, 10.8, 0.0] },
  // "hasta que su defensor": la corrida hacia su propio arco, la cámara lo acompaña de costado
  { id: "corrida", lugar: "estadio", desde: C1b, hasta: C1c, mov: "dolly", fov: 46, arranca: 0.5, frena: 0,
    desdePos: [-30.2, 1.4, 12.5], hastaPos: [-31.5, 1.4, 12.3], desdeMira: [-32.6, 1.0, 6.3], hastaMira: [-34.6, 1.0, 6.0] },
  // "le rompe el arco": la patada de cerca (igual que la escena de prueba, ronda 4)
  { id: "patada", lugar: "estadio", desde: C1c, hasta: PATADA + 0.35, mov: "dolly", fov: 44, arranca: 0, frena: 0,
    desdePos: [-31.6, 1.45, 10.4], hastaPos: [-32.3, 1.4, 10.1], desdeMira: [-35.6, 1.0, 5.7], hastaMira: [-36.3, 1.0, 5.5] },
  // la pelota entra en su propio arco; la cámara ya viene andando y frena
  { id: "gol", lugar: "estadio", desde: PATADA + 0.35, hasta: C1d, mov: "dolly", fov: 44, arranca: 0, frena: 0.5,
    desdePos: [-43.4, 1.45, 8.2], hastaPos: [-43.85, 1.4, 7.8], desdeMira: [-50.4, 1.1, 0.4], hastaMira: [-50.3, 1.0, 0.1] },
  // "a su propio arquero": el arquero de cuerpo entero con el arco atrás
  { id: "arquero", lugar: "estadio", desde: C1d, hasta: corte(2), mov: "dolly", fov: 40, arranca: 0.4, frena: 0.5,
    desdePos: [-44.9, 1.55, 1.6], hastaPos: [-45.3, 1.55, 1.4], desdeMira: [-49.25, 1.25, -0.5], hastaMira: [-49.25, 1.25, -0.5] },

  // FRASE 2: "Sí, gol en contra." la pelota en la red, los fotógrafos disparan
  { id: "red", lugar: "estadio", desde: corte(2), hasta: corte(3), mov: "dolly", fov: 40, arranca: 0.3, frena: 0.6,
    desdePos: [-47.0, 1.1, 2.3], hastaPos: [-47.4, 1.1, 2.15], desdeMira: [-51.2, 0.95, 1.3], hastaMira: [-51.2, 0.95, 1.3] },

  // FRASE 3: "Y el partido se va 2 a 2." contrapicado: el arco adelante y el marcador cambia
  { id: "marcador-22", lugar: "estadio", desde: corte(3), hasta: corte(4), mov: "dolly", fov: 58, giro: 0.02, arranca: 0.4, frena: 0.4,
    desdePos: [-43.2, 0.55, 6.2], hastaPos: [-42.5, 0.7, 5.2], desdeMira: [-79, 12.5, -0.5], hastaMira: [-79, 13.2, -0.3] },

  // FRASE 4: el Duna (fantasía del narrador, otra cancha y otra luz)
  // "Hacés eso en una cancha argentina": la popular de noche, detrás del alambrado
  { id: "popular", lugar: "calle", desde: corte(4), hasta: C4a, mov: "dolly", fov: 46, arranca: 0.3, frena: 0.4,
    desdePos: en(CALLE, 3.6, 1.1, 6.6), hastaPos: en(CALLE, 2.7, 1.15, 6.3), desdeMira: en(CALLE, -0.6, 2.0, -2.0), hastaMira: en(CALLE, -1.2, 2.05, -2.0) },
  // "y el partido termina 2 a 2, pero vos terminás": el hincha de cerca, puteando
  { id: "hincha-arg", lugar: "calle", desde: C4a, hasta: C4b, mov: "dolly", fov: 40, arranca: 0.3, frena: 0.5,
    desdePos: en(CALLE, -0.5, 1.45, 3.7), hastaPos: en(CALLE, -0.75, 1.47, 3.3), desdeMira: en(CALLE, -1.5, 1.75, -2.0), hastaMira: en(CALLE, -1.5, 1.77, -2.0) },
  // "pero vos terminás": otro hincha, otro ángulo, sacudiendo el alambrado
  { id: "hincha-2", lugar: "calle", desde: C4b, hasta: BAUL - 0.1, mov: "dolly", fov: 40, arranca: 0.2, frena: 0.4,
    desdePos: en(CALLE, 1.9, 1.5, 3.4), hastaPos: en(CALLE, 1.75, 1.5, 3.15), desdeMira: en(CALLE, 0.7, 1.72, -2.0), hastaMira: en(CALLE, 0.7, 1.72, -2.0) },
  // "en el baúl de un Duna": del otro lado de la pared, el auto bajo el farol; la tapa se cierra
  { id: "baul", lugar: "calle", desde: BAUL - 0.1, hasta: corte(5), mov: "dolly", fov: 42, arranca: 0.3, frena: 0.5,
    desdePos: en(CALLE, -4.8, 1.75, -12.85), hastaPos: en(CALLE, -4.55, 1.72, -12.7), desdeMira: en(CALLE, -1.0, 0.85, -10.4), hastaMira: en(CALLE, -1.0, 0.85, -10.4) },

  // FRASE 5: "Y fue a propósito:" el defensor vuelve caminando tranquilo
  { id: "tranquilo", lugar: "estadio", desde: corte(5), hasta: C5a, mov: "dolly", fov: 42, arranca: 0.3, frena: 0.5,
    desdePos: [-40.6, 1.45, 11.4], hastaPos: [-40.0, 1.45, 11.1], desdeMira: [-41.6, 1.05, 5.6], hastaMira: [-41.0, 1.05, 5.6] },
  // "en esa Copa del Caribe, Barbados tenía que ganar por dos": grúa que muestra el estadio entero
  { id: "estadio", lugar: "estadio", desde: C5a, hasta: corte(6), mov: "grua", revela: true, fov: 50, arranca: 0.35, frena: 0.5,
    desdePos: [8, 9, 20], via: [12, 16, 28], hastaPos: [16, 24, 36], desdeMira: [-63, 7.5, -6], hastaMira: [-63, 5.5, -6] },

  // FRASE 6: "Iba dos arriba hasta que Granada descontó," el marcador: 2-0 y pasa a 2-1
  { id: "marcador-20", lugar: "estadio", desde: corte(6), hasta: C6a, mov: "dolly", fov: 54, arranca: 0.3, frena: 0.5,
    desdePos: [-49.5, 6.0, -8.6], hastaPos: [-50.6, 6.2, -7.6], desdeMira: [-79, 9.8, 0.6], hastaMira: [-79, 9.8, 0.9] },
  // "y pasaba ella.": los de Granada festejan
  { id: "festejo-granada", lugar: "estadio", desde: C6a, hasta: corte(7), mov: "dolly", fov: 42, arranca: 0.3, frena: 0.5,
    desdePos: [6.6, 1.55, 14.6], hastaPos: [6.35, 1.55, 14.15], desdeMira: [3.0, 1.3, 9.2], hastaMira: [3.0, 1.3, 9.2] },

  // FRASE 7: "Granada hizo la cuenta: perdiendo por uno pasaba," el de Granada saca la cuenta
  { id: "cuenta", lugar: "estadio", desde: corte(7), hasta: C7a, mov: "dolly", fov: 40, arranca: 0.3, frena: 0.6,
    desdePos: [24.6, 1.55, 6.6], hastaPos: [24.95, 1.55, 6.15], desdeMira: [28.8, 1.05, 3.4], hastaMira: [28.8, 1.05, 3.4] },
  // "y fue por su gol en contra.": corre con la pelota hacia SU arco
  { id: "corrida-granada", lugar: "estadio", desde: C7a, hasta: corte(8), mov: "dolly", fov: 46, arranca: 0.2, frena: 0.3,
    desdePos: [46.2, 1.35, 7.2], hastaPos: [45.6, 1.35, 6.9], desdeMira: [35.0, 1.15, 3.4], hastaMira: [35.0, 1.15, 3.4] },

  // FRASE 8: "Barbados le cuidó el arco a Granada": los de Barbados tapan el arco de Granada
  { id: "dos-arcos", lugar: "estadio", desde: corte(8), hasta: C8a, mov: "dolly", fov: 46, arranca: 0.3, frena: 0.5,
    desdePos: [40.4, 1.6, 5.6], hastaPos: [41.0, 1.6, 5.1], desdeMira: [49.4, 1.0, 0.2], hastaMira: [49.4, 1.0, 0.2] },
  // "como el verdugo que te cura la gripe:" la pieza
  { id: "verdugo", lugar: "cuarto", desde: C8a, hasta: C8b, mov: "dolly", fov: 42, arranca: 0.3, frena: 0.5,
    desdePos: en(CUARTO, 0.85, 1.35, 3.0), hastaPos: en(CUARTO, 0.7, 1.35, 2.65), desdeMira: en(CUARTO, 0.3, 1.0, -1.0), hastaMira: en(CUARTO, 0.3, 1.0, -1.0) },
  // "te necesita sano para el viernes.": el almanaque con el viernes marcado y el hacha abajo (sin el verdugo)
  { id: "viernes", lugar: "cuarto", desde: C8b, hasta: corte(9), mov: "dolly", fov: 40, arranca: 0.25, frena: 0.5,
    desdePos: en(CUARTO, 1.32, 1.25, 0.4), hastaPos: en(CUARTO, 1.35, 1.24, 0.25), desdeMira: en(CUARTO, 1.42, 1.2, -2.1), hastaMira: en(CUARTO, 1.42, 1.2, -2.1) },

  // FRASE 9: "En el alargue, con un solo gol" de noche, el gol de oro en el arco de Granada
  { id: "gol-oro", lugar: "estadio", desde: corte(9), hasta: C9a, mov: "dolly", fov: 46, arranca: 0.2, frena: 0.5,
    desdePos: [42.0, 1.4, 9.1], hastaPos: [43.0, 1.36, 8.4], desdeMira: [47.6, 1.0, 2.3], hastaMira: [49.8, 1.0, 1.2] },
  // "la dejó afuera.": los de Granada en el piso, Barbados festeja atrás
  { id: "afuera", lugar: "estadio", desde: C9a, hasta: corte(10), mov: "dolly", fov: 42, arranca: 0.3, frena: 0.5,
    desdePos: [36.2, 1.2, 7.4], hastaPos: [36.6, 1.25, 6.8], desdeMira: [41.5, 0.9, 3.4], hastaMira: [41.5, 0.9, 3.4] },

  // FRASE 10: el mecanismo. "Los organizadores tenían una regla:" la oficina, el reglamento en la mesa
  { id: "oficina", lugar: "oficina", desde: corte(10), hasta: C10a, mov: "dolly", fov: 44, arranca: 0.3, frena: 0.5,
    desdePos: en(OFICINA, 0.02, 1.45, 1.15), hastaPos: en(OFICINA, 0.0, 1.42, 0.95), desdeMira: en(OFICINA, 0, 1.1, -1.0), hastaMira: en(OFICINA, 0, 1.1, -1.0) },
  // "el gol del alargue valía doble.": la página de la regla, cae el sello x2
  { id: "regla", lugar: "oficina", desde: C10a, hasta: corte(11), mov: "dolly", fov: 40, arranca: 0.3, frena: 0.55,
    desdePos: en(OFICINA, -0.16, 1.34, 0.12), hastaPos: en(OFICINA, -0.16, 1.31, 0.08), desdeMira: en(OFICINA, -0.16, 0.8, -0.33), hastaMira: en(OFICINA, -0.16, 0.8, -0.34) },

  // FRASE 11: "Por eso el gol en contra: empatando había alargue, y alcanzaba con uno."
  // la otra página: el plan se va dibujando de a un paso y la cámara baja despacio por la hoja (un solo movimiento,
  // sin cortes: el paso nuevo queda siempre arriba de las letras)
  { id: "plan", lugar: "oficina", desde: corte(11), hasta: corte(12), mov: "dolly", fov: 40, arranca: 0.2, frena: 0.35,
    desdePos: en(OFICINA, 0.16, 1.2, -0.19), hastaPos: en(OFICINA, 0.16, 1.2, 0.075), desdeMira: en(OFICINA, 0.16, 0.8, -0.5), hastaMira: en(OFICINA, 0.16, 0.8, -0.245) },

  // FRASE 12: "El técnico de Granada dijo" la conferencia
  { id: "conferencia", lugar: "prensa", desde: corte(12), hasta: C12a, mov: "dolly", fov: 44, arranca: 0.3, frena: 0.5,
    desdePos: en(PRENSA, -0.1, 1.45, 3.4), hastaPos: en(PRENSA, 0.0, 1.45, 3.1), desdeMira: en(PRENSA, 0, 1.25, -0.6), hastaMira: en(PRENSA, 0, 1.25, -0.6) },
  // "que el que inventó esas reglas era candidato al manicomio.": más cerca, la furia
  { id: "tecnico", lugar: "prensa", desde: C12a, hasta: C12b, mov: "dolly", fov: 40, arranca: 0.3, frena: 0.55,
    desdePos: en(PRENSA, 0.38, 1.4, 2.65), hastaPos: en(PRENSA, 0.32, 1.4, 2.42), desdeMira: en(PRENSA, 0, 1.1, -0.55), hastaMira: en(PRENSA, 0, 1.1, -0.55) },
  // "era candidato al manicomio.": del otro lado, más bajo
  { id: "tecnico-2", lugar: "prensa", desde: C12b, hasta: corte(13), mov: "dolly", fov: 40, arranca: 0.2, frena: 0.5,
    desdePos: en(PRENSA, -0.55, 1.25, 2.45), hastaPos: en(PRENSA, -0.5, 1.25, 2.25), desdeMira: en(PRENSA, 0, 1.12, -0.55), hastaMira: en(PRENSA, 0, 1.12, -0.55) },

  // FRASE 13: el remate. La oficina vacía de los que inventaron la regla (el chiste está en la palabra)
  { id: "silla-vacia", lugar: "oficina", desde: corte(13), hasta: C13a, mov: "dolly", fov: 44, arranca: 0.3, frena: 0.5,
    desdePos: en(OFICINA, -0.35, 1.45, 1.65), hastaPos: en(OFICINA, -0.22, 1.42, 1.38), desdeMira: en(OFICINA, 0.9, 0.95, -1.0), hastaMira: en(OFICINA, 0.9, 0.95, -1.0) },
  // "ahí adentro a nadie se le ocurrió.": la copa y el reglamento con el "x2", lo único que quedó en la mesa
  { id: "copa", lugar: "oficina", desde: C13a, hasta: corte(14), mov: "dolly", fov: 40, arranca: 0.3, frena: 0.6,
    desdePos: en(OFICINA, 0.02, 1.34, 0.7), hastaPos: en(OFICINA, 0.05, 1.31, 0.5), desdeMira: en(OFICINA, 0.18, 0.92, -0.62), hastaMira: en(OFICINA, 0.18, 0.92, -0.62) },

  // FRASE 14 (CTA): "Mandáselo al que putea al defensor." el hincha detrás del alambrado
  { id: "cta-hincha", lugar: "calle", desde: corte(14), hasta: C14a, mov: "dolly", fov: 40, arranca: 0.3, frena: 0.5,
    desdePos: en(CALLE, 0.8, 1.3, 3.5), hastaPos: en(CALLE, 0.55, 1.32, 3.1), desdeMira: en(CALLE, -0.4, 1.43, -1.6), hastaMira: en(CALLE, -0.4, 1.45, -1.6) },
  // "Y tiene un Duna.": el auto, con alguien adentro que golpea la tapa
  { id: "cta-duna", lugar: "calle", desde: C14a, hasta: FIN, mov: "dolly", fov: 42, arranca: 0.3, frena: 0.6,
    desdePos: en(CALLE, -5.6, 1.9, -13.4), hastaPos: en(CALLE, -6.1, 2.0, -13.7), desdeMira: en(CALLE, -1.2, 0.9, -10.4), hastaMira: en(CALLE, -1.2, 0.9, -10.4) },
];

const LUGAR = Object.fromEntries(tomas.map((tm) => [tm.id, tm.lugar]));
const tomaEn = (t) => { let e = tomas[0]; for (const tm of tomas) if (t >= tm.desde) e = tm; return e; };

// ---------- luz según el momento ----------
// En el estadio la tarde se hace noche a medida que avanza la historia; las torres se prenden en la frase 7.
const LUCES = P(7, "perdiendo").desde;
function luzEstadio(t) {
  const k = clamp(t / F(9).hasta);
  const hora = k < 0.45 ? mezcla(0.0, 0.3, k / 0.45) : mezcla(0.3, 1.0, (k - 0.45) / 0.55);
  let focos = 0;
  if (t > LUCES) {
    const d = t - LUCES;
    const parpadeo = d < 0.5 ? (Math.floor(d * 20) % 3 === 0 ? 0.25 : 1) : 1;
    focos = clamp(d / 1.6) * parpadeo;
  }
  return { hora, focos };
}

export function iniciar() {
  const canvas = document.getElementById("gl");
  return montar("video-001", async () => {
    await Promise.all([
      document.fonts.load('900 80px "Archivo Black"'),
      document.fonts.load("900 80px Montserrat"),
    ]).catch(() => {});

    const motor = crearMotor({ canvas, fps: 30 });
    const { escena, camara, revelado } = motor;
    const base = { vineta: revelado.vineta.value, saturacion: revelado.saturacion.value, sombras: revelado.tonoSombras.value.clone(), luces: revelado.tonoLuces.value.clone() };

    // ---------- lugares ----------
    const estadio = crearEstadio({ local: "BARBADOS", visita: "GRANADA" });
    escena.add(estadio.grupo);
    const luz = crearLuz(escena, { torres: estadio.torres });

    const calle = crearCalle();
    calle.grupo.position.copy(CALLE);
    escena.add(calle.grupo);
    const duna = crearSedan({ color: "#6f8796" });
    duna.grupo.position.copy(CALLE).add(new THREE.Vector3(0.6, 0, -10.4));
    escena.add(duna.grupo);
    // los pies del defensor asomando por la tapa del baúl (medias azules con raya amarilla y botines negros)
    const pies = new THREE.Group();
    const mMedia = new THREE.MeshStandardMaterial({ color: "#1b4fd8", roughness: 0.8 }), mRaya = new THREE.MeshStandardMaterial({ color: "#ffd21a", roughness: 0.8 });
    const mBotin = new THREE.MeshStandardMaterial({ color: "#151517", roughness: 0.5 });
    for (const z of [-0.13, 0.13]) {
      const pie = new THREE.Group();
      const media = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.13, 0.13), mMedia); media.position.x = -0.25; pie.add(media);
      const raya = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.135, 0.135), mRaya); raya.position.x = -0.33; pie.add(raya);
      const botin = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.22, 0.15), mBotin); botin.position.set(-0.55, 0.05, 0); pie.add(botin);
      pie.position.set(-1.98, 0.9, z);
      pies.add(pie);
    }
    pies.visible = false;
    duna.grupo.add(pies);

    const cuarto = I.crearSala({ ancho: 4.6, fondo: 4.4, pared: "#b9a98a", piso: "#6e4a2c", ventana: { x: -1.25, y: 1.55, w: 0.95, h: 1.05 }, sal: 1, rayas: true });
    cuarto.grupo.position.copy(CUARTO);
    escena.add(cuarto.grupo);
    const cama = I.crearCama({ frazada: "#d8262b", detalle: "#ffd21a" });
    cama.grupo.position.set(-0.3, 0, -1.0);
    cuarto.grupo.add(cama.grupo);
    const mesita = I.crearMesita();
    mesita.grupo.position.set(0.65, 0, -1.75);
    cuarto.grupo.add(mesita.grupo);
    const velador = I.crearLampara({ color: "#ffad5c" });
    velador.grupo.position.set(0.65, mesita.arriba, -1.75);
    cuarto.grupo.add(velador.grupo);
    const calendario = I.crearCalendario({ marca: "VIERNES" });
    calendario.grupo.position.set(1.25, 1.45, -2.13);
    cuarto.grupo.add(calendario.grupo);
    const hacha = I.crearHacha();
    hacha.grupo.position.set(1.66, 0, -1.98);
    hacha.grupo.rotation.set(-0.12, Math.PI - 0.25, 0.12);
    cuarto.grupo.add(hacha.grupo);

    const prensa = I.crearSala({ ancho: 5.6, fondo: 5, alto: 4.2, pared: "#2a3550", piso: "#3a3a40", sal: 2, fondoMat: I.fondoPrensa() });
    prensa.grupo.position.copy(PRENSA);
    escena.add(prensa.grupo);
    const mesaP = I.crearMesaPrensa({ cartel: "GRANADA" });
    mesaP.grupo.position.set(0, 0, 0);
    prensa.grupo.add(mesaP.grupo);
    const flash = new THREE.PointLight("#eef3ff", 0, 12, 1.2);
    flash.position.copy(PRENSA).add(new THREE.Vector3(0.4, 1.8, 2.2));
    escena.add(flash);

    const oficina = I.crearSala({ ancho: 4.8, fondo: 4.6, pared: "#6f5a45", piso: "#4a3020", ventana: { x: 1.1, y: 1.6, w: 1.0, h: 1.1 }, sal: 3 });
    oficina.grupo.position.copy(OFICINA);
    escena.add(oficina.grupo);
    const escritorio = I.crearEscritorio({ ancho: 1.7 });
    escritorio.grupo.position.set(0, 0, -0.45);
    oficina.grupo.add(escritorio.grupo);
    const libro = I.crearReglamento();
    libro.grupo.position.set(0, escritorio.arriba, -0.42);
    oficina.grupo.add(libro.grupo);
    const sello = I.crearSello();
    oficina.grupo.add(sello.grupo);
    const lampEsc = I.crearLampara({ color: "#ffc77a", verde: true, alto: 0.42 });
    lampEsc.grupo.position.set(-0.3, escritorio.arriba, -0.8);
    const trofeo = I.crearTrofeo({ alto: 0.38 });
    trofeo.grupo.position.set(0.3, escritorio.arriba, -0.72);
    oficina.grupo.add(trofeo.grupo);
    oficina.grupo.add(lampEsc.grupo);
    // el cartel de la organización, grande, en la pared de atrás (en vertical, las cosas se apilan: cartel, silla, libro)
    const cartelito = I.crearCartelito("ORGANIZACIÓN");
    cartelito.grupo.position.set(0, 1.9, -2.2);
    cartelito.grupo.scale.set(2.1, 2.1, 1);
    oficina.grupo.add(cartelito.grupo);
    const silla = I.crearSilla();
    silla.grupo.position.set(1.12, 0, -1.05); // corrida al costado del escritorio, como si se hubieran levantado
    oficina.grupo.add(silla.grupo);
    // relleno cálido desde adelante (sin esto lo que mira a cámara queda negro: el velador está atrás)
    const relleno = new THREE.PointLight("#ffcf9a", 0, 9, 1.6);
    escena.add(relleno);

    const lugares = { estadio: estadio.grupo, calle: calle.grupo, cuarto: cuarto.grupo, prensa: prensa.grupo, oficina: oficina.grupo };

    // ---------- elenco ----------
    const barbados = { base: "#1b4fd8", detalle: "#ffd21a", diseno: "costados" };
    const granada = { base: "#d8262b", detalle: "#ffd21a", diseno: "banda" };
    const vestB = { camiseta: barbados, short: "#ffd21a", medias: "#1b4fd8", rayaMedia: "#ffd21a" };
    const vestG = { camiseta: granada, short: "#0b8a4a", medias: "#d8262b", rayaMedia: "#ffd21a" };
    const P_ = (o) => crearPersonaje(o);
    const prota = P_({ ...vestB, piel: "#7a4a2e", pelo: "rulos", alto: 1.85, res: 1024, sal: 1 });
    const arqueroB = P_({ camiseta: { base: "#22a35a", detalle: "#111111", diseno: "pecho", mangas: "#22a35a" }, short: "#151515", medias: "#22a35a", rayaMedia: "#111111", piel: "#5e3a26", pelo: "rapado", arquero: true, guantes: "#f2f2f2", alto: 1.92, res: 1024, sal: 2 });
    const b2 = P_({ ...vestB, piel: "#3f2618", pelo: "vincha", colorVincha: "#ffffff", alto: 1.82, res: 768, sal: 5 });
    const b3 = P_({ ...vestB, piel: "#5e3a26", pelo: "afro", colorPelo: "#120c08", alto: 1.8, res: 768, sal: 8 });
    const g1 = P_({ ...vestG, piel: "#4a2c1c", pelo: "rapado", alto: 1.8, res: 1024, sal: 3 });
    const g2 = P_({ ...vestG, piel: "#6a4028", pelo: "afro", colorPelo: "#120c08", alto: 1.78, res: 768, sal: 4 });
    const g3 = P_({ ...vestG, piel: "#3f2618", pelo: "rulos", alto: 1.76, res: 768, sal: 9 });
    const arqueroG = P_({ camiseta: { base: "#ff8c1a", detalle: "#111111", diseno: "pecho", mangas: "#ff8c1a" }, short: "#151515", medias: "#ff8c1a", rayaMedia: "#111111", piel: "#6a4028", pelo: "rapado", arquero: true, guantes: "#f2f2f2", alto: 1.9, res: 768, sal: 10 });
    const fotografos = [0, 1, 2].map((i) => P_({
      camiseta: { base: ["#c9b38a", "#7a8a9a", "#d8d2c0"][i], detalle: "#4a4a4a", diseno: "lisa" }, short: "#3a3a44", medias: "#e8e8e8", rayaMedia: "#3a3a44",
      piel: ["#d9a074", "#6a4028", "#b98258"][i], pelo: ["rapado", "afro", "rulos"][i], fotografo: true,
      destellos: [GOL + 0.05 + i * 0.13, GOL + 0.42 + i * 0.09, GOL + 0.9 + i * 0.2, GOL_ORO + 0.05 + i * 0.11, GOL_ORO + 0.4 + i * 0.1],
      alto: 1.72, res: 512, sal: 20 + i,
    }));
    // cancha argentina: hinchas de colores sueltos (sin camisetas de clubes)
    const hinchasArg = [
      { camiseta: { base: "#2b2b33", detalle: "#d0d0d0", diseno: "lisa" }, short: "#1d2240", piel: "#e2b48a", pelo: "rapado", colorPelo: "#2b2b2b", bigote: true, bufanda: "#3c5aa8" },
      { camiseta: { base: "#e9e6dc", detalle: "#3c5aa8", diseno: "pecho" }, short: "#1d2240", piel: "#b98258", pelo: "rulos", colorPelo: "#1a110b" },
      { camiseta: { base: "#7a1f2b", detalle: "#e9e6dc", diseno: "lisa" }, short: "#222", piel: "#d9a074", pelo: "afro", colorPelo: "#2a1a10" },
      { camiseta: { base: "#3f5a3a", detalle: "#e9e6dc", diseno: "lisa" }, short: "#222", piel: "#f1c9a0", pelo: "vincha", colorVincha: "#e9e6dc", colorPelo: "#6a4a2a" },
      { camiseta: { base: "#1d2240", detalle: "#ffd21a", diseno: "costados" }, short: "#222", piel: "#8a5a3c", pelo: "rapado", colorPelo: "#111" },
      { camiseta: { base: "#cfc6b0", detalle: "#7a1f2b", diseno: "banda" }, short: "#222", piel: "#e2b48a", pelo: "rulos", colorPelo: "#4a3020", bufanda: "#7a1f2b" },
    ].map((o, i) => P_({ medias: "#222", rayaMedia: "#444", alto: 1.75, res: i === 0 ? 1024 : 512, sal: 40 + i, ...o }));
    const verdugo = P_({ ...vestB, capucha: true, piel: "#7a4a2e", pelo: "rapado", taza: "#e8e1d0", alto: 1.9, res: 1024, sal: 50 });
    const enfermo = P_({ ...vestG, piel: "#4a2c1c", pelo: "rapado", bufanda: "#f2e6c8", termometro: true, alto: 1.8, res: 1024, sal: 51 });
    const tecnico = P_({ camiseta: { base: "#232a3a", detalle: "#f4f1ea", diseno: "traje", corbata: "#0b8a4a" }, mangaLarga: true, short: "#232a3a", medias: "#232a3a", piel: "#b98258", pelo: "rapado", colorPelo: "#7a7a7a", alto: 1.78, res: 1024, sal: 52 });

    const elenco = [prota, arqueroB, b2, b3, g1, g2, g3, arqueroG, ...fotografos, ...hinchasArg, verdugo, enfermo, tecnico];
    elenco.forEach((p) => { escena.add(p.objeto); p.objeto.visible = false; });

    const pelota = crearPelota3D({ radio: 0.22 });
    escena.add(pelota.objeto);

    // revisión de cámara: ningún cuadro dentro de un obstáculo, y física de camarógrafo
    const recorrido = crearRecorrido(tomas);
    const mover = (obs, base) => obs.map((o) => ({ nombre: o.nombre, caja: o.caja.clone().translate(base) }));
    const obst = [...estadio.obstaculos, ...mover(calle.obstaculos, CALLE), ...mover(duna.obstaculos, duna.grupo.position),
      ...mover(cuarto.obstaculos, CUARTO), ...mover(prensa.obstaculos, PRENSA), ...mover(oficina.obstaculos, OFICINA)];
    const problemas = recorrido.verificar(obst);
    const fisica = recorrido.fisica();
    window.__motor = { problemasCamara: problemas, fisicaCamara: fisica, escena, estadio, luz, motor, THREE, tomas };
    if (fisica.some((f) => !f.ok)) console.warn("[motor] tomas que se mueven de más:", JSON.stringify(fisica.filter((f) => !f.ok)));
    if (problemas.length) console.warn("[motor] la cámara toca obstáculos:", JSON.stringify(problemas.slice(0, 12)));

    // ---------- color de la luz sobre los cartones ----------
    const tinte = new THREE.Color();
    const tSol = new THREE.Color(1.32, 1.2, 1.08), tCrep = new THREE.Color(1.05, 0.95, 1.2), tNoche = new THREE.Color(0.6, 0.66, 1.0), tFocos = new THREE.Color(1.02, 1.02, 1.18);
    const tCancha = new THREE.Color(0.95, 1.0, 1.25), tSodio = new THREE.Color(1.35, 0.9, 0.6);
    const tVelador = new THREE.Color(1.25, 1.02, 0.82), tPrensa = new THREE.Color(1.15, 1.12, 1.1), tOficina = new THREE.Color(1.2, 1.02, 0.85);

    // ---------- acciones ----------
    const ver = (p, pos, estado, t, tn = tinte) => {
      p.objeto.visible = true;
      p.objeto.position.copy(pos);
      p.actualizar(t, estado, camara, tn);
    };
    const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

    // el defensor: pierna atrás (gancho), corrida, patada, y después camina tranquilo
    function protaEn(t) {
      const e = { vista: "perfil", cara: "normal", mirar: [-1, 0.1], brazos: [0.2, 0.2], piernas: {} };
      if (t < C1b) {
        // primer cuadro: ya está con la pierna atrás, a punto de patarle a su propio arco
        // de espaldas a toda la cancha, mirando su propio arco, con la pierna derecha atrás
        const resp = Math.sin(t * 3.1) * 0.05;
        return { pos: PROTA_G, estado: { vista: "espalda", brazos: [0.55 + resp, 0.75 - resp], piernas: { cadera1: 0.06, rodilla1: 0, cadera2: -0.32 - resp, rodilla2: 2.05 }, inclinar: -0.04 + resp * 0.3 } };
      }
      const k = suave(C1b, PATADA, t);
      const p = PROTA0.clone().lerp(PROTA1, k);
      if (t < PATADA - 0.3) {
        const w = (t - C1b) * Math.PI * 2 * 2.3;
        e.piernas = { cadera1: Math.sin(w) * 0.55, cadera2: -Math.sin(w) * 0.55, rodilla1: 0.4 + Math.max(0, -Math.sin(w)) * 0.9, rodilla2: 0.4 + Math.max(0, Math.sin(w)) * 0.9 };
        e.brazos = [-Math.sin(w) * 0.6, Math.sin(w) * 0.6];
        e.salto = Math.abs(Math.sin(w)) * 14;
        e.inclinar = -0.08;
      } else if (t < PATADA) {
        const u = suave(PATADA - 0.3, PATADA - 0.06, t);
        e.piernas = { cadera1: mezcla(0.2, -0.85, u), rodilla1: mezcla(0.4, 1.5, u), cadera2: 0.12, rodilla2: 0.1 };
        e.brazos = [mezcla(0, -0.9, u), mezcla(0, 1.1, u)];
        e.inclinar = mezcla(-0.08, 0.06, u);
        if (t > PATADA - 0.06) {
          const v = (t - (PATADA - 0.06)) / 0.06;
          e.piernas.cadera1 = mezcla(-0.85, 1.15, v); e.piernas.rodilla1 = mezcla(1.5, 0.1, v);
        }
      } else {
        const d = t - PATADA;
        const u = Math.exp(-d * 4);
        e.piernas = { cadera1: mezcla(0.15, 1.25, u), rodilla1: mezcla(0.05, 0.15, u), cadera2: 0.1, rodilla2: 0.1 };
        e.brazos = [mezcla(0.15, -0.9, u), mezcla(-0.1, 1.0, u)];
        e.inclinar = mezcla(0, -0.12, u);
        e.mirar = [-1, 0];
      }
      return { pos: p, estado: e };
    }

    function pelotaGol(t, desde, impacto, fin, tPatada, tGol) {
      if (t < tPatada) return { pos: desde.clone(), giro: 0 };
      if (t < tGol) {
        const u = (t - tPatada) / (tGol - tPatada);
        const p = desde.clone().lerp(impacto, u);
        p.y = mezcla(desde.y, impacto.y, u) + Math.sin(u * Math.PI) * 1.1;
        return { pos: p, giro: -u * 40 };
      }
      const d = t - tGol;
      const u = 1 - Math.exp(-d * 3.2);
      const p = impacto.clone().lerp(fin, u);
      p.y = Math.max(0.22, impacto.y - d * d * 7);
      if (p.y <= 0.22) p.y = 0.22 + Math.abs(Math.sin(d * 9)) * 0.25 * Math.exp(-d * 4);
      return { pos: p, giro: -40 - u * 6 };
    }

    const clavesArquero = [
      [0, { vista: "frente", cara: "normal", mirar: [0.6, 0.1], brazos: [0.35, 0.35], abrir: 0.06 }],
      [PATADA + 0.08, { cara: "sorpresa", mirar: [0.7, 0], brazos: [0.9, 0.9] }],
      [GOL + 0.2, { mirar: [-0.9, 0.2], brazos: [0.55, 0.55] }],
      [C1d + 0.6, { mirar: [-0.3, 0.05] }],
    ];

    function estadioEn(t, tm) {
      const id = tm.id;
      const tn = tinte;
      // marcador: 2-1 hasta el 2-2; en la frase 6 (recuerdo) 2-0 -> 2-1; después del alargue no se ve
      if (id === "marcador-20") {
        estadio.marcador.poner(2, t < DESCUENTO ? 0 : 1, t > DESCUENTO - 0.3 && t < DESCUENTO + 0.6 ? Math.floor(t * 14) % 2 : 1);
      } else if (t < CAMBIO_22) {
        estadio.marcador.poner(2, 1);
      } else {
        estadio.marcador.poner(2, 2, t > CAMBIO_22 - 0.4 && t < CAMBIO_22 + 0.6 ? Math.floor(t * 14) % 2 : 1);
      }
      // red del arco oeste (gol en contra) y del este (gol de oro)
      const dg = t - GOL;
      estadio.arcos.oeste.golpe(dg > 0 && t < corte(4) ? 0.42 * Math.sin(Math.min(dg * 11, Math.PI / 2)) * Math.exp(-dg * 2.6) : 0, IMPACTO.z, IMPACTO.y);
      const dO = t - GOL_ORO;
      estadio.arcos.este.golpe(dO > 0 ? 0.42 * Math.sin(Math.min(dO * 11, Math.PI / 2)) * Math.exp(-dO * 2.6) : 0, -1.2, 1.1);

      pelota.objeto.visible = false;
      const fotoEn = (lado) => [[-53.0, 5.6], [-53.2, 7.2], [-53.0, -6.0]].map(([fx, fz]) => v3(lado * -fx, 0, lado < 0 ? fz : -fz));

      if (["gancho", "marcador-21", "corrida", "patada", "gol", "arquero", "red", "marcador-22"].includes(id)) {
        const { pos: pp, estado: ep } = protaEn(t);
        ver(prota, pp, ep, t);
        ver(arqueroB, ARQUERO, estadoEn(t, clavesArquero), t);
        // la pelota: al pie en el gancho y en la corrida; después, de la patada a la red
        const pie = (pos) => v3(pos.x - 0.55, 0.22, pos.z + 0.15);
        let pb;
        if (t < C1b) pb = { pos: v3(PROTA_G.x - 0.6, 0.22, PROTA_G.z + 0.38), giro: 0 };
        else if (t < PATADA) { const q = protaEn(t).pos; pb = { pos: pie(q), giro: -(PROTA0.x - q.x) / 0.22 }; }
        else pb = pelotaGol(t, pie(PROTA1), IMPACTO, v3(-51.25, 0.22, 1.25), PATADA, GOL);
        pelota.objeto.visible = true;
        pelota.objeto.position.copy(pb.pos);
        pelota.bola.rotation.set(0, 0, pb.giro);
        // rivales y compañeros de fondo
        ver(g1, v3(-29.5, 0, 2.5), { vista: "frente", cara: t > GOL + 0.2 ? "sorpresa" : "normal", mirar: [-1, 0.1], brazos: t > GOL + 0.2 ? [1.1, 1.1] : [0.2, 0.2] }, t);
        ver(g2, v3(-27, 0, 13.5), { vista: "frente", cara: t > GOL + 0.2 ? "sorpresa" : "normal", mirar: [-1, 0.1], brazos: t > GOL + 0.2 ? [1.1, 1.1] : [0.2, 0.2] }, t);
        ver(b2, v3(-41.5, 0, 12.5), { vista: "frente", cara: t > GOL + 0.2 ? "sudor" : "normal", mirar: [-1, 0] }, t);
        fotografos.forEach((f, i) => ver(f, fotoEn(-1)[i], { vista: "frente", cara: "normal", brazos: [-2.85, -2.85], codo: 0.6 }, t));
      } else if (id === "tranquilo") {
        // vuelve caminando a su posición, tranquilo, mientras los de Granada lo miran
        const k = (t - tm.desde) / (tm.hasta - tm.desde);
        const w = t * Math.PI * 2 * 1.1;
        ver(prota, v3(entre(-41.5, -40.3, k), 0, 6.2), { vista: "perfil", espejo: true, cara: "normal", mirar: [-1, 0], brazos: [Math.sin(w) * 0.25, -Math.sin(w) * 0.25], piernas: { cadera1: Math.sin(w) * 0.3, cadera2: -Math.sin(w) * 0.3, rodilla1: 0.15, rodilla2: 0.15 } }, t);
        ver(g1, v3(-42.0, 0, 3.4), { vista: "frente", cara: "duda", mirar: [0.7, 0] }, t);
        ver(arqueroB, ARQUERO, { vista: "frente", cara: "normal", mirar: [0.8, 0], brazos: [0.3, 0.3] }, t);
      } else if (id === "estadio") {
        // plano general: los jugadores chiquitos en el área de Barbados
        ver(prota, v3(-38, 0, 6), { vista: "frente", cara: "normal" }, t);
        ver(g1, v3(-36, 0, 2), { vista: "frente", cara: "normal" }, t);
        ver(g2, v3(-30, 0, 9), { vista: "frente", cara: "normal" }, t);
        ver(b2, v3(-42, 0, -4), { vista: "frente", cara: "normal" }, t);
        ver(arqueroB, ARQUERO, { vista: "frente", cara: "normal" }, t);
      } else if (id === "festejo-granada") {
        // los de Granada festejan el descuento (recuerdo: minuto 83)
        const salto = (i) => Math.abs(Math.sin(t * 7 + i)) * 26;
        ver(g1, v3(2.2, 0, 8.6), { vista: "frente", cara: "risa", brazos: [2.6, 2.6], salto: salto(0) }, t);
        ver(g2, v3(4.0, 0, 7.9), { vista: "frente", cara: "risa", brazos: [2.4, 2.8], salto: salto(1.3) }, t);
        ver(g3, v3(0.6, 0, 7.0), { vista: "frente", cara: "risa", brazos: [2.8, 2.2], salto: salto(2.1) }, t);
        ver(b3, v3(-3.0, 0, 5.0), { vista: "frente", cara: "sudor", brazos: [0.15, 0.15] }, t);
      } else if (id === "cuenta") {
        // el de Granada piensa (cara de duda) y se le prende la idea
        const idea = t > (tm.desde + tm.hasta) / 2;
        ver(g1, v3(28.8, 0, 3.4), { vista: "frente", cara: idea ? "furia" : "duda", mirar: idea ? [1, 0] : [0.4, -0.4], brazos: idea ? [0.5, 0.5] : [0.3, 1.9], codo: idea ? 0 : 1.6 }, t);
        ver(g2, v3(32.5, 0, 1.0), { vista: "frente", cara: "duda", mirar: [-0.6, 0] }, t);
        ver(arqueroG, ARQUERO_G, { vista: "frente", cara: "normal", mirar: [-1, 0], brazos: [0.35, 0.35] }, t);
      } else if (id === "corrida-granada") {
        // corre con la pelota hacia su propio arco (este)
        const k = (t - tm.desde) / (tm.hasta - tm.desde);
        const w = t * Math.PI * 2 * 2.4;
        const p = v3(entre(32.6, 38.4, k), 0, entre(4.6, 3.6, k));
        // viene de frente, hacia la cámara que está al lado de su propio arco
        ver(g1, p, { vista: "frente", cara: "furia", mirar: [0.2, 0.1], brazos: [0.5 + Math.sin(w) * 0.5, 0.5 - Math.sin(w) * 0.5], piernas: { cadera1: Math.sin(w) * 0.18, cadera2: Math.sin(w) * 0.18, rodilla1: Math.max(0, Math.sin(w)) * 0.5, rodilla2: Math.max(0, -Math.sin(w)) * 0.5 }, salto: Math.abs(Math.sin(w)) * 18 }, t);
        pelota.objeto.visible = true;
        pelota.objeto.position.copy(p).add(v3(0.7, 0.22, 0.25));
        pelota.bola.rotation.set(0, 0, (p.x - 32.6) / 0.22);
        ver(arqueroG, ARQUERO_G, { vista: "frente", cara: "sorpresa", mirar: [-1, 0], brazos: [0.9, 0.9] }, t);
        ver(b2, v3(entre(31.0, 36.0, k), 0, 6.6), { vista: "perfil", espejo: true, cara: "sorpresa", mirar: [-1, 0], brazos: [-Math.sin(w + 1) * 0.6, Math.sin(w + 1) * 0.6], piernas: { cadera1: Math.sin(w + 1) * 0.5, cadera2: -Math.sin(w + 1) * 0.5, rodilla1: 0.5, rodilla2: 0.5 } }, t);
      } else if (id === "dos-arcos") {
        // Barbados tapa el arco de Granada: brazos abiertos sobre la línea
        ver(b2, v3(49.6, 0, 1.6), { vista: "frente", cara: "furia", brazos: [1.5, 1.5], abrir: 0.18 }, t);
        ver(b3, v3(49.6, 0, -1.4), { vista: "frente", cara: "furia", brazos: [1.5, 1.5], abrir: 0.18 }, t);
        ver(prota, v3(48.6, 0, 0.1), { vista: "frente", cara: "furia", brazos: [1.3, 1.3], abrir: 0.2 }, t);
        ver(arqueroG, v3(50.4, 0, -0.4), { vista: "frente", cara: "duda", mirar: [-1, 0] }, t);
        ver(g1, v3(44.0, 0, 2.9), { vista: "espalda", brazos: [0.5, 0.5], piernas: { cadera2: -0.25, rodilla2: 1.6 } }, t);
        pelota.objeto.visible = true;
        pelota.objeto.position.set(44.55, 0.22, 2.75);
      } else if (id === "gol-oro") {
        // el gol de oro: el de Barbados patea al arco de Granada
        const tP = tm.desde + 0.25;
        const w = t * Math.PI * 2 * 2.3;
        const k = suave(tm.desde, tP, t);
        const pos = v3(entre(42.2, 43.4, k), 0, entre(5.2, 4.6, k));
        const e = { vista: "perfil", espejo: true, cara: t > GOL_ORO ? "risa" : "furia", mirar: [-1, 0] };
        if (t < tP) e.piernas = { cadera1: Math.sin(w) * 0.5, cadera2: -Math.sin(w) * 0.5, rodilla1: 0.5, rodilla2: 0.5 };
        else { const u = Math.exp(-(t - tP) * 4); e.piernas = { cadera1: mezcla(0.15, 1.25, u), rodilla1: 0.1, cadera2: 0.1, rodilla2: 0.1 }; e.brazos = t > GOL_ORO + 0.2 ? [2.6, 2.6] : [-0.9, 1.0]; }
        ver(b2, pos, e, t);
        ver(arqueroG, v3(49.0, 0, 0.6), { vista: "frente", cara: t > tP ? "sorpresa" : "normal", brazos: [0.9, 0.9], mirar: [-1, 0] }, t);
        const pb = pelotaGol(t, v3(43.95, 0.22, 4.75), v3(50.7, 1.1, -1.2), v3(51.2, 0.22, -1.0), tP, GOL_ORO);
        pelota.objeto.visible = true;
        pelota.objeto.position.copy(pb.pos);
        pelota.bola.rotation.set(0, 0, -pb.giro);
        fotografos.forEach((f, i) => ver(f, fotoEn(1)[i], { vista: "frente", cara: "normal", brazos: [-2.85, -2.85], codo: 0.6 }, t));
      } else if (id === "afuera") {
        // Granada en el piso; Barbados festeja atrás (sin marcador a la vista)
        ver(g1, v3(41.0, 0, 3.0), { vista: "frente", cara: "sudor", brazos: [0.1, 0.1], squash: 0.05 }, t);
        ver(g2, v3(42.6, 0, 4.4), { vista: "frente", cara: "sudor", brazos: [2.7, 2.7], codo: 1.2 }, t);
        const salto = (i) => Math.abs(Math.sin(t * 7 + i)) * 26;
        ver(b2, v3(45.5, 0, 0.8), { vista: "frente", cara: "risa", brazos: [2.6, 2.6], salto: salto(0) }, t);
        ver(b3, v3(46.8, 0, 2.4), { vista: "frente", cara: "risa", brazos: [2.4, 2.8], salto: salto(1.4) }, t);
        ver(prota, v3(47.2, 0, -0.6), { vista: "frente", cara: "risa", brazos: [2.8, 2.3], salto: salto(2.2) }, t);
      }
      void tn;
    }

    function calleEn(t, tm) {
      const id = tm.id;
      // hinchas detrás del alambrado, puteando
      const lugares = [[-2.6, 0], [-1.6, 1], [-0.4, 0], [0.8, 1], [1.9, 0], [-3.4, 2]];
      hinchasArg.forEach((h, i) => {
        const [x, esc] = lugares[i];
        const pos = calle.escalon(esc, x).add(CALLE);
        const g = Math.sin(t * 6 + i * 1.7);
        // en la segunda toma cambian de gesto: todos con los dos brazos arriba, sacudiendo el alambrado
        const sacude = id === "hincha-2" ? Math.sin(t * 14 + i) : null;
        const brazos = sacude !== null ? [2.7 + sacude * 0.2, 2.7 - sacude * 0.2] : i % 2 ? [2.5 + g * 0.25, 0.4] : [2.3 + g * 0.3, 2.5 - g * 0.3];
        ver(h, pos.clone().add(v3(sacude !== null ? sacude * 0.03 : 0, 0, 0)), { vista: "frente", cara: "furia", mirar: [-0.2 + (i % 3) * 0.2, 0.1], brazos, codo: sacude !== null ? 0.6 : 0.3, salto: sacude !== null ? Math.abs(sacude) * 8 : 0 }, t, tCancha);
      });
      // el defensor de Barbados en el baúl
      if (id === "baul" || id === "cta-duna") {
        // la tapa baja justo en "Duna" y queda entreabierta: le asoman los pies (medias de Barbados) y patalea
        const k = id === "baul" ? suave(TAPA - 0.3, TAPA + 0.02, t) : 1;
        duna.tapa(1 - k * 0.93);
        pies.visible = k > 0.85;
        const pataleo = Math.sin(t * 11);
        // para arriba y hacia atrás, así se ven desde la cámara (y patalean)
        pies.children.forEach((pie, i) => { pie.rotation.z = -0.75 + (i ? -1 : 1) * pataleo * 0.22; });
        if (id === "baul") {
          // adentro del baúl, de la cintura para arriba; la tapa le cae encima (se agacha apenas)
          const pos = duna.baul.clone().add(duna.grupo.position).add(v3(-0.12, -0.62 - k * 0.35, 0));
          if (k < 0.85) ver(prota, pos, { vista: "frente", cara: t > TAPA - 0.5 ? "sorpresa" : "sudor", mirar: [0.6, 0.3], brazos: t > TAPA - 0.5 ? [1.6, 1.6] : [0.2, 0.2] }, t, tSodio);
        } else {
          prota.objeto.visible = false;
          // golpea la tapa desde adentro
          const golpe = Math.max(0, Math.sin((t - tm.desde) * 14)) * (Math.floor((t - tm.desde) * 2.2) % 2 === 0 ? 1 : 0);
          duna.tapa(0.07 + golpe * 0.05);
          duna.grupo.position.y = CALLE.y + golpe * 0.02;
        }
      } else {
        pies.visible = false;
      }
    }

    function cuartoEn(t, tm) {
      // el enfermo sentado en la cama (la frazada le tapa las piernas); el verdugo al lado con el té
      const cab = cama.grupo.position.clone().add(cama.cabecera).add(CUARTO);
      const g = Math.sin(t * 2.4);
      ver(enfermo, cab.clone().add(v3(0, 0.05, 0.05)), { vista: "frente", cara: "sudor", mirar: [0.6, -0.1], brazos: [0.2, 0.2] }, t, tVelador);
      if (tm.id !== "viernes") ver(verdugo, CUARTO.clone().add(v3(0.62, 0, -1.15)), { vista: "frente", cara: "normal", mirar: [-0.8, 0.1 + g * 0.05], brazos: [0.2, 0.75], codo: 0.9 }, t, tVelador);
    }

    function prensaEn(t, tm) {
      const furia = tm.id === "tecnico" || tm.id === "tecnico-2";
      ver(tecnico, PRENSA.clone().add(v3(0, 0, -0.55)), { vista: "frente", cara: furia ? "furia" : "normal", mirar: furia ? [0, 0] : [-0.4, 0], brazos: furia ? [0.6, 0.15] : [0.3, 0.3], codo: furia ? 1.2 : 0 }, t, tPrensa);
      // fotógrafos de espaldas, adelante
      // periodistas sentados de espaldas, adelante y a los costados (solo asoman cabeza, hombros y la cámara)
      [[-0.2, 1.6], [0.2, 1.75], [1.5, 1.0]].forEach(([x, z], i) => ver(fotografos[i], PRENSA.clone().add(v3(x, -0.75, z)), { vista: "espalda", cara: "normal", brazos: [-2.6, -2.6], codo: 0.6, sinSombra: true }, t, tPrensa));
    }

    // flashes en la sala de prensa: ráfagas cortas a tiempos fijos
    const FLASHES = [0.15, 0.62, 0.9, 1.5, 1.72, 2.4, 3.1, 3.3, 4.0, 4.6].map((d) => corte(12) + d);
    const flashEn = (t) => FLASHES.reduce((m, f) => Math.max(m, t >= f ? Math.exp(-(t - f) * 22) : 0), 0);

    // el plan de la página derecha se dibuja de a un paso, al ritmo de la frase 11
    const PLAN = [P(11, "gol").desde, P(11, "empatando").desde, P(11, "alargue").desde, P(11, "alcanzaba").desde];
    function oficinaEn(t, tm) {
      const plan = Math.max(1, PLAN.filter((x) => t >= x).length);
      libro.pintar(t >= SELLO + 0.05 ? 1 : 0, tm.id === "plan" ? plan : t > corte(12) ? 4 : 0);
      // el sello cae de arriba (fuera de cuadro) sobre la página izquierda y se va: solo existe en ese momento
      const ix = libro.izquierda.clone().add(libro.grupo.position);
      const d = t - SELLO;
      sello.grupo.visible = d > -0.22 && d < 0.4;
      // baja 18 cm (no pasa pegado a la cámara) y después se va para arriba y a la derecha, fuera de cuadro
      const sube = d < 0.12 ? 0 : (d - 0.12) / 0.28;
      const alto = d < 0 ? (-d / 0.22) ** 2 * 0.18 : sube * sube * 0.22;
      sello.grupo.position.copy(ix).add(v3(0.03 + sube * sube * 0.4, alto, -0.02));
      sello.grupo.rotation.set(0, -0.22, 0);
      // la silla vacía gira despacio, como si alguien se acabara de ir
      silla.grupo.rotation.y = tm.id === "silla-vacia" ? -0.55 + Math.sin((t - corte(13)) * 0.9) * 0.45 : -0.55;
    }

    // ---------- un cuadro ----------
    return function dibujarEn(t) {
      const tm = tomaEn(t);
      const lugar = LUGAR[tm.id];
      for (const [k, g] of Object.entries(lugares)) g.visible = k === lugar;
      duna.grupo.visible = lugar === "calle";
      duna.grupo.position.y = CALLE.y;
      elenco.forEach((p) => (p.objeto.visible = false));
      pelota.objeto.visible = false;

      const cam = recorrido.en(t);
      camara.position.copy(cam.pos);
      const dist = cam.pos.distanceTo(cam.mira);
      const foco = cam.mira.clone().setY(0);

      // luz y "revelado" de cada lugar
      revelado.vineta.value = base.vineta;
      revelado.saturacion.value = base.saturacion;
      revelado.tonoSombras.value.copy(base.sombras);
      revelado.tonoLuces.value.copy(base.luces);
      velador.luz.intensity = 0;
      lampEsc.luz.intensity = 0;
      calle.luces.farol.intensity = 0;
      calle.luces.torre.intensity = 0;
      flash.intensity = 0;
      relleno.intensity = 0;
      if (lugar === "estadio") {
        const { hora, focos } = luzEstadio(t);
        luz.aplicar({ hora, focos, foco, radioSombra: clamp(dist * 0.9, 9, 75), tiempo: t });
        tinte.copy(tSol).lerp(tCrep, clamp(hora / 0.5)).lerp(tNoche, clamp((hora - 0.5) / 0.5)).lerp(tFocos, focos * 0.75);
        estadio.actualizar(t, { focos, tinteHinchada: tinte.clone().multiplyScalar(0.9), agite: 0.35, noche: clamp((hora - 0.55) / 0.4) });
        estadioEn(t, tm);
      } else if (lugar === "calle") {
        // fantasía del narrador: noche de sodio, viñeta fuerte y un poco de sepia
        luz.aplicar({ hora: 1, focos: 0, foco, radioSombra: 14, tiempo: t });
        calle.luces.farol.intensity = 45;
        calle.luces.torre.intensity = 55;
        revelado.vineta.value = 0.5;
        revelado.saturacion.value = 1.05;
        revelado.tonoSombras.value.set("#a89ad8");
        revelado.tonoLuces.value.set("#ffe2b8");
        tinte.copy(tm.id === "baul" || tm.id === "cta-duna" ? tSodio : tCancha);
        calleEn(t, tm);
      } else if (lugar === "cuarto") {
        luz.aplicar({ hora: 1, focos: 0, foco, radioSombra: 9, tiempo: t });
        velador.luz.intensity = 7;
        relleno.position.copy(CUARTO).add(v3(1.2, 2.0, 1.6));
        relleno.intensity = 1.6;
        tinte.copy(tVelador);
        cuartoEn(t, tm);
      } else if (lugar === "prensa") {
        luz.aplicar({ hora: 0.85, focos: 0.6, foco, radioSombra: 9, tiempo: t });
        flash.intensity = flashEn(t) * 60;
        relleno.position.copy(PRENSA).add(v3(0.3, 2.1, 2.4));
        relleno.intensity = 6;
        tinte.copy(tPrensa).multiplyScalar(1 + flashEn(t) * 0.5);
        prensaEn(t, tm);
      } else if (lugar === "oficina") {
        luz.aplicar({ hora: 1, focos: 0, foco, radioSombra: 9, tiempo: t });
        lampEsc.luz.intensity = 4.5;
        if (tm.id === "silla-vacia") { relleno.position.copy(OFICINA).add(v3(0.4, 1.9, 0.3)); relleno.intensity = 5; }
        else { relleno.position.copy(OFICINA).add(v3(0.6, 2.0, 1.2)); relleno.intensity = 3; }
        revelado.vineta.value = 0.34;
        tinte.copy(tOficina);
        oficinaEn(t, tm);
      }

      motor.dibujar(t, (tt) => recorrido.en(tt));
    };
  });
}

// para revisar las tomas fuera del navegador (tiempos y física de cámara)
export { tomas };
