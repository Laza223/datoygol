// Marioneta del estilo 3 (manual/animacion.md, sección 4): un jugador en SVG por partes, cada parte
// gira sobre su bisagra (cabeza en el cuello, torso en la cintura, brazo + antebrazo con la mano,
// muslo + pierna con el botín). Sombreado suave por degradé (la luz viene de la izquierda: el lado
// derecho de cada pieza es más oscuro) y nuestra identidad: cachetes, ojos grandes con brillo y un
// contorno fino de 3 px del color de la pieza oscurecido (nunca negro puro).
//
//   import { crearMarioneta } from "./motor/estilo3/marioneta.js";
//   const m = crearMarioneta({ variante: "A", piel: "trigueña", pelo: { tipo: "rulos", color: "negro" },
//                              camiseta: "#D8392B", detalle: "#FFFFFF", short: "#FFFFFF", numero: 10,
//                              barba: "corta", anteojos: true, semilla: 3 });
//   (`diseno: "banda"` o `"franja"` pinta la camiseta con el color `detalle`; sin escudos)
//   svg.appendChild(m.el);
//   m.pose.x = 540; m.pose.y = 1800; m.pose.escala = 1.4;      // los pies van en (x, y)
//   m.caras([[0, "normal"], [1, "risa"], [2.4, "canchero"]]);  // la cara cambia de golpe en cada clave
//   tl.to(m.pose, { hombroDer: 150, codoDer: 30, duration: 0.3, ease: "back.out(2)" }, 1.2); // gestos con GSAP
//   alCuadro(tl, (t) => m.actualizar(t), duracion);           // motor/estilo3/reloj.js
//
// Ángulos de la pose, en grados. "Izq" y "Der" son de la pantalla (no del personaje). En brazos y
// piernas, positivo = hacia afuera (alejarse del cuerpo); 0 = colgando. hombro 90 = brazo horizontal,
// 180 = arriba. En el codo y la rodilla, positivo dobla hacia afuera. `cuerpo` inclina el torso
// (positivo = a la derecha de la pantalla), `cabeza` suma a la inclinación viva de la cabeza.
// `vista`: 0 de frente, 1 de espaldas (cambia de golpe al pasar 0,5). `izqAtras`/`derAtras` en 1
// mandan ese brazo detrás del torso. `mirX`/`mirY` (-1 a 1) mueven las pupilas.
//
// La quietud viva sale sola de `t` y de la semilla (motor/azar.js): parpadeo cada 3 a 5 s de 6
// cuadros, respiración (el torso crece 1 % en 2,5 s) y la cabeza que se inclina ±1,5°. Con la risa,
// la cabeza rebota. Todo es función de `t`: el mismo cuadro sale siempre igual.

import { hash, ruido1 } from "../azar.js";
import { oscurecer, aclarar, mezclar } from "./color.js";

const NS = "http://www.w3.org/2000/svg";
let cuenta = 0;

export const PIELES = {
  clara: "#F3CDB0",
  trigueña: "#DCA47E",
  morena: "#B57C55",
  oscura: "#7E5136",
};

export const PELOS = {
  negro: "#2B201B",
  castaño: "#5B3B25",
  rubio: "#D8B46A",
  colorado: "#B45A30",
  canoso: "#C9C6C0",
};

export const TIPOS_DE_PELO = ["corto", "rulos", "rapado", "jopo", "largo", "pelado"];
export const ESTADOS = ["normal", "sonrisa", "risa", "canchero", "sorpresa", "furia", "sudor", "llanto"];
export const ROPAS = ["camiseta", "traje"];

// ---------------------------------------------------------------------------------------------
// Las tres variantes de proporciones y cara. Unidades: píxeles a escala 1; el (0, 0) es el piso
// entre los pies y la y negativa sube. La cabeza tiene el mentón en su (0, 0).

export const VARIANTES = {
  // A: la más cercana a la referencia. Semi-realista, cabeza ~1/5 del alto, ojos almendrados.
  A: {
    nombre: "semi-realista",
    cuerpo: {
      botin: 24, media: -124, rodilla: -206, cadera: -326, cintura: -360, ruedo: -370,
      shortArriba: -392, shortAbajo: -250, hombro: -598, menton: -622, cuello: 46,
      hombros: 104, ruedoAncho: 90, shortAncho: 96, piernaX: 40, muslo: 55, gemelo: 42,
      brazo: { x: 94, l1: 114, l2: 102, ancho: 33, mano: 20 }, manga: { largo: 62, ancho: 60 },
    },
    cara: {
      w: 50, h: 128,
      puntos: [[0, -128], [30, -124], [47, -104], [51, -78], [50, -52], [46, -30], [37, -12], [20, -1], [0, 2]],
      oreja: { x: 48, y: -56, rx: 9, ry: 15 },
      ojo: { x: 20, y: -55, w: 26, h: 16, ks: 0.95, ki: 0.6, iris: 0.36 },
      ceja: { x: 21, y: -72, w: 27, t: 6.5, arco: 3 },
      nariz: "linea", boca: { y: -21, w: 26 }, cachete: { x: 31, y: -30, r: 11 },
      pivote: -26,
    },
  },
  // B: caricatura cabezona. Cabeza ~1/3 del alto, cara redonda, ojos enormes, nariz de botón.
  B: {
    nombre: "cabezona",
    cuerpo: {
      botin: 26, media: -108, rodilla: -160, cadera: -244, cintura: -270, ruedo: -276,
      shortArriba: -300, shortAbajo: -196, hombro: -430, menton: -446, cuello: 40,
      hombros: 92, ruedoAncho: 90, shortAncho: 84, piernaX: 32, muslo: 46, gemelo: 40,
      brazo: { x: 84, l1: 86, l2: 78, ancho: 32, mano: 21 }, manga: { largo: 54, ancho: 60 },
    },
    cara: {
      w: 82, h: 172,
      puntos: [[0, -172], [48, -167], [77, -140], [86, -100], [83, -58], [71, -26], [48, -6], [24, 2], [0, 4]],
      oreja: { x: 82, y: -70, rx: 13, ry: 19 },
      ojo: { x: 31, y: -66, w: 32, h: 25, ks: 1.3, ki: 1.25, iris: 0.44, irisY: -0.1 },
      ceja: { x: 32, y: -100, w: 28, t: 7, arco: 4 },
      nariz: "boton", boca: { y: -28, w: 34 }, cachete: { x: 52, y: -40, r: 18 },
      risaCerrada: true, pivote: -34,
    },
  },
  // C: estilizada. Alta y fina, cabeza ~1/7, mandíbula angulosa, ojos chicos, sombra de corte neto.
  C: {
    nombre: "estilizada",
    cuerpo: {
      botin: 22, media: -140, rodilla: -238, cadera: -376, cintura: -410, ruedo: -418,
      shortArriba: -440, shortAbajo: -304, hombro: -676, menton: -696, cuello: 36,
      hombros: 94, ruedoAncho: 80, shortAncho: 84, piernaX: 34, muslo: 45, gemelo: 34,
      brazo: { x: 88, l1: 134, l2: 122, ancho: 24, mano: 16 }, manga: { largo: 62, ancho: 48 },
    },
    cara: {
      w: 42, h: 124,
      puntos: [[0, -124], [25, -121], [40, -103], [43, -75], [42, -48], [38, -22, 0.3], [24, -5], [10, 0, 0.5], [0, 1]],
      oreja: { x: 41, y: -57, rx: 7, ry: 13 },
      ojo: { x: 17, y: -56, w: 21, h: 12, ks: 0.9, ki: 0.5, iris: 0.36 },
      ceja: { x: 17, y: -70, w: 21, t: 4.5, arco: 2 },
      nariz: "ele", boca: { y: -19, w: 21 }, cachete: { x: 25, y: -29, r: 8 },
      corteNeto: true, pivote: -24,
    },
  },
};

// Estados de cara. ceja: [subir, girar] de la ceja derecha y de la izquierda (girar > 0 sube la punta
// de adentro). sup/inf: párpado de arriba que baja y de abajo que sube (0 a 1).
const CARAS = {
  normal: { sup: 0.14, inf: 0, ceja: [0, 0, 0, 0], boca: "normal", mx: 0, ojo: 1, pupila: 1, giro: 0, alzar: 0 },
  // la risa deja los ojos abiertos, como en la referencia (boca abierta y cabeza que rebota)
  risa: { sup: 0.04, inf: 0.16, ceja: [-5, 6, -5, 6], boca: "risa", mx: 0, ojo: 1.04, pupila: 1, giro: 0, alzar: 0, rebote: 1 },
  sonrisa: { sup: 0.1, inf: 0.28, ceja: [-2, 3, -2, 3], boca: "sonrisa", mx: 0, ojo: 1, pupila: 1, giro: 0, alzar: 0 },
  furia: { sup: 0.34, inf: 0.12, ceja: [7, -17, 7, -17], boca: "furia", mx: 0, ojo: 1, pupila: 0.82, giro: 0, alzar: 3, extra: "furia" },
  sudor: { sup: 0.18, inf: 0, ceja: [-6, 11, -6, 11], boca: "sudor", mx: -0.35, ojo: 1, pupila: 0.9, giro: 2, alzar: 0, extra: "sudor" },
  llanto: { sup: 1, inf: 0.55, ceja: [-4, 15, -4, 15], boca: "llanto", mx: 0, ojo: 1, pupila: 1, giro: 0, alzar: 2, extra: "llanto", rebote: 0.4 },
  canchero: { sup: 0.55, inf: 0.15, ceja: [-6, -5, 2, -2], boca: "canchero", mx: 0.4, ojo: 1, pupila: 1, giro: -4, alzar: -3 },
  sorpresa: { sup: 0, inf: 0, ceja: [-10, 9, -10, 9], boca: "sorpresa", mx: 0, ojo: 1.12, pupila: 0.8, giro: 0, alzar: 2 },
};

// ---------------------------------------------------------------------------------------------
// Ayudas de dibujo

const n = (v) => Math.round(v * 100) / 100;

function el(tag, attrs, padre) {
  const e = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  if (padre) padre.appendChild(e);
  return e;
}

// Curva suave cerrada que pasa por los puntos (Catmull-Rom). Un tercer valor por punto (0 a 1)
// afloja la tangente: 0 deja una esquina.
function curva(pts) {
  const k = pts.length;
  let d = `M${n(pts[0][0])},${n(pts[0][1])}`;
  for (let i = 0; i < k; i++) {
    const p0 = pts[(i - 1 + k) % k], p1 = pts[i], p2 = pts[(i + 1) % k], p3 = pts[(i + 2) % k];
    const t1 = p1[2] ?? 1, t2 = p2[2] ?? 1;
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * t1, c1y = p1[1] + ((p2[1] - p0[1]) / 6) * t1;
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * t2, c2y = p2[1] - ((p3[1] - p1[1]) / 6) * t2;
    d += `C${n(c1x)},${n(c1y)} ${n(c2x)},${n(c2y)} ${n(p2[0])},${n(p2[1])}`;
  }
  return d + "Z";
}

function curvaAbierta(pts, desde, hasta) {
  const k = pts.length;
  let d = `M${n(pts[desde % k][0])},${n(pts[desde % k][1])}`;
  for (let i = desde; i < hasta; i++) {
    const p0 = pts[(i - 1 + k) % k], p1 = pts[i % k], p2 = pts[(i + 1) % k], p3 = pts[(i + 2) % k];
    const t1 = p1[2] ?? 1, t2 = p2[2] ?? 1;
    d += `C${n(p1[0] + ((p2[0] - p0[0]) / 6) * t1)},${n(p1[1] + ((p2[1] - p0[1]) / 6) * t1)} ${n(p2[0] - ((p3[0] - p1[0]) / 6) * t2)},${n(p2[1] - ((p3[1] - p1[1]) / 6) * t2)} ${n(p2[0])},${n(p2[1])}`;
  }
  return d;
}

// Puntos repartidos sobre una curva cerrada (para armar bordes ondulados).
function muestrear(pts, porTramo = 3) {
  const k = pts.length, out = [];
  for (let i = 0; i < k; i++) {
    const p0 = pts[(i - 1 + k) % k], p1 = pts[i], p2 = pts[(i + 1) % k], p3 = pts[(i + 2) % k];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    for (let j = 0; j < porTramo; j++) {
      const u = j / porTramo, v = 1 - u;
      out.push([0, 1].map((a) => v * v * v * p1[a] + 3 * v * v * u * c1[a] + 3 * v * u * u * c2[a] + u * u * u * p2[a]));
    }
  }
  return out;
}

// Borde ondulado: cada tramo entre dos puntos se infla hacia afuera (como una masa de rulos).
function ondulado(pts, centro, inflar, sal) {
  let d = `M${n(pts[0][0])},${n(pts[0][1])}`;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const dx = mx - centro[0], dy = my - centro[1], l = Math.hypot(dx, dy) || 1;
    const f = inflar * (0.75 + 0.5 * hash(i, sal));
    d += `Q${n(mx + (dx / l) * f)},${n(my + (dy / l) * f)} ${n(b[0])},${n(b[1])}`;
  }
  return d + "Z";
}

// De la mitad derecha (de arriba al centro hasta abajo al centro) a la silueta entera.
function espejo(mitad) {
  const izq = mitad.slice(1, -1).reverse().map(([x, y, t]) => [-x, y, t]);
  return [...mitad, ...izq];
}

// Puntos dados como fracciones de la cara (w, h).
const escalar = (pts, w, h) => pts.map(([x, y, t]) => [x * w, y * h, t]);

// Cápsula vertical de (0,0) a (0,l), redondeada en las dos puntas.
function capsula(l, w0, w1 = w0) {
  const a = w0 / 2, b = w1 / 2;
  return `M${n(-a)},0L${n(-b)},${n(l)}A${n(b)},${n(b)} 0 0 0 ${n(b)},${n(l)}L${n(a)},0A${n(a)},${n(a)} 0 0 0 ${n(-a)},0Z`;
}

// ---------------------------------------------------------------------------------------------

export function crearMarioneta(op = {}) {
  const ids = `mar${++cuenta}`;
  const V = VARIANTES[op.variante || "A"];
  const C = V.cuerpo, F = V.cara;
  const w = F.w, h = F.h;
  const semilla = op.semilla ?? cuenta * 13;

  const piel = PIELES[op.piel] || op.piel || PIELES.trigueña;
  const peloTipo = op.pelo?.tipo || "corto";
  const pelo = PELOS[op.pelo?.color] || op.pelo?.color || PELOS.negro;
  // ropa "traje" (dirigente, técnico): saco, camisa, corbata, pantalón largo y zapatos
  const traje = op.ropa === "traje";
  const camiseta = traje ? op.saco || "#2F3542" : op.camiseta || "#D8392B";
  const detalle = traje ? oscurecer(camiseta, 0.12) : op.detalle || "#FFFFFF";
  const short = traje ? camiseta : op.short || "#F4F2EA";
  const medias = op.medias || "#F4F2EA";
  const botines = op.botines || (traje ? "#3B2417" : "#24252D");
  const corbata = op.corbata || "#B8312E";
  const iris = op.ojos || "#5E3B22";
  const numero = String(op.numero ?? 10);
  const numeroShort = short.toLowerCase() === detalle.toLowerCase() ? camiseta : detalle;

  // contorno: el color de la pieza oscurecido
  const borde = (c) => oscurecer(c, 0.45);

  const root = el("g", { class: "marioneta", style: "--trazo: 3px; stroke-width: var(--trazo)", "stroke-linejoin": "round", "stroke-linecap": "round" });
  const defs = el("defs", null, root);

  // --- degradés -------------------------------------------------------------------------------
  function degradeH(nombre, base, luz = 0.12, sombra = 0.2, neto = true) {
    const g = el("linearGradient", { id: `${ids}-${nombre}`, x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    if (F.corteNeto && neto) {
      // corte neto: luz y sombra separadas por una línea (estilo ilustración moderna)
      el("stop", { offset: 0, "stop-color": aclarar(base, luz * 0.6) }, g);
      el("stop", { offset: 0.66, "stop-color": base }, g);
      el("stop", { offset: 0.7, "stop-color": oscurecer(base, sombra * 0.85) }, g);
      el("stop", { offset: 1, "stop-color": oscurecer(base, sombra) }, g);
    } else {
      el("stop", { offset: 0, "stop-color": aclarar(base, luz) }, g);
      el("stop", { offset: 0.42, "stop-color": base }, g);
      el("stop", { offset: 1, "stop-color": oscurecer(base, sombra) }, g);
    }
    return `url(#${ids}-${nombre})`;
  }
  function degradeHU(nombre, base, x1, x2, luz = 0.12, sombra = 0.2) {
    const g = el("linearGradient", { id: `${ids}-${nombre}`, gradientUnits: "userSpaceOnUse", x1: n(x1), y1: 0, x2: n(x2), y2: 0 }, defs);
    if (F.corteNeto) {
      el("stop", { offset: 0, "stop-color": aclarar(base, luz * 0.6) }, g);
      el("stop", { offset: 0.66, "stop-color": base }, g);
      el("stop", { offset: 0.7, "stop-color": oscurecer(base, sombra * 0.85) }, g);
      el("stop", { offset: 1, "stop-color": oscurecer(base, sombra) }, g);
    } else {
      el("stop", { offset: 0, "stop-color": aclarar(base, luz) }, g);
      el("stop", { offset: 0.42, "stop-color": base }, g);
      el("stop", { offset: 1, "stop-color": oscurecer(base, sombra) }, g);
    }
    return `url(#${ids}-${nombre})`;
  }
  function degradeV(nombre, paradas) {
    const g = el("linearGradient", { id: `${ids}-${nombre}`, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    for (const [o, c, a = 1] of paradas) el("stop", { offset: o, "stop-color": c, "stop-opacity": a }, g);
    return `url(#${ids}-${nombre})`;
  }
  function degradeR(nombre, paradas, cx = 0.5, cy = 0.5, r = 0.5) {
    const g = el("radialGradient", { id: `${ids}-${nombre}`, cx, cy, r }, defs);
    for (const [o, c, a = 1] of paradas) el("stop", { offset: o, "stop-color": c, "stop-opacity": a }, g);
    return `url(#${ids}-${nombre})`;
  }

  const P = {
    piel: degradeH("piel", piel, 0.12, 0.2),
    pielCara: degradeH("pielCara", piel, 0.14, 0.17, false),
    cuello: degradeV("cuello", [[0, oscurecer(piel, 0.32)], [0.55, oscurecer(piel, 0.08)], [1, piel]]),
    camiseta: degradeHU("camiseta", camiseta, -(C.brazo.x + C.manga.ancho * 0.6), C.brazo.x + C.manga.ancho * 0.6, 0.1, 0.22),
    mangaIzq: degradeHU("mangaIzq", camiseta, -(C.brazo.x + C.manga.ancho * 0.6) + C.brazo.x, C.brazo.x + C.manga.ancho * 0.6 + C.brazo.x, 0.1, 0.22),
    mangaDer: degradeHU("mangaDer", camiseta, -(C.brazo.x + C.manga.ancho * 0.6) - C.brazo.x, C.brazo.x + C.manga.ancho * 0.6 - C.brazo.x, 0.1, 0.22),
    peloMasa: degradeV("peloMasa", [[0, aclarar(pelo, 0.16)], [0.45, pelo], [1, oscurecer(pelo, 0.4)]]),
    short: degradeH("short", short, 0.06, 0.16),
    medias: degradeH("medias", medias, 0.05, 0.16),
    botin: degradeH("botin", botines, 0.22, 0.25),
    pelo: degradeH("pelo", pelo, 0.16, 0.3, false),
    rapado: degradeH("rapado", mezclar(piel, pelo, 0.62), 0.1, 0.2, false),
    esclera: degradeV("esclera", [[0, "#D9D4CC"], [0.45, "#FFFFFF"], [1, "#F4F1EA"]]),
    iris: degradeR("iris", [[0, aclarar(iris, 0.25)], [0.6, iris], [1, oscurecer(iris, 0.5)]], 0.5, 0.62, 0.5),
    cachete: degradeR("cachete", [[0, "#F2736E", 0.5], [1, "#F2736E", 0]]),
    sombra: degradeR("sombra", [[0, "#1A1020", 0.3], [1, "#1A1020", 0]]),
    sombraPiso: degradeR("sombraPiso", [[0, "#0E2A14", 0.42], [0.7, "#0E2A14", 0.16], [1, "#0E2A14", 0]]),
    sombraArriba: degradeV("sombraArriba", [[0, "#140C18", 0.28], [0.5, "#140C18", 0]]),
    saco: degradeH("saco", camiseta, 0.1, 0.22),
    diseno: degradeHU("diseno", detalle, -(C.brazo.x + C.manga.ancho * 0.6), C.brazo.x + C.manga.ancho * 0.6, 0.08, 0.2),
  };
  // brazos y piernas: piel, o tela si es traje
  const pielBrazo = traje ? P.saco : P.piel, bordeBrazo = traje ? borde(camiseta) : borde(piel);

  // granito fino del pelo (como la referencia): puntitos claros y oscuros en un patrón girado
  {
    const pat = el("pattern", { id: `${ids}-granito`, patternUnits: "userSpaceOnUse", width: 7, height: 7, patternTransform: "rotate(23)" }, defs);
    for (let i = 0; i < 9; i++) {
      const claro = i < 5;
      el("circle", { cx: n(hash(i, semilla + 50) * 7), cy: n(hash(i, semilla + 51) * 7), r: n(0.28 + 0.22 * hash(i, semilla + 52)), fill: claro ? aclarar(pelo, 0.45) : oscurecer(pelo, 0.5), "fill-opacity": claro ? 0.5 : 0.45, stroke: "none" }, pat);
    }
  }

  // --- piso -----------------------------------------------------------------------------------
  el("ellipse", { cx: 0, cy: 2, rx: C.hombros * 1.15, ry: 15, fill: P.sombraPiso, stroke: "none" }, root);

  // --- piernas --------------------------------------------------------------------------------
  const gPiernas = el("g", null, root);
  function crearPierna(lado) {
    const L1 = C.rodilla - C.cadera, L2 = -C.botin - C.rodilla, desdeMedia = C.media - C.rodilla;
    const g = el("g", null, gPiernas);
    const muslo = el("g", null, g);
    const pielPierna = traje ? P.saco : P.piel, bordePierna = traje ? borde(camiseta) : borde(piel);
    const ancho = traje ? 1.12 : 1;
    const musloForma = el("path", { d: capsula(L1 + 6, C.muslo * ancho, C.gemelo * 1.08 * ancho), fill: pielPierna, stroke: bordePierna }, muslo);
    const canilla = el("g", { transform: `translate(0,${L1})` }, muslo);
    el("path", { d: capsula(L2 + (traje ? 4 : 0), C.gemelo * ancho, C.gemelo * 0.78 * (traje ? 1.25 : 1)), fill: pielPierna, stroke: bordePierna }, canilla);
    if (!traje) {
      // media blanca con dos rayas del color de la camiseta
      const media = el("g", { transform: `translate(0,${desdeMedia})` }, canilla);
      const lm = L2 - desdeMedia;
      el("path", { d: capsula(lm + 4, C.gemelo * 1.1, C.gemelo * 0.86), fill: P.medias, stroke: borde(medias) }, media);
      el("rect", { x: -C.gemelo * 0.55, y: 8, width: C.gemelo * 1.1, height: 5, fill: camiseta, stroke: "none" }, media);
      el("rect", { x: -C.gemelo * 0.55, y: 17, width: C.gemelo * 1.1, height: 3, fill: camiseta, stroke: "none", opacity: 0.85 }, media);
    }
    // botín (o zapato): de frente la punta mira hacia afuera; de perfil, hacia adelante
    const b = C.botin, a = C.gemelo;
    const botin = el("g", { transform: `translate(0,${L2})` }, canilla);
    const botinFrente = el("g", null, botin);
    const pts = [[-a * 0.48, -6], [a * 0.48, -6], [a * 0.62, b * 0.3], [a * 0.95, b * 0.72], [a * 0.82, b + 1], [0, b + 2], [-a * 0.6, b + 1], [-a * 0.66, b * 0.45]]
      .map(([x, y]) => [x * lado, y]);
    el("path", { d: curva(pts), fill: P.botin, stroke: oscurecer(botines, 0.35) }, botinFrente);
    el("path", { d: `M${n(-a * 0.3 * lado)},${n(b * 0.28)} Q${n(a * 0.3 * lado)},${n(b * 0.12)} ${n(a * 0.7 * lado)},${n(b * 0.62)}`, fill: "none", stroke: aclarar(botines, 0.4), opacity: 0.6 }, botinFrente);
    el("path", { d: `M${n(-a * 0.55 * lado)},${n(b * 0.86)} L${n(a * 0.75 * lado)},${n(b * 0.86)}`, fill: "none", stroke: aclarar(botines, 0.18), opacity: 0.8 }, botinFrente);
    const botinPerfil = el("g", null, botin);
    el("path", { d: curva([[-a * 0.5, -6], [a * 0.45, -6], [a * 0.62, b * 0.35], [a * 1.35, b * 0.5], [a * 1.62, b * 0.85], [a * 1.45, b + 2], [-a * 0.55, b + 2], [-a * 0.66, b * 0.4]]), fill: P.botin, stroke: oscurecer(botines, 0.35) }, botinPerfil);
    el("path", { d: `M${n(-a * 0.55)},${n(b * 0.86)} L${n(a * 1.5)},${n(b * 0.86)}`, fill: "none", stroke: aclarar(botines, 0.18), opacity: 0.8 }, botinPerfil);
    el("path", { d: `M${n(a * 0.1)},${n(b * 0.3)} Q${n(a * 0.7)},${n(b * 0.2)} ${n(a * 1.2)},${n(b * 0.55)}`, fill: "none", stroke: aclarar(botines, 0.4), opacity: 0.6 }, botinPerfil);
    return { g, muslo, musloForma, canilla, lado, L1, botinFrente, botinPerfil };
  }
  const piernaIzq = crearPierna(-1), piernaDer = crearPierna(1);

  // --- short ----------------------------------------------------------------------------------
  const gShort = el("g", null, root);
  const shortFrente = el("g", null, gShort), shortPerfil = el("g", null, gShort);
  {
    const s = C.shortAncho, y0 = C.shortArriba, y1 = C.shortAbajo;
    if (traje) {
      // pantalón: solo la cadera, del ancho de las dos piernas (las piernas ya son de tela)
      const s = C.piernaX + C.muslo * 0.62;
      const d = `M${n(-s * 0.95)},${y0} L${n(s * 0.95)},${y0} C${n(s * 1.0)},${y0 + 40} ${s},${y1 - 30} ${s - 4},${y1}` +
        ` Q0,${y1 - 34} ${-s + 4},${y1} C${-s},${y1 - 30} ${n(-s * 1.0)},${y0 + 40} ${n(-s * 0.95)},${y0}Z`;
      el("path", { d, fill: P.saco, stroke: borde(short) }, shortFrente);
      el("path", { d, fill: P.sombraArriba, stroke: "none" }, shortFrente);
    } else {
      const d = `M${n(-s * 0.95)},${y0} L${n(s * 0.95)},${y0} C${n(s * 1.02)},${y0 + 40} ${s + 4},${y1 - 30} ${s + 5},${y1}` +
        ` Q${n(s * 0.55)},${y1 + 6} ${n(s * 0.1)},${y1 - 2} Q0,${y1 - 38} ${n(-s * 0.1)},${y1 - 2}` +
        ` Q${n(-s * 0.55)},${y1 + 6} ${-s - 5},${y1} C${-s - 4},${y1 - 30} ${n(-s * 1.02)},${y0 + 40} ${n(-s * 0.95)},${y0}Z`;
      el("path", { d, fill: P.short, stroke: borde(short) }, shortFrente);
      el("path", { d, fill: P.sombraArriba, stroke: "none" }, shortFrente);
      // raya al costado
      el("path", { d: `M${-s - 1},${y0 + 30} L${-s - 4},${y1 - 4}`, fill: "none", stroke: camiseta, style: "stroke-width: calc(var(--trazo) * 2)", opacity: 0.9 }, shortFrente);
      el("path", { d: `M${s + 1},${y0 + 30} L${s + 4},${y1 - 4}`, fill: "none", stroke: camiseta, style: "stroke-width: calc(var(--trazo) * 2)", opacity: 0.9 }, shortFrente);
      const num = el("text", {
        x: s * 0.5, y: y1 - 26, "text-anchor": "middle", "dominant-baseline": "central", "font-family": "Montserrat, Fredoka, sans-serif", "font-weight": 700,
        "font-size": s * 0.36, fill: numeroShort, stroke: "none",
      }, shortFrente);
      num.textContent = numero;
    }
    // de perfil: más angosto, con la cola un poco más atrás
    const pp = [[-s * 0.55, y0], [s * 0.5, y0], [s * 0.58, (y0 + y1) / 2], [s * 0.62, y1, 0.4], [-s * 0.6, y1 + 2, 0.4], [-s * 0.68, (y0 + y1) / 2]];
    el("path", { d: curva(pp), fill: traje ? P.saco : P.short, stroke: borde(short) }, shortPerfil);
    el("path", { d: curva(pp), fill: P.sombraArriba, stroke: "none" }, shortPerfil);
    if (!traje) el("path", { d: `M${n(-s * 0.05)},${y0 + 24} L${n(s * 0.02)},${y1 - 2}`, fill: "none", stroke: camiseta, style: "stroke-width: calc(var(--trazo) * 2)", opacity: 0.9 }, shortPerfil);
  }

  // --- torso (cuello, camiseta, cabeza y brazos van adentro: respiran e inclinan juntos) --------
  const gTorso = el("g", null, root);
  const slotAtras = el("g", null, gTorso);
  const gCuello = el("g", null, gTorso);
  // el cuello arranca escondido adentro de la cabeza y termina debajo de la camiseta
  const cuelloG = el("g", { transform: `translate(0,${C.menton - 40})` }, gCuello);
  el("path", { d: capsula(C.hombro - C.menton + 56, C.cuello, C.cuello * 1.15), fill: P.cuello, stroke: borde(piel) }, cuelloG);

  const gCamiseta = el("g", null, gTorso);
  const tw = C.hombros, th = C.ruedoAncho, yh = C.hombro, yr = C.ruedo, nw = C.cuello * 0.62;
  const bx = C.brazo.x, ML = C.manga.largo, MW = C.manga.ancho;
  // mitad derecha: trapecio que baja del cuello al hombro, la parte que tapa la manga y el costado
  function mitadTorso(s) {
    const X = (x) => n(s * x);
    return [
      `C${X(nw + (bx - nw) * 0.4)},${yh - 9} ${X(bx - 16)},${yh + 1} ${X(bx)},${yh + 10}`,
      `C${X(bx + MW * 0.3)},${yh + 16} ${X(bx + MW * 0.12)},${n(yh + ML * 0.5)} ${X(bx - 4)},${n(yh + ML * 0.66)}`,
      `C${X(bx * 0.93)},${n(yh + (yr - yh) * 0.5)} ${X(th - 3)},${yr - 60} ${X(th)},${yr - 4}`,
    ];
  }
  function caminoTorso(escote) {
    const der = mitadTorso(1);
    // la mitad izquierda se recorre al revés: se invierten los puntos de cada curva
    const izqPts = [[-nw, yh - 10], [-bx, yh + 10], [-(bx - 4), yh + ML * 0.66], [-th, yr - 4]];
    const izqCtl = [
      [[-(nw + (bx - nw) * 0.4), yh - 9], [-(bx - 16), yh + 1]],
      [[-(bx + MW * 0.3), yh + 16], [-(bx + MW * 0.12), yh + ML * 0.5]],
      [[-bx * 0.93, yh + (yr - yh) * 0.5], [-(th - 3), yr - 60]],
    ];
    let izq = "";
    for (let i = 2; i >= 0; i--) izq += ` C${n(izqCtl[i][1][0])},${n(izqCtl[i][1][1])} ${n(izqCtl[i][0][0])},${n(izqCtl[i][0][1])} ${n(izqPts[i][0])},${n(izqPts[i][1])}`;
    return `M${n(-nw)},${yh - 10} Q0,${yh + escote} ${n(nw)},${yh - 10} ${der.join(" ")}` +
      ` Q${th},${yr + 3} ${th - 9},${yr + 4} Q0,${yr + 10} ${-th + 9},${yr + 4} Q${-th},${yr + 3} ${-th},${yr - 4}` + izq + "Z";
  }
  const clipTorso = el("clipPath", { id: `${ids}-torso` }, defs);
  el("path", { d: caminoTorso(24) }, clipTorso);
  const camFrente = el("g", null, gCamiseta);
  const camEspalda = el("g", null, gCamiseta);
  // Diseño de la camiseta (sin escudos): `diseno: "banda"` (banda cruzada del hombro izquierdo de la
  // pantalla a la cadera derecha; de espaldas, al revés) o `"franja"` (franja horizontal en el pecho),
  // del color `detalle`. Va debajo de las sombras, así toma el mismo volumen que la tela.
  function ponerDiseno(padre, clip, espalda = false, perfil = false) {
    if (traje || !op.diseno) return;
    const g = el("g", { "clip-path": `url(#${clip})`, stroke: "none" }, padre);
    if (op.diseno === "banda") {
      const T = tw * 0.46, s = espalda ? -1 : 1, a = perfil ? 0.7 : 1;
      const y1 = yh - 22, y2 = yr + 18;
      el("path", { d: `M${n(-s * tw * 1.1 * a)},${n(y1 - T / 2)} L${n(s * tw * 1.1 * a)},${n(y2 - T / 2)} L${n(s * tw * 1.1 * a)},${n(y2 + T / 2)} L${n(-s * tw * 1.1 * a)},${n(y1 + T / 2)}Z`, fill: P.diseno }, g);
    } else if (op.diseno === "franja") {
      const y1 = yh + (yr - yh) * 0.36, y2 = yh + (yr - yh) * 0.6;
      el("rect", { x: -tw * 1.3, y: n(y1), width: tw * 2.6, height: n(y2 - y1), fill: P.diseno }, g);
    }
  }
  function camisetaBase(padre, escote, espalda = false) {
    el("path", { d: caminoTorso(escote), fill: P.camiseta, stroke: borde(camiseta) }, padre);
    ponerDiseno(padre, `${ids}-torso`, espalda);
    const sombras = el("g", { "clip-path": `url(#${ids}-torso)`, stroke: "none" }, padre);
    // sombra del cuello y de las axilas: el volumen sin textura
    el("ellipse", { cx: 0, cy: yh + 4, rx: nw * 1.7, ry: 18, fill: P.sombra }, sombras);
    el("ellipse", { cx: -bx + 10, cy: yh + ML * 0.9, rx: 22, ry: 56, fill: P.sombra, opacity: 0.7 }, sombras);
    el("ellipse", { cx: bx - 10, cy: yh + ML * 0.9, rx: 26, ry: 62, fill: P.sombra }, sombras);
    // la tela se arruga apenas en la axila
    const ax = { fill: "none", stroke: oscurecer(camiseta, 0.2), opacity: 0.6, style: "stroke-width: calc(var(--trazo) * 0.9)" };
    for (const s2 of [-1, 1]) {
      el("path", { d: `M${n(s2 * (bx - MW * 0.42))},${n(yh + ML * 0.62)} Q${n(s2 * (bx - MW * 0.62))},${n(yh + ML * 0.72)} ${n(s2 * (bx - MW * 0.78))},${n(yh + ML * 0.7)}`, ...ax }, sombras);
      el("path", { d: `M${n(s2 * (bx - MW * 0.4))},${n(yh + ML * 0.8)} Q${n(s2 * (bx - MW * 0.55))},${n(yh + ML * 0.9)} ${n(s2 * (bx - MW * 0.68))},${n(yh + ML * 0.92)}`, ...ax }, sombras);
    }
    el("ellipse", { cx: 0, cy: yr + 6, rx: th * 1.1, ry: 16, fill: P.sombra, opacity: 0.7 }, sombras);
    // pliegues suaves
    const pl = { fill: "none", stroke: oscurecer(camiseta, 0.14), opacity: 0.55, style: "stroke-width: calc(var(--trazo) * 0.9)" };
    el("path", { d: `M${-bx + 30},${n(yh + ML * 1.1)} Q${n(-bx * 0.5)},${n(yh + ML * 1.6)} ${n(-bx * 0.42)},${yr - 40}`, ...pl }, sombras);
    el("path", { d: `M${bx - 28},${n(yh + ML * 1.2)} Q${n(bx * 0.58)},${n(yh + ML * 1.9)} ${n(bx * 0.52)},${yr - 30}`, ...pl }, sombras);
  }
  camisetaBase(camFrente, 24);
  if (traje) {
    // camisa en V, corbata, solapas y botones
    const vy = yh + (yr - yh) * 0.42;
    el("path", { d: `M${n(-nw - 4)},${yh - 10} L0,${n(vy)} L${n(nw + 4)},${yh - 10} Q0,${yh - 2} ${n(-nw - 4)},${yh - 10}Z`, fill: "#F4F2EA", stroke: oscurecer("#F4F2EA", 0.35) }, camFrente);
    el("path", { d: `M-6,${yh - 2} L6,${yh - 2} L8,${yh + 8} L5,${n(vy - 22)} L0,${n(vy - 8)} L-5,${n(vy - 22)} L-8,${yh + 8}Z`, fill: corbata, stroke: oscurecer(corbata, 0.4) }, camFrente);
    el("path", { d: `M-7,${yh - 4} L7,${yh - 4} L5,${yh + 9} L-5,${yh + 9}Z`, fill: oscurecer(corbata, 0.1), stroke: oscurecer(corbata, 0.4) }, camFrente);
    const solapa = (s) => `M${n(s * (nw + 4))},${yh - 10} L${n(s * (nw + 20))},${yh + 30} L${n(s * (nw + 6))},${yh + 44} L${n(s * 3)},${n(vy + 4)} L${n(s * 6)},${n(vy)} Z`;
    for (const s of [-1, 1]) el("path", { d: solapa(s), fill: oscurecer(camiseta, 0.12), stroke: borde(camiseta) }, camFrente);
    for (const k of [0.62, 0.82]) el("circle", { cx: 4, cy: n(yh + (yr - yh) * k), r: 3.2, fill: oscurecer(camiseta, 0.35), stroke: "none" }, camFrente);
    el("path", { d: `M${n(tw * 0.32)},${n(yh + 52)} L${n(tw * 0.62)},${n(yh + 50)}`, fill: "none", stroke: oscurecer(camiseta, 0.3), opacity: 0.8 }, camFrente);
  } else if (F.corteNeto) {
    el("path", { d: `M${n(-nw - 1)},${yh - 10} L0,${yh + 26} L${n(nw + 1)},${yh - 10}`, fill: "none", stroke: oscurecer(detalle, 0.3), style: "stroke-width: calc(var(--trazo) * 3.4)" }, camFrente);
    el("path", { d: `M${n(-nw - 1)},${yh - 10} L0,${yh + 26} L${n(nw + 1)},${yh - 10}`, fill: "none", stroke: detalle, style: "stroke-width: calc(var(--trazo) * 2.2)" }, camFrente);
  } else {
    el("path", { d: `M${n(-nw - 2)},${yh - 11} Q0,${yh + 26} ${n(nw + 2)},${yh - 11}`, fill: "none", stroke: oscurecer(detalle, 0.3), style: "stroke-width: calc(var(--trazo) * 3.6)" }, camFrente);
    el("path", { d: `M${n(-nw - 2)},${yh - 11} Q0,${yh + 26} ${n(nw + 2)},${yh - 11}`, fill: "none", stroke: detalle, style: "stroke-width: calc(var(--trazo) * 2.4)" }, camFrente);
  }
  if (!traje) {
    const ex = tw * 0.45, ey = yh + 44, s = tw * 0.13;
    el("path", { d: `M${n(ex - s)},${n(ey - s)} L${n(ex + s)},${n(ey - s)} L${n(ex + s)},${n(ey + s * 0.25)} Q${n(ex + s)},${n(ey + s * 1.1)} ${n(ex)},${n(ey + s * 1.45)} Q${n(ex - s)},${n(ey + s * 1.1)} ${n(ex - s)},${n(ey + s * 0.25)}Z`, fill: detalle, stroke: oscurecer(detalle, 0.4) }, camFrente);
    el("path", { d: `M${n(ex - s * 0.5)},${n(ey - s * 0.45)} L${n(ex + s * 0.5)},${n(ey - s * 0.45)} L${n(ex + s * 0.5)},${n(ey + s * 0.2)} Q${n(ex + s * 0.5)},${n(ey + s * 0.75)} ${n(ex)},${n(ey + s * 0.95)} Q${n(ex - s * 0.5)},${n(ey + s * 0.75)} ${n(ex - s * 0.5)},${n(ey + s * 0.2)}Z`, fill: camiseta, stroke: "none" }, camFrente);
  }
  const numFrente = el("text", {
    x: 0, y: yh + (yr - yh) * 0.5, "text-anchor": "middle", "dominant-baseline": "central", "font-family": "Montserrat, Fredoka, sans-serif", "font-weight": 700,
    "font-size": tw * 0.62, fill: detalle, stroke: oscurecer(detalle, 0.35), "paint-order": "stroke",
  }, camFrente);
  numFrente.textContent = traje ? "" : numero;
  // espalda: cuello alto y el número grande
  camisetaBase(camEspalda, -2, true);
  el("path", { d: `M${n(-nw - 2)},${yh - 10} Q0,${yh - 2} ${n(nw + 2)},${yh - 10}`, fill: "none", stroke: traje ? "#F4F2EA" : detalle, style: "stroke-width: calc(var(--trazo) * 2.4)" }, camEspalda);
  const numEspalda = el("text", {
    x: 0, y: yh + (yr - yh) * 0.46, "text-anchor": "middle", "dominant-baseline": "central", "font-family": "Montserrat, Fredoka, sans-serif", "font-weight": 700,
    "font-size": tw * 1.0, fill: detalle, stroke: oscurecer(detalle, 0.35), "paint-order": "stroke",
  }, camEspalda);
  numEspalda.textContent = traje ? "" : numero;

  // de perfil (mira a la derecha): el torso es más angosto, con pecho adelante y espalda atrás
  const camPerfil = el("g", null, gCamiseta);
  {
    const pp = [[-nw * 0.7, yh - 10], [-tw * 0.5, yh + 12], [-tw * 0.56, yh + (yr - yh) * 0.45], [-tw * 0.5, yr - 6, 0.5], [-tw * 0.46, yr + 4, 0.4], [tw * 0.52, yr + 4, 0.4], [tw * 0.58, yr - 40], [tw * 0.62, yh + (yr - yh) * 0.35], [tw * 0.44, yh + 10], [nw * 0.8, yh - 8]];
    el("path", { d: curva(pp), fill: degradeH("perfilTorso", camiseta, 0.1, 0.22), stroke: borde(camiseta) }, camPerfil);
    const clipP = el("clipPath", { id: `${ids}-torsoP` }, defs);
    el("path", { d: curva(pp) }, clipP);
    ponerDiseno(camPerfil, `${ids}-torsoP`, false, true);
    const sp = el("g", { "clip-path": `url(#${ids}-torsoP)`, stroke: "none" }, camPerfil);
    el("ellipse", { cx: 0, cy: yh + 2, rx: nw * 1.4, ry: 16, fill: P.sombra }, sp);
    el("ellipse", { cx: 0, cy: yr + 6, rx: tw * 0.7, ry: 16, fill: P.sombra, opacity: 0.7 }, sp);
    el("path", { d: `M${n(-nw * 0.7)},${yh - 10} Q${n(nw * 0.3)},${yh + (traje ? 30 : 6)} ${n(nw * 0.85)},${yh - 8}`, fill: "none", stroke: traje ? "#F4F2EA" : detalle, style: "stroke-width: calc(var(--trazo) * 2.4)" }, camPerfil);
    if (traje) el("path", { d: `M${n(nw * 0.6)},${yh} L${n(tw * 0.45)},${n(yh + (yr - yh) * 0.5)}`, fill: "none", stroke: oscurecer(camiseta, 0.3) }, camPerfil);
  }

  // --- cabeza ---------------------------------------------------------------------------------
  const gCabeza = el("g", null, gTorso);
  const gPop = el("g", null, gCabeza);
  const peloAtras = el("g", null, gPop);
  const orejas = el("g", null, gPop);
  for (const lado of [-1, 1]) {
    const o = F.oreja;
    el("ellipse", { cx: lado * o.x, cy: o.y, rx: o.rx, ry: o.ry, fill: lado < 0 ? aclarar(piel, 0.05) : oscurecer(piel, 0.1), stroke: borde(piel) }, orejas);
    el("path", { d: `M${n(lado * (o.x + o.rx * 0.15))},${n(o.y - o.ry * 0.5)} Q${n(lado * (o.x + o.rx * 0.6))},${n(o.y)} ${n(lado * (o.x + o.rx * 0.1))},${n(o.y + o.ry * 0.45)}`, fill: "none", stroke: oscurecer(piel, 0.3), opacity: 0.8 }, orejas);
  }
  const contornoCara = espejo(F.puntos);
  el("path", { d: curva(contornoCara), fill: P.pielCara, stroke: borde(piel) }, gPop);
  const clipCara = el("clipPath", { id: `${ids}-cara` }, defs);
  el("path", { d: curva(contornoCara) }, clipCara);

  const gRasgos = el("g", null, gPop); // solo de frente
  // sombra suave de la mandíbula y del pelo sobre la frente
  const sombrasCara = el("g", { "clip-path": `url(#${ids}-cara)`, stroke: "none" }, gRasgos);
  el("ellipse", { cx: w * 0.98, cy: -h * 0.28, rx: w * 0.34, ry: h * 0.42, fill: P.sombra, opacity: 0.5 }, sombrasCara);
  if (peloTipo !== "pelado" && peloTipo !== "rapado") el("ellipse", { cx: 0, cy: -h * 0.7, rx: w * 1.1, ry: h * 0.1, fill: P.sombra, opacity: 0.7 }, sombrasCara);

  // cachetes (identidad Dato y Gol)
  for (const lado of [-1, 1]) {
    const c = F.cachete;
    el("ellipse", { cx: lado * c.x, cy: c.y, rx: c.r * 1.3, ry: c.r * 0.85, fill: P.cachete, stroke: "none" }, gRasgos);
  }

  // nariz
  const pielOsc = oscurecer(piel, 0.34);
  if (F.nariz === "linea") {
    el("path", { d: `M3,${n(-h * 0.47)} C3,${n(-h * 0.4)} 9,${n(-h * 0.36)} 8,${n(-h * 0.315)} L2,${n(-h * 0.3)} Z`, fill: oscurecer(piel, 0.16), stroke: "none", opacity: 0.7 }, gRasgos);
    el("path", { d: `M2,${n(-h * 0.47)} C2,${n(-h * 0.41)} 8,${n(-h * 0.37)} 7.5,${n(-h * 0.33)} Q5,${n(-h * 0.295)} -1,${n(-h * 0.305)}`, fill: "none", stroke: pielOsc }, gRasgos);
    el("path", { d: `M-6,${n(-h * 0.322)} Q-8,${n(-h * 0.3)} -4,${n(-h * 0.298)}`, fill: "none", stroke: pielOsc, opacity: 0.8 }, gRasgos);
    el("ellipse", { cx: 1, cy: -h * 0.34, rx: 3.2, ry: 2.2, fill: aclarar(piel, 0.35), stroke: "none", opacity: 0.6 }, gRasgos);
  } else if (F.nariz === "boton") {
    el("ellipse", { cx: 0, cy: -h * 0.27, rx: 11, ry: 8, fill: oscurecer(piel, 0.06), stroke: borde(piel) }, gRasgos);
    el("ellipse", { cx: -3, cy: -h * 0.285, rx: 3.6, ry: 2.4, fill: aclarar(piel, 0.45), stroke: "none" }, gRasgos);
  } else {
    el("path", { d: `M1,${n(-h * 0.46)} L5,${n(-h * 0.33)} L-2,${n(-h * 0.31)}`, fill: "none", stroke: pielOsc }, gRasgos);
    el("path", { d: `M1,${n(-h * 0.46)} L5,${n(-h * 0.33)} L3,${n(-h * 0.31)} L2,${n(-h * 0.46)}Z`, fill: oscurecer(piel, 0.14), stroke: "none", opacity: 0.6 }, gRasgos);
  }

  // ojos
  const colorPestana = oscurecer(pelo, 0.3);
  // padre/pos/angosto/suf: para el ojo de perfil (más angosto, en otro lugar)
  function crearOjo(lado, padre = gRasgos, pos = null, angosto = 1, suf = "") {
    const o = F.ojo, a = o.w / 2, X = o.w * 0.28, cs = -o.h * o.ks, ci = o.h * o.ki;
    const ri = o.h * o.iris;
    const g = el("g", null, padre);
    const contorno = `M${-a},0 C${n(-X)},${n(cs)} ${n(X)},${n(cs)} ${a},0 C${n(X)},${n(ci)} ${n(-X)},${n(ci)} ${-a},0Z`;
    const clip = el("clipPath", { id: `${ids}-ojo${lado}${suf}` }, defs);
    el("path", { d: contorno }, clip);
    el("path", { d: contorno, fill: P.esclera, stroke: "none" }, g);
    const dentro = el("g", { "clip-path": `url(#${ids}-ojo${lado}${suf})` }, g);
    const gIris = el("g", null, dentro);
    // iris con un aro apenas más oscuro en el borde, pupila definida y UN brillo chico arriba
    el("circle", { r: ri, fill: P.iris, stroke: oscurecer(iris, 0.55), style: "stroke-width: calc(var(--trazo) * 0.75)" }, gIris);
    el("circle", { r: ri * 0.78, fill: "none", stroke: aclarar(iris, 0.18), opacity: 0.35, style: "stroke-width: calc(var(--trazo) * 0.6)" }, gIris);
    const pupila = el("circle", { r: ri * 0.46, fill: "#120C0A", stroke: "none" }, gIris);
    // el brillo queda arriba a la izquierda en los dos ojos (el ojo izquierdo está espejado)
    el("circle", { cx: -ri * 0.34 * lado, cy: -ri * 0.36, r: ri * 0.24, fill: "#FFFFFF", stroke: "none", opacity: 0.95 }, gIris);
    el("circle", { cx: ri * 0.3 * lado, cy: ri * 0.3, r: ri * 0.08, fill: "#FFFFFF", stroke: "none", opacity: 0.5 }, gIris);
    // sombra del párpado sobre el ojo
    el("path", { d: `M${-a},0 C${n(-X)},${n(cs)} ${n(X)},${n(cs)} ${a},0 C${n(X)},${n(cs * 0.55)} ${n(-X)},${n(cs * 0.55)} ${-a},0Z`, fill: "#3A2A30", opacity: 0.09, stroke: "none" }, dentro);
    // el párpado toma el color que tiene la cara en ese lugar (el degradé de la piel), así no se ve un parche
    const k = (lado * o.x + w) / (2 * w);
    const pielAca = k < 0.42 ? mezclar(aclarar(piel, 0.14), piel, k / 0.42) : mezclar(piel, oscurecer(piel, 0.17), (k - 0.42) / 0.58);
    const parpInf = el("path", { fill: pielAca, stroke: "none" }, dentro);
    const parpSup = el("path", { fill: pielAca, stroke: "none" }, dentro);
    el("path", { d: `M${n(-a * 0.75)},${n(cs * 0.95)} C${n(-X)},${n(cs * 1.3)} ${n(X)},${n(cs * 1.3)} ${n(a * 0.85)},${n(cs * 0.8)}`, fill: "none", stroke: oscurecer(piel, 0.25), opacity: 0.55, style: "stroke-width: calc(var(--trazo) * 0.8)" }, g);
    const lineaInf = el("path", { fill: "none", stroke: oscurecer(piel, 0.22), style: "stroke-width: calc(var(--trazo) * 0.6)" }, g);
    const pestana = el("path", { fill: "none", stroke: colorPestana, style: "stroke-width: calc(var(--trazo) * 1.35)" }, g);
    let previo = "";
    return function poner(sup, inf, mx, my, kp, s) {
      const ce2 = ci + (-o.h * 0.75 - ci) * inf;
      const ce = cs + (ce2 - cs) * sup;
      const clave = `${n(sup)}|${n(inf)}|${n(mx)}|${n(my)}|${kp}|${s}`;
      if (clave === previo) return;
      previo = clave;
      g.setAttribute("transform", `translate(${pos ? pos[0] : lado * o.x},${pos ? pos[1] : o.y}) scale(${n(lado * s * angosto)},${n(s)})`);
      gIris.setAttribute("transform", `translate(${n(mx * lado * o.w * 0.22)},${n(-o.h * (o.irisY == null ? 0.25 : -o.irisY) + my * o.h * 0.18)})`);
      pupila.setAttribute("r", n(ri * 0.46 * kp));
      parpSup.setAttribute("d", `M${-a - 3},${n(cs * 1.6)} L${a + 3},${n(cs * 1.6)} L${a + 3},0 L${a},0 C${n(X)},${n(ce)} ${n(-X)},${n(ce)} ${-a},0 L${-a - 3},0Z`);
      parpInf.setAttribute("d", `M${-a - 3},${n(o.h * 1.5)} L${a + 3},${n(o.h * 1.5)} L${a + 3},0 L${a},0 C${n(X)},${n(ce2)} ${n(-X)},${n(ce2)} ${-a},0 L${-a - 3},0Z`);
      lineaInf.setAttribute("d", `M${n(-a * 0.92)},${n(ce2 * 0.12)} C${n(-X)},${n(ce2)} ${n(X)},${n(ce2)} ${n(a * 0.92)},${n(ce2 * 0.12)}`);
      lineaInf.setAttribute("opacity", sup > 0.97 ? 0 : n(0.45 - 0.25 * inf));
      // pestaña por el borde del párpado, con la colita de afuera
      pestana.setAttribute("d", `M${n(-a * 0.96)},${n(ce * 0.08)} C${n(-X)},${n(ce)} ${n(X)},${n(ce)} ${a},0 L${n(a + o.w * 0.06)},${n(-o.h * 0.08)}`);
    };
  }
  const ojoIzq = crearOjo(-1), ojoDer = crearOjo(1);

  // cejas
  function crearCeja(lado, padre = gRasgos, pos = null, angosto = 1) {
    const c = F.ceja, a = c.w / 2, t = c.t;
    const g = el("g", null, padre);
    const d = `M${-a},${n(-t / 2)} Q0,${n(-c.arco * 2 - t * 0.7)} ${a},${n(1.5 - t * 0.2)} Q${n(a + t * 0.25)},2 ${a},${n(2 + t * 0.2)}` +
      ` Q0,${n(-c.arco * 2 + t * 0.55)} ${-a},${n(t / 2)} Q${n(-a - t * 0.35)},0 ${-a},${n(-t / 2)}Z`;
    el("path", { d, fill: oscurecer(pelo, 0.12), stroke: oscurecer(pelo, 0.4), style: "stroke-width: calc(var(--trazo) * 0.6)" }, g);
    return (dy, rot) => g.setAttribute("transform", `translate(${pos ? pos[0] : lado * c.x},${n((pos ? pos[1] : c.y) + dy)}) scale(${lado * angosto},1) rotate(${n(rot)})`);
  }
  const cejaIzq = crearCeja(-1), cejaDer = crearCeja(1);

  // bocas: una por estado, se prende la del momento
  const gBocas = el("g", { transform: `translate(0,${F.boca.y})` }, gRasgos);
  const mw = F.boca.w, labio = oscurecer(piel, 0.5);
  const bocas = {};
  {
    const g = (bocas.normal = el("g", null, gBocas));
    el("path", { d: `M${n(-mw * 0.5)},-1 Q0,${n(mw * 0.26)} ${n(mw * 0.5)},-1`, fill: "none", stroke: labio, style: "stroke-width: calc(var(--trazo) * 1.4)" }, g);
    el("path", { d: `M${n(-mw * 0.17)},${n(mw * 0.3)} Q0,${n(mw * 0.38)} ${n(mw * 0.17)},${n(mw * 0.3)}`, fill: "none", stroke: oscurecer(piel, 0.25), opacity: 0.6 }, g);
  }
  {
    const g = (bocas.risa = el("g", null, gBocas));
    const d = `M${n(-mw * 0.62)},${n(-mw * 0.1)} Q0,${n(-mw * 0.02)} ${n(mw * 0.62)},${n(-mw * 0.1)} C${n(mw * 0.58)},${n(mw * 0.45)} ${n(mw * 0.3)},${n(mw * 0.74)} 0,${n(mw * 0.74)} C${n(-mw * 0.3)},${n(mw * 0.74)} ${n(-mw * 0.58)},${n(mw * 0.45)} ${n(-mw * 0.62)},${n(-mw * 0.1)}Z`;
    const clip = el("clipPath", { id: `${ids}-risa` }, defs);
    el("path", { d }, clip);
    el("path", { d, fill: "#5A1A24", stroke: "none" }, g);
    const den = el("g", { "clip-path": `url(#${ids}-risa)`, stroke: "none" }, g);
    el("rect", { x: -mw, y: -mw * 0.2, width: mw * 2, height: mw * 0.3, fill: "#FFFDF5" }, den);
    el("ellipse", { cx: 0, cy: mw * 0.72, rx: mw * 0.34, ry: mw * 0.22, fill: "#E2646C" }, den);
    el("path", { d, fill: "none", stroke: labio, style: "stroke-width: calc(var(--trazo) * 1.1)" }, g);
  }
  {
    const g = (bocas.canchero = el("g", null, gBocas));
    el("path", { d: `M${n(-mw * 0.42)},${n(mw * 0.08)} Q${n(mw * 0.08)},${n(mw * 0.2)} ${n(mw * 0.52)},${n(-mw * 0.16)}`, fill: "none", stroke: labio, style: "stroke-width: calc(var(--trazo) * 1.4)" }, g);
    el("path", { d: `M${n(mw * 0.5)},${n(-mw * 0.24)} Q${n(mw * 0.62)},${n(-mw * 0.16)} ${n(mw * 0.56)},${n(-mw * 0.04)}`, fill: "none", stroke: oscurecer(piel, 0.32) }, g);
  }
  {
    const g = (bocas.sorpresa = el("g", null, gBocas));
    const d = `M0,${n(-mw * 0.16)} C${n(mw * 0.24)},${n(-mw * 0.16)} ${n(mw * 0.26)},${n(mw * 0.5)} 0,${n(mw * 0.5)} C${n(-mw * 0.26)},${n(mw * 0.5)} ${n(-mw * 0.24)},${n(-mw * 0.16)} 0,${n(-mw * 0.16)}Z`;
    const clip = el("clipPath", { id: `${ids}-o` }, defs);
    el("path", { d }, clip);
    el("path", { d, fill: "#5A1A24", stroke: "none" }, g);
    el("ellipse", { cx: 0, cy: mw * 0.48, rx: mw * 0.2, ry: mw * 0.14, fill: "#E2646C", stroke: "none", "clip-path": `url(#${ids}-o)` }, g);
    el("path", { d, fill: "none", stroke: labio, style: "stroke-width: calc(var(--trazo) * 1.1)" }, g);
  }
  // boca abierta con dientes de arriba: la sonrisa (más baja que la risa) y el llanto (al revés)
  function bocaAbierta(nombre, d, dientes, lengua) {
    const g = (bocas[nombre] = el("g", null, gBocas));
    const clip = el("clipPath", { id: `${ids}-b${nombre}` }, defs);
    el("path", { d }, clip);
    el("path", { d, fill: "#5A1A24", stroke: "none" }, g);
    const den = el("g", { "clip-path": `url(#${ids}-b${nombre})`, stroke: "none" }, g);
    if (dientes) el("rect", { x: -mw, y: dientes[0], width: mw * 2, height: dientes[1], fill: "#FFFDF5" }, den);
    if (lengua) el("ellipse", { cx: 0, cy: lengua[0], rx: lengua[1], ry: lengua[2], fill: "#E2646C" }, den);
    el("path", { d, fill: "none", stroke: labio, style: "stroke-width: calc(var(--trazo) * 1.1)" }, g);
    return g;
  }
  bocaAbierta("sonrisa",
    `M${n(-mw * 0.58)},${n(-mw * 0.08)} Q0,${n(0)} ${n(mw * 0.58)},${n(-mw * 0.08)} C${n(mw * 0.5)},${n(mw * 0.3)} ${n(mw * 0.25)},${n(mw * 0.42)} 0,${n(mw * 0.42)} C${n(-mw * 0.25)},${n(mw * 0.42)} ${n(-mw * 0.5)},${n(mw * 0.3)} ${n(-mw * 0.58)},${n(-mw * 0.08)}Z`,
    [-mw * 0.2, mw * 0.3], [mw * 0.46, mw * 0.24, mw * 0.12]);
  bocaAbierta("llanto",
    `M${n(-mw * 0.55)},${n(mw * 0.36)} C${n(-mw * 0.45)},${n(-mw * 0.16)} ${n(mw * 0.45)},${n(-mw * 0.16)} ${n(mw * 0.55)},${n(mw * 0.36)} Q0,${n(mw * 0.5)} ${n(-mw * 0.55)},${n(mw * 0.36)}Z`,
    [-mw * 0.2, mw * 0.18], [mw * 0.44, mw * 0.28, mw * 0.12]);
  {
    // furia: dientes apretados, comisuras para abajo
    const g = (bocas.furia = el("g", null, gBocas));
    const d = `M${n(-mw * 0.52)},${n(mw * 0.12)} Q0,${n(-mw * 0.1)} ${n(mw * 0.52)},${n(mw * 0.12)} L${n(mw * 0.46)},${n(mw * 0.36)} Q0,${n(mw * 0.24)} ${n(-mw * 0.46)},${n(mw * 0.36)}Z`;
    el("path", { d, fill: "#FFFDF5", stroke: labio, style: "stroke-width: calc(var(--trazo) * 1.1)" }, g);
    const lin = { fill: "none", stroke: oscurecer(piel, 0.2), opacity: 0.8, style: "stroke-width: calc(var(--trazo) * 0.6)" };
    el("path", { d: `M${n(-mw * 0.48)},${n(mw * 0.21)} Q0,${n(mw * 0.1)} ${n(mw * 0.48)},${n(mw * 0.21)}`, ...lin }, g);
    for (const x of [-0.3, -0.1, 0.1, 0.3]) el("path", { d: `M${n(mw * x)},${n(mw * 0.06)} L${n(mw * x)},${n(mw * 0.3)}`, ...lin }, g);
  }
  {
    // sudor: boca torcida y ondulada (nervios)
    const g = (bocas.sudor = el("g", null, gBocas));
    el("path", { d: `M${n(-mw * 0.45)},${n(mw * 0.1)} C${n(-mw * 0.3)},${n(-mw * 0.04)} ${n(-mw * 0.15)},${n(mw * 0.2)} 0,${n(mw * 0.09)} C${n(mw * 0.15)},${n(-mw * 0.02)} ${n(mw * 0.3)},${n(mw * 0.2)} ${n(mw * 0.45)},${n(mw * 0.04)}`, fill: "none", stroke: labio, style: "stroke-width: calc(var(--trazo) * 1.4)" }, g);
  }

  // extras de algunas caras: furia (la cara se pone roja), sudor (gota en la sien), llanto (lágrimas)
  const extras = {};
  {
    const g = (extras.furia = el("g", { "clip-path": `url(#${ids}-cara)`, stroke: "none" }, gRasgos));
    // el rojo sube desde la frente (la vena del enojo), no son dos manchas de payaso
    const lg = el("linearGradient", { id: `${ids}-furia`, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": "#D8392B", "stop-opacity": 0.42 }, lg);
    el("stop", { offset: 0.55, "stop-color": "#D8392B", "stop-opacity": 0.14 }, lg);
    el("stop", { offset: 1, "stop-color": "#D8392B", "stop-opacity": 0.06 }, lg);
    el("rect", { x: -w * 1.2, y: -h * 1.0, width: w * 2.4, height: h * 1.1, fill: `url(#${ids}-furia)` }, g);
    el("path", { d: `M${n(w * 0.32)},${n(-h * 0.86)} l${n(w * 0.07)},${n(h * 0.05)} l${n(-w * 0.05)},${n(h * 0.03)} l${n(w * 0.08)},${n(h * 0.04)}`, fill: "none", stroke: "#B8312E", opacity: 0.7, style: "stroke-width: calc(var(--trazo) * 0.9)" }, g);
  }
  const agua = { fill: "#BFE6FF", stroke: "#5AA6D6" };
  const gota = (padre, s) => el("path", { d: `M0,${n(-s * 1.3)} C${n(s * 0.35)},${n(-s * 0.6)} ${n(s * 0.8)},${n(-s * 0.1)} ${n(s * 0.8)},${n(s * 0.3)} A${n(s * 0.8)},${n(s * 0.8)} 0 0 1 ${n(-s * 0.8)},${n(s * 0.3)} C${n(-s * 0.8)},${n(-s * 0.1)} ${n(-s * 0.35)},${n(-s * 0.6)} 0,${n(-s * 1.3)}Z`, ...agua, style: "stroke-width: calc(var(--trazo) * 0.8)" }, padre);
  extras.sudor = el("g", null, gRasgos);
  const gotaSudor = el("g", null, extras.sudor);
  gota(gotaSudor, w * 0.11);
  el("ellipse", { cx: -w * 0.03, cy: -w * 0.03, rx: w * 0.025, ry: w * 0.04, fill: "#FFFFFF", stroke: "none" }, gotaSudor);
  extras.llanto = el("g", null, gRasgos);
  const lagrimas = [];
  for (const lado of [-1, 1]) {
    const x = lado * F.ojo.x, y = F.ojo.y + F.ojo.h * 0.4;
    el("path", { d: `M${n(x - lado * F.ojo.w * 0.1)},${n(y)} C${n(x - lado * 2)},${n(y + h * 0.12)} ${n(x + lado * 3)},${n(y + h * 0.22)} ${n(x + lado * 1)},${n(y + h * 0.34)}`, fill: "none", stroke: "#9ED6FA", opacity: 0.85, style: "stroke-width: calc(var(--trazo) * 2.2)" }, extras.llanto);
    const gl = el("g", null, extras.llanto);
    gota(gl, w * 0.07);
    lagrimas.push({ g: gl, x: x + lado * 1, y0: y + h * 0.05, y1: y + h * 0.42 });
  }

  // barba y anteojos
  const barbaColor = mezclar(pelo, piel, 0.18);
  if (op.barba === "corta" || op.barba === "candado") {
    const pts = op.barba === "corta"
      ? escalar([[0.99, -0.5, 0], [0.99, -0.3], [0.84, -0.1], [0.5, 0.03], [0, 0.07], [-0.5, 0.03], [-0.84, -0.1], [-0.99, -0.3], [-0.99, -0.5, 0], [-0.86, -0.48, 0], [-0.72, -0.26], [-0.46, -0.1], [0, -0.06], [0.46, -0.1], [0.72, -0.26], [0.86, -0.48, 0]], w, h)
      : escalar([[0.42, -0.2], [0.4, -0.04], [0.22, 0.04], [0, 0.06], [-0.22, 0.04], [-0.4, -0.04], [-0.42, -0.2], [-0.3, -0.17], [-0.24, -0.08], [0, -0.06], [0.24, -0.08], [0.3, -0.17]], w, h);
    const gb = el("g", { "clip-path": op.barba === "corta" ? `url(#${ids}-cara)` : null }, gRasgos);
    el("path", { d: curva(pts), fill: barbaColor, stroke: oscurecer(barbaColor, 0.3), opacity: 0.92 }, gb);
  }
  if (op.barba) {
    const y = F.boca.y - mw * 0.2;
    el("path", { d: `M${n(-mw * 0.62)},${n(y + 4)} Q${n(-mw * 0.3)},${n(y - 7)} 0,${n(y - 4)} Q${n(mw * 0.3)},${n(y - 7)} ${n(mw * 0.62)},${n(y + 4)} Q${n(mw * 0.3)},${n(y + 1)} 0,${n(y + 2)} Q${n(-mw * 0.3)},${n(y + 1)} ${n(-mw * 0.62)},${n(y + 4)}Z`, fill: barbaColor, stroke: oscurecer(barbaColor, 0.3) }, gRasgos);
  }
  if (op.anteojos) {
    const col = typeof op.anteojos === "string" ? op.anteojos : "#26222A";
    const o = F.ojo, ga = el("g", null, gRasgos);
    const ancho = o.w * 1.55, alto = o.h * 1.65;
    for (const lado of [-1, 1]) {
      el("rect", { x: lado * o.x - ancho / 2, y: o.y - alto * 0.58, width: ancho, height: alto, rx: alto * 0.38, fill: "#DCEBF5", "fill-opacity": 0.16, stroke: col, style: "stroke-width: calc(var(--trazo) * 1.5)" }, ga);
      el("path", { d: `M${n(lado * o.x - ancho * 0.28)},${n(o.y - alto * 0.32)} L${n(lado * o.x - ancho * 0.05)},${n(o.y - alto * 0.5)}`, fill: "none", stroke: "#FFFFFF", opacity: 0.7, style: "stroke-width: calc(var(--trazo) * 1.1)" }, ga);
      el("path", { d: `M${n(lado * (o.x + ancho / 2))},${n(o.y - alto * 0.35)} L${n(lado * (F.oreja.x - 1))},${n(F.oreja.y - F.oreja.ry * 0.4)}`, fill: "none", stroke: col, style: "stroke-width: calc(var(--trazo) * 1.2)" }, ga);
    }
    el("path", { d: `M${n(-o.x + ancho / 2)},${n(o.y - alto * 0.3)} Q0,${n(o.y - alto * 0.55)} ${n(o.x - ancho / 2)},${n(o.y - alto * 0.3)}`, fill: "none", stroke: col, style: "stroke-width: calc(var(--trazo) * 1.3)" }, ga);
  }

  // pelo: adelante (de frente), nuca (de espaldas) y atrás (pelo largo, detrás de la cara)
  const peloAdelante = el("g", null, gPop);
  const peloNuca = el("g", null, gPop);
  const granito = (padre, d) => el("path", { d, fill: `url(#${ids}-granito)`, stroke: "none" }, padre);
  dibujarPelo(peloTipo, { atras: peloAtras, adelante: peloAdelante, nuca: peloNuca }, { w, h, pelo, piel, P, ids, semilla, defs, granito });

  // todo lo de la cabeza vista de frente o de espaldas va junto (se apaga de perfil)
  const gFrontal = el("g", null);
  gPop.insertBefore(gFrontal, gPop.firstChild);
  for (const e of [...gPop.childNodes].slice(1)) gFrontal.appendChild(e);

  // --- cabeza de perfil (mira a la derecha; para la izquierda se espeja todo el personaje) ---------
  const gPerfil = el("g", null, gPop);
  const pPerfil = {};
  {
    const PP = (pts) => escalar(pts, w, h);
    const silueta = PP([[0, -1.0], [0.62, -0.93], [0.86, -0.66], [0.83, -0.52], [1.07, -0.37, 0.5], [0.87, -0.3, 0.4], [0.9, -0.22], [0.83, -0.17, 0.5], [0.88, -0.12], [0.76, -0.01], [0.42, 0.03], [0.02, -0.1, 0.6], [-0.42, -0.24], [-0.92, -0.48], [-0.88, -0.8], [-0.5, -0.98]]);
    const peloP = el("g", null, gPerfil);
    const o = F.oreja;
    el("path", { d: curva(silueta), fill: P.pielCara, stroke: borde(piel) }, gPerfil);
    const clipPf = el("clipPath", { id: `${ids}-caraP` }, defs);
    el("path", { d: curva(silueta) }, clipPf);
    const sp = el("g", { "clip-path": `url(#${ids}-caraP)`, stroke: "none" }, gPerfil);
    el("ellipse", { cx: -w * 0.2, cy: -h * 0.18, rx: w * 0.5, ry: h * 0.2, fill: P.sombra, opacity: 0.5 }, sp);
    el("ellipse", { cx: w * 0.5, cy: -h * 0.27, rx: F.cachete.r * 1.3, ry: F.cachete.r * 0.85, fill: P.cachete, stroke: "none" }, gPerfil);
    el("ellipse", { cx: -w * 0.1, cy: o.y, rx: o.rx * 1.05, ry: o.ry, fill: aclarar(piel, 0.03), stroke: borde(piel) }, gPerfil);
    el("path", { d: `M${n(-w * 0.1 - o.rx * 0.4)},${n(o.y - o.ry * 0.5)} Q${n(-w * 0.1 + o.rx * 0.5)},${n(o.y - o.ry * 0.2)} ${n(-w * 0.1 - o.rx * 0.2)},${n(o.y + o.ry * 0.4)}`, fill: "none", stroke: oscurecer(piel, 0.3), opacity: 0.8 }, gPerfil);
    el("path", { d: `M${n(w * 0.9)},${n(-h * 0.315)} Q${n(w * 0.84)},${n(-h * 0.33)} ${n(w * 0.86)},${n(-h * 0.35)}`, fill: "none", stroke: pielOsc }, gPerfil);
    pPerfil.ojo = crearOjo(1, gPerfil, [w * 0.6, F.ojo.y], 0.62, "p");
    pPerfil.ceja = crearCeja(1, gPerfil, [w * 0.6, F.ceja.y], 0.7);
    // boca de perfil: una línea, o una cuña oscura si está abierta
    pPerfil.cerrada = el("path", { d: `M${n(w * 0.84)},${n(-h * 0.175)} Q${n(w * 0.76)},${n(-h * 0.16)} ${n(w * 0.7)},${n(-h * 0.17)}`, fill: "none", stroke: labio, style: "stroke-width: calc(var(--trazo) * 1.3)" }, gPerfil);
    pPerfil.abierta = el("path", { d: `M${n(w * 0.88)},${n(-h * 0.2)} L${n(w * 0.68)},${n(-h * 0.175)} L${n(w * 0.84)},${n(-h * 0.1)} Z`, fill: "#5A1A24", stroke: labio }, gPerfil);
    if (op.barba) {
      const bc = mezclar(pelo, piel, 0.18);
      if (op.barba === "corta") el("path", { d: curva(PP([[-0.05, -0.48, 0], [0.3, -0.3], [0.66, -0.13], [0.86, -0.06], [0.76, 0.0], [0.42, 0.04], [0.02, -0.1], [-0.3, -0.3], [-0.2, -0.46, 0]])), fill: bc, stroke: oscurecer(bc, 0.3), opacity: 0.92, "clip-path": `url(#${ids}-caraP)` }, gPerfil);
      el("path", { d: curva(PP([[0.66, -0.235], [0.88, -0.235], [0.86, -0.2], [0.68, -0.2]])), fill: bc, stroke: oscurecer(bc, 0.3) }, gPerfil);
    }
    if (op.anteojos) {
      const col = typeof op.anteojos === "string" ? op.anteojos : "#26222A";
      el("rect", { x: n(w * 0.6 - F.ojo.w * 0.5), y: n(F.ojo.y - F.ojo.h * 0.95), width: n(F.ojo.w), height: n(F.ojo.h * 1.65), rx: n(F.ojo.h * 0.5), fill: "#DCEBF5", "fill-opacity": 0.16, stroke: col, style: "stroke-width: calc(var(--trazo) * 1.5)" }, gPerfil);
      el("path", { d: `M${n(w * 0.6 - F.ojo.w * 0.5)},${n(F.ojo.y - F.ojo.h * 0.4)} L${n(-w * 0.05)},${n(o.y - o.ry * 0.4)}`, fill: "none", stroke: col, style: "stroke-width: calc(var(--trazo) * 1.2)" }, gPerfil);
    }
    dibujarPeloPerfil(peloTipo, peloP, gPerfil, { w, h, pelo, P, semilla, granito, borde: oscurecer(pelo, 0.4) });
  }

  // --- brazos ---------------------------------------------------------------------------------
  const slotDelante = el("g", null, gTorso);
  function crearBrazo(lado) {
    const B = C.brazo, M = C.manga;
    const g = el("g", { transform: `translate(${lado * B.x},${C.hombro + 14})` });
    const sup = el("g", null, g);
    const L = (pts) => pts.map(([x, y, t]) => [x * lado, y, t]); // x > 0 = hacia afuera
    const wU = B.ancho, wE = B.ancho * 0.9, wM = B.ancho * 0.62;
    // antebrazo (va debajo del brazo: la punta redonda del brazo hace de codo)
    const ante = el("g", null, sup);
    el("path", { d: curva(L([[-wE * 0.48, -6], [0, -wE * 0.2], [wE * 0.48, -6], [wE * 0.56, B.l2 * 0.28], [wM * 0.52, B.l2 * 0.86], [wM * 0.42, B.l2 + 2], [0, B.l2 + 6], [-wM * 0.42, B.l2 + 2], [-wM * 0.5, B.l2 * 0.82], [-wE * 0.52, B.l2 * 0.32]])), fill: pielBrazo, stroke: bordeBrazo }, ante);
    if (traje) el("path", { d: curva(L([[-wM * 0.56, B.l2 * 0.82], [wM * 0.56, B.l2 * 0.82], [wM * 0.5, B.l2 + 2], [-wM * 0.5, B.l2 + 2]])), fill: "#F4F2EA", stroke: oscurecer("#F4F2EA", 0.35) }, ante);
    // mano en puño: nudillos de los dedos abajo y el pulgar cruzado del lado de adentro
    const m = B.mano;
    const mano = el("g", { transform: `translate(0,${B.l2 - m * 0.15})` }, ante);
    el("path", { d: curva(L([[-m * 0.55, -m * 0.15], [m * 0.6, -m * 0.15], [m * 0.92, m * 0.55], [m * 0.92, m * 1.35], [m * 0.6, m * 1.88], [m * 0.2, m * 2.02], [-m * 0.25, m * 2.0], [-m * 0.62, m * 1.82], [-m * 0.9, m * 1.3], [-m * 0.86, m * 0.5]])), fill: P.piel, stroke: borde(piel) }, mano);
    const pliegue = { fill: "none", stroke: oscurecer(piel, 0.3), opacity: 0.75, style: "stroke-width: calc(var(--trazo) * 0.7)" };
    for (const x of [0.42, 0.05, -0.32]) el("path", { d: `M${n(lado * m * x)},${n(m * 1.98)} L${n(lado * m * (x + 0.03))},${n(m * 1.5)}`, ...pliegue }, mano);
    el("path", { d: curva(L([[-m * 0.9, m * 0.45], [-m * 0.55, m * 0.3], [-m * 0.1, m * 0.95], [m * 0.12, m * 1.25, 0.6], [-m * 0.15, m * 1.38], [-m * 0.6, m * 1.05]])), fill: aclarar(piel, 0.05), stroke: borde(piel), style: "stroke-width: calc(var(--trazo) * 0.85)" }, mano);
    // brazo con algo de bíceps del lado de adentro, que se afina hacia el codo
    el("path", { d: curva(L([[-wU * 0.46, M.largo * 0.3], [wU * 0.46, M.largo * 0.3], [wU * 0.52, B.l1 * 0.45], [wE * 0.5, B.l1 * 0.92], [0, B.l1 + wE * 0.42], [-wE * 0.5, B.l1 * 0.92], [-wU * 0.58, B.l1 * 0.5]])), fill: pielBrazo, stroke: bordeBrazo }, sup);
    // manga: sigue la línea del hombro; arriba no lleva contorno, así se funde con el torso
    const W = M.ancho, ML2 = M.largo;
    // con traje no hay manga corta: la manga larga sale del hombro en curva y sigue del ancho del brazo
    const pm = traje
      ? L([[-wU * 0.5, 14], [0, 2], [wU * 0.5, 4], [wU * 0.64, ML2 * 0.45], [wU * 0.56, ML2 * 1.2, 0.5], [0, ML2 * 1.25], [-wU * 0.5, ML2 * 1.2, 0.5], [-wU * 0.58, ML2 * 0.5]])
      : L([[-W * 0.42, 8], [0, -4], [W * 0.42, 4], [W * 0.56, ML2 * 0.38], [W * 0.52, ML2, 0.5], [W * 0.05, ML2 + 3], [-W * 0.42, ML2 - 2, 0.5], [-W * 0.5, ML2 * 0.42]]);
    const clipM = el("clipPath", { id: `${ids}-manga${lado}` }, defs);
    el("path", { d: curva(pm) }, clipM);
    el("path", { d: curva(pm), fill: lado < 0 ? P.mangaIzq : P.mangaDer, stroke: "none" }, sup);
    if (!traje) el("rect", { x: -W, y: ML2 - 9, width: W * 2, height: 7, fill: detalle, stroke: "none", "clip-path": `url(#${ids}-manga${lado})` }, sup);
    el("path", { d: traje ? curvaAbierta(pm, 2, 4) + curvaAbierta(pm, 6, 7) : curvaAbierta(pm, 1, 7), fill: "none", stroke: borde(camiseta) }, sup);
    // arruga de la manga en la axila
    el("path", { d: `M${n(-lado * W * 0.38)},${n(ML2 * 0.55)} Q${n(-lado * W * 0.12)},${n(ML2 * 0.7)} ${n(-lado * W * 0.05)},${n(ML2 * 0.86)}`, fill: "none", stroke: oscurecer(camiseta, 0.2), opacity: 0.55, style: "stroke-width: calc(var(--trazo) * 0.9)" }, sup);
    const puente = el("path", { fill: lado < 0 ? P.mangaIzq : P.mangaDer, stroke: "none" });
    g.insertBefore(puente, sup);
    const puenteBorde = el("path", { fill: "none", stroke: borde(camiseta) });
    g.insertBefore(puenteBorde, sup);
    return { g, sup, ante, mano, lado, B, W, ML2, puente, puenteBorde, atras: false, previo: null };
  }
  // El puente: de la punta del hombro y la axila (que no giran) a la boca de la manga (que gira con el brazo).
  function ponerPuente(b, ang) {
    const k = Math.min(1, Math.max(0, (Math.abs(ang) - 25) / 40));
    const clave = n(ang);
    if (b.previo === clave) return;
    b.previo = clave;
    if (!k || traje) { b.puente.setAttribute("d", ""); b.puenteBorde.setAttribute("d", ""); return; }
    const r = (ang * Math.PI) / 180, c = Math.cos(r), sn = Math.sin(r);
    const rot = ([x, y]) => [x * c - y * sn, x * sn + y * c];
    const L = b.lado, W = b.W, M = b.ML2;
    const hombro = [-L * W * 0.7, -10], axila = [-L * W * 0.35, M * 0.95];
    const afuera = rot([L * W * 0.5, M * 0.55]), adentro = rot([-L * W * 0.48, M * 0.5]), arriba = rot([L * W * 0.3, 0]);
    // el borde de afuera del hombro se redondea entre la punta del hombro y la manga
    const medio = [(hombro[0] + arriba[0]) / 2 + L * W * 0.25 * k, (hombro[1] + arriba[1]) / 2 - W * 0.3 * k];
    const pts = [hombro, medio, arriba, afuera, adentro, axila];
    b.puente.setAttribute("d", curva(pts));
    b.puenteBorde.setAttribute("d", curvaAbierta(pts, 0, 3));
  }
  const brazoIzq = crearBrazo(-1), brazoDer = crearBrazo(1);
  slotDelante.appendChild(brazoIzq.g);
  slotDelante.appendChild(brazoDer.g);

  // ---------------------------------------------------------------------------------------------
  const pose = {
    x: 0, y: 0, escala: 1, salto: 0, cuerpo: 0, cabeza: 0,
    hombroIzq: 14, codoIzq: -12, hombroDer: 14, codoDer: -12,
    caderaIzq: 3, rodillaIzq: -2, caderaDer: 3, rodillaDer: -2,
    mirX: 0, mirY: 0, vista: 0, mira: 1, izqAtras: 0, derAtras: 0,
    sentado: 0, caminar: 0, paso: 1.7,
    // tresCuartos = 1: de frente pero girado hacia `mira` (el cuadro o dos de paso entre frente y perfil)
    tresCuartos: 0,
  };
  let claves = [[0, "normal"]];

  // parpadeos: cada 3 a 5 s, distintos para cada personaje (semilla)
  const parpadeos = [];
  for (let i = 0, tb = 0.6 + hash(0, semilla) * 2.2; tb < 600; i++) {
    parpadeos.push(tb);
    tb += 3 + hash(i + 1, semilla) * 2;
  }
  function parpadeo(t) {
    let lo = 0, hi = parpadeos.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (parpadeos[mid] <= t) lo = mid; else hi = mid - 1; }
    const f = (t - parpadeos[lo]) * 30;
    if (f < 0 || f >= 6) return 0;
    return f < 2 ? (f + 1) / 3 : f < 4 ? 1 : (6 - f) / 3;
  }

  function caraEn(t) {
    let actual = claves[0], i = 0;
    for (let k = 0; k < claves.length; k++) if (claves[k][0] <= t + 1e-6) { actual = claves[k]; i = k; }
    return { nombre: actual[1], desde: i === 0 && actual[0] <= 0 ? -1 : actual[0] };
  }

  const mostrar = (e, si) => { e.style.display = si ? "" : "none"; };
  const ABIERTAS = new Set(["risa", "sonrisa", "sorpresa", "llanto", "furia"]);
  let vistaPrevia = null, escalaPrevia = null, bocaPrevia = null, extraPrevio = null, tcPrevio = 0;

  function actualizar(t) {
    const p = pose;
    const v = p.vista < 0.5 ? 0 : p.vista < 1.5 ? 1 : 2; // 0 frente, 1 espaldas, 2 perfil
    const perfil = v === 2;
    if (p.escala !== escalaPrevia) {
      root.style.setProperty("--trazo", `calc(${n(3 / p.escala)}px / var(--zoom-cam, 1))`);
      escalaPrevia = p.escala;
    }
    // caminar: un paso cada 1/paso s; el cuerpo sube y baja
    const k = p.caminar, ph = Math.PI * p.paso * t, sw = Math.sin(ph), cw = Math.cos(ph);
    const bob = k ? -k * 6 * Math.abs(cw) : 0;
    const espejar = perfil && p.mira < 0 ? -1 : 1;
    root.setAttribute("transform", `translate(${n(p.x)},${n(p.y + p.salto + bob)}) scale(${n(p.escala * espejar)},${n(p.escala)})`);

    if (v !== vistaPrevia) {
      mostrar(camFrente, v === 0); mostrar(camEspalda, v === 1); mostrar(camPerfil, perfil);
      mostrar(gFrontal, !perfil); mostrar(gPerfil, perfil);
      mostrar(gRasgos, v === 0); mostrar(peloAdelante, v === 0); mostrar(peloNuca, v === 1);
      mostrar(shortFrente, !perfil); mostrar(shortPerfil, perfil);
      for (const pi of [piernaIzq, piernaDer]) { mostrar(pi.botinFrente, !perfil); mostrar(pi.botinPerfil, perfil); }
      vistaPrevia = v;
    }

    // sentado: la cadera baja; de frente el muslo se acorta (apunta a cámara), de perfil queda horizontal
    const st = p.sentado;
    const L1 = C.rodilla - C.cadera;
    const caida = perfil ? L1 * st : L1 * 0.8 * st;
    const acorta = perfil ? 1 : 1 - 0.78 * st;

    // piernas. De frente: positivo = hacia afuera. De perfil: positivo = hacia adelante.
    for (const [pi, cad0, rod0] of [[piernaIzq, p.caderaIzq, p.rodillaIzq], [piernaDer, p.caderaDer, p.rodillaDer]]) {
      let cad = cad0, rod = rod0, x, sg;
      if (perfil) {
        x = pi.lado * 7; sg = -1;
        cad += pi.lado * 24 * k * sw + 85 * st;
        rod += -k * 32 * Math.max(0, pi.lado * -cw) - 85 * st;
      } else {
        x = pi.lado * C.piernaX * (1 + 0.95 * st); sg = -pi.lado;
        cad += pi.lado * 5 * k * sw + 40 * st;
        rod += -48 * st;
      }
      pi.g.setAttribute("transform", `translate(${n(x)},${n(C.cadera + caida)})`);
      pi.musloForma.setAttribute("transform", acorta === 1 ? "" : `scale(1,${n(acorta)})`);
      pi.muslo.setAttribute("transform", `rotate(${n(sg * cad)})`);
      pi.canilla.setAttribute("transform", `translate(0,${n(L1 * acorta)}) rotate(${n(sg * rod)})`);
    }
    gShort.setAttribute("transform", `translate(0,${n(caida)})` + (!perfil && st ? ` translate(0,${C.shortArriba}) scale(${n(1 + 0.42 * st)},${n(1 - 0.34 * st)}) translate(0,${-C.shortArriba})` : ""));

    // quietud viva
    const fase = hash(7, semilla) * Math.PI * 2;
    const resp = 1 + 0.01 * (0.5 - 0.5 * Math.cos((t / 2.5) * Math.PI * 2 + fase));
    const balanceo = 0.35 * ruido1(t * 0.3, semilla + 5) + (perfil ? 3 * k : 0);
    gTorso.setAttribute("transform", `translate(0,${n(caida + C.cintura)}) rotate(${n(p.cuerpo + balanceo)}) scale(1,${resp.toFixed(4)}) translate(0,${-C.cintura})`);

    // brazos: delante o detrás del torso. De perfil el izquierdo (el de atrás) va detrás.
    for (const [b, hom0, codo0, atras0] of [[brazoIzq, p.hombroIzq, p.codoIzq, p.izqAtras], [brazoDer, p.hombroDer, p.codoDer, p.derAtras]]) {
      let hom = hom0, codo = codo0;
      const atras = perfil ? b.lado < 0 : atras0 >= 0.5;
      if (atras !== b.atras) { (atras ? slotAtras : slotDelante).appendChild(b.g); b.atras = atras; }
      if (perfil) {
        hom += -b.lado * 22 * k * sw;
        codo += 16 * k;
        b.g.setAttribute("transform", `translate(${b.lado * 4},${C.hombro + 14})`);
        b.sup.setAttribute("transform", `rotate(${n(-hom)})`);
        b.ante.setAttribute("transform", `translate(0,${b.B.l1}) rotate(${n(-codo)})`);
      } else {
        b.g.setAttribute("transform", `translate(${b.lado * b.B.x},${C.hombro + 14})`);
        b.sup.setAttribute("transform", `rotate(${n(-b.lado * hom)})`);
        ponerPuente(b, -b.lado * hom);
        b.ante.setAttribute("transform", `translate(0,${b.B.l1}) rotate(${n(-b.lado * codo)})`);
      }
    }

    // cara del momento
    const { nombre, desde } = caraEn(t);
    const E = CARAS[nombre] || CARAS.normal;
    const dt = desde < 0 ? 99 : Math.max(0, t - desde); // caraEn tolera 1e-6 de más: dt nunca negativo
    // el cambio de cara es de golpe, con un "pop" de 4 cuadros en la cabeza
    const pop = dt < 4 / 30 ? [0.95, 0.985, 1.035, 1.012][Math.min(3, Math.max(0, Math.floor(dt * 30 + 1e-6)))] : 1;
    const rebote = E.rebote ? Math.abs(Math.sin(t * Math.PI * 6)) * h * 0.03 * E.rebote : 0;
    const inclinacion = 1.5 * ruido1(t * 0.4, semilla + 3) + E.giro + p.cabeza;
    gCabeza.setAttribute("transform", `translate(0,${n(C.menton + E.alzar - rebote)}) rotate(${n(inclinacion)} 0 ${F.pivote})`);
    gPop.setAttribute("transform", pop === 1 ? "" : `translate(0,${n(-h * 0.45)}) scale(${n(2 - pop)},${n(pop)}) translate(0,${n(h * 0.45)})`);

    // tres cuartos: cara y camiseta se angostan y los rasgos se corren hacia donde mira
    const tc = v === 0 ? p.tresCuartos : 0;
    if (tc !== tcPrevio) {
      const dx = p.mira * w * 0.28 * tc;
      gRasgos.setAttribute("transform", tc ? `translate(${n(dx)},0) scale(${n(1 - 0.18 * tc)},1)` : "");
      gFrontal.setAttribute("transform", tc ? `translate(${n(dx * 0.25)},0) scale(${n(1 - 0.1 * tc)},1)` : "");
      gCamiseta.setAttribute("transform", tc ? `scale(${n(1 - 0.16 * tc)},1)` : "");
      tcPrevio = tc;
    }
    if (v === 1) return;
    const parp = parpadeo(t);
    let sup = Math.max(E.sup, parp), inf = E.inf;
    if (nombre === "risa" && F.risaCerrada) { sup = 1; inf = 0.9; }
    if (perfil) {
      pPerfil.ojo(sup, inf, 0.55 + E.mx * 0.3, p.mirY, E.pupila, E.ojo);
      pPerfil.ceja(E.ceja[0], E.ceja[1]);
      const abierta = ABIERTAS.has(E.boca);
      mostrar(pPerfil.abierta, abierta); mostrar(pPerfil.cerrada, !abierta);
      return;
    }
    if (bocaPrevia !== E.boca) {
      for (const kk in bocas) mostrar(bocas[kk], kk === E.boca);
      bocaPrevia = E.boca;
    }
    if (extraPrevio !== (E.extra || "")) {
      for (const kk in extras) mostrar(extras[kk], kk === E.extra);
      extraPrevio = E.extra || "";
    }
    if (E.extra === "sudor") {
      const c = (t * 0.7 + hash(3, semilla)) % 1;
      gotaSudor.setAttribute("transform", `translate(${n(-w * 0.86)},${n(-h * 0.56 + h * 0.2 * c)})`);
      gotaSudor.setAttribute("opacity", n(1 - Math.max(0, (c - 0.8) / 0.2)));
    }
    if (E.extra === "llanto") {
      lagrimas.forEach((l, i) => {
        const c = (t * 1.3 + i * 0.5) % 1;
        l.g.setAttribute("transform", `translate(${n(l.x)},${n(l.y0 + (l.y1 - l.y0) * c * c)})`);
        l.g.setAttribute("opacity", n(1 - c ** 4));
      });
    }
    const mx = E.mx + p.mirX, my = p.mirY;
    ojoIzq(sup, inf, mx, my, E.pupila, E.ojo);
    ojoDer(sup, inf, mx, my, E.pupila, E.ojo);
    cejaDer(E.ceja[0], E.ceja[1]);
    cejaIzq(E.ceja[2], E.ceja[3]);
  }

  return {
    el: root,
    pose,
    variante: op.variante || "A",
    caras(lista) { claves = lista.length ? lista : [[0, "normal"]]; },
    caraEn,
    actualizar,
    // dónde está la cabeza, en el sistema del SVG (para encuadrar)
    cabeza() {
      const caida = (C.rodilla - C.cadera) * 0.8 * pose.sentado;
      return { x: pose.x, y: pose.y + (C.menton - h * 0.5 + caida) * pose.escala, ancho: (w * 2 + F.oreja.rx * 2) * pose.escala, alto: h * 1.1 * pose.escala };
    },
    // dónde está la mano (lado -1 izquierda de la pantalla, 1 derecha), en el sistema del padre de la
    // marioneta: para que lleve algo (una copa) que no gire con el brazo. Llamar después de actualizar(t).
    mano(lado = 1) {
      const b = lado < 0 ? brazoIzq : brazoDer;
      const padre = root.parentNode;
      const a = padre?.getCTM?.(), m = b.mano.getCTM?.();
      if (!a || !m) return { x: pose.x, y: pose.y - 400 * pose.escala };
      const p = new DOMPoint(0, C.brazo.mano * 1.0).matrixTransform(a.inverse().multiply(m));
      return { x: p.x, y: p.y };
    },
    alto: -(C.menton - h * 1.1),
    // altura del asiento (para sentarlo en una banca): cuánto baja la cadera sentado de frente
    asiento: C.cadera + (C.rodilla - C.cadera) * 0.8,
  };
}

// ---------------------------------------------------------------------------------------------
// Pelos. Cada tipo dibuja su parte de adelante (de frente), su nuca (de espaldas) y, si hace falta,
// una parte de atrás que queda detrás de la cara.

function dibujarPelo(tipo, capas, ctx) {
  const { w, h, pelo, P, semilla } = ctx;
  const borde = oscurecer(pelo, 0.4);
  const mechas = (padre, lista) => {
    for (const d of lista) el("path", { d, fill: "none", stroke: aclarar(pelo, 0.35), opacity: 0.45, style: "stroke-width: calc(var(--trazo) * 1.1)" }, padre);
  };
  const nucaComun = (hasta = -0.22) => curva(escalar([
    [1.03, -0.32], [1.09, -0.66], [0.97, -0.94], [0.6, -1.09], [0, -1.11], [-0.6, -1.09], [-0.97, -0.94], [-1.09, -0.66], [-1.03, -0.32],
    [-0.62, hasta + 0.02], [-0.2, hasta], [0.2, hasta - 0.01], [0.62, hasta + 0.02],
  ], w, h));

  if (tipo === "pelado") {
    el("path", { d: `M${n(-w * 0.5)},${n(-h * 0.92)} Q${n(-w * 0.2)},${n(-h * 1.0)} ${n(w * 0.05)},${n(-h * 0.98)}`, fill: "none", stroke: "#FFFFFF", opacity: 0.35, style: "stroke-width: calc(var(--trazo) * 2)" }, capas.adelante);
    el("path", { d: `M${n(-w * 0.5)},${n(-h * 0.92)} Q${n(-w * 0.2)},${n(-h * 1.0)} ${n(w * 0.05)},${n(-h * 0.98)}`, fill: "none", stroke: "#FFFFFF", opacity: 0.35, style: "stroke-width: calc(var(--trazo) * 2)" }, capas.nuca);
    return;
  }

  if (tipo === "corto") {
    const pts = escalar([
      [0.99, -0.47, 0], [1.07, -0.7], [0.98, -0.93], [0.62, -1.08], [0, -1.12], [-0.62, -1.08], [-0.98, -0.93], [-1.07, -0.7], [-0.99, -0.47, 0],
      [-0.88, -0.5, 0], [-0.85, -0.66], [-0.56, -0.71], [-0.22, -0.69], [0.12, -0.72], [0.5, -0.7], [0.85, -0.66], [0.88, -0.5, 0],
    ], w, h);
    { const dd = curva(pts); el("path", { d: dd, fill: P.pelo, stroke: borde }, capas.adelante); ctx.granito(capas.adelante, dd); }
    mechas(capas.adelante, [
      `M${n(-w * 0.6)},${n(-h * 0.95)} Q${n(-w * 0.3)},${n(-h * 1.05)} ${n(w * 0.1)},${n(-h * 1.02)}`,
      `M${n(-w * 0.75)},${n(-h * 0.82)} Q${n(-w * 0.5)},${n(-h * 0.9)} ${n(-w * 0.25)},${n(-h * 0.88)}`,
    ]);
    { const dd = nucaComun(); el("path", { d: dd, fill: P.pelo, stroke: borde }, capas.nuca); ctx.granito(capas.nuca, dd); }
    mechas(capas.nuca, [`M${n(-w * 0.6)},${n(-h * 0.95)} Q${n(-w * 0.3)},${n(-h * 1.05)} ${n(w * 0.1)},${n(-h * 1.02)}`]);
    return;
  }

  if (tipo === "rapado") {
    const pts = escalar([
      [0.99, -0.5, 0], [1.0, -0.78], [0.62, -1.0], [0, -1.03], [-0.62, -1.0], [-1.0, -0.78], [-0.99, -0.5, 0],
      [-0.9, -0.52, 0], [-0.86, -0.7], [-0.45, -0.77], [0, -0.78], [0.45, -0.77], [0.86, -0.7], [0.9, -0.52, 0],
    ], w, h);
    { const dd = curva(pts); el("path", { d: dd, fill: P.rapado, stroke: oscurecer(ctx.piel, 0.42), opacity: 0.95 }, capas.adelante); ctx.granito(capas.adelante, dd); }
    const nuca = curva(escalar([
      [1.0, -0.3], [1.02, -0.66], [0.94, -0.93], [0.6, -1.03], [0, -1.04], [-0.6, -1.03], [-0.94, -0.93], [-1.02, -0.66], [-1.0, -0.3],
      [-0.6, -0.22], [0, -0.2], [0.6, -0.22],
    ], w, h));
    { const dd = nuca; el("path", { d: dd, fill: P.rapado, stroke: oscurecer(ctx.piel, 0.42) }, capas.nuca); ctx.granito(capas.nuca, dd); }
    return;
  }

  if (tipo === "jopo") {
    const pts = escalar([
      [0.99, -0.48, 0], [1.07, -0.74], [0.95, -1.0], [0.52, -1.2], [0.02, -1.24], [-0.48, -1.16], [-0.9, -1.0], [-1.07, -0.74], [-0.99, -0.48, 0],
      [-0.88, -0.52, 0], [-0.84, -0.7], [-0.45, -0.76], [0.1, -0.83], [0.56, -0.82], [0.86, -0.68], [0.88, -0.5, 0],
    ], w, h);
    { const dd = curva(pts); el("path", { d: dd, fill: P.pelo, stroke: borde }, capas.adelante); ctx.granito(capas.adelante, dd); }
    mechas(capas.adelante, [
      `M${n(-w * 0.75)},${n(-h * 0.9)} Q${n(-w * 0.1)},${n(-h * 1.2)} ${n(w * 0.7)},${n(-h * 0.95)}`,
      `M${n(-w * 0.55)},${n(-h * 0.8)} Q${n(0)},${n(-h * 1.02)} ${n(w * 0.55)},${n(-h * 0.86)}`,
    ]);
    { const dd = nucaComun(); el("path", { d: dd, fill: P.pelo, stroke: borde }, capas.nuca); ctx.granito(capas.nuca, dd); }
    return;
  }

  if (tipo === "largo") {
    const atras = curva(escalar([
      [0, -1.12], [0.7, -1.06], [1.12, -0.7], [1.2, -0.1], [1.22, 0.3], [0.7, 0.36], [0, 0.32], [-0.7, 0.36], [-1.22, 0.3], [-1.2, -0.1], [-1.12, -0.7], [-0.7, -1.06],
    ], w, h));
    { const dd = atras; el("path", { d: dd, fill: oscurecer(pelo, 0.15), stroke: borde }, capas.atras); ctx.granito(capas.atras, dd); }
    const pts = escalar([
      [0.92, -0.2, 0], [1.1, -0.5], [1.04, -0.9], [0.62, -1.1], [0, -1.13], [-0.62, -1.1], [-1.04, -0.9], [-1.1, -0.5], [-0.92, -0.2, 0],
      [-0.84, -0.48], [-0.62, -0.74], [-0.14, -0.86], [0, -0.8, 0], [0.14, -0.86], [0.62, -0.74], [0.84, -0.48],
    ], w, h);
    { const dd = curva(pts); el("path", { d: dd, fill: P.pelo, stroke: borde }, capas.adelante); ctx.granito(capas.adelante, dd); }
    // vincha
    el("path", { d: `M${n(-w * 0.98)},${n(-h * 0.8)} Q0,${n(-h * 1.0)} ${n(w * 0.98)},${n(-h * 0.8)}`, fill: "none", stroke: "#F4F2EA", style: "stroke-width: calc(var(--trazo) * 3)" }, capas.adelante);
    { const dd = atras; el("path", { d: dd, fill: P.pelo, stroke: borde }, capas.nuca); ctx.granito(capas.nuca, dd); }
    el("path", { d: `M${n(-w * 1.05)},${n(-h * 0.8)} Q0,${n(-h * 0.95)} ${n(w * 1.05)},${n(-h * 0.8)}`, fill: "none", stroke: "#F4F2EA", style: "stroke-width: calc(var(--trazo) * 3)" }, capas.nuca);
    return;
  }

  // rulos: una sola masa con borde ondulado, sombreada (más oscura abajo) y con rulitos dibujados adentro
  const masa = (padre, contorno, centro, inflar, sal, zona) => {
    const pts = muestrear(contorno, 2);
    const dm = ondulado(pts, centro, inflar, sal);
    el("path", { d: dm, fill: P.peloMasa, stroke: borde }, padre);
    ctx.granito(padre, dm);
    const [x0, x1, y0, y1] = zona;
    for (let i = 0; i < 22; i++) {
      const x = x0 + (x1 - x0) * hash(i, sal + 1), y = y0 + (y1 - y0) * hash(i, sal + 2), r = w * (0.09 + 0.05 * hash(i, sal + 3));
      const claro = y < y0 + (y1 - y0) * 0.45 && hash(i, sal + 4) < 0.6;
      el("path", { d: `M${n(x - r)},${n(y + r * 0.2)} Q${n(x - r * 0.7)},${n(y - r)} ${n(x + r * 0.2)},${n(y - r * 0.85)} Q${n(x + r)},${n(y - r * 0.5)} ${n(x + r * 0.7)},${n(y + r * 0.3)}`,
        fill: "none", stroke: claro ? aclarar(pelo, 0.32) : oscurecer(pelo, 0.45), opacity: claro ? 0.5 : 0.55, style: "stroke-width: calc(var(--trazo) * 0.9)" }, padre);
    }
  };
  masa(capas.adelante, escalar([[0.97, -0.5, 0], [1.08, -0.78], [0.66, -1.12], [0, -1.17], [-0.66, -1.12], [-1.08, -0.78], [-0.97, -0.5, 0], [-0.86, -0.58], [-0.5, -0.73], [0, -0.76], [0.5, -0.73], [0.86, -0.58]], w, h), [0, -h * 0.85], w * 0.13, semilla + 30, [-w * 0.85, w * 0.85, -h * 1.08, -h * 0.8]);
  masa(capas.nuca, escalar([[1.06, -0.3], [1.14, -0.68], [0.96, -1.0], [0.6, -1.16], [0, -1.19], [-0.6, -1.16], [-0.96, -1.0], [-1.14, -0.68], [-1.06, -0.3], [-0.6, -0.2], [0, -0.17], [0.6, -0.2]], w, h), [0, -h * 0.66], w * 0.14, semilla + 40, [-w * 0.9, w * 0.9, -h * 1.1, -h * 0.3]);
}

// Pelo de perfil (mira a la derecha): un casco que cubre de la frente a la nuca, con el volumen de cada tipo.
// `atras` queda detrás de la cara (pelo largo); `arriba` va encima.
function dibujarPeloPerfil(tipo, atras, arriba, ctx) {
  const { w, h, pelo, P, semilla, granito, borde } = ctx;
  if (tipo === "pelado") {
    el("path", { d: `M${n(-w * 0.4)},${n(-h * 0.92)} Q${n(0)},${n(-h * 1.0)} ${n(w * 0.35)},${n(-h * 0.95)}`, fill: "none", stroke: "#FFFFFF", opacity: 0.35, style: "stroke-width: calc(var(--trazo) * 2)" }, arriba);
    return;
  }
  const casco = {
    corto: [[0.72, -0.7, 0], [0.84, -0.88], [0.64, -1.1], [0, -1.15], [-0.64, -1.07], [-1.0, -0.8], [-1.03, -0.5], [-0.86, -0.3, 0], [-0.58, -0.33, 0], [-0.36, -0.46], [-0.1, -0.64], [0.32, -0.71]],
    rapado: [[0.7, -0.72, 0], [0.74, -0.9], [0.56, -1.03], [0, -1.05], [-0.62, -0.98], [-0.95, -0.76], [-0.98, -0.5], [-0.84, -0.3, 0], [-0.56, -0.33, 0], [-0.34, -0.47], [-0.1, -0.65], [0.32, -0.73]],
    jopo: [[0.72, -0.72, 0], [0.98, -0.98], [0.8, -1.2], [0.2, -1.25], [-0.6, -1.1], [-1.0, -0.82], [-1.03, -0.5], [-0.86, -0.3, 0], [-0.58, -0.33, 0], [-0.36, -0.46], [-0.1, -0.64], [0.32, -0.74]],
    largo: [[0.72, -0.7, 0], [0.84, -0.9], [0.62, -1.1], [0, -1.15], [-0.66, -1.07], [-1.04, -0.76], [-1.1, -0.2], [-1.05, 0.3], [-0.6, 0.32, 0.4], [-0.46, -0.2], [-0.34, -0.46], [-0.1, -0.64], [0.32, -0.71]],
    rulos: [[0.74, -0.68, 0], [0.92, -0.9], [0.7, -1.16], [0, -1.22], [-0.7, -1.12], [-1.1, -0.82], [-1.12, -0.48], [-0.9, -0.28, 0], [-0.58, -0.33, 0], [-0.36, -0.46], [-0.1, -0.64], [0.34, -0.7]],
  }[tipo] || null;
  if (!casco) return;
  const pts = escalar(casco, w, h);
  if (tipo === "rulos") {
    const d = ondulado(muestrear(pts, 2), [-w * 0.15, -h * 0.75], w * 0.13, semilla + 60);
    el("path", { d, fill: P.peloMasa, stroke: borde }, arriba);
    granito(arriba, d);
    for (let i = 0; i < 14; i++) {
      const x = -w * 0.85 + w * 1.4 * hash(i, semilla + 61), y = -h * 1.08 + h * 0.6 * hash(i, semilla + 62), r = w * (0.09 + 0.05 * hash(i, semilla + 63));
      el("path", { d: `M${n(x - r)},${n(y + r * 0.2)} Q${n(x - r * 0.7)},${n(y - r)} ${n(x + r * 0.2)},${n(y - r * 0.85)} Q${n(x + r)},${n(y - r * 0.5)} ${n(x + r * 0.7)},${n(y + r * 0.3)}`, fill: "none", stroke: oscurecer(pelo, 0.45), opacity: 0.55, style: "stroke-width: calc(var(--trazo) * 0.9)" }, arriba);
    }
    return;
  }
  const d = curva(pts);
  el("path", { d, fill: tipo === "rapado" ? P.rapado : P.pelo, stroke: borde }, arriba);
  granito(arriba, d);
  if (tipo === "largo") el("path", { d: `M${n(-w * 0.1)},${n(-h * 1.13)} Q${n(w * 0.5)},${n(-h * 1.0)} ${n(w * 0.78)},${n(-h * 0.78)}`, fill: "none", stroke: "#F4F2EA", style: "stroke-width: calc(var(--trazo) * 3)" }, arriba);
  if (tipo !== "rapado") el("path", { d: `M${n(-w * 0.6)},${n(-h * 0.98)} Q${n(-w * 0.1)},${n(-h * 1.1)} ${n(w * 0.45)},${n(-h * 0.95)}`, fill: "none", stroke: aclarar(pelo, 0.35), opacity: 0.45, style: "stroke-width: calc(var(--trazo) * 1.1)" }, arriba);
}
