"""A small painting kit for the 1280x720 streets. Everything is in real pixels; the pavement is at y = 600."""
import base64, io, math, os, random, re
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
from art import BAYER, mix, rgb
W, H, B = 2560, 720, 600
_F = {}
def font(size, wt=700, mono=False):
    k = (size, wt, mono)
    if k not in _F:
        css = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts.css')).read(); fam = 'IBM Plex Mono' if mono else 'Chakra Petch'
        m = re.search(r"font-family:'" + fam + r"';font-weight:" + str(wt) + r";src:url\([\"']?data:[^,]*,([^)\"']+)", css); _F[k] = ImageFont.truetype(io.BytesIO(base64.b64decode(m.group(1))), size)
    return _F[k]
def C(c, k=1.0):
    c = rgb(c) if isinstance(c, str) else c; return tuple(int(min(255, v * k)) for v in c[:3])
def dk(c, t=.4): return mix(c, '#000000', t)
def lt(c, t=.3): return mix(c, '#ffffff', t)

class Cv:
    """a picture and the light that comes off it; anything painted over a lamp also covers its light"""
    def __init__(s, w=W, h=H):
        s.w, s.h = w, h; s.img = Image.new('RGBA', (w, h)); s.em = Image.new('RGB', (w, h)); s._d()
    def _d(s): s.d = ImageDraw.Draw(s.img); s.e = ImageDraw.Draw(s.em); s.d.fontmode = '1'
    def r(s, x0, y0, x1, y1, c, g=0):
        x0, y0, x1, y1 = int(x0), int(y0), int(x1), int(y1)
        if x1 <= x0 or y1 <= y0: return
        s.d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=C(c) + (255,)); s.e.rectangle([x0, y0, x1 - 1, y1 - 1], fill=C(c, g))
    def p(s, pts, c, g=0): s.d.polygon([(int(a), int(b)) for a, b in pts], fill=C(c) + (255,)); s.e.polygon([(int(a), int(b)) for a, b in pts], fill=C(c, g))
    def l(s, pts, c, w=1, g=0): q = [(int(a), int(b)) for a, b in pts]; s.d.line(q, fill=C(c) + (255,), width=w); s.e.line(q, fill=C(c, g), width=w)
    def o(s, x0, y0, x1, y1, c, g=0): s.d.ellipse([int(x0), int(y0), int(x1), int(y1)], fill=C(c) + (255,)); s.e.ellipse([int(x0), int(y0), int(x1), int(y1)], fill=C(c, g))
    def t(s, x, y, tx, c, size=16, g=0, wt=700, mono=False, mid=False, stroke=0, fit=0):
        while fit and size > 8 and font(size, wt, mono).getlength(tx) > fit: size -= 1; y += .6
        f = font(size, wt, mono); x = int(x - f.getlength(tx) / 2) if mid else int(x); s.d.text((x, int(y)), tx, fill=C(c) + (255,), font=f, stroke_width=stroke)
        if g: s.e.text((x, int(y)), tx, fill=C(c, g), font=f, stroke_width=stroke)
        return f.getlength(tx)
    def a(s, x0, y0, x1, y1, c, al):            # a see-through veil over what is there
        x0, y0, x1, y1 = [int(v) for v in (max(0, x0), max(0, y0), min(s.w, x1), min(s.h, y1))]
        if x1 <= x0 or y1 <= y0: return
        b = s.img.crop((x0, y0, x1, y1)); v = Image.new('RGBA', b.size, C(c) + (255,)); m = b.split()[3]; out = Image.blend(b, v, al); out.putalpha(m); s.img.paste(out, (x0, y0)); s._d()
    def mul(s, x0, y0, x1, y1, f):              # f(yy, xx, h, w) gives a brightness for every pixel
        x0, y0, x1, y1 = [int(v) for v in (max(0, x0), max(0, y0), min(s.w, x1), min(s.h, y1))]
        if x1 <= x0 or y1 <= y0: return
        b = np.asarray(s.img.crop((x0, y0, x1, y1))).astype(float); hh, ww = b.shape[:2]; yy, xx = np.mgrid[0:hh, 0:ww]; b[:, :, :3] = np.clip(b[:, :, :3] * f(yy, xx, hh, ww)[:, :, None], 0, 255); s.img.paste(Image.fromarray(b.astype(np.uint8), 'RGBA'), (x0, y0)); s._d()
    def shade(s, x0, y0, x1, y1, top=1.1, bot=.75): s.mul(x0, y0, x1, y1, lambda yy, xx, h, w: np.floor((top + (bot - top) * yy / max(1, h)) * 24 + BAYER[yy % 4, xx % 4]) / 24)
    def grime(s, x0, y0, x1, y1, rng, n=8, k=.82):   # runs of dirt from the top, and a few chips
        rs = np.random.RandomState(rng.randrange(1 << 30))
        def f(yy, xx, h, w):
            m = np.ones((h, w))
            for _ in range(n):
                x = rs.randint(0, max(1, w)); ww = rs.randint(1, 5); y = rs.randint(0, max(1, h // 2)); m[y:y + rs.randint(h // 6 + 1, h // 2 + 3), x:x + ww] *= k
            m[rs.rand(h, w) < .012] *= 1.25; m[rs.rand(h, w) < .012] *= .75; return m
        s.mul(x0, y0, x1, y1, f)
    def glowbox(s, x0, y0, x1, y1, c, g=.5, top=1.0, bot=.55):       # a lit room: bright above, dim below
        s.r(x0, y0, x1, y1, c, g); s.shade(x0, y0, x1, y1, top, bot)
    def final(s, k=1.0):
        pad = 60; e = Image.new('RGB', (s.w + pad * 2, s.h)); e.paste(s.em, (pad, 0)); e.paste(s.em.crop((s.w - pad, 0, s.w, s.h)), (0, 0)); e.paste(s.em.crop((0, 0, pad, s.h)), (s.w + pad, 0)); gl = np.zeros((s.h, s.w, 3))
        for rad, q in ((2, .35), (7, .5), (22, .62)): gl += np.asarray(e.filter(ImageFilter.GaussianBlur(rad)), float)[:, pad:-pad] * q
        gl = np.clip(gl * k, 0, 235); a = np.asarray(s.img, float); al = a[:, :, 3:] / 255; yy, xx = np.mgrid[0:s.h, 0:s.w]; t = BAYER[yy % 4, xx % 4][:, :, None]
        gl = np.floor(gl / 10 + t * .92) * 10                                             # light falls off in dithered steps
        rgbv = a[:, :, :3] * al; rgbv = 255 - (255 - rgbv) * (255 - gl) / 255; ga = np.clip(gl.max(axis=2, keepdims=True) * 1.25, 0, 255); A = np.maximum(a[:, :, 3:], ga)
        out = np.where(al > .99, rgbv, np.where(A > 0, rgbv / np.maximum(A / 255, 1e-3), 0)); out = np.floor(np.clip(out, 0, 255) / 6) * 6
        return Image.fromarray(np.concatenate([np.clip(out, 0, 255), A], axis=2).astype(np.uint8), 'RGBA')

# ---------- surfaces ----------
def brick(c, x0, y0, x1, y1, col, r, bw=14, bh=7):
    c.r(x0, y0, x1, y1, col); m = dk(col, .42)
    for j, y in enumerate(range(int(y0), int(y1), bh)):
        for x in range(int(x0) - (bw // 2 if j % 2 else 0), int(x1), bw):
            q = r.random()
            if q < .2: c.r(max(x0, x), y, min(x1, x + bw), min(y1, y + bh), mix(col, '#000000' if q < .1 else '#ffffff', .09 if q > .1 else .16))
            if x > x0: c.r(x, y, x + 1, min(y1, y + bh), m)
        c.r(x0, y, x1, y + 1, m)
def tile(c, x0, y0, x1, y1, col, r, n=10, grout=.35):
    c.r(x0, y0, x1, y1, col)
    for y in range(int(y0), int(y1), n):
        for x in range(int(x0), int(x1), n):
            q = r.random()
            if q < .16: c.r(x, y, min(x1, x + n), min(y1, y + n), lt(col, .14) if q < .07 else dk(col, .2))
    for y in range(int(y0), int(y1), n): c.r(x0, y, x1, y + 1, dk(col, grout))
    for x in range(int(x0), int(x1), n): c.r(x, y0, x + 1, y1, dk(col, grout))
def plank(c, x0, y0, x1, y1, col, r, n=12, vert=False):
    c.r(x0, y0, x1, y1, col)
    if vert:
        for x in range(int(x0), int(x1), n): c.r(x, y0, min(x1, x + n), y1, mix(col, '#000000', r.random() * .22)); c.r(x, y0, x + 1, y1, dk(col, .5)); [c.r(x + r.randint(2, max(3, n - 2)), (yy := r.uniform(y0, y1)), x + 3, min(y1, yy + r.randint(6, 26)), dk(col, .3)) for _ in range(2)]
    else:
        for y in range(int(y0), int(y1), n): c.r(x0, y, x1, min(y1, y + n), mix(col, '#000000', r.random() * .2)); c.r(x0, y, x1, y + 1, lt(col, .1)); c.r(x0, min(y1 - 1, y + n - 1), x1, min(y1, y + n), dk(col, .5))
def panel(c, x0, y0, x1, y1, col, r, pw=60, ph=46):
    c.r(x0, y0, x1, y1, col)
    for y in range(int(y0), int(y1), ph):
        for x in range(int(x0), int(x1), pw):
            X, Y = min(x1, x + pw), min(y1, y + ph); c.r(x, y, X, Y, mix(col, '#000000', r.random() * .14)); c.r(x, y, X, y + 1, lt(col, .16)); c.r(x, y, x + 1, Y, lt(col, .1)); c.r(x, Y - 2, X, Y, dk(col, .45)); c.r(X - 2, y, X, Y, dk(col, .45))
            if pw > 30: [c.r(a, b, a + 2, b + 2, lt(col, .25)) for a in (x + 5, X - 8) for b in (y + 5, Y - 8)]
SURF = dict(brick=brick, tile=tile, plank=plank, panel=panel, vplank=lambda c, a, b, x, y, col, r: plank(c, a, b, x, y, col, r, 12, True))

# ---------- signs ----------
def kanji(c, x, y, g, col, r, glow=.6, w=2):
    """not writing, but it looks like some"""
    L = lambda a, b, e, f: c.l([(x + a * g, y + b * g), (x + e * g, y + f * g)], col, w, glow); k = r.randint(0, 5)
    if k == 0: L(.1, .2, .9, .2); L(.5, 0, .5, 1); L(.15, .55, .85, .55); L(.5, .55, .1, .95); L(.5, .55, .9, .95)
    elif k == 1: [L(*q) for q in ((.15, .1, .85, .1), (.15, .1, .15, .5), (.85, .1, .85, .5), (.15, .5, .85, .5), (.15, .3, .85, .3), (.5, .5, .5, .95), (.1, .95, .9, .95))]
    elif k == 2: [L(*q) for q in ((.3, 0, .1, .4), (.25, .3, .25, .98), (.45, .15, .95, .15), (.7, .15, .7, .95), (.5, .5, .9, .5), (.45, .95, .95, .95))]
    elif k == 3: [L(*q) for q in ((.05, .18, .95, .18), (.3, 0, .3, .32), (.7, 0, .7, .32), (.2, .45, .8, .45), (.2, .45, .2, .95), (.8, .45, .8, .95), (.2, .7, .8, .7), (.2, .95, .8, .95))]
    elif k == 4: [L(*q) for q in ((.5, 0, .05, .45), (.5, 0, .95, .45), (.25, .45, .75, .45), (.5, .45, .5, .95), (.2, .68, .8, .68), (.1, .95, .9, .95))]
    else: [L(*q) for q in ((.1, .1, .45, .1), (.28, .1, .28, .9), (.08, .5, .46, .4), (.6, .05, .6, .95), (.6, .3, .95, .2), (.6, .55, .9, .55), (.6, .95, .95, .8))]
def vsign(c, x, y, n, col, r, g=18, plate='#0c0a14', frame=True):
    w, h = g + 14, n * (g + 7) + 9; c.r(x - 2, y - 2, x + w + 2, y + h + 2, col, .55); c.r(x, y, x + w, y + h, plate); c.r(x + 2, y + 2, x + w - 2, y + 3, mix(plate, col, .4))
    for i in range(n): kanji(c, x + 7, y + 7 + i * (g + 7), g, lt(col, .25), r)
    c.r(x - 8, y + 12, x - 2, y + 15, '#1a1a26'); c.r(x - 8, y + h - 16, x - 2, y + h - 13, '#1a1a26'); return w, h
def hsign(c, x, y, tx, col, size=24, plate='#0c0a14', g=.75, w=None, tube=True):
    f = font(size); tw = f.getlength(tx); w = w or int(tw + size); hh = int(size * 1.35); c.r(x - 3, y - 3, x + w + 3, y + hh + 3, dk(col, .55)); c.r(x - 2, y - 2, x + w + 2, y - 1, col, .8); c.r(x - 2, y + hh + 1, x + w + 2, y + hh + 2, col, .8); c.r(x - 2, y - 2, x - 1, y + hh + 2, col, .8); c.r(x + w + 1, y - 2, x + w + 2, y + hh + 2, col, .8); c.r(x, y, x + w, y + hh, plate)
    c.t(x + w / 2, y - size * .02, tx, col, size, g, mid=True, stroke=1); c.t(x + w / 2, y - size * .02, tx, lt(col, .72), size, g * .6, mid=True) if tube else None; return w, hh
def neon(c, pts, col, g=.85, w=4): c.l(pts, dk(col, .15), w, g); c.l(pts, lt(col, .75), max(1, w - 2), g)
def ring(c, x, y, rad, col, g=.85, w=4, a0=0, a1=6.3): neon(c, [(x + math.cos(a0 + (a1 - a0) * i / 22) * rad, y + math.sin(a0 + (a1 - a0) * i / 22) * rad) for i in range(23)], col, g, w)
def poster(c, x, y, w, h, r, tx=None, col=None):
    col = col or r.choice(['#e0d4b8', '#c83a4a', '#3a8aa8', '#d8a838', '#7a4aa0', '#b8c4cc']); c.r(x - 1, y - 1, x + w + 1, y + h + 1, '#14101c'); c.r(x, y, x + w, y + h, dk(col, .25)); ink = '#1a1420' if sum(C(col)) > 380 else '#f0e8d8'; k = r.randint(0, 4)
    y0 = y + 3
    if tx and font(8).getlength(tx) < w - 2: c.t(x + w / 2, y, tx, ink, 15, mid=True, fit=w - 3); y0 = y + 14
    if k == 0: c.o(x + w * .25, y0 + 2, x + w * .75, y0 + 2 + w * .5, dk(col, .6)); c.r(x + w * .2, y0 + w * .5, x + w * .8, min(y + h - 8, y0 + w * .8), dk(col, .6))
    elif k == 1: [c.r(x + 4, y0 + 3 + i * 5, x + w - 4 - (i * 7) % 11, y0 + 5 + i * 5, ink) for i in range(int((h - (y0 - y) - 8) / 5))]
    elif k == 2: c.p([(x + w / 2, y0 + 2), (x + w - 5, y + h - 10), (x + 5, y + h - 10)], ink); c.r(x + w / 2 - 1, y0 + 12, x + w / 2 + 2, y + h - 18, col)
    elif k == 3: [c.r(x + 3 + i * 6, y0 + 3, x + 6 + i * 6, y + h - 9, mix(col, '#000000', .2 + i % 3 * .2)) for i in range(int((w - 6) / 6))]
    else: c.o(x + w * .2, y0 + 3, x + w * .8, y0 + 3 + w * .6, '#d8404a'); c.r(x + w * .3, y0 + 3 + w * .25, x + w * .7, y0 + 3 + w * .36, '#f0e8d8')
    c.r(x + 4, y + h - 5, x + w * .7, y + h - 3, ink)
    if r.random() < .5: q = r.randint(4, 9); c.p([(x + w, y + h), (x + w - q, y + h), (x + w, y + h - q)], '#2a2434')
def tagart(c, x, y, tx, col, r, size=30):
    """paint on a wall: outline, fill, highlight, drips"""
    f = font(size); X = x
    for ch in tx:
        dy = r.randint(-3, 3); c.t(X, y + dy, ch, '#0c0a14', size, 0, stroke=4); c.t(X, y + dy, ch, lt(col, .6), size, 0, stroke=2); c.t(X, y + dy, ch, dk(col, .12), size, 0); w = f.getlength(ch)
        if r.random() < .5: q = X + w * r.uniform(.2, .8); c.r(q, y + size * 1.02 + dy, q + 2, y + size * 1.02 + dy + r.randint(5, 22), dk(col, .12))
        X += w * .94
    return X - x

# ---------- street furniture ----------
def person(c, x, y, h, col, r, face=1, drink=None):
    """somebody standing in a doorway or a window; y is where the feet (or the sill) are"""
    k = h / 100; hx = x + face * 3 * k; c.o(hx - 9 * k, y - h, hx + 9 * k, y - h + 21 * k, col); c.r(x - 4 * k, y - h + 18 * k, x + 4 * k, y - h + 26 * k, col); c.p([(x - 17 * k, y), (x - 19 * k, y - h + 34 * k), (x - 10 * k, y - h + 25 * k), (x + 10 * k, y - h + 25 * k), (x + 19 * k, y - h + 34 * k), (x + 16 * k, y)], col); q = r.randint(0, 3)
    if q == 0: c.p([(hx - 11 * k, y - h + 14 * k), (hx - 12 * k, y - h - 3 * k), (hx + 8 * k, y - h - 5 * k), (hx + 11 * k, y - h + 4 * k)], col)
    elif q == 1: c.r(hx - 15 * k, y - h + 4 * k, hx + 15 * k, y - h + 7 * k, col); c.r(hx - 9 * k, y - h - 6 * k, hx + 9 * k, y - h + 5 * k, col)
    elif q == 2: c.o(hx - 5 * k, y - h - 9 * k, hx + 5 * k, y - h + 3 * k, col)
    if drink: c.l([(x + face * 15 * k, y - h + 36 * k), (x + face * 30 * k, y - h + 50 * k), (x + face * 33 * k, y - h + 36 * k)], col, max(2, int(7 * k))); c.r(x + face * 33 * k - 3, y - h + 22 * k, x + face * 33 * k + 4, y - h + 36 * k, drink, .6)
def lantern(c, x, y, col='#ff4a30', s=1.0, r=None):
    w, h = int(18 * s), int(24 * s); c.r(x + w / 2 - 1, y - 8, x + w / 2 + 1, y, '#120c14'); c.r(x + w * .25, y, x + w * .75, y + 3, '#1a1018'); c.o(x, y + 2, x + w, y + h, col, .6); c.shade(x, y + 2, x + w + 1, y + h + 1, 1.2, .7)
    for i in range(1, 5): c.r(x + 2, y + 2 + i * h / 5, x + w - 2, y + 3 + i * h / 5, dk(col, .3), .4)
    c.r(x + w * .25, y + h - 2, x + w * .75, y + h + 1, '#1a1018'); c.r(x + w / 2 - 1, y + h, x + w / 2 + 1, y + h + 7, '#ffcf6a', .3)
def ac(c, x, y, r, w=34, h=24, drip=True):
    col = '#5a607a'; c.r(x, y, x + w, y + h, col); c.r(x, y, x + w, y + 2, lt(col, .3)); c.r(x, y + h - 3, x + w, y + h, dk(col, .5)); c.o(x + 3, y + 3, x + 21, y + 21, '#1a1c2a'); [c.l([(x + 12, y + 12), (x + 12 + math.cos(a) * 8, y + 12 + math.sin(a) * 8)], '#3a3e54', 2) for a in (.4, 2.5, 4.6)]; c.r(x + 11, y + 11, x + 14, y + 14, '#8a90a8')
    [c.r(x + 24, y + 5 + i * 4, x + w - 3, y + 6 + i * 4, '#2a2d3e') for i in range(4)]; c.r(x + 3, y + h, x + 6, y + h + 5, '#1a1c2a'); c.r(x + w - 6, y + h, x + w - 3, y + h + 5, '#1a1c2a'); c.r(x + w - 4, y + 3, x + w - 2, y + 5, '#39ff7a' if r.random() < .6 else '#ff3b30', .5)
    if drip: c.r(x + w - 9, y + h, x + w - 8, y + h + r.randint(14, 46), '#2a2d3e')
def pipe(c, x, y0, y1, col='#3a3e54', w=6, brk=44):
    c.r(x, y0, x + w, y1, col); c.r(x + 1, y0, x + 2, y1, lt(col, .35)); c.r(x + w - 2, y0, x + w, y1, dk(col, .45))
    for y in range(int(y0) + 10, int(y1) - 6, brk): c.r(x - 2, y, x + w + 2, y + 4, lt(col, .12)); c.r(x - 2, y + 4, x + w + 2, y + 5, dk(col, .5))
def wires(c, x0, y0, x1, y1, sag, n=1, col='#0c0a12'):
    for k in range(n): c.l([(x0 + (x1 - x0) * i / 16, y0 + k * 3 + (y1 - y0) * i / 16 + (sag + k * 4) * math.sin(math.pi * i / 16)) for i in range(17)], col, 1 if k % 2 else 2)
def bulbs(c, x0, y0, x1, y1, sag, cols, r, step=26):
    n = max(2, int(abs(x1 - x0) / step)); wires(c, x0, y0, x1, y1, sag)
    for i in range(1, n): u = i / n; x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u + sag * math.sin(math.pi * u); q = cols[i % len(cols)]; c.r(x - 1, y, x + 2, y + 3, '#14101c'); c.o(x - 3, y + 3, x + 3, y + 10, q, .95); c.r(x - 1, y + 5, x + 1, y + 7, lt(q, .7), .95)
def lamp(c, x, col='#ffd27a', h=170, pole='#20223a', flip=1):
    c.r(x - 2, B - h, x + 3, B, pole); c.r(x - 1, B - h, x, B, lt(pole, .3)); c.r(x - 5, B - 20, x + 6, B, pole); c.r(x - 4, B - 20, x - 3, B, lt(pole, .25)); c.l([(x, B - h), (x + flip * 12, B - h - 8), (x + flip * 34, B - h - 8)], pole, 4); c.p([(x + flip * 22, B - h - 8), (x + flip * 44, B - h - 8), (x + flip * 40, B - h - 2), (x + flip * 24, B - h - 2)], pole); c.r(min(x + flip * 25, x + flip * 40), B - h - 2, max(x + flip * 25, x + flip * 40), B - h + 2, lt(col, .4), 1)
    b = np.asarray(c.em).astype(float); yy, xx = np.mgrid[0:c.h, 0:c.w]; cx = x + flip * 32; d = yy - (B - h); m = (d > 0) & (yy < B) & (np.abs(xx - cx) < 8 + d * .34); q = np.where(m, np.clip(.26 * (1 - d / h), 0, 1) * (1 - np.abs(xx - cx) / (9 + np.maximum(d, 0) * .34)), 0); c.em = Image.fromarray(np.clip(b + q[:, :, None] * np.array(C(col)), 0, 255).astype(np.uint8)); c._d()
def cat(c, x, y, col='#0a0810', eye='#ffd24a', f=1): c.o(x - 8, y - 11, x + 9, y, col); c.o(x + f * 7 - 6, y - 19, x + f * 7 + 6, y - 8, col); c.p([(x + f * 7 - 6, y - 14), (x + f * 7 - 5, y - 23), (x + f * 7, y - 17)], col); c.p([(x + f * 7 + 6, y - 14), (x + f * 7 + 5, y - 23), (x + f * 7, y - 17)], col); c.l([(x - f * 7, y - 2), (x - f * 15, y - 5), (x - f * 17, y - 14)], col, 3); c.r(x + f * 7 - 3, y - 15, x + f * 7 - 1, y - 13, eye, .6); c.r(x + f * 7 + 2, y - 15, x + f * 7 + 4, y - 13, eye, .6)
def vending(c, x, r, col='#29e6ff', y=B):
    c.r(x, y - 78, x + 44, y, '#1a1e34'); c.r(x, y - 78, x + 44, y - 75, '#4a5074'); c.r(x + 40, y - 75, x + 44, y, '#0e1020'); c.r(x + 3, y - 73, x + 38, y - 63, col, .8); c.t(x + 20, y - 76, r.choice(['DRINK', 'CALM', 'SOUP', 'HEAT', 'MEH']), '#ffffff', 11, .4, mid=True); c.glowbox(x + 3, y - 61, x + 31, y - 20, mix(col, '#e8f4ff', .55), .35, 1, .7)
    for j in range(3): c.r(x + 3, y - 49 + j * 13, x + 31, y - 47 + j * 13, '#2a3050'); [c.r(x + 5 + i * 5, y - 58 + j * 13, x + 8 + i * 5, y - 49 + j * 13, r.choice(['#ff2e88', '#ffb000', '#3dcf7a', '#f0f4ff', '#7a5aff', '#ff6a3a']), .15) for i in range(5)]
    c.r(x + 33, y - 58, x + 38, y - 40, '#0a0c18'); [c.r(x + 34, y - 56 + i * 4, x + 37, y - 54 + i * 4, col if i != 2 else '#ff3b30', .7) for i in range(4)]; c.r(x + 33, y - 34, x + 38, y - 30, '#8a90b0'); c.r(x + 6, y - 15, x + 32, y - 6, '#080a14'); c.r(x + 8, y - 13, x + 30, y - 12, '#2a3050'); c.r(x + 2, y - 3, x + 42, y, '#06070e')
def bin_(c, x, y, r, col='#2a5a48'): c.r(x, y - 34, x + 28, y, col); c.r(x - 2, y - 39, x + 30, y - 33, lt(col, .2)); [c.r(x + 4 + i * 6, y - 30, x + 5 + i * 6, y - 4, dk(col, .4)) for i in range(4)]; c.o(x + 2, y - 48, x + 20, y - 34, '#14121e'); c.r(x + 10, y - 52, x + 12, y - 46, '#14121e')
def shutter(c, x0, y0, x1, y1, col, r, tag=None, tc='#ff4fb0'):
    c.r(x0 - 3, y0 - 8, x1 + 3, y0, dk(col, .5)); c.r(x0, y0, x1, y1, col)
    for y in range(int(y0), int(y1), 6): c.r(x0, y, x1, y + 2, lt(col, .12)); c.r(x0, y + 4, x1, y + 6, dk(col, .3))
    c.grime(x0, y0, x1, y1, r, 10); c.r(x0, y1 - 5, x1, y1, '#14141e'); c.r((x0 + x1) / 2 - 8, y1 - 10, (x0 + x1) / 2 + 8, y1 - 6, '#8a90a8')
    if tag: w = font(34).getlength(tag); tagart(c, (x0 + x1 - w) / 2, (y0 + y1) / 2 - 28, tag, tc, r, 34)
def awning(c, x0, x1, y, cols, d=22, n=12, drop=7):
    for i, x in enumerate(range(int(x0), int(x1), n)):
        q = cols[i % len(cols)]; X = min(x1, x + n); c.p([(x + 3, y), (X + 3, y), (X, y + d), (x, y + d)], q); c.p([(x, y + d), (X, y + d), (X, y + d + drop - 2), ((x + X) / 2, y + d + drop + 2), (x, y + d + drop - 2)], dk(q, .18))
    c.r(x0 + 3, y, x1 + 3, y + 2, lt(cols[0], .3)); c.a(x0, y + d + drop, x1, y + d + drop + 12, '#000000', .35)
def upwin(c, x, y, w, h, r, lit, frame='#14101c', kind=None):
    kind = kind or r.choice(['dark', 'dark', 'curtain', 'curtain', 'blind', 'who', 'tv', 'plant', 'bare']); c.r(x - 3, y - 3, x + w + 3, y + h + 3, lt(frame, .14)); c.r(x - 1, y - 1, x + w + 1, y + h + 1, frame)
    if kind == 'dark': c.r(x, y, x + w, y + h, '#12142a'); c.p([(x + w * .2, y), (x + w * .45, y), (x + w * .15, y + h), (x, y + h), (x, y + h * .8)], '#1e2242'); c.r(x + w * .6, y, x + w * .66, y + h, '#1a1e3a')
    elif kind == 'tv': c.glowbox(x, y, x + w, y + h, '#3a6ad8', .35, .5, 1); person(c, x + w * .35, y + h, h * .7, '#0c1028', r); c.r(x + w * .72, y + h * .45, x + w, y + h * .72, '#c8e4ff', .7)
    else:
        c.glowbox(x, y, x + w, y + h, lit, .38, 1.05, .6)
        if kind == 'curtain': q = dk(r.choice(['#b83a5a', '#7a4aa8', '#c87a3a', '#4a7a9a']), .2); [c.r(x + i * 4, y, x + i * 4 + 4, y + h, mix(q, '#000000', .25 * (i % 2)), .12) for i in range(int(w * .3 / 4) + 1)]; [c.r(x + w - 4 - i * 4, y, x + w - i * 4, y + h, mix(q, '#000000', .25 * (i % 2)), .12) for i in range(int(w * .3 / 4) + 1)]
        if kind == 'blind': [c.r(x, y + i * 4, x + w, y + i * 4 + 2, dk(lit, .55), .1) for i in range(int(h * r.uniform(.4, 1) / 4))]
        if kind == 'who': person(c, x + w * r.uniform(.35, .65), y + h, h * .86, '#1a0c1c', r, r.choice([-1, 1]), r.choice([None, '#ffb84a']))
        if kind == 'plant': [c.o(x + w * .2 + i * 5, y + h - 20 - (i * 7) % 11, x + w * .2 + 10 + i * 5, y + h - 6, dk('#3f8a4a', .2 + i % 2 * .2)) for i in range(5)]; c.r(x + w * .25, y + h - 9, x + w * .25 + 20, y + h, '#8a4a30')
        if kind == 'bare': c.l([(x + w / 2, y), (x + w / 2, y + h * .3)], '#2a1c20', 1); c.o(x + w / 2 - 3, y + h * .3, x + w / 2 + 4, y + h * .3 + 7, '#fff6d8', .9)
    c.r(x + w / 2 - 1, y, x + w / 2 + 1, y + h, frame); c.r(x, y + h * .42, x + w, y + h * .42 + 2, frame); c.r(x - 5, y + h + 2, x + w + 5, y + h + 6, lt(frame, .25)); c.r(x - 5, y + h + 6, x + w + 5, y + h + 8, '#08060c')
def door(c, x, y, w, h, col, r, lit=None, tx=None):
    c.r(x - 4, y - h - 4, x + w + 4, y, '#0e0c16'); c.r(x, y - h, x + w, y, col); c.r(x, y - h, x + 1, y, lt(col, .3)); c.r(x + w - 2, y - h, x + w, y, dk(col, .5))
    if lit: c.glowbox(x + 5, y - h + 7, x + w - 5, y - h * .42, lit, .45, 1.05, .7); c.r(x + w / 2 - 1, y - h + 7, x + w / 2 + 1, y - h * .42, col)
    else: [c.r(x + 5, y - h + 8 + i * h * .46, x + w - 5, y - h + 8 + i * h * .46 + h * .36, dk(col, .22)) for i in range(2)]
    c.r(x + w - 9, y - h * .42, x + w - 5, y - h * .34, '#ffd27a', .3); c.r(x + 3, y - 9, x + w - 3, y - 3, dk(col, .35))
    if tx: c.r(x + 7, y - h * .36, x + w - 7, y - h * .36 + 13, '#efe6d2'); c.t(x + w / 2, y - h * .36 - 1, tx, '#1a1420', 10, mid=True, fit=w - 15)
def steam(c, x, y, r, col='#cfd6f5', n=6, h=60):
    b = np.asarray(c.em).astype(float); yy, xx = np.mgrid[0:c.h, 0:c.w]
    for i in range(n): u = i / n; X, Y, R = x + math.sin(i * 1.3) * 7 * u + 10 * u, y - u * h, 6 + 15 * u; x0, x1, y0, y1 = int(max(0, X - R)), int(min(c.w, X + R)), int(max(0, Y - R)), int(min(c.h, Y + R)); q = np.clip(1 - np.hypot(xx[y0:y1, x0:x1] - X, yy[y0:y1, x0:x1] - Y) / R, 0, 1) * .2 * (1 - u * .6); b[y0:y1, x0:x1] += q[:, :, None] * np.array(C(col))
    c.em = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)); c._d()

# ---------- leaves, roofs, boxes ----------
def leaves(c, cx, cy, rad, pal, r, flat=.72, n=1.0):
    """a crown of leaves: dark below, bright where the light comes from, loose ones at the edge. pal = dark, middle, light, spark"""
    for col, k, lo, hi, oy, sq in ((dk(pal[0], .25), 30, .2, .34, .16, 1), (pal[0], 34, .16, .3, .06, 1), (pal[1], 34, .12, .24, -.08, .95), (pal[2], 20, .08, .16, -.24, .8)):
        for _ in range(int(k * n)): a = r.uniform(0, 6.28); q = r.random() ** .6 * sq; R = rad * r.uniform(lo, hi); x, y = cx + math.cos(a) * rad * q * 1.05, cy + (math.sin(a) * q * flat + oy) * rad; c.o(x - R, y - R * .7, x + R, y + R * .7, col)
    for _ in range(int(rad * 7 * n)):
        a = r.uniform(0, 6.28); q = r.random() ** .5 * 1.18; x, y = cx + math.cos(a) * rad * q * 1.1, cy + math.sin(a) * rad * q * flat; up = (cy - y) / rad; col = pal[3] if r.random() < .25 + up * .5 else pal[2] if up > -.1 else pal[1] if r.random() < .6 else pal[0]; c.r(x, y, x + r.choice([2, 3, 4]), y + 2, col)
def tree(c, x, h, rad, pal, r, lean=0, trunk='#2c1c16', y=B):
    top = y - h; c.p([(x - 9, y), (x + 9, y), (x + lean * .5 + 6, y - h * .5), (x + lean + 3, top), (x + lean - 3, top), (x + lean * .5 - 5, y - h * .5)], trunk); c.l([(x - 6, y), (x + lean * .5 - 3, y - h * .5), (x + lean - 1, top)], lt(trunk, .28), 2); [c.l([(x - 9 + q * 9, y), (x - 20 + q * 20, y + 3)], trunk, 5) for q in range(3)]
    for a in (-155, -120, -60, -25): q = math.radians(a); c.l([(x + lean * .6, y - h * .62), (x + lean + math.cos(q) * rad * .8, top + rad * .1 + math.sin(q) * rad * .35)], trunk, 5)
    leaves(c, x + lean, top - rad * .15, rad, pal, r); [c.r((X := x + lean + r.uniform(-rad, rad) * 1.3), (Y := y - r.uniform(0, 1) ** 2 * h), X + 3, Y + 2, pal[2]) for _ in range(14)]
def roof(c, x0, x1, y, h, col, over=26, lift=10):
    """tiled, with the eaves turned up"""
    m = (x0 + x1) / 2; n = 24; eave = [(x0 - over + (x1 - x0 + over * 2) * i / n, y - lift * abs(2 * i / n - 1) ** 3) for i in range(n + 1)]; ridge = [(x0 + 10 + (x1 - x0 - 20) * i / n, y - h - 4 * abs(2 * i / n - 1) ** 2) for i in range(n + 1)]; c.p(ridge + eave[::-1], col)
    N = int((x1 - x0 + over * 2) / 9)
    for i in range(N + 1):
        u = i / N; a = (x0 + 10 + (x1 - x0 - 20) * u, y - h - 4 * abs(2 * u - 1) ** 2); b = (x0 - over + (x1 - x0 + over * 2) * u, y - lift * abs(2 * u - 1) ** 3); c.l([a, b], lt(col, .16), 2); c.l([(a[0] + 3, a[1]), (b[0] + 3, b[1])], dk(col, .38), 2); c.o(b[0] - 3, b[1] - 3, b[0] + 4, b[1] + 4, lt(col, .28))
    for q in (.3, .55, .8): c.l([(ridge[i][0] + (eave[i][0] - ridge[i][0]) * q, ridge[i][1] + (eave[i][1] - ridge[i][1]) * q) for i in range(n + 1)], dk(col, .3), 1)
    c.l(ridge, lt(col, .34), 5); c.l(eave, dk(col, .5), 4); [c.p([(X - 8 * s, Y), (X + 7 * s, Y - 13), (X + 10 * s, Y - 2)], lt(col, .3)) for X, Y, s in ((ridge[0][0], ridge[0][1], -1), (ridge[-1][0], ridge[-1][1], 1))]
def tori(c, x, w, h, col='#c8283a', y=B):
    d = dk(col, .4); p_ = w * .09
    for X in (x + w * .12, x + w * .88 - p_): c.r(X, y - h * .9, X + p_, y, col); c.r(X + p_ - 4, y - h * .9, X + p_, y, d); c.r(X, y - h * .9, X + 2, y, lt(col, .3)); c.r(X - 3, y - 16, X + p_ + 3, y, '#1a1216')
    c.p([(x - 10, y - h - 6), (x + w * .5, y - h + 2), (x + w + 10, y - h - 6), (x + w + 4, y - h + 9), (x + w * .5, y - h + 15), (x - 4, y - h + 9)], '#1e141c'); c.p([(x - 3, y - h + 9), (x + w * .5, y - h + 15), (x + w + 3, y - h + 9), (x + w, y - h + 21), (x, y - h + 21)], col); c.r(x, y - h + 19, x + w, y - h + 21, d); c.r(x + w * .05, y - h * .78, x + w * .95, y - h * .78 + 11, col); c.r(x + w * .05, y - h * .78 + 9, x + w * .95, y - h * .78 + 11, d); c.r(x + w * .44, y - h + 20, x + w * .56, y - h * .78, '#1e141c'); c.r(x + w * .46, y - h + 24, x + w * .54, y - h * .78 - 3, '#d8a83a')
    n = 9; c.l([(x + w * .2 + w * .6 * i / n, y - h * .78 + 15 + 6 * math.sin(math.pi * i / n)) for i in range(n + 1)], '#d8c8a0', 5); [c.p([(x + w * (.3 + q * .2), y - h * .78 + 19), (x + w * (.3 + q * .2) + 8, y - h * .78 + 24), (x + w * (.3 + q * .2) + 1, y - h * .78 + 31), (x + w * (.3 + q * .2) + 7, y - h * .78 + 38)], '#f0f0f4') for q in range(3)]
def stonelamp(c, x, y=B, lit='#ffd27a', s=1.0, r=None):
    K = lambda v: v * s; col = '#5c6074'; c.r(x - K(14), y - K(8), x + K(14), y, dk(col, .2)); c.r(x - K(6), y - K(40), x + K(6), y - K(8), col); c.r(x + K(2), y - K(40), x + K(6), y - K(8), dk(col, .3)); c.r(x - K(12), y - K(46), x + K(12), y - K(40), lt(col, .1)); c.r(x - K(10), y - K(64), x + K(10), y - K(46), dk(col, .2)); c.r(x - K(6), y - K(61), x + K(6), y - K(49), lit, 1); c.r(x - 1, y - K(61), x + 1, y - K(49), dk(col, .3)); c.p([(x - K(18), y - K(63)), (x + K(18), y - K(63)), (x + K(7), y - K(75)), (x - K(7), y - K(75))], col); c.o(x - K(4), y - K(82), x + K(4), y - K(73), lt(col, .1)); [c.r(x + q, y - K(3) - abs(q) % 3, x + q + 3, y, '#4a7a4a') for q in range(int(-K(14)), int(K(12)), 6)]
def box(c, x, y, w, h, col, r, tx=None, doors=True):
    """a shipping container, seen from the side"""
    c.r(x, y - h, x + w, y, col)
    for X in range(int(x) + 5, int(x + w - (44 if doors else 4)), 8): c.r(X, y - h + 6, X + 3, y - 6, dk(col, .28)); c.r(X + 3, y - h + 6, X + 4, y - 6, lt(col, .16))
    if doors:
        X = x + w - 44; c.r(X, y - h + 5, x + w - 4, y - 5, mix(col, '#000000', .1)); c.r(X + 19, y - h + 5, X + 21, y - 5, dk(col, .55))
        for q in (6, 14, 26, 34): c.r(X + q, y - h + 7, X + q + 2, y - 7, '#aab0c4'); c.r(X + q - 2, y - h * .45, X + q + 4, y - h * .45 + 5, '#6a7088')
        c.r(X + 4, y - h + 12, X + 16, y - h + 20, '#e0dccc'); c.r(X + 6, y - h + 14, X + 13, y - h + 15, '#2a2a3a'); c.r(X + 6, y - h + 17, X + 11, y - h + 18, '#2a2a3a')
    c.grime(x, y - h + 5, x + w, y - 4, r, max(6, int(w / 16)), .78); c.shade(x, y - h, x + w, y, 1.12, .8); c.r(x, y - h, x + w, y - h + 4, lt(col, .22)); c.r(x, y - 5, x + w, y, dk(col, .45)); c.r(x, y - h, x + 4, y, lt(col, .1)); c.r(x + w - 4, y - h, x + w, y, dk(col, .35)); [c.r(a, b, a + 9, b + 7, '#14141e') for a in (x, x + w - 9) for b in (y - h, y - 7)]
    if tx: c.t(x + 14, y - h * .78, tx, mix(col, '#ffffff', .78), 24, fit=w - 70); c.t(x + 14, y - h * .78 + 29, f'{r.choice("WGQK")}PSU {r.randint(100000, 999999)} {r.randint(0, 9)}', mix(col, '#ffffff', .5), 11, wt=500, mono=True)
    for _ in range(r.randint(2, 4)): X = x + r.randint(6, int(w) - 20); hh = r.randint(8, 26); c.r(X, y - 5 - hh, X + r.randint(3, 9), y - 5, mix(col, '#7a3a14', .6)); c.r(X + 2, y - 5 - hh - 6, X + 4, y - 5, mix(col, '#7a3a14', .4))
