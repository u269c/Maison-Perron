# the three ways to grow, same street, same trucks, same hands: comp.py SEEDS NIGHTS
import os, asyncio,json,sys,time,os
os.environ.setdefault('POOL','c'); os.environ.setdefault('RIGS','2')
from rig import Rig
P="""window.PERSONA=(n,path,pas)=>{const B=QA.basic({passes:pas}),t0=B.turn;return Object.assign(B,{path,turn(){
 const s=World.clients.filter(q=>q.sig&&q.sig!=='ok'&&q.state==='done'&&!(q._sg>G.min)),mine=QA.todo().filter(q=>!(q._skip>G.min));
 if(s.length&&(!mine.length||pas>1&&s.length>2)){const q=QA.nearest(s);q._sg=G.min+12;QA.goX(q.gap.x+28,{P:this,v:6});QA.wait(1.5);return}
 return t0.call(this)},
 hub(){if(carGarage().length||cr().hose<1){QA.pick('garage');QA.tap('x');QA.tap('o')}QA.pick('cal');for(let i=0;i<3&&cr().eve>0;i++){QA.row(hearts()<3?evesNow().length-1:0);QA.tap('x')}QA.tap('o');if(path==='cle'&&!cr().crew){QA.pick('crew');QA.row(0);QA.tap('x');QA.tap('o')}}})};0"""
async def one(seed,path,pas,nights,out):
    async with Rig(seed=seed) as r:
        await r.js(P)
        await r.js("""([seed,path,pas])=>{QA.batch();DBG.enter();DBG.start({seed,y:1968,k:0,cash:200,act:1,doors:8,tks:[['rouge',{blade:'ailes'}],['comete',{blade:'ailes',tire:'recape',hyd:'pompe'}]]});startAct2(path);cr().actN=0;H.open=null;DBG.open=false;QA.P=PERSONA(0,path,pas)}""",[seed,path,pas])
        c0=200
        for k in range(nights):
            try:
                ok=await r.js("QA.toNight(QA.P)")
                if not ok: out(dict(path=path,pas=pas,seed=seed,k=k,BLOCKED=await r.js("[G.state,H.open,G.err||'']"))); return
                d=await r.js("QA.playNight(QA.P,{max:1500})")
                b=await r.js("({n:World.clients.length,esc:G.st.esc||0,sig:G.st.sig||0,wage:G.st.wage||0,prem:G.st.prem||0,crew:G.crew?G.crew.doors:0,rep:cr().rep,mood:World.clients.reduce((a,q)=>a+moodOf(q),0)/World.clients.length})")
                out(dict(path=path,pas=pas,seed=seed,k=k,green=d['green'],doors=d['doors'],net=d.get('net'),cash=d.get('cash'),hits=d['hits'],gar=d['garage'],err=r.errs[:2],**b))
                if d['state']!='report': return
            except Exception as e: out(dict(path=path,pas=pas,seed=seed,k=k,CRASH=str(e)[:400])); return
async def main():
    S,N=int(sys.argv[1]),int(sys.argv[2]); f=open(sys.argv[3] if len(sys.argv)>3 else 'res/comp.jsonl','a')
    def out(d): f.write(json.dumps(d)+'\n'); f.flush()
    sem=asyncio.Semaphore(2)
    async def g(*a):
        async with sem: await one(*a,N,out)
    await asyncio.gather(*[g(4000+s*131,p,q) for s in range(S) for q in (1,2) for p in ('cle','pelle','carnet')]); print('done')
asyncio.run(main())
