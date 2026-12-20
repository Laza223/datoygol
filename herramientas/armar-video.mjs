// Arma (o rearma) la composición de HyperFrames de un video a partir de sus tiempos.
//
//   pnpm run video:armar 001
//
// Lee videos/NNN-*/tiempos.json (lo escribe `pnpm run voz:tiempos`), el texto en pantalla del gancho
// (ganchos.md) y el de seguir (publicacion.md), y escribe en videos/NNN-*/video/:
//   - motor/      copia del motor (HyperFrames solo sirve lo que está adentro de la carpeta);
//   - tiempos.js  los tiempos para la escena (frases y palabras);
//   - index.html  la composición: el 3D, las letras (1 a 3 palabras), el texto del gancho, el CTA de
//                 seguir, la voz si ya existe y los sonidos de sonidos.json (si existe);
//   - assets/sonidos/  copia de los sonidos que usa (los originales viven en videos/NNN-*/sonidos/).
//
// sonidos.json: una lista de efectos y fondos atados a la voz, así se corren solos si cambia:
//   { "id": "patada", "archivo": "sonidos/patada.wav", "en": { "frase": 1, "palabra": "rompe" }, "desfase": 0.03,
//     "vol": 0.9, "media": 0, "hasta": { "corte": 4 }, "dur": 1.2, "fadeIn": 0.2, "fadeOut": 0.3, "fondo": true }
//   "en" / "hasta": { "frase", "palabra", "k" (la k-ésima vez), "fin": true (el final de la palabra) },
//   { "corte": n } (la pausa antes de la frase n), { "t": segundos } o { "final": true }.
//   "media" es desde dónde se lee el archivo (data-media-start); sin "hasta" ni "dur", suena entero.
// La escena (video/escena.js) es lo único que se escribe a mano: las tomas van atadas a las frases,
// así que si cambia la voz no hay que tocarla.

import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { carpetaDelVideo } from "./lib/voz.mjs";

const num = process.argv[2];
if (!num) {
  console.error("Uso: pnpm run video:armar 001");
  process.exit(2);
}
const raiz = process.cwd();
const aqui = dirname(fileURLToPath(import.meta.url));
const dir = carpetaDelVideo(raiz, num);
const video = join(dir, "video");
const rutaT = join(dir, "tiempos.json");
if (!existsSync(rutaT)) {
  console.error(`Falta ${rutaT}. Correr antes: pnpm run voz:tiempos ${num} ruta/voz.mp3 (o --provisorio)`);
  process.exit(2);
}
if (!existsSync(join(video, "escena.js"))) {
  console.error(`Falta ${join(video, "escena.js")} (la escena del video, se escribe a mano).`);
  process.exit(2);
}
const T = JSON.parse(readFileSync(rutaT, "utf8"));

// ---------- textos en pantalla ----------
const leer = (f) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), "utf8").replace(/\r/g, "") : "");
const ganchoTexto = (leer("ganchos.md").match(/Texto en pantalla:\s*([^\n(]+?)\s*(?:\(|\n)/) || [])[1]?.replace(/[.]$/, "") || null;
const bloqueCta = leer("publicacion.md").match(/## Texto en pantalla[^\n]*\n[\s\S]*?```\n([\s\S]*?)```/);
const ctaLineas = bloqueCta ? bloqueCta[1].split("\n").map((l) => l.trim()).filter(Boolean) : [];

// ---------- letras: grupos de 1 a 3 palabras ----------
// Corta en la puntuación, no pasa de 3 palabras ni de ~14 letras, deja juntos "2 a 1" y no termina un
// grupo con una palabrita (y, el, de, su...): esa arranca el grupo siguiente ("le rompe", "el arco").
const PALABRITAS = new Set(["y", "e", "o", "u", "el", "la", "los", "las", "un", "una", "unos", "unas", "de", "del", "a", "al", "en", "por",
  "para", "con", "sin", "que", "le", "les", "se", "su", "sus", "te", "tu", "mi", "lo", "me", "nos", "pero", "como", "esa", "ese", "esas", "esos"]);
const minus = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
function grupos(palabras) {
  const salida = [];
  let actual = [];
  const largo = (ws) => ws.map((w) => w.texto).join(" ").length;
  const cierra = (w) => /[,.:;!?…]$/.test(w.texto);
  for (let i = 0; i < palabras.length; i++) {
    const w = palabras[i];
    // número + "a" + número va junto
    if (/^\d+$/.test(w.texto) && palabras[i + 1]?.texto === "a" && /^\d+[,.:;]?$/.test(palabras[i + 2]?.texto || "")) {
      if (actual.length) salida.push(actual);
      salida.push([w, palabras[i + 1], palabras[i + 2]]);
      actual = [];
      i += 2;
      continue;
    }
    const palabrita = actual.length >= 2 && PALABRITAS.has(minus(w.texto)) && i < palabras.length - 1;
    if (actual.length && (actual.length >= 3 || largo([...actual, w]) > 14 || cierra(actual[actual.length - 1]) || palabrita)) {
      salida.push(actual);
      actual = [];
    }
    actual.push(w);
  }
  if (actual.length) salida.push(actual);
  // una palabrita suelta (y, el, a) al final de un grupo largo pasa al siguiente si entra
  for (let g = salida.length - 2; g >= 0; g--) {
    const a = salida[g], b = salida[g + 1];
    const ult = a[a.length - 1];
    if (a.length > 1 && PALABRITAS.has(minus(ult.texto)) && !cierra(ult) && b.length < 3 && largo([ult, ...b]) <= 14) {
      b.unshift(a.pop());
    }
  }
  return salida;
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const f2 = (x) => x.toFixed(2);
const letras = [];
T.frases.forEach((f, fi) => {
  const gs = grupos(f.palabras);
  gs.forEach((g, gi) => {
    const desde = g[0].desde;
    const sig = gs[gi + 1];
    // el grupo queda hasta que entra el siguiente; el último de la frase, un poco más (sin pisar la próxima)
    const proxFrase = T.frases[fi + 1]?.desde ?? T.duracion;
    const hasta = sig ? sig[0].desde : Math.min(g[g.length - 1].hasta + 0.3, proxFrase - 0.02);
    letras.push(`    <div class="palabra" data-frase="${f.n}" data-desde="${f2(desde)}" data-hasta="${f2(hasta)}"><span>${esc(g.map((w) => w.texto).join(" "))}</span></div>`);
  });
});

// ---------- estilo 2 (manual/animacion.md): subtítulos por frase corta, palabras clave en amarillo ----------
// Se activa si el video tiene subtitulos.json:
//   { "estilo": 2,
//     "grupos": { "4": ["Como festejar el embarazo", "de tu mujer", "sin haberla tocado."] },  // opcional, por frase
//     "claves": { "1": ["River", "Sudamericana"], ... },     // 1 o 2 por grupo: se ponen amarillas cuando se dicen
//     "ganchoHasta": 3.4 }                                    // opcional: hasta cuándo queda el texto del gancho
// Sin "grupos" para una frase, se corta sola: hasta 4 palabras y ~20 letras, en la puntuación.
const normal = (x) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
const rutaSub = join(dir, "subtitulos.json");
const SUB = existsSync(rutaSub) ? JSON.parse(readFileSync(rutaSub, "utf8")) : null;
const ESTILO2 = !!SUB && Number(SUB.estilo ?? 2) === 2;
const subtitulos = [];
if (ESTILO2) {
  const cortar = (palabras) => {
    const salida = [];
    let actual = [];
    const largo = (ws) => ws.map((w) => w.texto).join(" ").length;
    palabras.forEach((w, i) => {
      const cierra = actual.length && /[,.:;!?…]["”]?$/.test(actual[actual.length - 1].texto);
      const palabrita = actual.length >= 2 && PALABRITAS.has(minus(w.texto)) && i < palabras.length - 1;
      if (actual.length && (actual.length >= 4 || largo([...actual, w]) > 20 || cierra || palabrita)) { salida.push(actual); actual = []; }
      actual.push(w);
    });
    if (actual.length) salida.push(actual);
    return salida;
  };
  T.frases.forEach((f, fi) => {
    let gs;
    const pedidos = SUB.grupos?.[String(f.n)];
    if (pedidos) {
      gs = [];
      let k = 0;
      for (const g of pedidos) {
        const n = g.trim().split(/\s+/).length;
        gs.push(f.palabras.slice(k, k + n));
        k += n;
      }
      if (k !== f.palabras.length || gs.some((g) => !g.length)) throw new Error(`subtitulos.json: los grupos de la frase ${f.n} no suman sus ${f.palabras.length} palabras (suman ${k})`);
    } else gs = cortar(f.palabras);
    const claves = new Set((SUB.claves?.[String(f.n)] || []).map(normal));
    const proxFrase = T.frases[fi + 1]?.desde ?? T.duracion;
    gs.forEach((g, gi) => {
      const desde = g[0].desde;
      const sig = gs[gi + 1];
      const hasta = sig ? sig[0].desde : Math.min(g[g.length - 1].hasta + 0.3, proxFrase - 0.02);
      const spans = g.map((w) => `<span${claves.has(normal(w.texto)) ? ' class="clave"' : ""} data-t="${f2(w.desde)}">${esc(w.texto)}</span>`).join(" ");
      subtitulos.push(`    <div class="frase" data-frase="${f.n}" data-desde="${f2(desde)}" data-hasta="${f2(hasta)}">${spans}</div>`);
    });
  });
}

const D = +(T.duracion).toFixed(2);
const f1 = T.frases[0];
// el texto del gancho queda la primera mitad de la primera frase (entre 2,5 y 5 s): después mandan las letras
const ganchoHasta = SUB?.ganchoHasta ?? Math.min(f1.hasta, Math.max(2.5, Math.min(5, f1.palabras[Math.floor(f1.palabras.length / 2)]?.desde ?? f1.hasta)));
const cta = T.frases.find((f) => f.cta);
const ctaDesde = cta ? Math.max(0, cta.desde - 0.1) : null;
const audio = T.audio ? basename(T.audio) : null;
if (audio && !existsSync(join(video, "assets", audio))) {
  console.error(`tiempos.json dice que la voz es ${T.audio}, pero no está en ${join(video, "assets")}.`);
  process.exit(2);
}

// ---------- sonidos (sonidos.json) ----------
function momento(a, cual) {
  if (!a) return null;
  if (a.t !== undefined) return a.t;
  if (a.final) return T.duracion;
  if (a.corte !== undefined) {
    const n = a.corte;
    return n <= 1 ? 0 : n > T.frases.length ? T.duracion : (T.frases[n - 2].hasta + T.frases[n - 1].desde) / 2;
  }
  const f = T.frases[a.frase - 1];
  if (!f) throw new Error(`sonidos.json (${cual}): no hay frase ${a.frase}`);
  if (!a.palabra) return a.fin ? f.hasta : f.desde;
  const ws = f.palabras.filter((w) => normal(w.texto) === normal(a.palabra));
  const w = ws[Math.min(a.k ?? 0, ws.length - 1)];
  if (!w) throw new Error(`sonidos.json (${cual}): no encuentro "${a.palabra}" en la frase ${a.frase}`);
  return a.fin ? w.hasta : w.desde;
}
const largoAudio = (f) => {
  const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", f], { encoding: "utf8" });
  const d = parseFloat(r.stdout);
  if (!(d > 0)) throw new Error(`No pude leer la duración de ${f} (¿es audio?)`);
  return d;
};
// mezcla.json (opcional): { "general": 0.77 } baja o sube todo junto (voz y sonidos) para llegar a unos -14 LUFS
const rutaM = join(dir, "mezcla.json");
const GENERAL = existsSync(rutaM) ? Number(JSON.parse(readFileSync(rutaM, "utf8")).general) || 1 : 1;
const vol = (v) => +(v * GENERAL).toFixed(3);
const sonidos = [];
const rutaS = join(dir, "sonidos.json");
if (existsSync(rutaS)) {
  const cues = JSON.parse(readFileSync(rutaS, "utf8"));
  const carril = { fondo: [], efecto: [] }; // fin de cada carril ocupado
  const BASE = { fondo: 10, efecto: 14 };
  mkdirSync(join(video, "assets", "sonidos"), { recursive: true });
  for (const c of cues) {
    const origen = join(dir, c.archivo);
    if (!existsSync(origen)) { console.warn(`  sonido que falta: ${c.archivo} (${c.id}); lo salteo`); continue; }
    const largo = largoAudio(origen);
    let media = c.media ?? 0;
    let desde = momento(c.en, c.id) + (c.desfase ?? 0);
    if (desde < 0) { media -= desde; desde = 0; }
    let dura = c.hasta ? momento(c.hasta, c.id) + (c.desfaseHasta ?? 0) - desde : c.dur ?? largo - media;
    dura = Math.min(dura, largo - media, T.duracion - desde);
    if (!(dura > 0.03)) { console.warn(`  sonido ${c.id}: queda sin duración (${dura.toFixed(2)} s); lo salteo`); continue; }
    const tipo = c.fondo ? "fondo" : "efecto";
    let lane = carril[tipo].findIndex((fin) => fin <= desde + 1e-3);
    if (lane < 0) { lane = carril[tipo].length; carril[tipo].push(0); }
    carril[tipo][lane] = desde + dura;
    const nombre = basename(c.archivo);
    const destino = join(video, "assets", "sonidos", nombre);
    if (!existsSync(destino) || statSync(destino).size !== statSync(origen).size) copyFileSync(origen, destino);
    const extra = [c.fadeIn ? ` data-fade-in="${c.fadeIn}"` : "", c.fadeOut ? ` data-fade-out="${c.fadeOut}"` : "", media ? ` data-media-start="${f2(media)}"` : ""].join("");
    sonidos.push(`  <audio id="sfx-${c.id}" class="clip" data-start="${f2(desde)}" data-duration="${f2(dura)}" data-track-index="${BASE[tipo] + lane}" data-volume="${vol(c.vol ?? 1)}"${extra} src="assets/sonidos/${nombre}"></audio>`);
  }
}

const html1 = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${esc(basename(dir))}</title>
<!-- ARCHIVO GENERADO por herramientas/armar-video.mjs desde tiempos.json (${T.fuente}). No editar a mano:
     las tomas van en escena.js; los tiempos, en tiempos.json. -->
<style>
  html, body { margin: 0; background: #000; }
  #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; font-family: "Montserrat", "Archivo Black", sans-serif; }
  #gl { position: absolute; inset: 0; width: 1080px; height: 1920px; }
  .fuente-carga { position: absolute; left: -9999px; font-family: "Archivo Black"; font-weight: 900; }
  /* texto del gancho: arriba, dentro de la zona segura (franja de 120 a 780 px por la barra de TikTok) */
  #gancho { position: absolute; left: 120px; width: 660px; top: 380px; text-align: center; z-index: 11; pointer-events: none; }
  #gancho span { display: inline-block; font-weight: 900; font-size: 190px; line-height: 1; color: #ffd21a;
    -webkit-text-stroke: 22px #0b0a0e; paint-order: stroke fill; text-shadow: 0 12px 0 #0b0a0e; letter-spacing: -0.02em; }
  /* CTA de seguir: arriba, lejos de los botones de abajo a la derecha */
  #cta { position: absolute; left: 130px; width: 760px; top: 380px; z-index: 12; pointer-events: none; text-wrap: balance; }
  #cta .caja { text-align: center; }
  #cta .l1 { display: inline-block; font-weight: 900; font-size: 74px; line-height: 1.05; color: #ffd21a;
    -webkit-text-stroke: 14px #0b0a0e; paint-order: stroke fill; text-shadow: 0 8px 0 #0b0a0e; }
  #cta .l2 { display: inline-block; margin-top: 16px; padding: 8px 18px 10px; border-radius: 12px; background: #0b0a0e; white-space: nowrap;
    font-weight: 900; font-size: 36px; line-height: 1.1; color: #ffffff; }
</style>
</head>
<body>
<div id="root" data-composition-id="video-${num}" data-start="0" data-duration="${D}" data-width="1080" data-height="1920" data-fps="30">
  <canvas id="gl" width="1080" height="1920" data-layout-allow-overflow></canvas>
${ganchoTexto ? `  <div id="gancho" class="clip" data-start="0" data-duration="${f2(ganchoHasta)}" data-track-index="3"><span>${esc(ganchoTexto)}</span></div>\n` : ""}  <div id="letras" class="clip" data-start="0" data-duration="${D}" data-track-index="2" data-track-kind="captions">
${letras.join("\n")}
  </div>
${cta && ctaLineas.length ? `  <div id="cta" class="clip" data-start="${f2(ctaDesde)}" data-duration="${f2(D - ctaDesde)}" data-track-index="4"><div class="caja">${ctaLineas.map((l, i) => `<div class="l${i + 1}">${esc(l)}</div>`).join("<br>")}</div></div>\n` : ""}${audio ? `  <audio id="voz" class="clip" data-start="0" data-duration="${D}" data-track-index="5" data-volume="${vol(1)}" src="assets/${audio}"></audio>\n` : ""}${sonidos.length ? sonidos.join("\n") + "\n" : ""}  <div class="fuente-carga" data-layout-ignore>0123 GRANADA</div>
</div>
<script src="motor/lib/gsap.min.js"></script>
<script type="importmap">{ "imports": { "three": "./motor/lib/three.module.js" } }</script>
<script type="module">
  import { montarLetras } from "./motor/letras.js";
  import { iniciar } from "./escena.js";
  window.__timelines = window.__timelines || {};
  const tl = gsap.timeline({ paused: true });
  montarLetras(tl, document.getElementById("letras"));
  const gancho = document.querySelector("#gancho span");
  if (gancho) tl.fromTo(gancho, { scale: 0.7, rotation: -4 }, { scale: 1, rotation: 0, duration: 0.25, ease: "back.out(2.4)", immediateRender: true }, 0);
  const cta = document.querySelector("#cta .caja");
  if (cta) tl.fromTo(cta, { scale: 0.6, y: -20 }, { scale: 1, y: 0, duration: 0.3, ease: "back.out(2)", immediateRender: false }, ${ctaDesde !== null ? f2(ctaDesde) : 0});
  iniciar();
  window.__timelines["video-${num}"] = tl;
</script>
</body>
</html>
`;

// estilo 2: el 3D y la historieta van en #plano (el sacudón lo mueve entero); viñeta en CSS; subtítulos por frase
const html2 = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${esc(basename(dir))}</title>
<!-- ARCHIVO GENERADO por herramientas/armar-video.mjs (estilo 2) desde tiempos.json (${T.fuente}) y subtitulos.json.
     No editar a mano: las tomas van en escena.js; los tiempos, en tiempos.json; los cortes de los subtítulos, en subtitulos.json. -->
<style>
  html, body { margin: 0; background: #000; }
  #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; font-family: "Montserrat", "Archivo Black", sans-serif; }
  #escena { position: absolute; inset: 0; overflow: hidden; z-index: 1; }
  #plano { position: absolute; inset: 0; }
  #gl { position: absolute; inset: 0; width: 1080px; height: 1920px; }
  #comic { position: absolute; inset: 0; z-index: 2; }
  #vineta { position: absolute; inset: 0; z-index: 3; pointer-events: none;
    background: radial-gradient(ellipse 80% 64% at 50% 44%, rgba(0,0,0,0) 62%, rgba(70,14,40,0.18) 84%, rgba(50,8,36,0.38) 100%); }
  .fuente-carga { position: absolute; left: -9999px; font-family: "Archivo Black"; font-weight: 900; }
  /* texto del gancho: arriba, dentro de la zona segura (de 120 a 780 px de ancho) */
  #gancho { position: absolute; left: 90px; width: 720px; top: 240px; text-align: center; z-index: 40; pointer-events: none; text-wrap: balance; }
  #gancho span { display: inline-block; font-weight: 900; font-size: 104px; line-height: 1.02; color: #ffd21a;
    -webkit-text-stroke: 20px #0b0a0e; paint-order: stroke fill; text-shadow: 0 12px 0 #0b0a0e; letter-spacing: -0.02em; }
  /* CTA de seguir: arriba, lejos de los botones de abajo a la derecha */
  #cta { position: absolute; left: 120px; width: 660px; top: 260px; z-index: 41; pointer-events: none; text-wrap: balance; }
  #cta .caja { text-align: center; }
  #cta .l1 { display: inline-block; font-weight: 900; font-size: 84px; line-height: 1.02; color: #ffd21a;
    -webkit-text-stroke: 16px #0b0a0e; paint-order: stroke fill; text-shadow: 0 9px 0 #0b0a0e; }
  #cta .l2 { display: inline-block; margin-top: 18px; padding: 10px 20px 12px; border-radius: 14px; background: #0b0a0e; white-space: nowrap;
    font-weight: 900; font-size: 34px; line-height: 1.1; color: #ffffff; }
</style>
</head>
<body>
<div id="root" data-composition-id="video-${num}" data-start="0" data-duration="${D}" data-width="1080" data-height="1920" data-fps="30">
  <div id="escena" class="clip" data-start="0" data-duration="${D}" data-track-index="1" data-track-kind="graphics" data-layout-allow-overflow>
    <div id="plano">
      <canvas id="gl" width="1080" height="1920"></canvas>
      <div id="comic"></div>
    </div>
    <div id="vineta"></div>
  </div>
${ganchoTexto ? `  <div id="gancho" class="clip" data-start="0" data-duration="${f2(ganchoHasta)}" data-track-index="3"><span>${esc(ganchoTexto)}</span></div>\n` : ""}  <div id="subtitulos" class="clip" data-start="0" data-duration="${D}" data-track-index="2" data-track-kind="captions">
${subtitulos.join("\n")}
  </div>
${cta && ctaLineas.length ? `  <div id="cta" class="clip" data-start="${f2(ctaDesde)}" data-duration="${f2(D - ctaDesde)}" data-track-index="4"><div class="caja">${ctaLineas.map((l, i) => `<div class="l${i + 1}">${esc(l)}</div>`).join("<br>")}</div></div>\n` : ""}${audio ? `  <audio id="voz" class="clip" data-start="0" data-duration="${D}" data-track-index="5" data-volume="${vol(1)}" src="assets/${audio}"></audio>\n` : ""}${sonidos.length ? sonidos.join("\n") + "\n" : ""}  <div class="fuente-carga" data-layout-ignore>0123 ¿CUÁL PESA MÁS? SEGUÍ</div>
</div>
<script src="motor/lib/gsap.min.js"></script>
<script type="importmap">{ "imports": { "three": "./motor/lib/three.module.js" } }</script>
<script type="module">
  import { montarSubtitulos } from "./motor/letras.js";
  import { iniciar } from "./escena.js";
  window.__timelines = window.__timelines || {};
  const tl = gsap.timeline({ paused: true });
  montarSubtitulos(tl, document.getElementById("subtitulos"));
  const gancho = document.querySelector("#gancho span");
  if (gancho) tl.fromTo(gancho, { scale: 0.7, rotation: -4 }, { scale: 1, rotation: 0, duration: 0.25, ease: "back.out(2.4)", immediateRender: true }, 0);
  const cta = document.querySelector("#cta .caja");
  if (cta) tl.fromTo(cta, { scale: 0.6, y: -20 }, { scale: 1, y: 0, duration: 0.3, ease: "back.out(2)", immediateRender: false }, ${ctaDesde !== null ? f2(ctaDesde) : 0});
  iniciar(tl);
  window.__timelines["video-${num}"] = tl;
</script>
</body>
</html>
`;
const html = ESTILO2 ? html2 : html1;

// motor y tiempos
execFileSync(process.execPath, [join(raiz, "motor", "herramientas", "copiar-motor.mjs"), video], { stdio: "inherit" });
writeFileSync(join(video, "tiempos.js"), `// GENERADO por herramientas/armar-video.mjs desde tiempos.json (${T.fuente}). No editar a mano.\nexport default ${JSON.stringify({ fuente: T.fuente, duracion: T.duracion, frases: T.frases.map(({ n, texto, cta, desde, hasta, palabras }) => ({ n, texto, cta, desde, hasta, palabras })) })};\n`);
writeFileSync(join(video, "index.html"), html);
console.log(`Composición armada en ${video} (estilo ${ESTILO2 ? 2 : 1}): ${T.frases.length} frases, ${ESTILO2 ? subtitulos.length + " subtítulos" : letras.length + " grupos de letras"}, ${D} s${audio ? ", con voz" : ", sin voz"}, ${sonidos.length} sonidos.`);
