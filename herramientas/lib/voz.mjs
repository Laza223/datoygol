// Piezas para sacar los tiempos de la voz: leer el guion, contar sílabas, encontrar las pausas
// y emparejarlas con las frases. Las usan tiempos-voz.mjs, armar-video.mjs y la prueba.
// Todo en funciones puras (sin leer ni escribir archivos), salvo `carpetaDelVideo` y `leerGuion`.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// ---------- carpeta y guion ----------

export function carpetaDelVideo(raiz, num) {
  const base = join(raiz, "videos");
  const lista = existsSync(base) ? readdirSync(base).filter((d) => d.startsWith(`${num}-`) || d === num) : [];
  if (lista.length !== 1) {
    throw new Error(lista.length === 0 ? `No encontré ninguna carpeta videos/${num}-...` : `Hay más de una carpeta para ${num}: ${lista.join(", ")}`);
  }
  return join(base, lista[0]);
}

const sinMarcas = (s) => s.replace(/\[\[[^\]]*\]\]/g, "").replace(/\s+/g, " ").trim();

// Las frases del guion (debajo de "## Guion"), sin marcas. Cada línea es una frase.
export function leerGuion(rutaGuion) {
  const texto = readFileSync(rutaGuion, "utf8").replace(/\r/g, "");
  const partes = texto.split(/^## Guion\s*$/m);
  if (partes.length < 2) throw new Error(`${rutaGuion} no tiene la sección "## Guion"`);
  return partes[1]
    .split(/^## /m)[0]
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l, i) => ({ n: i + 1, texto: sinMarcas(l), cta: /\[\[cta\]\]/i.test(l) }));
}

// ---------- palabras y sílabas ----------

const UNIDADES = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez",
  "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte",
  "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
const DECENAS = { 3: "treinta", 4: "cuarenta", 5: "cincuenta", 6: "sesenta", 7: "setenta", 8: "ochenta", 9: "noventa" };
const CENTENAS = { 1: "ciento", 2: "doscientos", 3: "trescientos", 4: "cuatrocientos", 5: "quinientos", 6: "seiscientos", 7: "setecientos", 8: "ochocientos", 9: "novecientos" };

// Un número como se dice ("87" -> "ochenta y siete"). Hasta 9999; lo demás, dígito por dígito.
export function numeroEnLetras(n) {
  n = Number(n);
  if (!Number.isInteger(n) || n < 0) return String(n);
  if (n < 30) return UNIDADES[n];
  if (n < 100) return DECENAS[Math.floor(n / 10)] + (n % 10 ? " y " + UNIDADES[n % 10] : "");
  if (n === 100) return "cien";
  if (n < 1000) return CENTENAS[Math.floor(n / 100)] + (n % 100 ? " " + numeroEnLetras(n % 100) : "");
  if (n < 10000) {
    const m = Math.floor(n / 1000);
    return (m === 1 ? "mil" : numeroEnLetras(m) + " mil") + (n % 1000 ? " " + numeroEnLetras(n % 1000) : "");
  }
  return String(n).split("").map((d) => UNIDADES[+d]).join(" ");
}

const VOCAL = "aeiouáéíóúü";
const FUERTE = "aeoáéó";
const DEBIL_TILDE = "íú";

// Sílabas de una palabra en castellano (regla práctica: grupos de vocales, con hiato entre dos fuertes
// o con una débil acentuada). "que"/"gui" no cuentan la u; la "y" final suena como vocal.
export function silabas(palabra) {
  const limpia = palabra.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  if (!limpia) return 0;
  if (/^\d+$/.test(limpia)) return numeroEnLetras(limpia).split(" ").reduce((s, p) => s + silabas(p), 0);
  let w = limpia.replace(/[^a-záéíóúüñ]/g, "");
  if (!w) return 1;
  if (w === "y") return 1;
  w = w.replace(/y$/, "i").replace(/qu(?=[eiéí])/g, "q").replace(/gu(?=[eiéí])/g, "g");
  let n = 0;
  let prev = null;
  for (const ch of w) {
    if (!VOCAL.includes(ch)) { prev = null; continue; }
    if (prev === null) n++;
    else if ((FUERTE.includes(ch) && FUERTE.includes(prev)) || DEBIL_TILDE.includes(ch) || DEBIL_TILDE.includes(prev)) n++;
    prev = ch;
  }
  return Math.max(1, n);
}

// Las palabras de una frase como se escriben en pantalla, con su peso en sílabas.
export function palabrasDe(texto) {
  return texto.split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p)).map((p) => ({ texto: p, silabas: silabas(p) }));
}

// ---------- tiempos provisorios (sin voz) ----------

// Cada frase dura (palabras / pps) segundos; entre frases, `pausa`. Las palabras se reparten por sílabas.
export function tiemposProvisorios(frases, { pps = 2.8, pausa = 0.35, inicio = 0.15 } = {}) {
  let t = inicio;
  const salida = frases.map((f) => {
    const palabras = palabrasDe(f.texto);
    const dur = palabras.length / pps;
    const fr = { ...f, desde: t, hasta: t + dur, palabras: repartir(palabras, [[t, t + dur]]) };
    t += dur + pausa;
    return fr;
  });
  return { frases: salida, duracion: t - pausa + 0.6 };
}

// Reparte palabras por sílabas sobre uno o más tramos de habla [[desde, hasta], ...] (los huecos entre
// tramos son silencio: ninguna palabra cae ahí).
export function repartir(palabras, tramos) {
  const total = palabras.reduce((s, p) => s + p.silabas, 0) || 1;
  const habla = tramos.reduce((s, [a, b]) => s + (b - a), 0);
  const aReal = (h, esFin) => {
    // tiempo de habla -> tiempo real (en un borde de tramo: el fin queda en el tramo de antes)
    let acum = 0;
    for (const [a, b] of tramos) {
      const d = b - a;
      if (h < acum + d - 1e-9 || (esFin && h <= acum + d + 1e-9)) return a + Math.max(0, h - acum);
      acum += d;
    }
    return tramos[tramos.length - 1][1];
  };
  let s = 0;
  return palabras.map((p) => {
    const h0 = (s / total) * habla;
    s += p.silabas;
    const h1 = (s / total) * habla;
    return { texto: p.texto, desde: r3(aReal(h0, false)), hasta: r3(aReal(h1, true)) };
  });
}

const r3 = (x) => Math.round(x * 1000) / 1000;

// ---------- pausas del audio ----------

// Lee la salida de ffmpeg silencedetect y devuelve los tramos con voz [[desde, hasta], ...].
export function tramosDeHabla(salidaFfmpeg, duracion, { minimoHabla = 0.06 } = {}) {
  const silencios = [];
  let abierto = null;
  for (const linea of salidaFfmpeg.split(/\r?\n/)) {
    const a = linea.match(/silence_start:\s*(-?[\d.]+)/);
    const b = linea.match(/silence_end:\s*([\d.]+)/);
    if (a) abierto = Math.max(0, parseFloat(a[1]));
    if (b) { silencios.push([abierto ?? 0, parseFloat(b[1])]); abierto = null; }
  }
  if (abierto !== null) silencios.push([abierto, duracion]);
  const tramos = [];
  let t = 0;
  for (const [a, b] of silencios) {
    if (a - t > 0) tramos.push([t, a]);
    t = b;
  }
  if (duracion - t > 0) tramos.push([t, duracion]);
  // un "tramo" cortísimo (un clic, una respiración) no es habla: se pega al silencio
  return tramos.filter(([a, b]) => b - a >= minimoHabla);
}

// ---------- emparejar pausas con frases ----------

// Dado el habla (tramos) y las frases, decide qué pausas son cortes entre frases y cuáles quedan
// adentro de una frase (comas). Si faltan pausas, corta por sílabas. Devuelve las frases con
// desde/hasta y palabras, y una lista de avisos en criollo.
//
// Cómo: el habla se "pega" (sin silencios). Cada pausa candidata a corte parte el habla en bloques; el
// largo de cada bloque se compara con lo que deberían durar sus frases según las sílabas (en proporción,
// así no importa que una frase se diga más rápido que otra). Una programación dinámica elige qué pausas
// son cortes: premia las pausas largas, castiga dejar una pausa larga adentro de una frase y castiga
// pegar dos frases sin pausa (si no queda otra, se cortan por sílabas).
export function emparejar(frases, tramos) {
  const avisos = [];
  const N = frases.length;
  const pal = frases.map((f) => palabrasDe(f.texto));
  const pesos = pal.map((ps) => ps.reduce((s, p) => s + p.silabas, 0) || 1);
  const W = pesos.reduce((a, b) => a + b, 0);
  const k = tramos.length;
  if (k === 0) throw new Error("No encontré voz en el audio (todo es silencio). Revisá el umbral de ruido.");

  // habla acumulada al final de cada tramo
  const durT = tramos.map(([a, b]) => b - a);
  const Ts = durT.reduce((a, b) => a + b, 0);
  const C = [];
  durT.reduce((s, d, j) => (C[j] = s + d), 0);
  // pausas: entre el tramo j y el j+1
  const pausas = [];
  for (let j = 0; j < k - 1; j++) pausas.push({ j, desde: tramos[j][1], hasta: tramos[j + 1][0], largo: tramos[j + 1][0] - tramos[j][1], habla: C[j] });
  const M = pausas.length;
  const largos = pausas.map((p) => p.largo).sort((a, b) => a - b);
  const ref = Math.max(0.25, largos.length ? largos[Math.floor(largos.length * 0.75)] : 0.4);
  const ritmo = Ts / W; // segundos de habla por sílaba (promedio)
  const acumP = [0];
  pesos.forEach((p, q) => acumP.push(acumP[q] + p));

  const SIN_PAUSA = 5; // pegar dos frases sin pausa: posible, pero caro
  const costoSobra = (j) => 2.5 * Math.min(4, (pausas[j].largo / ref) ** 2);
  const premio = (j) => 1.2 * Math.min(2, pausas[j].largo / ref);
  // bloque de frases a..b (inclusive) entre el habla h0 y h1
  const costoBloque = (a, b, h0, h1) => {
    const sil = acumP[b + 1] - acumP[a];
    const d = Math.max(1e-3, h1 - h0);
    const s = 0.2 + 0.6 / Math.sqrt(sil);
    const x = Math.log(d / (ritmo * sil)) / s;
    return x * x + SIN_PAUSA * (b - a);
  };
  // sumas de "sobra" para no recalcular
  const sobraAcum = [0];
  for (let j = 0; j < M; j++) sobraAcum.push(sobraAcum[j] + costoSobra(j));
  const sobraEntre = (j0, j1) => sobraAcum[j1] - sobraAcum[j0 + 1]; // pausas estrictamente entre j0 y j1

  // estados: corte i (0..N-2) en la pausa j; inicio = (-1, -1) en habla 0; fin = (N-1, M) en habla Ts
  const INF = 1e18;
  const pos = (j) => (j < 0 ? 0 : j >= M ? Ts : pausas[j].habla);
  const costo = new Map();
  const de = new Map();
  const clave = (i, j) => i * 10000 + (j + 1);
  costo.set(clave(-1, -1), 0);
  for (let i = 0; i <= N - 1; i++) {
    const js = i === N - 1 ? [M] : [...Array(M).keys()];
    for (const j of js) {
      let mejor = INF, desde = null;
      for (let i0 = -1; i0 < i; i0++) {
        const j0s = i0 === -1 ? [-1] : [...Array(Math.max(0, j)).keys()];
        for (const j0 of j0s) {
          if (j0 >= j) continue;
          const c0 = costo.get(clave(i0, j0));
          if (c0 === undefined) continue;
          const v = c0 + costoBloque(i0 + 1, i, pos(j0), pos(j)) + sobraEntre(j0, j) - (j < M ? premio(j) : 0);
          if (v < mejor) { mejor = v; desde = [i0, j0]; }
        }
      }
      if (desde) { costo.set(clave(i, j), mejor); de.set(clave(i, j), desde); }
    }
  }
  if (!de.has(clave(N - 1, M))) throw new Error("No pude emparejar pausas y frases.");
  // reconstruir: qué corte cae en qué pausa (null = sin pausa) y qué pausas quedan adentro
  const corte = new Array(N - 1).fill(null);
  const usadas = new Set();
  let estado = [N - 1, M];
  while (estado[0] >= 0) {
    const [i, j] = estado;
    if (i < N - 1) { corte[i] = j; usadas.add(j); }
    estado = de.get(clave(i, j));
  }
  const sobran = [...Array(M).keys()].filter((j) => !usadas.has(j));

  // cortes en tiempo de habla: los asignados caen en su pausa; los sin pausa se reparten por sílabas
  // entre los asignados vecinos
  const hCorte = new Array(N - 1).fill(null);
  corte.forEach((pj, ci) => { if (pj !== null) hCorte[ci] = pausas[pj].habla; });
  const anclas = [{ ci: -1, h: 0 }, ...hCorte.map((h, ci) => ({ ci, h })).filter((a) => a.h !== null), { ci: N - 1, h: Ts }];
  for (let a = 0; a < anclas.length - 1; a++) {
    const A = anclas[a], B = anclas[a + 1];
    for (let ci = A.ci + 1; ci < B.ci; ci++) {
      const f = (acumP[ci + 1] - acumP[A.ci + 1]) / (acumP[B.ci + 1] - acumP[A.ci + 1]);
      hCorte[ci] = A.h + (B.h - A.h) * f;
    }
  }

  // tiempo de habla -> tiempo real
  const aReal = (h, esFin) => {
    let s = 0;
    for (const [a, b] of tramos) {
      const d = b - a;
      if (h < s + d - 1e-9 || (esFin && h <= s + d + 1e-9)) return a + Math.max(0, h - s);
      s += d;
    }
    return tramos[k - 1][1];
  };

  const salida = frases.map((f, n) => {
    const h0 = n === 0 ? 0 : hCorte[n - 1];
    const h1 = n === N - 1 ? Ts : hCorte[n];
    const desde = aReal(h0, false);
    const hasta = aReal(h1, true);
    // tramos de habla de esta frase (para que las palabras no caigan en las pausas de adentro)
    const propios = [];
    for (const [a, b] of tramos) {
      const x = Math.max(a, desde), y = Math.min(b, hasta);
      if (y - x > 1e-6) propios.push([x, y]);
    }
    const palabras = repartirConComas(pal[n], propios.length ? propios : [[desde, hasta]]);
    const habla = propios.reduce((s, [a, b]) => s + b - a, 0);
    return { ...f, desde: r3(desde), hasta: r3(hasta), palabras, _ritmo: habla / pesos[n] / ritmo };
  });

  // avisos en criollo
  const sinPausa = corte.map((pj, ci) => (pj === null ? ci : null)).filter((x) => x !== null);
  if (k - 1 !== N - 1) {
    avisos.push(`El audio tiene ${M} pausas y el guion ${N} frases (esperaba ${N - 1} pausas entre frases).`);
  }
  const adentro = sobran.sort((a, b) => a - b).map((pj) => {
    const p = pausas[pj];
    const n = salida.findIndex((f) => p.desde >= f.desde - 1e-6 && p.hasta <= f.hasta + 1e-6);
    return `${p.desde.toFixed(1)} s (${p.largo.toFixed(2)} s, frase ${n + 1})`;
  });
  if (adentro.length) avisos.push(`${adentro.length} pausa(s) quedaron DENTRO de una frase (comas), no como corte: ${adentro.join("; ")}.`);
  for (const ci of sinPausa) {
    avisos.push(`Entre la frase ${ci + 1} y la ${ci + 2} no encontré pausa: las corté por sílabas en ${salida[ci].hasta.toFixed(2)} s. Revisalo a oído.`);
  }
  // una frase que dura mucho más o mucho menos que lo que piden sus sílabas: la voz leyó otra cosa
  for (const f of salida) {
    if (f._ritmo > 1.7 || f._ritmo < 0.55) avisos.push(`La frase ${f.n} dura ${(f.hasta - f.desde).toFixed(1)} s, ${f._ritmo > 1 ? "mucho más" : "mucho menos"} de lo que piden sus sílabas. ¿La voz leyó otro texto ahí, o se cortó mal? Revisalo a oído.`);
    delete f._ritmo;
  }
  return { frases: salida, avisos, pausas: { total: M, cortes: corte.filter((x) => x !== null).length, adentro: sobran.length, sinPausa: sinPausa.length } };
}

// Como `repartir`, pero si hay una pausa dentro de la frase, intenta que caiga justo después de una
// palabra con coma o dos puntos (así "2 a 1," termina antes del silencio y "hasta" empieza después).
function repartirConComas(palabras, tramos) {
  if (tramos.length < 2) return repartir(palabras, tramos);
  const total = palabras.reduce((s, p) => s + p.silabas, 0) || 1;
  const habla = tramos.reduce((s, [a, b]) => s + (b - a), 0);
  // para cada pausa interna, la palabra que la precede: la frontera de palabra más cercana (en habla),
  // con preferencia por las que terminan en coma
  const fronteras = []; // [habla acumulada al final de la palabra i]
  let s = 0;
  palabras.forEach((p) => { s += p.silabas; fronteras.push((s / total) * habla); });
  const grupos = []; // índices de palabra donde corta cada pausa
  let hp = 0;
  for (let q = 0; q < tramos.length - 1; q++) {
    hp += tramos[q][1] - tramos[q][0];
    let mejor = -1, mejorD = Infinity;
    for (let i = 0; i < palabras.length - 1; i++) {
      if (grupos.length && i <= grupos[grupos.length - 1]) continue;
      const coma = /[,;:.!?…]$/.test(palabras[i].texto);
      const d = Math.abs(fronteras[i] - hp) / (habla / total) - (coma ? 1.5 : 0);
      if (d < mejorD) { mejorD = d; mejor = i; }
    }
    // sin candidata (más pausas que palabras): ese tramo queda sin palabras
    grupos.push(mejor >= 0 ? mejor : (grupos.length ? grupos[grupos.length - 1] : -1));
  }
  // repartir por grupos: cada grupo de palabras ocupa su tramo
  const salida = [];
  let ini = 0;
  for (let q = 0; q < tramos.length; q++) {
    const fin = q < tramos.length - 1 ? grupos[q] : palabras.length - 1;
    const grupo = palabras.slice(ini, fin + 1);
    if (grupo.length) salida.push(...repartir(grupo, [tramos[q]]));
    ini = fin + 1;
  }
  return salida;
}
