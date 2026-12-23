import os, asyncio, json
from playwright.async_api import async_playwright
INIT = open('/home/claude/bordee/test/run.py').read().split('INIT = """')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = await b.new_page(viewport={'width': 960, 'height': 540}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e.stack)))
        await pg.add_init_script(INIT); await pg.goto('file:///home/claude/bordee/out/bordee.html'); await pg.wait_for_timeout(1200)
        await pg.evaluate("__reset(); __G.state='play'"); await pg.wait_for_timeout(300)
        print('coach at start', await pg.evaluate("__G.coach && __G.coach.stage"))
        # client 0: north driveway at x 250..306. Teleport nose-in at the back, blade down, back-drag out to the road.
        await pg.evaluate("__G.min=300; Object.assign(__T,{x:World.clients[0].gap.x+28,y:92,th:-Math.PI/2,v:0,down:true,ang:0,prev:null,load:0}); __G.camX=Math.max(0,World.clients[0].gap.x-250)")
        await pg.wait_for_timeout(200)
        print('coach inside, blade down', await pg.evaluate("__G.coach && __G.coach.stage"))
        await pg.evaluate("__press(6,1)"); await pg.wait_for_timeout(400)
        for i in range(80):
            await pg.wait_for_timeout(100)
            y = await pg.evaluate("__T.y")
            if y > 330: break
        await pg.evaluate("__press(6,0)"); await pg.wait_for_timeout(600)
        st = await pg.evaluate("({y:__T.y, load:__T.load, v:__T.v, coach: __G.coach && __G.coach.stage})"); print('after drag', st)
        await pg.screenshot(path='/home/claude/bordee/test/12_drag.png')
        await pg.evaluate("__press(0,1)"); await pg.wait_for_timeout(150); await pg.evaluate("__press(0,0)"); await pg.wait_for_timeout(1500)
        c = await pg.evaluate("__G.st && JSON.stringify((()=>{const c=window.World?World.clients[0]:null; return c&&{d:c.depth,m:c.mouth,s:c.state}})())")
        print('client0', c, 'coach', await pg.evaluate("__G.coach && __G.coach.stage"))
        await pg.screenshot(path='/home/claude/bordee/test/13_after.png')
        print(errs[:5]); await b.close()
asyncio.run(main())
