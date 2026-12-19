import asyncio
from playwright.async_api import async_playwright
from PIL import Image
H=[('peito','Barbell_Bench_Press_-_Medium_Grip','0.9'),('costas','Wide-Grip_Lat_Pulldown','3.7'),('ombros','Side_Lateral_Raise','0.25'),
   ('biceps','Barbell_Curl','0.95'),('triceps','Triceps_Pushdown_-_Rope_Attachment','3.9'),('antebraco','Seated_Palm-Up_Barbell_Wrist_Curl','0.9'),
   ('abdomen','Crunches','1.0'),('quadriceps','Barbell_Full_Squat','0.8'),('posterior','Romanian_Deadlift','4.0'),('gluteos','Barbell_Hip_Thrust','0.9'),
   ('panturrilha','Standing_Calf_Raises','3.8'),('trapezio','Barbell_Shrug','3.55'),('lombar','Hyperextensions_Back_Extensions','2.3')]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    pg=await b.new_page(viewport={'width':400,'height':286},device_scale_factor=1.5)
    pg.on('pageerror',lambda e:print('ERR',e))
    ims=[]
    for g,i,y in H:
      await pg.goto(f'http://localhost:8765/t3d.html?id={i}&g={g}&k=1&clean=1&pad=1.4&yaw={y}'); await pg.wait_for_function('window.done',timeout=40000); await pg.wait_for_timeout(150)
      await pg.screenshot(path='/tmp/h.png'); im=Image.open('/tmp/h.png').convert('RGB'); im.save(f'app/thumbs/hero_{g}.jpg',quality=84); ims.append(im.resize((300,214)))
    o=Image.new('RGB',(1200,214*4))
    for n,im in enumerate(ims): o.paste(im,((n%4)*300,(n//4)*214))
    o.save('heroes.png'); await b.close()
asyncio.run(main())
