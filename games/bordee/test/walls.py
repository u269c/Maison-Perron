# Fuzz: random driving, reversing and blade swinging next to buildings. The truck must never end up inside one.
import os, asyncio, json, pathlib, sys
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
JS = """(async () => {
  Save.d.easy = true; Save.d.dynCam = false; update = () => {}; window.__flat = false;
  const stuckAt = [], r = mulberry(42), dt = 1/60, bad = []; let worst = 0, stuck = 0, tries = 0;
  // share of the truck's body (inset 4 px) lying on a building
  const inside = () => { const P = Truck, c = Math.cos(P.th), s = Math.sin(P.th); let n = 0, k = 0; for (let a = -38; a <= 38; a += 4) for (let b = -12; b <= 12; b += 4) { k++; const i = cellAt(P.x + c*a - s*b, P.y + s*a + c*b); if (i < 0 || Snow.M[i] === 1) n++; } return n / k; };
  __reset(); G.state = 'play'; G.coach = null;
  for (let run = 0; run < 260; run++) {
    if (run % 26 === 0) { resetNight(1000 + run); G.state = 'play'; G.coach = null; }
    const g = World.gaps[run % World.gaps.length], n = g.side === 'n', o = yo(g.x + 28);
    G.modal = null; G.skip = 0;
    Object.assign(Truck, { x: g.x + g.w/2 + (r()-0.5)*30, y: (n ? 250 : 280) + o, th: (n ? -1 : 1) * Math.PI/2 + (r()-0.5)*0.9, v: 3, vh: null, ang: (r()-0.5)*1.2, down: r()<0.5, prev: null, wp: null, load: 0, hitCool: 0, trail: null, pin: null, fuel: 72, hose: 1, rev: false });
    if (blockedAt(Truck.x, Truck.y, Truck.th, Truck.ang)) continue;
    for (let seg = 0; seg < 14; seg++) {
      const f = r() < 0.5, inp = { steer: (r()-0.5)*2.4, gas: f ? 0.5+r()*0.5 : 0, brake: f ? 0 : 0.5+r()*0.5, angle: (r()-0.5)*2, angStep: 0, e: {} }; inp.steer = clamp(inp.steer, -1, 1);
      const x0 = Truck.x, y0 = Truck.y, t0 = Truck.th; let path = 0;
      for (let k = 0; k < 90; k++) { const px = Truck.x, py = Truck.y; G.modal = null; G.skip = 0; updateTruck(dt, inp, 60); path += Math.hypot(Truck.x-px, Truck.y-py); const q = inside(); if (q > worst) worst = q; if (q > 0.12) { bad.push([run, seg, Math.round(Truck.x), Math.round(Truck.y), +q.toFixed(2), f ? 'fwd' : 'rev']); seg = 99; break; } }
    }
    // then: can it still get out? hold reverse, then forward
    if (inside() <= 0.12) { tries++; let best = 0; for (const [g2, b2] of [[0,1],[1,0]]) { const x = Truck.x, y = Truck.y; for (let k = 0; k < 150; k++) { G.modal = null; G.skip = 0; Truck.fuel = 72; updateTruck(dt, { steer: 0, gas: g2, brake: b2, angle: null, angStep: 0, e: {} }, 60); } best = Math.max(best, Math.hypot(Truck.x-x, Truck.y-y)); } if (best < 12) { stuck++; if (stuckAt.length < 5) stuckAt.push([Truck.x|0, Truck.y|0, +Truck.th.toFixed(2), +best.toFixed(1), densePen(Truck.x,Truck.y,Truck.th,Truck.ang), Truck.v]); } }
  }
  return { bad: bad.length, sample: bad.slice(0, 6), worst: +worst.toFixed(2), stuck, tries, stuckAt };
})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e.stack)))
        await pg.add_init_script(INIT); await pg.goto(GAME.as_uri()); await pg.wait_for_timeout(1000)
        print(json.dumps(await pg.evaluate(JS))); print('errors', errs[:3]); await b.close()
asyncio.run(main())
