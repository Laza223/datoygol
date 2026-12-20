// Resuelve la lista de sonidos para herramientas/exportar.cjs. Acepta dos formatos:
//  - el de los videos (sonidos.json de armar-video.mjs): anclado a frases/palabras/cortes de tiempos.json,
//    con desfase, media, dur, hasta, fadeIn, fadeOut y vol, más mezcla.json ("general") si existe;
//  - el simple de prueba: [{ archivo, inicioSeg, volumen }].
// El criterio para pasar palabras a segundos es el MISMO que herramientas/armar-video.mjs (momento()):
// si se cambia allá, hay que cambiarlo acá.
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');

const normal = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

function largoAudio(f) {
  const d = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', f], { encoding: 'utf8' }));
  if (!(d > 0)) throw new Error(`No pude leer la duración de ${f}`);
  return d;
}

function crearMomento(T) {
  return function momento(a, cual) {
    if (!a) return null;
    if (a.t !== undefined) return a.t;
    if (a.final) return T.duracion;
    if (a.corte !== undefined) {
      const n = a.corte;
      return n <= 1 ? 0 : n > T.frases.length ? T.duracion : (T.frases[n - 2].hasta + T.frases[n - 1].desde) / 2;
    }
    const f = T.frases[a.frase - 1];
    if (!f) throw new Error(`${cual}: no hay frase ${a.frase}`);
    if (!a.palabra) return a.fin ? f.hasta : f.desde;
    const ws = f.palabras.filter((w) => normal(w.texto) === normal(a.palabra));
    const w = ws[Math.min(a.k ?? 0, ws.length - 1)];
    if (!w) throw new Error(`${cual}: no encuentro "${a.palabra}" en la frase ${a.frase}`);
    return a.fin ? w.hasta : w.desde;
  };
}

const ancla = (a) => !a ? '' : a.t !== undefined ? `t=${a.t}` : a.final ? 'final' : a.corte !== undefined ? `corte ${a.corte}`
  : `frase ${a.frase}${a.palabra ? ` "${a.palabra}"${a.k ? ` (vez ${a.k + 1})` : ''}` : ''}${a.fin ? ' (fin)' : ''}`;

// Devuelve { cues: [{ id, archivo, ancla, desde, media, dura, vol, fadeIn, fadeOut }], problemas: [...], general }
function resolverSonidos(rutaJson) {
  const dir = path.dirname(path.resolve(rutaJson));
  const lista = JSON.parse(fs.readFileSync(rutaJson, 'utf8'));
  const cues = [], problemas = [];
  const simple = lista.every((c) => c.inicioSeg !== undefined || (!c.en && c.archivo));
  if (simple) {
    lista.forEach((c, i) => {
      const archivo = path.resolve(dir, c.archivo);
      if (!fs.existsSync(archivo)) { problemas.push(`falta el archivo ${c.archivo}`); return; }
      cues.push({ id: c.id || `s${i + 1}`, archivo, ancla: `t=${c.inicioSeg || 0}`, desde: c.inicioSeg || 0, media: 0, dura: largoAudio(archivo), vol: c.volumen ?? 1, fadeIn: 0, fadeOut: 0 });
    });
    return { cues, problemas, general: 1 };
  }
  const rutaT = path.join(dir, 'tiempos.json');
  if (!fs.existsSync(rutaT)) throw new Error(`Para anclar a palabras hace falta ${rutaT}`);
  const T = JSON.parse(fs.readFileSync(rutaT, 'utf8'));
  const momento = crearMomento(T);
  const rutaM = path.join(dir, 'mezcla.json');
  const general = fs.existsSync(rutaM) ? Number(JSON.parse(fs.readFileSync(rutaM, 'utf8')).general) || 1 : 1;
  for (const c of lista) {
    const archivo = path.join(dir, c.archivo);
    if (!fs.existsSync(archivo)) { problemas.push(`${c.id}: falta el archivo ${c.archivo}`); continue; }
    try {
      const largo = largoAudio(archivo);
      let media = c.media ?? 0;
      let desde = momento(c.en, c.id) + (c.desfase ?? 0);
      if (desde < 0) { media -= desde; desde = 0; }
      let dura = c.hasta ? momento(c.hasta, c.id) + (c.desfaseHasta ?? 0) - desde : c.dur ?? largo - media;
      dura = Math.min(dura, largo - media, T.duracion - desde);
      if (!(dura > 0.03)) { problemas.push(`${c.id}: queda sin duración (${dura.toFixed(2)} s)`); continue; }
      cues.push({ id: c.id, archivo, ancla: ancla(c.en) + (c.hasta ? ` → ${ancla(c.hasta)}` : ''), desde, media, dura, vol: +((c.vol ?? 1) * general).toFixed(3), fadeIn: c.fadeIn || 0, fadeOut: c.fadeOut || 0 });
    } catch (e) { problemas.push(e.message); }
  }
  return { cues, problemas, general };
}

function imprimirTabla({ cues, problemas, general }) {
  const f = (x) => x.toFixed(3).padStart(7);
  console.log(`general (mezcla.json): ${general}`);
  console.log('id'.padEnd(16), 'archivo'.padEnd(34), 'ancla'.padEnd(34), 'desde s', ' media', '   dura', 'fIn ', 'fOut', 'vol');
  for (const c of cues)
    console.log(c.id.padEnd(16), path.basename(c.archivo).padEnd(34), c.ancla.slice(0, 34).padEnd(34), f(c.desde), c.media.toFixed(2).padStart(6), f(c.dura), String(c.fadeIn).padEnd(4), String(c.fadeOut).padEnd(4), c.vol);
  console.log(problemas.length ? `PROBLEMAS (${problemas.length}):\n  - ${problemas.join('\n  - ')}` : 'Sin problemas: todos los archivos y palabras se encontraron.');
}

module.exports = { resolverSonidos, imprimirTabla };
