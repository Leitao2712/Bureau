// Exportador a Word (.docx y .dotx) con docx.js. Las librerías se cargan solo al usarlas.
const Exportar = {
  _js: {},
  js(u) { // versión en un solo archivo: la librería viene dentro de la página
    const d = document.getElementById(u); if (d) { if (!d.hecho) { d.hecho = 1; const s = document.createElement('script'); s.textContent = d.textContent; document.head.append(s); } return Promise.resolve(); }
    return this._js[u] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { delete this._js[u]; no(new Error('No se pudo cargar un componente. Comprueba la conexión.')); }; document.head.append(s); }); },
  bytes(durl) { const b = atob(durl.split(',')[1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; },
  enlace: h => /^(https?:|mailto:|tel:)/i.test(h),

  async docx(bl, cfg, nombre, titulos, coms = [], plantilla = false) {
    await this.js('lib/docx.js');
    const D = window.docx, tw = v => Math.round(v * 20), AL = { left: 'left', center: 'center', right: 'right', justify: 'both' };
    const H = { h1: 'Heading1', h2: 'Heading2', h3: 'Heading3', h4: 'Heading4', titulo: 'Title', subtitulo: 'Subtitle', cita: 'Quote', codigo: 'Codigo' };
    const nums = {}, F = { decimal: 'decimal', 'lower-alpha': 'lowerLetter', 'upper-alpha': 'upperLetter', 'lower-latin': 'lowerLetter', 'upper-latin': 'upperLetter', 'lower-roman': 'lowerRoman', 'upper-roman': 'upperRoman' };
    const VI = { circle: '○', square: '▪', disc: '•' };
    let util = ((cfg.land ? cfg.ph : cfg.pw) - cfg.ml - cfg.mr - (cfg.gut || 0)) * 72 / 25.4; const util0 = util, finales = {}, marcas = new Set(), nomMarca = m => 'm_' + m.normalize('NFD').replace(/[^\w]+/g, '_').slice(0, 36);
    const nivel = l => { const c = nums[l.id] ||= []; c[l.nivel] ||= l; return { reference: l.id, level: Math.min(8, l.nivel) }; };
    const pies = {}, cid = new Map(coms.map((c, i) => [c.cid, i])), pri = new Map(), ult = new Map(); Modelo.cada(bl, r => { if (r.cid && cid.has(r.cid)) { if (!pri.has(r.cid)) pri.set(r.cid, r); ult.set(r.cid, r); } });
    const run = r => { const n = cid.get(r.cid); let x = [].concat(run0(r)); if (r.marca && !marcas.has(r.marca)) { marcas.add(r.marca); x = [new D.Bookmark({ id: nomMarca(r.marca), children: x })]; } if (n === undefined) return x; if (pri.get(r.cid) === r) x.unshift(new D.CommentRangeStart(n)); if (ult.get(r.cid) === r) x.push(new D.CommentRangeEnd(n), new D.TextRun({ children: [new D.CommentReference(n)] })); return x; };
    const camposW = [], ficha = o => '\uE000' + (camposW.push(o) - 1) + '\uE001'; // los campos de combinación se escriben al final, en el XML
    const run0 = r => {
      if (r.vacio) return []; if (r.tab) return new D.TextRun({ children: [new D.Tab()], font: r.font, size: Math.round(r.size * 2), color: r.color });
      if (r.fin) { finales[r.n] = { children: [new D.Paragraph({ spacing: { after: 0, line: 240 }, children: [new D.TextRun({ text: ' ' + r.nota, size: 18, font: cfg.font })] })] }; return new D.EndnoteReferenceRun(r.n); }
      if (r.nota !== undefined) { pies[r.n] = { children: [new D.Paragraph({ spacing: { after: 0, line: 240 }, children: [new D.TextRun({ text: ' ' + r.nota, size: 18, font: cfg.font })] })] }; return new D.FootnoteReferenceRun(r.n); }
      if (r.br) return new D.TextRun({ break: 1 });
      if (r.img) { const tipo = /^data:image\/(\w+)/.exec(r.img)[1].replace('jpeg', 'jpg'); const m = Math.min(1, util / .75 / (r.w || 1)); return new D.ImageRun({ type: tipo, data: this.bytes(r.img), transformation: { width: Math.round(r.w * m), height: Math.round(r.h * m) }, floating: r.flot ? { horizontalPosition: { relative: 'margin', align: r.flot }, verticalPosition: { relative: 'paragraph', offset: 0 }, wrap: { type: 1, side: 'bothSides' }, margins: { left: 114300, right: 114300, top: 0, bottom: 57150 } } : undefined, altText: { name: 'Imagen', title: r.alt || 'Imagen', description: r.alt || '' } }); }
      if (r.campo) r = { ...r, t: ficha(r.campo) };
      const o = { text: r.t, bold: !!r.b, italics: !!r.i, strike: r.s, underline: r.u ? {} : undefined, superScript: r.sup, subScript: r.sub, font: r.font, size: Math.round(r.size * 2), color: r.color };
      if (r.hl) o.shading = { type: 'clear', color: 'auto', fill: r.hl };
      const trozos = r.t.split(/\n/); // saltos dentro de texto preformateado
      const t = trozos.length > 1 ? trozos.map((x, i) => new D.TextRun({ ...o, text: x, break: i ? 1 : 0 })) : new D.TextRun(o);
      if (r.link && this.enlace(r.link)) return new D.ExternalHyperlink({ link: r.link, children: [].concat(t) });
      return t;
    };
    let salta = false, hn = 0;
    const BD = { solid: 'single', dashed: 'dashed', dotted: 'dotted', double: 'double', groove: 'threeDEngrave', ridge: 'threeDEmboss' }, bd = (x, p) => ({ style: BD[x.k] || 'single', size: Math.max(2, Math.round(x.w * 8)), color: x.c, ...(p === undefined ? {} : { space: Math.min(31, Math.round(p)) }) });
    let antesCap = null, pega = false;
    const par = b => {
      let rs = b.runs; antesCap = null;
      const k = b.cap && rs.findIndex(r => r.t?.trim()); if (b.cap && k >= 0) { const q = rs[k], tx = q.t.trimStart(), le = Modelo.inicial(tx), L = b.cap.l * q.size * b.lh * 1.2; // la letra capitular va en su propio párrafo con marco
        rs = [...rs.slice(0, k), { ...q, t: tx.slice(le.length) }, ...rs.slice(k + 1)]; if (b.cap.m === 'base') rs.splice(k, 0, { ...q, t: le, size: Math.round(L * 1.15) }); else antesCap = new D.Paragraph({ style: `CAP_${b.cap.m === 'margen' ? 'margin' : 'drop'}_${b.cap.l}`, spacing: { before: tw(b.antes), after: 0, line: Math.round(L * 20), lineRule: 'exact' }, children: [new D.TextRun({ text: le, font: q.font, size: Math.round(L * 1.24 * 2), color: q.color, bold: !!q.b, italics: !!q.i })] }); }
      let ch = rs.flatMap(run);
      if (b.tintaI) { const t = b.tintaI, E = v => Math.round(v * 9525); ch.push(new D.ImageRun({ type: 'png', data: this.bytes(t.u), transformation: { width: Math.round(t.w), height: Math.round(t.h) }, floating: { horizontalPosition: { relative: 'page', offset: E(t.x) }, verticalPosition: { relative: 'paragraph', offset: E(t.y) }, wrap: { type: 0 }, allowOverlap: true }, altText: { name: 'Tinta', title: 'Dibujo a mano', description: 'Dibujo a mano' } })); }
      if (/^h\d/.test(b.estilo) && b.runs.length) ch = [new D.Bookmark({ id: 'tit' + ++hn, children: ch })];
      const o = { children: ch, alignment: AL[b.al], spacing: { before: tw(b.antes), after: tw(b.desp), line: Math.round(b.lh * 240), lineRule: 'auto' } };
      if (pega) o.keepNext = true; if (H[b.estilo]) o.style = H[b.estilo];
      if (b.lista) o.numbering = nivel(b.lista); else o.indent = { left: tw(b.sangria), right: tw(b.der || 0), ...(b.prim < 0 ? { hanging: tw(-b.prim) } : { firstLine: tw(b.prim || 0) }) }; if (b.lista && b.der) o.indent = { right: tw(b.der) };
      if (b.bordes) o.border = Object.fromEntries(Object.entries(b.bordes).map(([s, x]) => [s, bd(x, x.p)])); if (b.fondo) o.shading = { type: 'clear', color: 'auto', fill: b.fondo };
      if (b.tabs?.length) o.tabStops = b.tabs.map(t => ({ type: t.a, position: Math.round(t.p * 566.93), leader: { '.': 'dot', '-': 'hyphen', '_': 'underscore' }[t.r] || 'none' }));
      if (salta) { o.pageBreakBefore = true; salta = false; }
      return new D.Paragraph(o);
    };
    const bloque = b => {
      if (b.k === 'p' && b.fin) return [];
      if (b.k === 'p') { const p = par(b), c = antesCap; antesCap = null; return c ? [c, p] : [p]; }
      if (b.k === 'salto') { const antes = salta; salta = true; return antes ? [new D.Paragraph({ pageBreakBefore: true })] : []; }
      if (b.k === 'hr') return [new D.Paragraph({ border: { bottom: { style: 'single', size: 6, color: '7F7F7F', space: 1 } } })];
      if (b.k === 'marco') { const pre = salta ? [new D.Paragraph({ pageBreakBefore: true })] : []; salta = false; const u = util, a = b.borde.w ? bd(b.borde) : { style: 'none', size: 0, color: 'FFFFFF' }; util = b.w - 12; const k = b.bloques.flatMap(bloque); util = u; if (!(k.at(-1) instanceof D.Paragraph)) k.push(new D.Paragraph({}));
        return [...pre, new D.Table({ columnWidths: [tw(b.w)], width: { size: tw(b.w), type: 'dxa' }, layout: 'fixed', alignment: b.al === 'center' ? 'center' : 'left', float: /left|right/.test(b.al) ? { horizontalAnchor: 'margin', verticalAnchor: 'text', relativeHorizontalPosition: b.al, absoluteVerticalPosition: 1, leftFromText: 180, rightFromText: 180, bottomFromText: 100 } : undefined, borders: { top: a, bottom: a, left: a, right: a }, rows: [new D.TableRow({ children: [new D.TableCell({ width: { size: tw(b.w), type: 'dxa' }, shading: b.bg ? { type: 'clear', color: 'auto', fill: b.bg } : undefined, margins: { top: 90, bottom: 90, left: 120, right: 120 }, children: k })] })] }), ...(/left|right/.test(b.al) ? [] : [new D.Paragraph({ spacing: { after: 0, line: 120, lineRule: 'exact' } })])]; }
      if (b.k === 'indice' && b.de) { const pre = salta ? { pageBreakBefore: true } : {}; salta = false; return [new D.Paragraph({ ...pre, children: [new D.TextRun({ text: 'Índice de marcadores', bold: true, size: 28, color: cfg.hc.slice(1) })] }), ...b.items.map(t => new D.Paragraph({ spacing: { after: 40 }, tabStops: [{ type: 'right', position: tw(util), leader: 'dot' }], children: [new D.InternalHyperlink({ anchor: nomMarca(t.t), children: [new D.TextRun(t.t)] }), new D.TextRun({ children: [new D.Tab(), t.p] })] }))]; }
      if (b.k === 'indice') { const pre = salta ? { pageBreakBefore: true } : {}; salta = false; return [new D.Paragraph({ ...pre, children: [new D.TextRun({ text: 'Índice', bold: true, size: 28, color: cfg.hc.slice(1) })] }), new D.TableOfContents('Índice', { hyperlink: true, headingStyleRange: '1-3', beginDirty: false, cachedEntries: titulos.filter(t => t.n < 4).map(t => ({ title: t.t, level: t.n, page: t.p, href: 'tit' + t.i })) }), new D.Paragraph({})]; }
      if (b.k === 't') {
        const mini = x => new D.Paragraph({ spacing: { before: 0, after: 0, line: 20, lineRule: 'exact' }, ...x, children: [new D.TextRun({ text: '', size: 2 })] }), pre = salta ? [b.etq ? mini({ pageBreakBefore: true }) : new D.Paragraph({ pageBreakBefore: true })] : []; salta = false;
        const m = b.etq ? 1 : Math.min(1, util / b.total), an = b.anchos.map(w => tw(w * m)), no = { style: 'none', size: 0, color: 'FFFFFF' }, si = { style: 'single', size: 4, color: '7F7F7F' }, lin = b.borde ? si : no;
        return [...pre, new D.Table({ columnWidths: an, width: { size: an.reduce((x, y) => x + y, 0), type: 'dxa' }, alignment: b.al, layout: 'fixed', borders: { top: lin, bottom: lin, left: lin, right: lin, insideHorizontal: lin, insideVertical: lin },
          rows: b.filas.map(f => new D.TableRow({ tableHeader: f.cab, cantSplit: true, height: f.alto ? { value: tw(f.alto), rule: f.exacto ? 'exact' : 'atLeast' } : undefined, children: f.celdas.map(c => { pega = f.cab; const k = c.bloques.flatMap(bloque); pega = false; if (!k.length || !(k.at(-1) instanceof D.Paragraph)) k.push(new D.Paragraph({})); return new D.TableCell({ borders: c.borde ? Object.fromEntries(Object.entries(c.borde).map(([l, x]) => [l, x.w ? bd(x) : no])) : undefined, columnSpan: c.cs, rowSpan: c.rs, width: { size: an.slice(c.x, c.x + c.cs).reduce((x, y) => x + y, 0), type: 'dxa' }, verticalAlign: { middle: 'center', bottom: 'bottom' }[c.va] || 'top', shading: c.bg ? { type: 'clear', color: 'auto', fill: c.bg } : undefined, margins: c.pad ? { top: tw(c.pad[0]), right: tw(c.pad[1]), bottom: tw(c.pad[2]), left: tw(c.pad[3]) } : { top: 60, bottom: 60, left: 100, right: 100 }, children: k }); }) })) }), b.etq ? mini({}) : new D.Paragraph({ spacing: { after: 0, line: 120, lineRule: 'exact' } })];
      }
      return [];
    };
    // las columnas de Word van por secciones: una por cada tramo
    const tramos = [{ n: 1, h: [] }]; for (const b of bl) if (b.k === 'cols') { util = (util0 - b.sep * (b.n - 1)) / b.n; const nueva = salta; salta = false; tramos.push({ n: b.n, sep: b.sep, h: b.bloques.flatMap(bloque), nueva }, { n: 1, h: [] }); util = util0; } else tramos.at(-1).h.push(...bloque(b));
    if (salta) tramos.at(-1).h.push(new D.Paragraph({ pageBreakBefore: true })); const secs = tramos.filter(t => t.h.length); if (!secs.length) secs.push({ n: 1, h: [new D.Paragraph({})] });
    const fu = cfg.font, hc = cfg.hc.slice(1), est = (size, x = {}, p = {}) => ({ run: { font: fu, size: size * 2, bold: true, color: hc, ...x }, paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, ...p } });
    const mm = v => Math.round(v * 56.6929), trozos = t => t.split(/(\{[pt]\}|«[^«»]+»)/i).filter(Boolean).map(x => /^«/.test(x) ? ficha({ k: 'c', n: x.slice(1, -1) }) : /^\{p\}$/i.test(x) ? D.PageNumber.CURRENT : /^\{t\}$/i.test(x) ? D.PageNumber.TOTAL_PAGES : x), gris1 = c => new D.TextRun({ children: c, size: 18, color: '595959' }), gris = c => c.some(x => /^\uE000/.test(x)) ? c.map(x => gris1([x])) : [gris1(c)];
    const lg = Modelo.cabecera(cfg), EM = v => Math.round(v * 36000), logo = lg && new D.ImageRun({ type: /^data:image\/(\w+)/.exec(lg.src)[1].replace('jpeg', 'jpg'), data: this.bytes(lg.src), transformation: { width: Math.round(lg.w * 96 / 25.4), height: Math.round(lg.h * 96 / 25.4) }, floating: { horizontalPosition: { relative: 'margin', align: lg.a }, verticalPosition: { relative: 'page', offset: EM(lg.y) }, wrap: { type: 0 } }, altText: { name: 'Encabezado', title: 'Imagen del encabezado', description: '' } });
    const pie = [...(cfg.footer ? trozos(cfg.footer) : []), ...(cfg.footer && cfg.nums ? ['   ·   '] : []), ...(cfg.nums ? [D.PageNumber.CURRENT] : [])];
    const doc = new D.Document({ title: nombre, creator: 'Pliego', footnotes: pies, endnotes: finales, comments: coms.length ? { children: coms.map((c, i) => ({ id: i, author: c.autor || 'Autor', initials: (c.autor || 'A')[0], date: new Date(c.fecha || Date.now()), children: c.t.split('\n').map(t => new D.Paragraph({ children: [new D.TextRun(t)] })) })) } : undefined,
      styles: { default: { document: { run: { font: fu, size: cfg.size * 2, language: { value: 'es-ES' } }, paragraph: { spacing: { after: tw(cfg.after), line: Math.round(cfg.lh * 240) } } }, title: est(28, {}, { spacing: { after: 80 } }), heading1: est(20), heading2: est(15), heading3: est(12.5), heading4: est(11, { italics: true }) },
        paragraphStyles: [{ id: 'Gris', name: 'Encabezado y pie', basedOn: 'Normal', run: { size: 18, color: '595959' }, paragraph: { spacing: { after: 0 } } }, { id: 'Normal', name: 'Normal', quickFormat: true }, { id: 'Subtitle', name: 'Subtitle', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { size: 28, color: '595959' } }, { id: 'Quote', name: 'Quote', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { italics: true, color: '404040' }, paragraph: { indent: { left: 560 } } }, { id: 'Codigo', name: 'Código', basedOn: 'Normal', quickFormat: true, run: { font: 'Courier New', size: 20 }, paragraph: { shading: { type: 'clear', fill: 'F2F2F2' } } }] },
      numbering: { config: Object.entries(nums).map(([reference, ls]) => ({ reference, levels: Array.from({ length: 9 }, (_, i) => { const l = ls[i] || { ord: ls.find(Boolean).ord, fmt: '' }; return { level: i, start: ls[i]?.n || 1, format: l.ord ? F[l.fmt] || 'decimal' : 'bullet', text: l.ord ? `%${i + 1}.` : VI[l.fmt] || '•', alignment: 'left', style: { paragraph: { indent: { left: 567 * (i + 1), hanging: 340 } } } }; }) })) },
      sections: secs.map((t, i) => ({ properties: { type: i && !t.nueva ? 'continuous' : 'nextPage', column: { count: t.n, space: tw(t.sep || 36), equalWidth: true }, page: { size: { width: mm(cfg.pw), height: mm(cfg.ph), /* docx.js gira la página solo */ orientation: cfg.land ? 'landscape' : 'portrait' }, margin: { top: mm(cfg.mt), bottom: mm(cfg.mb), left: mm(cfg.ml), right: mm(cfg.mr), gutter: mm(cfg.gut || 0), header: mm(Math.max(0, lg ? lg.ty : cfg.mt / 2 - 2)), footer: mm(Math.max(0, cfg.mb / 2 - 2)) } } },
        headers: (cfg.header || logo) && !i ? { default: new D.Header({ children: [new D.Paragraph({ style: 'Gris', alignment: cfg.hal || 'left', indent: lg ? { left: mm(lg.izq), right: mm(lg.der) } : undefined, children: [...(logo ? [logo] : []), ...(cfg.header ? gris(trozos(cfg.header)) : [])] })] }) } : undefined,
        footers: pie.length && !i ? { default: new D.Footer({ children: [new D.Paragraph({ style: 'Gris', alignment: cfg.fal || 'center', children: gris(pie) })] }) } : undefined, children: t.h })) });
    // retoques que docx.js no sabe hacer: letra capitular, márgenes simétricos y plantilla
    await this.js('lib/jszip.js'); const zip = await JSZip.loadAsync(await D.Packer.toBlob(doc)), cam = async (f, fn) => zip.file(f, fn(await zip.file(f).async('string')));
    await cam('word/document.xml', x => x.replace(/<w:pStyle w:val="CAP_(drop|margin)_(\d+)"\/>/g, (_, m, l) => `<w:framePr w:dropCap="${m}" w:lines="${l}" w:wrap="around" w:vAnchor="text" w:hAnchor="${m === 'margin' ? 'page' : 'text'}"/>`));
    if (camposW.length) for (const f of Object.keys(zip.files).filter(f => /^word\/(document|header\d*|footer\d*)\.xml$/.test(f))) await cam(f, x => x.replace(/<w:r(?: [^>]*)?>(<w:rPr>(?:(?!<\/w:rPr>).)*<\/w:rPr>)?<w:t(?: [^>]*)?>\uE000(\d+)\uE001<\/w:t><\/w:r>/gs, (_, rp, n) => Campo.xml(camposW[+n], rp || '')));
    { // las letras que no vienen con Word se incluyen en el archivo (formato ofuscado de la norma)
      const usadas = new Set(); for (const f of Object.keys(zip.files).filter(f => /^word\/(document|styles|footnotes|endnotes|numbering)\.xml$/.test(f))) for (const m of (await zip.file(f).async('string')).matchAll(/w:ascii="([^"]+)"/g)) usadas.add(m[1].replace(/&apos;/g, "'").replace(/&amp;/g, '&'));
      const inc = await Letras.incluye(usadas); if (inc.length) { let n = 0, F = '', R = ''; const EM = { r: 'embedRegular', n: 'embedBold', c: 'embedItalic', x: 'embedBoldItalic' };
        for (const x of inc) { F += `<w:font w:name="${x.n}">`; for (const { e, b } of x.l) { const k = crypto.getRandomValues(new Uint8Array(16)), h = [...k].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase(), d = b.slice(); for (let i = 0; i < 32; i++) d[i] ^= k[15 - i % 16]; n++; zip.file(`word/fonts/font${n}.odttf`, d); R += `<Relationship Id="rId${n}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/font${n}.odttf"/>`; F += `<w:${EM[e]} r:id="rId${n}" w:fontKey="{${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}}"/>`; } F += '</w:font>'; }
        await cam('word/fontTable.xml', x => /\/>\s*$/.test(x) ? x.replace(/\/>\s*$/, `>${F}</w:fonts>`) : x.replace('</w:fonts>', F + '</w:fonts>')); zip.file('word/_rels/fontTable.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${R}</Relationships>`);
        await cam('word/settings.xml', x => x.replace(/(<w:settings[^>]*>)/, '$1<w:embedTrueTypeFonts/>')); } }
    if (cfg.sim) await cam('word/settings.xml', x => x.replace(/(<w:settings[^>]*>)/, '$1<w:mirrorMargins/>'));
    if (plantilla) await cam('[Content_Types].xml', x => x.replace('wordprocessingml.document.main+xml', 'wordprocessingml.template.main+xml'));
    return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: `application/vnd.openxmlformats-officedocument.wordprocessingml.${plantilla ? 'template' : 'document'}` });
  }
};
