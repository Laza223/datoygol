// Arma una hoja "lo nuestro | la referencia" con ffmpeg, para comparar cuadro por cuadro.
//
//   node motor/herramientas/comparar.mjs plan.json salida.png
//
// plan.json: lista de pares. Cada lado es una imagen o un cuadro de un video (con recorte opcional):
// [
//   { "rotulo": "plano general",
//     "nuestro": { "video": "renders/b.mp4", "t": 0.3 },
//     "referencia": { "video": "investigacion/descargas/cimientos/cimientos.mp4", "t": 503, "recorte": "488:968:716:56" } },
//   { "rotulo": "primer plano", "nuestro": { "imagen": "frame.png" }, "referencia": { "imagen": "ref.jpg" } }
// ]
// Las rutas son relativas a la carpeta del plan.
//
// Para comparar MOVIMIENTOS (ritmo de cámara), un par puede ser "secuencia": cada lado sale como una tira
// de cuadros seguidos, la nuestra arriba y la de referencia abajo:
//   { "rotulo": "grúa final", "secuencia": { "n": 6, "paso": 0.2 },
//     "nuestro": { "video": "renders/b.mp4", "desde": 12.2 }, "referencia": { "video": "rc.mp4", "desde": 14.0 } }

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";

const [planArg, salidaArg] = process.argv.slice(2);
if (!planArg || !salidaArg) {
  console.error("Uso: node motor/herramientas/comparar.mjs plan.json salida.png");
  process.exit(1);
}
const base = dirname(resolve(planArg));
const plan = JSON.parse(readFileSync(planArg, "utf8"));
const tmp = mkdtempSync(join(tmpdir(), "comparar-"));
const ALTO = 800;
const ANCHO = 450;
const FUENTE = "C\\:/Windows/Fonts/arialbd.ttf";

function cuadro(lado, destino, rotulo, color) {
  const filtros = [];
  if (lado.recorte) filtros.push(`crop=${lado.recorte}`);
  filtros.push(`scale=${ANCHO}:${ALTO}:force_original_aspect_ratio=decrease`);
  filtros.push(`pad=${ANCHO}:${ALTO}:(ow-iw)/2:(oh-ih)/2:color=0x111111`);
  const texto = rotulo.replace(/[:'\\]/g, " ");
  filtros.push(`drawbox=x=0:y=0:w=iw:h=44:color=${color}@0.85:t=fill`);
  filtros.push(`drawtext=fontfile='${FUENTE}':text='${texto}':x=12:y=11:fontsize=22:fontcolor=white`);
  const entrada = lado.video
    ? ["-ss", String(lado.t), "-i", resolve(base, lado.video), "-frames:v", "1"]
    : ["-i", resolve(base, lado.imagen), "-frames:v", "1"];
  execFileSync("ffmpeg", ["-v", "error", "-y", ...entrada, "-vf", filtros.join(","), destino]);
}

// Tira de `n` cuadros seguidos, uno cada `paso` segundos, desde `lado.desde`.
function tira(lado, destino, rotulo, color, { n = 6, paso = 0.2 }) {
  const w = Math.round(ANCHO / 2), h = Math.round(ALTO / 2);
  const filtros = [];
  if (lado.recorte) filtros.push(`crop=${lado.recorte}`);
  filtros.push(`fps=${1 / paso}`);
  filtros.push(`scale=${w}:${h}:force_original_aspect_ratio=decrease`, `pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=0x111111`);
  filtros.push(`tile=${n}x1:padding=4:color=0x111111`);
  filtros.push(`pad=iw:ih+44:0:44:color=0x111111`);
  const texto = rotulo.replace(/[:'\\]/g, " ");
  filtros.push(`drawbox=x=0:y=0:w=iw:h=44:color=${color}@0.85:t=fill`);
  filtros.push(`drawtext=fontfile='${FUENTE}':text='${texto}  (un cuadro cada ${paso} s)':x=12:y=11:fontsize=22:fontcolor=white`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(lado.desde), "-t", String(n * paso + 0.05), "-i", resolve(base, lado.video), "-vf", filtros.join(","), "-frames:v", "1", destino]);
}

if (plan.some((p) => p.secuencia)) {
  const filasS = plan.map((par, i) => {
    const a = join(tmp, `a${i}.png`), b = join(tmp, `b${i}.png`), f = join(tmp, `f${i}.png`);
    tira(par.nuestro, a, `DATO Y GOL - ${par.rotulo}`, "0x1b4fd8", par.secuencia || {});
    tira(par.referencia, b, `REFERENCIA - ${par.referenciaNombre || ""}`, "0x8a1a1a", par.secuencia || {});
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", a, "-i", b, "-filter_complex", "[0][1]vstack=inputs=2,pad=iw+16:ih+16:8:8:color=0x111111", f]);
    return f;
  });
  const entradasS = filasS.flatMap((f) => ["-i", f]);
  const escalas = filasS.map((_, i) => `[${i}]scale=1400:-2,setsar=1[s${i}]`).join(";");
  const filtroS = filasS.length === 1 ? "scale=1400:-2" : `${escalas};${filasS.map((_, i) => `[s${i}]`).join("")}vstack=inputs=${filasS.length}`;
  execFileSync("ffmpeg", ["-v", "error", "-y", ...entradasS, "-filter_complex", filtroS, resolve(salidaArg)]);
  rmSync(tmp, { recursive: true, force: true });
  console.log(`Hoja guardada en ${resolve(salidaArg)}`);
  process.exit(0);
}

const filas = plan.map((par, i) => {
  const a = join(tmp, `a${i}.png`), b = join(tmp, `b${i}.png`), f = join(tmp, `f${i}.png`);
  cuadro(par.nuestro, a, `DATO Y GOL - ${par.rotulo}`, "0x1b4fd8");
  cuadro(par.referencia, b, `REFERENCIA - ${par.referenciaNombre || ""}`, "0x8a1a1a");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", a, "-i", b, "-filter_complex", "hstack=inputs=2,pad=iw+16:ih+16:8:8:color=0x111111", f]);
  return f;
});
// grilla de 2 pares por fila
const n = filas.length;
const cols = n > 1 ? 2 : 1;
const entradas = filas.flatMap((f) => ["-i", f]);
const W = (ANCHO * 2 + 16), H = ALTO + 16;
const disp = filas.map((_, i) => `${(i % cols) * W}_${Math.floor(i / cols) * H}`).join("|");
const filtro = n === 1 ? "null" : `xstack=inputs=${n}:layout=${disp}:fill=0x111111`;
execFileSync("ffmpeg", ["-v", "error", "-y", ...entradas, "-filter_complex", filtro, resolve(salidaArg)]);
rmSync(tmp, { recursive: true, force: true });
console.log(`Hoja guardada en ${resolve(salidaArg)}`);
