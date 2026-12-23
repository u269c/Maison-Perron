import os,pathlib,sys; HERE=pathlib.Path(__file__).resolve().parent; K=os.environ.get('KIT',str(HERE/'out'))+'/'; os.makedirs(K,exist_ok=True); sys.path.insert(0,str(HERE.parents[1]/'test'))
import asyncio,sys,base64,struct,numpy as np; pass
from rig import Rig
async def main():
    async with Rig(seed=5) as r:
        for i in await r.js("ALBUM"):
            n=await r.js("""async i=>{const b=await Mus.album(i,44100);const L=b.getChannelData(0),R=b.getChannelData(1),o=new Int16Array(L.length*2);let pk=0;for(let k=0;k<L.length;k++)pk=Math.max(pk,Math.abs(L[k]),Math.abs(R[k]));window.OUT=[];const g=.89/pk;for(let k=0;k<L.length;k++){o[k*2]=L[k]*g*32767;o[k*2+1]=R[k]*g*32767}window.OB=new Uint8Array(o.buffer);return [OB.length,pk]}""",i)
            d=b''
            for p in range(0,n[0],3_000_000): d+=base64.b64decode(await r.js("p=>{const u=OB.subarray(p,p+3000000);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}",p))
            open(f'{K}wav/{i}.raw','wb').write(d); a=np.frombuffer(d,np.int16).astype(float)/32768; m=a.reshape(-1,2).mean(1); S=np.abs(np.fft.rfft(m)); fr=np.fft.rfftfreq(len(m),1/44100); e=S**2; T=e.sum(); print(i,'s %.1f pk %.2f rms %.3f'%(len(m)/44100,n[1],m.std()),'low %.0f%% mid %.0f%% hi %.0f%%'%(e[fr<200].sum()/T*100,e[(fr>=200)&(fr<2000)].sum()/T*100,e[fr>=2000].sum()/T*100),flush=True)
asyncio.run(main())
