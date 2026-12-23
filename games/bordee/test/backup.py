# A car right in front of you decides to back up: it must stop at your blade, in every one of its reversing modes, facing either way.
import os, asyncio, pathlib, sys
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
JS = """() => { const up = update; update = () => {}; const Z = { steer: 0, gas: 0, brake: 0, angle: 0, angStep: 0, e: {}, h: {} }; let inp = Z; readInput = () => inp; bakeWorld = () => {}; shearBake = () => {}; Save.d.cur = 0; const out = {};
  for (const mode of ['leave', 'back', 'around2']) for (const gas of [0, 0.5]) for (const dir of [1, -1]) for (let s = 0; s < 6; s++) { Save.d.slots[0] = { seed: 60 + s, nights: 0, wins: 0, coachDone: true }; resetNight(60 + s); G.state = 'play'; G.coach = null; G.min = 5; const y0 = dir > 0 ? LANE_S : LANE_N, x = 1500 + s * 130, P = Truck; Object.assign(P, { x, y: y0 + yo(x) + (s - 3) * 5, th: dir > 0 ? 0 : Math.PI, v: 0 });
    const a = addAuto(dir, { x: x + dir * 130, v: 0 }); a.mode = mode; a.mt = 0; a.ph = 0; a.out = dir * -44; a.tries = 0; let bad = 0; inp = { ...Z, gas }; for (let i = 0; i < 360; i++) { up(1/60); if (truckPts(P.x, P.y, P.th, P.ang).some(([u, v]) => Math.abs(u - a.x) < a.w / 2 - 2 && Math.abs(v - a.y) < a.h / 2 - 2)) bad++; }
    const k = mode + (gas ? ' + you push' : ''); out[k] = out[k] || [0, 0]; out[k][0]++; if (bad) out[k][1]++; } return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script(INIT)
        await pg.goto(pathlib.Path(sys.argv[1]).as_uri() if len(sys.argv) > 1 else GAME.as_uri()); await pg.wait_for_timeout(900); print('[tries, ran into you]', await pg.evaluate(JS)); print('errors', errs[:2]); await b.close()
asyncio.run(main())
