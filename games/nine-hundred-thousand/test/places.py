"""The three shops with somebody behind the counter, and every hole in every street."""
import os, pathlib
GAME = (pathlib.Path(__file__).resolve().parent.parent / 'nine-hundred-thousand.html').as_uri()
CHROME = dict(executable_path=os.environ['CHROME']) if os.environ.get('CHROME') else {}
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(**CHROME, args=['--no-sandbox']); pg = b.new_page(viewport={'width': 1280, 'height': 720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(GAME); pg.wait_for_function("()=>scene==='title'", timeout=90000)
    pg.evaluate("""()=>{window.requestAnimationFrame=()=>0;window.__t=last;window.T_=s=>{for(let i=0;i<s*60;i++){__t+=1000/60;tick(__t)}};SV=clean(fresh());SV.name='Christopherson';SV.look=0;SV.act=2;suitUp()}""")
    # every line, its mood, its pose, and the room it has
    talk = pg.evaluate("""()=>{let n=0;const bad=[],W={gear:318,clinic:326,mech:302},art={gear:'kes',clinic:'fine',mech:'chrome'},rows=(s,w)=>{ux.font='500 16px '+UI;let r=1,ln='';for(const q of s.replace(/\\{n\\}/g,'Christopherson').split(' ')){if(ux.measureText(ln+q).width>w-36){r++;ln=''}ln+=q+' ';if(ux.measureText(q).width>w-36)bad.push(['one word',q])}return r};
     const line=(k,a)=>{n++;if(!Array.isArray(a)||a.length<3)return bad.push([k,a]);if(!D[art[k]].moods.includes(a[0]))bad.push([k,'mood',a]);if(a[1]!=='polish'&&!D[art[k]].idx[a[1]])bad.push([k,'pose',a]);if(rows(a[2],W[k])>4)bad.push([k,'long',a[2]])};
     const go=(k,x)=>{if(Array.isArray(x)){if(typeof x[0]==='string')line(k,x);else x.forEach(y=>go(k,y))}else if(typeof x==='function'){for(const v of[0,1,2,3,6])go(k,x(v))}else if(x)for(const q in x)go(k,x[q])};
     go('gear',KL);go('clinic',FL);go('clinic',FC);go('clinic',FB);go('mech',CL);go('mech',CC);go('mech',CB);for(const q in PIPL)for(const s of PIPL[q]){n++;if(rows(s,196)>4)bad.push(['pip',s])}
     // everything on every shelf has a remark to go with it
     for(const k of['gear','clinic','mech'])for(let act=1;act<4;act++){SV.act=act;SV.w={body:act-1,arms:0,legs:3};shop={k,tab:0,i:0};for(let t=0;t<TABS[k].length;t++){shop.tab=t;for(const it of shopItems()){const a=STF[k].com(it);if(!a)bad.push([k,'no remark',it.id||it.n]);else line(k,a)}}}return[n,bad]}""")
    # buy, be refused, buy what you already have, wait for ages, leave, come back, with good saves and bad ones
    use = pg.evaluate("""()=>{const bad=[],snap=()=>{const d=ux.getImageData(700,20,160,200).data;let s=0;for(let i=0;i<d.length;i+=16)s+=d[i];return s};
     for(const k of['gear','clinic','mech']){for(const junk of[undefined,7,[],{v:'x',sp:NaN}]){SV.act=3;SV.cr=99999;SV.w={body:3,arms:3,legs:3};SV[STF[k].sv]=junk;openShop(k);T_(.5);if(!KES||!KES.say)bad.push([k,'silent'])}
      for(let t=0;t<TABS[k].length;t++){shop.tab=t;for(let i=0;i<shopItems().length;i++){shop.i=i;const it=shopItems()[i];if(it.id==='face')continue;SV.cr=99999;buy(it);T_(.35);if(shopItems()[i])buy(shopItems()[i]);T_(.2);SV.cr=0;if(shopItems()[i])buy(shopItems()[i]);T_(.2)}}
      if(!(SV[STF[k].sv].sp>0))bad.push([k,'forgot the money']);T_(60);const P=k==='mech'?'chrome':k==='clinic'?'fine':'kes',seen=new Set();for(const po in D[P].idx)if(!/body|plait|cloth|chin1/.test(po)){KES.pose=po;KES.idle=-9;KES.hold=99;T_(.1);seen.add(snap())}if(seen.size<6)bad.push([k,'hardly moves',seen.size]);kesLeave()}
     // a whole packet: she draws on it, lets go, and lights another
     SV.w={body:0,arms:0,legs:0};openShop('clinic');let drag=0,lit=0,ex=0;for(let i=0;i<200;i++){T_(1);KES.idle=0;drag+=KES.dr>0;lit+=KES.lit>0;ex+=KES.pf.length>0}if(!drag||!lit||!ex)bad.push(['she quit',drag,lit,ex]);
     kesLeave();shop=null;return bad}""")
    # the cigarette is really on the screen: take it away and the picture changes
    use += pg.evaluate("""()=>{const bad=[];openShop('clinic');T_(8);const pic=()=>{const q=[KES.t,tclock];drawShop();return ux.getImageData(560,90,240,140).data},dif=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>60)n++;return n},dc=drawCig;
     for(const[nm_,f]of[['holding it',()=>{KES.dr=0;KES.lit=0}],['drawing on it',()=>{KES.dr=.8;KES.lit=0}],['lighting it',()=>{KES.dr=0;KES.lit=.8}]]){KES.pose='rest';KES.ex=0;KES.pf=[];KES.say='';KES.cig=.8;f();const a=pic();drawCig=(x,y)=>[x,y];const c=pic();drawCig=dc;const n=dif(a,c);if(n<60)bad.push(['no cigarette while '+nm_,n])}kesLeave();return bad}""")
    # what things cost, whoever is behind the counter and whatever mood they are in
    use += pg.evaluate("""()=>{const bad=[],want={clinic:{1:[270,90,0,180,130,190,500],3:[810,270,0,540,130,190,500]},mech:{1:[1500,400,600,900,1600,900],3:[1500,400,600,900,1600,900]}};for(const k in want)for(const act in want[k])for(const junk of[undefined,{v:40,sp:90000,cold:9,m:0}]){SV=clean(fresh());SV.act=+act;SV.w={body:1,arms:0,legs:2};SV[STF[k].sv]=junk;openShop(k);T_(.2);const g=shopItems().map(i=>i.cr);if(g+''!==want[k][act]+'')bad.push([k,act,g]);kesLeave()}return bad}""")
    # a new face through the mirror itself: keep it, or hand it back and be square
    for key, spent in (('Enter', 500), ('Escape', 0)):
        pg.evaluate("()=>{SV=clean(fresh());SV.name='Christopherson';SV.act=2;SV.cr=1000;suitUp();openShop('clinic');T_(.3);shop.i=6;buy(shopItems()[6]);T_(.3)}"); at = pg.evaluate("scene")
        pg.keyboard.down(key); pg.evaluate("T_(.1)"); pg.keyboard.up(key); pg.evaluate("T_(.3)"); r = pg.evaluate("[scene,1000-SV.cr,SV.fine.sp,KES&&KES.bought]")
        if at != 'name' or r != ['shop', spent, spent, spent]: use.append([key, at, r])
    # fall in from the left, fall in from the right: out the other side, five health lighter
    holes = pg.evaluate("""()=>{const bad=[],seen={};let n=0;SV.act=2;for(const id in JOBS){L=makeLevel(id);const pits=[];let s=null;for(let x=20;x<L.d.w-20;x+=2){const v=L.gy(x)==null;if(v&&s==null)s=x;if(!v&&s!=null){pits.push([s,x]);s=null}}const k=pits+'|'+L.arena;if(seen[k])continue;seen[k]=1;
      for(const[a,z]of pits)for(const d of[1,-1]){if(L.arena&&(a<L.arena[0]||z>L.arena[1]))continue;n++;L=makeLevel(id);scene='level';L.goons=[];const q=L.p;q.safe=d>0?a-44:z+44;q.x=(a+z)/2;q.y=H+70;q.on=false;q.vy=200;q.hp=30;q.face=d;T_(.6);if(!q.on||L.gy(q.x)==null||(d>0?q.x<=z:q.x>=a)||q.hp!==25)bad.push([id,a,z,d,q.x,q.hp])}}return[n,bad]}""")
    # knocked back into a hole you had already crossed: you keep your side. Out of health down there: no harm done to the story
    knock = pg.evaluate("""()=>{const bad=[];L=makeLevel('c1');let a=null,z=null;for(let x=20;x<L.d.w;x+=2){if(L.gy(x)==null){if(a==null)a=x}else if(a!=null){z=x;break}}for(const[hp,kn,face,far]of[[30,true,1,1],[30,true,-1,1],[30,false,1,1],[30,false,-1,0],[4,false,1,1]]){L=makeLevel('c1');scene='level';L.goons=[];const q=L.p;q.safe=z+47;q.x=z+3;q.y=L.gy(q.x);q.on=true;q.hp=hp;q.face=face;q.hurtT=kn?.3:-9;if(hp<9){q.safe=a-47;q.x=(a+z)/2;q.y=H+70;q.on=false}else{for(let i=0;i<160&&q.hp===30;i++){q.vx=-120;q.face=face;__t+=1000/60;tick(__t)}}T_(.5);if((q.x>z)!==!!far||L.gy(q.x)==null)bad.push([hp,kn,face,Math.round(q.x),a,z])}return bad}""")
    print(talk[0], 'lines:', talk[1], '\nshops:', use, '\n' + str(holes[0]), 'falls:', holes[1] + knock, '\nerrors:', errs[:4])
    raise SystemExit(1 if talk[1] or use or holes[1] or knock or not holes[0] or errs else 0)
