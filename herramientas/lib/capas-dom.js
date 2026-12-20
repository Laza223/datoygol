// Se inyecta en la página de la escena. Pinta en un canvas 2D la composición entera leyendo el DOM real en
// cada cuadro, así no depende del estilo de un video puntual:
//  - el canvas WebGL donde esté (aunque vaya adentro de un bloque que se sacude),
//  - texto (fuente, color, borde -webkit-text-stroke, paint-order, text-shadow, letter-spacing, varias líneas),
//  - fondos de color liso con border-radius y degradados radial-gradient / linear-gradient,
//  - SVG (cómic: estrellas, líneas, polvo), convertidos a imagen tal como están en ese cuadro,
//  - opacity, visibility/display, transform (matriz 2D con su origen), overflow: hidden, z-index,
//  - la ventana de tiempo de cada .clip de HyperFrames.
// No soporta (avisa una vez): <img>, <video>, filtros CSS, máscaras.
(() => {
  const raiz = document.querySelector('[data-composition-id]');
  const avisados = new Set();
  const avisar = (m) => { if (!avisados.has(m)) { avisados.add(m); console.warn('[capas] ' + m); } };
  const IGNORAR = 'audio,script,style,br,template,.fuente-carga,[data-layout-ignore]';

  function clipActivo(e, t) {
    if (!e.classList || !e.classList.contains('clip') || e.dataset.start === undefined) return true;
    const s = parseFloat(e.dataset.start), d = parseFloat(e.dataset.duration);
    return !(t < s - 1e-6 || (Number.isFinite(d) && t >= s + d - 1e-6));
  }

  function sombras(txt) {
    if (!txt || txt === 'none') return [];
    return partes(txt).map((s) => {
      const color = (s.match(/rgba?\([^)]*\)|#[0-9a-f]+/i) || ['#000'])[0];
      const n = s.replace(color, '').trim().split(/\s+/).map(parseFloat);
      return { color, x: n[0] || 0, y: n[1] || 0, blur: n[2] || 0 };
    });
  }

  function lineasDeTexto(nodo, bx, by) {
    const txt = nodo.textContent; const r = document.createRange(); const lineas = [];
    const re = /\S+\s*/g; let m;
    while ((m = re.exec(txt))) {
      r.setStart(nodo, m.index); r.setEnd(nodo, m.index + m[0].length);
      const rc = r.getClientRects()[0]; if (!rc) continue;
      let l = lineas.find((x) => Math.abs(x.top - (rc.top - by)) < 2);
      if (!l) { l = { top: rc.top - by, height: rc.height, left: rc.left - bx, texto: '' }; lineas.push(l); }
      l.left = Math.min(l.left, rc.left - bx); l.texto += m[0];
    }
    return lineas.map((l) => ({ ...l, texto: l.texto.replace(/\s+$/, '') }));
  }

  // ---------- degradados ----------
  function paradas(lista) {
    return lista.map((p) => {
      const color = (p.match(/rgba?\([^)]*\)|#[0-9a-f]+|transparent|[a-z]+/i) || ['#000'])[0];
      const pos = (p.replace(color, '').match(/-?[\d.]+%/) || [null])[0];
      return { color, pos: pos === null ? null : parseFloat(pos) / 100 };
    }).map((p, i, a) => ({ ...p, pos: p.pos ?? (a.length > 1 ? i / (a.length - 1) : 0) }));
  }
  // corta por las comas de primer nivel (las de adentro de rgba(...) o de un gradient(...) no cuentan)
  function partes(cuerpo) {
    const out = []; let nivel = 0, desde = 0;
    for (let i = 0; i < cuerpo.length; i++) {
      const c = cuerpo[i];
      if (c === '(') nivel++; else if (c === ')') nivel--;
      else if (c === ',' && nivel === 0) { out.push(cuerpo.slice(desde, i).trim()); desde = i + 1; }
    }
    out.push(cuerpo.slice(desde).trim());
    return out.filter(Boolean);
  }
  function pintarDegradado(ctx, bg, x, y, w, h) {
    const m = bg.match(/^(repeating-)?(radial|linear)-gradient\((.*)\)$/);
    if (!m || m[1]) { avisar('fondo sin soporte: ' + bg.slice(0, 60)); return; }
    let ps = partes(m[3]);
    if (m[2] === 'linear') {
      let ang = 180; // "to bottom" por defecto
      if (/deg$|^to /.test(ps[0])) {
        const d = ps.shift();
        const lados = { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270 };
        ang = d.endsWith('deg') ? parseFloat(d) : (lados[d] ?? 180);
      }
      const a = (ang * Math.PI) / 180, dx = Math.sin(a), dy = -Math.cos(a);
      const L = Math.abs(w * dx) + Math.abs(h * dy), cx = x + w / 2, cy = y + h / 2;
      const g = ctx.createLinearGradient(cx - (dx * L) / 2, cy - (dy * L) / 2, cx + (dx * L) / 2, cy + (dy * L) / 2);
      for (const p of paradas(ps)) g.addColorStop(Math.min(1, Math.max(0, p.pos)), p.color);
      ctx.fillStyle = g; ctx.fillRect(x, y, w, h); return;
    }
    // radial: "[ellipse|circle] [rx ry] [at px py]"
    let rx = w / 2, ry = h / 2, cx = x + w / 2, cy = y + h / 2;
    if (!/^(rgba?|#|transparent)/.test(ps[0]) && /at |%|px|ellipse|circle|closest|farthest/.test(ps[0])) {
      const forma = ps.shift();
      const [tam, en] = forma.split(' at ');
      const v = (s, ref) => (s.endsWith('%') ? (parseFloat(s) / 100) * ref : parseFloat(s));
      const t = (tam || '').replace(/ellipse|circle/, '').trim().split(/\s+/).filter(Boolean);
      if (t.length && !/closest|farthest/.test(t[0])) { rx = v(t[0], w); ry = t[1] ? v(t[1], h) : rx; }
      else { rx = (w / 2) * Math.SQRT2; ry = (h / 2) * Math.SQRT2; } // farthest-corner (lo de siempre)
      if (en) { const c = en.trim().split(/\s+/); cx = x + v(c[0], w); cy = y + v(c[1] ?? '50%', h); }
    }
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    for (const p of paradas(ps)) g.addColorStop(Math.min(1, Math.max(0, p.pos)), p.color);
    ctx.fillStyle = g;
    ctx.fillRect(x - cx, (y - cy) * (rx / ry), w, h * (rx / ry));
    ctx.restore();
  }

  // ---------- SVG -> imagen (con margen, porque el cómic usa overflow: visible) ----------
  // Devuelve { img, x, y, w, h } en píxeles relativos a la caja del <svg>: el recuadro cubre lo que el SVG dibuja
  // de verdad (getBBox + margen para bordes), que puede salirse mucho de su caja (overflow: visible).
  async function imagenSvg(svg, w, h) {
    const vb = (svg.getAttribute('viewBox') || `0 0 ${w} ${h}`).split(/[\s,]+/).map(parseFloat);
    const sx = w / vb[2], sy = h / vb[3];
    if (!isFinite(sx) || !isFinite(sy)) return null;
    let bb; try { bb = svg.getBBox(); } catch { bb = null; }
    if (!bb || !(bb.width || bb.height)) return null;
    const m = 30 / Math.min(sx, sy); // margen para bordes y puntas redondeadas
    const ux = bb.x - m, uy = bb.y - m, uw = bb.width + 2 * m, uh = bb.height + 2 * m;
    const c = svg.cloneNode(true);
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    c.setAttribute('viewBox', `${ux} ${uy} ${uw} ${uh}`);
    c.setAttribute('width', uw * sx); c.setAttribute('height', uh * sy);
    c.setAttribute('preserveAspectRatio', 'none');
    c.removeAttribute('style'); // posición y opacidad de la caja ya las pone el pintor
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: 'image/svg+xml' }));
    try {
      const img = new Image(); img.src = url; await img.decode();
      return { img, x: (ux - vb[0]) * sx, y: (uy - vb[1]) * sy, w: uw * sx, h: uh * sy };
    } finally { URL.revokeObjectURL(url); }
  }

  // ---------- pintor ----------
  window.__dibujarCapas = async function (ctx, t) {
    const base = raiz.getBoundingClientRect();
    // 1) elementos activos (HTML; los SVG van enteros como imagen)
    const activos = [];
    (function juntar(e) {
      for (const h of e.children) {
        if (h.matches(IGNORAR) || !clipActivo(h, t)) continue;
        activos.push(h);
        if (!(h instanceof SVGElement) && !h.matches('canvas')) juntar(h);
      }
    })(raiz);
    // 2) se sacan un momento las transformaciones para medir las cajas reales
    const trans = new Map();
    for (const e of [raiz, ...activos]) {
      const cs = getComputedStyle(e);
      if (cs.transform && cs.transform !== 'none') trans.set(e, { m: new DOMMatrix(cs.transform), origen: cs.transformOrigin.split(' ').map(parseFloat), inline: e.style.transform });
    }
    for (const [e] of trans) e.style.transform = 'none';
    const med = new Map();
    for (const e of [raiz, ...activos]) {
      const r = e.getBoundingClientRect();
      const textos = e instanceof SVGElement ? [] : [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).flatMap((n) => lineasDeTexto(n, base.left, base.top));
      med.set(e, { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height, textos });
    }
    for (const [e, v] of trans) e.style.transform = v.inline;

    ctx.save(); ctx.fillStyle = getComputedStyle(document.body).backgroundColor || '#000'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
    await pintar(ctx, raiz, med, trans);
  };

  async function pintar(ctx, e, med, trans) {
    const cs = getComputedStyle(e);
    if (cs.display === 'none') return;
    const m = med.get(e); if (!m) return;
    const op = parseFloat(cs.opacity);
    if (op < 0.003) return;
    ctx.save();
    ctx.globalAlpha *= op;
    const tr = trans.get(e);
    if (tr) {
      const ox = m.x + tr.origen[0], oy = m.y + tr.origen[1];
      ctx.translate(ox, oy); ctx.transform(tr.m.a, tr.m.b, tr.m.c, tr.m.d, tr.m.e, tr.m.f); ctx.translate(-ox, -oy);
    }
    if (cs.filter !== 'none') avisar('filtro CSS sin soporte: ' + (e.id || e.className));
    const visible = cs.visibility !== 'hidden';
    if (visible) {
      if (e.matches('canvas')) ctx.drawImage(e, m.x, m.y, m.w, m.h);
      else if (e instanceof SVGSVGElement) {
        if (m.w && m.h) { const r = await imagenSvg(e, m.w, m.h); if (r) ctx.drawImage(r.img, m.x + r.x, m.y + r.y, r.w, r.h); }
      } else if (e.matches('img,video')) avisar('elemento sin soporte: ' + e.tagName);
      else {
        const radio = parseFloat(cs.borderTopLeftRadius) || 0;
        const fondo = cs.backgroundColor;
        if (fondo && fondo !== 'transparent' && !/,\s*0\)$/.test(fondo)) { ctx.fillStyle = fondo; ctx.beginPath(); ctx.roundRect(m.x, m.y, m.w, m.h, radio); ctx.fill(); }
        if (cs.backgroundImage !== 'none') for (const capa of partes(cs.backgroundImage).reverse()) pintarDegradado(ctx, capa, m.x, m.y, m.w, m.h);
        if (m.textos.length) pintarTexto(ctx, cs, m.textos);
      }
    }
    {
      if (cs.overflow === 'hidden' || cs.overflowX === 'hidden' || cs.overflowX === 'clip') { ctx.beginPath(); ctx.rect(m.x, m.y, m.w, m.h); ctx.clip(); }
      if (!(e instanceof SVGElement) && !e.matches('canvas')) {
        const hijos = [...e.children].filter((h) => med.has(h));
        const z = (h) => { const v = parseInt(getComputedStyle(h).zIndex); return Number.isFinite(v) ? v : 0; };
        for (const { h } of hijos.map((h, i) => ({ h, i, z: z(h) })).sort((a, b) => a.z - b.z || a.i - b.i)) await pintar(ctx, h, med, trans);
      }
    }
    ctx.restore();
  }

  function pintarTexto(ctx, cs, textos) {
    const px = parseFloat(cs.fontSize);
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${px}px ${cs.fontFamily}`;
    ctx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    const borde = parseFloat(cs.webkitTextStrokeWidth) || 0;
    const primeroBorde = cs.paintOrder.trim().startsWith('stroke'); // Chrome normaliza "stroke fill" a "stroke"
    const pintarLinea = (l, y) => {
      for (const k of borde ? (primeroBorde ? 'sf' : 'fs') : 'f') {
        if (k === 's') { ctx.lineWidth = borde; ctx.strokeStyle = cs.webkitTextStrokeColor; ctx.strokeText(l.texto, l.left, y); }
        else { ctx.fillStyle = cs.webkitTextFillColor || cs.color; ctx.fillText(l.texto, l.left, y); }
      }
    };
    const sh = sombras(cs.textShadow).reverse(); // la primera sombra de la lista va arriba
    const tt = cs.textTransform;
    const caso = (x) => tt === 'uppercase' ? x.toUpperCase() : tt === 'lowercase' ? x.toLowerCase() : tt === 'capitalize' ? x.replace(/(^|\s)(\S)/g, (_, a, b) => a + b.toUpperCase()) : x;
    for (const l0 of textos) {
      const l = { ...l0, texto: caso(l0.texto) };
      const mt = ctx.measureText(l.texto);
      const y = l.top + (l.height - (mt.fontBoundingBoxAscent + mt.fontBoundingBoxDescent)) / 2 + mt.fontBoundingBoxAscent;
      for (const s of sh) { ctx.shadowColor = s.color; ctx.shadowOffsetX = s.x; ctx.shadowOffsetY = s.y; ctx.shadowBlur = s.blur; pintarLinea(l, y); }
      ctx.shadowColor = 'transparent'; pintarLinea(l, y);
    }
  }
})();
