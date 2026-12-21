// Arma las hojas de la prueba del kit con ffmpeg, desde el borrador en video (540×960) y las tiras de
// la referencia.
//
//   pnpm run video:borrador motor/pruebas/estilo3-kit -o motor/pruebas/estilo3-kit/renders/kit-borrador.mp4
//   node motor/pruebas/estilo3-kit/hojas.mjs
//
// Salen:
//   kit.png                     cuadros clave de la prueba, sin nada de la referencia: se commitea.
//   comparacion-kit-<pieza>.png arriba 12 cuadros seguidos nuestros (desde 2 cuadros antes de que entre la
//                               pieza), abajo la tira de la referencia de esa pieza. No se commitean.

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const aca = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aca, "../../..");
const video = join(aca, "renders/kit-borrador.mp4");
const tiras = join(raiz, "investigacion/descargas/detras-del-balon/tiras");
const FUENTE = "C\\:/Windows/Fonts/arialbd.ttf";
const tmp = mkdtempSync(join(tmpdir(), "hojas-kit-"));
const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args]);
let k = 0;
const limpio = (x) => String(x).replace(/[:'\\,%]/g, " ");
if (!existsSync(video)) { console.error(`Falta el borrador: ${video}`); process.exit(1); }

// la sílaba fuerte, igual que graficos.js
const { frases } = JSON.parse(readFileSync(join(aca, "tiempos.json"), "utf8"));
const palabras = frases.flatMap((f) => f.palabras);
const P = (txt) => palabras.find((p) => p.texto === txt);
const fuerte = (txt) => { const p = P(txt); return p.desde + Math.min(0.4, Math.max(0.2, 0.6 * (p.hasta - p.desde))); };
const cuadro = (t) => Math.round(t * 30) / 30;

// Un cuadro del borrador (540×960), recortado y con rótulo.
function foto(t, recorte, W, H, rotulo) {
  const salida = join(tmp, `c${k++}.png`);
  const f = [`crop=${recorte}`, `scale=${W}:${H}:force_original_aspect_ratio=decrease`, `pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=0x111111`];
  if (rotulo) f.push(`drawbox=x=0:y=0:w=iw:h=24:color=0x1b4fd8@0.85:t=fill`, `drawtext=fontfile='${FUENTE}':text='${limpio(rotulo)}':x=6:y=4:fontsize=16:fontcolor=white`);
  ff(["-ss", (t + 0.001).toFixed(3), "-i", video, "-frames:v", "1", "-vf", f.join(","), salida]);
  return salida;
}
function fila(imagenes) {
  const salida = join(tmp, `f${k++}.png`);
  ff([...imagenes.flatMap((i) => ["-i", i]), "-filter_complex", `${imagenes.map((_, i) => `[${i}]pad=iw+4:ih+4:2:2:color=0x111111[p${i}]`).join(";")};${imagenes.map((_, i) => `[p${i}]`).join("")}hstack=inputs=${imagenes.length}`, salida]);
  return salida;
}
function apilar(partes, salida, ancho) {
  ff([...partes.flatMap((p) => ["-i", p]), "-filter_complex", `${partes.map((_, i) => `[${i}]scale=${ancho}:-1[s${i}]`).join(";")};${partes.map((_, i) => `[s${i}]`).join("")}vstack=inputs=${partes.length}`, salida]);
  console.log(`Hoja guardada en ${salida}`);
}
function rotulo(texto, ancho, color = "0x1b4fd8") {
  const salida = join(tmp, `r${k++}.png`);
  ff(["-f", "lavfi", "-i", `color=c=${color}:s=${ancho}x40`, "-frames:v", "1", "-vf", `drawtext=fontfile='${FUENTE}':text='${limpio(texto)}':x=12:y=9:fontsize=22:fontcolor=white`, salida]);
  return salida;
}

// pieza: desde cuándo (2 cuadros antes de entrar), recorte en el borrador (x:y en 540×960) y su tira
const PIEZAS = [
  { nombre: "subtitulos", t: P("minutos.").desde - 0.25, recorte: "540:150:0:120", tira: "subt_pop.png", nota: "subtítulos: letra por letra y karaoke" },
  { nombre: "insignia", t: fuerte("17"), recorte: "200:170:35:565", tira: "badge17.png", nota: "insignia: 0 -> 125 -> 100 % en 8 cuadros" },
  { nombre: "panel", t: fuerte("0"), recorte: "260:200:20:245", tira: "minutos_panel.png", nota: "panel: sube y crece en 6, titulo en 4, numero en 6 mas" },
  { nombre: "tablero", t: fuerte("7") + 6 / 30, recorte: "540:190:0:250", tira: "pelotas.png", nota: "tablero: una pelota cada 5 cuadros, con estela" },
  { nombre: "contador", t: fuerte("3"), recorte: "540:200:0:250", tira: "anios.png", nota: "contador: cada cambio salta, el ultimo dorado" },
  { nombre: "cae", t: cuadro(P("ladrillo.").hasta) - 7 / 30, recorte: "320:960:40:0", tira: "lata.png", nota: "objeto que cae: gravedad, 2 rebotes, se balancea", paso: 2 },
  { nombre: "botones", t: fuerte("sí"), recorte: "540:150:0:280", tira: "sino.png", nota: "SI y NO: el segundo 8 cuadros despues (o con su palabra)" },
  { nombre: "burbujas", t: fuerte("opina:"), recorte: "540:220:0:250", tira: "burbujas.png", nota: "burbujas: una cada 8 cuadros, alternadas", paso: 2 },
  { nombre: "corazon", t: fuerte("like."), recorte: "220:200:160:525", tira: "corazon.png", nota: "corazon: rojo, 100 -> 140 -> 110 % y corazoncitos" },
  { nombre: "sello", t: fuerte("verdad:"), recorte: "320:200:110:245", tira: null, nota: "sello DATO (nuestro): golpe en 3 cuadros y sacudida de 2" },
];

const ANCHO = 1800;
for (const p of PIEZAS) {
  const paso = (p.paso ?? 1) / 30;
  const t0 = cuadro(p.t) - 2 / 30;
  const [w, h] = p.recorte.split(":").map(Number);
  // recortes anchos: 2 filas de 6 (si no, quedan finitos); angostos: 1 fila de 12
  const porFila = w / h > 1.4 ? 6 : 12;
  const W = Math.round(ANCHO / porFila) - 4, H = Math.round((W * h) / w);
  const cuadros = Array.from({ length: 12 }, (_, i) => foto(t0 + i * paso, p.recorte, W, H, `${(t0 + i * paso).toFixed(2)}`));
  const filas = porFila === 12 ? [fila(cuadros)] : [fila(cuadros.slice(0, 6)), fila(cuadros.slice(6))];
  const partes = [rotulo(`NUESTRO - ${p.nota}${p.paso ? " (cada 2 cuadros)" : ""}`, ANCHO), ...filas];
  if (p.tira) partes.push(rotulo(`REFERENCIA - tiras/${p.tira}`, ANCHO, "0x8a1a1a"), join(tiras, p.tira));
  apilar(partes, join(aca, `comparacion-kit-${p.nombre}.png`), ANCHO);
}

// kit.png: cuadros clave a pantalla completa (sin la referencia)
const CLAVE = [[fuerte("17") + 0.3, "insignias"], [fuerte("0") + 0.5, "panel"], [fuerte("7") + 1.3, "tablero"], [fuerte("3") + 0.45, "contador y marcador"],
  [fuerte("verdad:") + 0.3, "sello DATO"], [cuadro(P("ladrillo.").hasta) + 0.15, "ladrillo"], [fuerte("titular?") + 0.35, "cartel LED"], [fuerte("no.") + 0.3, "SI / NO"],
  [fuerte("opina:") + 0.8, "burbujas"], [fuerte("like.") + 0.25, "like"]];
const fotos = CLAVE.map(([t, r]) => foto(t, "540:960:0:0", 270, 480, r));
const filas = [fila(fotos.slice(0, 5)), fila(fotos.slice(5))];
apilar(filas, join(aca, "kit.png"), 1370);
rmSync(tmp, { recursive: true, force: true });
