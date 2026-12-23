# The truck parked in the way of the city plow and the sidewalk tractor: they back up and go around, or push through and bill;
# never inside a wall or a parked car, never sliding sideways on the spot, always out the other end.
import os, asyncio, pathlib
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
JS = """() => { update = () => {}; bakeWorld = () => {}; shearBake = () => {}; Save.d.cur = 0; Save.d.easy = false; const R = mulberry(5), out = { n: 0, around: 0, shove: 0, clear: 0, stuck: 0, wall: 0, alien: 0, truckIn: 0, claims: {}, times: [], sample: [] }, dt = 1/30;
  for (let s = 0; s < 14; s++) { Save.d.slots[0] = { seed: 900 + s * 13, nights: 0, wins: 0, coachDone: true }; resetNight(900 + s * 13); G.state = 'play'; G.coach = null;
    for (const kind of ['plowE', 'plowW', 'chenS', 'chenN']) for (let q = 0; q < 3; q++) {
      const city = kind.startsWith('plow'), dir = kind === 'plowE' || kind === 'chenN' ? 1 : -1, y = { plowE: LANE_S + 4, plowW: LANE_N - 4, chenS: 366, chenN: 162 }[kind]; let x, py, th, k = 0; dmgReset(); G.cash = 50; G.st.claims = 0;
      do { x = 500 + R() * (WW - 1000); py = y + (R() * 50 - 25) + yo(x); th = [0, Math.PI, Math.PI / 2, -Math.PI / 2, R() * 6.28][R() * 5 | 0]; } while (densePen(x, py, th, 0) && ++k < 300); if (k >= 300) continue;
      Object.assign(Truck, { x, y: py, th, ang: 0, v: 0, vh: th, down: false, trail: null, pin: null, prev: null, wp: null }); const a = city ? { kind: 'plow', x: x - dir * 330, y, dir, w: 120, h: 44, vmax: 9, v: 4, ang: 0.6, half: 30, honk: 0, solid: true } : { kind: 'chen', x: x - dir * 200, y, dir, w: 40, h: 22, vmax: 3.2, v: 0, ang: 0.55, half: 11, honk: 0, solid: true };
      G.agents = [a]; const seen = {}; let t = 0, ok = false, ox = a.x, oy = null; for (; t < 90; t += dt) { agentStep(a, dt); seen[a.mode || 'go'] = 1; if (oy != null && Math.abs(a.y - yo(a.x) - oy) > Math.abs(a.x - ox) * 0.7 + 0.02) out.alien++; oy = a.y - yo(a.x); ox = a.x;
        const i = cellAt(a.x, a.y); if (i >= 0 && a.x > 60 && a.x < WW - 60) for (const [u, v] of [[-.45, -.45], [.45, -.45], [-.45, .45], [.45, .45]]) if ([1, 2].includes(Snow.M[cellAt(a.x + u * a.w, a.y + v * a.h)])) { out.wall++; if (out.sample.length < 5) out.sample.push([kind, s, a.mode, a.x | 0, a.y | 0, a.o | 0]); break; }
        if ((a.x - Truck.x) * dir > 260 || a.done) { ok = true; break; } }
      const a1 = a.solid; a.solid = false; if (densePen(Truck.x, Truck.y, Truck.th, Truck.ang)) out.truckIn++; a.solid = a1;
      out.n++; if (!ok) { out.stuck++; out.sample.push(['STUCK', kind, s, a.mode, a.x | 0, a.y | 0, Truck.x | 0, Truck.y | 0, +Truck.th.toFixed(1)]); } if (seen.shove) { out.shove++; out.claims[G.st.claims] = (out.claims[G.st.claims] || 0) + 1; } else if (seen.around) out.around++; else out.clear++; out.times.push(t); } }
  out.times.sort((a, b) => a - b); out.times = [out.times[out.times.length >> 1], out.times[out.times.length - 1]]; return out; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script(INIT)
        await pg.goto(GAME.as_uri()); await pg.wait_for_timeout(900); print(await pg.evaluate(JS)); print('errors', errs[:2]); await b.close()
asyncio.run(main())
