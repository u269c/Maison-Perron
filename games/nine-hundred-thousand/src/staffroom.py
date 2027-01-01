# St. Copay General's desk and the workshop at Chrome & Daughters. What moves is drawn apart, so the game can move it.
import io, json, math, random
import numpy as np
from PIL import Image, ImageFilter
from facerig import P, C, mix, h2r, BAY
from kestrel import shoot, bake, OL, BRASS
import kesroom as KR
W,H,CT=KR.W,KR.H,KR.CT; R=KR.R; finish2=KR.finish2
def T(x,y,s,sz,c,a='middle',w=700,ls=0): return f'<text x="{x}" y="{y}" font-family="DejaVu Sans" font-weight="{w}" font-size="{sz}" fill="{c}" text-anchor="{a}" letter-spacing="{ls}">{s}</text>'
DEF='''<defs><linearGradient id="stl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfeaf2"/><stop offset=".3" stop-color="#9fb2c4"/><stop offset="1" stop-color="#4e6076"/></linearGradient><linearGradient id="bed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcebf0"/><stop offset="1" stop-color="#8aa6b8"/></linearGradient>
<linearGradient id="cur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2f8a8a"/><stop offset=".45" stop-color="#7fd6c8"/><stop offset="1" stop-color="#1f6068"/></linearGradient><linearGradient id="wd2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b87a44"/><stop offset="1" stop-color="#754622"/></linearGradient>
<linearGradient id="br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".35" stop-color="#d9a548"/><stop offset="1" stop-color="#7a5420"/></linearGradient><linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a5a"/><stop offset=".2" stop-color="#c8302a"/><stop offset="1" stop-color="#6e1218"/></linearGradient>
<linearGradient id="gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".75"/><stop offset=".25" stop-color="#bfeaf0" stop-opacity=".25"/><stop offset=".8" stop-color="#7fb8c8" stop-opacity=".25"/><stop offset="1" stop-color="#eafcff" stop-opacity=".6"/></linearGradient></defs>'''
def svg(b,w=W,h=H): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{DEF}{b}</svg>'
def screw(x,y,c='#9fb2c4'): return C(x,y,2.6,c,OL,1.2)+P(f'M{x-1.4} {y-1} l2.8 2',st=OL,w=.9)

# ================= the hospital =================
def ward():
    r=random.Random(12); o=[R(0,0,W,H,'#24505c')]
    for y in range(0,140,20):                                   # small tiles up top
        for i,x in enumerate(range(-20,W+20,40)):
            xx=x+(20 if (y//20)%2 else 0); c=mix('#2c6570','#234c5c',r.random()); o+= [R(xx+.8,y+.8,38.4,18.4,c,rx=1.5),R(xx+2,y+2,34,1.6,'#7fc8c8',op=.28)]
    o+= [R(0,138,W,10,'#123038'),R(0,140,W,4,'#5affc8',op=.55),R(0,148,W,H-148,'#183c48')]
    for x in range(0,W,80): o+= [R(x+1,149,78,80,mix('#1c4652','#163844',r.random())),R(x+3,151,74,2,'#4a8a94',op=.4)]
    for _ in range(34):                                         # cracks, drips, a wall that has had a week
        x,y=r.randint(0,W),r.choice((20,40,60,80,100,120)); o.append(P(f'M{x} {y} v{r.randint(8,46)}',st=r.choice(('#123038','#4a3a2a','#3a7a80')),w=r.uniform(.8,2.4),op=.4))
    for x,y in ((640,42),(655,60),(884,100),(250,122)): o.append(P(f'M{x} {y} l6 7 -3 6 7 5 -2 8 M{x+3} {y+13} l-7 4',st='#0e2a32',w=1.5,op=.8))
    # strip lights
    for x,w in ((30,200),(290,330),(660,210),(896,360)): o+= [R(x,0,w,9,'#0e2028',OL,1.5),R(x+6,4,w-12,4,'#eafff8')]
    # pipes: oxygen, vacuum, regret
    for y,c in ((116,'#3a9ac0'),(124,'#d8c04a'),(132,'#c8404a')): o+= [R(0,y-3,W,6.4,OL),R(0,y-2,W,4.4,c),R(0,y-2,W,1.3,'#ffffff',op=.4)]
    for x in (150,262,640,886,1268): o+= [R(x-4,109,8,30,'#1a2c38',OL,1.4),screw(x,112),screw(x,136)]
    # the queue machine
    o+= [R(18,74,232,34,'#0c1a20',OL,2.4,3),R(22,78,224,26,'#08110f')]
    # the bay: rail, bed, somebody else's feet
    o+= [R(266,20,380,5,'#aebccc',OL,1.6),R(440,150,214,10,'#8aa0b2',OL,2,3),P('M444 148 q20 -18 60 -15 h146 v18 h-206Z','url(#bed)',OL,2.2),P('M452 142 q40 -12 90 -7',st='#ffffff',w=2.4,op=.8),P('M560 134 q-6 -42 7 -46 q13 -3 13 18 l1 28Z','#dcebf0',OL,2.2),P('M585 134 q-5 -44 8 -48 q13 -2 13 18 l1 30Z','#c4d8e2',OL,2.2)]
    for x,s in ((567,0),(593,1)): o+= [P(f'M{x-8} {92-s} q-1 -22 8 -23 q10 1 9 24Z','#b88a6a' if s else '#c89a78',OL,2)]+[C(x-5+k*3.6,71-s+abs(k-1)*1.4,2.5,'#c89a78',OL,1.1) for k in range(4)]
    o+= [P('M600 84 q10 4 8 14',st='#e8dcc0',w=1.6),P('M602 96 l16 3 -3 20 -16 -3Z','#f4e8c8',OL,1.8),T(609,109,'DUE',6,'#a8283a'),R(648,126,7,102,'url(#stl)',OL,1.8),R(440,160,6,68,'url(#stl)',OL,1.8)]
    # drip stand
    o+= [R(638,20,4,208,OL),R(639,20,2,208,'#c3d0de'),P('M628 24 q0 -8 12 -6 q12 -2 12 6',st=OL,w=4.6),P('M628 24 q0 -8 12 -6 q12 -2 12 6',st='#c3d0de',w=2.4)]
    # how much does it hurt
    o+= [R(446,32,150,50,'#f2f6ee',OL,2.2),R(446,32,150,12,'#c8404a'),T(521,41.5,'HOW MUCH DOES IT HURT?',8,'#fff'),*[T(465+i*37,78,t,5.8,'#3a2a3a') for i,t in enumerate(('20 CR','90 CR','400 CR','ALL OF IT'))]]
    for i,(c,m) in enumerate((('#8fe0a0','q6 6 12 0'),('#ffe27a','h12'),('#ffae5a','q6 -6 12 0'),('#ff6a6a','q6 -9 12 0'))): x=465+i*37; o+= [C(x,57,10.5,c,OL,1.6),C(x-4,54,1.6,OL),C(x+4,54,1.6,OL),P(f'M{x-6} {61+(i>1)*2} {m}',st=OL,w=1.7)]
    # light box frame, for her favourite picture of you
    o+= [R(888,16,140,196,'#39505f',OL,3,4),R(893,21,130,186,'#101c24',OL,2,2),R(888,16,140,7,'#7fa0b0',op=.7,rx=3)]+[R(906+i*34,11,16,13,'#c3d0de',OL,1.8,2) for i in range(4)]+[screw(894,206),screw(1022,206)]
    # vital signs, on a swing arm
    o+= [P('M1152 0 V18',st=OL,w=12),P('M1152 0 V18',st='#8aa0b2',w=7),R(1046,16,214,104,'#d5e0e8',OL,3,7),R(1046,16,214,8,'#ffffff',op=.8,rx=4),R(1054,26,160,86,'#050d12',OL,2.4,3)]+[C(1237,38+i*20,7,c,OL,1.8) for i,c in enumerate(('#d8304a','#8aa0b2','#8aa0b2'))]+[R(1224,92,28,14,'#5affc8',OL,1.6,2),T(1238,102,'PAY',7.5,'#0a2a24')]
    # shelf of bottles, and a defibrillator that takes coins
    o+= [R(1046,206,110,7,'url(#stl)',OL,2)]
    x=1050
    for i in range(8): w=(11,9,13,10,12,9,11,10)[i]; h=(30,22,36,26,18,34,24,30)[i]; c=('#d8743a','#7fc8ff','#c85a8a','#e8e0c0','#5aaf7a','#8a6ad0','#d8c04a','#3a9ac0')[i]; o+= [R(x,206-h,w,h,c,OL,1.8,2.5),R(x+1.5,206-h+2,2.4,h-4,'#ffffff',op=.5),R(x+.5,206-h*.62,w-1,h*.34,'#f6fafc'),R(x+1.4,206-h-5,w-2.8,6,'#eef4f8',OL,1.5,1)]; x+=w+3
    o+= [R(1170,130,92,90,'url(#red)',OL,2.6,5),P('M1216 138 C1206 128 1192 138 1198 150 L1216 168 L1234 150 C1240 138 1226 128 1216 138Z','#ffffff',OL,1.6),P('M1218 138 l-8 12 h7 l-4 12 13 -16 h-7 l5 -8Z','#d8304a'),T(1216,180,'COIN OPERATED',8.4,'#ffe27a'),R(1206,186,20,8,'#1a0c10',OL,1.5,2),R(1214,187.5,4,5,'#000'),R(1180,200,72,14,'#1a0c10',OL,1.5,3)]+[C(1190+i*26,207,5,'#39404e','#9fb2c4',1.4) for i in range(3)]
    # sanitizer, a plant that did not make it
    o+= [R(668,150,26,40,'#e8f0f4',OL,2,3),R(672,154,18,16,'#7fd6ff',OL,1.3),P('M681 190 v6',st=OL,w=4),T(681,184,'EMPTY',5,'#a8283a')]
    return svg(''.join(o))
def wardcounter():
    r=random.Random(4); o=[R(0,CT,W,20,'#cfe0e6',OL,2),R(0,CT+1,W,2,'#ffffff',op=.9)]
    for _ in range(90): x,y=r.randint(0,W),r.uniform(CT+4,CT+18); o.append(C(x,y,r.uniform(.6,1.6),r.choice(('#8fb0bc','#ffffff','#6a8a98')),op=.55))
    o+= [R(0,CT+18,W,7,'#5affc8',OL,1.6),R(0,CT+25,W,40,'#2a5a68')]
    for x in range(0,W,160): o+= [R(x+6,CT+30,148,32,'#35707e','#102830',2),R(x+10,CT+33,140,2,'#8fd0d0',op=.6),R(x+70,CT+42,22,5,'url(#stl)',OL,1.4,2)]
    for x in (210,540,930,1180): o.append(P(f'M{x} {CT+5} q9 -4 18 1 q8 6 -3 8 q-16 2 -15 -9Z','#9a5a3a',op=.3))    # rings from other people's coffee
    o+= [P(f'M560 {CT+4} H800 L812 {CT+15} H548Z','#f2f8f4',OL,1.8)]+[P(f'M{574+i*20} {CT+7.5} h12 M{570+i*20} {CT+11} h14',st='#8aa6b0',w=1.2) for i in range(12)]
    return svg(''.join(o))
def wardthings():
    T_={}; cup=lambda *a: ''.join(a)
    T_['ash']=(92,26,P('M4 8 Q46 2 88 8 Q86 22 62 20 Q46 15 30 20 Q6 22 4 8Z','url(#stl)',OL,2.2)+P('M9 9 Q46 4 83 9 Q66 13 46 12 Q26 13 9 9Z','#3a4a58')+''.join(P(f'M{18+i*9} {9+(i%3)*1.2} l{7-i%4*3} {-3-(i%2)*2}',st=OL,w=5)+P(f'M{18+i*9} {9+(i%3)*1.2} l{7-i%4*3} {-3-(i%2)*2}',st=('#f4f0e8','#e0a860')[i%2],w=2.8) for i in range(7)))
    T_['pills']=(84,48,''.join(R(x,48-h,w,h-1,c,OL,2,3)+R(x+2,48-h+3,3,h-8,'#ffffff',op=.55)+R(x+1,48-h*.62,w-2,h*.36,'#fbfdf8')+T(x+w/2,48-h*.38,t,5.6,'#2a3a4a')+R(x+1,48-h-5,w-2,8,'#f4f8fa',OL,1.8,1.5) for x,w,h,c,t in ((2,24,34,'#e07a2a','ASK'),(29,22,26,'#3a9ac0','NO'),(54,26,38,'#c85a8a','YES'))))
    T_['sign']=(104,38,R(2,4,100,30,'#0c2a30',OL,2.4,3)+R(5,7,94,24,'none','#5affc8',1.4,2)+T(52,19,'PAY FIRST',10.5,'#aaffe4')+T(52,28.5,'BLEED LATER',7,'#ffffff'))
    T_['jar']=(40,52,P('M9 18 L5 50 H35 L31 18Z','#bfeaf0',OL,2,.45)+''.join(P(f'M{13+i*4.4} 47 L{9+i*6} {20-(i%2)*5}',st='#f4f8fa',w=2)+C(9+i*6,16-(i%2)*6,6,c,OL,1.5)+P(f'M{6+i*6} {16-(i%2)*6} q3 -4 6 0',st='#ffffff',w=1.2,op=.8) for i,c in enumerate(('#ff5aa8','#5affc8','#ffd27a','#c58bff','#ff6a5a')))+P('M9 18 L5 50 H35 L31 18Z','url(#gl)',OL,2))
    T_['reader']=(66,54,P('M8 50 L14 16 H56 L62 50Z','#2c3a4a',OL,2.4)+R(18,21,34,13,'#0a1a14',OL,1.6,1.5)+T(35,30.5,'INSERT',7,'#5affc8')+''.join(R(20+(k%3)*11,37+(k//3)*6,8,4,'#aebccc',OL,1,1) for k in range(6))+R(16,11,38,7,'#1a2430',OL,2,2)+R(20,13,30,2,'#05080c'))
    T_['heart']=(46,62,R(8,52,30,8,'#39404e',OL,2,2)+P('M23 52 V40',st=OL,w=6)+P('M23 52 V40',st='#aebccc',w=3)+P('M23 46 C2 34 2 14 14 13 Q20 12 23 19 Q27 11 34 14 C46 20 42 36 23 46Z','#d8304a',OL,2.2)+P('M23 46 C2 34 2 14 14 13 C8 24 12 38 23 46Z','#8a1a30',op=.7)+P('M18 15 Q16 4 23 4 Q31 4 29 13',st=OL,w=8)+P('M18 15 Q16 4 23 4 Q31 4 29 13',st='#ff8a7a',w=4.6)+P('M30 14 l6 -7',st=OL,w=7)+P('M30 14 l6 -7',st='#4a8ad0',w=4)+P('M29 21 q7 3 4 11 M12 22 q2 8 9 10',st='#ffb0a0',w=1.6,op=.8))
    T_['bag']=(36,56,P('M6 6 H30 V40 Q30 48 18 49 Q6 48 6 40Z','#e8f4f8',OL,2,.75)+R(13,1,10,6,'#c3d0de',OL,1.6,2)+R(15,48,6,8,'#c3d0de',OL,1.4)+P('M9 9 V38',st='#ffffff',w=2.4,op=.9))
    T_['curtain']=(168,206,''.join(P(f'M{2+i*23} 4 Q{-3+i*23} 110 {1+i*23} 200 Q{14+i*23} 207 {27+i*23} 200 Q{30+i*23} 100 {25+i*23} 4Z','url(#cur)',OL,1.8)+P(f'M{8+i*23} 10 V194',st='#c8fff4',w=1.5,op=.35) for i in range(7))+P('M2 176 Q84 184 166 176 L166 188 Q84 196 2 188Z','#f2f6ee',op=.3)+''.join(C(12+i*23,4,3.6,'none','#dfeaf2',2) for i in range(7)))
    T_['nosmoke']=(66,66,R(2,2,62,62,'#f6f8f2',OL,2.6,5)+P('M14 34 H44',st=OL,w=10)+P('M14 34 H40',st='#ffffff',w=6.4)+P('M14 34 H22',st='#e0a04a',w=6.4)+P('M47 34 q6 -4 2 -9 q-4 -5 2 -9',st='#6a7a86',w=2.4)+C(33,30,23,'none','#d8202e',5.4)+P('M17 14 L49 46',st='#d8202e',w=5.4)+T(33,63,'PATIENTS ONLY',7.3,'#b01018'))
    T_['alarm']=(60,44,P('M8 0 H52 L48 15 H12Z','#eef4f2',OL,2.2)+P('M14 4 H46',st='#ffffff',w=2)+P('M6 4 Q4 26 16 28 L15 40 Q18 45 21 40 L23 29 L24 43 Q27.5 48 31 43 L31.5 29 L34 42 Q37 46 40.5 41 L40 28 L46 34 Q51 35 50 29 L47 20 Q54 14 54 4Z','#8fe8d0',OL,2.2,.93)+P('M12 8 Q12 20 20 22 M26 30 v8',st='#e8fff8',w=2,op=.8)+P('M5 6 H55',st='#e8c84a',w=3.4))
    return T_
# ================= the workshop =================
def steel(x,y,w,h,c): return R(x,y,w,h,c,OL,2,3)
def garage():
    r=random.Random(21); o=[R(0,0,W,H,'#3a2c34')]
    for i,x in enumerate(range(0,W,26)): c=mix('#4e3b44','#3a2a34',r.random()); o+= [R(x,0,26,H,c),R(x,0,5,H,'#241a22'),R(x+5,0,2.4,H,'#8a6a68',op=.5),R(x+18,0,8,H,'#2c2028',op=.5)]     # corrugated wall
    for _ in range(40): x,y=r.randint(0,W),r.randint(0,150); o.append(P(f'M{x} {y} q{r.randint(-4,4)} 20 0 {r.randint(20,80)}',st=r.choice(('#8a4a22','#a8602a','#1e141a')),w=r.uniform(1,4),op=.28))
    # the pegboard, with a line round every tool so the girls put them back
    o+= [R(262,16,398,166,'#7a5230',OL,3,3),R(266,20,390,158,'#94683e')]+[C(276+i*13,30+j*13,1.5,'#4a2e18') for i in range(30) for j in range(12)]
    # a beam, lamps
    o+= [R(0,0,W,12,'#241c26',OL,2),R(0,9,W,3,'#6a5a68',op=.7)]
    for x in (130,460,764,1010,1200): o+= [P(f'M{x-26} 15 L{x-12} 3 H{x+12} L{x+26} 15Z','#d8641e',OL,2),R(x-20,13,40,4,'#fff2c8')]
    o.append(P('M344 21 h236 l6 7 -6 7 h-236 l-6 -7Z','#f0dcae',OL,1.8)+T(462,31.4,'SPARE HANDS.  DO NOT SHAKE.',8.6,'#7a2a14'))
    # the girls: heights, pictures, the first thing each of them ever welded
    o+= [R(14,72,16,150,'#c89a62',OL,2)]+[P(f'M14 {84+k*10} h{9 if k%2 else 14}',st='#4a2e18',w=1.6) for k in range(13)]+[P(f'M14 {y} h22',st=c,w=3)+T(37,y+3,n,8.4,c,'start') for y,c,n in ((80,'#b8f4ff','ROSIE 19'),(96,'#ffe27a','BEA 14'),(132,'#ffb0d4','PIP 9'))]
    o+= [P('M104 78 l56 -4 3 44 -56 4Z','#fbf6e8',OL,2),C(124,100,9,'none','#d8641e',2.6),P('M124 109 v10 M118 113 h12',st='#d8641e',w=2.4),P('M140 96 h12 v16 h-12Z M143 92 v4 M149 92 v4',st='#3a6ad0',w=2.2),P('M108 84 l8 -3 M155 82 q4 3 1 6',st='#ff5aa8',w=2),C(108,80,2.4,'#ff5aa8',OL,1),T(133,90,'ME AND DAD',5.6,'#8a2a5a')]
    o+= [P('M176 80 l52 5 -4 40 -52 -5Z','#eaf6ff',OL,2),P('M184 112 q8 -24 18 -6 q8 -18 16 8Z','#8ad07a','#2a6a3a',1.8),P('M198 92 l4 -6 4 6 7 1 -5 5 1 7 -7 -4 -7 4 2 -7 -5 -5Z','#ffd23a','#b87a10',1.4),C(202,82,2.4,'#ffe27a',OL,1)]
    # parts, by the drawerful
    for i in range(3):
        for j in range(4): x,y=678+i*25,142+j*20; c=('#3a6ad0','#d8641e','#3aa080','#d8b03a')[(i*3+j)%4]; o+= [R(x,y,23,18,c,OL,1.8,2),R(x+2,y+2,19,3,'#ffffff',op=.35),R(x+6,y+8,11,5,'#f4f0e4',OL,1)]
    # five eyes want a shelf
    o+= [R(884,98,230,8,'url(#wd2)',OL,2.2),P('M896 106 v14 l12 -14 M1090 106 v14 l12 -14',st=OL,w=4),T(999,119,'OCULAR.  FIVE FLAVOURS.  PLEASE DO NOT WINK.',7.2,'#ffe2b0')]
    # a hole in the wall where the welding happens
    o+= [R(1130,20,144,206,'#1a1a26',OL,3.4,4),R(1136,26,132,200,'#141c2e')]+[R(1136+i*22,26,2,200,'#24304a') for i in range(6)]
    o+= [P('M1136 172 H1268 V226 H1136Z','#2a2230',OL,2),R(1136,168,132,8,'#6a5a68',OL,2),P('M1142 168 l12 -26 h26 l8 26Z','#4a5a78',OL,2),P('M1150 158 h30',st='#aebccc',w=2)]
    # rosie, bent over something that will be somebody's knee
    o+= [P('M1268 226 V140 C1266 108 1246 96 1226 102 C1208 108 1206 128 1208 146 L1190 158 L1186 168 L1196 170 L1222 160 L1224 226Z','#2c4a7a',OL,2.4),P('M1226 102 C1208 108 1206 128 1208 146 L1190 158 L1186 168',st='#9ac8ff',w=2.8,op=.8),P('M1198 104 C1190 78 1204 58 1224 60 C1244 62 1250 84 1240 102 C1228 112 1206 114 1198 104Z','#c8302a',OL,2.4),P('M1196 84 h22 l4 16 h-22Z','#0c1014',OL,2),P('M1198 86 h17 l3 11 h-17Z','#1a6a5a'),P('M1240 72 q22 4 18 34 q-8 12 -16 2Z','#e8702a','#5a1e08',2),P('M1204 74 q6 -10 18 -10',st='#ff9a8a',w=2.6,op=.9),P('M1186 166 l-16 4',st=OL,w=9),P('M1186 166 l-16 4',st='#d8a04a',w=5.4)]
    # blueprint for the gap behind pip
    o+= [P('M892 128 h168 v76 h-168Z','#1c4a8a',OL,2.2)]+[P(f'M{892+i*14} 128 v76',st='#4a7ac0',w=.7,op=.6) for i in range(1,12)]+[P(f'M892 {128+i*13} h168',st='#4a7ac0',w=.7,op=.6) for i in range(1,6)]+[P('M906 168 h34 l10 -12 h42 l8 8 h26 M906 180 h34 l10 8 h42 l8 -10 h26 M940 168 v12 M950 156 v32 M992 156 v32 M1000 164 v14 M1026 164 l16 -6 M1026 170 h20 M1026 176 l16 7',st='#dff0ff',w=1.8),C(971,172,9,'none','#dff0ff',1.8),C(971,172,3,'#ff8a1e'),T(900,140,'RIVET',8,'#ffffff','start'),T(1052,199,'IF IT HUMS, RUN',5.8,'#9ac8ff','end')]
    # a tyre, a chain hoist
    o+= [P('M762 12 V34',st='#1a1620',w=6),P('M762 12 V34',st='#aebccc',w=2.6,x='stroke-dasharray="4 2.5"'),C(232,206,26,'#16141c',OL,2.4),C(232,206,14,'#4a4654',OL,2),C(232,206,5,'#aebccc',OL,1.4)]
    return svg(''.join(o))
def bench():
    r=random.Random(2); o=[R(0,CT,W,20,'url(#wd2)',OL,2),R(0,CT+1,W,1.8,'#ffd8a0',op=.6)]
    for _ in range(50): x=r.randint(0,W); w=r.randint(50,220); y=r.uniform(CT+3,CT+17); o.append(P(f'M{x} {y:.1f} q{w/2} {r.uniform(-1.4,1.4):.1f} {w} 0',st=r.choice(('#5a2f16','#e0a468')),w=.9,op=.5))
    for _ in range(26): x=r.randint(0,W); o.append(P(f'M{x} {r.uniform(CT+4,CT+16):.0f} l{r.randint(-14,14)} {r.randint(1,4)}',st='#3a1e10',w=r.uniform(1,2),op=.6))
    o+= [R(0,CT+18,W,8,'#1a1620',OL,1.6)]+[P(f'M{x} {CT+26} l8 -8 h14 l-8 8Z','#ffb000') for x in range(-10,W,28)]+[R(0,CT+26,W,40,'#3a3440')]
    for x in range(0,W,160): o+= [R(x+6,CT+31,148,30,'#54495a','#120c14',2),R(x+10,CT+34,140,2,'#a08aa0',op=.5),R(x+60,CT+41,40,5,'url(#stl)',OL,1.4,2)]
    o+= [P(f'M560 {CT+4} H800 L812 {CT+15} H548Z','#2a5a4a',OL,1.8),P(f'M566 {CT+6} H794 L803 {CT+13} H557Z',st='#9affd0',w=1.1,x='stroke-dasharray="6 4"',op=.8)]
    return svg(''.join(o))
def armart(i):
    """six spare arms, hand up, elbow bent. 70 wide, 112 tall; the elbow (30,98) is where they turn. No two hands say the same thing"""
    import kestrel as K
    c,d,l,g=(('#c3d2e2','#5a6a82','#ffffff','#29e6ff'),('#d8a83a','#7a5418','#fff0b0','#ff5aa8'),('#56627a','#232a3c','#a8b4d0','#ff3b4e'),('#e884b4','#8a3a64','#ffd2e8','#ffe27a'),('#5aa898','#245048','#b0f0dc','#ff8a1e'),('#c8743a','#5a260e','#ffc090','#5affc8'))[i]; x,y=30,98
    # upper arm: short, square, cut off flat, wires still in it
    o=[P(f'M62 92 q7 2 6 9 M63 98 q6 3 3 10',st=OL,w=3.6),P('M62 92 q7 2 6 9',st=g,w=1.7),P('M63 98 q6 3 3 10',st='#ffe27a',w=1.7),P(f'M{x} 88 L60 86 V107 L{x} 109Z',c,OL,2.2),P(f'M{x} 100 L60 98 V107 L{x} 109Z',d,op=.75),R(57,83,6,27,d,OL,1.8,1)]
    # forearm: wide at the elbow, two plates and a piston, narrow at the wrist
    o+=[P('M19 50 H41 L46 94 H14Z',c,OL,2.3),P('M33 50 H41 L46 94 H35Z',d,op=.7),P('M21 54 L17 90',st=l,w=2.2,op=.9),P('M17.6 64 L42.6 64 M16 76 L44 76',st=d,w=2)]
    o+=[R(25,67,10,6,'#12141e',OL,1.2,1),R(27,68.6,6,2.8,g)]
    if i in(0,4,2): o+=[P('M44 58 L50 88',st=OL,w=6),P('M44 58 L50 88',st='#aebccc',w=3),P('M47 74 L50 88',st=g,w=3.4)]
    if i==3: o+=[P('M30 79 l2.2 4.6 5 .6 -3.7 3.4 1 5 -4.5 -2.5 -4.5 2.5 1 -5 -3.7 -3.4 5 -.6Z','#ffe27a',OL,1)]
    if i==2: o+=[P('M14 92 L4 66 L17 78Z','#dfe8f2',OL,1.8)]
    o+=[P(f'M14 88 H46 L50 98 L46 110 H14 L10 98Z',d,OL,2.3),P('M16 90 H44',st=l,w=1.6,op=.6),C(x,99,4.6,'#12141e',OL,1.4),P(f'M{x-3} 99 h6 M{x} 96 v6',st=l,w=1.5),R(17,45,26,8,d,OL,2,2),P('M20 47.4 H40',st=l,w=1.4,op=.7)]
    kind,rot,flip=(('open',-6,1),('thumb',0,1),('claw',0,1),('open',8,-1),('two',4,1),('open',0,1))[i]
    if kind=='thumb': o.append(f'<g transform="translate({x},33)">'+P('M-4 -8 L-6 -25 Q-4 -31 1 -29 Q4 -28 4 -23 L6 -9Z',c,OL,2.2)+P('M-14 -9 Q-16 -11 -11 -12 H11 Q17 -11 16 -6 Q19 -2 15 1 Q18 5 13 8 Q14 14 7 14 H-9 Q-15 13 -14 6Z',c,OL,2.2)+P('M2 -5 H15 M3 1.4 H15 M2 8 H13',st=d,w=1.9)+P('M-11 -8 q5 -2 10 -1 M-3 -24 l1 12',st=l,w=1.8)+'</g>')
    elif kind=='claw': o.append(f'<g transform="translate({x},34)">'+''.join(P(f'M{a} -2 L{b} -14 L{e} -27 L{h} -33 L{e+(3 if e<0 else -3 if e>0 else 4)} -18 L{a+(5 if a<=0 else -5)} 0Z',c,OL,2.2)+C(b,-14,2.8,d,OL,1.3) for a,b,e,h in ((-9,-20,-17,-7),(9,20,17,7)))+P('M-5 0 L-6 -20 L0 -34 L6 -20 L5 0Z',c,OL,2.2)+P('M0 -30 V-4',st=l,w=1.6)+P('M-15 -5 H15 L12 11 H-12Z',d,OL,2.2)+C(0,3,5,'#12141e',OL,1.4)+C(0,3,2.8,g)+'</g>')
    elif kind=='two': o.append(f'<g transform="translate({x},34) rotate({rot}) scale(1.06)">'+P('M-11 10 L-13 -4 Q-14 -11 -9 -14 L-12 -32 Q-11 -38 -6 -36 L-1 -16 L6 -35 Q10 -39 13 -33 L8 -13 Q16 -12 15 -4 L13 8 Q8 14 -2 13Z',c,OL,2.2)+P('M9 -12 Q2 -10 2 -3 Q8 0 15 -3 M2 -3 Q2 5 13 4',st=d,w=1.9)+P('M-12 -3 Q-6 -8 2 -4 Q4 1 -2 3 Q-8 3 -12 2Z',mix(c,'#ffffff',.25),OL,1.7)+P('M-8 -31 l2 12 M9 -30 l-4 11',st=l,w=1.6)+'</g>')
    else: o.append(K.hand0(x,36,rot,kind,c,1.06 if kind=='open' else 1.1,flip))
    return ''.join(o)
def garagethings():
    T_={}
    for i in range(6): T_[f'arm{i}']=(70,114,armart(i))
    T_['vise']=(64,60,P('M14 58 L20 40 H48 L54 58Z','#2a5aa0',OL,2.4)+P('M20 40 H32 L28 58 H14Z','#5a8ad8',op=.8)+R(10,8,44,10,'#3a6ab8',OL,2.2,2)+R(10,34,44,10,'#3a6ab8',OL,2.2,2)+R(12,10,40,2.4,'#8ab4f0',op=.8)+P('M32 8 V0 M22 1 H42',st=OL,w=6)+P('M32 8 V0 M22 1 H42',st='#c3d0de',w=3))
    for k,f in enumerate(((0,0,0,0),(0,0,-3,-9),(-3,-9,-3,0),(-8,-4,0,0))):
        o=P('M0 8 H26 V27 H0Z','#9fb4cc',OL,2.2)+P('M0 20 H26 V27 H0Z','#5a6a82',op=.8)+P('M8 9 V26 M14 9 V26',st='#5a6a82',w=1.8)+P('M26 6 Q42 2 52 9 Q58 14 56 24 L50 29 L28 29Z','#c3d2e2',OL,2.3)+P('M30 9 Q40 5 50 11',st='#ffffff',w=2)
        for q in range(4): x0,y0=34+q*6.4,20+q*.6; y1=36+f[q]; o+=P(f'M{x0:.1f} {y0:.1f} L{x0+5+(-f[q])*.5:.1f} {y0+7+f[q]*.6:.1f} L{x0+6+(-f[q])*.5:.1f} {y1}',st=OL,w=8)+P(f'M{x0:.1f} {y0:.1f} L{x0+5+(-f[q])*.5:.1f} {y0+7+f[q]*.6:.1f} L{x0+6+(-f[q])*.5:.1f} {y1}',st='#c3d2e2' if q%2 else '#aebed2',w=4.8)
        T_[f'fing{k}']=(74,42,o)
    T_['box']=(104,54,P('M30 16 V7 H74 V16',st=OL,w=8)+P('M30 16 V7 H74 V16',st='#aebccc',w=4)+R(4,16,96,36,'url(#red)',OL,2.4,3)+R(4,16,96,9,'#e8584a',OL,1.8,2)+R(44,22,16,9,'url(#br)',OL,1.6,2)+P('M14 44 l9 -12 3 5 7 -7 -1 10 6 -1 -12 9Z','#ffffff',op=.9)+T(74,45,'BEA. HANDS OFF.',4.8,'#ffe2b0'))
    T_['sign']=(112,42,P('M4 8 L108 4 L109 34 L6 38Z','#e8c48a',OL,2.4)+P('M8 14 h94',st='#b88a4a',w=1,op=.6)+T(56,20,'YOU BREAK IT',10.2,'#5a1e10')+T(56,32,'SHE FIXES IT. SHE BILLS.',6.4,'#8a3a1a')+screw(11,13,'#8a8a92')+screw(101,10,'#8a8a92'))
    T_['mug']=(42,38,P('M28 12 q12 -1 10 9 q-2 8 -11 7',st=OL,w=6)+P('M28 12 q12 -1 10 9 q-2 8 -11 7',st='#ffe27a',w=3)+P('M4 5 H30 L28 36 H6Z','#ffe27a',OL,2)+P('M4 5 H11 L11 36 H6Z','#b88a2a',op=.7)+R(5,4,24,4,'#3a2014',OL,1.2)+T(17,20,'No.1',7.5,'#a8283a')+T(17,29,'DAD',8.4,'#a8283a'))
    T_['jar']=(54,64,P('M8 16 Q4 22 5 30 V56 Q5 62 12 62 H42 Q49 62 49 56 V30 Q50 22 46 16Z','#bfeaf0',OL,2.2,.4)+P('M7 46 Q27 38 47 46 V56 Q47 60 42 60 H12 Q7 60 7 56Z','url(#br)',OL,1.5)+''.join(C(12+k*6,47-(k%3)*3,4,'#ffe27a','#7a5420',1.2) for k in range(6))+R(9,24,36,16,'#fbf6e8',OL,1.6,1)+T(27,31,'COLLEGE',6.6,'#a8283a')+T(27,38,'(ROSIE)',5,'#5a4a3a')+R(7,7,40,11,'#8a5a34',OL,2,2)+R(18,8.4,18,3.4,'#1a0e08')+P('M10 28 V52',st='#ffffff',w=2.6,op=.7))
    T_['iron']=(74,40,P('M8 38 H40 L36 30 H14Z','#39404e',OL,2)+''.join(C(24,26-k*5,7-k*.6,'none','#aebccc',2) for k in range(4))+P('M26 24 L46 10',st=OL,w=6)+P('M26 24 L46 10',st='#ff9a4a',w=3)+P('M46 10 L66 0',st=OL,w=11)+P('M46 10 L66 0',st='#3a9ac0',w=7))
    T_['plait']=None; del T_['plait']
    T_['jarglass']=(40,70,P('M6 14 Q2 20 3 28 V60 Q3 67 10 67 H30 Q37 67 37 60 V28 Q38 20 34 14Z','#0c2a34',OL,2.4,.82)+P('M5 24 H35 V60 Q35 65 30 65 H10 Q5 65 5 60Z','#3a8a98',op=.45))
    T_['jarlid']=(40,70,P('M8 26 V58',st='#ffffff',w=3.4,op=.75)+P('M32 30 V46',st='#ffffff',w=1.8,op=.5)+R(5,4,30,11,'url(#br)',OL,2,2.5)+P('M9 8 H31',st='#fff8d8',w=1.6,op=.9))
    T_['eye']=(30,30,C(15,15,13.4,'#f6f2ee',OL,2)+P('M4 20 Q15 32 26 20 Q24 28 15 28.4 Q6 28 4 20Z','#b89aa8',op=.6)+P('M3 12 q4 2 5 6 M27 11 q-4 3 -4 7 M8 25 q3 -3 6 -2',st='#e0506a',w=1,op=.7)+C(9.5,8.5,2.8,'#ffffff'))
    return T_
def lit(im,lamps,base,warm,cool,amp=.86,drop=110,extra=()):
    a=np.asarray(im.convert('RGB'),float); yy,xx=np.mgrid[0:H,0:W].astype(float); L=np.full((H,W),base)
    for x0,x1 in lamps: m,w=(x0+x1)/2,(x1-x0)/2; L+=amp*np.exp(-((yy-8)/drop)**2)*np.clip(1.25-((xx-m)/(w*1.15))**4*.9,0,1)
    for x,y,rx,ry,k in extra: L+=k*np.exp(-(((xx-x)/rx)**2+((yy-y)/ry)**2))
    k=np.clip(L,0,1)[...,None]; return np.clip(a*np.clip(L,0,1.3)[...,None]*(np.array(warm)*k+np.array(cool)*(1-k)),0,255)
def atlas(T_,rim=False):
    its=[v for v in T_.values()]; mh=max(v[1] for v in its); mw=max(v[0] for v in its); ims=shoot([svg(v[2],v[0],v[1]) for v in its],(mw,mh)); at=Image.new('RGBA',(sum(v[0]+1 for v in its),mh)); idx={}; x=0
    for (n,(w,h,_)),im in zip(T_.items(),ims):
        a=im.crop((0,0,w*3,h*3)); at.paste(bake(a,w,h,rim) if n not in('jarglass','jarlid','bag') else a.resize((w,h),Image.LANCZOS),(x,0)); idx[n]=[x,0,w,h]; x+=w+1
    return at,idx
if __name__=='__main__':
    wd,wc,gd,gc=[i.resize((W,H),Image.LANCZOS) for i in shoot([ward(),wardcounter(),garage(),bench()],(W,H))]
    cnt=lambda im: finish2(np.clip(np.asarray(im.convert('RGBA'),float)[CT-2:,:,:3]*(.56+.42*np.exp(-((np.arange(W)[None,:,None]-740)/330.)**2)),0,255),64)
    finish2(lit(wd,((30,230),(290,620),(660,870),(896,1256)),.36,(.92,1.04,1.0),(.45,.78,1.02),.62,120,((764,120,190,120,.22),))).save('assets/fine_room.png'); cnt(wc).save('assets/fine_counter.png')
    finish2(lit(gd,((40,220),(300,620),(670,860),(900,1110)),.30,(1.1,.95,.8),(.7,.66,1.05),.78,112,((764,120,200,120,.3),(1180,150,70,70,.16)))).save('assets/chrome_room.png'); cnt(gc).save('assets/chrome_counter.png')
    for k,T_ in (('fine',wardthings()),('chrome',garagethings())):
        at,idx=atlas(T_); at.quantize(128,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(f'assets/{k}_things.png'); json.dump(idx,open(f'assets/{k}_things.json','w'))
    import os; print({f:os.path.getsize('assets/'+f)//1024 for f in os.listdir('assets') if f.startswith(('fine_','chrome_','pip_')) and f.endswith('png')})
