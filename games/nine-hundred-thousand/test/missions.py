"""Streets dealt from a seed, the four kinds of contract in Act 1, and the two rewards on all of them.
A careful bot then plays each kind the way it is meant to be played. Argument: how many games of each (default 6)."""
import os, pathlib, sys
GAME = (pathlib.Path(__file__).resolve().parent.parent / 'nine-hundred-thousand.html').as_uri()
CHROME = dict(executable_path=os.environ['CHROME']) if os.environ.get('CHROME') else {}
from playwright.sync_api import sync_playwright
STREETS = '''()=>{const bad=[],st={};let n=0;SV=fresh();slot=2;SV.name='T';
     for(let s=1;s<=120;s++){SV.seed=s*7919+13;for(const id in JOBS){const J=JOBS[id];let a=1;for(const k of[1,2,3])for(const q of PLAN[k])if(q===id||typeof q==='function')a=a;SV.act=['c1','cold','loose','runner','paper','c4','cold3'].includes(id)?1:2;SV.n=0;
      let d;try{d=streetFor(id)}catch(e){bad.push([s,id,'ERR '+e.message]);continue}n++;
      const hat=x=>{for(const q of d.prof)if(x>=q[0]&&x<q[1])return q[2];return 0};let x=0;for(const q of d.prof){if(q[0]!==x)bad.push([s,id,'gap']);x=q[1]}if(x!==d.w)bad.push([s,id,'end '+x+' '+d.w]);
      for(let i=1;i<d.prof.length;i++){const p=d.prof[i-1],q=d.prof[i];if(p[2]!=null&&q[2]!=null&&Math.abs(p[2]-q[2])>36)bad.push([s,id,'step']);if(q[2]==null&&q[1]-q[0]>42)bad.push([s,id,'wide'])}
      if(hat(80)!==0||hat(40)!==0)bad.push([s,id,'start']);for(let x=d.w-700;x<d.w;x+=10)if(hat(x)==null)bad.push([s,id,'late hole']);
      const h=d.prof.filter(q=>q[2]==null).length;st[h]=(st[h]||0)+1;st['p'+Math.floor(d.props.length/10)]=(st['p'+Math.floor(d.props.length/10)]||0)+1;
      const again=JSON.stringify(streetFor(id));if(again!==JSON.stringify(d))bad.push([s,id,'not the same twice']);
      for(const p of d.props){const w=D.cells[p[0]].w;if(hat(p[1])!==p[2]||hat(p[1]+w-1)!==p[2])bad.push([s,id,'prop '+D.cells[p[0]].n])}}}
     return{n,bad:bad.slice(0,12),nb:bad.length,st}}'''
PEOPLE = '''()=>{const bad=[],why={};let n=0;
     for(let s=1;s<=60;s++){SV=fresh();SV.seed=s*104729+5;SV.name='T';SV.act=1;SV.n=1;for(const id of['cold','loose','runner','paper']){let l;try{l=makeLevel(id)}catch(e){bad.push([s,id,e.stack.slice(0,200)]);continue}n++;const k=l.kind;
      if(k==='steal'){const g=l.goons.filter(q=>q.key);if(g.length!==1)bad.push([s,id,'keys '+g.length]);if(l.goons.length<4)bad.push([s,id,'few '+l.goons.length]);if(Math.abs(l.item.x-l.safe.x)<60)bad.push([s,id,'safe on item']);for(const q of l.goons)if(q.mind.b-q.mind.a<50)why.short=(why.short||0)+1;if(l.goons.some(q=>q.x<600))bad.push([s,id,'guard at door'])}
      if(k==='kill'){const c=l.goons.filter(q=>q.civ),m=c.filter(q=>l.clues.every(t=>q.tr.includes(t)));if(m.length!==1||!m[0].mark)bad.push([s,id,'marks '+m.length]);if(!l.hole)bad.push([s,id,'no hole']);why['civ'+c.length]=(why['civ'+c.length]||0)+1;const gd=l.goons.length-c.length;why['guard'+gd]=(why['guard'+gd]||0)+1;if(l.boss.mind.b-l.boss.mind.a<50)bad.push([s,id,'mark stuck '+Math.round(l.boss.mind.b-l.boss.mind.a)])}
      if(k==='catch'&&l.goons.length!==3)why.blk=(why.blk||0)+1;
      if(k==='carry'&&(l.ice.some(i=>!solid(l,i.x))||l.goons.filter(q=>q.snatch).length<2))bad.push([s,id,'carry '+l.goons.filter(q=>q.snatch).length]);
      const P=prizesOf(id);if(!P.perf.hw)why.nohw=(why.nohw||0)+1;else why[P.perf.hw[2]]=(why[P.perf.hw[2]]||0)+1;if(!Number.isFinite(P.fair.cr+P.perf.cr))bad.push([s,id,'cr'])}}
     return{n,bad:bad.slice(0,14),nb:bad.length,why}}'''
SETUP = """()=>{window.requestAnimationFrame=()=>0;window.__t=last;window.T_=s=>{for(let i=0;i<s*60;i++){__t+=1000/60;tick(__t)}};
 window.go=(id,act,seed)=>{SV=clean(fresh());SV.seed=seed||424242;SV.name='T';SV.act=act||1;SV.n=3;SV.look=0;slot=2;suitUp();L=makeLevel(id);scene='level';L.cues=[];return L};
 window.at=x=>{L.p.x=x;L.p.y=L.gy(x)||300;L.p.on=true;L.p.vx=0;L.p.safe=x;L.cam=Math.max(0,Math.min(L.d.w-640,x-300))};
 window.key=(k,s)=>{K[k]=1;T_(s||.05);delete K[k];T_(.05)};window.alone=q=>{for(const g of L.goons)if(g!==q)g.gone=true}}"""
T = []
def t(name, js, want): T.append((name, js, want))
t('steal: nobody has noticed you at the door', "go('paper');T_(3);return [L.kind,L.alert,L.spoilt]", ['steal', 0, ''])
t('steal: walk into his eyes, and he raises the alarm', "go('paper');const q=L.goons[0];alone(q);at(q.x+q.face*80);q.mind.t=9;T_(1.2);return [L.alert,!!L.spoilt,q.saw]", [1, True, True])
t('steal: put him down and it goes quiet, but not perfect', "go('paper');const q=L.goons[0];alone(q);at(q.x+q.face*80);spot(L,q);T_(.1);hurtGoon(L,q,99,50,null,{});T_(.2);const a=L.alert;L.got=true;L.shift=true;at(70);L.p.face=-1;K.ArrowLeft=1;T_(.6);delete K.ArrowLeft;return [a,scene,result.rw.fair.ok,result.rw.perf.ok,result.clean]", [0, 'result', True, False, True])
t('steal: leave with somebody after you, and the first reward goes too', "go('paper');const q=L.goons[0];alone(q);at(70);spot(L,q);L.got=true;L.shift=true;L.p.inv=9;K.ArrowLeft=1;T_(.6);delete K.ArrowLeft;return [scene,result.rw.fair.ok,result.clean]", ['result', False, False])
t('steal: one blow from behind', "go('paper');const q=L.goons.find(g=>!g.key);alone(q);q.mind.t=9;at(q.x-q.face*40);L.p.face=q.face;key('KeyA');T_(.3);return [q.alive,L.alert,L.spoilt]", [False, 0, ''])
t('steal: one blow from the front is a fight', "go('paper');const q=L.goons.find(g=>!g.key&&g.hp>3);alone(q);q.mind.t=9;at(q.x+q.face*40);L.p.face=-q.face;key('KeyA');T_(.2);return [q.alive,!!L.spoilt]", [True, True])
t('steal: lie low behind something', "go('paper');const q=L.goons.find(g=>!g.key);alone(q);q.mind.t=9;const h=L.props.find(z=>z.c.hide)||(L.props.push({c:D.cells.find(c=>c.hide),x:900,base:300,alive:true}),L.props[L.props.length-1]);at(h.x+h.c.w/2);L.p.y=h.base;q.x=L.p.x+120;q.y=L.p.y;q.face=-1;q.mind.face=-1;const out=sees(L,q,L.p);L.p.duck=true;return [out>0,sees(L,q,L.p)]", [True, 0])
t('steal: the key comes off his belt', "go('paper');const q=L.goons.find(g=>g.key);alone(q);q.mind.t=9;at(q.x-q.face*24);L.boothX=L.crateX=-999;key('ArrowUp');return [!!L.key,q.alive,L.alert]", [True, True, 0])
t('steal: the safe wants the key', "go('paper');alone();L.boothX=L.crateX=-999;at(L.safe.x);key('ArrowUp');const a=L.safe.open;L.key=true;key('ArrowUp');return [a,L.safe.open]", [False, True])
t('steal: no ledger, no leaving', "go('paper');alone();at(60);K.ArrowLeft=1;T_(.6);delete K.ArrowLeft;return [scene,L.p.x>=50]", ['level', True])
t('steal: new faces on the way back', "go('paper');const n=L.goons.length;L.p.inv=99;at(L.item.x);T_(.1);return [L.got,L.goons.length>n,L.goons.slice(n).every(q=>q.mind&&!q.saw)]", [True, True, True])
t('steal: everybody hears a gun', "go('paper');const q=L.goons[0];alone(q);at(q.x-q.face*200);L.p.gun=true;SV.ammo=5;key('KeyA');return [q.saw,!!L.spoilt]", [True, True])
t('steal: the back exit still has its boss', "go('paper');L.mini='six';L.got=true;L.shift=true;alone();at(70);K.ArrowLeft=1;T_(.5);delete K.ArrowLeft;let n=0;while(scene==='dialog'&&n++<99)dlgNext();const b=L.goons.find(q=>q.mini);return [!!b,b&&L.gy(b.x)!=null,L.arena[0]<60]", [True, True, True])
t('carry: both hands, so no roll and no arm', "go('cold');alone();at(300);L.p.arm=1;K.ArrowDown=1;T_(.1);K.Space=1;T_(.1);const r=L.p.rollT>0;delete K.Space;delete K.ArrowDown;T_(.2);key('KeyS');return [r,L.p.atk==='unl',L.pkg.st]", [False, False, 'hand'])
t('carry: draw a gun and it is on the floor; put it away and pick it up', "go('cold');alone();at(300);key('KeyW');T_(.8);const a=L.pkg.st;key('KeyW');at(L.pkg.x);T_(1);return [a,L.pkg.st,!!L.spoilt]", ['ground', 'hand', True])
t('carry: a thief runs, you hit him, it is yours again', "go('cold');const q=L.goons.find(g=>g.snatch);alone(q);at(q.x-30);snatched(L,q);T_(.5);const a=[L.pkg.st,Math.abs(q.x-L.p.x)>40];hurtGoon(L,q,1,40,null,{});T_(.1);const b=L.pkg.st;q.gone=true;at(L.pkg.x);T_(1.2);return [...a,b,L.pkg.st]", ['thief', True, 'ground', 'hand'])
t('carry: no cooler, no exit', "go('cold');alone();at(300);dropPkg(L,0,'x');at(L.exitX-20);K.ArrowRight=1;T_(.6);delete K.ArrowRight;return [scene]", ['level'])
t('carry: down a hole, and back again', "go('cold');alone();const h=L.d.prof.find(s=>s[2]==null);at(h[0]-60);dropPkg(L,0,'x');L.pkg.x=(h[0]+h[1])/2;L.pkg.vx=0;T_(2.5);return [L.gy(L.pkg.x)!=null,L.pkg.y<=300,L.pkg.hp<90]", [True, True, True])
t('carry: ice', "go('cold');alone();L.boothX=L.crateX=-999;at(L.ice[0].x);L.pkg.temp=6;key('ArrowUp');const a=L.pkg.temp;key('ArrowUp');return [a<4,Math.abs(L.pkg.temp-a)<.2]", [True, True])
t('carry: delivered, and both rewards paid once', "go('cold');alone();const w=SV.cr,P=L.prize,j=Math.round(L.job.pay/2);L.hits=0;at(L.exitX-20);K.ArrowRight=1;T_(.5);delete K.ArrowRight;const a=SV.cr-w-j;T_(1);return [scene,a===P.fair.cr+P.perf.cr,SV.cr-w-j===a,!P.perf.hw||SV[P.perf.hw[0]].includes(P.perf.hw[1])]", ['result', True, True, True])
t('kill: nobody minds you walking about', "go('loose');at(600);K.ArrowRight=1;L.p.hp=30;T_(1);delete K.ArrowRight;T_(4);return [L.alert,L.panic,L.spoilt,L.hits]", [0, False, '', 0])
t('kill: wave a gun and the street empties', "go('loose');const q=L.goons.find(g=>g.civ&&!g.mark);at(q.x+q.face*90);q.mind.t=9;L.smoke=[];L.p.gun=true;T_(.3);return [L.panic,!!L.spoilt]", [True, True])
t('kill: the wrong man costs you the first reward and his lawyer', "go('loose');SV.cr=500;const q=L.goons.find(g=>g.civ&&!g.mark);alone(q);q.mind.t=9;at(q.x-q.face*40);L.p.face=q.face;key('KeyA');T_(.3);return [q.alive,L.wrong,SV.cr,goalsOf('loose').fair[1](L)]", [False, 1, 350, False])
t('kill: he slips', "go('loose');const q=L.boss,m=q.mind;alone(q);q.x=m.edge>0?m.b:m.a;q.y=L.gy(q.x);q.face=m.edge;m.t=9;at(q.x-m.edge*44);L.p.face=m.edge;key('KeyD');T_(1.5);return [q.alive,!!L.fell,L.spoilt,goalsOf('loose').perf[1](L)]", [False, True, '', True])
t('kill: he does not slip, he lies there', "go('loose');const q=L.boss,m=q.mind;alone(q);m.t=9;q.x=(m.a+m.b)/2;q.face=-m.edge;at(q.x+m.edge*40);L.p.face=-m.edge;key('KeyA');T_(1.2);return [q.alive,!!L.fell,L.spoilt]", [False, False, 'He is lying in plain sight'])
t('kill: scared off, he can still be found', "go('loose');alone(L.boss);uproar(L,L.boss.x-10,'x');T_(25);return [L.boss.alive,!L.boss.gone,L.gy(L.boss.x)!=null]", [True, True, True])
t('catch: he waits for you to start', "go('runner');alone();T_(2);const a=L.runner.st;at(200);T_(1);return [a,L.runner.st,L.runner.x>400]", ['wait', 'run', True])
t('catch: a tire trips you, a jump does not', "const o=[];for(const y of[0,60]){go('runner');alone();at(1000);L.runner.st='x';L.haz.push({k:'tire',x:1040,y:L.gy(1040)-12,vx:-118,vy:0,r:0,t:0});L.p.on=!y;L.p.y-=y;L.p.vy=y?-300:0;T_(.3);o.push(L.trips)}return o", [1, 0])
t('catch: what flies at your head goes over it', "const o=[];for(const d of[0,1]){go('runner');alone();at(1000);L.runner.st='x';if(d)K.ArrowDown=1;T_(.1);L.haz.push({k:'sign',x:1040,y:L.p.y-74,vx:-215,vy:0,r:0,t:0});T_(.5);delete K.ArrowDown;o.push(L.trips)}return o", [1, 0])
t('catch: early means he still has the rest on him', "go('runner');alone();at(900);L.runner.st='run';L.runner.x=915;T_(.1);const a=[L.runner.caught,L.env.every(e=>e.got),L.spoilt];T_(4);return [...a,scene,result&&result.rw.perf.ok]", [True, True, '', 'result', True])
t('catch: let him reach his friends, and you can still have him', "go('runner');alone();L.runner.st='run';L.runner.x=L.d.w-260;at(L.d.w-900);L.p.inv=99;T_(1);const a=[L.runner.st,L.late,L.goons.filter(q=>q.alive&&!q.gone).length];at(L.runner.x-10);T_(.2);const c=L.runner.caught;T_(5);return [...a,c,result.ok,result.rw.fair.ok]", ['held', True, 3, True, True, False])
t('rewards: every contract has two, the same on the map and at the end', "const bad=[];for(const act of[1,2,3])for(const id in JOBS){if(id==='cold3')continue;go(id,act);SV.cr=0;const g=goalsOf(id),P=prizesOf(id);if(!g||!g.fair[0]||!g.perf[0]||g.fair[0]===g.perf[0])bad.push([id,'goals']);if(!(P.perf.cr+(P.perf.hw?400:0)>P.fair.cr&&P.fair.cr>0))bad.push([id,act,'pay',P.fair.cr,P.perf.cr]);if(JSON.stringify(P)!==JSON.stringify(L.prize))bad.push([id,'changed']);if(P.perf.hw&&owned(P.perf.hw[0],P.perf.hw[1]))bad.push([id,'owned']);if(/undefined|NaN/.test(prizeText(P.fair)+prizeText(P.perf)))bad.push([id,'text'])}return bad", [])
t('rewards: they fit where they are written', "const bad=[];for(const act of[1,2,3])for(let s=1;s<30;s++)for(const id in JOBS){if(id==='cold3')continue;SV=clean(fresh());SV.seed=s*991;SV.act=act;const g=goalsOf(id),P=prizesOf(id);for(const k of['fair','perf']){ux.font='600 14px '+UI;if(ux.measureText(g[k][0]).width>364)bad.push([id,g[k][0]]);ux.font='500 13px '+UI;if(ux.measureText(prizeText(P[k])).width>364)bad.push([id,prizeText(P[k])])}}return bad.slice(0,5)", [])
t('seed: survives the save, and bad ones are replaced', "go('c1');SV.seed=777;save();const a=load(2).seed,o=[];for(const j of[undefined,null,-4,1.5,'x',1e99])o.push(Number.isInteger(clean(Object.assign(fresh(),{seed:j})).seed));const x=clean(Object.assign(fresh(),{seed:null,name:'Ana'})).seed,y=clean(Object.assign(fresh(),{seed:null,name:'Ana'})).seed;return [a,o.every(Boolean),x===y]", [777, True, True])
t('seed: two saves, two cities', "const k=s=>{go('c1',1,s);return JSON.stringify([L.d.blocks,L.d.prof,L.d.props])};const a=k(5),b=k(6),c=k(5);return [a===b,a===c]", [False, True])
t('boss: the street goes home, and who was after you still counts', "const o=[];for(const id of['paper','loose','cold','runner']){go(id);L.mini='six';if(id==='paper'){L.got=L.shift=true;spot(L,L.goons[0])}if(id==='loose')L.boss.alive=false;if(id==='runner'){L.runner.caught=L.got=true}T_(.05);miniStart(L);let n=0;while(scene==='dialog'&&n++<99)dlgNext();T_(1);o.push(L.goons.filter(g=>g.alive&&!g.gone).length);if(id==='paper'){L.hits=0;o.push(!!goalsOf(id).fair[1](L))}if(id==='cold')o.push(L.pkg.st,L.pkg.hp,L.spoilt)}return o", [1, False, 1, 1, 'safe', 100, '', 1])
t('carry: dodge the thief', "go('cold');const q=L.goons.find(g=>g.snatch);alone(q);at(q.x-30);L.p.slipT=.3;return [snatched(L,q),L.pkg.st]", [False, 'hand'])
t('carry: pick it up from on top of something', "go('cold');alone();at(500);dropPkg(L,0,'x');T_(1);L.p.y=L.pkg.y-50;L.p.plat={};L.p.on=true;updPkg(L,L.p,.01);return L.pkg.st", 'hand')
t('kill: a bystander down a hole is still a bystander', "go('loose');SV.cr=0;const q=L.goons.find(g=>g.civ&&!g.mark);q.x=L.hole[0]+15;q.y=380;q.air=true;q.vy=100;T_(.6);return [q.gone,L.wrong,L.ko]", [True, 1, 1])
t('kill: an alarm does not point at him', "go('loose');L.smoke=[];const m=L.boss,c=L.goons.find(g=>g.civ&&!g.mark),q=L.goons.find(g=>!g.civ);for(const g of L.goons)if(![m,c,q].includes(g))g.gone=true;at(m.x-60);c.x=L.p.x+40;c.y=L.p.y;q.x=L.p.x+300;spot(L,q);q.st='hit';q.t=9;L.p.gun=true;T_(.05);return L.tg.some(g=>g.civ)", False)
t('steal: the arm works from behind as well', "go('paper');const q=L.goons.find(g=>!g.key);alone(q);q.mind.t=9;at(q.x-q.face*40);L.p.face=q.face;L.p.arm=1;key('KeyS');T_(.8);return [q.alive,L.spoilt]", [False, ''])
t('catch: focus slows him too', "const o=[];for(const f of[0,5]){go('runner');alone();at(900);L.runner.st='run';L.runner.x=1300;L.runner.cd=9;L.p.focT=f;const a=L.runner.x;T_(.5);o.push(L.runner.x-a)}return o[1]<o[0]*.6", True)
t('rewards: shopping does not change them', "const bad=[];for(let s=1;s<80;s++){go('cold',1,s*71);const a=prizesOf('cold').perf.hw;SV.guns.push(...GUNS.map((_,i)=>i).filter(i=>i%3===0&&!(a[0]==='guns'&&a[1]===i)));const b=prizesOf('cold').perf.hw;if(JSON.stringify(a)!==JSON.stringify(b))bad.push(s)}return bad", [])
t('rewards: full belts are paid in money', "go('cold');while(addT('H'));const c=SV.cr,w=payPrize({cr:100,it:'ton'});return [SV.cr-c,/190/.test(w)]", [190, True])
t('rewards: nobody is asked to parry a bullet', "const bad=[];for(let s=1;s<200;s++)for(const id of['d_tap','back','tide']){go(id,id==='d_tap'?3:2,s);if(/parries/.test(goalsOf(id).perf[0]))bad.push([s,id])}return bad", [])
t('title, then back to a street: the street is repainted', "go('cold');T_(.1);const s=()=>{const d=I.S_1.getContext('2d').getImageData(0,0,2560,720).data;let h=0;for(let i=0;i<d.length;i+=997)h=(h*31+d[i])|0;return h};const a=s(),l=L;scene='title';T_(.1);const b=s();scene='level';L=l;T_(.1);return [a===b,a===s()]", [False, True])
if __name__ == '__main__':
    bad = 0
    with sync_playwright() as p:
        b = p.chromium.launch(**CHROME, args=['--no-sandbox']); pg = b.new_page(viewport={'width': 1280, 'height': 720}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.goto(GAME); pg.wait_for_function("()=>scene==='title'", timeout=90000); pg.evaluate(SETUP)
        for nm, js in (('streets', STREETS), ('people', PEOPLE)):
            r = pg.evaluate(js); print('ok  ' if not r['nb'] else 'FAIL', nm, r['n'], r['bad'][:5]); bad += bool(r['nb'])
        for name, js, want in T:
            try: got = pg.evaluate('()=>{' + js + '}')
            except Exception as e: got = str(e)[:300]
            pg.evaluate("()=>{for(const k in K)delete K[k]}"); ok = got == want; bad += not ok; print('ok  ' if ok else 'FAIL', name, '' if ok else (got, 'wanted', want))
        n = int(sys.argv[1]) if len(sys.argv) > 1 else 6; bot = open(pathlib.Path(__file__).with_name('careful.js')).read()
        for i, fair, perf in (('paper', .6, .3), ('loose', .6, .4), ('runner', .5, 0), ('cold', .6, .2)) if n else ():
            R = [pg.evaluate(bot, dict(id=i, seed=1000 + k * 77)) for k in range(n)]; f = sum(r['fair'] for r in R); q = sum(r['perf'] for r in R); ok = f >= fair * n and q >= perf * n; bad += not ok
            print('ok  ' if ok else 'FAIL', f'{i}: {n} games, first reward {f}, perfect {q}', '' if ok else [(r['s'], r['why'], r['log']) for r in R])
        print('errors', errs[:3]); bad += bool(errs); b.close()
    print('ALL GOOD' if not bad else f'{bad} WRONG'); sys.exit(bool(bad))
