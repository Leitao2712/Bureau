// Copia completa: un ZIP con todos los documentos y plantillas propias, y su recuperación.
// Formato común de la familia («copia-familia», versión 1): Pliego, Celdas, Láminas, Apuntes y Diario.
const Copia = (() => {
  const PREF = ['dic', 'auto', 'zoom', 'paginas', 'reglas', 'minis', 'vercom', 'plumas', 'lapiz', 'simb', 'etq', 'sob', 'aspecto', 'plCat', 'plegada', 'ff'];
  const espera = ms => new Promise(r => setTimeout(r, ms)), sin1 = 'Copia de todos mis documentos', plural = (n, a, b) => `${n} ${n === 1 ? a : b}`, lista = l => `<ul style="margin:6px 0;padding-left:20px;max-height:26vh;overflow:auto">${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const dice = (t, h) => ventana(`<h2>${esc(t)}</h2>${h}<div class="fila"><button class="si" data-r="ok" autofocus>Entendido</button></div>`), P = t => `<p>${esc(t)}</p>`;
  const nomZ = n => limpioN(n).replace(/^[. ]+|[. ]+$/g, '') || 'Documento';
  // la cuenta puede pedir calma o fallar un momento: se vuelve a intentar antes de darlo por perdido
  async function insiste(fn) { for (let i = 0; ; i++) try { return await fn(); } catch (e) { if (para || i > 4 || !/^(resource_exhausted|unavailable|rate_limited)$/.test(e?.code)) throw e; await espera(600 * 2 ** i); } }
  const orden = v => Array.isArray(v) ? v.map(orden) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, orden(v[k])])) : v;
  const huella = d => JSON.stringify(orden(JSON.parse(JSON.stringify({ t: d.titulo, h: d.html, c: conBase(d.cfg), l: d.lista || null }))));
  const vale = d => !!d && typeof d.html === 'string' && !!d.cfg && typeof d.cfg === 'object';

  /* ---------- cortina con progreso y botón de cancelar ---------- */
  let para = false, abierta = false; const teclas = e => { if (!abierta || dlg.open) return; if (e.key === 'Escape') para = true; if (!/^(Enter| |Tab)$/.test(e.key) || !$('#cortina').contains(e.target)) { e.preventDefault(); e.stopImmediatePropagation(); } }; addEventListener('keydown', teclas, true);
  function cortina(t, p) { const c = $('#cortina'), b = c.querySelector('button'); if (t === null) { c.hidden = true; b.onclick = () => Corr.alCancelar(); abierta = false; return; } if (!abierta) { cierraPop(); abierta = true; b.onclick = () => { para = true; }; } c.hidden = false; $('#coT').textContent = t; $('#coB').style.width = (p || 0) * 100 + '%'; if (document.activeElement !== b) b.focus({ preventScroll: true }); }

  /* ---------- todo lo que hay: cuenta, este aparato y lo que está abierto; de cada uno, lo más reciente ---------- */
  async function junta() {
    const M = new Map(); let dudas = false; const mete = (d, lee) => { const x = { id: d.id, titulo: d.titulo, cfg: d.cfg, fecha: d.fecha || 0, plantilla: !!d.plantilla, lee }, v = M.get(d.id); if (!v) M.set(d.id, x); else if (x.fecha > v.fecha) M.set(d.id, { ...x, otro: v }); else { let q = v; while (q.otro) q = q.otro; q.otro = x; } };
    if (nube) { let s; for (let i = 0; i < 4; i++) { s = await insiste(() => nube.col.get()); if (!s.metadata?.fromCache) break; await espera(1500); } dudas = !!s.metadata?.fromCache;
      for (const q of s.docs) { const d = q.data(); if (d.titulo === undefined) continue; mete({ ...d, id: q.id }, async () => { for (let i = 0; ; i++) { const t = await insiste(() => Nube.lee(q.id)); if (t && (t.fecha || 0) >= (d.fecha || 0) || i > 2) return t; await espera(1000); } }); } }
    for (const d of await Local.lista()) mete(d, () => Local.lee(d.id));
    for (const p of ls.get('plantillas') || []) if (p?.id) mete({ ...p, plantilla: true }, async () => p);
    const a = ls.get('actual'); if (a?.id && a.fecha) mete(a, async () => a);
    if (doc.fecha) { const f = JSON.parse(JSON.stringify(foto())); mete(f, async () => f); }
    return { A: [...M.values()].sort((a, b) => b.fecha - a.fecha), dudas };
  }
  const sinCuenta = () => enClaude() && !nube && aviso('Todavía no hay conexión con tu cuenta', 'Tus documentos están en tu cuenta de Claude y ahora no se pueden leer. Espera un momento y vuelve a intentarlo.');

  /* ---------- la misma versión en Word que da «Guardar como», usando la hoja un momento ---------- */
  async function enWord(D, hecho) {
    if (Corr.previa) Corr.alterna(false); if (Vista.modo) Vista.cierra(); clearTimeout(reloj);
    const b = ed.getBody(), g = document.createDocumentFragment(), sel = ed.selection.getBookmark(2, true), y = mesa.scrollTop, doc0 = doc, on = Paginas.on, z = zoom, minis = Vista.minis, s0 = sucio; cargando = true; sucio = false; Vista.minis = false; g.append(...b.childNodes);
    try { Paginas.on = true; ponZoom(1, true);
      for (const [i, d] of D.entries()) { cortina(`Pasando a Word: ${i + 1} de ${D.length}`, .3 + .6 * i / D.length); await espera(5); if (para) return; let r = null;
        try { const x = JSON.parse(d.t); doc = { id: d.id, titulo: d.titulo, cfg: { ...BASE, ...x.cfg }, fecha: d.fecha, lista: x.lista || null }; aplicaCss(); ed.undoManager.ignore(() => ed.setContent(x.html || '<p><br></p>')); Letras.usa(b, doc.cfg.font); await Letras.espera(); refresca(); await Promise.all([...b.querySelectorAll('img')].map(q => q.decode().catch(() => {}))); refresca(); r = await genera('docx'); r = r instanceof Blob ? await r.arrayBuffer() : r; } catch (e) { console.warn('copia en Word', d.titulo, e); }
        hecho(d, r); }
    } finally { b.replaceChildren(); b.append(g); doc = doc0; aplicaCss(); Paginas.on = on; ponZoom(z, true); Vista.minis = minis; cargando = false; if (s0) { sucio = true; clearTimeout(reloj); reloj = setTimeout(guarda, 1500); } refresca(); try { ed.selection.moveToBookmark(sel); } catch {} mesa.scrollTop = y; estado(''); }
  }

  /* ---------- hacer la copia ---------- */
  async function todo() {
    if (cargando || abierta) return; if (sinCuenta()) return; await guarda(); if (sucio) await guarda(); para = false;
    try {
      cortina('Buscando tus documentos…', 0); let A, dudas; try { ({ A, dudas } = await junta()); } catch (e) { console.error(e); cortina(null); return aviso(sin1, 'No se ha podido leer la lista de documentos. Comprueba la conexión y vuelve a intentarlo.'); }
      if (!A.length) { cortina(null); return aviso(sin1, 'Todavía no hay documentos guardados.'); }
      await Exportar.js('lib/jszip.js'); const zip = new JSZip(), D = [], mal = [], viejos = [], sinW = [], O = { compression: 'DEFLATE' };
      for (const [i, d] of A.entries()) { cortina(`Leyendo: ${i + 1} de ${A.length}`, .3 * i / A.length); if (i % 5 === 0) await espera(0); if (para) return cortina(null), nota('Copia cancelada.');
        let x = null, q = d; while (q) { try { const t = await q.lee(); if (vale(t)) { x = t; break; } throw new Error('No se puede leer'); } catch (e) { console.warn('copia', d.titulo, e); q = q.otro; } } if (!x) { mal.push(d.titulo); continue; } if (q !== d) viejos.push(d.titulo);
        const id = /^[\w-]{1,60}$/.test(d.id) ? d.id : nuevoId(), f = { id, titulo: String(q.titulo), carpeta: carpeta(x), fecha: q.fecha, plantilla: q.plantilla, datos: `datos/${D.length + 1}.json`, t: JSON.stringify({ ...x, id, titulo: q.titulo, fecha: q.fecha, plantilla: q.plantilla }) }; zip.file(f.datos, f.t, O); D.push(f); }
      if (!D.length) throw new Error('No se ha podido leer ningún documento.');
      const usados = new Set(); await enWord(D, (d, w) => { if (!w) return sinW.push(d.titulo); const c = 'Documentos/' + (d.plantilla ? 'Mis plantillas/' : d.carpeta ? nomZ(d.carpeta) + '/' : ''), n0 = nomZ(d.titulo); let n = n0, k = 2; while (usados.has((c + n).toLowerCase())) n = `${n0} (${k++})`; usados.add((c + n).toLowerCase()); d.archivo = c + n + '.docx'; zip.file(d.archivo, w); });
      if (para) return cortina(null), nota('Copia cancelada.'); cortina('Comprobando la copia…', .92); await espera(5);
      const hoy = new Date(), pf = {}; for (const k of PREF) { const v = ls.get(k); if (v !== null) pf[k] = v; }
      zip.file('copia.json', JSON.stringify({ formato: 'copia-familia', version: 1, programa: 'Pliego', creada: hoy.toISOString(), documentos: D.map(({ t, ...d }) => d), preferencias: pf }, null, 1), O);
      const falta = [...mal.map(t => `- ${t}: no se ha podido leer.`), ...viejos.map(t => `- ${t}: va una versión anterior.`)];
      zip.file('LEEME.txt', '\ufeff' + ['Copia completa de Pliego.', '', 'Para recuperarla: Pliego, menú Archivo, Recuperar una copia.', 'En la carpeta Documentos están los mismos documentos en Word, para abrirlos sin Pliego.', 'No cambies nada dentro de este archivo: Pliego lee la carpeta datos.', 'La copia no lleva contraseña. Guárdala en un sitio seguro.', ...(falta.length ? ['', 'ESTA COPIA ESTÁ INCOMPLETA:', ...falta] : [])].join('\r\n') + '\r\n', O);
      const b = await zip.generateAsync({ type: 'blob', mimeType: MIME.zip }), r = await lee(b); if (r.docs.length !== D.length || r.docs.some((d, i) => d.id !== D[i].id || d.t !== D[i].t) || r.archivos !== D.filter(d => d.archivo).length) throw new Error('La copia no ha salido bien. Vuelve a intentarlo.');
      cortina(null); if (para) return nota('Copia cancelada.'); const p2 = n => String(n).padStart(2, '0'); if (!await descarga(`Pliego copia completa ${hoy.getFullYear()}-${p2(hoy.getMonth() + 1)}-${p2(hoy.getDate())}.zip`, b)) return; estado('Copia hecha');
      const np = D.filter(d => d.plantilla).length, nd = D.length - np, inc = mal.length || viejos.length || dudas;
      await dice(inc ? 'La copia está incompleta' : 'Copia hecha', P(`${plural(nd, 'documento', 'documentos')}${np ? ` y ${plural(np, 'plantilla tuya', 'plantillas tuyas')}` : ''}, en un solo archivo.`) + (mal.length ? P('No se han podido leer:') + lista(mal) + P('Vuelve a intentarlo más tarde. Si sigue pasando, ábrelos y guárdalos como archivo.') : '') + (viejos.length ? P('De estos va una versión anterior, porque la última no se ha podido leer:') + lista(viejos) : '') + (dudas ? P('No se ha podido confirmar con tu cuenta que estén todos. Vuelve a hacerla con buena conexión.') : '') + (sinW.length ? P('Van en la copia, pero sin su versión en Word:') + lista(sinW) : '') + P('Guárdala en un sitio seguro: no lleva contraseña.'));
    } catch (e) { console.error(e); cortina(null); estado(''); aviso('No se ha podido hacer la copia', e?.message || 'Vuelve a intentarlo.'); }
  }

  /* ---------- leer una copia y comprobarla ---------- */
  async function lee(b) {
    await Exportar.js('lib/jszip.js'); let z, m; try { z = await JSZip.loadAsync(b, { checkCRC32: true }); } catch { throw new Error('El archivo está dañado o no es una copia.'); }
    try { m = JSON.parse((await z.file('copia.json').async('string')).replace(/^\ufeff/, '')); } catch {} if (m?.formato !== 'copia-familia' || !Array.isArray(m.documentos)) throw new Error('Este archivo no es una copia completa de Pliego, o está dañado.');
    if (m.programa !== 'Pliego') throw new Error(`Esta copia es de ${String(m.programa || 'otro programa').slice(0, 40)}. Ábrela con ese programa.`); if (!(m.version >= 1)) throw new Error('Este archivo no es una copia completa de Pliego, o está dañado.'); if (m.version > 1) throw new Error('Esta copia es de una versión más nueva de Pliego. Actualiza el programa y vuelve a intentarlo.');
    const docs = [], ids = new Set(); let archivos = 0; for (const d of m.documentos) { let t = null, x = null; try { t = await z.file(d.datos).async('string'); x = JSON.parse(t); } catch {} const id = String(d?.id), ok = vale(x) && /^[\w-]{1,60}$/.test(id) && !ids.has(id); ids.add(id); if (d?.archivo && z.file(d.archivo)) archivos++; docs.push({ id, titulo: String(d?.titulo || 'Documento sin título'), carpeta: String(d?.carpeta || ''), fecha: +d?.fecha || 0, plantilla: !!d?.plantilla, t: ok ? t : null, x: ok ? x : null }); }
    return { m, docs, archivos };
  }

  /* ---------- recuperar: solo añade ---------- */
  const otroId = d => { const f = '-' + d.fecha.toString(36); return d.id.slice(0, 60 - f.length) + f; };
  function ficha(d, doble) { const { mod: _, ...x } = d.x, cfg = { ...x.cfg }; if (d.carpeta !== carpeta({ cfg })) cfg.dest = { t: 'mis', c: d.carpeta }; if (doble && cfg.dest?.t === 'arch') delete cfg.dest; if (doble) delete cfg.fmt; return { ...x, id: doble ? otroId(d) : d.id, titulo: d.titulo + (doble ? ' (de la copia)' : ''), cfg, fecha: d.fecha, plantilla: d.plantilla }; }
  async function recupera(f) {
    if (cargando || abierta) return; if (sinCuenta()) return; if (!nube && !Local.db) return aviso('Recuperar una copia', 'Aquí el navegador no deja guardar documentos. Abre los de Word que hay en la carpeta Documentos de la copia, uno a uno.'); para = false;
    try {
      cortina('Leyendo la copia…', .1); await guarda(); const { m, docs } = await lee(f), bien = docs.filter(d => d.x), A = new Map((await junta()).A.map(d => [d.id, d])), nue = [], dos = []; let ya = 0;
      for (const [i, d] of bien.entries()) { cortina('Comparando con lo que tienes…', .1 + .9 * i / bien.length); const v = A.get(d.id); if (!v) { nue.push(d); continue; } let igual = !!d.fecha && v.fecha === d.fecha || A.has(otroId(d)); if (!igual) { const h = huella(ficha(d)); for (let q = v; q && !igual; q = q.otro) try { const t = await q.lee(); igual = vale(t) && huella({ ...t, titulo: q.titulo }) === h; } catch {} } if (igual) ya++; else dos.push(d); }
      cortina(null); estado(''); if (para) return nota('No se ha recuperado nada.'); const mal = docs.length - bien.length, hay = nue.length + dos.length, F = new Date(m.creada), np = docs.filter(d => d.plantilla).length, nd = docs.length - np;
      const r = await ventana(`<h2>Recuperar una copia</h2><p>Copia del ${isNaN(F) ? 'día desconocido' : F.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}, con ${plural(nd, 'documento', 'documentos')}${np ? ` y ${plural(np, 'plantilla tuya', 'plantillas tuyas')}` : ''}:</p><ul style="margin:6px 0;padding-left:20px">${nue.length ? `<li>${nue.length} por añadir</li>` : ''}${ya ? `<li>${ya} que ya tienes aquí</li>` : ''}${dos.length ? `<li>${dos.length} con cambios distintos aquí y en la copia: se conservarán los dos</li>` : ''}${mal ? `<li><b>${mal} que no se ${mal === 1 ? 'puede' : 'pueden'} leer</b></li>` : ''}</ul>${mal ? lista(docs.filter(d => !d.x).map(d => d.titulo)) : ''}<p class="mut" style="font-size:13.5px">No se borra ni se cambia nada de lo que tienes.</p><div class="fila"><button data-r="" ${hay ? '' : 'class="si" autofocus'}>${hay ? 'Cancelar' : 'Cerrar'}</button>${hay ? '<button class="si" data-r="si" autofocus>Recuperar</button>' : ''}</div>`); if (r !== 'si') return;
      const S = nube ? Nube : Local, fallo = []; let rd = 0, rp = 0, lleno = false; for (const [i, d] of [...nue, ...dos].entries()) { if (para) break; cortina(`Recuperando: ${i + 1} de ${hay}`, i / hay); const q = ficha(d, i >= nue.length); if (lleno) { fallo.push(d.titulo); continue; }
        try { await insiste(() => S.pon(q)); const t = await insiste(() => S.lee(q.id)); if (!vale(t) || t.fecha !== q.fecha || huella(t) !== huella(q)) throw new Error('No coincide'); q.plantilla ? rp++ : rd++; } catch (e) { console.warn('recuperar', d.titulo, e); if (e?.code === 'quota_exceeded' || e?.name === 'QuotaExceededError') lleno = true; fallo.push(d.titulo); await S.quita(q.id).catch(() => {}); } }
      let pf = false; const pm = m.preferencias && typeof m.preferencias === 'object' ? m.preferencias : {}; for (const k of PREF) if (k !== 'dic' && pm[k] != null && ls.get(k) === null) { ls.set(k, pm[k]); pf = true; } if (Array.isArray(pm.dic)) { const v = Idioma.propio.lee(), s = [...new Set([...v, ...pm.dic.filter(p => typeof p === 'string')])]; if (s.length > v.length) { ls.set('dic', s); pf = true; } } if (pf && nube) await Idioma.guardaNube();
      cortina(null); estado(''); await dice(fallo.length ? 'No se ha recuperado todo' : para ? 'Lo has parado a medias' : 'Copia recuperada', P([rd && plural(rd, 'documento recuperado: está', 'documentos recuperados: están') + ' en Archivo › Mis documentos.', rp && plural(rp, 'plantilla recuperada: está', 'plantillas recuperadas: están') + ' en Archivo › Nuevo desde plantilla.'].filter(Boolean).join(' ') || 'No se ha recuperado ningún documento.') + (fallo.length ? P(lleno ? 'No queda espacio para guardar estos:' : 'No se han podido guardar:') + lista(fallo) : '') + (fallo.length || para ? P('Conserva la copia. Puedes repetir la recuperación: no se duplica nada.') : '') + (pf ? P('También se han añadido las preferencias que te faltaban. Las verás la próxima vez que abras Pliego.') : ''));
    } catch (e) { console.error(e); cortina(null); estado(''); aviso('No se ha podido recuperar', e?.message || 'Vuelve a intentarlo.'); }
  }
  $('#fCop').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) recupera(f); };
  return { todo, elige: () => $('#fCop').click(), lee, recupera, junta, huella };
})();
