import ast, json, re, random, math, base64
from PIL import Image, ImageFilter, ImageDraw
from art import *
import art3
from art3 import figure, HERO, IDLE, P, S as GS, GOON
# ---- avatar: record the approved drawings as primitives, split into swappable parts
class Rec:
    c, h, a, dim = 0, 1, 2, 3
    def __init__(s, *k): s.o = []
    def pl(s, pts, col=0, fill=True): s.o.append(['p', [list(map(float, p)) for p in pts], col or 0, 1 if fill else 0])
    def ln(s, pts, col=0, w=2): s.o.append(['l', [list(map(float, p)) for p in pts], col or 0, w])
    def ov(s, x0, y0, x1, y1, col=0, fill=True): s.o.append(['o', [x0, y0, x1, y1], col or 0, 1 if fill else 0])
    def dot(s, x, y, r=1, col=1): s.o.append(['d', [x, y, r], 1 if col is None else col])
    def zig(s, x0, x1, y, amp=2, step=4, col=0): s.ln([(x0 + i * step, y + (amp if i % 2 else -amp)) for i in range(int((x1 - x0) / step) + 1)], col, 1)
    def tx(s, x, y, t, col=1): s.o.append(['t', [x, y], 1 if col is None else col, t])
    def legs(s, y=62, boots=True, spur=False):
        for x in (27, 37):
            s.ln([(x, y), (x, 76)])
            if boots: s.pl([(x - 3, 72), (x + 2, 72), (x + 2, 78), (x + 6, 78), (x + 6, 80), (x - 3, 80)])
            if spur: s.dot(x - 4, 78, 1.2, s.h)
PARTS = {
 'drifter': dict(legs=[2], body=[3, 4, 5, 6, 7, 12], extra=[8, 9, 10, 11], head=list(range(13, 22)), hat=[22, 23, 24, 25, 26], pet=[27, 28]),
 'sysop': dict(legs=[1], body=list(range(2, 11)), extra=[11, 12, 13, 14], head=list(range(15, 24)) + [28, 29], hat=[24, 25, 26, 27], pet=list(range(30, 36))),
 'ronin': dict(legs=[1, 2, 3, 4], body=list(range(6, 13)), extra=[13, 14, 15], head=list(range(16, 23)), hat=[23, 24, 25, 26], pet=[28, 29, 30]),
 'bonehead': dict(legs=[1, 2], body=list(range(3, 13)), extra=[13, 14, 15, 16], head=list(range(17, 25)), hat=[25, 26, 27, 28, 29], pet=[30, 31, 32]),
 'ninelives': dict(legs=[3], body=list(range(7, 15)), extra=[4, 5, 6], head=list(range(15, 26)), hat=[26, 27, 28], pet=[29, 30, 31, 32]),
 'witch': dict(legs=[], body=[5, 6, 8, 9], extra=[1, 2, 3, 4], head=list(range(10, 17)), hat=[17, 18, 19, 20], pet=[24, 25, 26])}
def avatar_parts():
    src = open('art4.py').read(); t = ast.parse(src); out = dict(legs=[], body=[], extra=[], head=[], hat=[], pet=[])
    for f in t.body:
        if isinstance(f, ast.FunctionDef) and f.name in PARTS:
            for k, ids in PARTS[f.name].items():
                a = Rec(); m = ast.Module(body=[f.body[i] for i in ids], type_ignores=[]); exec(compile(m, 'x', 'exec'), dict(a=a, abs=abs, range=range, hasattr=lambda o, n: False)); out[k].append(a.o)
    def rnd(o): return [rnd(x) for x in o] if isinstance(o, list) else (round(o, 1) if isinstance(o, float) else o)
    return rnd(out)
def map_svg():
    t = open('map.svg').read(); i = t.index('<svg'); j = t.index('</svg>') + 6; s = t[i:j]
    names = re.findall(r'<text x="([\d.]+)" y="([\d.]+)"[^>]*?(?:text-anchor="(\w+)")?[^>]*>([^<]*)', s); cs = [(float(a), float(b)) for a, b, r in re.findall(r'<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"', s)]
    s2 = re.sub(r'<text.*?</text>', '', s, flags=re.S); k = s2.find('<circle cx="120" cy="380" r="15"'); s2 = s2[:k] + '</svg>' if k > 0 else s2
    if 'xmlns=' not in s2: s2 = s2.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"', 1)
    s2 = re.sub(r'<svg[^>]*>', '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="660" viewBox="0 0 800 660">', s2, 1)
    lab = [[float(x), float(y), n.replace('&amp;', '&')] for x, y, a, n in names]; st = {}
    for x, y, n in lab:
        if not cs or n == 'YOU' or n.isupper(): continue
        b = min(cs, key=lambda c: math.hypot(c[0] - x, c[1] - y)); st[n] = [b[0], b[1], x, y]
    return 'data:image/svg+xml;base64,' + base64.b64encode(s2.encode()).decode(), st, [l for l in lab if l[2].isupper() and l[2] != 'YOU']
# ---- three shop interiors, 640x360
def room(wall, floor, rim):
    L = Layer(W, H) if 'W' in globals() else Layer(640, 360); L.rect(0, 0, 640, 262, wall); L.rect(0, 262, 640, 360, floor); L.rect(0, 260, 640, 262, rim, True)
    for x in range(-200, 900, 52): L.line([(320 + (x - 320) * .6, 262), (x, 360)], mixc(floor, '#ffffff', .06))
    for i, y in enumerate((274, 292, 318)): L.line([(0, y), (640, y)], mixc(floor, '#ffffff', .05))
    return L
def mixc(a, b, t):
    a, b = a.lstrip('#'), b.lstrip('#'); return '#%02x%02x%02x' % tuple(int(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t) for i in (0, 2, 4))
def clerk(st, pose=None, s=2): return figure(pose or IDLE, .6, s, st).transpose(Image.FLIP_LEFT_RIGHT)
def armory(guns):
    r = random.Random(2); L = room('#161226', '#221a30', '#ffb000')
    for x in range(0, 640, 32): L.line([(x, 0), (x, 260)], '#1c1730')
    for x0 in (24, 232, 440):
        L.rect(x0, 34, x0 + 178, 196, '#0e0b1a'); L.rect(x0, 34, x0 + 178, 36, '#ffb000', True)
        for y in range(44, 190, 8):
            for x in range(x0 + 6, x0 + 174, 8): L.rect(x, y, x + 2, y + 2, '#221c38')
    L.rect(0, 232, 640, 300, '#3a2418'); L.rect(0, 228, 640, 234, '#8a5a2e'); L.rect(0, 234, 640, 236, '#ffd27a', True)
    for x in range(8, 640, 62): L.rect(x, 242, x + 54, 292, '#2a1810'); L.rect(x + 3, 245, x + 51, 289, '#341e14')
    L.text(36, 204, 'NO REFUNDS. NO RETURNS. SOME SURVIVORS.', '#ffb000'); L.text(470, 204, 'CREDIT: HA', '#29e6ff')
    im = L.final(1.0).convert('RGBA'); n = 0
    for x0 in (24, 232, 440):
        for row in range(3):
            for c in range(2):
                g = guns[(n * 7) % len(guns)]; n += 1; q = g.resize((int(g.width * .33), int(g.height * .33)), Image.LANCZOS); im.alpha_composite(q, (x0 + 8 + c * 86, 46 + row * 48))
    cl = clerk(GS(coat='#2e3a2a', coatl='#7a8a5a', coatd='#161c14', lining='#ffb000', skin='#8a5a3c', skind='#5a3826', hair='#2a2018', hairl='#8a7a6a', haird='#140e0a', head='hero', torso='vest', weapon=None), P(lean=0, aF=(24, 60), aB=(-24, 40)))
    base = im.copy(); base.alpha_composite(cl, (462, 24)); fr = im.crop((0, 226, 640, 360)); base.paste(fr, (0, 226)); return base
def clinic():
    L = room('#0f2230', '#15303c', '#5affc8')
    for x in range(0, 640, 40):
        for y in range(0, 260, 40): L.rect(x + 1, y + 1, x + 39, y + 39, '#122a3a' if (x // 40 + y // 40) % 2 else '#102634')
    L.rect(36, 30, 190, 150, '#08141c'); L.rect(40, 34, 186, 146, '#0a2430')
    for k in range(4): pts = [(44 + i * 4, 58 + k * 24 + (-9 if i % 12 == 5 else 7 if i % 12 == 6 else 0)) for i in range(36)]; L.line(pts, ('#5affc8', '#ff5aa8', '#29e6ff', '#ffd27a')[k], 1, True)
    L.rect(286, 22, 354, 34, '#ff3b5e', True); L.rect(314, 0, 326, 62, '#ff3b5e', True); pass
    L.rect(232, 190, 430, 206, '#dfeaf2'); L.rect(232, 206, 430, 214, '#7a93a6'); L.rect(240, 214, 246, 282, '#5a6d80'); L.rect(416, 214, 422, 282, '#5a6d80'); L.rect(236, 172, 280, 192, '#ffffff'); L.rect(300, 184, 430, 192, '#3a9ac0')
    L.line([(452, 282), (452, 96), (470, 96)], '#9fb4c4', 2); L.rect(462, 100, 480, 134, '#ffd0e0'); L.rect(464, 112, 478, 132, '#ff5aa8', True); L.line([(470, 134), (466, 170), (430, 190)], '#ffb0d4', 1)
    L.ell((120, 168, 210, 196), '#1c3a4a'); L.line([(165, 180), (165, 282)], '#9fb4c4', 3); L.line([(165, 176), (224, 118), (252, 126)], '#9fb4c4', 4); L.rect(244, 120, 268, 136, '#c8d8e4'); L.rect(248, 136, 264, 139, '#ffffff', True)
    for i in range(7): L.rect(506 + (i % 4) * 30, 40 + (i // 4) * 50, 528 + (i % 4) * 30, 74 + (i // 4) * 50, '#0a1c26'); L.rect(511 + (i % 4) * 30, 48 + (i // 4) * 50, 523 + (i % 4) * 30, 72 + (i // 4) * 50, ('#ff5aa8', '#7dffab', '#c58bff', '#ffd27a')[i % 4], True)
    im = L.final(1.0).convert('RGBA'); im.alpha_composite(clerk(GS(coat='#e8f2f6', coatl='#ffffff', coatd='#9fb4c4', lining='#5affc8', pant='#2a8a90', pantd='#145058', skin='#c89070', skind='#8a5a44', hair='#3a2a5a', hairl='#8a6ad0', haird='#1a1030', head='long', torso='coat', weapon=None, tail=.5)), (420, 46)); return im
def garage():
    L = room('#1c1620', '#241e26', '#ff8a1e')
    for x in range(0, 640, 46): L.rect(x, 0, x + 3, 260, '#26202c')
    for x in range(0, 640, 24): L.rect(x, 252, x + 12, 260, '#ffb000')
    pass
    L.rect(0, 62, 640, 66, '#4a4450')
    for i, x in enumerate((60, 120, 180, 420, 480, 540, 596)):                     # arms on hooks
        c = ('#c3d2e2', '#8a93b8', '#d8b04a', '#c3d2e2', '#5a6478', '#c8402a', '#8a93b8')[i]; d_ = mixc(c, '#05060c', .5); L.line([(x, 66), (x, 80)], '#8a8494', 2); L.ell((x - 9, 78, x + 9, 96), c); L.rect(x - 6, 92, x + 6, 126, d_); L.rect(x - 4, 92, x + 2, 126, c); L.ell((x - 7, 122, x + 7, 136), d_); L.rect(x - 5, 134, x + 5, 166, c); L.rect(x + 1, 134, x + 5, 166, d_); L.rect(x - 2, 142, x, 158, ('#29e6ff', '#ff8a1e')[i % 2], True)
        for k in range(4): L.rect(x - 6 + k * 3, 166, x - 4 + k * 3, 178 - (k % 2) * 3, c)
    L.rect(210, 196, 470, 206, '#6a5a4a'); L.rect(210, 206, 470, 210, '#3a3028'); L.rect(222, 210, 230, 290, '#3a3028'); L.rect(450, 210, 458, 290, '#3a3028')
    L.ell((300, 172, 330, 196), '#c3d2e2'); L.rect(326, 178, 384, 192, '#8a93b8'); L.ell((380, 174, 404, 196), '#c3d2e2'); L.rect(340, 182, 372, 186, '#29e6ff', True)
    for k in range(18): a = random.Random(k).uniform(-2.6, -.4); q = random.Random(k + 9).uniform(10, 46); L.line([(322, 176), (322 + q * math.cos(a), 176 + q * math.sin(a))], '#ffe9a8', 1, True)
    L.rect(232, 80, 400, 158, '#0c0a12'); L.rect(236, 84, 396, 154, '#101a24')
    for i in range(5): cx_ = 256 + i * 30; c = ('#49d8ff', '#ff8a3c', '#c07aff', '#5affc8', '#ffd27a')[i]; L.ell((cx_ - 11, 104, cx_ + 11, 126), '#05060c'); L.ell((cx_ - 9, 106, cx_ + 9, 124), c, True); L.ell((cx_ - 3, 112, cx_ + 3, 118), '#05060c')
    L.text(262, 136, 'OCULAR · 5 FLAVOURS', '#cfd6f5')
    im = L.final(1.0).convert('RGBA'); im.alpha_composite(clerk(GS(coat='#3a5a8a', coatl='#7aa0d8', coatd='#1c2e4a', lining='#ff8a1e', pant='#3a4a6a', pantd='#1e2840', skin='#e0a880', skind='#a87858', hair='#ff8a1e', hairl='#ffd27a', haird='#a04a10', head='hardhat', torso='vest', weapon=None)), (478, 46)); return im
