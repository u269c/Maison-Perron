import os, asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e.stack))); pg.on('console', lambda m: errs.append(m.type+':'+m.text))
        await pg.goto('file:///home/claude/bordee/out/bordee.html'); await pg.wait_for_timeout(2000)
        print(errs[:10]); print(await pg.evaluate('typeof __G'), await pg.evaluate('window.__G && __G.state'))
        await pg.screenshot(path='test/00.png'); await b.close()
asyncio.run(main())
