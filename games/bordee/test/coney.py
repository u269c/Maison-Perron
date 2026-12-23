# signs, cones, holes, honest choices
import os, asyncio,sys,os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig import Rig
S="""const D=(o)=>{DBG.start(Object.assign({seed:777,y:1985,k:2,cash:900,act:2,doors:9,up:['pneus']},o));};const F=(n)=>{for(let i=0;i<n;i++)QA.frame()};const bad=()=>G.err||!isFinite(cr().cash);"""
T={
'every street, every era: the driveways, the signs and the holes stay out of each other': "()=>{let n=0;const W0=[];for(let q=0;q<40;q++){for(const y of [1965,1990,2030]){D({seed:1000+q*37,y});hubStreet();for(const s of Cny.sites){n++;if(World.gaps.some(g=>g.side===s.side&&s.x<g.x+g.w+50&&s.x+s.w>g.x-50))W0.push(['gap',q,y,s.x]);if(World.cross.some(c=>s.x<c.x+c.w&&s.x+s.w>c.x))W0.push(['cross',q,y]);if(World.cars.some(c=>!c.vertical&&(c.y<260)===(s.side==='n')&&c.x<s.x+s.w&&c.x+c.w>s.x))W0.push(['car',q,y])}for(const g of Cny.signs)if(World.gaps.some(z=>z.side===g.side&&g.x>z.x-10&&g.x<z.x+z.w+10))W0.push(['sign',q,y]);if(World.cars.some((c,i)=>c.id!==i))W0.push(['id'])}}return [!W0.length&&n>150,n,JSON.stringify(W0.slice(0,5))]}",
'one hole never closes, and the others come back': "()=>{D({});const A=[];for(let i=0;i<6;i++){let s='';for(let y=1965;y<2041;y++)s+=siteAge(i,y,777)>=0?'x':'.';A.push(s)}return [!A[0].includes('.')&&A.slice(1).every(s=>s.includes('x')),A.join('|')]}",
'the blade carries cones, and nine of them is a strike': "()=>{window.__calm=true;D({y:2015});startNight();F(5);G.modal=null;const T=Truck;Cny.cones=[];Cny.sites=[];T.x=900;T.y=LANE_S+yo(900);T.th=T.vh=yoTh(900);for(let i=0;i<14;i++)cone(1010+i*9,LANE_S+(i%3-1)*8,i%3);T.down=true;for(let i=0;i<260;i++){QA.drive(0,1,0);QA.frame()}QA.drive(0,0,0);window.__calm=false;const inT=Cny.cones.filter(c=>{const dx=c.x-T.x,dy=c.y-T.y;return Math.abs(dx)<30&&Math.abs(dy)<12}).length;return [G.st.cones>=9&&!inT&&!bad()&&!!trGot().quilles,G.st.cones,inT,T.x|0]}",
'a post folds, once': "()=>{window.__calm=true;D({y:2015});startNight();F(5);G.modal=null;const q=Cny.signs.find(s=>s.x>600),T=Truck;T.x=q.x-20;T.y=q.y;T.v=2;QA.drive(0,1,0);F(3);QA.drive(0,0,0);window.__calm=false;return [q.bent===1&&G.st.signs>=1,G.st.signs]}",
'the miracle: seen once, told the next morning': "()=>{window.__calm=true;D({y:1985});cr().fl={};startNight();F(5);G.modal=null;startMiracle();if(!MIR.on)return [false,'no site'];Truck.x=MIR.on.x-60;Truck.y=LANE_S+yo(Truck.x);F(300);const a=MIR.seen,b=cr().mirQ;QA.draw();endNight();const q=JSON.stringify([cr().news,cr().q]);D({y:1985});return [a&&b===1&&/mir/.test(q)&&!G.err,q]}",
'about one career in one sees it, never twice': "()=>{let n=0,N=0;for(let q=0;q<30;q++){D({seed:5000+q*91,y:1966,act:2});cr().fl={};cr().wn=1;let s=0;for(let y=1966;y<1976;y++)for(let k=0;k<8;k++){cr().y=y;cr().k=k;MIR.on=null;buildConey(slot().seed);miracleNight();if(MIR.on){s++;cr().fl.mir=y}L.peds=[]}n+=s>0;if(s>1)return [false,'twice'];N+=s}return [n>20,n+'/30 in ten winters']}",
'the City plow, the crew and the cars go past the holes': "()=>{D({y:2020,crew:4,crew2:2});startNight();F(5);G.modal=null;let n=0;G.min=300;while(G.state==='play'&&G.min<420&&n++<12000){G.modal=null;QA.frame()}const P=G.agents.filter(a=>a.kind==='plow').length;return [!bad()&&!P,G.min|0,P,G.agents.map(a=>a.kind).join()]}",
'hearts: a supper gives one, a storm takes one, zero keeps you home': "()=>{D({y:1970});const c=cr(),O=[];c.hf=5;homeNight(c);O.push([c.hf,c.hw]);c.hf=1;c.eve=2;homeNight(c);O.push([c.hf,c.hw,c.eve]);c.hf=3;openHub();c.eve=2;evening('souper');O.push(c.hf);return [JSON.stringify(O)==='[[4,1],[2,-1,1],4]',JSON.stringify(O)]}",
'the garage: small jobs share a day, big ones take one, a dead engine two, no days = night rate': "()=>{const O=[];const go=(d,e,h)=>{D({y:1972});openHub();const c=cr();c.news=null;c.dmg=d;c.hose=h||1;c.eve=c.eveN=e;c.cash=5000;H.open='garage';H.fixNo={};const P=fixPlan();hubRows()[0].act();O.push([P.days,P.short,P.rush>0,c.eve,carGarage().length]);};go({blade:.4,lightL:.8,body:.5,steer:.2},2,.6);go({engine:.5},2);go({engine:.95,blade:.4},3);go({engine:.95,mount:.7},1);D({y:1972});openHub();cr().news=null;cr().dmg={blade:.4,body:.4};cr().eve=2;cr().cash=5000;H.open='garage';H.fixNo={};hubRows()[1].act();hubRows()[0].act();O.push(carGarage().length);return [JSON.stringify(O)==='[[1,0,false,1,0],[1,0,false,1,0],[3,0,false,0,0],[3,2,true,0,0],1]',JSON.stringify(O)]}",
'December 24th is a choice': "()=>{const O=[];for(const p of ['a','b']){D({y:1970,hour:0});const c=cr(),w0=c.fw||0;STORY.noel[p][1]();c.plan[c.k].noel=true;startNight();F(4);G.plan.noel=true;if(p==='b')G.st.noel=G.st.noel||'x';O.push([c.fw-w0,!!fl().prom,G.st.noel||'']);G.min=70;G.modal=null;G.coach=null;Truck.v=0;F(30);O[O.length-1].push(G.modal&&G.modal.id||'')}return [O[0][3]==='noel'&&O[1][3]!=='noel'&&O[0][0]===1&&O[1][0]===-2,JSON.stringify(O)]}",
}
async def main():
    only=os.environ.get('ONLY'); left=0
    async with Rig(seed=5) as r:
        await r.js("{DBG.enter();0}")
        for n,f in T.items():
            if only and only not in n: continue
            try: q=await r.js(f.replace('{','{'+S,1))
            except Exception as e: q=[False,str(e)[:300]]
            left+=not q[0]; print('ok ' if q[0] else 'BUG',n,q[1:])
    print('left:',left,r.errs[:3])
asyncio.run(main())
