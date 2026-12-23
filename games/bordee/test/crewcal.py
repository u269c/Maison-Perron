"""What one hired driver really does with n doors and c cm, you being nowhere. Used to set odds() in fleet.js."""
import os, asyncio, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig import Rig
async def one(r, id, n, cm, seed):
    return await r.js("""([id,n,cm,seed])=>{DBG.on=true;DBG.start({seed,y:1968,k:3,cash:900,act:2,doors:12,crew:id,up:[]});const c=cr(),p=c.plan.slice().sort((a,b)=>Math.abs(a.cm-cm)-Math.abs(b.cm-cm))[0];c.k=c.plan.indexOf(p);window.__nodawn=1;startNight();G.modal=null;const D=World.clients.slice().sort((a,b)=>b.gap.x-a.gap.x);c.asg={};D.slice(0,n).forEach(q=>c.asg[q.gap.x]=1);if(G.crew)Object.assign(G.crew,{at:2,why:'',call:false});Truck.x=150;Truck.y=190+yo(150);
      for(let i=0;i<60000&&G.min<539.7;i++){G.modal=null;Truck.v=0;Truck.fuel=50;QA.frame()}clientsCheck();const H=World.clients.filter(q=>c.asg[q.gap.x]);return [GUYS[id].n,GUYS[id].v,GUYS[id].s,p.cm,n,H.filter(q=>q.ok).length,H.filter(q=>!q.ok&&q.everDone).length,+odds(GUYS[id].v,GUYS[id].s,p.cm,n).toFixed(2),H.reduce((a,q)=>a+(q.passes||0),0),G.crew&&G.crew.st,G.crew&&+G.crew.dmg.toFixed(2)]}""", [id, n, cm, seed])
async def main():
    sem = asyncio.Semaphore(2); J = [(i, n, cm, 777 + 131 * i) for i in (2, 4, 1, 5) for n in (4, 6) for cm in (11, 15, 20)]
    async def w(k):
        async with Rig(seed=9) as r:
            for j in J[k::2]: print(await one(r, *j), flush=True)
    await asyncio.gather(w(0), w(1))
asyncio.run(main())
