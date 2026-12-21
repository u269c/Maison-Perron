import asyncio, json
from playwright.async_api import async_playwright
import pathlib
HERE = pathlib.Path(__file__).resolve().parent
GAME = (HERE.parent / 'bordee.html').as_uri()   # build it first: python3 tools/build.py
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
async def main():
    (HERE / 'shots').mkdir(exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e.stack)))
        await pg.add_init_script(INIT); await pg.goto(GAME); await pg.wait_for_timeout(1200)
        await pg.evaluate("__G.state='intro'"); await pg.evaluate("__press(0,1)"); await pg.wait_for_timeout(150); await pg.evaluate("__press(0,0)"); await pg.wait_for_timeout(300)
        await pg.evaluate("__G.dbg = 18"); await pg.evaluate("__press(7,0.5); __press(0,1)"); await pg.wait_for_timeout(120); await pg.evaluate("__press(0,0)")
        shots = {150: 'n1_stuck', 335: 'n2_city', 425: 'n3_milk'}
        seen = set(); t0 = 0
        while True:
            await pg.wait_for_timeout(250)
            m, st, ag = await pg.evaluate("[__G.min, __G.state, __G.agents.map(a=>a.kind+':'+Math.round(a.x)).join(' ')]")
            for k, n in shots.items():
                if m > k and n not in seen:
                    seen.add(n); x = await pg.evaluate("(__G.agents.find(a=>a.kind!=='chen')||{x:__T.x}).x")
                    await pg.evaluate(f"__T.x = {x}-200; __T.y = 292; __T.th = 0; __T.v = 0; __G.camX = {x}-480"); await pg.wait_for_timeout(250)
                    await pg.screenshot(path=str(HERE / 'shots' / f'{n}.png')); print(round(m), n, ag)
            if __import__('random').random() < 0.1: await pg.evaluate("if (__G.modal) { __press(1,1); setTimeout(()=>__press(1,0),100); }")
            if st != 'play': break
        print('state', st, 'min', round(m)); await pg.screenshot(path=str(HERE / 'shots' / 'n4_report.png'))
        print(errs[:5]); await b.close()
asyncio.run(main())
