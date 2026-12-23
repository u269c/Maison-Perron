import os,pathlib,sys; HERE=pathlib.Path(__file__).resolve().parent; K=os.environ.get('KIT',str(HERE/'out'))+'/'; os.makedirs(K,exist_ok=True); sys.path.insert(0,str(HERE.parents[1]/'test'))
import asyncio,sys,os,base64; pass
from rig import Rig
async def main():
    os.makedirs(K+'hist',exist_ok=True)
    async with Rig(seed=5) as r:
        await r.js("{DBG.enter();DBG.start({y:2039});0}")
        for y in range(1965,2040):
            k=await r.js("y=>HIST[y].p",y); n=k+(str(y) if k in('pont','mat','poutre') else '')
            if not os.path.exists(f'{K}hist/{n}.png'): open(f'{K}hist/{n}.png','wb').write(base64.b64decode((await r.js("([k,y])=>{const c=document.createElement('canvas');c.width=420;c.height=270;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(histPic(k,y),0,0,420,270);return c.toDataURL('image/png')}",[k,y])).split(',')[1]))
asyncio.run(main())
