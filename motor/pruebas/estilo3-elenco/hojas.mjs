// Arma las hojas de la prueba del elenco con ffmpeg, desde los cuadros de cuadros/final/.
//
//   pnpm exec hyperframes snapshot motor/pruebas/estilo3-elenco --keep --no-end -o motor/pruebas/estilo3-elenco/cuadros/final --at <TIEMPOS>
//   node motor/pruebas/estilo3-elenco/hojas.mjs
//
// (los tiempos están en TIEMPOS, abajo; `node hojas.mjs --tiempos` los imprime para pegarlos)
//
// Salen tres hojas:
//   elenco.png                día abierto y de cerca, noche, banca y las 8 caras. Sin cuadros de otros: se commitea.
//   comparacion-elenco.png    día abierto, día de cerca, noche y banca, cada uno al lado de un cuadro parecido de la referencia. No se commitea.
//   comparacion-paralaje.png  12 cuadros seguidos del golpe de zoom, arriba los nuestros y abajo los de la referencia. No se commitea.
//   comparacion-ojos.png      los ojos de los tres en normal, risa y sorpresa: antes | después | referencia. No se commitea.
//                             La columna "antes" sale de cuadros/ojos-antes/ (cuadros sacados con el ojo viejo); si no está, se omite.

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const aca = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aca, "../../..");
const cuadros = join(aca, "cuadros/final");
const reel = join(raiz, "investigacion/descargas/detras-del-balon/reel-sin-audio.mp4");
const FUENTE = "C\\:/Windows/Fonts/arialbd.ttf";
const tmp = mkdtempSync(join(tmpdir(), "hojas-"));
const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args]);
const cuadro = (t) => join(cuadros, `at-${t}s.png`);
const texto = (s) => s.replace(/[:'\\]/g, " ");
let k = 0;

// Una baldosa: recorte (x:y:w:h en el cuadro), escalada a W×H, con rótulo arriba.
function baldosa({ imagen, video, t, recorte, W, H, rotulo, color = "0x1b4fd8" }) {
  const salida = join(tmp, `b${k++}.png`);
  const f = [];
  if (recorte) f.push(`crop=${recorte}`);
  f.push(`scale=${W}:${H}:force_original_aspect_ratio=decrease`, `pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=0x111111`);
  f.push(`drawbox=x=0:y=0:w=iw:h=40:color=${color}@0.85:t=fill`);
  f.push(`drawtext=fontfile='${FUENTE}':text='${texto(rotulo)}':x=12:y=9:fontsize=22:fontcolor=white`);
  const entrada = video ? ["-ss", String(t), "-i", video, "-frames:v", "1"] : ["-i", imagen, "-frames:v", "1"];
  ff([...entrada, "-vf", f.join(","), salida]);
  return salida;
}
function vacia(W, H, rotulo) {
  const salida = join(tmp, `b${k++}.png`);
  ff(["-f", "lavfi", "-i", `color=c=0x1a1a1a:s=${W}x${H}`, "-frames:v", "1", "-vf",
    `drawbox=x=0:y=0:w=iw:h=40:color=0x8a1a1a@0.85:t=fill,drawtext=fontfile='${FUENTE}':text='${texto(rotulo)}':x=12:y=9:fontsize=22:fontcolor=white,` +
    `drawtext=fontfile='${FUENTE}':text='no aparece en la referencia':x=(w-tw)/2:y=h/2:fontsize=22:fontcolor=0x888888`, salida]);
  return salida;
}
function grilla(filas, salida) {
  const filasPng = filas.map((fila) => {
    const f = join(tmp, `f${k++}.png`);
    if (fila.length === 1) ff(["-i", fila[0], "-vf", "pad=iw+12:ih+12:6:6:color=0x111111", f]);
    else ff([...fila.flatMap((b) => ["-i", b]), "-filter_complex", `${fila.map((_, i) => `[${i}]pad=iw+12:ih+12:6:6:color=0x111111[p${i}]`).join(";")};${fila.map((_, i) => `[p${i}]`).join("")}hstack=inputs=${fila.length}`, f]);
    return f;
  });
  if (filasPng.length === 1) ff(["-i", filasPng[0], salida]);
  else ff([...filasPng.flatMap((f) => ["-i", f]), "-filter_complex", `vstack=inputs=${filasPng.length}`, salida]);
  console.log(`Hoja guardada en ${salida}`);
}


const t = (x) => String(Math.round(x * 1000) / 1000);
const GOLPE = Array.from({ length: 12 }, (_, i) => 2.2 + i / 30);
const CARAS = ["normal", "sonrisa", "risa", "canchero", "sorpresa", "furia", "sudor", "llanto"];
const GALERIA = CARAS.map((_, i) => 15.3 + i * 0.5);
const OJOS = [[19.5, "normal", 0.3, "360:130:230:445"], [20.5, "risa", 17.2, "720:160:0:465"], [21.5, "sorpresa", 17.2, "300:160:20:465"]];
const TIEMPOS = [1.0, 2.0, 3.3, 4.3, 6.0, 8.2, 9.5, 11.0, 13.5, ...GOLPE, ...GALERIA, ...OJOS.map((o) => o[0])].map(t);
if (process.argv.includes("--tiempos")) { console.log(TIEMPOS.join(",")); process.exit(0); }

// 1) elenco.png: sin cuadros de otros canales
const W = 360, H = 640;
grilla([
  [
    baldosa({ imagen: cuadro(t(1.0)), W, H, rotulo: "día - abierto" }),
    baldosa({ imagen: cuadro(t(3.3)), W, H, rotulo: "día - cerca (sonrisa)" }),
    baldosa({ imagen: cuadro(t(4.3)), W, H, rotulo: "día - cerca (risa)" }),
    baldosa({ imagen: cuadro(t(6.0)), W, H, rotulo: "noche - abierto" }),
  ],
  [
    baldosa({ imagen: cuadro(t(8.2)), W, H, rotulo: "noche - cerca (furia)" }),
    baldosa({ imagen: cuadro(t(9.5)), W, H, rotulo: "noche - cerca (sudor)" }),
    baldosa({ imagen: cuadro(t(11.0)), W, H, rotulo: "banca - abierto" }),
    baldosa({ imagen: cuadro(t(13.5)), W, H, rotulo: "banca - cerca (llanto)" }),
  ],
  GALERIA.slice(0, 4).map((x, i) => baldosa({ imagen: cuadro(t(x)), recorte: "560:560:260:450", W, H: W, rotulo: CARAS[i] })),
  GALERIA.slice(4).map((x, i) => baldosa({ imagen: cuadro(t(x)), recorte: "560:560:260:450", W, H: W, rotulo: CARAS[i + 4] })),
], join(aca, "elenco.png"));

if (!existsSync(reel)) {
  console.log("No está el reel de referencia: no se arman las hojas de comparación.");
  rmSync(tmp, { recursive: true, force: true });
  process.exit(0);
}

// 2) comparacion-elenco.png: arriba lo nuestro, abajo la referencia
const REF = "0x8a1a1a";
const pares = [
  [1.0, 17.2, "día abierto"],
  [3.3, 0.3, "día de cerca"],
  [6.0, 42.0, "noche abierto"],
  [11.0, 27.0, "banca"],
];
grilla([
  pares.map(([a, , r]) => baldosa({ imagen: cuadro(t(a)), W, H, rotulo: "nuestro - " + r })),
  pares.map(([, b, r]) => baldosa({ video: reel, t: b, W, H, rotulo: "referencia - " + r + " (" + b + " s)", color: REF })),
], join(aca, "comparacion-elenco.png"));

// 3) comparacion-paralaje.png: 12 cuadros seguidos del golpe de zoom (nuestro 2,2 s; referencia 13,75 s, "entra a la cara")
const w = 180, h = 320;
grilla([
  GOLPE.map((x, i) => baldosa({ imagen: cuadro(t(x)), W: w, H: h, rotulo: "n" + (i + 1) })),
  GOLPE.map((_, i) => baldosa({ video: reel, t: 13.75 + i / 30, W: w, H: h, rotulo: "r" + (i + 1), color: REF })),
], join(aca, "comparacion-paralaje.png"));

// 4) comparacion-ojos.png: antes | después | referencia
const antes = join(aca, "cuadros/ojos-antes");
const OJO = "1000:220:40:730";
grilla(OJOS.map(([x, cara, r, recorte]) => [
  ...(existsSync(antes) ? [baldosa({ imagen: join(antes, `at-${t(x)}s.png`), recorte: OJO, W: 640, H: 200, rotulo: "antes - " + cara })] : []),
  baldosa({ imagen: cuadro(t(x)), recorte: OJO, W: 640, H: 200, rotulo: "después - " + cara }),
  baldosa({ video: reel, t: r, recorte, W: 640, H: 200, rotulo: `referencia (${r} s)`, color: REF }),
]), join(aca, "comparacion-ojos.png"));

rmSync(tmp, { recursive: true, force: true });
