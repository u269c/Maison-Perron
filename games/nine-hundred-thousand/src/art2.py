import os
import math, random
from PIL import Image, ImageDraw, ImageFilter
import art, fig
from art import *
from fig import limb, P, GOONS, put as _put, label, spark, gif, reticle

# ================= HERO (3/4 view, looking screen-right) =================
HB = 112
def hero(pose, t=0.0, s=1, eye='#29e6ff'):
    C = 120 * s; im = Image.new('RGBA', (C, C)); d = ImageDraw.Draw(im)
    TH, SH, TO, UA, FA = 17, 18, 23, 12, 12
    _, fF = limb(0, 0, pose['lF'][0], TH, pose['lF'][1], SH); _, fB = limb(0, 0, pose['lB'][0], TH, pose['lB'][1], SH)
    hx, hy = 58 + pose['dx'], HB - max(fF[1], fB[1]) - 2
    ln = math.radians(pose['lean']); sx, sy = hx + math.sin(ln) * TO, hy - math.cos(ln) * TO
    hdx, hdy = sx + math.sin(ln) * 9 + 2, sy - math.cos(ln) * 9
    T = lambda p: (round(p[0] * s), round(p[1] * s))
    R = lambda a, b, c, e, col: d.rectangle([round(a * s), round(b * s), round(c * s) - 1, round(e * s) - 1], fill=rgb(col))
    def seg(a, b, col, w):
        d.line([T(a), T(b)], fill=rgb(col), width=max(1, round(w * s))); r = w * s / 2
        for p in (a, b): d.ellipse([T(p)[0] - r, T(p)[1] - r, T(p)[0] + r, T(p)[1] + r], fill=rgb(col))
    poly = lambda pts, col: d.polygon([T(p) for p in pts], fill=rgb(col))
    COAT, COATL, COATD, LINING = '#c98a2b', '#f0b94a', '#7a4a14', '#b3203c'
    PANT, PANTD, BOOT, STEEL, STEELD, HOT = '#2b3358', '#1a1f3a', '#0e1020', '#c3d2e2', '#66798e', '#ff8a1e'
    SKIN, SKIND, HAIR, HAIRL, HAIRD = '#eab894', '#b8805e', '#d8dcec', '#ffffff', '#7a84a8'
    w = math.sin(t); w2 = math.sin(t + 1.3)
    sp = abs(pose['lF'][0]) / 44.0          # stride amount drives coat flare
    # coat tail streaming behind (screen-left)
    fl = 6 + 12 * sp
    poly([(hx - 5, hy - 6), (hx - 8 - fl * 0.5, hy + 4 + 2 * w), (hx - 12 - fl, hy + 12 + 3 * w2), (hx - 8 - fl * 0.6, hy + 17 + 2 * w), (hx - 2, hy + 12), (hx + 2, hy)], COATD)
    poly([(hx - 4, hy - 4), (hx - 8 - fl * 0.5, hy + 6 + 2 * w), (hx - 9 - fl * 0.7, hy + 13 + 3 * w2), (hx - 2, hy + 9)], LINING)
    # far (leading) cyber arm
    SL = (sx + 6, sy + 2); e, h = limb(SL[0], SL[1], pose['aB'][0], UA, pose['aB'][1], FA)
    seg(SL, e, STEELD, 5.5); seg(SL, e, STEEL, 3); seg(e, h, STEELD, 5); seg(e, h, STEEL, 2.6)
    R(e[0] - 2, e[1] - 2, e[0] + 2, e[1] + 2, HOT); seg(h, (h[0] + 1.5, h[1] + 1), '#eef4ff', 5); R(h[0], h[1] - 1, h[0] + 2, h[1] + 1, HOT)
    # legs: far then near
    for off, ox, c1, c2 in ((pose['lB'], 2.5, PANTD, '#10132a'), (pose['lF'], -2.5, PANT, PANTD)):
        k, f = limb(hx + ox, hy, off[0], TH, off[1], SH)
        seg((hx + ox, hy), k, c1, 7); seg(k, f, c1, 6); seg((k[0] - 1, k[1]), (f[0] - 1, f[1]), c2, 2)
        seg((f[0], f[1] - 3), (f[0], f[1]), BOOT, 7); seg((f[0], f[1]), (f[0] + 5, f[1] + 0.5), BOOT, 5); R(f[0] - 4, f[1] - 6, f[0] + 4, f[1] - 5, '#5a6288')
        R(f[0] - 4, f[1] + 2, f[0] + 8, f[1] + 3, '#ff2e88')
    # torso + short trench
    px, py = math.cos(ln), math.sin(ln)
    A, Bp = (sx - px * 7, sy - py * 7), (sx + px * 7, sy + py * 7)
    poly([A, Bp, (hx + 6, hy), (hx + 8, hy + 11 + w), (hx + 1, hy + 12), (hx - 1, hy + 4), (hx - 4, hy + 13 - w), (hx - 8, hy + 10), (hx - 6, hy)], COAT)
    poly([A, (sx - px * 2, sy - py * 2), (hx - 2, hy + 2), (hx - 4, hy + 13 - w), (hx - 8, hy + 10), (hx - 6, hy)], COATD)
    poly([(sx + px * 4, sy + py * 4 + 1), Bp, (hx + 6, hy), (hx + 8, hy + 11 + w), (hx + 5, hy + 11)], COATL)
    poly([(sx - 2, sy), (sx + 4, sy), (sx + 1.5, sy + 10)], '#1a1f3a')                       # shirt V
    poly([(sx - 5, sy - 3), (sx - 1, sy - 1), (sx + 0.5, sy + 8), (sx - 4, sy + 3)], COATL)      # lapels + popped collar
    poly([(sx + 7, sy - 3), (sx + 3, sy - 1), (sx + 2, sy + 8), (sx + 6, sy + 3)], COAT)
    R(hx - 6, hy - 3, hx + 7, hy - 1, '#14172a'); R(hx, hy - 4, hx + 3, hy, '#ffd27a')
    # head
    seg((sx + 1, sy - 1), (hdx - 1, hdy + 4), SKIND, 4)
    d.ellipse([T((hdx - 6, hdy - 7))[0], T((hdx - 6, hdy - 7))[1], T((hdx + 6, hdy + 7))[0], T((hdx + 6, hdy + 7))[1]], fill=rgb(SKIN))
    poly([(hdx - 6, hdy), (hdx - 5, hdy + 6), (hdx - 1, hdy + 7), (hdx - 3, hdy + 1)], SKIND)
    poly([(hdx + 5, hdy + 1), (hdx + 7.5, hdy + 2.5), (hdx + 5, hdy + 3.5)], SKIN)                # nose
    R(hdx + 1, hdy + 4.5, hdx + 4, hdy + 5.5, '#8a4a4a')
    # short, styled hair: swept up and back, shaved side
    poly([(hdx - 7, hdy + 1), (hdx - 7, hdy - 4), (hdx - 4, hdy - 8), (hdx - 6, hdy - 2), (hdx - 5, hdy + 2)], HAIRD)
    poly([(hdx - 6, hdy - 4), (hdx - 7, hdy - 9), (hdx - 2, hdy - 12), (hdx + 4, hdy - 11.5), (hdx + 7.5, hdy - 8), (hdx + 6.5, hdy - 4), (hdx + 3, hdy - 6.5), (hdx - 2, hdy - 6), (hdx - 4, hdy - 3)], HAIR)
    poly([(hdx - 1, hdy - 11), (hdx + 4, hdy - 11), (hdx + 7, hdy - 8), (hdx + 3, hdy - 8.5)], HAIRL)
    poly([(hdx - 6, hdy - 6), (hdx - 9.5 - sp * 2, hdy - 9), (hdx - 4, hdy - 9)], HAIR)
    # eyes: near one is the cyber eye
    R(hdx - 3, hdy - 2, hdx + 1.5, hdy + 2, STEELD); R(hdx - 2, hdy - 1, hdx + 0.5, hdy + 1, eye); R(hdx - 1, hdy - 1, hdx, hdy, '#ffffff')
    R(hdx - 4, hdy - 0.5, hdx - 3, hdy + 0.5, STEEL); R(hdx + 3.5, hdy - 1, hdx + 5, hdy + 0.5, '#1a1f3a')
    # near arm with gun
    SR = (sx - 6, sy + 2); e, h = limb(SR[0], SR[1], pose['aF'][0], UA, pose['aF'][1], FA); a = math.radians(pose['aF'][1]); ux, uy = math.sin(a), math.cos(a)
    seg((h[0] + ux * 2, h[1] + uy * 2), (h[0] + ux * 11, h[1] + uy * 11), '#e8eef8', 3); seg((h[0] + ux * 2, h[1] + uy * 2 + 1), (h[0] + ux * 6, h[1] + uy * 6 + 1), '#8a93b8', 1.5)
    seg((h[0], h[1]), (h[0] - uy * 0 + ux * 0.5, h[1] + 4), '#3a4266', 2.5)
    seg(SR, e, COATD, 6.5); seg(SR, e, COAT, 4.5); seg(e, h, COATD, 6); seg(e, h, COAT, 4); seg((e[0] + 1, e[1] - 1), (h[0] + 1, h[1] - 1), COATL, 1.2)
    seg(h, h, SKIN, 4.5)
    al = im.split()[3]; Am = np.asarray(al) > 0
    out = Image.new('RGBA', im.size, rgb('#07081a')); out.putalpha(al.filter(ImageFilter.MaxFilter(3)))
    arr = np.asarray(im, float).copy(); rim = Am & ~np.roll(Am, -1, axis=1)
    arr[rim, :3] = arr[rim, :3] * 0.4 + np.array([255, 235, 245]) * 0.6
    out.alpha_composite(Image.fromarray(arr.astype(np.uint8), 'RGBA'))
    # eye glow
    g = Image.new('RGBA', im.size); gd = ImageDraw.Draw(g); ex, ey = T((hdx - 0.7, hdy)); r = 4 * s
    gd.ellipse([ex - r, ey - r, ex + r, ey + r], fill=rgb(eye, 70)); out.alpha_composite(g)
    return out

H_IDLE = P(lean=3, aF=(18, 62), aB=(-22, 10), lF=(14, 4), lB=(-12, -8))
H_GUARD = P(lean=8, aF=(40, 130), aB=(60, 150), lF=(20, 4), lB=(-20, -14))
H_WIND = P(lean=-8, aB=(-50, 40), aF=(40, 120), lF=(18, 0), lB=(-18, -10))
H_PUNCH = P(lean=20, aB=(92, 92), aF=(-50, 20), lF=(38, 8), lB=(-40, -28))
H_KICK = P(lean=-14, lF=(100, 92), lB=(-6, -6), aF=(40, 130), aB=(-40, 20))
H_BLOCK = P(lean=-6, aF=(55, 165), aB=(70, 172), lF=(16, 0), lB=(-20, -12))
H_CROUCH = P(lean=16, aF=(84, 92), aB=(40, 110), lF=(74, -8), lB=(-16, -84))
def H_RUN(t):
    s, c = math.sin(t), math.cos(t)
    return P(lean=17, lF=(50 * s, 50 * s - 10 - 58 * max(0, -c)), lB=(-50 * s, -50 * s - 10 - 58 * max(0, c)), aF=(-44 * s + 6, -44 * s + 70), aB=(44 * s + 6, 44 * s + 60))

def gfig(st, pose):
    f = fig.fig(st, pose, 1.5); return f
def put(scene, f, footx, flip=False, gy=G):
    if flip: f = f.transpose(Image.FLIP_LEFT_RIGHT)
    base = HB if f.size[0] == 120 and f.getpixel((0, 0))[3] == 0 and getattr(f, 'hero', False) else 111
    scene.alpha_composite(f, (int(footx) - 60, gy - base))
def puth(scene, f, footx, gy=G): scene.alpha_composite(f, (int(footx) - 58, gy - HB))

# ================= TERRAIN =================
PROFILES = {
    'port': [(0, 140, 0), (140, 236, 16), (236, 330, 32), (330, 396, 16), (396, 486, 0), (486, 530, None), (530, 716, 0), (716, 800, 24), (800, 838, None), (838, 910, 24), (910, 1050, 0), (1050, 1130, 16), (1130, 1280, 0)],
    'north': [(0, 110, 0), (110, 170, 12), (170, 230, 24), (230, 300, 36), (300, 420, 24), (420, 464, None), (464, 620, 0), (620, 700, 16), (700, 760, 32), (760, 796, None), (796, 900, 16), (900, 1080, 0), (1080, 1150, 12), (1150, 1280, 0)],
    'central': [(0, 200, 0), (200, 300, 20), (300, 342, None), (342, 440, 20), (440, 640, 0), (640, 720, 16), (720, 800, 32), (800, 880, 16), (880, 1010, 0), (1010, 1050, None), (1050, 1280, 0)],
    'bay': [(0, 120, 0), (120, 220, 14), (220, 262, None), (262, 380, 14), (380, 520, 0), (520, 600, 22), (600, 690, 40), (690, 760, 22), (760, 900, 0), (900, 946, None), (946, 1100, 0), (1100, 1180, 14), (1180, 1280, 0)],
    'dmz': [(0, 160, 0), (160, 230, 12), (230, 300, 24), (300, 370, 12), (370, 520, 0), (520, 568, None), (568, 760, 0), (760, 830, 18), (830, 900, 36), (900, 980, 18), (980, 1110, 0), (1110, 1150, None), (1150, 1280, 0)],
}
TSTYLE = {
    'port': dict(top='#aab4dc', face='#2a2f52', dark='#12142a', trim='#ffb000', pit='#29e6ff', pat='panel'),
    'north': dict(top='#c9a06a', face='#4a3424', dark='#1c120c', trim='#d1283a', pit='#39ff7a', pat='plank'),
    'central': dict(top='#cfe0ff', face='#1f2f66', dark='#0a1030', trim='#3d7bff', pit='#3d7bff', pat='panel'),
    'bay': dict(top='#e0a0c0', face='#4a1838', dark='#1a0612', trim='#ff2e88', pit='#ff2e88', pat='plank'),
    'dmz': dict(top='#d8ccb0', face='#6a6072', dark='#2a2234', trim='#8ac06a', pit='#8fd0ff', pat='stone'),
}
def terrain(L, k, rng):
    st = TSTYLE[k]
    for x0, x1, h in PROFILES[k]:
        if h is None:
            L.img.paste((0, 0, 0, 0), (x0, G, x1, H)); L.em.paste((0, 0, 0, 0), (x0, G, x1, H))
            L.rect(x0, G, x1, H, '#05050c')
            for y in range(G, H, 3): L.rect(x0, y, x1, y + 1, mix('#05050c', st['pit'], max(0, (y - G - 30) / 90)))
            L.rect(x0, G, x0 + 3, H, st['dark']); L.rect(x1 - 3, G, x1, H, st['dark'])
            for y in range(G + 6, H, 12): L.rect(x0 + 3, y, x0 + 6, y + 2, st['face']); L.rect(x1 - 6, y + 6, x1 - 3, y + 8, st['face'])
            L.rect(x0, G + 44, x1, G + 46, st['pit'], True)
            for _ in range(8): xx = rng.randint(x0 + 4, x1 - 8); yy = rng.randint(G + 48, H - 2); L.rect(xx, yy, xx + rng.randint(3, 8), yy + 1, st['pit'], True)
            for xe in (x0 - 8, x1):
                for i in range(2): L.rect(xe + i * 4, G, xe + i * 4 + 2, G + 3, st['trim'], True)
        elif h > 0:
            L.rect(x0, G - h, x1, G + 3, st['face']); L.rect(x0, G - h, x1, G - h + 3, st['top']); L.rect(x0, G - h + 3, x1, G - h + 4, st['dark'])
            L.rect(x0, G - h, x0 + 1, G + 2, mix(st['face'], '#ffffff', 0.25)); L.rect(x1 - 2, G - h + 3, x1, G + 2, st['dark'])
            if st['pat'] == 'plank':
                for x in range(x0 + 8, x1 - 2, 9): L.rect(x, G - h + 4, x + 1, G + 2, st['dark'])
                for x in range(x0 + 4, x1 - 6, 26): L.rect(x, G - h + 4, x + 3, G + 3, mix(st['face'], '#000000', 0.45))
            elif st['pat'] == 'stone':
                for r_, y in enumerate(range(G - h + 5, G + 2, 6)):
                    L.rect(x0, y + 5, x1, y + 6, st['dark'])
                    for x in range(x0 + (5 if r_ % 2 else 11), x1 - 2, 13): L.rect(x, y, x + 1, y + 5, st['dark'])
                for _ in range((x1 - x0) // 10): xx = rng.randint(x0, x1 - 4); L.rect(xx, G - h - 1, xx + rng.randint(2, 5), G - h + 1, st['trim'])
            else:
                for x in range(x0 + 14, x1 - 2, 16): L.rect(x, G - h + 4, x + 1, G + 2, st['dark'])
                L.rect(x0 + 2, G - h + 7, x1 - 2, G - h + 8, st['trim'], True)
                if h >= 20:
                    for x in range(x0 + 6, x1 - 8, 16): L.rect(x, G - h + 12, x + 8, G - h + 16, mix(st['face'], '#000000', 0.4))
            L.rect(x0, G - h + 4, x1, G - h + 6, mix(st['face'], '#000000', 0.25))

def track(k, hx=260, n=256):
    """hero height (native px above G) for each scroll step; smooth hops at steps and pits."""
    prof = PROFILES[k]
    def base(x):
        x %= LW
        for i, (a, b, h) in enumerate(prof):
            if a <= x < b:
                if h is None:
                    hp, hn = prof[i - 1][2] or 0, prof[(i + 1) % len(prof)][2] or 0
                    u = (x - a) / (b - a); return hp + (hn - hp) * u + math.sin(math.pi * u) * 26
                return h
        return 0
    out = []
    for i in range(n + 1):
        x = hx + i * LW / n
        vals = [base(x + o) for o in (-14, -7, 0, 7, 14)]
        y = max(vals[2], sum(vals) / 5 + (max(vals) - min(vals)) * 0.45)
        out.append(y)
    return out

# ================= PRETTY NATURE =================
def tree2(L, x, base, h, r, pal, rng, lean=0):
    dk, md, lt, sp, trunk = pal
    pts = [(x, base), (x + lean * 0.3, base - h * 0.45), (x + lean, base - h * 0.8)]
    L.line(pts, trunk, 5); L.line([(pts[0][0] + 2, pts[0][1]), (pts[1][0] + 2, pts[1][1]), (pts[2][0] + 1, pts[2][1])], mix(trunk, '#ffffff', 0.25), 1)
    cx, cy = x + lean, base - h
    for ang in (-140, -100, -60, -30, -160):
        a = math.radians(ang); bl = r * rng.uniform(0.7, 1.2)
        L.line([(x + lean * 0.6, base - h * 0.7), (cx + math.cos(a) * bl, cy + r * 0.5 + math.sin(a) * bl * 0.6)], trunk, 2)
    for col, n, rr, oy in ((dk, 22, (7, 12), 3), (md, 20, (6, 10), -1), (lt, 12, (4, 7), -5)):
        for _ in range(n):
            a = rng.uniform(0, 2 * math.pi); q = rng.uniform(0, 1) ** 0.6
            px, py = cx + math.cos(a) * r * q * 1.25 + (3 if col == lt else 0), cy + math.sin(a) * r * q * 0.7 + oy
            q2 = rng.randint(*rr); L.ell([px - q2, py - q2 * 0.8, px + q2, py + q2 * 0.8], col)
    for _ in range(int(r * 6)):
        a = rng.uniform(0, 2 * math.pi); q = rng.uniform(0, 1.15)
        px, py = int(cx + math.cos(a) * r * q * 1.3), int(cy + math.sin(a) * r * q * 0.75)
        if 0 <= py < L.h and L.img.getpixel((px % L.w, py))[3] > 0: L.rect(px, py, px + 2, py + 1, sp, rng.random() < 0.08)

def mist(L, y0, y1, col, peak=0.55):
    for y in range(y0, y1):
        u = (y - y0) / max(1, y1 - y0); dens = peak * math.sin(math.pi * u)
        for x in range(0, L.w):
            if BAYER[y % 4, (x + y // 3) % 4] < dens: L.img.putpixel((x, y), rgb(col))

def ridge(L, base, amp, col, rng, seg=96, rough=0.5, trees=None):
    n = max(2, L.w // seg); pts = [rng.random() for _ in range(n)]; fine = [rng.random() for _ in range(L.w // 6 + 1)]
    tops = []
    for x in range(L.w):
        i = x / seg; a = pts[int(i) % n]; b = pts[(int(i) + 1) % n]; u = i - int(i); u = u * u * (3 - 2 * u)
        y = int(base - amp * ((a + (b - a) * u) * 0.85 + fine[x // 6] * rough * 0.15)); tops.append(y)
        L.rect(x, y, x + 1, L.h, col)
    if trees:
        for x in range(0, L.w, 5):
            if rng.random() < 0.7:
                hh = rng.randint(4, 9); y = tops[x]; L.poly([(x - 3, y + 1), (x + 3, y + 1), (x, y - hh)], trees)
    return tops

def halo(img, cx, cy, r, col, rings=7, a0=46):
    ov = Image.new('RGBA', img.size); od = ImageDraw.Draw(ov)
    for i in range(rings, 0, -1):
        rr = r + i * r * 0.28; od.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=rgb(col, int(a0 / rings * (rings - i + 1) * 0.5)))
    img.alpha_composite(ov)

def env_north2(r):
    s = sky([(0, '#02040f'), (0.3, '#04162a'), (0.62, '#0a3a44'), (0.85, '#2a8a78'), (1, '#9ae0b8')], 22)
    d = ImageDraw.Draw(s)
    for _ in range(260): d.point((r.randrange(W), int(r.random() ** 1.6 * 220)), fill=rgb(r.choice(['#d8fff0', '#ffffff', '#9ad0ff']), r.randint(60, 255)))
    ov = Image.new('RGBA', s.size); od = ImageDraw.Draw(ov)
    for x in range(0, W, 2):                                   # aurora curtains
        y0 = 40 + 26 * math.sin(x / 70) + 12 * math.sin(x / 23); ln = 60 + 30 * math.sin(x / 41 + 1)
        for y in range(int(y0), int(y0 + ln), 2):
            a = int(70 * (1 - (y - y0) / ln) * (0.6 + 0.4 * math.sin(x / 9)))
            if a > 6: od.point((x, y), fill=rgb('#5affb0' if (x // 14) % 3 else '#6ad8ff', a)); od.point((x + 1, y + 1), fill=rgb('#5affb0', a // 2))
    s.alpha_composite(ov)
    halo(s, 470, 92, 44, '#d8fff0'); d = ImageDraw.Draw(s)
    d.ellipse([426, 48, 514, 136], fill=rgb('#f2fff8'))
    for (a, b, c) in ((446, 70, 9), (480, 104, 7), (462, 112, 4), (492, 76, 5)): d.ellipse([a - c, b - c, a + c, b + c], fill=rgb('#cfeee0'))
    far = Layer()
    ridge(far, 236, 170, '#1d5a62', r, 160, 0.3); mist(far, 150, 215, '#4aa090', 0.4)
    ridge(far, 262, 120, '#12424a', r, 110, 0.5, '#0f3a42'); mist(far, 205, 250, '#3a8a7a', 0.45)
    ridge(far, 290, 70, '#0a2c34', r, 70, 0.6, '#08242c')
    for x in (230, 700, 1090): pagoda(far, x, 250 - (x % 40), 5, 44, '#06202a', '#041820', '#ffd27a')
    for wx in (410, 940):                                       # waterfalls
        far.rect(wx, 170, wx + 5, 290, '#bff5ea', True); far.rect(wx + 2, 170, wx + 3, 290, '#ffffff', True)
        for y in range(174, 290, 7): far.rect(wx + (y % 3), y, wx + 2 + (y % 3), y + 3, '#7ad0c0')
        far.dither(wx - 14, 278, wx + 20, 296, rgb('#bff5ea'), 0.5)
    far.rect(0, 290, LW, H, '#0a2c34'); mist(far, 262, 300, '#6ac0a8', 0.5)
    mid = Layer()
    for x in range(0, LW, 7):                                   # bamboo sea
        hh = r.randint(70, 170); c = mix('#0f3a2c', '#1f6a44', r.random()); xx = x + r.randint(-2, 2)
        mid.rect(xx, 300 - hh, xx + 2, 300, c)
        for y in range(300 - hh, 300, 13): mid.rect(xx, y, xx + 2, y + 1, '#08241c')
        for _ in range(3): yy = 300 - hh + r.randint(0, 40); mid.line([(xx + 1, yy), (xx + r.choice([-8, 8]), yy + r.randint(-4, 3))], mix(c, '#7ad08a', 0.4), 1)
    pagoda(mid, 330, 300, 5, 150, '#1a1410', '#0c0a0c', '#ffcf8a'); pagoda(mid, 980, 300, 4, 120, '#1a1410', '#0c0a0c', '#ffcf8a')
    MAPLE = ('#5a1410', '#a8281a', '#e8552a', '#ffb36b', '#1a0f0c')
    for x in (90, 560, 720, 1180): tree2(mid, x, 300, r.randint(80, 110), r.randint(24, 32), MAPLE, r, r.randint(-8, 8))
    for i in range(9):                                          # receding torii tunnel
        sc = 0.45 + i * 0.07; x = 610 + i * 22; wv, hv = int(40 * sc), int(70 * sc); c = mix('#6a1018', '#e0303a', i / 8)
        mid.rect(x, 300 - hv, x + max(2, int(4 * sc)), 300, c); mid.rect(x + wv, 300 - hv, x + wv + max(2, int(4 * sc)), 300, c)
        mid.rect(x - 4, 300 - hv, x + wv + 8, 300 - hv + max(2, int(5 * sc)), c); mid.rect(x, 300 - hv + int(10 * sc), x + wv + 4, 300 - hv + int(13 * sc), c)
    for x in range(0, LW, 120):
        for kx in range(12):
            lx = x + kx * 10; ly = 176 + int(12 * math.sin(kx / 11 * math.pi)); mid.rect(lx, ly, lx + 4, ly + 6, '#ff6a3c' if kx % 2 else '#ffd27a', True); mid.rect(lx + 1, ly - 2, lx + 3, ly, '#0c0a0c')
    for _ in range(70): mid.rect((fx := r.randrange(LW)), (fy := r.randint(150, 290)), fx + 1, fy + 1, '#d8ff8a', True)
    near = Layer(); ground(near, '#8a6a48', '#2a1c14', '#120c08', None, ['#39ff7a', '#ffcf8a', '#ff5a3c'], r)
    for x in range(0, LW, 10): near.rect(x, G + 3, x + 1, G + 14, '#120c08')
    torii(near, 40, 1.3); slantern(near, 24); slantern(near, 130); shoji(near, 180, 110, r)
    tree2(near, 330, G, 120, 34, MAPLE, r, 10); slantern(near, 372)
    near.rect(470, G - 3, 620, G, '#3a4a4a')                    # koi pond
    near.rect(474, G - 2, 616, G, '#1a6a6a', True)
    for _ in range(10): xx = r.randint(478, 606); near.rect(xx, G - 2, xx + r.randint(3, 6), G - 1, r.choice(['#ff8a3c', '#ffffff', '#9ae0d0']))
    shoji(near, 640, 150, r, '#ffcf8a'); sign(near, 800, G - 74, 5, '#39ff7a', True, r)
    torii(near, 830, 1.15); slantern(near, 820); slantern(near, 912); tree2(near, 960, G, 130, 36, MAPLE, r, -12)
    shoji(near, 1010, 120, r, '#d8fbff'); slantern(near, 1150); tree2(near, 1230, G, 110, 30, MAPLE, r, 6)
    for _ in range(60): xx = r.randrange(LW); near.rect(xx, G - r.randint(1, 4), xx + 1, G, '#3f8a4a')
    front = Layer()
    for x in (60, 360, 700, 1010):
        for kx in range(r.randint(2, 4)):
            xx = x + kx * 11; front.rect(xx, 0, xx + 5, H, '#04120c'); front.rect(xx + 4, 0, xx + 5, H, '#0c2a1c')
            for y in range(20, H, 38): front.rect(xx, y, xx + 5, y + 2, '#020a06')
            for _ in range(5): yy = r.randint(0, 200); front.poly([(xx + 2, yy), (xx + r.choice([-26, 30]), yy + r.randint(6, 18)), (xx + 2, yy + 5)], '#04120c')
    return s, far, mid, near, front

def env_dmz2(r):
    s = sky([(0, '#10123a'), (0.3, '#4a3a8a'), (0.55, '#c0609a'), (0.75, '#ff9a6b'), (0.9, '#ffd88a'), (1, '#fff3c8')], 24)
    d = ImageDraw.Draw(s)
    for _ in range(70): d.point((r.randrange(W), r.randrange(90)), fill=rgb('#e8dcff', r.randint(60, 200)))
    halo(s, 400, 250, 46, '#fff3c8', 9, 90); d = ImageDraw.Draw(s)
    for y in range(204, 296):
        hw = int(math.sqrt(max(0, 46 * 46 - (y - 250) ** 2)))
        d.line([(400 - hw, y), (400 + hw, y)], fill=mix('#fffbe0', '#ffb36b', (y - 204) / 92))
    for (cx, cy, w) in ((60, 120, 150), (300, 86, 210), (520, 140, 120), (200, 170, 90)):
        for kx in range(7):
            x0 = cx + kx * w // 7; hh = 5 + (kx * 37 % 7)
            d.ellipse([x0 - 18, cy - hh, x0 + 26, cy + 5], fill=rgb('#7a4a9a')); d.ellipse([x0 - 16, cy - hh + 5, x0 + 24, cy + 8], fill=rgb('#ff9a8a'))
        d.ellipse([cx - 26, cy + 1, cx + w + 20, cy + 9], fill=rgb('#ffc89a')); d.ellipse([cx + w * .2, cy + 6, cx + w * .9, cy + 11], fill=rgb('#e89a90'))
    for (bx, by) in ((150, 60), (170, 70), (190, 64), (470, 50), (486, 58)): d.line([(bx - 4, by - 2), (bx, by), (bx + 4, by - 2)], fill=rgb('#2a1c4a'))
    far = Layer()
    ridge(far, 250, 120, '#8a6ab0', r, 170, 0.3); mist(far, 190, 240, '#f0b0c0', 0.45)
    ridge(far, 272, 90, '#6a4a98', r, 110, 0.5, '#5a3e88'); mist(far, 230, 268, '#ffc0b0', 0.45)
    skyline(far, 282, 6, 26, '#5a3e88', ['#ffd88a'], r, lit=0.2, wmin=6, wmax=14, wx=3, wy=4, glowp=0.0)
    ridge(far, 296, 50, '#3e2a70', r, 60, 0.7, '#34225e')
    pagoda(far, 330, 236, 5, 40, '#2a1c54', '#1c1240', '#ffd88a')
    far.rect(0, 294, LW, H, '#6a4a98')
    for y in range(294, H, 2):
        for x in range(0, LW, 4):
            if r.random() < 0.35: far.rect(x, y, x + r.randint(2, 6), y + 1, r.choice(['#ffb36b', '#ffd88a', '#c07ab0']))
    SAK = ('#8a3a6a', '#d86a9a', '#ffa8c8', '#ffe0ec', '#2a1620'); WIL = ('#2a4a3a', '#4a7a52', '#8ac06a', '#d8f0a0', '#2a1c16')
    mid = Layer()
    for x in range(20, LW, 70): tree2(mid, x + r.randint(-14, 14), 300, r.randint(84, 130), r.randint(26, 38), SAK if r.random() < 0.75 else WIL, r, r.randint(-10, 10))
    bx = 520                                                    # arched bridge
    for x in range(0, 150):
        y = 300 - int(34 * math.sin(math.pi * x / 150)); mid.rect(bx + x, y, bx + x + 1, y + 5, '#c8283a'); mid.rect(bx + x, y + 5, bx + x + 1, y + 7, '#6a1018')
        if x % 12 == 0: mid.rect(bx + x, y - 12, bx + x + 2, y, '#c8283a')
        mid.rect(bx + x, y - 12, bx + x + 1, y - 10, '#e0404a')
    pagoda(mid, 1010, 300, 4, 130, '#3a2238', '#1c1024', '#ffcf8a')
    building(mid, 820, 90, 300, 120, '#e0d8e8', ['#8fd0ff', '#ffffff'], r, lit=0.5, rim='#ffffff', roof=False); mid.rect(852, 166, 878, 190, '#1c1024'); mid.rect(862, 168, 868, 188, '#39ff7a', True); mid.rect(854, 175, 876, 181, '#39ff7a', True)
    near = Layer(); ground(near, '#d8ccb0', '#5a5064', '#221a2c', None, ['#ffb36b', '#ff9ac0', '#fff3c8'], r)
    tree2(near, 50, G, 140, 42, SAK, r, 12)
    near.rect(90, G - 11, 138, G - 8, '#8a5a3a'); near.rect(94, G - 8, 97, G, '#4a3226'); near.rect(131, G - 8, 134, G, '#4a3226'); near.rect(90, G - 22, 138, G - 19, '#8a5a3a'); near.rect(92, G - 19, 94, G - 11, '#4a3226'); near.rect(134, G - 19, 136, G - 11, '#4a3226')
    lamp(near, 160, '#ffd88a', 64, '#3a2a48')
    def garage(x, name, col):
        near.rect(x, G - 84, x + 150, G, '#4a4258'); near.rect(x, G - 84, x + 150, G - 80, '#a89ab8'); near.rect(x + 8, G - 58, x + 96, G, '#0a0a14'); near.rect(x + 10, G - 56, x + 94, G - 1, '#ffb36b', True)
        for yy in range(G - 56, G - 40, 4): near.rect(x + 10, yy, x + 94, yy + 2, '#6a6278')
        near.rect(x + 20, G - 30, x + 62, G - 6, '#2a2038'); near.ell([x + 24, G - 12, x + 36, G], '#0a0a14'); near.ell([x + 48, G - 12, x + 60, G], '#0a0a14'); near.rect(x + 28, G - 38, x + 54, G - 30, '#4a3a68')
        near.rect(x + 106, G - 44, x + 140, G, '#1c1628'); near.rect(x + 108, G - 42, x + 138, G - 22, col, True); tsign(near, x + 10, G - 78, name, col)
    garage(196, "SOCKET'S", '#ffb000'); vending(near, 352, '#39ff7a')
    tree2(near, 410, G, 124, 38, SAK, r, -8); slantern(near, 446); torii(near, 474, 1.15, '#e0503a'); slantern(near, 556)
    near.rect(590, G - 3, 750, G, '#8a8098'); near.rect(594, G - 2, 746, G, '#6ab0d8', True)        # pond
    for _ in range(12): xx = r.randint(598, 736); near.rect(xx, G - 2, xx + r.randint(3, 7), G - 1, r.choice(['#ffffff', '#ffb0d0', '#8ac06a']))
    tree2(near, 800, G, 150, 44, SAK, r, 14); lamp(near, 860, '#ffd88a', 64, '#3a2a48')
    near.rect(890, G - 110, 1060, G, '#e8e2f0'); near.rect(890, G - 110, 1060, G - 104, '#ffffff'); near.rect(1056, G - 110, 1060, G, '#a89ab8')
    for yy in range(G - 96, G - 40, 18):
        for xx in range(898, 1050, 16): near.rect(xx, yy, xx + 10, yy + 10, '#8fd0ff' if r.random() < 0.6 else '#5a6a8a', r.random() < 0.3)
    near.rect(946, G - 36, 1006, G, '#0a0a14'); near.rect(948, G - 34, 1004, G, '#c8fff0', True); near.rect(975, G - 34, 977, G, '#0a0a14'); tsign(near, 1012, G - 50, 'E.R.', '#ff3b30')
    near.rect(962, G - 132, 990, G - 112, '#0a0a14'); near.rect(973, G - 130, 979, G - 114, '#39ff7a', True); near.rect(965, G - 125, 987, G - 119, '#39ff7a', True)
    tree2(near, 1120, G, 130, 40, WIL, r, -10); slantern(near, 1160); tree2(near, 1240, G, 120, 36, SAK, r, 8)
    for _ in range(140):
        xx = r.randrange(LW); near.rect(xx, G - r.randint(1, 4), xx + 1, G, r.choice(['#6aa05a', '#8ac06a']))
        if r.random() < 0.25: near.rect(xx, G - 5, xx + 2, G - 3, r.choice(['#ffb0d0', '#fff3c8', '#ff6a8a']))
    front = Layer()
    for x in (120, 520, 900):
        for _ in range(5):
            x0 = x + r.randint(-60, 60); y0 = r.randint(-6, 30); x1 = x0 + r.randint(40, 110); y1 = y0 + r.randint(20, 60)
            front.line([(x0, y0), ((x0 + x1) // 2, y0 + 6), (x1, y1)], '#1c0e16', 3)
            for _ in range(26):
                u = r.random(); px = int(x0 + (x1 - x0) * u + r.randint(-9, 9)); py = int(y0 + (y1 - y0) * u * u + r.randint(-5, 12)); q = r.randint(2, 5)
                front.ell([px - q, py - q, px + q, py + q], r.choice(['#ffa8c8', '#ffe0ec', '#d86a9a']))
    for x in range(0, LW, 3):
        if r.random() < 0.5: hh = r.randint(3, 12); front.rect(x, H - hh, x + 1, H, r.choice(['#1c2a1c', '#2a4a2a']))
    return s, far, mid, near, front

def fronts(k, r):
    f = Layer()
    if k == 'port':
        for x in range(40, LW, 210): f.rect(x, H - 34, x + 8, H, '#05060f'); f.rect(x - 3, H - 38, x + 11, H - 32, '#05060f'); f.rect(x + 2, H - 36, x + 6, H - 34, '#ffb000', True); f.line([(x + 4, H - 28), (x + 110, H - 14), (x + 214, H - 28)], '#05060f', 2)
    if k == 'central':
        for x in range(90, LW, 260): f.rect(x, H - 50, x + 6, H, '#030612'); f.rect(x - 10, H - 56, x + 16, H - 48, '#030612'); f.rect(x - 8, H - 54, x + 14, H - 52, '#3d7bff', True)
    if k == 'bay':
        for x in range(70, LW, 240): f.rect(x, 40, x + 5, H, '#0c030a'); f.rect(x - 16, 40, x + 5, 44, '#0c030a'); f.rect(x - 20, 44, x - 8, 62, '#ff3b30', True); f.rect(x - 18, 42, x - 10, 44, '#0c030a'); f.rect(x - 17, 62, x - 11, 66, '#ffd27a', True)
    return f

ENV2 = {'north': env_north2, 'dmz': env_dmz2}
def build_all():
    comps = {}
    for i, k in enumerate(['port', 'north', 'central', 'bay', 'dmz']):
        r = random.Random(21 + i * 7); random.seed(9 + i)
        if k in ENV2: s, far, mid, near, front = ENV2[k](r)
        else: s, far, mid, near = art.ENVS[k](r); front = fronts(k, r)
        terrain(near, k, random.Random(3 + i))
        import props; print(k, 'props', props.place(near, k, PROFILES[k], random.Random(40 + i)))
        f, m, n, fr = far.final(0.7), mid.final(1.0), near.final(1.15), front.final(0.8)
        for nm, im in (('sky', s), ('far', f), ('mid', m), ('near', n), ('front', fr)): im.save(f'{OUT}/{k}_{nm}.png')
        comp = s.copy()
        for lay, off in ((f, 40), (m, 200), (n, 0)): comp.alpha_composite(lay.crop((off, 0, off + W, H)))
        comps[k] = comp; cp = comp.copy(); cp.alpha_composite(fr.crop((0, 0, W, H))); cp.save(f'{OUT}/{k}_preview.png')
    return comps

# ================= NETWORK AVATAR =================
AVC = {'green': '#39ff7a', 'amber': '#ffb000', 'cyan': '#29e6ff', 'pink': '#ff5aa8'}
def avatar(head='lantern', hat='cowboy', body='poncho', color='green', s=2, t=0.0):
    c = rgb(AVC[color]); hot = rgb('#ffb000' if color != 'amber' else '#ffffff'); bk = rgb('#010a04')
    im = Image.new('RGBA', (56 * s, 72 * s)); d = ImageDraw.Draw(im); lw = max(1, s // 1 if s < 2 else s - 1)
    T = lambda x, y: (x * s, y * s); bob = math.sin(t) * 1.2; cx = 28
    def pl(pts, fill=bk, close=True):
        q = [T(x, y + bob) for x, y in pts]; d.polygon(q, fill=fill); d.line(q + ([q[0]] if close else []), fill=c, width=lw)
    ln = lambda pts, col=c: d.line([T(x, y + bob) for x, y in pts], fill=col, width=lw)
    d.line([T(cx - 3, 30 + bob), T(cx - 14, 36 + bob + math.sin(t + 1) * 2), T(cx - 22, 30 + math.sin(t + 2) * 3), T(cx - 26, 38)], fill=rgb(AVC[color], 150), width=lw)   # neck cable
    sw = math.sin(t) * 2
    if body != 'ghost':
        for sx_, ph in ((-5, 0), (5, math.pi)):
            fx = cx + sx_ + math.sin(t + ph) * 3; d.line([T(cx + sx_, 52 + bob), T(fx, 64)], fill=c, width=lw); d.line([T(fx - 1, 64), T(fx + 5, 64)], fill=c, width=lw); d.point(T(fx - 2, 63), fill=hot)
    if body == 'poncho':
        pl([(cx - 4, 28), (cx + 4, 28), (cx + 15 + sw, 50), (cx + 9, 47), (cx + 4, 53), (cx, 48), (cx - 4, 53), (cx - 9, 47), (cx - 15 + sw, 50)])
        ln([(cx - 9, 40), (cx + 9, 40)], hot); ln([(cx - 11, 44), (cx - 7, 42), (cx - 3, 44), (cx + 1, 42), (cx + 5, 44), (cx + 9, 42), (cx + 11, 44)])
    elif body == 'duster':
        pl([(cx - 6, 28), (cx + 6, 28), (cx + 8, 40), (cx + 10 + sw, 56), (cx + 2, 56), (cx, 44), (cx - 2, 56), (cx - 10 + sw, 56), (cx - 8, 40)])
        ln([(cx - 6, 28), (cx, 36), (cx + 6, 28)]); d.rectangle([*T(cx - 1, 40 + bob), *T(cx + 1, 42 + bob)], fill=hot)
    else:
        pl([(cx - 8, 28), (cx + 8, 28), (cx + 11, 52), (cx + 7, 58 + sw), (cx + 3, 53), (cx, 59 - sw), (cx - 3, 53), (cx - 7, 58 + sw), (cx - 11, 52)])
    if head == 'lantern':
        d.ellipse([*T(cx - 9, 10 + bob), *T(cx + 9, 28 + bob)], fill=bk, outline=c, width=lw)
        for yy in (14, 19, 24): ln([(cx - 8, yy), (cx + 8, yy)], rgb(AVC[color], 120))
        d.ellipse([*T(cx - 5, 16 + bob), *T(cx - 2, 20 + bob)], fill=hot); d.ellipse([*T(cx + 2, 16 + bob), *T(cx + 5, 20 + bob)], fill=hot); ln([(cx - 3, 24), (cx, 25), (cx + 3, 24)], hot)
    elif head == 'crt':
        pl([(cx - 10, 11), (cx + 10, 11), (cx + 10, 27), (cx - 10, 27)]); pl([(cx - 7, 14), (cx + 7, 14), (cx + 7, 24), (cx - 7, 24)], rgb(AVC[color], 40))
        d.rectangle([*T(cx - 4, 17 + bob), *T(cx - 2, 20 + bob)], fill=hot); d.rectangle([*T(cx + 2, 17 + bob), *T(cx + 4, 20 + bob)], fill=hot); ln([(cx - 3, 22), (cx + 3, 22)], hot)
    elif head == 'cat':
        pl([(cx - 9, 14), (cx - 8, 6), (cx - 3, 11), (cx + 3, 11), (cx + 8, 6), (cx + 9, 14), (cx + 9, 24), (cx + 5, 28), (cx - 5, 28), (cx - 9, 24)])
        ln([(cx - 5, 18), (cx - 2, 19)], hot); ln([(cx + 2, 19), (cx + 5, 18)], hot); ln([(cx - 1, 23), (cx, 24), (cx + 1, 23)], hot); ln([(cx + 7, 22), (cx + 13, 21)]); ln([(cx - 7, 22), (cx - 13, 21)])
    else:
        pl([(cx - 8, 12), (cx + 8, 12), (cx + 9, 20), (cx + 5, 24), (cx + 5, 28), (cx - 5, 28), (cx - 5, 24), (cx - 9, 20)])
        d.rectangle([*T(cx - 5, 16 + bob), *T(cx - 2, 20 + bob)], fill=hot); d.rectangle([*T(cx + 2, 16 + bob), *T(cx + 5, 20 + bob)], fill=hot)
        for xx in (-3, 0, 3): ln([(cx + xx, 24), (cx + xx, 28)])
    if hat == 'cowboy':
        pl([(cx - 16, 11), (cx - 8, 13), (cx + 8, 13), (cx + 16, 11), (cx + 9, 9), (cx + 6, 2), (cx, 4), (cx - 6, 2), (cx - 9, 9)]); ln([(cx - 8, 9), (cx + 8, 9)], hot)
    elif hat == 'kasa':
        pl([(cx - 17, 13), (cx, 1), (cx + 17, 13)]); ln([(cx - 9, 13), (cx, 1), (cx + 9, 13)], rgb(AVC[color], 120))
    elif hat == 'antenna':
        ln([(cx + 4, 11), (cx + 8, 1)]); d.ellipse([*T(cx + 6, -1 + bob + 1), *T(cx + 10, 4 + bob)], fill=hot); ln([(cx - 4, 11), (cx - 7, 5)])
    g = im.filter(ImageFilter.GaussianBlur(1.2 * s)); out = Image.new('RGBA', im.size); out.alpha_composite(g); out.alpha_composite(im)
    return out

def network2():
    base = Image.open(f'{OUT}/network.gif'); fr = []
    for f in range(8):
        base.seek(f); s = base.convert('RGBA'); d = ImageDraw.Draw(s)
        d.rectangle([296, 236, 346, 306], fill=rgb('#010a04'))
        # redraw the floor grid patch under the old avatar
        HZ, VX = 190, 320
        for i in range(-3, 4): d.line([(VX + i * 10, HZ), (VX + i * 120, H)], fill=rgb('#1c9a4a'))
        for kx in range(10):
            z = (kx + 1 - f / 8.0); y = HZ + 170 / z
            if 236 <= y <= 306: d.line([(296, y), (346, y)], fill=rgb('#1c9a4a' if z > 2 else '#39ff7a'))
        av = avatar('lantern', 'cowboy', 'poncho', 'green', 2, f / 8 * 2 * math.pi)
        d.ellipse([292, 322, 350, 332], outline=rgb('#1c9a4a'))
        s.alpha_composite(av, (320 - 56, 328 - 132)); fr.append(s)
    fr2 = [x.convert('RGB').quantize(colors=32, dither=Image.Dither.NONE) for x in fr]
    fr2[0].save(f'{OUT}/network2.gif', save_all=True, append_images=fr2[1:], duration=90, loop=0)

# ================= COMBAT =================
def melee2(bg):
    sk = GOONS['skirt']; fr = []
    seq = [(H_GUARD, fig.IDLE, 0, None)] * 3 + [(H_WIND, fig.IDLE, 0, None), (H_PUNCH, fig.HIT, 4, ('hit', '1')), (H_PUNCH, fig.HIT, 6, ('hit', '1')), (H_GUARD, fig.IDLE, 3, None),
           (H_PUNCH, fig.HIT, 6, ('hit', '2')), (H_GUARD, fig.IDLE, 4, None), (H_KICK, fig.HIT, 9, ('hit', '3')), (H_KICK, fig.HIT, 12, ('hit', '3')), (H_WIND, fig.IDLE, 9, ('charge', '')),
           (H_PUNCH, fig.HIT, 24, ('big', 'UNLEASH x1.5')), (H_PUNCH, fig.HIT, 42, ('big', 'UNLEASH x1.5')), (H_PUNCH, fig.HIT, 52, ('big2', 'UNLEASH x1.5')),
           (H_GUARD, fig.HIT, 52, None), (H_GUARD, fig.IDLE, 36, None), (H_GUARD, fig.IDLE, 18, None), (H_GUARD, fig.IDLE, 4, None), (H_BLOCK, fig.SWING, -8, ('block', 'BLOCK')), (H_BLOCK, fig.SWING, -8, ('block', 'BLOCK')), (H_GUARD, fig.IDLE, 0, None), (H_GUARD, fig.IDLE, 0, None)]
    for i, (hp, gp, dx, fx) in enumerate(seq):
        s = bg.copy(); d = ImageDraw.Draw(s); d.fontmode = '1'; HXp, GX = 258, 352
        d.ellipse([HXp - 26, G - 3, HXp + 30, G + 4], fill=rgb('#0a0410')); d.ellipse([GX - 24 + dx, G - 3, GX + 26 + dx, G + 4], fill=rgb('#0a0410'))
        gf = gfig(sk, gp).transpose(Image.FLIP_LEFT_RIGHT); s.alpha_composite(gf, (GX + dx - 60, G - 111)); puth(s, hero(hp, i * 0.8), HXp)
        if fx:
            kx, t = fx; ix, iy = 320, G - 62
            if kx == 'hit': spark(d, ix, iy if t != '3' else G - 44, 13); label(d, ix + 10, G - 124, 'COMBO ' + t, '#ffb000')
            if kx == 'charge': d.ellipse([HXp + 6, G - 84, HXp + 34, G - 56], outline=rgb('#ffb000'), width=2); d.ellipse([HXp + 12, G - 78, HXp + 28, G - 62], outline=rgb('#ffffff'), width=1)
            if kx in ('big', 'big2'):
                rr = 20 if kx == 'big' else 34
                d.ellipse([ix - rr, iy - rr, ix + rr, iy + rr], outline=rgb('#ffb000'), width=3); d.ellipse([ix - rr // 2, iy - rr // 2, ix + rr // 2, iy + rr // 2], outline=rgb('#ffffff'), width=2)
                spark(d, ix, iy, rr + 12, '#ffb000'); label(d, ix - 20, G - 140, t, '#ffd27a')
            if kx == 'block': spark(d, 300, G - 84, 9, '#29e6ff'); label(d, 250, G - 136, t, '#29e6ff')
        fr.append(s)
    gif('melee2', fr, 100)

def gun2(bg):
    cop = GOONS['cop']; fr = []; HXp, T1, T2 = 150, 450, 570
    AREA = {'BODY': (G - 82, G - 46, 13), 'LEGS': (G - 42, G - 3, 12)}
    seq = [(0, 'BODY', 78, 7, None)] * 2 + [(0, 'BODY', 82, 4, None), (0, 'BODY', 86, 1, None), (0, 'BODY', 86, 1, 'fire'), (0, 'BODY', 86, 1, 'hit'), (0, 'BODY', 78, 7, 'rec'), (0, 'BODY', 78, 7, None),
           (0, 'BODY', 78, 7, 'efire'), (0, 'BODY', 78, 7, 'emiss'), (0, 'LEGS', 52, 7, 'r2'), (0, 'LEGS', 52, 7, 'r2'), (0, 'LEGS', 56, 4, None), (0, 'LEGS', 56, 4, 'fire'), (0, 'LEGS', 56, 4, 'miss'),
           (1, 'BODY', 61, 8, 'r1'), (1, 'BODY', 61, 8, 'r1'), (1, 'BODY', 66, 4, None), (1, 'BODY', 70, 1, 'fire'), (1, 'BODY', 70, 1, 'hit'), (1, 'BODY', 61, 7, 'rec'), (1, 'BODY', 61, 7, None), (0, 'BODY', 78, 7, 'r1'), (0, 'BODY', 78, 7, None)]
    for i, (ti, area, pct, pad, ev) in enumerate(seq):
        s = bg.copy(); d = ImageDraw.Draw(s); d.fontmode = '1'; tx = (T1, T2)[ti]
        for j, x in enumerate((T1, T2)):
            d.ellipse([x - 26, G - 3, x + 26, G + 4], fill=rgb('#030612'))
            pose = fig.HIT if (ev in ('hit', 'rec') and j == ti and area == 'BODY') else fig.AIM
            s.alpha_composite(gfig(cop, pose).transpose(Image.FLIP_LEFT_RIGHT), (x - 60, G - 111))
        d.ellipse([HXp - 28, G - 3, HXp + 32, G + 4], fill=rgb('#030612')); puth(s, hero(H_CROUCH, i * 0.5), HXp)
        my = G - 52; y0, y1, hw = AREA[area]; reticle(d, tx, y0, y1, hw, '#ff2e88', pad); label(d, tx - 22, y0 - pad - 14, f'{area} {pct}%', '#ff8fc0')
        if ev == 'fire': spark(d, HXp + 54, my, 9); d.line([(HXp + 62, my), (HXp + 190, my + (0 if area == 'BODY' else 8))], fill=rgb('#fff3a8'), width=2)
        if ev == 'hit': spark(d, tx - 6, G - 64, 11, '#ff8fc0'); d.line([(tx - 110, G - 60), (tx - 12, G - 63)], fill=rgb('#fff3a8'), width=2); label(d, tx - 8, G - 132, 'HIT', '#ffffff')
        if ev == 'miss': d.line([(tx - 90, my + 20), (tx + 60, my + 36)], fill=rgb('#fff3a8'), width=1); label(d, tx - 12, G - 132, 'MISS', '#b9c2e6')
        if ev == 'efire': spark(d, T1 - 56, G - 78, 9, '#8fc0ff'); d.line([(T1 - 66, G - 78), (T1 - 210, G - 80)], fill=rgb('#cfe0ff'), width=2)
        if ev == 'emiss': d.line([(HXp + 110, G - 80), (HXp - 80, G - 83)], fill=rgb('#cfe0ff'), width=2); label(d, HXp - 14, G - 100, 'DUCKED', '#29e6ff')
        if ev == 'r2': label(d, tx + 24, G - 24, 'RT: AREA', '#ffd27a', FONT_S)
        if ev == 'r1': label(d, tx - 30, G + 10, 'RB: NEXT TARGET', '#ffd27a', FONT_S)
        fr.append(s)
    gif('gun2', fr, 110)

if __name__ == '__main__':
    comps = build_all()
    sheet = Image.new('RGBA', (960, 120))
    for i in range(8): sheet.alpha_composite(hero(H_RUN(i / 8 * 2 * math.pi), i / 8 * 2 * math.pi), (i * 120, 0))
    sheet.save(f'{OUT}/hero2_run.png'); hero(H_IDLE, 0.4).save(f'{OUT}/hero2_idle.png'); hero(H_IDLE, 0.4, 4).save(f'{OUT}/hero2_big.png')
    for k, st in GOONS.items(): fig.fig(st, fig.AIM if st['weapon'] in ('pistol', 'rifle') else fig.GUARD, 3).transpose(Image.FLIP_LEFT_RIGHT).save(f'{OUT}/goon2_{k}.png')
    fig.fig(GOONS['dock'], fig.AIM, 1.5, True).transpose(Image.FLIP_LEFT_RIGHT).save(f'{OUT}/xray2_goon.png')
    melee2(comps['bay']); gun2(comps['central']); network2()
    for i, (hd, ht, bd, cl) in enumerate((('lantern', 'cowboy', 'poncho', 'green'), ('crt', 'antenna', 'duster', 'cyan'), ('cat', 'kasa', 'ghost', 'pink'), ('skull', 'cowboy', 'duster', 'amber'))):
        avatar(hd, ht, bd, cl, 4, 0.6).save(f'{OUT}/avatar_{i}.png')
    import json; json.dump({k: [round(v, 1) for v in track(k)] for k in PROFILES}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tracks.json'), 'w'))
    cs = Image.new('RGB', (1920, 1200), (16, 16, 26))
    for i, k in enumerate(['port', 'north', 'central', 'bay', 'dmz']): cs.paste(Image.open(f'{OUT}/{k}_preview.png').convert('RGB'), ((i % 3) * 640, (i // 3) * 360))
    m = Image.open(f'{OUT}/melee2.gif'); m.seek(13); cs.paste(m.convert('RGB'), (1280, 360))
    sh = Image.open(f'{OUT}/hero2_run.png'); cs.paste(sh.resize((1920, 240), Image.NEAREST).convert('RGB'), (0, 720))
    hb = Image.open(f'{OUT}/hero2_big.png'); cs.paste(hb.resize((240, 240), Image.NEAREST), (0, 960), hb.resize((240, 240), Image.NEAREST))
    x = 260
    for i in range(4): a = Image.open(f'{OUT}/avatar_{i}.png'); cs.paste(a, (x, 940), a); x += 230
    g = Image.open(f'{OUT}/network2.gif').convert('RGB'); cs.paste(g.crop((200, 150, 440, 360)), (1200, 970))
    g2 = Image.open(f'{OUT}/gun2.gif'); g2.seek(5); cs.paste(g2.convert('RGB').resize((480, 270)), (1440, 930))
    cs.save('/tmp/sheet3.png')
