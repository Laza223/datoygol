// Prueba de tiempos-voz.mjs con audios hechos con ffmpeg (tonos = habla, silencios = pausas),
// armados a partir del guion de un video. No usa voces ni toca la carpeta del video.
//
//   node herramientas/probar-tiempos-voz.mjs 001
//
// Casos:
//   A. una pausa entre cada frase (lo normal);
//   B. además, pausas cortas en las comas (más pausas que frases);
//   C. dos lugares donde la voz pega dos frases sin pausa (menos pausas), silencio al principio y al final;
//   D. una pausa de coma larga (0,45 s) y una pausa entre frases corta (0,22 s): el caso feo.
// Para cada caso compara el inicio y el fin de cada frase con la verdad.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { carpetaDelVideo, leerGuion, palabrasDe } from "./lib/voz.mjs";

const num = process.argv[2] || "001";
const aqui = dirname(fileURLToPath(import.meta.url));
const dir = carpetaDelVideo(process.cwd(), num);
const frases = leerGuion(join(dir, "guion.md"));
const tmp = mkdtempSync(join(tmpdir(), "tiempos-voz-"));

// azar con semilla (la prueba sale siempre igual)
let semilla = 7;
const azar = () => ((semilla = (semilla * 1103515245 + 12345) % 2147483648) / 2147483648);

// Arma la "voz" de prueba: devuelve los pedazos [tipo, duración] y la verdad (inicio/fin de cada frase).
function armar({ comas = 0, comaLarga = null, sinPausa = [], pausaCorta = null, inicio = 0.25, fin = 0.3 }) {
  const piezas = [];
  const verdad = [];
  let t = 0;
  const silencio = (d) => { piezas.push(["s", d]); t += d; };
  const habla = (d) => { piezas.push(["v", d]); t += d; };
  silencio(inicio);
  frases.forEach((f, i) => {
    const ritmo = 0.15 + azar() * 0.05; // segundos por sílaba, distinto en cada frase
    const desde = t;
    const ps = palabrasDe(f.texto);
    let tramo = 0;
    ps.forEach((p, k) => {
      tramo += p.silabas * ritmo;
      const coma = /[,:]$/.test(p.texto) && k < ps.length - 1;
      if (coma && (comas > 0 || comaLarga === i)) {
        habla(tramo);
        tramo = 0;
        silencio(comaLarga === i ? 0.45 : comas);
      }
    });
    habla(tramo);
    verdad.push({ desde, hasta: t });
    if (i < frases.length - 1) {
      if (sinPausa.includes(i)) return; // la voz sigue de largo
      silencio(pausaCorta === i ? 0.22 : 0.38 + azar() * 0.3);
    }
  });
  silencio(fin);
  return { piezas, verdad, duracion: t };
}

function audio(piezas, ruta) {
  const entradas = [];
  piezas.forEach(([tipo, d], i) => {
    const src = tipo === "v" ? `sine=frequency=${180 + (i % 7) * 40}:sample_rate=44100` : "anullsrc=r=44100:cl=mono";
    entradas.push("-f", "lavfi", "-t", d.toFixed(4), "-i", src);
  });
  const mezcla = piezas.map((_, i) => `[${i}:a]aformat=channel_layouts=mono[a${i}]`).join(";") + ";" +
    piezas.map((_, i) => `[a${i}]`).join("") + `concat=n=${piezas.length}:v=0:a=1[out]`;
  execFileSync("ffmpeg", ["-v", "error", "-y", ...entradas, "-filter_complex", mezcla, "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "128k", ruta]);
}

const casos = [
  { nombre: "A. una pausa entre cada frase", conf: {}, esperaAvisos: 0 },
  { nombre: "B. pausas de coma (más pausas que frases)", conf: { comas: 0.2 }, esperaAvisos: null },
  { nombre: "C. dos frases pegadas (menos pausas) + silencio al inicio", conf: { sinPausa: [1, 9], inicio: 0.6, fin: 0.8 }, esperaAvisos: null },
  { nombre: "D. coma larga (0,45 s) + pausa entre frases corta (0,22 s)", conf: { comaLarga: 3, pausaCorta: 6, comas: 0.18 }, esperaAvisos: null },
];

let fallas = 0;
for (const caso of casos) {
  const { piezas, verdad, duracion } = armar(caso.conf);
  const mp3 = join(tmp, "prueba.mp3");
  const json = join(tmp, "tiempos.json");
  audio(piezas, mp3);
  execFileSync(process.execPath, [join(aqui, "tiempos-voz.mjs"), num, mp3, "--salida", json], { stdio: "pipe" });
  const r = JSON.parse(readFileSync(json, "utf8"));
  // tolerancia: 60 ms en los cortes con pausa (mp3 + umbral), 0,6 s donde no había pausa
  const pegadas = new Set(caso.conf.sinPausa || []);
  let peor = 0;
  const errores = [];
  r.frases.forEach((f, i) => {
    const v = verdad[i];
    const tolIni = pegadas.has(i - 1) ? 0.6 : 0.06;
    const tolFin = pegadas.has(i) ? 0.6 : 0.06;
    const eI = Math.abs(f.desde - v.desde), eF = Math.abs(f.hasta - v.hasta);
    peor = Math.max(peor, pegadas.has(i - 1) ? 0 : eI, pegadas.has(i) ? 0 : eF);
    if (eI > tolIni || eF > tolFin) errores.push(`frase ${i + 1}: ${f.desde.toFixed(2)}→${f.hasta.toFixed(2)} (verdad ${v.desde.toFixed(2)}→${v.hasta.toFixed(2)})`);
    // las palabras no se pisan y quedan dentro de la frase
    f.palabras.forEach((p, k) => {
      if (p.hasta < p.desde - 1e-6 || p.desde < f.desde - 1e-3 || p.hasta > f.hasta + 1e-3) errores.push(`frase ${i + 1}, palabra "${p.texto}" fuera de la frase`);
      if (k && p.desde < f.palabras[k - 1].hasta - 1e-3) errores.push(`frase ${i + 1}, "${p.texto}" pisa a la anterior`);
    });
  });
  // con pausas de coma: alguna palabra tiene que terminar justo donde empieza cada silencio de adentro
  if (caso.conf.comas || caso.conf.comaLarga != null) {
    const finales = r.frases.flatMap((f) => f.palabras.map((p) => p.hasta));
    let t = 0, sueltas = 0;
    for (const [tipo, d] of piezas) {
      if (tipo === "s" && t > 0.01 && !r.frases.some((f) => Math.abs(f.hasta - t) < 0.05) && !finales.some((x) => Math.abs(x - t) < 0.05)) sueltas++;
      t += d;
    }
    if (sueltas > 1) errores.push(`${sueltas} pausas de coma no coinciden con el final de ninguna palabra`);
  }
  const ok = errores.length === 0 && r.frases.length === frases.length && Math.abs(r.duracion - duracion) < 0.08;
  if (!ok) fallas++;
  console.log(`${ok ? "OK   " : "FALLA"} ${caso.nombre}`);
  console.log(`      ${piezas.filter((p) => p[0] === "s").length - 2} pausas en el audio, ${frases.length} frases; error máximo en cortes con pausa: ${(peor * 1000).toFixed(0)} ms`);
  for (const a of r.avisos) console.log(`      aviso: ${a}`);
  for (const e of errores) console.log(`      ERROR: ${e}`);
}
rmSync(tmp, { recursive: true, force: true });
console.log(fallas ? `\n${fallas} caso(s) fallaron.` : "\nTodos los casos pasan.");
process.exit(fallas ? 1 : 0);
