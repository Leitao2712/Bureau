// Utilidades, iconos, ventanas, preferencias y aviso entre ventanas de Bureau.
'use strict';
const VERSION = '%VERSION%', $ = (s, d = document) => d.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), espera = ms => new Promise(q => setTimeout(q, ms));
const nor = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const DIB = { buscar: '<circle cx="8.500" cy="8.500" r="5.500"/><path d="M12.500 12.500L18 18"/>', abrir: '<path d="M2 16V4h5l2 2h7v3M2 16l3-7h14l-3 7z"/>', ajustes: '<path d="M3 5h7M15 5h2M3 10h2M10 10h7M3 15h7M15 15h2"/><circle cx="12.500" cy="5" r="2.200"/><circle cx="7.500" cy="10" r="2.200"/><circle cx="12.500" cy="15" r="2.200"/>', cal: '<path d="M3 4h14v13H3zM3 8h14M7 2v4M13 2v4"/>', reloj: '<circle cx="10" cy="10" r="7.500"/><path d="M10 5.500V10l3 2"/>', luna: '<path d="M16.500 12A7 7 0 0 1 8 3.500 7 7 0 1 0 16.500 12z"/>', sol: '<circle cx="10" cy="10" r="3.600"/><path d="M10 1.500v2M10 16.500v2M1.500 10h2M16.500 10h2M4 4l1.400 1.400M14.600 14.600L16 16M4 16l1.400-1.400M14.600 5.400L16 4"/>', bien: '<path d="M3.500 10.500l4.500 4.500 9-10"/>', nube: '<path d="M10 3v10M6 9l4 4 4-4M3 17h14"/>', ojo: '<path d="M10 3l8 14H2zM10 8v4M10 14.500v.1"/>' };
const ic = n => `<svg class="ic" viewBox="0 0 20 20" aria-hidden="true">${DIB[n]}</svg>`;
const Pref = { m: {}, get(k, d = null) { try { const v = localStorage.getItem('bureau:' + k); return v === null ? this.m[k] ?? d : JSON.parse(v); } catch { return this.m[k] ?? d; } }, set(k, v) { this.m[k] = v; try { localStorage.setItem('bureau:' + k, JSON.stringify(v)); } catch {} } };
let relojN = 0; const nota = t => { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(relojN); relojN = setTimeout(() => { e.hidden = true; }, 5000); };
// Ventana con botones: devuelve el data-r del que se pulse, o '' al cancelar.
let cierraV = null;
function ventana(h, listo) {
  cierraV?.(''); const v = $('#velo'), d = $('#dlg'), antes = document.activeElement; d.innerHTML = h; v.hidden = false;
  return new Promise(ok => {
    const fin = r => { v.hidden = true; d.innerHTML = ''; v.onclick = d.onclick = document.onkeydown = null; cierraV = null; antes?.focus?.(); ok(r); }; cierraV = fin;
    d.onclick = e => { const b = e.target.closest('[data-r]'); if (b) fin(b.dataset.r); }; v.onclick = e => { if (e.target === v) fin(''); };
    document.onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); fin(''); } else if (e.key === 'Tab') { const F = [...d.querySelectorAll('button:not(:disabled),a,input')], i = F.indexOf(document.activeElement); if (F.length && (e.shiftKey ? i <= 0 : i === F.length - 1)) { e.preventDefault(); F.at(e.shiftKey ? -1 : 0).focus(); } } };
    listo?.(d, fin); (d.querySelector('.si') || d.querySelector('button'))?.focus();
  });
}
const aviso = (t, x) => ventana(`<h2>${esc(t)}</h2>${x.split('\n').map(p => `<p>${esc(p)}</p>`).join('')}<div class="pies"><button class="bt si" data-r="">Entendido</button></div>`);
// Las ventanas de Bureau abiertas a la vez se cuentan con cerrojos: valen aunque una esté dormida y no conteste.
const Ventanas = (() => {
  const yo = Math.random().toString(36).slice(2), canal = 'BroadcastChannel' in window ? new BroadcastChannel('bureau') : null, oyen = {};
  if (navigator.locks) navigator.locks.request('bureau:ventana:' + yo, () => new Promise(() => {}));
  if (canal) canal.onmessage = async e => { const { de, para, t, d } = e.data; if (para && para !== yo) return; const r = await oyen[t]?.(d, de); if (r !== undefined) canal.postMessage({ de: yo, para: de, t: 'resp:' + t, d: r }); };
  const otras = async () => navigator.locks ? (await navigator.locks.query()).held.filter(l => l.name.startsWith('bureau:ventana:')).map(l => l.name.slice(15)).filter(x => x !== yo) : [];
  // Pregunta a las demás; resuelve con {id: respuesta} de las que contesten a tiempo.
  const pregunta = async (t, d, ms = 6000) => { const F = await otras(), R = {}; if (!F.length) return { faltan: [], R }; await new Promise(ok => { const c = new BroadcastChannel('bureau'), fin = () => { c.close(); ok(); }; c.onmessage = e => { if (e.data.para === yo && e.data.t === 'resp:' + t) { R[e.data.de] = e.data.d; if (F.every(x => x in R)) fin(); } }; canal.postMessage({ de: yo, t, d }); setTimeout(fin, ms); }); return { faltan: F.filter(x => !(x in R)), R }; };
  return { oye: (t, f) => { oyen[t] = f; }, di: (t, d) => canal?.postMessage({ de: yo, t, d }), pregunta, otras };
})();
