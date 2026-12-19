import asyncio,sys,os
sys.path.insert(0,'.')
from catalog import CATALOG
from playwright.async_api import async_playwright
os.makedirs('kit/quadros',exist_ok=True)
items=[(g[0],e[0]) for g in CATALOG for e in g[3]]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':540,'height':960},device_scale_factor=2)
    pg.on('pageerror',lambda e:print('ERR',e))
    for n,(g,i) in enumerate(items,1):
      for k,tag in ((0,'inicio'),(1,'fim')):
        await pg.goto(f'http://localhost:8765/t3d.html?id={i}&g={g}&k={k}&clean=1'); await pg.wait_for_function('window.done',timeout=40000); await pg.wait_for_timeout(120)
        await pg.screenshot(path=f'kit/quadros/{n:02d}_{i}_{tag}.png')
    await b.close()
asyncio.run(main())
