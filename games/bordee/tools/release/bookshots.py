import os,pathlib,sys; HERE=pathlib.Path(__file__).resolve().parent; K=os.environ.get('KIT',str(HERE/'out'))+'/'; os.makedirs(K,exist_ok=True); sys.path.insert(0,str(HERE.parents[1]/'test'))
import asyncio,sys,os; pass
from rig import Rig
O=K+'img'; os.makedirs(O,exist_ok=True); only=sys.argv[1:]
NG="startNight();for(let i=0;i<5;i++)QA.frame();G.modal=null;G.coach=null;"
def st(o,x=1500,y=0,cam=1020,extra='',m=60): return "{DBG.start(%s);%sG.min=%d;Save.d.dynCam=false;Truck.x=%d;Truck.y=LANE_S+yo(%d)+%d;Truck.th=Truck.vh=yoTh(%d);G.camX=%d;%s;0}"%(o,NG,m,x,x,y,x,cam,extra)
PL="Truck.down=true;QA.drive(0,.7,0)"
L=[ # name, js, frames
('title',"{DBG.on=false;G.state='title';G.sel=0;0}",40),
('k66',"{DBG.start({y:1966,k:4,cash:62,tks:[['rouge',{blade:'ailes'}]]});cr().news=null;cr().q=[];H.open=null;H.sel=1;0}",60),
('k78',"{DBG.start({y:1978,k:4,cash:820,act:2,doors:9});cr().news=null;cr().q=[];H.open=null;H.sel=1;0}",60),
('k96',"{DBG.start({y:1996,k:4,cash:1500,act:2,doors:9});cr().news=null;cr().q=[];H.open=null;H.sel=1;0}",60),
('k35',"{DBG.start({y:2035,k:4,cash:2500,act:2,doors:9});cr().news=null;cr().q=[];H.open=null;H.sel=1;0}",60),
('plow65',st("{seed:4242,y:1965,k:3,cash:40}",m=200,extra="for(let i=0;i<Snow.D.length;i++)if(!Snow.M[i])Snow.D[i]=11;"+PL),170),
('muleX',st("{seed:777,y:1966,k:6,cash:400,tks:[['mule',{blade:'fermiere',tire:'chaines',light:'jaunes'}]]}",900,0,420,m=200,extra="for(let i=0;i<Snow.D.length;i++)if(!Snow.M[i])Snow.D[i]=9;"+PL),130),
('plow90',st("{seed:91,y:1990,k:3,cash:900,act:2,doors:10}",m=250,extra="for(let i=0;i<Snow.D.length;i++)if(!Snow.M[i])Snow.D[i]=9;"+PL),150),
('plow30',st("{seed:55,y:2030,k:3,cash:900,act:2,doors:10}",m=250,extra="for(let i=0;i<Snow.D.length;i++)if(!Snow.M[i])Snow.D[i]=9;"+PL),150),
('dindes',st("{seed:777,y:2012,k:2,cash:4200,act:2,doors:10}",extra="dindeStart(1640,-1);QA.drive(0,0,0)"),110),
('coney',st("{seed:777,y:2015,k:2,cash:900,act:2,doors:9}",m=90,extra="{const q=Cny.sites[0];if(q){Truck.x=clamp(q.x-150,300,3500);Truck.y=LANE_S+yo(Truck.x);G.camX=clamp(Truck.x-380,0,WW-VW)}}QA.drive(0,0,0)"),60),
('aurore',st("{y:1988,k:7,cash:900,act:2,doors:9}",m=296,extra="QA.drive(0,0,0)"),200),
('gaetane',"{DBG.start({seed:777,y:1966,k:2,cash:240,act:2,doors:9,path:'pelle'});"+NG+"Save.d.dynCam=false;const q=World.clients.find(q=>q.prem&&q.gap.side==='n')||World.clients.find(q=>q.prem);Truck.x=q.gap.x+90;Truck.y=(q.gap.side==='n'?225:303)+yo(Truck.x);G.camX=clamp(Truck.x-480,0,WW-VW);0}",260),
('visite',"{DBG.start({k:6,cash:210,tks:[['rouge',{blade:'ailes',tire:'recape',light:'spot',hyd:'pompe'}],['comete',{blade:'raseuse',tire:'recape',light:'jaunes'}]]});cr().news=null;cr().q=[];H.open=null;0}",80),
('chemins',"{H.open='visite';H.vs=4;H.vt=1;H.cur=1;0}",20),
('cata',"{DBG.start({k:3,cash:400,tks:[['rouge',{blade:'ailes',tire:'recape',light:'spot'}],['laitier',{}]]});H.open='cata';H.tab=0;H.cur=6;0}",30),
('garage',"{DBG.start({k:3,cash:1500,tks:[['rouge',{blade:'ailes',tire:'recape',light:'spot'}],['mule',{blade:'fermiere',hyd:'pompe'}],['boeuf',{tire:'chaines'}]],shed:['raseuse','clous','hoses']});H.open='garage';H.gt=1;swOpen();H.sw.cx=1;H.sw.r=0;swInput({x:1});0}",15),
('bur78',"{DBG.co(1978,1,11,9);cr().news=null;openBureau();0}",60),('bur22',"{DBG.co(2022,2,11,9,4);cr().news=null;openBureau();0}",60),
('desk',"{DBG.co(1996,1,9,8);cr().k=5;startDesk();for(let i=0;i<900;i++){if(DK.ev&&i%40==0)QA.tap('x');QA.frame()}0}",3),
('ete',"{DBG.co(1978,1,8,8);hubStreet();startSummer();0}",60),('mow',"{startMow();for(let i=0;i<700;i++){QA.drive(Math.sin(i/70)*.5,1,0);QA.frame()}QA.drive(0,0,0);0}",5),
('parade',"{DBG.start({y:1984,k:3,act:2,doors:9});startParade();0}",260),
('frigo',"{DBG.start({y:1986,k:3,cash:300,act:2,doors:8});cr().news=null;cr().q=[];H.open='frigo';H.hy=null;0}",10),
('fin',"{DBG.co(2039,1,12,12);startFin('suite');0}",200),
('heir',"{DBG.start({y:1989,k:8,act:2,doors:9});cr().tr=[];nextWinter();cr().news=null;cr().q=[];openHub();0}",200)]
async def main():
    async with Rig(seed=7,fast=False) as r:
        await r.js("document.fonts.ready.then(()=>0)"); await r.js("{QA.dt=1/60;DBG.enter();DBG.open=false;DBG.info=false;0}")
        for n,c,k in L:
            if only and n not in only: continue
            try:
                await r.js("{G.err='';QA.drive(0,0,0);DBG.on=true;0}"); await r.js(c); await r.js(f"{{DBG.open=false;for(let i=0;i<{k};i++)QA.frame();DBG.on=false;QA.draw();DBG.on=true;0}}"); await r.pg.screenshot(path=f'{O}/{n}.jpg',type='jpeg',quality=86)
            except Exception as e: print(n,'EXC',str(e)[:300])
            e=await r.js("G.err||''"); e and print(n,e)
        print(r.errs[:3])
asyncio.run(main())
