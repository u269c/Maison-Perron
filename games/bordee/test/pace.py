# How often does something nice happen? A bot plays the first nights of a career at three levels of skill, on a live street, and
# we measure the seconds between rewards. Tiny = grades and coins, small = everything that shows its own banner.
import os, asyncio, json, pathlib, sys
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0].replace('window.__calm = true;', '')
BAL = open(HERE / 'balance.py').read().split('JS = """')[1].split('"""')[0]
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
RUN = BAL.replace("Save.d.slots[0] = { seed, nights: 0, wins: lvl, best: null, coachDone: true };", "if (!Save.d.slots[0] || Save.d.slots[0].seed !== seed) { Save.d.slots[0] = { seed, nights: 0, best: null, coachDone: true }; newCareer(Save.d.slots[0]); }")
RUN = RUN.replace("pass < 2 && c.state !== 'done' &&", "pass < (R() < 0.45 ? 3 : 2) && (c.state !== 'done' || pass > 0) &&").replace("x: g.x + 28, y: y0, th", "x: g.x + 28 + (pass ? (pass > 1 ? 8 : -8) : 0), y: y0, th")
# between doors it also does what people do: honks, hits a can, now and then a side job
RUN = RUN.replace("step({ ...Z, gas: 0.35 }); P.v = 0;", "step({ ...Z, gas: 0.35, e: { tri: R() < 0.004 } }); P.v = 0; if (R() < 0.0006) { const q = World.cans.find((z) => !z.fly); if (q) { q.fly = []; trCans(q.n); } } if (R() < 0.0005) { const j = G.jobs.find((z) => z.state === 'open'); if (j) { j.state = 'done'; j.cov = 1; G.st.side += j.pay; G.st.sideN++; G.cash += j.pay; bump('side'); } }")
RUN = RUN.replace("const s = G.st; return {", "const s = G.st; const sm = Pace.log.filter((q) => q[1] > 0).map((q) => q[0]), all = Pace.log.map((q) => q[0]), T0 = G.t - guard / 30, gaps = (A) => { const B = [T0, ...A, G.t], D = []; for (let i = 1; i < B.length; i++) D.push(B[i] - B[i - 1]); return D.sort((a, b) => a - b); }; const g1 = gaps(sm); return { small: sm.length, every: +((G.t - T0) / Math.max(1, sm.length)).toFixed(0), worst: g1[g1.length - 1] | 0, tiny: all.length, grades: Rw.grades.join('/'), chain: Rw.best || 0, bets: s.bets || 0, offers: Rw.flashN, what: Pace.log.filter((q) => q[1] > 0).map((q) => q[2]),")
NEXT = "() => { const c = cr(); hubStreet(); if (c.news) c.news.r = 'x'; c.dmg = {}; if (c.k >= 8) nextWinter(); c.eve = 0; }"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); errs = []
        for name, lost, hits in (('beginner', 55, 0.08), ('ok', 32, 0.04), ('good', 16, 0.0)):
            if len(sys.argv) > 2 and sys.argv[2] != name: continue
            pg = await b.new_page(viewport={'width': 960, 'height': 540}); pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script(INIT); await pg.goto(GAME.as_uri()); await pg.wait_for_timeout(700)
            for n in range(int(sys.argv[1]) if len(sys.argv) > 1 else 5):
                r = await pg.evaluate(RUN, [0, lost, 4242, hits]); w = r.pop('what'); await pg.evaluate(NEXT); print(f"{name:8s} night {n+1}: one every {r['every']} s, longest wait {r['worst']} s, {r['small']} small, {r['tiny']-r['small']} tiny | grades {r['grades']} chain {r['chain']} bets {r['bets']} $ flash {r['offers']} net {r['net']}"); 
                if n == 0: print('   ', ' · '.join(w)[:600])
            await pg.close()
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
