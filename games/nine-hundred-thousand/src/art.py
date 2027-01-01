import numpy as np, random, math, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops

W, H, G = 640, 360, 300          # native screen, ground line
LW = 1280                         # tileable layer width
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')
os.makedirs(OUT, exist_ok=True)

def rgb(h, a=255):
    if not isinstance(h, str): return tuple(h[:3]) + (a,)
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)
def mix(a, b, t):
    a, b = rgb(a) if isinstance(a, str) else a, rgb(b) if isinstance(b, str) else b
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (255,)
FONT = ImageFont.load_default(size=10)
FONT_S = ImageFont.load_default(size=8)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0

def sky(stops, steps=18, w=W, h=H):
    ys = np.linspace(0, 1, h)
    pos = [s[0] for s in stops]; cols = np.array([rgb(s[1])[:3] for s in stops], float)
    img = np.zeros((h, w, 3))
    for c in range(3): img[:, :, c] = np.interp(ys, pos, cols[:, c])[:, None]
    t = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w, None]
    q = 256 / steps
    return Image.fromarray(np.clip(np.floor(img / q + t) * q, 0, 255).astype(np.uint8)).convert('RGBA')

class Layer:
    def __init__(s, w=LW, h=H):
        s.w, s.h = w, h
        s.img = Image.new('RGBA', (w, h)); s.em = Image.new('RGBA', (w, h))
        s.d = ImageDraw.Draw(s.img); s.e = ImageDraw.Draw(s.em)
        s.d.fontmode = '1'; s.e.fontmode = '1'
    def c(s, col): return rgb(col) if isinstance(col, str) else col
    def rect(s, x0, y0, x1, y1, col, glow=False):
        if x1 <= x0 or y1 <= y0: return
        s.d.rectangle([x0, y0, x1 - 1, y1 - 1], fill=s.c(col))
        if glow: s.e.rectangle([x0, y0, x1 - 1, y1 - 1], fill=s.c(col))
    def poly(s, pts, col, glow=False):
        s.d.polygon(pts, fill=s.c(col))
        if glow: s.e.polygon(pts, fill=s.c(col))
    def line(s, pts, col, w=1, glow=False):
        s.d.line(pts, fill=s.c(col), width=w)
        if glow: s.e.line(pts, fill=s.c(col), width=w)
    def ell(s, box, col, glow=False):
        s.d.ellipse(box, fill=s.c(col))
        if glow: s.e.ellipse(box, fill=s.c(col))
    def text(s, x, y, t, col, glow=True, font=FONT):
        s.d.text((x, y), t, fill=s.c(col), font=font)
        if glow: s.e.text((x, y), t, fill=s.c(col), font=font)
    def dither(s, x0, y0, x1, y1, col, dens=0.5):
        c = s.c(col)
        for y in range(y0, y1):
            for x in range(x0, x1):
                if BAYER[y % 4, x % 4] < dens: s.img.putpixel((x % s.w, y), c)
    def final(s, strength=1.0):
        em3 = Image.new('RGBA', (s.w * 3, s.h))
        for i in range(3): em3.paste(s.em, (i * s.w, 0))
        a = np.asarray(em3.filter(ImageFilter.GaussianBlur(2.2)), float)[:, s.w:2 * s.w]
        b = np.asarray(em3.filter(ImageFilter.GaussianBlur(7)), float)[:, s.w:2 * s.w]
        glow = (a[:, :, :3] * (a[:, :, 3:] / 255) * 0.9 + b[:, :, :3] * (b[:, :, 3:] / 255) * 1.2) * strength
        base = np.asarray(s.img, float)
        ba = base[:, :, 3:] / 255
        out = base[:, :, :3] * ba + glow
        ga = np.clip(glow.max(axis=2, keepdims=True) * 1.6, 0, 255)
        alpha = np.maximum(base[:, :, 3:], ga)
        # un-premultiply where only glow
        rgbv = np.where(alpha > 0, out / np.maximum(alpha / 255, 1e-3) * np.where(ba > 0, ba + (1 - ba) * 0 + (alpha / 255 - ba) * 0 + 0, 1), 0)
        rgbv = np.where(ba > 0.99, out, np.where(alpha > 0, glow / np.maximum(alpha / 255, 1e-3) + base[:, :, :3] * ba, 0))
        arr = np.concatenate([np.clip(rgbv, 0, 255), alpha], axis=2)
        arr[:, :, :3] = np.floor(arr[:, :, :3] / 8) * 8 + 4      # crunchy 5-bit colour
        arr[:, :, 3] = np.where(arr[:, :, 3] > 250, 255, np.floor(arr[:, :, 3] / 32) * 32)
        return Image.fromarray(arr.astype(np.uint8), 'RGBA')

# ---------- shared pieces ----------
def glyphs(L, x, y, n, col, vertical=True, g=5, rng=random):
    for i in range(n):
        gx, gy = (x, y + i * (g + 2)) if vertical else (x + i * (g + 2), y)
        for _ in range(rng.randint(2, 4)):
            if rng.random() < 0.5:
                yy = gy + rng.randint(0, g - 1); a, b = sorted(rng.sample(range(g + 1), 2))
                L.rect(gx + a, yy, gx + max(b, a + 2), yy + 1, col, True)
            else:
                xx = gx + rng.randint(0, g - 1); a, b = sorted(rng.sample(range(g + 1), 2))
                L.rect(xx, gy + a, xx + 1, gy + max(b, a + 2), col, True)

def sign(L, x, y, n, col, vertical=True, rng=random, plate='#0a0a14'):
    g = 5; w, h = (g + 4, n * (g + 2) + 2) if vertical else (n * (g + 2) + 2, g + 4)
    L.rect(x - 1, y - 1, x + w + 1, y + h + 1, col, True)
    L.rect(x, y, x + w, y + h, plate)
    glyphs(L, x + 2, y + 2, n, col, vertical, g, rng)
    return w, h

def tsign(L, x, y, t, col, plate='#0a0a14', font=FONT):
    w = int(L.d.textlength(t, font=font)) + 6; h = 13 if font is FONT else 11
    L.rect(x - 1, y - 1, x + w + 1, y + h + 1, col, True)
    L.rect(x, y, x + w, y + h, plate)
    L.text(x + 3, y + 0, t, col, True, font)
    return w

def building(L, x, w, base, h, body, wins, rng, wx=4, wy=5, lit=0.35, rim=None, roof=True, glowp=0.12):
    top = base - h
    L.rect(x, top, x + w, base, body)
    L.rect(x, top, x + 1, base, mix(body, '#000000', 0.35))
    if rim: L.rect(x + w - 1, top, x + w, base, rim); L.rect(x, top, x + w, top + 1, rim)
    for yy in range(top + 4, base - 3, wy):
        run = 0
        for xx in range(x + 3, x + w - 3, wx):
            if run > 0 or rng.random() < lit:
                if run == 0: run = rng.randint(1, 4); colr = rng.choice(wins)
                run -= 1
                L.rect(xx, yy, xx + wx - 2, yy + wy - 2, colr, rng.random() < glowp)
            else:
                L.rect(xx, yy, xx + wx - 2, yy + wy - 2, mix(body, '#000000', 0.3))
    if roof:
        r = rng.random()
        if r < 0.35:
            ax = x + rng.randint(3, max(4, w - 4)); ah = rng.randint(8, 26)
            L.rect(ax, top - ah, ax + 1, top, body); L.rect(ax, top - ah, ax + 1, top - ah + 1, '#ff3b30', True)
        elif r < 0.6:
            tx = x + rng.randint(2, max(3, w - 12)); L.rect(tx, top - 7, tx + 9, top, mix(body, '#ffffff', 0.08)); L.rect(tx + 1, top - 2, tx + 2, top, body)
        elif r < 0.8:
            L.rect(x + 3, top - 4, x + w - 3, top, mix(body, '#000000', 0.2))

def skyline(L, base, hmin, hmax, body, wins, rng, lit=0.2, wmin=14, wmax=40, rim=None, wx=4, wy=5, signs=None, glowp=0.1):
    x = 0
    while x < L.w:
        w = min(rng.randint(wmin, wmax), L.w - x)
        if L.w - x - w < wmin: w = L.w - x
        h = rng.randint(hmin, hmax)
        b = mix(body, '#000000', rng.random() * 0.25)
        building(L, x, w, base, h, b, wins, rng, wx, wy, lit, rim, True, glowp)
        if signs and w > 18 and rng.random() < 0.55:
            col = rng.choice(signs)
            if rng.random() < 0.6: sign(L, x + rng.randint(2, w - 12), base - h + rng.randint(6, max(7, h // 2)), rng.randint(2, 5), col, True, rng)
            else: sign(L, x + 2, base - h + rng.randint(8, max(9, h // 2)), max(1, min(3, (w - 6) // 7)), col, False, rng)
        x += w + (rng.randint(0, 3) if rng.random() < 0.3 else 0)

def hills(L, base, amp, col, rng, rough=0.55, seg=64):
    n = L.w // seg; pts = [rng.random() for _ in range(n)]
    ys = []
    for x in range(L.w):
        i = x / seg; a = pts[int(i) % n]; b = pts[(int(i) + 1) % n]; t = i - int(i); t = t * t * (3 - 2 * t)
        ys.append(a + (b - a) * t)
    fine = [rng.random() for _ in range(L.w // 8)]
    for x in range(L.w):
        f = fine[(x // 8) % len(fine)]
        y = int(base - amp * (ys[x] * (1 - rough * 0.3) + f * rough * 0.12))
        L.rect(x, y, x + 1, L.h, col)

def lamp(L, x, col='#ffd27a', h=70, pole='#1a1c2c'):
    L.rect(x, G - h, x + 2, G, pole); L.rect(x - 6, G - h, x + 2, G - h + 2, pole)
    L.rect(x - 7, G - h + 2, x - 2, G - h + 4, col, True)
    for i in range(0, 40, 2):
        L.e.line([(x - 5 - i // 3, G - h + 4 + i), (x - 4 + i // 3, G - h + 4 + i)], fill=rgb(col, 26))

def ground(L, top, mid, dark, stripe=None, refl=None, rng=random):
    L.rect(0, G, L.w, L.h, mid); L.rect(0, G, L.w, G + 2, top); L.rect(0, G + 2, L.w, G + 3, dark)
    for x in range(0, L.w, 32): L.rect(x, G + 3, x + 1, G + 14, dark)
    L.rect(0, G + 14, L.w, G + 15, dark)
    L.dither(0, G + 15, L.w, G + 30, dark, 0.5); L.rect(0, G + 30, L.w, L.h, dark)
    if stripe:
        for x in range(0, L.w, 16): L.poly([(x, G + 3), (x + 8, G + 3), (x + 4, G + 8), (x - 4, G + 8)], stripe)
    if refl:
        for _ in range(46):
            x = rng.randrange(0, L.w - 14); col = rng.choice(refl); w = rng.randint(4, 14)
            for y in range(G + 16, G + 56, 2):
                if rng.random() < 0.75: L.rect(x + rng.randint(-1, 1), y, x + w + rng.randint(-1, 1), y + 1, rgb(col, 120 - (y - G) * 2))

def vending(L, x, col='#29e6ff'):
    L.rect(x, G - 30, x + 16, G, '#1d2238'); L.rect(x + 1, G - 29, x + 15, G - 12, col, True)
    for i in range(3):
        for j in range(3): L.rect(x + 2 + j * 4, G - 28 + i * 5, x + 5 + j * 4, G - 25 + i * 5, random.choice(['#ff2e88', '#ffb000', '#ffffff', '#39ff7a']))
    L.rect(x + 3, G - 8, x + 13, G - 4, '#0a0a14')

def shop(L, x, w, wall, lightc, awn, signc, rng, text=None, h=92):
    top = G - h
    L.rect(x, top, x + w, G, wall); L.rect(x, top, x + w, top + 2, mix(wall, '#ffffff', 0.18)); L.rect(x + w - 1, top, x + w, G, mix(wall, '#000000', 0.4))
    for yy in range(top + 6, G - 50, 7): L.rect(x + 2, yy, x + w - 2, yy + 1, mix(wall, '#000000', 0.18))
    wx0, wx1 = x + 6, x + w - 22
    L.rect(wx0 - 1, G - 40, wx1 + 1, G - 8, '#0a0a14'); L.rect(wx0, G - 39, wx1, G - 9, lightc, True)
    for sx in range(wx0 + 2, wx1 - 4, 7):
        hh = rng.randint(6, 18); L.rect(sx, G - 10 - hh, sx + 4, G - 10, mix(lightc, '#000000', 0.55))
    L.rect(wx0, G - 26, wx1, G - 25, mix(lightc, '#000000', 0.4))
    L.rect(x + w - 18, G - 42, x + w - 5, G, '#0a0a14'); L.rect(x + w - 16, G - 40, x + w - 7, G - 22, mix(lightc, '#000000', 0.3), True)
    for i, ax in enumerate(range(x + 2, x + w - 2, 5)):
        L.rect(ax, G - 50, ax + 5, G - 44, awn if i % 2 == 0 else mix(awn, '#ffffff', 0.75))
    L.rect(x + 2, G - 44, x + w - 2, G - 43, mix(awn, '#000000', 0.5))
    if text: tsign(L, x + 6, top + 10, text, signc)
    else: sign(L, x + 6, top + 10, max(2, (w - 16) // 7), signc, False, rng)
    if rng.random() < 0.6:
        ux = x + rng.randint(8, w - 24); L.rect(ux, top + 30, ux + 14, top + 40, '#3a3f58'); L.rect(ux + 2, top + 32, ux + 12, top + 38, '#14162a'); L.rect(ux + 6, top + 40, ux + 7, G - 50, '#14162a')
    L.rect(x + 2, top + 26, x + w - 2, top + 27, '#14162a')

def tree(L, x, trunk, leaf, rng, h=70, r=22, blossom=None):
    L.rect(x, G - h + r, x + 4, G, trunk); L.rect(x + 3, G - h + r, x + 4, G, mix(trunk, '#ffffff', 0.2))
    L.line([(x + 2, G - h + r + 10), (x - 12, G - h + r - 4)], trunk, 2); L.line([(x + 2, G - h + r + 4), (x + 14, G - h + r - 6)], trunk, 2)
    for _ in range(16):
        cx = x + 2 + rng.randint(-r, r); cy = G - h + rng.randint(-4, r); rr = rng.randint(6, 11)
        L.ell([cx - rr, cy - rr, cx + rr, cy + rr], mix(leaf, '#000000', rng.random() * 0.35))
    for _ in range(90):
        cx = x + 2 + rng.randint(-r - 6, r + 6); cy = G - h + rng.randint(-10, r + 4)
        if L.img.getpixel((cx % L.w, max(0, cy)))[3] > 0: L.rect(cx, cy, cx + 2, cy + 1, blossom or mix(leaf, '#ffffff', 0.35))

def torii(L, x, s=1.0, col='#d1283a'):
    w, h = int(64 * s), int(82 * s); dk = mix(col, '#000000', 0.4)
    L.rect(x + 6, G - h + 10, x + 11, G, col); L.rect(x + w - 11, G - h + 10, x + w - 6, G, col)
    L.rect(x + 10, G - h + 10, x + 11, G, dk); L.rect(x + w - 7, G - h + 10, x + w - 6, G, dk)
    L.poly([(x - 4, G - h), (x + w + 4, G - h), (x + w, G - h + 6), (x, G - h + 6)], '#1a1420'); L.rect(x, G - h + 5, x + w, G - h + 10, col)
    L.rect(x + 3, G - h + 20, x + w - 3, G - h + 24, col); L.rect(x + 4, G, x + 13, G + 0, dk)

def slantern(L, x, col='#ffd27a'):
    L.rect(x + 3, G - 6, x + 11, G, '#55586a'); L.rect(x + 5, G - 18, x + 9, G - 6, '#6c7086')
    L.rect(x + 2, G - 28, x + 12, G - 18, '#55586a'); L.rect(x + 4, G - 26, x + 10, G - 20, col, True)
    L.poly([(x, G - 28), (x + 14, G - 28), (x + 7, G - 34)], '#3e4152')

def shoji(L, x, w, rng, lit='#ffcf8a', roofc='#1c2233'):
    top = G - 78
    L.rect(x, top, x + w, G, '#2a2320')
    for px in range(x + 3, x + w - 12, 15):
        on = rng.random() < 0.75
        L.rect(px, top + 12, px + 13, G - 6, lit if on else '#574a3f', on and rng.random() < 0.5)
        for yy in range(top + 12, G - 6, 8): L.rect(px, yy, px + 13, yy + 1, '#2a2320')
        L.rect(px + 6, top + 12, px + 7, G - 6, '#2a2320')
    L.poly([(x - 14, top + 2), (x + w + 14, top + 2), (x + w + 4, top - 12), (x - 4, top - 12)], roofc)
    L.poly([(x - 14, top + 2), (x - 20, top - 3), (x - 4, top - 12)], roofc); L.poly([(x + w + 14, top + 2), (x + w + 20, top - 3), (x + w + 4, top - 12)], roofc)
    for rx in range(x - 10, x + w + 12, 4): L.rect(rx, top - 10, rx + 1, top + 2, mix(roofc, '#ffffff', 0.12))
    L.rect(x - 14, top + 2, x + w + 14, top + 4, mix(roofc, '#ffffff', 0.25))

def pagoda(L, x, base, tiers, w0, col, roofc, lit=None):
    y = base
    for i in range(tiers):
        w = int(w0 * (1 - i * 0.16)); h = 14 - i
        L.rect(x - w // 2 + 4, y - h, x + w // 2 - 4, y, col)
        if lit:
            for wx in range(x - w // 2 + 7, x + w // 2 - 8, 6): L.rect(wx, y - h + 4, wx + 3, y - 3, lit, True)
        y -= h
        L.poly([(x - w // 2 - 8, y + 1), (x + w // 2 + 8, y + 1), (x + w // 2 - 2, y - 6), (x - w // 2 + 2, y - 6)], roofc)
        L.rect(x - w // 2 - 9, y - 1, x - w // 2 - 6, y + 1, roofc); L.rect(x + w // 2 + 6, y - 1, x + w // 2 + 9, y + 1, roofc)
        y -= 6
    L.rect(x - 1, y - 14, x + 1, y, roofc)

def container(L, x, y, col, rng, w=72, h=32, label=None):
    L.rect(x, y - h, x + w, y, col); dk = mix(col, '#000000', 0.3); lt = mix(col, '#ffffff', 0.18)
    for cx in range(x + 2, x + w - 1, 4): L.rect(cx, y - h + 2, cx + 1, y - 2, dk)
    L.rect(x, y - h, x + w, y - h + 1, lt); L.rect(x, y - 1, x + w, y, dk); L.rect(x + w - 1, y - h, x + w, y, dk)
    L.rect(x + w - 22, y - h + 3, x + w - 21, y - 3, lt); L.rect(x + w - 12, y - h + 3, x + w - 11, y - 3, lt)
    if label: L.text(x + 4, y - h + 9, label, mix(col, '#ffffff', 0.7), False, FONT_S)
    for _ in range(5): L.rect(x + rng.randint(2, w - 6), y - rng.randint(3, h - 4), x + rng.randint(2, w - 2), y - 2, mix(col, '#3a1c0a', 0.45)) if rng.random() < 0.3 else None

def crane(L, x, base, h, col, lightc='#ff3b30', arm=120):
    L.rect(x, base - h, x + 4, base, col); L.rect(x + 34, base - h, x + 38, base, col)
    for y in range(base - h, base - 12, 16):
        L.line([(x + 2, y), (x + 36, y + 16)], col, 1); L.line([(x + 36, y), (x + 2, y + 16)], col, 1)
    L.rect(x - arm // 2, base - h - 8, x + arm, base - h, col)
    for ax in range(x - arm // 2, x + arm - 8, 12): L.line([(ax, base - h - 8), (ax + 6, base - h - 18), (ax + 12, base - h - 8)], col, 1)
    L.rect(x - arm // 2, base - h - 19, x + arm, base - h - 18, col)
    L.rect(x + arm - 30, base - h, x + arm - 29, base - h + 40, col); L.rect(x + arm - 36, base - h + 40, x + arm - 23, base - h + 46, col)
    L.rect(x + 17, base - h - 24, x + 19, base - h - 22, lightc, True); L.rect(x + arm - 2, base - h - 6, x + arm, base - h - 4, lightc, True)

def fence(L, x0, x1, h=30, col='#4a5070'):
    for x in range(x0, x1, 24): L.rect(x, G - h, x + 2, G, col)
    L.rect(x0, G - h, x1, G - h + 1, col)
    for y in range(G - h + 2, G, 4):
        for x in range(x0 + (2 if (y // 4) % 2 else 0), x1, 4): L.rect(x, y, x + 1, y + 1, col)

def barricade(L, x):
    L.rect(x + 2, G - 14, x + 4, G, '#8a93b8'); L.rect(x + 28, G - 14, x + 30, G, '#8a93b8')
    for i in range(8): L.rect(x + i * 4, G - 16, x + i * 4 + 4, G - 9, '#ffb000' if i % 2 else '#14162a')
    L.rect(x + 14, G - 20, x + 18, G - 16, '#3d7bff', True)

def cam(L, x, h=84):
    L.rect(x, G - h, x + 2, G, '#2b3358'); L.rect(x - 10, G - h, x + 2, G - h + 2, '#2b3358'); L.rect(x - 14, G - h + 2, x - 6, G - h + 6, '#c8d2f0'); L.rect(x - 15, G - h + 3, x - 14, G - h + 5, '#ff3b30', True)

# ---------- environments ----------
def save(name, im): im.save(f'{OUT}/{name}.png'); return im

def env_port(r):
    s = sky([(0, '#0a0620'), (0.35, '#2a0f4a'), (0.62, '#8a2362'), (0.8, '#ff6a4d'), (1, '#ffc46b')])
    d = ImageDraw.Draw(s)
    for _ in range(90): d.point((r.randrange(W), r.randrange(150)), fill=rgb('#d8c8ff', r.randint(90, 255)))
    cx, cy, R = 440, 214, 70
    for y in range(cy - R, cy + R):
        hw = int(math.sqrt(max(0, R * R - (y - cy) ** 2)))
        band = (y - cy + R) / (2 * R)
        if band > 0.45 and int((y - cy) / (2 + band * 5)) % 2 == 0: continue
        d.line([(cx - hw, y), (cx + hw, y)], fill=mix('#fff3a8', '#ff2e88', band))
    far = Layer(); hills(far, 262, 40, '#5a1f58', r, 0.4)
    skyline(far, 300, 30, 110, '#3d1650', ['#ff9a6b', '#ffd27a'], r, lit=0.12, wmin=10, wmax=26, wx=3, wy=4, glowp=0.03)
    for x in (120, 520, 900): crane(far, x, 300, 120, '#2a0f3c', arm=90)
    far.rect(0, 296, LW, H, '#2a0f3c')
    mid = Layer(); skyline(mid, 300, 50, 150, '#1d1238', ['#ffb36b', '#29e6ff', '#ffe9a8'], r, lit=0.3, wmin=30, wmax=70, rim='#6a2a6e', signs=['#ff2e88', '#29e6ff', '#ffb000'])
    for x in (60, 420, 800, 1090):
        for row in range(r.randint(2, 4)):
            for k in range(r.randint(1, 3)): container(mid, x + k * 50 + r.randint(0, 6), 300 - row * 22, r.choice(['#7d2f3a', '#1f5f6b', '#6a5a1e', '#3a4a8a', '#5a2f6e']), r, 48, 22)
    crane(mid, 250, 300, 190, '#100a22', arm=170); crane(mid, 960, 300, 170, '#100a22', arm=150)
    near = Layer(); ground(near, '#6a70a0', '#1a1c34', '#0c0d1e', '#ffb000', ['#ff2e88', '#ffb000', '#29e6ff'], r)
    container(near, 20, G, '#8a3340', r, 96, 44, 'W.P.S. 4471'); container(near, 30, G - 44, '#1f6b78', r, 96, 44, 'GRAY & CO')
    lamp(near, 170); fence(near, 190, 330)
    shop(near, 340, 110, '#2a2744', '#ffcf8a', '#b3402a', '#ff2e88', r, 'NOODLES 24H'); vending(near, 456, '#29e6ff'); vending(near, 474, '#ff2e88')
    container(near, 540, G, '#6a5a1e', r, 96, 44, 'PORT AUTH.'); lamp(near, 700)
    near.rect(760, G - 150, 772, G, '#14162a'); near.rect(860, G - 150, 872, G, '#14162a'); near.rect(750, G - 150, 882, G - 138, '#14162a')
    for y in range(G - 136, G - 10, 20): near.line([(766, y), (866, y + 20)], '#14162a', 2); near.line([(866, y), (766, y + 20)], '#14162a', 2)
    for i in range(10): near.rect(750 + i * 14, G - 138, 757 + i * 14, G - 134, '#ffb000')
    container(near, 900, G, '#3a4a8a', r, 96, 44, 'MISTER G.'); container(near, 996, G, '#7d2f3a', r, 96, 44); container(near, 950, G - 44, '#5a2f6e', r, 96, 44, 'FRAGILE')
    fence(near, 1100, 1180); lamp(near, 1190); tsign(near, 1204, G - 64, 'PIER 07', '#29e6ff'); near.rect(1228, G - 50, 1230, G, '#1a1c2c')
    return s, far, mid, near

def env_north(r):
    s = sky([(0, '#020a12'), (0.4, '#06222b'), (0.75, '#0f4a4a'), (1, '#2b7a66')])
    d = ImageDraw.Draw(s)
    for _ in range(120): d.point((r.randrange(W), r.randrange(170)), fill=rgb('#cffff0', r.randint(70, 255)))
    d.ellipse([110, 34, 190, 114], fill=rgb('#e9fff4')); d.ellipse([128, 50, 146, 66], fill=rgb('#c9ecdd')); d.ellipse([156, 78, 170, 90], fill=rgb('#c9ecdd')); d.ellipse([140, 92, 148, 99], fill=rgb('#c9ecdd'))
    far = Layer(); hills(far, 250, 150, '#0d3a40', r, 0.7, 128); hills(far, 280, 70, '#0a2c33', r, 0.5, 48)
    for x in (180, 610, 1010): pagoda(far, x, 262, 5, 40, '#08222a', '#06181e', '#ffd27a')
    far.dither(0, 250, LW, 300, rgb('#7ad0b8', 255), 0.25)
    mid = Layer(); skyline(mid, 300, 26, 70, '#0c1c22', ['#ffcf8a', '#39ff7a'], r, lit=0.25, wmin=30, wmax=60, rim='#1f5a50', signs=['#39ff7a', '#ffcf8a'], roof=False) if False else None
    x = 0
    while x < LW - 60:
        w = r.randint(70, 120)
        if r.random() < 0.45: pagoda(mid, x + w // 2, 300, r.randint(3, 5), w - 20, '#14262a', '#0a1417', '#ffcf8a')
        else:
            building(mid, x + 6, w - 12, 300, r.randint(50, 110), '#10222a', ['#ffcf8a', '#39ff7a'], r, lit=0.3, rim='#1f5a50', roof=False)
            sign(mid, x + 12, 300 - 44, r.randint(3, 5), r.choice(['#39ff7a', '#ffcf8a', '#d8fbff']), True, r)
        x += w
    for x in range(0, LW, 90):
        for k in range(9):
            lx = x + k * 10; ly = 190 + int(8 * math.sin(k / 8 * math.pi))
            mid.rect(lx, ly, lx + 4, ly + 5, '#ff5a3c' if k % 2 else '#ffcf8a', True)
        mid.line([(x, 188), (x + 45, 198), (x + 90, 188)], '#0a1417', 1)
    near = Layer(); ground(near, '#6b5a44', '#2a221c', '#120e0c', None, ['#39ff7a', '#ffcf8a', '#ff5a3c'], r)
    for x in range(0, LW, 12): near.rect(x, G + 3, x + 1, G + 14, '#120e0c')
    for bx in (6, 300, 640, 1150):
        for k in range(7):
            x = bx + k * 7 + r.randint(-2, 2); hh = r.randint(90, 170)
            near.rect(x, G - hh, x + 3, G, '#2f6b3a'); near.rect(x + 2, G - hh, x + 3, G, '#5aa05a')
            for y in range(G - hh, G, 14): near.rect(x, y, x + 3, y + 1, '#163a22')
            for _ in range(5): yy = G - hh + r.randint(0, 50); near.line([(x + 1, yy), (x + r.choice([-9, 9]), yy + r.randint(-5, 2))], '#3f8a4a', 1)
    torii(near, 80); slantern(near, 60); slantern(near, 150); shoji(near, 190, 100, r)
    tree(near, 350, '#2a1c16', '#173d2a', r, 96, 26); slantern(near, 400)
    shoji(near, 440, 150, r, '#ffcf8a'); sign(near, 600, G - 74, 5, '#39ff7a', True, r)
    torii(near, 700, 1.15); slantern(near, 690); slantern(near, 782)
    shoji(near, 830, 120, r); tree(near, 985, '#2a1c16', '#173d2a', r, 110, 30); shoji(near, 1030, 100, r, '#d8fbff')
    for x in range(0, LW, 6): near.rect(x, G - 2 - (1 if (x // 6) % 9 == 0 else 0), x + 5, G, '#3a2d22')
    return s, far, mid, near

def env_central(r):
    s = sky([(0, '#01030f'), (0.45, '#061338'), (0.8, '#123a8a'), (1, '#3d7bff')])
    d = ImageDraw.Draw(s, 'RGBA')
    for _ in range(60): d.point((r.randrange(W), r.randrange(120)), fill=rgb('#cfe0ff', r.randint(70, 220)))
    ov = Image.new('RGBA', s.size); od = ImageDraw.Draw(ov)
    for (x0, x1) in ((120, 40), (300, 380), (520, 470)):
        od.polygon([(x0 - 4, 300), (x0 + 4, 300), (x1 + 34, 0), (x1 - 34, 0)], fill=rgb('#a8c8ff', 30))
    s.alpha_composite(ov)
    far = Layer()
    skyline(far, 300, 90, 230, '#0e2466', ['#8fc0ff', '#cfe0ff'], r, lit=0.16, wmin=16, wmax=40, wx=3, wy=4, glowp=0.03)
    for x in (140, 470, 760, 1060):
        h = r.randint(230, 280); far.poly([(x, 300), (x + 40, 300), (x + 30, 300 - h), (x + 10, 300 - h)], '#0a1c55'); far.rect(x + 19, 300 - h - 24, x + 21, 300 - h, '#0a1c55'); far.rect(x + 19, 300 - h - 25, x + 21, 300 - h - 23, '#ff3b30', True)
        for y in range(300 - h + 8, 296, 6): far.rect(x + 12, y, x + 28, y + 1, '#8fc0ff')
    mid = Layer(); skyline(mid, 300, 80, 200, '#081233', ['#8fc0ff', '#ffffff', '#3d7bff'], r, lit=0.5, wmin=36, wmax=80, rim='#3d7bff', wx=4, wy=4, signs=['#3d7bff', '#ffffff'], glowp=0.1)
    mid.rect(0, 236, LW, 246, '#050a1c'); mid.rect(0, 234, LW, 236, '#3d7bff', True)
    for x in range(20, LW, 110): mid.rect(x, 246, x + 8, 300, '#050a1c')
    for x in range(0, LW, 46): mid.rect(x, 231, x + 10, 234, r.choice(['#ffffff', '#ff3b30', '#ffd27a']), True)
    for x in (200, 840):
        mid.rect(x, 96, x + 96, 150, '#050a1c'); mid.rect(x + 2, 98, x + 94, 148, '#0f2a78', True); mid.text(x + 8, 104, 'CITIZEN:', '#ffffff'); mid.text(x + 8, 118, 'COMPLY', '#ffd27a'); mid.text(x + 8, 132, 'C.P.D.', '#8fc0ff', True, FONT_S)
    near = Layer(); ground(near, '#9fb0e0', '#1c2650', '#0a1030', None, ['#3d7bff', '#ffffff', '#ff3b30'], r)
    def precinct(x, w):
        near.rect(x, G - 120, x + w, G, '#1a2a5e'); near.rect(x, G - 120, x + w, G - 112, '#9fb0e0'); near.rect(x, G - 112, x + w, G - 110, '#3d7bff', True)
        for cx in range(x + 8, x + w - 8, 26):
            near.rect(cx, G - 110, cx + 8, G, '#c8d2f0'); near.rect(cx + 6, G - 110, cx + 8, G, '#7a86b8'); near.rect(cx - 2, G - 6, cx + 10, G, '#9fb0e0')
            near.rect(cx + 12, G - 90, cx + 22, G - 30, '#0a1030'); near.rect(cx + 13, G - 88, cx + 21, G - 60, '#8fc0ff', True)
        tsign(near, x + w // 2 - 44, G - 138, 'CENTRAL PRECINCT', '#cfe0ff', '#0a1030')
    precinct(40, 220); cam(near, 290); barricade(near, 300); barricade(near, 340); lamp(near, 400, '#cfe0ff', 80, '#2b3358')
    near.rect(430, G - 70, 520, G, '#10193f'); near.rect(434, G - 66, 516, G - 20, '#0f2a78', True); near.text(440, G - 62, 'WANTED', '#ff3b30'); near.ell([462, G - 50, 486, G - 26], '#0a1030'); near.text(468, G - 46, '?', '#cfe0ff')
    for x in (560, 610): near.rect(x, G - 22, x + 40, G - 6, '#24408f'); near.rect(x + 6, G - 30, x + 30, G - 22, '#8fc0ff'); near.rect(x + 4, G - 8, x + 12, G, '#0a1030'); near.rect(x + 28, G - 8, x + 36, G, '#0a1030'); near.rect(x + 14, G - 33, x + 22, G - 30, '#ff3b30' if x == 560 else '#3d7bff', True)
    cam(near, 690); precinct(720, 260); barricade(near, 990); lamp(near, 1040, '#cfe0ff', 80, '#2b3358'); vending(near, 1060, '#3d7bff'); barricade(near, 1100); barricade(near, 1140); cam(near, 1210)
    near.rect(1222, G - 60, 1270, G, '#10193f'); near.rect(1226, G - 56, 1266, G - 30, '#ff3b30', True); near.text(1230, G - 52, 'NO', '#ffffff', False); near.text(1230, G - 42, 'ENTRY', '#ffffff', False, FONT_S)
    return s, far, mid, near

def env_bay(r):
    s = sky([(0, '#12020f'), (0.4, '#3d0a2e'), (0.72, '#8a1440'), (1, '#ff5a6e')])
    d = ImageDraw.Draw(s)
    for _ in range(70): d.point((r.randrange(W), r.randrange(130)), fill=rgb('#ffd8e8', r.randint(70, 230)))
    d.ellipse([500, 40, 548, 88], fill=rgb('#ffd0dc')); d.ellipse([490, 36, 534, 80], fill=rgb('#2a0722'))
    far = Layer(); skyline(far, 262, 14, 60, '#5a0f3a', ['#ffb36b', '#ff8fc0'], r, lit=0.25, wmin=8, wmax=22, wx=3, wy=4, glowp=0.06)
    far.rect(0, 262, LW, H, '#3d0a2e')
    for y in range(264, 300, 3):
        for x in range(0, LW, 5):
            if r.random() < 0.3: far.rect(x, y, x + r.randint(2, 6), y + 1, r.choice(['#ff8fc0', '#ffb36b', '#8a1440']))
    for tx in (200, 560, 920):
        far.rect(tx, 130, tx + 6, 266, '#2a0722'); far.rect(tx - 2, 126, tx + 8, 130, '#2a0722'); far.rect(tx + 2, 120, tx + 4, 126, '#ff3b30', True)
    for x in range(0, LW):
        seg = ((x - 203) % 360) / 360.0; y = 134 + int(90 * (1 - (2 * seg - 1) ** 2))
        far.rect(x, y, x + 1, y + 1, '#2a0722')
        if x % 12 == 0: far.rect(x, y, x + 1, 230, '#2a0722'); far.rect(x, y, x + 1, y + 1, '#ffd27a', True)
    far.rect(0, 228, LW, 234, '#2a0722')
    for x in range(0, LW, 18): far.rect(x, 226, x + 3, 228, r.choice(['#ffffff', '#ff3b30']), True)
    mid = Layer(); skyline(mid, 300, 60, 170, '#240a26', ['#ff8fc0', '#ffb36b', '#ff2e88'], r, lit=0.4, wmin=28, wmax=58, rim='#a0245a', signs=['#ff2e88', '#ff5a6e', '#ffb000', '#d070ff'], glowp=0.14)
    for x in (90, 500, 870): tsign(mid, x, 300 - r.randint(100, 140), r.choice(['HOTEL', 'BAR', 'CLUB']), r.choice(['#ff2e88', '#ffb000']))
    near = Layer(); ground(near, '#8a4a6a', '#2a1024', '#120610', None, ['#ff2e88', '#ffb000', '#d070ff', '#ff5a6e'], r)
    xs = 10
    for (w, txt, wall, light, awn, sc) in ((120, 'RED SKIRT', '#3a1030', '#ff5a8a', '#d1283a', '#ff2e88'), (96, None, '#2a1830', '#ffcf8a', '#7a2a8a', '#ffb000'), (130, 'HOTEL BAY', '#401028', '#ff8fc0', '#d1283a', '#ff5a6e'), (100, None, '#2a1030', '#d070ff', '#3a1a6a', '#d070ff'), (116, 'KARAOKE', '#3a1030', '#ffcf8a', '#d1283a', '#29e6ff'), (96, None, '#2a1830', '#ff5a8a', '#7a2a8a', '#ff2e88'), (124, 'TATTOO', '#33102a', '#29e6ff', '#14162a', '#29e6ff'), (110, 'PAWN', '#2a1030', '#ffcf8a', '#d1283a', '#ffb000')):
        shop(near, xs, w, wall, light, awn, sc, r, txt, h=r.randint(100, 130))
        if r.random() < 0.6: sign(near, xs + w - 14, G - 100, r.randint(3, 5), sc, True, r)
        gap = r.randint(34, 56)
        if r.random() < 0.5: vending(near, xs + w + 4, r.choice(['#ff2e88', '#29e6ff']))
        else: lamp(near, xs + w + gap // 2 + 6, '#ff8fc0', 74, '#2a1024')
        for k in range(gap // 9):
            lx = xs + w + 2 + k * 9; near.rect(lx, G - 96 + (k % 2) * 3, lx + 5, G - 89 + (k % 2) * 3, '#ff3b30', True); near.rect(lx + 1, G - 97 + (k % 2) * 3, lx + 4, G - 96 + (k % 2) * 3, '#1a0a14')
        xs += w + gap
    return s, far, mid, near

def env_dmz(r):
    s = sky([(0, '#0a0a2a'), (0.4, '#3a2a6a'), (0.7, '#b05a8a'), (0.88, '#ff9a6b'), (1, '#ffe0a0')])
    d = ImageDraw.Draw(s)
    for _ in range(60): d.point((r.randrange(W), r.randrange(110)), fill=rgb('#e8dcff', r.randint(70, 220)))
    for (cx, cy, w) in ((120, 150, 90), (380, 120, 130), (560, 170, 80)):
        for k in range(5): d.ellipse([cx + k * w // 6 - 20, cy - 6 - (k % 2) * 5, cx + k * w // 6 + 24, cy + 6], fill=rgb('#d98aa8'))
        d.rectangle([cx - 20, cy + 2, cx + w, cy + 7], fill=rgb('#b05a8a'))
    far = Layer(); hills(far, 270, 120, '#4a3478', r, 0.6, 128); hills(far, 290, 60, '#3a2a62', r, 0.5, 48)
    pagoda(far, 300, 250, 5, 44, '#2a1e4e', '#1c1438', '#ffd27a')
    far.rect(840, 150, 880, 300, '#2a1e4e'); far.rect(852, 160, 868, 176, '#1c1438'); far.rect(858, 162, 862, 174, '#39ff7a', True); far.rect(854, 166, 866, 170, '#39ff7a', True)
    for y in range(184, 296, 7):
        for x in range(844, 878, 6): far.rect(x, y, x + 3, y + 3, '#ffd27a' if r.random() < 0.4 else '#1c1438')
    mid = Layer()
    for x in range(0, LW, 38):
        if r.random() < 0.8: tree(mid, x + r.randint(0, 20), '#1c1430', r.choice(['#3a2458', '#5a2a5e']), r, r.randint(70, 110), 20, r.choice(['#ff9ac0', '#ffc0d8']))
    building(mid, 560, 130, 300, 90, '#241a40', ['#ffd27a', '#39ff7a'], r, lit=0.4, rim='#7a4a9a'); mid.rect(612, 186, 630, 204, '#0a0a14'); mid.rect(619, 188, 623, 202, '#39ff7a', True); mid.rect(614, 193, 628, 197, '#39ff7a', True)
    tsign(mid, 580, 214, 'HOSPITAL', '#39ff7a')
    pagoda(mid, 1040, 300, 4, 110, '#2a1c3a', '#140e22', '#ffcf8a')
    near = Layer(); ground(near, '#b8a890', '#4a4052', '#1c1628', None, ['#ffb36b', '#ff9ac0', '#39ff7a'], r)
    tree(near, 40, '#3a2420', '#7a3058', r, 120, 34, '#ffb0d0'); near.rect(80, G - 10, 124, G - 7, '#6b4a30'); near.rect(84, G - 7, 87, G, '#3a2a20'); near.rect(117, G - 7, 120, G, '#3a2a20'); near.rect(80, G - 20, 124, G - 17, '#6b4a30'); near.rect(82, G - 17, 84, G - 10, '#3a2a20'); near.rect(120, G - 17, 122, G - 10, '#3a2a20')
    lamp(near, 150, '#ffd27a', 64, '#2a2038')
    def garage(x, name, col):
        near.rect(x, G - 84, x + 150, G, '#3a3448'); near.rect(x, G - 84, x + 150, G - 80, '#8a7aa0'); near.rect(x + 8, G - 58, x + 96, G, '#0a0a14'); near.rect(x + 10, G - 56, x + 94, G - 1, '#ffb36b', True)
        for yy in range(G - 56, G - 40, 4): near.rect(x + 10, yy, x + 94, yy + 2, '#5a5468')
        near.rect(x + 20, G - 30, x + 62, G - 6, '#2a2038'); near.ell([x + 24, G - 12, x + 36, G], '#0a0a14'); near.ell([x + 48, G - 12, x + 60, G], '#0a0a14'); near.rect(x + 28, G - 38, x + 54, G - 30, '#4a3a68')
        for k in range(6): near.rect(x + 68 + k * 4, G - 50 + (k % 3) * 2, x + 69 + k * 4, G - 36, '#2a2038')
        near.rect(x + 106, G - 44, x + 140, G, '#1c1628'); near.rect(x + 108, G - 42, x + 138, G - 22, col, True)
        tsign(near, x + 10, G - 78, name, col)
        for k in range(4): near.ell([x + 112 + k * 2, G - 10 - k * 6, x + 134 - k * 2, G - 2 - k * 6], '#0a0a14')
    garage(190, "SOCKET'S GARAGE", '#ffb000'); vending(near, 346, '#39ff7a')
    tree(near, 400, '#3a2420', '#7a3058', r, 104, 30, '#ffb0d0'); slantern(near, 440); torii(near, 470, 1.1, '#e0503a'); slantern(near, 552)
    for k in range(6): near.rect(580 + k * 10, G - 6 - k * 6, 740 - k * 10, G - k * 6, '#9a8aa0' if k % 2 else '#8a7a90')
    shoji(near, 610, 100, r, '#ffcf8a', '#2a1c3a') if False else None
    pagoda(near, 660, G - 36, 3, 120, '#4a2a3a', '#1c1628', '#ffcf8a')
    tree(near, 790, '#3a2420', '#7a3058', r, 124, 34, '#ffb0d0'); lamp(near, 850, '#ffd27a', 64, '#2a2038')
    near.rect(880, G - 110, 1060, G, '#d8d2e0'); near.rect(880, G - 110, 1060, G - 104, '#ffffff'); near.rect(1056, G - 110, 1060, G, '#9a90aa')
    for yy in range(G - 96, G - 40, 18):
        for xx in range(888, 1050, 16): near.rect(xx, yy, xx + 10, yy + 10, '#8fd0ff' if r.random() < 0.6 else '#4a5a7a', r.random() < 0.3)
    near.rect(940, G - 36, 1000, G, '#0a0a14'); near.rect(942, G - 34, 998, G, '#c8fff0', True); near.rect(969, G - 34, 971, G, '#0a0a14')
    near.rect(956, G - 132, 984, G - 112, '#0a0a14'); near.rect(967, G - 130, 973, G - 114, '#39ff7a', True); near.rect(959, G - 125, 981, G - 119, '#39ff7a', True)
    tsign(near, 1006, G - 50, 'E.R.', '#ff3b30')
    garage(1090, 'CHROME & OIL', '#29e6ff'); lamp(near, 1256, '#ffd27a', 64, '#2a2038')
    return s, far, mid, near

ENVS = {'port': env_port, 'north': env_north, 'central': env_central, 'bay': env_bay, 'dmz': env_dmz}

def build_envs():
    comps = {}
    for i, (k, fn) in enumerate(ENVS.items()):
        r = random.Random(11 + i * 7); random.seed(5 + i)
        s, far, mid, near = fn(r)
        f, m, n = far.final(0.7), mid.final(1.0), near.final(1.15)
        # haze on far
        save(f'{k}_sky', s); save(f'{k}_far', f); save(f'{k}_mid', m); save(f'{k}_near', n)
        comp = s.copy()
        for lay, off in ((f, 40), (m, 200), (n, 0)):
            comp.alpha_composite(lay.crop((off, 0, off + W, H)))
        comps[k] = comp; save(f'{k}_preview', comp)
    return comps

if __name__ == '__main__':
    build_envs()
