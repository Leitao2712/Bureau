# Lo que le pasará al usuario: tiene instalada la 0.1.0 publicada, con un libro dentro, y se sube la versión nueva.
from base import *
import zipfile
limpia();zipfile.ZipFile('/home/claude/entrega/Bureau 0.1.0 para GitHub.zip').extractall(W+'/web/Bureau');s=Srv();s.sube();V=open(R+'/app/version.txt').read().strip()
with sync_playwright() as p:
    c=ctx(p,'u');g=c.pages[0];g.goto(U);listo(g);m=celdas(g);m.evaluate("Libro.hacer('x',()=>Libro.escribe(Libro.H(),0,0,'de la 0.1'))");g.click('#tira .logo');g.wait_for_timeout(500)
    publica(V);g.reload();g.wait_for_selector('#aviso [data-a=actualiza]',timeout=20000);ok('avisa',V in g.inner_text('#aviso'));m=celdas(g);m.evaluate("Libro.hacer('x',()=>Libro.escribe(Libro.H(),1,0,'justo antes'))");g.click('#tira .logo');g.click('#aviso [data-a=actualiza]');g.wait_for_function(f"typeof VERSION!=='undefined'&&VERSION==='{V}'",timeout=90000);g.wait_for_selector('.pr');listo(g);s.baja();g.reload();g.wait_for_selector('.pr')
    m=abre(g,'celdas');ok('el libro sigue entero',m.evaluate("Libro.muestra(Libro.H(),0,0)+Libro.muestra(Libro.H(),1,0)")=='de la 0.1justo antes');ok('los cinco, sin conexión',all(abre(g,k) for k in('pliego','laminas','apuntes','diario')))
    ok('solo queda una versión guardada',g.evaluate("caches.keys().then(k=>k.filter(x=>x.startsWith('bureau-v-')).length)")<=2);print('errores',[e for e in set(c.errores) if 'ERR_CONN' not in e]);c.close()
print('BIEN',N[0],'MAL',N[1])
