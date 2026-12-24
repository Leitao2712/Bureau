# Instalación, sin conexión, guardado, recientes, ventanas y actualización.
from base import *
import json,re,time
E="(r,c,t)=>{Libro.hacer('x',()=>Libro.escribe(Libro.H(),r,c,t))}"
esc=lambda m,r,c,t:m.evaluate(f"([r,c,t])=>({E})(r,c,t)",[r,c,t])
val=lambda m,r,c:m.evaluate("([r,c])=>Libro.muestra(Libro.H(),r,c)",[r,c])
limpia();publica('0.1.0');s=Srv();s.sube()
with sync_playwright() as p:
    c=ctx(p);g=c.pages[0];t=time.time();g.goto(U);g.wait_for_selector('.pr');print('portada',round(time.time()-t,2),'s')
    listo(g);ok('se descarga entero',g.evaluate("Instala.enUso.archivos.length")>=9)
    ok('mirar Recientes no crea el almacén de Celdas',g.evaluate("indexedDB.databases().then(d=>!d.some(x=>x.name==='celdas'))"))
    ok('primera vez, sin huecos vacíos','Aquí aparecerán' in g.inner_text('#rec') and 'Aquí aparecerán' in g.inner_text('#hoy'))
    cd=c.new_cdp_session(g);er=cd.send('Page.getInstallabilityErrors')['installabilityErrors'];ok('Chrome lo considera instalable',not [x for x in er if x['errorId']!='in-incognito'],er)
    ma=cd.send('Page.getAppManifest');ok('manifiesto sin errores',not ma['errors'],ma['errors'])
    s.baja();g.reload();g.wait_for_selector('.pr');listo(g);ok('la portada abre con el servidor apagado',True)
    t=time.time();m=celdas(g);print('celdas',round(time.time()-t,2),'s')
    esc(m,0,0,'Hola ñandú');esc(m,1,0,'=SUMA(2;3)');ok('calcula',val(m,1,0)=='5',val(m,1,0))
    g.click('#tira .logo');g.wait_for_selector('#rec .re');ok('sale en Recientes','Libro1' in g.inner_text('#rec'),g.inner_text('#rec'))
    t=time.time();m=celdas(g);print('volver a celdas',round(time.time()-t,2),'s');ok('al volver, igual',val(m,0,0)=='Hola ñandú')
    m.focus('#ed');g.keyboard.type('a medias');g.click('#tira .logo');g.wait_for_timeout(700);r=g.evaluate("""()=>new Promise(o=>{const r=indexedDB.open('celdas');r.onsuccess=()=>{const q=r.result.transaction('l').objectStore('l').getAll();q.onsuccess=()=>{r.result.close();o(JSON.stringify(q.result))}}})""");ok('salir con una celda a medio escribir la guarda','a medias' in r)
    g.click('.pr[data-k=celdas]');g.wait_for_timeout(400);g.go_back();g.wait_for_timeout(300);ok('Atrás lleva a la portada',g.is_visible('#portada') and not g.is_visible('#programa'))
    # letras, diccionario, plantillas y PDF sin conexión
    m=celdas(g);ok('letras, sin conexión',m.evaluate("(async()=>{await Letras.usa('Lato');await document.fonts.ready;return [...document.fonts].some(f=>/Lato/.test(f.family)&&f.status==='loaded')})()"))
    ok('plantillas, sin conexión',m.evaluate("Object.keys(Plantillas.P).length")==57,m.evaluate("Object.keys(Plantillas.P).length"))
    ok('PDF, sin conexión',m.evaluate("(async()=>{const b=await Pagina.pdf([Libro.H()],()=>{});return b.size>800&&(await b.slice(0,5).text())==='%PDF-'})()"))
    c.close();c=ctx(p);g=c.pages[0];g.goto(U);g.wait_for_selector('#rec .re');ok('cerrar y abrir, sin conexión: el documento sigue','Libro1' in g.inner_text('#rec'))
    g.click('#rec .re');g.wait_for_selector('#marcos iframe:not(.fuera)');g.wait_for_function("document.querySelector('#carga').hidden");m=marco(g);ok('Recientes abre el suyo',val(m,0,0)=='a medias',val(m,0,0))
    # abrir un xlsx desde la portada (elegido con el selector de archivos sencillo)
    b=m.evaluate("(async()=>{const x=await Archivo.haz('xlsx');return Array.from(new Uint8Array(await new Response(x).arrayBuffer()))})()");open(W+'/Prueba.xlsx','wb').write(bytes(b))
    g.click('#tira .logo');g.evaluate("window.showOpenFilePicker=undefined")
    with g.expect_file_chooser() as f:g.click('#bAbrir')
    f.value.set_files(W+'/Prueba.xlsx');g.wait_for_selector('#programa:not([hidden])');g.wait_for_timeout(1500);m=marco(g);ok('abre un Excel desde la portada',m.evaluate("Libro.l.titulo")=='Prueba' and val(m,0,0)=='a medias',m.evaluate("Libro.l.titulo"))
    g.click('#tira .logo');g.wait_for_timeout(600);ok('los dos documentos siguen',g.locator('#rec .re').count()==2);g.fill('#q','PRUEB');g.wait_for_timeout(300);ok('buscar',g.locator('#rec .re').count()==1);g.fill('#q','')
    # dos ventanas
    s.sube();m=celdas(g);esc(m,5,0,'ventana uno');h=c.new_page();h.goto(U);h.wait_for_selector('.pr');h.click('.pr[data-k=celdas]');h.wait_for_selector('#dlg .si');ok('dos ventanas: avisa','otra ventana' in h.inner_text('#dlg'))
    h.click('#dlg .si');h.wait_for_function("document.querySelector('#carga').hidden&&document.querySelector('#marcos iframe:not(.fuera)')",timeout=30000);mh=marco(h);ok('la segunda recibe lo de la primera',val(mh,5,0)=='ventana uno',val(mh,5,0));g.wait_for_timeout(300);ok('la primera lo suelta',g.is_visible('#portada') and g.locator('iframe').count()==0)
    # actualización con las dos ventanas abiertas y cambios recién hechos
    publica('0.2.0');ok('no se actualiza sola',h.evaluate("fetch('index.html').then(r=>r.text()).then(t=>t.includes(\"VERSION = '0.1.0'\"))"))
    g.evaluate("Instala.busca(true)");g.wait_for_selector('#aviso [data-a=actualiza]');ok('avisa de la nueva','0.2.0' in g.inner_text('#aviso'))
    esc(mh,6,0,'justo antes');g.evaluate("window.__v=1");h.evaluate("window.__v=1");g.click('#aviso [data-a=actualiza]')
    for x in(g,h):x.wait_for_function("!window.__v&&typeof VERSION!=='undefined'&&VERSION==='0.2.0'",timeout=60000)
    ok('las dos ventanas pasan a la nueva',True);g.wait_for_timeout(1500);h.wait_for_timeout(500)
    if h.is_visible('#portada'):mh=celdas(h)
    else:h.wait_for_function("document.querySelector('#carga').hidden");mh=marco(h)
    ok('nada perdido al actualizar',val(mh,6,0)=='justo antes',val(mh,6,0))
    # publicación a medias: version.json nuevo y archivos viejos
    shutil.copytree(W+'/web/Bureau',W+'/v2');publica('0.3.0');shutil.copy(W+'/web/Bureau/version.json',W+'/vj');shutil.rmtree(W+'/web/Bureau');shutil.copytree(W+'/v2',W+'/web/Bureau');shutil.copy(W+'/vj',W+'/web/Bureau/version.json')
    g.evaluate("Instala.busca(true)");g.wait_for_selector('#aviso [data-a=actualiza]');g.click('#aviso [data-a=actualiza]');g.wait_for_function("Instala.fase==='falloNueva'",timeout=30000);ok('GitHub a medio publicar: no mezcla y lo dice','unos minutos' in g.inner_text('#aviso'),g.inner_text('#aviso'));g.reload();g.wait_for_selector('.pr');ok('sigue en la anterior',g.evaluate("VERSION")=='0.2.0')
    # corte de red a media actualización
    publica('0.3.0');g.wait_for_timeout(500);g.evaluate("Instala.busca(true)");g.wait_for_selector('#aviso [data-a=actualiza]');s.baja();g.click('#aviso [data-a=actualiza]');g.wait_for_function("Instala.fase==='falloNueva'",timeout=30000);ok('corte de red: lo dice','cortado' in g.inner_text('#aviso'));g.reload();g.wait_for_selector('.pr');ok('y sigue funcionando',g.evaluate("VERSION")=='0.2.0');s.sube()
    # una celda con fórmula errónea a medio escribir impide actualizar
    h.bring_to_front();mh=marco(h);mh.focus('#ed');h.keyboard.type('=SUMA(1;');mot=h.evaluate("Programas.guardaTodo()");print('   fórmula a medias →',repr(mot),mh.evaluate("Rej.edi.on"))
    pu=c.new_page();pu.goto(U+'celdas.html');pu.wait_for_url('**/#celdas',timeout=15000);ok('celdas.html suelto pasa por Bureau',True);pu.close()
    print('errores',set(c.errores))
    # cierre de golpe
    h.keyboard.press('Escape');h.wait_for_timeout(200)
    if h.locator('#dlg button').count() and h.is_visible('#velo'):h.keyboard.press('Escape')
    esc(mh,9,0,'antes del golpe');h.wait_for_timeout(2500);os.system("pkill -9 -f 'user-data-dir=/tmp/pb/a'");time.sleep(1)
    c=ctx(p);g=c.pages[0];s.baja();g.goto(U);g.wait_for_selector('#rec .re');m=celdas(g);ok('cierre de golpe: sigue ahí',val(m,9,0)=='antes del golpe',val(m,9,0));print('errores',set(c.errores));c.close()
print('BIEN',N[0],'MAL',N[1])
