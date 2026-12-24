# Instalación cortada, pieza perdida, poco espacio, tema y capturas.
from base import *
import time
limpia();publica('0.1.0');s=Srv();s.sube();os.makedirs('/tmp/fotos',exist_ok=True)
with sync_playwright() as p:
    c=ctx(p,'x');g=c.pages[0];c.route('**/celdas.html*',lambda r:r.abort());g.goto(U);g.wait_for_function("Instala.fase==='fallo'",timeout=30000);ok('primera descarga cortada: lo dice','no se ha descargado entero' in g.inner_text('#aviso'));g.screenshot(path='/tmp/fotos/corte.png')
    ped=[];g.on('request',lambda r:ped.append(r.url));c.unroute('**/celdas.html*');g.click('#aviso [data-a=primera]');listo(g);ok('al reintentar solo baja lo que faltaba',not any('index.html' in u for u in ped) and any('celdas.html' in u for u in ped),ped)
    g.evaluate("(async()=>{const n=(await caches.keys()).find(k=>k.startsWith('bureau-v-'));const c=await caches.open(n);await c.delete(Instala.enUso.archivos.length?new URL('celdas.html',location).href:'')})()")
    m=celdas(g);ok('falta una pieza: la repone',m.evaluate("Libro.l.titulo")=='Libro1')
    g.click('#tira .logo');g.click('#bTema');ok('tema oscuro en Bureau y en Celdas',g.evaluate("document.documentElement.dataset.theme")=='dark' and m.evaluate("document.documentElement.dataset.theme")=='dark');g.reload();listo(g);m=celdas(g);ok('el tema se conserva en los dos',m.evaluate("document.documentElement.dataset.theme")=='dark' and g.evaluate("document.documentElement.dataset.theme")=='dark')
    # poco espacio al actualizar
    publica('0.2.0');cd=c.new_cdp_session(g);us=g.evaluate("navigator.storage.estimate().then(e=>e.usage)");cd.send('Storage.overrideQuotaForOrigin',{'origin':'http://localhost:8123','quotaSize':us+2000000})
    # se obliga a bajar Celdas de nuevo para que no quepa
    d=open(W+'/web/Bureau/celdas.html','a');d.write('<!-- x -->\n');d.close();import json,hashlib;vj=W+'/web/Bureau/version.json';v=json.load(open(vj));b=open(W+'/web/Bureau/celdas.html','rb').read();[a.__setitem__(slice(1,3),[len(b),hashlib.sha256(b).hexdigest()]) for a in v['archivos'] if a[0]=='celdas.html'];json.dump(v,open(vj,'w'))
    m.evaluate("Libro.hacer('x',()=>Libro.escribe(Libro.H(),0,0,'sin sitio'))");g.click('#tira .logo');g.evaluate("Instala.busca(true)");g.wait_for_selector('#aviso [data-a=actualiza]');g.screenshot(path='/tmp/fotos/nueva.png');g.click('#aviso [data-a=actualiza]');g.wait_for_function("Instala.fase==='falloNueva'",timeout=40000);ok('sin sitio: lo dice y no cambia nada','No hay sitio' in g.inner_text('#aviso'),g.inner_text('#aviso'))
    cd.send('Storage.overrideQuotaForOrigin',{'origin':'http://localhost:8123'});g.reload();listo2=g.wait_for_selector('.pr');m=celdas(g);ok('sigue la versión y el documento',g.evaluate("VERSION")=='0.1.0' and m.evaluate("Libro.muestra(Libro.H(),0,0)")=='sin sitio')
    print('errores',[e for e in set(c.errores) if 'ERR' in e[:4]]);c.close();publica('0.1.0')
    for n,w,h,t,ta in(('tablet-oscuro',1973,1089,'dark',True),('tablet-claro',1973,1089,'light',True),('mac',1280,760,'light',False),('movil',390,844,'dark',True),('movil-claro',390,844,'light',True)):
        c=ctx(p,'f-'+n,w,h,t,ta);g=c.pages[0];g.goto(U);g.wait_for_selector('.pr')
        if n=='mac':g.wait_for_timeout(60);g.screenshot(path='/tmp/fotos/vacia.png')
        listo(g);m=celdas(g);m.evaluate("(async()=>{for(const k of Object.keys(Plantillas.P).slice(0,5)){Archivo.pon(Plantillas.da(k,true),{nuevo:1});await Archivo.guarda();await new Promise(r=>setTimeout(r,30))}})()");g.wait_for_timeout(800);g.screenshot(path=f'/tmp/fotos/{n}-celdas.png');g.click('#tira .logo');g.wait_for_timeout(500);g.screenshot(path=f'/tmp/fotos/{n}.png')
        ok(n+' sin desbordar',g.evaluate("document.documentElement.scrollWidth<=innerWidth&&$('#portada').scrollWidth<=innerWidth"));z=g.evaluate("[...document.querySelectorAll('#portada button')].filter(b=>b.offsetParent&&(b.offsetHeight<42||b.offsetWidth<42)).map(b=>b.id||b.className)");ok(n+' botones cómodos',not z,z)
        if n in('mac','movil'):g.click('#bAj');g.wait_for_timeout(300);g.screenshot(path=f'/tmp/fotos/{n}-ajustes.png')
        c.close()
print('BIEN',N[0],'MAL',N[1])
