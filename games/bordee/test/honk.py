# Honk, and people clear the way: folks in the road or in front of the truck, the cyclist, a car nose to nose. And 50+ shouts.
import os, asyncio, pathlib
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
JS = """() => { const up = update; update = () => {}; const Z = { steer: 0, gas: 0, brake: 0, angle: 0, angStep: 0, e: {}, h: {} }; let inp = Z; readInput = () => inp; bakeWorld = () => {}; shearBake = () => {}; Save.d.cur = 0; const out = { n: 0, clearHonk: 0, clearQuiet: 0, car: [] };
  for (const honk of [true, false]) for (let s = 0; s < 8; s++) { Save.d.slots[0] = { seed: 60 + s, nights: 0, wins: 0, coachDone: true }; resetNight(60 + s); G.state = 'play'; G.coach = null; G.min = 5; const P = Truck; Object.assign(P, { x: 1500, y: 264 + yo(1500), th: 0, v: 0 });
    const L0 = []; for (const [dx, y] of [[110, 262], [150, 290], [200, 240], [90, 275]]) L0.push(ped(1500 + dx, y, [wait(99, 'stand')])); inp = { ...Z, e: { tri: honk } }; up(1/60); inp = Z; for (let i = 0; i < 150; i++) up(1/60); for (const p of L0) { if (honk) out.n++; if (p.y < 174 || p.y > 354) out[honk ? 'clearHonk' : 'clearQuiet']++; }
    L.peds = []; const g = World.gaps.find((q) => q.side === 'n'); Object.assign(P, { x: g.x + 28, y: 240 + yo(g.x + 28), th: -Math.PI / 2 }); const q = ped(g.x + 30, 163, [wait(99, 'stand')]); inp = { ...Z, e: { tri: honk } }; up(1/60); inp = Z; for (let i = 0; i < 150; i++) up(1/60); if (honk) out.n++; if (Math.abs(q.x - P.x) > 45) out[honk ? 'clearHonk' : 'clearQuiet']++; }
  G.agents = []; Object.assign(Truck, { x: 1500, y: LANE_N + yo(1500), th: 0 }); const a = addAuto(-1, { x: 1660 }); for (let i = 0; i < 90; i++) up(1/60); const x1 = a.x; inp = { ...Z, e: { tri: true } }; up(1/60); inp = Z; for (let i = 0; i < 240; i++) up(1/60); out.car = [x1 | 0, a.x | 0, a.mode]; const S = new Set(); for (let i = 0; i < T('heille').length; i++) S.add(shout('heille')); out.shouts = [T('heille').length, S.size, T('tasse').length]; return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script(INIT)
        await pg.goto(GAME.as_uri()); await pg.wait_for_timeout(900); print(await pg.evaluate(JS)); print('errors', errs[:2]); await b.close()
asyncio.run(main())
