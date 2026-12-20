// Se inyecta en la página de la escena. Dibuja en un canvas 2D las capas HTML que están encima del canvas WebGL
// (gancho, letras, CTA, cualquier texto o caja), leyendo el DOM real en cada cuadro: estilos computados,
// geometría, transformaciones de GSAP y opacidad. Así no depende del estilo de un video puntual.
// Soporta: texto (fuente, color, borde -webkit-text-stroke, paint-order, text-shadow, letter-spacing, varias
// líneas), fondo de color liso con border-radius, opacity, visibility/display, transform (matriz 2D) con su origen.
// No soporta (avisa una vez): imágenes, SVG, gradientes, filtros.
(() => {
  const raiz = document.querySelector('[data-composition-id]');
  const gl = document.getElementById('gl');
  const avisados = new Set();
  const avisar = (m) => { if (!avisados.has(m)) { avisados.add(m); console.warn('[capas] ' + m); } };

  // HyperFrames muestra un .clip solo dentro de su ventana [data-start, data-start + data-duration)
  function clipActivo(el, t) {
    for (let e = el; e && e !== raiz; e = e.parentElement) {
      if (e.classList && e.classList.contains('clip') && e.dataset.start !== undefined) {
        const s = parseFloat(e.dataset.start), d = parseFloat(e.dataset.duration);
        if (t < s - 1e-6 || (Number.isFinite(d) && t >= s + d - 1e-6)) return false;
      }
    }
    return true;
  }

  function sombras(txt) {
    if (!txt || txt === 'none') return [];
    // "rgb(11, 10, 14) 0px 12px 0px, rgba(0, 0, 0, 0.35) 0px 14px 18px"
    return txt.split(/,(?![^(]*\))/).map((s) => {
      const color = (s.match(/rgba?\([^)]*\)|#[0-9a-f]+/i) || ['#000'])[0];
      const n = s.replace(color, '').trim().split(/\s+/).map(parseFloat);
      return { color, x: n[0] || 0, y: n[1] || 0, blur: n[2] || 0 };
    });
  }

  function lineasDeTexto(nodo) {
    // agrupa las palabras por línea según su caja en pantalla (sin transformaciones)
    const txt = nodo.textContent; const r = document.createRange(); const lineas = [];
    const re = /\S+\s*/g; let m;
    while ((m = re.exec(txt))) {
      r.setStart(nodo, m.index); r.setEnd(nodo, m.index + m[0].length);
      const rc = r.getClientRects()[0]; if (!rc) continue;
      let l = lineas.find((x) => Math.abs(x.top - rc.top) < 2);
      if (!l) { l = { top: rc.top, height: rc.height, left: rc.left, texto: '' }; lineas.push(l); }
      l.left = Math.min(l.left, rc.left); l.texto += m[0];
    }
    return lineas.map((l) => ({ ...l, texto: l.texto.replace(/\s+$/, '') }));
  }

  window.__dibujarCapas = function (ctx, t) {
    ctx.drawImage(gl, 0, 0);
    const base = raiz.getBoundingClientRect();
    // 1) elementos visibles encima del canvas, en orden de pintado (z-index de la capa de arriba, después DOM)
    const capas = [...raiz.children].filter((e) => e !== gl && !e.matches('audio,script,style,.fuente-carga,[data-layout-ignore]') && clipActivo(e, t));
    capas.sort((a, b) => (parseInt(getComputedStyle(a).zIndex) || 0) - (parseInt(getComputedStyle(b).zIndex) || 0));
    const elementos = [];
    for (const c of capas) for (const e of [c, ...c.querySelectorAll('*')]) {
      if (e.matches('audio,script,style,br') || !clipActivo(e, t)) continue;
      elementos.push(e);
    }
    // 2) se sacan un momento las transformaciones para medir la caja real, y se guardan para aplicarlas después
    const trans = new Map();
    for (const e of elementos) {
      const cs = getComputedStyle(e);
      if (cs.transform && cs.transform !== 'none') { trans.set(e, { m: new DOMMatrix(cs.transform), origen: cs.transformOrigin.split(' ').map(parseFloat), inline: e.style.transform }); }
    }
    for (const [e] of trans) e.style.transform = 'none';
    const medidas = new Map();
    for (const e of elementos) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none') continue;
      const r = e.getBoundingClientRect();
      const textos = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).flatMap(lineasDeTexto);
      medidas.set(e, { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height, textos: textos.map((l) => ({ ...l, top: l.top - base.top, left: l.left - base.left })) });
    }
    for (const [e, v] of trans) e.style.transform = v.inline;

    // 3) dibujo
    for (const e of elementos) {
      const med = medidas.get(e); if (!med) continue;
      const cs = getComputedStyle(e);
      if (cs.visibility === 'hidden') continue;
      let alfa = 1, cadena = [];
      for (let p = e; p && p !== raiz; p = p.parentElement) {
        alfa *= parseFloat(getComputedStyle(p).opacity);
        if (trans.has(p) && medidas.has(p)) cadena.unshift(p);
      }
      if (alfa < 0.005) continue;
      const fondo = cs.backgroundColor, tieneFondo = fondo && !/rgba\(.*,\s*0\)$/.test(fondo) && fondo !== 'transparent';
      if (cs.backgroundImage !== 'none') avisar('gradiente o imagen de fondo sin soporte: ' + (e.id || e.className));
      if (e.matches('img,svg,video,canvas')) { avisar('elemento sin soporte: ' + e.tagName); continue; }
      if (!tieneFondo && !med.textos.length) continue;
      ctx.save();
      ctx.globalAlpha = alfa;
      for (const p of cadena) {
        const mp = medidas.get(p), tr = trans.get(p);
        const ox = mp.x + tr.origen[0], oy = mp.y + tr.origen[1];
        ctx.translate(ox, oy); ctx.transform(tr.m.a, tr.m.b, tr.m.c, tr.m.d, tr.m.e, tr.m.f); ctx.translate(-ox, -oy);
      }
      if (tieneFondo) {
        ctx.fillStyle = fondo; ctx.beginPath();
        ctx.roundRect(med.x, med.y, med.w, med.h, parseFloat(cs.borderTopLeftRadius) || 0); ctx.fill();
      }
      if (med.textos.length) {
        const px = parseFloat(cs.fontSize);
        ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${px}px ${cs.fontFamily}`;
        ctx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.miterLimit = 2;
        const borde = parseFloat(cs.webkitTextStrokeWidth) || 0;
        const bordeColor = cs.webkitTextStrokeColor;
        const primeroBorde = cs.paintOrder.trim().startsWith('stroke'); // Chrome normaliza "stroke fill" a "stroke"
        const pintar = (l, y) => {
          const pasos = borde ? (primeroBorde ? ['s', 'f'] : ['f', 's']) : ['f'];
          for (const k of pasos) {
            if (k === 's') { ctx.lineWidth = borde; ctx.strokeStyle = bordeColor; ctx.strokeText(l.texto, l.left, y); }
            else { ctx.fillStyle = cs.color; ctx.fillText(l.texto, l.left, y); }
          }
        };
        const sh = sombras(cs.textShadow).reverse(); // la primera sombra de la lista va arriba
        for (const l of med.textos) {
          const m = ctx.measureText(l.texto);
          const y = l.top + (l.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
          for (const s of sh) { ctx.shadowColor = s.color; ctx.shadowOffsetX = s.x; ctx.shadowOffsetY = s.y; ctx.shadowBlur = s.blur; pintar(l, y); }
          ctx.shadowColor = 'transparent'; pintar(l, y);
        }
      }
      ctx.restore();
    }
  };
})();
