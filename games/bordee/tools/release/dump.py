import os,pathlib,sys; HERE=pathlib.Path(__file__).resolve().parent; K=os.environ.get('KIT',str(HERE/'out'))+'/'; os.makedirs(K,exist_ok=True); sys.path.insert(0,str(HERE.parents[1]/'test'))
import asyncio,sys,json; pass
from rig import Rig
async def main():
    async with Rig(seed=5) as r:
        await r.js("{DBG.enter();DBG.start({y:1975,k:2,act:2,doors:9,cash:900});0}")
        d=await r.js("""()=>{const f=v=>{try{return typeof v==='function'?v():v}catch(e){return null}};return {
        trks:Object.fromEntries(Object.entries(TRKS).map(([k,t])=>[k,Object.fromEntries(Object.entries(t).filter(([a,v])=>typeof v!=='function'))])),
        gears:GEARS,guys:GUYS.map(g=>({...g})),hist:HIST,hock:Object.fromEntries(Array.from({length:62},(_,i)=>[1965+i,hockOf(1965+i)])),
        tr:TROPHY,tcat:TCAT,strat:STRAT,cities:CITIES,paths:PATHS,intro:typeof INTRO!=='undefined'?INTRO:null,story:Object.fromEntries(Object.entries(STORY).map(([k,N])=>[k,{h:f(N.h),t:f(N.t),a:N.a&&[f(N.a[0]),f(N.a[1])],b:N.b&&[f(N.b[0]),f(N.b[1])]}])),news:NEWS.map(N=>({h:f(N.h),y:N.y||null,yr:N.yr||null,t:f(N.t),a:N.a&&[f(N.a[0]),f(N.a[1])],b:N.b&&[f(N.b[0]),f(N.b[1])]})),radioN:0,ends:ENDS,scen:SCEN.map(s=>({...s})),songs:SONGS,album:ALBUM}}""")
        json.dump(d,open(K+'data.json','w'),ensure_ascii=False,default=str)
        for k,v in d.items(): print('==',k,type(v).__name__,len(v) if v else v, json.dumps(v,ensure_ascii=False)[:900])
asyncio.run(main())
