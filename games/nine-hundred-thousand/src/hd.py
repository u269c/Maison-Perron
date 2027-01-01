"""Runs the 640x360 drawing programs at twice the resolution: the same commands in the same units, four times the pixels.
Used for skies, far and middle layers, props and people; the street itself is in streets.py."""
import math, random, sys
import numpy as np
import PIL.Image as PI, PIL.ImageDraw as PD, PIL.ImageFilter as PF, PIL.ImageFont as PFt
import art, art2, art3, props
from art import rgb, mix, BAYER
S = 2
class HiImg:                                  # says it is 640x360, holds 1280x720
    def __init__(s, im, w, h): s.im, s.width, s.height, s.size, s.mode = im, w, h, (w, h), im.mode
    def getpixel(s, p): return s.im.getpixel((min(s.im.width - 1, int(p[0] * S)), min(s.im.height - 1, int(p[1] * S))))
    def putpixel(s, p, c): s.im.paste(tuple(c), (int(p[0] * S), int(p[1] * S), int(p[0] * S) + S, int(p[1] * S) + S))
    def paste(s, c, box=None, mask=None): s.im.paste(c.im if isinstance(c, HiImg) else c, tuple(int(v * S) for v in box) if box else None)
    def alpha_composite(s, o, at=(0, 0)): s.im.alpha_composite(o.im if isinstance(o, HiImg) else o, (int(at[0] * S), int(at[1] * S)))
    def convert(s, m): return HiImg(s.im.convert(m), s.width, s.height)
    def __array__(s, dtype=None, copy=None): a = np.asarray(s.im)[::S, ::S]; return a.astype(dtype) if dtype else a
class HiDraw:
    def __init__(s, im, mode=None): s.d = PD.Draw(im.im, mode) if mode else PD.Draw(im.im)
    fontmode = property(lambda s: s.d.fontmode, lambda s, v: setattr(s.d, 'fontmode', v))
    def _box(s, b): b = [*b[0], *b[1]] if len(b) == 2 else list(b); return [round(b[0] * S), round(b[1] * S), round(b[2] * S) + S - 1, round(b[3] * S) + S - 1]
    def _pts(s, p): return [(round(a * S), round(b * S)) for a, b in p] if isinstance(p[0], (tuple, list)) else [round(v * S) for v in p]
    def rectangle(s, b, fill=None, outline=None, width=1): s.d.rectangle(s._box(b), fill, outline, width * S)
    def ellipse(s, b, fill=None, outline=None, width=1): s.d.ellipse(s._box(b), fill, outline, width * S)
    def pieslice(s, b, a, e, fill=None): s.d.pieslice(s._box(b), a, e, fill)
    def arc(s, b, a, e, fill=None, width=1): s.d.arc(s._box(b), a, e, fill, width * S)
    def polygon(s, p, fill=None): s.d.polygon(s._pts(p), fill)
    def line(s, p, fill=None, width=1, joint=None): s.d.line(s._pts(p), fill, max(1, round(width * S - 1)))
    def point(s, p, fill=None): x, y = (int(v * S) for v in (p if not isinstance(p[0], (tuple, list)) else p[0])); big = len(fill) > 3 and fill[3] > 170; s.d.rectangle([x, y, x + big, y + big], fill)
    def text(s, p, t, fill=None, font=None): s.d.text((p[0] * S, p[1] * S), t, fill=fill, font=PFt.load_default(size=round(font.size * S)) if font else None)
    def textlength(s, t, font=None): return s.d.textlength(t, font=PFt.load_default(size=round(font.size * S))) / S
class ShimImage:
    Image = PI.Image
    def __getattr__(s, k): return getattr(PI, k)
    def new(s, m, sz, c=0): return HiImg(PI.new(m, (sz[0] * S, sz[1] * S), c), *sz)
class ShimDraw:
    def __getattr__(s, k): return getattr(PD, k)
    def Draw(s, im, mode=None): return HiDraw(im, mode) if isinstance(im, HiImg) else PD.Draw(im)
_sky, _building, _Layer = art.sky, art.building, art.Layer
def sky(stops, steps=18, w=640, h=360): return HiImg(_sky(stops, steps * 2, w * S, h * S), w, h)
class HL(_Layer):
    def __init__(s, w=art.LW, h=art.H):
        s.w, s.h = w, h; s.img = HiImg(PI.new('RGBA', (w * S, h * S)), w, h); s.em = HiImg(PI.new('RGBA', (w * S, h * S)), w, h); s.d = HiDraw(s.img); s.e = HiDraw(s.em); s.d.fontmode = s.e.fontmode = '1'
    def _set(s, a): s.img.im = PI.fromarray(a, 'RGBA'); s.d = HiDraw(s.img); s.d.fontmode = '1'
    def dither(s, x0, y0, x1, y1, col, dens=.5):
        c = s.c(col); a = np.array(s.img.im); yy, xx = np.mgrid[int(y0 * S):int(min(y1, s.h) * S), int(x0 * S):int(x1 * S)]; m = BAYER[yy % 4, xx % 4] < dens; a[yy[m], xx[m] % (s.w * S)] = c; s._set(a)
    def final(s, k=1.0):
        w = s.w * S; em3 = PI.new('RGBA', (w * 3, s.h * S)); [em3.paste(s.em.im, (i * w, 0)) for i in range(3)]; gl = 0
        for rad, q in ((2, .3), (5, .5), (15, .8)): b = np.asarray(em3.filter(PF.GaussianBlur(rad)), float)[:, w:2 * w]; gl = gl + b[:, :, :3] * (b[:, :, 3:] / 255) * q
        gl = np.clip(gl * k, 0, 220); yy, xx = np.mgrid[0:s.h * S, 0:w]; t = BAYER[yy % 4, xx % 4][:, :, None]; gl = np.floor(gl / 10 + t * .92) * 10
        base = np.asarray(s.img.im, float); al = base[:, :, 3:] / 255; c = 255 - (255 - base[:, :, :3] * al) * (255 - gl) / 255; A = np.maximum(base[:, :, 3:], np.clip(gl.max(axis=2, keepdims=True) * 1.25, 0, 255))
        out = np.where(al > .99, c, np.where(A > 0, c / np.maximum(A / 255, 1e-3), 0)); return PI.fromarray(np.concatenate([np.floor(np.clip(out, 0, 255) / 6) * 6, A], axis=2).clip(0, 255).astype(np.uint8), 'RGBA')
def mist(L, y0, y1, col, peak=.55):
    a = np.array(L.img.im); yy, xx = np.mgrid[int(y0 * S):int(y1 * S), 0:L.w * S]; d = peak * np.sin(np.pi * (yy / S - y0) / max(1, y1 - y0)); m = BAYER[yy % 4, (xx + yy // 3) % 4] < d; a[yy[m], xx[m]] = rgb(col); L._set(a)
def _curve(p, x, seg): n = len(p); i = x / seg; u = i - int(i); u = u * u * (3 - 2 * u); return p[int(i) % n] + (p[(int(i) + 1) % n] - p[int(i) % n]) * u
def ridge(L, base, amp, col, rng, seg=96, rough=.5, trees=None):
    pts = [rng.random() for _ in range(max(2, L.w // seg))]; fine = [rng.random() for _ in range(L.w // 6 + 1)]; tops = []
    for X in range(L.w * S):
        x = X / S; f0, f1 = fine[int(x) // 6], fine[min(len(fine) - 1, int(x) // 6 + 1)]; f = f0 + (f1 - f0) * (x % 6) / 6; y = base - amp * (_curve(pts, x, seg) * .85 + f * rough * .15); L.d.d.rectangle([X, round(y * S), X, L.h * S], fill=rgb(col)); tops.append(int(y)) if X % S == 0 else None
    for x in range(0, L.w, 5) if trees else ():
        if rng.random() < .7: hh = rng.randint(4, 9); y = tops[x]; [L.poly([(x - 3 + k * .7, y + 1 - k * hh / 3), (x + 3 - k * .7, y + 1 - k * hh / 3), (x, y - hh * (k + 2) / 4)], trees) for k in range(3)]
    return tops
def hills(L, base, amp, col, rng, rough=.55, seg=64):
    pts = [rng.random() for _ in range(L.w // seg)]; fine = [rng.random() for _ in range(L.w // 8)]
    for X in range(L.w * S): x = X / S; f0, f1 = fine[int(x / 8) % len(fine)], fine[(int(x / 8) + 1) % len(fine)]; f = f0 + (f1 - f0) * (x % 8) / 8; y = base - amp * (_curve(pts, x, seg) * (1 - rough * .3) + f * rough * .12); L.d.d.rectangle([X, round(y * S), X, L.h * S], fill=rgb(col))
def building(L, x, w, base, h, body, wins, rng, wx=4, wy=5, lit=.35, rim=None, roof=True, glowp=.12):
    _building(L, x, w, base, h, body, wins, rng, wx, wy, lit, rim, roof, glowp); d = L.d.d; X0, X1, top = int(x * S), int((x + w) * S), int((base - h) * S); k = mix(body, '#000000', .45); l = mix(body, '#ffffff', .09); q = random.Random(int(x * 31 + h))
    for yy in range(int(base - h) + 4, int(base) - 3, wy):
        d.line([(X0 + 2, yy * S - 2), (X1 - 3, yy * S - 2)], fill=l)
        for xx in range(int(x) + 3, int(x + w) - 3, wx):
            d.line([(xx * S, (yy + wy - 2) * S), ((xx + wx - 2) * S - 1, (yy + wy - 2) * S)], fill=k)
            if wx > 3: d.line([(xx * S + (wx - 2) * S // 2, yy * S), (xx * S + (wx - 2) * S // 2, (yy + wy - 2) * S - 1)], fill=k); d.rectangle([xx * S, yy * S, (xx + wx - 2) * S - 1, yy * S + 1], fill=k) if q.random() < .2 else None      # a mullion, and some blinds
    if w > 20:
        for _ in range(2): X = X0 + q.randint(4, X1 - X0 - 8); d.rectangle([X, top + 6, X + 1, int(base * S)], fill=mix(body, '#000000', .3))
        if q.random() < .6: d.rectangle([X0 + 3, top - 2, X1 - 4, top - 1], fill=l); [d.line([(X, top - 8), (X, top - 2)], fill=l) for X in range(X0 + 4, X1 - 4, 7)]; d.line([(X0 + 4, top - 8), (X1 - 5, top - 8)], fill=l)
class high:
    """with high(): the old programs draw at double size"""
    N = dict(Image=ShimImage(), ImageDraw=ShimDraw(), Layer=HL, sky=sky, mist=mist, ridge=ridge, hills=hills, building=building)
    def __enter__(s): s.o = [(m, k, getattr(m, k)) for m in (art, art2, art3) for k in s.N if hasattr(m, k)]; [setattr(m, k, s.N[k]) for m, k, _ in s.o]
    def __exit__(s, *a): [setattr(m, k, v) for m, k, v in s.o]
DIM = {'dmz': ((18, 7, 36), .44)}
def dim(im, env, near=False):
    """the night tint over the layers behind, and the 7% dark over everything: painted in once here instead of sixty times a second"""
    a = np.asarray(im).astype(float)
    if not near: c, q = DIM.get(env, ((6, 6, 20), .48)); a[:, :, :3] = a[:, :, :3] * (1 - q) + np.array(c) * q
    else: y = np.arange(a.shape[0]); a[:, :, :3] *= (1 - .13 * np.clip((y - 330) / 90, 0, 1) * np.clip((612 - y) / 12, 0, 1))[:, None, None]      # quieter behind the people
    a[:, :, :3] = a[:, :, :3] * .93 + np.array((5, 5, 16)) * .07; a[:, :, :3] = np.round(a[:, :, :3] / 5) * 5; return PI.fromarray(a.clip(0, 255).astype(np.uint8), im.mode)
def backs(k, seed):
    """sky, far and middle layers of one district"""
    with high():
        r = random.Random(seed * 31); random.seed(seed * 7); out = art2.ENV2[k](r) if k in art2.ENV2 else art.ENVS[k](r); sk, f, m = out[:3]; r2 = random.Random(seed + 99)
        if k not in art2.ENV2: art3.far_detail(f, r2, art3.NEON[k]); art3.city_detail(m, r2, art3.NEON[k], n=1.4)
        return sk.im.convert('RGBA'), f.final(.7), m.final(1.0)

# ---------- people ----------
def finish(im, shade=True):
    """the dark outline and the pink rim; with shade, a shadow side and a soft light from above"""
    al = im.split()[3]; A = np.asarray(al) > 0; a = np.asarray(im, float).copy(); sh = lambda dx, dy: np.roll(np.roll(A, dy, 0), dx, 1)
    if shade: a[(A & ~sh(3, 0)) | (A & ~sh(0, -3)), :3] *= .78; up = A & ~sh(0, 2); a[up, :3] = a[up, :3] * .8 + np.array([150, 190, 255]) * .2
    out = PI.new('RGBA', im.size, rgb('#07081a')); out.putalpha(al.filter(PF.MaxFilter(5))); rim = A & ~np.roll(A, -1, 1); a[rim, :3] = np.trunc(a[rim, :3] * .4 + np.array([255, 235, 245]) * .6); out.alpha_composite(PI.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')); return out
def eye(out, p, st):
    if st['head'] not in ('hero', 'hood', 'chrome', 'helmet', 'hardhat'): return out
    import skeleton; x, y = skeleton.joints(p, st)[0][2]; x -= 2 if st['head'] == 'hero' else -1; g = PI.new('RGBA', out.size); d = PD.Draw(g)
    for q, a in ((5, 22), (3.6, 30), (2.4, 46)): d.ellipse([(x - q) * 2, (y - q) * 2, (x + q) * 2, (y + q) * 2], fill=rgb(st['eye'], a))
    out.alpha_composite(g); return out
def fig(p, t, st, shade=True): return eye(finish(art3.figure(p, t, 2, st, raw=True), shade), p, st)
def tumble(pose, rot, t, st, bald):
    def turned(s_): b = PI.new('RGBA', (960, 960)); b.paste(art3.figure(pose, t, 4, s_, raw=True), (240, 240)); return b
    ref = turned(bald); x0, y0, x1, y1 = ref.getbbox(); c = ((x0 + x1) / 2, (y0 + y1) / 2); rt = lambda im: im.rotate(-rot, PI.NEAREST, center=c); bx = rt(ref).getbbox(); ox, oy = round((bx[0] + bx[2]) / 2 - 232), round(bx[3] - art3.FLOOR * 4); return finish(rt(turned(st)).crop((ox, oy, ox + 480, oy + 480)).resize((240, 240), PI.NEAREST), False)
def planted(pose, hipx, t, st, base=38):
    big = lambda s_: art3.figure(pose, t, 4, s_, raw=True); pad = PI.new('RGBA', (1200, 960)); pad.paste(big(st), (240, 240)); low = big(dict(st, head='bald', tail=0)).getbbox()[3] + 240
    hx = 240 + (58 + pose['dx']) * 4; ox, oy = round(hx - (base + hipx) * 4), round(low - art3.FLOOR * 4); im = pad.crop((ox, oy, ox + 480, oy + 480)).resize((240, 240), PI.NEAREST); a = np.asarray(im).copy(); a[int(art3.FLOOR * 2):] = 0; return finish(PI.fromarray(a, 'RGBA'), False)

# ---------- props ----------
def prop_sheet(lo):
    """every prop again at twice the size, feet on the same line, in exactly twice the old cell"""
    r = random.Random(4); SL = props.SL; keep = {k: SL.__dict__.get(k) for k in ('__init__', 'line', 'text')}; i0 = SL.__init__; k2 = props.K2; props.K2 = 3.0
    SL.__init__ = lambda s, w, h, k=3.0: i0(s, w, h, k); SL.line = lambda s, pts, col, w=1, glow=False: _Layer.line(s, [(s._p(a), s._p(b)) for a, b in pts], col, max(1, int(round(w * 2))), glow); SL.text = lambda s, x, y, t, col, glow=True, font=None: _Layer.text(s, s._p(x) - 1, s._p(y) + 3, t, col, glow, PFt.load_default(size=18))
    ims = [props.render(p[0], r, i)[0] for i, p in enumerate(props.PROPS)]; props.K2 = k2; [setattr(SL, k, v) for k, v in keep.items()]
    at = PI.new('RGBA', (sum(c.width for c in lo) * 2, max(c.height for c in lo) * 2)); x = 0
    for a, b in zip(ims, lo): W2, H2 = b.width * 2, b.height * 2; ex, ey = max(0, a.width - W2), max(0, a.height - H2); at.alpha_composite(a.crop((ex // 2, ey, ex // 2 + min(a.width, W2), a.height)), (x + max(0, W2 - a.width) // 2, max(0, H2 - a.height))); x += W2
    return at
