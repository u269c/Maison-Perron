# Kestrel Arms: a walnut slat wall with the stock hung on pegs, a proper counter, and the things that live on it
import io, random, math
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from facerig import P, C, mix, h2r, BAY
from kestrel import shoot, OL, BRASS
W,H=1280,278; CT=226   # the counter's back edge
def R(x,y,w,h,f,st=None,sw=0,rx=0,op=1): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{f}"'+(f' stroke="{st}" stroke-width="{sw}"' if st else '')+(f' rx="{rx}"' if rx else '')+(f' opacity="{op}"' if op!=1 else '')+'/>'
DEF=f'''<defs><linearGradient id="wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d3a25"/><stop offset=".12" stop-color="#4a2d1e"/><stop offset="1" stop-color="#33201a"/></linearGradient>
<linearGradient id="ct" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5a2c"/><stop offset="1" stop-color="#6e3c1e"/></linearGradient><linearGradient id="fr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c2a1a"/><stop offset="1" stop-color="#26140f"/></linearGradient>
<linearGradient id="br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".35" stop-color="{BRASS}"/><stop offset="1" stop-color="#7a5420"/></linearGradient><linearGradient id="st" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#39404e"/><stop offset=".4" stop-color="#9aa6b6"/><stop offset="1" stop-color="#39404e"/></linearGradient></defs>'''
def svg(b,w=W,h=H): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{DEF}{b}</svg>'
SLOT=[(330,62),(462,62),(594,62),(716,0),(930,62),(1054,62),(924,160)]; SLOT=[s for s in SLOT if s[1]]
POST=[262,664,864,1118]
def wall():
    r=random.Random(5); o=[R(0,0,W,H,'#33201a')]
    for i,y in enumerate(range(0,H,24)):        # tongue-and-groove slats with grain
        o.append(R(0,y,W,22,'url(#wd)')); o.append(R(0,y+21.5,W,2.5,'#140b0a')); o.append(R(0,y,W,1.2,'#7c5236',op=.55))
        for _ in range(16): x=r.randint(0,W); w=r.randint(40,200); yy=y+r.uniform(3,19); o.append(P(f'M{x} {yy:.1f} q{w/2} {r.uniform(-2,2):.1f} {w} 0',st=r.choice(('#2a1812','#6a4430')),w=.9,op=.5))
    for x in POST:                                 # uprights
        o+= [R(x-8,0,16,H,'#1c1420',OL,1.5),R(x-5,0,4,H,'#4a4258',op=.8)]+[C(x,y,2.4,'#c9b27a','#1a0e14',1) for y in range(14,H,48)]
    for a,b in zip([0]+POST,POST+[W]):             # a brass rail and a lamp bar over each bay
        o+= [R(a+12,3,b-a-24,9,'#15101a',OL,1.2,2),R(a+18,10,b-a-36,2.6,'#fff2c8')]
    # the long ones, standing in a chained rack
    o.append(R(1136,196,136,14,'#5a341f',OL,2,2)); o.append(R(1136,86,136,10,'#5a341f',OL,2,2))
    for i,(c,s) in enumerate((('#5a2f1a','#2b3038'),('#26282e','#1a1c22'),('#7a4a22','#4a5260'),('#3a4a34','#24282c'))):
        x=1154+i*32; o+= [P(f'M{x} 26 V150',st=OL,w=9),P(f'M{x} 27 V150',st=s,w=5.6),P(f'M{x-1.4} 30 V146',st='#aab6c6',w=1.3,op=.8),P(f'M{x-6} 92 h12 v40 h-12Z',c,OL,2),P(f'M{x-5} 140 L{x+5} 140 L{x+6} 164 L{x+11} 206 L{x-7} 206 L{x-7} 164Z',c,OL,2),P(f'M{x-3} 166 l-1 36',st=mix(c,'#ffffff',.35),w=1.8,op=.7),P(f'M{x-6} 156 q-8 4 -4 12 l4 2',st=OL,w=2.2)]
        if i==1: o+=[R(x-4,72,8,40,'#14161c',OL,1.6,3),C(x,72,5,'#3ad0ff',OL,1.4)]
    o.append(P('M1138 116 '+' '.join(f'q8 {7 if k%2 else 9} 16 0' for k in range(8)),st='#1a0e14',w=5)); o.append(P('M1138 116 '+' '.join(f'q8 {7 if k%2 else 9} 16 0' for k in range(8)),st='#aeb6c4',w=2.2,x='stroke-dasharray="5 2.5"')); o+= [R(1262,114,11,13,'url(#br)',OL,1.5,2)]
    # pegs, price tags
    for i,(x,y) in enumerate(SLOT): o+= [R(x-56,y+47,112,13,'#1b1520','#6a4a2c',1,2),R(x-52,y+50,30+i*7%20,2.4,'#d8c9a0',op=.8),R(x-52,y+54.5,44,1.8,'#8a7c62',op=.8),R(x+26,y+50,26,7,'#f0d890',rx=1)]
    # licence, a photograph, a dead man's hat
    o+= [R(22,84,64,46,'#e8dcc0',OL,2),R(26,88,56,38,'none','#8a7a5a',1)]+[R(32,94+k*6,44-(k*9)%20,2,'#6a5a44',op=.8) for k in range(4)]+[C(72,116,6,'#c8402a',OL,1)]
    o+= [R(108,80,46,54,'#1a1016',BRASS,2.4),R(113,85,36,44,'#8a9aa0'),C(131,100,8,'#5a4438'),P('M115 129 Q118 110 131 110 Q145 110 147 129Z','#3a3444')]
    o+= [P('M182 104 q24 -12 52 0 q-26 10 -52 0Z','#2a2c38',OL,2),P('M192 101 q2 -22 16 -20 q14 -2 16 20 q-16 6 -32 0Z','#353848',OL,2),P('M192 98 q16 6 32 0',st='#c8402a',w=3.4),R(206,70,4,12,'#9a7a4a',OL,1)]
    return svg(''.join(o))
def pegs():
    o=[]
    for x,y in SLOT:
        for dx,dy in ((-30,-20),(22,-20)): o+= [P(f'M{x+dx} {y+dy} v9 q0 4 5 4',st=OL,w=6.4),P(f'M{x+dx} {y+dy} v9 q0 4 5 4',st='#aab4c4',w=3.4),C(x+dx,y+dy-1,4,'#5a6476',OL,1.4)]
    return svg(''.join(o))
def counter():
    o=[R(0,CT,W,20,'url(#ct)',OL,2)]; r=random.Random(8)
    for _ in range(60): x=r.randint(0,W); w=r.randint(50,220); y=r.uniform(CT+3,CT+17); o.append(P(f'M{x} {y:.1f} q{w/2} {r.uniform(-1.4,1.4):.1f} {w} 0',st=r.choice(('#5a2f16','#c88a4e')),w=.9,op=.45))
    o+= [R(0,CT+1,W,1.6,'#e8b070',op=.5),R(0,CT+18,W,7,'url(#br)',OL,1.6),R(0,CT+25,W,40,'url(#fr)')]
    for x in range(0,W,128): o+= [R(x+8,CT+31,112,30,'#3a2017','#120808',2),R(x+12,CT+34,104,2,'#8a5636',op=.6)]
    # the good carpet, sampled: a felt mat she will not let you put things on
    o+= [P(f'M560 {CT+4} H800 L812 {CT+15} H548Z','#7a1e2c',OL,1.8),P(f'M566 {CT+6} H794 L803 {CT+13} H557Z',st='#e0b050',w=1.2,x='stroke-dasharray="4 3"')]
    return svg(''.join(o))
def things():   # what stands on the counter, each on its own so it can move
    T={}
    T['till']=(92,86,svg(R(6,40,80,42,'url(#br)',OL,2.4,4)+P('M14 40 L20 12 H72 L78 40Z','#8a5c24',OL,2.4)+R(26,2,40,16,'#14201c',OL,2,2)+R(14,58,64,20,'#6a4418',OL,2,2)+C(46,68,3.4,'url(#br)',OL,1.4)+''.join(C(26+(k%5)*10,24+(k//5)*8,3,'#f4ead0',OL,1) for k in range(10))+P('M10 44 H82',st='#fff2c0',w=1.6,op=.8)+P('M84 52 h6 v-16',st=OL,w=6)+P('M84 52 h6 v-16',st=BRASS,w=3)+C(90,34,5,'#c8402a',OL,1.6),92,86))
    T['drawer']=(70,24,svg(R(2,4,66,18,'#8a5c24',OL,2,2)+R(6,2,58,8,'#2a1a10',OL,1.4)+''.join(R(9+k*14,3,11,6,c) for k,c in enumerate(('#7dbf8a','#e0c060','#7dbf8a','#d88a5a')))+C(35,15,3,'url(#br)',OL,1.2),70,24))
    T['bell']=(40,28,svg(R(3,20,34,6,'#2a2430',OL,1.8,2)+P('M6 20 Q6 6 20 6 Q34 6 34 20Z','url(#br)',OL,2)+R(18,1,4,6,'#e8d8a0',OL,1.2)+P('M12 16 Q13 10 18 9',st='#fffbe0',w=2.2),40,28))
    T['mug']=(38,36,svg(P('M26 12 q11 -1 9 9 q-2 7 -10 6',st=OL,w=6)+P('M26 12 q11 -1 9 9 q-2 7 -10 6',st='#dfe6ee',w=3)+P('M4 5 H28 L26 33 H6Z','#dfe6ee',OL,2)+P('M4 5 H12 L12 33 H6Z','#8a94a8',op=.7)+R(5,4,22,4,'#4a2a1a',OL,1.2)+P('M16 15 l2 4 4 .5 -3 3 .8 4 -3.8 -2 -3.8 2 .8 -4 -3 -3 4 -.5Z','#c8402a'),38,36))
    T['ammo']=(88,44,svg(R(3,18,42,24,'#6a7a44',OL,2)+R(3,18,42,7,'#8a9a5a',OL,1.4)+R(10,29,28,7,'#e8dcb0')+R(40,22,44,20,'#b04a2a',OL,2)+R(40,22,44,6,'#d86a3a',OL,1.4)+R(48,31,28,6,'#f4e6c0')+R(16,2,40,17,'#3a4a6a',OL,2)+R(16,2,40,6,'#5a6e96',OL,1.4)+''.join(P(f'M{62+k*6} 21 v-9 q2 -5 4 0 v9Z',BRASS,OL,1.3) for k in range(3)),88,44))
    T['sign']=(96,36,svg(P('M6 34 L12 4 H86 L92 34Z','#14101c',OL,2)+P('M10 31 L15 7 H83 L88 31Z',st=BRASS,w=1.3)+'<text x="49" y="18" font-family="DejaVu Sans" font-weight="700" font-size="9.4" fill="#ffd88a" text-anchor="middle">NO REFUNDS</text><text x="49" y="28" font-family="DejaVu Sans" font-weight="700" font-size="6.6" fill="#dfe4fa" text-anchor="middle">SOME SURVIVORS</text>',96,36))
    return T
def light(im,bays=True):
    a=np.asarray(im.convert('RGB'),float); yy,xx=np.mgrid[0:H,0:W].astype(float); L=np.full((H,W),.34)
    for a0,b0 in zip([0]+POST,POST+[W]):
        m=(a0+b0)/2; w=(b0-a0)/2; L+= .86*np.exp(-((yy-8)/104)**2)*np.clip(1.25-((xx-m)/w)**4*.9,0,1)*((xx>a0+8)&(xx<b0-8))
    L+= .42*np.exp(-(((xx-764)/210)**2+((yy-120)/120)**2))
    tint=np.array([1.08,.94,.80]); cool=np.array([.62,.72,1.12]); k=np.clip(L,0,1)[...,None]; return np.clip(a*L[...,None]*(tint*k+cool*(1-k)),0,255)
def finish2(a,colors=128):
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; a=np.clip(a+BAY[yy%4,xx%4][...,None]*9,0,255); return Image.fromarray(a.astype(np.uint8)).quantize(colors,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
def make(gunsheet,picks=(27,8,23,16,24,19,26)):
    T=things(); wl,pg,ct=[i.resize((W,H),Image.LANCZOS) for i in shoot([wall(),pegs(),counter()],(W,H))]
    wl=wl.convert('RGBA'); wl.alpha_composite(pg)
    for (x,y),g in zip(SLOT,picks):
        c=gunsheet.crop(((g%5)*248,(g//5)*192,(g%5)*248+248,(g//5)*192+192)); a=np.asarray(c).copy(); a[...,3]=np.where(a[...,3]>200,255,0); lum=a[...,:3].sum(2); c=Image.fromarray(a); 
        # drop the painted floor shadow: keep the biggest connected blob only
        from scipy import ndimage; lb,n=ndimage.label(a[...,3]>0,structure=np.ones((3,3))); sz=ndimage.sum(a[...,3]>0,lb,range(1,n+1)); keep=lb==(int(np.argmax(sz))+1); a[...,3]=np.where(keep,255,0); c=Image.fromarray(a); c=c.crop(c.getbbox()); k=min(118/c.width,82/c.height); q=c.resize((int(c.width*k),int(c.height*k)),Image.LANCZOS)
        e=np.asarray(q).astype(float).copy(); e[...,:3]=np.clip(e[...,:3]*1.25+10,0,255); q=Image.fromarray(e.astype(np.uint8)); px,py=x-q.width//2,y-34
        sh=Image.new('RGBA',(W,H)); sh.paste((8,3,4,190),(px+5,py+7),q.split()[3]); wl.alpha_composite(sh.filter(ImageFilter.GaussianBlur(3))); wl.alpha_composite(q,(px,py))
    room=finish2(light(wl)); c=np.asarray(ct.convert('RGBA'),float); cr=c[CT-2:,:,:3]; xx=np.arange(W)[None,:,None]; k=.62+.5*np.exp(-((xx-740)/330.)**2); cnt=finish2(np.clip(cr*k,0,255),64)
    th=shoot([v[2] for v in T.values()],(100,90)); from kestrel import bake; x=0; at=Image.new('RGBA',(sum(v[0]+1 for v in T.values()),90)); idx={}
    for (n,(w,h,_)),im in zip(T.items(),th): at.paste(bake(im.crop((0,0,w*3,h*3)),w,h,False),(x,0)); idx[n]=[x,0,w,h]; x+=w+1
    return room,cnt,at,idx
if __name__=='__main__':
    import json; g=Image.open('assets/guns2.png').convert('RGBA'); a,b,c,i=make(g); a.save('assets/kes_room.png'); b.save('assets/kes_counter.png'); c.quantize(64,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save('assets/kes_things.png'); json.dump(i,open('assets/kes_things.json','w'))
    import os; print({f:os.path.getsize('assets/'+f)//1024 for f in('kes_room.png','kes_counter.png','kes_things.png')})
