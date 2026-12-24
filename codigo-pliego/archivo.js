// Guardar, abrir y organizar: Mis documentos (cuenta de Claude o este navegador), archivos con sitio fijo y galería de plantillas.
const TROZO = 60000, enClaude = () => !!window.claude, conBase = c => ({ ...BASE, ...c });
const seguro = o => JSON.stringify(o).replace(/[<>\u2028\u2029-]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
const Nube = {
  async abre() {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return; nube = { col: db.collection('data/users/' + id) };
  },
  async lista() { return (await nube.col.get()).docs.map(d => ({ id: d.id, ...d.data() })).filter(d => d.titulo !== undefined).sort((a, b) => b.fecha - a.fecha); },
  async lee(id) {
    const s = await nube.col.doc(id).get(); if (!s.exists) return null; const m = s.data(), ps = await Promise.all(Array.from({ length: m.n }, (_, i) => nube.col.doc(id).collection('partes').doc(m.rev + '-' + i).get())); if (ps.some(p => !p.exists)) throw new Error('Falta una parte del documento.');
    const cfg = conBase(m.cfg); let html = ps.map(p => p.data().t).join(''), lista; const g = /^<!--cab:([^>]*)-->/.exec(html); if (g) { html = html.slice(g[0].length); if (cfg.himg) cfg.himg = { ...cfg.himg, src: g[1] }; }
    const c = /^<!--com:([^>]*)-->/.exec(html); if (c) { html = html.slice(c[0].length); try { lista = JSON.parse(c[1]); } catch {} } return { id, titulo: m.titulo, cfg, fecha: m.fecha, html, lista };
  },
  async pon(d) { // primero las partes nuevas, después la ficha y por último se borran las viejas: si algo falla, queda la versión anterior
    if (d.lista) d = { ...d, html: `<!--com:${seguro(d.lista)}-->` + d.html }; // la lista de destinatarios, solo si ha dado permiso
    if (d.cfg.himg?.src) d = { ...d, html: `<!--cab:${d.cfg.himg.src}-->` + d.html, cfg: { ...d.cfg, himg: { ...d.cfg.himg, src: '' } } }; // la imagen del encabezado viaja con el texto, que se guarda por partes
    const ref = nube.col.doc(d.id), viejo = await ref.get(), rev = 'r' + Date.now().toString(36), n = Math.ceil(d.html.length / TROZO) || 1;
    for (let i = 0; i < n; i++) await ref.collection('partes').doc(rev + '-' + i).set({ t: d.html.slice(i * TROZO, (i + 1) * TROZO) });
    await ref.set({ titulo: d.titulo, cfg: d.cfg, fecha: d.fecha, rev, n, plantilla: !!d.plantilla });
    if (viejo.exists) { const v = viejo.data(); for (let i = 0; i < v.n; i++) ref.collection('partes').doc(v.rev + '-' + i).delete().catch(() => {}); }
  },
  async quita(id) { const ref = nube.col.doc(id), s = await ref.get(); if (!s.exists) return; const v = s.data(); await ref.delete(); for (let i = 0; i < v.n; i++) await ref.collection('partes').doc(v.rev + '-' + i).delete().catch(() => {}); }
};
// En este navegador: los documentos cuando no hay cuenta, y el sitio de cada archivo elegido con Guardar como
const Local = {
  db: null,
  abre() { return new Promise(ok => { const t = setTimeout(ok, 2500); try { const r = indexedDB.open('pliego', 1); r.onupgradeneeded = () => { r.result.createObjectStore('docs', { keyPath: 'id' }); r.result.createObjectStore('man'); }; r.onsuccess = () => { this.db = r.result; clearTimeout(t); ok(); }; r.onerror = r.onblocked = () => { clearTimeout(t); ok(); }; } catch { clearTimeout(t); ok(); } }); },
  op(a, modo, f) { return new Promise((ok, no) => { if (!this.db) return no(new Error('Sin almacén')); const t = this.db.transaction(a, modo), r = f(t.objectStore(a)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); }); },
  async lista() { if (!this.db) return []; return (await this.op('docs', 'readonly', s => s.getAll())).map(({ html, lista, ...d }) => d).sort((a, b) => b.fecha - a.fecha); },
  lee(id) { return this.db ? this.op('docs', 'readonly', s => s.get(id)) : Promise.resolve(null); }, pon(d) { return this.op('docs', 'readwrite', s => s.put(JSON.parse(JSON.stringify(d)))); }, quita(id) { return this.op('docs', 'readwrite', s => s.delete(id)); },
  async man(id, h) { try { await this.op('man', 'readwrite', s => h ? s.put(h, id) : s.delete(id)); } catch {} }, async traeMan(id) { try { const h = await this.op('man', 'readonly', s => s.get(id)); if (h && doc.id === id && destino()?.t === 'arch') manejador = h; } catch {} }
};
const html = () => ed.getContent();
const foto = () => ({ mod, id: doc.id, titulo: doc.titulo, cfg: doc.cfg, fecha: doc.fecha, html: html(), ...(doc.lista && doc.cfg.comb?.guarda ? { lista: doc.lista } : {}) });
let mod = false, manejador = null; // cambios sin guardar en su sitio; archivo elegido en este aparato
function cambia() { if (cargando) return; sucio = mod = true; doc.fecha = Date.now(); estado('Escribiendo…'); clearTimeout(reloj); reloj = setTimeout(guarda, 1500); }
async function guarda() {
  if (!sucio || !ed) return guardando; if (guardando) { await guardando; return guarda(); }
  clearTimeout(reloj); const f = foto(); sucio = false;
  return guardando = (async () => {
    const enLocal = ls.set('actual', f); ls.set('act', f.id); if (!enLocal) ls.del('actual');
    if (nube) { try { estado('Guardando…'); await Nube.pon(f); if (!sucio) estado('Guardado'); } catch (e) { sucio = true; estado(e?.code === 'quota_exceeded' ? 'Sin espacio: descárgalo' : 'Sin guardar: descárgalo'); if (e?.code !== 'quota_exceeded' && e?.code !== 'invalid_argument') { clearTimeout(reloj); reloj = setTimeout(guarda, 15000); } } }
    else { let ok = enLocal; try { await Local.pon(f); ok = true; } catch {} estado(ok ? 'Guardado en este navegador' : 'Sin guardar: descárgalo'); }
  })().finally(() => { guardando = null; });
}
function pon(d, limpio = true) {
  cargando = true; doc = { id: d.id, titulo: d.titulo, cfg: { ...BASE, ...d.cfg }, fecha: d.fecha || 0, lista: d.lista || null }; mod = !!d.mod; manejador = null; if (Vista.modo) Vista.cierra(); if (!$('#busca').hidden) $('#busca').hidden = true; $('#orto').hidden = true; Tinta.pon(null); Corr.alAbrir();
  $('#titulo').value = doc.titulo; document.title = doc.titulo + ' - Pliego'; aplica(); ed.setContent(d.html || '<p><br></p>'); ed.undoManager.clear(); refresca(); mesa.scrollTop = 0; cuenta(); cargando = false;
  if (limpio) { sucio = false; estado(''); } refleja();
}

/* ---------- plantillas ---------- */
const misPlant = async () => { const v = ls.get('plantillas') || []; if (nube) return (await Nube.lista()).filter(d => d.plantilla); let l = []; try { l = (await Local.lista()).filter(d => d.plantilla); } catch {} return [...l, ...v.filter(p => !l.some(q => q.id === p.id))]; };
async function plantillas() {
  await guarda(); let mias = []; try { mias = await misPlant(); } catch {} const MI = globalThis.MINIPL || {}, q0 = { c: ls.get('plCat') || 'todas', t: '' }, nor = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const orden = Plantillas.cats.map((c, i) => i).sort((a, b) => !!Plantillas.cats[b].pri - !!Plantillas.cats[a].pri || a - b); if (q0.c !== 'todas' && q0.c !== 'mias' && !Plantillas.cats[+q0.c] || q0.c === 'mias' && !mias.length) q0.c = 'todas';
  const cel = (r, n, d, m) => `<div class="pl"><button type="button" data-r="${esc(r)}">${m ? `<img src="${m}" alt="" loading="lazy">` : `<span class="plv">${r[0] === 'v' ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' : ic('estand')}</span>`}<b>${esc(n)}</b><small>${esc(d)}</small></button>${r[0] === 'm' ? `<button type="button" class="plb" data-r="b:${esc(r.slice(2))}" aria-label="Borrar ${esc(n)}" title="Borrar">${ic('basura')}</button>` : ''}</div>`;
  const r = await ventana(`<h2>Nuevo documento</h2><div class="plf"><input type="search" class="in" id="bPl" placeholder="Buscar plantilla: examen, carta, factura…" aria-label="Buscar plantilla"></div><div class="plx"><div class="plc" role="tablist" aria-label="Apartados">${[['todas', 'Todas'], ...(mias.length ? [['mias', 'Mis plantillas']] : []), ...orden.map(i => [i, Plantillas.cats[i].n])].map(([k, n]) => `<button type="button" role="tab" data-c="${k}">${esc(n)}</button>`).join('')}</div><div class="plg" id="lPl"></div></div><p class="mut" style="margin:10px 0 0;font-size:13.5px">Para crear las tuyas, abre un documento y elige Archivo › Guardar como plantilla.</p><div class="fila"><button data-r="">Cancelar</button></div>`, () => {
    const p = () => { dlg.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-selected', b.dataset.c === String(q0.c))); const w = nor(q0.t).split(/\s+/).filter(Boolean), va = t => w.every(z => nor(t).includes(z)), todo = w.length || q0.c === 'todas'; let h = ''; if (!w.length && todo) h += cel('v:', 'Documento en blanco', 'Una página vacía.'); if (todo || q0.c === 'mias') h += mias.filter(m => va(m.titulo)).map(m => cel('m:' + m.id, m.titulo, 'Mi plantilla')).join('');
      for (const i of orden) if (todo || String(q0.c) === String(i)) { const c = Plantillas.cats[i]; c.l.forEach((x, j) => { if (va(c.n + ' ' + x.t + ' ' + x.d)) h += cel(`k:${i}.${j}`, x.t, x.d, MI[`${i}.${j}`]); }); } $('#lPl').innerHTML = h || '<p class="mut">No hay ninguna plantilla con esas palabras.</p>'; };
    p(); $('#bPl').oninput = e => { q0.t = e.target.value; p(); }; dlg.querySelector('.plc').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { q0.c = b.dataset.c; ls.set('plCat', q0.c); $('#bPl').value = q0.t = ''; p(); $('#lPl').scrollTop = 0; } }; }, { w: 1040 });
  if (!r) return; const id = r.slice(2);
  if (r[0] === 'b') { if (await pregunta('¿Borrar la plantilla?', 'No se puede deshacer.', 'Borrar')) { try { if (nube) await Nube.quita(id); else { ls.set('plantillas', (ls.get('plantillas') || []).filter(p => p.id !== id)); if (Local.db) await Local.quita(id); } } catch { return aviso('No se ha podido borrar', 'Vuelve a intentarlo.'); } } return plantillas(); }
  if (r[0] === 'v') return nuevo(); if (!await seguir()) return;
  try { const p = r[0] === 'k' ? Plantillas.da(id) : nube ? await Nube.lee(id) : await Local.lee(id) || mias.find(x => x.id === id), cfg = { ...BASE, ...p.cfg }; delete cfg.dest; pon({ id: nuevoId(), titulo: p.titulo, cfg, html: p.html, lista: p.lista }); ed.focus(); if (p.cfg.comb) Cinta.va('Correspondencia'); } catch (e) { console.error(e); aviso('No se ha podido abrir', 'Vuelve a intentarlo dentro de un momento.'); }
}
async function guardaPlant() {
  const v = await forma('Guardar como plantilla', [{ id: 'n', l: 'Nombre', a: 1, v: doc.titulo }, { id: 'f', l: 'Dónde', tipo: 'sel', a: 1, op: [['mia', 'En mis plantillas de Pliego'], ['dotx', 'Archivo de plantilla de Word (.dotx)'], ['ott', 'Archivo de plantilla de OpenOffice (.ott)']] }], { sinSel: true, ok: 'Guardar', valida: o => o.n.trim() ? '' : 'Escribe un nombre.' }); if (!v) return; const n = v.n.trim().replace(/\s+/g, ' ').slice(0, 120); if (v.f !== 'mia') return selector() ? conSelector(v.f, n) : escribe(v.f, n);
  const p = { ...foto(), id: nuevoId(), titulo: n, fecha: Date.now(), plantilla: true }; p.cfg = { ...p.cfg }; delete p.cfg.dest;
  try { if (nube) await Nube.pon(p); else if (Local.db) await Local.pon(p); else if (!ls.set('plantillas', [...ls.get('plantillas') || [], p])) throw 0; nota('Plantilla guardada. Está en Archivo › Nuevo desde plantilla.'); } catch { aviso('No se ha podido guardar la plantilla', 'Vuelve a intentarlo.'); }
}

/* ---------- guardar en un archivo ---------- */
const MIME = { docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', dotx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.template', odt: 'application/vnd.oasis.opendocument.text', ott: 'application/vnd.oasis.opendocument.text-template', txt: 'text/plain', html: 'text/html', pdf: 'application/pdf', zip: 'application/zip', csv: 'text/csv' };
const limpioN = n => (String(n || '').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 120) || 'Documento'), selector = () => !!window.showSaveFilePicker && !enClaude() && isSecureContext, conMem = t => /^(docx|odt)$/.test(t);
const destino = () => doc.cfg.dest || (doc.cfg.fmt ? { t: 'arch', f: doc.cfg.fmt } : null), sitio = d => 'Mis documentos' + (d.c ? ' › ' + d.c : '');
function titula(t) { t = t.trim() || 'Documento'; if (t === doc.titulo) return; doc.titulo = t; $('#titulo').value = t; document.title = t + ' - Pliego'; cambia(); }
async function descarga(filename, data) { // true si se ha guardado
  if (!enClaude()) { const a = document.createElement('a'), u = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); return true; }
  descargas ||= await window.claude.use?.('downloads'); if (!descargas) { await aviso('Aquí no se puede descargar', 'Abre Pliego en Chrome desde claude.ai con tu cuenta y vuelve a intentarlo.'); return false; } try { await descargas.save({ filename, data }); return true; } catch (e) { if (/declin|cancel|abort/i.test((e?.code || '') + (e?.name || ''))) { estado('Descarga cancelada'); return false; } throw e; }
}
async function escribe(tipo, nombre, man, dato) { // man: archivo elegido en el selector del sistema; dato: contenido ya hecho
  if (cargando) return false; try { estado('Preparando el archivo…'); await new Promise(r => setTimeout(r, 30)); let d = dato || await genera(tipo); if (!d || d.size === 0) d = '\n'; if (man) { const w = await man.createWritable(); await w.write(d); await w.close(); } else if (!await descarga(limpioN(nombre) + '.' + tipo, d)) return false; estado(man ? 'Guardado en ' + man.name : 'Descargado'); return true;
  } catch (e) { console.error(e); estado('No se ha guardado'); if (man && e?.name === 'NotFoundError') { manejador = null; Local.man(doc.id, null); aviso('No se encuentra el archivo', 'Lo han movido, borrado o cambiado de nombre. Usa Guardar como para elegir dónde guardarlo.'); return false; } aviso('No se ha podido guardar', e?.code === 'rate_limited' ? 'Hay otra descarga pendiente. Espera un momento y repite.' : e?.code && typeof e.code === 'string' ? 'Este navegador o app no deja guardar el archivo. Prueba a abrir Pliego en Chrome.' : e?.message || 'Inténtalo de nuevo.'); return false; }
}
const recuerda = (f, h) => { doc.cfg.fmt = f; doc.cfg.dest = { t: 'arch', f }; manejador = h || null; Local.man(doc.id, h || null); };
async function conSelector(f, n, dato) { let h; try { h = await showSaveFilePicker({ suggestedName: limpioN(n) + '.' + f, types: [{ description: (TIPOS[f] || f.toUpperCase()).replace(/ \(.*/, ''), accept: { [MIME[f]]: ['.' + f] } }] }); } catch (e) { if (e.name === 'AbortError') return false; return escribe(f, n, null, dato); } const ok = await escribe(f, n, h, dato); if (ok && conMem(f) && !dato) { recuerda(f, h); titula(h.name.replace(/\.[^.]+$/, '')); cambia(); mod = false; nota(`Guardado en «${h.name}». A partir de ahora, Guardar escribirá ahí.`); } return ok; }
const baja = (tipo, dato) => selector() && tipo !== 'pdf' ? conSelector(tipo, doc.titulo, dato) : escribe(tipo, doc.titulo, null, dato); // un archivo suelto, sin cambiar el sitio de Guardar
async function guardar() { // siempre en el último sitio elegido con Guardar como
  const d = destino(); if (!d) return guardarComo(); if (d.t === 'mis') return enMis(); const f = conMem(d.f) ? d.f : 'docx';
  if (manejador) { let si = false; try { const p = { mode: 'readwrite' }; si = await manejador.queryPermission?.(p) === 'granted' || await manejador.requestPermission?.(p) === 'granted'; } catch {} if (!si) { nota('Sin tu permiso no se puede escribir en ese archivo. Pulsa Guardar otra vez y acéptalo, o usa Guardar como.'); return false; } const ok = await escribe(f, doc.titulo, manejador); if (ok) { mod = false; nota(`Guardado en «${manejador.name}», en su sitio de siempre.`); } return ok; }
  if (selector()) return conSelector(f, doc.titulo); const ok = await escribe(f, doc.titulo); if (ok) { recuerda(f); cambia(); mod = false; } return ok;
}
async function enMis() { if (guardando) await guardando; doc.fecha = Date.now(); sucio = true; await guarda(); if (sucio) { aviso('No se ha podido guardar', 'Comprueba la conexión y vuelve a intentarlo. Mientras tanto, puedes usar Guardar como y elegir un archivo.'); return false; } mod = false; nota('Guardado en ' + sitio(destino()) + '.'); return true; }
const fichas = async () => (nube ? await Nube.lista() : await Local.lista()).filter(d => !d.plantilla), carpeta = d => d.cfg?.dest?.t === 'mis' ? d.cfg.dest.c || '' : '';
async function guardarComo() {
  const hay = !!(nube || Local.db), d0 = destino(); let A = []; if (hay) try { A = await fichas(); } catch {} const C = [...new Set(A.map(carpeta).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  const v = await forma('Guardar como', [{ id: 'n', l: 'Nombre', a: 1, v: doc.titulo }, ...(hay ? [{ id: 'q', l: 'Dónde', tipo: 'rad', a: 1, v: d0?.t || (selector() ? 'arch' : 'mis'), op: [['mis', nube ? 'En Mis documentos (tu cuenta de Claude)' : 'En Mis documentos (este navegador)'], ['arch', selector() ? 'En un archivo: eliges tú la carpeta' : 'En un archivo descargado']] }] : []), { id: 'c', l: 'Carpeta', a: 1, tipo: 'sel', v: d0?.c || '', op: [['', '(sin carpeta)'], ...C, ['\u0001', 'Carpeta nueva…']] }, { id: 'cn', l: 'Nombre de la carpeta nueva', a: 1 }, { id: 'f', l: 'Formato', a: 1, tipo: 'sel', v: conMem(d0?.f) ? d0.f : 'docx', op: [...Object.entries(TIPOS), ['pdf', 'PDF (.pdf)']] }], { sinSel: true, ok: 'Guardar', pie: `<p class="mut" id="nt" style="font-size:13.5px;margin:10px 0 0">${selector() ? 'Al pulsar Guardar se abre la ventana de tu aparato para elegir la carpeta.' : 'Aquí la carpeta la decide el navegador, normalmente Descargas. Cada vez que guardes se descargará una copia nueva. Para elegirla siempre, activa en Chrome: Configuración › Descargas › Preguntar dónde guardar los archivos.'}</p>`,
    listo: () => { const p = () => { const mis = hay && dlg.querySelector('[name=g_q]:checked').value === 'mis', m = (i, s) => { const e = $('#' + i); (e.closest('label') || e).hidden = !s; }; m('g_c', mis); m('g_cn', mis && $('#g_c').value === '\u0001'); m('g_f', !mis); m('nt', !mis); }; p(); dlg.onchange = p; }, valida: o => !o.n.trim() ? 'Escribe un nombre.' : o.q === 'mis' && o.c === '\u0001' && !o.cn.trim() ? 'Escribe el nombre de la carpeta.' : '' });
  dlg.onchange = null; if (!v) return false; const n = v.n.trim().slice(0, 120);
  if (v.q === 'mis') { const c = v.c === '\u0001' ? v.cn.trim() : v.c, otro = A.find(d => d.id !== doc.id && d.titulo === n && carpeta(d) === c); if (otro && !await pregunta(`Ya existe «${n}» en ${sitio({ c })}`, 'Si continúas, se reemplazará.', 'Reemplazar')) return false; if (d0?.t === 'mis' && (n !== doc.titulo || c !== (d0.c || ''))) { await guarda(); doc.id = nuevoId(); } else if (d0?.t === 'arch') Local.man(doc.id, null); manejador = null; doc.cfg.dest = { t: 'mis', c }; titula(n); const ok = await enMis(); if (ok && otro) try { await (nube ? Nube : Local).quita(otro.id); } catch (e) { console.warn(e); } return ok; }
  if (selector()) return conSelector(v.f, n); const ok = await escribe(v.f, n); if (ok && conMem(v.f)) { recuerda(v.f); titula(n); cambia(); mod = false; } return ok;
}
async function enviar() { const t = conMem(destino()?.f) ? destino().f : 'docx'; try { estado('Preparando el archivo…'); const f = new File([await genera(t)], limpioN(doc.titulo) + '.' + t, { type: MIME[t] }); estado(''); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: doc.titulo }); return; } catch (e) { if (e.name === 'AbortError') return; } } if (await descarga(f.name, f)) nota('Archivo guardado. Adjúntalo desde tu correo.'); } catch (e) { console.error(e); aviso('No se ha podido preparar', e.message); } }

/* ---------- cambiar de documento ---------- */
const pregunta = (t, p, si = 'Aceptar', no = 'Cancelar') => ventana(`<h2>${esc(t)}</h2><p style="white-space:pre-line">${esc(p)}</p><div class="fila"><button data-r="">${esc(no)}</button><button class="si" data-r="ok">${esc(si)}</button></div>`).then(r => r === 'ok');
async function seguir() { // antes de abandonar el documento actual
  await guarda(); if (!mod || destino()?.t === 'mis' && !sucio) return true; const queda = (nube || Local.db) && !sucio, r = await ventana(`<h2>¿Guardar los cambios de «${esc(doc.titulo)}»?</h2><p>${queda ? 'Aunque no lo guardes ahora, seguirá en Archivo › Mis documentos.' : 'Si no lo guardas, perderás los cambios.'}</p><div class="fila"><button data-r="">Cancelar</button><button data-r="no">No guardar</button><button class="si" data-r="si">Guardar</button></div>`); if (r === 'si') return !!await guardar(); return r === 'no';
}
let saltaAviso = false;
async function abrir() { if (!await seguir()) return; if (window.showOpenFilePicker && !enClaude()) { try { const [h] = await showOpenFilePicker({ types: [{ description: 'Documentos', accept: { [MIME.docx]: ['.docx', '.dotx'], [MIME.odt]: ['.odt', '.ott'], 'text/plain': ['.txt'], 'text/html': ['.html', '.htm'] } }] }); saltaAviso = true; return abre(await h.getFile(), h); } catch (e) { if (e.name === 'AbortError') return; } } saltaAviso = true; $('#fDoc').click(); }
async function duplica() { await guarda(); doc.id = nuevoId(); if (doc.cfg.dest?.t === 'arch') delete doc.cfg.dest; delete doc.cfg.fmt; titula(doc.titulo + ' (copia)'); manejador = null; cambia(); nota('Esta es la copia. El original sigue en Mis documentos.'); }
async function nuevo() { if (!await seguir()) return; pon({ id: nuevoId(), titulo: 'Documento sin título', cfg: BASE, html: '<p><br></p>' }); ed.focus(); }
const cuando = f => { const d = new Date(f), h = new Date(); return d.toDateString() === h.toDateString() ? 'Hoy, ' + d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }); };
async function misDocs() {
  await guarda(); if (!nube && !Local.db) return aviso('Mis documentos', 'La lista no está disponible ahora. Este navegador conserva solo el documento abierto; descárgalo para no perderlo.');
  let l; try { l = await fichas(); } catch { return aviso('Mis documentos', 'No se ha podido leer la lista. Comprueba la conexión y vuelve a intentarlo.'); } l.sort((a, b) => carpeta(a).localeCompare(carpeta(b), 'es') || b.fecha - a.fecha);
  const r = await ventana(`<h2>Mis documentos</h2><p class="mut" style="font-size:13.5px">${nube ? 'Se guardan solos en tu cuenta de Claude y los tienes en todos tus aparatos.' : 'Copias guardadas en este navegador. Para llevarlos a otro aparato, guárdalos como archivo.'}</p><div class="lis" style="max-height:52vh">${l.map((d, i) => `${carpeta(d) !== (l[i - 1] ? carpeta(l[i - 1]) : '') ? `<h3 class="car">${esc(carpeta(d))}</h3>` : ''}<div class="doc"><button type="button" data-r="a:${esc(d.id)}">${esc(d.titulo)}<small>${cuando(d.fecha)}${d.id === doc.id ? ' · abierto ahora' : ''}</small></button><button type="button" data-r="b:${esc(d.id)}" title="Borrar" aria-label="Borrar ${esc(d.titulo)}">${ic('basura')}</button></div>`).join('') || '<p class="mut" style="padding:10px;margin:0">Todavía no hay ninguno. Se guardan solos en cuanto escribes.</p>'}</div><div class="fila"><button data-r="">Cerrar</button></div>`);
  if (!r) return; const id = r.slice(2), d = l.find(x => x.id === id);
  if (r[0] === 'a') { if (id === doc.id) return; if (sucio) return aviso('Tu documento actual no se ha guardado', 'Guárdalo antes de abrir otro.'); try { estado('Abriendo…'); const t = nube ? await Nube.lee(id) : await Local.lee(id); if (!t) throw 0; pon({ ...t, mod: false }); ls.set('actual', foto()); ls.set('act', id); Local.traeMan(id); } catch (e) { console.error(e); estado(''); aviso('No se ha podido abrir', 'Vuelve a intentarlo dentro de un momento.'); } return; }
  if (await pregunta(`¿Borrar «${d.titulo}»?`, 'No se puede deshacer.', 'Borrar')) { try { if (nube) await Nube.quita(id); if (Local.db) await Local.quita(id).catch(() => {}); if (id === doc.id) { sucio = false; ls.del('actual'); pon({ id: nuevoId(), titulo: 'Documento sin título', cfg: BASE, html: '' }); } } catch { return aviso('No se ha podido borrar', 'Vuelve a intentarlo.'); } } misDocs();
}
$('#bGuardar').onclick = () => guardar();
