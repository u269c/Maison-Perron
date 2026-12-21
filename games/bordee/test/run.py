import asyncio, sys, json
from playwright.async_api import async_playwright
import pathlib
HERE = pathlib.Path(__file__).resolve().parent
GAME = (HERE.parent / 'bordee.html').as_uri()   # build it first: python3 tools/build.py
FILE = GAME
INIT = """
window.__pad = { axes:[0,0,0,0], buttons: Array.from({length:18}, () => ({pressed:false, value:0})), connected:true, id:'DualSense Wireless Controller (STANDARD GAMEPAD)', mapping:'standard', vibrationActuator:null, index:0 };
navigator.getGamepads = () => [window.__pad];
window.__press = (i, v=1) => { __pad.buttons[i].pressed = v > 0.5; __pad.buttons[i].value = v; };
window.__ft = []; const _raf = window.requestAnimationFrame; let _l = performance.now();
window.requestAnimationFrame = (f) => _raf((t) => { const n = performance.now(); __ft.push(n - _l); _l = n; f(t); });
"""
async def main():
    (HERE / 'shots').mkdir(exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 960, 'height': 540})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' else None)
        await pg.add_init_script(INIT); await pg.goto(FILE); await pg.wait_for_timeout(1500)
        async def tap(i, ms=120):
            await pg.evaluate(f'__press({i},1)'); await pg.wait_for_timeout(ms); await pg.evaluate(f'__press({i},0)'); await pg.wait_for_timeout(ms)
        async def shot(n): await pg.screenshot(path=str(HERE / 'shots' / f'{n}.png'))
        await shot('01_title')
        await tap(13); await tap(0); await pg.wait_for_timeout(300); await shot('02_controls'); await tap(0)
        await tap(12); await tap(0); await pg.wait_for_timeout(400); await shot('03_intro'); await tap(0); await pg.wait_for_timeout(2200); await shot('03b_howto'); await tap(0); await pg.wait_for_timeout(500)
        await shot('04_play_start')
        # drive: blade down, angle right, gas
        await tap(0); await pg.evaluate('__pad.axes[2]=0.7'); await pg.evaluate('__press(7,0.8)'); await pg.wait_for_timeout(4000)
        await shot('05_plowing')
        st = await pg.evaluate('({x:__T.x, y:__T.y, v:__T.v, load:__T.load, down:__T.down, min:__G.min, moved:__G.st.moved, cast:__G.st.castMax, fps: __ft.slice(-60).reduce((a,b)=>a+b,0)/60})')
        print('after 4s', json.dumps(st))
        await pg.evaluate('__press(7,0)'); await pg.evaluate('__press(6,1)'); await pg.wait_for_timeout(1500); await pg.evaluate('__press(6,0)')
        # jump the clock: the city plow
        await pg.evaluate('__G.min = 329; __T.x = 1300; __T.y = 236; __T.th=0; __T.v=0; __T.down=false')
        await pg.wait_for_timeout(6000); await shot('06_cityplow')
        await pg.evaluate('__G.min = 150'); await pg.wait_for_timeout(300)
        await pg.evaluate('__T.x = 2420; __T.y = 292; __T.th=0; __T.v=0; __G.camX = 2000'); await pg.wait_for_timeout(1500); await shot('07_stuck')
        await tap(2); await pg.wait_for_timeout(400); await shot('08_list'); await tap(2)
        await pg.evaluate('__G.min = 270; __T.down = true; __T.stress = 5; __T.x = 600; __T.y = 292; __T.th = 0'); await pg.evaluate('__press(7,1)'); await pg.wait_for_timeout(5000); await pg.evaluate('__press(7,0)')
        await shot('09_break')
        await tap(1); await pg.wait_for_timeout(3000)
        await pg.evaluate('__G.min = 538'); await pg.wait_for_timeout(4000); await shot('10_report')
        await tap(0); await pg.wait_for_timeout(500); await shot('11_almanac')
        ft = await pg.evaluate('__ft.slice(30)'); ft = sorted(ft)
        print('frame ms median', ft[len(ft)//2], 'p95', ft[int(len(ft)*0.95)])
        print('errors', errs[:10])
        await b.close()
asyncio.run(main())
