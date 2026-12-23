# The one-sheet, painted in code: 3-D boxes in perspective, then every inch gone over with a brush.
import os,pathlib,sys; HERE=pathlib.Path(__file__).resolve().parent; K=os.environ.get('KIT',str(HERE/'out'))+'/'; os.makedirs(K,exist_ok=True); sys.path.insert(0,str(HERE.parents[1]/'test'))
import math,random,numpy as np,cv2,cairocffi as C,sys
W,H=1200,1800; random.seed(65); rng=np.random.default_rng(65)
HY,F,CH=800,900,.95   # horizon, lens, eye height
S=C.ImageSurface(C.FORMAT_ARGB32,W,H); c=C.Context(S); GS=C.ImageSurface(C.FORMAT_ARGB32,W,H); g=C.Context(GS)
def h(s,a=1): s=s.lstrip('#'); return tuple(int(s[i:i+2],16)/255 for i in (0,2,4))+(a,)
def mix(a,b,t): return tuple(a[i]+(b[i]-a[i])*t for i in range(3))+(1,)
def lin(x0,y0,x1,y1,*st):
    p=C.LinearGradient(x0,y0,x1,y1)
    for t,k in st: p.add_color_stop_rgba(t,*(h(k) if isinstance(k,str) else k))
    return p
def rad(x,y,r,*st):
    p=C.RadialGradient(x,y,0,x,y,r)
    for t,k in st: p.add_color_stop_rgba(t,*(h(k) if isinstance(k,str) else k))
    return p
def src(k,q=None):
    q=q or c
    if isinstance(k,str): q.set_source_rgba(*h(k))
    elif isinstance(k,tuple): q.set_source_rgba(*k)
    else: q.set_source(k)
def poly(P,k,q=None,close=True):
    q=q or c; q.move_to(*P[0]); [q.line_to(*p) for p in P[1:]]; q.close_path(); src(k,q); q.fill()
def line(P,k,w,q=None,cap=C.LINE_CAP_ROUND):
    q=q or c; q.set_line_width(w); q.set_line_cap(cap); q.set_line_join(C.LINE_JOIN_ROUND); q.move_to(*P[0]); [q.line_to(*p) for p in P[1:]]; src(k,q); q.stroke()
def curve(P,k,w,q=None):   # smooth through points
    q=q or c; q.set_line_width(w); q.set_line_cap(C.LINE_CAP_ROUND); q.move_to(*P[0])
    for i in range(len(P)-1):
        p0=P[max(0,i-1)];p1=P[i];p2=P[i+1];p3=P[min(len(P)-1,i+2)]; q.curve_to(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,*p2)
    src(k,q); q.stroke()
def blobp(P,k,q=None):
    q=q or c; n=len(P); q.move_to(*P[0])
    for i in range(n):
        p0=P[i-1];p1=P[i];p2=P[(i+1)%n];p3=P[(i+2)%n]; q.curve_to(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,*p2)
    src(k,q); q.fill()
def ell(x,y,a,b,k,r=0,q=None):
    q=q or c; q.save(); q.translate(x,y); q.rotate(r); q.scale(max(a,.1),max(b,.1)); q.arc(0,0,1,0,7); q.restore(); src(k,q); q.fill()
def pr(X,Y,Z): return (600+X*F/Z,HY-(Y-CH)*F/Z)
# ── sky ──
c.rectangle(0,0,W,H); src(lin(0,0,0,HY,(0,'#070b22'),(.35,'#1b1a4a'),(.62,'#5a2a6e'),(.82,'#c2476a'),(1,'#ffa24a'))); c.fill()
c.rectangle(0,0,W,H); src(rad(600,520,620,(0,h('#ffc46a',.95)),(.3,h('#ff7a4a',.6)),(.65,h('#b03a7a',.25)),(1,h('#301a5a',0)))); c.fill()
def field(sc,seed,ax=1):
    r=np.random.default_rng(seed); o=np.zeros((H,W),np.float32); a=1
    for k in range(5): n=r.random((max(2,int(H/sc)),max(2,int(W/sc/ax))),np.float32); o+=a*cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC); a*=.5; sc/=2
    return (o-o.min())/(o.max()-o.min())
A=np.frombuffer(S.get_data(),np.uint8).reshape(H,W,4)
cl=np.clip((field(260,3,2.2)-.45)*2.4,0,1)[...,None]*np.clip(1-np.abs(np.arange(H)-330)/420,0,1)[:,None,None]
B=A[...,:3].astype(np.float32); dark=np.array([74,34,40],np.float32); B=B*(1-cl*.62)+dark*cl*.62; edge=np.clip(cv2.GaussianBlur(cl[...,0],(0,0),6)-cv2.GaussianBlur(np.roll(cl[...,0],-14,0),(0,0),6),0,1)[...,None]; B+=edge*np.array([90,120,255],np.float32)*2.2; A[...,:3]=np.clip(B,0,255); S.mark_dirty()
# the mountain, and its cross
blobp([(-60,820),(60,742),(210,716),(360,668),(520,650),(640,640),(800,664),(960,708),(1120,742),(1280,820)],lin(0,640,0,820,(0,'#3a1e52'),(1,'#7a3458')))
# ── the City ── eleven metres tall, and hungry
def V(Z,dz=0): return lambda X,Y:pr(X*1.06-.5,Y,Z+dz)
v=V(13); K0,K1='#0d0b20','#241a40'
for sx in (-1,1):
    poly([v(sx*3.0,2),v(sx*3.55,2.2),v(sx*3.4,7.4),v(sx*2.7,7.6)],K0)            # shoulders
    line([v(sx*3.05,7.2),v(sx*3.5,8.6)],K0,12); ell(*v(sx*3.5,8.8),19,15,'#ffb02a'); ell(*v(sx*3.5,8.8),75,75,rad(*v(sx*3.5,8.8),75,(0,h('#ff9a1a',.95)),(1,h('#ff6a00',0))),q=g)
    poly([v(sx*3.2,4.9),v(sx*4.5,5.3),v(sx*4.45,6.9),v(sx*4.0,7.0),v(sx*3.3,6.3)],K0)   # mirrors like ears
body=[v(-2.9,1.6),v(-3.0,7.0),v(-2.5,9.9),v(2.5,9.9),v(3.0,7.0),v(2.9,1.6)]; poly(body,lin(0,120,0,740,(0,'#17122e'),(.5,'#2a1c44'),(1,'#120e22')))
poly([v(-2.35,9.4),v(2.35,9.4),v(2.75,7.0),v(-2.75,7.0)],lin(400,180,800,380,(0,'#2a1430'),(.45,'#8a2f3c'),(.55,'#e8703a'),(.62,'#5a2440'),(1,'#1a1030')))      # windshield, on fire
line([v(0,9.4),v(0,7.0)],K0,9)
for sx in (-1,1): poly([v(sx*.1,9.5),v(sx*2.6,9.9),v(sx*2.75,8.7),v(sx*.2,7.9)],K0)   # the brow: it is not happy
poly([v(-2.1,6.6),v(2.1,6.6),v(1.7,3.0),v(-1.7,3.0)],'#0a0818')
for i in range(9): x=-1.75+i*.4375; poly([v(x*.98,6.4),v(x*.98+.24,6.4),v(x*.82+.2,3.2),v(x*.82,3.2)],lin(0,v(0,6.4)[1],0,v(0,3.2)[1],(0,'#8a4a5a'),(.2,'#4a2a50'),(1,'#1a1230')))
for sx in (-1,1):
    x,y=v(sx*2.02,5.6); ell(x,y,47,40,'#0a0818'); ell(x,y,38,31,rad(x,y,40,(0,'#ffffff'),(.4,'#fff8c0'),(.8,'#ffe04a'),(1,'#d88a1a'))); ell(x,y,200,200,rad(x,y,200,(0,h('#fff2a0',1)),(.2,h('#ffd84a',.55)),(1,h('#ff9a2a',0))),q=g)
    poly([(x-54,y-(6 if sx>0 else 48)),(x+54,y-(48 if sx>0 else 6)),(x+50,y-56),(x-50,y-56)],K0)
    # the beams come down on the street
    poly([(x-26,y),(x+26,y),(560+sx*760,1300),(560+sx*230,1300)],lin(x,y,600+sx*480,1250,(0,h('#ffe88a',.42)),(.6,h('#ffb05a',.12)),(1,h('#ff9a4a',0))),q=g)
T0=V(11.4)   # the jaws
for sx in (-1,1):
    P=[T0(0,.15),T0(sx*4.7,-.05),T0(sx*4.9,2.0),T0(sx*4.2,3.3),T0(0,2.5)]; poly(P,lin(*T0(0,1),*T0(sx*4.6,1.4),(0,'#4a3a5e'),(.5,'#7a4a62'),(1,'#d8784a')))
    for i in range(1,6): t=i/6; line([T0(sx*4.7*t,-.05*t+.1),T0(sx*4.3*t,2.5+.8*t)],h('#160f28',.75),4)
    line([T0(0,2.5),T0(sx*4.2,3.3),T0(sx*4.9,2.0)],'#ffb06a',5)
n=17
for i in range(n): x=-4.6+9.2*i/(n-1); y=.35 if 0<i<n-1 else .2; poly([T0(x-.25,y+.32),T0(x+.25,y+.32),T0(x+.04,y-.55)],lin(0,T0(0,y+.3)[1],0,T0(0,y-.5)[1],(0,'#9a8aa8'),(1,'#fff0dc')))
line([v(-2.95,4),v(-3.0,7.0),v(-2.5,9.9),v(2.5,9.9),v(3.0,7.0),v(2.95,4)],'#ff9a5a',5); line([v(-3.4,7.4),v(-3.5,3)],'#ff7a4a',4); line([v(3.4,7.4),v(3.5,3)],'#ff7a4a',4)
# steam off its shoulders
for i in range(46): t=rng.random(); sx=rng.choice([-1,1]); x,y=v(sx*(3.2+t*3+rng.random()),6.5+t*4); ell(x,y,30+60*t,18+36*t,h('#c86a7a',.05))
# ── both sides of the street ──
def house(sx,z0,z1,i):
    X=6.6*sx; r=random.Random(i*7+(sx>0)*3); ht=r.choice([9.6,10.2,9.9]); q=lambda z,y,x=X:pr(x,y,z); far=min(1,z0/40); base=r.choice(['#7a3230','#8a4034','#6a3a44','#94503a','#5a3448']); dk='#1c1230'
    col=mix(mix(h(base),h(dk),.42),h('#b8506a'),far*.55); P=[q(z0,-.1),q(z1,-.1),q(z1,ht),q(z0,ht)]; poly(P,lin(*q(z0,3),*q(z1,3),(0,mix(col,h('#0c0a20'),.38)),(1,mix(col,h('#ff9a5a'),.3))))
    for k in range(26): y=ht*k/26; line([q(z0,y),q(z1,y)],h('#0c0818',.10),1.5)
    w=z1-z0
    def rec(a,b,y0,y1,k,x=X): poly([q(z0+w*a,y0,x),q(z0+w*b,y0,x),q(z0+w*b,y1,x),q(z0+w*a,y1,x)],k)
    for fl in range(3):
        for a in (.12,.42,.72):
            y0=1.15+fl*3.1; lit=r.random()<.55; rec(a-.015,a+.165,y0-.12,y0+1.95,'#1a1028'); k=r.choice(['#ffd27a','#ffb84a','#ffe6a0']) if lit else '#2a2450'; rec(a,a+.15,y0,y0+1.8,k); rec(a+.068,a+.08,y0,y0+1.8,'#1a1028'); rec(a,a+.15,y0+.95,y0+1.02,'#1a1028'); rec(a-.03,a+.18,y0-.26,y0-.08,'#e4e6ff')
            if lit: x,y=q(z0+w*(a+.07),y0+.9); R=340/z0*1.6; ell(x,y,R,R,rad(x,y,R,(0,h('#ffb84a',.5)),(1,h('#ff8a2a',0))),q=g)
    rec(-.01,1.01,ht-.1,ht+.55,mix(col,h('#0c0a20'),.5)); rec(-.01,1.01,ht+.45,ht+.95,'#ccd2fa',X*.98)
    # balcony and the famous stairs
    xo=X-1.25*sx; poly([q(z0+w*.05,3.7),q(z0+w*.95,3.7),q(z0+w*.95,3.7,xo),q(z0+w*.05,3.7,xo)],'#1a1230'); rec(.05,.95,3.7,3.95,'#dfe4ff',xo)
    for k in range(13): zz=z0+w*(.05+.9*k/12); line([q(zz,3.9,xo),q(zz,4.7,xo)],'#120c20',max(1.2,16/zz))
    line([q(z0+w*.05,4.72,xo),q(z0+w*.95,4.72,xo)],'#120c20',max(1.5,26/z0))
    st=[]; nst=13
    for k in range(nst+1): t=k/nst; st.append((z0+w*(.5+.42*math.sin(t*1.45)),3.8*(1-t),xo-sx*(.25+1.0*t*t)))
    for k in range(nst): a,b=st[k],st[k+1]; poly([q(*a[:2],a[2]),q(a[0],a[1],a[2]-.75*sx),q(b[0],a[1],b[2]-.75*sx),q(b[0],a[1],b[2])],'#e6eaff'); poly([q(a[0],a[1]-.09,a[2]-.75*sx),q(b[0],a[1]-.09,b[2]-.75*sx),q(b[0],b[1],b[2]-.75*sx),q(a[0],b[1],a[2]-.75*sx)],'#241838')
    for o in (0,-.75*sx): curve([q(a[0],a[1]+.95,a[2]+o) for a in st],'#120c20',max(1.6,34/z0))
Zs=[4.4,8.2,12.2,16.6,21.5,27,33.5,41,50]
for i in range(len(Zs)-2,-1,-1):
    for sx in (-1,1): house(sx,Zs[i],Zs[i+1]-.1,i)
# ── the street ──
def gy(z): return pr(0,0,z)[1]
c.rectangle(0,gy(60),W,H); src(lin(0,gy(60),0,1500,(0,'#ff9a5a'),(.06,'#c8587a'),(.2,'#6a4a9a'),(.5,'#4654a0'),(1,'#141a44'))); c.fill()
for sx in (-1,1):   # banks of snow
    P=[pr(sx*4.1,0,z) for z in (1.4,2,3,5,8,14,30)]+[pr(sx*5.2,1.0+.25*math.sin(z*2),z) for z in (30,14,8,5,3,2,1.4)]+[pr(sx*9,.9,1.4)]; blobp(P,lin(600+sx*150,900,600+sx*700,1300,(0,'#ffb88a'),(.3,'#a68ad8'),(1,'#39408c')))
for sx in (-1,1):
    for o in (.55,.95): curve([pr(sx*o+.05*math.sin(z),0,z) for z in (1.7,2.5,4,7,12,25)],h('#20286a',.55),7); 
for i in range(260):
    z=1.5+rng.random()**2*18; x=(rng.random()-.5)*8; px,py=pr(x,0,z); L=60/z*2; line([(px-L,py),(px+L,py-rng.random()*3)],h(random.choice(['#8a9af0','#ffb48a','#c8b0f0','#2c3480']),.28),max(1,16/z))
# lamp posts
for sx,z in ((-1,9.5),(1,14),(-1,20)):
    a,b=pr(sx*4.6,0,z),pr(sx*4.6,7.4,z); line([a,b],'#120c20',60/z); e=pr(sx*3.2,7.7,z); curve([b,pr(sx*4.2,7.8,z),e],'#120c20',44/z); ell(*e,90/z,50/z,'#e8fff0'); R=1500/z; ell(*e,R,R,rad(*e,R,(0,h('#d8ffe8',.8)),(.3,h('#a8ffd8',.25)),(1,h('#80ffd0',0))),q=g)
# ── the hero ── Le Rouge, three-quarter, coming at you
yaw=math.radians(-24); tx,tz=.18,3.55
def m(x,y,z): return pr(tx+x*math.cos(yaw)+z*math.sin(yaw)*-1,y,tz+x*math.sin(yaw)+z*math.cos(yaw))
def quad(a,b,d,e,k): poly([m(*a),m(*b),m(*d),m(*e)],k)
def gq(a,b,k0,k1): return lin(*m(*a),*m(*b),(0,k0),(1,k1))
x0,y0=m(0,0,.8); ell(x0,y0+8,520,70,h('#0a0c2c',.65))
R0,R1,R2,R3='#ff5a36','#d42a24','#8a1626','#3e0c22'; side=1   # visible flank: local +x or -x
vis=1 if m(1,1,1)[0]-m(1,1,0)[0]>0 else -1
def wheel(x,z,r=.40):
    P=[m(x,r+r*math.sin(a)*1,z+r*math.cos(a)) for a in np.linspace(0,6.283,40)]; Q=[(p[0]-vis*34,p[1]) for p in P]; poly(Q,'#07060f'); poly(P,'#12101e'); P2=[m(x,r+.6*r*math.sin(a),z+.6*r*math.cos(a)) for a in np.linspace(0,6.283,30)]; poly(P2,gq((x,r*1.6,z),(x,.1,z),'#e8b0a0','#4a3a5a')); P3=[m(x,r+.28*r*math.sin(a),z+.28*r*math.cos(a)) for a in np.linspace(0,6.283,20)]; poly(P3,'#f0e8f0'); line(P[2:16],'#8a90d8',4)
s=vis
wheel(s*.98,3.75)
# box
quad((s*.98,.55,2.75),(s*.98,.55,4.6),(s*.98,1.28,4.6),(s*.98,1.28,2.75),gq((s*.98,1.28,3),(s*.98,.55,3),R1,R3)); quad((s*.98,1.28,2.75),(s*.98,1.28,4.6),(-s*.98,1.28,4.6),(-s*.98,1.28,2.75),'#dfe6ff')
line([m(s*.98,1.28,2.75),m(s*.98,1.28,4.6)],'#ffb08a',6)
# cab
quad((s*.92,.55,1.3),(s*.92,.55,2.75),(s*.92,1.4,2.75),(s*.92,1.4,1.3),gq((s*.92,1.4,2),(s*.92,.55,2),R1,R3))
quad((s*.9,1.4,1.32),(s*.9,1.4,2.72),(s*.8,2.06,2.6),(s*.8,2.06,1.75),R2); quad((s*.905,1.46,1.55),(s*.905,1.46,2.55),(s*.82,1.98,2.47),(s*.82,1.98,1.86),gq((s*.9,1.98,1.6),(s*.9,1.46,2.5),'#ffd88a','#4a5ab8'))
quad((-.9,1.4,1.3),(.9,1.4,1.3),(.8,2.06,1.72),(-.8,2.06,1.72),R2); quad((-.8,1.46,1.33),(.8,1.46,1.33),(.72,1.99,1.68),(-.72,1.99,1.68),gq((-s*.8,2,1.5),(s*.8,1.46,1.4),'#1c2a6a','#e8906a'))
# somebody at the wheel: Thérèse, with the thermos
hx,hy=m(-s*.30,1.71,1.5); FT=(hx,hy,46,50); blobp([(hx-31,hy-8),(hx-34,hy+22),(hx-24,hy+36),(hx+26,hy+36),(hx+35,hy+20),(hx+31,hy-8),(hx,hy-30)],'#4a2420'); ell(hx,hy+44,44,24,'#5a2a6a'); ell(hx,hy,21,25,lin(hx-20,hy,hx+20,hy,(0,'#8a4a4a'),(1,'#ffc8a0'))); blobp([(hx-25,hy-2),(hx-22,hy-26),(hx,hy-35),(hx+23,hy-25),(hx+25,hy),(hx+18,hy-13),(hx,hy-18),(hx-17,hy-12)],'#4a2420'); ell(hx+7,hy-2,3,2.6,'#1a0c14'); ell(hx-8,hy-2,3,2.6,'#1a0c14'); line([(hx-4,hy+12),(hx+8,hy+11)],'#7a1c28',3)
line([m(-.8,1.8,1.55),m(-.25,1.47,1.35)],h('#ffffff',.35),6)
quad((-.82,2.06,1.7),(.82,2.06,1.7),(.8,2.12,2.65),(-.8,2.12,2.65),R1); poly([m(-.84,2.07,1.68),m(.84,2.07,1.68),m(.8,2.26,1.9),m(.76,2.28,2.5),m(-.76,2.28,2.5),m(-.8,2.24,1.9)],lin(0,m(0,2.3,2)[1],0,m(0,2.06,1.7)[1],(0,'#ffffff'),(1,'#9aa6ec')))
line([m(s*.92,1.4,1.3),m(s*.92,1.4,2.75)],'#ffa07a',5); line([m(s*.93,.95,1.35),m(s*.93,.95,2.75)],'#f4d8c0',7); line([m(s*.93,1.2,2.45),m(s*.93,1.2,2.62)],'#f4f0f4',8)
# running board
quad((s*1.18,.42,1.25),(s*1.18,.42,2.85),(s*.9,.46,2.85),(s*.9,.46,1.25),'#9aa0d0'); quad((s*1.18,.34,1.25),(s*1.18,.34,2.85),(s*1.18,.42,2.85),(s*1.18,.42,1.25),'#2a2448')
# hood, fenders
wheel(s*1.0,.55)
P=[(s*1.0,.55,-.02),(s*1.0,1.02,-.02),(s*1.0,1.12,.35),(s*1.0,1.10,1.0),(s*1.0,.9,1.3),(s*1.0,.55,1.3),(s*1.0,.55,1.02)]+[(s*1.0,.40+.47*math.sin(a),.55+.47*math.cos(a)) for a in np.linspace(.35,math.pi-.35,14)]; poly([m(*p) for p in P],gq((s,1.12,.5),(s,.5,.5),R0,R3))
quad((-1,1.02,-.02),(1,1.02,-.02),(1,1.12,.35),(-1,1.12,.35),R1); quad((-.98,1.12,.35),(.98,1.12,.35),(.94,1.10,1.3),(-.94,1.10,1.3),R2)
poly([m(-.72,1.10,0),m(-.70,1.34,.12),m(-.74,1.42,1.3),m(.74,1.42,1.3),m(.70,1.34,.12),m(.72,1.10,0)],lin(*m(-s*.7,1.4,.6),*m(s*.7,1.3,.6),(0,R2),(.35,R1),(.7,'#ff7a4a'),(1,'#ffc08a'))); quad((s*.71,1.08,.02),(s*.75,1.12,1.3),(s*.74,1.42,1.3),(s*.70,1.34,.12),R2)
poly([m(-.6,1.37,.25),m(-.5,1.43,.9),m(.2,1.46,1.0),m(.45,1.42,.5),m(.1,1.38,.2)],h('#eef2ff',.92))   # snow on the hood
# face
quad((-1,.5,-.03),(1,.5,-.03),(1,1.03,-.03),(-1,1.03,-.03),gq((-s,1,0),(s,.5,0),R2,R0)); poly([m(-.7,1.02,-.04),m(-.68,1.33,.08),m(.68,1.33,.08),m(.7,1.02,-.04)],gq((-s*.7,1.3,0),(s*.7,1.1,0),R2,R0))
quad((-.62,.62,-.05),(.62,.62,-.05),(.62,1.0,-.05),(-.62,1.0,-.05),'#160a18')
for i in range(5): y=.66+i*.075; line([m(-.6,y,-.06),m(.6,y,-.06)],gq((-.6,y,0),(.6,y,0),'#8a8ab8','#fff4e8'),9)
for sx in (-1,1):
    X,Y=m(sx*.8,.84,-.08); r=52; ell(X,Y,r+9,r+11,'#e8e4f4'); ell(X,Y,r+3,r+5,'#3a2a48'); ell(X,Y,r,r+2,rad(X,Y,r,(0,'#ffffff'),(.5,'#fffbe0'),(1,'#ffd86a'))); ell(X,Y,300,300,rad(X,Y,300,(0,h('#fffbe0',1)),(.16,h('#ffe89a',.6)),(1,h('#ffb84a',0))),q=g)
    for a in range(0,360,45): L=230 if a%90==0 else 110; line([(X,Y),(X+L*math.cos(math.radians(a)),Y+L*math.sin(math.radians(a)))],h('#fff8d8',.30),5,q=g)
quad((-1.06,.40,-.14),(1.06,.40,-.14),(1.06,.58,-.14),(-1.06,.58,-.14),gq((0,.58,0),(0,.40,0),'#f8f4ff','#5a5480'))
# plate
quad((-.17,.42,-.16),(.17,.42,-.16),(.17,.57,-.16),(-.17,.57,-.16),'#f4f0e0'); xx,yy=m(0,.47,-.16); c.select_font_face('Bordeeos',C.FONT_SLANT_NORMAL,C.FONT_WEIGHT_BOLD); c.set_font_size(30); src('#1a2a7a'); c.move_to(xx-37,yy+6); c.show_text('1965')
# arms and blade
for sx in (-1,1): line([m(sx*.55,.45,-.1),m(sx*.75,.35,-.75)],'#1a1428',22); line([m(sx*.55,.47,-.1),m(sx*.75,.37,-.75)],'#e8b03a',9)
prof=[(-.86,.02),(-.76,.14),(-.72,.3),(-.75,.46),(-.84,.60),(-.98,.70)]; cols=['#8a5a10','#c8860e','#f0a816','#ffc62a','#ffe060','#fff0a0']
BW=1.42
for i in range(5):
    (z0,a),(z1,b)=prof[i],prof[i+1]; quad((-BW,a,z0),(BW,a,z0),(BW,b,z1),(-BW,b,z1),gq((-s*BW,a,z0),(s*BW,a,z0),mix(h(cols[i]),h('#3a1a3a'),.45),cols[i]))
for i in range(7): xk=-BW+.12+i*(2*BW-.24)/6; curve([m(xk,p[1],p[0]) for p in prof],h('#6a3a10',.5),7)
line([m(-BW,.71,-.98),m(BW,.71,-.98)],'#fffbe0',9); quad((-BW,-.02,-.88),(BW,-.02,-.88),(BW,.07,-.84),(-BW,.07,-.84),gq((-BW,0,-.9),(BW,0,-.9),'#6a6a90','#f0f4ff'))
for sx in (-1,1): a,b=m(sx*BW,.68,-.95),m(sx*BW,1.12,-.95); line([a,b],'#2a1a2a',7); poly([(b[0],b[1]),(b[0]+40,b[1]+10),(b[0],b[1]+26)],'#ff7a1a')
# ── people ──
def limb(P,w,k0,k1,rim='#ffb080'):
    curve(P,k0,w); curve([(p[0]+vis*w*.16,p[1]-w*.05) for p in P],k1,w*.55); curve([(p[0]+vis*w*.40,p[1]-w*.05) for p in P],rim,max(2,w*.11))
# Gérard, on the running board, the shovel up
fx,fy=m(s*1.02,.44,2.0); u=205; FC=[]
def p_(a,b): return (fx+a*u,fy-b*u)
HA=p_(.30,1.98); HB=p_(-.40,1.10)
limb([p_(-.16,.02),p_(-.15,.40),p_(-.08,.82)],50,'#1a1c40','#2e3470'); limb([p_(.24,.02),p_(.20,.42),p_(.06,.82)],52,'#1a1c40','#38408a')
for a in (-.17,.27): blobp([p_(a-.12,-.02),p_(a-.10,.16),p_(a+.08,.18),p_(a+.22,.06),p_(a+.24,-.03)],'#1a1020')
blobp([p_(-.27,.74),p_(-.31,1.10),p_(-.27,1.42),p_(-.08,1.52),p_(.14,1.52),p_(.30,1.40),p_(.29,1.06),p_(.25,.74)],lin(*p_(-.3,1),*p_(.3,1),(0,'#5a1424'),(.55,'#c8342a'),(1,'#ff8a4a')))
for i in range(4): y=.84+i*.18; line([p_(-.29,y),p_(.28,y)],h('#1a0c1c',.55),11)
for i in range(4): x=-.2+i*.14; line([p_(x,.76),p_(x*1.05,1.46)],h('#1a0c1c',.42),9)
line([p_(.0,.76),p_(.02,1.48)],'#f4d8a0',4)
# scarf in the wind
blobp([p_(-.14,1.48),p_(-.30,1.52),p_(-.62,1.66),p_(-.98,1.60),p_(-1.18,1.72),p_(-1.10,1.52),p_(-.92,1.44),p_(-.60,1.50),p_(-.30,1.40)],lin(*p_(-1.1,1.6),*p_(0,1.5),(0,'#2a5ac8'),(1,'#7ab0ff'))); blobp([p_(-.16,1.44),p_(-.16,1.58),p_(.18,1.60),p_(.20,1.46),p_(.02,1.40)],'#4a86e8')
# shovel: from the lower hand to the sky
sh=[p_(-.58,.88),p_(.58,2.32)]; line(sh,'#5a3418',17); line([(a+4,b-3) for a,b in sh],'#ffc88a',6)
ang=math.atan2(sh[1][1]-sh[0][1],sh[1][0]-sh[0][0]); c.save(); c.translate(*sh[1]); c.rotate(ang); poly([(-8,-46),(96,-60),(118,-44),(118,44),(96,60),(-8,46)],lin(0,-60,0,60,(0,'#ffffff'),(.4,'#b8c4f0'),(1,'#4a4a88'))); [line([(6,y),(104,y*1.15)],h('#3a3a70',.4),4) for y in (-22,0,22)]; line([(-6,-46),(96,-59),(117,-44)],'#ffffff',6); c.restore(); X,Y=p_(.86,2.66); ell(X,Y,150,150,rad(X,Y,150,(0,h('#ffffff',.9)),(.15,h('#fff0c0',.5)),(1,h('#ffc060',0))),q=g); [line([(X-L*math.cos(a),Y-L*math.sin(a)),(X+L*math.cos(a),Y+L*math.sin(a))],h('#ffffff',.6),5,q=g) for a,L in ((0,120),(1.57,120),(.78,55),(2.36,55))]
limb([p_(-.24,1.38),p_(-.46,1.20),HB],42,'#5a1424','#a82a2a'); limb([p_(.22,1.40),p_(.46,1.60),HA],44,'#8a1c26','#e8503a')
for q0 in (HA,HB): ell(*q0,25,23,lin(q0[0]-20,0,q0[0]+20,0,(0,'#4a2c14'),(1,'#e8a04a')))
# head
x,y=p_(.03,1.78); FC.append((x,y-12,62,78)); blobp([(x-32,y-18),(x-34,y+14),(x-18,y+40),(x+8,y+44),(x+30,y+28),(x+36,y-2),(x+30,y-22)],lin(x-34,y,x+36,y,(0,'#7a3a40'),(.5,'#d88a68'),(1,'#ffdcb0')))
poly([(x+14,y-4),(x+30,y+12),(x+12,y+13)],'#ffcaa0'); ell(x+18,y-7,4.4,4,'#160a14'); ell(x-7,y-7,4.4,4,'#160a14'); line([(x-17,y-17),(x-1,y-13)],'#2a1410',6); line([(x+10,y-13),(x+27,y-18)],'#2a1410',6)
blobp([(x-20,y+24),(x-8,y+14),(x+10,y+16),(x+28,y+13),(x+33,y+24),(x+18,y+25),(x+6,y+23),(x-8,y+27)],'#2a1410')
blobp([(x-39,y-14),(x-37,y-44),(x-16,y-66),(x+14,y-68),(x+36,y-46),(x+40,y-16),(x+2,y-24)],lin(x-38,y,x+38,y,(0,'#141c58'),(.6,'#2f4fc0'),(1,'#9ac0ff'))); blobp([(x-42,y-10),(x-40,y-28),(x,y-36),(x+41,y-30),(x+43,y-12),(x,y-19)],'#e8ecff'); ell(x-6,y-76,19,18,'#f4f6ff')
# Louise on the roof, a pot on her head, showing the way
fx,fy=m(s*.12,2.26,2.1); u=160
limb([p_(-.02,.12),p_(.22,.20),p_(.32,-.12)],38,'#7a1c5a','#e0508a'); limb([p_(-.10,.10),p_(-.02,.22),p_(.08,-.14)],36,'#5a1448','#b83a7a')
for a,b in ((.37,-.18),(.13,-.20)): ell(*p_(a,b),23,15,'#1a1028')
blobp([p_(-.24,.02),p_(-.25,.36),p_(-.12,.62),p_(.10,.62),p_(.20,.36),p_(.16,.02)],lin(*p_(-.25,.3),*p_(.2,.3),(0,'#7a1c5a'),(.6,'#e8508a'),(1,'#ffb0c0'))); limb([p_(-.16,.52),p_(-.30,.34),p_(-.22,.14)],30,'#7a1c5a','#c03a78'); limb([p_(.10,.54),p_(.34,.66),p_(.60,.78)],30,'#a82a68','#f06a9a'); ell(*p_(.66,.80),14,12,'#ffd23f')
x,y=p_(-.01,.82); FC.append((x,y-6,50,56)); ell(x,y,27,28,lin(x-26,y,x+26,y,(0,'#a0545a'),(1,'#ffdcb8'))); ell(x+13,y-1,3.6,4,'#160a14'); ell(x-5,y-1,3.6,4,'#160a14'); ell(x+6,y+13,8,6,'#7a1c28'); [curve([(x+o,y+4),(x+o*1.35,y+30),(x+o*1.2,y+46)],'#6a3018',12) for o in (-25,25)]
poly([(x-36,y-10),(x-33,y-46),(x+33,y-46),(x+36,y-10)],lin(x-36,y,x+36,y,(0,'#3a3a66'),(.6,'#a8b0dc'),(1,'#ffffff'))); ell(x,y-46,33,7,'#d8dcf8'); line([(x-36,y-28),(x-62,y-32)],'#1a1430',9); line([(x-37,y-11),(x+37,y-11)],'#f0f2ff',5)
# the cat, on the hood, unimpressed
x,y=m(s*.52,1.42,.55); FC.append((x+4,y-40,52,60)); blobp([(x-34,y+4),(x-30,y-28),(x-10,y-50),(x+14,y-44),(x+26,y-14),(x+28,y+6)],lin(x-34,y,x+28,y,(0,'#6a2c18'),(1,'#ffa84a'))); ell(x+10,y-60,20,17,'#f08a3a'); poly([(x-6,y-68),(x-3,y-88),(x+8,y-75)],'#e07a30'); poly([(x+13,y-75),(x+24,y-88),(x+27,y-67)],'#ffa850'); ell(x+4,y-60,3,3.6,'#fff8a0'); ell(x+17,y-60,3,3.6,'#fff8a0'); curve([(x-28,y),(x-56,y-6),(x-66,y-34),(x-54,y-50)],'#d06a28',11); [line([(x-24+i*13,y-20-6*math.sin(i)),(x-18+i*13,y-36)],h('#5a2210',.6),5) for i in range(3)]
# ── the snow off the blade ──
def spray(ox,oy,dx,n,seed,amp=1):
    r=np.random.default_rng(seed)
    for i in range(n):
        t=r.random()**.75; a=r.random(); X=ox+dx*(70+t*470*amp)*(0.7+a*.5); Y=oy-(math.sin(t*2.5)*330*amp)*(.35+a*.85)+t*t*120; R=(8+46*t*(1-a*.4)); k=random.choice(['#ffffff','#e4eaff','#b8c4ff','#ffd8c0','#9aa8f4']); ell(X,Y,R,R*.72,h(k,.20+.3*(1-t)),r.random()*3)
    for i in range(n//2): t=r.random(); a=r.random(); X=ox+dx*(40+t*620*amp)*(0.6+a*.6); Y=oy-(math.sin(t*2.6)*400*amp)*(.3+a)+t*t*100; ell(X,Y,2+6*r.random(),2+5*r.random(),h('#ffffff',.85))
L0,R_=m(-BW,.2,-.9),m(BW,.2,-.9)
if L0[0]>R_[0]: L0,R_=R_,L0
spray(L0[0]+50,L0[1]+20,-1,520,1,1.05); spray(R_[0]-50,R_[1]+20,1,420,2,.8)
for i in range(420): t=rng.random(); X=L0[0]+(R_[0]-L0[0])*t; Y=L0[1]+(R_[1]-L0[1])*t+62+rng.normal()*24; ell(X,Y,34+30*rng.random(),16+14*rng.random(),h(random.choice(['#ffffff','#dfe6ff','#aab6fa','#ffdcc4']),.34))
# ── cones, and the ones who own the street ──
def cone(x,y,k,r=0):
    c.save(); c.translate(x,y); c.rotate(r); c.scale(k,k); blobp([(-70,0),(-66,-18),(66,-18),(70,0),(0,12)],'#8a2c10'); P=lin(-46,0,46,0,(0,'#a8320e'),(.55,'#ff6a1a'),(1,'#ffc07a')); poly([(-44,-14),(-9,-168),(9,-168),(44,-14)],P); w=lin(-40,0,40,0,(0,'#8a8ab8'),(.6,'#ffffff'),(1,'#fff0d8')); poly([(-34,-58),(-25,-98),(25,-98),(34,-58)],w); poly([(-20,-120),(-15,-142),(15,-142),(20,-120)],w); c.restore()
cone(118,1262,1.0,-.10); cone(232,1322,.8,.06); cone(1060,1330,1.05,.12)
def turkey(x,y,k,f=1):
    c.save(); c.translate(x,y); c.scale(k*f,k)
    for i in range(13): a=-2.95+i*.205; line([(-12,-52),(-12+78*math.cos(a),-52+78*math.sin(a))],mix(h('#2a1420'),h('#8a4a2a'),i%2),15); ell(-12+84*math.cos(a),-52+84*math.sin(a),9,7,'#ffc88a',a)
    for q in (-6,12): line([(q,-14),(q+2,6)],'#c8604a',6); line([(q-4,8),(q+14,8)],'#c8604a',5)
    blobp([(-46,-46),(-34,-84),(6,-92),(38,-66),(36,-30),(8,-10),(-28,-16)],lin(-46,0,40,0,(0,'#1a0c18'),(.6,'#5a2c24'),(1,'#d8885a'))); curve([(28,-70),(44,-98),(46,-124)],'#8a9ad0',15); ell(50,-130,12,10,'#a8b8ec'); poly([(58,-134),(76,-128),(58,-124)],'#ffb84a'); curve([(58,-124),(60,-108),(56,-98)],'#e83a3a',7); ell(53,-132,2.6,2.6,'#100810'); c.restore()
turkey(905,1318,.92,-1); turkey(812,1352,.72,-1); turkey(985,1286,.6,-1)
# ── to canvas: brush ──
A=np.frombuffer(S.get_data(),np.uint8).reshape(H,W,4)[...,:3].copy(); I=A.astype(np.float32)
nz=field(9,8)[...,None]-.5; I=np.clip(I*(1+nz*.16),0,255)
G0=cv2.cvtColor(np.clip(I,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32); gx=cv2.GaussianBlur(cv2.Sobel(G0,cv2.CV_32F,1,0),(0,0),5); gyy=cv2.GaussianBlur(cv2.Sobel(G0,cv2.CV_32F,0,1),(0,0),5)
sw=(field(300,12)-.5)*3; th=np.arctan2(gx,-gyy)*1.0; mg=np.hypot(gx,gyy); weak=np.clip(1-mg/14,0,1); th=np.where(weak>.6,sw,th)
can=cv2.GaussianBlur(I,(0,0),16); hgt=np.zeros((H,W),np.float32)
for R,thr,op in ((15,0,1),(8,16,1),(4.5,13,1),(2.4,12,1)):
    ref=cv2.GaussianBlur(I,(0,0),R*.45); st=max(2,int(R*.85)); D=cv2.GaussianBlur(np.abs(ref-can).sum(2),(0,0),R*.6); ys,xs=np.mgrid[0:H:st,0:W:st]; P=np.stack([ys.ravel(),xs.ravel()],1); P=P+rng.integers(-st//2,st//2+1,P.shape); P[:,0]=np.clip(P[:,0],0,H-1); P[:,1]=np.clip(P[:,1],0,W-1); P=P[D[P[:,0],P[:,1]]>thr*3 if thr else np.ones(len(P),bool)]; rng.shuffle(P); L=np.zeros((H,W,3),np.uint8); cu=np.clip(can,0,255).astype(np.uint8); hu=hgt.astype(np.uint8) if R==15 else hu
    for yy,xx in P:
        a=th[yy,xx]+rng.normal()*.10; l=R*(2.2+rng.random()*1.8)*(1 if R>4 else .8); d=(math.cos(a)*l,math.sin(a)*l); k=ref[yy,xx]*(1+rng.normal()*.035)+rng.normal(size=3)*3; p1=(int(xx-d[0]),int(yy-d[1])); p2=(int(xx+d[0]),int(yy+d[1])); cv2.line(cu,p1,p2,tuple(float(q) for q in np.clip(k,0,255)),max(1,int(R*1.25)),cv2.LINE_AA); v0=int(90+rng.random()*150); cv2.line(hu,p1,p2,v0,max(1,int(R*1.25)),cv2.LINE_AA)
    can=cu.astype(np.float32)
FC.append(FT); FC+=[(905-46,1318-120,34,34),(812-36,1352-94,26,26)]
MK=np.zeros((H,W),np.float32)
for fx_,fy_,a_,b_ in FC: cv2.ellipse(MK,(int(fx_),int(fy_)),(int(a_*.8),int(b_*.8)),0,0,360,1,-1)
MK=cv2.GaussianBlur(MK,(0,0),9)[...,None]*.82; can=can*(1-MK)+cv2.GaussianBlur(I,(0,0),.7)*MK
det=I-cv2.GaussianBlur(I,(0,0),2.2); can+=det*.55     # the small brush goes back over the edges
br=cv2.GaussianBlur(hu.astype(np.float32),(0,0),1.0)+(field(3.5,20)*26); em=cv2.Sobel(br,cv2.CV_32F,1,1,ksize=3)*.16; can+=np.clip(em,-13,13)[...,None]
# light, added after the paint like an airbrush
GG=np.frombuffer(GS.get_data(),np.uint8).reshape(H,W,4)[...,:3].astype(np.float32); sm=cv2.resize(GG,(W//4,H//4),interpolation=cv2.INTER_AREA); gl=cv2.resize(cv2.GaussianBlur(sm,(0,0),5),(W,H))*.55+cv2.GaussianBlur(GG,(0,0),2)*.55; can=255-(255-np.clip(can,0,255))*(255-np.clip(gl*.8,0,255))/255
# weather
FS=C.ImageSurface(C.FORMAT_ARGB32,W,H); f=C.Context(FS)
for i in range(1500):
    z=rng.random(); r=.8+z**14*17+z*1.5; x,y=rng.random()*W,rng.random()*1400; a=.8 if r<4 else .30; dx=r*1.5
    ell(x,y,r*1.25,r,h('#ffffff',a),-.5,q=f)
FL=np.frombuffer(FS.get_data(),np.uint8).reshape(H,W,4).astype(np.float32); FL=cv2.GaussianBlur(FL,(0,0),1.1); can=can*(1-FL[...,3:]/255)+FL[...,:3]
# the bottom goes to night for the words
yy=np.arange(H,dtype=np.float32)[:,None,None]; t=np.clip((yy-1240)/190,0,1); t=t*t*(3-2*t); can=can*(1-t)+np.array([34,13,9],np.float32)*t; tt=np.clip((150-yy)/150,0,1)*.65; can*=1-tt
xx=np.arange(W,dtype=np.float32)[None,:,None]; vg=1-.30*np.clip(np.hypot((xx-600)/760,(yy-820)/1050)-.62,0,1)*1.8; can*=vg
# words
TS=C.ImageSurface(C.FORMAT_ARGB32,W,H); q=C.Context(TS)
def text(s,x,y,sz,k,font='Bordeeos',w=C.FONT_WEIGHT_BOLD,al=.5,sp=0,fit=None):
    q.select_font_face(font,C.FONT_SLANT_NORMAL,w); q.set_font_size(sz); W1=sum(q.text_extents(a)[4]+sp for a in s)-sp
    if fit and W1>fit: sz*=fit/W1; sp*=fit/W1; q.set_font_size(sz); W1=sum(q.text_extents(a)[4]+sp for a in s)-sp
    X=x-W1*al
    for a in s: q.move_to(X,y); q.text_path(a); X+=q.text_extents(a)[4]+sp
    if k is not None: src(k,q); q.fill()
    return sz
text('SOIXANTE-QUINZE HIVERS. UNE RUE. PAS DE VACANCES.',600,78,40,'#ffe9c4',sp=5,fit=1080)
def title(s,y,sz,fit):
    for dx,dy,k in ((0,16,'#12060c'),(0,12,'#2a0c10'),(0,8,'#4a1410'),(0,4,'#6a1c10')): s2=text(s,600+dx,y+dy,sz,k,'Inter Black',fit=fit)
    text(s,600,y,sz,None,'Inter Black',fit=fit); q.set_line_width(9); src('#12060c',q); q.set_line_join(C.LINE_JOIN_ROUND); q.stroke()
    top=y-s2*.74; text(s,600,y,sz,lin(0,top,0,y,(0,'#fff6d0'),(.30,'#ffc23a'),(.50,'#ff7a1a'),(.52,'#8a1c14'),(.62,'#e8481a'),(1,'#ffd060')),'Inter Black',fit=fit); text(s,600,y,sz,None,'Inter Black',fit=fit); q.set_line_width(2.5); src('#fff4d8',q); q.stroke(); return s2,top
s1,t1=title('LA GRANDE',1392,96,560); s2,t2=title('EMBORDÉE',1556,205,1090)
# snow sitting on the letters
text('EMBORDÉE',600,1556,205,None,'Inter Black',fit=1090); q.save(); q.clip_preserve(); q.new_path(); 
r=np.random.default_rng(4)
for x in range(40,1160,13): ell(x,t2+4+r.random()*7,13+r.random()*8,9+r.random()*8,'#f4f8ff',q=q)
q.restore(); q.new_path()
text('Une business de déneigement  ·  Montréal, 1965 – 2040',600,1610,33,'#ffd27a','Bordeeos',C.FONT_WEIGHT_NORMAL,sp=1.5)
cr=['LES PRODUCTIONS MAISON PERRON  PRÉSENTENT  UN HIVER DE  FRANCIS PERRON','AVEC  GÉRARD  ·  THÉRÈSE  ·  LOUISE  ·  MAX  ·  ROSE  ·  GAÉTANE  ·  TI-VERT DANS LE RÔLE DU VOISIN  ·  ET LA VILLE DANS SON PROPRE RÔLE','NEIGE  L\'HIVER    CÔNES  LA VILLE    CASCADES  LES DINDES    CAFÉ  THÉRÈSE    MUSIQUE  TROIS TOUNES DE PLUS QUE PRÉVU, DOUZE EN TOUT PIS TROIS EN RAPPEL']
for i,l in enumerate(cr): text(l,600,1672+i*32,30,'#b8a8b0','Bordeeos',C.FONT_WEIGHT_NORMAL,fit=1100)
text('AUCUNE DINDE N\'A ÉTÉ DÉRANGÉE PENDANT LE TOURNAGE',600,1766,17,'#8a7a88','Bordeeos',C.FONT_WEIGHT_NORMAL,sp=3)
TX=np.frombuffer(TS.get_data(),np.uint8).reshape(H,W,4).astype(np.float32); glw=cv2.GaussianBlur(TX,(0,0),18); can=can+glw[...,:3]*.22; can=can*(1-TX[...,3:]/255)+TX[...,:3]
gr=rng.normal(size=(H,W,1)).astype(np.float32)*4.2+(cv2.resize(rng.random((H//2,W//2),np.float32),(W,H))[...,None]-.5)*7; can=np.clip(can+gr,0,255).astype(np.uint8)
cv2.imwrite(K+'poster_full.png',can); cv2.imwrite(K+'poster.jpg',can,[1,82])
