# Gas to the floor and the wheel cranked in the snow, blade up: does she go round? On which spots, how fast; and never in a driveway.
import os, asyncio, pathlib
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
JS = """() => { const up = update; update = () => {}; const Z = { steer: 0, gas: 0, brake: 0, angle: 0, angStep: 0, e: {}, h: {} }; let inp = Z; readInput = () => inp; bakeWorld = () => {}; shearBake = () => {}; Save.d.cur = 0; Save.d.slots[0] = { seed: 70, nights: 0, wins: 0, coachDone: true }; const out = [];
  for (const sd of [70, 71, 72, 73]) for (const x of [900, 1700, 2500]) { resetNight(sd); G.state = 'play'; G.coach = null; const P = Truck; P.x = x; P.y = 264 + yo(x); P.th = 0; let k = 0; while (densePen(P.x, P.y, 0, 0) && k++ < 50) P.x += 10; const c0 = trCnt().donut || 0; let t1 = null, r = 0, rm = 0, t = 0; const x0 = P.x, y0 = P.y; for (; t < 14; t += 1/60) { inp = { ...Z, gas: 1, steer: 1 }; up(1/60); rm = Math.max(rm, Math.abs(P.v)); if (t1 == null && (trCnt().donut || 0) > c0) t1 = +t.toFixed(1); r = Math.max(r, Math.hypot(P.x - x0, P.y - y0)); } out.push([t1, (trCnt().donut || 0) - c0, r | 0, +rm.toFixed(1), G.st.hits]); } return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script(INIT)
        await pg.goto(GAME.as_uri()); await pg.wait_for_timeout(900); print('[first donut s, donuts in 14 s, px from start, m/s, hits]', await pg.evaluate(JS)); print('errors', errs[:2]); await b.close()
asyncio.run(main())
