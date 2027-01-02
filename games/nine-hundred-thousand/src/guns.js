// ================= what the guns say =================
// Every gun is built from what it is: how much powder (s), how sharp (b), how much it overloads the air (d), how it
// works its action (m: slide, rev, auto, none), what the metal rings at (r), how much street answers back (e), and
// whether somebody fitted a silencer (q). One shot is made once, kept, and played a little differently each time.
const GSND=[
 {s:.34,b:.62,d:2.2,m:'slide',r:2900,e:.5},        // VX-9 Kestrel: honest
 {s:.40,b:.34,d:2.6,m:'slide',r:1900,e:.5},        // Makarova: a dull old bark
 {s:.22,b:.20,d:1.3,m:'slide',r:3900,e:.12,q:1},   // Whisper: it does
 {s:.30,b:.50,d:2.0,m:'slide',r:1400,e:.45},       // Glauk 47: plastic, flat, sensible
 {s:.38,b:1.0,d:3.0,m:'slide',r:3400,e:.75},       // Tokarin: a whip crack
 {s:.33,b:.72,d:2.2,m:'slide',r:4300,e:.5},        // Baretto 98: bright, a bit musical
 {s:.36,b:.55,d:2.4,m:'slide',r:2400,e:.5},        // Walthar: tidy
 {s:.30,b:.24,d:1.4,m:'slide',r:3100,e:.16,q:1},   // CZ Shade: a door closing
 {s:.44,b:.66,d:2.8,m:'slide',r:2100,e:.6},        // SIGIL: firm
 {s:.48,b:.28,d:1.7,m:'slide',r:1700,e:.28,q:.7},  // USP Dusk: a big gun, holding its breath
 {s:.33,b:.70,d:2.3,m:'auto',r:3000,e:.42},        // VX-9B
 {s:.32,b:.84,d:2.4,m:'auto',r:4500,e:.42},        // 93-R
 {s:.29,b:.56,d:2.2,m:'auto',r:1500,e:.38},        // G-18
 {s:.27,b:.78,d:2.0,m:'auto',r:3600,e:.36},        // TMP: paper tearing
 {s:.43,b:.62,d:2.7,m:'auto',r:2200,e:.5},         // P-Burst
 {s:.24,b:.90,d:2.0,m:'auto',r:5100,e:.34},        // Skorpio: a typewriter with a grudge
 {s:.30,b:.36,d:2.8,m:'auto',r:1200,e:.36},        // MACK: a zip, falling downstairs
 {s:.26,b:.60,d:2.8,m:'auto',r:2700,e:.36},        // Tek-Nine: rattles
 {s:.34,b:.46,d:2.5,m:'auto',r:1650,e:.42},        // Ozi: steady thuds
 {s:.38,b:.30,d:2.9,m:'auto',r:980,e:.45},         // Ingrid: a fist on a table
 {s:.31,b:.52,d:2.5,m:'auto',r:1350,e:.42},        // Drum 50
 {s:.66,b:.34,d:4.2,m:'auto',r:900,e:.7},          // Vektor .45: doors being kicked in, ten a second
 {s:.78,b:.36,d:5.0,m:'slide',r:1150,e:1.0},       // M2 Brute: fat and slow
 {s:.74,b:1.0,d:5.2,m:'slide',r:3200,e:1.15},      // Mozer: splits the street lengthways
 {s:.84,b:.86,d:5.8,m:'rev',r:2500,e:1.25},        // S&W 686: a magnum, and it knows
 {s:.88,b:.50,d:5.6,m:'slide',r:1300,e:1.2},       // Longslide
 {s:1.02,b:.42,d:7.0,m:'rev',r:800,e:1.45,w:1},    // Judge: a shotgun in a small coat
 {s:1.10,b:.66,d:7.5,m:'slide',r:1000,e:1.6,w:1},  // Desert Kestrel .50: weather
 {s:1.26,b:.58,d:9.0,m:'rev',r:700,e:1.9,w:2},     // Rhino-X 60: the building opposite files a complaint
 {s:1.34,b:.48,d:9.0,m:'slide',r:523,e:2.1,w:2,bell:1}]; // Gray's Verdict: and then a bell
// where you are standing decides what comes back: [echo times in ms], how dull they are, how long the street rumbles
const GECHO={port:[[150,330,610,1040],1500,1.7],bay:[[62,118,204,300],2700,.9],central:[[96,182,335,540,820],2100,1.5],north:[[430,930,1540],950,2.3],dmz:[[250,580,1010],1250,1.8],shop:[[18,31,47],2200,.28]};
const grnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function gunDry(i,sr){const g=GSND[i]||GSND[0],R=grnd(i*977+5),big=Math.max(0,g.s-.5),q=g.q||0,N=Math.floor(sr*(.3+g.s*.62)),o=new Float32Array(N),a=.0005+.0019*g.s*g.s,t1=.0032+.006*g.s,t2=.018+.05*g.s*g.s,t3=.045+.12*g.s*g.s,f0=330-120*g.s,f1=96-34*Math.min(1.2,g.s),fs=(1800+10500*g.b)*(1-q*.72),fe=420+260*(1-Math.min(1,g.s));
 let l1=0,l2=0,h=0,ph=0,y1=0,y2=0,hpx=0,lq=0,lq2=0;const nz=.5+.5*g.b,dr=1+(g.d-1)*.55;
 for(let n=0;n<N;n++){const t=n/sr,w=R()*2-1,fc=fe+(fs-fe)*Math.exp(-t/(t2*.9)),k=1-Math.exp(-6.283*Math.min(fc,sr*.45)/sr);l1+=(w-l1)*k;l2+=(l1-l2)*k;h+=(w-h)*.5;
  const blast=(1-t/a)*Math.exp(-t/a)*(1.5-q),crack=(w-h)*Math.exp(-t/t1)*1.5*nz*(1-q*.85),body=l2*Math.exp(-t/t2)*(2.2+2.6*g.s)*(1+big*Math.exp(-Math.pow((t-.055)/.035,2))*1.6);
  const f=f1+(f0-f1)*Math.exp(-t/.021);ph+=6.283*f/sr;const sub=Math.sin(ph)*Math.exp(-t/t3)*(.34+.42*g.s)*Math.min(1,t/.0012);
  // the bark: what a small speaker hears of a big gun
  const bf=(620-250*Math.min(1,g.s))*(1+.5*Math.exp(-t/.02)),bw=6.283*bf/sr,br=.985-.012*g.s,bk=w*(1-br)*5+2*br*Math.cos(bw)*y1-br*br*y2;y2=y1;y1=bk;const bark_=bk*Math.exp(-t/(t2*1.35))*(.5+1.5*g.s);
  let x=blast+crack+body+sub+bark_;if(q){lq+=(x-lq)*(1-.55*q);lq2+=(lq-lq2)*(1-.55*q);x=lq2*(1-.35*q)+(w-h)*.42*q*Math.exp(-Math.pow((t-.012)/.03,2))}
  hpx+=(x-hpx)*.0062;const dv=1+(dr-1)*Math.exp(-t/(.03+.05*g.s));o[n]=Math.tanh((x-hpx*.8)*dv)/Math.tanh(dv)*(dv/dr*.5+.5)*Math.min(1,(N-n)/(sr*.03))}
 // the machine around the bang
 const ring=(at,f,d,v)=>{let n0=Math.floor(at*sr);for(let n=n0;n<Math.min(N,n0+d*sr*6);n++){const t=(n-n0)/sr;o[n]+=Math.sin(6.283*f*t)*Math.exp(-t/d)*v}},tick=(at,d,v)=>{let n0=Math.floor(at*sr),p=0;for(let n=n0;n<Math.min(N,n0+d*sr*5);n++){const w=R()*2-1,t=(n-n0)/sr;o[n]+=(w-p)*Math.exp(-t/d)*v;p=w}},mv=q?1.7:1;
 if(g.m==='slide'){const a1=.045+.03*g.s;tick(a1,.004,.07*mv);ring(a1,g.r,.014,.07*mv);tick(a1+.038+.02*g.s,.006,.09*mv);ring(a1+.038+.02*g.s,g.r*1.34,.02,.07*mv)}if(g.m==='auto'){tick(.032,.003,.09);ring(.032,g.r,.01,.1);ring(.034,g.r*1.51,.008,.06)}if(g.m==='rev'){ring(.002,g.r*3,.05,.05);tick(.2,.004,.05);tick(.235,.004,.06);ring(.235,g.r*2.7,.012,.04)}
 let m=0;for(const v of o)m=Math.max(m,Math.abs(v));for(let n=0;n<N;n++)o[n]/=m||1;return o}
// what the street does with it: a few hard copies off the walls, each duller than the last, then the long roll
function gunTail(i,env,dry,sr){const g=GSND[i]||GSND[0],[ts,lp,dec]=GECHO[env]||GECHO.bay,R=grnd(i*31+ts[0]),hs=2,r=sr/hs,T_=Math.min(4.4,ts[ts.length-1]/1000+dec*(.5+g.s*1.15)),N=Math.floor(r*T_),L_=new Float32Array(N),R_=new Float32Array(N),D_=Math.floor(Math.min(dry.length/hs,r*(.07+.13*g.s))),d=new Float32Array(D_);
 for(let n=0;n<D_;n++)d[n]=(dry[n*2]+(dry[n*2+1]||0))/2*Math.min(1,(D_-n)/(D_*.5));
 const put=(out,at,gain,fc)=>{const k=1-Math.exp(-6.283*fc/r);let a=0,b=0,n0=Math.floor(at*r);for(let n=0;n<D_&&n0+n<N;n++){a+=(d[n]-a)*k;b+=(a-b)*k;out[n0+n]+=b*gain}};
 ts.forEach((ms,k)=>{const at=ms/1000,v=.95*Math.pow(.60+.2*Math.min(1,g.s),k),f=lp*Math.pow(.74,k)*(.6+.6*g.b),side=k%2?.45:1;put(L_,at,v*side,f);put(R_,at*(1.03+.02*R()),v*(1.45-side),f*.94)});
 const tau=dec*(.16+.3*g.s);for(const out of[L_,R_]){let a=0,b=0,w1=R()*6,w2=R()*6;for(let n=0;n<N;n++){const t=n/r,fc=(lp*.8)*Math.exp(-t/(tau*1.3))+190,k=1-Math.exp(-6.283*fc/r);a+=((R()*2-1)-a)*k;b+=(a-b)*k;const roll=.7+.3*Math.sin(t*7+w1)*Math.sin(t*2.7+w2);out[n]+=b*(1-Math.exp(-t/.03))*Math.exp(-t/tau)*roll*(1.3+1.7*g.s)}}
 if(g.bell)for(const[h_,v,dd]of[[1,.20,1.5],[2.02,.11,1.1],[2.76,.08,.8],[5.4,.03,.4],[.5,.14,1.9]])for(let n=0;n<N;n++){const t=n/r,s=Math.sin(6.283*g.r/2*h_*t)*Math.exp(-t/dd)*v*Math.min(1,t/.02);L_[n]+=s;R_[n]+=s*.9}
 let m=0;for(let n=0;n<N;n++){const f=Math.min(1,(N-n)/(r*.3));L_[n]*=f;R_[n]*=f;m=Math.max(m,Math.abs(L_[n]),Math.abs(R_[n]))}for(let n=0;n<N;n++){L_[n]/=m||1;R_[n]/=m||1}return{l:L_,r:R_,sr:r}}
// how loud each one is allowed to be. Small guns sit in the music; big ones push it out of the room
const gunVol=i=>{const g=GSND[i];return{dry:g.q?.22+.06*g.s:g.s<.6?.26+.2*g.s:.95+.75*(g.s-.6),tail:(g.q?.045:g.s<.6?.15:.95+.3*(g.s-.6))*Math.min(1.2,g.e),duck:g.q?0:g.s<.6?.16:g.w===2?.94:g.w?.86:.68,hold:g.s<.6?.03:.1+.3*(g.w||0)}};
const GBUF=new Map();let gunBus=null,musBus=null,musLP=null,gTail=[],fTail=[],earT=0,tryT=0;
function gunWire(top_){gunBus=AC.createGain();gunBus.gain.value=1;const sh=AC.createWaveShaper(),cv=new Float32Array(2049);for(let i=0;i<2049;i++){const x=(i-1024)/256;cv[i]=Math.tanh(x*.86)*.9}sh.curve=cv;const pre=AC.createGain();pre.gain.value=.25;gunBus.connect(pre);pre.connect(sh);sh.connect(top_);musBus=AC.createGain();musLP=AC.createBiquadFilter();musLP.type='lowpass';musLP.frequency.value=20000;musLP.Q.value=.3;musBus.connect(musLP);musLP.connect(top_);return musBus}
function gunBuf(i,env){const k=i+'/'+env;let b=GBUF.get(k);if(b){GBUF.delete(k);GBUF.set(k,b);return b}const sr=AC.sampleRate,d=gunDry(i,sr),tl=gunTail(i,env,d,sr),A=AC.createBuffer(1,d.length,sr),B=AC.createBuffer(2,tl.l.length,tl.sr);A.getChannelData(0).set(d);B.getChannelData(0).set(tl.l);B.getChannelData(1).set(tl.r);b={A,B};GBUF.set(k,b);if(GBUF.size>14)GBUF.delete(GBUF.keys().next().value);return b}
// get the next shot ready before it is needed
const gunReady=(i,env)=>{if(AC&&gunBus)try{gunBuf(i,env)}catch(e){}};
// while somebody is still talking, load everything this street is going to fire
function gunWarm(env,types){[...new Set([SV.gun,...types.map(t=>FOEGUN[t]==null?0:FOEGUN[t])])].forEach((i,k)=>setTimeout(()=>gunReady(i,env),120+k*140))}
// the people with names are not on the street until they are, so they load separately
const BOSSGUN=j=>[...j.mini?[j.mini]:[],...j.id==='c4'?['pike']:[],...j.id==='sign'?['gray','brandt']:[],...SV.act===3?['brandt']:[]];
function gunShot(i,env,o){if(!AC||!gunBus)return;try{o=o||{};const g=GSND[i]||GSND[0],t=AC.currentTime,V=gunVol(i),b=gunBuf(i,env),far=o.far||0,v=(o.v==null?1:o.v)*(.94+Math.random()*.12),rate=.97+Math.random()*.06;
 const s=AC.createBufferSource(),a=AC.createGain();s.buffer=b.A;s.playbackRate.value=rate;a.gain.value=V.dry*v*(1-far*.6);let out=a;if(far>.05){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=9000*Math.pow(.14,far);a.connect(f);out=f}if(o.pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=Math.max(-.8,Math.min(.8,o.pan));out.connect(p);out=p}s.connect(a);out.connect(gunBus);s.start(t);
 // one street, one echo each: your last roll gives way to your next one, so a long burst does not turn to porridge.
 // Theirs never touches yours
 const z=AC.createBufferSource(),y=AC.createGain();z.buffer=b.B;z.playbackRate.value=rate;y.gain.value=V.tail*v*(1-far*.25);z.connect(y);y.connect(gunBus);z.start(t);const keep=g.m==='auto'?0:1,tl_=(o.foe?fTail:gTail).filter(q=>q.end>t);while(tl_.length>keep){const q=tl_.shift();q.g.gain.cancelScheduledValues(t);q.g.gain.setTargetAtTime(0,t,.05);try{q.s.stop(t+.4)}catch(e){}}tl_.push({s:z,g:y,end:t+b.B.duration/rate});if(o.foe)fTail=tl_;else gTail=tl_;
 if(o.foe)return;const m=musBus.gain,lo=1-V.duck*(o.v==null?1:o.v);m.cancelScheduledValues(t);m.setTargetAtTime(lo,t,.004);m.setTargetAtTime(1,t+V.hold,g.s<.6?.08:.22+.2*(g.w||0));
 // the two that should not be fired indoors, or at all: the world goes dull, and something rings
 if(g.w){const f=musLP.frequency;f.cancelScheduledValues(t);f.setTargetAtTime(g.w>1?320:800,t,.006);f.setTargetAtTime(20000,t+.25*g.w,.5*g.w);if(t>earT){earT=t+2.6;for(const[h,w]of[[5230,.011],[7910,.005]]){const e=AC.createOscillator(),x=AC.createGain();e.frequency.value=h;x.gain.setValueAtTime(.0001,t);x.gain.linearRampToValueAtTime(w*g.w,t+.12);x.gain.exponentialRampToValueAtTime(.0001,t+.9+.7*g.w);e.connect(x);x.connect(gunBus);e.start(t);e.stop(t+1+.7*g.w)}}}}catch(e){}}
// Kestrel lets you try one. Walk out, or pick another, and she puts it back
function gunTry(i){clearTimeout(tryT);tryT=setTimeout(()=>{if(scene==='shop'&&shop&&shop.k==='gear'&&SV.gun===i)gunShot(i,'shop',{v:.8})},380)}
// whose gun is that? the small fry carry small guns; the people with names brought their own
const FOEGUN={heavy:1,cop:3,pike:4,quay:6,brandt:24,gray:29};
function foeShot(l,q,p){const d=q.x-p.x;gunShot(FOEGUN[q.type]==null?0:FOEGUN[q.type],l.d.env,{foe:true,far:Math.min(.85,Math.abs(d)/620),pan:d/420,v:q.type==='gray'?.6:q.type==='brandt'?.7:.62})}
