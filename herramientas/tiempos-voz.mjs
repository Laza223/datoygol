// Saca los tiempos de la voz de un video y deja la composición lista para renderizar.
//
//   pnpm run voz:tiempos 001 ruta/voz.mp3      -> con la voz grabada (ElevenLabs web, sin API)
//   pnpm run voz:tiempos 001 --provisorio      -> sin voz: 2,8 palabras por segundo y 0,35 s entre frases
//
// Qué hace con la voz:
//   1. busca las pausas con ffmpeg (silencedetect);
//   2. las empareja con las frases del guion (cada línea de "## Guion", sin marcas). Si hay pausas de más
//      (comas) o de menos (dos frases pegadas), decide con criterio y lo avisa;
//   3. reparte las palabras de cada frase por cantidad de sílabas;
//   4. escribe videos/NNN-*/tiempos.json, copia la voz a video/assets/ y vuelve a armar la composición
//      (herramientas/armar-video.mjs), así después solo falta renderizar.
//
// Opciones: --ruido -35 (dB: lo que está por debajo es silencio), --minimo 0.1 (s: pausa más corta que
// cuenta), --pps 2.8 y --pausa 0.35 (solo provisorio), --salida archivo.json (escribe ahí y no toca el
// video), --sin-armar (no rearma la composición).

import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, extname, join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { carpetaDelVideo, emparejar, leerGuion, tiemposProvisorios, tramosDeHabla } from "./lib/voz.mjs";

const args = process.argv.slice(2);
const opcion = (nombre, porDefecto) => {
  const i = args.indexOf(`--${nombre}`);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : porDefecto;
};
const bandera = (nombre) => args.includes(`--${nombre}`);
const conValor = new Set(["--ruido", "--minimo", "--pps", "--pausa", "--salida"]);
const sueltos = args.filter((a, i) => !a.startsWith("--") && !conValor.has(args[i - 1]));
const [num, audioArg] = sueltos;

if (!num || (!audioArg && !bandera("provisorio"))) {
  console.error("Uso: pnpm run voz:tiempos 001 ruta/voz.mp3   (o: pnpm run voz:tiempos 001 --provisorio)");
  process.exit(2);
}

const raiz = process.cwd();
const aqui = dirname(fileURLToPath(import.meta.url));
let dir;
try {
  dir = carpetaDelVideo(raiz, num);
} catch (e) {
  console.error(e.message);
  process.exit(2);
}
const frases = leerGuion(join(dir, "guion.md"));
const salidaArg = opcion("salida", null);
const salida = salidaArg ? resolve(salidaArg) : join(dir, "tiempos.json");

let resultado;
if (bandera("provisorio")) {
  const pps = parseFloat(opcion("pps", "2.8"));
  const pausa = parseFloat(opcion("pausa", "0.35"));
  const { frases: fr, duracion } = tiemposProvisorios(frases, { pps, pausa });
  resultado = {
    video: num, fuente: "provisorio", audio: null, duracion: +duracion.toFixed(3),
    parametros: { palabrasPorSegundo: pps, pausaEntreFrases: pausa },
    frases: fr, avisos: ["Tiempos PROVISORIOS: no hay voz todavía. Cuando llegue, correr: pnpm run voz:tiempos " + num + " ruta/voz.mp3"],
  };
} else {
  const audio = resolve(audioArg);
  if (!existsSync(audio)) {
    console.error(`No existe el audio: ${audio}`);
    process.exit(2);
  }
  const ruido = parseFloat(opcion("ruido", "-35"));
  const minimo = parseFloat(opcion("minimo", "0.1"));
  const duracion = parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio], { encoding: "utf8" }));
  // silencedetect escribe su informe en stderr
  const r = execFfmpeg(["-hide_banner", "-nostats", "-i", audio, "-af", `silencedetect=noise=${ruido}dB:d=${minimo}`, "-f", "null", "-"]);
  const tramos = tramosDeHabla(r, duracion);
  const { frases: fr, avisos, pausas } = emparejar(frases, tramos);
  resultado = {
    video: num, fuente: "voz", audio: null, audioOriginal: basename(audio), duracion: +duracion.toFixed(3),
    parametros: { ruidoDb: ruido, pausaMinima: minimo, tramosDeHabla: tramos.length, ...pausas },
    frases: fr, avisos,
  };
  if (!salidaArg) {
    // la voz va adentro de la carpeta de la composición (HyperFrames solo sirve lo que está adentro)
    const assets = join(dir, "video", "assets");
    mkdirSync(assets, { recursive: true });
    for (const f of readdirSync(assets)) if (f.startsWith("voz.")) rmSync(join(assets, f));
    const destino = join(assets, "voz" + extname(audio).toLowerCase());
    copyFileSync(audio, destino);
    resultado.audio = "video/assets/" + basename(destino);
  }
}

writeFileSync(salida, JSON.stringify(resultado, null, 1) + "\n");
const total = resultado.frases.reduce((s, f) => s + f.palabras.length, 0);
console.log(`Tiempos (${resultado.fuente}) en ${salida}`);
console.log(`  ${resultado.frases.length} frases, ${total} palabras, ${resultado.duracion.toFixed(1)} s.`);
for (const f of resultado.frases) console.log(`  ${String(f.n).padStart(2)}  ${f.desde.toFixed(2).padStart(6)} → ${f.hasta.toFixed(2).padStart(6)}  ${f.texto.slice(0, 70)}`);
if (resultado.avisos.length) {
  console.log("Avisos:");
  for (const a of resultado.avisos) console.log("  - " + a);
}

if (!salidaArg && !bandera("sin-armar")) {
  const escena = join(dir, "video", "escena.js");
  if (existsSync(escena)) {
    execFileSync(process.execPath, [join(aqui, "armar-video.mjs"), num], { stdio: "inherit", cwd: raiz });
  } else {
    console.log(`(Todavía no hay composición en ${join(dir, "video")}: no rearmo nada.)`);
  }
}

function execFfmpeg(argumentos) {
  const r = spawnSync("ffmpeg", argumentos, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error("ffmpeg falló: " + (r.stderr || r.error?.message || "sin detalle"));
  return r.stderr || "";
}
