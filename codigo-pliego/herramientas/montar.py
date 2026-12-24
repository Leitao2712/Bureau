import re,base64,glob,os,gzip,subprocess
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','');rd=lambda f:open(R+f,encoding='utf-8').read()
js=lambda t:re.sub(r'<(/script|!--|script)',lambda m:'\\x3C'+m[1],t,flags=re.I).replace('\ufffd','\\uFFFD')
b64=lambda b:base64.b64encode(b).decode()
h=rd('index.html');T='lib/tinymce/'
P=['lists','advlist','table','link','image','charmap','searchreplace','autolink']
mot=[T+'tinymce.min.js',T+'icons/default/icons.min.js',T+'themes/silver/theme.min.js',T+'models/dom/model.min.js']+[T+f'plugins/{p}/plugin.min.js' for p in P]+['es.js']
out='<!-- Incluye TinyMCE 7 (GPL 2+), docx.js (MIT), jsPDF (MIT), JSZip (MIT), Hunspell (LGPL/MPL), letras Carlito, Caladea, Liberation y las demás tipografías (OFL; Special Elite, Apache 2.0), y los diccionarios y sinónimos es y pt_PT de LibreOffice (GPL/LGPL/MPL) -->\n'+''.join(f'<script>{js(rd(f))}</script>\n' for f in mot)
for n,k in(('clara','oxide'),('oscura','oxide-dark')):
    c=rd(T+f'skins/ui/{k}/skin.min.css')+rd(T+f'skins/ui/{k}/content.inline.min.css'); assert '</' not in c
    out+=f'<script type="text/plain" id="piel-{n}">{c}</script>\n'
for l in('docx','jspdf','jszip','hunspell'):out+=f'<script type="text/plain" id="lib/{l}.js">{js(rd(f"lib/{l}.js"))}</script>\n'
for f in sorted(glob.glob(R+'fonts/*.ttf')):out+=f'<script type="text/plain" id="fonts/{os.path.basename(f)}">{b64(open(f,"rb").read())}</script>\n'
os.makedirs(R+'letras',exist_ok=True)
for f in sorted(glob.glob(R+'fonts/x/*.ttf')):
    n=os.path.basename(f)[:-4];g=gzip.compress(open(f,'rb').read(),9,mtime=0);open(R+'letras/'+n,'wb').write(g);out+=f'<script type="text/plain" id="letras/{n}">{b64(g)}</script>\n'
os.makedirs(R+'dic',exist_ok=True);os.makedirs(R+'tes',exist_ok=True)
for l in('es','pt'):
    for q in('dic','tes'):out+=f'<script type="text/plain" id="{q}/{l}">{b64(open(R+q+"/"+l,"rb").read())}</script>\n'
a='<script src="lib/tinymce/tinymce.min.js"></script>';assert a in h
h=h.replace(a,out)
if not os.path.exists(R+'icono.png'):subprocess.run(['google-chrome','--headless','--no-sandbox','--default-background-color=00000000','--screenshot='+R+'icono.png','--window-size=192,192','file://'+R+'icono.html'],capture_output=True)
if os.path.exists(R+'icono.png'):
    p=b64(open(R+'icono.png','rb').read());h=h.replace('<!--PNG-->',f'<link rel="icon" type="image/png" sizes="192x192" href="data:image/png;base64,{p}">\n<link rel="apple-touch-icon" href="data:image/png;base64,{p}">')
n=0
for f in re.findall(r'<script src="(\w+)\.js"></script>',h):
    t=f'<script src="{f}.js"></script>';h=h.replace(t,'\n<script>\n'+js(rd(f+'.js'))+'</script>');n+=1
open(R+'Pliego.html','w',encoding='utf-8').write(h);print(n,len(h.encode())/1e6)
