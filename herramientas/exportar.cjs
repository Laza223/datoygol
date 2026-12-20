// Exportador rápido: escena HyperFrames -> MP4, sin capturas de pantalla.
// Abre la escena en Chrome con la placa (D3D11), avanza el tiempo cuadro por cuadro (GSAP + hf-seek),
// compone el canvas WebGL + las capas HTML de encima (gancho, letras, CTA: lib/capas-dom.js, leídas del DOM real) y codifica con WebCodecs (H.264).
// Los pedazos de video se escriben a disco a medida que salen; FFmpeg empaqueta y mezcla el audio.
//
// Uso:
//   node herramientas/exportar.cjs --escena <carpeta> -o salida.mp4 [--inicio s] [--fin s]
//        [--voz voz.mp3] [--sfx sonidos.json] [--lufs -14]
//   Sin --voz ni --sfx, el audio se arma con los <audio class="clip"> de la escena (inicio, duración, volumen,
//   data-media-start y fundidos), igual que HyperFrames.
//   node herramientas/exportar.cjs --inspeccionar sonidos.json   (solo muestra cómo quedan los sonidos, no renderiza)
// --sfx acepta el sonidos.json de los videos (anclado a palabras de tiempos.json, con fundidos; ver
// herramientas/lib/sonidos-export.cjs) o el simple [{ "archivo", "inicioSeg", "volumen" }]. Rutas relativas al json.
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const { execFileSync } = require('child_process');
const { createRequire } = require('module');
const { resolverSonidos, imprimirTabla } = require('./lib/sonidos-export.cjs');

const RAIZ = path.resolve(__dirname, '..');
const FPS = 30, W = 1080, H = 1920;

function leerArgs() {
  const a = {}; const v = process.argv.slice(2);
  for (let i = 0; i < v.length; i++) {
    const k = v[i] === '-o' ? 'o' : v[i].replace(/^--/, '');
    a[k] = v[++i];
  }
  if (a.inspeccionar) { imprimirTabla(resolverSonidos(a.inspeccionar)); process.exit(0); }
  if (!a.escena) { console.error('Falta --escena <carpeta>'); process.exit(2); }
  a.escena = path.resolve(a.escena);
  a.o = path.resolve(a.o || path.join(a.escena, 'export.mp4'));
  return a;
}

function buscarPuppeteer() {
  const hf = path.dirname(require.resolve('hyperframes/package.json', { paths: [RAIZ] }));
  return createRequire(path.join(hf, 'package.json'))('puppeteer-core');
}

function buscarChrome() {
  const base = path.join(os.homedir(), '.cache', 'hyperframes', 'chrome', 'chrome-headless-shell');
  const versiones = fs.existsSync(base) ? fs.readdirSync(base).sort().reverse() : [];
  for (const v of versiones) {
    const exe = path.join(base, v, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
    if (fs.existsSync(exe)) return exe;
  }
  throw new Error('No encontré el Chrome de HyperFrames. Corré una vez: pnpm exec hyperframes render ...');
}

function mezclaAudio(a, inicio, dur, audiosHtml = []) {
  const cues = [];
  // sin --voz ni --sfx: el audio sale de las etiquetas <audio class="clip"> de la escena, como en HyperFrames
  if (!a.voz && !a.sfx) cues.push(...audiosHtml);
  let general = 1;
  if (a.sfx) {
    const r = resolverSonidos(a.sfx);
    if (r.problemas.length) console.warn('Sonidos con problemas (se saltean):\n  - ' + r.problemas.join('\n  - '));
    cues.push(...r.cues); general = r.general;
  }
  // la voz arranca en 0 y lleva el mismo "general" de mezcla.json que los sonidos (como en armar-video.mjs)
  if (a.voz) cues.unshift({ id: 'voz', archivo: path.resolve(a.voz), desde: 0, media: 0, dura: null, vol: +general.toFixed(3), fadeIn: 0, fadeOut: 0 });
  if (!cues.length) return null;
  const inputs = [], filtros = [];
  cues.forEach((c, i) => {
    inputs.push('-i', c.archivo);
    // tiempos de la escena -> tiempos del export (si arranca en --inicio, todo se corre para atrás)
    let desde = c.desde - inicio, media = c.media, dura = c.dura;
    if (desde < 0) { media -= desde; if (dura !== null) dura += desde; desde = 0; }
    if (dura !== null && dura <= 0.01) return;
    // orden: recorte -> fundidos -> volumen -> corrimiento
    const f = [`atrim=start=${media.toFixed(3)}${dura !== null ? `:duration=${dura.toFixed(3)}` : ''}`, 'asetpts=PTS-STARTPTS', 'aresample=48000', 'aformat=channel_layouts=stereo'];
    const cortadoAlInicio = desde === 0 && c.desde < inicio;
    if (c.fadeIn && !cortadoAlInicio) f.push(`afade=t=in:st=0:d=${c.fadeIn}`);
    if (c.fadeOut && dura !== null) f.push(`afade=t=out:st=${Math.max(0, dura - c.fadeOut).toFixed(3)}:d=${c.fadeOut}`);
    f.push(`volume=${c.vol}`);
    const ms = Math.round(desde * 1000);
    if (ms > 0) f.push(`adelay=${ms}|${ms}`);
    filtros.push(`[${i + 1}:a]${f.join(',')}[a${i}]`);
  });
  const usados = filtros.map((x) => x.match(/\[(a\d+)\]$/)[1]);
  if (!usados.length) return null;
  filtros.push(`${usados.map((u) => `[${u}]`).join('')}amix=inputs=${usados.length}:normalize=0:duration=longest,apad,atrim=0:${dur},asetpts=PTS-STARTPTS[aout]`);
  return { inputs, filtro: filtros.join(';') };
}

(async () => {
  const a = leerArgs(); const T0 = Date.now();
  const fuentes = fs.readFileSync(path.join(__dirname, 'exportar-fuentes.css'), 'utf8');
  const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.css': 'text/css' };
  const srv = http.createServer((q, r) => {
    const f = path.join(a.escena, decodeURIComponent(q.url.split('?')[0]));
    fs.readFile(f, (e, d) => {
      if (e) { r.writeHead(404); r.end(); return; }
      // fuentes en el <head> antes de cualquier script: montarLetras mide las palabras al arrancar
      if (path.basename(f) === 'index.html') d = Buffer.from(d.toString('utf8').replace('<head>', '<head><style>' + fuentes + '</style>'));
      r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d);
    });
  }).listen(0);

  const b = await buscarPuppeteer().launch({ executablePath: buscarChrome(), headless: true, protocolTimeout: 0, args: ['--use-gl=angle', '--use-angle=d3d11', '--enable-gpu-rasterization', '--window-size=1080,1920'] });
  const temp = path.join(os.tmpdir(), `exportar-${process.pid}-${Date.now()}.h264`);
  const salidaTemp = fs.createWriteStream(temp);
  const temporales = [temp];
  try {
    const p = await b.newPage(); p.setDefaultTimeout(0);
    const avisos = []; p.on('pageerror', e => avisos.push(e.message.slice(0, 160)));
    p.on('console', m => { if (m.type() === 'error' || m.text().startsWith('[capas]')) avisos.push(m.text().slice(0, 160)); });
    // cada pedazo H.264 se escribe a disco apenas sale del codificador (no se junta en memoria)
    let pendientes = Promise.resolve(), bytes = 0, maxEnCola = 0;
    await p.exposeFunction('__pedazo', (b64) => {
      const buf = Buffer.from(b64, 'base64'); bytes += buf.length;
      pendientes = pendientes.then(() => new Promise(ok => (salidaTemp.write(buf) ? ok() : salidaTemp.once('drain', ok))));
      maxEnCola = Math.max(maxEnCola, salidaTemp.writableLength);
      return pendientes;
    });
    await p.setViewport({ width: W, height: H });
    await p.goto(`http://localhost:${srv.address().port}/index.html?t=${a.inicio || 0}`, { waitUntil: 'load' });
    const durEscena = await p.evaluate(async () => {
      const br = window.__hf.buildReady; await br[Object.keys(br)[0]];
      await document.fonts.load('900 124px Montserrat'); await document.fonts.ready;
      return parseFloat(document.querySelector('[data-composition-id]').dataset.duration);
    });
    await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'lib', 'capas-dom.js'), 'utf8') });
    const inicio = parseFloat(a.inicio ?? 0), fin = parseFloat(a.fin ?? durEscena);
    const nCuadros = Math.ceil((fin - inicio) * FPS - 1e-6); // como HyperFrames: 5,28 s = 159 cuadros
    const audiosHtml = (await p.evaluate(() => [...document.querySelectorAll('audio.clip[src]')].map((e) => ({
      id: e.id, src: e.getAttribute('src'), desde: parseFloat(e.dataset.start) || 0, dura: parseFloat(e.dataset.duration),
      vol: e.dataset.volume !== undefined ? parseFloat(e.dataset.volume) : 1, media: parseFloat(e.dataset.mediaStart) || 0,
      fadeIn: parseFloat(e.dataset.fadeIn) || 0, fadeOut: parseFloat(e.dataset.fadeOut) || 0,
    })))).map((c) => ({ ...c, archivo: path.resolve(a.escena, decodeURIComponent(c.src)), dura: Number.isFinite(c.dura) ? c.dura : null }))
      .filter((c) => fs.existsSync(c.archivo) || (console.warn(`audio que falta: ${c.src}`), false));
    console.log(`Exportando ${a.escena} · ${inicio}-${fin} s · ${nCuadros} cuadros`);

    await p.evaluate(async ({ inicio, nCuadros, FPS, W, H }) => {
      const gl = document.getElementById('gl');
      const tl = window.__timelines[Object.keys(window.__timelines)[0]];
      const lienzo = new OffscreenCanvas(W, H); const ctx = lienzo.getContext('2d', { alpha: false });
      const config = { codec: 'avc1.640028', width: W, height: H, bitrate: 8_000_000, framerate: FPS, hardwareAcceleration: 'prefer-software', avc: { format: 'annexb' }, latencyMode: 'quality' };
      if (!(await VideoEncoder.isConfigSupported(config)).supported) throw new Error('H.264 no soportado');
      let err = null, cadena = Promise.resolve();
      const aB64 = (u) => { let s = ''; for (let k = 0; k < u.length; k += 0x8000) s += String.fromCharCode.apply(null, u.subarray(k, k + 0x8000)); return btoa(s); };
      const enc = new VideoEncoder({
        output: ch => { const u = new Uint8Array(ch.byteLength); ch.copyTo(u); cadena = cadena.then(() => window.__pedazo(aB64(u))); },
        error: e => { err = String(e); },
      });
      enc.configure(config);
      for (let i = 0; i < nCuadros; i++) {
        if (err) throw new Error(err);
        const t = inicio + i / FPS;
        tl.seek(t, false);
        window.dispatchEvent(new CustomEvent('hf-seek', { detail: { time: t } }));
        await window.__dibujarCapas(ctx, t);
        const vf = new VideoFrame(lienzo, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
        enc.encode(vf, { keyFrame: i % FPS === 0 }); vf.close();
        while (enc.encodeQueueSize > 4) await new Promise(r => setTimeout(r, 0));
      }
      await enc.flush(); await cadena; enc.close();
      if (err) throw new Error(err);
    }, { inicio, nCuadros, FPS, W, H });
    await pendientes;
    await new Promise(ok => salidaTemp.end(ok));
    if (avisos.length) console.warn('Avisos de la página:', avisos.slice(0, 5));

    const dur = nCuadros / FPS;
    const mezcla = mezclaAudio(a, inicio, dur, audiosHtml);
    fs.mkdirSync(path.dirname(a.o), { recursive: true });
    // objetivo de sonoridad: --lufs o "lufs" en el mezcla.json junto al sonidos.json
    let lufs = a.lufs !== undefined ? parseFloat(a.lufs) : null;
    if (lufs === null && a.sfx) { const m = path.join(path.dirname(path.resolve(a.sfx)), 'mezcla.json'); if (fs.existsSync(m)) { const v = JSON.parse(fs.readFileSync(m, 'utf8')).lufs; if (v !== undefined) lufs = parseFloat(v); } }
    const ff = ['-v', 'error', '-y', '-fflags', '+genpts', '-r', String(FPS), '-f', 'h264', '-i', temp];
    if (mezcla && lufs !== null) {
      // dos pasadas de loudnorm con pico real tope -1 dBTP: primero se mezcla a un wav, se mide, y se corrige
      const wav = temp.replace(/\.h264$/, '.wav'); temporales.push(wav);
      execFileSync('ffmpeg', ['-v', 'error', '-y', ...mezcla.inputs, '-filter_complex', mezcla.filtro.replace(/\[(\d+):a\]/g, (_, n) => `[${n - 1}:a]`), '-map', '[aout]', '-c:a', 'pcm_s24le', wav]);
      const obj = `I=${lufs}:TP=-1.0:LRA=11`;
      const r1 = require('child_process').spawnSync('ffmpeg', ['-hide_banner', '-i', wav, '-af', `loudnorm=${obj}:print_format=json`, '-f', 'null', '-'], { encoding: 'utf8' });
      const med = JSON.parse(r1.stderr.slice(r1.stderr.lastIndexOf('{'), r1.stderr.lastIndexOf('}') + 1));
      const af = `loudnorm=${obj}:measured_I=${med.input_i}:measured_TP=${med.input_tp}:measured_LRA=${med.input_lra}:measured_thresh=${med.input_thresh}:offset=${med.target_offset}:linear=true,aresample=48000`;
      console.log(`Sonoridad: medida ${med.input_i} LUFS / pico ${med.input_tp} dBTP -> objetivo ${lufs} LUFS, tope -1 dBTP`);
      ff.push('-i', wav, '-map', '0:v:0', '-map', '1:a:0', '-af', af, '-c:a', 'aac', '-b:a', '192k');
    } else if (mezcla) ff.push(...mezcla.inputs, '-filter_complex', mezcla.filtro, '-map', '0:v:0', '-map', '[aout]', '-c:a', 'aac', '-b:a', '192k');
    ff.push('-c:v', 'copy', '-movflags', '+faststart', '-t', String(dur), a.o);
    execFileSync('ffmpeg', ff, { stdio: 'inherit' });

    const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_entries', 'stream=codec_type,duration,r_frame_rate,pix_fmt,nb_read_frames', '-of', 'json', a.o]));
    const v = info.streams.find(s => s.codec_type === 'video'), au = info.streams.find(s => s.codec_type === 'audio');
    console.log(`OK ${a.o} · video ${(+v.duration).toFixed(3)} s · audio ${au ? (+au.duration).toFixed(3) + ' s' : 'no'} · ${v.r_frame_rate} fps · ${v.pix_fmt} · ${v.nb_read_frames} cuadros · total ${((Date.now() - T0) / 1000).toFixed(1)} s · temp máx en cola ${(maxEnCola / 1e6).toFixed(1)} MB`);
  } finally {
    await b.close().catch(() => {}); srv.close();
    salidaTemp.destroy(); for (const f of temporales) fs.rmSync(f, { force: true });
  }
})().catch(e => { console.error('ERROR', e.message); process.exit(1); });
