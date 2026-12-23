"""The bugs the ten QA players found on v0.17, one check each.  GAME=path python3 qa18.py  → ok / BUG per line"""
import os, asyncio, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig import Rig
CAR = "QA.batch();const S=(car={})=>{QA.slot(777,{coachDone:true,car:Object.assign({},car)});resetNight(777);G.state='play';G.coach=null;QA.wait(.2)};"
T = {
'easy switched on at 6:56 repairs the truck': "()=>{%s S();Truck.dmg.body=.6;Truck.dmg.blade=.7;G.min=536;QA.tap('opt');for(let i=0;i<5;i++)QA.tap('down');QA.tap('x');QA.tap('o');QA.wait(9);return [(cr().dmg.body||0)>.5,cr().dmg]}",
'complaint for the City\'s snow': "()=>{%s S();const c=World.cars.find(q=>q.x>0&&!q.vertical);const n=G.st.compl;for(let i=0;i<40;i++)deposit(c.x+c.w/2,c.y+c.h/2,.12,9,'c');const a=c.thrown;deposit(c.x+c.w/2,c.y+c.h/2,.002,9,'p');return [a>7&&G.st.compl===n,+a.toFixed(1),G.st.compl]}",
'a door kept green pays nothing': "()=>{%s S();const c=World.clients[0],D=Snow.D,set=v=>{for(const i of [...c.cells,...c.mouthCells])D[i]=v;clientsCheck()};set(1);const p=G.st.passes;G.fell+=2.5;set(4.8);const s=c.state;set(1);return [p===1&&s==='done'&&G.st.passes===2,p,s,G.st.passes]}",
'net of the night is not the jar': "()=>{%s S();const a=cr().cash;Truck.dmg.body=.5;G.min=538;QA.wait(5);const h=cr().hist[0];return [Math.abs(h.cash-a-h.net)<.011,a,h.net,h.cash]}",
'blade button skips the report': "()=>{%s S();G.min=539.9;for(let i=0;i<40&&G.state==='play';i++)QA.frame();QA.tap('x');QA.tap('x');return [G.state==='report'||G.state==='dawn',G.state]}",
'neighbours change names': "()=>{%s S();const s=slot(),F=World.gaps.filter(g=>g.client==null).slice(0,3).map(g=>g.x);s.extra=F.slice();hubStreet();const nm=()=>Object.fromEntries(World.clients.map(c=>[c.gap.x,c.name])),a=nm();s.extra=F.slice(1);cr().lost.push(F[0]);hubStreet();const b=nm();return [F.length>1&&F.slice(1).every(x=>a[x]===b[x]),F.map(x=>[a[x],b[x]])]}",
'a bump repairs the red truck': "()=>{%s S({up:{quatre:true},act:2,crew:{id:0,xp:0,nights:0},red:{dmg:.8},asg:{},cand:[1,2,3]});const a=G.crew;a.at=0;QA.wait(1);a.dmg=.8;impact({kind:'agent',a,x:Truck.x+40,y:Truck.y,idx:10},4,10);return [a.dmg>=.8,a.dmg]}",
'City plow drives into a parked truck': "()=>{%s let worst=0;for(const x of [900,1700,2600]){S();Truck.x=x;Truck.y=LANE_S+4+yo(x);Truck.v=0;G.min=329;let t=0;for(let i=0;i<900&&G.state==='play';i++){QA.frame();const a=G.agents.find(q=>q.kind==='plow'&&q.dir>0);if(a&&a.mode!=='shove'&&Math.abs(a.x-Truck.x)<a.w/2+36&&Math.abs(a.y-Truck.y)<30)t+=1/20;}worst=Math.max(worst,t)}return [worst<.6,+worst.toFixed(1)+' s inside']}",
'the pump fills a full tank': "()=>{%s S();const s=World.station;Truck.fuel=Truck.tank;Truck.x=s.x+90;Truck.y=Y.face-10+yo(Truck.x);Truck.v=0;G.prompt=null;QA.wait(.2);return [!(G.prompt&&/plein/i.test(G.prompt.s)),G.prompt&&G.prompt.s]}",
'nap through the City plow': "()=>{%s S();G.min=312;return [sleepTo()===316,sleepTo()]}",
'free repair refused in debt': "()=>{%s S({cash:-5,dmg:{body:.1}});openHub();H.open=null;const g=worst();evening('truck');return [!cr().dmg.body,H.msg]}",
'second empty tank': "()=>{%s S();Truck.fuel=0;QA.wait(2);G.skip=0;Truck.fuel=0;QA.wait(2);return [Truck.fuel>5,+Truck.fuel.toFixed(1)]}",
'breakdown: the highlight is ignored': "()=>{%s S();Truck.hose=0;G.modal={kind:'break',sel:0};QA.wait(.6);QA.tap('down');QA.tap('down');QA.tap('x');return [G.skip<=0&&Truck.hose===0,G.skip,Truck.hose]}",
'taps count as hits': "()=>{%s S();const c=World.cars.find(q=>q.x>0&&!q.vertical);for(let i=0;i<20;i++){impact({kind:'car',id:c.id,x:c.x,y:c.y,idx:5},2,5);QA.wait(.3)}return [G.st.hits===0,G.st.hits]}",
'save and quit keeps the night': "()=>{%s S();QA.wait(3);QA.tap('opt');QA.tap('up');QA.tap('x');return [G.state==='title'&&!!Night.peek(Save.d.cur),G.state]}",
'spring says the jar is empty': "()=>{%s S();cr().cash=220;cr().hist=[{y:cr().y,k:0,net:-90,cash:60,cm:9,done:1,n:7,moved:1,passes:1,side:0,hits:0,L:1,km:1,top:9}];const o=[];const f=ctx.fillText.bind(ctx);ctx.fillText=(s,...a)=>{o.push(s);f(s,...a)};winterScreen();ctx.fillText=f;return [!o.join(' ').includes('sonne vide'),0]}",
'sidewalk tractor gives you the trophy': "()=>{%s S();const c=World.cars.find(q=>q.x>0&&!q.vertical);delete trGot().rebouche;c.dug=1;c.thrown=6;c.mine=0;QA.wait(1);return [!trGot().rebouche,0]}",
}
async def main():
    async with Rig(seed=9) as r:
        bad = 0
        for k, f in T.items():
            try: x = await r.js(f.replace('%s', CAR))
            except Exception as e: x = [False, str(e)[:160]]
            bad += not x[0]; print('ok ' if x[0] else 'BUG', k, x[1:], flush=True)
        print('left:', bad, r.errs[:2])
asyncio.run(main())
