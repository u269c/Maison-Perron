"""random hands on every debug entry and on every year: no error, no NaN, no 'undefined' on the screen. fuzz.py FRAMES SEED"""
import os, asyncio,sys,os,json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig import Rig
N=int(sys.argv[1]) if len(sys.argv)>1 else 900; SD=int(sys.argv[2]) if len(sys.argv)>2 else 1
J="""window.FZ={bad:{},rs:%d};window.FR=()=>{FZ.rs=(FZ.rs*1103515245+12345)&0x7fffffff;return FZ.rs/0x7fffffff};
{const f0=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s,...a){if(/undefined|NaN|\\[object|Infinity/.test(s)||a.some(v=>typeof v==='number'&&!isFinite(v)))FZ.bad[String(s).slice(0,80)]=FZ.at;return f0.call(this,s,...a)}}
window.FUZZ=(at,n)=>{FZ.at=at;const B=['x','x','x','o','sq','tri','up','down','left','right','l1','r1','x','down','right'],S={};let hold=0,st=0,g=0,b=0;for(let i=0;i<n;i++){if(G.state==='play'&&!G.modal&&!G.list){if(hold--<=0){hold=20+FR()*70|0;st=FR()*2-1;g=FR()<.75?FR():0;b=g?0:FR()}QA.drive(st,g,b);if(FR()<.03){QA.drive(0,0,0);QA.tap(B[FR()*B.length|0])}}else{QA.drive(0,0,0);if(i%%5===0&&FR()<.7)QA.tap(B[FR()*B.length|0])}QA.frame();if(i%%9===0)QA.draw();S[G.state+(H.open?':'+H.open:'')]=1;const c=cr();if(G.err||c&&(!isFinite(c.cash)||!isFinite(Truck.x)||!isFinite(c.rep)))return [at,'ERR',G.err||'nan',G.state,H.open,i];if(DBG.open)DBG.open=false}QA.drive(0,0,0);return [at,Object.keys(S)]}"""%SD
async def main():
    ST=set(); bad=[]
    async with Rig(seed=SD) as r:
        await r.js("()=>{"+J+"}"); await r.js("{DBG.enter();0}")
        T=await r.js("DBG.tabs.map(t=>t[1]().map(q=>q[0]))")
        for i,t in enumerate(T):
            for j,n in enumerate(t):
                try: q=await r.js("([i,j,n])=>{DBG.on=true;const R=DBG.tabs[i][1]();const f=R[j]&&R[j][2];if(typeof f==='function'){try{f(1)}catch(e){return [R[j][0],'ERR',String(e.stack).slice(0,300)]}}DBG.open=false;return FUZZ(R[j]?R[j][0]:'?',n)}",[i,j,N])
                except Exception as e: q=[n,'ERR',str(e)[:500]]
                if q[1]=='ERR': bad.append(q); print('BUG',q); await r.js("{G.err=null;0}")
                else: ST|=set(q[1])
        for y in range(1965,2041,3):
            for night in (0,1):
                try: q=await r.js("([y,night,n])=>{DBG.on=true;DBG.start({seed:y*7,y:Math.min(2039,y),k:y%8,cash:900,act:y<1970?1:2,doors:9,path:['cle','pelle','carnet'][y%3],crew:y<1984?4:y<2010?7:13,night});DBG.open=false;return FUZZ('y'+y+(night?'n':'h'),n)}",[y,night,N])
                except Exception as e: q=[y,'ERR',str(e)[:500]]
                if q[1]=='ERR': bad.append(q); print('BUG',q); await r.js("{G.err=null;0}")
                else: ST|=set(q[1])
        print('screens seen',len(ST),sorted(ST)); B=await r.js("FZ.bad"); print('bad text',json.dumps(B,ensure_ascii=False)[:1500]); print('left:',len(bad)+len(B),r.errs[:3])
asyncio.run(main())
