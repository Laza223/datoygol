// Hojas del piloto (paso 5 de /personaje-y-motor): lo nuestro al lado de la referencia, en momentos
// equivalentes (arranque, gráfico con número, insignia, golpe de zoom, objeto que cae, varios personajes).
//
//   pnpm run video:borrador motor/pruebas/estilo3-piloto-riverboca -o motor/pruebas/estilo3-piloto-riverboca/renders/piloto-riverboca-borrador.mp4
//   node motor/pruebas/estilo3-piloto-riverboca/hojas.mjs [antes]
//
// Salen comparacion-piloto-riverboca[-antes].png (cuadros sueltos), comparacion-piloto-riverboca-movimiento[-antes].png
// (tiras de cuadros seguidos) — con cuadros de la referencia: NO se commitean — y piloto-riverboca.png
// (solo lo nuestro: se commitea).
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const NOMBRE = "riverboca";
const aca = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aca, "../../..");
const sufijo = process.argv[2] ? `-${process.argv[2]}` : "";
const video = `renders/piloto-${NOMBRE}-borrador.mp4`;
const REF = "../../../investigacion/descargas/detras-del-balon/reel-sin-audio.mp4";
const par = (rotulo, t, tRef, refNombre) => ({ rotulo, nuestro: { video, t }, referencia: { video: REF, t: tRef }, referenciaNombre: refNombre });
const seq = (rotulo, desde, desdeRef, refNombre, n = 6, paso = 0.1) => ({ rotulo, secuencia: { n, paso }, nuestro: { video, desde }, referencia: { video: REF, desde: desdeRef }, referenciaNombre: refNombre });
const QUIETOS = [
  par("arranque (cuadro 0)", 0.05, 0.05, "arranque"),
  par("golpe de zoom - Boca", 4.2, 14.3, "primer plano"),
  par("sello POR PENALES", 7.75, 6.8, "panel con numero"),
  par("botones SI NO", 8.6, 56.9, "botones SI NO"),
  par("la tele", 10.0, 20.5, "otro lugar"),
  par("varios personajes y copas", 14.5, 37.2, "grupo"),
];
const MOVIMIENTOS = [
  seq("golpe de zoom", 3.35, 13.5, "golpe de zoom", 6, 0.1),
  seq("la Libertadores cae", 13.25, 17.05, "lata que cae", 8, 1 / 15),
  seq("el podio se arma", 0.0, 6.5, "panel que sube", 6, 1 / 15),
];
mkdirSync(join(aca, "renders"), { recursive: true });
const comparar = (plan, salida) => {
  const archivo = join(aca, "cuadros-plan.json"); // las rutas del plan son relativas a esta carpeta
  writeFileSync(archivo, JSON.stringify(plan, null, 2));
  execFileSync("node", [join(raiz, "motor/herramientas/comparar.mjs"), archivo, join(aca, salida)], { stdio: "inherit", cwd: aca });
  rmSync(archivo);
};
comparar(QUIETOS, `comparacion-piloto-${NOMBRE}${sufijo}.png`);
comparar(MOVIMIENTOS, `comparacion-piloto-${NOMBRE}-movimiento${sufijo}.png`);
// la hoja sin referencia: los mismos momentos nuestros, en una grilla de 3 × 2
const tiempos = QUIETOS.map((p) => p.nuestro.t);
const entradas = tiempos.flatMap((t) => ["-ss", String(t), "-i", join(aca, video)]);
const filtro = tiempos.map((_, i) => `[${i}:v]trim=end_frame=1,scale=360:640,pad=368:648:4:4:color=0x111111[v${i}]`).join(";") + ";" + tiempos.map((_, i) => `[v${i}]`).join("") + `xstack=inputs=${tiempos.length}:layout=0_0|368_0|736_0|0_648|368_648|736_648`;
execFileSync("ffmpeg", ["-v", "error", "-y", ...entradas, "-filter_complex", filtro, "-frames:v", "1", join(aca, `piloto-${NOMBRE}.png`)]);
console.log(`Hoja guardada en ${join(aca, `piloto-${NOMBRE}.png`)}`);
