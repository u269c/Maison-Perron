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
def rails(st):
    """the track between each pair of neighbouring stations, read off the same drawing: [from, to, line, length, points]"""
    s = open('map.svg').read(); out = []; cols = []
    for d, col in re.findall(r'<path d="([^"]+)" fill="none" stroke="(#\w+)" stroke-width="5"', s):
        pts = []; x = y = 0.
        for c, a in re.findall(r'([MLHVZ])([^MLHVZ]*)', d):
            n = [float(v) for v in re.findall(r'-?[\d.]+', a)]
            if c == 'Z': pts.append(pts[0]); continue
            if c == 'H': x = n[0]
            elif c == 'V': y = n[0]
            else: x, y = n
            pts.append((x, y))
        at = [0.]
        for p, q in zip(pts, pts[1:]): at.append(at[-1] + math.dist(p, q))
        stops = []
        for name, v in st.items():          # how far along the line is each station, if it is on it at all
            for i, (p, q) in enumerate(zip(pts, pts[1:])):
                L = math.dist(p, q); k = max(0, min(1, ((v[0] - p[0]) * (q[0] - p[0]) + (v[1] - p[1]) * (q[1] - p[1])) / L ** 2))
                if math.dist((p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k), v[:2]) < 1: stops.append((at[i] + L * k, name)); break
        stops.sort(); loop = pts[0] == pts[-1]; pairs = list(zip(stops, stops[1:])) + ([(stops[-1], (stops[0][0] + at[-1], stops[0][1]))] if loop else [])
        for (a, na), (b, nb) in pairs:
            mid = [pts[i % (len(pts) - 1)] if loop else pts[i] for i in range(len(pts) * 2) if a + .5 < (at[i] if i < len(at) else at[-1] + at[(i - len(at) + 1) % len(at)] if loop else 1e9) < b - .5]
            out.append([na, nb, len(cols), round(b - a, 1), [list(st[na][:2])] + [list(m) for m in mid] + [list(st[nb][:2])]])
        cols.append(col)
    return dict(e=out, c=cols)
# ---- three shop interiors, 640x360
def mixc(a, b, t):
    a, b = a.lstrip('#'), b.lstrip('#'); return '#%02x%02x%02x' % tuple(int(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t) for i in (0, 2, 4))
