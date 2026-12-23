# The snow gauge: full exactly when a door goes yellow, never full while green; what a real back-drag leaves; how it fills.
import os, asyncio, pathlib
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
JS = """(OFF) => { const up = update; update = () => {}; const Z = { steer: 0, gas: 0, brake: 0, angle: 0, angStep: 0, e: {}, h: {} }; let inp = Z; readInput = () => inp; bakeWorld = () => {}; shearBake = () => {};
  Save.d.cur = 0; const out = { one: [], two: [], perfect: [], bad: [], fill: [], picky: [] }, P = Truck;
  for (let s = 0; s < 12; s++) { Save.d.slots[0] = { seed: 500 + s * 7, nights: 0, wins: s % 3, coachDone: true }; resetNight(500 + s * 7); G.state = 'play'; G.coach = null; out.picky.push([World.clients.some(c=>c.picky&&(c.car||!c.k)),World.clients.filter(c => c.picky).length]);
    for (const c of World.clients) { const g = c.gap, N = g.side === 'n', o = yo(g.x + 28), cl = c.cells.map(i => (i / GW | 0) * CS), edge = N ? Math.min(...cl) : Math.max(...cl);
      for (let pass = 0; pass < 3; pass++) { let y0 = null; const x = g.x + 28 + (pass ? (pass > 1 ? OFF : -OFF) : 0); for (let q = 56; q < 84 && y0 == null; q += 2) { const y = N ? edge + q : edge - q; if (!blockedAt(x, y, N ? -Math.PI/2 : Math.PI/2, 0)) y0 = y; } if (y0 == null) continue;
        Object.assign(P, { x, y: y0, th: N ? -Math.PI/2 : Math.PI/2, vh: null, v: 0, prev: null, wp: null, trail: null, pin: null, load: 0, ang: 0, down: true, rev: false, steer: 0 }); G.min = 60; for (let q = 0; q < 420; q++) { inp = { ...Z, brake: 1 }; up(1/30); if (N ? P.y > 272 + o : P.y < 256 + o) break; } clientsCheck(); if (c.car) continue; if (pass === 0) out.one.push(+c.m.toFixed(2)); if (pass === 2) out.two.push(+c.m.toFixed(2)); } }
    const c = World.clients[0], f = []; for (const i of c.cells.concat(c.mouthCells)) Snow.D[i] = 0; clientsCheck(); out.perfect.push(c.m); const all = World.clients;
    for (let q = 0; q < 70; q++) { fall(0.1); clientsCheck(); f.push(+c.m.toFixed(2)); for (const d of all) { if (d.state === 'done' && d.m >= 0.9999) out.bad.push(['full but green', d.k, d.m, d.cov, d.mcov]); if (d.state === 'refilled' && d.m < 0.97) out.bad.push(['yellow, not full', d.k, +d.m.toFixed(2), d.cov, d.mcov]); } } if (!s) out.fill = f.filter((_, i) => i % 7 === 0); }
  const st = (a) => { a.sort((x, y) => x - y); return [a.length, a[0], a[a.length >> 2], a[a.length >> 1], a[a.length * 3 >> 2], a[a.length - 1]]; }; return { one: st(out.one), three: st(out.two), perfect: Math.max(...out.perfect), bad: out.bad.length, sample: out.bad.slice(0, 4), fill: out.fill, picky: out.picky }; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script(INIT)
        await pg.goto(GAME.as_uri()); await pg.wait_for_timeout(900)
        for o in (5, 8): print(o, await pg.evaluate(JS.replace('const up = update;', 'const up = window.__u || (window.__u = update);'), o))
        print('errors', errs[:2]); await b.close()
asyncio.run(main())
