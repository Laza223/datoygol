// Prepara las dos versiones de la escena: copia el motor y escena.js adentro de cada carpeta.
//   node motor/pruebas/escena-01/preparar.mjs
import { copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const copiar = join(aqui, "..", "..", "herramientas", "copiar-motor.mjs");
for (const v of ["a-pelota", "b-sin-avatar"]) {
  execFileSync(process.execPath, [copiar, join(aqui, v)], { stdio: "inherit" });
  copyFileSync(join(aqui, "escena.js"), join(aqui, v, "escena.js"));
}
