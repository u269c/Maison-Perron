import asyncio, pathlib
from playwright.async_api import async_playwright
import pathlib
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e.stack)))
        await pg.add_init_script(INIT); await pg.goto((HERE.parent / 'bordee.html').as_uri()); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=str(HERE / 'shots') + '/c_title.png')
        await pg.evaluate("__reset(); __G.state='play'; __G.coach=null; __G.hint=0; Object.assign(__T,{x:700,y:292,th:0,v:0})"); await pg.wait_for_timeout(2500)
        print('zoom stopped', await pg.evaluate("__G.zoom.toFixed(2)")); await pg.screenshot(path=str(HERE / 'shots') + '/c_slow.png')
        await pg.evaluate("__press(7,1)"); await pg.wait_for_timeout(5000)
        print('zoom cruising', await pg.evaluate("[__G.zoom.toFixed(2), (__T.v*3.6).toFixed(0)]")); await pg.screenshot(path=str(HERE / 'shots') + '/c_fast.png')
        await pg.evaluate("__press(7,0)"); await pg.evaluate("__press(5,0)")
        # a hydrant, then look at the ice a while later
        await pg.evaluate("Save.d.dynCam=false; __G.zoom=1; const h=World.hydrants[0]; Object.assign(__T,{x:h.x,y:262,th:-Math.PI/2,v:9,ang:0,hitCool:0}); __G.camX=h.x-480"); await pg.wait_for_timeout(8000)
        await pg.evaluate("Object.assign(__T,{x:World.hydrants[0].x+200,y:292,th:0,v:0})"); await pg.wait_for_timeout(800); await pg.screenshot(path=str(HERE / 'shots') + '/c_ice.png')
        print(errs[:3]); await b.close()
asyncio.run(main())
