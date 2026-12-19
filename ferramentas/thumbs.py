import asyncio,sys,os
sys.path.insert(0,'.')
from catalog import CATALOG
from playwright.async_api import async_playwright
from PIL import Image
os.makedirs('app/thumbs',exist_ok=True)
items=[(g[0],e[0]) for g in CATALOG for e in g[3]]
YAW={'Side_Lateral_Raise':'0.25','Barbell_Shrug':str(3.14+0.35),'Dumbbell_Shrug':str(3.14+0.35),'Reverse_Flyes':str(3.14+0.35),'Seated_Bent-Over_Rear_Delt_Raise':str(3.14+0.35)}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':400,'height':330},device_scale_factor=1.5)
    pg.on('pageerror',lambda e:print('ERR',e))
    for g,i in items:
      y=YAW.get(i)
      await pg.goto(f'http://localhost:8765/t3d.html?id={i}&g={g}&k=1&clean=1'+(f'&yaw={y}' if y else '')); await pg.wait_for_function('window.done',timeout=40000); await pg.wait_for_timeout(120)
      await pg.screenshot(path='/tmp/t.png'); Image.open('/tmp/t.png').convert('RGB').save(f'app/thumbs/{i}.jpg',quality=82)
    await b.close()
asyncio.run(main())
