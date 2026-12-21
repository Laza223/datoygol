// Recorta los tiempos REALES de la voz de videos/002-river-boca-titulos (ElevenLabs, ya pagada; no se genera voz nueva)
// hasta el final de la frase más cercana a los 15 s, y escribe tiempos.json (el formato de siempre) y
// tiempos.js (el mismo dato como módulo, para que la escena lo importe sin pedir archivos).
//
//   node motor/pruebas/estilo3-piloto-riverboca/tiempos.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aca = dirname(fileURLToPath(import.meta.url));
const CORTE = 14.85; // s: termina antes de que arranque la frase siguiente
const voz = JSON.parse(readFileSync(join(aca, "../../../videos/002-river-boca-titulos/tiempos.json"), "utf8"));
const frases = voz.frases.filter((f) => f.hasta <= CORTE);
const datos = {
  video: "piloto-riverboca", fuente: "videos/002-river-boca-titulos/tiempos.json", audio: "assets/voz.mp3", duracion: CORTE,
  frases, avisos: [`Recorte de la voz real hasta ${CORTE} s (${frases.length} frases).`],
};
writeFileSync(join(aca, "tiempos.json"), JSON.stringify(datos, null, 2) + "\n");
writeFileSync(join(aca, "tiempos.js"), "// generado por tiempos.mjs: no editar a mano\nexport default " + JSON.stringify(datos) + ";\n");
console.log(`${frases.length} frases, ${CORTE} s → tiempos.json y tiempos.js`);
