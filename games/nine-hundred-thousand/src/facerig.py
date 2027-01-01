import math, random, io
import numpy as np
from PIL import Image, ImageFilter
CX=192
def h2r(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16) for i in (0,2,4))
def mix(a,b,t): a,b=h2r(a),h2r(b); return '#%02x%02x%02x'%tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
def P(d,fill='none',st=None,w=0,op=1,x=''): return f'<path d="{d}" fill="{fill}"'+(f' stroke="{st}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"' if st else '')+(f' opacity="{op}"' if op!=1 else '')+f' {x}/>'
def C(x,y,r,fill='none',st=None,w=0,op=1,ry=None): return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r}" ry="{ry or r}" fill="{fill}"'+(f' stroke="{st}" stroke-width="{w}"' if st else '')+(f' opacity="{op}"' if op!=1 else '')+'/>'
EXP={ # open, lower-lid up, brow raise, brow angle(+ = angry), iris, mouth
 'neutral':dict(o=1,l=0,b=0,a=0,i=1,m='flat'),
 'happy':dict(o=.78,l=.45,b=4,a=-2,i=1,m='smile'),
 'angry':dict(o=.8,l=.25,b=-6,a=9,i=.92,m='grit'),
 'sad':dict(o=.8,l=0,b=3,a=-9,i=1,m='frown'),
 'shock':dict(o=1.3,l=-.1,b=10,a=-2,i=.72,m='open'),
 'sly':dict(o=.66,l=.3,b=1,a=3,i=1,m='smirk')}
class Face:
    def __init__(s,**k):
        s.k=dict(skin='#e9b795',fw=73,jaw=52,chin=12,cy=290,turn=10,hair='#d8dcec',hs='#7a84a8',hh='#ffffff',eye='#5a8fd0',brow=None,lip='#b8646a',lash=1,eyeh=10.5,eyew=18,age=0,browW=4.2,nose=1,seed=1,bg=('#1a1440','#ff2e88'),rim=('#29e6ff','#ff4fb0'),lipW=21,male=0,neck=33); s.k.update(k)
        s.r=random.Random(s.k['seed']); sk=s.k['skin']; s.sh=mix(mix(sk,'#5a2a6a',.38),'#1a1030',.08); s.sh2=mix(sk,'#2a1446',.62); s.hl=mix(sk,'#fff4e0',.55); s.ol=mix(sk,'#1a0a20',.82); s.mid=CX+s.k['turn']
        s.back=[]; s.body=[]; s.face=[]; s.front=[]; s.top=[]; s.glow=[]; s.hairshadow=[]; s.underhair=[]; s.bb=[]; s.gb=[]; s.k['eyeh']*=1.1; s.k['eyew']+=1
    def head(s):
        k=s.k; fw,j,ch,cy=k['fw'],k['jaw'],k['chin'],k['cy']; L,R=CX-fw,CX+fw-3; hx=CX+k['turn']*.8
        return f'M{CX} 74 C{CX-fw*.75:.1f} 74 {L} 108 {L} 168 C{L} 198 {CX-j-9} 224 {CX-j} 246 C{CX-j+9} 270 {hx-ch-9:.1f} {cy-3} {hx-ch:.1f} {cy} C{hx-5:.1f} {cy+4} {hx+5:.1f} {cy+4} {hx+ch:.1f} {cy} C{hx+ch+7:.1f} {cy-4} {CX+j-1} 268 {CX+j+5} 242 C{R-5} 226 {R-1} 196 {R} 168 C{R} 108 {CX+fw*.75:.1f} 74 {CX} 74 Z'
    # ---- hair: tapered locks along a quadratic spine
    def lock(s,x0,y0,x1,y1,x2,y2,w,to=None,c=None,shade=None,hi=True,taper=1.0):
        k=s.k; base=c or k['hair']; sh=mix(base,k['hs'],.55) if c is None else mix(base,'#0a0618',.45); hh=k['hh'] if c is None else mix(base,'#ffffff',.55); L=[];R=[]; n=14
        for i in range(n+1):
            t=i/n; x=(1-t)**2*x0+2*t*(1-t)*x1+t*t*x2; y=(1-t)**2*y0+2*t*(1-t)*y1+t*t*y2; dx=2*(1-t)*(x1-x0)+2*t*(x2-x1); dy=2*(1-t)*(y1-y0)+2*t*(y2-y1); m=math.hypot(dx,dy) or 1
            ww=w*(.72+.5*math.sin(min(1,t*1.5)*math.pi/2))*(1-t**(2.2*taper))*.62; L.append((x-dy/m*ww,y+dx/m*ww)); R.append((x+dy/m*ww,y-dx/m*ww))
        pts=L+R[::-1]; d='M'+' L'.join(f'{a:.1f} {b:.1f}' for a,b in pts)+'Z'
        out=P(d,shade or base,mix(k['hs'] if c is None else base,'#05020c',.55),1.6)
        half=[((a[0]*.45+b[0]*.55),(a[1]*.45+b[1]*.55)) for a,b in zip(L,R)]; out+=P('M'+' L'.join(f'{a:.1f} {b:.1f}' for a,b in (half+R[::-1]))+'Z',sh,op=.62)
        if hi:
            a,b=int(n*.22),int(n*.5); q=[(L[i][0]*.78+R[i][0]*.22,L[i][1]*.78+R[i][1]*.22) for i in range(a,b+1)]; out+=P('M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in q),st=hh,w=max(1.5,w*.14),op=.85)
        (to if to is not None else s.front).append(out); return d
    def cap(s,d,to=None,c=None): (to if to is not None else s.front).append(P(d,c or s.k['hair'],mix(s.k['hs'],'#05020c',.55),1.8))
    def skull(s,lift=8,low=168,c=None,to=None,line=128):
        fw=s.k['fw']+5; t=70-lift; s.cap(f'M{CX-fw} {low} C{CX-fw-4} 110 {CX-fw*.7:.0f} {t} {CX} {t} C{CX+fw*.7:.0f} {t} {CX+fw+1} 110 {CX+fw-2} {low} C{CX+fw-10} 140 {CX+fw*.6:.0f} {line-14} {CX+18} {line-10} C{CX-20} {line-8} {CX-fw*.72:.0f} {line} {CX-fw+10} {low-8} Z',to,c)
    def shine(s,y=100,w=7,x0=-48,x1=40,op=.8):
        n=9; pts=[]; lo=[]
        for i in range(n+1):
            x=CX+x0+(x1-x0)*i/n; yy=y+((i/n-.5)**2)*36+(5 if i%2 else -3); pts.append((x,yy)); lo.append((x,yy+w*(1 if i%2 else .3)))
        s.front.append(P('M'+' L'.join(f'{a:.1f} {b:.1f}' for a,b in pts+lo[::-1])+'Z',s.k['hh'],op=op))
    def eyeshape(s,side,e):
        k=s.k; near=side=='n'; ex=s.mid-35 if near else s.mid+33; ey=187; w=k['eyew'] if near else k['eyew']*.86; d=-1 if near else 1; h=k['eyeh']*e['o']; up=e['l']*6; a=e['a']
        ox,oy=ex+d*w,ey-3+(a*-.12); ix,iy=ex-d*w*.95,ey+4
        u=f'M{ix:.1f} {iy:.1f} C{ix+d*w*.45:.1f} {ey-h*1.25+max(0,a)*.45:.1f} {ex+d*w*.45:.1f} {ey-h*1.5-max(0,a)*.1:.1f} {ox:.1f} {oy:.1f}'
        lo=f'C{ex+d*w*.6:.1f} {ey+h*.85-up:.1f} {ex-d*w*.45:.1f} {ey+h*.95-up:.1f} {ix:.1f} {iy:.1f}'
        return ex,ey,w,d,h,u,lo,(ox,oy),(ix,iy)
    def eye(s,side,e,col=None,cyber=None):
        k=s.k; ex,ey,w,d,h,u,lo,o,i=s.eyeshape(side,e); idn=f'e{side}'; col=col or k['eye']; f=s.face; dk='#140a1c'
        f.append(P(u+' '+lo+'Z',mix(k['skin'],'#3a1440',.25),x='transform="translate(0,-3)"',op=.55))
        f.append(f'<clipPath id="{idn}"><path d="{u} {lo}Z"/></clipPath>'); white='#f4f2fa' if not cyber else '#10121e'
        g=[P(u+' '+lo+'Z',white)]; r=10.2*e['i']; ix=ex+2; iy=ey-1
        if cyber:
            g+=[C(ix,iy,12.5,mix(cyber,'#05060f',.75)),C(ix,iy,10.5,'none',cyber,1.6),C(ix,iy,6.5*e['i'],cyber),C(ix,iy,3,'#ffffff'),P(f'M{ix-16} {iy} h6 M{ix+10} {iy} h6',st=cyber,w=1.4)]
            s.glow+=[f'<g clip-path="url(#{idn})">'+C(ix,iy,7.5*e['i'],cyber)+C(ix,iy,10.5,'none',cyber,2.5)+'</g>']
        else:
            g+=[C(ix,iy,r,mix(col,'#05020c',.72),ry=r*1.12),C(ix,iy+1.5,r-1.7,col,ry=(r-1.7)*1.1),P(f'M{ix-r+2:.1f} {iy+2:.1f} A{r-2:.1f} {r-1:.1f} 0 0 0 {ix+r-2:.1f} {iy+2:.1f} Z',mix(col,'#ffffff',.45),op=.75),C(ix,iy,r*.42,'#0a0410'),P(u+f' L{o[0]:.1f} {o[1]+5:.1f} L{i[0]:.1f} {i[1]+2:.1f}Z','#3a2460',op=.4,x='transform="translate(0,3)"'),C(ix-3.5,iy-4,2.9,'#ffffff'),C(ix+4,iy+4.5,1.5,'#ffffff',op=.9)]
        f.append(f'<g clip-path="url(#{idn})">'+''.join(g)+'</g>')
        lw=3.6 if k['lash'] else 2.9; f.append(P(u,st=dk,w=lw)); 
        if k['lash']: f.append(P(f'M{o[0]-d*5:.1f} {o[1]-4:.1f} Q{o[0]+d*2:.1f} {o[1]-3:.1f} {o[0]+d*6:.1f} {o[1]-6:.1f} Q{o[0]+d*3:.1f} {o[1]+1:.1f} {o[0]-d*1:.1f} {o[1]+1.5:.1f}Z',dk)+ (P(f'M{o[0]-d*9:.1f} {o[1]-8:.1f} l{d*4} -4',st=dk,w=1.6) if k['lash']>1 else ''))
        f.append(P(f'M{o[0]:.1f} {o[1]:.1f} '+lo,st=s.ol,w=1.3,op=.75)); f.append(P(u,st=s.sh2,w=1.4,op=.8,x='transform="translate(0,-5.5)"'))
        if k['age'] or e['l']>.2: f.append(P(f'M{i[0]+d*3:.1f} {i[1]+6:.1f} Q{ex:.1f} {ey+h+7:.1f} {ex+d*w*.7:.1f} {ey+h+2:.1f}',st=s.sh2,w=1.3,op=.35+.3*k['age']))
    def browp(s,e,col=None,thick=None):
        k=s.k; col=col or k['brow'] or mix(k['hair'],k['hs'],.7); t=thick or k['browW']
        for near in (1,0):
            ex=s.mid-36 if near else s.mid+33; d=-1 if near else 1; w=20 if near else 17; y=166-e['b']; a=e['a']; raise_=(5 if (e['m']=='smirk' and not near) else 0)
            x0,y0=ex-d*w*.9,y+3+a*.75-raise_; x1,y1=ex+d*w*.25,y-5-a*.15-raise_; x2,y2=ex+d*w*1.15,y+2-a*.35-raise_*.6
            s.face.append(P(f'M{x0:.1f} {y0-t*.5:.1f} Q{x1:.1f} {y1-t*.7:.1f} {x2:.1f} {y2:.1f} Q{x1:.1f} {y1+t*.75:.1f} {x0+d:.1f} {y0+t*.8:.1f}Z',col,mix(col,'#05020c',.4),.8))
            if a>5: s.face.append(P(f'M{s.mid+(-5 if near else 7)} 168 l{2 if near else -2} 9',st=s.sh2,w=1.5,op=.8))
    def nosep(s):
        m=s.mid+5; n=s.k['nose']; s.face.append(P(f'M{m-8} 196 C{m-10} 210 {m-14*n:.1f} 221 {m-11*n:.1f} 227 C{m-8} 232 {m} 233 {m+4} 231 L{m+2} 226 C{m-3} 222 {m-5} 210 {m-3} 196Z',s.sh,op=.55))
        s.face.append(P(f'M{m-9*n:.1f} 229 Q{m-3} 234 {m+4*n:.1f} 230',st=s.ol,w=2)); s.face.append(P(f'M{m+6*n:.1f} 219 Q{m+9*n:.1f} 226 {m+5*n:.1f} 229',st=s.sh2,w=1.2,op=.7)); s.face.append(C(m+2,220,2.4,s.hl,op=.85)); s.face.append(P(f'M{m} 192 L{m+2} 212',st=s.hl,w=2,op=.4))
    def mouth(s,e,lip=None):
        m=s.mid+3; y=254; w=s.k['lipW']; lip=lip or s.k['lip']; t=e['m']; f=s.face; dk='#3a0f22'; lo=mix(lip,'#ffffff',.25); L,R=m-w*.95,m+w*.82
        full=.55 if s.k['male'] else 1
        def lips(cu,op=0):
            f.append(P(f'M{L} {y-cu} Q{m-7} {y-6*full-cu*.3:.1f} {m} {y-3.4*full:.1f} Q{m+6} {y-6*full-cu*.3:.1f} {R} {y-cu} Q{m} {y+2+cu*.9:.1f} {L} {y-cu}Z',lip,op=.95)); f.append(P(f'M{L+3} {y-cu*.6:.1f} Q{m} {y+10*full+cu:.1f} {R-3} {y-cu*.6:.1f} Q{m} {y+2+cu:.1f} {L+3} {y-cu*.6:.1f}Z',mix(lip,s.k['skin'],.25),op=.95)); f.append(P(f'M{m-5} {y+5*full+cu*.6:.1f} q5 2 10 0',st=lo,w=1.8,op=.8)); f.append(P(f'M{L} {y-cu} Q{m} {y+2+cu*.95:.1f} {R} {y-cu}',st=dk,w=2.1))
        if t=='flat': lips(0)
        elif t=='smile':
            f.append(P(f'M{L-2} {y-6} Q{m} {y-1} {R+2} {y-6} Q{m+6} {y+13} {m} {y+13} Q{m-9} {y+13} {L-2} {y-6}Z','#5a1526',dk,2)); f.append(P(f'M{L+3} {y-4} Q{m} {y} {R-3} {y-4} Q{m} {y+6} {L+3} {y-4}Z','#ffffff')); f.append(P(f'M{m-9} {y+10} Q{m} {y+5} {m+9} {y+10} Q{m} {y+14} {m-9} {y+10}Z','#d8607a')); f.append(P(f'M{L-5} {y-9} q-3 4 0 7 M{R+5} {y-9} q3 4 0 7',st=s.sh2,w=1.6,op=.7))
            f.append(C(s.mid-46,218,11,'#ff6a80',op=.22,ry=6)+C(s.mid+42,218,9,'#ff6a80',op=.22,ry=6))
        elif t=='grit':
            f.append(P(f'M{L+1} {y+3} Q{m-6} {y-8} {m} {y-6} Q{m+8} {y-8} {R} {y+3} Q{m+8} {y+9} {m} {y+8} Q{m-8} {y+9} {L+1} {y+3}Z','#f4f0f6',dk,2.2)); f.append(P(f'M{L+4} {y+1.5} H{R-3} '+' '.join(f'M{L+8+i*6:.1f} {y-4} v10' for i in range(5)),st='#8a6a80',w=1.1)); f.append(P(f'M{L-4} {y+6} q-2 -6 1 -11 M{R+4} {y+6} q2 -6 -1 -11',st=s.sh2,w=1.6,op=.7))
        elif t=='frown': lips(-4.5)
        elif t=='open':
            f.append(C(m,y+4,9.5,'#4a1020',dk,2.2,ry=12)); f.append(P(f'M{m-7} {y-4} q7 3.5 14 0 v-2 q-7 -4 -14 0Z','#ffffff')); f.append(C(m,y+11,5,'#d8607a',ry=3.5))
        elif t=='smirk':
            f.append(P(f'M{L+4} {y+1} Q{m-5} {y-5*full:.1f} {m} {y-3*full:.1f} Q{m+8} {y-5} {R+4} {y-8} Q{m+4} {y+5} {L+4} {y+1}Z',lip)); f.append(P(f'M{L+8} {y+2} Q{m+4} {y+12*full:.1f} {R-1} {y-3} Q{m+4} {y+5} {L+8} {y+2}Z',mix(lip,s.k['skin'],.25))); f.append(P(f'M{L+4} {y+1} Q{m+4} {y+5} {R+4} {y-8}',st=dk,w=2.2)); f.append(P(f'M{R+8} {y-12} q4 4 1 8',st=s.sh2,w=1.7,op=.8))
        f.append(P(f'M{m-6} {y+15} q6 3 12 0',st=s.sh2,w=1.5,op=.5))
    def svg(s,body,glow=False): return f'<svg xmlns="http://www.w3.org/2000/svg" width="384" height="416" viewBox="17 14 350 379.2">{body}</svg>'
    def compose(s):
        k=s.k; hd=s.head(); sk=k['skin']; n=k['neck']; cy=k['cy']
        neck=P(f'M{CX-n} 232 L{CX-n-1} 318 C{CX-n-4} 338 {CX-n-40} 346 {CX-n-64} 356 L{CX+n+62} 356 C{CX+n+34} 346 {CX+n} 338 {CX+n-3} 318 L{CX+n-3} 232Z',sk,s.ol,2)+P(f'M{CX-n} 232 L{CX-n-1} 318 C{CX-n+10} 330 {CX-4} 326 {CX+n-3} {cy+9} L{CX+n-3} 232Z',s.sh2,op=.8)+P(f'M{CX-n+4} 300 C{CX-n+8} 325 {CX-10} 345 {CX-2} 352 M{CX+n-6} 305 C{CX+n-8} 325 {CX+14} 345 {CX+8} 352',st=s.sh2,w=1.8,op=.55)
        ear=P(f'M{CX-k["fw"]+5} 178 C{CX-k["fw"]-13} 166 {CX-k["fw"]-15} 192 {CX-k["fw"]-6} 208 C{CX-k["fw"]-2} 217 {CX-k["fw"]+6} 218 {CX-k["fw"]+9} 210Z',sk,s.ol,2)+P(f'M{CX-k["fw"]+2} 182 C{CX-k["fw"]-9} 178 {CX-k["fw"]-8} 196 {CX-k["fw"]} 206',st=s.sh2,w=2.2)
        L=CX-k['fw']
        shade=f'<clipPath id="fc"><path d="{hd}"/></clipPath><g clip-path="url(#fc)">'+f'<path d="M{L-10} 60 H{CX-44} C{CX-56} 120 {CX-64} 170 {CX-50} 214 C{CX-44} 240 {CX-26} 262 {CX-8} {cy+1} C{CX+10} {cy-4} {CX+30} {cy-8} {CX+60} 250 L{CX+60} 320 H{L-10}Z" fill="{s.sh}" opacity=".9"/>'+f'<path d="M{L-10} 150 C{L+12} 200 {CX-52} 238 {CX-30} {cy} L{L-10} 320Z" fill="{s.sh2}" opacity=".5"/>'+C(s.mid+36,212,17,s.hl,op=.28,ry=10)+C(s.mid+4,cy-14,11,s.hl,op=.3,ry=6)+C(s.mid-38,216,15,'#ff7a80',op=.10,ry=8)+C(s.mid+36,216,13,'#ff7a80',op=.12,ry=7)
        for hs in s.hairshadow: shade+=f'<path d="{hs}" fill="{s.sh2}" opacity=".72" transform="translate(-4,10)"/>'
        shade+='</g>'
        D='<g transform="translate(0,25)">'; main=D+''.join(s.back)+'</g>'+''.join(s.bb)+neck+''.join(s.body)+D+ear+P(hd,sk,s.ol,2.4)+shade+''.join(s.underhair)+''.join(s.face)+''.join(s.front)+''.join(s.top)+'</g>'
        return s.svg(main),s.svg(D+''.join(s.glow)+'</g>'+''.join(s.gb))
def bgimg(c0,c1,seed,W=384,H=416):
    yy,xx=np.mgrid[0:H,0:W].astype(float); a=np.array(h2r(c0),float); b=np.array(h2r(c1),float); r=np.random.RandomState(seed)
    t=np.clip(yy/H,0,1)[...,None]; im=a*(1-t*.55)+b*(t*.30); d=np.hypot(xx-250,yy-150); im+=b*np.exp(-(d/150)**2)[...,None]*.42
    for _ in range(16):
        x,y,w,h=r.randint(0,W),r.randint(0,H),r.randint(5,16),r.randint(40,190); m=(np.abs(xx-x)<w)&(np.abs(yy-y)<h); im[m]+=b*.07+r.rand()*6
    for _ in range(46):
        x,y,q=r.randint(0,W),r.randint(0,330),r.choice([1,1,2,2,3]); im[max(0,y-q):y+q,max(0,x-q):x+q]+=b*.45
    ring=np.abs(d-122)<1.6; im[ring]+=b*.5; im[(yy%6)<1]*=.86
    return np.clip(im,0,255)
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16-.47
def finish(main,glow,k,size=(192,208)):
    """main, glow: RGBA 768x832 (2x)."""
    main=main.resize((384,416),Image.LANCZOS); glow=glow.resize((384,416),Image.LANCZOS); m=np.asarray(main,float); al=m[...,3]/255; bg=bgimg(k['bg'][0],k['bg'][1],k['seed']+5); im=m[...,:3].copy()
    am=Image.fromarray((al*255).astype(np.uint8))
    def sh(dx,dy): return np.asarray(am.transform(am.size,Image.AFFINE,(1,0,dx,0,1,dy)),float)/255
    def rim(dx,dy,bl): r=np.clip(al-sh(dx,dy),0,1); return np.asarray(Image.fromarray((r*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(bl)),float)/255*al
    ra=rim(-7,-2,1.2)[...,None]; rb=rim(8,-3,1.4)[...,None]; yy=np.linspace(0,1,416)[:,None,None]
    im=im*(1-.16*yy)+np.array(h2r(k['bg'][0]),float)*.16*yy
    im=im*(1-ra*.75)+np.array(h2r(k['rim'][0]),float)*ra*.95; im=im*(1-rb*.8)+np.array(h2r(k['rim'][1]),float)*rb*1.0
    shadow=np.asarray(am.filter(ImageFilter.GaussianBlur(14)),float)[...,None]/255; bg=bg*(1-.45*shadow)
    out=bg*(1-al[...,None])+im*al[...,None]; g=np.asarray(glow,float); ga=g[...,:3]*(g[...,3:]/255); gi=Image.fromarray(np.clip(ga,0,255).astype(np.uint8))
    out=np.clip(out,0,255)+ga*.55
    for bl,w in ((3,.9),(9,.9),(22,.6)): out+=np.asarray(gi.filter(ImageFilter.GaussianBlur(bl)),float)*w
    o=Image.fromarray(np.clip(out,0,255).astype(np.uint8)).resize(size,Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.0,70,2))
    a=np.asarray(o,float); yy,xx=np.mgrid[0:size[1],0:size[0]]; a=a+BAY[yy%4,xx%4][...,None]*9; o=Image.fromarray(np.clip(a,0,255).astype(np.uint8)).quantize(64,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
    return o
def render(faces):
    from playwright.sync_api import sync_playwright
    res=[]
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=b.new_page(viewport={'width':768,'height':416},device_scale_factor=2)
        for f in faces:
            a,g=f.compose(); g=g.replace('<svg ','<svg ',1); pref=''.join(x for x in [])
            # clip paths used by glow live in main; give each svg its own defs
            import re
            clips=''.join(re.findall(r'<clipPath id="e.".*?</clipPath>',a)); g=g.replace('viewBox="17 14 350 379.2">','viewBox="17 14 350 379.2">'+clips.replace('id="e','id="g')).replace('url(#e','url(#g')
            pg.set_content('<body style="margin:0;background:transparent"><div style="display:flex">'+a+g+'</div></body>'); im=Image.open(io.BytesIO(pg.screenshot(omit_background=True))).convert('RGBA')
            res.append(finish(im.crop((0,0,768,832)),im.crop((768,0,1536,832)),f.k))
        b.close()
    return res
