# Ines Kestrel, proprietor: head sheets (mood x open/blink/talk), loupe, body, arm poses; plus her gun wall and counter.
# Everything is drawn as vectors in the same hand as the dialogue portraits, then baked to small paletted sprites.
import io, json, math, os, random
import numpy as np
from PIL import Image, ImageFilter
from facerig import *
from cast import skinbase, dot
SK='#a9694a'; VEST='#4a3a2e'; SHIRT='#8f9a7c'; GLOVE='#d89a2e'; BRASS='#d9a548'
MOOD={'neutral':dict(o=.86,l=.1,b=0,a=0,i=1,m='flat'),'bored':dict(o=.5,l=.05,b=-2,a=-5,i=.95,m='frown'),'happy':dict(o=.8,l=.45,b=5,a=-2,i=1,m='smile'),'laugh':dict(o=.1,l=.7,b=9,a=-3,i=1,m='smile'),'angry':dict(o=.72,l=.28,b=-6,a=10,i=.9,m='grit'),'sad':dict(o=.78,l=0,b=3,a=-9,i=1,m='frown'),'shock':dict(o=1.28,l=-.1,b=11,a=-2,i=.7,m='open'),'sly':dict(o=.62,l=.3,b=2,a=3,i=1,m='smirk')}
MOODS=list(MOOD)
HW,HH=176,206; S=.60; OX,OY=192,312      # head cell; the neck joint (face units) lands on (88,178)
def head(m,v):
    e=dict(MOOD[m]); f=Face(skin=SK,hair='#3a2a26',hs='#1a1016',hh='#a8785a',eye='#8a9a4a',brow='#2a1a1a',lip='#a04a50',fw=70,jaw=52,chin=14,lash=1,age=.55,browW=5.2,nose=1.12,lipW=22,seed=9,neck=31)
    if v=='blink': e.update(o=.07,l=0)
    if v=='talk': e['m']='talk'
    fw=f.k['fw']
    if e['m']=='talk': e['m']='x'
    skinbase(f,e)
    if v=='talk':
        mm=f.mid+3; y=254; smile=3 if m in('happy','laugh','sly') else -2 if m in('bored','sad','angry') else 0
        f.face.append(P(f'M{mm-17} {y-smile} Q{mm-4} {y-8} {mm} {y-5} Q{mm+6} {y-8} {mm+15} {y-smile} Q{mm+8} {y+12} {mm} {y+12} Q{mm-9} {y+12} {mm-17} {y-smile}Z','#4a1222','#3a0f22',2)); f.face.append(P(f'M{mm-11} {y-3} Q{mm} {y-1} {mm+10} {y-3} L{mm+8} {y+1} Q{mm} {y+3} {mm-9} {y+1}Z','#f4f0f6')); f.face.append(P(f'M{mm-7} {y+10} Q{mm} {y+5} {mm+7} {y+10} Q{mm} {y+13} {mm-7} {y+10}Z','#c05a6a')); f.face.append(P(f'M{mm-15} {y+4} Q{mm} {y+20} {mm+13} {y+4}',st='#a04a50',w=3))
    # a life: crow's feet, laugh lines, a scar through the lip, freckles
    f.face+= [P(f'M{f.mid-60} 184 l-8 -4 M{f.mid-60} 190 l-9 1 M{f.mid-59} 196 l-7 5',st=f.sh2,w=1.4,op=.6),P(f'M{f.mid-22} 232 q-9 10 -9 22 M{f.mid+30} 232 q7 9 6 20',st=f.sh2,w=1.7,op=.55),P(f'M{f.mid+14} 243 l5 16',st=mix(SK,'#ffd8c0',.6),w=2.2,op=.9)]
    r=random.Random(4)
    for _ in range(13): f.face.append(C(f.mid+r.uniform(-44,46),r.uniform(206,222),1.1,f.sh2,op=.5))
    # silver undercut on the near side, one dark wave swept over the top, pencil behind the ear
    f.underhair.append(P(f'M{CX-fw-2} 176 C{CX-fw-5} 118 {CX-46} 78 {CX-6} 72 L{CX-16} 108 C{CX-44} 116 {CX-56} 140 {CX-56} 180 L{CX-62} 196Z','#8d93a4','#2a2430',1.6))
    for i in range(16): a=i/15; x=CX-60+a*40; y=172-a*84; f.underhair.append(P(f'M{x:.1f} {y:.1f} l{3+a*4:.1f} -12',st='#c9cedb' if i%3 else '#5c6274',w=1.5,op=.8))
    f.front.append(P(f'M{CX-fw-14} 168 L{CX-26} 128',st='#1a1016',w=7)); f.front.append(P(f'M{CX-fw-14} 168 L{CX-26} 128',st='#e0a83a',w=4.4)); f.front.append(P(f'M{CX-fw-14} 168 l-6 3',st='#f0d8b8',w=3.6))
    f.cap(f'M{CX-34} 110 C{CX-40} 74 {CX-6} 50 {CX+34} 52 C{CX+70} 56 {CX+84} 92 {CX+74} 140 C{CX+70} 118 {CX+58} 108 {CX+40} 106 C{CX+10} 102 {CX-14} 104 {CX-34} 110Z')
    for a in ((CX-26,104,CX-8,44,CX+66,58,34),(CX-22,98,CX+10,52,CX+88,92,34),(CX-18,104,CX+28,76,CX+84,128,34),(CX-24,106,CX+24,92,CX+70,148,26),(CX-30,104,CX-34,54,CX+30,40,28),(CX-6,84,CX+40,34,CX+96,70,22)): f.lock(*a)
    f.hairshadow.append(f'M{CX-30} 96 H{CX+74} V150 L{CX+56} 144 L{CX+30} 122 L{CX-22} 116Z')
    for k,y in enumerate((214,224)): f.top+=[C(CX-fw-1,y+k*3,5.5,'none',BRASS,2.6)]
    a,g=f.compose(); n=f.k['neck']; a=a.replace(f'C{CX-n-4} 338 {CX-n-40} 346 {CX-n-64} 356 L{CX+n+62} 356 C{CX+n+34} 346 {CX+n} 338 {CX+n-3} 318',f'L{CX-n-1} 352 L{CX+n-3} 352'); return f,a
def loupe(k):   # 0 down over the eye, 1 half way, 2 flipped up on the brow
    x=CX+10-35; y=187; dy=(0,-26,-52)[k]; sq=(1,.55,.8)[k]; o=[P(f'M{CX-66} 150 C{CX-40} 138 {CX-20} 140 {CX+2} 146',st='#1a1016',w=6),P(f'M{CX-66} 150 C{CX-40} 138 {CX-20} 140 {CX+2} 146',st='#7a5a2a',w=3.2),C(x-16,150,5,BRASS,'#1a1016',1.8)]
    yy=y+dy; o+=[P(f'M{x-16} 150 Q{x-30} {(150+yy)/2} {x-20} {yy}',st='#1a1016',w=6.5),P(f'M{x-16} 150 Q{x-30} {(150+yy)/2} {x-20} {yy}',st=BRASS,w=3.4),C(x+2,yy,25,'#1a1016',ry=25*sq),C(x+2,yy,22.5,BRASS,ry=22.5*sq),C(x+2,yy,18,'#3a2a18',ry=18*sq),C(x+2,yy,16,'#9fe8e0',op=.42 if k==0 else .8,ry=16*sq),C(x+2,yy,16,'none','#e8fffb',1.2,.8,ry=16*sq),P(f'M{x-9} {yy-5*sq:.1f} Q{x-5} {yy-12*sq:.1f} {x+4} {yy-12*sq:.1f}',st='#ffffff',w=3,op=.9),C(x+22,yy+10*sq,5.5,'#b88a34','#1a1016',1.6)]
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="384" height="416" viewBox="17 14 350 379.2"><g transform="translate(0,25)">'+''.join(o)+'</g></svg>'
def cell(svg,w,h,ox,oy,s):  # place a face-unit drawing so that (ox,oy) lands at the joint of a w x h cell
    inner=svg[svg.index('>')+1:svg.rindex('</svg>')]; return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><g transform="translate({w/2},{h-28}) scale({s}) translate({-ox},{-oy})">{inner}</g></svg>'
# ---------- body and arms, in counter units: x from the spine, y down the window (counter top at 236)
BW,BH=400,300; bx=BW/2
OL='#1a0e14'
def limb(pts,w,c,cuff=None):
    d=f'M{pts[0][0]} {pts[0][1]} '+(f'Q{pts[1][0]} {pts[1][1]} {pts[2][0]} {pts[2][1]}' if len(pts)==3 else ' '.join(f'L{x} {y}' for x,y in pts[1:]))
    return P(d,st=OL,w=w+4)+P(d,st=c,w=w)+P(d,st=mix(c,'#1a0a24',.42),w=w*.36,op=.7,x=f'transform="translate(-{w*.2:.1f},{w*.22:.1f})"')+P(d,st=mix(c,'#ffe9d0',.5),w=w*.14,op=.75,x=f'transform="translate({w*.16:.1f},-{w*.3:.1f})"')
def taper(x0,y0,x1,y1,w0,w1,c):
    dx,dy=x1-x0,y1-y0; m=math.hypot(dx,dy); nx,ny=-dy/m,dx/m; bulge=1.12
    mx,my=x0+dx*.35,y0+dy*.35; W=w0*bulge
    d=f'M{x0+nx*w0/2:.1f} {y0+ny*w0/2:.1f} Q{mx+nx*W/2:.1f} {my+ny*W/2:.1f} {x1+nx*w1/2:.1f} {y1+ny*w1/2:.1f} L{x1-nx*w1/2:.1f} {y1-ny*w1/2:.1f} Q{mx-nx*W/2:.1f} {my-ny*W/2:.1f} {x0-nx*w0/2:.1f} {y0-ny*w0/2:.1f} Q{x0-dx/m*w0*.5:.1f} {y0-dy/m*w0*.5:.1f} {x0+nx*w0/2:.1f} {y0+ny*w0/2:.1f}Z'
    lo=f'M{x0+nx*w0/2:.1f} {y0+ny*w0/2:.1f} Q{mx+nx*W/2:.1f} {my+ny*W/2:.1f} {x1+nx*w1/2:.1f} {y1+ny*w1/2:.1f} L{x1+nx*w1*.14:.1f} {y1+ny*w1*.14:.1f} Q{mx+nx*W*.12:.1f} {my+ny*W*.12:.1f} {x0+nx*w0*.1:.1f} {y0+ny*w0*.1:.1f}Z'
    sgn=1 if ny>0 or (abs(ny)<1e-6 and nx<0) else -1
    hi=f'M{x0-sgn*nx*w0*.28:.1f} {y0-sgn*ny*w0*.28:.1f} Q{mx-sgn*nx*W*.32:.1f} {my-sgn*ny*W*.32:.1f} {x1-sgn*nx*w1*.26:.1f} {y1-sgn*ny*w1*.26:.1f}'
    lo2=lo if sgn>0 else f'M{x0-nx*w0/2:.1f} {y0-ny*w0/2:.1f} Q{mx-nx*W/2:.1f} {my-ny*W/2:.1f} {x1-nx*w1/2:.1f} {y1-ny*w1/2:.1f} L{x1-nx*w1*.14:.1f} {y1-ny*w1*.14:.1f} Q{mx-nx*W*.12:.1f} {my-ny*W*.12:.1f} {x0-nx*w0*.1:.1f} {y0-ny*w0*.1:.1f}Z'
    return P(d,c,OL,2.2)+P(lo2,mix(c,'#2a0e24',.55),op=.55)+P(hi,st=mix(c,'#ffe0c0',.5),w=2.4,op=.8)
def hand(x,y,rot,kind,c,sc=1,flip=1):
    sh=mix(c,'#2a0e24',.5); hl=mix(c,'#fff0d8',.5); o=[]
    if kind=='fist': o=[P('M-13 -10 Q-15 -15 -6 -16 L10 -15 Q17 -13 16 -4 L15 8 Q13 15 4 15 L-8 14 Q-14 11 -13 4Z',c,OL,2.2),P('M-5 -15 q-2 7 0 13 M3 -16 q-2 8 0 14 M10 -15 q-1 7 0 12',st=sh,w=1.8),P('M-13 2 Q-4 -3 7 1 Q12 4 8 9 Q0 10 -10 9Z',mix(c,'#ffffff',.08),OL,1.8),P('M-9 -12 q4 -2 7 -1',st=hl,w=2)]
    if kind=='flat': o=[P('M-16 -7 Q-6 -11 6 -10 L30 -7 Q35 -5 32 -2 L34 1 Q35 4 30 5 L31 7 Q30 11 24 10 L-14 9Z',c,OL,2.2),P('M10 -4 L32 -2 M10 1 L32 2 M10 5 L30 7',st=sh,w=1.7),P('M-4 -9 Q6 -20 15 -17 Q19 -14 13 -9',c,OL,2),P('M-10 -6 q10 -2 18 -1',st=hl,w=2)]
    if kind=='tap': o=[P('M-16 -7 Q-6 -11 6 -10 L26 -16 Q32 -16 30 -11 L33 -3 Q35 1 30 2 L31 6 Q30 11 24 10 L-14 9Z',c,OL,2.2),P('M10 -5 L30 -10 M10 0 L32 -1 M10 5 L30 6',st=sh,w=1.7),P('M-4 -9 Q6 -20 15 -17 Q19 -14 13 -9',c,OL,2)]
    if kind=='open': o=[P('M-12 9 L-13 -5 Q-22 -13 -20 -17 Q-16 -20 -9 -12 L-10 -30 Q-8 -35 -4 -31 L-3 -15 L-1 -35 Q2 -40 5 -35 L5 -15 L9 -32 Q12 -36 15 -31 L12 -12 L17 -24 Q21 -27 22 -22 L16 2 Q14 10 9 11Z',c,OL,2.2),P('M-8 0 Q2 -6 12 -1',st=sh,w=1.8),P('M-6 -28 v8 M2 -32 v9 M12 -28 l-2 8',st=hl,w=1.5)]
    if kind=='point': o=[P('M-14 -9 L6 -11 L36 -8 Q41 -5 36 -2 L14 -1 Q19 4 13 7 Q16 12 8 13 L-12 11Z',c,OL,2.2),P('M6 -2 L16 -1 M4 5 L13 6',st=sh,w=1.7),P('M-4 -9 Q4 -17 11 -13 Q13 -9 6 -6',c,OL,1.9)]
    if kind=='grip': o=[P('M-13 -8 Q-10 -15 0 -14 L12 -11 Q17 -8 14 -4 Q18 0 13 3 Q16 8 10 10 Q9 14 2 14 L-11 12Z',c,OL,2.2),P('M2 -5 L14 -4 M1 2 L13 3 M0 9 L10 10',st=sh,w=1.8),P('M-8 -10 q6 -3 10 -2',st=hl,w=2)]
    return f'<g transform="translate({x},{y}) rotate({rot}) scale({sc*flip},{sc})">'+''.join(o)+'</g>'
def cuff(x,y,rot,w,c=SHIRT): return f'<g transform="translate({x},{y}) rotate({rot})">'+P(f'M-9 {-w/2} L8 {-w/2-1} Q11 0 8 {w/2+1} L-9 {w/2} Q-6 0 -9 {-w/2}Z',mix(c,'#ffffff',.1),OL,2.2)+P(f'M-2 {-w/2+2} Q1 0 -2 {w/2-2}',st=mix(c,'#1a0e24',.5),w=1.6)+'</g>'
def tattoo(x,y,rot): return f'<g transform="translate({x},{y}) rotate({rot})" opacity=".55">'+P('M-12 0 L0 -5 L14 -2 L2 0 L14 3 L0 5Z','#1c2a4a')+P('M-22 -6 v12 M-26 -6 v12',st='#1c2a4a',w=2)+'</g>'
def svgw(body): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{BW}" height="{BH}" viewBox="{-bx} 0 {BW} {BH}">{body}</svg>'
NY=190   # neck joint in the window
def body():
    o=[]
    o.append(P('M-20 176 L-22 198 C-40 206 -74 206 -88 218 C-100 228 -106 262 -108 300 H108 C106 262 100 228 88 218 C74 206 40 206 22 198 L20 176Z',SHIRT,OL,2.4)); o.append(P('M-88 218 C-100 228 -106 262 -108 300 H-62 C-66 262 -70 236 -60 212Z',mix(SHIRT,'#1a0e24',.5),op=.7))
    o.append(P('M-19 170 L-21 200 Q0 226 22 200 L19 170Z',SK,OL,2)); o.append(P('M-19 176 L-21 200 Q-8 214 2 214 L16 184 Q0 194 -19 176Z',mix(SK,'#2a1446',.6),op=.7)); o.append(P('M-14 206 q8 6 14 6 M16 205 q-6 6 -12 7',st=mix(SK,'#2a1446',.6),w=1.6,op=.7))
    # leather work vest with a pocket full of screwdrivers
    o.append(P('M-30 200 C-56 206 -62 226 -62 300 H62 C62 226 56 206 30 200 L16 232 Q0 242 -16 232Z',VEST,OL,2.4)); o.append(P('M-30 200 C-56 206 -62 226 -62 300 H-30 C-34 262 -32 236 -16 232Z',mix(VEST,'#0a0410',.5),op=.7)); o.append(P('M30 203 C50 208 58 226 58 300 M17 234 Q8 242 0 242',st=mix(VEST,'#e8b878',.6),w=1.5,op=.8,x='stroke-dasharray="4 3"'))
    o.append(P('M-30 200 C-34 192 -30 184 -24 182 L-12 212 L-18 230Z',mix(SHIRT,'#ffffff',.15),OL,2)+P('M30 200 C34 192 30 184 24 182 L12 212 L18 230Z',mix(SHIRT,'#ffffff',.22),OL,2))
    for i,c in enumerate(('#c8402a','#e0c060','#3a8ac0')): o.append(P(f'M{32+i*7} 234 v16',st=OL,w=6.4)); o.append(P(f'M{32+i*7} 234 v16',st=c,w=4)); 
    o.append(P('M28 246 H54 V268 H28Z',mix(VEST,'#ffffff',.08),OL,1.8)); o.append(P('M-3 214 Q-8 232 -4 246 M4 214 Q6 232 4 246',st='#b8c0cc',w=1.3)); o.append(P('M-7 244 h12 v9 q-6 4 -12 0Z','#aeb6c4',OL,1.5)); o.append(C(-44,246,7,BRASS,OL,1.6)); o.append(P('M-44 241 l1.6 3.4 3.6 .4 -2.7 2.5 .8 3.6 -3.3 -1.8 -3.3 1.8 .8 -3.6 -2.7 -2.5 3.6 -.4Z','#fff0c0'))
    return svgw(''.join(o))
def sleeve(side,x1,y1,w=40): s=side; return taper(s*84,226,x1,y1,w,w-6,SHIRT)
def arm(side,elbow,wrist,kind,rot,flip=1,glove=False,tat=False,hc=1.0):
    ex,ey=elbow; wx,wy=wrist; a=math.degrees(math.atan2(wy-ey,wx-ex)); k=.24; cx_,cy_=ex+(wx-ex)*k,ey+(wy-ey)*k; c=GLOVE if glove else SK
    o=taper(ex,ey,wx,wy,30,19,SK)
    if tat: o+=tattoo(ex+(wx-ex)*.6,ey+(wy-ey)*.6,a)
    o+=sleeve(side,ex,ey)+cuff(cx_,cy_,a,32)
    if glove: o+=cuff(ex+(wx-ex)*.84,ey+(wy-ey)*.84,a,23,GLOVE)
    return o+hand(wx,wy,rot,kind,c,hc,flip)
def poses():
    Lx=-1; Rx=1; p={}
    # front layer a = near (left of picture) arm; b = far arm. Gloved hand is on the right of the picture
    p['rest']=[arm(Rx,(100,262),(6,250),'flat',184,1,True)+arm(Lx,(-100,264),(-12,256),'flat',-3,1,False,True)]
    p['tap']=[arm(Rx,(100,262),(6,250),'flat',184,1,True)+arm(Lx,(-100,264),(-12,256),'tap',-3,1,False,True)]
    p['chin']=[arm(Rx,(96,262),(-4,256),'flat',183,1,True),arm(Lx,(-74,262),(-44,176),'fist',-62,1,False,True,1.02)]
    p['hold']=[arm(Lx,(-104,258),(-46,246),'grip',-14,1,False,True)]
    p['wipe']=[arm(Rx,(102,256),(44,232),'grip',196,-1,True)+'']
    p['cross']=[arm(Rx,(92,262),(-30,238),'flat',188,1,True)+arm(Lx,(-92,262),(36,246),'grip',-6,1,False,True)]
    p['cheer']=[arm(Lx,(-128,206),(-116,120),'fist',-84,1,False,True,1.08)+arm(Rx,(128,206),(116,120),'fist',-96,-1,True,False,1.08)]
    p['tell']=[arm(Rx,(100,262),(6,252),'flat',184,1,True)+arm(Lx,(-118,246),(-142,186),'open',-16,1,False,True,1.0)]
    p['point']=[arm(Lx,(-100,264),(-12,256),'flat',-3,1,False,True)+arm(Rx,(122,246),(82,196),'point',140,-1,True,False,1.05)]
    p['show']=[arm(Lx,(-100,264),(-12,256),'flat',-3,1,False,True)+arm(Rx,(132,220),(128,140),'grip',-90,-1,True,False,1.05)]
    return p
CLOTH=svgw(P('M14 226 Q30 214 48 222 Q60 232 52 246 Q36 254 20 248 Q8 240 14 226Z','#c8402a',OL,2)+P('M20 232 q10 -6 22 -2 M24 242 q10 -4 22 -2',st='#7a1e1a',w=2)+P('M22 226 q10 -5 18 -3',st='#ff9a80',w=1.8))
def shoot(svgs,sz):
    from playwright.sync_api import sync_playwright
    out=[]
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=b.new_page(viewport={'width':sz[0],'height':sz[1]},device_scale_factor=3)
        for s in svgs: pg.set_content('<body style="margin:0;background:transparent">'+s+'</body>'); out.append(Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA'))
        b.close()
    return out
def bake(im,w,h,rim=True):   # lamplight from the right, neon from the left, then down to pixels
    m=np.asarray(im,float); al=m[...,3]/255; rgb=m[...,:3].copy(); A=Image.fromarray((al*255).astype(np.uint8))
    def sh(dx,dy): return np.asarray(A.transform(A.size,Image.AFFINE,(1,0,dx,0,1,dy)),float)/255
    if rim:
        for (dx,dy,c,o) in ((9,-4,'#ffc66a',.85),(-9,-3,'#3ad0ff',.8)):
            r=np.clip(al-sh(dx,dy),0,1); r=np.asarray(Image.fromarray((r*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)),float)/255*al; rgb=rgb*(1-r[...,None]*.7)+np.array(h2r(c),float)*r[...,None]*o
    out=Image.fromarray(np.dstack([np.clip(rgb,0,255),m[...,3]]).astype(np.uint8)).resize((w,h),Image.LANCZOS); a=np.asarray(out,float); yy,xx=np.mgrid[0:h,0:w]; a[...,:3]=np.clip(a[...,:3]+BAY[yy%4,xx%4][...,None]*8,0,255); a[...,3]=np.where(a[...,3]>110,255,0); a[a[...,3]==0]=0
    return Image.fromarray(a.astype(np.uint8))
def make():
    hs=[head(m,v)[1] for m in MOODS for v in('open','blink','talk')]; hs=[cell(h,HW,HH,OX,OY+25,S) for h in hs]; ls=[cell(loupe(k),HW,HH,OX,OY+25,S) for k in range(3)]
    H=[bake(i,HW,HH) for i in shoot(hs+ls,(HW,HH))]
    hd=Image.new('RGBA',(HW*9,HH*3))
    for i,im in enumerate(H): hd.paste(im,((i//3 if i<24 else 8)*HW,(i%3)*HH))
    P_=poses(); names=[]; sv=[body()]; names.append('body')
    for k,l in P_.items():
        for j,s in enumerate(l): names.append(k+(str(j) if j else '')); sv.append(svgw(s))
    names.append('cloth'); sv.append(CLOTH); B=[bake(i,BW,BH) for i in shoot(sv,(BW,BH))]; boxes=[b.getbbox() for b in B]
    x=y=rowh=0; W_=1100; pos=[]
    for b in boxes:
        w,h=b[2]-b[0],b[3]-b[1]
        if x+w>W_: x=0; y+=rowh+1; rowh=0
        pos.append((x,y)); x+=w+1; rowh=max(rowh,h)
    at=Image.new('RGBA',(W_,y+rowh)); idx={}
    for n,im,b,p in zip(names,B,boxes,pos): at.paste(im.crop(b),p); idx[n]=[p[0],p[1],b[2]-b[0],b[3]-b[1],b[0]-BW//2,b[1]]
    return hd,at,idx
if __name__=='__main__':
    hd,at,idx=make(); hd.quantize(96,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save('assets/kes_head.png'); at.quantize(96,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save('assets/kes_body.png'); json.dump(dict(idx=idx,moods=MOODS,hw=HW,hh=HH),open('assets/kes.json','w'))
