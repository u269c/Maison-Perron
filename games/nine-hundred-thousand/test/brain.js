// what to do next, in a contract from act 2 or 3 that has a rule of its own. Returns the buttons to hold this frame.
window.brain=(l,f)=>{const p=l.p,id=l.id,opt={};
  const thief=l.kind==='steal'||l.kind==='boom'&&!l.fire||l.kind==='save'&&!l.cage.open;if(l.cmb)return f%6?{}:{[ARW[l.cmb.s[l.cmb.i]]]:1};
  const o={},b=l.boss,pr=f%4===0;let ax=0,slow=0,jumpOK=1;const foes=l.goons.filter(g=>g.alive&&!g.gone&&!g.civ&&!g.temp),hot=foes.filter(g=>!g.mind||g.saw).filter(g=>g.seen||g.hunt||Math.abs(g.x-p.x)<200).sort((a,c)=>Math.abs(a.x-p.x)-Math.abs(c.x-p.x))[0];
  const go=(x,tol)=>Math.abs(x-p.x)>(tol||5)?Math.sign(x-p.x):0;let goal=l.exitL?l.exitX-20:l.exitX+10,fight=150;
  const quietly=(q,fn)=>{const back=q.x-q.face*40;ax=go(back,6);slow=Math.abs(q.x-p.x)<260?1:0;if(!ax||Math.abs(p.x-q.x)<46&&(p.x-q.x)*q.face<0){ax=0;if(f%3===0){p.face=Math.sign(q.x-p.x)||1;fn()}}};
  if(thief){if(l.kind!=='steal'){const q=l.kind==='boom'?l.sites.filter(s=>!s.st).sort((a,c)=>Math.abs(a.x-p.x)-Math.abs(c.x-p.x))[0]:l.cage;ax=go(q.x,14);if(!ax&&pr)o.use=1}else{const caps=foes.filter(q=>q.key&&!q.took);if(l.key&&!l.safe.open){goal=l.safe.x;ax=go(goal);if(!ax&&pr)o.use=1}else if(l.inSafe&&!l.got&&!l.key&&caps.length){const q=caps.sort((a,c)=>Math.abs(a.x-p.x)-Math.abs(c.x-p.x))[0];if(q.saw)ax=go(q.x,40);else quietly(q,()=>o.atk=1)}else if(l.find&&!l.got){const t_=l.trucks.find(q=>!q.open&&(!false||q.it));ax=go(t_.x,12);if(!ax)o.up=1}else ax=go(l.got?goal:l.item.x);}
   if(l.chimes){const d=Math.sign(ax)||1;if(l.chimes.some(c=>(c.x-p.x)*d>-16&&(c.x-p.x)*d<46))slow=1}if(l.got&&l.glass!=null)slow=0;
   const bs=l.bs=l.bs||{x:p.x,t:l.t};if(Math.abs(p.x-bs.x)>260){bs.x=p.x;bs.t=l.t}const bold=l.t-bs.t>40; // nobody waits for ever
   if(!bold&&!(l.inSafe&&!l.key)&&!hot&&!o.up){const dir=Math.sign(ax)||1,g=foes.filter(g=>g.mind&&(g.x-p.x)*dir>-30&&Math.abs(g.x-p.x)<420).sort((a,c)=>Math.abs(a.x-p.x)-Math.abs(c.x-p.x))[0];
    if(g){const d=g.x-p.x,ad=Math.abs(d),away=(p.x-g.x)*g.face<0;if(ad<300)slow=0;
     if(away&&(g.mind.t<=0||g.mind.t>.75*(ad/170)+.3||ad<70)){ax=Math.sign(d);if(ad<100&&ad>50)o.down=1;if(ad<=50){ax=0;if(!p.atk&&f%3===0){p.face=Math.sign(d);o.atk=1}}}
     else if(away)ax=ad>150?Math.sign(d):0;else if(ad<262){ax=-dir;if(p.x<100&&dir>0){ax=0;o.down=1}}else if(ad<300)ax=0;
     if(l.chimes&&ax&&ad>=300){const q=Math.sign(ax);if(l.chimes.some(c=>(c.x-p.x)*q>-16&&(c.x-p.x)*q<46))slow=1}}}
   for(const v of l.devs)if(v.type==='cam'&&v.on&&p.x>v.x-190&&p.x<v.x-10&&!l.alert)o.down=1;if(l.chimes&&ax&&l.chimes.some(c=>Math.abs(c.x-p.x)<40)&&!o.down)slow=1;
   if(l.beams&&!o.atk){const q=l.beams.find(q=>Math.abs(q.x-p.x)<110);if(q&&(q.x-p.x)*(Math.sign(ax)||1)>-20)o.down=1}}
  else if(l.kind==='boom'){ax=-1;fight=0;const v=(l.vents||[]).find(v=>v.t<1&&p.x-v.x>0&&p.x-v.x<84);if(v&&v.t<.95)ax=l.fire.x-p.x>120?0:-1}
  else if(l.kind==='save'){const c=l.cap,d=Math.abs(c.x-p.x);if(c.st==='held'){ax=go(c.by.x,40);fight=400}else ax=d>130?go(c.x,60):go(goal)}
  else if(l.kind==='tail'){if(window.COAT&&l.fam>.45&&!(l.watch||[]).length&&l.m.look<=0){SV.jacket=SV.jacket?0:8;suitUp()}const m=l.m,gap=b.x-p.x;if(b.gone){ax=go(l.house.x,12);if(!ax&&pr)o.use=1}else if(l.bolted)ax=gap>120?1:0;else if((m.warn>0||m.look>0||l.guards.some(g=>g.lk>0||g.turn<.5))&&gap<440){ax=0;if(l.props.some(o=>o.alive&&o.c.hide&&p.x>o.x-8&&p.x<o.x+o.c.w+8))o.down=1}else if(gap>420)ax=1;else if(gap>270){ax=1;slow=1}else if(gap<170){ax=-1;slow=1}}
  else if(l.kind==='kill'&&b.alive){if(l.doors){if(b.gone)ax=go(l.doors[l.to].x,90);else quietly(b,()=>o.atk=1)}
   else if(l.open){ax=go(b.x,44);fight=400}
   else if(l.phones){const ph=l.phones[0];if(!l.rings&&!l.panic){ax=go(ph.x,10);if(!ax&&pr)o.use=1}else quietly(b,()=>o.atk=1)}
   else if(l.loads&&l.loads.some(q=>!q.st)){const q=l.loads.find(q=>!q.st);ax=go(q.lv,10);slow=Math.abs(b.x-p.x)<330?1:0;const lead=b.mind.t>0?0:b.face*b.mind.sp*.5;if(!ax&&Math.abs(b.x+lead-q.x)<14&&pr)o.use=1}
   else if(l.tea&&!l.tea.got){ax=go(l.tea.x,10);if(!ax&&pr)o.use=1}
   else if(l.cup&&!l.cup.t){const seen=l.goons.some(q=>q.alive&&!q.gone&&q.mind&&Math.abs(q.x-l.cup.x)<160&&(l.cup.x-q.x)*q.face>0);const wait=l.cup.x+Math.sign(l.cup.x-b.home)*120;ax=go(seen?wait:l.cup.x,8);slow=1;if(!seen&&!ax&&pr)o.use=1}
   else if(l.cup&&!l.panic){ax=0}else quietly(b,()=>o.atk=1)}
  else if(l.kind==='kill'){if(l.book&&!l.book.got){ax=go(l.book.x,8);if(!ax&&pr)o.use=1}else ax=go(goal)}
  else if(l.kind==='catch'){const r=l.runner;if(l.stops){const near=foes.filter(q=>q.stage===l.stage);if(r.caught)ax=go(goal);else if(r.st==='hide'&&!r.foes){ax=go(r.x,16);slow=Math.abs(r.x-p.x)<260?1:0}else ax=go(near.length?near[0].x:r.x,40)}else{ax=go(r.x);const e=l.env.find(e=>e.st===1&&!e.got&&Math.abs(e.x-p.x)<400&&e.x>p.x-60);if(e){ax=go(e.x,8);if(e.high&&Math.abs(e.x-p.x)<70&&p.on)o.jump=1}for(const h of l.haz){const d=h.x-p.x;if(h.off||d<-6)continue;const tt=d/(-h.vx+Math.max(0,p.vx));if(h.k==='tire'&&tt<.2&&tt>.05&&p.on)o.jump=1;if(h.k==='sign'&&d<190)o.down=1;if(d<80&&d>30&&!p.on&&(h.k==='sign'||p.vy>100)&&f%2===0){p.face=1;o.atk=1}}fight=r.caught?150:50}}
  else if(l.kind==='carry'){ax=go(l.pkg.st==='hand'?goal:l.pkg.x);if(l.shk!=null)slow=l.cool=l.shk>58||l.cool&&l.shk>18?1:0}else ax=go(goal);
  if(l.kind==='tail'){fight=0}
  if(hot&&Math.abs(hot.x-p.x)<fight){const d=hot.x-p.x;slow=0;delete o.use;delete o.up;ax=Math.abs(d)<46?0:Math.sign(d);if(hot.st==='wind'&&hot.t<.2&&!GT[hot.type].gun)o.block=1;else if(Math.abs(d)<60&&f%9===0){p.face=Math.sign(d)||1;o[Math.random()<.75?'atk':'kick']=1}}
  const ga=l.gy(p.x+ax*18),gh=l.gy(p.x+ax*14);if(ax&&p.on&&(ga==null||gh!=null&&gh<p.y-14)){o.jump=1;delete o.down;slow=0}if(!p.on&&p.vy<0)o.jump=1;if(p.on&&now.jump)delete o.jump;if(p.hp<14&&cnt('H')>0&&f%7===0)o.tonic=1;if(l.cups!=null&&!p.on&&p.vy>60)o.down=1;if(slow&&p.on&&ga!=null)o.slow=1;if(o.down&&o.jump)delete o.down;o.ax=ax;return o};
