// Lo único que Bureau sabe de Celdas por dentro. Si una versión nueva cambia estos nombres, se retoca aquí.
globalThis.BureauPuente = (() => {
  const espera = ms => new Promise(q => setTimeout(q, ms));
  const lee = (s, id) => new Promise((ok, no) => { const r = indexedDB.open('celdas', 1); r.onerror = () => no(r.error); r.onsuccess = () => { const db = r.result, q = db.transaction(s).objectStore(s).get(id); q.onsuccess = () => { ok(q.result); db.close(); }; q.onerror = () => { no(q.error); db.close(); }; }; });
  return {
    listo: () => !document.getElementById('arranque'),
    // Guarda y lo comprueba leyendo lo guardado. Devuelve '' si está a salvo, o el motivo.
    async guarda() {
      if (Rej.edi.on && !Rej.confirma()) return 'Hay una celda a medio escribir en Celdas. Termínala o pulsa Esc.';
      for (let i = 0; i < 5; i++) { await Archivo.guarda(); const l = Libro.l; if (!l.fecha) return ''; try { const f = await lee('f', l.id); if (f && f.fecha >= l.fecha && f.titulo === l.titulo) return ''; } catch (e) { console.warn('puente', e); } await espera(300); }
      return 'Celdas no ha podido guardar el libro abierto. Usa Archivo › Guardar como para ponerlo a salvo.';
    },
    actual: () => Libro.l.fecha ? Libro.l.id : null,
    async abre(id) { const m = await this.guarda(); if (m) return m; if (Libro.l.id === id) return ''; const t = await lee('l', id); if (typeof t !== 'string') return 'No se encuentra ese libro.'; Archivo.pon(Libro.deJSON(t), { id }); return ''; },
    async abreArchivo(f, man) { const m = await this.guarda(); if (m) return m; await Archivo.abre(new File([await f.arrayBuffer()], f.name, { type: f.type }), man); return ''; },
    tema(t) { const r = document.documentElement; if (t) r.dataset.theme = t; else delete r.dataset.theme; Rej.pinta(); },
    enfoca() { if (!document.querySelector('#velo:not([hidden])')) Rej.enfoca(); }
  };
})();
