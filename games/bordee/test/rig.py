"""QA rig. Open the real game headless, drive it with a fake pad (window.QA from pilot.js), take screenshots.
   async with Rig() as r: await r.js("..."); await r.shot("name", folder)"""
import os, asyncio, os, pathlib, fcntl
from playwright.async_api import async_playwright
ROOT = pathlib.Path(__file__).resolve().parent; GAME = pathlib.Path(os.environ.get('GAME', ROOT.parent / 'bordee.html'))
class Rig:
    def __init__(self, live=True, seed=None, fast=True): self.live, self.seed, self.fast, self.errs = live, seed, fast, []
    async def __aenter__(self):
        # two cores for everybody: at most 4 open rigs at once, the others wait here
        self.lk = None
        while self.lk is None:
            for i in range(int(os.environ.get('RIGS', 4))):
                f = open(f'/tmp/rig{os.environ.get("POOL", "")}{i}.lock', 'w')
                try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB); self.lk = f; break
                except OSError: f.close()
            if self.lk is None: await asyncio.sleep(1)
        self.p = await async_playwright().start(); self.b = await self.p.chromium.launch(channel='chrome', args=['--autoplay-policy=no-user-gesture-required', '--mute-audio'])
        self.pg = await self.b.new_page(viewport={'width': 960, 'height': 540}); self.pg.on('pageerror', lambda e: self.errs.append(str(e.stack or e)[:500])); self.pg.set_default_timeout(0)
        if self.seed is not None: await self.pg.add_init_script("{let s=%d>>>0;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}" % self.seed)
        if not self.live: await self.pg.add_init_script("window.__calm=true")
        await self.pg.goto(GAME.as_uri()); await self.pg.wait_for_timeout(500); await self.pg.evaluate("(s)=>{const e=document.createElement('script');e.textContent=s;document.body.appendChild(e)}", (ROOT / 'pilot.js').read_text())
        if self.fast: await self.pg.evaluate("window.__bake=bakeWorld;window.__shear=shearBake;bakeWorld=()=>{Bake.wins=[];Bake.doors=[];Bake.shops=[]};shearBake=()=>{}")   # no art: about 3x faster to start a night. Use fast=False for screenshots
        return self
    async def js(self, code, arg=None): return await self.pg.evaluate(code, arg)
    async def shot(self, name, folder='shots'):
        d = ROOT / folder; d.mkdir(parents=True, exist_ok=True); await self.pg.evaluate("QA.draw()"); f = d / f'{name}.png'; await self.pg.screenshot(path=str(f)); return str(f)
    async def __aexit__(self, *a):
        try: await self.b.close(); await self.p.stop()
        finally: self.lk.close()
