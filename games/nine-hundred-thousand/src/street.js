// ================= the streets, dealt from a seed =================
// Every save has one number. That number and the name of the contract decide everything about a street: which blocks it
// is made of, where the ground rises and where it stops, what is lying about, who is standing there. The same save always
// meets the same street, so a second try is a second try. Another save meets another one.
const hashS=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const seedOf=s=>(s&&s.seed||1).toString(36).toUpperCase().padStart(6,'0').replace(/^(.{3})/,'$1-');
const rngFor=(id,salt)=>grnd(hashS((SV&&SV.seed||1)+'/'+id+'/'+(salt||'')));
const rint=(R,a,b)=>a+Math.floor(R()*(b-a+1)),rpick=(R,a)=>a[Math.floor(R()*a.length)];
function shuf(R,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// one block of ground, 1280 steps: [from, to, height], and no height at all where there is a hole
function groundFor(R,x0,o){const out=[];let x=0,h=0,pits=0;while(x<1280){let w=rint(R,90,200),n;if(x+w>1180){w=1280-x;n=0}else if(x<100)n=0;else n=Math.max(0,Math.min(36,h+rpick(R,[-12,0,0,12,12,24,-24])));const X=x0+x;
  if(x>260&&x<1000&&pits<2&&w>100&&R()<.24&&!(X<o.calm||X+w>o.solid)){const pw=rint(R,34,42);out.push([X,X+w-pw,n],[X+w-pw,X+w,null]);pits++}else out.push([X,X+w,n]);h=n;x+=w}return out}
// what is lying about. Nothing stands half on a step or over a hole
function thingsFor(R,prof,names,x1,n){const hat=x=>{for(const s of prof)if(x>=s[0]&&x<s[1])return s[2];return 0},out=[];let x=120;while(x<x1&&out.length<n){const c=rpick(R,names),w=D.cells[c].w,a=hat(x-2);let flat=a!=null;for(let k=x;flat&&k<=x+w+2;k+=6)flat=hat(k)===a;if(!flat||hat(x+w+2)!==a){x+=5;continue}out.push([c,x,a]);x+=w+rint(R,8,34)}
 // water near sparks, so the two can meet
 const hy=D.cells.findIndex(c=>c.n==='Hydrant');let k=0;for(const p of out.slice())if(SPARKY.test(D.cells[p[0]].n)&&++k%2){const hx=p[1]-70;if(hx>200&&hat(hx)===p[2]&&hat(hx+30)===p[2]&&out.every(q=>Math.abs(q[1]+D.cells[q[0]].w/2-hx)>D.cells[q[0]].w/2+14))out.push([hy,hx,p[2]])}return out}
function streetFor(id){const J=JOBS[id],lv=D.levels[jv(J,'lvl')],seg=Math.min(D.pool[lv.env],{catch:6,carry:5}[kindOf(id)]||lv.seg),wide=seg*1280,o={calm:J.type==='STEAL'?720:0,solid:J.type==='HOLD'?wide-1280:wide-760};
 for(let salt=0;;salt++){const R=rngFor(id,salt||''),blocks=shuf(R,Array.from({length:D.pool[lv.env]},(_,i)=>i)).slice(0,seg),prof=[];for(let s=0;s<seg;s++)prof.push(...groundFor(R,s*1280,o));const holes=prof.filter(s=>s[2]==null);
  // somebody has to be able to fall into something
  if(salt<40&&(holes.length<seg-1||J.type==='KILL'&&!holes.some(s=>s[0]>wide*.36&&s[1]<wide*.8&&prof.some(q=>q[2]!=null&&q[1]-q[0]>96&&(q[1]===s[0]||q[0]===s[1])))))continue;
  const props=thingsFor(R,prof,lv.names,wide-440,14*seg),goons=[],n=seg>4?seg*4:seg>3?15:11;for(let i=0;i<n;i++)goons.push([R()<.7?lv.gt[Math.min(2,Math.floor(i*3/n))]:rpick(R,lv.gt),520+i*270+rint(R,-40,40)]);
  return{env:lv.env,w:wide,seg,prof,props,goons,blocks,key:(SV&&SV.seed||1)+'/'+id+'/'+salt}}}
// put the painted pieces together: blocks, then holes, then ledges cut to length. Kept until another street is needed
let painted='';function paintStreet(d){if(painted===d.key)return;painted=d.key;for(const k in PLT)if(!k.startsWith('props'))delete PLT[k];for(const k in EDG)if(k!=='props')delete EDG[k];const K_=I['kit_'+d.env],R=grnd(hashS(d.key));
 for(let s=0;s<d.seg;s++){let c=I['S_'+s],g;if(!c){[c,g]=mkC(1280,360,2);I['S_'+s]=c}else g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,2560,720);g.imageSmoothingEnabled=false;g.drawRaw(I['st_'+d.env+'_'+d.blocks[s]],0,0);
  const x0=s*1280;for(const[a,b,h]of d.prof){if(b<=x0||a>=x0+1280)continue;const X=(a-x0)*2,w=(b-a)*2;
   if(h==null){const v=rint(R,0,1)*140+24,l=Math.floor(w/2);g.drawRaw(K_,v,276,l,124,X,596,l,124);g.drawRaw(K_,v+84-(w-l),276,w-l,124,X+l,596,w-l,124);g.fillStyle=({port:'#ffb000',bay:'#ff2e88',central:'#3d7bff',north:'#d1283a',dmz:'#8ac06a'})[d.env];g.globalAlpha=.7;for(const e of[X-20,X+w])for(let q=0;q<3;q++){g.beginPath();g.moveTo(e+q*7,600);g.lineTo(e+q*7+4,600);g.lineTo(e+q*7+2,606);g.lineTo(e+q*7-2,606);g.fill()}g.globalAlpha=1}
   else if(h>0){const i=h/12-1,v=(w<190?0:rint(R,0,3))*440,y=i*92;g.drawRaw(K_,v,y,w-4,92,X-4,518,w-4,92);g.drawRaw(K_,v+412,y,20,92,X+w-12,518,20,92)}}}}
// the title screen walks through a street of its own
const TITLE_={env:'bay',w:3840,seg:3,blocks:[0,1,2],key:'title'};function titleStreet(){if(!TITLE_.prof){const R=grnd(900000),p=[];for(let s=0;s<3;s++)p.push(...groundFor(R,s*1280,{calm:0,solid:9e9}));TITLE_.prof=p}paintStreet(TITLE_);return TITLE_}
