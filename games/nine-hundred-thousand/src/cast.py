import sys, math
from facerig import *
def skinbase(f,e,cyberL=None,cyberR=None,brows=True,nose=True,mouth=True,eyes=True,browcol=None,lip=None):
    e=EXP[e] if isinstance(e,str) else e
    if eyes: f.eye('n',e,cyber=cyberL); f.eye('f',e,cyber=cyberR)
    if brows: f.browp(e,browcol)
    if nose: f.nosep()
    if mouth: f.mouth(e,lip)
# ---- clothes
def torso(f,c,sh=None,v=40,y=330):
    sh=sh or mix(c,'#05020c',.5); d=f'M-10 420 V384 C40 356 96 348 {CX-44} {y} L{CX+4} {y+v} L{CX+44} {y} C296 348 350 356 394 384 V420Z'
    f.body.append(P(d,c,mix(c,'#05020c',.7),2.4)); f.body.append(P(f'M-10 420 V384 C40 356 96 348 {CX-44} {y} L{CX-20} {y+40} C90 372 60 392 52 420Z',sh,op=.75))
def lapel(f,c,w=46,y=322,drop=98,high=0):
    d1=f'M{CX-42} {y-high} C{CX-62} {y+6-high} {CX-w-34} {y+22} {CX-w-38} {y+36} L{CX-w-6} {y+50} L{CX-w-16} {y+60} L{CX-6} {y+drop} L{CX-14} {y+56} C{CX-32} {y+36} {CX-40} {y+18} {CX-42} {y-high}Z'
    d2=f'M{CX+42} {y-high} C{CX+60} {y+6-high} {CX+w+32} {y+22} {CX+w+36} {y+36} L{CX+w+6} {y+50} L{CX+w+16} {y+60} L{CX+10} {y+drop} L{CX+20} {y+56} C{CX+34} {y+36} {CX+40} {y+18} {CX+42} {y-high}Z'
    ol=mix(c,'#05020c',.7); f.body+= [P(d1,mix(c,'#05020c',.22),ol,2.2),P(d2,c,ol,2.2),P(f'M{CX+48} {y+8} C{CX+62} {y+14} {CX+w+22} {y+26} {CX+w+28} {y+36}',st=mix(c,'#ffffff',.5),w=2.2,op=.8),P(f'M{CX-50} {y+10} C{CX-64} {y+16} {CX-w-24} {y+26} {CX-w-30} {y+35}',st=mix(c,'#ffffff',.35),w=2,op=.6)]
def popcollar(f,c,lining,y=300,h=30):   # tall trench collar standing round the neck
    ol=mix(c,'#05020c',.7); f.bb.append(P(f'M{CX-66} 352 C{CX-72} 320 {CX-62} {y-8} {CX-50} {y-h+10} C{CX-20} {y+6} {CX+24} {y+6} {CX+52} {y-h+10} C{CX+64} {y-8} {CX+74} 320 {CX+66} 352Z',mix(lining,'#05020c',.4),ol,2.2))
    f.body+=[P(f'M{CX-50} {y-h+12} C{CX-68} {y-4} {CX-82} 326 {CX-96} 356 L{CX-50} 384 L{CX-22} 420 L{CX-8} 400 C{CX-36} 372 {CX-48} 336 {CX-50} {y-h+12}Z',mix(c,'#05020c',.2),ol,2.2),P(f'M{CX+52} {y-h+12} C{CX+70} {y-4} {CX+84} 326 {CX+98} 356 L{CX+54} 384 L{CX+28} 420 L{CX+10} 400 C{CX+36} 372 {CX+48} 336 {CX+52} {y-h+12}Z',c,ol,2.2),
      P(f'M{CX-50} {y-h+12} C{CX-48} 336 {CX-36} 372 {CX-8} 400 L{CX-2} 388 C{CX-28} 362 {CX-40} 334 {CX-50} {y-h+12}Z',lining),P(f'M{CX+52} {y-h+12} C{CX+48} 336 {CX+36} 372 {CX+10} 400 L{CX+4} 388 C{CX+28} 362 {CX+40} 334 {CX+52} {y-h+12}Z',mix(lining,'#ffffff',.12)),
      P(f'M{CX+56} {y-h+20} C{CX+72} {y} {CX+82} 326 {CX+92} 352',st=mix(c,'#ffffff',.55),w=2.6,op=.85)]
def shirt(f,c='#e8eaf4',tie=None,y=324):
    f.body+=[P(f'M{CX-40} {y} L{CX+2} {y+44} L{CX+42} {y} L{CX+54} 420 H{CX-54}Z',mix(c,'#1a1030',.25)),P(f'M{CX-40} {y-6} L{CX-46} {y+22} L{CX-22} {y+50} L{CX} {y+26}Z',c,mix(c,'#1a1030',.7),1.8),P(f'M{CX+41} {y-6} L{CX+48} {y+22} L{CX+26} {y+50} L{CX+3} {y+26}Z',c,mix(c,'#1a1030',.7),1.8)]
    if tie: f.body+=[P(f'M{CX-8} {y+25} L{CX+12} {y+25} L{CX+8} {y+40} L{CX+18} 420 H{CX-14} L{CX-4} {y+40}Z',tie,mix(tie,'#05020c',.6),1.8),P(f'M{CX-4} {y+40} H{CX+8}',st=mix(tie,'#05020c',.6),w=1.8)]
def led(f,d,col,w=2.4): f.face.append(P(d,st=mix(col,'#05020c',.55),w=w+2.4)); f.face.append(P(d,st=mix(col,'#ffffff',.45),w=w)); f.glow.append(P(d,st=col,w=w+.6))
def ledf(f,d,col,w=2.4,to='top'): getattr(f,to).append(P(d,st=mix(col,'#ffffff',.45),w=w)); (f.gb if to=='body' else f.glow).append(P(d,st=col,w=w+.6))
def dot(f,x,y,r,col,to='face'): getattr(f,to).append(C(x,y,r+1.6,'#0c0e18')); getattr(f,to).append(C(x,y,r,mix(col,'#ffffff',.5))); (f.gb if to=='body' else f.glow).append(C(x,y,r+.6,col))
def plate(f,d,c='#aebccc',to='face'): L=getattr(f,to); L.append(P(d,c,'#1a2030',2)); L.append(P(d,'url(#ch)',op=.85))
def defs(f): f.back.insert(0,'<defs><linearGradient id="ch" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".8"/><stop offset=".35" stop-color="#8fa2b8" stop-opacity=".25"/><stop offset=".55" stop-color="#1a2236" stop-opacity=".6"/><stop offset=".8" stop-color="#c8d6e6" stop-opacity=".5"/><stop offset="1" stop-color="#1a2236" stop-opacity=".5"/></linearGradient></defs>')
def eyeplate(f,col='#29e6ff',big=False):   # cyber socket round the near eye
    x,y=f.mid-34,187; r=25
    plate(f,f'M{x-27} {y-18} Q{x-8} {y-32} {x+15} {y-20} L{x+22} {y-6} Q{x+20} {y+17} {x+4} {y+23} L{x-15} {y+21} L{x-30} {y+7}Z','#9fb0c4'); 
def port(f,x=None,y=196,col='#29e6ff'):
    x=x or CX-f.k['fw']+2; f.top+=[C(x,y,10,'#2a3246','#0c0e18',2),C(x,y,6.5,'#8ea0b6'),C(x,y,3.4,'#0c0e18')]; dot(f,x,y,2,col,'top')
def cable(f,d,c='#1a1e2e',w=6): f.body.append(P(d,st='#05060c',w=w+2.5)); f.body.append(P(d,st=c,w=w)); f.body.append(P(d,st=mix(c,'#ffffff',.5),w=1.4,op=.7,x='transform="translate(-1.5,-1.5)"'))
def sweep(f,n,x0,x1,y0,tipx,tipy,w,bend=-20,c=None,to=None,jit=8):
    r=f.r
    for i in range(n):
        t=i/max(1,n-1); xs=x0+(x1-x0)*t; f.lock(xs,y0+abs(t-.5)*16,xs+(tipx(t)-xs)*.45+bend*(.5-t)*1.2,(y0+tipy(t))*.5-14,tipx(t)+r.uniform(-jit,jit)*.5,tipy(t)+r.uniform(-jit,jit),w*(1-.12*r.random()),to,c)

# ================= the cast =================
def nine(v,e):
    amb='#d8932e'
    f=Face(skin='#ecbd9b',hair='#dfe4f4',hs='#6f7bb0',hh='#ffffff',eye='#4a7fc8',brow='#8a92b8',lip='#c0707a',fw=71,jaw=50,chin=11,bg=('#1d1238','#ff7a3c'),rim=('#29e6ff','#ffb04a'),seed=3); defs(f)
    popcollar(f,amb,'#b3203c') if v!='B' else None
    f.body.insert(0,P(f'M-10 420 V386 C40 360 96 350 {CX-44} 334 L{CX} 392 L{CX+44} 334 C296 350 350 360 394 386 V420Z',amb,mix(amb,'#05020c',.7),2.4)); f.body.insert(1,P('M-10 420 V386 C40 360 90 352 120 346 C100 376 84 396 80 420Z',mix(amb,'#2a0a20',.5),op=.8)); f.body.insert(1,P(f'M{CX-30} 346 L{CX+2} 372 L{CX+32} 346 L{CX+20} 420 H{CX-16}Z','#1c2036'))
    if v=='A':
        for i in range(6): f.lock(CX-66+i*4,120+i*16,CX-96,160+i*14,CX-86+i*5,214+i*9,20,f.back)
        eyeplate(f); skinbase(f,e,cyberL='#29e6ff'); led(f,f'M{f.mid-60} 214 L{f.mid-50} 232 L{f.mid-34} 236','#29e6ff',1.8); dot(f,f.mid-58,176,1.6,'#29e6ff'); port(f)
        f.skull(12,176); 
        sweep(f,7,CX+30,CX-40,80,lambda t:CX+84-t*168,lambda t:132+34*math.sin(t*3.1)**2+ (18 if t>.8 else 0),34,bend=30)
        for a in ((CX-10,82,CX+36,92,CX+62,150,32),(CX+2,80,CX-6,104,CX+26,156,30),(CX-16,80,CX-52,92,CX-26,148,30),(CX-22,78,CX-82,92,CX-72,166,30)): f.lock(*a)
        for a in ((CX-26,74,CX-46,46,CX-78,52,26),(CX-4,68,CX-14,38,CX-46,34,26),(CX+18,70,CX+20,44,CX-4,36,22),(CX+36,78,CX+62,58,CX+70,76,22)): f.lock(*a)
        f.hairshadow.append(f'M{CX-70} 90 H{CX+70} V134 L{CX+52} 152 L{CX+40} 128 L{CX+24} 156 L{CX+6} 130 L{CX-26} 150 L{CX-44} 130 L{CX-70} 168Z')
    if v=='B':
        torso(f,'#d8932e'); popcollar(f,amb,'#b3203c',y=286,h=34)
        eyeplate(f); skinbase(f,e,cyberL='#29e6ff'); f.cap(f'M{CX-74} 178 C{CX-80} 120 {CX-50} 66 {CX} 64 C{CX+56} 64 {CX+76} 112 {CX+72} 168 C{CX+62} 138 {CX+40} 116 {CX} 112 C{CX-40} 112 {CX-62} 140 {CX-64} 186Z',c='#9aa2c8')
        for i,(dx,y) in enumerate(((0,118),(8,134),(16,150))): ledf(f,f'M{CX-70+dx*.2:.0f} {y+8} l12 -4 l6 -12 l14 -3','#29e6ff',1.5)
        port(f)
        for a in ((CX-38,76,CX-4,84,CX+20,150,32),(CX-34,72,CX+30,76,CX+50,170,34),(CX-28,68,CX+54,66,CX+76,186,36),(CX-20,64,CX+72,64,CX+88,222,34),(CX-10,62,CX+84,72,CX+80,250,26)): f.lock(*a)
        f.hairshadow.append(f'M{CX-20} 90 H{CX+80} V230 L{CX+58} 190 L{CX+40} 160 L{CX+16} 148Z')
    if v=='C':
        for i in range(9): f.lock(CX-70+i*17,130,CX-84+i*20,200,CX-74+i*18,262-abs(i-4)*3,24,f.back,'#2ad0e8' if i%2 else None)
        for x,y in ((-26,214),(-18,219),(-34,220),(28,214),(36,218),(20,220),(-6,212)): f.face.append(C(f.mid+x,y,1.5,'#b0684a',op=.7))
        skinbase(f,e,cyberL='#29e6ff'); led(f,f'M{f.mid-62} 204 H{f.mid-30}','#29e6ff',2); led(f,f'M{f.mid-58} 211 H{f.mid-38}','#29e6ff',1.6); f.face.append(P(f'M{f.mid+30} 156 L{f.mid+40} 178',st='#f8d8c8',w=2.4))
        f.skull(8,182); f.hairshadow.append(f'M{CX-76} 90 H{CX+74} V150 L{CX+50} 158 L{CX+20} 152 L{CX-10} 160 L{CX-40} 152 L{CX-76} 176Z')
        for i,x in enumerate((-62,-44,-24,-4,16,36,54)): f.lock(CX+x*.6,84,CX+x*1.05,112,CX+x*1.12+4,158-abs(x)*.05+(i%2)*8,30,None,'#2ad0e8' if i in(2,) else None)
        f.lock(CX-62,120,CX-90,170,CX-66,230,26); f.lock(CX+60,118,CX+84,170,CX+64,228,24); port(f,CX-76,204)
    return f
def quay(v,e):
    f=Face(skin='#dfae8c' if v!='C' else '#c98f68',hair='#15131f' if v!='B' else '#c9cddc',hs='#3a2a6a' if v!='B' else '#5a5f8a',hh='#8a7ae0' if v!='B' else '#ffffff',brow='#1a1420' if v!='B' else '#6a6f90',eye='#7a5a2a',lip='#c81e3c',fw=69,jaw=46,chin=9,cy=292,lash=2,age=1,eyeh=9,bg=('#16122e','#ffb000'),rim=('#ffc24a','#ff3c6a'),seed=11); defs(f)
    torso(f,'#1e2038'); 
    if v=='A':
        for i in range(8): f.lock(CX-78+i*3,110+i*6,CX-98+i*2,200,CX-82+i*5,268+i*2,30,f.back); f.lock(CX+74-i*3,110+i*6,CX+94-i*2,200,CX+80-i*5,268+i*2,28,f.back)
        lapel(f,'#2a2d4e',high=8); f.body.append(''.join(C(CX-30+i*10,334+18*math.sin(i/6*3.14),4,'#fff6e0','#6a5a40',1) for i in range(7))); dot(f,CX+1,354,2.6,'#ffb000','body')
        skinbase(f,e)
        g='#ffb000'; f.face+=[P(f'M{f.mid-60} 178 L{f.mid-56} 172 H{f.mid-12} L{f.mid-8} 180 L{f.mid-16} 206 H{f.mid-50}Z','#ffb000',op=.20),P(f'M{f.mid+12} 180 L{f.mid+16} 172 H{f.mid+54} L{f.mid+57} 178 L{f.mid+48} 206 H{f.mid+20}Z','#ffb000',op=.20)]
        for d in (f'M{f.mid-60} 178 L{f.mid-56} 172 H{f.mid-12} L{f.mid-8} 180 L{f.mid-16} 206 H{f.mid-50}Z',f'M{f.mid+12} 180 L{f.mid+16} 172 H{f.mid+54} L{f.mid+57} 178 L{f.mid+48} 206 H{f.mid+20}Z'): f.face.append(P(d,st='#2a1a08',w=4.5)); f.face.append(P(d,st='#ffd27a',w=2.2)); f.glow.append(P(d,st='#ffb000',w=1.4,op=.55))
        f.face+=[P(f'M{f.mid-8} 180 Q{f.mid+2} 174 {f.mid+12} 180',st='#ffd27a',w=2.6),P(f'M{f.mid-52} 178 l12 22 M{f.mid+22} 177 l10 20',st='#ffffff',w=3,op=.35)]
        f.skull(10,196,line=122); f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V142 H{CX-74}Z')
        for x in range(-60,62,15): f.lock(CX+x*.72,76,CX+x*1.08,106,CX+x*1.02,150+abs(x)*.03,24,None,'#d8dcec' if x==30 else None)
        f.lock(CX-64,100,CX-88,176,CX-62,262,30); f.lock(CX-60,96,CX-76,170,CX-50,240,20); f.lock(CX+62,100,CX+86,176,CX+58,260,28); f.shine(98)
    if v=='B':
        f.back.append(C(CX+14,62,36,'#c9cddc','#2a2c48',2.2,ry=30)); f.back.append(P(f'M{CX-14} 60 Q{CX+14} 34 {CX+44} 62 M{CX-10} 70 Q{CX+14} 48 {CX+40} 72',st='#5a5f8a',w=2.4)); f.back.append(P(f'M{CX-34} 40 L{CX+60} 78',st='#ffb000',w=4)); f.glow.append(C(CX-34,40,5,'#ffb000'))
        popcollar(f,'#2a2d4e','#c81e3c',y=292,h=28); skinbase(f,e,cyberR='#ffb000'); x=f.mid+33
        f.face+=[C(x,187,23,'none','#1a1208',6),C(x,187,23,'none','#ffd27a',2.6),P(f'M{x+23} 190 Q{x+34} 240 {CX+70} 300',st='#ffd27a',w=1.6)]; f.glow.append(C(x,187,23,'none','#ffb000',1.6,op=.7))
        f.cap(f'M{CX-74} 176 C{CX-80} 108 {CX-46} 62 {CX} 62 C{CX+52} 62 {CX+78} 108 {CX+72} 172 C{CX+66} 138 {CX+46} 112 {CX+6} 104 C{CX-36} 110 {CX-62} 136 {CX-66} 182Z')
        for i in range(9): x=-64+i*16; f.front.append(P(f'M{CX+x*1.02:.0f} {118+abs(x)*.55:.0f} Q{CX+x*.8+6:.0f} 84 {CX+12+x*.16:.0f} 64',st='#5a5f8a',w=1.7,op=.8)); 
        f.shine(90,5); f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V126 Q{CX} 100 {CX-74} 140Z'); f.top.append(C(CX-66,222,5,'#fff6e0','#6a5a40',1.2)); 
        f.lock(CX-60,130,CX-76,170,CX-62,214,11)
    if v=='C':
        lapel(f,'#3a1230',high=8); f.body.insert(2,P(f'M{CX-34} 330 L{CX+2} 400 L{CX+36} 330Z','#d8b04a')); skinbase(f,e,mouth=False)
        plate(f,f'M{CX-56} 222 C{CX-52} 250 {CX-44} 266 {CX-22} 284 L{CX-2} 296 L{CX+24} 290 C{CX+44} 274 {CX+56} 250 {CX+60} 226 L{f.mid+30} 240 Q{f.mid+2} 228 {f.mid-28} 240Z','#c8ccd8'); f.mouth(EXP[e]); led(f,f'M{CX-46} 246 L{CX-26} 272 L{CX-4} 284','#ffb000',1.8); dot(f,CX+44,250,2,'#ffb000')
        f.cap(f'M{CX-76} 190 C{CX-84} 108 {CX-50} 58 {CX+4} 58 C{CX+58} 58 {CX+80} 110 {CX+72} 176 C{CX+64} 130 {CX+40} 102 {CX} 98 C{CX-38} 100 {CX-62} 130 {CX-66} 190Z')
        for i in range(10): x=-60+i*13; f.front.append(P(f'M{CX+x*1.0:.0f} {112+abs(x)*.5:.0f} Q{CX+x*.9-10:.0f} 78 {CX-30+x*.5:.0f} 62',st='#5a4ab8',w=1.8,op=.75))
        for a in ((CX-66,130,CX-100,200,CX-70,290,32),(CX-62,150,CX-88,230,CX-52,310,26)): f.lock(*a,f.back)
        f.shine(86,5); f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V120 H{CX-74}Z'); ledf(f,f'M{CX-70} 226 v26','#ffb000',2.4)
    return f
def lenses(f,e):
    for x in (f.mid-35,f.mid+33): f.face+=[C(x,187,21 if x<f.mid else 19,'#0c0e18',op=.82),C(x,187,21 if x<f.mid else 19,'none','#c8cede',2.6),P(f'M{x-12} 194 L{x+2} 174',st='#ffffff',w=3.4,op=.5)]
    o=EXP[e]['o']
    for x in (f.mid-35,f.mid+33): led(f,f'M{x-7} {187-(EXP[e]["a"]*.4 if x<f.mid else -EXP[e]["a"]*.4):.1f} L{x+7} {187+(EXP[e]["a"]*.4 if x<f.mid else -EXP[e]["a"]*.4):.1f}' if o<1 else f'M{x-6} 187 H{x+6}','#ffd27a',2.4*o)
    f.face.append(P(f'M{f.mid-14} 184 Q{f.mid} 178 {f.mid+14} 184',st='#c8cede',w=2.6))
def gray(v,e):
    f=Face(skin='#d3b09c',hair='#aab0c0',hs='#4a506a',hh='#f4f6ff',brow='#7a8096',eye='#8a94a8',lip='#a86a68',fw=70,jaw=53,chin=15,cy=296,lash=0,age=1,male=1,eyeh=8.5,nose=1.15,browW=5,lipW=22,bg=('#14161f','#8a94b0'),rim=('#c8d4ff','#ffb000'),seed=21,neck=36); defs(f)
    torso(f,'#2c2f3c'); shirt(f,'#eef0f6','#8a1f3a' if v not in 'BD' else '#14161f'); lapel(f,'#383c4c',high=4)
    for x in range(-150,160,17): 
        if abs(x)>62: f.body.append(P(f'M{CX+x} {356+ (150-abs(x))*-.06:.0f} L{CX+x*1.06:.0f} 420',st='#6a708a',w=1,op=.55))
    ec='#dfe6ff'
    if v=='A':
        skinbase(f,e,cyberL=None,cyberR='#ffd27a'); f.face.append(P(f'M{f.mid+2} 92 L{f.mid+4} 150 L{f.mid+14} 170 L{f.mid+10} 214 L{f.mid+30} 240 L{CX+34} 282',st='#4a3040',w=1.8)); led(f,f'M{f.mid+4} 130 L{f.mid+4} 150 L{f.mid+14} 168','#ffd27a',1.3)
        f.face.append(P(f'M{f.mid-18} 245 Q{f.mid-4} 236 {f.mid+3} 241 Q{f.mid+10} 236 {f.mid+22} 244 Q{f.mid+10} 243 {f.mid+3} 246 Q{f.mid-6} 243 {f.mid-18} 245Z','#8a90a6','#3a3e52',1))
        f.cap(f'M{CX-75} 192 C{CX-84} 110 {CX-52} 56 {CX} 56 C{CX+58} 54 {CX+82} 106 {CX+72} 178 C{CX+66} 134 {CX+48} 108 {CX+20} 100 C{CX-10} 96 {CX-50} 108 {CX-62} 150 L{CX-64} 196Z')
        for i in range(11): x=-58+i*12; f.front.append(P(f'M{CX+x*1.02:.0f} {108+abs(x)*.55:.0f} Q{CX+x*.9+16:.0f} 74 {CX+26+x*.5:.0f} 60',st='#4a506a',w=1.7,op=.8))
        f.lock(CX+30,70,CX-36,70,CX-68,128,26); f.shine(84,6); f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V122 Q{CX} 96 {CX-74} 150Z')
    if v in 'BD':
        plate(f,f'M{CX-71} 168 C{CX-71} 108 {CX-53} 74 {CX} 74 C{CX+50} 74 {CX+69} 108 {CX+68} 166 L{f.mid+52} 156 L{f.mid+22} 150 L{f.mid+2} 140 L{f.mid-24} 150 L{f.mid-54} 158Z','#b8c2d0'); skinbase(f,e,cyberL=ec if v=='B' else None,cyberR=ec if v=='B' else None,browcol='#5a6078'); lenses(f,e) if v=='D' else None
        led(f,f'M{f.mid+2} 84 V138','#dfe6ff',1.8); led(f,f'M{f.mid+2} 112 L{f.mid+30} 122 L{f.mid+40} 146','#dfe6ff',1.3); led(f,f'M{f.mid+2} 112 L{f.mid-30} 122 L{f.mid-44} 150','#dfe6ff',1.3)
        for x,y in ((-58,160),(-30,150),(28,149),(50,156)): f.face.append(C(f.mid+x,y,2,'#2a3040'))
        port(f,col='#dfe6ff')
    if v=='C':
        for i in range(6): f.lock(CX-62+i*3,120+i*14,CX-92,210,CX-70+i*9,330,30,f.back)
        d=f'M{CX-58} 228 C{CX-54} 262 {CX-36} 300 {CX+8} 314 C{CX+44} 302 {CX+58} 262 {CX+63} 226 C{CX+50} 250 {f.mid+30} 244 {f.mid+20} 240 Q{f.mid+4} 232 {f.mid-16} 240 C{f.mid-32} 246 {CX-48} 250 {CX-58} 228Z'; f.face.append(P(d,'#9298ac','#3a3e52',2))
        for i in range(13): x=-44+i*8; f.face.append(P(f'M{CX+x} {250+abs(x+2)*-.15:.0f} Q{CX+x*.9+2:.0f} 274 {CX+6+x*.55:.0f} {300-abs(x)*.35:.0f}',st='#dfe3f0' if i%3==0 else '#5a6078',w=1.5,op=.7))
        skinbase(f,e); 
        lenses(f,e)
        f.cap(f'M{CX-75} 196 C{CX-86} 110 {CX-52} 54 {CX} 54 C{CX+58} 54 {CX+82} 106 {CX+73} 178 C{CX+66} 130 {CX+44} 104 {CX+4} 92 C{CX-40} 104 {CX-60} 140 {CX-64} 200Z')
        for i in range(11): x=-60+i*12; f.front.append(P(f'M{CX+x*1.02:.0f} {112+abs(x)*.55:.0f} Q{CX+x*.9:.0f} 76 {CX+4+x*.3:.0f} 58',st='#4a506a',w=1.7,op=.8))
        f.shine(84,6); f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V118 H{CX-74}Z')
    return f
def pike_raw(f,e,sweat):
    G='#39ff7a'; f.k['skin']
    # torn shirt, no jacket: bare wires and a patched collarbone
    f.body.clear(); f.body+=[P(f'M-10 420 V388 C40 362 96 352 {CX-44} 334 L{CX-20} 372 L{CX-4} 358 L{CX+14} 386 L{CX+44} 334 C296 352 350 362 394 388 V420Z','#3c4a3e','#05060c',2.6),P('M-10 420 V388 C40 362 90 354 118 348 C96 378 78 396 74 420Z','#1c261e',op=.8),P(f'M{CX-44} 334 L{CX-30} 356 L{CX-38} 372 L{CX-20} 372 M{CX+44} 334 L{CX+34} 356 L{CX+42} 368 L{CX+22} 374',st='#8aa07c',w=2.2),P(f'M{CX+62} 366 l40 10 l-4 20 l-40 -10Z','#6a5a3a','#05060c',1.8),P(f'M{CX+66} 370 l6 -4 M{CX+78} 373 l6 -4 M{CX+90} 376 l6 -4 M{CX+62} 386 l-4 6 M{CX+74} 389 l-4 6 M{CX+86} 392 l-4 6',st='#d8c8a0',w=1.8)]
    f.face+=[P(f'M{f.mid-54} 200 q18 14 36 4',st='#6a3a5a',w=5,op=.5),P(f'M{f.mid+18} 204 q14 10 30 -2',st='#6a3a5a',w=5,op=.5)]   # he has not slept
    f.face.append(P(f'M{CX-56} 218 C{CX-50} 256 {CX-30} 290 {CX+6} 292 C{CX+38} 288 {CX+54} 252 {CX+60} 214 C{CX+50} 238 {f.mid+30} 238 {f.mid+20} 236 Q{f.mid+4} 232 {f.mid-14} 236 C{f.mid-30} 240 {CX-46} 242 {CX-56} 218Z','#2a4a44',op=.22))
    for i in range(70): a=f.r.random(); x=f.mid+(f.r.random()-.5)*92; y=238+a*50; 
    for i in range(46): x=f.mid+f.r.uniform(-40,40); y=f.r.uniform(262,286)-abs(x-f.mid)*.3; f.face.append(P(f'M{x:.0f} {y:.0f} l{f.r.choice([-1,1])} 3',st='#3a4a48',w=1.1,op=.7))
    plate(f,f'M{f.mid+14} 172 L{f.mid+26} 158 L{CX+66} 152 L{CX+68} 184 L{CX+60} 214 L{f.mid+40} 222 L{f.mid+18} 206Z','#6a7868'); f.face+=[P(f'M{f.mid+30} 158 l6 12 l-8 8 M{CX+62} 196 l-12 6 l2 12',st='#141c18',w=2),P(f'M{CX+56} 156 l4 10 M{f.mid+44} 218 l10 -4',st='#c87a3a',w=2.4)]
    skinbase(f,e,cyberR=G); sweat()
    f.face+=[P(f'M{f.mid-16} 206 l34 8 l-2 9 l-34 -8Z','#e8dcc4','#6a5a44',1.4),P(f'M{f.mid-4} 210 v8 M{f.mid+4} 212 v8',st='#a89878',w=1.2)]   # plaster on the nose
    f.face.append(P(f'M{f.mid-62} 226 L{f.mid-38} 250',st='#8a2a3a',w=3)); f.face.append(P(' '.join(f'M{f.mid-60+i*6} {232+i*6} l7 -6' for i in range(4)),st='#3a1420',w=1.8))
    f.underhair.append(P(f'M{CX-68} 176 C{CX-72} 124 {CX-52} 84 {CX} 78 C{CX+46} 82 {CX+66} 118 {CX+66} 160 L{CX+56} 128 L{CX-50} 130Z','#123a3a',op=.85))
    f.skull(4,150,line=118); r=f.r
    for i in range(15):
        t=i/14; a=math.pi*(1.02-1.04*t); f.lock(CX+46*math.cos(a),100-28*math.sin(a),CX+78*math.cos(a+.3),88-58*math.sin(a+.3),CX+(94+r.randint(-10,18))*math.cos(a+r.uniform(-.25,.35)),92-(70+r.randint(-12,16))*math.sin(a+r.uniform(-.25,.35)),17)
    for x,y,w in ((-58,150,20),(-46,138,18),(-30,166,22),(-14,140,18),(4,152,20),(20,134,16),(36,148,20),(52,136,18)): f.lock(CX+x*.7,84,CX+x*1.15+r.randint(-5,5),110,CX+x+r.randint(-6,6),y,w)
    f.lock(CX-60,118,CX-88,160,CX-70,206,18); f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V134 L{CX+30} 144 L{CX} 134 L{CX-34} 158 L{CX-74} 146Z')
    port(f,CX-70,196,G)
    for i,(c_,dx) in enumerate((('#c8202a',0),('#39ff7a',9),('#ffb000',18))): cable(f,f'M{CX-66+dx*.3} {224} C{CX-104+dx} 262 {CX-84+dx} 316 {CX-52+dx} {392}',mix(c_,'#1a1a20',.35),4)
    for x,y in ((CX-98,268),(CX-101,272)): dot(f,x,y,1.4,G,'body')
def pike(v,e):
    f=Face(skin='#f0c6a4',hair='#c8592a' if v not in 'CD' else '#1a9088',hs='#5a1a2a' if v not in 'CD' else '#082a3a',hh='#ffc27a' if v not in 'CD' else '#8affe0',eye='#4a9a5a',lip='#c07a70',fw=67,jaw=43,chin=8,cy=294,lash=0,male=1,eyeh=11.5,nose=1.25,browW=4.4,lipW=21,neck=27,bg=('#10241e','#39ff7a'),rim=('#7dffab','#ffb04a'),seed=33); defs(f)
    torso(f,'#4a5a4a'); shirt(f,'#d8dccc','#39805a'); lapel(f,'#56684e',high=2)
    sweat=lambda:f.face.append(P(f'M{f.mid-52} 150 q-5 9 0 12 q5 -3 0 -12Z M{f.mid+50} 196 q-4 8 0 10 q4 -2 0 -10Z','#c8f0ff','#5a9ab8',1))
    for x,y in ((-24,214),(-32,219),(-16,218),(24,214),(32,219),(18,219)): f.face.append(C(f.mid+x,y,1.4,'#c07048',op=.75)) if v in 'AB' else None
    if v=='D': pike_raw(f,e,sweat)
    if v=='A':
        skinbase(f,e); sweat(); f.skull(8,186); 
        for i in range(17): t=i/16; a=math.pi*(1.08-1.16*t); q=f.r.uniform(.9,1.25); f.lock(CX+52*math.cos(a),96-34*math.sin(a),CX+84*math.cos(a+.25),92-66*math.sin(a+.25),CX+92*q*math.cos(a+(.3 if i%2 else -.15)),96-72*q*math.sin(a+(.3 if i%2 else -.15)),17)
        for i in range(11): q=f.r; x=-44+i*9; f.lock(CX+x,100,CX+x*1.1+q.randint(-8,8),72,CX+x*1.3+q.randint(-16,16),44+abs(x)*.5+q.randint(-8,8),15)
        f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V146 H{CX-74}Z')
        vis=f'M{CX-78} 126 C{CX-60} 110 {CX+50} 106 {CX+76} 120 L{CX+92} 138 C{CX+50} 150 {CX-40} 154 {CX-88} 146Z'; f.top+=[P(vis,'#1f9a5a','#06301c',2.2,op=.86),P(f'M{CX-66} 131 C{CX-40} 119 {CX+40} 115 {CX+66} 126',st='#d8ffe8',w=3,op=.75),P(f'M{CX-80} 127 C{CX-60} 104 {CX+50} 100 {CX+78} 121 L{CX+74} 111 C{CX+50} 90 {CX-60} 94 {CX-80} 116Z','#14161f','#05060c',1.6)]; f.glow.append(P(vis,'#1f9a5a',op=.35)); ledf(f,f'M{CX-50} 104 C{CX-20} 96 {CX+20} 95 {CX+50} 101','#39ff7a',1.6)
        f.lock(CX-64,150,CX-84,190,CX-70,226,22); f.lock(CX+62,146,CX+80,180,CX+66,216,18)
    if v=='B':
        skinbase(f,e,cyberL='#39ff7a'); sweat(); x=f.mid-35
        f.face+=[C(x,187,27,'none','#1a2030',9),C(x,187,27,'none','#aebccc',4)]
        for a in (-110,-50,10):
            lx,ly=x+math.cos(math.radians(a))*34,187+math.sin(math.radians(a))*34; f.face+=[C(lx,ly,9,'#1a2030'),C(lx,ly,7,'#8ea0b6'),C(lx,ly,5,'#0c2a1a')]; dot(f,lx,ly,2.6,'#39ff7a')
        f.cap(f'M{CX-72} 190 C{CX-80} 140 {CX-70} 104 {CX-46} 92 C{CX-52} 120 {CX-58} 150 {CX-60} 192Z'); f.cap(f'M{CX+69} 178 C{CX+78} 130 {CX+66} 100 {CX+44} 90 C{CX+52} 114 {CX+58} 140 {CX+60} 176Z')
        for a in ((CX-52,110,CX-88,110,CX-94,146,22),(CX-58,140,CX-92,160,CX-84,200,22),(CX+54,106,CX+86,104,CX+92,136,20),(CX-4,78,CX-2,50,CX+18,44,10),(CX+6,78,CX+14,56,CX+32,58,8)): f.lock(*a)
        f.face.append(P(f'M{CX-20} 96 Q{CX+10} 86 {CX+38} 98',st='#ffffff',w=4,op=.35))
    if v=='C':
        skinbase(f,e); sweat(); f.skull(8,196)
        for x in range(-58,62,13): f.lock(CX+x*.7,74,CX+x*1.1,104,CX+x*1.06,152,22)
        f.lock(CX-62,110,CX-86,160,CX-66,216,26); f.lock(CX+62,110,CX+84,160,CX+62,208,24); f.shine(100); f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V146 H{CX-74}Z')
        for i in range(3): ledf(f,f'M{CX-78+i*3} {206+i*9} l-8 3','#39ff7a',2)
        led(f,f'M{f.mid+26} 226 l16 -6 l8 -16','#39ff7a',1.6); cable(f,f'M{CX-74} 222 C{CX-100} 280 {CX-70} 330 {CX-40} 380','#1f6a4a',5)
    return f
def six(v,e):
    f=Face(skin=('#8a5436','#c48a62','#6a3e2a')[('A','B','C').index(v)],hair='#e0193f' if v=='A' else '#17131c',hs='#5a0a3a' if v=='A' else '#3a1a5a',hh='#ff8fa0' if v=='A' else '#ff5a7a',brow='#2a1218',eye='#c8a03a',lip='#9a3a44',fw=71,jaw=52,chin=12,cy=291,lash=1,eyeh=9.5,bg=('#240a1c','#ff3b4e'),rim=('#ff5a3c','#b04aff'),seed=44); defs(f)
    bl='#1c1a26'; torso(f,bl); popcollar(f,'#2a2636','#e0193f',y=300,h=24); R='#ff3b4e'
    f.body.append(P(f'M{CX-70} 372 l14 10 M{CX-76} 386 l16 12',st='#9aa0b8',w=3)); 
    if v=='A':
        eyeplate(f); skinbase(f,e,cyberL=R); f.face.append(P(f'M{f.mid+44} 150 L{f.mid+30} 172 M{f.mid+38} 204 L{f.mid+48} 226',st='#d89a80',w=2.6)); led(f,f'M{f.mid-58} 216 L{f.mid-44} 238 L{f.mid-46} 262',R,1.8)
        f.cap(f'M{CX-72} 176 C{CX-76} 112 {CX-46} 72 {CX} 72 C{CX+50} 72 {CX+74} 112 {CX+70} 166 C{CX+62} 130 {CX+40} 110 {CX} 108 C{CX-40} 110 {CX-62} 140 {CX-62} 184Z',c='#3a1420'); ledf(f,f'M{CX-66} 150 L{CX-54} 130 L{CX-58} 112',R,1.5)
        for i,a in enumerate(((CX-20,100,CX-70,70,CX-84,30,30),(CX-12,92,CX-50,44,CX-46,6,34),(CX,88,CX-14,30,CX+6,-4,36),(CX+12,90,CX+32,36,CX+48,10,34),(CX+22,98,CX+62,58,CX+78,42,28),(CX+4,92,CX+40,100,CX+44,146,30),(CX-6,92,CX+6,112,CX+16,150,26))): f.lock(*a)
        port(f,col=R)
    if v=='B':
        skinbase(f,e,mouth=False); m=f'M{CX-64} 214 L{f.mid-20} 224 L{f.mid+5} 214 L{f.mid+28} 224 L{CX+67} 210 C{CX+62} 250 {CX+40} 286 {CX+8} 300 C{CX-24} 290 {CX-56} 256 {CX-64} 214Z'; plate(f,m,'#3a3a4a')
        sh={'neutral':'M-16 0 H18','happy':'M-18 -4 Q1 14 20 -4','angry':'M-18 4 L-10 -4 L-2 4 L6 -4 L14 4 L20 -2','sad':'M-16 6 Q1 -8 18 6','shock':'M-7 0 a8 9 0 1 0 16 0 a8 9 0 1 0 -16 0','sly':'M-14 4 Q4 8 20 -8'}[e]; g=f'<g transform="translate({f.mid+3},256)">'+P(sh,st='#ffd0d4',w=3.4)+'</g>'; f.face.append(g); f.glow.append(f'<g transform="translate({f.mid+3},256)">'+P(sh,st=R,w=4.5)+'</g>'); led(f,f'M{CX-54} 232 L{CX-40} 262',R,1.6); led(f,f'M{CX+58} 230 L{CX+44} 262',R,1.6)
        f.skull(8,178); 
        for a in ((CX+6,70,CX-60,84,CX-72,176,40),(CX+6,70,CX-40,84,CX-48,142,32),(CX+10,70,CX+56,82,CX+70,168,38),(CX+8,70,CX+34,84,CX+44,138,30)): f.lock(*a)
        for i in range(7): y=226+i*26; f.body.append(C(CX+78+ (4 if i%2 else -2),y,15-i*.6,'#17131c','#05020c',2,ry=17)); f.body.append(P(f'M{CX+68} {y-4} q10 10 20 2',st='#ff5a7a',w=2,op=.7))
        ledf(f,f'M{CX+66} 396 h26',R,5,'body'); f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V150 L{CX+6} 110 L{CX-74} 160Z')
    if v=='C':
        skinbase(f,e,cyberL=R,cyberR=R); led(f,f'M{f.mid+24} 88 C{f.mid-6} 92 {f.mid-16} 112 {f.mid-12} 128 C{f.mid-8} 146 {f.mid+22} 144 {f.mid+22} 128 C{f.mid+22} 112 {f.mid-6} 112 {f.mid-12} 126',R,3)
        f.face.append(P(f'M{CX-70} 150 C{CX-66} 100 {CX-44} 78 {CX} 75 C{CX+46} 76 {CX+66} 104 {CX+68} 150',st='#2a1420',w=7,op=.35)); led(f,f'M{f.mid-10} 232 v34 M{f.mid+16} 232 v34',R,1.5)
        for x in (CX-74,CX-76): pass
        f.top+=[C(CX-74,224,6,'none','#d8b04a',2.6),C(CX-77,206,4,'none','#d8b04a',2.2)]; port(f,CX-70,182,R)
    return f
def mio(v,e):
    hair=('#2c2a5e','#b49af0','#f070a8')[('A','B','C').index(v)]; f=Face(skin='#f6d0ba',hair=hair,hs=('#0e0a34','#4a2a9a','#7a1a6a')[('A','B','C').index(v)],hh=('#9a8cff','#ffffff','#ffffff')[('A','B','C').index(v)],brow=mix(hair,'#1a1040',.5),eye=('#ff4fb0','#29c8e8','#8a4ae0')[('A','B','C').index(v)],lip='#e0708a',fw=71,jaw=45,chin=8,cy=284,lash=2,eyeh=13.5,eyew=19.5,nose=.8,browW=3.4,lipW=17,neck=26,bg=('#1a1450','#c58bff'),rim=('#49e8ff','#ff6ac8'),seed=55); defs(f)
    P2='#ff4fb0'
    if v=='A':
        for i in range(10): f.lock(CX-80+i*4,110,CX-110+i*3,240,CX-98+i*6,410,34,f.back,P2 if i%3==1 else None); f.lock(CX+78-i*4,110,CX+106-i*3,240,CX+96-i*6,410,34,f.back,P2 if i%3==1 else None)
        torso(f,'#f0f2fa','#8a8fc0'); popcollar(f,'#e8ecf8','#1fb8b0',y=306,h=14); skinbase(f,e); led(f,f'M{f.mid-48} 212 h14 M{f.mid-44} 218 h8','#49e8ff',1.6); led(f,f'M{f.mid+34} 212 h12 M{f.mid+38} 218 h6','#49e8ff',1.6)
        f.skull(12,200,line=124); f.hairshadow.append(f'M{CX-76} 90 H{CX+74} V150 H{CX-76}Z')
        for x in range(-60,62,12): f.lock(CX+x*.72,74,CX+x*1.1,110,CX+x*1.05,156,22)
        for s in (-1,1): f.lock(CX+s*58,100,CX+s*84,180,CX+s*66,262,34); f.lock(CX+s*62,110,CX+s*78,180,CX+s*72,256,16,None,P2)
        f.shine(100,8); f.top+=[P(f'M{CX+40} 92 l24 -12 l10 20 l-22 12Z','#1a1e38','#05060c',2)]; ledf(f,f'M{CX+46} 96 l20 -10 M{CX+50} 104 l20 -10',P2,2.4)
    if v=='B':
        for i in range(8): f.lock(CX-76+i*3,120,CX-98,190,CX-78+i*6,262,30,f.back); f.lock(CX+74-i*3,120,CX+94,190,CX+76-i*6,262,30,f.back)
        torso(f,'#2a2450'); popcollar(f,'#3a3270','#49e8ff',y=306,h=12); skinbase(f,e); led(f,f'M{f.mid-50} 214 l8 6 l8 -6 l8 6','#49e8ff',1.6)
        f.skull(12,196,line=124); f.hairshadow.append(f'M{CX-76} 90 H{CX+74} V156 H{CX-76}Z')
        for a in ((CX-30,76,CX-64,100,CX-60,166,32),(CX-22,74,CX-40,110,CX-34,160,30),(CX-14,74,CX-10,110,CX-6,164,30),(CX-8,74,CX+24,104,CX+26,162,30),(CX,74,CX+54,96,CX+58,166,34),(CX-40,90,CX-88,150,CX-66,246,32),(CX+40,90,CX+86,150,CX+64,244,30)): f.lock(*a)
        f.shine(100,8)
        for s in (-1,1):
            f.top+=[P(f'M{CX+s*26} 72 L{CX+s*52} 20 L{CX+s*72} 92Z','#1c1f38','#05060c',2.4),P(f'M{CX+s*38} 72 L{CX+s*52} 38 L{CX+s*62} 84Z',P2,op=.9)]; f.glow.append(P(f'M{CX+s*38} 72 L{CX+s*52} 38 L{CX+s*62} 84Z',P2,op=.8))
        f.top+=[P(f'M{CX-78} 180 C{CX-92} 90 {CX-40} 58 {CX} 58 C{CX+40} 58 {CX+90} 90 {CX+76} 180',st='#05060c',w=13),P(f'M{CX-78} 180 C{CX-92} 90 {CX-40} 58 {CX} 58 C{CX+40} 58 {CX+90} 90 {CX+76} 180',st='#2a2e50',w=9),P(f'M{CX-58} 82 C{CX-30} 62 {CX+30} 62 {CX+50} 78',st='#8a90c8',w=2.4)]
        for s in (-1,1): f.top+=[C(CX+s*78,196,16,'#1c1f38','#05060c',2.6,ry=25),C(CX+s*80,196,9,'#2a2e50',ry=17)]; f.top.append(C(CX+s*80,196,6,mix('#49e8ff','#ffffff',.4),ry=12)); f.glow.append(C(CX+s*80,196,7,'#49e8ff',ry=13))
    if v=='C':
        torso(f,'#f4f0e8','#a89ac0'); popcollar(f,'#ffffff','#8a4ae0',y=306,h=12)
        for s in (-1,1):
            x=CX+s*62; f.back+=[C(x,62,35,hair,'#4a0a3a',2.4),P(f'M{x-20} 50 Q{x} 34 {x+20} 52 M{x-24} 64 Q{x} 46 {x+24} 66 M{x-18} 78 Q{x} 62 {x+18} 80',st='#a8307a',w=3),P(f'M{x-18} 46 Q{x-4} 36 {x+8} 40',st='#ffffff',w=4,op=.8)]; f.back.append(P(f'M{x-30*s} 34 L{x+34*s} 86',st='#d8b04a',w=4)); f.glow.append(C(x-30*s,34,6,'#49e8ff')); f.back.append(C(x-30*s,34,5,'#d8fbff'))
            f.lock(CX+s*68,120,CX+s*96,220,CX+s*84,350,20,f.back)
        skinbase(f,e); f.face.append(C(f.mid-50,214,2.4,'#5a1a4a')); led(f,f'M{f.mid+2} 130 l-6 10 l6 10 l6 -10Z','#49e8ff',1.6)
        f.skull(8,190,line=124); f.hairshadow.append(f'M{CX-76} 90 H{CX+74} V150 L{CX+6} 116 L{CX-76} 154Z')
        for a in ((CX+2,74,CX-36,86,CX-60,156,32),(CX+2,74,CX-20,96,CX-34,148,26),(CX+6,74,CX+40,86,CX+62,154,32),(CX+6,74,CX+26,96,CX+38,146,26),(CX+4,74,CX+2,100,CX+8,142,18)): f.lock(*a)
        for s in (-1,1): f.lock(CX+s*60,110,CX+s*82,180,CX+s*70,262,20)
        f.shine(98,7)
    return f
def stranger(v,e):
    G='#39ff9a'; f=Face(skin='#c89a78',hair='#1c2438',hs='#0a1020',hh='#5a7ab8',eye='#3ad08a',lip='#a8686a',fw=70,jaw=48,chin=10,lash=1,eyeh=9,bg=('#07181c','#39ff9a'),rim=('#39ff9a','#8a5aff'),seed=66); defs(f)
    hood='#222c48' if v!='C' else '#1a1f34'
    torso(f,hood)
    ls={'neutral':'M-22 0 H24','happy':'M-24 -5 Q1 16 26 -5','angry':'M-24 5 L-14 -5 L-4 5 L6 -5 L16 5 L26 -4','sad':'M-22 7 Q1 -10 24 7','shock':'M-8 0 a9 10 0 1 0 18 0 a9 10 0 1 0 -18 0','sly':'M-18 5 Q6 9 26 -9'}[e]
    if v in 'AB':
        f.back.append(P(f'M{CX-112} 420 C{CX-132} 250 {CX-120} 96 {CX-60} 48 C{CX-20} 18 {CX+36} 20 {CX+72} 56 C{CX+124} 110 {CX+124} 260 {CX+108} 420Z',mix(hood,'#05020c',.55),'#05060c',2.4))
    if v=='A':
        skinbase(f,e,mouth=False,nose=False); m=f'M{CX-70} 204 L{f.mid+4} 210 L{CX+70} 200 C{CX+64} 250 {CX+42} 290 {CX+8} 302 C{CX-28} 292 {CX-60} 256 {CX-70} 204Z'; f.face+=[P(m,'#10162a','#05060c',2.2),P(f'M{f.mid+4} 212 V298',st='#2a3a60',w=2)]; f.face.append(f'<g transform="translate({f.mid+4},254)">'+P(ls,st='#d8ffe8',w=3.6)+'</g>'); f.glow.append(f'<g transform="translate({f.mid+4},254)">'+P(ls,st=G,w=5)+'</g>')
        for i in range(3): led(f,f'M{CX-58+i*4} {222+i*11} h12',G,1.5)
        for a in ((CX-6,78,CX-40,96,CX-50,158,30),(CX+4,78,CX+10,106,CX-10,152,24),(CX+14,78,CX+46,96,CX+52,156,28)): f.lock(*a)
    if v=='B':
        skinbase(f,e,brows=False,nose=False,mouth=False); mk=f'M{CX-74} 120 L{CX-88} 46 L{CX-34} 84 Q{f.mid} 70 {CX+40} 82 L{CX+90} 40 L{CX+74} 120 C{CX+74} 190 {f.mid+44} 240 {f.mid+22} 268 L{f.mid+4} 284 L{f.mid-16} 268 C{CX-50} 240 {CX-76} 190 {CX-74} 120Z'
        holes=''.join(f.eyeshape(sd,EXP[e])[5]+' '+f.eyeshape(sd,EXP[e])[6]+'Z ' for sd in 'nf'); f.face.append(f'<path d="{mk} {holes}" fill="#f2f0ea" fill-rule="evenodd" stroke="#2a2438" stroke-width="2.6"/>'); f.face+=[P(f'M{CX-74} 120 C{CX-76} 190 {CX-50} 240 {f.mid-16} 268 L{f.mid+4} 284 L{f.mid-10} 230 C{CX-40} 200 {CX-58} 160 {CX-50} 96Z','#5a5490',op=.28),P(f'M{CX-80} 62 L{CX-64} 100 L{CX-46} 88Z M{CX+82} 56 L{CX+64} 98 L{CX+46} 88Z','#c8202a'),P(f'M{f.mid-2} 92 Q{f.mid-10} 116 {f.mid+4} 132 Q{f.mid+16} 116 {f.mid+8} 92Z','#c8202a'),P(f'M{f.mid-2} 262 Q{f.mid+4} 256 {f.mid+12} 262 L{f.mid+4} 272Z','#1a1420'),P(f'M{f.mid-66} 222 q20 8 36 6 M{f.mid-60} 234 q18 6 32 2 M{f.mid+66} 220 q-20 8 -34 6 M{f.mid+60} 232 q-16 6 -30 2',st='#c8202a',w=2.4)]
        for sd in 'nf':
            ex,ey,w,d,h,u,lo,o,i=f.eyeshape(sd,EXP[e]); f.face.append(P(f'M{i[0]-d*2:.0f} {i[1]+3:.0f} {u[u.index("C"):]} l{d*12} -9',st='#c8202a',w=3.4)); f.glow.append(P(u,st=G,w=2,op=.6))
        led(f,f'M{f.mid+4} 140 V200',G,1.6)
    if v in 'AB':
        f.top+=[P(f'M{CX-112} 420 C{CX-134} 250 {CX-120} 92 {CX-58} 46 C{CX-18} 16 {CX+38} 18 {CX+74} 54 C{CX+126} 108 {CX+126} 260 {CX+108} 420 C{CX+112} 330 {CX+104} 250 {CX+84} 190 C{CX+76} 120 {CX+54} 72 {CX+6} 66 C{CX-50} 70 {CX-76} 130 {CX-82} 200 C{CX-98} 270 {CX-92} 340 {CX-40} 420Z',hood,'#05060c',2.6),P(f'M{CX+60} 66 C{CX+104} 110 {CX+112} 220 {CX+104} 330',st=mix(hood,'#8ab0ff',.45),w=4,op=.7),P(f'M{CX-100} 210 C{CX-104} 130 {CX-70} 74 {CX-22} 48',st=mix(hood,'#8ab0ff',.3),w=3,op=.6)]; ledf(f,f'M{CX-84} 202 C{CX-78} 130 {CX-50} 72 {CX+6} 68 C{CX+54} 74 {CX+74} 120 {CX+82} 190',G,1.8)
    if v=='C':
        for i in range(7): f.lock(CX-66+i*4,130,CX-92,230,CX-80+i*8,350,28,f.back); f.lock(CX+66-i*4,130,CX+90,230,CX+80-i*8,350,26,f.back)
        popcollar(f,'#222c48',G,y=300,h=26); skinbase(f,e); led(f,f'M{f.mid-46} 210 v34 M{f.mid+44} 208 v30',G,1.5); f.lock(CX-30,92,CX-70,130,CX-58,216,26); f.lock(CX+30,92,CX+74,130,CX+60,212,24); f.lock(CX-6,92,CX-16,120,CX-4,158,20); f.hairshadow.append(f'M{CX-80} 80 H{CX+80} V178 H{CX-80}Z')
        f.top+=[P(f'M{CX-170} 150 C{CX-110} 104 {CX-70} 52 {CX+4} 26 C{CX+78} 52 {CX+120} 104 {CX+176} 144 C{CX+100} 116 {CX-90} 118 {CX-170} 150Z','#3a3244','#05060c',2.6),P(f'M{CX-170} 150 C{CX-90} 118 {CX+100} 116 {CX+176} 144 C{CX+100} 134 {CX-90} 138 {CX-170} 150Z','#14101c')]
        for i in range(11): x=-150+i*30; f.top.append(P(f'M{CX+4} 30 L{CX+x} {132-abs(abs(x)-60)*.02+abs(x)*.05:.0f}',st='#6a5a78',w=1.5,op=.7))
        ledf(f,f'M{CX-164} 149 C{CX-90} 126 {CX+100} 123 {CX+170} 143',G,2)
    return f
def brandt(v,e):
    f=Face(skin=('#d8a884','#e0b090','#9a6844')[('A','B','C').index(v)],hair=('#5a4636','#8a5a2e','#2a2630')[('A','B','C').index(v)],hs='#1f1830',hh=('#c8a07a','#ffcf8a','#a8a8c8')[('A','B','C').index(v)],eye='#4a8ae0',lip='#a86a60',fw=73,jaw=60,chin=18,cy=294,lash=0,male=1,age=1 if v!='A' else 0,eyeh=8.8,nose=1.2,browW=5.6,lipW=23,neck=42,bg=('#0c1a3a','#3d7bff'),rim=('#5aa8ff','#ff5a5a'),seed=77); defs(f); B='#3d9bff'
    torso(f,'#1f3a80'); popcollar(f,'#2a4a9a','#0c1a3a',y=306,h=18); f.body+=[P(f'M{CX-120} 372 l26 -6 l4 14 l-26 6Z','#d8b04a','#3a2a08',1.6),P(f'M{CX+96} 366 l26 6 l-4 14 l-26 -6Z','#d8b04a','#3a2a08',1.6)]; ledf(f,f'M{CX-60} 392 h22',B,3,'body')
    stub=lambda op=.3:f.face.append(P(f'M{CX-64} 214 C{CX-60} 262 {CX-36} 298 {CX+8} 298 C{CX+46} 296 {CX+62} 256 {CX+66} 212 C{CX+56} 240 {f.mid+32} 238 {f.mid+20} 236 Q{f.mid+4} 232 {f.mid-16} 236 C{f.mid-34} 240 {CX-54} 244 {CX-64} 214Z',mix(f.k['hair'],'#05020c',.3),op=op))
    if v=='A':
        stub(.28); skinbase(f,e,cyberR=B); led(f,f'M{f.mid+50} 166 L{f.mid+56} 196 L{f.mid+44} 222',B,1.8)
        f.cap(f'M{CX-76} 178 C{CX-80} 112 {CX-52} 62 {CX} 60 C{CX+56} 60 {CX+80} 108 {CX+74} 170 L{CX+66} 146 L{CX+58} 122 L{CX+20} 110 L{CX-30} 110 L{CX-58} 124 L{CX-66} 180Z')
        for i in range(12): x=-56+i*10; f.lock(CX+x,112,CX+x*1.02,92,CX+x*1.05+5,64+abs(x)*.28,13)
        f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V120 H{CX-74}Z'); f.face.append(P(f'M{f.mid-52} 150 l16 18',st='#f4d0b8',w=2.6))
    if v=='B':
        skinbase(f,e,mouth=True); f.face.append(P(f'M{f.mid-24} 249 C{f.mid-16} 234 {f.mid-4} 234 {f.mid+4} 240 C{f.mid+12} 233 {f.mid+22} 234 {f.mid+30} 248 C{f.mid+18} 245 {f.mid+10} 245 {f.mid+4} 247 C{f.mid-4} 245 {f.mid-14} 246 {f.mid-24} 249Z','#8a5a2e','#2a1408',1.8)); f.face.append(P(f'M{f.mid-16} 243 q10 -5 18 0 M{f.mid+8} 243 q8 -5 16 0',st='#ffcf8a',w=1.6,op=.8))
        f.cap(f'M{CX-76} 196 C{CX-86} 110 {CX-52} 54 {CX} 54 C{CX+58} 54 {CX+82} 106 {CX+75} 184 C{CX+66} 130 {CX+46} 106 {CX-10} 98 C{CX-50} 110 {CX-62} 140 {CX-64} 200Z')
        for a in ((CX-26,82,CX+30,62,CX+68,126,34),(CX-26,80,CX+10,58,CX+46,106,30),(CX-28,82,CX-60,90,CX-68,146,28)): f.lock(*a)
        f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V122 H{CX-74}Z'); f.top+=[P(f'M{CX-74} 196 C{CX-84} 236 {CX-50} 262 {f.mid-26} 262',st='#05060c',w=5),P(f'M{CX-74} 196 C{CX-84} 236 {CX-50} 262 {f.mid-26} 262',st='#8a93b8',w=2.4)]; port(f,CX-74,196,B); dot(f,f.mid-26,262,2.4,B,'top')
    if v=='C':
        stub(.5); plate(f,f'M{f.mid+14} 176 L{f.mid+30} 160 L{CX+68} 156 L{CX+70} 196 L{f.mid+46} 214 L{f.mid+20} 204Z','#7a8aa8'); skinbase(f,e,cyberR=B); led(f,f'M{f.mid+46} 214 L{f.mid+40} 236 L{CX+52} 256',B,1.6)
        f.cap(f'M{CX-75} 186 C{CX-82} 112 {CX-52} 66 {CX} 64 C{CX+56} 64 {CX+80} 110 {CX+73} 160 C{CX+62} 128 {CX+42} 112 {CX} 108 C{CX-40} 110 {CX-60} 134 {CX-64} 190Z')
        for i in range(26): a=i/25*3.14; f.front.append(C(CX-64*math.cos(a),118-46*math.sin(a),6,'none','#6a6a8a',1.3,op=.6))
        f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V118 H{CX-74}Z')
    return f
def warden(v,e):
    f=Face(skin=('#e8b894','#7a4a32','#f0c4a6')[('A','B','C').index(v)],hair=('#f0d27a','#1c1822','#d8481e')[('A','B','C').index(v)],hs=('#8a5a3a','#2a1a4a','#6a1030')[('A','B','C').index(v)],hh=('#ffffff','#8a8ae0','#ffb070')[('A','B','C').index(v)],eye='#4ab0d8',lip=('#b05a5a','#7a3038','#c0485a')[('A','B','C').index(v)],fw=73,jaw=56,chin=13,cy=290,lash=1,eyeh=9,browW=5,neck=42,bg=('#0e1830','#ff8a1e'),rim=('#8fc0ff','#ff8a1e'),seed=88); defs(f); O='#ff8a1e'
    # powered armour: gorget and pauldrons
    f.bb.append(P(f'M{CX-84} 330 C{CX-92} 262 {CX-76} 236 {CX-70} 232 L{CX+72} 232 C{CX+80} 238 {CX+94} 262 {CX+86} 330Z','#16203c','#05060c',2.6))
    f.body+=[P(f'M-10 420 V340 C20 312 70 306 104 322 L{CX-36} 420Z','#2f4a8a','#05060c',2.6),P(f'M394 420 V336 C364 310 320 306 282 322 L{CX+40} 420Z','#3a5aa8','#05060c',2.6),P(f'M{CX-82} 322 C{CX-50} 352 {CX+54} 352 {CX+86} 318 L{CX+70} 420 H{CX-66}Z','#22356a','#05060c',2.6),P('M8 352 C30 326 70 320 98 332 M300 330 C330 318 360 322 380 342',st='#a8c8ff',w=3,op=.8),P(f'M{CX-60} 372 L{CX+4} 396 L{CX+64} 368',st='#0c1224',w=3)]
    ledf(f,f'M{CX-70} 334 C{CX-44} 358 {CX+50} 358 {CX+74} 330',O,2.6,'body'); ledf(f,'M30 378 h40 M34 388 h28',O,2.4,'body'); ledf(f,'M318 374 h40 M326 384 h28',O,2.4,'body')
    if v=='A':
        skinbase(f,e); f.cap(f'M{CX-75} 180 C{CX-80} 112 {CX-50} 66 {CX} 64 C{CX+54} 64 {CX+78} 108 {CX+73} 168 C{CX+62} 130 {CX+40} 112 {CX} 108 C{CX-40} 112 {CX-62} 140 {CX-64} 186Z',c='#a8884a')
        for a in ((CX-36,80,CX+10,60,CX+60,110,36),(CX-32,78,CX+30,58,CX+80,140,36),(CX-36,82,CX-10,84,CX+30,132,32),(CX-30,74,CX-10,40,CX+40,44,30),(CX-20,72,CX+34,42,CX+76,70,30)): f.lock(*a)
        vs=f'M{CX-82} 168 L{CX+78} 160 L{CX+80} 196 L{f.mid+10} 206 L{CX-80} 204Z'
        if e in ('neutral','angry','sly'): f.top+=[P(vs,O,'#2a1404',2.4,op=.55),P(f'M{CX-70} 176 L{CX+60} 170',st='#fff4d8',w=3,op=.8)]; f.glow.append(P(vs,O,op=.5))
        else: f.top.append(P(f'M{CX-82} 124 L{CX+78} 116 L{CX+80} 146 L{f.mid+10} 154 L{CX-80} 152Z',O,'#2a1404',2.4,op=.55)); f.glow.append(P(f'M{CX-82} 124 L{CX+78} 116 L{CX+80} 146 L{f.mid+10} 154 L{CX-80} 152Z',O,op=.3))
        port(f,CX-76,184,O); f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V124 H{CX-74}Z')
    if v=='B':
        plate(f,f'M{CX-62} 130 C{CX-50} 92 {CX-20} 80 {CX+2} 80 C{CX+34} 80 {CX+56} 96 {CX+64} 128 L{f.mid+24} 146 L{f.mid+2} 138 L{f.mid-22} 148Z','#c8a860'); skinbase(f,e,cyberL=O); led(f,f'M{f.mid+2} 86 V134',O,2)
        f.cap(f'M{CX-76} 196 C{CX-88} 110 {CX-52} 54 {CX} 54 C{CX+58} 54 {CX+84} 106 {CX+75} 186 C{CX+68} 130 {CX+46} 92 {CX} 86 C{CX-44} 92 {CX-62} 130 {CX-64} 200Z')
        for i in range(8):
            x=-70+i*20; 
            for j in range(3): f.front.append(C(CX+x*(1+.12*j),92-22*math.cos(x/60)+j*13+abs(x)*.35,8.5,'#1c1822','#8a8ae0',1,op=1))
        for s in (-1,1):
            for j in range(3):
                for i in range(7): f.back.append(C(CX+s*(74+j*11),170+i*17+j*6,8,'#1c1822','#5a5aa0',1.2)); 
                f.back.append(C(CX+s*(74+j*11),290+j*6,6,'#d8b04a')); 
    if v=='C':
        for a in ((CX+30,70,CX+120,60,CX+118,230,54),(CX+30,74,CX+104,90,CX+96,250,44),(CX+26,70,CX+136,90,CX+134,200,36)): f.lock(*a,f.back)
        skinbase(f,e); 
        for x,y in ((-24,212),(-32,217),(-16,217),(24,212),(32,217)): f.face.append(C(f.mid+x,y,1.5,'#c0603a',op=.7))
        plate(f,f'M{CX-71} 196 L{CX-54} 214 L{CX-44} 262 L{CX-14} 296 L{CX+22} 292 L{CX+50} 262 L{CX+60} 212 L{CX+70} 194 C{CX+68} 250 {CX+44} 300 {CX+8} 308 C{CX-34} 300 {CX-66} 250 {CX-71} 196Z','#8ea0c4'); led(f,f'M{CX-56} 224 L{CX-46} 260',O,2); led(f,f'M{CX+62} 222 L{CX+52} 260',O,2)
        f.cap(f'M{CX-75} 190 C{CX-84} 110 {CX-50} 58 {CX} 58 C{CX+56} 58 {CX+80} 108 {CX+73} 176 C{CX+66} 130 {CX+46} 104 {CX} 100 C{CX-40} 104 {CX-62} 136 {CX-65} 192Z')
        for i in range(10): x=-60+i*13; f.front.append(P(f'M{CX+x:.0f} {112+abs(x)*.5:.0f} Q{CX+x*.8+14:.0f} 78 {CX+28+x*.3:.0f} 62',st='#6a1030',w=1.8,op=.8))
        f.lock(CX-10,80,CX-54,92,CX-56,160,24); f.lock(CX+4,80,CX+40,92,CX+50,150,18); f.shine(88,6); f.hairshadow.append(f'M{CX-74} 90 H{CX+72} V120 H{CX-74}Z')
    return f
def chief(v,e):
    f=Face(skin=('#d8a48a','#e0b8a0','#b88a70')[('A','B','C').index(v)],hair=('#8a8ea0','#eef0fa','#3a3a48')[('A','B','C').index(v)],hs='#3a3e5a',hh='#ffffff',eye='#5a6a8a',lip='#a8605a' if v!='B' else '#a82a4a',fw=76 if v!='B' else 70,jaw=66 if v=='A' else 50,chin=24 if v=='A' else 11,cy=296,lash=0 if v!='B' else 1,male=v!='B',age=1,eyeh=8,nose=1.3 if v!='B' else 1,browW=6,lipW=24,neck=50 if v=='A' else 36,bg=('#14102a','#d8b04a'),rim=('#8fa8ff','#ffd27a'),seed=99); defs(f); Y='#ffc24a'
    torso(f,'#1a2244'); shirt(f,'#d8dcec','#14182e'); lapel(f,'#222c58',high=6)
    for i in range(3): f.body+=[P(f'M{CX+70+i*20} 372 h14 v8 h-14Z',('#c8202a','#3d7bff','#39a060')[i],'#05060c',1.2)]
    f.body+=[P(f'M{CX-128} 364 l34 -10 l6 16 l-34 10Z','#d8b04a','#3a2a08',1.8),P(f'M{CX+98} 354 l34 10 l-6 16 l-34 -10Z','#d8b04a','#3a2a08',1.8)]
    if v!='C':
        skinbase(f,e,cyberL=Y if v=='B' else None)
        if v=='A': f.face+=[P(f'M{f.mid-24} 224 Q{f.mid-36} 244 {f.mid-28} 262 M{f.mid+26} 224 Q{f.mid+38} 244 {f.mid+30} 260',st=f.sh2,w=2.4,op=.8),P(f'M{CX-36} 300 Q{CX+8} 318 {CX+50} 298',st=f.sh2,w=2.6,op=.8)]; led(f,f'M{CX-60} 232 L{CX-44} 262 L{CX-20} 280',Y,1.6)
        else:
            f.face+=[C(f.mid-35,187,24,'none','#1a1208',6),C(f.mid-35,187,24,'none','#ffd27a',2.6)]; f.glow.append(C(f.mid-35,187,24,'none',Y,1.6))
            for s in (-1,1): f.lock(CX+s*58,140,CX+s*84,190,CX+s*62,246,26); f.lock(CX+s*60,150,CX+s*76,190,CX+s*70,232,16)
        for s in (-1,1):
            if v=='A': f.cap(f'M{CX+s*72} 190 C{CX+s*82} 160 {CX+s*78} 130 {CX+s*66} 124 L{CX+s*62} 190Z')
    else:
        skinbase(f,e); r=f.r; m=[]
        for iy in range(12):
            for ix in range(13):
                x=CX-66+ix*10.6; y=146+iy*11
                if abs(x-CX-4)<66-max(0,y-230)*.55 and r.random()<.72: m.append(f'<rect x="{x:.0f}" y="{y}" width="11" height="11.5" fill="{r.choice(["#ffc24a","#8a6a2a","#3a2a5a","#d8a44a","#5a4a8a","#f4e0b0"])}" opacity="{.45+.4*r.random():.2f}"/>')
        f.face+=m; f.glow.append(f'<g opacity=".35">'+''.join(m)+'</g>'); sh={'neutral':'M-18 0 H20','happy':'M-20 -4 Q1 14 22 -4','angry':'M-20 4 L-10 -4 L0 4 L10 -4 L20 4','sad':'M-18 6 Q1 -8 20 6','shock':'M-7 0 a8 9 0 1 0 16 0 a8 9 0 1 0 -16 0','sly':'M-14 4 Q4 8 22 -8'}[e]
        g=f'<g transform="translate({f.mid+3},254)">'; f.face.append(g+P(sh,st='#fff4d8',w=3.6)+'</g>'); f.glow.append(g+P(sh,st=Y,w=4.6)+'</g>')
        for s in (-1,1): f.cap(f'M{CX+s*72} 190 C{CX+s*82} 160 {CX+s*78} 130 {CX+s*66} 124 L{CX+s*62} 190Z')
    f.hairshadow.append(f'M{CX-84} 80 H{CX+84} V164 H{CX-84}Z')
    cap='#1c2650'; f.top+=[P(f'M{CX-104} 92 C{CX-100} 38 {CX-50} 18 {CX} 16 C{CX+54} 16 {CX+104} 36 {CX+108} 86 C{CX+98} 112 {CX-92} 118 {CX-104} 92Z',cap,'#05060c',2.6),P(f'M{CX-88} 68 C{CX-70} 38 {CX-30} 28 {CX} 27',st='#6a84d8',w=4,op=.7),P(f'M{CX-80} 96 C{CX-40} 104 {CX+50} 102 {CX+82} 92 L{CX+80} 130 C{CX+40} 138 {CX-40} 140 {CX-80} 132Z','#0e142c','#05060c',2),P(f'M{CX-80} 112 C{CX-40} 120 {CX+50} 118 {CX+81} 108',st='#d8b04a',w=5),P(f'M{CX-86} 130 C{CX-40} 142 {CX+48} 140 {CX+86} 126 C{CX+74} 158 {CX+34} 166 {CX+6} 166 C{CX-36} 166 {CX-76} 156 {CX-86} 130Z','#0a0c18','#05060c',2.2),P(f'M{CX-66} 142 C{CX-30} 154 {CX+30} 154 {CX+66} 140',st='#8a98d8',w=3,op=.8),P(f'M{CX+4} 42 l9 18 l20 3 l-14 14 l3 20 l-18 -9 l-18 9 l3 -20 l-14 -14 l20 -3Z','#d8b04a','#3a2a08',2)]; f.top.append(C(CX+4,74,6,'#fff4d8')); f.glow.append(C(CX+4,74,8,Y))
    return f
# ---- seven more Nines: same socket, same coat, very different people
NINEK=dict(D=dict(skin='#6e452c',hair='#241c2a',hs='#0e0a14',hh='#9a8ac0',eye='#7a5230',brow='#1a1218',lip='#8a4a48',fw=71,jaw=52,chin=12,bg=('#10203a','#ffb04a'),rim=('#29e6ff','#ffb04a')),
 E=dict(skin='#f0cba6',hair='#1c1c30',hs='#080812',hh='#7a90e8',eye='#4a3428',brow='#1a1a28',lip='#c05a68',fw=70,jaw=48,chin=10,bg=('#1a1030','#ff4fb0'),rim=('#29e6ff','#ff7ac8'),eyeh=9.2),
 F=dict(skin='#b57a52',hair='#3a2a30',hs='#1a1018',hh='#c09aa0',eye='#58a070',brow='#2a1a1c',lip='#a85a52',fw=70,jaw=51,chin=12,bg=('#0c2030','#29e6ff'),rim=('#29e6ff','#ffd27a')),
 G=dict(skin='#f6cdb0',hair='#d8602a',hs='#7a2418',hh='#ffc88a',eye='#4a9a58',brow='#a8481e',lip='#c86a62',fw=72,jaw=51,chin=11,bg=('#14283a','#ffb04a'),rim=('#29e6ff','#ffc24a')),
 H=dict(skin='#d8a078',hair='#f4f6ff',hs='#8a94c0',hh='#ffffff',eye='#5a7ac0',brow='#9aa2c0',lip='#b06060',fw=70,jaw=50,chin=11,bg=('#0e1a34','#29e6ff'),rim=('#29e6ff','#ffb04a')),
 I=dict(skin='#c8906a',hair='#f08ab8',hs='#8a2a78',hh='#ffe4f2',eye='#a06ad8',brow='#8a4470',lip='#c8506a',fw=71,jaw=53,chin=13,bg=('#241040','#29e6ff'),rim=('#29e6ff','#ff7ac8')),
 J=dict(skin='#e0b494',hair='#c4c8d6',hs='#5a6078',hh='#ffffff',eye='#5a7a98',brow='#8a90a4',lip='#a86a64',fw=71,jaw=52,chin=12,bg=('#1a1a34','#ffd27a'),rim=('#29e6ff','#ffd27a'),age=.9))
def nine_more(v,e):
    amb='#d8932e'; f=Face(seed=3+ord(v),**NINEK[v]); defs(f); K=f.k; G0='#29e6ff'
    popcollar(f,amb,'#b3203c')
    f.body.insert(0,P(f'M-10 420 V386 C40 360 96 350 {CX-44} 334 L{CX} 392 L{CX+44} 334 C296 350 350 360 394 386 V420Z',amb,mix(amb,'#05020c',.7),2.4)); f.body.insert(1,P('M-10 420 V386 C40 360 90 352 120 346 C100 376 84 396 80 420Z',mix(amb,'#2a0a20',.5),op=.8)); f.body.insert(1,P(f'M{CX-30} 346 L{CX+2} 372 L{CX+32} 346 L{CX+20} 420 H{CX-16}Z','#1c2036'))
    gold='#ffc24a'
    def ring(x,y,r=5): f.top.append(C(x,y,r,'none','#3a2408',3.6)); f.top.append(C(x,y,r,'none',gold,2.2))
    if v=='D':   # short locs, gold cuffs
        for i in range(8): f.lock(CX-70+i*19,120,CX-92+i*24,170,CX-88+i*23,212-abs(i-3.5)*7,17,f.back,hi=False)
        eyeplate(f); skinbase(f,e,cyberL=G0); led(f,f'M{f.mid+20} 214 l8 6 l10 0',G0,1.6); port(f); f.skull(10,172)
        r=f.r
        for i in range(13):
            t=i/12; x0=CX-60+t*120; x2=CX-98+t*198; y2=150+40*abs(t-.5)*1.7+r.uniform(-8,12)
            f.lock(x0*.7+CX*.3,72+abs(t-.5)*26,(x0+x2)/2+(t-.5)*26,86+abs(t-.5)*34,x2,y2,15,None,None); 
            if i%3==1: xx=(x0*.15+x2*.85); yy=y2*.8+22; f.top.append(P(f'M{xx-6:.0f} {yy:.0f} h12 v7 h-12Z',gold,'#3a2408',1.4))
        for i in range(5): f.lock(CX-34+i*17,70,CX-44+i*23,44-(i%2)*9,CX-26+i*17+(i-2)*9,58,14)
        f.hairshadow.append(f'M{CX-74} 90 H{CX+74} V144 L{CX+40} 152 L{CX} 146 L{CX-40} 154 L{CX-74} 168Z'); ring(f.mid+3,236,4.5)
    if v=='E':   # high ponytail, blunt sides, white streak
        f.lock(CX-14,58,CX-110,20,CX-128,210,46,f.back); f.lock(CX-8,56,CX-92,30,CX-104,262,36,f.back); f.lock(CX-4,58,CX-72,34,CX-136,140,24,f.back,'#f0f4ff')
        skinbase(f,e,cyberL=G0); led(f,f'M{f.mid-60} 206 H{f.mid-40} L{f.mid-32} 214',G0,1.9); led(f,f'M{f.mid-56} 214 H{f.mid-44}',G0,1.5); port(f)
        f.skull(6,160,line=116); f.cap(f'M{CX-22} 66 C{CX-20} 48 {CX+4} 46 {CX+8} 64Z',c='#b3203c')
        for a in ((CX+4,74,CX+46,76,CX+74,150,26),(CX-8,72,CX-58,82,CX-74,160,26)): f.lock(*a)
        for s,x in ((-1,CX-66),(1,CX+64)): f.cap(f'M{x-9} 126 C{x-13} 170 {x-12} 200 {x-8} 236 L{x+9} 232 C{x+10} 200 {x+12} 160 {x+8} 128Z')
        f.lock(CX-2,72,CX+20,92,CX+22,150,16,None,'#f0f4ff'); f.lock(CX+6,72,CX+38,88,CX+40,158,18); f.lock(CX-6,72,CX-22,96,CX-14,140,16)
        ledf(f,f'M{CX-30} 322 C{CX-10} 336 {CX+14} 336 {CX+34} 318','#ff4fb0',1.6,'body'); f.hairshadow.append(f'M{CX-70} 90 H{CX+70} V132 L{CX+20} 148 L{CX-70} 150Z')
    if v=='F':   # shaved, circuit tattoo
        f.cap(f'M{CX-74} 166 C{CX-76} 108 {CX-50} 66 {CX} 64 C{CX+52} 64 {CX+74} 106 {CX+70} 160 C{CX+62} 126 {CX+40} 106 {CX+14} 104 C{CX-30} 104 {CX-56} 124 {CX-66} 170Z',c=mix(K['skin'],K['hair'],.42))
        plate(f,f'M{f.mid-66} 168 L{f.mid-52} 148 L{f.mid-18} 150 L{f.mid-8} 168 L{f.mid-12} 200 L{f.mid-34} 214 L{f.mid-62} 204Z','#8a9ab0'); skinbase(f,e,cyberL=G0)
        for d in (f'M{CX-58} 132 V112 L{CX-40} 94 H{CX-12}',f'M{CX-46} 128 L{CX-30} 110 H{CX+10} L{CX+24} 96',f'M{CX-12} 84 H{CX+20} L{CX+40} 104 V124',f'M{f.mid-40} 214 V232 L{f.mid-26} 244'): ledf(f,d,G0,2)
        for x,y in ((CX-12,94),(CX+24,96),(CX-12,84),(CX+40,126),(f.mid-26,246)): dot(f,x,y,2.6,G0,'top')
        for i in range(3): ring(CX-K['fw']-5,206+i*9,4)
        port(f,None,180)
    if v=='G':   # copper curls, freckles
        r=f.r
        def curl(x,y,w,to=None): 
            c=mix(K['hair'],'#ffb060' if r.random()<.35 else K['hs'],r.uniform(.05,.3)); L=to if to is not None else f.front; L.append(C(x,y,w,c,mix(K['hs'],'#05020c',.5),1.6)); L.append(P(f'M{x-w*.55:.1f} {y+w*.1:.1f} C{x-w*.5:.1f} {y-w*.7:.1f} {x+w*.5:.1f} {y-w*.7:.1f} {x+w*.4:.1f} {y+w*.1:.1f} C{x+w*.3:.1f} {y+w*.5:.1f} {x-w*.2:.1f} {y+w*.4:.1f} {x-w*.1:.1f} {y:.1f}',st=mix(c,'#ffe8c0',.55),w=2,op=.85)); L.append(P(f'M{x-w*.7:.1f} {y+w*.45:.1f} Q{x:.1f} {y+w*.95:.1f} {x+w*.75:.1f} {y+w*.35:.1f}',st=K['hs'],w=2,op=.6))
        for i in range(12): a=math.pi*(1.02+i/11*.96); curl(CX+96*math.cos(a),150+88*math.sin(a)*.95,18+r.random()*5,f.back)
        for s in (-1,1):
            for i in range(4): curl(CX+s*(84-i*3),140+i*24,17-i,f.back)
        for x,y in ((-26,214),(-18,219),(-34,222),(28,214),(36,218),(20,221),(-8,210),(10,212),(-44,216),(44,213)): f.face.append(C(f.mid+x,y,1.5,'#b85a34',op=.7))
        eyeplate(f); skinbase(f,e,cyberL=G0); port(f); f.skull(8,160)
        for row,(y,n,sp,w) in enumerate(((126,7,23,15),(104,8,21,17),(80,7,20,18),(60,5,20,17))):
            for i in range(n): x=CX+(i-(n-1)/2)*sp; curl(x+r.uniform(-3,3),y+abs(i-(n-1)/2)**2*(3.4 if row<2 else 2.6)+r.uniform(-4,4),w+r.uniform(-2,2))
        f.hairshadow.append(f'M{CX-74} 90 H{CX+74} V146 L{CX-74} 156Z')
    if v=='H':   # hood up, respirator pushed down, white fringe
        hd=mix(amb,'#1a1030',.12); ol=mix(amb,'#05020c',.72)
        f.back.append(P(f'M{CX-98} 330 C{CX-124} 210 {CX-106} 60 {CX-4} 34 C{CX+98} 54 {CX+122} 200 {CX+100} 330Z',mix('#b3203c','#05020c',.55),ol,2.4))
        eyeplate(f); skinbase(f,e,cyberL=G0); f.skull(0,150)
        for a in ((CX-10,84,CX+28,98,CX+46,164,28),(CX-18,82,CX-8,108,CX+14,170,26),(CX-26,84,CX-52,104,CX-50,166,26),(CX+12,84,CX+56,96,CX+70,176,24)): f.lock(*a)
        f.hairshadow.append(f'M{CX-84} 70 H{CX+84} V150 L{CX+50} 168 L{CX+20} 150 L{CX-20} 172 L{CX-60} 150 L{CX-84} 190Z')
        f.top.append(P(f'M{CX-98} 330 C{CX-128} 210 {CX-112} 46 {CX-2} 22 C{CX+102} 44 {CX+126} 200 {CX+102} 330 L{CX+74} 326 C{CX+96} 220 {CX+84} 104 {CX+2} 74 C{CX-78} 100 {CX-94} 220 {CX-72} 326Z',hd,ol,2.6)); f.top.append(P(f'M{CX-90} 250 C{CX-104} 160 {CX-82} 62 {CX-4} 38',st=mix(amb,'#ffffff',.5),w=3,op=.7)); f.top.append(P(f'M{CX-72} 326 C{CX-94} 220 {CX-78} 100 {CX+2} 74 C{CX+84} 104 {CX+96} 220 {CX+74} 326',st='#b3203c',w=4)); 
        for i in range(5): f.top.append(P(f'M{CX-84+i*1.5:.0f} {170+i*26} l10 2',st=ol,w=2))
        f.top+=[P(f'M{CX-36} 300 C{CX-44} 318 {CX-34} 348 {CX+2} 352 C{CX+40} 348 {CX+46} 318 {CX+40} 300 C{CX+20} 310 {CX-16} 310 {CX-36} 300Z','#2a3042','#0a0c16',2.4),C(CX-22,328,11,'#4a5470','#0a0c16',2),C(CX+28,328,11,'#4a5470','#0a0c16',2)]; dot(f,CX-22,328,3.4,G0,'top'); dot(f,CX+28,328,3.4,G0,'top'); f.top.append(P(f'M{CX-8} 320 h20 M{CX-8} 327 h20 M{CX-8} 334 h20',st='#8a98b8',w=2))
    if v=='I':   # rose pompadour, amber shades pushed up
        for s in (-1,1): f.cap(f'M{CX+s*70} 186 C{CX+s*80} 150 {CX+s*74} 116 {CX+s*58} 100 L{CX+s*60} 168Z',c=mix(K['hair'],K['hs'],.6))
        skinbase(f,e,cyberL=G0); led(f,f'M{f.mid-58} 206 L{f.mid-44} 220 L{f.mid-44} 232',G0,2); f.face.append(P(f'M{f.mid+24} 232 l5 5 l5 -5 l-5 -5Z','#2a1440')); port(f)
        f.skull(4,150)
        for a in ((CX-58,112,CX-84,46,CX+10,26,46),(CX-44,110,CX-40,30,CX+54,22,46),(CX-24,108,CX+6,34,CX+86,42,44),(CX-2,108,CX+42,50,CX+92,74,36),(CX+22,110,CX+60,80,CX+82,108,26)): f.lock(*a)
        f.lock(CX-50,112,CX-70,60,CX-16,34,18,None,'#ffe4f2'); f.lock(CX+44,112,CX+66,128,CX+62,162,15)
        f.hairshadow.append(f'M{CX-74} 84 H{CX+74} V126 L{CX-74} 136Z')
        f.top+=[P(f'M{CX-62} 120 C{CX-40} 108 {CX-16} 108 {CX-4} 116 C{CX-2} 136 {CX-14} 146 {CX-32} 146 C{CX-52} 146 {CX-62} 138 {CX-62} 120Z','#e8901a','#2a1408',2.6,op=.92),P(f'M{CX+6} 116 C{CX+20} 108 {CX+44} 108 {CX+60} 116 C{CX+60} 134 {CX+50} 144 {CX+34} 144 C{CX+16} 144 {CX+6} 134 {CX+6} 116Z','#e8901a','#2a1408',2.6,op=.92),P(f'M{CX-52} 120 L{CX-34} 116 L{CX-46} 136Z M{CX+16} 118 L{CX+34} 114 L{CX+22} 132Z','#ffe0a0',op=.75),P(f'M{CX-4} 118 h10',st='#2a1408',w=4)]; f.glow.append(P(f'M{CX-50} 130 H{CX-14} M{CX+14} 128 H{CX+48}',st='#ffb000',w=5,op=.5))
        for x,y in ((CX+36,330),(CX+46,338)): f.body.append(C(x,y,2.4,'#2a1440'))
    if v=='J':   # the veteran: long silver braid, scar, lines
        f.lock(CX-40,120,CX-96,190,CX-84,290,30,f.back)
        eyeplate(f); skinbase(f,e,cyberL=G0); f.face.append(P(f'M{f.mid+26} 146 L{f.mid+38} 178 M{f.mid+41} 198 L{f.mid+46} 224',st='#f8dcc8',w=3)); f.face.append(P(f'M{f.mid+22} 156 l10 -4 M{f.mid+38} 212 l10 -3',st='#a8705c',w=1.8))
        f.face.append(P(f'M{f.mid-22} 148 q16 -4 32 0 M{f.mid-16} 140 q12 -3 24 0',st=f.sh2,w=1.5,op=.6)); port(f); f.skull(8,170)
        for a in ((CX-4,70,CX+48,78,CX+76,164,36),(CX-10,70,CX-64,84,CX-78,170,36),(CX+4,70,CX+36,84,CX+66,140,30),(CX-16,70,CX-44,86,CX-62,146,30),(CX-8,68,CX+18,80,CX+44,122,24),(CX-6,68,CX-24,82,CX-40,126,24)): f.lock(*a)
        f.hairshadow.append(f'M{CX-72} 90 H{CX+72} V136 L{CX} 122 L{CX-72} 150Z'); H=K['hair']
        for i in range(6):
            x=CX+62+i*2.5; y=232+i*25; w=19-i*1.6; f.top.append(P(f'M{x-w} {y} C{x-w} {y+16} {x-2} {y+26} {x+2} {y+28} C{x+6} {y+22} {x+w} {y+14} {x+w} {y-2} C{x+w*.5} {y+10} {x-w*.3} {y+10} {x-w} {y}Z',H if i%2 else mix(H,'#ffffff',.3),K['hs'],1.8)); f.top.append(P(f'M{x-w*.6} {y+8} Q{x-2} {y+18} {x+2} {y+22}',st='#ffffff',w=2,op=.7))
        f.lock(CX+62,140,CX+92,190,CX+66,242,20); f.top.append(P(f'M{CX+52} 224 h26 v9 h-28Z','#b3203c','#2a0610',1.6)); f.top.append(P(f'M{CX+64} 380 h26 v9 h-26Z','#ffb000','#3a2408',1.6))
    return f
_nine=nine
def nine(v,e): return _nine(v,e) if v in 'ABC' else nine_more(v,e)
CAST={'nine':nine,'quay':quay,'gray':gray,'pike':pike,'six':six,'mio':mio,'stranger':stranger,'brandt':brandt,'warden':warden,'chief':chief}
ORDER=list(CAST); EXPS=['neutral','happy','angry','sad','shock','sly']
if __name__=='__main__':
    which=sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else ORDER; ex=sys.argv[2].split(',') if len(sys.argv)>2 else ['neutral']; vs=sys.argv[4] if len(sys.argv)>4 else 'ABC'
    jobs=[(c,v,e) for c in which for v in vs for e in ex]; ims=render([CAST[c](v,e) for c,v,e in jobs])
    for (c,v,e),im in zip(jobs,ims): im.save(f'faces/{c}_{v}_{e}.png',optimize=True)
    n=int(sys.argv[3]) if len(sys.argv)>3 else 6; W_,H_=192,208; rows=-(-len(ims)//n); sh=Image.new('RGB',(n*W_,rows*H_))
    for i,im in enumerate(ims): sh.paste(im.convert('RGB'),((i%n)*W_,(i//n)*H_))
    sh.save('/tmp/faces.png'); print(sh.size)
