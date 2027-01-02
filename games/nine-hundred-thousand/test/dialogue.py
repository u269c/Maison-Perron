"""Every line of dialogue and every answer, against the space it has on screen."""
import os, pathlib
GAME = (pathlib.Path(__file__).resolve().parent.parent / 'nine-hundred-thousand.html').as_uri()
CHROME = dict(executable_path=os.environ['CHROME']) if os.environ.get('CHROME') else {}
from playwright.sync_api import sync_playwright
H='''window.__gp={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};navigator.getGamepads=()=>[__gp];'''
with sync_playwright() as p:
    b=p.chromium.launch(**CHROME, args=['--no-sandbox']); pg=b.new_page(viewport={'width':1280,'height':720}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text else None)
    pg.add_init_script(H); pg.goto(GAME); pg.wait_for_function("()=>scene==='title'")
    pg.evaluate("""()=>{window.requestAnimationFrame=()=>0;window.__t=last;PADS[padId(__gp)]={ok:1};SV=fresh();SV.name='Ash';SV.look=0;SV.intro=1;window.T_=s=>{let n=Math.round(s*60);while(n--){__t+=1000/60;tick(__t)}};window.B=(i,v)=>__gp.buttons[i].pressed=!!v;window.tap=i=>{B(i,1);T_(.05);B(i,0);T_(.05)};
     window.line=()=>{T_(3);if(dlg&&dlg.cur.o){tap(13);tap(0)}else tap(0)}}""")
    # every line in the story against the space it has
    r = pg.evaluate("""()=>{let n=0,bad=[],mn=1e9;const seen=new Set(),chk=(t,o)=>{const s=nk(t.slice(t.indexOf('|')+1)).replace('{N}','Christopherson');if(seen.has(s))return;seen.add(s);n++;const ls=linesOf(s,23,696),k=o?o.length:0,oy=k?Math.min(Math.max(546+(ls.length-1)*31+22,596),702-k*35):0,ty=k?Math.min(546,oy-22-(ls.length-1)*31):546;mn=Math.min(mn,ty);if(ty<500||(!k&&ty+(ls.length-1)*31>684))bad.push([ls.length,k,s.slice(0,60)]);if(o)for(const q of o){ux.font='600 17.5px '+UI;if(ux.measureText(nk(q[0])).width>672)bad.push(['opt',q[0]])}};
     const go=(x,d)=>{if(d>12||x==null)return;if(typeof x==='function'){try{x=x()}catch(e){return}return go(x,d+1)}if(typeof x==='string'){if(/^[a-z0-9]+\\.[a-z]+\\|/.test(x))chk(x);return}if(Array.isArray(x)){x.forEach(y=>go(y,d+1));return}if(typeof x==='object'){if(x.q&&typeof x.q==='string')chk(x.q,x.o);for(const k in x)if(k!=='q')go(x[k],d+1)}};
     for(const act of[1,2,3]){SV.act=act;SV.sold='sh';go(SAY,0);go(MINI,0);go(JOBS,0);go(ENDS,0);go(BEFORE,0);go(PARTY,0);go(BRIEFX,0);go(ALARM,0);go(UPROAR,0);go(WRONG,0);SV.sold='rs';go(SAY,0);go(BEFORE,0)}SV.act=1;return [n,mn,bad]}""")
    print(r[0], 'lines checked, too long:', r[2], 'errors:', errs); raise SystemExit(1 if r[2] or errs else 0)
