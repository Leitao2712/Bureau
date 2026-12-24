// Lo único que Bureau sabe de Pliego por dentro.
globalThis.BureauPuente = (() => {
  const espera = ms => new Promise(q => setTimeout(q, ms)), copia = async f => new File([await f.arrayBuffer()], f.name, { type: f.type });
  return {
    listo: () => !!window.pliego && !document.getElementById('arranque'),
    async guarda() {
      for (let i = 0; i < 6; i++) { await guarda(); if (!sucio) { if (!doc.fecha) return ''; try { const d = await Local.lee(doc.id); if (d && d.fecha >= doc.fecha) return ''; } catch (e) { console.warn('puente', e); } sucio = true; } await espera(250); }
      return 'Pliego no ha podido guardar el documento abierto. Usa Archivo › Guardar como para ponerlo a salvo.';
    },
    actual: () => doc.fecha ? doc.id : null,
    async abre(id) { if (doc.id === id) return ''; const m = await this.guarda(); if (m) return m; const t = await Local.lee(id); if (!t) return 'No se encuentra ese documento.'; pon({ ...t, mod: false }); ls.set('actual', foto()); ls.set('act', id); Local.traeMan(id); return ''; },
    async abreArchivo(f, man) { const m = await this.guarda(); if (m) return m; const g = await copia(f); if (/\.zip$/i.test(f.name)) await Copia.recupera(g); else { saltaAviso = true; await abre(g, man); } return ''; },
    tema: t => aspecto(t), enfoca() { if (!document.querySelector('dialog[open]')) ed.focus(); }
  };
})();
