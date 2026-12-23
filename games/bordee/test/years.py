"""v0.21: every winter from 1965 to 2040 plans, prices, talks and draws without an error. GAME=path python3 years.py"""
import os, asyncio, sys, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig import Rig
async def main():
    async with Rig(seed=5) as r:
        j = r.js; await j("document.fonts.ready.then(()=>0)"); await j("DBG.on=true;0")
        out = await j("""()=>{const R=[],bad=[];for(let y=1965;y<=2040;y++){try{DBG.start({seed:777+y,y,k:0,cash:300,act:2,doors:10,crew:4,up:[]});const c=cr();const cm=c.plan.map(p=>p.cm),pk=Math.max(...c.plan.map(p=>Math.max(...(p.b||p.w||[]).map(b=>b.r||0),0)));
          if(cm.some(v=>!(v>=3&&v<=45)))bad.push([y,'cm',cm]);for(let i=1;i<c.plan.length;i++)if(c.plan[i].d<=c.plan[i-1].d)bad.push([y,'dates']);
          const L=homeLines(c);for(const l of L)if(!l.s||/undefined|NaN|\\[object|null/.test(l.s+l.w))bad.push([y,'line',l]);
          for(const N of NEWS){const S=STORY[N]||N;if(S&&typeof S==='object'&&S.t){let ok=true;try{ok=newsFits(N,y)}catch(e){}if(!ok)continue;try{const t=typeof S.t==='function'?S.t():S.t;if(/undefined|NaN/.test(String(t)))bad.push([y,N,'t',t])}catch(e){bad.push([y,typeof N==='string'?N:'?',String(e)])}}}
          H.open=null;for(let i=0;i<4;i++)QA.frame();QA.draw&&QA.draw();c.k=8;G.state='winter';QA.draw();QA.frame();
          R.push([y,c.cmY,cm.reduce((a,b)=>a+b,0),Math.max(...cm),c.plan.filter(p=>p.leg||p.ice).length,money(31)])}catch(e){bad.push([y,'CRASH',String(e.stack||e).slice(0,300)])}}return {R,bad}}""")
        for q in out['R'][::5]: print(q)
        print('bad', len(out['bad'])); [print(b) for b in out['bad'][:12]]; print(r.errs[:3])
asyncio.run(main())
