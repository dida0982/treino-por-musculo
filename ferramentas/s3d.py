import asyncio,sys,json
from playwright.async_api import async_playwright
from PIL import Image
items=json.loads(sys.argv[1]); out=sys.argv[2]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':420,'height':520})
    pg.on('pageerror',lambda e:print('ERR',e)); pg.on('console',lambda m:print('C',m.text) if m.type in('error','warning') else None)
    ims=[]
    for g,i in items:
      for k in (0,1):
        await pg.goto(f'http://localhost:8765/t3d.html?id={i}&g={g}&k={k}'); await pg.wait_for_function('window.done',timeout=20000); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/tmp/x.png'); ims.append(Image.open('/tmp/x.png').copy())
    W=420*4; rows=(len(ims)+3)//4; o=Image.new('RGB',(W,520*rows))
    for n,im in enumerate(ims): o.paste(im,((n%4)*420,(n//4)*520))
    o.save(out)
    await b.close()
asyncio.run(main())
