# Saca los PNG del icono (hace falta Playwright). El de margen llena el cuadro y deja el dibujo dentro de la zona segura de Android.
import os,re
from playwright.sync_api import sync_playwright
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','app','');s=open(A+'icono.svg').read()
i=s.index('<rect');r=re.search(r'<rect [^>]*/>',s)[0];lleno=r.replace(' rx="15"','')
dentro=lambda k:s.replace(r,lleno+f'<g transform="translate({32*(1-k)} {32*(1-k)}) scale({k})">').replace('</svg>','</g></svg>')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n,t,x in(('icono-192',192,s),('icono-512',512,s),('icono-margen-512',512,dentro(.74)),('icono-apple',180,dentro(.88)),*((f'icono-{k}',192,open(A+f'ic-{k}.svg').read()) for k in('pliego','celdas','laminas','apuntes','diario'))):
        g=b.new_page(viewport={'width':t,'height':t});g.set_content(f'<style>*{{margin:0}}svg{{width:{t}px;height:{t}px;display:block}}</style>'+x);g.screenshot(path=A+n+'.png',omit_background=True)
    b.close()
