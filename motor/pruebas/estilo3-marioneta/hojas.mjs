// Arma las hojas de la prueba de la marioneta con ffmpeg, desde los cuadros de cuadros/final/.
//
//   pnpm exec hyperframes snapshot motor/pruebas/estilo3-marioneta --keep --no-end -o motor/pruebas/estilo3-marioneta/cuadros/final \
//     --at 0.5,1.5,2.5,3.5,4.05,5.0,6.5,7.5,8.5,9.5,10.05,11.0,12.5,13.5,14.5,15.5,16.05,17.0
//   node motor/pruebas/estilo3-marioneta/hojas.mjs
//
// Salen tres hojas:
//   variantes.png              A, B y C: plano medio, frente y espaldas, gesto. Sin cuadros de otros: se commitea.
//   comparacion-estados.png    los 4 estados de cara de cada variante, con la referencia abajo. No se commitea.
//   comparacion-variantes.png  cada variante al lado de la referencia (con motor/herramientas/comparar.mjs). No se commitea.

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

const VARIANTES = [
  { v: "A", o: 0, nombre: "A semi-realista" },
  { v: "B", o: 6, nombre: "B cabezona" },
  { v: "C", o: 12, nombre: "C estilizada" },
];
const t = (x) => String(Math.round(x * 100) / 100);
const CARA = "600:600:240:440"; // la cabeza en el plano medio (está en el mismo lugar en las tres)

// 1) variantes.png: sin cuadros de otros canales
grilla(VARIANTES.map(({ o, nombre }) => [
  baldosa({ imagen: cuadro(t(o + 0.5)), W: 450, H: 800, rotulo: `${nombre} - plano medio` }),
  baldosa({ imagen: cuadro(t(o + 4.05)), W: 450, H: 800, rotulo: `${nombre} - frente y espaldas` }),
  baldosa({ imagen: cuadro(t(o + 5)), W: 450, H: 800, rotulo: `${nombre} - saluda y festeja` }),
]), join(aca, "variantes.png"));

if (!existsSync(reel)) {
  console.log("No está el reel de referencia: no se arman las hojas de comparación.");
  rmSync(tmp, { recursive: true, force: true });
  process.exit(0);
}

// 2) comparacion-estados.png: 4 estados por variante, en primer plano, y la referencia abajo
const ESTADOS = ["normal", "risa", "canchero", "sorpresa"];
const filas = VARIANTES.map(({ o, nombre }) => ESTADOS.map((e, i) => baldosa({ imagen: cuadro(t(o + 0.5 + i)), recorte: CARA, W: 380, H: 380, rotulo: `${nombre.split(" ")[0]} - ${e}` })));
filas.push([
  baldosa({ video: reel, t: 0.0, recorte: "360:360:180:320", W: 380, H: 380, rotulo: "Referencia - normal", color: "0x8a1a1a" }),
  baldosa({ video: reel, t: 17.2, recorte: "230:230:0:430", W: 380, H: 380, rotulo: "Referencia - risa", color: "0x8a1a1a" }),
  baldosa({ video: reel, t: 18.6, recorte: "200:200:262:470", W: 380, H: 380, rotulo: "Referencia - canchero", color: "0x8a1a1a" }),
  vacia(380, 380, "Referencia - sorpresa"),
]);
grilla(filas, join(aca, "comparacion-estados.png"));
rmSync(tmp, { recursive: true, force: true });

// 3) comparacion-variantes.png: cada variante al lado de la referencia, con la herramienta del motor
execFileSync("node", [join(raiz, "motor/herramientas/comparar.mjs"), join(aca, "plan-variantes.json"), join(aca, "comparacion-variantes.png")], { stdio: "inherit" });
