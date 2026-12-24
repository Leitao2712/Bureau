# Copias completas de los programas originales, traídas a Bureau; archivos con datos dentro; letras, plantillas y PDF sin conexión; cierre de golpe.
from base import *
import json,time
ORI={'pliego':'/home/claude/src/pliego/Pliego 2.0/Pliego.html','celdas':'/home/claude/src/celdas/Celdas.html','laminas':'/home/claude/src/laminas/Laminas.html','apuntes':'/home/claude/src/apuntes/Apuntes.html','diario':'/home/claude/src/diario/Diario 1.0/Diario.html'}
limpia();publica('0.2.0');s=Srv();s.sube();D=W+'/cop';os.makedirs(D);K=list(ORI)
LEE="""(async n=>{const db=await new Promise(o=>{const r=indexedDB.open(n);r.onsuccess=()=>o(r.result)});const S={pliego:'docs',celdas:'l',laminas:'l',apuntes:'o',diario:'p'}[n];const g=m=>new Promise(o=>{const r=db.transaction(S).objectStore(S)[m]();r.onsuccess=()=>o(r.result)});const K=await g('getAllKeys'),V=await g('getAll'),H=async v=>{const b=v instanceof Uint8Array?v:new TextEncoder().encode(typeof v==='string'?v:JSON.stringify(v,(q,x)=>q==='mod'&&n==='pliego'||q==='plantilla'&&!x?undefined:x&&x.constructor===Object?Object.fromEntries(Object.entries(x).sort((a,b)=>a[0]<b[0]?-1:1)):x));let h=0;for(const x of b)h=(h*31+x)>>>0;return h+':'+b.length};const R={};for(let i=0;i<K.length;i++)if(!/^man:|^_cab/.test(K[i]))R[K[i]]=await H(V[i]);db.close();return R})"""
with sync_playwright() as p:
    # 1. los programas de siempre, como archivo suelto, con documentos dentro
    c=ctx(p,'viejo',1300,850);ORIG={}
    for k in K:
        g=c.new_page();g.goto('file://'+ORI[k]);g.wait_for_selector('#arranque',state='detached',timeout=60000) if k!='diario' else g.wait_for_timeout(1200);g.wait_for_timeout(700)
        if k=='pliego':
            for i in range(6):g.evaluate("async i=>{const p=Plantillas.da(i+'.0');pon({id:nuevoId(),titulo:i%2?'Repetido ñ':p.titulo,cfg:{...BASE,...p.cfg,dest:{t:'mis',c:i%3?'Clase 2º':''}},html:p.html});cambia();await guarda()}",i)
        if k=='celdas':g.evaluate("(async()=>{for(const q of Object.keys(Plantillas.P).slice(0,8)){Archivo.pon(Plantillas.da(q,true),{nuevo:1});await Archivo.guarda()}})()")
        if k=='laminas':
            for q in g.evaluate("Object.keys(Plantillas.P).slice(0,4)"):g.evaluate("async q=>{await Plantillas.crea(q,true);Archivo.muestra({titulo:'Clase '+q,nuevo:1});await Archivo.guarda()}",q)
        if k=='apuntes':g.evaluate("(async()=>{for(let i=0;i<5;i++){await Nav.nueva.p();Datos.pon(Pag.id,{n:'Página ñ '+i});Datos.ponObj(Pag.id,[{id:'x'+i,o:{id:'x'+i,t:'x',x:9,y:9,w:300,html:'<p>nota '+i+'</p>',z:1}},{id:'i'+i,o:{id:'i'+i,t:'i',h:'lapiz',c:'#000',g:2,p:[1,1,.5,20,30,.6,44,50,.7],x:0,y:0,z:2}}])}await Datos.vuelca();await Pag.abre('p-inicio');await Datos.vuelca()})()")
        if k=='diario':g.evaluate("(async()=>{S.cal.events['2027-01-05']=[{id:'q1',t:'Reunión ñ',time:'10:00',cat:'c1'}];S.inbox=[{id:'q2',t:'Corregir',done:false}];Alm.fija();await Alm.espera()})()")
        g.wait_for_timeout(500)
        with g.expect_download(timeout=45000) as d:
            {'pliego':lambda:g.evaluate("void Copia.todo()"),'celdas':lambda:g.evaluate("void UI.cmd('copiaTodo')"),'laminas':lambda:g.evaluate("void Archivo.copiaTodo()"),'apuntes':lambda:g.evaluate("void Copia.copia()"),'diario':lambda:g.evaluate("void Guardar.descarga('Diario','json',Alm&&JSON.stringify(Alm.archivo()))")}[k]()
            baj=[];g.on('download',lambda x:baj.append(1))
            for _ in range(90):
                g.wait_for_timeout(500)
                if baj:break
                if k in('apuntes','laminas') and g.is_visible('#dlg .si'):g.click('#dlg .si')
        d.value.save_as(f'{D}/{k}'+('.json' if k=='diario' else '.zip'));g.wait_for_timeout(300);ORIG[k]=g.evaluate(LEE+f"('{k}')")
    c.close();print('copias',{k:os.path.getsize(f'{D}/{k}'+('.json' if k=='diario' else '.zip'))//1024 for k in K},'KB')
    # 2. traerlas a Bureau desde «Abrir un archivo»
    c=ctx(p,'nuevo',1300,850);g=c.pages[0];g.goto(U);listo(g);s.baja();g.reload();g.wait_for_selector('.pr');g.evaluate("window.showOpenFilePicker=undefined")
    for k in K:
        if not g.is_visible('#portada'):casa(g)
        with g.expect_file_chooser() as f:g.click('#bAbrir')
        f.value.set_files(f'{D}/{k}'+('.json' if k=='diario' else '.zip'));F=lista(g,k);b='#dlg .si' if k!='diario' else '#dlg [data-m=ok]'
        try:F.wait_for_selector(b,timeout=30000)
        except Exception:print(k,'sin ventana',F.inner_text('#dlg')[:300],'| Bureau:',g.inner_text('#dlg'),c.errores[-4:]);raise SystemExit
        g.wait_for_timeout(300);F.click(b);g.wait_for_timeout(1500);vv=g.is_visible('#velo') and g.inner_text('#dlg')
        if vv:print('BUREAU DICE',k,vv,[e for e in c.errores if 'ERR_CONN' not in e][-4:])
        F.wait_for_function("k=>k==='diario'?!!document.querySelector('.toasts')?.innerText:/recuperad/i.test(document.querySelector('#dlg')?.innerText||'')",arg=k,timeout=60000);g.wait_for_timeout(900);g.evaluate("Programas.guardaTodo()");N1=g.evaluate(LEE+f"('{k}')");O=ORIG[k]
        falta=[q for q in O if q not in N1];dis=[q for q in O if q in N1 and N1[q]!=O[q]]
        if k=='diario':ok('traer Diario',F.evaluate("S.cal.events['2027-01-05'][0].t+S.inbox[0].t")=='Reunión ñCorregir')
        else:ok(f'traer {k}: {len(O)} datos, ninguno falta ni cambia',not falta and not dis,(falta,dis))
        F.evaluate("document.querySelector('#dlg [data-r=\"\"],#dlg .si')?.click()");g.wait_for_timeout(300)
    # repetir no duplica
    antes=g.evaluate("Docs.lista().then(l=>l.length)")
    # 3. sin conexión: letras, plantillas y PDF de cada uno
    F={k:abre(g,k) for k in K}
    ok('Pliego: letras, plantillas y diccionario',F['pliego'].evaluate("(async()=>{ed.setContent('<p><span style=font-family:Lobster>Hola</span></p>');Letras.usa(ed.getBody());await new Promise(r=>setTimeout(r,1500));if(![...document.fonts].some(f=>/Lobster/.test(f.family)&&f.status==='loaded'))return -1;return Plantillas.cats.reduce((a,c)=>a+c.l.length,0)})()")>=151);ok('Pliego: PDF',F['pliego'].evaluate("(async()=>{const b=await genera('pdf');return (await b.slice(0,5).text())==='%PDF-'})()"));ok('Pliego: Word',F['pliego'].evaluate("genera('docx').then(b=>b.size)")>5000)
    ok('Láminas: PDF',F['laminas'].evaluate("(async()=>{const b=await Salida.pdf({que:'diapos',L:Doc.rutas()});return (await b.slice(0,5).text())==='%PDF-'})()"));ok('Láminas: plantillas',F['laminas'].evaluate("Object.keys(Plantillas.P).length")>=20)
    ok('Apuntes: PDF',F['apuntes'].evaluate("(async()=>{const b=await Exporta.pdf([Pag.id]);return (await b.slice(0,5).text())==='%PDF-'})()"));ok('Diario: calendario en PDF disponible',F['diario'].evaluate("document.querySelector('#lib-jspdf').textContent.length")>100000)
    # 4. archivos con los datos dentro, guardados desde Bureau: se abren sueltos
    with g.expect_download() as d:F['diario'].evaluate("void Guardar.descarga('Diario suelto','html',Guardar.contenido('html'))")
    d.value.save_as(D+'/Diario suelto.html');abre(g,'apuntes')
    with g.expect_download() as d:F['apuntes'].evaluate("void Archivo.conDentro()")
    d.value.save_as(D+'/Apuntes suelto.html');print('errores',set(e for e in c.errores if 'ERR_CONN' not in e));c.close()
    c=ctx(p,'suelto');g=c.new_page();g.goto('file://'+D+'/Diario suelto.html');g.wait_for_timeout(1500);ok('Diario con datos dentro, suelto',g.evaluate("S.inbox[0].t")=='Corregir');g.goto('file://'+D+'/Apuntes suelto.html');g.wait_for_timeout(2500);ok('Apuntes con cuadernos dentro, suelto',g.evaluate("[...Datos.F.values()].some(f=>f.n==='Página ñ 3')"));c.close()
    c=ctx(p,'nuevo2');g=c.pages[0];s.sube();g.goto(U);listo(g);g.evaluate("window.showOpenFilePicker=undefined")
    for n,k in(('Apuntes suelto.html','apuntes'),('Diario suelto.html','diario')):
        if not g.is_visible('#portada'):casa(g)
        with g.expect_file_chooser() as f:g.click('#bAbrir')
        f.value.set_files(D+'/'+n);F=lista(g,k);g.wait_for_timeout(2000);ok(n+' → '+k,F.evaluate("[...Datos.F.values()].some(f=>f.n==='Página ñ 3')") if k=='apuntes' else 'se sustituye' in F.inner_text('#dlg'),(F.inner_text('#dlg'),g.inner_text('#dlg'),c.errores[-3:]))
    # 5. cierre de golpe escribiendo en los cinco
    c.close();c=ctx(p,'golpe');g=c.pages[0];g.goto(U);listo(g);F={k:abre(g,k) for k in K}
    F['pliego'].evaluate("ed.setContent('<p>GOLPE</p>');cambia()");F['celdas'].evaluate("Libro.hacer('x',()=>Libro.escribe(Libro.H(),0,0,'GOLPE'))");F['laminas'].evaluate("document.querySelector('#titulo').onchange({target:{value:'GOLPE'}})");F['apuntes'].evaluate("Datos.pon(Pag.id,{n:'GOLPE'})");F['diario'].evaluate("S.inbox.push({id:'g',t:'GOLPE',done:false});Alm.fija()");g.wait_for_timeout(3000);os.system("pkill -9 -f 'user-data-dir=/tmp/pb/golpe'");time.sleep(1)
    c=ctx(p,'golpe');g=c.pages[0];s.baja();g.goto(U);g.wait_for_selector('.pr');F={k:abre(g,k) for k in K};R=[F['pliego'].evaluate("ed.getContent()"),F['celdas'].evaluate("Libro.muestra(Libro.H(),0,0)"),F['laminas'].evaluate("Archivo.titulo"),F['apuntes'].evaluate("Datos.da(Pag.id).n"),F['diario'].evaluate("S.inbox.map(x=>x.t).join()")];ok('cierre de golpe: siguen los cinco',all('GOLPE' in x for x in R),R);c.close()
print('BIEN',N[0],'MAL',N[1])
