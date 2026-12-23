"""Thirty winters of a company run by a simple boss, one strategy each: is the growth sane? GAME=path python3 company.py [winters] [seeds]"""
import os, asyncio, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig import Rig
BOT = """([st,seed,N])=>{if(!DBG.real)DBG.enter();DBG.open=false;DBG.start({seed,y:1968,k:0,cash:2600,act:2,doors:12,crew:4,crew2:2,up:['pneus','ailes','couteau']});startAct3();H.actN=0;const c=cr(),C=co(),out=[];C.st=null;
 const boss=()=>{for(const t of C.T){if(!t.d&&C.h>=2){C.h-=2;hireFor(t)}if(t.dmg>.35){const v=Math.round(t.dmg*RED_COST*(t.k==='pickup'?1:1.9));if(canPay(v)){pay(v);led('fix',-v);t.dmg=0}}}
  for(const T1 of [c.red,c.t3])if(T1&&T1.dmg>.35){const v=Math.round(T1.dmg*RED_COST);if(canPay(v)){pay(v);T1.dmg=0}}for(const u of ['crew','crew2'])if(!c[u]&&c.cand&&c.cand.length)hire(c.cand[0]);H.msg=null;
  for(const k of ['disp','meca','ger'])if(C.staff[k]<3&&C.h>=2&&C.S.length>=(C.staff[k]+1)*3&&c.cash>STAFF[k].w[C.staff[k]+1]*2){C.h-=2;C.staff[k]++}
  if(C.st==null&&(c.wn>4||C.S.length>=3))C.st=st;
  for(const b of tenders()){if(b.st!=='open'||C.S.length>=14||(b.s.k==='ville'&&C.st===0))continue;if(capOk(b.s)<0){const k=b.s.k==='ville'||C.S.length>6?'tandem':'pickup';if(c.cash>TK[k].buy*1.3&&C.T.length<22){pay(TK[k].buy);led('buy',-TK[k].buy);addTruck(k,.12)}else continue}if(capOk(b.s)<-4)continue;b.f=.97;if(C.h>=bidH(b)+2){talkBid(b,b.like)}openBid(b);Bur.env=null}
  for(const s of C.S.filter(s=>s.hap<2))if(C.h>=2){C.h-=2;s.hap=Math.min(5,s.hap+1.2)}
  for(const q of C.cities)if(q.g<.92&&C.h>=6){C.h-=6;q.g+=.08}
  if(C.st===2){const cap=Math.max(0,Math.round((runE()*3.2-C.debt)/100)*100);CITIES.forEach((q,i)=>{const pr=Math.round(q.p*(5.8+(i*7%5)*.35)/100)*100;if(C.cities.some(z=>z.i===i)||(i>4&&C.cities.length<3)||C.h<4)return;if(c.cash+cap>pr*1.08){if(c.cash<pr*1.05){const v=Math.ceil(pr*1.05-c.cash);C.debt+=v;pay(-v);led('loan',v)}C.h-=4;pay(pr);C.cities.push({i,e:q.p,g:.95,t:Math.round(q.p/900)+2,mg:'Lise'})}})}
 };
 let g=0;while(c.wn<N+3&&g++<N*9+40){boss();if(c.k>=8){const y=c.y;out.push([y,C.S.length,C.T.length,Math.round(c.cash),Math.round(ebitdaOf()),valueOf(),C.debt,C.cities.length,+(C.rep).toFixed(1)]);for(let i=0;i<0;i++);nextWinter();c.news=null;c.q=[];continue}if(!canStay()){c.k=8;continue}c.auto=2;autoNight();c.auto=0;c.news=null;c.q=[]}
 return out}"""
async def main():
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 20; S = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    async with Rig(seed=5) as r:
        await r.js("window.__notr=1")
        for st in (0, 1, 2):
            for q in range(S):
                o = await r.js(BOT, [st, 4000 + q * 77, N]); print('strategy', st, 'seed', q, '| year contracts trucks cash profit value debt cities rep (1965 $)')
                for l in o[:: max(1, N // 10)]: print('  ', *l)
        print(r.errs[:3], await r.js("G.err||''"))
if __name__ == '__main__': asyncio.run(main())
