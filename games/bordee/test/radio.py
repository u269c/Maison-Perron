# The radio against a fake directory and fake streams: tuning, band change, dead stations skipped, off, and no network at all.
import os, asyncio, json, pathlib, struct, math
from playwright.async_api import async_playwright
HERE = pathlib.Path(__file__).resolve().parent
GAME = HERE.parent / 'bordee.html'
if not GAME.exists(): GAME = HERE.parent / 'out' / 'bordee.html'
N = 8000 * 20; WAV = b'RIFF' + struct.pack('<I', 36 + N) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, 1, 8000, 8000, 1, 8) + b'data' + struct.pack('<I', N) + bytes(128 + int(40 * math.sin(i / 3)) for i in range(N))
def st(n, u, **k): return dict(stationuuid=n, name=n, url_resolved=u, hls=0, state='', tags='', geo_lat=None, geo_long=None, **k)
CA = [st('CHOM 97.7', 'https://dead.example/a'), st('CKUT 90.3 FM', 'https://live.example/ckut'), st('Toronto Hits', 'https://live.example/to'), st('Insecure', 'http://live.example/x'), dict(st('Radio Québec Ville', 'https://live.example/qc'), state='Quebec')]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--autoplay-policy=no-user-gesture-required'])
        for net in (True, False):
            pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs = []; calls = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            async def api(r):
                calls.append(r.request.url)
                if not net: return await r.abort()
                await r.fulfill(json=(CA if 'countrycode=CA' in r.request.url else [st('FIP', 'https://live.example/fip')]) if '/search' in r.request.url else {}, headers={'access-control-allow-origin': '*'})
            async def live(r): await (r.fulfill(body=WAV, content_type='audio/wav') if net else r.abort())
            await pg.route('**/*api.radio-browser.info/**', api); await pg.route('https://live.example/**', live); await pg.route('https://dead.example/**', lambda r: r.fulfill(status=404))
            await pg.goto(GAME.as_uri()); await pg.wait_for_timeout(800); print('calls before the knob:', len(calls)); await pg.evaluate("Save.d.slots[0]={seed:33,nights:0,wins:0,coachDone:true};resetNight(33);G.state='play';G.hint=0")
            info = "[Radio.on, Radio.st, Radio.name||'', BANDS[Radio.band][0], Radio.el ? !Radio.el.paused : null, (Radio.lists['Montréal']||[]).map(s=>s.name)]"
            await pg.keyboard.press('v', delay=60); await pg.wait_for_timeout(2500); print('on ', await pg.evaluate(info)); await pg.screenshot(path=str(HERE / f'radio_{int(net)}.png'))
            if net:
                await pg.keyboard.press('c', delay=60); await pg.wait_for_timeout(1200); print('band', await pg.evaluate(info)); await pg.keyboard.press('c', delay=60); await pg.wait_for_timeout(1200); print('band', await pg.evaluate(info)); await pg.keyboard.press('v', delay=60); await pg.wait_for_timeout(300); print('off ', await pg.evaluate(info))
            print('errors', errs[:2]); await pg.close()
        await b.close()
asyncio.run(main())
