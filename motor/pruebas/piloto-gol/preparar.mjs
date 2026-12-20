// Prepara el piloto: copia el motor adentro y corta el audio que usa (de videos/001-barbados, que no se
// versiona). Sonidos con licencia ya resuelta: ver videos/001-barbados/creditos.md.
//
//   node motor/pruebas/piloto-gol/preparar.mjs
//
// Tramo de la voz: 5,17 s a 10,45 s de voz-1.04.mp3 ("su defensor le rompe el arco a su propio arquero.
// Sí, gol en contra.").

import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const aca = dirname(fileURLToPath(import.meta.url));
const raiz = resolve(aca, "../../..");
const barb = join(raiz, "videos/001-barbados");
const sonidos = join(aca, "assets/sonidos");
mkdirSync(sonidos, { recursive: true });

execFileSync("node", [join(raiz, "motor/herramientas/copiar-motor.mjs"), aca], { stdio: "inherit" });

const ff = (...a) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...a], { stdio: "inherit" });
ff("-ss", "5.17", "-to", "10.45", "-i", join(barb, "voz/voz-1.04.mp3"), "-c:a", "libmp3lame", "-q:a", "2", join(aca, "assets/voz.mp3"));
// el fondo de estadio sigue donde iba en el video (arrancaba en 2,0 s del archivo)
ff("-ss", "7.17", "-t", "5.4", "-i", join(barb, "sonidos/openverse/estadio-ambiente.mp3"), "-c:a", "libmp3lame", "-q:a", "2", join(sonidos, "estadio-ambiente.mp3"));
ff("-ss", "5.6", "-t", "2.0", "-i", join(barb, "sonidos/openverse/estadio-gol.mp3"), "-c:a", "libmp3lame", "-q:a", "2", join(sonidos, "estadio-gol.mp3"));
for (const f of ["patada", "red", "red-2", "corte", "corte-2", "golpe-baul", "grito-sorpresa"]) {
  copyFileSync(join(barb, "sonidos", `${f}.wav`), join(sonidos, `${f}.wav`));
}
console.log("Piloto listo: motor copiado, voz y sonidos cortados.");
