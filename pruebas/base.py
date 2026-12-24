import traceback,http.server,threading,os,shutil,functools,subprocess,sys
from playwright.sync_api import sync_playwright
R=os.path.abspath(os.path.dirname(__file__)+'/..');W='/tmp/pb';U='http://localhost:8123/Bureau/'
class H(http.server.SimpleHTTPRequestHandler):
    lento=0
    def log_message(s,*a):pass
    def guess_type(s,p):return 'application/manifest+json' if p.endswith('.webmanifest') else super().guess_type(p)
    def end_headers(s):s.send_header('Cache-Control','max-age=600');super().end_headers()
class Srv:
    def __init__(s):s.v=None
    def sube(s):
        class T(http.server.ThreadingHTTPServer):allow_reuse_address=True;daemon_threads=True
        s.v=T(('localhost',8123),functools.partial(H,directory=W+'/web'));threading.Thread(target=s.v.serve_forever,daemon=True).start()
    def baja(s):s.v.shutdown();s.v.server_close();s.v=None
def publica(v,salida=W+'/web/Bureau'):
    r=subprocess.run([sys.executable,R+'/herramientas/montar.py',salida,v],capture_output=True,text=True);assert r.returncode==0,r.stdout+r.stderr
def limpia():shutil.rmtree(W,ignore_errors=True);os.makedirs(W+'/web')
def ctx(p,perfil='a',w=1280,h=800,tema='light',tacto=False,**k):
    c=p.chromium.launch_persistent_context(f'{W}/{perfil}',executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox'],viewport={'width':w,'height':h},color_scheme=tema,has_touch=tacto,locale='es-ES',timezone_id='Europe/Madrid',accept_downloads=True,**k)
    c.errores=[]
    def eng(g):
        g.on('pageerror',lambda e:c.errores.append('ERR '+str(e)[:200]+' '+str(e.stack)[:700]));g.on('console',lambda m:c.errores.append(m.type+' '+m.text[:300]) if m.type in('error','warning') else None)
    for g in c.pages:eng(g)
    c.on('page',eng);return c
def listo(g):g.wait_for_function("Instala.fase==='listo'",timeout=60000)
def abre(g,k):
    g.click(f'.pr[data-k={k}]' if g.is_visible('#portada') else f'#tira [data-k={k}]');return lista(g,k)
def lista(g,k):
    g.wait_for_function("k=>Programas.act===k&&Programas.listo(k)&&document.querySelector('#carga').hidden",arg=k,timeout=90000);return [f for f in g.frames if k+'.html' in f.url][0]
def casa(g):g.click('#tira .logo');g.wait_for_timeout(500)
def celdas(g):
    g.click('.pr[data-k=celdas]');g.wait_for_selector('#marcos iframe:not(.fuera)',timeout=60000);g.wait_for_function("document.querySelector('#carga').hidden",timeout=60000);return marco(g)
def marco(g):return [f for f in g.frames if 'celdas.html' in f.url][0]
N=[0,0]
def ok(t,c,x=''):
    N[0 if c else 1]+=1;print(('  bien  ' if c else '**MAL** ')+t,x if (x!='' and not c) else '',flush=True)
