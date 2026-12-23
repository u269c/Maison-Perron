# the fridge, the hockey, and what happens in the street some years
import os, asyncio,sys,os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig import Rig
S="""const D=(o)=>{DBG.start(Object.assign({seed:777,y:1985,k:2,cash:900,act:2,doors:9},o));};const F=(n)=>{for(let i=0;i<n;i++)QA.frame()};const bad=()=>G.err||!isFinite(cr().cash);const hub=(o)=>{D(o);const c=cr();c.news=null;c.q=[];H.open=null};"""
T={
'75 winters, each with a headline, a text, a picture, a radio line and a kitchen line': "()=>{const W0=[];for(let y=1965;y<2040;y++){const Q=HIST[y];if(!Q||!Q.h||!Q.t||!Q.r||!Q.k||!PICS[Q.p]||(y>=2027)!==!!Q.inv)W0.push(y);if(HTXT[hockOf(y)]==null)W0.push('h'+y)}return [!W0.length,W0.join()]}",
'the text of every clipping stays on its paper': "()=>{hub({y:2039});const W0=[],f0=ctx.fillText.bind(ctx);let my=0;ctx.fillText=(s,x,y,...a)=>{const m=ctx.getTransform();my=Math.max(my,(y+4));return f0(s,x,y,...a)};for(let y=1965;y<2040;y++){my=0;clip1(y,0,0,220,0,1);if(my>312)W0.push([y,my|0])}delete ctx.fillText;return [!W0.length,JSON.stringify(W0)]}",
'the fridge opens from the kitchen, in both acts, and every winter can be read': "()=>{const O=[];for(const act of [1,2]){hub({y:act<2?1967:2039,k:1,act});const SPS=SPOTS.filter(s=>!s.act||s.act<=act);H.open='frigo';H.hy=null;let n=0;for(let i=0;i<90;i++){frigoInput({left:1});QA.draw();n++}const a=H.hy;for(let i=0;i<90;i++){frigoInput({right:1});QA.draw()}O.push(a,H.hy);frigoInput({o:1});O.push(H.open)}return [JSON.stringify(O)==='[1965,1967,null,1965,2039,null]'&&!G.err,JSON.stringify(O)]}",
'the pad can reach the fridge, open it, and come back': "()=>{const O=[];for(const act of [1,2]){hub({y:1980,k:1,act});H.t=2;H.sel=GO;const at=()=>spots()[H.sel].k,P=(e)=>{H.t+=1;hubInput({e})};let n=0;while(at()!=='frigo'&&n++<12){P({right:1});if(at()==='crew')P({down:1})}O.push(at());P({x:1});O.push(H.open);P({o:1});O.push(H.open);P({o:1});O.push(at())}return [JSON.stringify(O)===JSON.stringify(['frigo','frigo',null,'go','frigo','frigo',null,'go']),JSON.stringify(O)]}",
'a clipping never goes up before it happens': "()=>{const O=[];for(const [y,d] of Object.entries(HD)){hub({y:+y,k:0});const c=cr();for(let k=0;k<c.plan.length;k++){c.k=k;const late=hubDay(c)>=Date.parse(d);if((histY(c)===+y)!==late)O.push([y,k])}}return [!O.length,JSON.stringify(O)]}",
'ten Cups from 1965 to 1986, 24 in 1993, a 25th one day': "()=>{D({y:1990});return [cupsN(1965)===13&&cupsN(1979)===22&&cupsN(1986)===23&&cupsN(1993)===24&&cupsN(2026)===24&&cupsN(2039)===25,[1965,1979,1986,1993,2026,2039].map(cupsN).join()]}",
'somebody has something to say, in each year that has a scene': "()=>{const O=[];for(const y of Object.keys(HSTREET)){let ok=0;for(let q=0;q<4&&!ok;q++){D({y:+y,k:y==2020?6:HD[y]?5:1,night:1,seed:777+q});F(5);G.modal=null;Truck.x=1500;Truck.y=LANE_S+yo(1500);Hi.at=1;for(let i=0;i<1300&&!ok;i++){QA.frame();ok=L.peds.some(p=>p.hy&&p.say&&p.say.s)}}if(!ok||G.err)O.push([y,G.err||''])}return [!O.length,JSON.stringify(O)]}",
'March 13, 1989: lights out at 2:44, green sky, everybody outside': "()=>{D({y:1988,k:7,night:1});F(5);G.modal=null;G.min=280;F(20);const a=darkNow();G.min=286;F(60);const b=darkNow(),n=L.peds.length;for(let i=0;i<30;i++)QA.draw();D({y:1987,k:7,night:1});F(5);G.min=300;return [a===0&&b===1&&n>=6&&darkNow()===0&&!bad(),a,b,n]}",
'the curfew: from January 9, 2021, and only that winter': "()=>{D({y:2020,k:0,night:1});F(3);const a=curfew();D({y:2020,k:7,night:1});F(3);const b=curfew();D({y:2021,k:7,night:1});F(3);return [!a&&b&&!curfew(),a,b]}",
'the bug of the year 2000 lasts a second': "()=>{let hit=0;for(let k=0;k<8;k++){D({y:1999,k,night:1});F(3);if(Hi.bug!=null){hit++;G.modal=null;G.min=119.9;F(30);const d=blackout();F(120);if(!(d>0)||blackout()>0)return [false,d,blackout()]}}return [hit===1&&!bad(),hit]}",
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
