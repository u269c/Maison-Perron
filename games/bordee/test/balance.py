# Plays whole nights at three speeds and prints what they earn. The driver back-drags doors for real; the trips between
# doors and the fumbling are time lost (seconds per door). Usage: balance.py [streets per case]
import os, asyncio, json, pathlib, sys
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
JS = """([lvl, lost, seed, hits]) => {
  window.__flat = false; if (!window.__up) { window.__up = update; update = () => {}; window.__ri = readInput; bakeWorld = () => {}; shearBake = () => {}; }
  const Z = { steer: 0, gas: 0, brake: 0, angle: 0, angStep: 0, e: {}, h: {} }; let inp = Z; readInput = () => inp;
  Save.d.easy = false; Save.d.cur = 0; Save.d.slots[0] = { seed, nights: 0, wins: lvl, best: null, coachDone: true }; resetNight(seed); G.state = 'play'; G.coach = null;
  const dt = 1/30, P = Truck, R = mulberry(seed); let guard = 0, k = 0, cash0 = G.cash; const step = (i) => { inp = i; for (const a of G.agents) a.billed = true; __up(dt); guard++; if (G.modal) { if (G.modal.kind === 'heat') { G.modal = null; P.heat = 0; } else { G.cash -= 4; G.st.repairs += 4; P.hose = 0.5; P.stress = 0; G.skip = 25; G.modal = null; } } };
  const park = () => { P.v = 0; P.prev = null; P.wp = null; P.trail = null; P.pin = null; P.down = false; P.load = 0; };
  const order = World.clients.slice().sort((a, b) => a.gap.x - b.gap.x); let dir = 1, at = 0;
  while (G.state === 'play' && guard < 40000) {
    const c = order[at], g = c.gap, N = g.side === 'n', o = yo(g.x + 28);
    at += dir; if (at < 0 || at >= order.length) { dir = -dir; at += 2 * dir; at = Math.max(0, Math.min(order.length - 1, at)); }
    const T0 = lost * (0.7 + R() * 0.6); park(); P.x = g.x + 28; P.y = 264 + o; P.th = 0; for (let t = 0; t < T0 && G.state === 'play'; t += dt) { step({ ...Z, gas: 0.35 }); P.v = 0; P.fuel = Math.max(P.fuel, 12); }
    if (G.state !== 'play' || c.state === 'done') continue;
    if (R() < hits) { G.cash -= 15; G.st.claims += 15; }
    const cl = c.cells.map(i => (i / GW | 0) * CS), edge = N ? Math.min(...cl) : Math.max(...cl);
    for (let pass = 0; pass < 2 && c.state !== 'done' && G.state === 'play'; pass++) {
      let y0 = null; for (let q = 56; q < 84 && y0 == null; q += 2) { const y = N ? edge + q : edge - q; if (!blockedAt(g.x + 28, y, N ? -Math.PI/2 : Math.PI/2, 0)) y0 = y; } if (y0 == null) break;
      park(); Object.assign(P, { x: g.x + 28, y: y0, th: N ? -Math.PI/2 : Math.PI/2, vh: null, ang: 0, down: true, rev: false, steer: 0 });
      for (let q = 0; q < 420 && G.state === 'play'; q++) { step({ ...Z, brake: 1 }); if (N ? P.y > 272 + o : P.y < 256 + o) break; }
      P.load = 0;
    }
  }
  const s = G.st; return { net: +nightNet(s).toFixed(1), doors: World.clients.length, green: s.done, half: s.half, passes: s.passes, gas: +s.fuelCost.toFixed(1), L: Math.round(s.litres), compl: s.compl, fell: Math.round(G.fell), state: G.state };
}"""
async def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 4
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome')
        for lvl in ([int(sys.argv[2])] if len(sys.argv) > 2 else (0, 1, 2)):
            for name, lost, hits in (('beginner', 55, 0.08), ('ok', 32, 0.04), ('good', 16, 0.0)):
                rows = []
                for i in range(n):
                    pg = await b.new_page(); await pg.add_init_script(INIT); await pg.goto(GAME.as_uri()); await pg.wait_for_timeout(700)
                    rows.append(await pg.evaluate(JS, [lvl, lost, 1000 + i * 77, hits])); await pg.close()
                a = lambda k: round(sum(r[k] for r in rows) / n, 1)
                print(f"storm {lvl} ({rows[0]['fell']} cm) {name:9s} net {a('net'):6} $  [{min(r['net'] for r in rows)} .. {max(r['net'] for r in rows)}]  green {a('green')}/{a('doors')} half {a('half')} passes {a('passes')} gas {a('gas')} $ ({a('L')} L) complaints {a('compl')} {rows[0]['state']}", flush=True)
        await b.close()
asyncio.run(main())
