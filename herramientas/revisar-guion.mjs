// Revisa el guion de un video contra las reglas de manual/storytelling.md y manual/humor.md.
// Uso:  pnpm run revisar-guion 001            -> informe
//       pnpm run revisar-guion 001 --limpio   -> solo el texto, sin marcas (para leerlo como espectador)
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const LISTA_NEGRA = [
  "en el apasionante mundo del futbol",
  "una historia que desafia toda logica",
  "dejo al mundo sin palabras",
  "te va a sorprender",
  "quedate hasta el final",
  "una leccion que trascendio el deporte",
  "no vas a creer",
];
const PPS_PROVISORIO = 2.8; // palabras por segundo si todavía no hay voz elegida
// Largo según el formato (manual/formatos.md). El guion lo declara en su cabecera: "- Formato: Polémica".
const LARGOS = { dato: [45, 80], polemica: [45, 80] }; // 45 a 80 s (Lazar, 2026-12-21)
// Un Dato con 4 o más giros reales puede llegar a 90 s: lo declara en la cabecera con "- Giros: N".
const TOPE_GIROS = 90;
const GIROS_MIN_TOPE = 4;

const args = process.argv.slice(2);
const limpio = args.includes("--limpio");
const num = args.find((a) => !a.startsWith("--"));
if (!num) {
  console.error("Falta el número de video. Ejemplo: pnpm run revisar-guion 001");
  process.exit(2);
}

const raiz = process.cwd();
const carpetas = existsSync(join(raiz, "videos"))
  ? readdirSync(join(raiz, "videos")).filter((d) => d.startsWith(`${num}-`) || d === num)
  : [];
if (carpetas.length !== 1) {
  console.error(
    carpetas.length === 0
      ? `No encontré ninguna carpeta videos/${num}-...`
      : `Hay más de una carpeta para ${num}: ${carpetas.join(", ")}`,
  );
  process.exit(2);
}
const dir = join(raiz, "videos", carpetas[0]);
const rutaGuion = join(dir, "guion.md");
if (!existsSync(rutaGuion)) {
  console.error(`No existe ${rutaGuion}`);
  process.exit(2);
}

const sinAcentos = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const sinMarcas = (s) => s.replace(/\[\[[^\]]*\]\]/g, "").replace(/\s+/g, " ").trim();
const palabras = (s) => (sinMarcas(s).match(/[\p{L}\p{N}]+/gu) || []).length;

const texto = readFileSync(rutaGuion, "utf8").replace(/\r/g, "");
const [cabecera, resto = ""] = texto.split(/^## Guion\s*$/m);
const lineas = resto
  .split(/^## /m)[0]
  .split("\n")
  .map((l) => l.trim())
  .filter(Boolean);

if (limpio) {
  console.log(lineas.map(sinMarcas).join("\n"));
  process.exit(0);
}

const errores = [];
const avisos = [];
const ok = [];

if (lineas.length === 0) errores.push('No hay frases debajo de "## Guion".');

// Cabecera
const campo = (nombre) => {
  const m = cabecera.match(new RegExp(`^- ${nombre}:\\s*(.+)$`, "mi"));
  return m && m[1].trim() && m[1].trim() !== "…" ? m[1].trim() : null;
};
for (const c of [
  "Historia del banco",
  "Contradicción",
  "Palanca del gancho",
  "Normal",
  "Conflicto",
  "Nuevo normal",
  "Emoción",
  "Se identifica con",
  "A quién se lo mandan",
  "Las dos preguntas",
  "Por qué volvería a ver el principio",
  "Protagonista",
  "Burlón",
]) {
  if (!campo(c)) errores.push(`Falta completar "${c}" en la cabecera.`);
}
const contradiccion = campo("Contradicción");
if (contradiccion && palabras(contradiccion) > 12)
  errores.push(`La contradicción tiene ${palabras(contradiccion)} palabras (máximo 12).`);

// Primera frase
if (lineas[0]) {
  const n = palabras(lineas[0]);
  // Si la primera frase es el gancho que eligió o escribió Lazar (ganchos.md), su gusto manda sobre el tope de 14.
  const rutaGanchos = join(dir, "ganchos.md");
  const ganchos = existsSync(rutaGanchos) ? readFileSync(rutaGanchos, "utf8").replace(/\r/g, "") : "";
  const esDeLazar =
    /Elegido \(Lazar/.test(ganchos) && ganchos.includes(sinMarcas(lineas[0]).trim());
  if (n > 14 && esDeLazar) ok.push(`Primera frase: ${n} palabras (gancho elegido por Lazar; su gusto manda sobre el tope de 14).`);
  else if (n > 14) errores.push(`La primera frase tiene ${n} palabras (máximo 14).`);
  else ok.push(`Primera frase: ${n} palabras.`);
  if (/^[¿¡]?\s*sab[ií]as que/i.test(sinMarcas(lineas[0])))
    errores.push('La primera frase arranca con "¿Sabías que...?".');
}

// Lista negra y número de serie
const plano = sinAcentos(lineas.map(sinMarcas).join(" "));
for (const frase of LISTA_NEGRA) if (plano.includes(frase)) errores.push(`Lista negra: "${frase}".`);
if (/\bdia \d+( de \d+)?\b/.test(plano)) errores.push("El guion dice el número de la serie (va solo en pantalla).");
if (/[!¡]/.test(lineas.map(sinMarcas).join(" ")))
  avisos.push("Hay signos de exclamación: el narrador es seco, revisá si hacen falta.");

// Dardos y burlón
const esDialogo = (l) => /^[—–-]\s?\S/.test(l);
const dardos = lineas.filter((l) => l.includes("[[dardo]]"));
const dialogos = lineas.filter(esDialogo);
if (dardos.length === 0) avisos.push("No hay dardos marcados: ¿es el guion derecho, antes de la pasada de ácido?");
else if (dardos.length !== 3) avisos.push(`Dardos marcados: ${dardos.length} (el manual pide 3).`);
else ok.push("Dardos: 3.");
if (dialogos.length === 0) avisos.push("No hay ninguna línea de diálogo: falta el burlón.");
else if (dardos.length > 0 && !dardos.some(esDialogo))
  avisos.push("Ningún dardo va en boca del burlón (se recomienda al menos uno).");
// El CTA ([[cta]], ver manual/cta.md) va después del remate: no cuenta como "última frase".
const ctas = lineas.filter((l) => l.includes("[[cta]]"));
const sinCta = lineas.filter((l) => !l.includes("[[cta]]"));
const ultima = sinCta[sinCta.length - 1] || "";
if (dardos.length > 0 && !ultima.includes("[[dardo]]")) avisos.push("La última frase no está marcada como dardo (el remate).");
if (ctas.length === 0) avisos.push("No hay línea de CTA ([[cta]]): ver manual/cta.md.");
else if (ctas.length > 1) avisos.push(`Hay ${ctas.length} líneas de CTA: va una sola, en voz (manual/cta.md).`);
else if (lineas[lineas.length - 1] !== ctas[0]) avisos.push("El CTA tiene que ser la última línea, después del remate.");
else if (palabras(ctas[0]) > 10) avisos.push(`El CTA tiene ${palabras(ctas[0])} palabras (máximo 10).`);
else ok.push(`CTA: ${palabras(ctas[0])} palabras, al final.`);

// Datos y fuentes
const datos = [...new Set([...resto.matchAll(/\[\[dato:(\d+)\]\]/g)].map((m) => m[1]))];
const rutaFuentes = join(dir, "fuentes.md");
if (datos.length === 0) avisos.push("No hay ningún [[dato:N]] marcado.");
if (datos.length > 0 && !existsSync(rutaFuentes)) {
  errores.push("Falta fuentes.md.");
} else if (datos.length > 0) {
  const fuentes = readFileSync(rutaFuentes, "utf8").replace(/\r/g, "");
  for (const n of datos) {
    const m = fuentes.match(new RegExp(`^## dato:${n}\\s*$([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, "m"));
    if (!m) {
      errores.push(`dato:${n} no tiene sección en fuentes.md.`);
      continue;
    }
    const urls = [...m[1].matchAll(/https?:\/\/[^\s)>\]]+/g)].map((u) => u[0]);
    const sitios = new Set(
      urls.map((u) => {
        try {
          return new URL(u).hostname.replace(/^www\./, "");
        } catch {
          return u;
        }
      }),
    );
    if (sitios.size < 2) errores.push(`dato:${n} tiene ${sitios.size} sitio(s) distinto(s) como fuente (mínimo 2).`);
  }
  if (!errores.some((e) => e.startsWith("dato:"))) ok.push(`Datos con 2 fuentes: ${datos.length}.`);
}

// Largo
let pps = PPS_PROVISORIO;
let provisorio = true;
const rutaVoz = join(raiz, "motor", "voz.json");
if (existsSync(rutaVoz)) {
  try {
    const v = JSON.parse(readFileSync(rutaVoz, "utf8"));
    if (Number(v.palabras_por_segundo) > 0) {
      pps = Number(v.palabras_por_segundo);
      provisorio = false;
    }
  } catch {
    avisos.push("motor/voz.json no se pudo leer.");
  }
}
const esPolemica = /^\s*-?\s*Formato:\s*Pol[eé]mica/im.test(texto);
const [MIN_SEG, MAX_BASE] = esPolemica ? LARGOS.polemica : LARGOS.dato;
const giros = Number((cabecera.match(/^\s*-?\s*Giros:\s*(\d+)/im) || [])[1] || 0);
const conTopeGiros = !esPolemica && giros >= GIROS_MIN_TOPE;
const MAX_SEG = conTopeGiros ? TOPE_GIROS : MAX_BASE;
const total = lineas.reduce((a, l) => a + palabras(l), 0);
const seg = total / pps;
const nota = (provisorio ? " (ritmo provisorio: todavía no hay voz medida)" : "") + (esPolemica ? ", formato Polémica" : "");
// El CTA tiene hasta 3 segundos de tolerancia (manual/cta.md).
const maxSeg = MAX_SEG + (ctas.length ? 3 : 0);
if (seg < MIN_SEG || seg > maxSeg) {
  (provisorio ? avisos : errores).push(
    `Largo: ${total} palabras, unos ${seg.toFixed(0)} segundos${nota}. Tiene que quedar entre ${MIN_SEG} y ${maxSeg}.`,
  );
} else ok.push(`Largo: ${total} palabras, unos ${seg.toFixed(0)} segundos${nota}.`);
if (conTopeGiros && seg > MAX_BASE)
  avisos.push(`Pasa de ${MAX_BASE} s porque declara ${giros} giros (tope ${TOPE_GIROS} s): el juez confirma que los giros son reales y no relleno.`);

// Informe
console.log(`\nGuion ${carpetas[0]}\n`);
for (const e of errores) console.log(`  ROJO      ${e}`);
for (const a of avisos) console.log(`  AMARILLO  ${a}`);
for (const o of ok) console.log(`  OK        ${o}`);
console.log(`\n${errores.length} en rojo, ${avisos.length} en amarillo.\n`);
process.exit(errores.length ? 1 : 0);
