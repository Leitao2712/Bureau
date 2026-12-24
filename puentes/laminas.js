// Lo único que Bureau sabe de Láminas por dentro.
globalThis.BureauPuente = (() => {
  const espera = ms => new Promise(q => setTimeout(q, ms));
  const lee = (s, id) => new Promise((ok, no) => { const r = indexedDB.open('laminas', 1); r.onerror = () => no(r.error); r.onsuccess = () => { const db = r.result, q = db.transaction(s).objectStore(s).get(id); q.onsuccess = () => { ok(q.result); db.close(); }; q.onerror = () => { no(q.error); db.close(); }; }; });
  return {
    listo: () => !document.getElementById('arranque'),
    async guarda() {
      if (Texto.S) Texto.acaba();
      for (let i = 0; i < 5; i++) { if (!Archivo.sucio) { await Archivo.guarda(); if (!Archivo.sucio) return ''; } const t0 = Date.now(); await Archivo.guarda(); const D = Archivo.D; try { const f = await lee('f', D.id); if (!Archivo.sucio && f && f.fecha >= t0 && f.titulo === D.titulo) return ''; } catch (e) { console.warn('puente', e); } Archivo.cambia(); await espera(300); }
      return 'Láminas no ha podido guardar la presentación abierta. Usa Archivo › Guardar como para ponerla a salvo.';
    },
    actual: () => Archivo.D.id,
    async abre(id) { if (Archivo.D.id === id) return ''; const m = await this.guarda(); if (m) return m; const [f, b] = [await lee('f', id), await lee('l', id)]; if (!f || !b) return 'No se encuentra esa presentación.'; await Archivo.carga(b, { id, titulo: f.titulo, dest: f.dest || (f.carpeta ? { t: 'mias', c: f.carpeta } : null) }); return ''; },
    async abreArchivo(f, man) { const m = await this.guarda(); if (m) return m; const g = new File([await f.arrayBuffer()], f.name, { type: f.type }); if (/\.zip$/i.test(f.name)) await Archivo.recupera(g); else await Archivo.abreF(g, man); return ''; },
    tema(t) { const r = document.documentElement; if (t) r.dataset.theme = t; else delete r.dataset.theme; Archivo.pref.set('tema', t); },
    enfoca() {}
  };
})();
