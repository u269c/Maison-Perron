# The career. 1) 800 winters planned: eight storms, dates in order, bursts inside the night, never in the plow's hour, the right
# amount of snow. 2) A bot plays whole winters at three speeds, repairs, buys gear: is the 4x4 a goal, not a gift? 3) The cheats:
# sell every flat rate and stay home; drive with a wreck forever; save and reload; restart the night.
import os, asyncio, json, pathlib, sys
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
INIT = open(HERE / 'run.py').read().split('INIT = """')[1].split('"""')[0]
BAL = open(HERE / 'balance.py').read().split('JS = """')[1].split('"""')[0]
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
PLAN = """() => { const bad = [], cm = [[], [], []], len = []; for (let s = 1; s <= 800; s++) { const c = { y: 1965 + s % 5, wn: s % 5 }; planWinter(c, s * 7919); if (c.plan.length !== 8) bad.push('n'); c.plan.forEach((p, i) => { if (i && p.d <= c.plan[i - 1].d) bad.push('date'); let m = -1, t = p.d0; for (const [a, b, r] of p.b) { if (a < 0 || a >= b || a <= m && m > 0 || b > 307) bad.push([s, i, p.b]); m = b; t += (b - a) / 60 * r; } if (Math.abs(t - p.cm) > 1.6) bad.push(['cm', s, i, p.cm, +t.toFixed(1)]); cm[p.z].push(p.cm); }); len.push(c.plan[7].d); } return { bad: bad.length, sample: bad.slice(0, 4), cm: cm.map((a) => [a.length, Math.min(...a), Math.max(...a)]), days: [Math.min(...len), Math.max(...len)] }; }"""
# the balance bot, on the street the career already set up
RUN = BAL.replace("Save.d.slots[0] = { seed, nights: 0, wins: lvl, best: null, coachDone: true };", "if (!Save.d.slots[0] || Save.d.slots[0].seed !== seed) { Save.d.slots[0] = { seed, nights: 0, best: null, coachDone: true }; newCareer(Save.d.slots[0]); }").replace("cash0 = G.cash;", "cash0 = G.cash; if (!Save.d.slots[0].car) throw 'no career';")
SPEND = """(tour) => { const c = cr(); hubStreet(); if (c.news && !c.news.r) c.news.r = (cardOf(c)[Math.random() < 0.5 ? 'a' : 'b'] || cardOf(c).a)[1](); while (c.eve > 0) { const e = c.eve; evening(worst() && worst().cost > 14 ? 'truck' : tour && doorOdds() > 0.4 ? 'portes' : 'toit'); if (c.eve === e) evening('toit'); } for (const g of carGarage().sort((a, b) => b.cost - a.cost)) if (canPay(g.cost)) { pay(g.cost); c.dmg[g.k] = 0; } for (const q of World.clients) if (raiseOdds(q) > 0.6) askRaise(q); for (const g of GEAR) if (['pneus', 'ailes', 'hose', 'quatre'].includes(g.k) && !own(g.k) && c.cash > g.cost + 20) { pay(g.cost); c.up[g.k] = true; } if (c.k >= 8) { const y = c.y; nextWinter(); return 'winter ' + y; } return c.k; }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome'); errs = []
        async def page():
            pg = await b.new_page(viewport={'width': 960, 'height': 540}); pg.on('pageerror', lambda e: errs.append(str(e))); await pg.add_init_script(INIT); await pg.goto(GAME.as_uri()); await pg.wait_for_timeout(700); return pg
        pg = await page(); print('plans', json.dumps(await pg.evaluate(PLAN))); await pg.close()
        only = sys.argv[2] if len(sys.argv) > 2 else None   # career.py [nights] [beginner|ok|good|none]
        for name, lost, hits in (('beginner', 55, 0.08), ('ok', 32, 0.04), ('good', 16, 0.0)):
            if only and name != only: continue
            pg = await page(); nights, got = [], None
            for n in range(int(sys.argv[1]) if len(sys.argv) > 1 else 16):
                r = await pg.evaluate(RUN, [0, lost, 4242, hits]); await pg.evaluate(SPEND, True); cash, four, cl, y = await pg.evaluate("[cr().cash, own('quatre'), World.clients.length, cr().y]"); nights.append(f"{r['net']:.0f}/{cash:.0f}"); got = got or (n + 1 if four else None)
            print(f"{name:9s} net/cash per night: {' '.join(nights)} | clients {cl} | 4x4 after night {got} | gear {await pg.evaluate('Object.keys(cr().up).join()')}"); await pg.close()
        pg = await page()
        print('stay home', await pg.evaluate("""() => { Save.d.cur = 0; const s = Save.d.slots[0] = { seed: 77, nights: 0, coachDone: true }; newCareer(s); const c0 = s.car; c0.k = 1; hubStreet(); const a = c0.cash; for (const q of World.clients) { H.sure = q.gap.x; askForf(q); } const b1 = c0.cash; while (c0.k < 8) { resetNight(77); G.state = 'play'; G.coach = null; G.min = 539.99; endNight(); } return { start: a, sold: b1, end: c0.cash, clients: World.clients.length - c0.lost.length }; }"""))
        print('reload  ', await pg.evaluate("""() => { const s = Save.d.slots[0] = { seed: 78, nights: 0, coachDone: true }; newCareer(s); s.car.cash = 50; s.car.dmg = { body: 0.4 }; s.car.hist.push({}); resetNight(78); G.cash += 500; Truck.dmg.body = 0.9; resetNight(78); const a = [G.cash, Truck.dmg.body]; Save.store(); const back = JSON.parse(localStorage.getItem('bordee.v1')).slots[0].car; return { restart: a, saved: [back.cash, back.dmg.body, back.plan.length] }; }"""))
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
