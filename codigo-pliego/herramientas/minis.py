# Crea minispl.js: una miniatura de la primera página de cada plantilla (webp, 260 px de ancho)
import sys,io,json;sys.path.insert(0,'./t')
from test import *
from PIL import Image
async def main():
  async with async_playwright() as p:
    b,g=await new(p,1300,1250);n=await g.evaluate("Plantillas.cats.map(c=>c.l.length)");O={}
    await g.evaluate("document.body.append(Object.assign(document.createElement('div'),{id:'mi',style:'position:fixed;left:0;top:0;z-index:999;background:#fff;overflow:hidden'}))")
    for c,k in enumerate(n):
        for i in range(k):
            w,h=await g.evaluate("""async id=>{const p=Plantillas.da(id);pon({id:'k',titulo:p.titulo,cfg:{...BASE,...p.cfg},html:p.html,lista:p.lista});ponZoom(1,true);await Letras.espera();refresca();refresca();if(p.lista){Corr.ve(0);refresca()}const d=Paginas.pinta(0);d.classList.add('limpia');const m=document.getElementById('mi');m.replaceChildren(d);await Promise.all([...d.querySelectorAll('img')].map(i=>i.decode().catch(()=>{})));const r=d.getBoundingClientRect();return[r.width,r.height]}""",f'{c}.{i}')
            im=Image.open(io.BytesIO(await g.screenshot(clip={'x':0,'y':0,'width':w,'height':min(h,1240)}))).convert('RGB')
            im=im.resize((260,round(260*im.height/im.width)),Image.LANCZOS);im=im.crop((0,0,260,min(im.height,300)))
            f=io.BytesIO();im.save(f,'WEBP',quality=62,method=6);O[f'{c}.{i}']='data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
    await b.close();s='// Miniaturas de las plantillas; las crea herramientas/minis.py\nglobalThis.MINIPL = {\n'+',\n'.join(f'"{k}": "{v}"' for k,v in O.items())+'\n};\n'
    open('./pliego2/minispl.js','w').write(s);print(len(O),len(s)/1e6)
asyncio.run(main())
