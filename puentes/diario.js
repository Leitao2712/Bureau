// Lo único que Bureau sabe de Diario por dentro.
globalThis.BureauPuente = (() => {
  const espera = ms => new Promise(q => setTimeout(q, ms));
  // De qué parte de la agenda sale cada cosa. Lo que Diario protege con contraseña no sale nunca en la portada, ni con el candado abierto.
  const parte = o => ({ evento: 'cal', cumple: o.ref?.c ? 'contactos' : 'fechas', cita: 'salud', recibo: o.ref?.v === 'casa' ? 'casa' : 'act', escolar: 'familia', doc: 'familia', viaje: 'viajes', celebr: 'fechas', proyecto: 'projects', casa: 'casa', act: 'act' })[o.k], libre = p => !Cif.protege(p);
  const saca = o => ({ d: o.d, t: o.t, h: o.hora, hf: o.horaF, c: o.color, k: o.k, hecho: !!o.hecho });
  return {
    listo: () => typeof S === 'object' && !!S && (!$('#bloqueo').hidden || !!$('#page').innerHTML),
    async guarda() { Alm.fija(); await Alm.espera(); for (let i = 0; i < 4 && Alm.malo; i++) { await espera(300); Alm.guarda(PARTES); await Alm.espera(); } return Alm.malo || !Alm.hay ? 'Diario no ha podido guardar. Usa Archivo › Guardar como para ponerlo a salvo.' : ''; },
    actual: () => null,
    async abre() { return ''; },
    hoy() {
      const h = todayISO(), vale = o => o.k in { evento: 1, cumple: 1, cita: 1, recibo: 1, escolar: 1, doc: 1, viaje: 1, celebr: 1, proyecto: 1, casa: 1, act: 1 } && libre(parte(o)), P = libre('inbox') ? objs(S.inbox).filter(x => !x.done && x.t) : [];
      return { hoy: ocurrencias(h, h, null).filter(vale).map(saca), luego: ocurrencias(masDias(h, 1), masDias(h, 60), null).filter(o => vale(o) && !o.hecho && o.d > h).slice(0, 3).map(saca), tareas: P.slice(0, 4).map(x => x.t), mas: Math.max(0, P.length - 4), cerrado: !!Cif.conf && !Cif.dek && Cif.todo };
    },
    busca(q) { return buscaTodo(q).filter(r => { const p = r.v === 'contactos' ? ['contactos'] : SECTIONS.find(s => s.k === r.v)?.d || []; return p.every(libre); }).slice(0, 12).map(r => ({ t: r.t, s: r.g })); },
    ve(que) { if (!$('#bloqueo').hidden || !que) return; closeModal(); if (que.q) abreBuscar(que.q); else if (que.tareas) { S.ui.sub.tareas = 'pendientes'; A.go({ dataset: { k: 'tareas' } }); } else if (que.d) { S.ui.dia = que.d; const i = MONTHS.findIndex(m => que.d.startsWith(m.key)); if (i >= 0) S.ui.month = i; verCal('dia'); } },
    async abreArchivo(f) {
      const m = await this.guarda(); if (m) return m; const g = new File([await f.arrayBuffer()], f.name, { type: f.type });
      if (/\.(vcf|csv)$/i.test(f.name)) { if (await exige('contactos')) await traeContactos(g); } else if (/\.ics$/i.test(f.name)) { if (await exige('calendario')) await traeEventos(g); } else if (await Candado.abre()) {
        // Diario 1.0 no sabe volver a abrir su propio .html con datos dentro (coge la marca equivocada): se le dan ya sacados.
        let t = await leeTexto(g); const q = /^\s*</.test(t) && /<script type="application\/json" id="datos">([\s\S]*?)<\/script>/.exec(t)?.[1].trim(); if (q) t = q; await Guardar.abreTexto(t, g.name);
      }
      return '';
    },
    tema(t) { Pref.set('tema', t); if (!t) delete document.documentElement.dataset.theme; if (!cerradoTodo()) render(); else applyTheme(); }, enfoca() {}
  };
})();
