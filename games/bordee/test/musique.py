"""the right tune on every screen, no stacking, notes keep coming; every bar adds up"""
import os, asyncio,sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig import Rig
async def main():
    left=0
    async with Rig(seed=5) as r:
        def ok(n,b,*x):
            nonlocal left; left+=not b; print('ok ' if b else 'BUG',n,*x)
        q=await r.js("()=>{const o=[];for(const [id,S] of Object.entries(SONGS))for(const p of 'ABCD')if(S[p]){const b=S[p][0].split('|');if(b.length!==S[p][1].split(' ').length)o.push(id+p);b.forEach((x,i)=>{if(Mus.parse(x,S.k).len!==S.bar)o.push(id+p+i)})}return o}"); ok('every bar adds up',not q,q)
        await r.js("{Audio.wake();DBG.enter();window.NN=0;const f=Mus.note;Mus.note=function(...a){NN++;return f.apply(this,a)};0}")
        W=[("1965",'cuis1',"DBG.start({y:1966,k:4})"),("1995",'cuis2',"DBG.start({y:1995,k:1,act:2,doors:8})"),("2035",'cuis3',"DBG.start({y:2035,k:4,act:2,doors:8})"),("night",None,"DBG.start({y:1966,k:1,night:1})"),("title",'reel',"G.state='title'"),("office",'bureau',"{DBG.co(1980,0,6,5);openHub();cr().news=null;H.open='bureau'}"),("parade",'parade',"startParade()"),("skip",'hivers',"{DBG.co(1973,0,6,5);cr().k=8;hubStreet();startSkip(5)}"),("green sky",'nuit',"{DBG.start({y:1988,k:7,act:2,doors:9,night:1});G.min=290;G.modal=null}")]
        for n,w,c in W:
            g=await r.js("async c=>{Audio.musicOn=true;eval(c);DBG.open=false;if(G.state==='play')Audio.musicOn=false;NN=0;for(let i=0;i<30;i++){Mus.tick();await new Promise(s=>setTimeout(s,40))}return [Mus.id,NN,Audio.ac.state]}",c); ok(n,g[0]==w and (g[1]>2)==(w is not None),g)
        g=await r.js("async()=>{Save.d.nomus=1;Mus.tick();const a=Mus.id;Save.d.nomus=0;return a}"); ok('off is off',g is None)
        await r.js("{DBG.on=false;G.state='title';G.sel=7;0}"); await r.shot('title','shots/v28'); print('left:',left,r.errs[:3])
asyncio.run(main())
