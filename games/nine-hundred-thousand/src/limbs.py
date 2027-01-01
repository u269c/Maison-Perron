# Arms with a shoulder, an elbow and a wrist, in one unbroken line. Screen units: x from the spine, y down the shop window (the counter starts at 226).
import math
from shapely.geometry import Point, MultiPoint, LineString, Polygon
from shapely.ops import unary_union
from shapely import affinity
from facerig import P, C, mix
OL='#1a0e14'; HS=.52; JY=156      # size of a head, and where the neck meets it
def dpath(g):
    if g.is_empty: return ''
    gs=[x for x in (g.geoms if hasattr(g,'geoms') else [g]) if x.geom_type=='Polygon']; o=''
    for p in gs:
        for r in [p.exterior]+list(p.interiors): o+='M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in r.coords)+'Z '
    return o
def lpath(g):
    gs=[x for x in (g.geoms if hasattr(g,'geoms') else [g]) if x.geom_type in('LineString','LinearRing')]; return ' '.join('M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in l.coords) for l in gs)
def spine(S,E,Wr,n=44):
    """shoulder to wrist, rounding the elbow"""
    k=.24; a=(E[0]+(S[0]-E[0])*k,E[1]+(S[1]-E[1])*k); b=(E[0]+(Wr[0]-E[0])*k,E[1]+(Wr[1]-E[1])*k); pts=[]
    for i in range(n//2): t=i/(n//2); pts.append((S[0]+(a[0]-S[0])*t,S[1]+(a[1]-S[1])*t))
    for i in range(9): t=i/8; pts.append(tuple((1-t)**2*a[j]+2*t*(1-t)*E[j]+t*t*b[j] for j in(0,1)))
    for i in range(1,n//2+1): t=i/(n//2); pts.append((b[0]+(Wr[0]-b[0])*t,b[1]+(Wr[1]-b[1])*t))
    L=[0]
    for p,q in zip(pts,pts[1:]): L.append(L[-1]+math.dist(p,q))
    return pts,[l/L[-1] for l in L]
def width(t,prof):
    for (t0,w0),(t1,w1) in zip(prof,prof[1:]):
        if t<=t1: k=(t-t0)/(t1-t0) if t1>t0 else 0; k=k*k*(3-2*k); return w0+(w1-w0)*k
    return prof[-1][1]
def tube(pts,ts,prof,a=0,b=1,grow=0):
    sel=[(p,width(t,prof)/2+grow) for p,t in zip(pts,ts) if a<=t<=b]; cs=[Point(*p).buffer(r,16) for p,r in sel]
    return unary_union([MultiPoint(list(c.exterior.coords)+list(d.exterior.coords)).convex_hull for c,d in zip(cs,cs[1:])])
def flat_end(pts,ts,g,t,side):   # cut a tube square across at t
    i=min(range(len(ts)),key=lambda j:abs(ts[j]-t)); i=max(1,min(len(pts)-2,i)); dx,dy=pts[i+1][0]-pts[i-1][0],pts[i+1][1]-pts[i-1][1]; m=math.hypot(dx,dy); dx/=m; dy/=m; x,y=pts[i]; B=90
    keep=Polygon([(x-dy*B,y+dx*B),(x+dy*B,y-dx*B),(x+dy*B+side*dx*260,y-dx*B+side*dy*260),(x-dy*B+side*dx*260,y+dx*B+side*dy*260)]); return g.intersection(keep),(x,y,math.degrees(math.atan2(dy,dx)))
def shaded(g,c,open_=None,lw=2.3,lit=(4,-4)):
    """flat colour, a shadow low and left, a light high and right, an outline that lets go where the arm joins the body"""
    sh=mix(c,'#2a0e34',.5); dark=g.difference(affinity.translate(g,lit[0]*1.5,lit[1]*1.5)); deep=g.difference(affinity.translate(g,lit[0]*.7,lit[1]*.7)); hi=g.buffer(-3).difference(affinity.translate(g.buffer(-3),-2,2.6)); ol=g.boundary
    if open_ is not None: z=open_; dark=dark.difference(z); deep=deep.difference(z); hi=hi.difference(z); ol=ol.difference(z)
    return P(dpath(g),c)+P(dpath(dark),sh,op=.5)+P(dpath(deep),sh,op=.5)+P(dpath(hi),mix(c,'#fff4e0',.6),op=.7)+P(lpath(ol),st=OL,w=lw)
PROF=[(0,38),(.2,35),(.44,29),(.54,31),(.72,27),(1,18)]; BULKY=[(0,54),(.2,49),(.42,40),(.54,42),(.72,36),(1,25)]
def arm(side,E,Wr,skin,sleeve=None,upto=.6,cuff=None,prof=PROF,sx=66,sy=196,loose=3,steel=None,deco=None,cuffw=9):
    S=(side*sx,sy); pts,ts=spine(S,E,Wr); zone=Point(side*(sx-16),sy-2).buffer(24 if prof is PROF else 32); o=''
    bare=tube(pts,ts,prof); o+=shaded(bare,skin)
    if deco: o+=deco(lambda t:(lambda i:(pts[i][0],pts[i][1],math.degrees(math.atan2(pts[min(i+1,len(pts)-1)][1]-pts[i-1][1],pts[min(i+1,len(pts)-1)][0]-pts[i-1][0]))))(max(1,min(range(len(ts)),key=lambda j:abs(ts[j]-t)))))
    if sleeve:
        g,(x,y,a)=flat_end(pts,ts,tube(pts,ts,prof,max(0,upto-.1),min(1,upto+.06),loose),upto,-1); g=unary_union([g,tube(pts,ts,prof,0,upto-.07,loose)]); o+=shaded(g,sleeve,zone); w=width(upto,prof)+loose*2+3
        ie=min(range(len(ts)),key=lambda j:math.dist(pts[j],E)); ex,ey=pts[ie]; sh=mix(sleeve,'#2a0e34',.55)     # cloth gathers at the elbow
        if upto>.5:
            va=math.atan2(S[1]-E[1],S[0]-E[0]); vb=math.atan2(Wr[1]-E[1],Wr[0]-E[0]); bx,by=math.cos(va)+math.cos(vb),math.sin(va)+math.sin(vb); m=math.hypot(bx,by) or 1; bx/=m; by/=m; r=width(ts[ie],prof)/2
            for k in (-1,0,1): q=k*7; o+=P(f'M{ex+bx*(r+1)-by*q:.1f} {ey+by*(r+1)+bx*q:.1f} Q{ex+bx*r*.3-by*q*1.6:.1f} {ey+by*r*.3+bx*q*1.6:.1f} {ex-bx*r*(.45-abs(k)*.3)-by*q*2.1:.1f} {ey-by*r*(.45-abs(k)*.3)+bx*q*2.1:.1f}',st=sh,w=1.7,op=.75)
        if cuff: o+=f'<g transform="translate({x:.1f},{y:.1f}) rotate({a:.1f})">'+P(f'M{-cuffw} {-w/2} Q{-cuffw+3} 0 {-cuffw} {w/2} L1 {w/2+.6:.1f} Q4.5 0 1 {-w/2-.6:.1f}Z',cuff,OL,2.1)+P(f'M{-cuffw+3.4} {-w/2+3} Q{-cuffw+6} 0 {-cuffw+3.4} {w/2-3}',st=mix(cuff,'#2a0e34',.4),w=1.3,op=.8)+'</g>'
    return o
def hand(x,y,rot,kind,c,sc=1.22,flip=1):
    import kestrel as K; return K.hand0(x,y,rot,kind,c,sc,flip)
def torso(body,k=.94,ny=190): return f'<g transform="translate(0,{JY+4-ny*k:.2f}) scale({k})">{body}</g>'
