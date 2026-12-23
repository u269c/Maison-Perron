# Generates many streets and checks each one: 6 or 7 doors, all reachable and clearable, station open, no overlap.
import os, asyncio, json, pathlib
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
JS = """(async () => {
  update = () => {}; window.__flat = false; Save.d.easy = true; const probs = [], n = {}, bends = {}; const passes = [0, 0, 0, 0]; let doors = 0, clean = 0, ms = 0; const bake = bakeWorld, sh = shearBake; let baked = 0;
  bakeWorld = () => {}; shearBake = () => {};
  for (let s = 1; s <= 120; s++) {
    const seed = s * 7919; loadStreet(seed); initSnow(s % 8 === 0 ? 18 : 7); G.st = newStats(); dmgReset(); G.agents = []; G.coach = null; const W = World, bad = (m) => probs.push(seed + ' ' + m);
    n[W.clients.length] = (n[W.clients.length] || 0) + 1; bends[W.bend] = (bends[W.bend] || 0) + 1;
    if (!(W.clients.length === 6 || W.clients.length === 7)) bad('clients ' + W.clients.length); if (W.station.x == null) bad('no station');
    for (const c of W.clients) if (!c.cells.length || !c.mouthCells.length) bad('no cells ' + c.k + ' ' + JSON.stringify([c.gap, c.cells.length, c.mouthCells.length, W.cars.filter(q => q.x < c.gap.x + 60 && q.x + q.w > c.gap.x).map(q => [q.x, q.y, q.w, q.h]), W.cross, W.station]));
    for (const g of W.gaps) for (const q of W.cross) if (g.x < q.x + q.w && g.x + g.w > q.x) bad('gap in cross');
    // the road itself must be drivable end to end
    for (let x = 100; x < WW - 100; x += 12) for (const l of [LANE_N, LANE_S]) if (blockedAt(x, l + yo(x), yoTh(x), 0)) { bad('lane blocked ' + x); break; }
    // back-drag every door
    if (s % 4 === 0) for (const c of W.clients) { doors++; const g = c.gap, N = g.side === 'n', o = yo(g.x + 28), P = Truck; let y0 = null, x0 = g.x + 28;
      const cl = c.cells.map(i => (i / GW | 0) * CS), edge = N ? Math.min(...cl) : Math.max(...cl);
      for (const dx of [0, -4, 4, -8, 8]) { for (let k = 56; k < 80 && y0 == null; k += 2) { const y = N ? edge + k : edge - k; if (!blockedAt(g.x + 28 + dx, y, N ? -Math.PI/2 : Math.PI/2, 0)) { y0 = y; x0 = g.x + 28 + dx; } } if (y0 != null) break; }
      if (y0 == null) { bad('cannot enter ' + c.k + g.side); continue; }
      const deep = s % 8 === 0; for (let pass = 0; pass < (deep ? 4 : 1); pass++) {
      Object.assign(P, { x: x0, y: y0, th: N ? -Math.PI/2 : Math.PI/2, v: 0, vh: null, ang: 0, down: true, load: 0, prev: null, wp: null, trail: null, pin: null, hose: 1, fuel: 72, rev: false, stress: 0, steer: 0 });
      for (let k = 0; k < 900; k++) { G.modal = null; G.skip = 0; P.stress = 0; updateTruck(1/60, { steer: 0, gas: 0, brake: 1, angle: 0, angStep: 0, e: {} }, 60); if (N ? P.y > 292 + o : P.y < 236 + o) break; }
      clientsCheck(); if (c.state === 'done') { passes[pass]++; break; } }
      clientsCheck(); if (c.state === 'done') clean++; else bad('door ' + c.k + g.side + ' cov ' + c.cov.toFixed(2) + ' m ' + c.mcov.toFixed(2) + ' y ' + (P.y - o | 0)); }
  }
  bakeWorld = bake; shearBake = sh; const t = performance.now(); Bake.seed = null; loadStreet(5); ms = performance.now() - t;
  return { streets: 120, n, bends, doors, clean, passes, loadMs: Math.round(ms), problems: probs.length, sample: probs.slice(0, 14) };
})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e.stack)))
        await pg.add_init_script(INIT); await pg.goto(GAME.as_uri()); await pg.wait_for_timeout(1500)
        print(json.dumps(await pg.evaluate(JS))); print('errors', errs[:3]); await b.close()
asyncio.run(main())
