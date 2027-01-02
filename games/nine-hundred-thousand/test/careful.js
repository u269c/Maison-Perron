(opt)=>{ // plays one contract the way it is meant to be played, with nothing but the buttons
 const press=o=>{prev=now;now=o||{};SLOW=!!(o&&o.slow);AX=(o&&o.ax||0)*(SLOW?STROLL:1)};window.__stop=1;SV=clean(fresh());slot=2;SV.seed=opt.seed;SV.name='Bot';SV.look=0;SV.act=1;SV.n=3;suitUp();L=makeLevel(opt.id);scene='level';const l=L,p=l.p;let t=0,f=0,st=0,lx=0,log=[];
 while(t<200){t+=1/60;f++;tclock+=1/60;if(scene==='dialog'){press(f%4===0?{ok:1}:{});updDialog(1/12);continue}if(scene!=='level')break;
  const o={};let goal=whereTo(l),ax=0;const foes=l.goons.filter(g=>g.alive&&!g.gone&&!g.civ),hot=foes.filter(g=>!g.mind||g.saw).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
  const go=(x,tol)=>Math.abs(x-p.x)>(tol||5)?Math.sign(x-p.x):0;
  if(l.kind==='steal'&&l.key&&!l.safe.open)goal=l.safe.x;
  ax=go(goal);if(l.kind==='steal'&&l.key&&!l.safe.open&&!ax&&f%4===0)o.use=1;
  if(hot&&Math.abs(hot.x-p.x)<(l.kind==='catch'?60:150)&&(l.kind!=='catch'||(hot.x-p.x)*ax>0)){const d=hot.x-p.x;ax=Math.abs(d)<46?0:Math.sign(d);if(hot.st==='wind'&&hot.t<.2&&GT[hot.type].gun===0)o.block=1;else if(Math.abs(d)<60&&f%9===0){p.face=Math.sign(d)||1;o[Math.random()<.75?'atk':'kick']=1}}
  else if(l.kind==='steal'){const dir=Math.sign(goal-p.x)||1,g=foes.filter(g=>g.mind&&(g.x-p.x)*dir>-30&&Math.abs(g.x-p.x)<420).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
   if(g){const d=g.x-p.x,ad=Math.abs(d),away=(p.x-g.x)*g.face<0,others=foes.some(q=>q!==g&&watches(l,q,g));
    if(away&&g.mind.t<=0||away&&g.mind.t>.75*(ad/170)+.3||away&&ad<70){ax=Math.sign(d);if(ad<100&&ad>50)o.down=1;if(ad<=50){ax=0;if(!p.atk&&f%3===0){p.face=Math.sign(d);o.atk=1}}}
    else if(away)ax=ad>150?Math.sign(d):0;else if(ad<262){ax=-dir;if(p.x<100&&dir>0){ax=0;o.down=1}}else if(ad<300)ax=0}}
  else if(l.kind==='kill'&&l.boss.alive){const b=l.boss,m=b.mind,at=m.edge>0?b.x-44:b.x+44,lk=foes.concat(l.goons.filter(q=>q.civ&&q.alive)).some(q=>q!==b&&watches(l,q,b));const edge=m.edge>0?m.b:m.a,wait=edge-m.edge*150;
   if(Math.abs(b.x-edge)<5&&!lk&&b.face===m.edge&&m.t>.2){ax=go(at,4);if(!ax&&f%3===0){p.face=m.edge;o.kick=1}}else ax=go(wait,8)}
  else if(l.kind==='catch'){const e=l.env.find(e=>e.st===1&&!e.got&&e.x<p.x+400);if(e){ax=go(e.x,8);if(e.high&&Math.abs(e.x-p.x)<70&&p.on)o.jump=1}for(const h of l.haz){const d=h.x-p.x;if(h.off||d<-6)continue;const tt=d/(-h.vx+Math.max(0,p.vx));if(h.k==='tire'&&tt<.2&&tt>.05&&p.on)o.jump=1;if(h.k==='sign'&&d<190)o.down=1;if(d<80&&d>30&&!p.on&&(h.k==='sign'||p.vy>100)&&f%2===0){p.face=1;o.atk=1}}if(!p.on&&p.vy<0)o.jump=1}
  else if(l.kind==='carry'&&l.pkg.st==='hand'){const i=l.ice.find(i=>!i.used&&Math.abs(i.x-p.x)<200);if(i&&l.pkg.temp>2.6){ax=go(i.x,10);if(!ax&&f%4===0)o.use=1}}
  for(const v of l.devs)if(v.type==='cam'&&v.on&&p.x>v.x-190&&p.x<v.x-10&&l.kind==='steal'&&!l.alert)o.down=1;
  const sg=l.haz&&l.haz.some(h=>!h.off&&h.k==='sign'&&h.x-p.x>-10&&h.x-p.x<330);const ga=l.gy(p.x+ax*18),gh=l.gy(p.x+ax*14);if(ax&&p.on&&(ga==null||gh!=null&&gh<p.y-14)){o.jump=1;delete o.down}if(!p.on&&p.vy<0)o.jump=1;if(p.on&&now.jump)delete o.jump;if(p.hp<14&&cnt('H')>0&&f%7===0)o.tonic=1;if(l.kind==='kill'&&l.boss.alive&&!l.alert&&Math.abs(l.boss.x-p.x)<420&&!o.jump&&p.on&&ga!=null)o.slow=1;o.ax=ax;press(o);
  if(Math.abs(p.x-lx)>30){lx=p.x;st=0}else if((st+=1/60)>25){log.push('stuck '+Math.round(p.x)+' goal '+Math.round(goal));break}const sp=l.spoilt;updLevel(1/60);if(!sp&&l.spoilt)log.push(Math.round(t)+'s '+l.spoilt)}
 return{s:opt.seed,id:opt.id,ok:scene==='result'&&result.ok,fair:scene==='result'&&result.ok&&result.rw.fair.ok,perf:scene==='result'&&result.ok&&result.rw.perf.ok,t:Math.round(t),hp:Math.round(p.hp),hits:l.hits,pk:l.pkg&&[Math.round(l.pkg.hp),+l.pkg.temp.toFixed(1)],why:scene==='result'?result.why:scene,log}}
