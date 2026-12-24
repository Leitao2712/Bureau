// La portada: saludo, programas, Hoy, Recientes, buscar, abrir un archivo, ajustes y avisos.
const Portada = (() => {
  const hace = f => { const m = Math.floor((Date.now() - f) / 6e4), d = new Date(f), h = new Date(), dias = Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return m < 1 ? 'ahora mismo' : m < 60 ? `hace ${m} min` : !dias ? 'hoy, ' + d.toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }) : dias === 1 ? 'ayer' : dias < 7 ? `hace ${dias} días` : d.toLocaleDateString('es', { day: 'numeric', month: 'long', ...(d.getFullYear() !== h.getFullYear() ? { year: 'numeric' } : {}) }); };
  const oscuro = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; };
  let turno = 0, listaA = [];
  const fila = (d, x = '') => `<button class="re" data-k="${d.k}" data-id="${esc(d.id)}">${SVG[d.k]}<span>${esc(d.t)}${d.c ? `<em>${esc(d.c)}</em>` : ''}</span><small>${x || hace(d.u)}</small></button>`;
  async function recientes() {
    const n = ++turno, q = nor($('#q').value.trim()), w = q.split(/\s+/).filter(Boolean); $('#tRec span').textContent = q ? 'Resultados' : 'Recientes'; $('main').classList.toggle('busca', !!q);
    listaA = await Docs.lista(); if (n !== turno) return;
    if (!q) { $('#rec').innerHTML = listaA.slice(0, 8).map(d => fila(d)).join('') || '<p>Aquí aparecerán los últimos documentos que uses, de los cinco programas.</p>'; return; }
    const pon = acaba => { if (n !== turno) return; const A = [], B = []; for (const d of listaA) { const t = nor(d.t + ' ' + (d.c || '')); if (w.every(x => t.includes(x))) A.push(d); else { const s = t + ' ' + Docs.dentro(d); if (w.every(x => s.includes(x))) B.push(d); } } $('#rec').innerHTML = A.slice(0, 30).map(d => fila(d)).join('') + B.slice(0, 30).map(d => fila(d, 'en el texto')).join('') + agenda + (acaba ? A.length || B.length || agenda ? '' : '<p>No se ha encontrado nada.</p>' : '<p>Buscando…</p>'); };
    let agenda = ''; pon(); if (q.length > 1) { const D = Programas.listo('diario') ? Programas.M.diario.f.contentWindow.BureauPuente : null; try { agenda = D ? D.busca(q).map(x => `<button class="re" data-k="diario" data-q="1">${SVG.diario}<span>${esc(x.t)}</span><small>${esc(x.s)}</small></button>`).join('') : ''; } catch (e) { console.warn(e); } await espera(180); if (n !== turno) return; await Docs.textos(listaA, () => pon()); } pon(true);
  }
  // Hoy: lo dice Diario, cargado por detrás cuando la portada ya se ve. Si Diario no se ha usado nunca, no se carga.
  let mirando = false;
  async function hoy() {
    if (mirando) return; mirando = true;
    try {
      if (!Programas.listo('diario') && !await Docs.hay('diario')) { $('#hoy').innerHTML = '<p>Aquí aparecerán las citas, tareas y cumpleaños que apuntes en Diario.</p>'; return; }
      const D = await Programas.detras('diario'); if (!D) return; const h = D.hoy(), cu = d => new Date(d + 'T12:00').toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' }).replace('.', '');
      const f = (o, x) => `<button class="re ho${o.hecho ? ' hecho' : ''}" data-d="${esc(o.d)}"><i style="background:${esc(o.c)}"></i><span>${esc(o.t)}</span><small>${esc(x)}</small></button>`;
      if (h.cerrado) { $('#hoy').innerHTML = '<p>Diario está cerrado con contraseña.</p>'; return; }
      $('#hoy').innerHTML = (h.hoy.map(o => f({ ...o, d: Portada.dia() }, o.h ? o.h + (o.hf ? '–' + o.hf : '') : '')).join('') || '<p>No tienes nada apuntado para hoy.</p>') + (h.tareas.length ? `<h3>Tareas pendientes</h3>${h.tareas.map(t => `<button class="re ho" data-t="1"><i class="cu"></i><span>${esc(t)}</span></button>`).join('')}${h.mas ? `<p>y ${h.mas} más</p>` : ''}` : '') + (h.luego.length ? `<h3>Próximamente</h3>${h.luego.map(o => f(o, cu(o.d))).join('')}` : '');
    } catch (e) { console.error('hoy', e); $('#hoy').innerHTML = '<p>No se ha podido leer Diario. Ábrelo para verlo.</p>'; } finally { mirando = false; }
  }
  let rh = 0; function pinta() {
    const h = new Date(), x = h.getHours(); $('#saludo').textContent = x >= 6 && x < 13 ? 'Buenos días' : x >= 13 && x < 21 ? 'Buenas tardes' : 'Buenas noches'; const f = h.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); $('#fecha').textContent = f[0].toUpperCase() + f.slice(1);
    $('#bTema').innerHTML = ic(oscuro() ? 'sol' : 'luna'); recientes(); clearTimeout(rh); rh = setTimeout(hoy, 60);
  }
  function estado() {
    const I = Instala, a = $('#aviso'), b = (t, s, bot = '', p = '') => { a.hidden = false; a.innerHTML = `<div><b>${t}</b>${p}<small>${s}</small></div>${bot}`; }, bt = (k, t, si = 1) => `<button class="bt ${si ? 'si' : ''}" data-a="${k}">${t}</button>`, barra = `<progress max="100" value="${I.pct}"></progress>`, mb = () => I.megas.map(n => n.toLocaleString('es', { maximumFractionDigits: 1, minimumFractionDigits: 1 }));
    if (I.fase === 'bajando') { const [x, y] = mb(); if (a.dataset.f === 'bajando') { a.querySelector('progress').value = I.pct; a.querySelector('small').textContent = `${x} de ${y} MB. Puedes seguir usando Bureau.`; } else b(I.enUso ? 'Descargando la versión nueva…' : 'Preparando Bureau para usarlo sin conexión…', `${x} de ${y} MB. Puedes seguir usando Bureau.`, '', barra); }
    else if (I.fase === 'fallo') b('Bureau no se ha descargado entero', esc(I.error), bt('primera', 'Reintentar'));
    else if (I.fase === 'nueva' && !Portada.luego) b(`Hay una versión nueva de Bureau: ${esc(I.nueva.version)}`, 'Se descarga aparte. Antes de cambiar se guarda lo que tengas abierto, y tus documentos no se tocan.', bt('luego', 'Más tarde', 0) + bt('actualiza', 'Actualizar'));
    else if (I.fase === 'falloNueva') b('No se ha actualizado', esc(I.error), bt('luego', 'Más tarde', 0) + bt('actualiza', 'Reintentar'));
    else if (I.fase === 'reinicia') b('Bureau se ha actualizado', 'Reinícialo para terminar. Antes se guarda lo que tengas abierto.', bt('actualiza', 'Reiniciar'));
    else if (I.fase === 'poniendo') b('Poniendo la versión nueva…', 'Guardando lo que tienes abierto.');
    else if (I.fase === 'no') b('Este navegador no permite usar Bureau sin conexión', 'Ábrelo con Chrome, en una ventana normal.');
    else if (I.ap().mac && I.ap().safari && !Pref.get('safari')) b('Estás en Safari', 'Safari y Chrome guardan los documentos por separado: lo que hagas aquí no aparecerá en Chrome. En el Mac, usa siempre el mismo.', bt('safari', 'Entendido'));
    else a.hidden = true;
    a.dataset.f = I.fase; $('#bInst').hidden = I.app() || !/listo|nueva/.test(I.fase);
    $('#pie').innerHTML = (I.enUso ? `<span>${ic('bien')}Listo para usar sin conexión</span>` : `<span>${ic('nube')}Todavía necesita conexión</span>`) + `<span>Versión ${VERSION}, de prueba</span>`;
  }
  const abreTema = t => { Pref.set('tema', t); const r = document.documentElement; if (t) r.dataset.theme = t; else delete r.dataset.theme; Pref.set('tema', t); Programas.tema(t); $('#bTema').innerHTML = ic(oscuro() ? 'sol' : 'luna'); };
  const conArchivo = (f, man) => Recibe.abre(f, man);
  async function abrir() { if (window.showOpenFilePicker) { try { const [h] = await showOpenFilePicker(); return conArchivo(await h.getFile(), h); } catch (e) { if (e.name === 'AbortError') return; } } $('#fAbrir').click(); }
  async function ajustes() {
    const I = Instala, per = await navigator.storage?.persisted?.().catch(() => null), es = await navigator.storage?.estimate?.().catch(() => null), t = Pref.get('tema', ''), mb = n => n > 1e9 ? (n / 1e9).toLocaleString('es', { maximumFractionDigits: 0 }) + ' GB' : (n / 1e6).toLocaleString('es', { maximumFractionDigits: 1 }) + ' MB', { mac, safari } = I.ap();
    const r = await ventana(`<h2>Ajustes</h2><h3>Aspecto</h3><div class="seg">${[['', 'Como el aparato'], ['light', 'Claro'], ['dark', 'Oscuro']].map(([k, n]) => `<button data-t="${k}" aria-pressed="${k === t}">${n}</button>`).join('')}</div><h3>Este aparato</h3><dl><dt>Versión de Bureau</dt><dd>${VERSION}</dd><dt>Programas</dt><dd>%PROGRAMAS%</dd><dt>Sin conexión</dt><dd>${I.enUso ? 'Listo' : 'Todavía no'}</dd><dt>Instalado como app</dt><dd>${I.app() ? 'Sí, abierto desde su icono' : 'No, abierto en el navegador'}</dd><dt>Almacenamiento permanente</dt><dd>${per === true ? 'Sí, concedido' : per === false ? 'No concedido' : 'El navegador no lo dice'}</dd>${es ? `<dt>Espacio usado</dt><dd>${mb(es.usage)} de ${mb(es.quota)}</dd>` : ''}<dt>Navegador</dt><dd>${safari ? 'Safari' : esc(/(Edg|Chrome|Firefox)\/\d+/.exec(navigator.userAgent)?.[0].replace('/', ' ').replace('Edg', 'Edge') || 'Otro')}${mac ? ', en Mac' : ''}</dd><dt>Pantalla</dt><dd>${innerWidth} × ${innerHeight}, ×${devicePixelRatio}</dd></dl><p class="mut" style="margin-top:10px">${per === false ? 'Sin almacenamiento permanente, el navegador podría borrar los datos si el aparato se queda sin espacio. Suele concederse al instalar Bureau. ' : ''}Tus documentos están solo en este aparato y en este navegador.</p><div class="pies"><a href="licencias.html" target="_blank" rel="noopener" style="margin-right:auto;align-self:center">Licencias</a>${I.app() ? '' : '<button class="bt" data-r="inst">Instalar</button>'}<button class="bt" data-r="busca" ${I.enUso ? '' : 'disabled'}>Buscar actualización</button><button class="bt si" data-r="">Cerrar</button></div>`, d => { d.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { abreTema(b.dataset.t); d.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); } }); });
    if (r === 'inst') I.instalar(); if (r === 'busca') { Portada.luego = false; I.busca(true); }
  }
  function inicia() {
    $('#progs').innerHTML = PROGS.map(p => `<button class="pr" data-k="${p.k}">${SVG[p.k]}<b>${p.n}</b><small>${p.d}</small></button>`).join('');
$('#hoy').onclick = e => { const b = e.target.closest('button'); if (b) Programas.abre('diario', { ve: b.dataset.t ? { tareas: 1 } : { d: b.dataset.d } }); };
    $('#progs').onclick = e => { const b = e.target.closest('[data-k]'); if (b) Programas.abre(b.dataset.k); }; $('#rec').onclick = e => { const b = e.target.closest('button'); if (b) Programas.abre(b.dataset.k, b.dataset.q ? { ve: { q: $('#q').value.trim() } } : { id: b.dataset.id }); };
    let rq = 0; $('#q').oninput = () => { clearTimeout(rq); rq = setTimeout(recientes, 90); }; $('#q').onkeydown = e => { if (e.key === 'Escape') { e.target.value = ''; recientes(); } if (e.key === 'Enter' && e.target.value.trim()) $('#rec button')?.click(); };
    $('#bAbrir').onclick = abrir; $('#fAbrir').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) conArchivo(f); }; $('#bAj').onclick = ajustes; $('#bTema').onclick = () => abreTema(oscuro() ? 'light' : 'dark'); $('#bInst').onclick = () => Instala.instalar();
    $('#aviso').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'luego') { Portada.luego = true; $('#aviso').hidden = true; } else if (a === 'safari') { Pref.set('safari', 1); estado(); } else if (a) Instala[a](); };
    addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', async e => { e.preventDefault(); const i = e.dataTransfer.items?.[0], f = e.dataTransfer.files[0], h = i?.getAsFileSystemHandle?.(); if (f) conArchivo(f, await h?.catch?.(() => null) || undefined); });
    matchMedia('(prefers-color-scheme:dark)').addEventListener('change', pinta); document.addEventListener('visibilitychange', () => { if (!document.hidden && !Programas.act) pinta(); }); pinta();
  }
  return { inicia, pinta, estado, tema: abreTema, luego: false, dia: () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; } };
})();
{ const t = Pref.get('tema', ''); if (t) document.documentElement.dataset.theme = t; }
Portada.inicia(); Instala.inicia(Portada.estado);
{ const k = location.hash.slice(1); if (Programas.de(k)) { history.replaceState(null, '', location.pathname); Programas.abre(k); } else if (k === 'recibido') Recibe.mira(); }
// Archivos abiertos desde el Finder y atajos del icono, cuando Bureau ya está abierto
try { window.launchQueue?.setConsumer(async p => { const h = p.files?.[0]; if (h) return Recibe.abre(await h.getFile(), h); const k = p.targetURL && new URL(p.targetURL).hash.slice(1); if (Programas.de(k) && Programas.act !== k) Programas.abre(k); }); } catch (e) { console.warn(e); }
