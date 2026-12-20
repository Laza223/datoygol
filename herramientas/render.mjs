// Render de un video o una prueba en dos modos:
//
//   pnpm run video:borrador <carpeta> [--start 2 --end 5] [--browser-gpu] [-o salida.mp4]
//   pnpm run video:final    <carpeta> [...]
//
// - borrador: 540x960 a 30 cuadros por segundo, calidad "draft". Para revisar ritmo y actuación rápido.
// - final:    1080x1920 a 30 cuadros por segundo, calidad "looks" (la de HyperFrames por defecto, CRF 16).
//
// Cómo sale el borrador a 540x960 sin tocar la composición: se escribe al lado una copia temporal
// (`index.borrador.html`) con el `data-width/data-height` de la raíz a la mitad y `zoom: 0.5` en los hijos de `#root`.
// Todo sigue maquetado en 1080x1920 (letras, efectos 2D), pero Chrome lo dibuja y lo captura a la mitad.
// El motor liviano (motor/nucleo.js, crearMotorLiviano) lee ese data-width y dibuja el 3D también a la
// mitad (4 veces menos píxeles). El motor viejo dibuja a 1080 y el navegador lo achica.
// La copia temporal se borra al terminar.
//
// Lo que no reconoce lo pasa tal cual a `hyperframes render` (--start, --end, --browser-gpu, --workers...).
// Al final dice cuánto tardó, cuántos cuadros y si Chrome usó la placa (GPU) o SwiftShader (software).

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, resolve, dirname, basename } from "node:path";

const MODOS = {
  borrador: { escala: 0.5, fps: 30, calidad: "draft" },
  final: { escala: 1, fps: 30, calidad: "looks" }, // "delivery" pesa ~12 MB por segundo; "looks" (CRF 16) alcanza para Instagram
};

const [modo, carpetaArg, ...resto] = process.argv.slice(2);
if (!MODOS[modo] || !carpetaArg) {
  console.error("Uso: node herramientas/render.mjs <borrador|final> <carpeta> [--start s] [--end s] [--browser-gpu] [-o salida.mp4]");
  process.exit(1);
}
const M = MODOS[modo];
const carpeta = resolve(carpetaArg);
const indice = join(carpeta, "index.html");
if (!existsSync(indice)) {
  console.error(`No encuentro ${indice}`);
  process.exit(1);
}

// salida: -o/--output si vino; si no, <carpeta>/renders/<modo>.mp4
let salida = null;
const pasar = [];
for (let i = 0; i < resto.length; i++) {
  const a = resto[i];
  if (a === "-o" || a === "--output") { salida = resto[++i]; continue; }
  if (a.startsWith("--output=")) { salida = a.slice(9); continue; }
  pasar.push(a);
}
salida = resolve(salida || join(carpeta, "renders", `${modo}.mp4`));
mkdirSync(dirname(salida), { recursive: true });

let composicion = null;
let temporal = null;
if (M.escala !== 1) {
  const html = readFileSync(indice, "utf8");
  // la raíz es el elemento con data-composition-id
  const raiz = html.match(/<[a-z]+[^>]*data-composition-id="[^"]*"[^>]*>/i);
  if (!raiz) {
    console.error("No encuentro la raíz (data-composition-id) en index.html");
    process.exit(1);
  }
  const ancho = Number((raiz[0].match(/data-width="(\d+)"/) || [])[1] || 1080);
  const alto = Number((raiz[0].match(/data-height="(\d+)"/) || [])[1] || 1920);
  const nueva = raiz[0]
    .replace(/data-width="\d+"/, `data-width="${Math.round(ancho * M.escala)}"`)
    .replace(/data-height="\d+"/, `data-height="${Math.round(alto * M.escala)}"`);
  // el zoom va en los hijos de la raíz (no en la raíz: el lint de HyperFrames lo marca como error)
  const css = `<style id="modo-borrador">#root > * { zoom: ${M.escala}; }</style>\n</head>`;
  const out = html.replace(raiz[0], nueva).replace(/<\/head>/i, css);
  composicion = "index.borrador.html";
  temporal = join(carpeta, composicion);
  writeFileSync(temporal, out);
}

const args = [
  "exec", "hyperframes", "render", carpeta,
  ...(composicion ? ["-c", composicion] : []),
  "--fps", String(M.fps), "--quality", M.calidad, "-o", salida, ...pasar,
];
console.log(`[render] modo ${modo} (${Math.round(1080 * M.escala)}x${Math.round(1920 * M.escala)}, ${M.fps} fps) -> ${salida}`);
console.log(`[render] pnpm ${args.join(" ")}`);

const t0 = Date.now(); // medición de la herramienta, no de la escena
let log = "";
const hijo = spawn("pnpm", args, { shell: process.platform === "win32", stdio: ["ignore", "pipe", "pipe"] });
const eco = (d) => { const s = d.toString(); log += s; process.stdout.write(s); };
hijo.stdout.on("data", eco);
hijo.stderr.on("data", eco);
hijo.on("close", (codigo) => {
  if (temporal) rmSync(temporal, { force: true });
  const seg = (Date.now() - t0) / 1000;
  const limpio = log.replace(/\x1b\[[0-9;]*m/g, "");
  // el resumen de HyperFrames: "rendered in 7.7s" y "screenshot capture · software gpu · ... capture 4.1s ..."
  const gpu = (limpio.match(/·\s*(software|hardware)\s+gpu/i) || [])[1];
  const placa = gpu ? (gpu.toLowerCase() === "software" ? "SwiftShader (software)" : "GPU de la PC") : "no se sabe (mirá el log)";
  // "38.2s" o "1m 24.9s"
  const seg2 = (m) => (m ? Number(m[1] || 0) * 60 + Number(m[2]) : null);
  const totalHF = seg2(limpio.match(/rendered in (?:(\d+)m )?([\d.]+)s/));
  const captura = seg2(limpio.match(/·\s*capture (?:(\d+)m )?([\d.]+)s/));
  const totales = [...limpio.matchAll(/"code":"capture"[^}]*"total":(\d+)/g)].map((m) => Number(m[1]));
  const cuadros = totales.length ? Math.max(...totales) : null;
  if (codigo !== 0) {
    console.error(`[render] falló (código ${codigo}) después de ${seg.toFixed(1)} s`);
    process.exit(codigo || 1);
  }
  const tam = existsSync(salida) ? (statSync(salida).size / 1e6).toFixed(2) + " MB" : "sin archivo";
  const porCuadro = cuadros && totalHF ? `, ${(totalHF / cuadros).toFixed(3)} s por cuadro` : "";
  console.log(`[render] listo: ${basename(salida)} (${tam}). Total ${seg.toFixed(1)} s (HyperFrames: ${totalHF ?? "?"} s, captura ${captura ?? "?"} s), ${cuadros ?? "?"} cuadros${porCuadro}; placa: ${placa}`);
});
