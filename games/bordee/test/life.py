# The neighbourhood on its own, whole nights at speed: everything happens at least once, no car in a wall, a parked car or
# another car, nobody inside the truck, the city plow still gets through. Then the 99 trophies: count, ids, triggers.
import os, asyncio, pathlib, re, sys, json
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0].replace('window.__calm = true;', '').replace('window.__flat = true;', '')
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
JS = """([seed, mode]) => { if (!window.__up) { window.__up = update; update = () => {}; bakeWorld0 = bakeWorld; } const Z = { steer: 0, gas: 0, brake: 0, angle: 0, angStep: 0, e: {}, h: {} }; let inp = Z; readInput = () => inp;
  Save.d.cur = 0; Save.d.slots[0] = { seed, nights: 0, wins: 1, coachDone: true }; resetNight(seed); G.state = 'play'; G.coach = null; const P = Truck, R = mulberry(seed), dt = 1/30, n = { peds: 0, bikes: 0, autos: 0, parked: 0, left: 0, dug: 0, food: 0, balls: 0, party: !!L.party, wreck: 0, police: 0, towed: 0, bad: 0, coon: 0, inCar: 0, inWall: 0, overlap: 0, alien: 0, inTruck: 0, hitUs: 0, stuckAuto: 0, plowT: [], maxAg: 0 }, S = [], seenP = new Set(), seenA = new Map(); let next = 0, target = P.x, still = new Map(), t = 0;
  const cnt0 = { ...trCnt() };
  while (G.state === 'play' && t < 1100) { t += dt; P.fuel = 60; P.heat = 0; P.hose = 1; P.stress = 0; G.modal = null;
    if (mode === 'park') { if (t > next) { next = t + 45; let k = 0; do { P.x = 500 + R() * (WW - 1000); P.y = [LANE_S, LANE_N, 264][R() * 3 | 0] + yo(P.x); P.th = R() < 0.5 ? 0 : Math.PI; } while (densePen(P.x, P.y, P.th, 0) && k++ < 50); P.ang = 0; P.v = 0; P.trail = null; P.pin = null; P.prev = P.wp = null; } inp = Z; }
    else { const dirx = Math.cos(P.th) > 0 ? 1 : -1; if (P.x > WW - 300 || P.x < 300) { P.x = P.x < 300 ? 320 : WW - 320; P.th = P.x < 400 ? 0 : Math.PI; P.y = (P.x < 400 ? LANE_S : LANE_N) + yo(P.x); P.v = 4; P.trail = null; if (densePen(P.x, P.y, P.th, P.ang)) { P.y = 264 + yo(P.x); } } const ty = (Math.cos(P.th) > 0 ? LANE_S : LANE_N) + yo(P.x + dirx * 80); const err = Math.atan2(ty - P.y, dirx * 90), d = Math.atan2(Math.sin(err - P.th), Math.cos(err - P.th)); inp = { ...Z, steer: clamp(d * 2.5, -1, 1), gas: P.v < 5 ? 0.7 : 0.1, e: { tri: (t % 9) < dt } }; if (!P.down) P.down = true; }
    __up(dt); for (const p of L.peds) seenP.add(p); n.bikes = Math.max(n.bikes, L.bikes.length); n.balls += L.balls.length ? 1 : 0; if (L.coon) n.coon = 1; n.maxAg = Math.max(n.maxAg, G.agents.length);
    for (const a of G.agents) { if (!seenA.has(a)) { seenA.set(a, t); if (a.food) n.food++; if (a.police) n.police++; if (a.kind === 'bad') n.bad++; if (a.kind === 'auto') n.autos++; }
      if (a.kind === 'plow' && !a.t0) { a.t0 = t; } if (a.kind === 'wreck' && !a.sn) { a.sn = 1; n.wreck++; }
      if (a.kind === 'auto' && !a.drunk && truckPts(P.x, P.y, P.th, P.ang).some(([u, v]) => Math.abs(u - a.x) < a.w / 2 - 2 && Math.abs(v - a.y) < a.h / 2 - 2)) { n.hitUs++; if (S.filter(q => q[0] === 'US').length < 3) S.push(['US', G.min | 0, a.mode, a.dir, +a.v.toFixed(1), a.o | 0, (P.x - a.x) | 0, (P.y - a.y) | 0, +P.v.toFixed(1)]); }
      if (a.kind !== 'auto' || a.x < 60 || a.x > WW - 60) continue; const pk = Math.abs(a.o) > 34 && (a.slot || a.slow > 0 || Math.abs(a.o) > 40);
      for (const [u, v] of [[-.45, -.42], [.45, -.42], [-.45, .42], [.45, .42]]) { const m = Snow.M[cellAt(a.x + u * a.w, a.y + v * a.h)]; if (m === 1) { n.inWall++; if (S.length < 6) S.push(['wall', a.x | 0, a.o | 0, a.mode]); } if (m === 2 && !a.drunk) { n.inCar++; if (S.filter(q => q[0] === 'car').length < 4) S.push(['car', G.min | 0, a.x | 0, +a.o.toFixed(0), a.mode, !!a.slot, a.tgt && a.tgt | 0]); } }
      for (const b of G.agents) if (b !== a && b.solid && Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 4 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 - 3) { n.overlap++; if (S.filter(q => q[0] === 'overlap').length < 3) S.push(['overlap', G.min | 0, a.mode, a.food ? 'food' : a.police ? 'police' : a.drunk ? 'drunk' : a.slot ? 'slot' : '', a.dir, a.o | 0, b.kind, b.mode, b.dir, b.o | 0, (a.x - b.x) | 0]); }
      if (a.px != null && Math.abs(a.y - yo(a.x) - a.py) > Math.abs(a.x - a.px) * 0.7 + 0.05) n.alien++; a.px = a.x; a.py = a.y - yo(a.x);
      const st = still.get(a) || [a.x, t]; if (Math.abs(a.x - st[0]) > 20) still.set(a, [a.x, t]); else { still.set(a, st); if (t - st[1] > 60 && !a.sk) { a.sk = 1; n.stuckAuto++; if (S.filter(q => q[0] === 'still').length < 4) S.push(['still', G.min | 0, a.mode, a.hold, a.dir, a.o | 0, a.x - P.x | 0]); } } }
    const c = Math.cos(P.th), s = Math.sin(P.th); for (const p of L.peds) if (p.anim !== 'in') { const dx = p.x - P.x, dy = p.y + yo(p.x) - P.y; if (Math.abs(dx * c + dy * s) < 40 && Math.abs(-dx * s + dy * c) < 13) n.inTruck++; }
  }
  const C = trCnt(); n.peds = seenP.size; n.left = (C.left || 0) - (cnt0.left || 0); n.parked = (C.parked || 0) - (cnt0.parked || 0); n.towed = L.wreck ? L.wreck.st : '-'; n.gone = World.cars.filter(c => c.x < 0).length; n.end = G.state; n.min = G.min | 0; n.err = G.err || ''; n.S = S; n.tr = trN(); return n; }"""
async def main():
    src = ''.join((GAME.parent / 'src' / f).read_text() if (GAME.parent / 'src').exists() else (HERE.parent / 'src' / f).read_text() for f in ('art.js','core.js','damage.js','dash.js','game.js','jobs.js','life.js','radio.js','sim.js','street.js','trophies.js'))
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e.stack)[:300])); await pg.add_init_script(INIT)
        await pg.goto(GAME.as_uri()); await pg.wait_for_timeout(900)
        T = await pg.evaluate("TROPHY.map(t => [t[1], t[4] || ''])"); ids = [t[0] for t in T]; print('trophies', len(ids), len(set(ids)), 'no trigger:', [i for i, c in T if not c and f"ach('{i}')" not in src], 'no counter:', sorted({c for i, c in T if c and f"bump('{c}'" not in src}))
        for i in range(int(sys.argv[1]) if len(sys.argv) > 1 else 4): print(json.dumps(await pg.evaluate(JS, [4000 + i * 91, 'drive' if i % 2 else 'park'])))
        print('unlocked', await pg.evaluate("Object.keys(trGot()).join(' ')")); print('errors', errs[:3]); await b.close()
asyncio.run(main())
