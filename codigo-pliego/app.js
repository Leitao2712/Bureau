const $ = s => document.querySelector(s), dlg = $('#dlg'), hoja = $('#hoja'), mesa = $('#mesa');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const BASE = { font: 'Calibri', size: 11, lh: 1.15, after: 8, hc: '#1f3864', pw: 210, ph: 297, land: false, mt: 25, mb: 25, ml: 25, mr: 25, gut: 0, header: '', footer: '', nums: true, lang: 'es' };
const TAM = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 36, 48, 72];
const nuevoId = () => 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
let ed, zoom = 1, sucio = false, guardando = null, reloj, local, nube = null, descargas = null, cargando = true;
let doc = { id: nuevoId(), titulo: 'Documento de ejemplo', cfg: { ...BASE }, fecha: 0 };
const ls = { get(k) { try { return JSON.parse(localStorage.getItem('pliego:' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('pliego:' + k, JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem('pliego:' + k); } catch {} } };
const estado = t => { $('#estado').textContent = t; };

/* ---------- la página ---------- */
function aplica() { aplicaCss(); repagina(); }
function aplicaCss() {
  { const c = doc.cfg, k = Modelo.cabecera(c); if (k && c.mt < k.falta - .5) { if (c.himg.mt0 === undefined || c.mt !== c.himg.mt1) c.himg.mt0 = c.mt; c.mt = c.himg.mt1 = k.falta; } }
  const c = doc.cfg, s = document.body.style, w = c.land ? c.ph : c.pw, h = c.land ? c.pw : c.ph;
  for (const [k, v] of Object.entries({ pw: w + 'mm', ph: h + 'mm', mt: c.mt + 'mm', mb: c.mb + 'mm', ml: c.ml + (c.gut || 0) + 'mm', mr: c.mr + 'mm', df: LETRAS[c.font] || Modelo.pila(c.font), ds: c.size + 'pt', dl: Math.round(c.lh * 120) / 100, da: c.after + 'pt', hc: c.hc })) s.setProperty('--' + k, v);
  ed?.getBody().setAttribute('lang', c.lang || 'es');
}

/* ---------- ventanas ---------- */
let foco;
function ventana(h, listo, o = {}) { cierraPop(); foco = document.activeElement; dlg.style.setProperty('--w', (o.w || 520) + 'px'); dlg.innerHTML = h; dlg.showModal(); return new Promise(ok => { dlg.antes = dlg.vale = null; dlg.onclose = () => { dlg.antes?.(); dlg.antes = null; ok(dlg.returnValue); dlg.returnValue = ''; dlg.oninput = null; ed?.focus(); }; dlg.onclick = e => { const b = e.target.closest('[data-r]'); if (b && (!dlg.vale || dlg.vale(b.dataset.r))) dlg.close(b.dataset.r); }; listo?.(); }); }
const aviso = (t, p) => ventana(`<h2>${esc(t)}</h2><p>${esc(p)}</p><div class="fila"><button class="si" data-r="ok">Entendido</button></div>`);

const ESTILOS = [['p', 'Normal'], ['titulo', 'Título'], ['subtitulo', 'Subtítulo'], ['h1', 'Título 1'], ['h2', 'Título 2'], ['h3', 'Título 3'], ['h4', 'Título 4'], ['blockquote', 'Cita'], ['pre', 'Código']];
let plegada = false; function pliega(v = !plegada) { plegada = v; ls.set('plegada', v); $('#cinta').hidden = v; }
for (const z of ['#pest', '#cinta', '#top']) $(z).addEventListener('mousedown', e => { if (e.target.closest('button,label')) e.preventDefault(); }); // no perder la selección

let marca; // selección guardada cuando un cuadro propio se lleva el foco
const X = {
  color(v, b) { paleta(b, v === 'ForeColor' ? 'Automático' : 'Sin resaltar', c => c ? ed.execCommand(v, false, c) : ed.formatter.remove(v === 'ForeColor' ? 'forecolor' : 'hilitecolor', { value: null }, null, true)); },
  celda(v, b) { paleta(b, 'Sin color', c => ed.execCommand('mceTableApplyCellStyle', false, { 'background-color': c || '' })); },
  brocha() {
    if (brocha) { brocha = null; return; }
    const n = ed.selection.getNode(), cs = getComputedStyle(n), f = ed.formatter; brocha = { bold: f.match('bold'), italic: f.match('italic'), underline: f.match('underline'), strikethrough: f.match('strikethrough'), font: cs.fontFamily, size: Modelo.pt(cs.fontSize) + 'pt', color: cs.color }; nota('Selecciona el texto al que quieres dar el mismo formato.');
  },
  lista(v, b) { menu(b, [['Viñeta •', 'ul', 'disc'], ['Círculo ○', 'ul', 'circle'], ['Cuadrado ▪', 'ul', 'square'], null, ['1, 2, 3', 'ol', 'decimal'], ['a, b, c', 'ol', 'lower-alpha'], ['A, B, C', 'ol', 'upper-alpha'], ['i, ii, iii', 'ol', 'lower-roman'], ['I, II, III', 'ol', 'upper-roman']].map(x => x && [x[0], '', () => ed.execCommand(x[1] === 'ul' ? 'InsertUnorderedList' : 'InsertOrderedList', false, { 'list-style-type': x[2] })])); },
  linea(v, b) { menu(b, [...[1, 1.15, 1.5, 2, 2.5].map(n => [String(n).replace('.', ','), '', () => ed.execCommand('LineHeight', false, String(Math.round(n * 120) / 100))]), null, ['Sin espacio después', '', () => esp('0pt')], ['Espacio después de 12 pt', '', () => esp('12pt')]]); },
  letra(v, b) { // cada letra se enseña con su propia forma
    const m = ed.selection.getBookmark(2, true), act = Cinta.E.letra, fila = (n, css) => `<button data-k="${esc(n)}" style="font-family:${esc(css)}"${n === act ? ' aria-current="true"' : ''}>${esc(n)}</button>`;
    const p = popup(b, 'menu letras', Letras.G.map((g, i) => `<small>${g}</small>` + (i ? '' : Object.entries(Letras.D).map(([n, c]) => fila(n, c)).join('')) + Letras.L.filter(x => x.g === i).map(x => fila(x.n, x.css)).join('')).join('')); if (!p) return;
    p.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' }); (async () => { for (const x of Letras.L) await Letras.muestra(x); })();
    p.onclick = async e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; cierraPop(); ed.focus(); ed.selection.moveToBookmark(m); ed.execCommand('FontName', false, LETRAS[k]); refleja(); refresca(); cambia(); };
  },
  tabla(v, b) { const p = popup(b, 'tab', Array.from({ length: 80 }, (_, i) => `<button aria-label="${(i / 10 | 0) + 1} por ${i % 10 + 1}" data-f="${(i / 10 | 0) + 1}" data-k="${i % 10 + 1}"></button>`).join('') + '<p>Elige filas y columnas</p>'); if (!p) return; const sobre = e => { const t = e.target; if (!t.dataset.f) return; p.querySelectorAll('button').forEach(q => q.classList.toggle('on', +q.dataset.f <= +t.dataset.f && +q.dataset.k <= +t.dataset.k)); p.querySelector('p').textContent = `${t.dataset.f} filas × ${t.dataset.k} columnas`; }; p.onpointerover = sobre; p.onclick = e => { const t = e.target; if (t.dataset.f) { cierraPop(); insTabla(+t.dataset.f, +t.dataset.k); } }; },
  imagen() { marca = ed.selection.getBookmark(2, true); $('#fImg').click(); },
  busca() { Busca.abre(); }, orto() { Idioma.ortografia(); }, pagEntera() { const c = doc.cfg; ponZoom(Math.min((mesa.clientWidth - 24) / ((c.land ? c.ph : c.pw) * 96 / 25.4), (mesa.clientHeight - 20) / ((c.land ? c.pw : c.ph) * 96 / 25.4))); mesa.scrollTop = Math.max(0, (Paginas.inicios[Paginas.de(ed.selection.getNode()) - 1] || 0) * zoom + 8); }, async otroZoom() { const v = await forma('Zoom', [{ id: 'z', l: 'Porcentaje', tipo: 'num', v: Math.round(zoom * 100), min: 40, max: 300, paso: 5 }], { sinSel: true }); if (v) ponZoom(v.z / 100); },
  salto() { parte('<div class="salto" contenteditable="false">Salto de página</div>'); },
  indice(de) { if (de ? !listaMarc().length : !ed.getBody().querySelector('h1,h2,h3')) return de ? aviso('Todavía no hay marcadores', 'Créalos antes en Otros › Crear marcador.') : aviso('Todavía no hay títulos', 'La tabla de contenidos se crea con los párrafos que tengan el estilo Título 1, 2 o 3. Aplícalos y vuelve a insertarla.'); parte(`<div class="indice" contenteditable="false"${de ? ' data-de="marcadores"' : ''}></div>`); refresca(); },
  async fecha() { const d = new Date(), l = { es: 'es-ES', pt: 'pt-PT' }[doc.cfg.lang || 'es'], F = [{ day: 'numeric', month: 'long', year: 'numeric' }, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, { day: '2-digit', month: '2-digit', year: 'numeric' }, { month: 'long', year: 'numeric' }, { hour: '2-digit', minute: '2-digit' }, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }].map(o => d.toLocaleString(l, o)); const v = await forma('Fecha y hora', [{ id: 'f', l: 'Formato', tipo: 'sel', a: 1, v: F[ls.get('ff') || 0], op: F }], { ok: 'Insertar' }); if (v) { ls.set('ff', F.indexOf(v.f)); ed.insertContent(esc(v.f)); } },
  nota(fin) { fin = fin === 'fin'; const m = ed.selection.getBookmark(2, true); editor(fin ? 'Nota al final' : 'Nota al pie', '', 'Texto de la nota').then(r => { ed.focus(); ed.selection.moveToBookmark(m); if (!r?.t) return; ed.selection.collapse(false); ed.insertContent(`<sup class="nota"${fin ? ' data-fin="1"' : ''} data-nota="${esc(r.t)}" contenteditable="false">1</sup>`); refresca(); }); },
  coment() { if (ed.selection.isCollapsed()) return aviso('Selecciona primero el texto', 'Marca la palabra o frase que quieres comentar y vuelve a pulsar Comentario.'); const m = ed.selection.getBookmark(2, true); editor('Comentario', '', 'Escribe el comentario').then(r => { ed.focus(); ed.selection.moveToBookmark(m); if (!r?.t) return; ed.undoManager.transact(() => ed.formatter.apply('coment', { id: 'c' + Date.now().toString(36), t: r.t, f: String(Date.now()) })); ed.selection.collapse(false); if (!verCom) X.vercom(); refresca(); cambia(); }); },
  vercom() { verCom = !verCom; ls.set('vercom', verCom); refresca(); }, paginas() { Paginas.on = !Paginas.on; ls.set('paginas', Paginas.on); refresca(); cuenta(); }, dicta,
  bordes() { const t = ed.dom.getParent(ed.selection.getStart(), 'table'); if (t) ed.undoManager.transact(() => { if (t.hasAttribute('data-sinborde')) t.removeAttribute('data-sinborde'); else t.setAttribute('data-sinborde', '1'); }); },
  ancho() { zoom = 1; const w = doc.cfg.land ? doc.cfg.ph : doc.cfg.pw; ponZoom((mesa.clientWidth - 24) / (w * 96 / 25.4)); },
  foco() { document.body.classList.toggle('foco'); if (document.body.classList.contains('foco')) estado('F9 para volver'); else estado(''); },
  corrector() { const b = ed.getBody(); b.spellcheck = !b.spellcheck; estado(b.spellcheck ? 'Corrector activado' : 'Corrector desactivado'); ed.focus(); },
  palabras() { const t = texto(), s = ed.selection.getContent({ format: 'text' }); aviso('Recuento', `Palabras: ${npal(t).toLocaleString('es')}. Caracteres con espacios: ${t.replace(/\n/g, '').length.toLocaleString('es')}. Sin espacios: ${t.replace(/\s/g, '').length.toLocaleString('es')}.${s.trim() ? ` En la selección: ${npal(s).toLocaleString('es')} palabras.` : ''}`); }
};
let brocha = null, verCom = ls.get('vercom') !== false;
const util = () => { const b = ed.getBody(), c = getComputedStyle(b); return b.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); };
function asas() { // TinyMCE coloca mal los tiradores de imágenes y tablas cuando la hoja tiene zoom
  if (zoom === 1) return; let im = ed.selection.getNode(); if (im.nodeName !== 'IMG') im = ed.dom.getParent(im, 'table'); if (!im) return; const r = im.getBoundingClientRect(), o = ed.getBody().getBoundingClientRect();
  for (const [n, x, y] of [['nw', 0, 0], ['ne', 1, 0], ['se', 1, 1], ['sw', 0, 1]]) { const h = document.getElementById('mceResizeHandle' + n); if (h) { h.style.left = (r.left - o.left + r.width * x) / zoom - h.offsetWidth / 2 + 'px'; h.style.top = (r.top - o.top + r.height * y) / zoom - h.offsetHeight / 2 + 'px'; } }
}
function insTabla(f, k) { ed.undoManager.transact(() => { ed.execCommand('mceInsertTable', false, { rows: f, columns: k }); const t = ed.dom.getParent(ed.selection.getStart(), 'table'); if (t) { ed.dom.setStyle(t, 'width', Math.floor(util()) + 'px'); t.querySelectorAll('col').forEach(c => { c.style.width = 100 / k + '%'; }); t.querySelectorAll('td,th').forEach(c => { c.style.width = ''; }); } }); }
function esp(v) { ed.undoManager.transact(() => ed.selection.getSelectedBlocks().forEach(b => ed.dom.setStyle(b, 'margin-bottom', v))); }
function orden(c, v, b) { if (c.startsWith('x:')) X[c.slice(2)](v, b); else ed.execCommand(c); if (!pop && !dlg.open) refleja(); }
function parte(h) { // inserta un bloque entero en el nivel superior, partiendo el párrafo si hace falta
  ed.undoManager.transact(() => {
    const b = ed.getBody(); let n = ed.selection.getNode(); while (n !== b && n.parentNode !== b) n = n.parentNode;
    const nuevo = ed.dom.createFragment(h).firstChild; let sig;
    if (n === b) b.append(nuevo); else if (/^(P|H\d)$/.test(n.nodeName) && n.textContent) { const r = ed.selection.getRng(), q = document.createRange(); r.collapse(false); q.setStart(r.startContainer, r.startOffset); q.setEnd(n, n.childNodes.length); const f = q.extractContents(); sig = n.cloneNode(false); sig.append(f); if (!sig.textContent && !sig.querySelector('img')) sig = null; n.after(nuevo); if (!n.textContent && !n.querySelector('img')) n.remove(); if (sig) nuevo.after(sig); } else n.after(nuevo);
    if (!sig) { sig = nuevo.nextElementSibling && nuevo.nextElementSibling.nodeName === 'P' ? nuevo.nextElementSibling : ed.dom.create('p', {}, '<br data-mce-bogus="1">'); if (!sig.parentNode) nuevo.after(sig); }
    ed.selection.setCursorLocation(sig, 0);
  }); ed.nodeChanged(); cambia();
}
/* ---------- notas, comentarios y páginas ---------- */
function editor(t, v, ayuda, borrar) { let val; return ventana(`<h2>${esc(t)}</h2><textarea id="gX" rows="5" aria-label="${esc(ayuda)}" placeholder="${esc(ayuda)}"></textarea><div class="fila">${borrar ? '<button data-r="borrar" style="margin-right:auto">Eliminar</button>' : ''}<button data-r="">Cancelar</button><button class="si" data-r="ok">Guardar</button></div>`, () => { const x = $('#gX'); getSelection().removeAllRanges(); x.value = v; x.oninput = () => { val = x.value; }; val = v; x.focus(); x.setSelectionRange(v.length, v.length); x.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); dlg.close('ok'); } }; }).then(r => r === 'ok' ? { t: val.trim() } : r === 'borrar' ? { borrar: 1 } : null); }
async function editaNota(n) { const r = await editor(n.dataset.fin ? 'Nota al final' : 'Nota al pie', n.dataset.nota || '', 'Texto de la nota', true); if (!r || !n.isConnected) return; ed.undoManager.transact(() => { if (r.borrar || !r.t) n.remove(); else n.setAttribute('data-nota', r.t); }); refresca(); cambia(); }
async function editaCom(c) { const r = await editor('Comentario' + (c.autor ? ' de ' + c.autor : ''), c.t, 'Escribe el comentario', true); if (r) aplicaCom(c.cid, r.borrar || !r.t ? null : r.t); }
function aplicaCom(cid, t) { ed.undoManager.transact(() => ed.getBody().querySelectorAll('.coment').forEach(e => { if (e.dataset.cid !== cid) return; if (t === null) ed.dom.remove(e, true); else e.setAttribute('data-coment', t); })); refresca(); cambia(); }
let rp; const repagina = () => { clearTimeout(rp); rp = setTimeout(refresca, 250); };
function refresca() { // renumera notas, reparte páginas y coloca los comentarios
  clearTimeout(rp); if (!ed || !Paginas.ed || congelado) return; if (ed.composing || Tinta.ocupada) return repagina(); const b = ed.getBody(), y = mesa.scrollTop, ns = [...b.querySelectorAll('.nota')].sort((a, c) => !!a.dataset.fin - !!c.dataset.fin); { let p = 0, f = 0; for (const n of ns) { const t = n.dataset.fin ? Modelo.romano(++f) : String(++p); if (n.textContent !== t) n.textContent = t; } } Corr.pinta(); Letras.usa(b, doc.cfg.font); Tabs.coloca(b, zoom);
  const coms = Modelo.comentarios(b), cabe = mesa.clientWidth - (doc.cfg.land ? doc.cfg.ph : doc.cfg.pw) * 96 / 25.4 * zoom > 262 * zoom + 24, panel = verCom && coms.length && innerWidth > 700 && cabe; document.body.classList.toggle('concom', !!panel); document.body.classList.toggle('sincom', !verCom);
  { const m = getComputedStyle(document.body), t = getComputedStyle($('#pie')); hoja.style.setProperty('--fondo', m.backgroundColor); hoja.style.setProperty('--tarj', t.backgroundColor); hoja.style.setProperty('--tinta', m.color); } // la hoja es siempre clara; lo que la rodea sigue el tema
  Paginas.calcula(doc.cfg, zoom); document.body.classList.toggle('pags', Paginas.on);
  $('#notas').innerHTML = !Paginas.on && ns.length ? ns.map((n, i) => `<p>${n.textContent}&ensp;${esc(n.dataset.nota || '')}</p>`).join('') : '';
  indices(); const m = $('#margen'); m.innerHTML = '';
  if (panel) { const y0 = hoja.getBoundingClientRect().top; let libre = 0; for (const c of coms) { const d = document.createElement('div'); d.className = 'tarj'; d.innerHTML = `<p>${esc(c.t).replace(/&#10;/g, '<br>')}</p><small>${esc(c.autor)}${c.autor && c.fecha ? ' · ' : ''}${c.fecha ? new Date(c.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) : ''}</small><button data-a="e">Editar</button><button data-a="r">Resuelto</button>`; m.append(d); const t = Math.max(libre, (c.els[0].getBoundingClientRect().top - y0) / zoom - 6); d.style.top = t + 'px'; libre = t + d.offsetHeight + 8;
    d.onclick = e => { const a = e.target.dataset.a; if (a === 'e') editaCom(c); else if (a === 'r') aplicaCom(c.cid, null); else c.els[0].scrollIntoView({ block: 'center' }); }; } }
  if (mesa.scrollTop !== y) mesa.scrollTop = y; cuenta(); Vista.dibuja(); Vista.pintaMinis();
}
let congelado = false; // mientras se exporta o imprime, el documento se mide sin los cortes de página
async function sinCortes(fn) { congelado = true; Paginas.quita(); try { return await fn(); } finally { congelado = false; refresca(); } }

/* ---------- dictado ---------- */
let voz = null, oyendo = false, hayVoz = false;
function preparaVoz() {
  const b = { set hidden(v) { hayVoz = !v; Cinta.dibuja(); }, setAttribute() { Cinta.refresca(); } }, dice = t => { t = t.replace(/^\s+/, m => { const r = ed.selection.getRng(); return r.collapsed && r.startOffset === 0 ? '' : m; }); t.split(/\s*(?:nuevo párrafo|punto y aparte)[.,]?\s*/i).forEach((p, i) => { if (i) ed.execCommand('mceInsertNewLine'); if (p) ed.insertContent(esc(p)); }); }, marca = o => { oyendo = o; b.setAttribute('aria-pressed', o); if (!o) estado(''); else estado('Escuchando…'); };
  if (window.claude) { window.claude.use?.('dictation').then(d => { if (!d) return; b.hidden = false; d.onFinal(e => dice(e.text)); d.onPartial(e => { if (e.text) estado('… ' + e.text.slice(-40)); }); d.onState(e => { marca(e.state !== 'idle'); if (e.reason === 'rate_limited' || e.reason === 'upstream_error') estado('El dictado se ha cortado: prueba otra vez'); });
    voz = { inicia: l => d.start({ language: l }).catch(e => { marca(false); if (e.code === 'not_granted') aviso('El micrófono no tiene permiso', 'Permite el micrófono para esta página en Chrome y en el menú de permisos de Pliego.'); else if (e.code === 'unavailable') aviso('Dictado no disponible', 'Ese idioma o esta cuenta no admiten el dictado aquí. Puedes usar el micrófono del teclado en pantalla.'); else if (!/dismissed|stopped/.test(e.code)) estado('No se ha podido iniciar el dictado'); }), para: () => d.stop() }; }).catch(() => {}); return; }
  const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return; b.hidden = false; let rec, quiere = false;
  voz = { inicia(l) { quiere = true; rec = new R(); rec.lang = { es: 'es-ES', pt: 'pt-PT', en: 'en-GB' }[l]; rec.interimResults = true; let previo = false; rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) { dice((previo && !/^\s/.test(t) ? ' ' : '') + t); previo = true; } else estado('… ' + t.slice(-40)); } }; rec.onerror = e => { if (e.error === 'no-speech') return; quiere = false; aviso('No se ha podido dictar', e.error === 'not-allowed' ? 'Permite el micrófono a Chrome para esta página.' : 'El dictado necesita internet. También puedes usar el micrófono del teclado en pantalla.'); }; rec.onend = () => { if (quiere) try { return rec.start(); } catch {} marca(false); }; rec.start(); marca(true); }, para() { quiere = false; rec?.stop(); } };
}
function dicta(v, b) { if (!voz) return; if (oyendo) return voz.para(); menu(b, [['Dictar en español', '', 'es'], ['Ditar em português', '', 'pt'], ['Dictate in English', '', 'en']].map(x => [x[0], x[1], () => { ed.focus(); voz.inicia(x[2]); }])); }

/* ---------- impresión y PDF: las mismas páginas que se ven ---------- */
async function enPaginas(fn) { // maqueta a tamaño real, aunque la vista sea continua o tenga zoom
  const on = Paginas.on, z = zoom; if (Vista.modo) Vista.cierra(); try { Paginas.on = true; ponZoom(1, true); refresca(); refresca(); congelado = true; return await fn(); } finally { congelado = false; Paginas.on = on; ponZoom(z, true); refresca(); } }
const pagCss = document.head.appendChild(document.createElement('style')); let impreso = false;
async function imprime() {
  if (cargando) return; if (window.claude) { if (await baja('pdf')) aviso('Listo para imprimir', 'Se ha descargado el PDF. Ábrelo desde la notificación o desde Descargas, toca los tres puntos o Compartir, y elige Imprimir.'); return; }
  await Letras.espera(); await enPaginas(async () => { preparaImp(); await Promise.all([...$('#impresion').querySelectorAll('img')].map(i => i.decode().catch(() => {}))); impreso = true; window.print(); await new Promise(r => setTimeout(r, 300)); }); }
function preparaImp() { const c = doc.cfg, w = c.land ? c.ph : c.pw, h = c.land ? c.pw : c.ph, I = $('#impresion'), k = Paginas.cajas(); I.replaceChildren(...Paginas.pags.map((_, i) => { const p = Paginas.pinta(i, k); p.classList.add('limpia'); return p; })); pagCss.textContent = `@page{size:${w}mm ${h}mm;margin:0}@media print{#impresion .pagina{width:${w}mm!important;height:${h - .2}mm!important;break-after:page;break-inside:avoid}#impresion .pagina:last-child{break-after:auto}}`; }
addEventListener('beforeprint', () => { if (!ed || impreso) return; const on = Paginas.on; Paginas.on = true; refresca(); preparaImp(); Paginas.on = on; }); addEventListener('afterprint', () => { impreso = false; setTimeout(() => { $('#impresion').replaceChildren(); refresca(); }, 500); });

const titulos = () => { const y0 = ed.getBody().getBoundingClientRect().top, c = doc.cfg, alto = ((c.land ? c.pw : c.ph) - c.mt - c.mb) * 96 / 25.4 * zoom; let k = 0, i = 0; return [...ed.getBody().querySelectorAll('h1,h2,h3,h4,.salto')].flatMap(h => { if (h.className === 'salto') { k++; return []; } if (!h.textContent.trim()) return []; return [{ e: h, t: h.textContent.trim(), n: +h.tagName[1], i: ++i, p: Paginas.on && !congelado ? Paginas.de(h, zoom) : 1 + k + ((h.getBoundingClientRect().top - y0) / alto | 0) }]; }); };
function indices() { const l = ed.getBody().querySelectorAll('.indice'); if (!l.length) return; const ti = titulos().filter(x => x.n < 4), num = p => Paginas.on ? `<em>${p}</em>` : '';
  l.forEach(d => { const h = d.dataset.de ? '<strong>Índice de marcadores</strong>' + listaMarc().map(([n, e]) => `<span>${esc(n)}${num(Paginas.de(e, zoom))}</span>`).join('') : '<strong>Índice</strong>' + ti.map(x => `<span style="padding-left:${(x.n - 1) * 14}pt">${esc(x.t)}${num(x.p)}</span>`).join(''); if (d.dataset.h !== h) { d.innerHTML = h; d.dataset.h = h; } }); }

/* ---------- archivos ---------- */
const TIPOS = { docx: 'Word (.docx)', dotx: 'Plantilla de Word (.dotx)', odt: 'Texto de OpenOffice y LibreOffice (.odt)', ott: 'Plantilla de OpenOffice (.ott)', txt: 'Texto sin formato (.txt)', html: 'Página web (.html)' };
async function genera(tipo) {
  if (tipo === 'txt') return texto(); if (tipo === 'html') { const d = new DOMParser().parseFromString(html(), 'text/html'); return `<!DOCTYPE html><html lang="${doc.cfg.lang || 'es'}"><meta charset="utf-8"><title>${esc(doc.titulo)}</title><style>body{max-width:800px;margin:auto;padding:20px;font-family:${esc(doc.cfg.font)},sans-serif;line-height:${doc.cfg.lh * 1.2}}table{border-collapse:collapse}td,th{border:1px solid #7f7f7f;padding:4px 7px}.cols{columns:2}.marco{padding:8px}</style><body>${d.body.innerHTML}</body></html>`; }
  await Letras.espera(); if (tipo === 'pdf') return enPaginas(() => Pdf.genera(doc.cfg, doc.titulo, (n, t) => estado(`Creando el PDF: ${n} de ${t}`)));
  const coms = Modelo.comentarios(ed.getBody()), z = zoom, on = Paginas.on; let ti; Paginas.on = true; refresca(); ti = titulos(); Paginas.on = on;
  const bl = await sinCortes(() => { ponZoom(1, true); try { return Modelo.leer(ed.getBody()); } finally { ponZoom(z, true); } }); await Tinta.prepara(bl); return /^o/.test(tipo) ? Odt.escribe(bl, doc.cfg, doc.titulo, ti, coms, tipo === 'ott') : Exportar.docx(bl, doc.cfg, doc.titulo, ti, coms, tipo === 'dotx');
}
async function abre(f, man) {
  if (!f) return; if (!saltaAviso && !await seguir()) return; saltaAviso = false;
  const x = f.name.split('.').pop().toLowerCase(), nombre = f.name.replace(/\.[^.]+$/, ''); estado('Abriendo…');
  try { let r;
    if (/^do[ct]x$/.test(x)) r = await Abrir.docx(await f.arrayBuffer()); else if (/^o(d|t)t$/.test(x)) r = await Odt.lee(await f.arrayBuffer()); else if (x === 'txt') r = { html: (await f.text()).split(/\r?\n/).map(l => `<p>${esc(l) || '<br>'}</p>`).join(''), cfg: {}, avisos: [] }; else if (/^html?$/.test(x)) r = { html: new DOMParser().parseFromString(await f.text(), 'text/html').body.innerHTML, cfg: {}, avisos: [] }; else throw new Error('Pliego abre archivos .docx, .dotx, .odt, .ott, .txt y .html. Si es un .doc antiguo, guárdalo antes como .docx.');
    pon({ id: nuevoId(), titulo: nombre, cfg: { ...BASE, nums: !/x$|t$/.test(x) || x === 'txt', ...r.cfg, ...(/^(docx|odt)$/.test(x) ? { fmt: x, dest: { t: 'arch', f: x } } : {}) }, html: r.html }); if (man && /^(docx|odt)$/.test(x)) { manejador = man; Local.man(doc.id, man); } cambia(); mod = false;
    if (r.avisos.length) aviso('Abierto con algunos cambios', 'Este documento contiene elementos que Pliego no conserva: ' + r.avisos.join(', ') + '. Tu archivo original no se ha modificado; no lo sustituyas por la versión que descargues desde aquí.');
  } catch (e) { console.error(e); estado(''); aviso('No se ha podido abrir', e?.message || 'El archivo puede estar dañado.'); }
}
async function leeImagen(f, max) { const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode(); const m = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, im.naturalWidth * m); c.height = Math.max(1, im.naturalHeight * m); const g = c.getContext('2d'), foto = f.type === 'image/jpeg' || f.size > 1.5e6; if (foto) { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); return { src: c.toDataURL(foto ? 'image/jpeg' : 'image/png', .85), w: c.width, h: c.height }; }
async function imagen(f) {
  if (!f) return; try { const c = await leeImagen(f, 1600);
    const w = Math.round(Math.min(util(), c.w)), h = Math.round(w * c.h / c.w);
    ed.focus(); if (marca) ed.selection.moveToBookmark(marca); marca = null; ed.insertContent(`<img src="${c.src}" width="${w}" height="${h}" alt="">`);
  } catch (e) { console.error(e); aviso('No se ha podido insertar', 'El navegador no reconoce esa imagen. Prueba con un JPG o un PNG.'); }
}
$('#fDoc').onchange = e => { abre(e.target.files[0]); e.target.value = ''; }; $('#fImg').onchange = e => { imagen(e.target.files[0]); e.target.value = ''; };
$('#titulo').oninput = e => { doc.titulo = e.target.value; cambia(); }; $('#titulo').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ed.focus(); } };
addEventListener('dragover', e => { if ([...e.dataTransfer?.items || []].some(i => i.kind === 'file')) e.preventDefault(); });
addEventListener('drop', e => { const f = e.dataTransfer?.files[0]; if (f && /\.(do[ct]x|o[dt]t|txt|html?)$/i.test(f.name)) { e.preventDefault(); e.stopPropagation(); abre(f); } }, true);

/* ---------- pie, zoom y estado de los botones ---------- */
const texto = () => ed.getBody().innerText.replace(/\uFEFF/g, '').replace(/\n{3,}/g, '\n\n'), npal = t => (t.match(/[\p{L}\p{N}]+(?:['’.\-][\p{L}\p{N}]+)*/gu) || []).length;
let rc; function cuenta() { clearTimeout(rc); rc = setTimeout(() => { if (!ed) return; const n = npal(ed.getBody().textContent.length < 4e5 ? texto() : ed.getBody().textContent), c = doc.cfg, alto = ((c.land ? c.pw : c.ph) - c.mt - c.mb) * 96 / 25.4, sal = ed.getBody().querySelectorAll('.salto').length; const cs = getComputedStyle(ed.getBody()); let h = 0; for (const k of ed.getBody().children) h = Math.max(h, k.offsetTop + k.offsetHeight); h -= parseFloat(cs.paddingTop); $('#cuenta').textContent = `${n.toLocaleString('es')} palabras`; $('#pags').textContent = Paginas.on ? `${Paginas.total} ${Paginas.total === 1 ? 'página' : 'páginas'}` : `${Math.max(1, Math.ceil(h / alto), sal + 1)} pág. aprox.`; }, 300); }
function ponZoom(z, mudo) { zoom = Math.min(3, Math.max(.4, z)); hoja.style.zoom = zoom; hoja.style.setProperty('--iz', 1 / zoom); $('#zv').textContent = Math.round(zoom * 100) + ' %'; Vista.dibuja(); if (!mudo) { ls.set('zoom', zoom); repagina(); } }
$('#zm').onclick = () => ponZoom(Math.round(zoom * 10 - 1) / 10); $('#zp').onclick = () => ponZoom(Math.round(zoom * 10 + 1) / 10); $('#zv').onclick = () => ponZoom(1);
function refleja() { if (ed) { Cinta.refresca(); Vista.dibuja(); } }
function estilo(v) { ed.undoManager.transact(() => { for (const k of ['titulo', 'subtitulo']) ed.formatter.remove(k); if (v === 'blockquote') { ed.formatter.apply('p'); ed.formatter.apply('blockquote'); } else { if (ed.formatter.match('blockquote')) ed.formatter.remove('blockquote'); ed.formatter.apply('p'); if (v !== 'p') ed.formatter.apply(v); } }); ed.nodeChanged(); }

/* ---------- teclado ---------- */
addEventListener('keydown', e => {
  if (!ed || dlg.open || e.isComposing || document.querySelector('.tox-dialog')) return; const k = e.key.toLowerCase(), c = (e.ctrlKey || e.metaKey) && !e.altKey && !e.getModifierState('AltGraph'), hace = f => { e.preventDefault(); e.stopPropagation(); f(); };
  if (e.key === 'F9') return hace(X.foco); if (e.key === 'F12') return hace(() => guardarComo()); if (e.key === 'F3') return hace(() => Busca.sigue(e.shiftKey ? -1 : 1)); if (e.key === 'F7') return hace(() => e.shiftKey ? Idioma.sinonimos() : Idioma.ortografia()); if (e.key === 'Escape' && Vista.modo) return hace(() => Vista.cierra()); if (e.key === 'Escape' && Tinta.act) return hace(() => Tinta.pon(null)); if (!c) return;
  if (e.key === 'F1') return hace(() => pliega()); if (e.shiftKey) { if (k === 's') hace(guardarComo); return; }
  const M = { s: guardar, p: imprime, o: abrir, f: () => Busca.abre(), h: () => Busca.abre(true), k: () => enlace(), 0: () => ponZoom(1) }; if (M[k]) return hace(M[k]);
  if (!ed.hasFocus() || !ed.getBody().contains(document.activeElement)) return;
  const E = { l: 'JustifyLeft', e: 'JustifyCenter', r: 'JustifyRight', j: 'JustifyFull', enter: 'x:salto' }; if (E[k]) hace(() => orden(E[k]));
}, true);

/* ---------- arranque ---------- */
const esOscuro = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
function ponPiel() { const t = document.getElementById('piel-' + (esOscuro() ? 'oscura' : 'clara'))?.textContent; if (!t) return false; const s = $('#piel') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'piel' })); s.textContent = t; return true; }
function aspecto(t) { const r = document.documentElement; if (t) r.dataset.theme = t; else delete r.dataset.theme; ls.set('aspecto', t || ''); ponPiel(); refresca(); }
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { if (ed) { ponPiel(); refresca(); } });
function cargaLetras() { // las cinco letras van dentro de la página: se ven igual en pantalla, en papel y en el PDF, también sin conexión
  const F = { Carlito: ['Calibri', 'Carlito'], Caladea: ['Cambria', 'Caladea'], Sans: ['Arial', 'Arimo'], Serif: ['Times New Roman', 'Tinos'], Mono: ['Courier New', 'Cousine'] }, V = { Regular: [400, 'normal'], Bold: [700, 'normal'], Italic: [400, 'italic'], BoldItalic: [700, 'italic'] };
  for (const [k, ns] of Object.entries(F)) for (const [v, [weight, style]] of Object.entries(V)) { const b = Pdf.fuente(`${k}-${v}.ttf`), src = b ? `url(data:font/ttf;base64,${b})` : `url(${new URL(`fonts/${k}-${v}.ttf`, document.baseURI)})`; for (const n of ns) document.fonts.add(new FontFace(n, src, { weight, style })); } document.fonts.addEventListener('loadingdone', repagina); }
async function inicia() {
  if (!window.tinymce) { estado('Sin conexión'); return aviso('No se ha podido cargar el editor', 'Comprueba la conexión a internet y vuelve a abrir la página.'); }
  if (ls.get('aspecto')) document.documentElement.dataset.theme = ls.get('aspecto'); const oscuro = esOscuro(), piel = ponPiel();
  [ed] = await tinymce.init({ selector: '#ed', inline: true, license_key: 'gpl', language: 'es', ...(piel ? { skin: false } : { language_url: new URL('es.js', document.baseURI).href, skin: oscuro ? 'oxide-dark' : 'oxide' }), content_css: false, menubar: false, toolbar: false, statusbar: false, contextmenu: false, promotion: false, branding: false,
    plugins: 'lists advlist table link image charmap searchreplace autolink', quickbars_insert_toolbar: false, table_toolbar: '', table_default_attributes: {}, table_default_styles: {}, table_sizing_mode: 'fixed', table_header_type: 'cells', object_resizing: 'img,table',
    browser_spellcheck: true, paste_data_images: true, automatic_uploads: false, smart_paste: false, convert_urls: false, link_default_target: '', link_assume_external_targets: 'https', entity_encoding: 'raw', extended_valid_elements: 'div[class|contenteditable|style],s', invalid_elements: 'script,iframe,object,embed,form,input,button,select,textarea,style,link,meta,video,audio', font_family_formats: '', indentation: '1cm', indent_use_margin: true,
    formats: { marcador: { inline: 'span', classes: 'marcador', attributes: { 'data-marca': '%n' } }, coment: { inline: 'span', classes: 'coment', attributes: { 'data-cid': '%id', 'data-coment': '%t', 'data-fecha': '%f' } }, removeformat: [{ selector: 'b,strong,em,i,font,u,strike,s,sub,sup:not(.nota),code,small,mark', remove: 'all', split: true, expand: false, block_expand: true, deep: true }, { selector: 'span:not(.coment):not(.tab):not(.marcador):not(.campo)', attributes: ['style', 'class'], remove: 'empty', split: true, expand: false, deep: true }, { selector: 'p,h1,h2,h3,h4,li,td,th', attributes: ['style'], split: false, expand: false, deep: true }], titulo: { block: 'p', classes: 'titulo' }, subtitulo: { block: 'p', classes: 'subtitulo' }, hilitecolor: { inline: 'span', styles: { backgroundColor: '%value' }, remove_similar: true } },
    setup(e) {
      e.on('input change undo redo', () => { cambia(); if (!Tinta.mudo) repagina(); }); e.on('SetContent', repagina); e.on('compositionend', repagina); e.on('input', k => { const t = k.data; if (k.inputType === 'insertText' && t && t.length === 1 && /[\s.,;:!?)»”"]/.test(t) && !(t === '.' )) Idioma.revisa(t); }); e.on('keydown', k => { if (k.key === 'Enter' && !k.ctrlKey && !k.isComposing) Idioma.revisa(''); });  e.on('NodeChange', () => { refleja(); setTimeout(asas, 0); }); e.on('ObjectSelected ObjectResized', () => setTimeout(asas, 0)); e.on('SelectionChange', () => { clearTimeout(e._ts); e._ts = setTimeout(refleja, 120); });
      e.on('keydown', k => { if (k.key !== 'Tab' || k.ctrlKey || k.altKey || k.isDefaultPrevented()) return; if (e.dom.getParent(e.selection.getNode(), 'li,td,th')) return; k.preventDefault(); if (!k.shiftKey) { e.insertContent('<span class="tab" contenteditable="false">\u2003</span>'); refresca(); } }); e.on('dblclick', k => { const i = k.target; if (i.nodeName === 'IMG' && i.dataset.forma) Formas.edita(i); else if (i.nodeName === 'IMG' && i.dataset.grafico) Graficos.edita(i); else if (i.closest?.('.campo')) Corr.edita(i.closest('.campo')); });
      e.on('PreInit', () => { const s = e.serializer; s.addNodeFilter('span', l => { for (const n of l) if (/\bcampo\b/.test(n.attr('class') || '') && n.attr('data-campo')) { let o; try { o = JSON.parse(n.attr('data-campo')); } catch { continue; } n.empty(); const t = new tinymce.html.Node('#text', 3); t.value = Campo.nombre(o); n.append(t); } }); s.addAttributeFilter('data-mce-vac', l => { for (const n of l) n.attr('data-mce-vac', null); }); });
      e.on('mouseup touchend keyup', () => { if (!brocha || e.selection.isCollapsed()) return; const f = brocha; brocha = null; e.undoManager.transact(() => { e.execCommand('RemoveFormat'); for (const k of ['bold', 'italic', 'underline', 'strikethrough']) if (f[k]) e.formatter.apply(k); e.execCommand('FontName', false, f.font); e.execCommand('FontSize', false, f.size); e.execCommand('ForeColor', false, f.color); }); refleja(); });
      e.on('click', k => { const cp = k.target.closest?.('.campo'); if (cp && k.detail < 2) { e.selection.select(cp); nota(Campo.nombre(Campo.lee(cp)), 'Cambiar', () => Corr.edita(cp)); return; } const nt = k.target.closest?.('.nota'), cm = k.target.closest?.('.coment'); if (nt) { setTimeout(() => { e.selection.select(nt); e.selection.collapse(false); editaNota(nt); }, 0); return; } if (cm && !document.body.classList.contains('concom') && verCom) { const c = Modelo.comentarios(e.getBody()).find(c => c.cid === cm.dataset.cid); if (c) return editaCom(c); } const s = k.target.closest?.('.indice span'); if (s?.closest('[data-de]')) listaMarc()[[...s.parentNode.querySelectorAll('span')].indexOf(s)]?.[1].scrollIntoView({ block: 'center' }); else if (s) { const i = [...s.parentNode.querySelectorAll('span')].indexOf(s); titulos().filter(t => t.n < 4)[i]?.e.scrollIntoView({ block: 'start' }); } else if (k.target.closest?.('a[href]') && k.ctrlKey) { const a = document.createElement('a'); a.href = k.target.closest('a').getAttribute('href'); a.target = '_blank'; a.rel = 'noopener'; if (/^https?:/.test(a.href)) a.click(); } });
      e.on('PastePostProcess', p => { p.node.querySelectorAll('img').forEach(i => { if (!/^data:|^blob:/.test(i.src)) i.remove(); }); });
    } });
  Modelo.src = im => { const b = /^blob:/.test(im.src) && ed.editorUpload.blobCache.getByUri(im.src); return b ? `data:${b.blob().type};base64,${b.base64()}` : im.src; };
  Cinta.inicia();
  cargaLetras(); Paginas.prepara(ed, hoja); Vista.prepara(); Paginas.on = ls.get('paginas') ?? innerWidth > 700; preparaVoz(); document.fonts?.ready.then(repagina); ed.getBody().addEventListener('load', repagina, true);
  const z = ls.get('zoom'); if (z) ponZoom(z); else { const f = (mesa.clientWidth - 24) / 793.7; ponZoom(innerWidth <= 700 ? 1 : f > 1.3 ? 1.15 : Math.min(1, f), true); } if (ls.get('plegada')) pliega(true);
  await Local.abre(); local = ls.get('actual'); try { const id = ls.get('act'), t = id && await Local.lee(id); if (t?.html !== undefined && !t.plantilla && (!local || t.id === local.id ? (t.fecha || 0) > (local?.fecha || 0) : false)) local = t; } catch {} if (local?.html !== undefined) { pon(local); Local.traeMan(doc.id); } else { aplica(); $('#titulo').value = doc.titulo; cargando = false; }
  estado('Listo'); cuenta(); refleja(); refresca(); window.pliego = { ed, refresca, genera, get doc() { return doc; }, abre, pon }; $('#arranque')?.remove();
  window.claude?.use?.('downloads').then(d => { descargas = d; });
  try { await Nube.abre(); if (nube) { Idioma.traeNube(); const l = await Nube.lista(), m = l.find(d => d.id === doc.id);
    if (sucio) guarda(); else if (m && !m.plantilla && m.fecha > doc.fecha) { const d = await Nube.lee(m.id); if (d && !sucio) pon(d); } else if (!local && l.find(d => !d.plantilla)) { const d = await Nube.lee(l.find(d => !d.plantilla).id); if (d && !sucio) pon(d); } else if (local && !m && doc.fecha) { sucio = true; guarda(); }
    if (!sucio) estado('Listo'); } else estado(Local.db ? '' : 'Guarda solo en este navegador'); } catch (e) { console.error(e); estado('Sin acceso a Mis documentos'); }
}
addEventListener('beforeunload', e => { if (sucio) e.preventDefault(); });
addEventListener('visibilitychange', () => { if (document.hidden && sucio) guarda(); });
window.claude?.hot?.snapshot?.(() => { if (ed && sucio) ls.set('actual', foto()); return {}; });