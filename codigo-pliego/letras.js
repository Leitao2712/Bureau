// Letras adicionales: viajan comprimidas y se despliegan solo cuando un documento las usa o al abrir la lista.
const Letras = (() => {
  // [nombre visible, archivo, grupo, estilos (r n c x = normal, negrita, cursiva, ambas), genérica, nombre interno si es otro]
  const G = ['Las de siempre', 'Escolares y de lectura fácil', 'Modernas', 'Clásicas', 'A mano', 'Para títulos'];
  const L = [['Georgia', 'Gelasio', 0, 'rncx', 'serif', 'Gelasio'], ['Comic Sans MS', 'ComicRelief', 0, 'rn', 'cursive', 'Comic Relief'],
    ['Playwrite ES', 'PlaywriteES', 1, 'r', 'cursive', 0, 1], ['Playwrite PT', 'PlaywritePT', 1, 'r', 'cursive', 0, 1], ['Andika', 'Andika', 1, 'rncx', 'sans-serif'], ['Atkinson Hyperlegible', 'AtkinsonHyperlegible', 1, 'rncx', 'sans-serif'], ['Lexend', 'Lexend', 1, 'rn', 'sans-serif'],
    ...['Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Raleway', 'Nunito', 'Source Sans 3', 'Jost'].map(n => [n, n.replace(/ /g, ''), 2, 'rncx', 'sans-serif']),
    ...['EB Garamond', 'Libre Baskerville', 'Lora', 'Playfair Display'].map(n => [n, n.replace(/ /g, ''), 3, 'rncx', 'serif']), ['Special Elite', 'SpecialElite', 3, 'r', 'monospace'],
    ['Patrick Hand', 'PatrickHand', 4, 'r', 'cursive'], ['Caveat', 'Caveat', 4, 'rn', 'cursive'], ['Indie Flower', 'IndieFlower', 4, 'r', 'cursive'], ['Dancing Script', 'DancingScript', 4, 'rn', 'cursive'], ['Pacifico', 'Pacifico', 4, 'r', 'cursive'],
    ['Oswald', 'Oswald', 5, 'rn', 'sans-serif'], ['Bebas Neue', 'BebasNeue', 5, 'r', 'sans-serif'], ['Anton', 'Anton', 5, 'r', 'sans-serif'], ['Lobster', 'Lobster', 5, 'r', 'cursive'], ['Abril Fatface', 'AbrilFatface', 5, 'r', 'serif']
  ].map(([n, a, g, e, f, o, dib]) => ({ n, a, g, e, f, o, dib, css: [n, o].filter(Boolean).map(x => /[ \d]/.test(x) ? `'${x}'` : x).join(',') + ',' + f }));
  const D = { Calibri: 'Calibri,Carlito,sans-serif', Cambria: 'Cambria,Caladea,serif', Arial: 'Arial,Arimo,sans-serif', 'Times New Roman': "'Times New Roman',Tinos,serif", 'Courier New': "'Courier New',Cousine,monospace" };
  // letras de Word que no son libres: la más parecida de las que hay
  const SIM = { garamond: 'EB Garamond', 'century gothic': 'Jost', futura: 'Jost', 'segoe ui': 'Open Sans', tahoma: 'Open Sans', verdana: 'Open Sans', 'open sans': 'Open Sans', baskerville: 'Libre Baskerville', 'baskerville old face': 'Libre Baskerville', impact: 'Anton', 'segoe print': 'Patrick Hand', 'ink free': 'Patrick Hand', 'bradley hand itc': 'Patrick Hand', 'segoe script': 'Dancing Script', 'brush script mt': 'Dancing Script', 'lucida handwriting': 'Dancing Script', 'source sans pro': 'Source Sans 3', 'nunito sans': 'Nunito', 'playwrite españa': 'Playwrite ES', 'comic relief': 'Comic Sans MS', gelasio: 'Georgia', opendyslexic: 'Lexend' };
  const por = new Map(L.map(x => [x.n.toLowerCase(), x])), EST = { r: ['Regular', '400', 'normal'], n: ['Bold', '700', 'normal'], c: ['Italic', '400', 'italic'], x: ['BoldItalic', '700', 'italic'] }, bytes = {}, hechas = {};
  const de = n => { n = (n || '').toLowerCase(); return por.get(n) || por.get((SIM[n] || '').toLowerCase()); };
  const carga = (x, e) => { const id = `${x.a}-${EST[e][0]}`; return hechas[id] ||= (async () => { const b = await Idioma.abreGz('letras/' + id); bytes[id] = b; await Promise.all([x.n, x.o].filter(Boolean).map(async n => { const f = new FontFace(n, b, { weight: EST[e][1], style: EST[e][2] }); await f.load(); document.fonts.add(f); })); return true; })().catch(err => { delete hechas[id]; console.error(err); return false; }); };
  const vistas = new Set(); let pend = Promise.resolve();
  return {
    L, G, D, de, EST,
    lista: Object.fromEntries([...Object.entries(D), ...L.map(x => [x.n, x.css])]),
    css(n) { const x = de(n); return !x ? null : x.n.toLowerCase() === n.toLowerCase() ? x.css : `'${n}',${x.css}`; },
    carga(n) { const x = de(n); if (!x) return Promise.resolve(); return Promise.all([...x.e].map(e => carga(x, e))); },
    muestra: x => carga(x, 'r'),
    usa(raiz, base) { // mira qué letras hacen falta y vuelve a repartir las páginas cuando llegan
      const s = new Set([base]); for (const e of raiz.querySelectorAll('[style*="font-family"]')) s.add(Modelo.fuente(e.style.fontFamily));
      const f = [...s].filter(n => !vistas.has(n) && (vistas.add(n), de(n))); if (f.length) { const p = Promise.all(f.map(n => this.carga(n))); pend = Promise.all([pend, p]); p.then(() => repagina()); } },
    async espera() { let p; do { p = pend; await p; } while (p !== pend); await document.fonts.ready; },
    b64(f) { const b = bytes[f.replace('.ttf', '')]; if (!b) return; let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); },
    // las que conviene llevar dentro del archivo, porque el otro ordenador no las tendrá
    async incluye(nombres) { const r = []; for (const x of new Set([...nombres].map(de).filter(Boolean))) { if (!x.g || ![...nombres].includes(x.n)) continue; await this.carga(x.n); r.push({ n: x.n, l: [...x.e].filter(e => bytes[`${x.a}-${EST[e][0]}`]).map(e => ({ e, b: bytes[`${x.a}-${EST[e][0]}`], f: `${x.a}-${EST[e][0]}.ttf` })) }); } return r; }
  };
})();
const LETRAS = Letras.lista;
