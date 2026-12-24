# Monta Bureau: python3 herramientas/montar.py [carpeta de salida] [versión]
# Para cambiar un programa: sustituir su .html en programas/, subir app/version.txt y volver a montar.
import base64,glob,gzip,hashlib,html,io,json,os,re,shutil,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');P=lambda *a:os.path.join(R,*a)
rd=lambda *a:open(P(*a),encoding='utf-8').read()
S=sys.argv[1] if len(sys.argv)>1 else P('publicar');V=sys.argv[2] if len(sys.argv)>2 else rd('app','version.txt').strip()
shutil.rmtree(S,ignore_errors=True);os.makedirs(S)
def wr(n,t):open(os.path.join(S,n),'w',encoding='utf-8',newline='').write(t)
quita=lambda s:re.sub(r'\s+',' ',s).strip()
# --- iconos: cada SVG con sus propios id, para que no se mezclen los degradados en la misma página
def limpio(n,p):
    s=quita(rd('app',n));s=re.sub(r'id="([^"]+)"',lambda m:f'id="{p}-{m[1]}"',s);return re.sub(r'url\(#([^)]+)\)',lambda m:f'url(#{p}-{m[1]})',s)
NOM={'pliego':'Pliego','celdas':'Celdas','laminas':'Láminas','apuntes':'Apuntes','diario':'Diario'};VER=json.loads(rd('programas','versiones.json'));DES={'pliego':'Textos','celdas':'Hojas de cálculo','laminas':'Presentaciones','apuntes':'Notas','diario':'Agenda'}
LISTOS=[os.path.basename(f)[:-5] for f in sorted(glob.glob(P('programas','*.html')))]
SV={k:limpio(f'ic-{k}.svg','i'+k[:3]).replace('<svg ','<svg aria-hidden="true" ') for k in('pliego','celdas','laminas','apuntes','diario')}
b=limpio('icono.svg','lg');b=re.sub(r'<rect [^>]*/>','',b,count=1);SV['logo']=b.replace('viewBox="0 0 64 64"','viewBox="9 7.500 46 49.500" aria-hidden="true"')
# --- página principal, todo en un archivo
js='\n'.join(rd('app',f+'.js') for f in('nucleo','instala','programas','documentos','portada')).replace('%VERSION%',V).replace('%PROGRAMAS%',', '.join(f'{NOM[k]} {VER[k]}' for k in NOM)).replace('{/*SVG*/}',json.dumps(SV,ensure_ascii=False).replace('</','<\\/'))
D=dict(re.findall(r"(\w+): '(<[^']+)'",re.search(r'const DIB = \{(.*?)\};',js,re.S)[1]))
h=rd('app','index.html').replace('/*CSS*/',rd('app','estilo.css')).replace('<!--LOGO-->',SV['logo'].replace('lg-','lh-'))
h=re.sub(r'<!--IC:(\w+)-->',lambda m:f'<svg class="ic" viewBox="0 0 20 20" aria-hidden="true">{D[m[1]]}</svg>',h).replace('/*JS*/',js)
wr('index.html',h);wr('sw.js',rd('app','sw.js'));shutil.copy(P('app','icono.svg'),S)
for f in('icono-192.png','icono-512.png','icono-margen-512.png','icono-apple.png',*(f'icono-{k}.png' for k in NOM)):shutil.copy(P('app',f),S)
OX='application/vnd.openxmlformats-officedocument.';OD='application/vnd.oasis.opendocument.'
ACE={OX+'wordprocessingml.document':['.docx'],OX+'wordprocessingml.template':['.dotx'],OD+'text':['.odt'],OX+'spreadsheetml.sheet':['.xlsx'],OX+'spreadsheetml.template':['.xltx'],OD+'spreadsheet':['.ods'],'text/csv':['.csv'],OX+'presentationml.presentation':['.pptx'],OX+'presentationml.template':['.potx'],OX+'presentationml.slideshow':['.ppsx'],OD+'presentation':['.odp'],'text/calendar':['.ics'],'text/vcard':['.vcf'],'text/plain':['.txt']}
wr('manifest.webmanifest',json.dumps({'id':'./','name':'Bureau','short_name':'Bureau','description':'Textos, hojas de cálculo, presentaciones, notas y agenda, sin conexión.','lang':'es','dir':'ltr','start_url':'./','scope':'./','display':'standalone','background_color':'#5f0f28','theme_color':'#8f2243','categories':['productivity'],
 'icons':[{'src':'icono-192.png','sizes':'192x192','type':'image/png'},{'src':'icono-512.png','sizes':'512x512','type':'image/png'},{'src':'icono-margen-512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}],
 'shortcuts':[{'name':NOM[k],'description':DES[k],'url':f'./#{k}','icons':[{'src':f'icono-{k}.png','sizes':'192x192','type':'image/png'}]} for k in NOM],
 'launch_handler':{'client_mode':'focus-existing'},
 'file_handlers':[{'action':'./','accept':ACE}],
 'share_target':{'action':'./compartir','method':'POST','enctype':'multipart/form-data','params':{'files':[{'name':'archivos','accept':[*ACE,*sum(ACE.values(),[]),'application/pdf','.pdf','application/zip','.zip','text/html','.html','application/json','.json']}]}}},ensure_ascii=False,indent=1))
# --- programas: no se cambia su código; se añade noindex, el paso por la portada y el puente
# Lo que cambia de sitio al dejar de estar en claude.ai: (programa, qué, por qué)
CAMBIOS={'pliego':[(r"\{ const l = document\.createElement\('link'\); l\.rel = 'stylesheet'; l\.href = 'https://fonts\.googleapis\.com[^']*'; document\.head\.append\(l\);",'{')],'apuntes':[(r"https://claude\.ai/artifact/\w+",'https://claude.ai/')]}
for k in LISTOS:
    t=rd('programas',k+'.html');t,n=re.subn(r'<meta name="claude:search"[^>]*>\n?','',t);
    for q,z in CAMBIOS.get(k,[]):
        t,c=re.subn(q,z,t);assert c==1,(k,q,c)
    a='<meta charset="utf-8">';assert t.count(a)>=1
    i=t.index(a)+len(a);t=t[:i]+f'\n<meta name="robots" content="noindex, nofollow">\n<script>if(self===top&&/^http/.test(location.protocol))location.replace("./#{k}")</script>'+t[i:]
    j=t.rindex('</body>');t=t[:j]+'<script>\n'+rd('puentes',k+'.js')+'</script>\n'+t[j:];wr(k+'.html',t)
# --- licencias
from fontTools.ttLib import TTFont
fu={}
PL=set()
for f in sorted(glob.glob(P('letras','*'))):
    d=open(f,'rb').read();n=TTFont(io.BytesIO(gzip.decompress(d) if d[:2]==b'\x1f\x8b' else d))['name'];fu.setdefault(n.getDebugName(1),quita(n.getDebugName(0) or ''))
for x,(y,z) in {'Caladea':('Copyright (c) 2012 Huerta Tipografica','')}.items():
    if x in fu:fu[x]=y
e=html.escape;li=lambda a:'<ul>'+''.join(f'<li>{x}</li>' for x in a)+'</ul>'
of=[f'<b>{e(n)}</b>: {e(c)}' for n,c in fu.items() if n!='Special Elite'];pre=lambda t,f:f'<details><summary>{t}</summary><pre>{e(rd("licencias",f))}</pre></details>'
g=lambda n,v,l,c,u:f'<b>{n}</b> {v}, licencia {l}. {c}. <a href="{u}">Código</a>'
BIB=[g('jsPDF','4.2.1','MIT','Copyright (c) 2010-2025 James Hall, 2015-2025 yWorks GmbH y colaboradores','https://github.com/parallax/jsPDF'),g('JSZip','3.10.1','MIT','Copyright (c) 2009-2016 Stuart Knightley y colaboradores. Incluye pako, licencia MIT, Copyright (C) 2014-2017 Vitaly Puzrin y Andrei Tuputcyn','https://github.com/Stuk/jszip'),
 g('docx','','MIT','Copyright (c) 2016 Dolan Miu','https://github.com/dolanmiu/docx'),g('pdf-lib','1.17.1','MIT','Copyright (c) 2019 Andrew Dillon','https://github.com/Hopding/pdf-lib'),g('fontkit','(versión de pdf-lib)','MIT','Copyright (c) Devon Govett y colaboradores','https://github.com/Hopding/fontkit'),g('noble-ciphers y noble-hashes','','MIT','Copyright (c) 2022 Paul Miller','https://github.com/paulmillr/noble-ciphers'),
 g('PDF.js','3.11.174','Apache 2.0','Copyright Mozilla Foundation','https://github.com/mozilla/pdf.js'),g('MathJax','3.2.2','Apache 2.0','Copyright (c) 2009-2022 The MathJax Consortium','https://github.com/mathjax/MathJax-src'),g('Mammoth','1.8.0','BSD de 2 cláusulas','Copyright (c) 2013, Michael Williamson','https://github.com/mwilliamson/mammoth.js'),
 g('Hunspell','','MPL 1.1','Copyright (C) 2002-2022 Németh László y colaboradores','https://github.com/hunspell/hunspell')+'. Adaptado al navegador con <b>hunspell-asm</b>, licencia MIT, de OJ Kwon. <a href="https://github.com/kwonoj/hunspell-asm">Código</a>','Las formas predefinidas de Láminas siguen las definiciones de la norma ECMA-376.']
DIC=[g('Diccionario español','','MPL 1.1','RLA-ES, Copyright (C) Santiago Bosio y colaboradores','https://github.com/sbosio/rla-es'),g('Diccionario portugués','','MPL 1.1','Copyright (C) 2006-2012 José João de Almeida, Rui Vilela y Alberto Simões, Universidade do Minho','https://github.com/LibreOffice/dictionaries/tree/master/pt_PT'),
 g('Sinónimos en español','','LGPL 2.1','OpenThesaurus-es, de Marcelo Garrone','https://github.com/LibreOffice/dictionaries/tree/master/es'),g('Sinónimos en portugués','','GPL 2 o posterior','OpenThesaurus, Copyright (C) 2003-2006 Daniel Naber y colaboradores','https://github.com/LibreOffice/dictionaries/tree/master/pt_PT')]
wr('licencias.html',f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Licencias - Bureau</title><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>:root{{color-scheme:light dark}}body{{margin:0 auto;max-width:820px;padding:24px 20px 60px;background:light-dark(#f7f3f4,#17171a);color:light-dark(#241419,#f3eef0);font:16px/1.5 Arial,sans-serif;overflow-wrap:anywhere}}h2{{font-size:19px;margin:28px 0 6px}}pre{{white-space:pre-wrap;font-size:13px}}summary{{cursor:pointer;padding:10px 0;font-weight:700}}a{{color:light-dark(#8f2243,#e58ba6)}}</style></head><body>
<h1>Licencias</h1><p>Bureau usa piezas hechas por otras personas. Estos son sus autores y sus condiciones.</p>
<h2>Pliego</h2><p>Pliego incluye el editor <b>TinyMCE</b> 7.9.1, de Ephox Corporation (Tiny Technologies), con licencia GNU GPL 2 o posterior. Por eso Pliego se ofrece con esa misma licencia, y <a href="pliego-codigo.zip" download>aquí está su código completo</a> (hace falta conexión). Se entrega sin ninguna garantía.</p>
<h2>Bibliotecas</h2>{li(BIB)}
<h2>Diccionarios y sinónimos</h2>{li(DIC)}
<h2>Letras</h2><p>Con licencia SIL Open Font License 1.1. Son versiones reducidas a los caracteres de uso habitual.</p>{li(of)}<p>Con licencia Apache 2.0:</p>{li([f'<b>Special Elite</b>: {e(fu["Special Elite"])}'])}
<h2>Textos completos</h2>{pre('Licencia MIT','MIT.txt')}{pre('Licencia BSD de 2 cláusulas','BSD-2.txt')}{pre('GNU General Public License 2','GPL-2.txt')}{pre('GNU Lesser General Public License 2.1','LGPL-2.1.txt')}{pre('SIL Open Font License 1.1','OFL-1.1.txt')}{pre('Mozilla Public License 1.1','MPL-1.1.txt')}{pre('Apache License 2.0','Apache-2.0.txt')}
</body></html>''')
# --- código de Pliego (lo pide la licencia de TinyMCE). Se publica, pero no se descarga al instalar
import zipfile
with zipfile.ZipFile(os.path.join(S,'pliego-codigo.zip'),'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for d,_,F in sorted(os.walk(P('codigo-pliego'))):
        for f in sorted(F):
            q=os.path.join(d,f);i=zipfile.ZipInfo(os.path.relpath(q,P('codigo-pliego')),(2026,12,24,0,0,0));i.compress_type=zipfile.ZIP_DEFLATED;c=open(q,'rb').read();z.writestr(i,c)
            if re.search(rb'[Ll]eitao|/home/claude|claude\.ai/artifact',c):sys.exit('pliego-codigo: dato que no debe salir en '+f)
# --- lista de archivos con su huella: es lo que hace imposible mezclar versiones
A=[]
for n in sorted(os.listdir(S)):
    if n in('sw.js','version.json','pliego-codigo.zip'):continue
    d=open(os.path.join(S,n),'rb').read();A.append([n,len(d),hashlib.sha256(d).hexdigest()])
A.sort(key=lambda a:a[0]!='index.html');wr('version.json',json.dumps({'version':V,'archivos':A},indent=0))
# --- revisión: nada personal ni del proyecto
mal=[]
for n in os.listdir(S):
    p=os.path.join(S,n);d=open(p,'rb').read()
    if len(d)>=25e6:mal.append(f'{n}: pesa más de 25 MB')
    if n.endswith(('.html','.js','.json','.webmanifest','.svg')):
        t=d.decode('utf-8')
        for x in(r'claude\.ai/(artifact|code)',r'[Ll]eitao',r'/home/claude',r'/mnt/user',r'fonts\.googleapis'):
            for m in re.finditer(x,t):mal.append(f'{n}: {t[max(0,m.start()-30):m.end()+30]!r}')
        if n.endswith('.html') and 'noindex, nofollow' not in t:mal.append(n+': sin noindex')
print('Bureau',V,'·',len(os.listdir(S)),'archivos ·',round(sum(a[1] for a in A)/1e6,1),'MB');print('\n'.join(mal) or 'Revisión: limpio');sys.exit(bool(mal))
