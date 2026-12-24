from base import *
import datetime
HOY=datetime.date.today().isoformat();limpia();publica(open(R+'/app/version.txt').read().strip());s=Srv();s.sube();os.makedirs('/tmp/fotos',exist_ok=True);K=['pliego','celdas','laminas','apuntes','diario']
MA=(datetime.date.today()+datetime.timedelta(days=3)).isoformat()
with sync_playwright() as p:
    for n,w,h,t,ta in(('t-oscuro',1973,1089,'dark',True),('t-claro',1973,1089,'light',True),('movil',390,844,'dark',True),('mac',1280,760,'light',False)):
        c=ctx(p,'f-'+n,w,h,t,ta);g=c.pages[0];g.goto(U);listo(g)
        if n=='mac':g.screenshot(path='/tmp/fotos/vacia.png')
        F={k:abre(g,k) for k in K}
        F['pliego'].evaluate("(async()=>{for(const q of ['0.0','3.0']){const x=Plantillas.da(q);pon({id:nuevoId(),titulo:x.titulo,cfg:{...BASE,...x.cfg},html:x.html});cambia();await guarda()}})()");F['celdas'].evaluate("(async()=>{Archivo.pon(Plantillas.da(Object.keys(Plantillas.P)[4],true),{nuevo:1});await Archivo.guarda()})()");F['laminas'].evaluate("(async()=>{const q=Object.keys(Plantillas.P)[0];await Plantillas.crea(q,true);Archivo.muestra({titulo:Plantillas.P[q].n,nuevo:1});await Archivo.guarda()})()")
        F['apuntes'].evaluate("Datos.pon(Pag.id,{n:'Reunión de departamento'});Datos.ponObj(Pag.id,[{id:'x1',o:{id:'x1',t:'x',x:60,y:60,w:400,html:'<p>Orden del día</p>',z:1}}])")
        F['diario'].evaluate("([h,m])=>{S.cal.events[h]=[{id:'a',t:'Claustro',time:'10:30',tf:'11:30',cat:'c2'},{id:'b',t:'Comida con la familia',time:'14:30',cat:'c3'}];S.cal.events[m]=[{id:'c',t:'Tutoría',time:'09:00',cat:'c2'}];S.contactos.list.push(newContact({nombre:'Ana',apellidos:'Ruiz',cumple:{d:String(+h.slice(8)),m:String(+h.slice(5,7)),a:'1990'}}));S.inbox=[{id:'t1',t:'Corregir exámenes',done:false},{id:'t2',t:'Comprar pilas',done:false}];Alm.fija();render()}",[HOY,MA]);g.wait_for_timeout(1200)
        for k in K:abre(g,k);g.wait_for_timeout(350);g.screenshot(path=f'/tmp/fotos/{n}-{k}.png')
        casa(g);g.wait_for_timeout(1300);g.screenshot(path=f'/tmp/fotos/{n}.png',full_page=False)
        ok(n+' sin desbordar',g.evaluate("$('#portada').scrollWidth<=innerWidth&&document.documentElement.scrollWidth<=innerWidth"));z=g.evaluate("[...document.querySelectorAll('#portada button,#tira button')].filter(b=>b.offsetParent&&(b.offsetHeight<40||b.offsetWidth<40)).map(b=>[b.id||b.className,b.offsetWidth,b.offsetHeight])");ok(n+' botones cómodos',not z,z)
        if n=='mac':g.fill('#q','comida');g.wait_for_timeout(1500);g.screenshot(path='/tmp/fotos/buscar.png')
        c.close()
