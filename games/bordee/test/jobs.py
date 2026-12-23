# Checks the side jobs: every kind can be finished with real passes, pays once, signs neighbours up, and the nap lands on time.
import os, asyncio, json, pathlib
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
JS = """() => {
  window.__flat = false; const up = update; update = () => {}; const bake = bakeWorld, sh = shearBake; bakeWorld = () => {}; shearBake = () => {}; Save.d.easy = false;
  const res = {}, bad = []; const P = Truck, Z = { steer: 0, gas: 0, brake: 0, angle: 0, angStep: 0, e: {}, h: {} };
  const drag = (x, side, edge) => { const N = side === 'n', o = yo(x); let y0 = null; for (let q = 54; q < 90 && y0 == null; q += 2) { const y = N ? edge + q : edge - q; if (!blockedAt(x, y, N ? -Math.PI/2 : Math.PI/2, 0)) y0 = y; } if (y0 == null) return false;
    Object.assign(P, { x, y: y0, th: N ? -Math.PI/2 : Math.PI/2, v: 0, vh: null, ang: 0, down: true, load: 0, prev: null, wp: null, trail: null, pin: null, hose: 1, fuel: 60, rev: false, stress: 0, steer: 0 }); for (let k = 0; k < 500; k++) { G.modal = null; G.skip = 0; P.stress = 0; updateTruck(1/30, { ...Z, brake: 1 }, 0); if (N ? P.y > 262 + o : P.y < 266 + o) break; } P.v = 0; return true; };
  for (let s = 1; s <= 60; s++) { const seed = s * 331; Save.d.cur = 0; Save.d.slots[0] = { seed, nights: 0, wins: 0, coachDone: true }; resetNight(seed); G.state = 'play'; G.coach = null; G.min = 120; G.agents = []; G.stuckT = []; G.jobT = G.bigT = 999; fall(5); G.fell += 5; P.x = -500; P.y = -500;
    offerDoor(); offerDoor(); offerBig(); G.min = 300; offerBig(); offerBig();
    for (const j of G.jobs) j.until = 1e9;
    for (const j of G.jobs) { const r = res[j.kind] = res[j.kind] || { n: 0, done: 0, passes: 0 }; r.n++; const [bx, by, bw, bh] = j.box, N = by < 260, cash = G.cash; let p = 0;
      for (let round = 0; round < 3 && j.state === 'open'; round++) for (let x = bw < 60 ? bx + bw / 2 : bx + 20; x < bx + bw && j.state === 'open'; x += 34) { const e = N ? by + yo(x) : by + bh + yo(x); if (drag(x, N ? 'n' : 's', e)) p++; G.t += 1; j.until = 1e9; jobsStep(0.9); }
      if (j.state === 'done') { r.done++; r.passes += p; if (Math.abs(G.cash - cash - j.pay) > 0.01) bad.push(seed + ' pay ' + j.kind); } else bad.push(seed + ' ' + j.kind + ' cov ' + j.cov.toFixed(2) + ' p ' + p); }
    if (s <= 5) { const n0 = World.clients.length, doors = G.sideDoors.length; signUps(); const want = Math.min(Math.floor(doors / 2), 10 - n0); resetNight(seed); if (World.clients.length !== n0 + want) bad.push('sign ' + n0 + ' ' + doors + ' ' + World.clients.length); if (World.clients.some(c => !c.cells.length)) bad.push('sign cells'); }
  }
  // the nap
  Save.d.slots[0] = { seed: 5, nights: 0, wins: 0, coachDone: true }; resetNight(5); G.state = 'play'; G.coach = null; G.min = 115; G.agents = []; G.stuckT = []; G.jobT = G.bigT = 999; let naps = [], inp = Z; readInput = () => inp; clientsCheck = () => { for (const c of World.clients) { c.state = 'done'; c.ok = true; } }; clientsCheck(); P.v = 0;
  for (let n = 0; n < 4 && G.state === 'play'; n++) { let k = 0; while (!(G.prompt && G.prompt.s.includes(TXT.nap)) && k++ < 40000 && G.state === 'play') up(1/60); const a = G.min; inp = { ...Z, e: { o: true } }; up(1/60); inp = Z; while (G.skip > 0 && G.state === 'play') up(1/60); naps.push([Math.round(a), Math.round(G.min)]); }
  return { res, naps, end: G.state, bad: bad.length, sample: bad.slice(0, 8) };
}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e.stack)))
        await pg.add_init_script(INIT); await pg.goto(GAME.as_uri()); await pg.wait_for_timeout(1000)
        print(json.dumps(await pg.evaluate(JS))); print('errors', errs[:3]); await b.close()
asyncio.run(main())
