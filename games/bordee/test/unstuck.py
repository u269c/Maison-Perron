# Drives into driveway walls at many angles, then holds reverse: the truck must always back out.
import os, asyncio, json, sys
from playwright.async_api import async_playwright
import pathlib
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e.stack)))
        await pg.add_init_script(INIT); await pg.goto((HERE.parent / 'bordee.html').as_uri()); await pg.wait_for_timeout(1000)
        stuck = 0; n = 0
        for gx in [1700, 2570]:
          for dx in [10, 30, 50, 70]:
            for th in [-1.9, -2.1, -1.3, -1.1]:
              for stick in [-1, 1]:
                n += 1
                await pg.evaluate(f"Save.d.dynCam=false; Save.d.easy=true; __reset(); __G.state='play'; __G.coach=null; __G.hint=0; Object.assign(__T,{{x:{gx}+28+{dx},y:250,th:{th},v:4,ang:0.45,down:false,prev:null,wp:null}}); __G.camX={gx}-400")
                await pg.evaluate(f"__press(7,0.7); __pad.axes[0]={-0.8 if th < -1.57 else 0.8}"); await pg.wait_for_timeout(1300)
                await pg.evaluate(f"__pad.axes[2]={stick}"); await pg.wait_for_timeout(400); await pg.evaluate("__pad.axes[2]=0; __pad.axes[0]=0; __press(7,0)"); await pg.wait_for_timeout(200)
                a = await pg.evaluate("[__T.x, __T.y]")
                await pg.evaluate("__press(6,1)"); await pg.wait_for_timeout(1500); await pg.evaluate("__press(6,0)")
                c = await pg.evaluate("[__T.x, __T.y]"); d = ((c[0]-a[0])**2 + (c[1]-a[1])**2) ** 0.5
                if d < 15: stuck += 1; print('STUCK', gx, dx, th, stick, round(d,1), a)
        print('stuck', stuck, 'of', n, errs[:2]); await b.close()
asyncio.run(main())
