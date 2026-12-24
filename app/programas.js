// Los cinco programas: cargarlos al pedirlos, saltar de uno a otro y guardar antes de cualquier cambio.
const PROGS = [
  { k: 'pliego', n: 'Pliego', d: 'Textos', c: '#4da3ff', ext: /\.(docx?|dotx|odt|ott|txt|html?)$/i, tema: 'pliego:aspecto', act: 'pliego:act' },
  { k: 'celdas', n: 'Celdas', d: 'Cálculo', c: '#35d782', ext: /\.(xlsx?|xlsm|xltx|xltm|ods|ots|csv|tsv)$/i, tema: 'celdas:aspecto' },
  { k: 'laminas', n: 'Láminas', d: 'Presentar', c: '#ff9f43', ext: /\.(pptx?|pptm|pot[xm]|pps[xm]?|odp|otp)$/i, tema: 'laminas:tema', act: 'laminas:act' },
  { k: 'apuntes', n: 'Apuntes', d: 'Notas', c: '#c08bff', ext: /\.pdf$/i, tema: 'apuntes:aspecto', auto: 'auto', varias: 1 },
  { k: 'diario', n: 'Diario', d: 'Agenda', c: '#ffd84d', ext: /\.(json|ics|vcf)$/i, tema: 'diario:tema', varias: 1 }]; // varias: ya sabe juntar lo que se escribe en dos ventanas
const SVG = {/*SVG*/};
const Programas = (() => {
  const M = {}, pide = {}; let act = null; const de = k => PROGS.find(p => p.k === k);
  const puente = k => M[k]?.f.contentWindow.BureauPuente;
  // Guarda todo lo abierto. Devuelve '' si está a salvo, o el motivo.
  async function guardaTodo(o) { for (const k in M) if (M[k].listo) { let m; try { m = await Promise.race([puente(k).guarda(o), espera(12000).then(() => `${de(k).n} tarda demasiado en guardar.`)]); } catch (e) { console.error(e); m = `${de(k).n} no ha podido guardar.`; } if (m) return m; } return ''; }
  // Solo una ventana puede tener abierto cada programa: dos a la vez se pisarían los cambios.
  const cerrojo = (k, o) => new Promise(ok => { if (!navigator.locks) return ok(() => {}); navigator.locks.request('bureau:prog:' + k, o, l => { if (!l) { ok(null); return; } return new Promise(suelta => ok(suelta)); }).catch(() => ok(null)); });
  async function toma(k) {
    if (de(k).varias) return () => {};
    const s = await cerrojo(k, { ifAvailable: true }); if (s) return s;
    const r = await ventana(`<h2>${de(k).n} está abierto en otra ventana</h2><p>Para que no se pisen los cambios, solo puede estar abierto en una. Si lo usas aquí, la otra guarda y lo cierra.</p><div class="pies"><button class="bt" data-r="">Cancelar</button><button class="bt si" data-r="si">Usarlo aquí</button></div>`); if (!r) return null;
    const { R } = await Ventanas.pregunta('cede', k, 9000), m = Object.values(R).find(Boolean); if (m) { aviso('No se puede traer aquí', m); return null; }
    const t = new AbortController(), q = setTimeout(() => t.abort(), 3000), s2 = await cerrojo(k, { signal: t.signal }); clearTimeout(q); if (!s2) aviso('La otra ventana no contesta', 'Ve a la otra ventana de Bureau, ciérrala y vuelve a intentarlo.'); return s2;
  }
  Ventanas.oye('cede', async k => { if (!M[k]) return ''; if (M[k].listo) { const m = await puente(k).guarda({ cerrar: 1 }).catch(() => 'No se ha podido guardar en la otra ventana.'); if (m) return m; } const eraEl = act === k; quita(k); if (eraEl) { portada(); nota(`${de(k).n} se ha pasado a la otra ventana.`); } return ''; });
  function quita(k) { const m = M[k]; if (!m) return; delete M[k]; m.f.remove(); m.suelta(); }
  const cargando = (k, h) => { const c = $('#carga'); c.hidden = !k; if (k) c.innerHTML = SVG[k] + (h || `<p>Abriendo ${de(k).n}…</p>`); };
  async function carga(k) {
    if (M[k]?.listo) return true; if (pide[k]) return pide[k];
    return pide[k] = (async () => {
      const suelta = await toma(k); if (!suelta) return false;
      ponTema(de(k));
      // Tras un cierre de golpe puede faltar la nota de cuál era el último documento, aunque el documento esté guardado: se abre el más reciente.
      const a = de(k).act; if (a && localStorage.getItem(a) === null) { const u = (await Docs.lista()).filter(d => d.k === k).sort((x, y) => y.f - x.f)[0]; if (u) localStorage.setItem(a, JSON.stringify(u.id)); }
      const f = document.createElement('iframe'); f.title = de(k).n; f.className = 'fuera'; f.allow = 'fullscreen; clipboard-read; clipboard-write; microphone; camera'; f.src = k + '.html'; M[k] = { f, suelta }; $('#marcos').append(f);
      const fin = Date.now() + 45000; while (Date.now() < fin) { await espera(40); if (!M[k]) return false; let ok = false; try { ok = f.contentDocument?.readyState === 'complete' && puente(k)?.listo(); } catch {} if (ok) { M[k].listo = true; vigila(k); return true; } if (f.contentDocument?.readyState === 'complete' && f.contentWindow.location.href !== 'about:blank' && !puente(k)) { await espera(300); if (!puente(k)) break; } }
      quita(k); return false;
    })().finally(() => { delete pide[k]; });
  }
  const muestra = v => { $('#programa').classList.toggle('fuera', !v); $('#programa').inert = !v; $('#portada').hidden = v; };
  // Al dejar un programa se guarda y se comprueba. El salto no espera; si algo falla, se avisa y se puede volver.
  async function deja(k) {
    if (!M[k]?.listo) return; const m = await puente(k).guarda().catch(e => { console.error(e); return 'No se ha podido guardar.'; });
    try { const id = puente(k)?.actual(); if (id) Docs.usa(k, id); } catch {} if (!act) Portada.pinta();
    if (m && await ventana(`<h2>Queda algo sin guardar en ${de(k).n}</h2><p>${esc(m)}</p><div class="pies"><button class="bt" data-r="">Seguir aquí</button><button class="bt si" data-r="si">Volver a ${de(k).n}</button></div>`)) abre(k);
  }
  async function abre(k, o = {}) {
    const p = de(k); if (!p) return;
    if (!M[k]?.listo && !await Instala.alDia()) { const m = await guardaTodo({ cerrar: 1 }); if (m) return aviso('Bureau se ha actualizado en otra ventana', m); history.replaceState(null, '', '#' + k); return location.reload(); }
    const antes = act; act = k; pinta(); if (!M[k]?.listo) cargando(k); muestra(true); if (location.hash !== '#' + k) history.pushState({ d: 1 }, '', '#' + k); if (antes && antes !== k) deja(antes);
    const ok = await carga(k); if (act !== k) return; if (!ok) { cargando(null); portada(); if ($('#velo').hidden) aviso(`No se ha podido abrir ${p.n}`, navigator.onLine ? 'Vuelve a intentarlo.' : 'No hay conexión y todavía no se ha descargado entero en este aparato.'); return; }
    for (const x in M) { M[x].f.classList.toggle('fuera', x !== k); M[x].f.inert = x !== k; } cargando(null); document.title = p.n + ' - Bureau'; M[k].f.contentWindow.focus(); puente(k).enfoca();
    let m = ''; try { if (o.id) m = await puente(k).abre(o.id); else if (o.f) m = await puente(k).abreArchivo(o.f, o.man); else if (o.ve) puente(k).ve(o.ve); } catch (e) { console.error(e); m = 'Vuelve a intentarlo.'; } if (m) aviso('No se ha podido abrir', m);
  }
  function portada(o = {}) { const k = act; act = null; for (const x in M) { M[x].f.classList.add('fuera'); M[x].f.inert = true; } muestra(false); document.title = 'Bureau'; if (!o.historia && location.hash) history.pushState(null, '', location.pathname); Portada.pinta(); if (k) deja(k); }
  // Carga un programa por detrás, sin enseñarlo (Diario, para la tarjeta Hoy).
  async function detras(k) { if (!M[k]?.listo && !await Instala.alDia()) return null; return await carga(k) ? puente(k) : null; }
  function pinta() { $('#tira').innerHTML = `<button class="logo" data-k="" aria-label="Bureau, ir a la portada" title="Portada">${SVG.logo}</button>` + PROGS.map(p => `<button class="p" data-k="${p.k}" style="--c:${p.c}" title="${p.n}" ${p.k === act ? 'aria-current="page"' : ''}><i></i>${p.n}</button>`).join(''); }
  // Claro u oscuro: el mismo en los seis. Si se cambia dentro de un programa, cambia en todos.
  let poniendo = false; const ponTema = p => { try { localStorage.setItem(p.tema, JSON.stringify(Pref.get('tema', '') || p.auto || '')); } catch {} };
  function tema(t) { poniendo = true; PROGS.forEach(ponTema); for (const k in M) if (M[k].listo) try { puente(k).tema(t); } catch (e) { console.error(e); } setTimeout(() => { poniendo = false; }, 60); }
  function vigila(k) { const r = M[k].f.contentDocument.documentElement; new MutationObserver(() => { const t = r.dataset.theme || ''; if (!poniendo && t !== Pref.get('tema', '')) Portada.tema(t); }).observe(r, { attributes: true, attributeFilter: ['data-theme'] }); }
  $('#tira').onclick = async e => { const b = e.target.closest('button'); if (!b) return; if (!b.dataset.k) return portada(); if (b.dataset.k !== act) abre(b.dataset.k); };
  addEventListener('popstate', () => { const k = location.hash.slice(1); if (de(k)) { if (act !== k) abre(k); } else if (k === 'recibido') Recibe.mira(); else if (act) portada({ historia: 1 }); });
  return { abre, portada, guardaTodo, tema, de, detras, listo: k => !!M[k]?.listo, get act() { return act; }, get M() { return M; } };
})();
