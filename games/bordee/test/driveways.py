# Back-drags every client driveway with the blade down and checks each one turns green (all twelve must be clearable).
import os, asyncio, json
from playwright.async_api import async_playwright
import pathlib
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e.stack)))
        await pg.add_init_script(INIT); await pg.goto((HERE.parent / 'bordee.html').as_uri()); await pg.wait_for_timeout(1000)
        await pg.evaluate("Save.d.dynCam=false; __reset(); __G.state='play'; __G.coach=null; __G.hint=0; __G.min=300")
        cl = await pg.evaluate("World.clients.map(c => ({x: c.gap.x, w: c.gap.w, side: c.gap.side, cells: c.cells.length, mouth: c.mouthCells.length}))")
        print(json.dumps(cl))
        for k, c in enumerate(cl):
            cx = c['x'] + c['w']/2
            ext = await pg.evaluate(f"(() => {{ const c = World.clients[{k}]; let a = 1e9, b = -1e9; for (const i of c.cells) {{ const y = (i / GW | 0) * CS; a = Math.min(a, y); b = Math.max(b, y); }} return [a, b] }})()")
            if c['side'] == 'n': start, th, stop = ext[0] + 56, '-Math.PI/2', lambda y: y > 330
            else: start, th, stop = ext[1] - 56, 'Math.PI/2', lambda y: y < 180
            await pg.evaluate(f"Object.assign(__T,{{x:{cx},y:{start},th:{th},v:0,down:true,ang:0,prev:null,load:0,hitCool:0}}); __G.camX=Math.max(0,{cx}-480)")
            await pg.wait_for_timeout(200); await pg.evaluate("__press(6,1)")
            for i in range(100):
                await pg.wait_for_timeout(100); y = await pg.evaluate("__T.y")
                if stop(y): break
            await pg.evaluate("__press(6,0)"); await pg.wait_for_timeout(800)
            r = await pg.evaluate(f"(() => {{ clientsCheck(); const c = World.clients[{k}]; const f = (arr, t) => +(arr.filter(i => Snow.D[i] < t).length / arr.length).toFixed(2); return {{d: +c.depth.toFixed(2), m: +c.mouth.toFixed(2), s: c.state, y: Math.round(__T.y), c4: f(c.cells, 4), m4: f(c.mouthCells, 4), c2: f(c.cells, 2), m2: f(c.mouthCells,2)}} }})()")
            print(k, c['side'], r)
        print(errs[:3]); await b.close()
asyncio.run(main())
