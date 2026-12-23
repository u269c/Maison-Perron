"""opens the .html in Chrome: no stray text, no error, the game starts; plays the .mp3 in an <audio>"""
import asyncio,sys,pathlib
from playwright.async_api import async_playwright
async def main(p0):
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome',args=['--autoplay-policy=no-user-gesture-required','--allow-file-access-from-files']); g=await b.new_page(viewport={'width':1280,'height':720}); E=[]; g.on('pageerror',lambda e:E.append(str(e))); await g.goto(p0.as_uri()); await g.wait_for_timeout(2500)
        print('mode',await g.evaluate("document.compatMode"),'| charset',await g.evaluate("document.characterSet"),'| text',repr((await g.evaluate("document.body.innerText")).strip()[:80]),'| canvas',await g.evaluate("(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"),'| errors',E); await g.screenshot(path='/tmp/poly.png')
        print('audio',await g.evaluate("""u=>new Promise(r=>{const a=document.createElement('audio');a.src=u;a.oncanplay=()=>r(['plays',a.duration]);a.onerror=()=>r(['error',a.error&&a.error.message]);setTimeout(()=>r('timeout'),8000)})""",p0.with_suffix('.mp3').as_uri())); await b.close(); return not E
asyncio.run(main(pathlib.Path(sys.argv[1]).resolve()))
