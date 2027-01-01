import math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from art import *

def limb(x, y, a1, l1, a2, l2):
    a1, a2 = math.radians(a1), math.radians(a2)
    x1, y1 = x + math.sin(a1) * l1, y + math.cos(a1) * l1
    return (x1, y1), (x1 + math.sin(a2) * l2, y1 + math.cos(a2) * l2)

BASE = dict(lean=3, dx=0, aF=(25, 75), aB=(-10, 5), lF=(10, 2), lB=(-10, -6))
def P(**k): d = dict(BASE); d.update(k); return d
IDLE = P()
GUARD = P(lean=6, aF=(45, 140), aB=(55, 150), lF=(16, 2), lB=(-16, -10))
AIM = P(lean=2, aF=(86, 90))
WINDUP = P(lean=-6, aB=(-40, 50), aF=(35, 120), lF=(14, 0), lB=(-14, -8))
PUNCH = P(lean=16, aB=(90, 90), aF=(-45, 20), lF=(32, 6), lB=(-32, -22))
KICK = P(lean=-12, lF=(96, 88), lB=(-4, -4), aF=(40, 130), aB=(-30, 20))
BLOCK = P(lean=-5, aF=(55, 165), aB=(65, 170), lF=(14, 0), lB=(-18, -10))
HIT = P(lean=-24, aF=(-30, -10), aB=(-55, -30), lF=(22, 0), lB=(-26, -16))
SWING = P(lean=14, aF=(110, 95), aB=(-30, 10), lF=(26, 4), lB=(-26, -18))
CROUCH = P(lean=14, aF=(84, 90), aB=(30, 80), lF=(72, -8), lB=(-18, -82))
def RUN(t):
    s, c = math.sin(t), math.cos(t)
    return P(lean=13, lF=(44 * s, 44 * s - 8 - 50 * max(0, -c)), lB=(-44 * s, -44 * s - 8 - 50 * max(0, c)),
             aF=(-38 * s + 8, -38 * s + 62), aB=(38 * s, 38 * s + 45))

HERO = dict(skin='#e2b08e', hair='#eef2ff', coat='#d9a441', coat2='#f3cf7a', coatd='#8f5f1e', pants='#2a3050', boots='#14172a',
            armF='#d9a441', armB='#aebfd0', hand='#e2b08e', head='hair', torso='coat', weapon='pistol', eye='#29e6ff', cyber=True)
GOONS = {
    'dock': dict(skin='#d9a98a', hair='#ffb000', coat='#c65a1e', coat2='#ffd27a', coatd='#7a3410', pants='#3a4a78', boots='#1a1c2c', armF='#d9a98a', armB='#b98a6a', hand='#d9a98a', head='hardhat', torso='vest', weapon='pipe', eye='#14162a'),
    'ninja': dict(skin='#232a40', hair='#232a40', coat='#2c3552', coat2='#4a5680', coatd='#161b2e', pants='#232a40', boots='#10131f', armF='#3a456a', armB='#232a40', hand='#3a456a', head='hood', torso='robe', weapon='blade', eye='#39ff7a'),
    'skirt': dict(skin='#e2b08e', hair='#ff2e88', coat='#2a2a3c', coat2='#55557a', coatd='#14141f', pants='#7a3a66', boots='#e0193f', armF='#2a2a3c', armB='#1c1c2a', hand='#e2b08e', head='long', torso='skirt', skirt='#e0193f', weapon='blade', eye='#14162a'),
    'cop': dict(skin='#2b5fd9', hair='#2b5fd9', coat='#24408f', coat2='#6a8ae8', coatd='#14224d', pants='#1d3273', boots='#0b1024', armF='#3a56a8', armB='#24408f', hand='#14224d', head='helmet', torso='armor', weapon='rifle', eye='#ffb000'),
    'heavy': dict(skin='#9fb4c4', hair='#9fb4c4', coat='#3a3e52', coat2='#6a7088', coatd='#1c1e2c', pants='#2a2d3a', boots='#0d0e16', armF='#3a3e52', armB='#9fb4c4', hand='#9fb4c4', head='chrome', torso='suit', weapon='pistol', eye='#ff3b30', bulk=1.25),
}

def fig(st, pose, s=1, xray=False):
    C = int(80 * s); im = Image.new('RGBA', (C, C)); d = ImageDraw.Draw(im)
    bulk = st.get('bulk', 1)
    TH, SH, TO, UA, FA = 12, 13, 18, 9, 9
    kF, fF = limb(0, 0, pose['lF'][0], TH, pose['lF'][1], SH); kB, fB = limb(0, 0, pose['lB'][0], TH, pose['lB'][1], SH)
    hx, hy = 40 + pose['dx'], 74 - max(fF[1], fB[1])
    ln = math.radians(pose['lean']); sx, sy = hx + math.sin(ln) * TO, hy - math.cos(ln) * TO
    hdx, hdy = sx + math.sin(ln) * 6 + 1, sy - math.cos(ln) * 6
    T = lambda p: (round((p[0]) * s), round((p[1]) * s))
    def seg(a, b, col, w): d.line([T(a), T(b)], fill=rgb(col), width=max(1, round(w * s))); r = w * s / 2; [d.ellipse([T(p)[0] - r, T(p)[1] - r, T(p)[0] + r, T(p)[1] + r], fill=rgb(col)) for p in (a, b)]
    def leg(off):
        k, f = limb(hx, hy, off[0], TH, off[1], SH); return k, f
    def arm(off): return limb(sx, sy + 1, off[0], UA, off[1], FA)
    if xray:
        bone, hot = '#9ff3ff', '#ff2e88'
        for off in (pose['lB'], pose['lF']):
            k, f = leg(off); seg((hx, hy), k, bone, 1); seg(k, f, bone, 1); d.rectangle([T(k)[0] - s, T(k)[1] - s, T(k)[0] + s, T(k)[1] + s], fill=rgb('#ffffff'))
        seg((hx, hy), (sx, sy), bone, 1.4)
        for i in range(1, 5):
            t = i / 5; px, py = hx + (sx - hx) * (0.35 + t * 0.6), hy + (sy - hy) * (0.35 + t * 0.6); seg((px - 4, py), (px + 4, py + 1), bone, 1)
        seg((hx - 4, hy), (hx + 4, hy), bone, 2)
        for off in (pose['aB'], pose['aF']):
            e, h = arm(off); seg((sx, sy + 1), e, bone, 1); seg(e, h, bone, 1)
        d.ellipse([T((hdx - 4.5, hdy - 5))[0], T((hdx - 4.5, hdy - 5))[1], T((hdx + 4.5, hdy + 5))[0], T((hdx + 4.5, hdy + 5))[1]], outline=rgb(bone), width=max(1, int(s)))
        d.rectangle([T((hdx + 1, hdy - 1))[0], T((hdx + 1, hdy - 1))[1], T((hdx + 3, hdy + 1))[0], T((hdx + 3, hdy + 1))[1]], fill=rgb(bone))
        e, h = arm(pose['aF']); a = math.radians(pose['aF'][1]); seg(h, (h[0] + math.sin(a) * 9, h[1] + math.cos(a) * 9), hot, 2)
        d.ellipse([T((sx - 3, sy + 4))[0], T((sx - 3, sy + 4))[1], T((sx + 1, sy + 8))[0], T((sx + 1, sy + 8))[1]], fill=rgb(hot))
        return im
    # back arm
    e, h = arm(pose['aB']); seg((sx, sy + 1), e, st['armB'], 3 * bulk); seg(e, h, st['armB'], 2.6 * bulk)
    if st.get('cyber'):
        d.rectangle([T(e)[0] - s, T(e)[1] - s, T(e)[0] + s, T(e)[1] + s], fill=rgb('#ffb000')); seg(h, (h[0] + 1, h[1]), '#e8f1ff', 3.4)
    else: seg(h, h, st['hand'], 2.6)
    # legs
    for off, dark in ((pose['lB'], 0.3), (pose['lF'], 0)):
        k, f = leg(off); col = mix(st['pants'], '#000000', dark)
        seg((hx, hy), k, col, 4.4 * bulk); seg(k, f, col, 3.6 * bulk)
        seg((f[0], f[1] - 1), (f[0] + 3.5, f[1] - 0.5), mix(st['boots'], '#000000', dark), 3)
    # torso
    px, py = math.cos(ln), math.sin(ln)
    w1, w2 = 5 * bulk, 4.6 * bulk
    tor = [(sx - px * w1, sy - py * w1), (sx + px * w1, sy + py * w1), (hx + w2, hy + 1), (hx - w2, hy + 1)]
    t = st['torso']
    if t in ('coat', 'robe'):
        L = 9 if t == 'coat' else 13
        d.polygon([T(p) for p in [tor[0], tor[1], (hx + 6, hy), (hx + 8, hy + L), (hx - 8, hy + L), (hx - 6, hy)]], fill=rgb(st['coat']))
        d.polygon([T(p) for p in [tor[0], (sx - px * 1, sy), (hx - 2, hy + L), (hx - 8, hy + L), (hx - 6, hy)]], fill=rgb(st['coatd']))
        d.line([T((hx - 6, hy - 1)), T((hx + 6, hy - 1))], fill=rgb('#14172a'), width=max(1, int(s)))
        d.rectangle([T((hx + 1, hy - 2))[0], T((hx + 1, hy - 2))[1], T((hx + 3, hy))[0], T((hx + 3, hy))[1]], fill=rgb('#ffb000'))
        d.polygon([T(p) for p in [(sx - 4, sy - 1), (sx + 5, sy - 1), (sx + 4, sy + 4), (sx - 2, sy + 3)]], fill=rgb(st['coat2']))
    else:
        d.polygon([T(p) for p in tor], fill=rgb(st['coat']))
        d.polygon([T(p) for p in [tor[0], (sx, sy), (hx, hy + 1), tor[3]]], fill=rgb(st['coatd']))
        if t == 'armor':
            d.rectangle([T((sx - 6, sy - 1))[0], T((sx - 6, sy - 1))[1], T((sx + 6, sy + 3))[0], T((sx + 6, sy + 3))[1]], fill=rgb(st['coat2']))
            d.rectangle([T((hx - 5, hy - 2))[0], T((hx - 5, hy - 2))[1], T((hx + 5, hy))[0], T((hx + 5, hy))[1]], fill=rgb('#0b1024'))
            d.rectangle([T((sx, sy + 5))[0], T((sx, sy + 5))[1], T((sx + 4, sy + 7))[0], T((sx + 4, sy + 7))[1]], fill=rgb('#ffffff'))
        if t == 'vest':
            d.line([T((sx - 3, sy + 2)), T((hx - 2, hy))], fill=rgb('#ffe9a8'), width=max(1, int(s))); d.line([T((sx + 3, sy + 2)), T((hx + 3, hy))], fill=rgb('#ffe9a8'), width=max(1, int(s)))
        if t == 'skirt':
            d.polygon([T(p) for p in [(hx - 5, hy - 1), (hx + 5, hy - 1), (hx + 8, hy + 8), (hx - 8, hy + 8)]], fill=rgb(st['skirt']))
            d.line([T((hx - 8, hy + 8)), T((hx + 8, hy + 8))], fill=rgb(mix(st['skirt'], '#000000', 0.4)), width=max(1, int(s)))
        if t == 'suit':
            d.polygon([T(p) for p in [(sx + 1, sy), (sx + 4, sy), (sx + 3, sy + 9)]], fill=rgb('#ff3b30'))
    # head
    hb = lambda a, b, c, e: [T((hdx + a, hdy + b))[0], T((hdx + a, hdy + b))[1], T((hdx + c, hdy + e))[0], T((hdx + c, hdy + e))[1]]
    seg((sx, sy - 1), (hdx - 1, hdy + 2), st['skin'], 3)
    d.ellipse(hb(-4.5, -5, 4.5, 5), fill=rgb(st['skin']))
    hd = st['head']
    if hd == 'hair':
        d.pieslice(hb(-5.5, -6.5, 5.5, 5.5), 150, 350, fill=rgb(st['hair']))
        d.polygon([T((hdx - 5.5, hdy - 1)), T((hdx - 6, hdy + 6)), T((hdx - 2, hdy + 4)), T((hdx - 1, hdy - 3))], fill=rgb(st['hair']))
        d.polygon([T((hdx + 1, hdy - 5)), T((hdx + 5.5, hdy - 3)), T((hdx + 3, hdy - 1))], fill=rgb(mix(st['hair'], '#8090c0', 0.35)))
    elif hd == 'long':
        d.pieslice(hb(-5.5, -6.5, 5.5, 5.5), 150, 360, fill=rgb(st['hair']))
        d.polygon([T((hdx - 5.5, hdy - 2)), T((hdx - 9, hdy + 14)), T((hdx - 3, hdy + 12)), T((hdx - 1, hdy - 3))], fill=rgb(st['hair']))
    elif hd == 'hardhat':
        d.pieslice(hb(-5.5, -7, 5.5, 4), 180, 360, fill=rgb(st['hair'])); d.rectangle(hb(-5.5, -2, 7.5, -1), fill=rgb(st['hair']))
    elif hd == 'hood':
        d.ellipse(hb(-5.5, -6, 5, 5.5), fill=rgb(st['coat'])); d.polygon([T((hdx - 5, hdy)), T((hdx - 7, hdy + 9)), T((hdx + 2, hdy + 6))], fill=rgb(st['coat']))
        d.rectangle(hb(0, -1.5, 4.5, 0), fill=rgb(st['eye']))
    elif hd == 'helmet':
        d.ellipse(hb(-5.5, -6, 5.5, 5.5), fill=rgb(st['coat2'])); d.rectangle(hb(-5.5, -6, 5.5, -3), fill=rgb(st['coat']))
        d.rectangle(hb(-1, -2.5, 5.5, 1), fill=rgb(st['eye'])); d.rectangle(hb(-1, 3, 5, 5.5), fill=rgb(st['coat']))
    elif hd == 'chrome':
        d.pieslice(hb(-4.5, -5, 4.5, 5), 180, 360, fill=rgb('#e8f1ff')); d.rectangle(hb(-4.5, 1, -1, 5), fill=rgb('#5d7385'))
    if hd in ('hair', 'long', 'hardhat', 'chrome'):
        ec = st['eye']; d.rectangle(hb(1.5, -1.5, 3.5, 0), fill=rgb(ec))
        if st.get('cyber') or hd == 'chrome': d.rectangle(hb(0.5, -2.5, 4.5, 1), outline=rgb(ec, 120))
    # front arm + weapon
    e, h = arm(pose['aF']); a = math.radians(pose['aF'][1]); ux, uy = math.sin(a), math.cos(a)
    w = st.get('weapon')
    if w == 'pistol': seg((h[0] + ux, h[1] + uy), (h[0] + ux * 7, h[1] + uy * 7), '#e8eef8', 2.2); seg(h, (h[0] - uy * 0 + ux * 1, h[1] + 3), '#5d6475', 2)
    if w == 'rifle': seg((h[0] - ux * 5, h[1] - uy * 5), (h[0] + ux * 13, h[1] + uy * 13), '#cfd6f5', 2.4); seg((h[0] - ux * 5, h[1] - uy * 5), (h[0] - ux * 8, h[1] - uy * 8 + 2), '#14224d', 3)
    if w == 'pipe': seg(h, (h[0] + ux * 14, h[1] + uy * 14), '#9aa3b5', 2); seg((h[0] + ux * 14, h[1] + uy * 14), (h[0] + ux * 14 + 2, h[1] + uy * 14 + 2), '#c8d2f0', 2.6)
    if w == 'blade': seg(h, (h[0] + ux * 15, h[1] + uy * 15), '#e8fbff', 1.4)
    seg((sx, sy + 1), e, st['armF'], 3.4 * bulk); seg(e, h, st['armF'], 3 * bulk); seg(h, h, st['hand'], 3)
    # outline + rim light
    al = im.split()[3]; A = np.asarray(al) > 0
    out = Image.new('RGBA', im.size, rgb('#07081a')); out.putalpha(al.filter(ImageFilter.MaxFilter(3)))
    arr = np.asarray(im, float).copy(); rim = A & ~np.roll(A, -1, axis=1)
    arr[rim, :3] = arr[rim, :3] * 0.45 + np.array([255, 240, 250]) * 0.55
    out.alpha_composite(Image.fromarray(arr.astype(np.uint8), 'RGBA'))
    return out

def put(scene, f, footx, flip=False, gy=G):
    if flip: f = f.transpose(Image.FLIP_LEFT_RIGHT)
    scene.alpha_composite(f, (int(footx) - 40, gy - 74))

def label(d, x, y, t, col, font=FONT):
    for ox, oy in ((-1, 0), (1, 0), (0, -1), (0, 1)): d.text((x + ox, y + oy), t, fill=rgb('#07081a'), font=font)
    d.text((x, y), t, fill=rgb(col), font=font)

def spark(d, x, y, r, col='#fff3a8'):
    for a in range(0, 360, 45):
        ra = math.radians(a); d.line([(x + math.cos(ra) * r * 0.3, y + math.sin(ra) * r * 0.3), (x + math.cos(ra) * r, y + math.sin(ra) * r)], fill=rgb(col), width=1)
    d.rectangle([x - 1, y - 1, x + 1, y + 1], fill=rgb('#ffffff'))

def gif(name, frames, ms=90):
    fr = [f.convert('RGB').quantize(colors=128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE) for f in frames]
    fr[0].save(f'{OUT}/{name}.gif', save_all=True, append_images=fr[1:], duration=ms, loop=0, optimize=False)

def melee(bg):
    sk = GOONS['skirt']; fr = []
    seq = [(GUARD, IDLE, 0, None)] * 3 + [(WINDUP, IDLE, 0, None), (PUNCH, HIT, 3, ('hit', '1')), (PUNCH, HIT, 4, ('hit', '1')), (GUARD, IDLE, 2, None),
           (PUNCH, HIT, 4, ('hit', '2')), (GUARD, IDLE, 3, None), (KICK, HIT, 6, ('hit', '3')), (KICK, HIT, 8, ('hit', '3')), (WINDUP, IDLE, 6, ('charge', '')),
           (PUNCH, HIT, 16, ('big', 'UNLEASH x1.5')), (PUNCH, HIT, 28, ('big', 'UNLEASH x1.5')), (PUNCH, HIT, 34, ('big2', 'UNLEASH x1.5')),
           (GUARD, HIT, 34, None), (GUARD, IDLE, 24, None), (GUARD, IDLE, 12, None), (GUARD, IDLE, 2, None), (BLOCK, SWING, -6, ('block', 'BLOCK')), (BLOCK, SWING, -6, ('block', 'BLOCK')), (GUARD, IDLE, 0, None), (GUARD, IDLE, 0, None)]
    for hp, gp, dx, fx in seq:
        s = bg.copy(); d = ImageDraw.Draw(s, 'RGBA'); d.fontmode = '1'
        d.ellipse([254, G - 2, 292, G + 3], fill=(0, 0, 0, 110)); d.ellipse([318 + dx, G - 2, 356 + dx, G + 3], fill=(0, 0, 0, 110))
        put(s, fig(sk, gp), 336 + dx, True); put(s, fig(HERO, hp), 272)
        if fx:
            k, t = fx
            if k == 'hit': spark(d, 312, G - 42 if t != '3' else G - 30, 9); label(d, 322, G - 84, 'COMBO ' + t, '#ffb000')
            if k == 'charge': d.ellipse([244, G - 52, 262, G - 34], outline=rgb('#ffb000'), width=2)
            if k in ('big', 'big2'):
                r = 14 if k == 'big' else 24
                d.ellipse([316 - r, G - 42 - r, 316 + r, G - 42 + r], outline=rgb('#ffb000'), width=3); d.ellipse([316 - r // 2, G - 42 - r // 2, 316 + r // 2, G - 42 + r // 2], outline=rgb('#ffffff'), width=2)
                spark(d, 316, G - 42, r + 8, '#ffb000'); label(d, 300, G - 96, t, '#ffd27a')
            if k == 'block': spark(d, 296, G - 56, 6, '#29e6ff'); label(d, 262, G - 92, t, '#29e6ff')
        fr.append(s)
    gif('melee', fr, 100)

def reticle(d, x, y0, y1, hw, col, pad):
    x0, x1 = x - hw - pad, x + hw + pad; y0 -= pad; y1 += pad; k = 4
    for (cx, cy, sx, sy) in ((x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)):
        d.line([(cx, cy), (cx + sx * k, cy)], fill=rgb(col), width=1); d.line([(cx, cy), (cx, cy + sy * k)], fill=rgb(col), width=1)

def gunfight(bg):
    cop = GOONS['cop']; fr = []
    HX, T1, T2 = 150, 470, 560
    AREA = {'BODY': (G - 54, G - 30, 9), 'LEGS': (G - 27, G - 2, 8), 'HEAD': (G - 66, G - 55, 5)}
    seq = [(0, 'BODY', 78, 5, None)] * 2 + [(0, 'BODY', 82, 3, None), (0, 'BODY', 86, 1, None), (0, 'BODY', 86, 1, 'fire'), (0, 'BODY', 86, 1, 'hit'), (0, 'BODY', 78, 5, 'rec'), (0, 'BODY', 78, 5, None),
           (0, 'BODY', 78, 5, 'efire'), (0, 'BODY', 78, 5, 'emiss'), (0, 'LEGS', 52, 5, 'r2'), (0, 'LEGS', 52, 5, 'r2'), (0, 'LEGS', 56, 3, None), (0, 'LEGS', 56, 3, 'fire'), (0, 'LEGS', 56, 3, 'miss'),
           (1, 'BODY', 61, 6, 'r1'), (1, 'BODY', 61, 6, 'r1'), (1, 'BODY', 66, 3, None), (1, 'BODY', 70, 1, 'fire'), (1, 'BODY', 70, 1, 'hit'), (1, 'BODY', 61, 5, 'rec'), (1, 'BODY', 61, 5, None), (0, 'BODY', 78, 5, 'r1'), (0, 'BODY', 78, 5, None)]
    for ti, area, pct, pad, ev in seq:
        s = bg.copy(); d = ImageDraw.Draw(s, 'RGBA'); d.fontmode = '1'
        tx = (T1, T2)[ti]
        for i, x in enumerate((T1, T2)):
            d.ellipse([x - 18, G - 2, x + 18, G + 3], fill=(0, 0, 0, 110))
            pose = HIT if (ev in ('hit', 'rec') and i == ti and area == 'BODY') else AIM
            put(s, fig(cop, pose), x, True)
        d.ellipse([HX - 20, G - 2, HX + 22, G + 3], fill=(0, 0, 0, 110)); put(s, fig(HERO, CROUCH), HX)
        my = G - 35
        y0, y1, hw = AREA[area]; reticle(d, tx, y0, y1, hw, '#ff2e88', pad)
        label(d, tx - 20, y0 - pad - 14, f'{area} {pct}%', '#ff8fc0')
        if ev == 'fire': spark(d, HX + 40, my, 7); d.line([(HX + 48, my), (HX + 150, my + (0 if area == 'BODY' else 6))], fill=rgb('#fff3a8'), width=1)
        if ev == 'hit': spark(d, tx - 4, G - 42, 8, '#ff8fc0'); d.line([(tx - 90, G - 40), (tx - 10, G - 42)], fill=rgb('#fff3a8'), width=1); label(d, tx - 6, G - 92, 'HIT', '#ffffff')
        if ev == 'miss': d.line([(tx - 80, my + 14), (tx + 40, my + 26)], fill=rgb('#fff3a8'), width=1); label(d, tx - 12, G - 92, 'MISS', '#b9c2e6')
        if ev == 'efire': spark(d, T1 - 40, G - 52, 7, '#8fc0ff'); d.line([(T1 - 50, G - 52), (T1 - 170, G - 53)], fill=rgb('#cfe0ff'), width=1)
        if ev == 'emiss': d.line([(HX + 90, G - 54), (HX - 60, G - 56)], fill=rgb('#cfe0ff'), width=1); label(d, HX - 10, G - 74, 'DUCKED', '#29e6ff')
        if ev == 'r2': label(d, tx + 18, G - 20, 'RT: AREA', '#ffd27a', FONT_S)
        if ev == 'r1': label(d, tx - 22, G + 8, 'RB: NEXT TARGET', '#ffd27a', FONT_S)
        fr.append(s)
    gif('gunfight', fr, 110)

def network():
    fr = []; g1, g2, g3, am = '#39ff7a', '#1c9a4a', '#0c4a22', '#ffb000'; HZ, VX = 190, 320
    rr = random.Random(3); stars = [(rr.randrange(W), rr.randrange(HZ - 40)) for _ in range(80)]
    for f in range(8):
        s = Image.new('RGBA', (W, H), rgb('#010a04')); d = ImageDraw.Draw(s); d.fontmode = '1'
        for (x, y) in stars: d.point((x, y), fill=rgb(g2 if (x + f) % 5 else g1))
        for k in range(12):
            y = HZ - 4 - k * 7; hw = int(math.sqrt(max(0, 84 * 84 - (k * 7) ** 2)))
            d.line([(VX - hw, y), (VX + hw, y)], fill=rgb(am if k % 2 == 0 else '#7a5200'))
        d.arc([VX - 84, HZ - 88, VX + 84, HZ + 80], 180, 360, fill=rgb(am))
        pts = [(0, HZ - 30), (70, HZ - 62), (130, HZ - 40), (200, HZ - 78), (236, HZ - 44)]
        d.line(pts + [(236, HZ)], fill=rgb(g2)); d.line([(W - x, y) for x, y in pts] + [(W - 236, HZ)], fill=rgb(g2))
        d.line([(0, HZ), (W, HZ)], fill=rgb(g1))
        for i in range(-16, 17): d.line([(VX + i * 10, HZ), (VX + i * 120, H)], fill=rgb(g2))
        for k in range(10):
            z = (k + 1 - f / 8.0); y = HZ + 170 / z
            if y < H: d.line([(0, y), (W, y)], fill=rgb(g2 if z > 2 else g1))
        def facade(x, w, h, name, col=g1, hot=False):
            y = HZ + 22; c = rgb(am if hot else col)
            d.rectangle([x, y - h, x + w, y], fill=rgb('#010a04'), outline=c)
            d.line([(x, y - h), (x + 4, y - h - 8), (x + w - 4, y - h - 8), (x + w, y - h)], fill=c)
            d.rectangle([x + w // 2 - 5, y - 16, x + w // 2 + 5, y], outline=c)
            for wx in range(x + 5, x + w - 8, 12): d.rectangle([wx, y - h + 14, wx + 6, y - h + 22], outline=c)
            d.text((x + 4, y - h - 1), name, fill=c, font=FONT_S)
            d.line([(x, y - 26), (x + w, y - 26)], fill=c)
        facade(16, 84, 70, 'PUBLIC BBS'); facade(112, 70, 56, 'STORE'); facade(196, 64, 46, 'FORUM')
        facade(400, 64, 46, 'SHOWS'); facade(476, 70, 58, 'SALOON', g1, True); facade(556, 72, 74, 'C.P.D. GATE')
        for cx in (258, 388):
            d.line([(cx, HZ + 22), (cx, HZ - 8)], fill=rgb(g1)); d.line([(cx - 6, HZ + 6), (cx - 6, HZ - 2), (cx, HZ - 2)], fill=rgb(g1)); d.line([(cx + 6, HZ + 10), (cx + 6, HZ + 2), (cx, HZ + 2)], fill=rgb(g1))
        d.arc([-200, 40, 520, 300], 200, 340, fill=rgb(g2)); d.arc([-200, 46, 520, 306], 200, 340, fill=rgb(g2))
        d.arc([140, 20, 860, 260], 200, 340, fill=rgb(g3)); d.arc([140, 26, 860, 266], 200, 340, fill=rgb(g3))
        for k in range(5):
            a = math.radians(200 + ((k * 28 + f * 3.5) % 140)); d.rectangle([160 + 360 * math.cos(a) - 2, 170 + 130 * math.sin(a) - 1, 160 + 360 * math.cos(a) + 2, 170 + 130 * math.sin(a) + 1], fill=rgb(am))
        d.text((250, 58), 'HIGHWAY 9  TO DARK UNDERNET', fill=rgb(g2), font=FONT_S)
        # avatar: wireframe rider
        ax, ay = 320, 292
        d.polygon([(ax, ay - 40), (ax - 12, ay - 8), (ax + 12, ay - 8)], outline=rgb(g1)); d.ellipse([ax - 5, ay - 52, ax + 5, ay - 42], outline=rgb(g1))
        d.line([(ax - 14, ay - 44), (ax + 14, ay - 44)], fill=rgb(g1)); d.line([(ax - 7, ay - 8), (ax - 9, ay + 10)], fill=rgb(g1)); d.line([(ax + 7, ay - 8), (ax + 9, ay + 10)], fill=rgb(g1))
        fr.append(s)
    fr2 = [x.convert('RGB').quantize(colors=16, dither=Image.Dither.NONE) for x in fr]
    fr2[0].save(f'{OUT}/network.gif', save_all=True, append_images=fr2[1:], duration=90, loop=0)

def citymap():
    Wm, Hm = 400, 330; s = Image.new('RGBA', (Wm, Hm), rgb('#070916')); d = ImageDraw.Draw(s, 'RGBA'); d.fontmode = '1'
    for x in range(0, Wm, 10): d.line([(x, 0), (x, Hm)], fill=rgb('#10142a'))
    for y in range(0, Hm, 10): d.line([(0, y), (Wm, y)], fill=rgb('#10142a'))
    reg = [('NORTH: THE SHROUDED', '#39ff7a', [(60, 14), (330, 14), (350, 92), (250, 110), (120, 104), (44, 80)]),
           ('WEST PORT SYNDICATE', '#ffb000', [(14, 92), (44, 84), (120, 108), (132, 214), (70, 250), (14, 230)]),
           ('CENTRAL + EAST: POLICE', '#3d7bff', [(124, 108), (250, 114), (352, 96), (388, 150), (380, 236), (268, 214), (258, 182), (150, 182), (136, 214)]),
           ('DMZ', '#e8f1ff', [(152, 186), (256, 186), (264, 216), (248, 238), (162, 238), (140, 216)]),
           ('SOUTH: RED SKIRTS', '#ff2e88', [(72, 254), (136, 218), (160, 242), (250, 242), (268, 218), (378, 240), (340, 306), (120, 312)])]
    for name, col, pts in reg:
        d.polygon(pts, fill=rgb(col, 38), outline=rgb(col))
    d.polygon([(0, 236), (12, 234), (68, 254), (116, 316), (340, 310), (380, 244), (400, 240), (400, 330), (0, 330)], fill=rgb('#0a1c3a'))
    for y in range(262, 330, 6):
        for x in range((y * 7) % 13, Wm, 26):
            if s.getpixel((x, y))[:3] == (10, 28, 58): d.line([(x, y), (x + 8, y)], fill=rgb('#1c3a6a'))
    ST = {'Shiro-Mon': (110, 50), 'Yamabuki': (200, 38), 'Kitazawa': (290, 56), 'Iron Quay': (46, 124), 'Pier 7': (40, 196), 'Hamakaze': (100, 160),
          'Ginsei': (190, 140), 'Precinct 1': (250, 150), 'Tower Row': (310, 130), 'Akatsuki': (350, 190), 'Temple Park': (176, 208), 'Hospital': (236, 212),
          'Velvet Row': (140, 268), 'Lantern Bay': (230, 278), 'Aka Bridge': (320, 262)}
    lines = [('#e8f1ff', ['Shiro-Mon', 'Yamabuki', 'Kitazawa', 'Tower Row', 'Akatsuki', 'Aka Bridge', 'Lantern Bay', 'Velvet Row', 'Pier 7', 'Iron Quay', 'Shiro-Mon']),
             ('#ffd27a', ['Iron Quay', 'Hamakaze', 'Ginsei', 'Precinct 1', 'Tower Row']), ('#29e6ff', ['Yamabuki', 'Ginsei', 'Temple Park', 'Velvet Row']),
             ('#d070ff', ['Kitazawa', 'Precinct 1', 'Hospital', 'Lantern Bay']), ('#ff8fc0', ['Hamakaze', 'Temple Park', 'Hospital', 'Akatsuki'])]
    for col, names in lines:
        pts = [ST[n] for n in names]; d.line(pts, fill=rgb('#070916'), width=5); d.line(pts, fill=rgb(col), width=2)
    for n, (x, y) in ST.items():
        d.rectangle([x - 4, y - 4, x + 4, y + 4], fill=rgb('#070916'), outline=rgb('#e8f1ff')); d.rectangle([x - 1, y - 1, x + 1, y + 1], fill=rgb('#e8f1ff'))
        label(d, x - int(d.textlength(n, font=FONT_S)) // 2, y + 6, n, '#e8f1ff', FONT_S)
    for name, col, pts in reg:
        x = min(p[0] for p in pts) + 8; y = min(p[1] for p in pts) + (2 if name != 'DMZ' else 0)
        if name.startswith('CENTRAL'): x, y = 270, 100
        if name.startswith('SOUTH'): x, y = 170, 296
        if name == 'DMZ': x, y = 194, 188
        if name.startswith('WEST P'): x, y = 18, 98
        label(d, x, y, name, col, FONT_S)
    x, y = ST['Pier 7']; d.rectangle([x - 7, y - 7, x + 7, y + 7], outline=rgb('#ffb000'), width=2); label(d, x + 10, y - 12, 'YOU', '#ffb000', FONT_S)
    x, y = ST['Hamakaze']; d.polygon([(x, y - 6), (x - 5, y - 16), (x + 5, y - 16)], fill=rgb('#ff2e88')); label(d, x + 8, y - 18, 'JOB', '#ff8fc0', FONT_S)
    x, y = ST['Iron Quay']; d.polygon([(x, y - 6), (x - 5, y - 16), (x + 5, y - 16)], fill=rgb('#29e6ff'))
    x, y = ST['Ginsei']; d.polygon([(x, y - 6), (x - 5, y - 16), (x + 5, y - 16)], fill=rgb('#29e6ff'))
    s.save(f'{OUT}/map.png')

if __name__ == '__main__':
    comps = build_envs()
    sheet = Image.new('RGBA', (640, 80))
    for i in range(8): sheet.alpha_composite(fig(HERO, RUN(i / 8 * 2 * math.pi)), (i * 80, 0))
    sheet.save(f'{OUT}/hero_run.png')
    fig(HERO, IDLE, 4).save(f'{OUT}/hero_big.png')
    for k, st in GOONS.items(): fig(st, AIM if st['weapon'] in ('pistol', 'rifle') else GUARD, 2).transpose(Image.FLIP_LEFT_RIGHT).save(f'{OUT}/goon_{k}.png')
    fig(GOONS['dock'], AIM, 1, True).transpose(Image.FLIP_LEFT_RIGHT).save(f'{OUT}/xray_goon.png')
    melee(comps['bay']); gunfight(comps['central']); network(); citymap()
    # contact sheet
    cs = Image.new('RGB', (1280, 800), (20, 20, 30))
    cs.paste(Image.open(f'{OUT}/melee.gif').convert('RGB'), (0, 0)); g = Image.open(f'{OUT}/gunfight.gif'); g.seek(5); cs.paste(g.convert('RGB'), (640, 0))
    m = Image.open(f'{OUT}/melee.gif'); m.seek(13); cs.paste(m.convert('RGB').crop((160, 120, 480, 360)), (0, 360))
    cs.paste(Image.open(f'{OUT}/network.gif').convert('RGB').resize((320, 180)), (330, 360)); cs.paste(Image.open(f'{OUT}/map.png').convert('RGB'), (660, 360))
    sh = Image.open(f'{OUT}/hero_run.png'); cs.paste(sh.resize((1280, 160), Image.NEAREST).convert('RGB'), (0, 620), None)
    x = 330
    for k in GOONS: gi = Image.open(f'{OUT}/goon_{k}.png'); cs.paste(gi, (x, 540), gi); x += 60
    hb = Image.open(f'{OUT}/hero_big.png').resize((160, 160), Image.NEAREST); cs.paste(hb, (1090, 360), hb)
    cs.save('/tmp/sheet2.png')
