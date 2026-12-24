// Sirve Bureau desde el aparato. No decide nada: la versión en uso la apunta la página en la caja «bureau-estado».
// Así ninguna actualización entra sola y nunca se mezclan archivos de dos versiones.
'use strict';
const BASE = new URL('./', self.location).href, ESTADO = 'bureau-estado', PRE = 'bureau-v-';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const enUso = async () => { const r = await (await caches.open(ESTADO)).match(BASE + '_en-uso'); return r ? r.json() : null; };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(BASE) || u.searchParams.has('red')) return;
  let f = u.href.slice(BASE.length).replace(/[?#].*$/, '') || 'index.html';
  if (f === 'sw.js' || f === 'version.json') return;
  e.respondWith((async () => {
    const v = await enUso(); if (!v) return fetch(e.request);
    let a = v.archivos.find(x => x[0] === f);
    if (!a && e.request.mode === 'navigate') { f = 'index.html'; a = v.archivos.find(x => x[0] === f); }
    if (!a) return fetch(e.request);
    const c = await caches.open(PRE + v.version), r = await c.match(BASE + f); if (r) return r;
    // Falta una pieza en el aparato: se repone solo si es exactamente la de esta versión.
    try {
      const n = await fetch(BASE + f + '?red=' + a[2].slice(0, 12), { cache: 'no-store' }), b = await n.arrayBuffer();
      if (n.ok && hex(await crypto.subtle.digest('SHA-256', b)) === a[2]) { const h = { 'Content-Type': n.headers.get('Content-Type') || 'application/octet-stream' }; await c.put(BASE + f, new Response(b, { headers: h })).catch(() => {}); return new Response(b, { headers: h }); }
    } catch {}
    return new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>Bureau</title><p style="font:17px Arial;padding:24px">Falta una pieza de Bureau en este aparato. Conéctate a internet y vuelve a abrirlo. Tus documentos no se han tocado.</p>', { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  })());
});
