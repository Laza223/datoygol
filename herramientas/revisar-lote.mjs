// Revisa un lote de briefs del Investigador (modo lote) contra historias/brief_candidato.json
// y las reglas duras del canal (2 fuentes por dato, nada repetido del historial).
// Uso:  pnpm run revisar-lote historias/lotes/2026-12-21.json
//       pnpm run revisar-lote historias/lotes/2026-12-21/reglas_raras.json
// Sale con código 1 si hay algo en ROJO.
import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const PILARES = [
  "reglas_raras",
  "futbol_bizarro",
  "polemicas_reglamentarias",
  "datos_contraintuitivos",
  "efecto_mariposa",
  "micro_tactica",
];
const CAMPOS = [
  "id",
  "pilar",
  "titulo_interno",
  "gancho_bruto",
  "contexto_verificado",
  "escalada_narrativa",
  "detalles_cinematograficos",
  "cita_textual_verificada",
  "blanco_acido_sugerido",
  "viabilidad_animacion",
  "fuentes",
  "datos_verificados",
  "nivel_riesgo_factual",
];
const CUOTA = 2; // por pilar, mientras no haya métricas (historias/historial_temas.json)

const args = process.argv.slice(2);
const archivo = args.find((a) => !a.startsWith("--"));
if (!archivo) {
  console.error("Falta el archivo del lote. Ejemplo: pnpm run revisar-lote historias/lotes/2026-12-21.json");
  process.exit(2);
}
const ruta = resolve(archivo);
if (!existsSync(ruta)) {
  console.error(`No existe ${ruta}`);
  process.exit(2);
}

const errores = [];
const avisos = [];
const ok = [];

let lote;
try {
  lote = JSON.parse(readFileSync(ruta, "utf8"));
} catch (e) {
  console.log(`\n  ROJO      No es JSON válido: ${e.message}\n`);
  process.exit(1);
}
if (!Array.isArray(lote)) {
  console.log("\n  ROJO      El lote tiene que ser un array JSON de briefs.\n");
  process.exit(1);
}

// Historial (para ids usados y temas repetidos)
const rutaHistorial = join(process.cwd(), "historias", "historial_temas.json");
let historial = [];
if (existsSync(rutaHistorial)) {
  try {
    const h = JSON.parse(readFileSync(rutaHistorial, "utf8"));
    historial = Array.isArray(h) ? h : h.temas || [];
  } catch {
    avisos.push("historias/historial_temas.json no se pudo leer: no se chequean repetidos.");
  }
} else avisos.push("No existe historias/historial_temas.json: no se chequean repetidos.");

const sitio = (u) => {
  try {
    const h = new URL(u).hostname.replace(/^www\./, "");
    return h.endsWith("wikipedia.org") ? "wikipedia.org" : h; // Wikipedia cuenta como una sola
  } catch {
    return null;
  }
};
const esUrl = (u) => typeof u === "string" && /^https?:\/\/\S+$/.test(u) && sitio(u) !== null;
const texto = (s) => typeof s === "string" && s.trim().length > 0;
const sinAcentos = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const VACIAS = new Set(["los", "las", "del", "con", "por", "una", "uno", "que", "fue", "sus", "the", "and", "para", "como", "contra", "desde", "hasta", "entre", "sobre", "porque", "cuando", "donde", "pero", "que", "con", "los", "las", "del", "una", "uno"]);
// Palabras con peso (3 letras o más, sin conectores) y años de 4 cifras.
const fichas = (s) =>
  new Set(
    (sinAcentos(String(s || "")).match(/[a-z0-9]+/g) || []).filter((t) => (/^\d{4}$/.test(t) || (t.length >= 3 && !/^\d+$/.test(t))) && !VACIAS.has(t)),
  );
const esAnio = (t) => /^\d{4}$/.test(t);
// Se parecen si comparten 3 palabras, o 2 palabras y el mismo año.
const parecido = (a, b) => {
  const comunes = [...a].filter((x) => b.has(x));
  const palabras = comunes.filter((x) => !esAnio(x)).length;
  return palabras >= 3 || (palabras >= 2 && comunes.some(esAnio)) ? comunes : null;
};

// Un brief ya anotado en el historial (mismo id y mismo título) es él mismo, no un choque.
const tituloHistorial = new Map(historial.filter((t) => t.id).map((t) => [t.id, t.titulo]));
const esElMismo = (b, t) => t.id === b.id && t.titulo === b.titulo_interno;
const idsLote = new Set();
const porPilar = {};

lote.forEach((b, i) => {
  const quien = b && b.id ? b.id : `posición ${i + 1}`;
  if (!b || typeof b !== "object" || Array.isArray(b)) {
    errores.push(`${quien}: no es un objeto.`);
    return;
  }
  const faltan = CAMPOS.filter((c) => !(c in b));
  if (faltan.length) errores.push(`${quien}: faltan campos: ${faltan.join(", ")}.`);
  const sobran = Object.keys(b).filter((c) => !CAMPOS.includes(c));
  if (sobran.length) avisos.push(`${quien}: campos que no están en el esquema: ${sobran.join(", ")}.`);

  // id
  if (!/^CAND_\d{3,}$/.test(b.id || "")) errores.push(`${quien}: el id tiene que ser CAND_NNN.`);
  else if (idsLote.has(b.id)) errores.push(`${quien}: id repetido dentro del lote.`);
  else if (tituloHistorial.has(b.id) && tituloHistorial.get(b.id) !== b.titulo_interno)
    errores.push(`${quien}: el id ya está usado en el historial por otro tema ("${tituloHistorial.get(b.id)}").`);
  idsLote.add(b.id);

  // pilar
  if (!PILARES.includes(b.pilar)) errores.push(`${quien}: pilar "${b.pilar}" no es uno de los 6.`);
  else porPilar[b.pilar] = (porPilar[b.pilar] || 0) + 1;

  for (const c of ["titulo_interno", "gancho_bruto", "blanco_acido_sugerido", "viabilidad_animacion"])
    if (c in b && !texto(b[c])) errores.push(`${quien}: ${c} está vacío.`);

  // contexto
  const cx = b.contexto_verificado;
  if (cx !== undefined) {
    if (!cx || typeof cx !== "object") errores.push(`${quien}: contexto_verificado tiene que ser un objeto.`);
    else {
      if (!Number.isInteger(cx.anio)) errores.push(`${quien}: contexto_verificado.anio tiene que ser un año (número).`);
      if (!texto(cx.competencia_o_entidad)) errores.push(`${quien}: falta contexto_verificado.competencia_o_entidad.`);
      if (!Array.isArray(cx.protagonistas) || cx.protagonistas.length === 0)
        errores.push(`${quien}: contexto_verificado.protagonistas tiene que ser una lista con al menos uno.`);
    }
  }

  // escalada y detalles
  if ("escalada_narrativa" in b) {
    const g = Array.isArray(b.escalada_narrativa) ? b.escalada_narrativa.filter(texto) : [];
    if (g.length < 3) errores.push(`${quien}: escalada_narrativa tiene ${g.length} giro(s) (mínimo 3).`);
  }
  if ("detalles_cinematograficos" in b) {
    const d = Array.isArray(b.detalles_cinematograficos) ? b.detalles_cinematograficos.filter(texto) : [];
    if (d.length < 2) errores.push(`${quien}: detalles_cinematograficos tiene ${d.length} (mínimo 2).`);
  }

  // cita: toda completa o toda en null
  const ci = b.cita_textual_verificada;
  if (ci !== undefined) {
    if (!ci || typeof ci !== "object") errores.push(`${quien}: cita_textual_verificada tiene que ser un objeto (con null adentro si no hay cita).`);
    else {
      const vals = [ci.autor, ci.texto, ci.fuente_url];
      const nulos = vals.filter((v) => v === null).length;
      if (nulos === 3) {
        /* sin cita: válido */
      } else if (nulos > 0 || !vals.every(texto)) errores.push(`${quien}: la cita va completa (autor, texto, fuente_url) o toda en null.`);
      else if (!esUrl(ci.fuente_url)) errores.push(`${quien}: cita_textual_verificada.fuente_url no es una URL.`);
    }
  }

  // fuentes
  if ("fuentes" in b) {
    const f = Array.isArray(b.fuentes) ? b.fuentes : [];
    const malas = f.filter((u) => !esUrl(u));
    if (malas.length) errores.push(`${quien}: fuentes que no son URL: ${malas.join(" | ")}.`);
    const sitios = new Set(f.filter(esUrl).map(sitio));
    if (sitios.size < 2) errores.push(`${quien}: fuentes tiene ${sitios.size} sitio(s) distinto(s) (mínimo 2).`);
  }

  // datos verificados: cada dato con 2 sitios distintos
  if ("datos_verificados" in b) {
    const dv = Array.isArray(b.datos_verificados) ? b.datos_verificados : [];
    if (dv.length === 0) errores.push(`${quien}: datos_verificados está vacío.`);
    dv.forEach((d, j) => {
      const n = `${quien} dato ${j + 1}`;
      if (!d || !texto(d.dato)) {
        errores.push(`${n}: falta el texto del dato.`);
        return;
      }
      const fs = Array.isArray(d.fuentes) ? d.fuentes : [];
      const malas = fs.filter((u) => !esUrl(u));
      if (malas.length) errores.push(`${n}: fuentes que no son URL: ${malas.join(" | ")}.`);
      const sitios = new Set(fs.filter(esUrl).map(sitio));
      if (sitios.size < 2) errores.push(`${n} ("${d.dato.slice(0, 60)}"): ${sitios.size} sitio(s) distinto(s) (mínimo 2).`);
    });
  }

  // riesgo
  if ("nivel_riesgo_factual" in b) {
    const r = sinAcentos(String(b.nivel_riesgo_factual || "")).trim();
    if (!/^(bajo|medio)\b/.test(r)) errores.push(`${quien}: nivel_riesgo_factual tiene que empezar con "bajo" o "medio" (lo alto no se entrega).`);
  }

  // repetidos contra el historial
  const propias = fichas(`${b.titulo_interno} ${b.contexto_verificado?.anio ?? ""} ${(b.contexto_verificado?.protagonistas || []).join(" ")}`);
  for (const t of historial) {
    if (esElMismo(b, t)) continue;
    const otras = fichas(`${t.titulo} ${t.evento}`);
    const comunes = parecido(propias, otras);
    if (comunes) {
      avisos.push(`${quien}: se parece a "${t.titulo}" del historial (${t.estado}); en común: ${comunes.join(", ")}.`);
      break;
    }
  }
});

// repetidos dentro del lote
for (let i = 0; i < lote.length; i++)
  for (let j = i + 1; j < lote.length; j++) {
    const a = fichas(`${lote[i]?.titulo_interno} ${lote[i]?.contexto_verificado?.anio ?? ""}`);
    const b = fichas(`${lote[j]?.titulo_interno} ${lote[j]?.contexto_verificado?.anio ?? ""}`);
    const comunes = parecido(a, b);
    if (comunes) avisos.push(`${lote[i]?.id} y ${lote[j]?.id} se parecen (${comunes.join(", ")}).`);
  }

// cuota por pilar (solo en el lote unido)
if (lote.length > CUOTA) {
  const fuera = PILARES.filter((p) => (porPilar[p] || 0) !== CUOTA);
  if (fuera.length) avisos.push(`Cuota por pilar (${CUOTA} cada uno) no se cumple en: ${fuera.map((p) => `${p}=${porPilar[p] || 0}`).join(", ")}.`);
  else ok.push(`Cuota: ${CUOTA} por pilar.`);
}

if (!errores.length) ok.push(`${lote.length} brief(s) con el esquema completo y 2 fuentes por dato.`);

console.log(`\nLote ${archivo}\n`);
for (const e of errores) console.log(`  ROJO      ${e}`);
for (const a of avisos) console.log(`  AMARILLO  ${a}`);
for (const o of ok) console.log(`  OK        ${o}`);
console.log(`\n${errores.length} en rojo, ${avisos.length} en amarillo.\n`);
process.exit(errores.length ? 1 : 0);
