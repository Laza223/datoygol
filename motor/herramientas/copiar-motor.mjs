// Copia el motor adentro de la carpeta de un video o de una prueba.
// HyperFrames solo sirve los archivos que están dentro de la carpeta del proyecto, así que cada
// video lleva su propia copia del motor (y queda congelado con la versión con la que se hizo).
//
//   node motor/herramientas/copiar-motor.mjs videos/001-barbados
//   pnpm run motor:copiar videos/001-barbados

import { cpSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const motor = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const destinoArg = process.argv[2];
if (!destinoArg) {
  console.error("Uso: node motor/herramientas/copiar-motor.mjs <carpeta-del-video>");
  process.exit(1);
}
const destino = join(resolve(destinoArg), "motor");
rmSync(destino, { recursive: true, force: true });
mkdirSync(destino, { recursive: true });

const NO = new Set(["pruebas", "herramientas", "README.md"]);
let n = 0;
for (const nombre of readdirSync(motor)) {
  if (NO.has(nombre)) continue;
  const desde = join(motor, nombre);
  cpSync(desde, join(destino, nombre), { recursive: true });
  n += statSync(desde).isDirectory() ? readdirSync(desde).length : 1;
}
console.log(`Motor copiado a ${destino} (${n} archivos).`);
