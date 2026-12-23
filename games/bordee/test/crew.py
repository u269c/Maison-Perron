# Act II: the hired driver works whole nights on many streets while you sit in a side spot, or drive around in his way.
import os, asyncio, json, pathlib, sys
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
JS = """([seed, id, mode]) => { if (!window.__up) { window.__up = update; update = () => {}; bakeWorld = () => {}; shearBake = () => {}; } const Z = { steer: 0, gas: 0, brake: 0, angle: 0, angStep: 0, e: {}, h: {} }; let inp = Z; readInput = () => inp; Save.d.easy = false; Save.d.cur = 0; window.__calm = mode !== 'busy';
  const s = Save.d.slots[0] = { seed, nights: 0, best: null, coachDone: true }; newCareer(s); s.car.k = 2; s.car.up.quatre = true; hubStreet(); startAct2(); s.car.crew = { id, xp: 0, nights: 0 }; const rnd0 = Math.random; resetNight(seed); G.state = 'play'; G.coach = null; G.crew.at = 1; G.crew.why = '';
  const n = { doors: World.clients.length, his: 0, green: 0, passes: 0, first: null, wall: 0, car: 0, you: 0, waits: 0, still: 0, claims: 0, dead: 0, S: [] }, P = Truck; let t = 0, lx = 0, ly = 0, lt = 0, R = mulberry(seed), next = 0; P.x = 60; P.y = 200 + yo(60); P.th = 0; if (densePen(P.x, P.y, P.th, 0)) { P.y = 264; }
  while (G.state === 'play' && t < 1100) { t += 1/30; P.fuel = 60; P.heat = 0; P.hose = 1; P.stress = 0; G.modal = null; if (mode !== 'alone' && t > next) { next = t + 25; let k = 0; do { P.x = 500 + R() * (WW - 1000); P.y = [LANE_S, LANE_N, 264][R() * 3 | 0] + yo(P.x); P.th = R() < 0.5 ? 0 : Math.PI; } while ((densePen(P.x, P.y, P.th, 0) || (G.crew && Math.hypot(G.crew.x - P.x, G.crew.y - P.y) < 150)) && k++ < 80); P.ang = 0; P.v = 0; P.trail = null; P.pin = null; P.prev = P.wp = null; }
    __up(1/30); const a = G.crew; if (!a || a.st === 'off' || a.st === 'dead') continue; const c = Math.cos(a.th), q = Math.sin(a.th); if (a.x > 60 && a.x < WW - 60) for (const [u, v] of [[-40, -14], [-40, 14], [0, -14], [0, 14], [40, -14], [40, 14], [50, -16], [50, 16]]) { const m = Snow.M[cellAt(a.x + c * u - q * v, a.y + q * u + c * v)]; if (m === 1) { n.wall++; if (n.S.length < 4) n.S.push(['wall', a.st, a.q && a.q.gap.side, a.x | 0, a.y | 0, +a.th.toFixed(2)]); break; } if (m === 2) { n.car++; if (n.S.length < 4) n.S.push(['car', a.st, a.q && a.q.gap.side, a.x | 0, a.y | 0, +a.th.toFixed(2)]); break; } }
    for (const [px, py] of truckPts(P.x, P.y, P.th, P.ang)) { const dx = px - a.x, dy = py - a.y; if (Math.abs(dx * c + dy * q) < 38 && Math.abs(-dx * q + dy * c) < 12) { n.you++; break; } }
    if (a.st === 'idle' || a.st === 'in2' || Math.hypot(a.x - lx, a.y - ly) > 8) { lx = a.x; ly = a.y; lt = t; } else if (t - lt > 40 && a.st !== 'idle' && !(G.min > 305 && G.min < 380)) { n.still++; lt = t; if (n.S.length < 8) n.S.push(['still', a.st, G.min | 0, a.x | 0, a.y | 0, +(a.wait || 0).toFixed(1), a.q && a.q.name]); }
    if (n.first == null && World.clients.filter(his).every((q) => q.everDone)) n.first = G.min | 0; }
  const H0 = World.clients.filter((q) => his(q)); n.his = H0.length; n.green = H0.filter((q) => q.ok).length; n.passes = G.st.crewP || 0; n.claims = G.st.crewC || 0; n.dead = G.crew.st === 'dead' ? 1 : 0; n.red = +G.crew.dmg.toFixed(2); n.wage = G.st.wage; n.err = G.err || ''; return n; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); errs = []
        N = int(sys.argv[1]) if len(sys.argv) > 1 else 6
        for mode in (sys.argv[2:] or ['alone', 'inway', 'busy']):
            for i in range(N):
                pg = await b.new_page(viewport={'width': 960, 'height': 540}); pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script(INIT.replace('window.__flat = true;', '')); await pg.goto(GAME.as_uri()); await pg.wait_for_timeout(600)
                print(mode, ['Réal', 'Ti-Guy', 'Conrad', 'Yvon', 'Lucille', 'Normand'][i % 6], json.dumps(await pg.evaluate(JS, [3000 + i * 37, i % 6, mode]), ensure_ascii=False)); await pg.close()
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
