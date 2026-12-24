// Lee un .docx y lo convierte en HTML para el editor, con una lista de lo que no se ha podido conservar.
const Abrir = {
  async docx(buf) {
    await Exportar.js('lib/jszip.js');
    let zip; try { zip = await JSZip.loadAsync(buf); } catch { throw new Error('El archivo no es un .docx válido o tiene contraseña.'); }
    const lee = async p => { const f = zip.file(p); return f ? new DOMParser().parseFromString(await f.async('string'), 'application/xml') : null; };
    const X = await lee('word/document.xml'); if (!X) throw new Error('El archivo no es un documento de Word.');
    const [S, N, R] = await Promise.all(['word/styles.xml', 'word/numbering.xml', 'word/_rels/document.xml.rels'].map(lee));
    const hijos = (e, t) => e ? [...e.children].filter(c => c.localName === t) : [], hijo = (e, t) => hijos(e, t)[0], val = (e, a = 'val') => e ? [...e.attributes].find(x => x.localName === a)?.value : undefined;
    const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), aviso = new Set();
    const rel = {}; for (const r of R?.documentElement.children || []) rel[r.getAttribute('Id')] = { t: r.getAttribute('Target'), ext: r.getAttribute('TargetMode') === 'External' };
    // letra del tema
    const tema = await lee('word/theme/theme1.xml'), tf = k => { const m = tema && [...tema.getElementsByTagName('*')].find(e => e.localName === k); return m && val(hijo(m, 'latin'), 'typeface'); }, menor = tf('minorFont'), mayor = tf('majorFont');
    const sino = e => e ? !['0', 'false', 'off', 'none'].includes(val(e) ?? '1') : undefined;
    const HL = { yellow: 'FFFF00', green: '00FF00', cyan: '00FFFF', magenta: 'FF00FF', blue: '0000FF', red: 'FF0000', darkBlue: '000080', darkCyan: '008080', darkGreen: '008000', darkMagenta: '800080', darkRed: '800000', darkYellow: '808000', darkGray: '808080', lightGray: 'C0C0C0', black: '000000' };
    const def = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
    const rp = e => { if (!e) return {}; const f = hijo(e, 'rFonts'), th = val(f, 'asciiTheme'), c = val(hijo(e, 'color')), sz = val(hijo(e, 'sz')), sh = val(hijo(e, 'shd'), 'fill'), h = val(hijo(e, 'highlight')), va = val(hijo(e, 'vertAlign'));
      return def({ b: sino(hijo(e, 'b')), i: sino(hijo(e, 'i')), u: sino(hijo(e, 'u')), s: sino(hijo(e, 'strike')), caps: sino(hijo(e, 'caps')), oculto: sino(hijo(e, 'vanish')), font: th ? (/major/.test(th) ? mayor : menor) || undefined : val(f, 'ascii'), color: c && (c === 'auto' ? '000000' : c), size: sz && +sz / 2, hl: h ? HL[h] : sh && sh !== 'auto' ? sh : undefined, va: va && { superscript: 'sup', subscript: 'sub' }[va] }); };
    const pp = e => { if (!e) return {}; const sp = hijo(e, 'spacing'), ind = hijo(e, 'ind'), np = hijo(e, 'numPr'), l = val(sp, 'line'), n = (x, a) => val(x, a) === undefined ? undefined : +val(x, a) / 20;
      return def({ al: { center: 'center', right: 'right', end: 'right', both: 'justify', left: 'left', start: 'left' }[val(hijo(e, 'jc'))], antes: n(sp, 'before'), desp: n(sp, 'after'), lh: l && (val(sp, 'lineRule') || 'auto') === 'auto' ? Math.round(+l / 2.4) / 100 : undefined, sang: n(ind, 'left') ?? n(ind, 'start'), sder: n(ind, 'right') ?? n(ind, 'end'), prim: val(ind, 'hanging') !== undefined ? -n(ind, 'hanging') : n(ind, 'firstLine'), bor: hijo(e, 'pBdr'), fon: (f => f && /^[0-9a-f]{6}$/i.test(f) ? f : undefined)(val(hijo(e, 'shd'), 'fill')), tabs: hijo(e, 'tabs') && hijos(hijo(e, 'tabs'), 'tab').filter(t => val(t) !== 'clear' && val(t) !== 'bar').map(t => ({ p: Math.round(+val(t, 'pos') / 5.6693) / 100, a: { center: 'center', right: 'right', end: 'right', decimal: 'decimal' }[val(t)] || 'left', r: { dot: '.', hyphen: '-', underscore: '_', middleDot: '.' }[val(t, 'leader')] || '' })), num: val(hijo(np, 'numId')), niv: val(hijo(np, 'ilvl')), pb: sino(hijo(e, 'pageBreakBefore')), ol: val(hijo(e, 'outlineLvl')) }); };
    const est = {}; let normal;
    for (const s of hijos(S?.documentElement, 'style')) { const id = val(s, 'styleId'); est[id] = { nom: val(hijo(s, 'name')) || id, base: val(hijo(s, 'basedOn')), r: rp(hijo(s, 'rPr')), p: pp(hijo(s, 'pPr')) }; if (val(s, 'type') === 'paragraph' && val(s, 'default') === '1') normal = id; }
    const dd = hijo(S?.documentElement, 'docDefaults'), dr = { font: 'Times New Roman', size: 10, color: '000000', ...rp(hijo(hijo(dd, 'rPrDefault'), 'rPr')) }, dp = { antes: 0, desp: 0, lh: 1, al: 'left', sang: 0, ...pp(hijo(hijo(dd, 'pPrDefault'), 'pPr')) };
    const cad = (id, k, v = 0) => { const s = est[id]; return !s || v > 15 ? {} : { ...cad(s.base, k, v + 1), ...s[k] }; };
    const nr = { ...dr, ...cad(normal, 'r') }, np = { ...dp, ...cad(normal, 'p') };
    const cfg = { font: nr.font, size: nr.size, lh: np.lh, after: np.desp };
    // numeración
    const abs = {}, nums = {};
    for (const a of hijos(N?.documentElement, 'abstractNum')) abs[val(a, 'abstractNumId')] = hijos(a, 'lvl').map(l => ({ f: val(hijo(l, 'numFmt')), n: +(val(hijo(l, 'start')) || 1), t: val(hijo(l, 'lvlText')) }));
    for (const n of hijos(N?.documentElement, 'num')) nums[val(n, 'numId')] = abs[val(hijo(n, 'abstractNumId'))];
    const LF = { lowerLetter: 'lower-alpha', upperLetter: 'upper-alpha', lowerRoman: 'lower-roman', upperRoman: 'upper-roman' };

    let tintas = []; const img = async (d, rl = rel) => { const bl = [...d.getElementsByTagName('*')], b = bl.find(e => e.localName === 'blip'), id = b && (val(b, 'embed') || val(b, 'link')), r = rl[id]; if (!r || r.ext) return '';
      const f = zip.file(r.t.startsWith('/') ? r.t.slice(1) : 'word/' + r.t), x = r.t.split('.').pop().toLowerCase(), m = { png: 'png', jpg: 'jpeg', jpeg: 'jpeg', gif: 'gif' }[x]; if (!f || !m) { aviso.add('alguna imagen en un formato no compatible (.' + x + ')'); return ''; }
      const e = bl.find(e => e.localName === 'extent'), w = e && Math.round(+e.getAttribute('cx') / 9525), h = e && Math.round(+e.getAttribute('cy') / 9525);
      if (/^Tinta/.test(bl.find(e => e.localName === 'docPr')?.getAttribute('name') || '')) { const of = k => +[...(bl.find(e => e.localName === k)?.children || [])].find(e => e.localName === 'posOffset')?.textContent / 9525 || 0; tintas.push(Tinta.importada(`data:image/${m};base64,${await f.async('base64')}`, of('positionH'), of('positionV'), w, h)); return ''; }
      const al = bl.some(e => e.localName === 'anchor') && bl.find(e => e.localName === 'positionH')?.textContent.trim(), fl = /^(left|right)$/.test(al) && bl.some(e => /^wrap(Square|Tight|Through)$/.test(e.localName)) ? ` style="float:${al}"` : '';
      return `<img${fl} src="data:image/${m};base64,${await f.async('base64')}"${w ? ` width="${w}" height="${h}"` : ''} alt="">`; };
    // notas y comentarios
    const pies = {}, coms = {}, activos = []; const txt = e => hijos(e, 'p').map(p => [...p.getElementsByTagName('*')].filter(x => x.localName === 't').map(x => x.textContent).join('')).join('\n').trim();
    for (const [f, t] of [['footnotes', 'footnote'], ['endnotes', 'endnote']]) for (const n of hijos((await lee(`word/${f}.xml`))?.documentElement, t)) pies[t + val(n, 'id')] = txt(n);
    for (const c of hijos((await lee('word/comments.xml'))?.documentElement, 'comment')) coms[val(c, 'id')] = { t: txt(c), a: val(c, 'author') || '', f: Date.parse(val(c, 'date')) || 0 };
    const rango = e => { const id = val(e, 'id'); if (e.localName === 'commentRangeStart') { if (coms[id]) activos.push(id); } else { const i = activos.indexOf(id); if (i >= 0) activos.splice(i, 1); } };
    const pre = 'w' + Date.now().toString(36);
    const pila = []; let hayComb = false; // campos abiertos: {i: instrucción, s: ya va el resultado, c: es de combinación, r: resultado, p: formato}
    const cimaC = () => pila.find(q => q.c);
    const run = async (r, base) => {
      const st = val(hijo(hijo(r, 'rPr'), 'rStyle')), p = { ...base.p, ...cad(st, 'r'), ...rp(hijo(r, 'rPr')) }; let h = '';
      for (const c of r.children) switch (c.localName) {
        case 't': { const q = pila.at(-1), z = cimaC(); if (z && z !== q && q.s) { break; } if (q && !q.s) { q.i += c.textContent; break; } if (z) { z.r += c.textContent; z.p ||= p; break; } }  h += esc(p.caps ? c.textContent.toUpperCase() : c.textContent); break;
        case 'tab': h += '<span class="tab" contenteditable="false">\u2003</span>'; break;
        case 'noBreakHyphen': h += '\u2011'; break;
        case 'br': case 'cr': { const q = pila.at(-1), z = cimaC(); if (q && !q.s) { q.i += '\n'; break; } if (z) { z.r += '\n'; break; } } h += val(c, 'type') === 'page' ? '\f' : '<br>'; break;
        case 'sym': aviso.add('algún símbolo de fuentes especiales'); break;
        case 'instrText': { const q = pila.at(-1); if (q && !q.s) { q.i += c.textContent; if (Campo.esDe(q.i) && !cimaC()) q.c = true; } break; }
        case 'fldChar': { const t = val(c, 'fldCharType'), q = pila.at(-1); if (t === 'begin') pila.push({ i: '', s: false, r: '', p: null, b: p }); else if (t === 'separate') { if (q) q.s = true; } else if (q) { pila.pop(); const d = pila.at(-1); if (d && !d.s) d.i += `{${q.i}}`; else if (q.c && !d?.c) { hayComb = true; h += Campo.html(Campo.deWord(q.i, q.r)); if (q.p || q.b) Object.assign(p, q.p || q.b); } } break; }
        case 'drawing': case 'pict': h += await img(c); if (/txbx/i.test(c.innerHTML || '') || [...c.getElementsByTagName('*')].some(e => e.localName === 'txbxContent')) aviso.add('cuadros de texto'); break;
        case 'AlternateContent': { const q = [...c.getElementsByTagName('*')]; if (q.some(e => e.localName === 'txbxContent')) aviso.add('cuadros de texto'); const d = q.find(e => e.localName === 'drawing'); if (d) h += await img(d); break; }
        case 'footnoteReference': case 'endnoteReference': return `<sup class="nota"${c.localName[0] === 'e' ? ' data-fin="1"' : ''} data-nota="${esc(pies[c.localName.replace('Reference', '') + val(c, 'id')] || '')}" contenteditable="false">1</sup>`;
        case 'object': aviso.add('objetos incrustados'); break;
      }
      if (!h || p.oculto) return '';
      const c = [], b = base.css; // solo se escribe lo que difiere del estilo del párrafo
      if (p.font && p.font !== b.font) c.push('font-family:' + Modelo.pila(p.font));
      if (p.size && Math.abs(p.size - b.size) > .2) c.push(`font-size:${p.size}pt`);
      if (p.color && !base.enl && p.color.toUpperCase() !== b.color.toUpperCase() && /^[0-9a-f]{6}$/i.test(p.color)) c.push(`color:#${p.color}`);
      if (p.hl && /^[0-9a-f]{6}$/i.test(p.hl)) c.push(`background-color:#${p.hl}`);
      if (!p.b && b.b) c.push('font-weight:400'); if (!p.i && b.i) c.push('font-style:normal');
      const pon = (t, a, z) => t.split('\f').map(x => x ? a + x + z : '').join('\f');
      if (c.length) h = pon(h, `<span style="${c.join(';')}">`, '</span>');
      if (p.b && !b.b) h = pon(h, '<strong>', '</strong>'); if (p.i && !b.i) h = pon(h, '<em>', '</em>');
      if (p.u && !base.enl) h = pon(h, '<span style="text-decoration:underline">', '</span>'); if (p.s) h = pon(h, '<s>', '</s>'); if (p.va) h = pon(h, `<${p.va}>`, `</${p.va}>`);
      const co = coms[activos.at(-1)]; if (co) h = pon(h, `<span class="coment" data-cid="${pre + esc(activos.at(-1))}" data-coment="${esc(co.t)}" data-autor="${esc(co.a)}" data-fecha="${co.f}">`, '</span>');
      return h;
    };
    const dentro = async (e, base) => { let h = ''; for (const c of e.children) switch (c.localName) {
      case 'r': h += await run(c, base); break;
      case 'commentRangeStart': case 'commentRangeEnd': rango(c); break;
      case 'bookmarkStart': { const m = val(c, 'name') || ''; if (/^m_/.test(m)) h += `<span class="marcador" data-marca="${esc(m.slice(2).replace(/_/g, ' '))}" contenteditable="false">\u200B</span>`; break; }
      case 'hyperlink': { const u = rel[val(c, 'id')]?.t, t = await dentro(c, u ? { ...base, enl: 1 } : base); h += u && /^(https?:|mailto:|tel:)/i.test(u) ? `<a href="${esc(u)}">${t}</a>` : t; break; }
      case 'ins': aviso.add('el control de cambios (se muestra la versión final)'); h += await dentro(c, base); break;
      case 'del': aviso.add('el control de cambios (se muestra la versión final)'); break;
      case 'fldSimple': { const i = val(c, 'instr') || ''; if (Campo.esDe(i)) { hayComb = true; const r0 = hijo(c, 'r'), o = Campo.deWord(i, c.textContent); if (r0) { const x = r0.cloneNode(false), rp0 = hijo(r0, 'rPr'); if (rp0) x.append(rp0.cloneNode(true)); const t = r0.ownerDocument.createElementNS(r0.namespaceURI, 'w:t'); t.textContent = '\uE005'; x.append(t); h += (await run(x, base)).replace('\uE005', Campo.html(o)); } else h += Campo.html(o); } else h += await dentro(c, base); break; }
      case 'smartTag': case 'moveTo': h += await dentro(c, base); break;
      case 'sdt': h += await dentro(hijo(c, 'sdtContent') || c, base); break;
      case 'oMath': case 'oMathPara': aviso.add('ecuaciones (quedan como texto)'); h += esc(c.textContent); break;
    } return h; };
    const HB = [0, 20, 15, 12.5, 11]; let hayIndice = false; const eh1 = Object.keys(est).find(k => /^(heading|título) 1$/i.test(est[k].nom)), h1c = eh1 && cad(eh1, 'r').color;
    let capPend = null;
    const par = async e => {
      { const f = hijo(hijo(e, 'pPr'), 'framePr'), d = f && val(f, 'dropCap'); if (d && d !== 'none') { capPend = { m: d === 'margin' ? 'margen' : 'caer', l: +val(f, 'lines') || 3, t: [...e.getElementsByTagName('*')].filter(x => x.localName === 't').map(x => x.textContent).join('') }; return ''; } }
      const P = hijo(e, 'pPr'), id = val(hijo(P, 'pStyle')) || normal, nom = est[id]?.nom || '', sp = { ...dp, ...cad(id, 'p') }, p = { ...sp, ...pp(P) }, r = { ...dr, ...cad(id, 'r') };
      if (/^(toc|tdc) \d/i.test(nom)) { pila.length = 0; if (hayIndice) return ''; hayIndice = true; return '<div class="indice" contenteditable="false"></div>'; }
      const m = /^(?:heading|título) (\d)/i.exec(nom), hn = m ? +m[1] : p.ol !== undefined && +p.ol < 9 ? +p.ol + 1 : 0;
      let tag = 'p', cl = '', css = { font: nr.font, size: nr.size, color: nr.color, b: false, i: false };
      if (hn) { tag = 'h' + Math.min(4, hn); css = { font: nr.font, size: HB[Math.min(4, hn)], color: '', b: true, i: hn > 3 }; css.color = h1c || r.color; }
      else if (/^(title|título|puesto)$/i.test(nom)) { cl = ' class="titulo"'; css = { ...css, size: 28, b: true, color: h1c || r.color }; }
      else if (/^(subtitle|subtítulo)$/i.test(nom)) { cl = ' class="subtitulo"'; css = { ...css, size: 14, color: '595959' }; }
      const letra = capPend ? esc(capPend.t) : '', t = letra + await dentro(e, { p: r, css }), s = [];
      if (p.al !== 'left') s.push('text-align:' + p.al);
      if (p.lh !== np.lh && !(hn || cl)) s.push(`line-height:${Math.round(p.lh * 120) / 100}`);
      const lista = p.num && p.num !== '0' && nums[p.num];
      if (!lista && !hn && !cl) { if (p.antes) s.push(`margin-top:${p.antes}pt`); if (p.desp !== np.desp) s.push(`margin-bottom:${p.desp}pt`); if (p.sang) s.push(`margin-left:${p.sang}pt`); if (p.sder) s.push(`margin-right:${p.sder}pt`); if (p.prim) s.push(`text-indent:${p.prim}pt`); }
      let ex = ''; if (p.fon) s.push(`background-color:#${p.fon}`); if (p.bor) { const l = [...p.bor.children].filter(b => /^(top|bottom|left|right)$/.test(b.localName) && !['nil', 'none'].includes(val(b))); for (const b of l) { const c = val(b, 'color'); s.push(`border-${b.localName}:${Math.max(.5, (+val(b, 'sz') || 4) / 8)}pt ${{ dashed: 'dashed', dotted: 'dotted', double: 'double', dashSmallGap: 'dashed' }[val(b)] || 'solid'} #${/^[0-9a-f]{6}$/i.test(c) ? c : '000000'}`, `padding-${b.localName}:${+val(b, 'space') || 1}pt`); } if (l.length) ex += ' data-borde="1"'; }
      if (p.tabs?.length) ex += ` data-tabs='${JSON.stringify(p.tabs)}'`; if (capPend) { ex += ` data-cap="${capPend.m}" data-capl="${capPend.l}"`; }
      if (tintas.length) { ex += ` data-tinta="${esc(JSON.stringify(tintas))}"`; tintas = []; }
      const at = cl + ex + (s.length ? ` style="${s.join(';')}"` : ''), partes = t.split('\f');
      if (lista && !hn) { const l = +(p.niv || 0); return { l, num: p.num, d: lista[l] || {}, h: partes.join(''), s: s.length ? ` style="${s.join(';')}"` : '' }; }
      const salto = '<div class="salto" contenteditable="false">Salto de página</div>';
      let out = (p.pb ? salto : ''); partes.forEach((x, i) => { if (i) out += salto; if (x || partes.length === 1) out += `<${tag}${at}>${x || '<br>'}</${tag}>`; });
      capPend = null; return out;
    };
    const ladosCelda = b => !b ? '' : [...b.children].map(x => { const l = { start: 'left', end: 'right' }[x.localName] || x.localName; if (!/^(top|right|bottom|left)$/.test(l)) return ''; if (['nil', 'none'].includes(val(x))) return `border-${l}:none;`; const c = val(x, 'color'); return `border-${l}:${Math.max(.5, (+val(x, 'sz') || 4) / 8)}pt ${{ dashed: 'dashed', dotted: 'dotted', double: 'double' }[val(x)] || 'solid'} #${/^[0-9a-f]{6}$/i.test(c) ? c : '000000'};`; }).join('');
    const tabla = async t => {
      const pr = hijo(t, 'tblPr'), g = hijos(hijo(t, 'tblGrid'), 'gridCol').map(c => +val(c, 'w') || 0), tot = g.reduce((a, b) => a + b, 0), bo = hijo(pr, 'tblBorders'), es = val(hijo(pr, 'tblStyle'));
      const sin = bo ? [...bo.children].every(b => ['nil', 'none'].includes(val(b))) : !es || /^(normal table|tabla normal)$/i.test(est[es]?.nom || '');
      { const pos = hijo(pr, 'tblpPr'), fl = hijos(t, 'tr'); if (pos && fl.length === 1 && hijos(fl[0], 'tc').length === 1) { // un cuadro flotante de una celda es un marco de texto
        const tc = hijo(fl[0], 'tc'), q = hijo(tc, 'tcPr'), sh = val(hijo(q, 'shd'), 'fill'), b = hijo(bo, 'top') || hijo(hijo(q, 'tcBorders'), 'top'), sw = b && !['nil', 'none'].includes(val(b)) ? Math.max(.5, (+val(b, 'sz') || 4) / 8) : 0, x = val(pos, 'tblpXSpec'), bc = val(b, 'color'); return `<div class="marco" style="width:${Math.round((tot || +val(hijo(q, 'tcW'), 'w') || 3000) / 15)}px;float:${x === 'right' || !x && +(val(pos, 'tblpX') || 0) > 4000 ? 'right' : 'left'};border:${sw}pt ${sw ? { dashed: 'dashed', dotted: 'dotted', double: 'double' }[val(b)] || 'solid' : 'none'} #${/^[0-9a-f]{6}$/i.test(bc) ? bc : '000000'};${/^[0-9a-f]{6}$/i.test(sh) ? `background-color:#${sh}` : ''}">${await bloques(tc)}</div>`; } }
      const filas = []; let celBorde = false;
      for (const tr of t.children) { if (tr.localName !== 'tr') continue; const f = []; let x = +(val(hijo(hijo(tr, 'trPr'), 'gridBefore')) || 0);
        for (let tc of tr.children) { if (tc.localName === 'sdt') tc = hijo(hijo(tc, 'sdtContent'), 'tc'); if (tc?.localName !== 'tc') continue; const q = hijo(tc, 'tcPr'), cs = +(val(hijo(q, 'gridSpan')) || 1), vm = hijo(q, 'vMerge'), sh = val(hijo(q, 'shd'), 'fill'); if (hijo(q, 'tcBorders') && [...hijo(q, 'tcBorders').children].some(b => !['nil', 'none'].includes(val(b)))) celBorde = true;
          const c = { x, cs, rs: 1, sigue: vm && val(vm) !== 'restart', bg: sh && /^[0-9a-f]{6}$/i.test(sh) ? sh : 0, va: { center: 'middle', bottom: 'bottom' }[val(hijo(q, 'vAlign'))], bor: ladosCelda(hijo(q, 'tcBorders')) }; x += cs;
          if (c.sigue) { for (let y = filas.length - 1; y >= 0; y--) { const o = filas[y].find(k => k.x === c.x && !k.sigue); if (o) { o.rs++; break; } } } else c.h = await bloques(tc);
          f.push(c); } { const a = +(val(hijo(hijo(tr, 'trPr'), 'trHeight')) || 0); if (a > 300) f.alto = Math.round(a / 2) / 10; } filas.push(f); }
      return `<table${sin && !celBorde ? ' data-sinborde="1"' : ''} style="width:${tot ? Math.round(tot / 15) + 'px' : '100%'}">${tot ? '<colgroup>' + g.map(w => `<col style="width:${(w / tot * 100).toFixed(2)}%">`).join('') + '</colgroup>' : ''}<tbody>${filas.map(f => `<tr${f.alto ? ` style="height:${f.alto}pt"` : ''}>` + f.filter(c => !c.sigue).map(c => { const s = (c.bg ? `background-color:#${c.bg};` : '') + (c.va ? `vertical-align:${c.va};` : '') + c.bor; return `<td${c.cs > 1 ? ` colspan="${c.cs}"` : ''}${c.rs > 1 ? ` rowspan="${c.rs}"` : ''}${s ? ` style="${s}"` : ''}>${c.h}</td>`; }).join('') + '</tr>').join('')}</tbody></table>`;
    };
    const arbol = its => { // elementos de lista planos -> listas anidadas
      let h = ''; const pila = [];
      for (const it of its) { const o = it.d.f && it.d.f !== 'bullet' && it.d.f !== 'none', T = o ? 'ol' : 'ul';
        while (pila.length && pila.at(-1).l > it.l) h += `</li></${pila.pop().T}>`;
        if (pila.length && pila.at(-1).l === it.l) h += '</li>'; else { const n = it.n; h += `<${T}${o && n > 1 ? ` start="${n}"` : ''}${LF[it.d.f] ? ` style="list-style-type:${LF[it.d.f]}"` : ''}>`; pila.push({ l: it.l, T }); }
        h += `<li${it.s}>${it.h || '<br>'}`; }
      while (pila.length) h += `</li></${pila.pop().T}>`; return h;
    };
    const cuenta = {};
    const bloques = async raiz => { let h = '', li = []; const suelta = () => { if (li.length) { h += arbol(li); li = []; } };
      const pasa = async r => { for (const e of r.children) { if (e.localName === 'p' && e.previousElementSibling?.localName === 'tbl' && !e.textContent.trim()) { const sp = hijo(hijo(e, 'pPr'), 'spacing'); if (val(sp, 'line') === '120' && val(sp, 'lineRule') === 'exact') continue; } // separador que añade Pliego tras cada tabla
        if (e.localName === 'p') { const p = await par(e); if (typeof p === 'object') { if (li.length && li[0].num !== p.num) suelta(); const c = cuenta[p.num] ||= []; c.length = Math.max(c.length, 0); c[p.l] = (c[p.l] ?? (p.d.n || 1) - 1) + 1; c.splice(p.l + 1); p.n = c[p.l]; li.push(p); } else { if (p) suelta(); h += p; } } else if (e.localName === 'tbl') { suelta(); h += await tabla(e); } else if (e.localName === 'sdt' && [...e.getElementsByTagName('*')].some(i => i.localName === 'instrText' && /^\s*TOC\b/.test(i.textContent))) { suelta(); h = h.replace(/<p[^>]*>(?:<[^>]+>)*(?:Índice|Contenido|Tabla de contenido)(?:<[^>]+>)*<\/p>$/i, ''); if (!hayIndice) h += '<div class="indice" contenteditable="false"></div>'; hayIndice = true; } else if (e.localName === 'sdt') await pasa(hijo(e, 'sdtContent') || e); else if (/^commentRange/.test(e.localName)) rango(e); else if (['ins', 'moveTo', 'customXml'].includes(e.localName)) await pasa(e); } };
      await pasa(raiz); suelta(); return h; };
    // secciones con columnas: cada tramo se convierte por separado
    const cuerpo = hijo(X.documentElement, 'body'), tramos = [], ncol = s => { const c = hijo(s, 'cols'); return Math.min(3, Math.max(1, +(val(c, 'num') || hijos(c, 'col').length || 1))); }; let act = X.createElement('x');
    for (const e of [...cuerpo.children]) { if (e.localName === 'sectPr') { tramos.push([ncol(e), act]); act = null; break; } act.append(e.cloneNode(true)); const sp = e.localName === 'p' && hijo(hijo(e, 'pPr'), 'sectPr'); if (sp) { tramos.push([ncol(sp), act, (val(hijo(sp, 'type')) || 'nextPage') !== 'continuous']); act = X.createElement('x'); } } if (act) tramos.push([1, act]);
    let html = ''; for (const [n, x] of tramos) { const h = await bloques(x); if (h) html += n > 1 ? `<div class="cols" data-n="${n}">${h.replace(/<div class="salto"[^>]*>[^<]*<\/div>/g, '')}</div>` : h; }
    const secs = [...X.getElementsByTagName('*')].filter(e => e.localName === 'sectPr'), sec = secs.at(-1); if (new Set(secs.map(s => { const z = hijo(s, 'pgSz'); return val(z, 'w') + 'x' + val(z, 'h'); })).size > 1) aviso.add('las secciones con distinto tamaño u orientación');
    if (sec) { const z = hijo(sec, 'pgSz'), m = hijo(sec, 'pgMar'), mm = v => Math.round(+v / 5.66929) / 10; if (z) { let w = mm(val(z, 'w')), h = mm(val(z, 'h')); cfg.land = w > h; cfg.pw = Math.min(w, h); cfg.ph = Math.max(w, h); } if (m) for (const [k, a] of [['mt', 'top'], ['mb', 'bottom'], ['ml', 'left'], ['mr', 'right']]) if (val(m, a)) cfg[k] = Math.max(0, mm(Math.abs(val(m, a))));
      { const g = m && +val(m, 'gutter'); if (g) cfg.gut = mm(g); }
      for (const [t, k] of [['headerReference', 'header'], ['footerReference', 'footer']]) { const refs = hijos(secs.find(s => hijos(s, t).length) || sec, t), f = refs.find(r => (val(r, 'type') || 'default') === 'default'); if (refs.length > 1) aviso.add('los encabezados distintos por página'); const d = f && rel[val(f, 'id')] && await lee('word/' + rel[val(f, 'id')].t); if (!d) continue;
        const todos = [...d.getElementsByTagName('*')]; const dib = todos.filter(e => e.localName === 'drawing');
        if (dib.length || todos.some(e => e.localName === 'pict')) { const R = {}, n = rel[val(f, 'id')].t.split('/').pop(); for (const r of (await lee(`word/_rels/${n}.rels`))?.getElementsByTagName('Relationship') || []) R[r.getAttribute('Id')] = { t: r.getAttribute('Target'), ext: r.getAttribute('TargetMode') === 'External' };
          let q = null, h = ''; for (const x of k === 'header' ? dib : []) { h = await img(x, R); if (h) { q = x; break; } } const m = /src="([^"]+)" width="(\d+)" height="(\d+)"/.exec(h);
          if (m && m[3] / 96 * 25.4 <= 60) { const W = m[2] / 96 * 25.4, H = m[3] / 96 * 25.4, bl = [...q.getElementsByTagName('*')], ph = bl.find(e => e.localName === 'positionH'), al = bl.some(e => e.localName === 'anchor') && ph?.textContent.trim(), an = (cfg.land ? cfg.ph : cfg.pw) - cfg.ml - cfg.mr, sube = t => { let e = q; while (e && e.localName !== t) e = e.parentElement; return e; }, tc = sube('tc'), he = tc && hijos(tc.parentElement, 'tc'), jp = val(hijo(hijo(sube('p'), 'pPr'), 'jc')), xm = al && +al / 36000 + W / 2 - (ph.getAttribute('relativeFrom') === 'page' ? cfg.ml : 0);
            cfg.himg = { src: m[1], w: r2(W), h: r2(H), a: /^(left|center|right)$/.test(al) ? al : al && isFinite(al) ? (xm < an * .36 ? 'left' : xm > an * .64 ? 'right' : 'center') : he?.length > 1 ? (he[0] === tc ? 'left' : he.at(-1) === tc ? 'right' : 'center') : { center: 'center', right: 'right', end: 'right' }[jp] || 'left' }; if (dib.length > 1) aviso.add('las demás imágenes del encabezado'); }
          else aviso.add('las imágenes del encabezado o pie'); }
        let tx = '', c = 0, ins = ''; const cod = t => /\bMERGEFIELD\b/.test(t) ? Campo.nombre(Campo.deWord(t)) : /\bPAGE\b/.test(t) ? '{p}' : /\bNUMPAGES\b/.test(t) ? '{t}' : null;
        for (const e of todos) { if (e.localName === 'fldChar') { const t = val(e, 'fldCharType'); if (t === 'begin') { c = 1; ins = ''; } else if (t === 'separate') { const k = cod(ins); if (k) tx += k; c = k ? 1 : 2; } else { if (c === 1 && ins) { const k = cod(ins); if (k && !tx.endsWith(k)) tx += k; } c = 0; } } else if (e.localName === 'instrText') ins += e.textContent; else if (e.localName === 'fldSimple') { const k = cod(val(e, 'instr') || ''); if (k) { tx += k; e.dataset_ = 1; } } else if (e.localName === 't' && c !== 1 && !(p => { while (p) { if (p.dataset_) return true; p = p.parentElement; } })(e)) tx += e.textContent; else if (e.localName === 'p' && tx || e.localName === 'tab') tx += ' '; }
        tx = tx.replace(/\s+/g, ' ').trim(); if (k === 'footer' && /\{p\}$/.test(tx) && !/\{t\}/.test(tx)) { cfg.nums = true; tx = tx.replace(/\{p\}$/, ''); }
        { const pt = todos.find(e => e.localName === 'p' && [...e.getElementsByTagName('*')].some(q => q.localName === 't' && q.textContent.trim())), jc = val(pt ? hijo(hijo(pt, 'pPr'), 'jc') : todos.find(e => e.localName === 'jc')), a = { center: 'center', right: 'right', end: 'right' }[jc] || 'left'; cfg[k === 'header' ? 'hal' : 'fal'] = a; }
        cfg[k] = tx.replace(/\s+/g, ' ').replace(/[\s·|\-–]+$/, '').trim(); } }
    if (h1c && /^[0-9a-f]{6}$/i.test(h1c)) cfg.hc = '#' + h1c;
    { const t = val([...((await lee('word/settings.xml'))?.getElementsByTagName('*') || [])].find(e => e.localName === 'mainDocumentType')); if (hayComb || t || /«[^«»]+»/.test((cfg.header || '') + (cfg.footer || ''))) cfg.comb = { t: { mailingLabels: 'etiquetas', envelopes: 'sobres', catalog: 'lista' }[t] || 'cartas' }; }
    return { html, cfg, avisos: [...aviso] };
  }
};
