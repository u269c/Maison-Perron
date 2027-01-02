"""The Network: avatars, the avatar room, both streets, every door, and what happens when the graphics card is slow, lost or missing."""
import os, pathlib
GAME = (pathlib.Path(__file__).resolve().parent.parent / 'nine-hundred-thousand.html').as_uri()
CHROME = dict(executable_path=os.environ['CHROME']) if os.environ.get('CHROME') else {}
from playwright.sync_api import sync_playwright
SOFT = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']   # 3D without a graphics card: right, but slow
H = '''window.__gp={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};navigator.getGamepads=()=>[__gp];'''
J = '''window.requestAnimationFrame=()=>0;window.__t=last;SV=clean(fresh());SV.name='T';SV.look=0;SV.intro=1;SV.cr=900;slot=2;NETQ=1;
window.T_=s=>{let n=Math.max(1,Math.round(s*60));while(n--){__t+=1000/60;tick(__t)}};window.tap=i=>{__gp.buttons[i].pressed=true;T_(.05);__gp.buttons[i].pressed=false;T_(.05)};
window.old={head:3,hat:6,body:2,extra:6,pet:5,col:4,h:'coat_guy'};
window.ink=f=>{const c=document.createElement('canvas');c.width=220;c.height=260;const g=c.getContext('2d',{willReadFrequently:true});f(g);const d=g.getImageData(0,0,220,260).data;let n=0,s=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>20){n++;s=(s*31+d[i]*7+d[i+1]*3+d[i+2]+i)%1000000007}return[n,s]};'''
# [name, gaps between frames in ms, how the 3D street should end: q0..q2, or hand]
PACE = '''const P0=performance.now.bind(performance),I=NGL.init,D0=drawNetGL,m=[];let clock=1e5;performance.now=()=>clock;NGL.init=()=>true;drawNetGL=()=>true;NETQ=0;
const run=(name,want,f)=>{NOGL=false;NOGLs=0;netQ=0;frMs=16.7;netP=null;openStreet(false,330);f();const got=NOGL?'hand':'q'+net.q;if(got!==want)m.push(name+': '+got+' not '+want)};
const go=(ms,s)=>{for(let t=0;t<s*1000;t+=ms){clock+=ms;__t+=ms;tick(__t);net.pop=[]}};
run('60 a second','q0',()=>go(16.7,20));run('50 a second','q0',()=>go(20,20));run('120 a second','q0',()=>go(8.3,10));
run('hitches','q0',()=>{for(let i=0;i<8;i++){go(16.7,2);clock+=[100,600,1400,300][i%4];__t+=16}go(16.7,2)});
run('hidden for a while','q0',()=>{go(16.7,3);clock+=90000;go(16.7,3)});
run('in and out of the avatar room','q0',()=>{for(const s of[.3,.6,1,1.3,2]){go(16.7,2);scene='avatar';avE={r:0,t:0};go(16.7,s);scene='net';go(16.7,2)}});
run('battery saver halfway','q2',()=>{go(16.7,5);go(33.4,30)});run('a little slow','q2',()=>go(24,30));
run('slow','hand',()=>go(55,30));run('very slow','hand',()=>go(300,15));run('a slide show','hand',()=>go(1700,40));
NOGL=true;NOGLs=1;netRetry();if(NOGL||netQ!==2)m.push('no second try');NOGL=true;netRetry();if(!NOGL)m.push('a third try');
performance.now=P0;NGL.init=I;drawNetGL=D0;NOGL=false;NOGLs=0;netQ=0;NETQ=1;return m'''
bad, errs = [], []
with sync_playwright() as p:
    def page(args, init=''):
        b = p.chromium.launch(**CHROME, args=['--no-sandbox'] + args); pg = b.new_page(viewport={'width': 1280, 'height': 720})
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'ERR_' not in m.text else None)
        pg.add_init_script(H); pg.goto(GAME); pg.wait_for_function("()=>scene==='title'"); pg.evaluate('()=>{' + init + '}'); return b, pg
    def t(name, js, want=True):
        try: r = pg.evaluate('()=>{' + js + '}')
        except Exception as e: r = 'ERR ' + str(e)[:300]
        ok = r == want; print('ok  ' if ok else 'FAIL', name, '' if ok else r); ok or bad.append(name)

    # ---- drawn by hand: no 3D at all
    b, pg = page(['--disable-gpu', '--disable-3d-apis'], J)
    print('-- avatars')
    t('enough of everything', "return ['head','hat','body','extra','pet','col'].filter(k=>avCount(k)<16)", [])
    t('an avatar from before version 23 keeps its looks', "const a=avClean(Object.assign({},old));return ['head','hat','body','extra','pet','col','h'].every(k=>a[k]===old[k])&&a.aura===0")
    t('6 still means none', "return ['hat','extra','pet'].every(k=>avName(k,6)==='None')&&avName('aura',0)==='None'")
    t('broken avatars are refused or mended', "const a=avClean({head:99,hat:-1,body:'x',extra:2.5,pet:null,aura:NaN,col:1e9,h:{}});return avClean(null)===null&&avClean([])===null&&AVK.every(k=>Number.isInteger(a[k])&&a[k]>=0&&a[k]<avCount(k))&&typeof a.h==='string'")
    t('every variant draws, and no two alike', """const m=[];for(const k of AVK){const S=new Set();for(let v=0;v<avCount(k);v++)for(const yaw of[0,.7,Math.PI]){const a=Object.assign({head:0,hat:6,body:0,extra:6,pet:6,aura:0,col:0,h:'x'},{[k]:v}),[n,s]=ink(g=>avDraw(g,a,110,240,2,1.3,{yaw}));if(n<600)m.push(k+v+' blank');const q=yaw+':'+s;if(S.has(q))m.push(k+v+' same as another');S.add(q)}}return m""", [])
    t('browsing goes through all of them and comes back', "const m=[];for(const k of AVK){SV.av=newAv();const s=new Set();for(let i=0;i<avCount(k);i++){s.add(SV.av[k]);avStep(k,1)}if(s.size!==avCount(k)||SV.av[k]!==0)m.push(k);avStep(k,-1);avStep(k,1);if(SV.av[k]!==0)m.push(k+' back')}return m", [])
    print('-- the avatar room')
    t('first visit opens it', "SV.av=null;enterNet('map');T_(1);return scene", 'avatar')
    t('right changes the head', "const a=SV.av.head;tap(15);return SV.av.head!==a")
    t('down, then right, changes the hat', "const a=SV.av.hat;tap(13);tap(15);return SV.av.hat!==a")
    t('up walks every row and comes back', "avE.r=0;const s=[];for(let i=0;i<9;i++){tap(12);s.push(avE.r)}return s.join()", '9,7,6,5,4,3,2,1,0')
    t('shuffle', "avE.r=AVR.indexOf('shuffle');const a=JSON.stringify(SV.av);tap(0);T_(3);return JSON.stringify(SV.av)!==a&&AVK.every(k=>SV.av[k]<avCount(k))")
    t('done goes to the street', "avE.r=AVR.indexOf('done');tap(0);T_(.5);return scene", 'net')
    print('-- the streets, by hand')
    t('no 3D: drawn by hand', "return !!net.hand")
    t('a door opens when you stand at it', "netP=null;const d=DOORS.pub.find(d=>d[4]==='saloon');net.pop=[];net.z+=dz(net,d)-net.z;net.x=d[1]*(RW-46);net.pop=[];T_(.03);if(!net.near)return 'no door near';tap(0);T_(.2);return netP&&netP.k", 'saloon')
    t('B leaves it', "tap(1);T_(.2);return netP", None)
    t('a punch breaks an advert', "net.x=0;net.near=null;const q=mkPop(net,120);q.x=0;q.z=net.z+110;net.pop=[q];tap(2);T_(.4);return !net.pop.includes(q)")
    t('looking at a gold tile pays 15', "net.seen=new Set();net.pay=0;for(let k=3;k<40;k++)if(hsh(k,78)<.5){net.pop=[];net.z=k*450;net.x=(hsh(k,77)-.5)*RW;const c=SV.cr;for(let i=0;i<150;i++){net.pop=[];net.z=k*450;net.x=(hsh(k,77)-.5)*RW;net.vz=net.vx=0;T_(0)}return SV.cr-c}return 'no tile'", 15)
    # ---- the saloon
    t('saloon: the one you sit with is the one who answers', "const bad=[];for(const q of SALOON){SV.cr=5000;SV.bar={};delete SV.fav;delete SV.barn;openStreet(false,330);saloon(q);const w=()=>netP.a.includes(q.n.replace('DIAL-TONE ','').replace('.EXE',''));for(let i=0;i<4;i++){if(i===3)delete SV.fav;netP.i=0;netP.o[0][1]();if(!w())bad.push([q.n,i,netP.a]);if(netP.av.h!==q.id)bad.push([q.n,'face'])}if(SV.fav!==q.fav||glasses(q)!==3)bad.push([q.n,SV.fav,glasses(q)])}return bad", [])
    t('saloon: prices, presents and one favour at a time', "SV.cr=500;SV.bar={};delete SV.fav;const q=SALOON[1],r=SALOON[0],o=[];saloon(q);netP.o[0][1]();o.push(SV.cr);netP.o[0][1]();o.push(SV.cr);netP.o[0][1]();o.push(SV.cr,SV.fav);saloon(r);SV.bar.bones=2;const c=SV.cr;saloon(r);netP.o[0][1]();o.push(SV.cr===c,SV.fav);SV.cr=10;saloon(q);SV.fav=undefined;netP.o[0][1]();o.push(SV.cr);return o", [480, 510, 450, 'line', True, 'line', 10])
    t('saloon: a round for the house, once a night', "SV.cr=500;SV.bar={};delete SV.barn;const T_4=tonight();saloon(T_4[0]);netP.o[1][1]();const a=T_4.map(q=>glasses(q)),c=SV.cr;netP.o[1][1]();return [a,c,SV.cr]", [[1, 1, 1, 1], 420, 420])
    t('saloon: everybody can be met, and nobody twice in a row', "const seen=new Set();let twice=0;for(SV.n=0;SV.n<6;SV.n++){saloon(tonight()[0]);let l=netP.who;for(let i=0;i<4;i++){seen.add(netP.who);netP.o[2][1]();if(netP.who===l)twice++;l=netP.who}}SV.n=0;return [seen.size,twice]", [6, 0])
    t('saloon: every line fits', "const bad=[],chk=s=>{if(linesOf(s,17,600).length>2)bad.push(s)};SV.cr=9999;for(const q of SALOON){[q.tip,q.gift.t,q.owe,q.house+' Presents from '+SALOON[1].n+' and '+SALOON[5].n+'.'].forEach(chk);for(let n=0;n<4;n++){SV.bar={[q.id]:n};SV.fav=n>2?'arm':undefined;saloon(q);ux.font='700 16.5px '+UI;for(const o of netP.o)if(ux.measureText('› '+o[0]).width>600)bad.push(o[0]);ux.font='700 14px '+MONO;if(ux.measureText(netP.s).width>640)bad.push(netP.s);if(linesOf(netP.l[1],18,640).length>2||linesOf(netP.l[0],18,640).length>1)bad.push(netP.l)}}delete SV.fav;SV.b1=SV.b2=Array(6).fill('H');for(const q of SALOON){SV.coat=100;SV.clips=SV.heavy=20;chk(gift(q.gift,q.n))}SV=clean(fresh());SV.name='T';SV.cr=900;SV.av=newAv();return bad", [])
    t('saloon: junk in a save is ignored', "const s=clean(Object.assign(fresh(),{bar:{bones:99,kid:'x',nobody:3},fav:'free beer',barn:7}));return [s.bar,s.fav===undefined,s.barn===undefined]", [{'bones': 3}, True, True])
    t('pets: every one fills its frame', "const bad=[],c=document.createElement('canvas');c.width=c.height=120;const g=c.getContext('2d',{willReadFrequently:true}),a=SV.av||newAv();for(let v=0;v<avCount('pet');v++){if(v===6)continue;for(const yaw of[-.5,.4]){g.clearRect(0,0,120,120);petPic(g,a,v,60,60,100,100,1.2,yaw,1);const d=g.getImageData(0,0,120,120).data;let x0=120,x1=0,y0=120,y1=0;for(let i=3;i<d.length;i+=4)if(d[i]>60){const p=(i-3)/4,x=p%120,y=(p-x)/120;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}const w=x1-x0,h=y1-y0;if(Math.max(w,h)<58||x0<1||y0<1||x1>118||y1>118)bad.push([v,yaw,x0,x1,y0,y1])}}return bad", [])
    t('every door, drawn', """const m=[];openStreet(false,330);for(const[k,dk]of[['saloon',0],['forum',0],['jobs',0],['cpd',0],['debt',1],['rumour',1],['temple',1]]){if(!!dk!==net.dark)openStreet(!!dk,330);SV.cr=900;netP=null;netDoor(k);T_(.3);if(!netP||netP.k!==k||!RM[k]||!HOST[k])m.push(k)}for(const k of Object.keys(RM))if(!HOST[k])m.push(k+' has no host');return m""", [])
    t('both Network shops', "const m=[];for(const k of['store','grey']){netP=null;openShop(k,'net');T_(.3);if(scene!=='shop')m.push(k)}return m", [])
    print('-- pace: a pretend clock and a pretend 3D street')
    t('hitches, hidden tabs and shop visits cost nothing; slow cards step down', PACE, [])
    t('by hand, a frame is quick', "openStreet(false,330);T_(1.5);ux.getImageData(0,0,1,1);const a=performance.now();T_(1);ux.getImageData(0,0,1,1);const r=(performance.now()-a)/60;return r<60||r")
    b.close()

    # ---- in 3D
    b, pg = page(SOFT, "SV=clean(fresh());SV.name='T';SV.look=0;SV.av=newAv();slot=2;openStreet(false,330)")
    print('-- the streets, in 3D')
    if not pg.evaluate('NGL.init()'): print('FAIL no WebGL2 in this browser'); bad.append('no WebGL2')
    else:
        try: pg.wait_for_function('()=>net.hand&&NOGL', timeout=90000); print('ok   a very slow card gets the simple street by itself')
        except Exception:
            fast = pg.evaluate('net.ms<=Math.max(21,frMs*1.3)'); print('ok   this card is fast enough to keep 3D' if fast else 'FAIL a slow card stays slow'); fast or bad.append('slow card')
        pg.evaluate("()=>{NOGL=false;netQ=0;" + J + "SV.av=rndAv();openStreet(false,330);window.fr=n=>{while(n--){updNet(.016);drawNet()}};window.fine=()=>{if(net.hand)return'by hand';const e=NGL.err();if(e)return'GL error '+e;const c=document.createElement('canvas');c.width=64;c.height=36;const g=c.getContext('2d');g.drawImage(NGL.canvas,0,0,64,36);const d=g.getImageData(0,0,64,36).data;let s=0,q=0;for(let i=0;i<d.length;i+=4){const v=d[i]+d[i+1]+d[i+2];s+=v;q+=v*v}const k=d.length/4,a=s/k,sd=Math.sqrt(q/k-a*a);return a>60&&a<500&&sd>50||'flat picture '+a.toFixed()+' '+sd.toFixed()};window.lose=()=>NGL.canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();fr(3)}")
        t('it draws', 'return fine()')
        for q in (0, 1, 2): t(f'quality step {q}', f'net.q={q};fr(3);return fine()')
        t('both streets end to end', "const m=[];for(const dk of[false,true]){openStreet(dk,200);for(let z=200;z<4200;z+=300){net.z=z;net.x=(z%3-1)*120;fr(1);const f=fine();if(f!==true)m.push(z+f)}}return m", [])
        t('in and out', "for(let i=0;i<4;i++){openStreet(i%2>0,330);fr(2)}return fine()")
        t('the card is lost', 'lose()', None); pg.wait_for_timeout(300); t('and the street comes straight back', 'fr(3);return fine()')
        for _ in range(3): pg.evaluate('()=>{lose()}'); pg.wait_for_timeout(200); pg.evaluate('()=>{fr(2)}')
        t('lost again and again: drawn by hand', 'return !!net.hand')
    b.close()
print('errors', errs[:5]); print('BAD', bad)
raise SystemExit(1 if bad or errs else 0)
