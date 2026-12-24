// Lo único que Bureau sabe de Apuntes por dentro.
globalThis.BureauPuente = (() => {
  const espera = ms => new Promise(q => setTimeout(q, ms));
  return {
    listo: () => !document.getElementById('arranque'),
    async guarda(o = {}) {
      if (o.cerrar && Voz.grabando) return 'Apuntes está grabando audio. Para la grabación y vuelve a intentarlo.'; Texto.recoge();
      for (let i = 0; i < 8; i++) { await Datos.vuelca(); if (Datos.sitio === 'navegador' && !Datos.ocupado && !Datos.fallo) return ''; await espera(250); }
      return 'Apuntes no ha podido guardar lo último. Usa Archivo › Guardar como para ponerlo a salvo.';
    },
    actual: () => Pag.id || null,
    async abre(id) { if (Pag.id === id) return ''; if (!Datos.visible(Datos.da(id))) return 'Esa página ya no está.'; await Pag.abre(id); return ''; },
    async abreArchivo(f, man) {
      const m = await this.guarda(); if (m) return m; const b = await f.arrayBuffer(), g = new File([b], f.name, { type: f.type });
      if (/\.pdf$/i.test(f.name)) { await Nav.nueva.p(); await Impreso.mete(g); return ''; }
      if (/\.html?$/i.test(f.name)) { const t = /id="dentro">([^<]+)</.exec(await g.text())?.[1]; if (!t) return 'Ese archivo de Apuntes no lleva cuadernos dentro.'; await Archivo.abre(new File([deB64(t.trim())], 'cuadernos.apuntes.zip')); return ''; }
      const z = await JSZip.loadAsync(await g.arrayBuffer()).catch(() => null); if (z?.file('copia.json')) await Copia.recupera(g); else await Archivo.abre(g, man); return '';
    },
    tema(t) { pref.set('aspecto', t || 'auto'); Cinta.tema(); }, enfoca() {}
  };
})();
