// REEL #2 · River–Boca: ¿qué título vale más? (Polémica, estilo 2: manual/animacion.md)
// Guion gráfico: ../escenas.md. Los tiempos salen de la voz (tiempos.js, generado desde tiempos.json):
// cada toma y cada golpe están atados a una palabra, así que si cambia la voz se corren solos.
//
// Motor liviano: cancha de atardecer del piloto, personajes y utilería en cartón (motor/personaje.js,
// motor/utileria.js, motor/2d/dibujos.js), historieta encima (motor/2d/comic.js). Sin narrador en pantalla.

import * as THREE from "three";
import { crearMotorLiviano, montar } from "./motor/nucleo.js";
import { crearCanchaLiviana } from "./motor/lugar/cancha.js";
import { crearPersonaje, estadoEn, posePatada, poseCorrida, poseEstirada, resorte } from "./motor/personaje.js";
import { crearPelota3D } from "./motor/pelota.js";
import { crearRecorrido } from "./motor/camara.js";
import { bordeDesdeSol, ovalo } from "./motor/plano.js";
import { crearUtileria, crearBalanza, sostener } from "./motor/utileria.js";
import { montarComic, destello, impacto, sacudon, lineasVelocidad, lineasFoco, polvo, lluvia, icono, marcoTele, estela } from "./motor/2d/comic.js";
import { clamp, mezcla, suave, hash } from "./motor/azar.js";
import TIEMPOS from "./tiempos.js";

// ---------- tiempos atados a la voz ----------
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
function W(n, palabra, k = 0, fin = false) {
  const ws = TIEMPOS.frases[n - 1].palabras.filter((w) => norm(w.texto) === norm(palabra));
  const w = ws[Math.min(k, ws.length - 1)];
  if (!w) throw new Error(`escena: no encuentro "${palabra}" en la frase ${n}`);
  return fin ? w.hasta : w.desde;
}
const F = (n) => TIEMPOS.frases[n - 1];
const entre = (a, b) => (F(a).hasta + F(b).desde) / 2; // corte en la pausa entre dos frases
const DUR = TIEMPOS.duracion;

// cortes
const C = {
  gancho: 0,
  aplasta: W(1, "el", 1),
  reaccion: W(1, "sudamericana"),
  marcador: W(1, "si"),
  carrera: W(1, "gano", 1),
  remate: W(1, "penales") + 0.06,
  pregunta: W(1, "tiene"),
  tele: entre(1, 2),
  pina: W(2, "mas"),
  podio: W(2, "despues"),
  final: entre(2, 3),
  papa: entre(3, 4),
  eco: W(4, "de"),
  noEsSuyo: W(4, "sin"),
  boca20: entre(4, 5),
  alambrado: entre(5, 6),
  hombros: W(6, "y"),
  acuna: W(6, "importante"),
  velorio: entre(6, 7),
  esconde: W(7, "mejor"),
  cheque: W(7, "seguro") - 0.07,
  almanaque: entre(7, 8),
  arana: W(8, "desde"),
  sombra: entre(8, 9),
  cae: W(9, "una"),
  vuelo: W(9, "pesa") + 0.03 + 0.1, // corte al de River en el aire, catapultado
  choque: entre(9, 10),
  explica: W(10, "explicando"),
  arbol: W(10, "el", 1),
  cta: entre(10, 11),
};

// golpes
const G = {
  aterriza: 0.3, // el de River cae en su platillo
  clava: W(1, "arriba") + 0.02, // la Clausura aplasta a la Sudamericana
  frena: W(1, "sudamericana") + 0.36,
  sorpresa: W(1, "sudamericana") + 0.5,
  furia: W(1, "gano", 0),
  roja: W(1, "boca"),
  patea: W(1, "penales") + 0.02,
  red: W(1, "penales") + 0.4,
  pinazo: W(2, "importante") + 0.02,
  separa: W(2, "torneo"), // el presidente se para en la tele
  bajaLib: W(2, "copa") + 0.06,
  ponCla: W(2, "despues") + 0.36,
  panza: W(3, "un"),
  besoEco: W(4, "haberla"),
  guino: W(4, "tocado"),
  dos: W(5, "2"),
  cero: W(5, "0"),
  agarra: W(6, "river") + 0.25,
  llora: W(6, "este"),
  levanta: W(6, "lo"),
  beso: W(6, "ganar"),
  saca: W(7, "seguro"),
  telas: W(8, "2007"),
  pesa: W(9, "pesa") + 0.03,
  choca: W(10, "choco") + 0.02,
  sale: W(10, "borracho"),
  hic1: W(10, "explicando") + 0.3,
  hic2: W(10, "que", 1) + 0.1,
  fuerte: W(10, "fuerte"),
  aterrizaCTA: W(11, "mandaselo") + 0.3,
  bonk: W(11, "river") + 0.03,
};

// ---------- lugares ----------
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const BAL = v3(22, 0, -26); // la balanza gigante
const PED = v3(40, 0, -24); // pedestal y podio
const MAR = v3(52, 0, -30); // marcador de lamparitas
const PRE = v3(34, 0, -10); // mesa de conferencia (en la tele)
const PAPA = v3(26, 0, -14); // papá primerizo
const ALA = v3(12, 0, -20); // alambrado
const VEL = v3(8, 0, 14); // velorio (a contraluz)
const ALM = v3(46, 0, -12); // almanaque
const ARB = v3(30, 0, 18); // árbol del choque

// Encuadre: la cámara a distancia `d` del punto, a una altura que deja el piso del sujeto en ~1.150 px
// (los subtítulos van abajo, de 1.240 a 1.380) y mirando un poco hacia abajo.
const TH = Math.tan(THREE.MathUtils.degToRad(20)); // fov 40
function cam(punto, d, { ang = 0, alto = 0.3, sube = 0, fov = 40, lado = 0 } = {}) {
  const th = Math.atan(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * (190 / 960));
  const h = alto * d;
  const p = Math.atan(alto) - th;
  const dir = v3(Math.sin(ang), 0, Math.cos(ang));
  const der = v3(Math.cos(ang), 0, -Math.sin(ang));
  const pos = punto.clone().addScaledVector(dir, d).add(v3(0, h + sube, 0)).addScaledVector(der, lado);
  const mira = punto.clone().add(v3(0, h - d * Math.tan(p) + sube, 0)).addScaledVector(der, lado);
  return { pos: [pos.x, pos.y, pos.z], mira: [mira.x, mira.y, mira.z], fov };
}
// toma: de un encuadre a otro (dolly con peso)
function toma(id, desde, hasta, a, b = a, extra = {}) {
  return { id, desde, hasta, mov: "dolly", fov: a.fov, arranca: 0.25, frena: 0.4, desdePos: a.pos, hastaPos: b.pos, desdeMira: a.mira, hastaMira: b.mira, ...extra };
}

// penal (geometría del piloto)
const PATEA = v3(14.6, 0, 3.0);
const ARQ0 = v3(-0.35, 0, 0.4);
const ARQ1 = v3(-0.35, 0, 2.4); // se tira para el otro lado
const RED = v3(-1.32, 1.0, -1.75);

const tomas = [
  toma("gancho", C.gancho, C.aplasta, cam(BAL.clone().add(v3(0, 0.25, 0)), 9.4, { alto: 0.3 }), cam(BAL.clone().add(v3(0, 0.25, 0)), 9.0, { alto: 0.3 }), { arranca: 0 }),
  toma("aplasta", C.aplasta, C.reaccion, cam(PED.clone().add(v3(0.25, 0, 0)), 6.4, { ang: -0.12 }), cam(PED.clone().add(v3(0.25, 0, 0)), 6.0, { ang: -0.14 })),
  toma("reaccion", C.reaccion, C.marcador, cam(PED.clone().add(v3(-0.4, 0, 0)), 7.6, { ang: 0.22 }), cam(PED.clone().add(v3(-0.4, 0, 0)), 7.2, { ang: 0.2 })),
  toma("marcador", C.marcador, C.carrera, cam(MAR, 9.5, { alto: 0.12, sube: 0.6 }), cam(MAR, 9.0, { alto: 0.12, sube: 0.7 })),
  { id: "carrera", desde: C.carrera, hasta: C.remate, mov: "dolly", fov: 42, arranca: 0, frena: 0.55,
    desdePos: [19.6, 1.3, 10.8], hastaPos: [14.3, 1.3, 10.8], desdeMira: [19.4, 0.62, 3.0], hastaMira: [14.1, 0.62, 3.0] },
  { id: "remate", desde: C.remate, hasta: C.pregunta, mov: "dolly", fov: 24.5, arranca: 0, frena: 0.6,
    desdePos: [17.6, 1.7, 6.3], hastaPos: [17.2, 1.68, 6.1], desdeMira: [0.0, 1.05, -0.2], hastaMira: [0.0, 1.05, -0.2] },
  toma("pregunta", C.pregunta, C.tele, cam(BAL.clone().add(v3(0.15, 0.3, 0)), 8.0, { alto: 0.3, ang: 0.08 }), cam(BAL.clone().add(v3(0.15, 0.3, 0)), 7.7, { alto: 0.3, ang: 0.08 })),
  toma("tele", C.tele, C.pina, cam(PRE.clone().add(v3(0, 0.62, -0.4)), 4.3, { alto: 0.12 }), cam(PRE.clone().add(v3(0, 0.62, -0.4)), 4.0, { alto: 0.12 })),
  toma("pina", C.pina, C.podio, cam(PRE.clone().add(v3(0.1, 0.62, -0.4)), 3.9, { alto: 0.1 }), cam(PRE.clone().add(v3(0.1, 0.62, -0.4)), 3.7, { alto: 0.1 })),
  toma("podio", C.podio, C.final, cam(PED.clone().add(v3(-0.3, 0, 0.3)), 7.8, { alto: 0.28 }), cam(PED.clone().add(v3(-0.3, 0, 0.3)), 7.4, { alto: 0.28 })),
  toma("final", C.final, C.papa, cam(MAR.clone().add(v3(0.1, 0, 2.6)), 7.4, { alto: 0.2, ang: -0.06 }), cam(MAR.clone().add(v3(0.1, 0, 2.6)), 7.0, { alto: 0.2, ang: -0.07 })),
  toma("papa", C.papa, C.eco, cam(PAPA, 5.2, { ang: 0.15 }), cam(PAPA, 4.8, { ang: 0.13 })),
  toma("eco", C.eco, C.noEsSuyo, cam(PAPA.clone().add(v3(0.36, 0.95, 0)), 3.9, { alto: 0.05 }), cam(PAPA.clone().add(v3(0.36, 0.95, 0)), 3.7, { alto: 0.05 })),
  toma("noEsSuyo", C.noEsSuyo, C.boca20, cam(PAPA.clone().add(v3(0.2, 0, -0.6)), 6.2, { ang: -0.1 }), cam(PAPA.clone().add(v3(0.2, 0, -0.6)), 5.9, { ang: -0.1 })),
  toma("boca20", C.boca20, C.alambrado, cam(MAR.clone().add(v3(-0.1, 0, 2.6)), 7.4, { alto: 0.2, ang: 0.07 }), cam(MAR.clone().add(v3(-0.1, 0, 2.6)), 7.0, { alto: 0.2, ang: 0.07 })),
  toma("alambrado", C.alambrado, C.hombros, cam(ALA.clone().add(v3(0.2, 0, -0.2)), 4.3, { ang: -0.1 }), cam(ALA.clone().add(v3(0.2, 0, -0.2)), 4.0, { ang: -0.12 })),
  toma("hombros", C.hombros, C.acuna, cam(PRE.clone().add(v3(0, 0.62, -0.4)), 4.2, { alto: 0.12 }), cam(PRE.clone().add(v3(0, 0.62, -0.4)), 4.0, { alto: 0.12 })),
  toma("acuna", C.acuna, C.velorio, cam(PRE.clone().add(v3(-0.05, 0.78, -0.4)), 3.2, { alto: 0.1 }), cam(PRE.clone().add(v3(-0.05, 0.78, -0.4)), 3.0, { alto: 0.1 })),
  toma("velorio", C.velorio, C.esconde, cam(VEL, 6.2, { ang: Math.PI / 2, lado: 0.45 }), cam(VEL, 5.8, { ang: Math.PI / 2, lado: 0.45 })),
  toma("esconde", C.esconde, C.cheque, cam(VEL.clone().add(v3(1.2, 0, -0.85)), 4.8, { ang: Math.PI / 2 + 0.15 }), cam(VEL.clone().add(v3(1.2, 0, -0.85)), 4.6, { ang: Math.PI / 2 + 0.15 })),
  toma("cheque", C.cheque, C.almanaque, cam(VEL.clone().add(v3(1.2, 0, -0.85)), 4.6, { ang: Math.PI / 2 + 0.05 }), cam(VEL.clone().add(v3(1.2, 0, -0.85)), 4.4, { ang: Math.PI / 2 + 0.05 })),
  toma("almanaque", C.almanaque, C.arana, cam(ALM.clone().add(v3(-0.2, 0, 0.3)), 6.6, { ang: 0.1 }), cam(ALM.clone().add(v3(-0.2, 0, 0.3)), 6.1, { ang: 0.1 })),
  toma("arana", C.arana, C.sombra, cam(ALM.clone().add(v3(-0.5, 0.15, 0.8)), 4.3, { ang: 0.08 }), cam(ALM.clone().add(v3(-0.5, 0.15, 0.8)), 4.15, { ang: 0.08 })),
  toma("sombra", C.sombra, C.cae, cam(BAL.clone().add(v3(-0.95, 1.2, 0)), 5.6, { alto: 0.25, ang: -0.08 }), cam(BAL.clone().add(v3(-0.95, 1.2, 0)), 5.35, { alto: 0.25, ang: -0.08 })),
  toma("cae", C.cae, C.vuelo, cam(BAL.clone().add(v3(0.1, 0.3, 0)), 8.6, { alto: 0.3 }), cam(BAL.clone().add(v3(0.1, 0.3, 0)), 8.2, { alto: 0.3 })),
  // el de River sale catapultado: contrapicado al cielo, se va achicando hasta ser una estrellita
  toma("vuelo", C.vuelo, C.choque, { pos: [BAL.x + 0.7, 1.6, BAL.z + 10.5], mira: [BAL.x + 0.9, 5.4, BAL.z - 2], fov: 40 }, { pos: [BAL.x + 0.7, 1.75, BAL.z + 10.2], mira: [BAL.x + 0.95, 6.2, BAL.z - 2.5], fov: 40 }),
  toma("choque", C.choque, C.explica, cam(ARB.clone().add(v3(1.35, 0, 0)), 9.6, { alto: 0.24 }), cam(ARB.clone().add(v3(1.35, 0, 0)), 9.2, { alto: 0.24 })),
  toma("explica", C.explica, C.arbol, cam(ARB.clone().add(v3(2.0, 0, 0.6)), 4.6, { ang: 0.25 }), cam(ARB.clone().add(v3(2.0, 0, 0.6)), 4.4, { ang: 0.25 })),
  toma("arbol", C.arbol, C.cta, cam(ARB.clone().add(v3(0.2, 0.2, 0.3)), 8.0, { alto: 0.22, ang: -0.12 }), cam(ARB.clone().add(v3(0.2, 0.2, 0.3)), 7.6, { alto: 0.22, ang: -0.14 })),
  toma("cta", C.cta, DUR + 0.1, cam(BAL.clone().add(v3(0.4, 0.5, 2.2)), 8.6, { alto: 0.28, ang: 0.3 }), cam(BAL.clone().add(v3(0.4, 0.5, 2.2)), 8.2, { alto: 0.28, ang: 0.3 })),
];
const tomaEn = (t) => { let e = tomas[0]; for (const tm of tomas) if (t >= tm.desde) e = tm; return e; };

// ---------- vestuario (sin escudos: se reconocen por los colores) ----------
const RIVER = { camiseta: { base: "#f6f4ef", detalle: "#d8262b", diseno: "banda" }, short: "#1b181d", medias: "#f6f4ef", rayaMedia: "#d8262b", piel: "#e2a77c", pelo: "rapado", colorPelo: "#2a1d16", alto: 1.5 };
const BOCA = { camiseta: { base: "#1d44b4", detalle: "#ffd21a", diseno: "pecho" }, short: "#1d44b4", medias: "#1d44b4", rayaMedia: "#ffd21a", piel: "#b0764c", pelo: "rulos", alto: 1.5 };
const PRESI = { camiseta: { base: "#27304f", detalle: "#f4f1ea", diseno: "traje", corbata: "#d8262b", faja: "#d8262b" }, mangaLarga: true, short: "#27304f", medias: "#17151c", rayaMedia: "#17151c", botines: "#101014", piel: "#eab48c", pelo: "rapado", colorPelo: "#a3a3ad", bigote: true, alto: 1.62 };
// los dardos 2 y 3 son comparaciones genéricas ("el viudo", "el que chocó"): cartones que NO se confunden con el presidente
// (sin faja, sin bigote, sin pelo gris, otro traje). El presidente real nunca aparece haciendo algo que sea delito.
const VIUDO = { camiseta: { base: "#1c1a22", detalle: "#f4f1ea", diseno: "traje", corbata: "#101014" }, mangaLarga: true, short: "#1c1a22", medias: "#17151c", rayaMedia: "#17151c", botines: "#101014", piel: "#c68a5e", pelo: "rapado", colorPelo: "#241c1a", alto: 1.52 };
const CHOFER = { camiseta: { base: "#e9a23b", detalle: "#c47c1c", diseno: "costados" }, short: "#3b5d8f", medias: "#f2f2f2", rayaMedia: "#f2f2f2", botines: "#5a3a22", piel: "#f0c29c", pelo: "rulos", colorPelo: "#b5602a", alto: 1.5 };
const ARQUERO = { camiseta: { base: "#22a35a", detalle: "#111111", diseno: "pecho", mangas: "#22a35a" }, short: "#151515", medias: "#22a35a", rayaMedia: "#111111", piel: "#5e3a26", pelo: "rapado", arquero: true, guantes: "#f2f2f2", alto: 1.8 };

// ---------- poses de esta historia ----------
const sal = (t, f = 12) => (Math.floor(t * f) % 2 ? 1 : -1);
// festejo: saltitos con los puños arriba, un brazo distinto del otro (nada de pose en T)
function poseFestejo(t, { fase = 0, alto = 150, ritmo = 2.3 } = {}) {
  const u = ((t * ritmo + fase) % 1 + 1) % 1;
  const aire = Math.sin(u * Math.PI);
  const n = Math.floor(t * ritmo + fase);
  const a = n % 2 ? [2.75, 2.15] : [2.2, 2.8];
  return {
    vista: "frente", brazos: a, codo: -0.55, abrir: 0.08 + aire * 0.1,
    piernas: { cadera1: -0.15 - aire * 0.35, rodilla1: aire * 0.9, cadera2: 0.15 + aire * 0.25, rodilla2: aire * 0.5 },
    salto: aire * alto, squash: u < 0.12 ? 0.12 * (1 - u / 0.12) : -0.07 * aire, habla: true,
  };
}
// colgado de los brazos, pataleando
function poseColgado(t, { fuerza = 1 } = {}) {
  const p = sal(t, 10) * 0.6 * fuerza;
  return { vista: "frente", brazos: [2.95, 2.85], codo: -0.15, piernas: { cadera1: -0.1 + p, rodilla1: 0.4 + Math.max(0, p), cadera2: 0.1 - p, rodilla2: 0.4 + Math.max(0, -p) }, vida: 0.4, sinSombra: true };
}

// ---------- armado ----------
export function iniciar(tl) {
  const canvas = document.getElementById("gl");
  return montar("video-002", async () => {
    await Promise.all([document.fonts.load('900 80px "Archivo Black"'), document.fonts.load("900 80px Montserrat")]).catch(() => {});

    const motor = crearMotorLiviano({ canvas, fps: 30 });
    const { escena, camara } = motor;
    const cancha = crearCanchaLiviana(escena);

    // elenco
    const riv = crearPersonaje({ ...RIVER, sal: 3 });
    const boc = crearPersonaje({ ...BOCA, sal: 4 });
    const pre = crearPersonaje({ ...PRESI, sal: 5 });
    const viu = crearPersonaje({ ...VIUDO, sal: 6 });
    const arq = crearPersonaje({ ...ARQUERO, sal: 7 });
    const cho = crearPersonaje({ ...CHOFER, sal: 8 });
    const elenco = [riv, boc, pre, viu, arq, cho];
    // utilería
    const U = (tipo, op) => crearUtileria(tipo, op);
    const sud = U("copa", { alto: 0.72, sal: 21, base: { tipo: "sud" } });
    const cla = U("copa", { alto: 0.72, sal: 22, base: { tipo: "cla" } });
    const lib = U("copa", { alto: 1.25, sal: 23, base: { tipo: "lib" }, anchoSombra: 0.7 });
    const pedestal = U("pedestal", { alto: 1.0, sal: 24 });
    const podio = U("podio", { alto: 1.3, sal: 25, anchoSombra: 0.95 });
    const marcador = U("marcador", { alto: 3.4, sal: 26, anchoSombra: 0.9 });
    const mesa = U("mesa", { alto: 1.6, sal: 27, sombra: false });
    const fondoPrensa = U("fondoPrensa", { alto: 2.8, sal: 28, sombra: false });
    const globos = U("globos", { alto: 1.25, sal: 29, sombra: false });
    const eco = U("ecografia", { alto: 0.34, sal: 30, sombra: false });
    const ecoGrande = U("ecografia", { alto: 0.62, sal: 31, sombra: false, res: 1024 });
    const botella = U("botella", { alto: 0.36, sal: 32, sombra: false });
    const cheque = U("cheque", { alto: 0.72, sal: 33, sombra: false, res: 1024 });
    const panuelo = U("panuelo", { alto: 0.36, sal: 44, sombra: false });
    const cajon = U("cajon", { alto: 1.05, sal: 34, anchoSombra: 0.8 });
    const retrato = U("retrato", { alto: 1.75, sal: 35, anchoSombra: 0.5 });
    const vela1 = U("vela", { alto: 1.3, sal: 36, anchoSombra: 1.4 });
    const vela2 = U("vela", { alto: 1.3, sal: 37, anchoSombra: 1.4 });
    const alambrado = U("alambrado", { alto: 2.5, sal: 38, anchoSombra: 0.95 });
    const almanaque = U("almanaque", { alto: 2.3, sal: 39, anchoSombra: 0.6 });
    const arana = U("arana", { alto: 1.6, sal: 40, sombra: false });
    const arbol = U("arbol", { alto: 3.6, sal: 41, anchoSombra: 0.7 });
    const auto = U("auto", { alto: 1.25, sal: 42, anchoSombra: 0.85 });
    const utileria = [panuelo, sud, cla, lib, pedestal, podio, marcador, mesa, fondoPrensa, globos, eco, ecoGrande, botella, cheque, cajon, retrato, vela1, vela2, alambrado, almanaque, arana, arbol, auto];
    const balanza = crearBalanza({ alto: 2.6, brazo: 1.1, altoPlatillo: 1.0 });
    balanza.objeto.position.copy(BAL);
    const sombraCae = ovalo({ ancho: 0.9, largo: 0.32 });
    const pelota = crearPelota3D({ radio: 0.22, plana: true });
    for (const o of [...elenco, ...utileria]) escena.add(o.objeto);
    escena.add(balanza.objeto, sombraCae, pelota.objeto, pelota.sombra);

    const recorrido = crearRecorrido(tomas);
    window.__motor = { escena, motor, THREE, fisica: recorrido.fisica(), problemas: recorrido.verificar(cancha.obstaculos), C, G };

    // ---------- un cuadro ----------
    let T = 0, borde = null;
    const pj = (p, pos, e) => { p.objeto.visible = true; p.objeto.position.copy(pos); p.ponerBorde(borde); p.actualizar(T, e, camara); return p; };
    const ut = (u, pos, e = {}) => { u.objeto.visible = true; if (pos) u.objeto.position.copy(pos); u.ponerBorde(borde); u.actualizar(T, e, camara); return u; };
    const enMano = (u, p, mano = "der", e = {}, op = {}) => { u.objeto.visible = true; u.ponerBorde(borde); u.actualizar(T, e, camara); sostener(u, p, camara, { mano, ...op }); return u; };

    // estado de la balanza en cada momento (ángulo > 0: baja el platillo de la derecha, el de River)
    const ARRIBA = 0.42;
    function anguloBalanza(t) {
      if (t < G.aterriza) return -0.3 + 0.02 * Math.sin(t * 9);
      if (t < G.pesa) {
        const d = t - G.aterriza;
        return mezcla(-0.3, ARRIBA, 1 - Math.exp(-d * 18)) + 0.1 * Math.exp(-d * 5) * Math.sin(d * 15) + 0.012 * Math.sin(t * 2.2);
      }
      const d = t - G.pesa;
      return mezcla(ARRIBA, -0.46, 1 - Math.exp(-d * 22)) - 0.11 * Math.exp(-d * 5) * Math.sin(d * 16);
    }
    // la Sudamericana del gancho: sale disparada al cielo y vuelve en "pesa más"
    function sudGancho(t) {
      const plato = balanza.platillo("izq", 0.2);
      if (t < G.aterriza) return { pos: plato, e: {} };
      if (t < C.cae) {
        const d = t - G.aterriza;
        return { pos: plato.clone().add(v3(-0.6 * d, 11 * d - 3 * d * d, 0)), e: { giro: d * 9 } };
      }
      // cae del cielo en línea recta hasta el plato
      const u = (t - G.pesa) ;
      if (u < 0) { const k = -u; return { pos: balanza.platillo("izq", 0.05).add(v3(0, 4.9 * k * k + 14 * k, 0)), e: { giro: -k * 3 } }; }
      return { pos: balanza.platillo("izq", 0.05), e: { squash: 0.3 * resorte(u, 22, 6) } };
    }

    function poner(t) {
      T = t;
      const tm = tomaEn(t);
      const ce = recorrido.en(t);
      motor.ponerCamara(camara, ce);
      cancha.actualizar(t, camara, { agite: 0.8 });
      borde = bordeDesdeSol(camara);
      for (const o of [...elenco, ...utileria]) o.objeto.visible = false;
      balanza.objeto.visible = false;
      sombraCae.visible = false;
      pelota.objeto.visible = false; pelota.sombra.visible = false;
      ESCENAS[tm.id]?.(t, t - tm.desde);
      return ce;
    }

    // ---------- las escenas ----------
    const ESCENAS = {
      // 1. GANCHO: el de River cae en su platillo y la Sudamericana sale volando
      gancho(t) {
        balanza.objeto.visible = true;
        const d = t - G.aterriza;
        balanza.actualizar(t, { angulo: anguloBalanza(t), tiemblaDer: d > 0 ? 3 * Math.exp(-d * 4) * Math.sin(d * 25) : 0 }, camara);
        balanza.ponerBorde(borde);
        const pDer = balanza.platillo("der", 0.12), pIzq = balanza.platillo("izq", 0);
        // la Clausura en su platillo
        ut(cla, balanza.platillo("der", -0.24), { sinSombra: true });
        // el de River
        if (d < 0) {
          const h = 0.5 - 5.55 * t * t;
          pj(riv, pDer.clone().add(v3(0, h, 0.05)), { vista: "frente", cara: "risa", brazos: [2.75, 2.1], codo: -0.6, abrir: 0.12, piernas: { cadera1: -0.45, rodilla1: 1.2, cadera2: 0.4, rodilla2: 0.9 }, squash: -0.08, habla: true, sinSombra: true });
        } else {
          pj(riv, pDer.clone().add(v3(0, 0, 0.05)), { ...poseFestejo(t, { alto: d < 0.4 ? 0 : 60, ritmo: 2.8 }), cara: "risa", squash: 0.2 * resorte(d, 18, 6), sinSombra: true });
        }
        // el de Boca: agarrado del borde de su platillo; cuando sube, queda colgado
        const ojos = estadoEn(t, [[0, { cara: "risa" }], [G.aterriza + 0.04, { cara: "sorpresa" }], [G.aterriza + 0.45, { cara: "desorbitados" }]]);
        if (d < 0) pj(boc, v3(pIzq.x - 0.1, 0, pIzq.z + 0.04), { vista: "frente", cara: ojos.cara, brazos: [0.25, 2.95], codo: -0.1, mirar: [0.6, -0.2], habla: true, squash: ojos.squash });
        else {
          const y = Math.max(0, pIzq.y - 1.22);
          pj(boc, v3(pIzq.x, y, pIzq.z + 0.04), { ...poseColgado(t), cara: ojos.cara, mirar: [0, -1], squash: ojos.squash + 0.12 * resorte(d, 16, 5) });
        }
        const s = sudGancho(t);
        ut(sud, s.pos, { ...s.e, sinSombra: true });
      },

      // 2. el presidente levanta la Clausura y la clava encima de la Sudamericana
      aplasta(t) {
        ut(pedestal, PED);
        const tope = PED.clone().add(v3(0, 0.875, 0));
        const dS = t - G.clava;
        const chata = dS < 0 ? 0 : 0.46 + 0.12 * resorte(dS, 24, 7);
        ut(sud, tope.clone().add(v3(0, 0, 0.02)), { squash: chata, sinSombra: true });
        const sitio = PED.clone().add(v3(0.95, 0, 0.12));
        const k = clamp((t - C.aplasta) / (G.clava - 0.12 - C.aplasta));
        if (dS < -0.12) {
          // levanta con las dos manos, se echa para atrás (amague)
          const kk = 1 - Math.pow(1 - k, 2);
          const e = { vista: "frente", cara: "risa", brazos: [mezcla(0.9, 2.85, kk), mezcla(0.9, 2.85, kk)], codo: mezcla(-2.3, 0.35, kk), inclinar: 0.14 * kk, squash: 0.1 * kk - 0.04, habla: true };
          pj(pre, sitio, e);
          enMano(cla, pre, "dos", { sinSombra: true }, { subir: mezcla(-0.33, 0, kk) });
        } else if (dS < 0.05) {
          // ¡zas!: se tira encima del pedestal
          const u = clamp((dS + 0.12) / 0.14);
          pj(pre, sitio, { vista: "frente", cara: "risa", brazos: [mezcla(2.85, 1.5, u), mezcla(2.85, 0.6, u)], codo: mezcla(0.35, -0.6, u), inclinar: mezcla(0.14, -0.3, u), squash: -0.1 * u });
          const arriba = pre.manos().izq.clone().add(pre.manos().der).multiplyScalar(0.5);
          const fin = tope.clone().add(v3(0, 0.72 * (1 - chata), 0.04));
          ut(cla, arriba.lerp(fin, u * u), { sinSombra: true });
        } else {
          // queda orgulloso, con las manos en la cintura
          pj(pre, sitio, { vista: "frente", cara: "risa", brazos: [0.75, 0.75], codo: -1.5, inclinar: -0.3 * Math.exp(-dS * 6), squash: 0.12 * resorte(dS, 16, 6), habla: true });
          ut(cla, tope.clone().add(v3(0, 0.72 * (1 - chata), 0.04)), { sinSombra: true, squash: 0.15 * resorte(dS, 20, 7) });
        }
      },

      // 3. entra el de Boca, ve su copa chata y se pone rojo (escala en una sola dirección)
      reaccion(t, d) {
        ut(pedestal, PED);
        const tope = PED.clone().add(v3(0, 0.875, 0));
        ut(sud, tope.clone().add(v3(0, 0, 0.02)), { squash: 0.46, sinSombra: true });
        ut(cla, tope.clone().add(v3(0, 0.72 * 0.54, 0.04)), { sinSombra: true });
        pj(pre, PED.clone().add(v3(0.95, 0, 0.12)), { vista: "frente", cara: "risa", brazos: [0.75, 0.75], codo: -1.5, habla: true, mirar: [-1, 0] });
        const fin = PED.clone().add(v3(-1.0, 0, 0.25));
        const caras = estadoEn(t, [[0, { cara: "normal" }], [G.sorpresa, { cara: "sorpresa" }], [G.furia, { cara: "furia" }], [G.roja, { cara: "roja" }]]);
        if (t < G.frena) {
          const k = (G.frena - t) / (G.frena - C.reaccion);
          pj(boc, fin.clone().add(v3(-3.0 * k, 0, 0.4 * k)), { ...poseCorrida(t, { pasos: 3.2 }), espejo: true, cara: "normal" });
        } else {
          const f = t - G.frena;
          const tiembla = t > G.roja ? sal(t, 15) * 0.05 : 0;
          pj(boc, fin, {
            vista: "frente", cara: caras.cara, mirar: [1, 0.3], brazos: t < G.furia ? [0.5, 0.5] : [0.2 + tiembla, 0.2 - tiembla], codo: t < G.furia ? 0.3 : 1.3, abrir: t > G.furia ? 0.12 : 0.04,
            squash: caras.squash + 0.16 * resorte(f, 18, 6) + (t > G.roja ? 0.05 * sal(t, 15) : 0), inclinar: -0.1 * Math.exp(-f * 5), habla: t > G.furia,
          });
        }
      },

      // 4. marcador 0-0
      marcador(t) {
        ut(marcador, MAR, { izq: "RIVER", der: "CENTRAL", gi: "0", gd: "0", parpadea: true });
      },

      // 5a. el penal: carrera, amague y zapatazo
      carrera(t) {
        const e = posePatada(t, G.patea, { corrida: { pasos: 2.9 } });
        const vel = 7.8, tPlanta = G.patea - 0.36;
        let x;
        if (t < tPlanta) x = PATEA.x + 0.55 + vel * (tPlanta - t);
        else if (t < G.patea) x = PATEA.x + 0.55 * (1 - suave(tPlanta, G.patea, t));
        else x = PATEA.x - 0.35 * (1 - Math.exp(-(t - G.patea) * 6));
        const caras = estadoEn(t, [[0, { cara: "normal" }], [tPlanta, { cara: "risa" }]]);
        pj(riv, v3(x, 0, PATEA.z), { ...e, cara: caras.cara, mirar: [-1, 0.25], squash: (e.squash || 0) + (caras.squash || 0) });
        pelota.objeto.visible = pelota.sombra.visible = true;
        const pb = pelotaPenal(t, x);
        pelota.ubicar(pb.pos, pb.giro);
      },
      // 5b. la pelota a la red, el arquero para el otro lado
      remate(t) {
        const lateral = ARQ1.clone().sub(ARQ0);
        let e = poseEstirada(t, C.remate - 0.05, { lado: -1, vuelo: 0.42, largo: 1.0, alto: 0.6 });
        const k = clamp((e.desliz || 0) / -1.3);
        pj(arq, ARQ0.clone().addScaledVector(lateral, k), { ...e, desliz: 0, cara: t < G.red ? "sorpresa" : "desorbitados", mirar: [-0.6, 0] });
        pelota.objeto.visible = pelota.sombra.visible = true;
        const pb = pelotaPenal(t, PATEA.x);
        pelota.ubicar(pb.pos, pb.giro);
        let kr = 0;
        const dg = t - G.red;
        if (dg > 0) kr = dg < 0.12 ? Math.sin((dg / 0.12) * (Math.PI / 2)) : Math.exp(-(dg - 0.12) * 2.6) * Math.cos((dg - 0.12) * 12);
        cancha.arco.golpe(kr, RED.z, RED.y, dg > 0 ? { a: 0.2 * Math.exp(-dg * 2), fase: dg * 24 } : null);
      },

      // 6. ¿tiene razón?: River abajo, canchero; Boca colgado mirando al cielo
      pregunta(t) {
        balanza.objeto.visible = true;
        balanza.actualizar(t, { angulo: anguloBalanza(t) }, camara);
        balanza.ponerBorde(borde);
        const pDer = balanza.platillo("der", 0.1), pIzq = balanza.platillo("izq", 0);
        pj(riv, pDer.clone().add(v3(0, 0, 0.05)), { vista: "frente", cara: "risa", brazos: [0.3, 2.7], codo: -0.2, habla: true, sinSombra: true, mirar: [-1, -0.3] });
        enMano(cla, riv, "der", { sinSombra: true }, { subir: 0 });
        pj(boc, v3(pIzq.x, Math.max(0, pIzq.y - 1.22), pIzq.z + 0.04), { ...poseColgado(t, { fuerza: 0.7 }), cara: "sudor", mirar: [0, -1] });
      },

      // 7-8. en la tele: el presidente en la conferencia; puñetazo en "importante"
      tele(t) { prensa(t, { modo: "habla" }); },
      pina(t) { prensa(t, { modo: "pina" }); },
      hombros(t) { prensa(t, { modo: "hombros" }); },
      acuna(t) { prensa(t, { modo: "acuna" }); },

      // 9. el podio: baja la Libertadores al 1, la Clausura al 2, la Sudamericana rebota al 3
      podio(t, d) {
        ut(podio, PED);
        const top1 = PED.clone().add(v3(0, 1.0, 0.03)), top2 = PED.clone().add(v3(-1.0, 0.65, 0.03)), top3 = PED.clone().add(v3(1.0, 0.44, 0.03));
        // Libertadores: baja del cielo
        const dl = t - G.bajaLib;
        if (dl < 0) { if (dl > -0.32) ut(lib, top1.clone().add(v3(0, -dl * 18, 0)), { sinSombra: true }); }
        else ut(lib, top1, { sinSombra: true, squash: 0.2 * resorte(dl, 20, 6) });
        // Sudamericana: arriba de todo hasta que la Libertadores la saca; rebota al 3
        if (dl < 0) ut(sud, top1, { sinSombra: true });
        else {
          const u = clamp(dl / 0.42);
          const p = top1.clone().lerp(top3, u);
          p.y += Math.sin(u * Math.PI) * 0.9;
          ut(sud, p, { sinSombra: true, giro: u < 1 ? -u * 6.28 : 0, squash: u >= 1 ? 0.25 * resorte(dl - 0.42, 22, 7) : 0 });
        }
        // el presidente: pone la Clausura en el 2 y señala el cielo
        const sitio = PED.clone().add(v3(-1.55, 0, 0.6));
        if (t < G.ponCla) {
          const k = clamp((t - C.podio) / (G.ponCla - C.podio));
          pj(pre, sitio, { vista: "frente", cara: "risa", brazos: [0.4, mezcla(2.6, 1.45, k)], codo: 0, inclinar: 0.1 * k, habla: true });
          enMano(cla, pre, "der", { sinSombra: true }, { subir: -0.05 });
        } else {
          const f = t - G.ponCla;
          ut(cla, top2, { sinSombra: true, squash: 0.15 * resorte(f, 20, 7) });
          const senala = t > G.bajaLib - 0.35;
          pj(pre, sitio, { vista: "frente", cara: t > G.bajaLib + 0.05 ? "desorbitados" : "risa", brazos: senala ? [0.35, -2.95] : [0.4, -0.3], codo: 0.1, habla: true, mirar: [0.4, -1], squash: 0.1 * resorte(f, 16, 6) });
        }
      },

      // 10. "sin hacer un gol": festeja frente al 0-0 y se mete la pelota abajo de la camiseta
      final(t) {
        ut(marcador, MAR, { izq: "RIVER", der: "CENTRAL", gi: "0", gd: "0", extra: "PENALES 4-2" });
        const sitio = MAR.clone().add(v3(0.6, 0, 2.6));
        const dp = t - G.panza;
        if (dp < -0.2) {
          pj(riv, sitio, { ...poseFestejo(t, { alto: 170, ritmo: 2.2 }), cara: "risa" });
          pelota.objeto.visible = pelota.sombra.visible = true;
          pelota.ubicar(sitio.clone().add(v3(0.55, 0.22 + Math.abs(Math.sin(t * 7)) * 0.35, 0.3)), t * 8);
        } else if (dp < 0) {
          const u = (dp + 0.2) / 0.2;
          pj(riv, sitio, { vista: "frente", cara: "risa", brazos: [0.6, 0.6], codo: -2.2, squash: 0.1, habla: true });
          pelota.objeto.visible = pelota.sombra.visible = true;
          const p = sitio.clone().add(v3(0.55, 0.22, 0.3)).lerp(sitio.clone().add(v3(0, 0.75, 0.2)), u);
          p.y += Math.sin(u * Math.PI) * 0.5;
          pelota.ubicar(p, t * 8);
        } else {
          // acuna la panza: los brazos en la panza y se mece; dedo a la boca
          const mece = Math.sin(dp * 7) * 0.14;
          pj(riv, sitio, { vista: "frente", cara: "risa", panza: true, brazos: [0.6 + mece, 0.6 - mece], codo: -2.2, squash: 0.18 * resorte(dp, 18, 6), habla: true, inclinar: mece * 0.6 });
        }
      },

      // 11. dardo 1: padre primerizo
      papa(t, d) {
        pj(riv, PAPA, { ...poseFestejo(t, { alto: 120, ritmo: 2.0 }), brazos: [2.6 + 0.1 * sal(t, 6), 2.2 + 0.25 * Math.sin(t * 9)], codo: -0.3, cara: "risa", habano: true });
        enMano(globos, riv, "izq", {}, { delante: -0.05, subir: -0.05 });
        enMano(eco, riv, "der", {}, { subir: 0.08, delante: 0.1 });
      },
      // 12. la ecografía de cerca: rulos y camiseta azul y oro
      eco(t, d) {
        pj(riv, PAPA, { vista: "frente", cara: "risa", brazos: [0.5, 2.45 + 0.06 * Math.sin(t * 9)], codo: -0.25, habano: true, habla: true, mirar: [0.6, -0.4] });
        enMano(ecoGrande, riv, "der", { guino: t > G.besoEco - 0.25, giro: 0.03 * Math.sin(t * 5) }, { subir: 0.05, delante: 0.12 });
      },
      // 13. no es suyo: el de River besa la ecografía y atrás pasa el de Boca, en puntas de pie, y guiña
      noEsSuyo(t, d) {
        const sitio = PAPA.clone().add(v3(0.3, 0, -0.2));
        const besa = t > G.besoEco;
        pj(riv, sitio, { vista: "frente", cara: "risa", brazos: besa ? [1.75, 1.75] : [0.9, 0.9], codo: besa ? -1.1 : -2.3, habano: !besa, habla: true, squash: besa ? 0.06 * Math.sin(t * 20) : 0 });
        enMano(eco, riv, "dos", {}, { subir: besa ? 0.12 : -0.16, delante: 0.14 });
        enMano(globos, riv, "izq", {}, { delante: -0.25, subir: 0.2 });
        // el de Boca, atrás, cruza de derecha a izquierda en puntas de pie; en "tocado" mira a cámara y guiña
        const atras = PAPA.clone().add(v3(2.7, 0, -2.4));
        const x = mezcla(0, -2.4, (t - C.noEsSuyo) / (C.boca20 - C.noEsSuyo));
        const g = t > G.guino - 0.05 && t < G.guino + 0.5;
        if (g) pj(boc, atras.clone().add(v3(x, 0, 0)), { vista: "frente", cara: "guiño", brazos: [0.3, 2.3], codo: -0.4, mirar: [0, 0], habla: true, squash: 0.08 * resorte(t - G.guino, 18, 6) });
        else pj(boc, atras.clone().add(v3(x, 0, 0)), { ...poseCorrida(t, { pasos: 2.2, fuerza: 0.55 }), salto: 18 + 26 * Math.abs(Math.sin(t * 7)), cara: "risa", inclinar: 0.05 });
      },

      // 14. Boca ganó la suya 2 a 0
      boca20(t) {
        const gi = t >= G.dos ? "2" : " ", gd = t >= G.cero ? "0" : " ";
        ut(marcador, MAR, { izq: "BOCA", der: "MINEIRO", gi, gd });
        const sitio = MAR.clone().add(v3(-0.5, 0, 2.6));
        pj(boc, sitio, { ...poseFestejo(t, { alto: 130, ritmo: 2.1 }), brazos: [2.75, 2.75], codo: -0.7, cara: "risa" });
        enMano(sud, boc, "dos", { sinSombra: true }, { subir: 0.1 });
      },

      // 15. River no jugó la Libertadores: afuera del alambrado
      alambrado(t, d) {
        ut(alambrado, ALA, { paso: 130 });
        ut(lib, ALA.clone().add(v3(-0.62, 0, 0.95)), {});
        const caras = estadoEn(t, [[0, { cara: "sorpresa" }], [G.llora, { cara: "llanto" }]]);
        const agarra = t > G.agarra;
        const baja = t > G.llora ? clamp((t - G.llora) / 0.5) : 0;
        pj(riv, ALA.clone().add(v3(0.35, 0, -0.32)), {
          vista: "frente", cara: caras.cara, mirar: [-1, 0.4],
          brazos: agarra ? [1.6 + 0.08 * sal(t, 10), 2.75] : [0.4, 0.4], codo: agarra ? 0.05 : 0.3,
          squash: caras.squash + (agarra && t - G.agarra < 0.3 ? 0.12 * resorte(t - G.agarra, 20, 6) : 0) + 0.1 * baja, habla: t > G.llora,
          alzar: -0.25 * baja,
        });
      },

      // 18. dardo 2: el viudo
      velorio(t) {
        velorio(t);
        pj(viu, VEL.clone().add(v3(1.2, 0, -0.85)), { vista: "frente", cara: "llanto", brazos: [2.6, 0.3], codo: -2.6, habla: true, vida: 1.4, squash: 0.04 * sal(t, 6) });
        enMano(panuelo, viu, "izq", {}, { delante: 0.1 });
      },
      esconde(t) {
        velorio(t);
        const sitio = VEL.clone().add(v3(1.2, 0, -0.85));
        pj(viu, sitio, { vista: "frente", cara: "llanto", brazos: [2.6, 0.35], codo: -2.6, habla: true, vida: 1.4, squash: 0.04 * sal(t, 6) });
        enMano(panuelo, viu, "izq", {}, { delante: 0.1 });
        // la punta del cheque asoma por detrás, del lado de la mano que no se ve
        const asoma = clamp((t - C.esconde) / 0.5);
        ut(cheque, sitio.clone().add(v3(-0.4, 0.5 + 0.05 * Math.sin(t * 6), 0.3 + 0.22 * asoma)), { giro: 0.3, escala: 0.85, dorso: true });
      },
      cheque(t, d) {
        velorio(t);
        const sitio = VEL.clone().add(v3(1.2, 0, -0.85));
        pj(viu, sitio, { vista: "frente", cara: "risa", brazos: [1.75, 1.75], codo: -0.9, habla: true, squash: 0.16 * resorte(d, 16, 6) - 0.06, salto: 40 * Math.max(0, Math.sin(d * 9)) });
        enMano(cheque, viu, "dos", {}, { delante: 0.25, subir: -0.42 });
      },

      // 21-22. desde 2007: el almanaque con telarañas y la araña
      almanaque(t, d) {
        ut(almanaque, ALM, { telarana: 0.55 });
        const sitio = ALM.clone().add(v3(-0.75, 0, 0.8));
        const fr = Math.sin(t * 14);
        pj(boc, sitio, { vista: "frente", cara: "risa", brazos: [0.9 + fr * 0.15, 0.9 - fr * 0.15], codo: -2.3, habla: true, mirar: [0.3, 0.6] });
        enMano(sud, boc, "dos", { sinSombra: true }, { subir: -0.5, delante: 0.12 });
      },
      arana(t, d) {
        ut(almanaque, ALM, { telarana: mezcla(0.55, 1.0, clamp((t - G.telas) / 0.4)) });
        const sitio = ALM.clone().add(v3(-0.75, 0, 0.8));
        const caras = estadoEn(t, [[0, { cara: "risa" }], [G.telas + 0.05, { cara: "sudor" }]]);
        pj(boc, sitio, { vista: "frente", cara: caras.cara, brazos: [0.9, 0.9], codo: -2.3, habla: true, mirar: [0.4, -0.6], squash: caras.squash });
        enMano(sud, boc, "dos", { sinSombra: true, telarana: clamp((t - G.telas) / 0.5) }, { subir: -0.5, delante: 0.12 });
        // la araña baja frente a la cara
        const b = clamp((t - C.arana) / (G.telas - C.arana + 0.05));
        const y = mezcla(4.2, 2.95, 1 - Math.pow(1 - b, 3)) + 0.04 * Math.sin(t * 5);
        ut(arana, sitio.clone().add(v3(0.32, y, 0.35)), { giro: 0.06 * Math.sin(t * 3) });
      },

      // 23-24. para mí no: la Sudamericana vuelve del cielo y da vuelta la balanza
      sombra(t) { balanzaFinal(t); },
      cae(t) { balanzaFinal(t); },
      vuelo(t) { balanzaFinal(t); },

      // 25-27. dardo 3: el borracho y el árbol
      choque(t, d) {
        arbolito(t);
        const dc = t - G.choca;
        const tope = ARB.x + 1.55;
        const x = dc < 0 ? tope - 15 * dc : tope + 0.35 * (1 - Math.exp(-dc * 9)) - 0.12 * resorte(dc, 10, 4);
        ut(auto, v3(x, 0, ARB.z + 0.25), { chocado: dc > 0 ? 1 : 0, rueda: dc < 0 ? -t * 30 : 0, squash: dc > 0 ? -0.1 * resorte(dc, 18, 6) : 0 });
        if (t > G.sale - 0.05) {
          const s = clamp((t - G.sale + 0.05) / 0.35);
          const tamb = Math.sin(t * 5) * 0.16;
          pj(cho, v3(x + 0.55, mezcla(-0.75, 0, 1 - Math.pow(1 - s, 3)), ARB.z - 0.35), { vista: "frente", cara: "borracho", brazos: [0.3 + tamb, 2.4], codo: -0.4, giro: tamb, habla: true, mirar: [-0.5, 0.2], sinSombra: s < 1 });
          enMano(botella, cho, "der", {}, { delante: 0.05 });
        }
      },
      explica(t) {
        arbolito(t);
        ut(auto, v3(ARB.x + 1.9, 0, ARB.z + 0.25), { chocado: 1 });
        const tamb = Math.sin(t * 4.2) * 0.13;
        pj(cho, v3(ARB.x + 2.0, 0, ARB.z + 0.75), { vista: "frente", cara: "borracho", brazos: [1.75 + 0.1 * Math.sin(t * 7), 0.4], codo: 0.1, giro: tamb, habla: true, mirar: [-1, 0] });
        enMano(botella, cho, "der", {}, { delante: 0.05 });
      },
      arbol(t, d) {
        arbolito(t, { inclina: 0.12 * Math.exp(-d * 2.5) * Math.cos(d * 7) });
        ut(auto, v3(ARB.x + 1.9, 0, ARB.z + 0.25), { chocado: 1 });
        const tamb = Math.sin(t * 4.2) * 0.12;
        pj(cho, v3(ARB.x + 1.35, 0, ARB.z + 0.9), { vista: "frente", cara: "borracho", brazos: [1.65, 0.5], codo: 0.05, giro: tamb, habla: true, mirar: [-1, 0], squash: t > G.fuerte ? 0.1 * resorte(t - G.fuerte, 16, 6) : 0 });
        enMano(botella, cho, "der", {}, { delante: 0.05 });
      },

      // 28. CTA: el de River vuelve del cielo y le cae la copa en la cabeza
      cta(t, d) {
        balanza.objeto.visible = true;
        balanza.actualizar(t, { angulo: -0.46 }, camara);
        balanza.ponerBorde(borde);
        ut(sud, balanza.platillo("izq", 0.05), { sinSombra: true });
        const pIzq = balanza.platillo("izq", 0);
        pj(boc, v3(pIzq.x + 0.05, 0, pIzq.z + 0.3), { ...poseFestejo(t, { alto: 60, ritmo: 1.8 }), brazos: [2.6, 0.4], cara: "risa" });
        const suelo = BAL.clone().add(v3(0.75, 0, 1.1));
        const da = t - G.aterrizaCTA;
        if (da < 0) {
          const y = -da * 14 - 0;
          if (y < 9) pj(riv, suelo.clone().add(v3(0, y, 0)), { vista: "frente", cara: "desorbitados", brazos: [2.9, 2.2], codo: -0.2, piernas: { cadera1: -0.6, rodilla1: 0.4, cadera2: 0.5, rodilla2: 1.0 }, giro: 0.3 + da * 3, sinSombra: false });
        } else {
          // tirado en el pasto, panza arriba, pataleando; la Clausura le cae en la cabeza
          const e = poseEstirada(G.aterrizaCTA - 0.42 + Math.min(da, 2), G.aterrizaCTA - 0.42, { lado: 1, vuelo: 0.42, largo: 0, alto: 0 });
          pj(riv, suelo, { ...e, desliz: 0, cara: "desorbitados", mirar: [0, -0.5] });
          const cabeza = riv.punto(380, 300);
          const db = t - G.bonk;
          if (db < 0) { if (db > -0.5) ut(cla, cabeza.clone().add(v3(0, -db * 8, 0.05)), { giro: db * 8, sinSombra: true }); }
          else {
            const p = cabeza.clone().add(v3(0.25 * Math.min(db, 0.4) * 2.5, Math.max(-0.3, 0.6 * db * 4 - 9 * db * db), 0.1));
            p.y = Math.max(0, p.y);
            ut(cla, p, { giro: 0.6 + db * 4 });
          }
        }
      },
    };

    // ---- piezas compartidas ----
    function pelotaPenal(t, xPie) {
      const desde = v3(PATEA.x - 0.3, 0.22, PATEA.z + 0.18);
      if (t < G.patea) {
        const toque = (t * 1.45) % 1;
        const delante = mezcla(0.5 + Math.sin(toque * Math.PI) * 0.3, 0.3, suave(G.patea - 0.45, G.patea - 0.05, t));
        return { pos: v3(xPie - delante, 0.22, PATEA.z + 0.18), giro: t * 22 };
      }
      const sale = G.patea + 1.5 / 30;
      if (t < sale) return { pos: desde.clone(), giro: 0 };
      if (t < G.red) {
        const u = (t - sale) / (G.red - sale);
        const p = desde.clone().lerp(RED, u);
        p.y += Math.sin(u * Math.PI) * 0.55;
        return { pos: p, giro: -u * 60 };
      }
      const dg = t - G.red;
      const fin = v3(-1.45, 0.22, -1.95);
      const u = 1 - Math.exp(-dg * 6);
      const p = RED.clone().add(v3(-Math.min(1, dg * 8), 0, 0)).lerp(fin, u);
      return { pos: p, giro: -60 - dg * 20 };
    }

    function prensa(t, { modo }) {
      ut(fondoPrensa, PRE.clone().add(v3(0, 0, -1.3)));
      const sitio = PRE.clone().add(v3(0, 0, -0.45));
      let micro = 0, tumba = 0;
      if (modo === "habla") {
        const dpar = t - G.separa;
        if (dpar < 0) {
          const g = Math.floor(t * 2.6) % 3;
          const br = g === 0 ? [0.9, 0.3] : g === 1 ? [0.35, 1.15] : [1.25, 1.25];
          pj(pre, sitio, { vista: "frente", cara: t > W(2, "es") ? "risa" : "normal", brazos: br, codo: 0.9, habla: true, mirar: [0.2, 0] });
        } else {
          // se para de golpe en "torneo" y levanta el dedo, como quien dice algo importantísimo
          const k = 1 - Math.pow(1 - clamp(dpar / 0.14), 3);
          pj(pre, sitio, { vista: "frente", cara: "risa", brazos: [0.45, mezcla(1.25, 2.85, k)], codo: mezcla(0.9, -0.15, k), habla: true, mirar: [0.1, 0], alzar: 0.24 * k, squash: 0.14 * resorte(dpar, 18, 6) - 0.06 * (1 - k) });
          micro = 0.35 * Math.max(0, Math.sin(Math.min(dpar, 0.25) / 0.25 * Math.PI));
        }
      } else if (modo === "pina") {
        const dp = t - G.pinazo;
        const brazo = dp < -0.17 ? 1.4 : dp < 0 ? mezcla(1.4, 2.9, (dp + 0.17) / 0.17) : 0.55;
        micro = dp > 0 ? Math.max(0, Math.sin(Math.min(dp, 0.35) / 0.35 * Math.PI)) * 1.0 : 0;
        // el de la izquierda salta y se cae de costado (rebota un poco)
        tumba = dp > 0.08 ? Math.min(1, (dp - 0.08) / 0.16) - (dp > 0.24 ? 0.12 * resorte(dp - 0.24, 20, 7) : 0) : 0;
        pj(pre, sitio, { vista: "frente", cara: dp > 0 ? "desorbitados" : "risa", brazos: [0.4, brazo], codo: dp < 0 ? -0.4 : 0.6, habla: true, alzar: 0.24, squash: dp > 0 ? 0.12 * resorte(dp, 18, 6) : 0, inclinar: dp > 0 ? 0.08 : -0.05 });
      } else if (modo === "hombros") {
        const dh = t - C.hombros;
        const levanta = t > G.levanta;
        pj(pre, sitio, { vista: "frente", cara: "duda", brazos: levanta ? [1.25, 2.75] : [1.25, 1.25], codo: levanta ? -0.4 : 1.05, abrir: 0.04, habla: true, squash: 0.12 * resorte(dh, 18, 6) });
        if (levanta) enMano(cla, pre, "der", { sinSombra: true }, { subir: 0.1, delante: 0.1 });
      } else if (modo === "acuna") {
        const db = t - G.beso;
        const mece = Math.sin(t * 6.5);
        const sube = db > -0.15 ? clamp((db + 0.15) / 0.15) : 0;
        pj(pre, sitio, { vista: "frente", cara: "risa", brazos: [1.2 + mece * 0.15 + sube * 0.9, 1.2 - mece * 0.15 + sube * 0.9], codo: -1.9 + sube * 0.8, habla: true, inclinar: mece * 0.06 });
        enMano(cla, pre, "dos", { sinSombra: true, giro: (Math.PI / 2) * (1 - sube) + mece * 0.25 }, { subir: -0.1 + sube * 0.12, delante: 0.14 });
      }
      ut(mesa, PRE, { mic: micro, tumba });
    }

    function velorio(t) {
      ut(cajon, VEL);
      ut(retrato, VEL.clone().add(v3(-0.55, 0, 0.3)));
      ut(vela1, VEL.clone().add(v3(0.1, 0, 1.25)));
      ut(vela2, VEL.clone().add(v3(0.3, 0, -1.4)));
    }

    function arbolito(t, { inclina = 0 } = {}) {
      const dc = t - G.choca;
      const sacude = dc > 0 && dc < 1.2 ? 0.05 * Math.exp(-dc * 4) * Math.sin(dc * 30) : 0;
      ut(arbol, ARB, { curita: t > G.choca + 0.3, giro: sacude - inclina });
    }

    function balanzaFinal(t) {
      balanza.objeto.visible = true;
      const dp = t - G.pesa;
      balanza.actualizar(t, { angulo: anguloBalanza(t), tiemblaIzq: dp > 0 ? 3 * Math.exp(-dp * 4) * Math.sin(dp * 25) : 0 }, camara);
      balanza.ponerBorde(borde);
      const pDer = balanza.platillo("der", 0.1), pIzq = balanza.platillo("izq", 0);
      // la sombra de lo que viene del cielo, creciendo en el platillo de Boca
      if (dp < 0 && t > C.sombra) {
        sombraCae.visible = true;
        const k = clamp((t - C.sombra) / (G.pesa - C.sombra));
        sombraCae.position.copy(balanza.platillo("izq", 0.05)).add(v3(0, 0.03, 0));
        sombraCae.scale.setScalar(0.3 + 0.9 * k * k);
        sombraCae.material.opacity = 0.3 + 0.6 * k;
        const f = new THREE.Vector3().subVectors(camara.position, sombraCae.position); f.y = 0;
        sombraCae.rotation.set(-Math.PI / 2, 0, Math.atan2(f.x, f.z));
      }
      const s = sudGancho(t);
      if (t > G.pesa - 0.5) ut(sud, s.pos, { ...s.e, sinSombra: true });
      // el de Boca: colgado, mira arriba; cuando cae la copa, baja con su platillo y festeja
      const carasB = estadoEn(t, [[0, { cara: "sudor" }], [C.cae + 0.5, { cara: "sorpresa" }], [G.pesa + 0.12, { cara: "risa" }]]);
      if (dp < 0) pj(boc, v3(pIzq.x, Math.max(0, pIzq.y - 1.22), pIzq.z + 0.04), { ...poseColgado(t, { fuerza: 0.6 }), cara: carasB.cara, mirar: [0, -1], squash: carasB.squash });
      else {
        const y = Math.max(0, pIzq.y - 1.22);
        pj(boc, v3(pIzq.x, y, pIzq.z + 0.04), y > 0.02 ? { ...poseColgado(t, { fuerza: 0.4 }), cara: carasB.cara, squash: carasB.squash } : { ...poseFestejo(t, { alto: 70, ritmo: 2.6 }), cara: carasB.cara, squash: carasB.squash + 0.15 * resorte(dp - 0.1, 18, 6) });
      }
      // el de River: tranquilo en su platillo bajo... hasta que sale catapultado
      if (dp < 0) {
        pj(riv, pDer.clone().add(v3(0, 0, 0.05)), { vista: "frente", cara: t > G.pesa - 0.35 ? "sorpresa" : "risa", brazos: [-0.55, 2.6], codo: 1.8, habla: true, sinSombra: true, mirar: [-1, -0.8] });
        enMano(cla, riv, "der", { sinSombra: true }, { subir: 0.18 });
      } else {
        // sube y se aleja hacia el fondo (en la toma "vuelo" se lo ve achicarse hasta ser una estrellita)
        const vuela = pDer.clone().add(v3(0.3 * dp, Math.max(0, 15 * dp - 4 * dp * dp), 0.05 - 7 * dp * dp));
        if (dp < 0.06) vuela.copy(pDer).add(v3(0, 0, 0.05));
        pj(riv, vuela, { vista: "frente", cara: "desorbitados", brazos: [2.9, 2.2], codo: -0.2, piernas: { cadera1: -0.5, rodilla1: 0.3, cadera2: 0.6, rodilla2: 1.1 }, giro: -dp * 2.5, squash: dp < 0.06 ? 0.2 : -0.12, sinSombra: true });
        enMano(cla, riv, "der", { sinSombra: true }, { subir: 0.18 });
      }
    }

    // ---------- historieta 2D (en la línea de tiempo) ----------
    const capa = montarComic(document.getElementById("comic"));
    const plano = document.getElementById("plano");
    const enPantalla = (t, punto) => { poner(t); return motor.aPantalla(typeof punto === "function" ? punto() : punto); };
    const ABAJO = 1180; // nada de estrellas sobre los subtítulos

    // gancho: cae el de River, sale volando la copa
    {
      const p = enPantalla(G.aterriza, () => balanza.platillo("der", 0.12));
      impacto(tl, capa, G.aterriza, { x: p.x, y: Math.min(p.y, ABAJO - 150), tam: 260, dura: 0.26 });
      sacudon(tl, plano, G.aterriza, { fuerza: 26, dura: 0.26, sal: 3 });
      destello(tl, capa, G.aterriza, { cuadros: 1, fuerza: 0.35 });
      lineasVelocidad(tl, capa, { desde: G.aterriza + 0.03, hasta: Math.min(C.aplasta, G.aterriza + 0.75), punto: (t) => enPantalla(t, () => sudGancho(t).pos.clone().add(v3(0, 0.36, 0))), largo: 1.2, sal: 5 });
      const pb = enPantalla(G.aterriza + 0.5, () => boc.punto(380, 300));
      icono(tl, capa, G.aterriza + 0.5, { tipo: "exclamacion", x: pb.x + 90, y: pb.y - 110, tam: 90, dura: 0.7, sube: 40 });
    }
    // la Clausura aplasta a la Sudamericana
    {
      const p = enPantalla(G.clava + 0.01, () => PED.clone().add(v3(0, 1.1, 0)));
      impacto(tl, capa, G.clava, { x: p.x, y: p.y, tam: 300, rot: 0.4, dura: 0.3 });
      sacudon(tl, plano, G.clava, { fuerza: 24, dura: 0.24, sal: 7 });
      destello(tl, capa, G.clava, { cuadros: 1, fuerza: 0.3 });
    }
    // el de Boca frena con polvo; humo y vena hacen el resto
    {
      const p = enPantalla(G.frena, () => PED.clone().add(v3(-1.0, 0.05, 0.25)));
      polvo(tl, capa, G.frena, { x: p.x, y: Math.min(p.y, ABAJO - 40), tam: 0.7, dura: 0.6 });
      const pc = enPantalla(G.roja + 0.1, () => boc.punto(380, 300));
      lineasFoco(tl, capa, G.roja, { dura: C.marcador - G.roja, x: pc.x, y: pc.y, hueco: 330, n: 40 });
      sacudon(tl, plano, G.roja, { fuerza: 14, dura: 0.2, sal: 9 });
    }
    // penal
    {
      const desdePelota = v3(PATEA.x - 0.3, 0.22, PATEA.z + 0.18);
      const p = enPantalla(G.patea + 1 / 30, desdePelota);
      destello(tl, capa, G.patea + 1 / 30, { cuadros: 1, fuerza: 0.4 });
      impacto(tl, capa, G.patea + 1 / 30, { x: p.x, y: Math.min(p.y, ABAJO - 160), tam: 200, rot: 0.2, dura: C.remate - G.patea - 1 / 30 });
      sacudon(tl, plano, G.patea + 1 / 30, { fuerza: 24, dura: 0.24, sal: 11 });
      lineasVelocidad(tl, capa, { desde: C.remate, hasta: G.red, punto: (t) => enPantalla(t, pelotaPenal(t, PATEA.x).pos), largo: 1.0, sal: 13 });
      const pr = enPantalla(G.red, RED);
      destello(tl, capa, G.red, { cuadros: 1, color: "#ffe2b0", fuerza: 0.5 });
      impacto(tl, capa, G.red, { x: pr.x, y: pr.y, tam: 150, color: "#ffffff", rot: 0.5, dura: 0.08 });
      sacudon(tl, plano, G.red, { fuerza: 14, dura: 0.2, sal: 15 });
    }
    // ¿tiene razón?: el de Boca colgado mira al cielo
    {
      const p = enPantalla(C.pregunta + 0.2, () => boc.punto(380, 300));
      icono(tl, capa, C.pregunta + 0.15, { tipo: "pregunta", x: p.x + 110, y: p.y - 120, tam: 100, dura: C.tele - C.pregunta - 0.15, sube: 30 });
    }
    // la tele
    marcoTele(tl, capa, { desde: C.tele, hasta: C.podio });
    {
      const q = enPantalla(G.separa + 0.1, () => pre.punto(380, 260));
      icono(tl, capa, G.separa + 0.06, { tipo: "exclamacion", x: q.x + 170, y: q.y - 90, tam: 95, dura: C.pina - G.separa - 0.06, sube: 30 });
      sacudon(tl, plano, G.separa, { fuerza: 10, dura: 0.16, sal: 41 });
    }
    marcoTele(tl, capa, { desde: C.hombros, hasta: C.velorio });
    {
      const p = enPantalla(G.pinazo + 1 / 30, () => pre.manos().der);
      impacto(tl, capa, G.pinazo, { x: p.x, y: Math.min(p.y, ABAJO - 120), tam: 230, rot: 0.8, dura: 0.24 });
      sacudon(tl, plano, G.pinazo, { fuerza: 22, dura: 0.22, sal: 17 });
    }
    // el podio: la Libertadores aterriza
    {
      const p = enPantalla(G.bajaLib, () => PED.clone().add(v3(0, 1.3, 0)));
      destello(tl, capa, G.bajaLib, { cuadros: 2, color: "#fff2c0", fuerza: 0.55 });
      impacto(tl, capa, G.bajaLib, { x: p.x, y: p.y, tam: 260, rot: 0.1, dura: 0.26 });
      sacudon(tl, plano, G.bajaLib, { fuerza: 20, dura: 0.24, sal: 19 });
      for (let i = 0; i < 4; i++) {
        const q = enPantalla(G.bajaLib + 0.3 + i * 0.22, () => PED.clone().add(v3(0, 2.0, 0)));
        icono(tl, capa, G.bajaLib + 0.3 + i * 0.22, { tipo: "estrella", x: q.x + (i % 2 ? 150 : -150), y: q.y - 80 + i * 20, tam: 70, dura: 0.6, sube: 60, sal: 60 + i });
      }
      const p3 = enPantalla(G.bajaLib + 0.42, () => PED.clone().add(v3(1.0, 0.7, 0)));
      impacto(tl, capa, G.bajaLib + 0.42, { x: p3.x, y: Math.min(p3.y, ABAJO - 100), tam: 160, dura: 0.2 });
    }
    // 0-0 y el festejo de la panza
    lluvia(tl, capa, { desde: C.final + 0.2, hasta: C.papa, colores: ["#ffffff", "#d8262b", "#ffffff"], n: 30 });
    {
      const p = enPantalla(G.panza, () => riv.punto(380, 620));
      impacto(tl, capa, G.panza, { x: p.x, y: Math.min(p.y, ABAJO - 120), tam: 190, dura: 0.2 });
      for (let i = 0; i < 3; i++) {
        const q = enPantalla(G.panza + 0.25 + i * 0.3, () => riv.punto(380, 200));
        icono(tl, capa, G.panza + 0.25 + i * 0.3, { tipo: "corazon", x: q.x + (i - 1) * 130, y: q.y - 60, tam: 80, dura: 0.7, sube: 120, sal: 70 + i });
      }
    }
    // dardo 1
    {
      for (let i = 0; i < 4; i++) {
        const q = enPantalla(C.papa + 0.15 + i * 0.35, () => riv.punto(380, 200));
        icono(tl, capa, C.papa + 0.15 + i * 0.35, { tipo: "corazon", x: q.x + (i % 2 ? 170 : -170), y: q.y - 40, tam: 85, dura: 0.7, sube: 140, sal: 80 + i });
      }
      lluvia(tl, capa, { desde: C.papa, hasta: C.eco, colores: ["#8fd3ff", "#ffffff", "#5bb8f0"], n: 26 });
      const q = enPantalla(G.besoEco - 0.2, () => ecoGrande.punto(330, 230));
      icono(tl, capa, G.besoEco - 0.25, { tipo: "estrella", x: q.x - 60, y: q.y - 150, tam: 70, dura: 0.4, sube: 30 });
      const qb = enPantalla(G.besoEco + 0.05, () => eco.punto(320, 120));
      icono(tl, capa, G.besoEco + 0.05, { tipo: "corazon", x: qb.x, y: qb.y - 60, tam: 90, dura: 0.8, sube: 160 });
      const qg = enPantalla(G.guino, () => boc.punto(380, 300));
      icono(tl, capa, G.guino, { tipo: "estrella", x: qg.x + 110, y: qg.y - 60, tam: 60, dura: 0.5, sube: 20 });
    }
    // 2 a 0
    lluvia(tl, capa, { desde: G.dos - 0.1, hasta: C.alambrado, colores: ["#ffd21a", "#1d44b4", "#ffd21a"], n: 34 });
    {
      for (const [g, lado] of [[G.dos, -1], [G.cero, 1]]) {
        const p = enPantalla(g, () => MAR.clone().add(v3(lado * 0.95, 2.6, 0)));
        impacto(tl, capa, g, { x: p.x, y: p.y, tam: 150, dura: 0.18, color: "#fff3c4" });
      }
    }
    // alambrado: la Libertadores brilla del otro lado
    {
      for (let i = 0; i < 5; i++) {
        const tt = C.alambrado + 0.2 + i * 0.45;
        const q = enPantalla(tt, () => ALA.clone().add(v3(-0.62, 1.3, 0.95)));
        icono(tl, capa, tt, { tipo: "estrella", x: q.x + (i % 2 ? 120 : -110), y: q.y - 40 * (i % 3), tam: 60, dura: 0.5, sube: 40, sal: 90 + i });
      }
      sacudon(tl, plano, G.agarra, { fuerza: 10, dura: 0.18, sal: 23 });
    }
    // la tele: corazones al acunar y el beso
    for (let i = 0; i < 4; i++) {
      const tt = C.acuna + 0.2 + i * 0.4;
      const q = enPantalla(tt, () => pre.punto(380, 260));
      icono(tl, capa, tt, { tipo: "corazon", x: q.x + (i % 2 ? 160 : -160), y: q.y, tam: 80, dura: 0.7, sube: 140, sal: 100 + i });
    }
    {
      const q = enPantalla(G.beso + 0.05, () => pre.punto(380, 330));
      icono(tl, capa, G.beso + 0.05, { tipo: "corazon", x: q.x - 20, y: q.y - 100, tam: 120, dura: C.velorio - G.beso - 0.05, sube: 120 });
    }
    // dardo 2: el cheque y la lluvia de billetes
    {
      const p = enPantalla(G.saca + 0.03, () => viu.punto(380, 400));
      destello(tl, capa, G.saca, { cuadros: 2, color: "#fff2b0", fuerza: 0.45 });
      sacudon(tl, plano, G.saca, { fuerza: 18, dura: 0.22, sal: 25 });
      lluvia(tl, capa, { desde: G.saca, hasta: C.almanaque, tipo: "billetes", n: 26, caida: 1100 });
      icono(tl, capa, C.esconde + 0.5, { tipo: "exclamacion", x: p.x - 230, y: p.y - 50, tam: 80, dura: 0.6, sube: 30 });
    }
    // dardo 3: el choque
    {
      const p = enPantalla(G.choca + 0.01, () => ARB.clone().add(v3(0.4, 0.9, 0.3)));
      destello(tl, capa, G.choca, { cuadros: 2, fuerza: 0.5 });
      impacto(tl, capa, G.choca, { x: p.x, y: Math.min(p.y, ABAJO - 150), tam: 340, rot: 0.3, dura: 0.32 });
      sacudon(tl, plano, G.choca, { fuerza: 30, dura: 0.28, sal: 27 });
      lluvia(tl, capa, { desde: G.choca + 0.05, hasta: C.explica, colores: ["#3f9a2c", "#6cc040", "#2f7a20"], n: 22, caida: 700 });
      for (const [g, n] of [[G.sale + 0.3, 0], [G.hic1, 1], [G.hic2, 2]]) {
        const q = enPantalla(g, () => cho.punto(380, 260));
        icono(tl, capa, g, { tipo: "hic", x: q.x + 140, y: q.y - 80, tam: 110, dura: 0.6, sube: 120, sal: 110 + n });
      }
      // el árbol "venía fuerte": líneas de velocidad detrás (a la izquierda) y polvo
      const base = enPantalla(C.arbol + 0.05, () => ARB.clone().add(v3(0, 1.9, 0)));
      const pie = enPantalla(C.arbol + 0.05, () => ARB.clone().add(v3(-0.15, 0, 0.2)));
      estela(tl, capa, { desde: C.arbol, hasta: C.cta, x: base.x - 70, y: base.y + 60, alto: 640, largo: 380, lado: -1, n: 8, huellas: { x: pie.x, y: pie.y - 6, largo: 480, sep: 40 } });
      const pp = enPantalla(C.arbol + 0.05, () => ARB.clone().add(v3(-0.9, 0.05, 0.2)));
      polvo(tl, capa, C.arbol + 0.02, { x: pp.x, y: Math.min(pp.y, ABAJO - 40), tam: 1.0, dura: 0.65 });
      polvo(tl, capa, G.fuerte, { x: pp.x - 80, y: Math.min(pp.y, ABAJO - 40), tam: 0.8, dura: 0.5 });
    }
    // la balanza se da vuelta
    {
      lineasVelocidad(tl, capa, { desde: G.pesa - 0.4, hasta: G.pesa, punto: (t) => enPantalla(t, () => sudGancho(t).pos.clone().add(v3(0, 0.36, 0))), largo: 1.3, sal: 31 });
      const p = enPantalla(G.pesa + 0.01, () => balanza.platillo("izq", 0.05));
      impacto(tl, capa, G.pesa, { x: p.x, y: Math.min(p.y, ABAJO - 150), tam: 340, dura: C.vuelo - G.pesa }); // termina en el corte al vuelo
      destello(tl, capa, G.pesa, { cuadros: 2, fuerza: 0.5 });
      sacudon(tl, plano, G.pesa, { fuerza: 34, dura: 0.3, sal: 33 });
      lineasVelocidad(tl, capa, { desde: C.vuelo, hasta: C.choque - 0.12, punto: (t) => enPantalla(t, () => riv.punto(380, 600)), largo: 1.4, sal: 35 });
      const pv = enPantalla(C.choque - 0.14, () => riv.punto(380, 400));
      icono(tl, capa, C.choque - 0.14, { tipo: "estrella", x: pv.x, y: pv.y, tam: 110, dura: 0.14, sube: 0 });
    }
    // CTA: cae el de River y le cae la copa
    {
      const p = enPantalla(G.aterrizaCTA + 0.02, () => BAL.clone().add(v3(0.75, 0.2, 1.1)));
      polvo(tl, capa, G.aterrizaCTA, { x: p.x, y: Math.min(p.y, ABAJO - 30), tam: 1.0, dura: 0.6 });
      impacto(tl, capa, G.aterrizaCTA, { x: p.x, y: Math.min(p.y - 60, ABAJO - 140), tam: 260, dura: 0.26 });
      sacudon(tl, plano, G.aterrizaCTA, { fuerza: 26, dura: 0.26, sal: 37 });
      const pb = enPantalla(G.bonk + 0.02, () => riv.punto(380, 260));
      impacto(tl, capa, G.bonk, { x: pb.x, y: Math.min(pb.y - 30, ABAJO - 140), tam: 200, rot: 0.9, dura: 0.22 });
      for (let i = 0; i < 3; i++) icono(tl, capa, G.bonk + 0.12 + i * 0.12, { tipo: "estrella", x: pb.x - 90 + i * 90, y: Math.min(pb.y - 120, ABAJO - 200), tam: 60, dura: DUR - G.bonk - 0.12 - i * 0.12, sube: 20, sal: 120 + i });
    }

    return (t) => {
      const ce = poner(t);
      motor.dibujar(t, () => ce);
    };
  });
}
