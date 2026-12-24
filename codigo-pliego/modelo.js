// Convierte lo que hay en el editor en una lista de bloques que usan los exportadores a Word y PDF.
const Modelo = {
  src: im => im.src, // app.js lo sustituye: el editor guarda las imágenes como blob:
  PILAS: { calibri: 'Calibri,Carlito,sans-serif', carlito: 'Calibri,Carlito,sans-serif', aptos: 'Aptos,Carlito,sans-serif', cambria: 'Cambria,Caladea,serif', georgia: 'Georgia,Caladea,serif', garamond: 'Garamond,Caladea,serif', arial: 'Arial,Arimo,sans-serif', helvetica: 'Helvetica,Arimo,sans-serif', verdana: 'Verdana,Arimo,sans-serif', 'times new roman': "'Times New Roman',Tinos,serif", 'courier new': "'Courier New',Cousine,monospace", consolas: 'Consolas,Cousine,monospace' },
  pila(f) { f = f.replace(/[^\w \-À-ÿ]/g, ''); return Letras.css(f) || this.PILAS[f.toLowerCase()] || `'${f}',Carlito,sans-serif`; },
  hex(c) { // rgb(a) -> 'RRGGBB' o null si es transparente
    const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null;
    const v = m[1].split(/[ ,/]+/).map(Number); if (v.length > 3 && v[3] === 0) return null;
    return v.slice(0, 3).map(n => Math.round(n).toString(16).padStart(2, '0')).join('').toUpperCase();
  },
  pt: px => Math.round(parseFloat(px) * 0.75 * 10) / 10 || 0,
  fuente: f => (f || '').split(',')[0].replace(/["']/g, '').trim(),

  runs(nodo, bloque, out = []) {
    for (const n of nodo.childNodes) {
      if (n.nodeType === 3) {
        const t = n.data.replace(/\uFEFF|\u200B/g, ''); if (t) out.push({ t, ...this.estilo(n.parentElement, bloque) });
      } else if (n.nodeType !== 1 || n.hasAttribute('data-mce-bogus') && n.tagName !== 'BR') continue;
      else if (n.classList.contains('tab')) out.push({ tab: true, ...this.estilo(n.parentElement, bloque) });
      else if (n.classList.contains('marcador') && !n.textContent.replace(/[\u200B\uFEFF]/g, '')) out.push({ marca: n.dataset.marca, vacio: true });
      else if (n.classList.contains('campo')) { const o = Campo.lee(n); out.push({ t: Campo.nombre(o), campo: o, ...this.estilo(n.parentElement, bloque) }); }
      else if (n.classList.contains('nota')) out.push({ nota: n.dataset.nota || '', fin: !!n.dataset.fin, ...this.estilo(n.parentElement, bloque) });
      else if (n.tagName === 'BR') out.push({ br: true, bogus: n.hasAttribute('data-mce-bogus') });
      else if (n.tagName === 'IMG') { const u = this.src(n); if (/^data:image\/(png|jpe?g|gif)/.test(u)) out.push({ img: u, w: n.offsetWidth || +n.getAttribute('width') || n.naturalWidth, h: n.offsetHeight || +n.getAttribute('height') || n.naturalHeight, alt: n.alt, flot: getComputedStyle(n).float !== 'none' ? getComputedStyle(n).float : '' }); }
      else if (/^(UL|OL|TABLE)$/.test(n.tagName)) continue;
      else { const p = /^(P|DIV)$/.test(n.tagName); if (p && out.length) out.push({ br: true }); this.runs(n, bloque, out); }
    }
    return out;
  },
  estilo(el, bloque) {
    const cs = getComputedStyle(el), r = { font: this.fuente(cs.fontFamily), size: this.pt(cs.fontSize), color: this.hex(cs.color) || '000000' };
    if (+cs.fontWeight >= 600) r.b = true;
    if (cs.fontStyle === 'italic') r.i = true;
    for (let e = el; e && e !== bloque.parentElement; e = e.parentElement) {
      const c = getComputedStyle(e), d = c.textDecorationLine;
      if (d.includes('underline')) r.u = true;
      if (d.includes('line-through')) r.s = true;
      if (e.tagName === 'SUP') { r.sup = true; r.size = this.pt(getComputedStyle(e.parentElement).fontSize); }
      if (e.tagName === 'SUB') { r.sub = true; r.size = this.pt(getComputedStyle(e.parentElement).fontSize); }
      if (e.tagName === 'A' && e.getAttribute('href')) r.link = e.getAttribute('href');
      if (e === bloque) break;
      if (e.classList.contains('marcador')) r.marca ||= e.dataset.marca;
      if (e.classList.contains('coment')) { r.cid ||= e.dataset.cid; if (!e.style.backgroundColor) continue; }
      if (!r.hl) { const h = this.hex(c.backgroundColor); if (h) r.hl = h; }
    }
    return r;
  },
  parrafo(el, extra = {}) {
    const cs = getComputedStyle(el), runs = this.runs(el, el);
    while (runs.length && runs.at(-1).br) { runs.pop(); break; } // el <br> final solo sostiene la línea vacía
    const t = el.tagName, fs = parseFloat(cs.fontSize);
    const estilo = /^H[1-6]$/.test(t) ? 'h' + Math.min(4, +t[1]) : t === 'PRE' ? 'codigo' : el.classList.contains('titulo') ? 'titulo' : el.classList.contains('subtitulo') ? 'subtitulo' : el.closest('blockquote') ? 'cita' : 'normal';
    const lad = {}; for (const s of ['Top', 'Right', 'Bottom', 'Left']) { const w = this.pt(cs[`border${s}Width`]), k = cs[`border${s}Style`]; if (w && k !== 'none') lad[s.toLowerCase()] = { w, k, c: this.hex(cs[`border${s}Color`]) || '000000', p: this.pt(cs[`padding${s}`]) }; }
    const conB = Object.keys(lad).length > 0 || el.dataset.borde; let sangria = (conB ? 0 : this.pt(cs.paddingLeft)) + this.pt(cs.marginLeft); let tabs; try { tabs = JSON.parse(el.dataset.tabs || 'null'); } catch {}
    if (estilo === 'cita') sangria += 28;
    return { k: 'p', estilo, runs, al: { center: 'center', right: 'right', end: 'right', justify: 'justify' }[cs.textAlign] || 'left', sangria: estilo === 'codigo' ? 0 : sangria,
      lh: Math.round(parseFloat(cs.lineHeight) / fs / 1.2 * 100) / 100 || 1.15, antes: this.pt(cs.marginTop), desp: this.pt(cs.marginBottom), der: t === 'LI' || /^T[DH]$/.test(t) ? 0 : (conB ? 0 : this.pt(cs.paddingRight)) + this.pt(cs.marginRight), prim: this.pt(cs.textIndent), bordes: /^(P|H\d)$/.test(t) && Object.keys(lad).length ? lad : null, fondo: /^(P|H\d)$/.test(t) ? this.hex(cs.backgroundColor) : null, tabs, fin: el.dataset.fin ? 1 : 0, tinta: el.dataset.tinta ? Tinta.lee(el) : null, cap: el.dataset.cap ? { m: el.dataset.cap, l: +el.dataset.capl || 3 } : null, vacio: this.pt(cs.fontSize), alto: el.offsetHeight * .75, ...extra };
  },
  lista(el, nivel, id, out) {
    let n = +el.getAttribute('start') || 1;
    const fmt = getComputedStyle(el).listStyleType;
    for (const li of el.children) {
      if (/^(UL|OL)$/.test(li.tagName)) { this.lista(li, nivel + 1, id, out); continue; }
      if (li.tagName !== 'LI') continue;
      const solo = [...li.childNodes].some(c => c.nodeType === 3 && c.data.trim() || c.nodeType === 1 && !/^(UL|OL)$/.test(c.tagName));
      if (solo) out.push(this.parrafo(li, { sangria: 0, lista: { ord: el.tagName === 'OL', fmt, nivel, id, n } }));
      n++;
      for (const c of li.children) if (/^(UL|OL)$/.test(c.tagName)) this.lista(c, nivel + 1, id, out); else if (c.tagName === 'TABLE') out.push(this.tabla(c));
    }
  },
  cabeza(f) { // ¿es la fila de títulos de su tabla? No debe quedarse sola a pie de página
    if (f.rowIndex || f.closest('table').rows.length < 2 || !f.cells.length) return false; return [...f.cells].every(c => c.tagName === 'TH') || [...f.cells].every(c => { const h = c.style.backgroundColor && this.hex(getComputedStyle(c).backgroundColor); return h && parseInt(h.slice(0, 2), 16) * .3 + parseInt(h.slice(2, 4), 16) * .59 + parseInt(h.slice(4), 16) * .11 < 150; });
  },
  tabla(t) {
    const filas = [...t.rows].map(r => ({ alto: r.style.height ? r.offsetHeight * .75 : 0, cab: !!r.closest('thead') || [...r.cells].every(c => c.tagName === 'TH') || this.cabeza(r), celdas: [...r.cells].map(c => {
      const cs = getComputedStyle(c); const bc = /border/.test(c.getAttribute('style') || '') ? Object.fromEntries(['Top', 'Right', 'Bottom', 'Left'].map(l => [l.toLowerCase(), { w: cs[`border${l}Style`] === 'none' ? 0 : this.pt(cs[`border${l}Width`]), k: cs[`border${l}Style`], c: this.hex(cs[`border${l}Color`]) || '000000' }])) : null; return { borde: bc, cs: c.colSpan, rs: c.rowSpan, w: c.offsetWidth, bg: this.hex(cs.backgroundColor), va: cs.verticalAlign, pad: c.dataset.e || c.dataset.pad || c.style.padding ? ['Top', 'Right', 'Bottom', 'Left'].map(l => this.pt(cs['padding' + l])) : null, bloques: this.bloques(c) };
    }) }));
    // rejilla: qué celda ocupa cada posición y cuánto mide cada columna
    const g = filas.map(() => []); let nc = 0; const an = [];
    filas.forEach((f, y) => { let x = 0; for (const c of f.celdas) { while (g[y][x]) x++; c.x = x; for (let j = 0; j < c.rs && g[y + j]; j++) for (let i = 0; i < c.cs; i++) g[y + j][x + i] = c; if (c.cs === 1) an[x] ||= c.w; x += c.cs; nc = Math.max(nc, x); } });
    const eq = t.dataset.etq && (() => { try { const q = JSON.parse(t.dataset.etq); return q.w.length === nc && q.h.length === filas.length ? q : null; } catch { return null; } })(); if (eq) { filas.forEach((f, y) => { f.alto = eq.h[y] * 72 / 25.4; f.cab = false; f.exacto = true; }); return { k: 't', etq: true, alto: t.offsetHeight * .75, filas, rejilla: g, anchos: eq.w.map(w => w * 72 / 25.4), total: eq.w.reduce((a, b) => a + b, 0) * 72 / 25.4, borde: !t.hasAttribute('data-sinborde'), al: 'left' }; }
    const med = t.offsetWidth / nc || 60; for (let i = 0; i < nc; i++) an[i] ||= med;
    return { k: 't', alto: t.offsetHeight * .75, filas, rejilla: g, anchos: an.map(w => w * .75), total: an.reduce((a, b) => a + b, 0) * .75, borde: !t.hasAttribute('data-sinborde') && t.getAttribute('border') !== '0', al: getComputedStyle(t).marginLeft !== '0px' && t.style.marginLeft === 'auto' ? 'center' : 'left' };
  },
  bloques(raiz) {
    const out = []; let suelto = null;
    const cierra = () => { if (suelto) { const p = raiz.ownerDocument.createElement('span'); out.push(this.sueltos(raiz, suelto)); suelto = null; } };
    for (const n of raiz.childNodes) {
      const T = n.tagName;
      if (n.nodeType === 1 && /^(P|H[1-6]|PRE|UL|OL|TABLE|BLOCKQUOTE|DIV|HR|SECTION|ARTICLE|FIGURE)$/.test(T)) {
        cierra();
        if (n.hasAttribute('data-mce-bogus')) continue;
        if (n.classList.contains('salto')) out.push({ k: 'salto' });
        else if (n.classList.contains('indice')) out.push({ k: 'indice', de: n.dataset.de || '', items: [...n.querySelectorAll('span')].map(s => ({ t: s.firstChild?.data || '', p: s.querySelector('em')?.textContent || '' })) });
        else if (n.classList.contains('cols')) out.push({ k: 'cols', n: +n.dataset.n || 2, sep: this.pt(getComputedStyle(n).columnGap) || 28, bloques: this.bloques(n) });
        else if (n.classList.contains('marco')) { const c = getComputedStyle(n); out.push({ k: 'marco', al: c.float !== 'none' ? c.float : n.style.marginLeft === 'auto' && n.style.marginRight === 'auto' ? 'center' : 'none', w: n.offsetWidth * .75, bg: this.hex(c.backgroundColor), borde: { w: this.pt(c.borderTopWidth), k: c.borderTopStyle, c: this.hex(c.borderTopColor) || '000000' }, bloques: this.bloques(n) }); }
        else if (/^(P|H|PRE)/.test(T) && T !== 'HR') out.push(this.parrafo(n));
        else if (T === 'HR') out.push({ k: 'hr' });
        else if (T === 'TABLE') out.push(this.tabla(n));
        else if (/^(UL|OL)$/.test(T)) { const l = []; this.lista(n, 0, 'L' + ++this.cont, l); out.push(...l); if (l.length) l.at(-1).desp = 8; }
        else out.push(...this.bloques(n));
      } else if (n.nodeType === 1 || n.nodeType === 3 && n.data.trim()) (suelto ||= []).push(n);
    }
    cierra(); return out;
  },
  sueltos(raiz, nodos) { // texto directo dentro de una celda o cita, sin <p>
    const falso = { childNodes: nodos }, p = this.parrafo(raiz, { sangria: 0, antes: 0, desp: 0 });
    p.runs = this.runs(falso, raiz); while (p.runs.length && p.runs.at(-1).br) p.runs.pop();
    return p;
  },
  leer(ed) { this.cont = 0; const b = this.bloques(ed); let n = 0, m = 0; this.cada(b, r => { if (r.nota !== undefined) r.n = r.fin ? ++m : ++n; }); return b; },
  cada(bl, fn, raiz) { for (const b of bl) { const z = raiz || b; if (b.runs) for (const r of b.runs) fn(r, z); if (b.filas) for (const f of b.filas) for (const c of f.celdas) this.cada(c.bloques, fn, z); if (b.bloques) this.cada(b.bloques, fn, z); } },
  // imagen del encabezado: medidas en mm desde el borde de la hoja. La usan la pantalla, el PDF, Word y OpenOffice.
  cabecera(c) { const g = c.himg; if (!g?.src) return null; const A = 4.2, W = (c.land ? c.ph : c.pw) - c.ml - c.mr - (c.gut || 0), pila = !!c.header && g.a === 'center' && c.hal === 'center', alto = pila ? g.h + 1.5 + A : g.h, y = Math.max(5, (c.mt - alto) / 2), r = v => Math.round(v * 100) / 100;
    return { ...g, y: r(y), ty: r(pila ? y + g.h + 1.5 : Math.max(1, y + (g.h - A) / 2)), x: r(g.a === 'right' ? W - g.w : g.a === 'center' ? (W - g.w) / 2 : 0), izq: g.a === 'left' ? r(g.w + 4) : 0, der: g.a === 'right' ? r(g.w + 4) : 0, falta: Math.ceil((5 + alto + 4) * 10) / 10 }; },
  inicial: t => /^[^\p{L}\p{N}\s]*[\p{L}\p{N}]?/u.exec(t)[0] || [...t][0] || '', // la letra capitular incluye las comillas o el signo que la preceda
  romano: n => [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, ''),
  ordinal(n, f = '') { let t = '' + n; if (/alpha|latin/.test(f)) { t = ''; while (n > 0) { t = String.fromCharCode(97 + (n - 1) % 26) + t; n = (n - 1) / 26 | 0; } } else if (/roman/.test(f)) t = this.romano(n); return /upper/.test(f) ? t.toUpperCase() : t; },
  comentarios(ed) { const m = new Map(); for (const e of ed.querySelectorAll('.coment')) { const c = m.get(e.dataset.cid); if (c) c.els.push(e); else m.set(e.dataset.cid, { cid: e.dataset.cid, t: e.dataset.coment || '', autor: e.dataset.autor || '', fecha: +e.dataset.fecha || 0, els: [e] }); } return [...m.values()]; }
};
