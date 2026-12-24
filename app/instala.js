// Descarga completa, uso sin conexión, versiones nuevas e instalación como app.
const Instala = (() => {
  const BASE = new URL('./', location).href, ESTADO = 'bureau-estado', PRE = 'bureau-v-', puede = 'serviceWorker' in navigator && 'caches' in window && !!crypto.subtle;
  let enUso = null, nueva = null, fase = '', hecho = 0, total = 1, error = '', invita = null, oyente = () => {};
  const pon = f => { fase = f; oyente(); }, hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const lee = async () => { if (!puede || !await caches.has(ESTADO)) return null; const r = await (await caches.open(ESTADO)).match(BASE + '_en-uso'); return r ? r.json() : null; };
  const completa = async v => { if (!v || !await caches.has(PRE + v.version)) return false; const c = await caches.open(PRE + v.version), K = new Set((await c.keys()).map(q => q.url)); return v.archivos.every(a => K.has(BASE + a[0])); };
  const apunta = async v => (await caches.open(ESTADO)).put(BASE + '_en-uso', new Response(JSON.stringify(v), { headers: { 'Content-Type': 'application/json' } }));
  async function publicada() { const r = await fetch(BASE + 'version.json?red=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('red'); const v = await r.json(); if (!v.version || !Array.isArray(v.archivos)) throw new Error('red'); return v; }
  async function baja(a, avanza) {
    const r = await fetch(BASE + a[0] + '?red=' + a[2].slice(0, 12), { cache: 'no-store' }); if (!r.ok) throw new Error(r.status === 404 ? 'mezcla' : 'red');
    const T = [], l = r.body.getReader(); let n = 0; for (;;) { const { done, value } = await l.read(); if (done) break; T.push(value); n += value.length; avanza(Math.min(n, a[1])); }
    const b = await new Blob(T).arrayBuffer(); if (b.byteLength !== a[1] || hex(await crypto.subtle.digest('SHA-256', b)) !== a[2]) throw new Error('mezcla'); return new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream', 'X-Huella': a[2] } });
  }
  // Baja una versión entera a su propia caja. Cada archivo se comprueba con su huella; lo ya bajado no se repite.
  async function descarga(v) {
    total = v.archivos.reduce((s, a) => s + a[1], 0); hecho = 0; error = ''; pon('bajando');
    const c = await caches.open(PRE + v.version), vieja = enUso && enUso.version !== v.version && await caches.has(PRE + enUso.version) ? await caches.open(PRE + enUso.version) : null; let antes = 0, t = 0;
    for (const a of v.archivos) {
      const ya = await c.match(BASE + a[0]);
      if (ya?.headers.get('X-Huella') !== a[2]) {
        const igual = enUso?.archivos.find(x => x[0] === a[0])?.[2] === a[2] && await vieja?.match(BASE + a[0]);
        await c.put(BASE + a[0], igual || await baja(a, n => { hecho = antes + n; if (Date.now() - t > 120) { t = Date.now(); oyente(); } }));
      }
      antes += a[1]; hecho = antes; oyente();
    }
    if (!await completa(v)) throw new Error('red');
  }
  const explica = e => { console.warn('descarga', e); if (e.name === 'QuotaExceededError' || /quota/i.test(e.message)) return `No hay sitio en el aparato. Hacen falta unos ${Math.ceil(total * 1.2 / 1e6)} MB libres. Tus documentos no se han tocado.`; if (e.message === 'mezcla') return 'GitHub todavía está publicando esta versión. Espera unos minutos y vuelve a intentarlo.'; return 'Se ha cortado la conexión. Lo que ya se ha descargado no se pierde.'; };
  async function primera() { try { const v = await publicada(); await navigator.storage?.persist?.().catch(() => {}); await descarga(v); await apunta(v); enUso = v; pon('listo'); if (v.version !== VERSION) { nueva = v; pon('reinicia'); } } catch (e) { error = explica(e); pon('fallo'); } }
  // Mira si hay versión nueva. No descarga nada hasta que se pide.
  async function busca(aMano) { if (!enUso || /bajando|poniendo/.test(fase)) return; try { const v = await publicada(); if (v.version !== enUso.version) { nueva = v; pon('nueva'); } else { nueva = null; pon('listo'); if (aMano) nota('Ya tienes la última versión.'); } } catch { if (aMano) nota('No se ha podido mirar. Comprueba la conexión.'); } }
  async function actualiza() {
    const v = nueva; if (!v) return;
    try { if (enUso?.version !== v.version) await descarga(v); } catch (e) { error = explica(e); return pon('falloNueva'); }
    pon('poniendo'); let m = await Programas.guardaTodo({ cerrar: 1 });
    if (!m) { const { faltan, R } = await Ventanas.pregunta('prepara'); if (faltan.length) m = 'Hay otra ventana de Bureau que no contesta. Ciérrala y vuelve a pulsar Actualizar.'; else m = Object.values(R).find(Boolean) || ''; }
    if (m) { error = m; return pon('falloNueva'); }
    await apunta(v); Ventanas.di('reinicia'); location.reload();
  }
  // ¿Esta ventana es de la versión en uso? Si otra ventana actualizó, hay que reiniciar antes de cargar nada más.
  const alDia = async () => { const v = await lee(); return !v || v.version === VERSION; };
  async function limpia() { if (!enUso || enUso.version !== VERSION || (await Ventanas.otras()).length) return; for (const k of await caches.keys()) if (k.startsWith(PRE) && k !== PRE + enUso.version) await caches.delete(k); }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); invita = e; oyente(); }); addEventListener('appinstalled', () => { invita = null; navigator.storage?.persist?.(); nota('Bureau está instalado. Ábrelo desde su icono.'); oyente(); });
  const app = () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
  const ap = () => { const u = navigator.userAgent, mac = /Mac/.test(u) && navigator.maxTouchPoints < 2; return { mac, safari: /Safari/.test(u) && !/Chrome|Chromium|CriOS|Edg/.test(u), tacto: navigator.maxTouchPoints > 0 }; };
  function guia() { const { mac, safari } = ap(); return app() ? '<p>Ya está instalado en este aparato: lo has abierto desde su icono.</p>' : mac && safari ? '<p><b>En el Mac te conviene abrir esta página con Chrome</b> e instalarlo desde ahí. Safari y Chrome guardan los documentos por separado: lo que hagas en uno no aparece en el otro.</p><p class="mut">Si aun así lo quieres en Safari: menú Archivo › Añadir al Dock.</p>' : mac ? '<ol><li>Mira al final de la barra de direcciones: hay un icono de una pantalla con una flecha.</li><li>Púlsalo y elige <b>Instalar</b>.</li></ol><p class="mut">Si no lo ves: menú ⋮ › Enviar, guardar y compartir › Instalar página como aplicación.</p>' : '<ol><li>Pulsa el menú <b>⋮</b> de Chrome, arriba a la derecha.</li><li>Elige <b>Añadir a pantalla de inicio</b> o <b>Instalar aplicación</b>.</li><li>Pulsa <b>Instalar</b>.</li></ol><p class="mut">Después ábrelo siempre desde su icono.</p>'; }
  async function instalar() { if (invita) { const i = invita; invita = null; await i.prompt(); const r = await i.userChoice; oyente(); if (r.outcome !== 'accepted') nota('Puedes instalarlo cuando quieras desde Ajustes.'); return; } await ventana(`<h2>Instalar Bureau</h2>${guia()}<div class="pies"><button class="bt si" data-r="">Entendido</button></div>`); }
  async function inicia(f) {
    oyente = f; if (!puede) return pon('no');
    Ventanas.oye('prepara', () => Programas.guardaTodo({ cerrar: 1 })); Ventanas.oye('reinicia', async () => { if (!await Programas.guardaTodo({ cerrar: 1 })) location.reload(); }); 
    try { await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); } catch (e) { console.warn('sw', e); }
    if (app()) navigator.storage?.persist?.().catch(() => {});
    enUso = await lee(); if (!await completa(enUso)) return primera();
    if (enUso.version !== VERSION) { nueva = enUso; return pon('reinicia'); }
    pon('listo'); limpia(); busca(); setInterval(busca, 3 * 3600e3); addEventListener('online', () => busca());
  }
  return { inicia, primera, busca, actualiza, instalar, guia, alDia, app, ap, get fase() { return fase; }, get pct() { return Math.min(100, Math.floor(hecho / total * 100)); }, get megas() { return [hecho / 1e6, total / 1e6]; }, get error() { return error; }, get nueva() { return nueva; }, get enUso() { return enUso; }, get invita() { return !!invita; } };
})();
