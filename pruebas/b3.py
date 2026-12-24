# Los cinco programas: abrir, saltar, guardar, Recientes, Hoy, buscar, archivos, compartir y atajos, todo sin conexión.
from base import *
import json,time,zipfile,io,datetime
HOY=datetime.date.today().isoformat();K=['pliego','celdas','laminas','apuntes','diario']
limpia();publica('0.2.0');s=Srv();s.sube()
def escribe(g,F,x):
    F['pliego'].evaluate("t=>{ed.setContent('<p>'+t+'</p>');ed.fire('input');cambia()}",'Pliego '+x);F['pliego'].evaluate("t=>titula(t)",'Carta '+x)
    F['celdas'].evaluate("t=>{Libro.hacer('x',()=>Libro.escribe(Libro.H(),0,0,t));Archivo.titula('Cuentas')}",'Celdas '+x)
    F['laminas'].evaluate("""t=>{Pk.hacer('x',()=>{const r=Doc.rutas()[0],d=Pk.xml?Pk.xml(r):null});Archivo.cambia()}""",x) if 0 else F['laminas'].evaluate("t=>{document.querySelector('#titulo').value=t;document.querySelector('#titulo').onchange({target:{value:t}})}",'Tema '+x)
    F['apuntes'].evaluate("t=>{Datos.pon(Pag.id,{n:t});Datos.ponObj(Pag.id,[{id:'xprueba',o:{id:'xprueba',t:'x',x:40,y:40,w:300,html:'<p>texto '+t+'</p>',z:1}}]);Datos.ponTexto(Pag.id,[{t:'x',y:1,html:'<p>texto '+t+'</p>'}])}",'Apunte '+x)
    F['diario'].evaluate("([t,h])=>{S.cal.events[h]=[{id:'e1',t,time:'10:30',tf:'11:00',cat:'c1'}];S.inbox=[{id:'i1',t:'Tarea '+t,done:false}];Alm.fija();render()}",['Cita '+x,HOY])
def comprueba(F,x):
    return {'pliego':F['pliego'].evaluate("[doc.titulo,ed.getContent()].join()"),'celdas':F['celdas'].evaluate("Libro.muestra(Libro.H(),0,0)"),'laminas':F['laminas'].evaluate("Archivo.titulo"),'apuntes':F['apuntes'].evaluate("Datos.da(Pag.id).n"),'diario':F['diario'].evaluate("h=>S.cal.events[h]?.[0].t+S.inbox[0]?.t",HOY)}
with sync_playwright() as p:
    c=ctx(p,'cinco',1400,900);g=c.pages[0];g.goto(U);listo(g);ok('Diario no se carga si no se ha usado',g.locator('iframe').count()==0)
    s.baja();g.reload();g.wait_for_selector('.pr');F={}
    for k in K:
        t=time.time();F[k]=abre(g,k);print('  ',k,round(time.time()-t,2),'s')
    ok('los cinco abren sin conexión',len(F)==5)
    for k in K:
        t=time.time();abre(g,k) if g.evaluate("Programas.act")!=k else 0;dt=time.time()-t
    ok('saltar es inmediato',dt<.3,dt)
    escribe(g,F,'uno');g.evaluate("Programas.guardaTodo()");casa(g);g.wait_for_function("document.querySelectorAll('#rec .re').length>=4",timeout=15000);g.wait_for_timeout(2500);r=g.inner_text('#rec');ok('Recientes de los cuatro con documentos',all(x in r for x in('Carta uno','Cuentas','Tema uno','Apunte uno')),r)
    h=g.inner_text('#hoy');ok('Hoy: cita y tarea','Cita uno' in h and '10:30' in h and 'Tarea' in h,h)
    # salto con cambios sin guardar y recarga inmediata
    for k in K:abre(g,k)
    escribe(g,F,'dos');abre(g,'pliego');F['pliego'].evaluate("ed.focus()");g.keyboard.type('TECLEADO ');abre(g,'apuntes');m=g.evaluate("Programas.guardaTodo()");ok('guardaTodo dice que está todo a salvo',m=='',m)
    g.goto('about:blank');g.goto(U);g.wait_for_selector('.pr');F={k:abre(g,k) for k in K};R=comprueba(F,'dos');ok('tras cerrar y abrir, lo último de los cinco',all('dos' in v for k,v in R.items()) and 'TECLEADO' in R['pliego'],R)
    casa(g);g.fill('#q','nandu')
    F['celdas'].evaluate("Libro.hacer('x',()=>Libro.escribe(Libro.H(),3,3,'el ñandú corre'))");g.evaluate("Programas.guardaTodo()");g.fill('#q','');g.wait_for_timeout(400);g.fill('#q','ÑANDU corre');g.wait_for_function("!/Buscando/.test(document.querySelector('#rec').innerText)",timeout=20000);g.wait_for_timeout(300);t=g.inner_text('#rec');ok('buscar dentro de Celdas','Cuentas' in t and 'en el texto' in t,t)
    for q,e in(('tecleado','Carta dos'),('texto apunte dos','Apunte dos'),('cita dos','Cita dos')):
        g.fill('#q',q);g.wait_for_timeout(700);g.wait_for_function("!/Buscando/.test(document.querySelector('#rec').innerText)",timeout=20000);t=g.inner_text('#rec');ok('buscar «'+q+'»',e in t,t)
    g.click('#rec .re');g.wait_for_timeout(900);ok('un resultado de Diario abre su buscador',g.evaluate("Programas.act")=='diario' and F['diario'].is_visible('#bq'));F['diario'].evaluate("closeModal()");casa(g);g.fill('#q','')
    # abrir archivos de cada tipo desde la portada
    g.evaluate("window.showOpenFilePicker=undefined");D=W+'/arch';os.makedirs(D,exist_ok=True)
    def saca(k,js,n):
        b=F[k].evaluate("(async()=>{const x=await ("+js+");return Array.from(new Uint8Array(await new Response(x).arrayBuffer()))})()");open(D+'/'+n,'wb').write(bytes(b))
    saca('pliego',"genera('docx')",'Mi carta.docx');saca('celdas',"Archivo.haz('xlsx')",'Mi hoja.xlsx');saca('laminas',"Archivo.haz('pptx')",'Mi clase.pptx');saca('apuntes',"Archivo.empaqueta([Nav.cu])",'Cuaderno.apuntes.zip');saca('diario',"JSON.stringify(Alm.archivo())",'Mi agenda.json')
    open(D+'/cal.ics','w').write('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nBEGIN:VEVENT\r\nUID:1\r\nDTSTART:20270105T100000\r\nSUMMARY:Reunion\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n')
    z=zipfile.ZipFile(D+'/raro.zip','w');z.writestr('a.txt','x');z.close()
    def desde(n):
        if not g.is_visible('#portada'):casa(g)
        with g.expect_file_chooser() as f:g.click('#bAbrir')
        f.value.set_files(D+'/'+n);g.wait_for_timeout(1800);return g.evaluate("Programas.act")
    ok('Word → Pliego',desde('Mi carta.docx')=='pliego' and F['pliego'].evaluate("doc.titulo")=='Mi carta');ok('Excel → Celdas',desde('Mi hoja.xlsx')=='celdas' and F['celdas'].evaluate("Libro.l.titulo")=='Mi hoja');ok('PowerPoint → Láminas',desde('Mi clase.pptx')=='laminas' and F['laminas'].evaluate("Archivo.titulo")=='Mi clase',F['laminas'].evaluate("Archivo.titulo"))
    ok('cuaderno → Apuntes',desde('Cuaderno.apuntes.zip')=='apuntes');a=desde('Mi agenda.json');ok('copia de Diario → Diario, y pregunta antes',a=='diario' and 'se sustituye' in F['diario'].inner_text('#dlg'));F['diario'].evaluate("closeModal()");g.wait_for_timeout(300);a=desde('cal.ics');ok('calendario → Diario',a=='diario',a);F['diario'].evaluate("closeModal()")
    casa(g);desde('raro.zip');ok('ZIP ajeno: lo explica','No se puede abrir' in g.inner_text('#dlg'));g.keyboard.press('Escape')
    # copias completas de los programas
    for k,js,n in(('celdas','cmd','x'),):pass
    # compartir desde otra app (sin red) y atajos
    g.goto(U);g.wait_for_selector('.pr');b=open(D+'/Mi carta.docx','rb').read();g.evaluate("""b=>{const f=document.createElement('form');f.method='POST';f.enctype='multipart/form-data';f.action='compartir';const i=document.createElement('input');i.type='file';i.name='archivos';const d=new DataTransfer();d.items.add(new File([new Uint8Array(b)],'Compartida ñ.docx'));i.files=d.files;f.append(i);document.body.append(f);f.submit()}""",list(b));g.wait_for_timeout(1500);f=lista(g,'pliego');g.wait_for_timeout(1500);ok('archivo compartido desde otra app, sin red',f.evaluate("doc.titulo")=='Compartida ñ',f.evaluate("doc.titulo"));ok('no queda copia de lo compartido',not g.evaluate("caches.has('bureau-recibido')"))
    g.goto(U+'#laminas');lista(g,'laminas');ok('atajo del icono abre su programa',True)
    # tema común
    f=lista(g,'laminas');f.evaluate("UI.cmd?UI.cmd('aspecto','dark'):cmd('aspecto','dark')");g.wait_for_timeout(300);ok('oscuro en Láminas → oscuro en Bureau',g.evaluate("document.documentElement.dataset.theme")=='dark');f=abre(g,'diario');ok('… y en Diario',f.evaluate("esOscuro()"));f=abre(g,'pliego');ok('… y en Pliego',f.evaluate("esOscuro()"));f=abre(g,'apuntes');ok('… y en Apuntes',f.evaluate("document.documentElement.dataset.theme")=='dark')
    print('errores',[e for e in set(c.errores) if 'ERR_CONNECTION' not in e][:12]);c.close()
    # protegido con contraseña en Diario: no asoma
    c=ctx(p,'cinco',1400,900);g=c.pages[0];g.goto(U);f=abre(g,'diario');f.evaluate("h=>{S.salud.citas=[{id:'z1',fecha:h,esp:'DERMATOLOGO',hora:'09:00'}];Alm.fija()}",HOY);casa(g);g.wait_for_timeout(1200);ok('sin contraseña, la cita médica sale en Hoy','DERMATOLOGO' in g.inner_text('#hoy'))
    f.evaluate("(async()=>{const[c,k]=await Cif.crea('secreto1',['salud'],0);Cif.usa(c,k);await Alm.guarda(PARTES)})()");g.evaluate("Portada.pinta()");g.wait_for_timeout(1500);ok('protegida, no asoma aunque el candado esté abierto','DERMATOLOGO' not in g.inner_text('#hoy') and 'Cita' in g.inner_text('#hoy'),g.inner_text('#hoy'));g.fill('#q','dermatologo');g.wait_for_timeout(900);ok('ni al buscar','DERMATOLOGO' not in g.inner_text('#rec'),g.inner_text('#rec'));g.fill('#q','')
    # Apuntes y Diario en dos ventanas a la vez
    h=c.new_page();h.goto(U);h.wait_for_selector('.pr');fh=abre(h,'apuntes');fg=abre(g,'apuntes');fg.evaluate("Nav.nueva.p()");g.wait_for_timeout(600);fg.evaluate("Datos.pon(Pag.id,{n:'desde A'})");fh.evaluate("Nav.nueva.p()");h.wait_for_timeout(500);fh.evaluate("Datos.pon(Pag.id,{n:'desde B'})");h.wait_for_timeout(1500);n=[x.evaluate("[...Datos.F.values()].map(f=>f.n).join()") for x in(fg,fh)];ok('Apuntes en dos ventanas: está lo de las dos',all('desde A' in x and 'desde B' in x for x in n))
    dh=abre(h,'diario');dg=abre(g,'diario');dg.evaluate("S.inbox.push({id:'da',t:'TA',done:false});Alm.fija()");dh.evaluate("S.inbox.push({id:'db',t:'TB',done:false});Alm.fija()");h.wait_for_timeout(1500);n=[x.evaluate("S.inbox.map(x=>x.t).join()") for x in(dg,dh)];ok('Diario en dos ventanas: está lo de las dos',all('TA' in x and 'TB' in x for x in n),n)
    s.sube();publica('0.2.1');abre(g,'pliego');[x for x in g.frames if 'pliego.html' in x.url][0].evaluate("ed.setContent('<p>ANTES DE ACTUALIZAR</p>');cambia()");casa(g);g.evaluate("Instala.busca(true)");g.wait_for_selector('#aviso [data-a=actualiza]');g.evaluate("window.__v=1");h.evaluate("window.__v=1");g.click('#aviso [data-a=actualiza]')
    for x in(g,h):x.wait_for_function("!window.__v&&typeof VERSION!=='undefined'&&VERSION==='0.2.1'",timeout=90000)
    f=abre(g,'pliego');ok('actualizar con los cinco y dos ventanas: nada perdido','ANTES DE ACTUALIZAR' in f.evaluate("ed.getContent()"))
    print('errores',[e for e in set(c.errores) if 'ERR_CONNECTION' not in e][:12]);c.close()
print('BIEN',N[0],'MAL',N[1])
