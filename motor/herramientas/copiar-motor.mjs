// Copia el motor adentro de la carpeta de un video o de una prueba.
// HyperFrames solo sirve los archivos que están dentro de la carpeta del proyecto, así que cada
// video lleva su propia copia del motor (y queda congelado con la versión con la que se hizo).
//
//   node motor/herramientas/copiar-motor.mjs videos/001-barbados
//   pnpm run motor:copiar videos/001-barbados
//
// Con --estilo3 copia solo lo del estilo 3 (motor/estilo3/ con sus fuentes/, azar.js y GSAP): sin Three.js ni el
// motor 3D archivado.
//
//   pnpm run motor:copiar motor/pruebas/estilo3-marioneta --estilo3

import { cpSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const motor = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const estilo3 = args.includes("--estilo3");
const destinoArg = args.find((a) => !a.startsWith("--"));
if (!destinoArg) {
  console.error("Uso: node motor/herramientas/copiar-motor.mjs <carpeta-del-video> [--estilo3]");
  process.exit(1);
}
const destino = join(resolve(destinoArg), "motor");
rmSync(destino, { recursive: true, force: true });
mkdirSync(destino, { recursive: true });

let n = 0;
if (estilo3) {
  for (const parte of ["estilo3", "azar.js", "lib/gsap.min.js"]) {
    const desde = join(motor, parte);
    cpSync(desde, join(destino, parte), { recursive: true });
    n += statSync(desde).isDirectory() ? readdirSync(desde).length : 1;
  }
} else {
  const NO = new Set(["pruebas", "herramientas", "README.md"]);
  for (const nombre of readdirSync(motor)) {
    if (NO.has(nombre)) continue;
    const desde = join(motor, nombre);
    cpSync(desde, join(destino, nombre), { recursive: true });
    n += statSync(desde).isDirectory() ? readdirSync(desde).length : 1;
  }
}
console.log(`Motor${estilo3 ? " (estilo 3)" : ""} copiado a ${destino} (${n} archivos).`);
