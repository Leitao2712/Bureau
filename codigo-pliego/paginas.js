// Reparte el documento en páginas sin tocarlo: calcula dónde acaba cada una y empuja lo que sobra con una hoja de estilos aparte.
// Las miniaturas, las vistas de lectura, la impresión y el PDF usan las mismas páginas (pinta), así que salen iguales.
const Paginas = {
  on: false, total: 1, inicios: [0], pags: [], GAP: 26, cortes: [], arreglos: new Map(),
  prepara(ed, hoja) { this.ed = ed; this.hoja = hoja; this.css = document.head.appendChild(document.createElement('style')); this.capa = hoja.appendChild(Object.assign(document.createElement('div'), { id: 'capa' })); this.med = hoja.appendChild(Object.assign(document.createElement('div'), { id: 'medidor', className: 'notasP' })); },
  quita() { this.css.textContent = ''; this.capa.textContent = ''; }, 
  altoNota(t, n) { const d = document.createElement('p'); d.textContent = n + '  ' + t; this.med.append(d); const h = d.offsetHeight; d.remove(); return h; },
  // unidades que no se pueden partir: cada línea de un párrafo, cada fila de una tabla, cada bloque especial
  unidades(z, y0) {
    const u = [], Y = v => (v - y0) / z, notas = el => [...el.querySelectorAll('.nota:not([data-fin])')];
    const lineas = (el, sel, sinHijos) => {
      const r = document.createRange(); let rs = [];
      if (sinHijos) for (const c of el.childNodes) { if (/^(UL|OL|TABLE)$/.test(c.nodeName)) continue; r.selectNode(c); rs.push(...r.getClientRects()); } else { r.selectNodeContents(el); rs = [...r.getClientRects()]; }
      rs = rs.filter(q => q.height > 1).sort((a, b) => a.top - b.top); const l = [];
      for (const q of rs) { const p = l.at(-1); if (p && q.top < p.b - Math.min(q.height, p.b - p.t) * .5) p.b = Math.max(p.b, q.bottom); else l.push({ t: q.top, b: q.bottom }); }
      const caja = el.getBoundingClientRect(), cab = /^H\d$/.test(el.nodeName), ns = notas(el).map(n => { const q = n.getBoundingClientRect(); return { n, y: (q.top + q.bottom) / 2 }; });
      if (!l.length) l.push({ t: caja.top, b: caja.bottom || caja.top + 16 });
      l.forEach((q, i) => u.push({ tipo: 'linea', el, sel, i, de: l.length, cab, top: Y(i ? (l[i - 1].b + q.t) / 2 : caja.top), bot: Y(q.b), notas: ns.filter(k => k.y <= q.b + 2 && (i === 0 || k.y > (l[i - 1].b + q.t) / 2 - 2)).map(k => k.n) }));
    };
    const caja = (c, s, tipo) => { const r = c.getBoundingClientRect(); u.push({ tipo, el: c, sel: s, cab: tipo === 'fila' && Modelo.cabeza(c), top: Y(r.top), bot: Y(r.bottom), notas: notas(c) }); };
    const baja = (el, sel) => { let k = 0; for (const c of el.children) { k++; const s = `${sel}>:nth-child(${k})`, T = c.nodeName; if (this.ajeno(c)) continue;
      if (c.classList.contains('salto')) { const r = c.getBoundingClientRect(); u.push({ tipo: 'salto', el: c, sel: s, top: Y(r.top), bot: Y(r.top), notas: [] }); }
      else if (c.classList.contains('cols')) caja(c, s, 'cols');
      else if (c.dataset.fin && !c.textContent.trim()) continue; // renglón invisible tras una hoja de etiquetas
      else if (/^(P|PRE|H\d)$/.test(T)) lineas(c, s);
      else if (/^(UL|OL)$/.test(T)) baja(c, s);
      else if (T === 'LI') { if ([...c.childNodes].some(n => !/^(UL|OL)$/.test(n.nodeName) && (n.nodeType === 1 || n.data?.trim()))) lineas(c, s, true); let j = 0; for (const h of c.children) { j++; if (/^(UL|OL)$/.test(h.nodeName)) baja(h, `${s}>:nth-child(${j})`); } }
      else if (T === 'TABLE') { let b = 0; for (const q of c.children) { b++; if (!/^T(HEAD|BODY|FOOT)$/.test(q.nodeName)) continue; [...q.rows].forEach((f, i) => caja(f, `${s}>:nth-child(${b})>:nth-child(${i + 1})`, 'fila')); } }
      else if (/^(BLOCKQUOTE|SECTION|ARTICLE)$/.test(T) || T === 'DIV' && !/\b(indice|marco)\b/.test(c.className)) baja(c, s);
      else caja(c, s, 'bloque'); } };
    baja(this.ed.getBody(), '#ed'); return u;
  },
  ajeno: c => c.hasAttribute('data-mce-bogus') || c.classList.contains('mce-resizehandle') || c.nodeName === 'DIV' && /ephox|mce-/.test(c.className),
  calcula(cfg, zoom) {
    this.cfg = cfg; this.zoom = zoom; this.quita(); this.cortes = []; if (!this.on) { this.total = 0; this.pags = []; Tinta.dibuja(); return; }
    const cols = new Map(); let r; for (let v = 0; v < 12; v++) { r = this.pasada(cfg, zoom, cols); if (!r) break; } Tinta.dibuja();
  },
  pasada(cfg, zoom, cols) {
    const mm = 96 / 25.4, H = (cfg.land ? cfg.pw : cfg.ph) * mm, mt = cfg.mt * mm, mb = cfg.mb * mm, C = H - mt - mb, cuerpo = this.ed.getBody(), PASO = H + this.GAP;
    const cssCols = [...cols.values()].map(c => c.css).join(''); this.css.textContent = cssCols; this.capa.textContent = '';
    const y0 = cuerpo.getBoundingClientRect().top, u = this.unidades(zoom, y0);
    const todas = [...cuerpo.querySelectorAll('.nota')], pie = todas.filter(n => !n.dataset.fin), fin = todas.filter(n => n.dataset.fin), nn = new Map([...pie.map((n, i) => [n, { i: i + 1, t: n.dataset.nota || '' }]), ...fin.map((n, i) => [n, { i: Modelo.romano(i + 1), t: n.dataset.nota || '' }])]);
    const altoN = n => { const k = nn.get(n); return k ? k.h ??= this.altoNota(k.t, k.i) : 0; }, hn = l => l.reduce((s, n) => s + altoN(n), 0);
    const cortes = [], pags = [{ T: 0, notas: [], finales: [] }]; let ini = mt, prim = 0, off = 0, hPag = 0, forz = false;
    const cierra = (y, notasFuera) => { const P = pags.at(-1); if (notasFuera) P.notas = P.notas.filter(n => !notasFuera.has(n)); P.fin = Math.max(P.T + H, y + mb); return P.fin + this.GAP; };
    for (let i = 0; i < u.length; i++) { const x = u[i]; if (x.tipo === 'salto') { forz = true; continue; }
      const lc = x.tipo === 'cols' && cols.get(x.el);
      if (lc && !forz && (i === prim || lc.modo === 'parcial')) { // columnas que ocupan varias páginas: Chrome las reparte y aquí solo se anotan
        const fr = [...x.el.children].flatMap(c => [...c.getClientRects()]).map(r => ({ t: (r.top - y0) / zoom, b: (r.bottom - y0) / zoom })), fila = t => Math.max(0, Math.floor((t - x.top + 4) / PASO)), nf = Math.max(0, ...fr.map(r => fila(r.t)));
        const porFila = Array.from({ length: nf + 1 }, () => []); for (const n of x.notas) { const q = n.getBoundingClientRect(); porFila[Math.min(nf, fila((q.top - y0) / zoom))].push(n); }
        const res = Math.max(0, ...porFila.map(hn)); if (res && !lc.res) { lc.res = res + 14; lc.css = this.cssCols(x, lc, C, PASO); return true; }
        const ult = Math.max(x.top, ...fr.filter(r => fila(r.t) === nf).map(r => r.b)); if (lc.sobra === undefined) { lc.sobra = Math.max(0, x.bot - ult) - (parseFloat(getComputedStyle(x.el).marginBottom) || 0); lc.css = this.cssCols(x, lc, C, PASO); return true; } x.bot = ult; // Chrome reserva la última fila entera: se recupera lo que sobra
        pags.at(-1).notas.push(...porFila[0]); hPag += hn(porFila[0]);
        for (let k = 1; k <= nf; k++) { const P = pags.at(-1), desde = P.T + mt + C; P.fin = P.T + H; const T = P.fin + this.GAP; cortes.push({ virtual: true, desde, hasta: T + mt }); pags.push({ T, notas: porFila[k], finales: [] }); ini = x.top + k * PASO; hPag = hn(porFila[k]); prim = i; }
        continue;
      }
      const h = hn(x.notas), tot = hPag + h, cabe = x.bot - ini <= C - (tot ? tot + 12 : 0) + 1;
      if (!forz && !lc && x.tipo === 'cols' && !cabe && CSS.supports('column-wrap', 'wrap')) { // no caben equilibradas en lo que queda de página
        const usado = x.top - ini, c = { u: usado, modo: 'pag' }; if (usado > 1 && C - usado - hPag > 70 && this.parcial(x, c, C - usado - (hPag ? hPag + 12 : 0), zoom)) c.modo = 'parcial';
        if (c.modo === 'parcial' || x.bot - x.top > C - 1) { c.css = this.cssCols(x, c, C, PASO); cols.set(x.el, c); return true; } // si caben enteras en una página nueva, pasan como un bloque más
      }
      if (!forz && (cabe && !lc || i === prim)) { hPag = tot; pags.at(-1).notas.push(...x.notas); continue; }
      let j = i;
      if (!forz) { if (x.tipo === 'linea' && x.i === 1 && j - 1 > prim) j--; while (j - 1 > prim && u[j - 1].cab && (u[j].i ?? 0) === 0) { j--; while (j - 1 > prim && u[j].i > 0) j--; } if (j <= prim) j = i; }
      forz = false; const q = u[j], T = cierra((u[j - 1]?.bot ?? 0) + off, new Set(u.slice(j, i).flatMap(k => k.notas))), suma = T + mt - (q.top + off);
      cortes.push({ q, j, suma, desde: q.top + off, hasta: T + mt }); off += suma; pags.push({ T, notas: [], finales: [] }); ini = q.top; prim = j; hPag = 0; i = j - 1;
    }
    // notas al final del documento
    if (fin.length) { let y = Math.max(mt, (u.at(-1)?.bot || 0) + off) + 22; for (const n of fin) { const h = altoN(n), P = pags.at(-1); if (y + h > P.T + H - mb - (P.notas.length ? hn(P.notas) + 12 : 0) && (P.finales.length || y > P.T + mt + 30)) { P.fin = Math.max(P.T + H, P.fin || 0); const T = P.fin + this.GAP; cortes.push({ virtual: true, desde: y, hasta: T + mt }); pags.push({ T, notas: [], finales: [] }); y = T + mt + 8; } pags.at(-1).finales.push({ n, y }); y += h; } }
    { const P = pags.at(-1); P.fin = Math.max(P.T + H, P.finales.length ? 0 : (u.at(-1)?.bot || 0) + off + mb); }
    // estilos: los cortes dentro de un mismo párrafo comparten un único elemento flotante con la forma de los huecos
    const reales = cortes.filter(c => !c.virtual);
    const pone = () => { const porEl = new Map(); this.arreglos = new Map(); let css = `${cssCols}#ed{min-height:${pags.at(-1).fin}px!important}`;
      for (const c of reales) if (c.q.tipo === 'linea' && c.q.i > 0) (porEl.get(c.q.el) || porEl.set(c.q.el, []).get(c.q.el)).push(c);
        else if (c.q.tipo === 'fila') { css += `${c.q.sel}>*{padding-top:${c.pad + c.suma}px!important}`; this.arreglos.set(c.q.el, { pad: c.pad + c.suma }); } else { css += `${c.q.sel}{margin-top:${c.mar + c.suma}px!important}`; this.arreglos.set(c.q.el, { mar: c.mar + c.suma }); }
      for (const [el, l] of porEl) { let ac = 0; const pt = []; for (const c of l) { const y = c.rel + ac + 1.5; pt.push(`0 ${y}px,100% ${y}px,100% ${y + c.suma}px,0 ${y + c.suma}px`); ac += c.suma; }
        const est = `float:left;width:100%;height:${l.at(-1).rel + ac}px;pointer-events:none;shape-outside:polygon(${pt.join(',')})`; css += `${l[0].q.sel}::before{content:"";${est}}`; this.arreglos.set(el, { ...this.arreglos.get(el), antes: est }); }
      this.css.textContent = css; };
    for (const c of reales) { const e = c.q.el, cs = getComputedStyle(e); if (c.q.tipo === 'fila') c.pad = parseFloat(getComputedStyle(e.cells[0]).paddingTop) || 0; else if (c.q.i > 0) c.rel = c.q.top - ((e.getBoundingClientRect().top - y0) / zoom + parseFloat(cs.paddingTop) + parseFloat(cs.borderTopWidth)); else { const a = e.previousElementSibling, m = parseFloat(cs.marginTop) || 0; c.mar = a && !this.ajeno(a) ? Math.max(m, parseFloat(getComputedStyle(a).marginBottom) || 0) : m; } }
    pone();
    for (let v = 0; v < 2 && reales.length; v++) { let ant = 0, mal = false; const u2 = this.unidades(zoom, y0); if (u2.length !== u.length) break; for (const c of reales) { const d = c.hasta + c.q.bot - c.q.top - u2[c.j].bot; if (Math.abs(d - ant) > .6) { c.suma += d - ant; mal = true; } ant = d; } if (!mal) break; pone(); }
    this.decora(cfg, pags, cortes, nn, hn, mt, mb); this.cortes = cortes; this.pags = pags; this.total = pags.length; this.inicios = pags.map(p => p.T); return false;
  },
  cssCols(x, c, C, PASO) { const alto = C - (c.res || 0), base = `${x.sel}{column-height:${alto}px!important;column-wrap:wrap!important;row-gap:${PASO - alto}px!important;column-fill:balance;pointer-events:none;${c.sobra === undefined ? '' : `margin-bottom:${-c.sobra}px!important;`}`, hij = `${x.sel}>*{pointer-events:auto}`; if (c.modo !== 'parcial') return base + '}' + hij; return base + `margin-top:${c.mar - c.u}px!important}` + hij + c.hijos; },
  parcial(x, c, A, zoom) { // reparte por bloques la primera fila de columnas, que empieza a media página
    const el = x.el, n = +el.dataset.n || 2, hs = [...el.children].map(e => { const cs = getComputedStyle(e); return { h: [...e.getClientRects()].reduce((s, r) => s + r.height, 0) / zoom, a: parseFloat(cs.marginTop), d: parseFloat(cs.marginBottom) }; });
    let col = 0, ac = 0, css = ''; const m0 = getComputedStyle(el), prev = el.previousElementSibling, mm = Math.max(parseFloat(m0.marginTop) || 0, prev ? parseFloat(getComputedStyle(prev).marginBottom) || 0 : 0); c.mar = mm;
    for (let k = 0; k < hs.length; k++) { const q = hs[k], g = ac ? Math.max(q.a, hs[k - 1].d) : 0; if (q.h > A - 2) return false;
      if (!k) { css += `${x.sel}>:nth-child(1){margin-top:${c.u}px!important}`; ac = q.h; continue; }
      if (ac + g + q.h > A - 2) { col++; css += `${x.sel}>:nth-child(${k + 1}){break-before:column;margin-top:${col < n ? c.u : 0}px!important}`; if (col >= n) { c.hijos = css; return true; } ac = q.h; } else ac += g + q.h; }
    return false;
  },
  decora(cfg, pags, cortes, nn, hn, mt, mb) { // fin de página, hueco, encabezado, pie y notas
    const f = document.createDocumentFragment(), pon = (cl, st, tx) => { const d = document.createElement('div'); d.className = cl; Object.assign(d.style, st); if (tx !== undefined) d.textContent = tx; f.append(d); return d; }, px = v => v + 'px', lat = { left: cfg.ml + (cfg.gut || 0) + 'mm', right: cfg.mr + 'mm' };
    const lg = Modelo.cabecera(cfg), MM = 96 / 25.4, logos = this.logos ||= [], lat0 = cfg.ml + (cfg.gut || 0);
    pags.forEach((p, i) => { const c = cortes[i]; if (c) { pon('blanco', { top: px(c.desde), height: px(c.hasta - c.desde) }); pon('hueco', { top: px(p.fin), height: px(this.GAP) }); }
      const num = String(i + 1), tx = s => Corr.cab(s).replace(/\{p\}/gi, num).replace(/\{t\}/gi, pags.length);
      if (lg) { const d = logos[i] ||= document.createElement('div'); if (d.src !== lg.src) { d.src = lg.src; d.className = 'cabi'; const im = new Image(); im.alt = ''; im.src = lg.src; d.replaceChildren(im); } Object.assign(d.style, { top: px(p.T + lg.y * MM), left: lat0 + lg.x + 'mm', width: lg.w + 'mm', height: px(lg.h * MM) }); f.append(d); }
      if (cfg.header) pon('cab', { top: px(lg ? p.T + lg.ty * MM : p.T + mt / 2 - 8), left: lat0 + (lg?.izq || 0) + 'mm', right: cfg.mr + (lg?.der || 0) + 'mm', textAlign: cfg.hal || 'left' }, tx(cfg.header));
      const pie = [cfg.footer && tx(cfg.footer), cfg.nums ? num : ''].filter(Boolean).join('   ·   '); if (pie) pon('piep', { top: px(p.fin - mb / 2 - 8), ...lat, textAlign: cfg.fal || 'center' }, pie);
      const caja = (l, top) => { const d = pon('notasP', { ...lat, top }); d.append(Object.assign(document.createElement('hr'))); for (const n of l) { const k = nn.get(n), q = document.createElement('p'); q.textContent = `${k.i}  ${k.t}`; d.append(q); } };
      if (p.notas.length) caja(p.notas, px(p.fin - mb - hn(p.notas) - 8)); if (p.finales.length) caja(p.finales.map(x => x.n), px(p.finales[0].y - 5)); });
    this.capa.append(f);
  },
  de(el, zoom = this.zoom) { const y = (el.getBoundingClientRect().top - this.ed.getBody().getBoundingClientRect().top) / zoom; let k = 0; while (this.inicios[k + 1] !== undefined && this.inicios[k + 1] <= y + 1) k++; return k + 1; },
  // copia suelta de una página, con todo en su sitio exacto
  cajas() { const z = this.zoom, o = this.ed.getBody().getBoundingClientRect(); return [...this.ed.getBody().children].filter(c => !this.ajeno(c)).map(c => { const r = c.getBoundingClientRect(); return { c, t: (r.top - o.top) / z, b: (r.bottom - o.top) / z, l: (r.left - o.left) / z, w: r.width / z }; }); },
  pinta(i, cajas = this.cajas()) {
    const P = this.pags[i], d = document.createElement('div'); d.className = 'pagina txt'; d.style.height = P.fin - P.T + 'px'; const flujo = document.createElement('div'); flujo.className = 'flujo'; d.append(flujo); let n = 0;
    for (const q of cajas) { if (q.b < P.T || q.t > P.fin) continue; // los bloques van seguidos, no sueltos, para que el texto rodee igual a imágenes y marcos
 const k = q.c.cloneNode(true), or = [q.c, ...q.c.querySelectorAll('*')], co = [k, ...k.querySelectorAll('*')];
      const pone = (el, a) => { const y = co[or.indexOf(el)]; if (!y) return; if (a.pad) for (const c of y.cells) c.style.setProperty('padding-top', a.pad + 'px', 'important'); if (a.mar !== undefined && (el !== q.c || n)) y.style.setProperty('margin-top', a.mar + 'px', 'important'); if (a.antes) y.prepend(Object.assign(document.createElement('i'), { style: a.antes })); };
      for (const [el, a] of this.arreglos) if (q.c === el || q.c.contains(el)) pone(el, a);
      if (q.c.classList.contains('cols')) { const cs = getComputedStyle(q.c); Object.assign(k.style, { columnHeight: cs.columnHeight, columnWrap: cs.columnWrap, rowGap: cs.rowGap }); [...q.c.children].forEach((h, n) => { const c = getComputedStyle(h); k.children[n].style.setProperty('margin-top', c.marginTop, 'important'); k.children[n].style.breakBefore = c.breakBefore; }); }
      if (q.c.classList.contains('cols')) k.style.setProperty('margin-bottom', getComputedStyle(q.c).marginBottom, 'important');
      for (const e of co) { e.removeAttribute('id'); e.removeAttribute('data-mce-selected'); e.removeAttribute('contenteditable'); }
      if (!n) { k.style.setProperty('margin-top', '0', 'important'); flujo.style.top = q.t - P.T + 'px'; } else if (q.c.classList.contains('cols')) k.style.setProperty('margin-top', getComputedStyle(q.c).marginTop, 'important'); n++; flujo.append(k); }
    const capa = document.createElement('div'); capa.className = 'capa'; for (const c of this.capa.children) { if (c.className === 'hueco') continue; const t = parseFloat(c.style.top); if (t > P.fin - 1 || t + (parseFloat(c.style.height) || 10) < P.T) continue; const k = c.cloneNode(true); k.style.top = t - P.T + 'px'; capa.append(k); }
    d.append(capa); return d;
  }
};
// Tabulaciones: cada tabulador es un hueco cuyo ancho depende de las marcas del párrafo
const Tabs = {
  coloca(raiz, zoom) {
    const ps = new Map(); for (const t of raiz.querySelectorAll('span.tab')) { const p = t.closest('p,h1,h2,h3,h4,li,td,th,pre') || raiz; (ps.get(p) || ps.set(p, []).get(p)).push(t); }
    if (!ps.size) return; const CM = 96 / 2.54, r = document.createRange();
    for (const [p, ts] of ps) { let st = []; try { st = JSON.parse(p.dataset.tabs || '[]'); } catch {} st = st.map(s => ({ ...s, x: s.p * CM })).sort((a, b) => a.x - b.x);
      const cs = getComputedStyle(p), caja = p.getBoundingClientRect(), base = caja.left - (p.nodeName === 'P' ? parseFloat(cs.marginLeft) * zoom : 0) + (/^T[DH]$|^LI$/.test(p.nodeName) ? parseFloat(cs.paddingLeft) * zoom : 0), der = (caja.right - base) / zoom;
      for (const t of ts) t.style.width = '2px';
      ts.forEach((t, i) => { const x = (t.getBoundingClientRect().left - base) / zoom, s = st.find(s => s.x > x + 2) || { x: (Math.floor((x + 2) / (1.25 * CM)) + 1) * 1.25 * CM, a: 'left', r: '' };
        let w = s.x - x; if (s.a !== 'left') { r.setStartAfter(t); if (ts[i + 1]) r.setEndBefore(ts[i + 1]); else r.setEnd(p, p.childNodes.length); const q0 = r.getClientRects()[0]; let an = 0; if (q0) for (const q of r.getClientRects()) if (Math.abs(q.top - q0.top) < q0.height / 2) an = Math.max(an, q.right - q0.left); an /= zoom;
          if (s.a === 'decimal') { const tx = r.toString(), m = /[.,](?=\d)/.exec(tx); if (m) { const c = t.style.width; an *= m.index / tx.length; const g = this.g ||= document.createElement('canvas').getContext('2d'); g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; an = g.measureText(tx.slice(0, m.index)).width; t.style.width = c; } }
          w -= s.a === 'center' ? an / 2 : an; }
        w = Math.max(3, Math.min(w, der - x - 1)); t.style.width = Math.round(w * 100) / 100 + 'px'; if (s.r) t.dataset.r = s.r; else delete t.dataset.r; }); }
  }
};
