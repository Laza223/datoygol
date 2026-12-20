// Arma los tiempos INVENTADOS de la prueba del kit (no hay voz): el mismo reparto que
// `pnpm run voz:tiempos NNN --provisorio` (2,8 palabras por segundo, 0,35 s entre frases, cada palabra
// según sus sílabas). Escribe tiempos.json (el formato de siempre) y tiempos.js (el mismo dato como
// módulo, para que la escena lo importe sin pedir archivos).
//
//   node motor/pruebas/estilo3-kit/tiempos.mjs

import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tiemposProvisorios } from "../../../herramientas/lib/voz.mjs";

const aca = dirname(fileURLToPath(import.meta.url));
// Texto provisorio nuestro: cada frase dispara una pieza del kit.
const TEXTO = [
  "Toto tiene 17 años.",
  "En el torneo jugó 0 minutos.",
  "Se comió 7 partidos de suplente.",
  "En la final metió 3 goles.",
  "Es verdad: lo dicen los diarios.",
  "Ahora le dicen pie de ladrillo.",
  "¿Tiene que ser titular? Comentá sí o no.",
  "La tribuna opina:",
  "Si te gustó, dale like.",
];
const { frases, duracion } = tiemposProvisorios(TEXTO.map((texto, i) => ({ n: i + 1, texto, cta: false })), { pps: 2.8, pausa: 0.35 });
const datos = {
  video: "prueba-kit", fuente: "inventado", audio: null, duracion: +duracion.toFixed(3),
  parametros: { palabrasPorSegundo: 2.8, pausaEntreFrases: 0.35 },
  frases, avisos: ["Tiempos INVENTADOS para la prueba del kit: no hay voz."],
};
writeFileSync(join(aca, "tiempos.json"), JSON.stringify(datos, null, 1) + "\n");
writeFileSync(join(aca, "tiempos.js"), "// Generado por tiempos.mjs: tiempos INVENTADOS (no hay voz).\nexport default " + JSON.stringify(datos) + ";\n");
console.log(`tiempos inventados: ${frases.length} frases, ${duracion.toFixed(2)} s`);
for (const f of frases) console.log(f.desde.toFixed(2), f.palabras.map((p) => `${p.texto}@${p.desde.toFixed(2)}`).join(" "));
