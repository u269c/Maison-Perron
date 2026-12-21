import asyncio, json
from playwright.async_api import async_playwright
import pathlib
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
SHOT = str(HERE / 'shots') + '/e_'; (HERE / 'shots').mkdir(exist_ok=True)
FIND = """(() => {
  const W = World, carIn = (x0, x1, y0, y1) => W.cars.some(c => c.x < x1 && c.x + c.w > x0 && c.y < y1 && c.y + c.h > y0);
  const clear = (x) => !carIn(x - 30, x + 30, 174, 210) && !W.gaps.some(g => x > g.x - 30 && x < g.x + g.w + 30);
  const pole = W.poles.find(p => p.side === 'n' && clear(p.x) && p.x > 400 && !W.hydrants.some(h => Math.abs(h.x - p.x) < 50) && !W.trees.some(t => Math.abs(t.x - p.x) < 40));
  const hyd = W.hydrants.find(h => h.y < 200 && clear(h.x));
  let wx = 600; for (; wx < 3600; wx += 7) if (clear(wx) && !W.poles.some(p => Math.abs(p.x - wx) < 40) && !W.trees.some(t => Math.abs(t.x - wx) < 40) && !W.hydrants.some(h => Math.abs(h.x - wx) < 40) && !W.cans.some(c => Math.abs(c.x - wx) < 50)) break;
  const car = W.cars.find(c => c.y < 210 && c.x > 300 && !carIn(c.x - 120, c.x - 2, c.y, c.y + c.h));
  const can = W.cans.find(c => c.y < 200 && c.x > 300 && !carIn(c.x - 120, c.x + 40, 150, 212)) || W.cans.find(c => c.y < 200);
  return { pole: pole && [pole.x, pole.y], hyd: hyd && [hyd.x, hyd.y], wall: wx, car: car && [car.x, car.y, car.w, car.h], can: can && [can.x, can.y] };
})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e.stack)))
        await pg.add_init_script(INIT); await pg.goto((HERE.parent / 'bordee.html').as_uri()); await pg.wait_for_timeout(1200)
        async def fresh():
            await pg.evaluate("__reset(); __G.state='play'; __G.coach=null; __G.hint=0; Save.d.dynCam=false; __G.zoom=1; Save.d.easy=true"); await pg.wait_for_timeout(100)
        async def run(name, x, y, th, v, wait=450, down=False):
            await pg.evaluate(f"Object.assign(__T,{{x:{x},y:{y},th:{th},vh:{th},v:{v},down:{str(down).lower()},prev:null,load:0,hitCool:0,ang:0}}); __G.camX=Math.max(0,{x}-480)")
            await pg.wait_for_timeout(wait); await pg.screenshot(path=SHOT + 'd_' + name + '.png')
            r = await pg.evaluate("({log: __G.st.log.map(e => [e.type, e.l, Math.round(e.kmh), e.claim, e.part, e.scrape]), dmg: Object.fromEntries(Object.entries(__T.dmg).map(([k,v]) => [k, +v.toFixed(2)])), cash: +__G.cash.toFixed(2)})")
            r['rep'] = await pg.evaluate('__G.rep'); print(name, json.dumps(r))
        await fresh(); f = await pg.evaluate(FIND); print('targets', f)
        cx, cy, cw, ch = f['car']
        await run('car_l1', cx + cw / 2, 262, -1.5708, 2.6, 900)
        await fresh(); await run('car_l3', cx + cw / 2, 262, -1.5708, 9, 450)
        await fresh(); await run('pole_l3', f['pole'][0], 262, -1.5708, 10, 600)
        print('pole down', await pg.evaluate(f"World.poles.find(p => p.x === {f['pole'][0]} && p.side === 'n').down"))
        await pg.wait_for_timeout(1500); await pg.evaluate(f"__T.x = {f['pole'][0]} + 150; __T.y = 292; __T.th = 0; __T.v = 0"); await pg.wait_for_timeout(300); await pg.screenshot(path=SHOT + 'd_pole_after.png')
        await fresh(); await run('hyd_l3', f['hyd'][0], 262, -1.5708, 9, 500)
        await pg.wait_for_timeout(6000); await pg.evaluate(f"__T.x = {f['hyd'][0]} + 160; __T.y = 292; __T.th = 0; __T.v = 0"); await pg.wait_for_timeout(300); await pg.screenshot(path=SHOT + 'd_hyd_after.png')
        await fresh(); await run('wall_l2', f['wall'], 262, -1.5708, 4.6, 1400)
        await fresh(); await run('cans', f['can'][0] - 90, 172, 0, 5, 700)
        # a hurt truck, then the radiator gives out
        await fresh()
        await pg.evaluate("Object.assign(__T.dmg,{blade:0.55,mount:0.4,front:0.9,lightL:0.7,steer:0.35,body:0.5}); __T.heat=0.97; Object.assign(__T,{x:1200,y:292,th:0,v:5}); __G.camX=720")
        await pg.evaluate("__press(7,1)"); await pg.wait_for_timeout(2500); await pg.evaluate("__press(7,0)")
        print('modal', await pg.evaluate("__G.modal && __G.modal.kind")); await pg.screenshot(path=SHOT + 'd_heat.png')
        await pg.evaluate("__press(2,1)"); await pg.wait_for_timeout(120); await pg.evaluate("__press(2,0)"); await pg.wait_for_timeout(1200)
        print('cooked', await pg.evaluate("__T.cooked")); await pg.screenshot(path=SHOT + 'd_hurt.png')
        # pause → stats → page 2
        await pg.evaluate("__press(9,1)"); await pg.wait_for_timeout(120); await pg.evaluate("__press(9,0)"); await pg.wait_for_timeout(150)
        for _ in range(2): await pg.evaluate("__press(13,1)"); await pg.wait_for_timeout(100); await pg.evaluate("__press(13,0)"); await pg.wait_for_timeout(100)
        await pg.evaluate("__press(0,1)"); await pg.wait_for_timeout(100); await pg.evaluate("__press(0,0)"); await pg.wait_for_timeout(200); await pg.screenshot(path=SHOT + 'd_nerds.png')
        await pg.evaluate("__press(15,1)"); await pg.wait_for_timeout(100); await pg.evaluate("__press(15,0)"); await pg.wait_for_timeout(200); await pg.screenshot(path=SHOT + 'd_carnet.png')
        await pg.evaluate("__press(1,1)"); await pg.wait_for_timeout(100); await pg.evaluate("__press(1,0)"); await pg.wait_for_timeout(100); await pg.evaluate("__G.pause=null; __G.min=539.9"); await pg.wait_for_timeout(2500)
        print('state', await pg.evaluate("__G.state"), 'garage', await pg.evaluate("__G.st.garage"))
        await pg.screenshot(path=SHOT + 'd_report.png')
        await pg.evaluate("__press(3,1)"); await pg.wait_for_timeout(120); await pg.evaluate("__press(3,0)"); await pg.wait_for_timeout(200); await pg.screenshot(path=SHOT + 'd_report_carnet.png')
        await pg.evaluate("__press(1,1)"); await pg.wait_for_timeout(120); await pg.evaluate("__press(1,0)"); await pg.wait_for_timeout(120)
        await pg.evaluate("__press(0,1)"); await pg.wait_for_timeout(120); await pg.evaluate("__press(0,0)"); await pg.wait_for_timeout(200)
        await pg.evaluate("__press(0,1)"); await pg.wait_for_timeout(120); await pg.evaluate("__press(0,0)"); await pg.wait_for_timeout(500)
        print('after replay', await pg.evaluate("({s:__G.state, poles: World.poles.filter(p=>p.down).length, dmg: __T.dmg.body})"))
        print('errors', errs[:5]); await b.close()
asyncio.run(main())
