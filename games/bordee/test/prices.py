# every answer on every card: what the price tag says. Lists the choices that aren't one.
import os, asyncio,sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig import Rig
async def main():
    async with Rig(seed=5) as r:
        A=await r.js("""()=>{QA.dt=1/60;DBG.enter();DBG.co(1978,1,9,8);const O=[],c=cr();c.crew=c.crew||{id:0,xp:5};c.loan=100;c.mis={n:'X',v:200};c.owe=[{i:0,v:30}];c.ret=0;c.rn={n:['A'],v:40};const L=[...Object.keys(STORY).map(s=>({s})),...NEWS.map((_,i)=>({i}))];const j0=JSON.stringify(cr());for(const n of L){c.news={...n,r:null};let N=cardOf(c),p;try{p=cardPrices(N)}catch(e){p=['ERR '+e.message]}O.push([n.s||n.i,N.b?2:1,...p.map(q=>Array.isArray(q)?q.map(z=>z[0]).join(' · '):q)])}c.news=null;const bad=L.filter(n=>0);return [O,JSON.stringify({...cr(),news:0}).length===JSON.stringify({...JSON.parse(j0),news:0}).length,G.err]}""")
        same=[o for o in A[0] if o[1]==2 and o[2]==o[3]]
        if '-v' in sys.argv:
            for o in A[0]: print(o)
        print('cards',len(A[0]),'| both answers the same:',len(same),'| nothing leaked:',A[1],A[2]); print('\n'.join(map(str,same)))
asyncio.run(main())
