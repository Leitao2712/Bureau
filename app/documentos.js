// Los documentos de todos los programas, leídos de su almacén sin cargar los programas: lista, último uso y texto para buscar.
const Docs = (() => {
  // Si el almacén no existe todavía, no lo crea: crearlo vacío estropearía el programa.
  const abreDB = n => new Promise(ok => { let r; try { r = indexedDB.open(n); } catch { return ok(null); } r.onupgradeneeded = () => r.transaction.abort(); r.onerror = r.onblocked = () => ok(null); r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); }; });
  // Recorre un almacén de uno en uno, para no tener todos los documentos en memoria a la vez.
  const recorre = (db, s, f) => new Promise(ok => { try { const q = db.transaction(s).objectStore(s).openCursor(); q.onsuccess = () => { const c = q.result; if (!c) return ok(); f(c.value, c.key); c.continue(); }; q.onerror = () => ok(); } catch { ok(); } });
  const uno = (db, s, k) => new Promise(ok => { try { const q = db.transaction(s).objectStore(s).get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); } catch { ok(null); } });
  const con = async (n, f) => { const db = await abreDB(n); if (!db) return []; try { return await f(db); } catch (e) { console.warn('docs', n, e); return []; } finally { db.close(); } };
  const texto = h => h.replace(/<!--.*?-->|<(style|script)[\s\S]*?<\/\1>|data:[^"')]+/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const FI = {
    pliego: () => con('pliego', async db => { const A = []; await recorre(db, 'docs', d => { if (!d.plantilla) A.push({ id: d.id, t: d.titulo, f: d.fecha, c: d.cfg?.dest?.t === 'mis' ? d.cfg.dest.c : '' }); }); return A; }),
    celdas: () => con('celdas', async db => { const A = []; await recorre(db, 'f', d => { if (!d.plantilla) A.push({ id: d.id, t: d.titulo, f: d.fecha, c: d.carpeta }); }); return A; }),
    laminas: () => con('laminas', async db => { const A = []; await recorre(db, 'f', d => { if (!d.plantilla) A.push({ id: d.id, t: d.titulo, f: d.fecha, c: d.carpeta }); }); return A; }),
    // En Apuntes, cada página. Las de una sección con contraseña no salen, ni siquiera su nombre.
    apuntes: () => con('apuntes', async db => { const F = new Map(); await recorre(db, 'm', f => F.set(f.id, f)); const vive = f => f && !f.fin && !(f.borr && f.borr >= (f.mod || 0)), A = []; for (const f of F.values()) { if (f.t !== 'p' || !f.mod) continue; let x = f, ok = true, c = ''; for (let i = 0; i < 30; i++) { if (!vive(x) || x.cif) { ok = false; break; } if (x.t === 'c') { c = x.n; break; } x = F.get(x.pa); } if (ok && !/^\u0192/.test(f.n || '')) A.push({ id: f.id, t: f.n || 'Página sin título', f: f.mod, c }); } return A; }) };
  const usos = () => Pref.get('usos', {});
  function usa(k, id) { const U = usos(); U[k + ':' + id] = Date.now(); Pref.set('usos', Object.fromEntries(Object.entries(U).sort((a, b) => b[1] - a[1]).slice(0, 80))); }
  async function lista() { const U = usos(), A = await Promise.all(Object.keys(FI).map(async k => (await FI[k]()).map(d => ({ ...d, k, f: d.f || 0, u: Math.max(d.f || 0, U[k + ':' + d.id] || 0) })))); return A.flat().sort((a, b) => b.u - a.u); }
  /* ---------- texto para buscar: se prepara la primera vez que se busca y solo se rehace lo que cambia ---------- */
  const T = new Map();
  async function textos(L, avisa) {
    const F = L.filter(d => T.get(d.k + ':' + d.id)?.f !== d.f), DB = {}; let n = 0;
    for (const d of F) {
      const db = DB[d.k] ??= await abreDB(d.k); if (!db) continue; let t = '';
      try {
        if (d.k === 'pliego') t = texto((await uno(db, 'docs', d.id))?.html || ''); else if (d.k === 'apuntes') t = await uno(db, 't', d.id) || '';
        else if (d.k === 'celdas') t = [...String(await uno(db, 'l', d.id) || '').matchAll(/"v":"((?:[^"\\]|\\.)*)"/g)].map(m => { try { return JSON.parse(`"${m[1]}"`); } catch { return ''; } }).join(' ');
        else { const b = await uno(db, 'l', d.id); if (b) { const z = Zip.abre(b); for (const x of z.keys()) if (/^ppt\/(slides|notesSlides)\/[^/]+\.xml$/.test(x)) t += ' ' + [...(await z.lee(x)).matchAll(/<a:p>[\s\S]*?<\/a:p>/g)].map(m => [...m[0].matchAll(/<a:t>([^<]*)/g)].map(q => q[1]).join('')).join(' '); t = texto(t); } }
      } catch (e) { console.warn('buscar', d.k, e); }
      T.set(d.k + ':' + d.id, { f: d.f, t: nor(t) }); if (++n % 12 === 0) { avisa?.(); await espera(0); }
    }
    for (const k in DB) DB[k]?.close();
  }
  const dentro = d => T.get(d.k + ':' + d.id)?.t || '';
  return { lista, usa, textos, dentro, hay: async n => { const db = await abreDB(n); db?.close(); return !!db; } };
})();
// Lector de ZIP pequeño: lo justo para saber qué lleva un archivo sin cargar nada más.
const Zip = {
  abre(b) {
    const u = b instanceof Uint8Array ? b : new Uint8Array(b), v = new DataView(u.buffer, u.byteOffset, u.byteLength), M = new Map(), td = new TextDecoder(); let i = u.length - 22; while (i >= 0 && v.getUint32(i, true) !== 0x06054b50) i--; if (i < 0) throw new Error('zip');
    let p = v.getUint32(i + 16, true); for (let n = v.getUint16(i + 10, true); n--;) { if (v.getUint32(p, true) !== 0x02014b50) throw new Error('zip'); const a = v.getUint16(p + 28, true), c = v.getUint16(p + 30, true), d = v.getUint16(p + 32, true); M.set(td.decode(u.subarray(p + 46, p + 46 + a)), { m: v.getUint16(p + 10, true), t: v.getUint32(p + 20, true), o: v.getUint32(p + 42, true) }); p += 46 + a + c + d; }
    return { keys: () => M.keys(), has: k => M.has(k), async lee(k) { const e = M.get(k), s = e.o + 30 + v.getUint16(e.o + 26, true) + v.getUint16(e.o + 28, true), d = u.subarray(s, s + e.t); return td.decode(e.m ? await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer() : d); } };
  }
};
// Decide qué programa abre un archivo, mirando dentro cuando el nombre no basta. Vale también para lo que llega compartido.
const Recibe = (() => {
  async function programa(f) {
    const n = f.name;
    if (/\.zip$/i.test(n)) { let z; try { z = Zip.abre(await f.arrayBuffer()); } catch { throw new Error('El archivo está dañado o no es un ZIP.'); } if (z.has('apuntes.json')) return 'apuntes'; if (z.has('copia.json')) { const p = nor(String(JSON.parse(await z.lee('copia.json')).programa || '')); if (Programas.de(p)) return p; } throw new Error('Este ZIP no es un cuaderno de Apuntes ni una copia de los cinco programas.'); }
    if (/\.html?$/i.test(n)) { const t = await f.text(); if (/<script type="application\/json" id="datos">\s*\{/.test(t)) return 'diario'; if (/id="dentro">[^<\s]/.test(t)) return 'apuntes'; return 'pliego'; }
    if (/\.csv$/i.test(n) && /(given name|first name|e-mail 1|phone 1|nombre.*tel[eé]fono)/i.test((await f.slice(0, 3000).text()).split('\n')[0])) return await ventana(`<h2>«${esc(n)}» parece una lista de contactos</h2><p>¿Dónde quieres abrirla?</p><div class="pies"><button class="bt" data-r="">Cancelar</button><button class="bt" data-r="celdas">En Celdas, como tabla</button><button class="bt si" data-r="diario">En Diario, como contactos</button></div>`);
    const p = PROGS.find(x => x.ext.test(n)); if (p) return p.k; throw new Error('Bureau abre textos, hojas de cálculo, presentaciones, PDF, cuadernos, agendas, contactos (.vcf), calendarios (.ics) y sus copias.');
  }
  async function abre(f, man) { let k; try { k = await programa(f); } catch (e) { return aviso(`No se puede abrir «${f.name}»`, e.message); } if (k) return Programas.abre(k, { f, man }); }
  // Lo compartido desde otra app lo deja sw.js en una caja; se recoge, se borra de ahí y se abre.
  async function mira() { history.replaceState(null, '', location.pathname); if (!('caches' in window) || !await caches.has('bureau-recibido')) return; const c = await caches.open('bureau-recibido'), F = []; for (const q of await c.keys()) { const r = await c.match(q); F.push(new File([await r.arrayBuffer()], decodeURIComponent(r.headers.get('X-Nombre')), { type: r.headers.get('Content-Type') })); } await caches.delete('bureau-recibido'); if (!F.length) return; if (F.length > 1) nota(`Has compartido ${F.length} archivos. Se abre el primero.`); return abre(F[0]); }
  return { abre, mira, programa };
})();
