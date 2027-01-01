# Dr. Fine of St. Copay General, Papa Chrome of Chrome & Daughters, and Pip, who is nine. Same hand as Kestrel: vectors, then small paletted sprites.
import io, json, math, random
import numpy as np
from PIL import Image
from facerig import *
import kestrel as K
import limbs as LB
from kestrel import hand0, cell, shoot, bake, OL, BRASS
from cast import skinbase
BW,BH,bx=K.BW,K.BH,K.bx; S=LB.HS
def svgw(b): return K.svgw(b)
def talkmouth(f,m,lipc,smile=0,beard=None):
    mm=f.mid+3; y=254
    f.face+= [P(f'M{mm-17} {y-smile} Q{mm-4} {y-8} {mm} {y-5} Q{mm+6} {y-8} {mm+15} {y-smile} Q{mm+8} {y+12} {mm} {y+12} Q{mm-9} {y+12} {mm-17} {y-smile}Z','#4a1222','#3a0f22',2),P(f'M{mm-11} {y-3} Q{mm} {y-1} {mm+10} {y-3} L{mm+8} {y+1} Q{mm} {y+3} {mm-9} {y+1}Z','#f4f0f6'),P(f'M{mm-7} {y+10} Q{mm} {y+5} {mm+7} {y+10} Q{mm} {y+13} {mm-7} {y+10}Z','#c05a6a')]
    if not beard: f.face.append(P(f'M{mm-15} {y+4} Q{mm} {y+20} {mm+13} {y+4}',st=lipc,w=3))
MOOD=K.MOOD; MOODS=K.MOODS
def mood(m,v):
    e=dict(MOOD[m])
    if v=='blink': e.update(o=.07,l=0)
    if v=='talk': e['m']='x'
    return e
def necktrim(f,a): n=f.k['neck']; return a.replace(f'C{CX-n-4} 338 {CX-n-40} 346 {CX-n-64} 356 L{CX+n+62} 356 C{CX+n+34} 346 {CX+n} 338 {CX+n-3} 318',f'L{CX-n-1} 352 L{CX+n-3} 352')
def segs(w,h,body): return f'<svg xmlns="http://www.w3.org/2000/svg" width="384" height="416" viewBox="17 14 350 379.2"><g transform="translate(0,25)">'+body+'</g></svg>'

# ================= Dr. Fine =================
DSK='#85523a'; COAT='#e6eef4'; SCRUB='#2a8f92'; MINT='#8fe8d0'
def fine(m,v):
    e=mood(m,v); e['o']*=.94 if m not in('shock','laugh') and v!='blink' else 1
    f=Face(skin=DSK,hair='#3b2a5c',hs='#160f2a',hh='#9a7ae0',eye='#7a5a2a',brow='#1e1430',lip='#a8405e',fw=69,jaw=49,chin=13,lash=2,age=.35,browW=4.8,nose=1.18,lipW=23,seed=5,neck=28); fw=69
    # a bun with a pen through it, done at four this morning
    b=[]; b.append(C(CX+4,52,39,f.k['hair'],mix(f.k['hs'],'#05020c',.55),2,ry=31))
    for i in range(7): a=-2.9+i*.46; b.append(P(f'M{CX+4+math.cos(a)*35:.1f} {54+math.sin(a)*27:.1f} Q{CX+4+math.cos(a+.9)*18:.1f} {50+math.sin(a+.9)*16:.1f} {CX+8} {66}',st='#160f2a' if i%2 else '#7a5cc0',w=2.2,op=.7))
    b.append(P(f'M{CX-20} 36 Q{CX} 24 {CX+22} 33',st='#9a7ae0',w=4,op=.8)); pen=[P(f'M{CX-52} 70 L{CX+50} 24',st='#12101c',w=7.5),P(f'M{CX-52} 70 L{CX+50} 24',st='#f0f4fa',w=4.6),P(f'M{CX+38} 29 L{CX+54} 22',st='#d8304a',w=5),P(f'M{CX-52} 70 l-7 3',st='#d8a040',w=3)]
    f.back+=b[:1]+pen+b[1:]
    skinbase(f,e)
    if v=='talk': talkmouth(f,m,'#a8405e',3 if m in('happy','laugh','sly') else -2 if m in('bored','sad','angry') else 0)
    # bags under the eyes you could pack for a week
    f.face+= [P(f'M{f.mid-52} 205 Q{f.mid-36} 214 {f.mid-20} 204',st=f.sh2,w=2.6,op=.6),P(f'M{f.mid-49} 210 Q{f.mid-36} 217 {f.mid-24} 210',st=f.sh2,w=1.4,op=.45),P(f'M{f.mid+20} 204 Q{f.mid+34} 213 {f.mid+47} 204',st=f.sh2,w=2.4,op=.55),C(f.mid+27,238,1.9,'#2a140e'),P(f'M{f.mid-22} 234 q-7 8 -7 18',st=f.sh2,w=1.5,op=.45)]
    # hair pulled back, one silver streak, two strands that got away
    f.skull(8,182,line=120); f.shine(92,7,-44,44,.55)
    for x0,x1,x2,w in ((-30,-54,-64,20),(-10,-30,-60,18),(16,40,62,20)): f.lock(CX+x0*.3,74,CX+x1,98,CX+x2,146,w,hi=False)
    f.lock(CX-4,72,CX-34,84,CX-58,132,15,c='#c8cede'); f.lock(CX+fw-16,118,CX+fw+13,150,CX+fw-6,206,9); f.lock(CX-fw+10,150,CX-fw-10,186,CX-fw+1,232,8)
    f.hairshadow.append(f'M{CX-66} 90 H{CX+68} V140 C{CX+40} 118 {CX-30} 116 {CX-66} 150Z')
    f.top+=[P(f'M{CX-fw-3} 212 v11',st=OL,w=5),P(f'M{CX-fw-9} 218 h12 M{CX-fw-3} 212 v12',st='#39f0a8',w=4)]
    a,g=f.compose(); return necktrim(f,a)
def mirror(k):   # the round mirror on her forehead: 0 down over the eye, 2 up
    y=187; dy=(0,-30,-66)[k]; sq=(1,.5,.9)[k]; x=CX-26; yy=y+dy; o=[P(f'M{CX-68} 142 C{CX-44} 118 {CX+34} 114 {CX+68} 138',st=OL,w=11),P(f'M{CX-68} 142 C{CX-44} 118 {CX+34} 114 {CX+68} 138',st='#2a9a9a',w=7.4),P(f'M{CX-60} 134 C{CX-40} 117 {CX+30} 113 {CX+60} 131',st='#8ff0e0',w=1.8,op=.8)]
    o+=[P(f'M{x} 127 L{x} {yy-20*sq:.1f}',st=OL,w=7),P(f'M{x} 127 L{x} {yy-20*sq:.1f}',st='#aab6c6',w=3.6),C(x,yy,26,OL,ry=26*sq),C(x,yy,23.5,'#c3d0de',ry=23.5*sq),C(x,yy,19.5,'#e8fbff' if k else '#bff4f0',op=1 if k else .5,ry=19.5*sq),C(x,yy,19.5,'none','#ffffff',1.4,.9,ry=19.5*sq),P(f'M{x-12} {yy+6*sq:.1f} L{x+6} {yy-13*sq:.1f} M{x-5} {yy+12*sq:.1f} L{x+13} {yy-6*sq:.1f}',st='#ffffff',w=3.6,op=.75),C(x,yy,4.6,'#2a3a4a' if k else 'none','#5affc8',1.6,ry=4.6*sq)]
    return segs(0,0,''.join(o))
def glove(f):
    x,y,a=f(.96); return f'<g transform="translate({x:.1f},{y:.1f}) rotate({a:.1f})">'+P('M-8 -11 Q-5 0 -8 11 L9 10 Q12 0 9 -10Z',MINT,OL,2)+'</g>'
def larm(side,elbow,wrist,kind,rot,flip=1,hc=1.2): return LB.arm(side,elbow,wrist,DSK,COAT,.88,mix(COAT,'#ffffff',.5),loose=4,deco=glove)+(hand0(wrist[0],wrist[1],rot,kind,MINT,hc,flip) if kind else '')
def cigarm(elbow,wrist,rot,zip_=False):
    """two fingers up, the rest folded. The cigarette itself is the game's job: it burns down"""
    wx,wy=wrist; o=larm(-1,elbow,wrist,None,0); sh=mix(MINT,'#2a0e24',.5)
    return o+f'<g transform="translate({wx},{wy}) rotate({rot}) scale(1.18)">'+P('M-11 10 L-13 -4 Q-14 -11 -9 -14 L-10 -36 Q-9 -42 -4 -40 L-1 -16 L3 -38 Q7 -43 10 -37 L8 -13 Q16 -12 15 -4 L13 8 Q8 14 -2 13Z',MINT,OL,2.2)+P('M9 -12 Q2 -10 2 -3 Q8 0 15 -3 M2 -3 Q2 5 13 4',st=sh,w=1.7)+P('M-12 -3 Q-6 -8 2 -4 Q4 1 -2 3 Q-8 3 -12 2Z',mix(MINT,'#ffffff',.2),OL,1.7)+P('M-6 -35 v12 M6 -34 l-2 12',st='#eafff8',w=1.5)+'</g>'
def finebody():
    o=[P('M-18 174 L-20 198 C-38 204 -62 204 -80 214 C-90 222 -84 244 -74 262 L-70 300 H70 L74 262 C84 244 90 222 80 214 C62 204 38 204 20 198 L18 174Z',COAT,OL,2.4),P('M-80 214 C-90 222 -84 244 -74 262 L-70 300 H-52 C-58 262 -60 236 -54 210Z',mix(COAT,'#2a3a6a',.42),op=.75)]
    o+=[P('M-26 200 L-34 300 H34 L26 200 L0 236Z',SCRUB,OL,2),P('M-26 200 L-34 300 H-14 L-8 226Z',mix(SCRUB,'#0a1a3a',.45),op=.8),P('M-17 168 L-19 200 L1 232 L20 200 L17 168Z',DSK,OL,2),P('M-17 176 L-19 200 L-2 226 L13 186 Q0 196 -17 176Z',mix(DSK,'#2a1446',.6),op=.7)]
    # lapels, stethoscope, a mask pulled down, a pocket that has seen things
    o+=[P('M-20 196 C-40 200 -46 206 -50 214 L-36 232 L-46 240 L-22 300 L-26 240 L-20 196Z',mix(COAT,'#9ab0c8',.4),OL,2),P('M20 196 C40 200 46 206 50 214 L36 232 L46 240 L24 300 L28 240 L20 196Z',mix(COAT,'#ffffff',.6),OL,2)]
    st='M-30 202 C-42 226 -34 250 -12 252 M30 202 C40 224 34 246 26 256'
    o+=[P(st,st=OL,w=7.5),P(st,st='#3a4258',w=4.4),P(st,st='#8a96b0',w=1.3,op=.9),C(-8,252,8,'#c3d0de',OL,2),C(-8,252,4,'#6a7a92',OL,1)]
    o+=[P('M40 238 H68 V266 Q54 272 40 266Z',mix(COAT,'#ffffff',.4),OL,1.8)]+[P(f'M{46+i*7.5} 242 v-15',st=OL,w=6)+P(f'M{46+i*7.5} 242 v-15',st=c,w=3.6) for i,c in enumerate(('#d8304a','#f0f4fa','#2a8f92'))]
    o+=[P('M-47 226 h30 v18 h-30Z','#f6fafc',OL,1.8),P('M-47 226 h30 v6 h-30Z','#5affc8',OL,1),f'<text x="-32" y="241.4" font-family="DejaVu Sans" font-weight="700" font-size="9" fill="#16303a" text-anchor="middle">FINE</text>',P('M58 222 q5 -6 9 1 q4 7 -4 7 q-7 0 -5 -8Z','#a8283a',op=.75),C(72,232,1.8,'#a8283a',op=.7)]
    return svgw(LB.torso(''.join(o)))
def fineposes():
    R_,L_=1,-1; r0=larm(R_,(118,240),(30,245),'flat',184); l0=larm(L_,(-118,241),(-30,249),'flat',-3); far=larm(R_,(116,240),(-4,246),'flat',183); p={}
    p['rest']=[far+cigarm((-98,241),(-80,158),-10)]; p['lift']=[far+cigarm((-90,242),(-50,160),6)]; p['drag']=[far+cigarm((-78,243),(-15,162),14)]
    p['flat']=[r0+l0]; p['tap']=[r0+larm(L_,(-118,241),(-30,249),'tap',-3)]; p['chin']=[far,larm(L_,(-66,244),(-36,170),'fist',-62)]
    p['light']=[l0+larm(R_,(92,240),(0,176),'grip',200,-1)+f'<g transform="translate(-18,158)">'+P('M-8 -2 H8 V17 H-8Z','#c3d0de',OL,2)+P('M-8 -2 h4 v19 h-4Z','#6a7a92',op=.7)+P('M8 -2 L17 -10 L20 -4 L10 4Z','#aebccc',OL,1.8)+P('M-4 -2 V-7 H4 V-2Z','#e8d08a',OL,1.4)+'</g>']
    board='<g transform="translate(-6,-22)">'+P('M-58 182 L14 170 L30 262 L-42 274Z','#8a5a34',OL,2.4)+P('M-51 188 L9 178 L23 256 L-37 266Z','#f4f6f0',OL,1.2)+P('M-32 178 l20 -3.4 l2 11 l-20 3.4Z','#aab6c6',OL,1.8)+''.join(P(f'M{-42+i*1.8:.0f} {202+i*9} l{40-(i*13)%15} -6',st='#5a6a7a' if i%3 else '#c8304a',w=2.2) for i in range(6))+'</g>'
    p['hold']=[larm(L_,(-120,240),(-54,238),'grip',-10)+board]; p['wipe']=[larm(R_,(116,238),(40,206),'grip',196,-1)+P('M32 206 L4 216',st=OL,w=6.6)+P('M32 206 L4 216',st='#d8304a',w=4)]
    p['cross']=[larm(R_,(108,236),(-16,230),'flat',186)+larm(L_,(-108,238),(40,238),'grip',-4)]
    p['cheer']=[larm(L_,(-140,200),(-134,116),'open',-8)+larm(R_,(140,200),(134,116),'open',8,-1)]
    p['tell']=[r0+larm(L_,(-118,238),(-146,160),'open',-14)]; p['point']=[l0+larm(R_,(118,238),(146,166),'point',-38)]; p['show']=[l0+larm(R_,(126,230),(134,146),'grip',-88,-1)]
    band='M-26 192 Q8 176 38 186'; p['snap']=[larm(L_,(-112,238),(-40,196),'grip',-16)+larm(R_,(116,238),(50,190),'open',-30,-1)+P(band,st=OL,w=9)+P(band,st=MINT,w=6)+P(band,st='#e8fff8',w=1.6)]
    p['needle']=[l0+larm(R_,(118,238),(104,160),'grip',-100,-1)+'<g transform="translate(100,148) rotate(-26) scale(1.1)">'+P('M-7 -44 H7 V4 H-7Z','#e8fbff',OL,2)+P('M-5 -24 H5 V2 H-5Z','#ff5aa8')+P('M-7 -10 h6 M-7 -20 h6 M-7 -30 h6',st='#5a6a7a',w=1.4)+P('M-11 4 H11 M0 4 V20 M-7 20 H7',st=OL,w=4.4)+P('M0 -44 V-66',st='#c3d0de',w=2.2)+'</g>'+'<g transform="translate(104,160) rotate(-100) scale(-1.2,1.2)">'+P('M2 -11 L13 -9 Q17 -7 14 -3 Q18 0 13 3 Q16 8 10 10 Q9 14 3 13 Q-2 2 2 -11Z',MINT,OL,2)+P('M4 -4 L14 -3 M3 3 L13 3 M3 9 L10 10',st=mix(MINT,'#2a0e24',.5),w=1.6)+'</g>']
    return p

# ================= Papa Chrome =================
CSK='#d79a74'; DENIM='#3a5480'; TEE='#c86a2a'; STEEL='#b8c6d6'; GING='#d8641e'
def chrome_(m,v):
    e=mood(m,v)
    f=Face(skin=CSK,hair=GING,hs='#7a2c0c',hh='#ffc07a',eye='#3a8ac0',brow='#c0501a',lip='#a8584a',fw=79,jaw=64,chin=20,cy=292,lash=0,age=.8,browW=8,nose=1.5,lipW=22,seed=7,neck=47,male=1); fw=79
    # the beard: two plaits with hex nuts on, and a lot of opinion behind them
    f.underhair.append(P(f'M{CX-fw+3} 196 C{CX-fw-5} 244 {CX-60} 306 {CX-18} 322 C{CX-6} 328 {CX+28} 328 {CX+38} 320 C{CX+70} 300 {CX+fw+1} 244 {CX+fw-4} 192 C{CX+fw-14} 214 {CX+56} 226 {CX+44} 228 C{CX+30} 222 {CX-8} 222 {CX-26} 230 C{CX-46} 232 {CX-62} 218 {CX-fw+3} 196Z',GING,'#3a1206',2.2))
    r=random.Random(3)
    for i in range(34): x=CX-62+i*4; y=236+abs(i-17)*-1.1+r.uniform(-4,8); f.underhair.append(P(f'M{x:.0f} {y+12:.0f} q{r.uniform(-5,5):.0f} 26 {(CX+10-x)*.28:.0f} {r.randint(40,58)}',st=r.choice(('#8a3410','#f08a3a','#ffb46a','#b04a14','#c8c0b8')),w=r.choice((1.6,2.2,3)),op=.75))
    skinbase(f,e,mouth=v!='talk')
    if v=='talk': talkmouth(f,m,'#a8584a',3 if m in('happy','laugh','sly') else -2 if m in('bored','sad','angry') else 0,True)
    f.face+=[P(f'M{f.mid-34} 250 C{f.mid-40} 232 {f.mid-16} 228 {f.mid+2} 236 C{f.mid+20} 228 {f.mid+42} 232 {f.mid+38} 250 C{f.mid+26} 242 {f.mid+16} 246 {f.mid+4} 245 C{f.mid-8} 247 {f.mid-22} 242 {f.mid-34} 250Z',mix(GING,'#ffb060',.15),'#3a1206',2),P(f'M{f.mid-26} 242 q12 -6 26 -2 M{f.mid+8} 240 q12 -4 24 2',st='#ffc890',w=2,op=.8)]
    f.face+=[C(f.mid-2,222,9,'#d86a5a',op=.35,ry=7),P(f'M{f.mid-60} 184 l-8 -5 M{f.mid-61} 191 l-9 0 M{f.mid-59} 197 l-8 4 M{f.mid+55} 186 l6 -4 M{f.mid+55} 193 l7 1',st=f.sh2,w=1.6,op=.6),P(f'M{CX-30} 104 Q{CX} 98 {CX+38} 104 M{CX-26} 116 Q{CX+4} 110 {CX+36} 116',st=f.sh2,w=1.8,op=.4)]
    # bald as a bearing, buzzed round the sides, a weld scar, a pencil stub
    f.face+=[C(CX+18,92,20,'#fff0dc',op=.5,ry=8),P(f'M{CX+44} 112 l8 14 M{CX+40} 118 l10 -2 M{CX+44} 124 l10 -2',st=mix(CSK,'#7a2a2a',.5),w=2,op=.8)]
    for i in range(18): y=138+i*3.6; f.underhair.append(P(f'M{CX-fw+2+i*.3:.1f} {y:.1f} l7 {-3+i%3}',st='#a8481a',w=2,op=.8))
    f.top+=[C(CX-fw-3,214,6.5,'none',OL,5),C(CX-fw-3,214,6.5,'none','#c3d0de',2.8)]
    a,g=f.compose(); return necktrim(f,a)
def plaits():
    o=[]
    for s,x in ((-1,CX-14),(1,CX+26)):
        for i in range(4): w=15-i*1.8; y=318+i*15; o.append(P(f'M{x+s*i*2-w} {y} Q{x+s*i*2-w-3} {y+13} {x+s*i*2} {y+17} Q{x+s*i*2+w+3} {y+13} {x+s*i*2+w} {y} Q{x+s*i*2} {y-7} {x+s*i*2-w} {y}Z',GING if i%2 else '#e8782e','#3a1206',2)+P(f'M{x+s*i*2-w*.5:.1f} {y+3} q{w*.4:.1f} 8 {w*.5:.1f} 10',st='#ffc07a',w=1.8,op=.8))
        y=318+4*15+4; X=x+s*8; o.append(P(f'M{X-10} {y-5} L{X} {y-10} L{X+10} {y-5} L{X+10} {y+6} L{X} {y+11} L{X-10} {y+6}Z','#c3d0de',OL,2)+C(X,y,4,'#3a4258',OL,1.2)+P(f'M{X-5} {y+10} q5 14 10 0',GING,'#3a1206',1.8))
    return segs(0,0,''.join(o))
def goggles(k):
    y=188; dy=(0,-30,-62)[k]; sq=(1,.62,.9)[k]; yy=y+dy; n,f_=CX-25,CX+43; o=[P(f'M{CX-80} {yy+6} C{CX-60} {yy-6} {CX+62} {yy-8} {CX+78} {yy+2}',st=OL,w=15),P(f'M{CX-80} {yy+6} C{CX-60} {yy-6} {CX+62} {yy-8} {CX+78} {yy+2}',st='#5a3a24',w=10.6),P(f'M{CX-74} {yy+1} C{CX-54} {yy-9} {CX+56} {yy-11} {CX+72} {yy-3}',st='#a8764a',w=1.8,op=.8)]
    for x,w in ((n,29),(f_,25)): o+=[C(x,yy,w,OL,ry=w*sq),C(x,yy,w-2.6,BRASS,ry=(w-2.6)*sq),C(x,yy,w-8,'#14282a',ry=(w-8)*sq),C(x,yy,w-9.5,'#3ad0a0' if k else '#2a8a70',op=.9 if k else .5,ry=(w-9.5)*sq),P(f'M{x-10} {yy+5*sq:.1f} L{x+4} {yy-11*sq:.1f} M{x-3} {yy+10*sq:.1f} L{x+10} {yy-4*sq:.1f}',st='#eafff6',w=3.4,op=.7)]+[C(x+math.cos(a)*(w-5),yy+math.sin(a)*(w-5)*sq,1.7,'#7a5420') for a in (.5,1.9,3.4,4.9)]
    o.append(P(f'M{n+24} {yy-4} Q{(n+f_)/2} {yy-10} {f_-20} {yy-4}',st=OL,w=8)+P(f'M{n+24} {yy-4} Q{(n+f_)/2} {yy-10} {f_-20} {yy-4}',st=BRASS,w=4.4)); return segs(0,0,''.join(o))
MX=dict(prof=LB.BULKY,sx=88,sy=198)
def steelarm(side,elbow,wrist,kind,rot,flip=1,hc=1.5):
    """his right arm. Three daughters, nine months, no manual"""
    def deco(f):
        o=''
        for t in (.3,.66,.8,.92): x,y,a=f(t); w=LB.width(t,LB.BULKY)/2-1; o+=f'<g transform="translate({x:.1f},{y:.1f}) rotate({a:.1f})">'+P(f'M0 {-w} Q6 0 0 {w}',st=OL,w=2.8)+P(f'M4 {-w+1} Q10 0 4 {w-1}',st='#eef6ff',w=1.5,op=.8)+'</g>'
        x,y=elbow; x,y,_=f(.48); o+=C(x,y,20,OL)+C(x,y,17.5,'#8a98ac')+C(x,y,11,'#3a2410')+C(x,y,8,'#ff8a1e')+C(x,y,3.6,'#fff0c8')
        x,y,a=f(.73); o+=f'<g transform="translate({x:.1f},{y:.1f}) rotate({a:.1f}) scale(1.1)">'+P('M-6 -2 l4 -7 l4 7 l7 1 l-5 5 l1 7 l-7 -4 l-7 4 l2 -7 l-6 -5Z','#ff5aa8',OL,1.2)+'</g>'; x,y,a=f(.865)
        return o+f'<g transform="translate({x:.1f},{y:.1f}) rotate({a:.1f})">'+''.join(C(math.cos(q)*5,math.sin(q)*5,3.4,'#ffe27a',OL,.8) for q in (0,1.26,2.5,3.8,5))+C(0,0,2.7,'#ff8a1e')+'</g>'
    return LB.arm(side,elbow,wrist,STEEL,TEE,.21,mix(TEE,'#ffffff',.15),loose=5,deco=deco,cuffw=7,**MX)+hand0(wrist[0],wrist[1],rot,kind,STEEL,hc,flip)
def farm(side,elbow,wrist,kind,rot,flip=1,hc=1.5):
    def deco(f):
        x,y,a=f(.74); o=f'<g transform="translate({x:.1f},{y:.1f}) rotate({a:.1f})" opacity=".8">'+P('M-14 0 q0 -11 8 -9 q5 1 6 7 q1 -6 6 -7 q8 -2 8 9 q-2 9 -14 14 q-12 -5 -14 -14Z','#a8283a',OL,1)+'<text x="0" y="5.5" font-family="DejaVu Sans" font-weight="700" font-size="8.5" fill="#fff" text-anchor="middle">x3</text></g>'
        for t in (.6,.64,.68,.82,.86,.9): x,y,a=f(t); o+=P(f'M{x-3:.1f} {y-8:.1f} l5 -4 M{x+2:.1f} {y+5:.1f} l5 -4',st='#c0501a',w=1.4,op=.55)
        return o
    return LB.arm(side,elbow,wrist,CSK,TEE,.24,mix(TEE,'#ffffff',.15),loose=5,deco=deco,cuffw=7,**MX)+hand0(wrist[0],wrist[1],rot,kind,CSK,hc,flip)
def chromebody():
    o=[P('M-28 172 L-30 196 C-50 200 -80 202 -102 214 C-114 224 -106 246 -96 264 L-92 300 H92 L96 264 C106 246 114 224 102 214 C80 202 50 200 30 196 L28 172Z',TEE,OL,2.4),P('M-102 214 C-114 224 -106 246 -96 264 L-92 300 H-66 C-70 262 -74 234 -66 208Z',mix(TEE,'#2a0e24',.5),op=.7),P('M-28 170 L-31 198 Q0 222 32 198 L28 170Z',CSK,OL,2),P('M-28 178 L-31 198 Q-12 212 4 212 L24 184 Q0 198 -28 178Z',mix(CSK,'#2a1446',.6),op=.7),P('M-34 198 Q0 228 36 198',st=mix(TEE,'#1a0e24',.5),w=5,op=.8)]
    o+=[P('M-62 300 V246 Q-62 238 -54 238 H54 Q62 238 62 246 V300Z',DENIM,OL,2.4),P('M-62 300 V246 Q-62 238 -54 238 H-30 V300Z',mix(DENIM,'#0a1030',.5),op=.7)]+[P(f'M{x} 242 C{x*1.1:.0f} 222 {x*1.5:.0f} 206 {x*1.7:.0f} 200',st=OL,w=19)+P(f'M{x} 242 C{x*1.1:.0f} 222 {x*1.5:.0f} 206 {x*1.7:.0f} 200',st=DENIM if x>0 else mix(DENIM,'#0a1030',.35),w=15)+C(x,246,6.5,BRASS,OL,1.6) for x in (-46,46)]
    o+=[P('M-56 244 H56',st=mix(DENIM,'#ffffff',.4),w=1.4,op=.8,x='stroke-dasharray="4 3"'),P('M-24 256 H26 V290 H-24Z',mix(DENIM,'#ffffff',.08),OL,1.8),P('M-20 260 H22',st='#e0a848',w=1.4,x='stroke-dasharray="3 3"')]+[P(f'M{-14+i*11} 262 v-{18+i*4}',st=OL,w=7)+P(f'M{-14+i*11} 262 v-{18+i*4}',st=c,w=4.4) for i,c in enumerate(('#c3d0de','#d8304a','#ffd27a'))]
    o+=[P('M34 262 h22 v16 h-22Z','#f6ead0',OL,1.6),'<text x="45" y="273.5" font-family="DejaVu Sans" font-weight="700" font-size="8" fill="#8a2a1a" text-anchor="middle">DAD</text>']; return svgw(LB.torso(''.join(o)))
def chromeposes():
    R_,L_=1,-1; r0=steelarm(R_,(140,240),(44,243),'flat',184); l0=farm(L_,(-140,241),(-38,248),'flat',-3); p={}
    p['rest']=[r0+l0]; p['tap']=[r0+farm(L_,(-140,241),(-38,248),'tap',-3)]; p['chin']=[steelarm(R_,(138,240),(26,246),'flat',183),farm(L_,(-86,244),(-46,172),'fist',-56)]
    p['hold']=[farm(L_,(-142,238),(-72,232),'grip',-10)]
    p['wipe']=[steelarm(R_,(136,236),(62,216),'grip',196,-1)+'<g transform="translate(52,214) rotate(24) scale(1.15)">'+P('M4 -5 H-16 V5 H4Z','#d8304a',OL,2)+P('M-16 -2 H-44 V2 H-16Z','#d8e2ee',OL,1.4)+'</g>']
    p['cross']=[steelarm(R_,(128,236),(-10,228),'flat',186)+farm(L_,(-128,238),(56,236),'grip',-4)]
    p['cheer']=[farm(L_,(-158,204),(-148,112),'fist',-86,hc=1.4)+steelarm(R_,(158,204),(148,112),'fist',-94,-1,hc=1.4)]
    p['tell']=[r0+farm(L_,(-138,238),(-152,158),'open',-12,hc=1.35)]; p['point']=[l0+steelarm(R_,(146,238),(106,182),'point',160,-1)]; p['show']=[l0+steelarm(R_,(146,230),(146,144),'grip',-88,-1)]
    return p

# ================= Pip, nine =================
def pip(m,v):
    e=mood(m,v); e['i']=1.12
    f=Face(skin='#e6b08c',hair='#e8702a',hs='#8a3410',hh='#ffd08a',eye='#3a9ac0',brow='#c05a20',lip='#c8646a',fw=72,jaw=46,chin=13,cy=272,lash=1,browW=4,nose=.72,lipW=19,seed=9,neck=22,eyeh=12.5,eyew=19.5); fw=72
    for s in (-1,1):    # bunches, not level
        x=CX+s*(fw+4); y=132+(s>0)*8
        for a in range(4): f.lock(x,y,x+s*(22+a*5),y+6+a*9,x+s*(18+a*9),y+50+a*8,22-a*2,f.back)
        f.back.append(C(x,y,8,'#29e6ff',OL,2))
    skinbase(f,e)
    if v=='talk': talkmouth(f,m,'#c8646a',4)
    if m in('happy','laugh') and v!='talk': f.face.append(P(f'M{f.mid-2} 249 h7 v6 h-7Z','#4a1222'))          # the tooth fairy still owes her
    r=random.Random(6); f.face+=[C(f.mid+r.uniform(-40,42),r.uniform(206,222),1.5,'#b86a44',op=.7) for _ in range(14)]+[P(f'M{f.mid+30} 232 q10 -4 18 2 q-6 8 -16 5Z','#2a2228',op=.55),P(f'M{CX-34} 128 q8 -5 18 -2 q-4 8 -14 7Z','#2a2228',op=.4)]
    f.skull(6,170,line=124); [f.lock(CX+a,76,CX+a*1.5,98,CX+b,138,18) for a,b in ((-20,-52),(-4,-26),(12,10),(22,46))]; f.hairshadow.append(f'M{CX-64} 90 H{CX+66} V138 H{CX-64}Z')
    # a welding mask three sizes up, tipped back
    f.top+=[P(f'M{CX-82} 128 C{CX-92} 70 {CX-56} 22 {CX+2} 20 C{CX+62} 20 {CX+94} 66 {CX+84} 126 C{CX+56} 100 {CX-50} 100 {CX-82} 128Z','#3a4258',OL,2.6),P(f'M{CX-82} 128 C{CX-92} 70 {CX-56} 22 {CX+2} 20 C{CX-34} 36 {CX-54} 70 {CX-56} 112Z','#1e2436',op=.7),P(f'M{CX-34} 50 H{CX+42} L{CX+48} 84 H{CX-40}Z','#0c1014',OL,2),P(f'M{CX-30} 54 H{CX+38} L{CX+43} 80 H{CX-35}Z','#1a6a5a'),P(f'M{CX-22} 76 L{CX-6} 56 M{CX-10} 78 L{CX+8} 56',st='#9affd8',w=3,op=.7),P(f'M{CX+50} 40 Q{CX+74} 60 {CX+78} 96',st='#8a96b0',w=3,op=.8),P(f'M{CX-64} 64 l6 -7 6 7 -6 7Z','#ff5aa8',OL,1),C(CX+64,86,5,'#ffe27a',OL,1)]
    a,g=f.compose(); return necktrim(f,a)
def piphands(k):
    o=[]
    for s in (-1,1): x=s*52; o.append(P(f'M{x-15} 262 Q{x-17} {246-k*0} {x-9} 243 H{x+10} Q{x+17} 246 {x+15} 262Z','#e6b08c',OL,2)+P(f'M{x-6} 245 v9 M{x+1} 244 v10 M{x+8} 246 v8',st='#a8684a',w=1.6))
    return svgw(''.join(o))

# ================= sheets =================
def headsheet(fn,over,hh,oy=337,extra=()):
    HW=156; joint=lambda svg: cell(svg,HW,hh,192,oy,S)
    hs=[joint(fn(m,v)) for m in MOODS for v in('open','blink','talk')]+[joint(o) for o in over]+[joint(o) for o in extra]; H=[bake(i,HW,hh) for i in shoot(hs,(HW,hh))]
    hd=Image.new('RGBA',(HW*(9+(1 if extra else 0)),hh*3))
    for i,im in enumerate(H): hd.paste(im,((i//3)*HW,(i%3)*hh))
    return hd,HW
def bodysheet(body,P_,more=()):
    names=['body']; sv=[body]
    for k,l in P_.items():
        for j,s in enumerate(l): names.append(k+(str(j) if j else '')); sv.append(svgw(s))
    for n,s in more: names.append(n); sv.append(s)
    S_=shoot(sv,(BW,BH)); B=[bake(i,BW,BH,under=S_[0] if k else None) for k,i in enumerate(S_)]; boxes=[b.getbbox() for b in B]; x=y=rowh=0; W_=1100; pos=[]
    for b in boxes:
        w,h=b[2]-b[0],b[3]-b[1]
        if x+w>W_: x=0; y+=rowh+1; rowh=0
        pos.append((x,y)); x+=w+1; rowh=max(rowh,h)
    at=Image.new('RGBA',(W_,y+rowh)); idx={}
    for n,im,b,p in zip(names,B,boxes,pos): at.paste(im.crop(b),p); idx[n]=[p[0],p[1],b[2]-b[0],b[3]-b[1],b[0]-BW//2,b[1]]
    return at,idx
Q=lambda im,n=96: im.quantize(n,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE)
if __name__=='__main__':
    import sys
    for key,fn,ov,hh,body,ps,ex in (('fine',fine,[mirror(k) for k in range(3)],192,finebody(),fineposes(),()),('chrome',chrome_,[goggles(k) for k in range(3)],180,chromebody(),chromeposes(),(plaits(),))):
        if len(sys.argv)>1 and key not in sys.argv: continue
        oy=337
        if ex: # the plaits hang below the collar: same joint, taller cell
            hd,HW=headsheet(fn,ov,hh)
            at,idx=bodysheet(body,ps,(('plait',svgw(f'<g transform="translate(0,{LB.JY-6}) scale({S}) translate(-192,-{oy-25})">'+ex[0][ex[0].index('<g'):ex[0].rindex('</svg>')]+'</g>')),))
        else: hd,HW=headsheet(fn,ov,hh); at,idx=bodysheet(body,ps)
        Q(hd).save(f'assets/{key}_head.png'); Q(at).save(f'assets/{key}_body.png'); json.dump(dict(idx=idx,moods=MOODS,hw=HW,hh=hh),open(f'assets/{key}.json','w'))
    if len(sys.argv)<2 or 'pip' in sys.argv:
        svs=[cell(pip(m,v),176,206,192,337,.44) for m in ('neutral','happy','shock','sly') for v in('open','blink','talk')]; H=[bake(i,176,206) for i in shoot(svs,(176,206))]; hd=Image.new('RGBA',(176*4,206*3)); [hd.paste(im,((i//3)*176,(i%3)*206)) for i,im in enumerate(H)]; Q(hd).save('assets/pip_head.png'); ph=bake(shoot([piphands(0)],(BW,BH))[0],BW,BH); ph.crop((BW//2-80,236,BW//2+80,266)).save('assets/pip_hands.png')
