// Revisa el guion de un video contra las reglas de manual/storytelling.md y manual/humor.md.
// Mira lo que se puede contar: la cabecera, que el gancho afirme, las marcas de cada clase de frase y sus fuentes,
// cuántos golpes ácidos hay y de qué forma, que no haya diálogos inventados, que el cierre no pida nada y el largo. Que el guion atrape no lo decide este script: lo decide la prueba de oído.
// Uso:  pnpm run revisar-guion 001            -> informe
//       pnpm run revisar-guion 001 --limpio   -> solo el texto, sin marcas (para leerlo como espectador)
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { numeroEnLetras } from "./lib/voz.mjs";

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

// El sitio de una fuente. Todas las Wikipedias (es., en., pt.) cuentan como un solo sitio. Si no es una URL de verdad, null.
const sitioDe = (u) => {
  try {
    const h = new URL(u).hostname.replace(/^www\./, "");
    if (!h.includes(".")) return null;
    return /(^|\.)wikipedia\.org$/.test(h) ? "wikipedia.org" : h;
  } catch {
    return null;
  }
};
const sitiosDe = (txt) =>
  new Set([...txt.matchAll(/https?:\/\/[^\s)>\]]+/g)].map((u) => sitioDe(u[0])).filter(Boolean));
const sinAcentos = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const sinMarcas = (s) => s.replace(/\[\[[^\]]*\]\]/g, "").replace(/\s+/g, " ").trim();
const palabras = (s) => (sinMarcas(s).match(/[\p{L}\p{N}]+/gu) || []).length;
// Las palabras como se dicen: "38" son tres ("treinta y ocho"). Es lo que de verdad dura en la voz.
const palabrasDichas = (s) =>
  (sinMarcas(s).match(/[\p{L}\p{N}]+/gu) || []).reduce(
    (a, w) => a + (/^\d+$/.test(w) ? numeroEnLetras(w).split(" ").length : 1),
    0,
  );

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
  const m = cabecera.match(new RegExp(`^- ${nombre}:[ \\t]*(.*)$`, "mi"));
  const v = m ? m[1].trim() : "";
  // Vacío, o la plantilla sin completar ("…", "… (y la segunda: …)", "algo (y la segunda: …)").
  if (!v || /^(…|\.\.\.)/.test(v) || /:\s*(…|\.\.\.)\s*\)?$/.test(v)) return null;
  return v;
};
// El brief de cinco líneas (manual/storytelling.md), más la historia del banco.
// Los guiones anteriores al 2026-12-20 traen la cabecera vieja de 13 campos: se avisa y no se les exige la nueva.
const CAMPOS = [
  "Historia del banco",
  "Quién",
  "Qué hizo",
  "Qué estaba en juego",
  "La pregunta",
  "El final",
];
const cabeceraVieja = !campo("Quién") && Boolean(campo("Contradicción"));
if (cabeceraVieja)
  avisos.push("Cabecera vieja (anterior al 2026-12-20): al reescribir el guion, pasala al brief de cinco líneas.");
else for (const c of CAMPOS) if (!campo(c)) errores.push(`Falta completar "${c}" en la cabecera.`);

// El arranque (skill gancho): gancho de choque. Sin tope de palabras, sin preguntas y sin chiste.
if (lineas[0]) {
  const n = palabras(lineas[0]);
  ok.push(`Primera línea: ${n} palabras.`);
  if (n > 35)
    avisos.push(
      `La primera línea tiene ${n} palabras: leela en voz alta. ¿Se dice de un tirón y lo raro cae antes de los 3 segundos?`,
    );
  if (!/\[\[dato:\d+\]\]/.test(lineas[0]))
    avisos.push("La primera línea no tiene [[dato:N]]: el gancho es hecho duro. Si nombra un hecho o un número de la historia, marcala.");
  const primera = sinMarcas(lineas[0]);
  if (/[¿?]/.test(primera))
    errores.push("El gancho es una pregunta: tiene que afirmar (una acción absurda y una consecuencia que rompe la lógica).");
  else if (/^si\s/i.test(primera))
    errores.push('El gancho arranca con un condicional ("Si..."): es una pregunta disfrazada. Tiene que afirmar.');
}

// Lista negra y número de serie
const plano = sinAcentos(lineas.map(sinMarcas).join(" "));
for (const frase of LISTA_NEGRA) if (plano.includes(frase)) errores.push(`Lista negra: "${frase}".`);
for (const frase of ["baul de un duna", "aca te matan", "la barra no espera"])
  if (plano.includes(frase)) errores.push(`Violencia de caricatura o estereotipo: "${frase}" (manual/humor.md, "Lo que ya no va").`);
for (const frase of ["para, que falta lo mejor", "y para, que", "o sea:", "o sea,"])
  if (plano.includes(frase)) avisos.push(`Muletilla de relleno: "${frase}". Si no avanza ni suma un dato, se borra.`);
if (/\bdia \d+( de \d+)?\b/.test(plano)) errores.push("El guion dice el número de la serie (va solo en pantalla).");
if (/[!¡]/.test(lineas.map(sinMarcas).join(" ")))
  avisos.push("Hay signos de exclamación: la gracia va en las palabras, revisá si hacen falta.");

// Marcas: solo valen estas. Una marca mal escrita no la ve ningún chequeo de abajo, así que se frena acá.
const MARCA_VALIDA = /^\[\[(dato:\d+|color:\d+|drama|dardo|cta)\]\]$/;
const marcasRaras = [...new Set((lineas.join(" ").match(/\[\[[^\]]*\]\]/g) || []).filter((m) => !MARCA_VALIDA.test(m)))];
for (const m of marcasRaras)
  errores.push(`Marca que no existe o está mal escrita: ${m}. Valen [[dato:N]], [[color:N]], [[drama]], [[dardo]] y [[cta]].`);
if (/\[\[[^\]]*$|\[(dato|color|drama|dardo|cta)[:\]]/m.test(lineas.map((l) => l.replace(/\[\[[^\]]*\]\]/g, "")).join("\n")))
  errores.push("Hay una marca con los corchetes mal puestos (van dobles: [[dato:1]]).");

// Golpe ácido (manual/humor.md): como mucho uno; dos solo si el segundo es el cierre. Nunca en los
// primeros 5 segundos, sin comparaciones traídas de otro mundo y sin violencia de caricatura.
const MAX_PARTE_DARDOS = 0.2; // parte de las palabras del guion que pueden ser de golpe ácido
const SEG_SIN_CHISTE = 5;
const dardos = lineas.filter((l) => l.includes("[[dardo]]"));
const historia = lineas.filter((l) => !l.includes("[[cta]]"));
const cierraConDardo = historia.length > 0 && historia[historia.length - 1].includes("[[dardo]]");
if (dardos.length === 0) ok.push("Golpes ácidos: 0 (vale: el humor sale del hecho).");
else if (dardos.length > 2 || (dardos.length === 2 && !cierraConDardo))
  errores.push(
    `Golpes ácidos: ${dardos.length}. Va uno como mucho; dos solo si el segundo es el cierre (manual/humor.md).`,
  );
else ok.push(`Golpes ácidos: ${dardos.length}.`);
if (dardos.length > 0) {
  const limpiaDardo = (l) => sinAcentos(sinMarcas(l)).replace(/^[—–-]\s*/, "");
  const todas = lineas.reduce((a, l) => a + palabras(l), 0);
  const parte = dardos.reduce((a, l) => a + palabras(l), 0) / todas;
  if (parte > MAX_PARTE_DARDOS)
    avisos.push(
      `Los golpes ácidos se llevan el ${Math.round(parte * 100)} % de las palabras (más del ${MAX_PARTE_DARDOS * 100} %): ¿le están sacando lugar a la historia?`,
    );
  // Primeros 5 segundos: el gancho es intriga y tensión, sin chiste.
  let antes = 0;
  for (const l of lineas) {
    if (l.includes("[[dardo]]")) {
      if (antes / PPS_PROVISORIO < SEG_SIN_CHISTE)
        errores.push(`Hay un golpe ácido en los primeros ${SEG_SIN_CHISTE} segundos: el gancho no lleva chiste.`);
      break;
    }
    antes += palabras(l);
  }
  const comparaciones = dardos.filter((l) =>
    /^(como|es el|es la|es como|igual que)\b|\bcomo (el|la|los|las|un|una|si|cuando)\b/.test(limpiaDardo(l)),
  );
  if (comparaciones.length > 0)
    errores.push(
      `${comparaciones.length} golpe(s) ácido(s) son una comparación traída de otro lado: ya no van (manual/humor.md, "Lo que ya no va").`,
    );
  // Un golpe pegado debajo de una cita real la pisa.
  lineas.forEach((l, i) => {
    if (i > 0 && l.includes("[[dardo]]") && /\b(dijo|declaro|conto|respondio|contesto)\b/.test(sinAcentos(sinMarcas(lineas[i - 1]))))
      avisos.push(`El golpe ácido de la línea ${i + 1} viene pegado a una cita: si la cita es buena, dejala respirar y cortá ahí.`);
  });
}
// El cierre (manual/cta.md): una sentencia seca. La voz no pide nada y no hace preguntas de encuesta.
// [[cta]] es opcional: marca la última frase para el video cuando hace falta.
const ctas = lineas.filter((l) => l.includes("[[cta]]"));
if (ctas.length > 1) errores.push(`Hay ${ctas.length} líneas con [[cta]]: como mucho una, y es la última.`);
else if (ctas.length === 1 && lineas[lineas.length - 1] !== ctas[0]) errores.push("La línea con [[cta]] tiene que ser la última.");
if (lineas.length > 0) {
  const ultima = sinAcentos(sinMarcas(lineas[lineas.length - 1]));
  if (/\bmandaselo\b|\bmandalo\b|\bcompartilo\b|\bsegui(me|nos)?\b|\bcomenta\b|\bdale like\b/.test(ultima))
    errores.push('El cierre pide algo ("mandáselo", "seguime", "comentá"): la voz no pide nada. Va una sentencia seca.');
  else if (/[¿?]/.test(ultima))
    avisos.push("El cierre es una pregunta: mejor una sentencia seca o una postura. La pregunta va en el comentario fijado.");
  else ok.push(`Cierre: ${palabras(lineas[lineas.length - 1])} palabras, sin pedido.`);
}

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
    const sitios = sitiosDe(m[1]);
    if (sitios.size < 2) errores.push(`dato:${n} tiene ${sitios.size} sitio(s) distinto(s) como fuente (mínimo 2).`);
  }
  if (!errores.some((e) => e.startsWith("dato:"))) ok.push(`Datos con 2 fuentes: ${datos.length}.`);
}

// Color ([[color:N]]): detalle publicado, alcanza con 1 fuente (manual/storytelling.md).
const colores = [...new Set([...resto.matchAll(/\[\[color:(\d+)\]\]/g)].map((m) => m[1]))];
if (colores.length > 0 && !existsSync(rutaFuentes)) {
  if (datos.length === 0) errores.push("Falta fuentes.md.");
} else if (colores.length > 0) {
  const fuentes = readFileSync(rutaFuentes, "utf8").replace(/\r/g, "");
  for (const n of colores) {
    const m = fuentes.match(new RegExp(`^## color:${n}\\s*$([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, "m"));
    if (!m) errores.push(`color:${n} no tiene sección en fuentes.md.`);
    else if (sitiosDe(m[1]).size < 1) errores.push(`color:${n} no tiene ninguna fuente (mínimo 1).`);
  }
  if (!errores.some((e) => e.startsWith("color:"))) ok.push(`Color con su fuente: ${colores.length}.`);
}

// Dramatización ([[drama]]): no lleva fuente. El tope lo revisa el verificador; acá solo lo que se puede contar.
const MAX_PARTE_DRAMA = 0.35; // parte de las palabras del guion que pueden ser dramatización
const dramas = lineas.filter((l) => l.includes("[[drama]]"));
if (dramas.length > 0) {
  ok.push(`Dramatización: ${dramas.length} línea(s). El verificador las pasa por el tope.`);
  const dialogos = dramas.filter((l) => /^[—–-]\s*\S|[—–]\s*(dijo|pregunto|grito|contesto)\b/.test(sinAcentos(sinMarcas(l))));
  if (dialogos.length > 0)
    errores.push(`${dialogos.length} línea(s) [[drama]] son un diálogo inventado: solo se citan frases reales documentadas.`);
  if (lineas[0].includes("[[drama]]"))
    errores.push("La primera línea está marcada [[drama]]: el gancho es siempre hecho duro.");
  if (lineas[1] && lineas[1].includes("[[drama]]"))
    avisos.push("La segunda línea está marcada [[drama]]: si es la segunda línea del gancho, tiene que ser hecho duro.");
  const todasDrama = lineas.reduce((a, l) => a + palabras(l), 0);
  const parteDrama = dramas.reduce((a, l) => a + palabras(l), 0) / todasDrama;
  if (parteDrama > MAX_PARTE_DRAMA)
    avisos.push(
      `La dramatización se lleva el ${Math.round(parteDrama * 100)} % de las palabras (más del ${MAX_PARTE_DRAMA * 100} %): ¿sigue siendo la historia que pasó?`,
    );
  const mezcladas = dramas.filter((l) => /\[\[(dato|color):\d+\]\]/.test(l)).length;
  if (mezcladas > 0)
    avisos.push(
      `${mezcladas} línea(s) mezclan [[drama]] con [[dato]] o [[color]]: separalas, para que se sepa qué parte es inventada.`,
    );
}

const dialogosSueltos = lineas.filter((l) => /^[—–]\s*\S/.test(l) && !/\[\[(dato|color):\d+\]\]/.test(l) && !l.includes("[[drama]]"));
if (dialogosSueltos.length > 0)
  errores.push(`${dialogosSueltos.length} línea(s) de diálogo sin fuente: una cita real lleva [[dato:N]] o [[color:N]]; un diálogo inventado no va.`);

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
const dichas = lineas.reduce((a, l) => a + palabrasDichas(l), 0);
const seg = dichas / pps;
const nota = (provisorio ? " (ritmo provisorio: todavía no hay voz medida)" : "") + (esPolemica ? ", formato Polémica" : "");
const maxSeg = MAX_SEG;
if (seg < MIN_SEG || seg > maxSeg) {
  (provisorio ? avisos : errores).push(
    `Largo: ${total} palabras (${dichas} dichas, con los números como se pronuncian), unos ${seg.toFixed(0)} segundos${nota}. Tiene que quedar entre ${MIN_SEG} y ${maxSeg}.`,
  );
} else ok.push(`Largo: ${total} palabras (${dichas} dichas, con los números como se pronuncian), unos ${seg.toFixed(0)} segundos${nota}.`);
if (conTopeGiros && seg > MAX_BASE)
  avisos.push(`Pasa de ${MAX_BASE} s porque declara ${giros} giros (tope ${TOPE_GIROS} s): vale solo si cada bloque de 10 a 15 segundos trae un obstáculo, un giro o una escalada.`);

// Hechos en lista: muchas oraciones que arrancan con "y después", "y además", "además", "después" o "también"
const enLista = lineas.filter((l) => /^(y\s+)?(despu[eé]s|adem[aá]s|tambi[eé]n)\b/i.test(sinMarcas(l)));
if (enLista.length >= 2)
  avisos.push(`${enLista.length} oraciones arrancan con "después", "además" o "también": suena a lista. Cada bloque tiene que escalar ("pero", "por lo tanto").`);

// Informe
console.log(`\nGuion ${carpetas[0]}\n`);
for (const e of errores) console.log(`  ROJO      ${e}`);
for (const a of avisos) console.log(`  AMARILLO  ${a}`);
for (const o of ok) console.log(`  OK        ${o}`);
console.log(`\n${errores.length} en rojo, ${avisos.length} en amarillo.\n`);
process.exit(errores.length ? 1 : 0);
