// Plantillas: cada una se escribe en un lenguaje breve (ver «Marca») y aquí se viste con uno de los diseños.
const Plantillas = (() => {
  const txt = [], cats = [], NEG = '#1f2937', GRIS = '#6b7280', RAYA = '#cbd5e1';
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), tinte = (h, k) => '#' + rgb(h).map(v => Math.round(v + (255 - v) * k).toString(16).padStart(2, '0')).join('');
  const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), neg = s => e(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/__(?=\S)(.+?)(?<=\S)__/g, '<em>$1</em>').replace(/¶/g, '<br>');
  const sp = (t, c) => `<span style="${c}">${t}</span>`, P = (t, st = '') => `<p${st ? ` style="${st}"` : ''}>${t || '<br>'}</p>`, NO = 'border:none;', td = (h, st, x = '') => `<td${x} style="${st}">${h}</td>`;
  const T = (filas, w, x = '') => `<table data-sinborde="1" style="width:100%${x}">${w ? `<colgroup>${w.map(v => `<col style="width:${v}%">`).join('')}</colgroup>` : ''}<tbody>${filas.map(f => Array.isArray(f) ? `<tr>${f.join('')}</tr>` : `<tr style="height:${f.h}pt">${f.c.join('')}</tr>`).join('')}</tbody></table>`;
  const borde = (l, w, c) => `border-${l}:${w}pt solid ${c};`, lados = o => ['top', 'right', 'bottom', 'left'].map(l => o[l] ? borde(l, ...o[l]) : `border-${l}:none;`).join('');

  /* Marca, línea a línea:
     # apartado   ## subapartado   - viñeta   + número   ? casilla   . espacio   --- página   ^ índice
     :2 Campo; Campo=valor    campos para rellenar en 2 columnas
     |! Col%40 | Col>         tabla con cabecera (ancho y alineación a la derecha);  | a | b  fila;  |= total;  |*3 filas en blanco (|*3,30 con 30 pt de alto)
     > recuadro   _3 renglones   ~ firma; firma   < a la derecha   = al centro   ! aviso en gris
     [[30 … ][ … ]] dos zonas   {2 … } columnas de texto */
  function cuerpo(l, d) {
    let o = '', i = 0; const C = d.col, S = d.tam || 10.5;
    const cc = +d.op.c || 0, Z = [1, .72, .5][cc], mg = (a, b) => `margin:${Math.round(a * Z)}pt 0 ${Math.round(b * Z)}pt`; const apart = t => d.ap === 'formal' ? `<h2 style="${mg(13, 5)}">${sp(neg(t), 'font-size:11.5pt')}</h2>` : d.ap === 'barra' ? `<h2 data-borde="1" style="${mg(14, 6)};border-left:3pt solid ${C};padding-left:7pt">${sp(neg(t), 'font-size:13pt')}</h2>` : d.ap === 'tira' ? `<h2 data-borde="1" style="${mg(14, 6)};background-color:${tinte(C, .88)};padding:3pt 6pt;border-bottom:.75pt solid ${C}">${sp(neg(t), 'font-size:12.5pt')}</h2>` : `<h2 data-borde="1" style="${mg(14, 6)};border-bottom:1pt solid ${C};padding-bottom:2pt">${sp(neg(t), 'font-size:13pt')}</h2>`;
    while (i < l.length) {
      const s = l[i], k = s[0], r = s.slice(1).trim();
      if (!s) { i++; continue; }
      if (s === '---') { o += '<div class="salto" contenteditable="false">Salto de página</div>'; i++; continue; }
      if (s === '^') { o += '<div class="indice" contenteditable="false"></div>'; i++; continue; }
      if (s === '.') { o += P(''); i++; continue; }
      if (s.startsWith('##')) { o += `<h3 style="${mg(9, 3)}">${sp(neg(s.slice(2).trim()), 'font-size:11pt')}</h3>`; i++; continue; }
      if (k === '#') { o += apart(r); i++; continue; }
      if (k === '-' || k === '+') { const t = k === '-' ? 'ul' : 'ol'; let h = ''; while (l[i]?.[0] === k && l[i] !== '---') h += `<li>${neg(l[i++].slice(1).trim())}</li>`; o += `<${t}>${h}</${t}>`; continue; }
      if (k === '?') { while (l[i]?.[0] === '?') o += P('☐  ' + neg(l[i++].slice(1).trim()), 'margin:0 0 4pt 16pt;text-indent:-16pt'); continue; }
      if (k === ':') { const m = /^:(\d)?\s*(.*)$/.exec(s), n = +m[1] || 2, c = m[2].split(';').map(x => x.trim()).filter(Boolean).map(x => { const j = x.indexOf('='); return j < 0 ? [x, ''] : [x.slice(0, j).trim(), x.slice(j + 1).trim()]; }), F = []; const cel = ([a, b]) => td(P(sp(e(a), `font-size:8pt;color:${GRIS}`), 'margin:0') + P(b ? neg(b) : '', 'margin:0'), lados({ bottom: [.75, RAYA] }));
        for (let j = 0; j < c.length; j += n) { const f = c.slice(j, j + n).map(cel); while (f.length < n) f.push(td('<br>', NO)); F.push(f); } o += T(F, Array(n).fill(100 / n)); i++; continue; }
      if (k === '|') { let w = [], al = [], F = [], n = 0, z = 0; while (l[i]?.[0] === '|') { if (n && l[i][1] === '!' && l[i].split('|').length - 1 !== n) break; const q = l[i++], c = q.replace(/^\|[!=]?/, '').split('|').map(x => x.trim());
          if (q[1] === '!') { al = c.map(x => />$/.test(x.replace(/%\d+/, ''))); w = c.map(x => +(/%(\d+)/.exec(x) || [])[1] || 0); const li = 100 - w.reduce((a, b) => a + b, 0), ce = w.filter(x => !x).length; w = w.map(x => x || li / ce); n = c.length; F.push(c.map((x, j) => td(P(sp(`<strong>${neg(x.replace(/%\d+/, '').replace(/>$/, '').trim()) || '&nbsp;'}</strong>`, 'font-size:9.5pt;color:#ffffff'), 'margin:0' + (al[j] ? ';text-align:right' : '')), `background-color:${C};` + lados({ bottom: [.75, C] })))); z = 0; }
          else if (/^\|\*\d/.test(q)) { const [a, h] = q.slice(2).split(',').map(Number); for (let j = 0; j < (cc > 1 && a > 2 ? a - 1 : a); j++) F.push({ h: Math.round((h || 20) * [1, .85, .8][cc]), c: Array.from({ length: n }, () => td('<br>', lados({ bottom: [.75, RAYA] }))) }); }
          else { const tot = q[1] === '='; n ||= c.length; z++; F.push(Array.from({ length: n }, (_, j) => td((c[j] || '').split('¶').map(x => P(x.trim() ? (tot ? `<strong>${neg(x.trim())}</strong>` : neg(x.trim())) : '', 'margin:0' + (al[j] || /^[−-]?\[0,00\]/.test(x.trim()) ? ';text-align:right' : ''))).join(''), (tot ? `background-color:${tinte(C, .88)};` : z % 2 ? '' : 'background-color:#f8fafc;') + lados({ bottom: [.75, tot ? C : RAYA] })))); } }
        o += T(F, w.length ? w : null); continue; }
      if (k === '>') { let h = ''; while (l[i]?.[0] === '>') h += P(neg(l[i++].slice(1).trim()), 'margin:0 0 2pt'); o += T([[td(h, `background-color:${tinte(C, .92)};` + lados({ left: [3, C] }))]]); continue; }
      if (k === '_') { o += T(Array.from({ length: Math.max(1, (+r || 1) - (cc > 1 && r > 2 ? 1 : 0)) }, () => ({ h: cc ? 19 : 22, c: [td('<br>', lados({ bottom: [.75, '#94a3b8'] }))] }))); i++; continue; }
      if (k === '~') { const f = r.split(';').map(x => x.trim()), n = f.length, a = n === 1 ? [45, 55] : f.flatMap((_, j) => j ? [6, (100 - 6 * (n - 1)) / n] : [(100 - 6 * (n - 1)) / n]); const c = f.flatMap((x, j) => { const y = td(P('', 'margin:0') + P('', 'margin:0') + P('', 'margin:0') + x.split('¶').map((t, q) => q ? P(sp(neg(t), `font-size:9pt;color:${GRIS}`), 'margin:0') : `<p data-borde="1" style="margin:0;border-top:.75pt solid ${NEG};padding-top:3pt"><strong>${neg(t)}</strong></p>`).join(''), NO); return j ? [td('<br>', NO), y] : [y]; }); if (n === 1) c.push(td('<br>', NO)); o += T([c], a); i++; continue; }
      if (k === '<') { o += P(neg(r), 'text-align:right'); i++; continue; } if (/^=[tns] /.test(s)) { const z = s[1], q = neg(s.slice(3)); o += z === 't' ? `<p class="titulo" style="text-align:center">${sp(q, 'font-size:26pt')}</p><p data-borde="1" style="margin:0 150pt 14pt;border-top:2.25pt double ${C}"><br></p>` : z === 'n' ? `<p data-borde="1" style="text-align:center;margin:0 110pt 10pt;border-bottom:.75pt solid ${GRIS};line-height:1.2">${sp(`<strong>${q}</strong>`, 'font-size:24pt')}</p>` : P(sp(`<strong>${q}</strong>`, 'font-size:16pt;color:' + C), 'text-align:center'); i++; continue; } if (k === '=') { o += P(neg(r), 'text-align:center'); i++; continue; }
      if (k === '!') { o += P(sp(neg(r), `font-size:8.5pt;color:${GRIS}`)); i++; continue; }
      if (s.startsWith('[[')) { const p = +s.slice(2) || 32, a = [], b = []; let z = a; i++; while (l[i] !== ']]') { if (l[i] === undefined) throw new Error('Falta ]]'); if (l[i] === '][') z = b; else z.push(l[i]); i++; } i++; const lat = p < 45; o += T([[td(cuerpo(a, { ...d, ap: 'raya' }), (lat ? `background-color:${tinte(C, .92)};` : '') + NO), td('<br>', NO), td(cuerpo(b, { ...d, ap: 'raya' }), NO)]], [p, 3, 97 - p]); continue; }
      if (s[0] === '{') { const n = +r || 2, a = []; i++; while (l[i] !== '}') { if (l[i] === undefined) throw new Error('Falta }'); a.push(l[i++]); } i++; o += `<div class="cols" data-n="${n}">${cuerpo(a, d)}</div>`; continue; }
      o += P(neg(s)); i++;
    }
    return o;
  }
  const mayus = t => t.toLocaleUpperCase('es');
  const CAB = {
    banda: d => T([[td(P(sp(e(mayus(d.cat)), 'font-size:8.5pt;color:' + tinte(d.col, .75)), 'margin:4pt 0 2pt') + P(sp(`<strong>${e(d.t)}</strong>`, 'font-size:20pt;color:#ffffff'), 'margin:0 0 2pt;line-height:1.15') + P(sp(e(d.sub), 'font-size:10pt;color:' + tinte(d.col, .85)), 'margin:0 0 5pt'), `background-color:${d.col};` + NO)]]),
    edit: d => P(sp(`<strong>${e(mayus(d.cat))}</strong>`, 'font-size:9pt;color:' + d.col), 'margin:0 0 3pt') + `<p class="titulo">${sp(e(d.t), 'font-size:25pt')}</p><p data-borde="1" style="margin:0 0 12pt;border-bottom:2.25pt solid ${d.col};padding-bottom:7pt">${sp(e(d.sub), `font-size:11.500pt;color:${GRIS}`.replace('500', '5'))}</p>`,
    lat: d => T([[td(P(sp(`<strong>${e(d.t)}</strong>`, 'font-size:21pt;color:' + NEG), 'margin:0;line-height:1.15') + P(sp(e(d.sub), `font-size:10.5pt;color:${GRIS}`), 'margin:0'), lados({ left: [6, d.col] }))]]),
    doc: d => T([[td(P(sp(`<strong>${e(mayus(d.t))}</strong>`, 'font-size:19pt;color:' + d.col), 'margin:0;line-height:1.15') + P(sp(e(d.sub), `font-size:9.5pt;color:${GRIS}`), 'margin:0'), lados({ bottom: [2.25, d.col] }) + 'vertical-align:bottom;'), td(P('<strong>[Nombre de la entidad]</strong>', 'margin:0;text-align:right') + P(sp('[Dirección] · [NIF]', `font-size:8.5pt;color:${GRIS}`), 'margin:0;text-align:right') + P(sp('[Teléfono] · [Correo]', `font-size:8.5pt;color:${GRIS}`), 'margin:0;text-align:right'), lados({ bottom: [2.25, d.col] }) + 'vertical-align:bottom;')]], [60, 40]),
    formal: d => P(sp(`<strong>${e(mayus(d.t))}</strong>`, 'font-size:16pt;color:' + NEG), 'text-align:center;margin:0 0 3pt;line-height:1.2') + `<p data-borde="1" style="text-align:center;margin:0 0 14pt;border-bottom:2.25pt double ${d.col};padding-bottom:7pt">${sp(e(d.sub), `font-size:10.5pt;color:${GRIS}`)}</p>`,
    portada: d => P('').repeat(7) + T([[td(P(sp(`<strong>${e(mayus(d.cat))}</strong>`, 'font-size:10pt;color:' + d.col), 'margin:0 0 6pt') + P(sp(`<strong>${e(d.t)}</strong>`, 'font-size:32pt;color:' + NEG), 'margin:0 0 6pt;line-height:1.1') + P(sp(e(d.sub), `font-size:14pt;color:${GRIS}`), 'margin:0'), lados({ left: [8, d.col] }))]]) + P('').repeat(9) + T([['Autoría', 'Entidad', 'Fecha', 'Versión'].map(x => td(P(sp(x, `font-size:8.5pt;color:${GRIS}`), 'margin:0') + P(`[${x === 'Fecha' ? 'Mes y año' : x === 'Versión' ? '1.0' : 'Nombre'}]`, 'margin:0'), lados({ top: [1.5, d.col] })))], [25, 25, 25, 25]) + '<div class="salto" contenteditable="false">Salto de página</div><div class="indice" contenteditable="false"></div><div class="salto" contenteditable="false">Salto de página</div>',
    carta: d => T([[td(P(sp('<strong>[Tu nombre o entidad]</strong>', 'font-size:15pt;color:' + d.col), 'margin:0') + P(sp('[Dirección] · [Código postal y ciudad]', `font-size:9pt;color:${GRIS}`), 'margin:0'), lados({ bottom: [1.5, d.col] }) + 'vertical-align:bottom;'), td(P(sp('[Teléfono]', `font-size:9pt;color:${GRIS}`), 'margin:0;text-align:right') + P(sp('[Correo electrónico]', `font-size:9pt;color:${GRIS}`), 'margin:0;text-align:right'), lados({ bottom: [1.5, d.col] }) + 'vertical-align:bottom;')]], [65, 35]) + P(''),
    cv: d => P(sp('<strong>[Nombre y apellidos]</strong>', 'font-size:26pt;color:' + d.col), 'margin:0;line-height:1.1') + `<p data-borde="1" style="margin:0 0 10pt;border-bottom:1.5pt solid ${d.col};padding-bottom:6pt">${sp(e(d.op.puesto || '[Puesto o especialidad]'), `font-size:12pt;color:${GRIS}`)}</p>`,
    examen: d => T([[td(P('<strong>[Nombre del centro]</strong>', 'margin:0') + P(sp('[Departamento] · Curso [2026/2027]', `font-size:9pt;color:${GRIS}`), 'margin:0'), NO), td(P(sp('Calificación', `font-size:8pt;color:${GRIS}`), 'margin:0;text-align:center') + P('') , `border:1pt solid ${d.col};`, ' rowspan="2"')], [td(P(sp(`<strong>${e(d.op.tit || d.t)}</strong>`, 'font-size:18pt;color:' + d.col), 'margin:0;line-height:1.15') + P(sp(e(d.sub), `font-size:10pt;color:${GRIS}`), 'margin:0'), NO)]], [80, 20]),
    nada: () => ''
  };
  // letra, márgenes y aspecto de los apartados que acompañan a cada cabecera
  const EST = { banda: { ap: 'raya' }, edit: { ap: 'raya', f: 'Georgia', tam: 10.5 }, lat: { ap: 'barra' }, doc: { ap: 'raya' }, formal: { ap: 'formal', f: 'Cambria', tam: 11, just: 1 }, portada: { ap: 'raya', f: 'Cambria', tam: 11, just: 1 }, carta: { ap: 'raya', tam: 11, just: 1 }, cv: { ap: 'raya', tam: 10 }, examen: { ap: 'tira', tam: 11 }, nada: { ap: 'raya' } };
  function monta(a, b) {
    const c = cats[a], q = c.l[b]; if (q.hace) return q.hace(q); const d = { ...EST[q.dis], ...(q.op.f ? { f: q.op.f } : {}), cat: c.n, col: c.k, t: q.t, sub: q.d, op: q.op }; let h = CAB[q.dis](d) + cuerpo(q.x, d); const g = !!q.op.land;
    if (d.just) h = h.replace(/<p>(?=[^<]{90})/g, '<p style="text-align:justify">');
    return { titulo: q.t, html: h, cfg: { font: q.op.f || d.f || 'Calibri', size: (d.tam || 10.5) - (q.op.c ? .5 : 0), lh: q.dis === 'portada' ? 1.2 : q.op.c ? 1.05 : 1.1, after: [6, 4, 3][+q.op.c || 0], hc: c.k, land: g, mt: [18, 14, 12][+q.op.c || 0], mb: [18, 15, 14][+q.op.c || 0], ml: 20, mr: 20, fal: 'right', footer: /^(carta|cv|nada)$/.test(q.dis) ? '' : q.t, nums: !/^(carta|cv|nada)$/.test(q.dis), ...(q.op.m ? { mt: q.op.m, mb: q.op.m } : {}) } };
  }
  return {
    cats,
    // «== Categoría | color» abre categoría; «@ Título | descripción | diseño clave=valor» abre plantilla
    suma(t) { let q; for (const s0 of t.split('\n')) { const s = s0.trim(); if (s.startsWith('== ')) { const [n, k] = s.slice(3).split('|').map(x => x.trim()); cats.push({ n, k, l: [] }); q = null; } else if (s.startsWith('@ ')) { const [t, d, x = 'lat'] = s.slice(2).split('|').map(x => x.trim()), [dis, ...r] = x.split(' '); q = { t, d, dis, x: [], op: Object.fromEntries(r.map(v => { const [a, ...b] = v.split('='); return [a, b.join('=').replace(/_/g, ' ') || 1]; })) }; if (!CAB[dis]) throw new Error('Diseño desconocido: ' + dis); cats.at(-1).l.push(q); } else if (q) q.x.push(s); } },
    da(i) { const [a, b] = i.split('.').map(Number); return monta(a, b); }
  };
})();
