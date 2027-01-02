import os
import math, random, json
from PIL import Image, ImageDraw, ImageFilter
import art, art2, props
from art import *
from art2 import PROFILES, terrain, track, fronts, ENV2, avatar, HB, limb, P
from fig import label, spark, FONT_S

# ================= CHARACTERS =================
HERO = dict(coat='#c98a2b', coatl='#f0b94a', coatd='#7a4a14', lining='#b3203c', pant='#2b3358', pantd='#1a1f3a', boot='#0e1020', sole='#ff2e88', skin='#eab894', skind='#b8805e',
            hair='#d8dcec', hairl='#ffffff', haird='#7a84a8', head='hero', torso='coat', weapon='pistol', cyber=True, eye='#29e6ff', tail=1.0, arm='#c98a2b', armd='#7a4a14', arml='#f0b94a')
def S(**k): d = dict(HERO); d.update(cyber=False, tail=0); d.update(k); return d
GOON = {
    'dock': S(coat='#d8661e', coatl='#ffd27a', coatd='#8a3a10', pant='#3a4a78', pantd='#222c4c', boot='#1a1c2c', sole='#ffb000', hair='#ffb000', hairl='#ffe08a', haird='#b87a00', head='hardhat', torso='vest', weapon='pipe', eye='#7fe9ff', arm='#d9a98a', armd='#a87858', arml='#f0c8a8', bulk=1.12),
    'ninja': S(coat='#2c3552', coatl='#55608c', coatd='#161b2e', lining='#39ff7a', pant='#232a40', pantd='#141828', boot='#10131f', sole='#39ff7a', skin='#3a456a', skind='#232a40', hair='#2c3552', head='hood', torso='robe', weapon='blade', eye='#39ff7a', arm='#3a456a', armd='#232a40', arml='#55608c', tail=0.8),
    'skirt': S(coat='#2a2a3c', coatl='#5a5a80', coatd='#14141f', lining='#e0193f', pant='#8a3a70', pantd='#5a2048', boot='#e0193f', sole='#ffffff', hair='#ff2e88', hairl='#ff9ac8', haird='#b01860', head='long', torso='skirt', weapon='blade', eye='#14162a', arm='#2a2a3c', armd='#14141f', arml='#5a5a80', skirt='#e0193f'),
    'cop': S(coat='#24408f', coatl='#7a9af0', coatd='#14224d', pant='#1d3273', pantd='#101c44', boot='#0b1024', sole='#3d7bff', skin='#2b5fd9', skind='#1c3a8a', hair='#2b5fd9', head='helmet', torso='armor', weapon='rifle', eye='#ffb000', arm='#3a56a8', armd='#1c2e66', arml='#7a9af0', bulk=1.08),
    'heavy': S(coat='#3a3e52', coatl='#7a8098', coatd='#1c1e2c', pant='#2a2d3a', pantd='#16171f', boot='#0d0e16', sole='#ff3b30', skin='#c3d2e2', skind='#66798e', hair='#c3d2e2', head='chrome', torso='suit', weapon='pistol', eye='#ff3b30', arm='#3a3e52', armd='#1c1e2c', arml='#7a8098', bulk=1.28, cyber=True),
}

LOOKH = ('bald', 'fringe', 'bob', 'locs', 'tail', 'curls', 'hoodup', 'pomp', 'braid')
def figure(pose, t=0.0, s=1, st=HERO, eye=None, raw=False):
    C = int(120 * s); im = Image.new('RGBA', (C, C)); d = ImageDraw.Draw(im); eye = eye or st['eye']; bk = st.get('bulk', 1)
    TH, SH, TO, UA, FA = 17, 18, 23, 12, 12
    _, fF = limb(0, 0, pose['lF'][0], TH, pose['lF'][1], SH); _, fB = limb(0, 0, pose['lB'][0], TH, pose['lB'][1], SH)
    hx, hy = 58 + pose['dx'], HB - pose.get('H', max(fF[1], fB[1])) - 2
    ln = math.radians(pose['lean']); sx, sy = hx + math.sin(ln) * TO, hy - math.cos(ln) * TO
    hl = ln + math.radians(pose.get('curl', 0)); hdx, hdy = sx + math.sin(hl) * 9 + 1.5, sy - math.cos(hl) * 9
    T = lambda p: (round(p[0] * s), round(p[1] * s))
    R = lambda a, b, c, e, col: d.rectangle([round(a * s), round(b * s), max(round(a * s), round(c * s) - 1), max(round(b * s), round(e * s) - 1)], fill=rgb(col))
    def seg(a, b, col, w):
        w *= 1 if w < 3 else bk
        d.line([T(a), T(b)], fill=rgb(col), width=max(1, round(w * s))); r = w * s / 2
        for p in (a, b): d.ellipse([T(p)[0] - r, T(p)[1] - r, T(p)[0] + r, T(p)[1] + r], fill=rgb(col))
    poly = lambda pts, col: d.polygon([T(p) for p in pts], fill=rgb(col))
    ell = lambda a, b, c, e, col: d.ellipse([round(a * s), round(b * s), round(c * s), round(e * s)], fill=rgb(col))
    STEEL, STEELD, HOT = '#c3d2e2', '#66798e', '#ff8a1e'
    w1 = math.sin(t); w2 = math.sin(t + 1.3); sp = pose.get('sp', abs(pose['lF'][0]) / 44.0); tor = st['torso']; W = 8.5 * bk
    if st['tail'] > 0:
        fl = (6 + 12 * sp) * st['tail']
        poly([(hx - 5, hy - 6), (hx - 8 - fl * 0.5, hy + 4 + 2 * w1), (hx - 12 - fl, hy + 12 + 3 * w2), (hx - 8 - fl * 0.6, hy + 17 + 2 * w1), (hx - 2, hy + 12), (hx + 2, hy)], st['coatd'])
        poly([(hx - 4, hy - 4), (hx - 8 - fl * 0.5, hy + 6 + 2 * w1), (hx - 9 - fl * 0.7, hy + 13 + 3 * w2), (hx - 2, hy + 9)], st['lining'])
    if st['head'] == 'long':
        poly([(hdx - 5, hdy - 6), (hdx - 14 - sp * 6 + w1 * 2, hdy + 6), (hdx - 16 - sp * 8 + w2 * 3, hdy + 22), (hdx - 8, hdy + 18), (hdx - 3, hdy + 4)], st['haird'])
        poly([(hdx - 5, hdy - 6), (hdx - 11 - sp * 5 + w1 * 2, hdy + 6), (hdx - 11 - sp * 6 + w2 * 3, hdy + 18), (hdx - 5, hdy + 12)], st['hair'])
    # far arm
    SL = (sx + W - 1.5, sy + 2); e, h = limb(SL[0], SL[1], pose['aB'][0], UA, pose['aB'][1], FA)
    if st['cyber']:
        seg(SL, e, STEELD, 5.5); seg(SL, e, STEEL, 3); seg(e, h, STEELD, 5); seg(e, h, STEEL, 2.6); seg((e[0] - 1, e[1] + 1), (h[0] - 1, h[1] + 1), '#3a4a5e', 1)
        R(e[0] - 2, e[1] - 2, e[0] + 2, e[1] + 2, HOT); seg(h, (h[0] + 1.5, h[1] + 1), '#eef4ff', 5); R(h[0], h[1] - 1, h[0] + 2, h[1] + 1, HOT); R(SL[0] - 2, SL[1] - 2, SL[0] + 2, SL[1] + 1, STEELD)
        if s >= 2:
            for a_, b_ in ((SL, e), (e, h)):
                for u in (.3, .62): x_, y_ = a_[0] + (b_[0] - a_[0]) * u, a_[1] + (b_[1] - a_[1]) * u; R(x_ - 1.5, y_ - .5, x_ + 1.5, y_, '#3a4a5e')
                seg((a_[0] + 1, a_[1] - 1), (a_[0] * .4 + b_[0] * .6 + 1, a_[1] * .4 + b_[1] * .6 - 1), '#ffffff', .5)
            R(e[0] - .5, e[1] - .5, e[0] + .5, e[1] + .5, '#fff0c8'); [R(h[0] + 1 + q, h[1] + 1.5, h[0] + 1.5 + q, h[1] + 3.5, STEELD) for q in range(2)]
    else: seg(SL, e, st['armd'], 5.5); seg(e, h, st['armd'], 5); seg(h, h, st['skind'], 4)
    # legs
    for off, ox, c1, c2 in ((pose['lB'], 3.5, st['pantd'], mix(st['pantd'], '#000000', 0.4)), (pose['lF'], -3.5, st['pant'], st['pantd'])):
        k, f = limb(hx + ox, hy, off[0], TH, off[1], SH)
        seg((hx + ox, hy), k, c1, 7); seg(k, f, c1, 6); seg((k[0] - 1.5, k[1]), (f[0] - 1.5, f[1]), c2, 2)
        if tor == 'armor': ell(k[0] - 3.5, k[1] - 3.5, k[0] + 3.5, k[1] + 3.5, st['coatl']); R(k[0] - 2, k[1] + 4, k[0] + 3, k[1] + 11, st['coat'])
        pt = pose.get('pB' if ox > 0 else 'pF')
        if pt is not None:      # a foot that rolls: heel, sole, toe
            c_, s_ = math.cos(math.radians(pt)), math.sin(math.radians(pt)); F = lambda u, v: (f[0] + u * c_ - v * s_, f[1] + u * s_ + v * c_); bt = st['boot']; lt = mix(bt, '#ffffff', .35)
            seg(F(0, -3), F(0, 0), bt, 7); seg(F(0, 0), F(5, .5), bt, 5); poly([F(-4, -6), F(4, -6), F(4, -5), F(-4, -5)], lt); poly([F(-4, 2), F(8, 2), F(8, 3), F(-4, 3)], st['sole'])
            if s >= 2:
                seg(((hx + ox + k[0]) / 2 + 1.6, (hy + k[1]) / 2), (k[0] + 1.8, k[1] + 1), c2, .5); seg((k[0] + 1.8, k[1] + 2), ((k[0] * .4 + f[0] * .6) + 1.4, k[1] * .4 + f[1] * .6), c2, .5); [seg(F(.7, -3.8 + q * 2), F(3.3, -3.8 + q * 2), mix(bt, '#ffffff', .45), .5) for q in range(2)]; seg(F(5.2, -.6), F(7.2, -.4), mix(bt, '#ffffff', .22), .8)
            continue
        seg((f[0], f[1] - 3), (f[0], f[1]), st['boot'], 7); seg((f[0], f[1]), (f[0] + 5, f[1] + 0.5), st['boot'], 5); R(f[0] - 4, f[1] - 6, f[0] + 4, f[1] - 5, mix(st['boot'], '#ffffff', 0.35)); R(f[0] - 4, f[1] + 2, f[0] + 8, f[1] + 3, st['sole'])
        if s >= 2:      # what the bigger drawing has room for
            seg(((hx + ox + k[0]) / 2 + 1.6, (hy + k[1]) / 2), (k[0] + 1.8, k[1] + 1), c2, .5); seg((k[0] + 1.8, k[1] + 2), ((k[0] * .4 + f[0] * .6) + 1.4, k[1] * .4 + f[1] * .6), c2, .5); R(k[0] - 2.5, k[1] - .5, k[0] + 2.5, k[1], c2)
            for q in range(2): R(f[0] + .5, f[1] - 4 + q * 2, f[0] + 3.5, f[1] - 3.5 + q * 2, mix(st['boot'], '#ffffff', .45))
            R(f[0] + 5, f[1] - 1, f[0] + 7.5, f[1], mix(st['boot'], '#ffffff', .22)); [R(f[0] - 3 + q * 3, f[1] + 2.5, f[0] - 2 + q * 3, f[1] + 3, st['boot']) for q in range(4)]
    # torso
    px, py = math.cos(ln), math.sin(ln); A, Bp = (sx - px * W, sy - py * W), (sx + px * W, sy + py * W); L = {'coat': 11, 'robe': 16}.get(tor, 2)
    body = [A, Bp, (hx + 7 * bk, hy)] + ([(hx + 9, hy + L + w1), (hx + 1, hy + L + 1), (hx - 1, hy + 4), (hx - 4, hy + L + 2 - w1), (hx - 9, hy + L - 1)] if L > 2 else [(hx + 6 * bk, hy + 3), (hx - 6 * bk, hy + 3)]) + [(hx - 7 * bk, hy)]
    poly(body, st['coat'])
    if pose.get('curl', 0) > 20:   # rounded back: the spine bows out between collar and belt
        bow = min(8, pose['curl'] / 6); q = [(A[0], A[1]), (A[0] * .7 + (hx - 7) * .3 - px * bow, A[1] * .7 + hy * .3 - py * bow), (A[0] * .3 + (hx - 7) * .7 - px * bow, A[1] * .3 + hy * .7 - py * bow), (hx - 7, hy + 3), (hx, hy), (sx, sy)]
        poly(q, st['coat'])
    poly([A, (sx - px * 3, sy - py * 3), (hx - 3, hy + 2)] + ([(hx - 4, hy + L + 2 - w1), (hx - 9, hy + L - 1)] if L > 2 else [(hx - 6 * bk, hy + 3)]) + [(hx - 7 * bk, hy)], st['coatd'])
    poly([(sx + px * 5, sy + py * 5 + 1), Bp, (hx + 7 * bk, hy)] + ([(hx + 9, hy + L + w1), (hx + 6, hy + L)] if L > 2 else [(hx + 5 * bk, hy + 2)]), st['coatl'])
    if tor in ('coat', 'suit', 'robe'):
        poly([(sx - 2.5, sy), (sx + 4.5, sy), (sx + 1.5, sy + 11)], '#1a1f3a' if tor != 'robe' else st['coatd'])
        poly([(sx - 6, sy - 3), (sx - 1.5, sy - 1), (sx + 0.5, sy + 9), (sx - 5, sy + 3)], st['coatl']); poly([(sx + 8, sy - 3), (sx + 4, sy - 1), (sx + 2.5, sy + 9), (sx + 7, sy + 3)], st['coat'])
        if tor == 'suit': poly([(sx + 0.5, sy + 1), (sx + 2.5, sy + 1), (sx + 2, sy + 10), (sx + 1, sy + 10)], '#ff3b30')
        if tor == 'coat':
            for i in range(3): R(hx + 3.5, sy + 10 + i * 4, hx + 5, sy + 11.5 + i * 4, st['coatd'])
        if tor == 'robe': R(hx - 7, hy - 4, hx + 8, hy - 1, st['lining']); R(hx + 1, hy - 1, hx + 3, hy + 9, st['lining'])
    if tor == 'vest':
        poly([(sx - 3, sy), (sx + 4, sy), (sx + 1, sy + 7)], st['skin']); R(sx - 6, sy + 8, sx + 8, sy + 10, '#fff3c8'); R(sx - 6, sy + 13, sx + 8, sy + 15, '#fff3c8'); R(hx - 7, hy - 1, hx + 8, hy + 1, '#3a2a20'); R(hx + 4, hy - 1, hx + 8, hy + 4, '#6a4a30')
    if tor == 'armor':
        poly([(sx - 6, sy + 2), (sx + 7, sy + 2), (sx + 5, sy + 12), (sx - 4, sy + 12)], st['coatl']); R(sx - 1, sy + 4, sx + 4, sy + 7, '#ffffff'); R(hx - 7, hy - 4, hx + 8, hy - 1, '#0b1024')
        for i in range(3): R(hx - 6 + i * 5, hy - 1, hx - 3 + i * 5, hy + 4, st['coatd'])
        ell(A[0] - 3, A[1] - 3, A[0] + 5, A[1] + 4, st['coatl']); ell(Bp[0] - 5, Bp[1] - 3, Bp[0] + 3, Bp[1] + 4, st['coatl'])
    if tor == 'skirt':
        poly([(hx - 7, hy - 2), (hx + 7, hy - 2), (hx + 11 + w1, hy + 10), (hx - 11 - w1, hy + 10)], st['skirt'])
        for i in range(5): R(hx - 8 + i * 4, hy, hx - 7 + i * 4, hy + 10, mix(st['skirt'], '#000000', 0.35))
        poly([(sx - 2, sy), (sx + 4, sy), (sx + 1, sy + 6)], st['skin']); R(hx - 7, hy - 3, hx + 7, hy - 1, '#ffd27a')
    if tor in ('coat', 'suit'): R(hx - 7, hy - 3, hx + 8, hy - 1, '#14172a'); R(hx, hy - 4, hx + 3, hy, '#ffd27a'); R(hx - 6, hy - 1, hx - 3, hy + 3, st['coatd'])
    if s >= 2:
        at = lambda u, v: (sx + (hx - sx) * u + px * v, sy + (hy - sy) * u + py * v)          # u down the spine, v across the chest
        if tor == 'coat':
            seg(at(.35, -5), at(.95, -4.5), st['coat'], .5); seg(at(.3, 5), at(.55, 3.6), st['coatd'], .5); seg((hx + 1, hy + 2), (hx, hy + L - 1), st['coatd'], .5); seg((hx - 6, hy + 2), (hx - 7, hy + L - 1), st['coat'], .5); seg((hx + 5.5, hy + 2), (hx + 7, hy + L - 1), st['coat'], .5)
            a_ = at(.62, 2); R(a_[0], a_[1], a_[0] + 4, a_[1] + .5, st['coatd']); R(hx + 3.5, hy + 3, hx + 7, hy + 3.5, st['coatd']); [R(hx - 5 + q * 4, hy - 3.5, hx - 4.5 + q * 4, hy - .5, st['coatl']) for q in range(3)]; R(hx + .5, hy - 3, hx + 2.5, hy - 1, '#a8782a'); a_ = at(.1, 6.5); R(a_[0] - 1, a_[1], a_[0] + .5, a_[1] + .5, '#ffffff')
        if tor == 'suit': [seg(at(.3, v), at(.95, v), mix(st['coat'], '#ffffff', .1), .5) for v in (-5.5, 3.5, 5.5)]; a_ = at(.3, 4); R(a_[0], a_[1], a_[0] + 1, a_[1] + 1, '#ffd27a'); seg(at(.45, 3.4), at(.45, 6), '#e8e8f0', .5); seg((hx, hy), (hx + .5, hy + 2.5), st['coatd'], .5)
        if tor == 'vest': [R(sx - 5 + q * 4.5, sy + 10.5, sx - 2 + q * 4.5, sy + 12.5, st['coatd']) for q in range(3)]; seg(at(.1, 1), at(.98, .5), st['coatd'], .5); R(sx - 6, sy + 8.5, sx + 8, sy + 9, '#c8b890'); R(sx - 6, sy + 13.5, sx + 8, sy + 14, '#c8b890'); R(sx + 3.5, sy + 4, sx + 6.5, sy + 6.5, '#efe6d2'); R(sx + 4, sy + 4.5, sx + 5, sy + 5.5, '#3a2a20'); seg((hx + 6, hy + 4), (hx + 6, hy + 8), '#9aa3b5', 1)
        if tor == 'robe': [seg(at(.35, v), (hx + v * 1.1, hy + L - 2), st['coatd'], .5) for v in (-4, -1, 4)]; seg(at(.05, 4), at(.9, -2), st['coatl'], .5); R(hx - 7, hy - 3, hx + 8, hy - 2.5, mix(st['lining'], '#ffffff', .4)); seg((hx + 2, hy + 9), (hx + 3 + w1, hy + 13), st['lining'], 1)
        if tor == 'skirt': seg(at(.1, 2), at(.95, 1), '#c8ccdc', .5); [R(at(.3 + q * .2, -5)[0], at(.3 + q * .2, -5)[1], at(.3 + q * .2, -5)[0] + 1, at(.3 + q * .2, -5)[1] + 1, '#e8ecf8') for q in range(3)]; seg(at(.4, 4), at(.4, 6.5), st['coatl'], .5); R(hx - 1, hy - 3, hx + 1, hy - 1, '#ffffff'); R(hx - 10.5, hy + 9, hx + 10.5, hy + 9.5, mix(st['skirt'], '#ffffff', .4)); seg((hx - 5, hy), (hx - 2, hy + 4), '#c8ccdc', .5); seg((hx - 2, hy + 4), (hx + 2, hy), '#c8ccdc', .5)
        if tor == 'armor': seg(at(.55, -6), at(.55, 7), st['coatd'], .5); seg(at(.75, -6), at(.75, 7), st['coatd'], .5); R(sx - .5, sy + 5, sx + 3.5, sy + 5.5, st['coatd']); R(sx - .5, sy + 6, sx + 2, sy + 6.5, st['coatd']); seg(at(.12, -3), at(.5, -3.5), '#ffffff', .5); R(hx + 1, hy - 4, hx + 3, hy - 1, '#8a93b8')
    # head
    seg((sx + 1, sy - 1), (hdx - 0.5, hdy + 4), st['skind'], 4); hd = st['head']
    ell(hdx - 6, hdy - 7, hdx + 6, hdy + 7, st['skin']); poly([(hdx - 6, hdy), (hdx - 5, hdy + 6), (hdx - 2, hdy + 7), (hdx - 4, hdy + 1)], st['skind'])
    if hd in ('hero', 'long', 'hardhat'): poly([(hdx + 4.5, hdy + 1), (hdx + 6.8, hdy + 2.8), (hdx + 4.5, hdy + 3.5)], st['skin']); R(hdx - 0.5, hdy + 4.5, hdx + 3, hdy + 5.5, '#8a4a4a')
    if hd in LOOKH:
        poly([(hdx + 4.5, hdy + 1), (hdx + 6.8, hdy + 2.8), (hdx + 4.5, hdy + 3.5)], st['skin']); R(hdx - 0.5, hdy + 4.5, hdx + 3, hdy + 5.5, '#8a4a4a'); H_, HL_, HD_ = st['hair'], st['hairl'], st['haird']
        def eyes():
            R(hdx - 4.5, hdy - 2, hdx, hdy + 2, STEELD); R(hdx - 3.5, hdy - 1, hdx - 1, hdy + 1, eye); R(hdx - 2.5, hdy - 1, hdx - 1.5, hdy, '#ffffff'); R(hdx - 5.5, hdy - 0.5, hdx - 4.5, hdy + 0.5, STEEL); R(hdx + 1.5, hdy - 1, hdx + 3.5, hdy + 0.5, '#1a1f3a'); R(hdx + 1, hdy - 2.5, hdx + 4, hdy - 2, HD_)
        bk_ = sp * 3 + w1
        if hd == 'bald': eyes()
        elif hd == 'fringe': poly([(hdx - 6, hdy - 2), (hdx - 6.5, hdy - 8), (hdx - 2, hdy - 11), (hdx + 4, hdy - 11), (hdx + 7, hdy - 7), (hdx + 8, hdy + 3), (hdx + 5.5, hdy + 1), (hdx + 4, hdy - 5), (hdx - 2, hdy - 6)], H_); poly([(hdx - 1, hdy - 10.5), (hdx + 4, hdy - 10.5), (hdx + 7, hdy - 4), (hdx + 4, hdy - 6.5)], HL_); R(hdx - 6.5, hdy - 5, hdx - 3, hdy - 2, HD_); eyes()
        elif hd == 'bob': poly([(hdx - 3, hdy - 3), (hdx - 6, hdy - 9), (hdx - 2, hdy - 11.5), (hdx + 4, hdy - 11), (hdx + 7.5, hdy - 7), (hdx + 7, hdy - 4), (hdx - 1, hdy - 5), (hdx - 4, hdy + 1), (hdx - 4, hdy + 7), (hdx - 9 - bk_ * .5, hdy + 7), (hdx - 8.5, hdy - 4)], H_); R(hdx - 7, hdy - 1, hdx - 5, hdy + 7, '#2ad0e8'); R(hdx - 1, hdy - 10.5, hdx + 4, hdy - 8.5, HL_); eyes()
        elif hd == 'locs':
            for k_ in range(6): x_ = hdx - 8 + k_ * 2.6; R(x_, hdy - 8 + abs(k_ - 2.5) * .8, x_ + 1.8, hdy + (5 if k_ < 2 else -3.5) + (k_ % 2), H_); 
            poly([(hdx - 7, hdy - 4), (hdx - 6, hdy - 9), (hdx, hdy - 11), (hdx + 6, hdy - 9), (hdx + 7, hdy - 5)], H_)
            for k_ in range(4): R(hdx - 4 + k_ * 2.6, hdy - 14 + (k_ % 2), hdx - 2.6 + k_ * 2.6, hdy - 10, H_)
            R(hdx - 8, hdy + 2, hdx - 6, hdy + 3.2, '#ffc24a'); R(hdx + 2, hdy - 5, hdx + 3.6, hdy - 4, '#ffc24a'); R(hdx - 2, hdy - 10, hdx + 2, hdy - 9, HL_); eyes()
        elif hd == 'tail': poly([(hdx - 5, hdy - 9), (hdx - 14 - bk_, hdy - 8 + w1), (hdx - 17 - bk_ * 1.5, hdy + 4 + w2 * 2), (hdx - 13 - bk_, hdy + 9 + w2), (hdx - 11, hdy - 2)], H_); d.line([T((hdx - 7, hdy - 8)), T((hdx - 15 - bk_, hdy + 2 + w1))], fill=rgb('#f0f4ff'), width=1); poly([(hdx - 7, hdy + 4), (hdx - 7, hdy - 6), (hdx - 2, hdy - 10.5), (hdx + 5, hdy - 10), (hdx + 7, hdy - 4), (hdx + 2, hdy - 5.5), (hdx - 3, hdy - 4), (hdx - 4.5, hdy + 4)], H_); R(hdx - 7.5, hdy - 9.5, hdx - 4.5, hdy - 7, '#b3203c'); R(hdx, hdy - 9.5, hdx + 4, hdy - 8.5, HL_); eyes()
        elif hd == 'curls':
            for k_, (a_, b_) in enumerate(((-8, -3), (-9, 2), (-7, -8), (-3, -11), (2, -12), (6, -9), (7, -5), (-2, -7), (3, -8))): ell(hdx + a_ - 3, hdy + b_ - 3, hdx + a_ + 3, hdy + b_ + 3, H_ if k_ % 3 else HD_)
            for a_, b_ in ((-3, -12), (3, -12), (-7, -6), (4, -8)): R(hdx + a_ - 1, hdy + b_ - .5, hdx + a_ + 1, hdy + b_ + .5, HL_)
            eyes()
        elif hd == 'hoodup': poly([(hdx - 2, hdy - 4), (hdx + 3, hdy - 5), (hdx + 6, hdy - 1), (hdx + 7, hdy - 6), (hdx + 2, hdy - 8), (hdx - 3, hdy - 7)], H_); eyes(); poly([(hdx - 7, hdy + 10), (hdx - 10 - bk_ * .4, hdy - 1), (hdx - 9, hdy - 9), (hdx - 2, hdy - 14), (hdx + 5, hdy - 12), (hdx + 8.5, hdy - 6), (hdx + 5, hdy - 8), (hdx, hdy - 8), (hdx - 5, hdy - 3), (hdx - 4.5, hdy + 6), (hdx - 2, hdy + 10)], st['coat']); d.line([T((hdx + 8, hdy - 6)), T((hdx + 4, hdy - 8.5)), T((hdx, hdy - 8.5)), T((hdx - 5, hdy - 3)), T((hdx - 4.5, hdy + 6))], fill=rgb(st['lining']), width=1); R(hdx - 6, hdy - 11, hdx, hdy - 9.5, st['coatl']); R(hdx - 2, hdy + 7, hdx + 4, hdy + 9.5, '#2a3042'); R(hdx + 1, hdy + 7.5, hdx + 2.5, hdy + 9, eye)
        elif hd == 'pomp': poly([(hdx - 6, hdy - 2), (hdx - 8, hdy - 9), (hdx - 4, hdy - 15), (hdx + 4, hdy - 17), (hdx + 9, hdy - 14), (hdx + 9, hdy - 9), (hdx + 5, hdy - 6), (hdx - 3, hdy - 6)], H_); poly([(hdx - 2, hdy - 14), (hdx + 4, hdy - 16), (hdx + 8, hdy - 13), (hdx + 2, hdy - 12)], HL_); R(hdx - 6.5, hdy - 4, hdx - 4, hdy + 2, HD_); eyes(); R(hdx - 4, hdy - 6.5, hdx + 7, hdy - 4, '#e8901a'); R(hdx + 1, hdy - 6.5, hdx + 2, hdy - 4, '#2a1408')
        elif hd == 'braid': poly([(hdx - 3, hdy - 4), (hdx - 7, hdy - 6), (hdx - 4, hdy - 11), (hdx + 3, hdy - 11), (hdx + 7, hdy - 7), (hdx + 6, hdy - 4), (hdx + 2, hdy - 7)], H_); poly([(hdx - 7, hdy - 6), (hdx - 3, hdy - 5), (hdx - 5, hdy + 4), (hdx - 8, hdy + 6)], H_); R(hdx - 1, hdy - 10.5, hdx + 3, hdy - 9, HL_); [ell(hdx - 9.5 - k_ * .8 - bk_ * k_ * .28, hdy + 4 + k_ * 3.6, hdx - 5 - k_ * .8 - bk_ * k_ * .28, hdy + 8.5 + k_ * 3.6, H_ if k_ % 2 else HL_) for k_ in range(5)]; R(hdx - 9, hdy + 3, hdx - 5, hdy + 5, '#b3203c'); eyes()
    if hd == 'hero':
        poly([(hdx - 7, hdy + 1), (hdx - 7, hdy - 4), (hdx - 4, hdy - 8), (hdx - 6, hdy - 2), (hdx - 5, hdy + 2)], st['haird'])
        poly([(hdx - 6, hdy - 4), (hdx - 7, hdy - 9), (hdx - 2, hdy - 12), (hdx + 4, hdy - 11.5), (hdx + 7, hdy - 8), (hdx + 6, hdy - 4), (hdx + 2.5, hdy - 6.5), (hdx - 2, hdy - 6), (hdx - 4, hdy - 3)], st['hair'])
        poly([(hdx - 1, hdy - 11), (hdx + 4, hdy - 11), (hdx + 6.5, hdy - 8), (hdx + 3, hdy - 8.5)], st['hairl']); poly([(hdx - 6, hdy - 6), (hdx - 9.5 - sp * 2, hdy - 9), (hdx - 4, hdy - 9)], st['hair'])
        R(hdx - 4.5, hdy - 2, hdx, hdy + 2, STEELD); R(hdx - 3.5, hdy - 1, hdx - 1, hdy + 1, eye); R(hdx - 2.5, hdy - 1, hdx - 1.5, hdy, '#ffffff'); R(hdx - 5.5, hdy - 0.5, hdx - 4.5, hdy + 0.5, STEEL)
        R(hdx + 1.5, hdy - 1, hdx + 3.5, hdy + 0.5, '#1a1f3a'); R(hdx + 1, hdy - 2.5, hdx + 4, hdy - 2, st['haird'])
    elif hd == 'long':
        poly([(hdx - 7, hdy + 2), (hdx - 7, hdy - 6), (hdx - 2, hdy - 10), (hdx + 5, hdy - 9), (hdx + 7, hdy - 4), (hdx + 3, hdy - 5), (hdx - 1, hdy - 3), (hdx - 4, hdy + 3)], st['hair']); poly([(hdx, hdy - 9), (hdx + 5, hdy - 9), (hdx + 6.5, hdy - 5), (hdx + 3, hdy - 6)], st['hairl'])
        R(hdx - 3, hdy - 1, hdx - 1, hdy + 0.5, '#14162a'); R(hdx + 2, hdy - 1, hdx + 4, hdy + 0.5, '#14162a'); R(hdx, hdy + 4.5, hdx + 3, hdy + 5.5, '#e0193f'); R(hdx - 6.5, hdy + 2, hdx - 5.5, hdy + 6, '#ffd27a')
    elif hd == 'hardhat':
        d.pieslice([*T((hdx - 7.5, hdy - 11)), *T((hdx + 7.5, hdy + 3))], 180, 360, fill=rgb(st['hair'])); R(hdx - 8, hdy - 4.5, hdx + 9.5, hdy - 3, st['haird']); R(hdx - 1, hdy - 11, hdx + 1, hdy - 4, st['hairl'])
        R(hdx - 5, hdy - 2, hdx + 6, hdy + 1.5, '#14172a'); R(hdx - 4, hdy - 1.5, hdx, hdy + 1, eye); R(hdx + 1, hdy - 1.5, hdx + 5, hdy + 1, eye)
        for i in range(4): R(hdx - 3 + i * 2, hdy + 5.5, hdx - 2 + i * 2, hdy + 6.5, st['skind'])
    elif hd == 'hood':
        ell(hdx - 7.5, hdy - 9, hdx + 7, hdy + 8, st['coat']); poly([(hdx - 7, hdy), (hdx - 9, hdy + 12), (hdx + 4, hdy + 9), (hdx + 6, hdy + 2)], st['coat']); poly([(hdx - 2, hdy - 8), (hdx + 5, hdy - 6), (hdx + 6.5, hdy), (hdx + 3, hdy - 3)], st['coatl'])
        ell(hdx - 4, hdy - 4, hdx + 6, hdy + 6, '#0a0c16'); R(hdx - 3, hdy - 1, hdx, hdy + 0.5, eye); R(hdx + 2, hdy - 1, hdx + 5, hdy + 0.5, eye); R(hdx - 3, hdy + 3, hdx + 5, hdy + 6, st['coatd'])
    elif hd == 'helmet':
        ell(hdx - 7.5, hdy - 9, hdx + 7.5, hdy + 8, st['coatl']); d.pieslice([*T((hdx - 7.5, hdy - 9)), *T((hdx + 7.5, hdy + 6))], 180, 360, fill=rgb(st['coat'])); R(hdx - 1, hdy - 9, hdx + 1, hdy - 3, '#ffffff')
        R(hdx - 5, hdy - 2.5, hdx + 7.5, hdy + 1.5, '#0b1024'); R(hdx - 4, hdy - 1.5, hdx + 7, hdy + 0.5, eye); R(hdx - 2, hdy + 3, hdx + 6, hdy + 7, st['coatd']); R(hdx - 8, hdy - 12, hdx - 7, hdy - 4, st['coatd'])
        for i in range(3): R(hdx + i * 2, hdy + 4, hdx + 1 + i * 2, hdy + 6, '#0b1024')
    elif hd == 'chrome':
        d.pieslice([*T((hdx - 6, hdy - 8)), *T((hdx + 6, hdy + 6))], 180, 360, fill=rgb('#eef4ff')); R(hdx - 6, hdy + 1, hdx - 2, hdy + 6, STEELD); R(hdx - 1, hdy - 8, hdx, hdy - 1, STEELD); R(hdx - 6, hdy - 3, hdx + 6, hdy - 2.5, STEELD)
        R(hdx - 4, hdy - 1.5, hdx - 1, hdy + 0.5, eye); R(hdx + 1.5, hdy - 1.5, hdx + 4.5, hdy + 0.5, eye); R(hdx - 1, hdy + 4, hdx + 4, hdy + 5, '#3a4a5e')
        for i in range(3): R(hdx - 1 + i * 2, hdy + 5, hdx + i * 2, hdy + 7, STEELD)
    if s >= 2:
        SK, SKD = st['skin'], st['skind']
        if hd in LOOKH or hd in ('hero', 'long', 'hardhat'):
            R(hdx - .5, hdy + 4.5, hdx + 3, hdy + 5, '#6a3238'); R(hdx + .5, hdy + 5, hdx + 2.5, hdy + 5.5, '#b86a66'); R(hdx + 4.5, hdy + 3, hdx + 5.5, hdy + 3.5, SKD); seg((hdx - 3.5, hdy + 4), (hdx - 1.5, hdy + 6.3), SKD, .5); R(hdx + 1, hdy + 6.5, hdx + 3.5, hdy + 7, SKD)
            if hd not in ('long', 'hardhat'): R(hdx + 1.5, hdy - .5, hdx + 2, hdy + .5, '#ffffff'); R(hdx - 3.5, hdy - 1.5, hdx - 1, hdy - 1, '#a8f4ff'); R(hdx - 4.5, hdy + 1.5, hdx, hdy + 2, '#3a4a5e'); R(hdx - 4, hdy + 2.5, hdx - 2, hdy + 3, STEELD)
            if hd == 'long': R(hdx + 2, hdy - 2, hdx + 4.5, hdy - 1.5, st['haird']); R(hdx - 3, hdy - 2, hdx - .5, hdy - 1.5, st['haird']); R(hdx + 3, hdy - 1, hdx + 3.5, hdy - .5, '#ffffff'); R(hdx + .5, hdy + 4.5, hdx + 1.5, hdy + 5, '#ff8fa8')
        if hd == 'hero': seg((hdx - 5, hdy - 8), (hdx + 2, hdy - 9.5), st['haird'], .5); seg((hdx - 4, hdy - 6.5), (hdx + 3, hdy - 7.8), st['haird'], .5); seg((hdx + 1, hdy - 10.5), (hdx + 5.5, hdy - 9), '#ffffff', .5)
        if hd == 'long': seg((hdx - 8, hdy - 2), (hdx - 11 - sp * 5 + w1 * 2, hdy + 14), st['hairl'], .5); seg((hdx - 6.5, hdy + 1), (hdx - 8 - sp * 4, hdy + 13), st['haird'], .5); seg((hdx - 4, hdy - 8), (hdx + 2, hdy - 7.5), st['haird'], .5)
        if hd == 'hardhat': R(hdx - 6, hdy - 8, hdx - 3, hdy - 7.5, st['hairl']); R(hdx + 2, hdy - 7, hdx + 4, hdy - 5.5, '#1a1c2c'); R(hdx - 4, hdy - 1, hdx - 2.5, hdy - .5, '#ffffff'); R(hdx + 1, hdy - 1, hdx + 2.5, hdy - .5, '#ffffff'); [R(hdx - 3 + q * 1.5, hdy + 6, hdx - 2.5 + q * 1.5, hdy + 7.5, SKD) for q in range(5)]
        if hd == 'hood': seg((hdx - 6, hdy - 4), (hdx - 8, hdy + 8), st['coatd'], .5); seg((hdx - 4, hdy - 7), (hdx - 6.5, hdy + 1), st['coatl'], .5); R(hdx - 2, hdy - .5, hdx - 1, hdy, '#ffffff'); R(hdx + 3, hdy - .5, hdx + 4, hdy, '#ffffff'); [R(hdx - 2 + q * 2, hdy + 3.5, hdx - 1.5 + q * 2, hdy + 5.5, '#0a0c16') for q in range(4)]
        if hd == 'helmet': R(hdx - 3, hdy - 1.5, hdx + 2, hdy - 1, '#fff0c8'); seg((hdx - 6, hdy - 5), (hdx - 3, hdy - 8), '#ffffff', .5); R(hdx - 7, hdy + 2, hdx - 3, hdy + 2.5, st['coatd']); R(hdx - 6, hdy + 4, hdx - 4, hdy + 6, '#ff3b30'); R(hdx + 3, hdy - 7, hdx + 6, hdy - 5, '#ffd27a')
        if hd == 'chrome': seg((hdx - 4, hdy - 5), (hdx + 2, hdy - 7), '#ffffff', 1); R(hdx - 3, hdy - 1, hdx - 2, hdy - .5, '#ffffff'); R(hdx + 2.5, hdy - 1, hdx + 3.5, hdy - .5, '#ffffff'); [R(hdx - 5 + q * 2.5, hdy + 2, hdx - 4.5 + q * 2.5, hdy + 3.5, '#8a9ab0') for q in range(4)]; R(hdx - 5.5, hdy + 4, hdx - 4.5, hdy + 5, HOT)
    # near arm + weapon
    SR = (sx - W + 1.5, sy + 2); e, h = limb(SR[0], SR[1], pose['aF'][0], UA, pose['aF'][1], FA); a = math.radians(pose['aF'][1]); ux, uy = math.sin(a), math.cos(a); wp = st['weapon']; E = lambda k: (h[0] + ux * k, h[1] + uy * k)
    if wp == 'pistol': seg(E(2), E(11), '#e8eef8', 3); seg((E(2)[0], E(2)[1] + 1), (E(6)[0], E(6)[1] + 1), '#8a93b8', 1.5); seg(h, (h[0] + ux * 0.5, h[1] + 4), '#3a4266', 2.5); R(E(10)[0] - 1, E(10)[1] - 3, E(10)[0] + 1, E(10)[1] - 2, HOT)
    if wp == 'rifle': seg(E(-7), E(20), '#cfd6f5', 3); seg(E(-7), (E(-11)[0], E(-11)[1] + 3), '#14224d', 4); seg(E(4), (E(4)[0] - uy * 0, E(4)[1] + 6), '#14224d', 3); seg(E(12), E(20), '#8a93b8', 1.6); R(E(2)[0] - 2, E(2)[1] - 5, E(2)[0] + 4, E(2)[1] - 3, '#ffb000')
    if wp == 'tonic': seg(E(1), E(8), '#ff8fa8', 2.4); seg(E(8), E(11), '#ffffff', 1); seg(E(0), E(1), '#e8eef8', 3.4)
    if wp == 'pipe': seg(E(-3), E(20), '#9aa3b5', 2.6); seg(E(18), E(22), '#d8dcec', 4); seg(E(6), E(8), '#5d6475', 3.4)
    if wp == 'blade': seg(E(-3), E(1), '#3a2a20', 2.6); seg(E(1), E(2), '#ffd27a', 4); seg(E(2), E(24), '#e8fbff', 1.8); seg((E(3)[0], E(3)[1] - 1), (E(22)[0], E(22)[1] - 1), '#ffffff', 0.8)
    if st.get('shield'):   # coat front swung up on the forearm: collar to thigh, head and shins bare
        q = [(sx - 2, sy - 1), (h[0] + 3, h[1] - 4), (h[0] + 6 + w1, h[1] + 9), (h[0] + 3 + w2, h[1] + 24), (hx + 11 + w1, hy + 15), (hx - 2, hy + 9)]
        poly(q, st['coatd']); poly([(a_ - 1.5, b_ + 1.5) for a_, b_ in q[:5]] + [(hx + 1, hy + 7)], st['coat'])
        seg(q[1], q[2], st['coatl'], 1.6); seg(q[2], q[3], st['coatl'], 1.6); seg(q[3], q[4], st['lining'], 1.8)
        for f_ in (.35, .62): seg((sx + (h[0] - sx) * f_, sy + 4), (hx + 2 + 10 * f_, hy + 9), st['coatd'], 1)
    seg(SR, e, st['armd'], 6.5); seg(SR, e, st['arm'], 4.5); seg(e, h, st['armd'], 6); seg(e, h, st['arm'], 4); seg((e[0] + 1, e[1] - 1), (h[0] + 1, h[1] - 1), st['arml'], 1.2); seg(h, h, st['skin'], 4.5)
    if s >= 2:
        ax_, ay_ = e[0] - SR[0], e[1] - SR[1]; seg((SR[0] + ax_ * .25 - 1, SR[1] + ay_ * .25 + 1), (e[0] - 1.2, e[1] + 1), st['armd'], .5); [seg((e[0] - 1 + q, e[1] - 1.5), (e[0] + 1 + q, e[1] + 1), st['armd'], .5) for q in (0, 1.2)]; cx_, cy_ = e[0] + (h[0] - e[0]) * .8, e[1] + (h[1] - e[1]) * .8; seg((cx_ - 1.6, cy_ - 1), (cx_ + 1.6, cy_ + 1), st['armd'], .8)
        [R(h[0] + .5, h[1] - 1.5 + q * 1.2, h[0] + 2, h[1] - 1 + q * 1.2, st['skind']) for q in range(3)]
        if wp == 'pistol': R(E(7)[0], E(7)[1] - 1, E(7)[0] + .5, E(7)[1] + .5, '#5a6280'); seg((E(3)[0], E(3)[1] - 1), (E(9)[0], E(9)[1] - 1), '#ffffff', .5)
        if wp == 'rifle': seg((E(-4)[0], E(-4)[1] - 1), (E(18)[0], E(18)[1] - 1), '#ffffff', .5); [R(E(13 + q * 2)[0], E(13 + q * 2)[1] - .5, E(13 + q * 2)[0] + .5, E(13 + q * 2)[1] + 1, '#3a4266') for q in range(3)]
        if wp == 'pipe': seg((E(-2)[0], E(-2)[1] - .8), (E(17)[0], E(17)[1] - .8), '#e8ecf8', .5); [seg(E(-2 + q * 2), (E(-1.5 + q * 2)[0], E(-1.5 + q * 2)[1]), '#8a3a2a', 2.8) for q in range(2)]
    if tor == 'armor': ell(SR[0] - 4, SR[1] - 4, SR[0] + 5, SR[1] + 4, st['coatl']); R(SR[0] - 2, SR[1] - 1, SR[0] + 3, SR[1], '#ffffff')
    if raw: return im
    al = im.split()[3]; Am = np.asarray(al) > 0
    out = Image.new('RGBA', im.size, rgb('#07081a')); out.putalpha(al.filter(ImageFilter.MaxFilter(3)))
    arr = np.asarray(im, float).copy(); rim = Am & ~np.roll(Am, -1, axis=1); arr[rim, :3] = arr[rim, :3] * 0.4 + np.array([255, 235, 245]) * 0.6
    out.alpha_composite(Image.fromarray(arr.astype(np.uint8), 'RGBA'))
    if hd in ('hero', 'hood', 'chrome', 'helmet', 'hardhat'):
        g = Image.new('RGBA', im.size); gd = ImageDraw.Draw(g); ex, ey = T((hdx - (2 if hd == 'hero' else -1), hdy)); r = 4 * s; gd.ellipse([ex - r, ey - r, ex + r, ey + r], fill=rgb(eye, 64)); out.alpha_composite(g)
    return out

def tumble(pose, rot, t, st, bald):
    # draw at 4x, turn the whole body, set its lowest point on the floor, and come back down without mixing colours
    def turned(s_):
        b = Image.new('RGBA', (960, 960)); b.paste(figure(pose, t, 4, s_, raw=True), (240, 240)); return b
    ref = turned(bald); x0, y0, x1, y1 = ref.getbbox(); c = ((x0 + x1) / 2, (y0 + y1) / 2); rt = lambda im: im.rotate(-rot, Image.NEAREST, center=c)
    r = rt(ref); bx = r.getbbox(); cx_ = (bx[0] + bx[2]) / 2; im = rt(turned(st)); ox, oy = round(cx_ - 58 * 4), round(bx[3] - FLOOR * 4)
    im = im.crop((ox, oy, ox + 480, oy + 480)).resize((120, 120), Image.NEAREST); al = im.split()[3]; Am = np.asarray(al) > 0
    out = Image.new('RGBA', im.size, rgb('#07081a')); out.putalpha(al.filter(ImageFilter.MaxFilter(3))); arr = np.asarray(im, float).copy(); rim = Am & ~np.roll(Am, -1, axis=1)
    arr[rim, :3] = arr[rim, :3] * 0.4 + np.array([255, 235, 245]) * 0.6; out.alpha_composite(Image.fromarray(arr.astype(np.uint8), 'RGBA')); return out
FLOOR = figure(dict(lean=3, dx=0, aF=(25, 75), aB=(-10, 5), lF=(10, 2), lB=(-10, -6)), 0, 1, raw=True).getbbox()[3]

def planted(pose, hipx, t, st, base=38):
    # body with its lowest point on the floor and the hips at a chosen spot; cloth that would sink through the floor is cut off
    big = lambda s_: figure(pose, t, 4, s_, raw=True); pad = Image.new('RGBA', (1200, 960)); pad.paste(big(st), (240, 240)); low = big(dict(st, head='bald', tail=0)).getbbox()[3] + 240
    hx = 240 + (58 + pose['dx']) * 4; ox, oy = round(hx - (base + hipx) * 4), round(low - FLOOR * 4); im = pad.crop((ox, oy, ox + 480, oy + 480)).resize((120, 120), Image.NEAREST)
    arr0 = np.asarray(im).copy(); arr0[int(FLOOR):] = 0; im = Image.fromarray(arr0, 'RGBA'); al = im.split()[3]; Am = np.asarray(al) > 0
    out = Image.new('RGBA', im.size, rgb('#07081a')); out.putalpha(al.filter(ImageFilter.MaxFilter(3))); arr = np.asarray(im, float).copy(); rim = Am & ~np.roll(Am, -1, axis=1)
    arr[rim, :3] = arr[rim, :3] * 0.4 + np.array([255, 235, 245]) * 0.6; out.alpha_composite(Image.fromarray(arr.astype(np.uint8), 'RGBA')); return out
# ---------- poses ----------
def tw(p, q, u):
    u = u * u * (3 - 2 * u); o = {}
    for k in p:
        if isinstance(p[k], tuple): o[k] = tuple(a + (b - a) * u for a, b in zip(p[k], q[k]))
        elif isinstance(p[k], (int, float)): o[k] = p[k] + (q[k] - p[k]) * u
        else: o[k] = p[k]
    return o
def chain(keys, loop=True):
    out = []
    for i, (p, n, ex) in enumerate(keys):
        nxt = keys[(i + 1) % len(keys)] if (loop or i + 1 < len(keys)) else keys[i]; q = nxt[0]; ex = ex or {}; ex2 = nxt[2] or {}
        for f in range(n):
            u = f / n; e = dict(ex)
            for k in ('x', 'dy', 'rot', 'gx'): e[k] = ex.get(k, 0) + (ex2.get(k, 0) - ex.get(k, 0)) * u
            out.append((tw(p, q, u), e))
    return out
IDLE = P(lean=3, aF=(18, 62), aB=(-22, 10), lF=(14, 4), lB=(-12, -8)); I2 = P(lean=5, aF=(22, 68), aB=(-18, 16), lF=(15, 5), lB=(-13, -9))
LOOK = P(lean=-2, aF=(30, 100), aB=(-30, 0), lF=(12, 2), lB=(-14, -10)); CHECK = P(lean=8, aF=(40, 130), aB=(50, 120), lF=(14, 4), lB=(-12, -8))
GUARD = P(lean=8, aF=(40, 130), aB=(60, 150), lF=(20, 4), lB=(-20, -14)); WIND = P(lean=-8, aB=(-50, 40), aF=(40, 120), lF=(18, 0), lB=(-18, -10))
CROSS = P(lean=20, aB=(92, 92), aF=(-50, 20), lF=(38, 8), lB=(-40, -28)); JAB = P(lean=14, aF=(90, 92), aB=(40, 140), lF=(30, 6), lB=(-30, -20))
HOOK = P(lean=12, aB=(60, 150), aF=(100, 40), lF=(34, 10), lB=(-30, -26)); UPW = P(lean=26, aB=(10, 80), aF=(30, 120), lF=(50, -20), lB=(-10, -50)); UPPER = P(lean=-6, aB=(160, 178), aF=(-20, 40), lF=(10, 4), lB=(-24, -10))
KICK = P(lean=-14, lF=(100, 92), lB=(-6, -6), aF=(40, 130), aB=(-40, 20)); LOWK = P(lean=-4, lF=(62, 56), lB=(-8, -14), aF=(40, 130), aB=(50, 140)); HIGHK = P(lean=-26, lF=(128, 122), lB=(-4, 2), aF=(20, 110), aB=(-60, -10))
SWEEP = P(lean=34, lF=(86, 90), lB=(-6, -86), aF=(10, 60), aB=(-30, 20)); CHAMB = P(lean=-6, lF=(96, -10), lB=(-6, -8), aF=(40, 130), aB=(30, 120))
BLOCK = P(lean=-6, aF=(55, 165), aB=(70, 172), lF=(16, 0), lB=(-20, -12)); CROUCH = P(lean=16, aF=(84, 92), aB=(40, 110), lF=(74, -8), lB=(-16, -84))
ANT = P(lean=24, aF=(-30, 10), aB=(-40, 0), lF=(60, -30), lB=(30, -70)); LAUNCH = P(lean=10, aF=(150, 170), aB=(140, 160), lF=(20, 10), lB=(-30, -20)); TUCK = P(lean=14, aF=(80, 120), aB=(70, 110), lF=(80, -10), lB=(50, -60))
FALL = P(lean=2, aF=(120, 150), aB=(-110, -140), lF=(30, 0), lB=(-20, -40)); LAND = P(lean=30, aF=(30, 90), aB=(-20, 40), lF=(70, -30), lB=(20, -80)); STRETCH = P(lean=40, aF=(100, 100), aB=(-70, -60), lF=(70, 50), lB=(-60, -70))
BACK = P(lean=-26, aF=(60, 120), aB=(-30, 30), lF=(40, 20), lB=(-30, -40)); SLIDE = P(lean=-52, aF=(-20, 20), aB=(-60, -40), lF=(82, 84), lB=(60, 20)); DUCK = P(lean=40, aF=(40, 120), aB=(50, 130), lF=(80, -30), lB=(10, -88))
AIM = P(lean=2, aF=(88, 90), aB=(20, 60), lF=(20, 4), lB=(-20, -12)); REC = P(lean=-6, aF=(112, 118), aB=(10, 50), lF=(22, 4), lB=(-22, -14)); RELOAD = P(lean=10, aF=(40, 120), aB=(36, 112), lF=(16, 4), lB=(-14, -8)); CREC = P(lean=10, aF=(100, 106), aB=(40, 110), lF=(74, -8), lB=(-16, -84))
BELT = P(lean=6, aF=(10, 40), aB=(-10, 80), lF=(14, 4), lB=(-12, -8)); NECK = P(lean=10, aF=(205, 50), aB=(-16, 20), lF=(14, 4), lB=(-12, -8)); NECKUP = P(lean=6, aF=(170, 110), aB=(-16, 20), lF=(14, 4), lB=(-12, -8)); WINCE = P(lean=22, dx=-2, aF=(207, 54), aB=(40, 120), lF=(34, -16), lB=(-4, -46))
SHOULD = P(lean=-2, aF=(62, 152), aB=(-8, 24), lF=(14, 4), lB=(-12, -8)); SHUP = P(lean=0, aF=(70, 120), aB=(-8, 24), lF=(14, 4), lB=(-12, -8)); SHWINCE = P(lean=-10, dx=-1, aF=(62, 154), aB=(-30, 50), lF=(20, -6), lB=(-14, -24)); EXHALE = P(lean=10, aF=(14, 40), aB=(-20, 6), lF=(16, 2), lB=(-12, -12))
TEMPLE = P(lean=0, aF=(18, 62), aB=(150, 215), lF=(16, 4), lB=(-14, -8)); JACK = P(lean=-6, aF=(30, 80), aB=(170, 240), lF=(14, 4), lB=(-12, -8)); HITP = P(lean=-28, aF=(-40, -10), aB=(-70, -40), lF=(26, 0), lB=(-30, -20))
DOWN = P(lean=-70, aF=(-60, -80), aB=(-80, -100), lF=(80, 70), lB=(60, 80)); KNEEL = P(lean=20, aF=(20, 60), aB=(0, 30), lF=(80, -10), lB=(-10, -86)); SWING = P(lean=16, aF=(120, 100), aB=(-30, 10), lF=(28, 4), lB=(-28, -18)); RAISE = P(lean=-10, aF=(170, 190), aB=(-20, 20), lF=(16, 2), lB=(-18, -10))
_TH, _SH = 17.0, 18.0
def _ik(fx, fy):
    d = math.hypot(fx, fy); m = _TH + _SH - 0.2
    if d > m: fx, fy, d = fx * m / d, fy * m / d, m
    d = max(d, 3.0); base = math.atan2(fx, fy); a1 = base + math.acos(max(-1, min(1, (_TH ** 2 + d * d - _SH ** 2) / (2 * _TH * d))))
    kx, ky = _TH * math.sin(a1), _TH * math.cos(a1); return (math.degrees(a1), math.degrees(math.atan2(fx - kx, fy - ky)))
def _foot(ph, S, duty, lift, kick, H):
    ph %= 1.0
    if ph < duty: return (S / 2 - S * ph / duty, H)                       # planted: slides back under the hip at ground speed
    u = (ph - duty) / (1 - duty); e = (1 - math.cos(math.pi * u)) / 2       # swing: eases forward, heel kicks up early, then reaches
    return (-S / 2 + S * e + 1.5 * math.sin(math.pi * u), H - lift * math.sin(math.pi * u) ** 0.8 - kick * math.sin(math.pi * min(1.0, u * 1.7)) * (1 - u))
def GAIT(t, S, duty, H0, lift, kick, bob, lean, swing, bend, arms=True):
    ph = (t / (2 * math.pi)) % 1.0; H = H0 - bob * math.cos(4 * math.pi * (ph - duty / 2)); f = math.cos(2 * math.pi * (ph - duty * 0.25))
    p = P(lean=lean + 1.5 * math.sin(4 * math.pi * ph), lF=_ik(*_foot(ph, S, duty, lift, kick, H)), lB=_ik(*_foot(ph + 0.5, S, duty, lift, kick, H)), aF=(-swing * f + 6, -swing * f + 6 + bend + 10 * max(0, -f)), aB=(swing * f + 6, swing * f + 6 + bend + 10 * max(0, f)))
    if not arms: p['aF'] = (86 + 2 * math.sin(4 * math.pi * ph), 90 + 2 * math.sin(4 * math.pi * ph)); p['aB'] = (30, 80)
    return p
def RUN(t, amp=50, lean=17, arms=True):
    if amp >= 40: return GAIT(t, 32, 0.38, 32.0, 9, 8, 1.3, min(lean, 14), 42, 78, arms)
    return GAIT(t, 28, 0.60, 33.0, 4.5, 2.5, 0.8, min(lean, 5), 20, 22, arms)
WALK = lambda t: RUN(t, 26, 6)
def SNEAK(t):
    p = GAIT(t, 36, 0.62, 23.0, 5, 2, 0.8, 24, 6, 60); s = math.sin(t); p['aF'] = (50 + 6 * s, 112); p['aB'] = (30 - 8 * s, 100); return p
# an ordinary walk. The foot lands on its heel, rolls flat and leaves from the toe; the hip rises over the standing leg;
# the near arm swings a little late, the far hand stays in its pocket. Every part is a smooth function of ph, so any number of frames will do
ST_S, ST_D = 36.0, .61
_sm = lambda u: (lambda v: v * v * v * (v * (6 * v - 15) + 10))(max(0.0, min(1.0, u)))
def _tread(ph, S=ST_S, D=ST_D):
    ph %= 1.0; off = .40; hl, tl, sl = 3.0, 6.0, 2.5      # heel and toe as seen from the ankle, and how far the sole is below it
    flat = lambda q: S / 2 - S * q / D
    def heel(p_): r = math.radians(-p_); return hl * math.cos(r) - sl * math.sin(r) - hl, -(hl * math.sin(r) + sl * math.cos(r) - sl)
    def toe(p_): r = math.radians(p_); return tl - (tl * math.cos(r) - sl * math.sin(r)), -(tl * math.sin(r) + sl * math.cos(r) - sl)
    if ph < .12: p_ = -19 * (1 - _sm(ph / .12)); dx, dy = heel(p_); return flat(ph) + dx, dy, p_
    if ph < off: return flat(ph), 0.0, 0.0
    if ph < D: p_ = 42 * ((ph - off) / (D - off)) ** 1.8; dx, dy = toe(p_); return flat(ph) + dx, dy, p_
    u = (ph - D) / (1 - D); x0, y0 = toe(42); x0 += flat(D); x1, y1 = heel(-19); x1 += S / 2; v0 = (1 - D) * (-S / D) * .35; h = u * u * (3 - 2 * u)
    x = x0 + (x1 - x0) * h + v0 * u * (1 - u) ** 2; y = y0 + (y1 - y0) * _sm(u * 1.15) - 2.6 * math.sin(math.pi * u) ** 2; return x, y, 42 + (-19 - 42) * _sm(u * 1.02) + 10 * math.sin(math.pi * min(1, u * 2.4)) * (u < .4167)
def STROLL(ph, arms=None):
    w = 2 * math.pi; H = 31.9 + 1.05 * math.cos(2 * w * (ph - ST_D / 2)); fx, fy, pf = _tread(ph); bx, by, pb = _tread(ph + .5); sw = math.cos(w * (ph - .05)); lag = math.cos(w * (ph - .11)); up = -17 * sw + 2
    p = P(lean=2.2 + .7 * math.sin(2 * w * (ph - .1)), lF=_ik(fx, H + fy), lB=_ik(bx, H + by), aF=(up, up + 17 - 9 * lag), aB=(-24 + 2 * sw, -2 + 2 * lag)); p.update(H=H, pF=pf, pB=pb, sp=.36 + .07 * math.cos(2 * w * (ph - .3)), t=2 * w * (ph % 1), curl=-1.5 + 1.2 * math.cos(2 * w * (ph - .36)))
    if arms: p.update(aF=(arms['aF'][0] + .8 * math.sin(2 * w * ph), arms['aF'][1] + .8 * math.sin(2 * w * ph)), aB=arms['aB'])
    return p
cyc = lambda fn, n: [(fn(i / n * 2 * math.pi), {}) for i in range(n)]

CW, CH, GY = 160, 120, 108
def fx_draw(d, fx, x, i):
    if fx == 'flash': spark(d, x + 52, GY - 62, 8); d.line([(x + 58, GY - 62), (CW, GY - 62)], fill=rgb('#fff3a8'), width=2); d.rectangle([x + 20, GY - 70 - i % 3 * 4, x + 22, GY - 68 - i % 3 * 4], fill=rgb('#ffd27a'))
    if fx == 'cflash': spark(d, x + 56, GY - 50, 8); d.line([(x + 62, GY - 50), (CW, GY - 50)], fill=rgb('#fff3a8'), width=2)
    if fx == 'hit': spark(d, x + 50, GY - 60, 9)
    if fx == 'kick': spark(d, x + 52, GY - 44, 9)
    if fx == 'hi': spark(d, x + 44, GY - 80, 9)
    if fx == 'low': spark(d, x + 46, GY - 14, 8)
    if fx == 'big': rr = 12 + (i % 4) * 7; d.ellipse([x + 50 - rr, GY - 60 - rr, x + 50 + rr, GY - 60 + rr], outline=rgb('#ffb000'), width=2); spark(d, x + 50, GY - 60, rr + 6, '#ffb000')
    if fx == 'charge': rr = 14 - (i % 4) * 3; d.ellipse([x - rr, GY - 66 - rr, x + rr, GY - 66 + rr], outline=rgb('#ffb000'), width=2)
    if fx == 'block': spark(d, x + 34, GY - 80, 7, '#29e6ff'); d.arc([x + 14, GY - 100, x + 54, GY - 40], -60, 60, fill=rgb('#29e6ff'), width=2)
    if fx == 'inject': d.ellipse([x + 4, GY - 92, x + 18, GY - 78], outline=rgb('#ff8fa8'), width=1); [d.rectangle([x + 4 + k * 5, GY - 100 - ((i + k) % 5) * 3, x + 5 + k * 5, GY - 98 - ((i + k) % 5) * 3], fill=rgb('#ff8fa8')) for k in range(3)]
    if fx == 'ouch':
        cx_, cy_ = x - 7, GY - 63
        for k in range(6): a_ = k * 60 + i * 25; d.line([(cx_ + math.cos(math.radians(a_)) * 4, cy_ + math.sin(math.radians(a_)) * 4), (cx_ + math.cos(math.radians(a_)) * (9 + (k + i) % 3 * 3), cy_ + math.sin(math.radians(a_)) * (9 + (k + i) % 3 * 3))], fill=rgb('#ff3b30'), width=1)
        d.line([(x + 14, GY - 104), (x + 18, GY - 100), (x + 15, GY - 98), (x + 20, GY - 93)], fill=rgb('#ffffff'), width=1)
    if fx == 'ouch2':
        cx_, cy_ = x + 9, GY - 76
        for k in range(6): a_ = k * 60 + i * 25; d.line([(cx_ + math.cos(math.radians(a_)) * 4, cy_ + math.sin(math.radians(a_)) * 4), (cx_ + math.cos(math.radians(a_)) * (8 + (k + i) % 3 * 3), cy_ + math.sin(math.radians(a_)) * (8 + (k + i) % 3 * 3))], fill=rgb('#ff3b30'), width=1)
    if fx == 'glow': rr = 10 + (i % 5) * 5; d.ellipse([x - rr, GY - 60 - rr, x + rr, GY - 60 + rr], outline=rgb('#ff8fa8'), width=1)
    if fx == 'xray': rr = 6 + (i % 6) * 9; d.ellipse([x + 4 - rr, GY - 88 - rr, x + 4 + rr, GY - 88 + rr], outline=rgb('#ff2e88'), width=1)
    if fx == 'photo': d.rectangle([x + 30, GY - 100, x + 70, GY - 70], outline=rgb('#ffffff'), width=1); d.line([(x + 8, GY - 88), (x + 30, GY - 86)], fill=rgb('#29e6ff'))
    if fx == 'dust': [d.rectangle([x - 20 - k * 7, GY - 4 - k, x - 17 - k * 7, GY - 2 - k], fill=rgb('#8a93b8')) for k in range(4)]
    if fx == 'cable': d.line([(x - 8, GY - 84), (x - 26, GY - 70), (x - 34, GY - 90), (x - 44, GY - 96)], fill=rgb('#39ff7a'), width=1); d.rectangle([x - 50, GY - 104, x - 40, GY - 60], outline=rgb('#39ff7a'))
    if fx == 'mag': d.rectangle([x + 18, GY - 40 + (i % 4) * 6, x + 21, GY - 34 + (i % 4) * 6], fill=rgb('#8a93b8'))

def render(frames, bg, st=HERO, x0=80, blur=True):
    out = []; prev = []
    for i, (pose, ex) in enumerate(frames):
        s = bg.copy(); d = ImageDraw.Draw(s); d.fontmode = '1'; x = x0 + ex.get('x', 0); dy = ex.get('dy', 0)
        d.ellipse([x - 24 + dy * 0.2, GY - 3, x + 28 - dy * 0.2, GY + 3], fill=rgb('#05050c'))
        hf = figure(pose, i * 0.7, 1, st, ex.get('eye')); rot = ex.get('rot', 0)
        if rot: hf = hf.rotate(-rot, center=(58, 72))
        pos = (int(x - 58), int(GY - HB - dy))
        if blur and (ex.get('fx') or ex.get('blur')):
            for g, (pf, pp) in enumerate(reversed(prev[-2:])):
                gh = pf.copy(); gh.putalpha(gh.split()[3].point(lambda a, g=g: a * (0.3 - g * 0.14))); s.alpha_composite(gh, pp)
        s.alpha_composite(hf, pos); prev.append((hf, pos)); fx_draw(d, ex.get('fx'), x, i); out.append(s)
    return out

def anim_sets(comps):
    def bg(k, x):
        c = comps[k].crop((x, G - GY, x + CW, G - GY + CH)); c.alpha_composite(Image.new('RGBA', c.size, (4, 4, 12, 110))); return c
    F = lambda fx, **k: dict(fx=fx, **k); TON = dict(HERO, weapon='tonic')
    A = [('Idle, breathing', chain([(IDLE, 10, None), (I2, 10, None)]), 'north', 20),
         ('Idle, looks back and checks gun', chain([(IDLE, 5, None), (LOOK, 7, None), (IDLE, 4, None), (CHECK, 7, None)]), 'dmz', 60),
         ('Walk', cyc(WALK, 14), 'dmz', 380), ('Run', cyc(RUN, 10), 'port', 300),
         ('Run and gun', [(RUN(i / 10 * 2 * math.pi, 50, 12, False), F('flash') if i in (2, 7) else {}) for i in range(10)], 'central', 300),
         ('Jump', chain([(I2, 3, None), (ANT, 3, None), (LAUNCH, 3, {'dy': 14}), (TUCK, 4, {'dy': 30}), (FALL, 3, {'dy': 18}), (LAND, 3, F('dust')), (I2, 3, None)]), 'bay', 400),
         ('Long jump with flip', chain([(RUN(1.2), 3, {'x': -30}), (ANT, 2, {'x': -22}), (TUCK, 3, {'x': -8, 'dy': 22, 'rot': 0, 'blur': 1}), (TUCK, 4, {'x': 8, 'dy': 34, 'rot': 200, 'blur': 1}), (FALL, 3, {'x': 22, 'dy': 16, 'rot': 360}), (LAND, 3, F('dust', x=30)), (RUN(4), 3, {'x': 30})]), 'port', 40),
         ('Fall and hard landing', chain([(FALL, 4, {'dy': 60}), (FALL, 4, {'dy': 30}), (LAND, 2, F('dust')), (KNEEL, 6, None), (I2, 5, None), (LAUNCH, 3, {'dy': 40})]), 'central', 40),
         ('Sneak', cyc(SNEAK, 12), 'north', 430),
         ('Slide under', chain([(RUN(1.2), 3, {'x': -34}), (SLIDE, 3, {'x': -18, 'blur': 1}), (SLIDE, 5, F('dust', x=10)), (SLIDE, 3, {'x': 26}), (KNEEL, 3, {'x': 30}), (RUN(4), 3, {'x': 34})]), 'bay', 40),
         ('Roll dodge', chain([(GUARD, 3, {'x': 24}), (DUCK, 2, {'x': 18}), (TUCK, 3, {'x': 6, 'rot': -120, 'dy': 4, 'blur': 1}), (TUCK, 3, {'x': -10, 'rot': -260, 'dy': 4, 'blur': 1}), (KNEEL, 3, {'x': -24, 'rot': -360}), (GUARD, 4, {'x': -24})]), 'central', 300),
         ('Back-dodge and duck', chain([(GUARD, 3, None), (BACK, 3, {'x': -12, 'blur': 1}), (BACK, 2, F('dust', x=-26)), (GUARD, 3, {'x': -26}), (DUCK, 4, {'x': -26}), (GUARD, 3, {'x': -12})]), 'port', 300)]
    B = [('Jab, cross, hook', chain([(GUARD, 2, None), (JAB, 2, F('hit')), (GUARD, 1, None), (CROSS, 3, F('hit', x=4)), (GUARD, 1, {'x': 4}), (HOOK, 3, F('hit', x=8)), (GUARD, 3, {'x': 8})]), 'bay', 40),
         ('Uppercut launcher', chain([(GUARD, 3, None), (UPW, 3, None), (UPPER, 2, F('hi', dy=6)), (UPPER, 3, {'dy': 12}), (FALL, 2, {'dy': 6}), (GUARD, 4, None)]), 'north', 200),
         ('Kicks: low, front, high', chain([(GUARD, 2, None), (LOWK, 3, F('low')), (CHAMB, 2, None), (KICK, 3, F('kick')), (CHAMB, 2, None), (HIGHK, 3, F('hi')), (GUARD, 3, None)]), 'dmz', 220),
         ('Leg sweep', chain([(GUARD, 3, None), (DUCK, 2, None), (SWEEP, 3, F('low', rot=0)), (SWEEP, 3, F('dust', rot=0)), (KNEEL, 3, None), (GUARD, 3, None)]), 'port', 40),
         ('Cyber-arm unleash', chain([(GUARD, 2, None), (WIND, 6, F('charge')), (CROSS, 2, F('big', x=10)), (CROSS, 5, F('big', x=14)), (GUARD, 4, {'x': 6})]), 'bay', 440),
         ('Block, parry, counter', chain([(GUARD, 3, None), (BLOCK, 2, F('block', x=-3)), (BLOCK, 3, {'x': -5}), (HOOK, 2, F('hit')), (JAB, 2, F('hit', x=3)), (GUARD, 4, None)]), 'central', 40),
         ('Shoot, standing', chain([(IDLE, 3, None), (AIM, 3, None), (REC, 2, F('flash')), (AIM, 2, None), (REC, 2, F('flash')), (AIM, 2, None), (REC, 2, F('flash')), (AIM, 3, None)]), 'central', 300),
         ('Shoot crouched, reload', chain([(CROUCH, 3, None), (CREC, 2, F('cflash')), (CROUCH, 2, None), (CREC, 2, F('cflash')), (CROUCH, 3, None), (RELOAD, 4, F('mag')), (RELOAD, 3, None), (AIM, 3, None)]), 'port', 560 - 260),
         ('Tonic, back of the neck', chain([(I2, 3, None), (BELT, 3, None), (NECKUP, 3, None), (NECK, 3, None), (WINCE, 2, F('ouch', x=-1)), (WINCE, 2, F('ouch', x=1)), (WINCE, 3, F('ouch', x=-1)), (NECK, 3, None), (EXHALE, 5, F('glow')), (I2, 4, None)]), 'dmz', 220, TON),
         ('Tonic, into the shoulder', chain([(I2, 3, None), (BELT, 3, None), (SHUP, 3, None), (SHOULD, 2, None), (SHWINCE, 2, F('ouch2', x=1)), (SHWINCE, 3, F('ouch2', x=-1)), (SHOULD, 3, None), (EXHALE, 4, F('glow')), (I2, 4, None)]), 'north', 200, TON),
         ('X-ray on, then photo', chain([(I2, 3, None), (TEMPLE, 3, None), (TEMPLE, 7, F('xray', eye='#ff2e88')), (AIM, 3, {'eye': '#ff2e88'}), (AIM, 4, F('photo', eye='#ff2e88')), (I2, 3, None)]), 'port', 40),
         ('Jack in', chain([(IDLE, 4, None), (JACK, 4, None), (JACK, 8, F('cable')), (HITP, 2, F('cable')), (IDLE, 5, None)]), 'bay', 40)]
    for nm, sets in (('a', A), ('b', B)):
        N = 24; clips = [render(c[1], bg(c[2], c[3]), c[4] if len(c) > 4 else HERO) for c in sets]; out = []
        for f in range(N):
            s = Image.new('RGB', (640, 360))
            for i, fr in enumerate(clips): s.paste(fr[int(f / N * len(fr))].convert('RGB'), ((i % 4) * 160, (i // 4) * 120))
            out.append(s.quantize(colors=220, dither=Image.Dither.NONE))
        out[0].save(f'{OUT}/anims_{nm}.gif', save_all=True, append_images=out[1:], duration=75, loop=0)
    return [a[0] for a in A], [b[0] for b in B]

# ================= COMBAT =================
def duo(keys, bg, gst, hx0, gx0, post=None, ms=70, name='x'):
    hero_fr = chain([(k[0], k[2], k[3]) for k in keys]); goon_fr = chain([(k[1], k[2], {'x': (k[3] or {}).get('gx', 0)}) for k in keys]); out = []; prev = []
    for i, ((hp, ex), (gp, gex)) in enumerate(zip(hero_fr, goon_fr)):
        s = bg.copy(); d = ImageDraw.Draw(s); d.fontmode = '1'; hx = hx0 + ex.get('x', 0); gx = gx0 + gex.get('x', 0); dy = ex.get('dy', 0)
        d.ellipse([hx - 26, G - 3, hx + 30, G + 4], fill=rgb('#060410')); d.ellipse([gx - 26, G - 3, gx + 28, G + 4], fill=rgb('#060410'))
        gf = figure(gp, i * 0.6, 1, gst).transpose(Image.FLIP_LEFT_RIGHT); s.alpha_composite(gf, (int(gx - 62), G - HB - int(ex.get('gdy', 0))))
        hf = figure(hp, i * 0.7, 1, HERO); pos = (int(hx - 58), int(G - HB - dy))
        if ex.get('fx') or ex.get('blur'):
            for g, (pf, pp) in enumerate(reversed(prev[-3:])):
                gh = pf.copy(); gh.putalpha(gh.split()[3].point(lambda a, g=g: a * (0.32 - g * 0.1))); s.alpha_composite(gh, pp)
        s.alpha_composite(hf, pos); prev.append((hf, pos))
        if post: post(d, s, i, ex, hx, gx)
        out.append(s)
    fr = [f.convert('RGB').quantize(colors=128, dither=Image.Dither.NONE) for f in out]
    fr[0].save(f'{OUT}/{name}.gif', save_all=True, append_images=fr[1:], duration=ms, loop=0)

def melee3(bg):
    F = lambda fx, **k: dict(fx=fx, **k); GI = P(lean=6, aF=(60, 120), aB=(30, 100), lF=(18, 4), lB=(-18, -12))
    keys = [(GUARD, GI, 3, {'x': 0}), (RUN(1.2), GI, 2, {'x': 8, 'blur': 1}), (JAB, HITP, 2, F('hit', x=22, gx=4, t='1')), (GUARD, GI, 1, {'x': 24, 'gx': 6}), (CROSS, HITP, 2, F('hit', x=30, gx=12, t='2')), (HOOK, HITP, 2, F('hit', x=36, gx=18, t='3')),
            (CHAMB, GI, 2, {'x': 38, 'gx': 22}), (HIGHK, HITP, 3, F('hi', x=40, gx=30, t='4')), (UPW, GI, 2, {'x': 48, 'gx': 34}), (UPPER, FALL, 2, F('hi', x=54, dy=8, gx=40, gdy=16, t='LAUNCH')), (UPPER, FALL, 3, {'x': 56, 'dy': 14, 'gx': 46, 'gdy': 30}),
            (WIND, FALL, 3, F('charge', x=56, gx=50, gdy=22)), (CROSS, HITP, 2, F('big', x=70, gx=74, gdy=14, t='UNLEASH x1.5')), (CROSS, DOWN, 4, F('big', x=74, gx=110, gdy=4, t='UNLEASH x1.5')), (GUARD, DOWN, 4, {'x': 66, 'gx': 118}),
            (GUARD, KNEEL, 4, {'x': 50, 'gx': 112}), (GUARD, GI, 3, {'x': 30, 'gx': 80}), (GUARD, RAISE, 3, {'x': 14, 'gx': 40}), (BLOCK, SWING, 2, F('block', x=6, gx=14, t='PARRY')), (BLOCK, SWING, 2, {'x': 2, 'gx': 10}), (BACK, GI, 3, {'x': -10, 'gx': 6, 'blur': 1}), (GUARD, GI, 3, {'x': 0, 'gx': 0})]
    def post(d, s, i, ex, hx, gx):
        fx, t = ex.get('fx'), ex.get('t'); ix, iy = (hx + gx) / 2 + 6, G - 64
        if fx == 'hit': spark(d, ix, iy, 13)
        if fx == 'hi': spark(d, ix, iy - 22, 14)
        if fx == 'charge': rr = 18 - (i % 3) * 5; d.ellipse([hx - rr, G - 70 - rr, hx + rr, G - 70 + rr], outline=rgb('#ffb000'), width=2)
        if fx == 'big': rr = 18 + (i % 4) * 9; d.ellipse([ix - rr, iy - rr, ix + rr, iy + rr], outline=rgb('#ffb000'), width=3); d.ellipse([ix - rr // 2, iy - rr // 2, ix + rr // 2, iy + rr // 2], outline=rgb('#ffffff'), width=2); spark(d, ix, iy, rr + 12, '#ffb000')
        if fx == 'block': spark(d, hx + 34, G - 88, 9, '#29e6ff'); d.arc([hx + 10, G - 116, hx + 58, G - 52], -60, 60, fill=rgb('#29e6ff'), width=2)
        if t: label(d, ix - 10, G - 150, ('COMBO ' + t) if len(t) == 1 else t, '#ffd27a' if len(t) > 1 else '#ffb000')
    duo(keys, bg, GOON['skirt'], 230, 300, post, 70, 'melee3')

def cyret(d, x, y0, y1, hw, pct, t, lines, col='#ff2e88'):
    cy = (y0 + y1) / 2; r = max(hw, (y1 - y0) / 2) + 6 + (100 - pct) * 0.14
    for k in range(6):
        a0 = t * 40 + k * 60; d.arc([x - r, cy - r, x + r, cy + r], a0, a0 + 38, fill=rgb(col), width=2)
    for k in range(3):
        a0 = -t * 60 + k * 120; d.arc([x - r - 5, cy - r - 5, x + r + 5, cy + r + 5], a0, a0 + 24, fill=rgb('#29e6ff'), width=1)
    for (ax, ay) in ((1, 0), (-1, 0), (0, 1), (0, -1)): d.line([(x + ax * (r - 7), cy + ay * (r - 7)), (x + ax * (r - 2), cy + ay * (r - 2))], fill=rgb('#ffffff'), width=1)
    d.polygon([(x, cy - 3), (x + 3, cy), (x, cy + 3), (x - 3, cy)], outline=rgb('#ffffff'))
    k = 4
    for (cx, cyy, sx_, sy_) in ((x - hw - 2, y0, 1, 1), (x + hw + 2, y0, -1, 1), (x - hw - 2, y1, 1, -1), (x + hw + 2, y1, -1, -1)): d.line([(cx + sx_ * k, cyy), (cx, cyy), (cx, cyy + sy_ * k)], fill=rgb('#29e6ff'), width=1)
    tx, ty = x + r + 14, cy - r - 18; d.line([(x + r * 0.7, cy - r * 0.7), (tx - 2, ty + 8), (tx + 70, ty + 8)], fill=rgb(col), width=1)
    for j, ln in enumerate(lines): label(d, tx + 2, ty - 10 + j * 10 + (10 if j else 0), ln, '#ffffff' if j == 0 else '#ff9ac8', FONT_S)

def gun3(bg):
    F = lambda fx, **k: dict(fx=fx, **k); GA = dict(AIM); AREA = {'BODY': (G - 84, G - 48, 12), 'LEGS': (G - 44, G - 4, 11), 'HEAD': (G - 104, G - 88, 7)}
    plan = [(CROUCH, AIM, 4, {'ti': 0, 'ar': 'BODY', 'p': 62}), (CROUCH, AIM, 4, {'ti': 0, 'ar': 'BODY', 'p': 78}), (CROUCH, AIM, 3, {'ti': 0, 'ar': 'BODY', 'p': 88}), (CREC, HITP, 2, F('fire', ti=0, ar='BODY', p=88, hit=1)), (CROUCH, HITP, 3, {'ti': 0, 'ar': 'BODY', 'p': 70}),
            (CROUCH, REC, 2, F('efire', ti=0, ar='HEAD', p=31)), (DUCK, AIM, 3, {'ti': 0, 'ar': 'HEAD', 'p': 31, 'duck': 1}), (CROUCH, AIM, 3, {'ti': 0, 'ar': 'HEAD', 'p': 44}), (CREC, AIM, 2, F('fire', ti=0, ar='HEAD', p=44, hit=0)),
            (CROUCH, AIM, 3, {'ti': 1, 'ar': 'BODY', 'p': 55}), (CROUCH, AIM, 3, {'ti': 1, 'ar': 'BODY', 'p': 72}), (CREC, AIM, 2, F('fire', ti=1, ar='BODY', p=72, hit=1)), (CROUCH, AIM, 3, {'ti': 1, 'ar': 'LEGS', 'p': 52}), (RELOAD, AIM, 4, {'ti': 0, 'ar': 'BODY', 'p': 50})]
    HXp, T1, T2 = 150, 440, 570; flat = []
    for (hp, gp, n, ex) in plan:
        for f in range(n): flat.append((hp, gp, ex, f))
    out = []; cop = GOON['cop']
    for i, (hp, gp, ex, f) in enumerate(flat):
        s = bg.copy(); d = ImageDraw.Draw(s); d.fontmode = '1'; ti = ex['ti']; tx = (T1, T2)[ti]
        for j, x in enumerate((T1, T2)):
            d.ellipse([x - 26, G - 3, x + 28, G + 4], fill=rgb('#030612')); pose = gp if j == ti or gp is AIM else AIM
            if j == 1 and ex.get('hit') and ti == 1: pose = HITP
            s.alpha_composite(figure(pose if j == ti else AIM, i * 0.5, 1, cop).transpose(Image.FLIP_LEFT_RIGHT), (x - 62, G - HB))
        d.ellipse([HXp - 28, G - 3, HXp + 32, G + 4], fill=rgb('#030612')); s.alpha_composite(figure(hp, i * 0.5, 1, HERO), (HXp - 58, G - HB))
        y0, y1, hw = AREA[ex['ar']]; ey = G - 58
        for xx in range(HXp + 18, tx - 30, 9): d.line([(xx, ey + (y0 + y1 - 2 * ey) / 2 * (xx - HXp) / (tx - HXp)), (xx + 4, ey + (y0 + y1 - 2 * ey) / 2 * (xx + 4 - HXp) / (tx - HXp))], fill=rgb('#29e6ff', 255))
        cyret(d, tx, y0, y1, hw, ex['p'], i, [f'TGT-0{ti + 1} TROOPER', f'{ex["ar"]} {ex["p"]}%', f'RNG {14 + ti * 6}M'])
        ot = (T2, T1)[ti]; d.polygon([(ot, G - 118), (ot + 4, G - 114), (ot, G - 110), (ot - 4, G - 114)], outline=rgb('#29e6ff')); label(d, ot + 8, G - 120, 'RB', '#9ff3ff', FONT_S)
        fx = ex.get('fx'); my = G - 50
        if fx == 'fire':
            spark(d, HXp + 56, my, 10); ty = (y0 + y1) / 2 if ex['hit'] else y0 - 16; d.line([(HXp + 64, my), (tx - 8, ty)], fill=rgb('#fff3a8'), width=2)
            if ex['hit']: spark(d, tx - 4, ty, 12, '#ff8fc0'); label(d, tx - 8, y0 - 40, 'HIT', '#ffffff')
            else: label(d, tx - 12, y0 - 40, 'MISS', '#b9c2e6')
        if fx == 'efire': spark(d, T1 - 64, G - 74, 9, '#8fc0ff'); d.line([(T1 - 72, G - 74), (HXp + 40, G - 78)], fill=rgb('#cfe0ff'), width=2)
        if ex.get('duck'): d.line([(HXp + 100, G - 78), (HXp - 90, G - 82)], fill=rgb('#cfe0ff'), width=2); label(d, HXp - 14, G - 104, 'DUCKED', '#29e6ff')
        out.append(s)
    fr = [x.convert('RGB').quantize(colors=128, dither=Image.Dither.NONE) for x in out]
    fr[0].save(f'{OUT}/gun3.gif', save_all=True, append_images=fr[1:], duration=85, loop=0)

def goon_gif():
    ks = ['dock', 'ninja', 'skirt', 'cop', 'heavy']; GI = P(lean=6, aF=(60, 120), aB=(30, 100), lF=(18, 4), lB=(-18, -12)); out = []
    seqs = {k: chain([(GI, 6, None), (P(lean=8, aF=(66, 126), aB=(34, 104), lF=(20, 6), lB=(-18, -12)), 6, None), (RAISE if GOON[k]['weapon'] in ('pipe', 'blade') else AIM, 4, None), (SWING if GOON[k]['weapon'] in ('pipe', 'blade') else REC, 3, None), (GI, 5, None)]) for k in ks}
    for f in range(24):
        s = Image.new('RGB', (600, 120), (16, 19, 42))
        for i, k in enumerate(ks):
            fg = figure(seqs[k][f][0], f * 0.6, 1, GOON[k]).transpose(Image.FLIP_LEFT_RIGHT); s.paste(fg, (i * 120, 4), fg)
        out.append(s.quantize(colors=96, dither=Image.Dither.NONE))
    out[0].save(f'{OUT}/goons.gif', save_all=True, append_images=out[1:], duration=85, loop=0)

# ================= ENVIRONMENT DETAIL =================
def top_at(L, x, ymax=299):
    a = np.asarray(L.img)[:, x % L.w, 3]; nz = np.nonzero(a[:ymax])[0]; return int(nz[0]) if len(nz) else ymax
def city_detail(L, r, cols, dark='#0a0a16', n=1.0):
    for _ in range(int(26 * n)):                                   # rooftop kit
        x = r.randrange(10, L.w - 30); y = top_at(L, x + 5)
        if y > 280 or y < 30: continue
        k = r.random()
        if k < 0.22: L.rect(x + 2, y - 4, x + 4, y, dark); L.rect(x + 8, y - 4, x + 10, y, dark); L.rect(x, y - 14, x + 12, y - 4, mix(dark, '#6a5a4a', 0.5)); L.poly([(x - 1, y - 14), (x + 13, y - 14), (x + 6, y - 19)], dark)
        elif k < 0.4: L.d.pieslice([x, y - 12, x + 12, y], 200, 380, fill=rgb('#9aa0b8')); L.line([(x + 6, y - 5), (x + 2, y - 13)], dark, 1)
        elif k < 0.62:
            w, h = r.randint(26, 44), r.randint(14, 22); c = r.choice(cols); L.rect(x + 3, y - 6, x + 5, y, dark); L.rect(x + w - 6, y - 6, x + w - 4, y, dark); L.rect(x, y - 6 - h, x + w, y - 6, dark); L.rect(x + 1, y - 5 - h, x + w - 1, y - 7, mix(c, '#000000', 0.55), True)
            for j in range(3): L.rect(x + 4, y - h - 2 + j * 5, x + 4 + r.randint(8, w - 10), y - h + j * 5, c, True)
        elif k < 0.8:
            for j in range(r.randint(2, 4)): L.rect(x + j * 5, y - r.randint(8, 22), x + j * 5 + 1, y, dark)
            L.rect(x, y - 3, x + 16, y - 2, dark)
        else: L.rect(x, y - 7, x + 14, y, '#4a5068'); L.rect(x + 2, y - 5, x + 12, y - 2, dark); L.rect(x + 16, y - 5, x + 26, y, '#4a5068')
    for _ in range(int(16 * n)):                                   # sagging cables
        x0 = r.randrange(L.w); x1 = x0 + r.randint(40, 120); y0 = r.randint(150, 250); y1 = y0 + r.randint(-20, 20); sag = r.randint(6, 18)
        pts = [((x0 + (x1 - x0) * u / 10), y0 + (y1 - y0) * u / 10 + sag * math.sin(math.pi * u / 10)) for u in range(11)]; L.line(pts, dark, 1)
        if r.random() < 0.4:
            for (px, py) in pts[1:-1:2]: L.rect(px, py + 1, px + 2, py + 3, r.choice(cols), True)
    for _ in range(int(10 * n)):                                   # fire escapes and pipes with steam
        x = r.randrange(10, L.w - 20); y = top_at(L, x) + r.randint(10, 40)
        if y > 250: continue
        if r.random() < 0.5:
            for j in range(3):
                yy = y + j * 16
                if yy > 284: break
                L.rect(x, yy, x + 16, yy + 1, dark); L.line([(x, yy + 1), (x + 16, yy + 16)], dark, 1); [L.rect(x + q * 4, yy - 5, x + q * 4 + 1, yy, dark) for q in range(5)]
        else:
            L.rect(x, y, x + 2, 298, '#3a3e52'); L.rect(x - 1, y + 20, x + 3, y + 22, '#55586a')
            for j in range(5): L.e.ellipse([x - 4 - j, y - 8 - j * 6, x + 6 + j, y - j * 6], fill=rgb('#cfd6f5', 26))
    for _ in range(int(14 * n)):                                   # window units, awnings, side signs
        x = r.randrange(10, L.w - 20); y = r.randint(180, 280)
        if L.img.getpixel((x, y))[3] == 0: continue
        if r.random() < 0.5: L.rect(x, y, x + 7, y + 5, '#6a7088'); L.rect(x + 1, y + 1, x + 6, y + 2, dark)
        else: c = r.choice(cols); L.rect(x, y, x + 3, y + 18, dark); L.rect(x + 1, y + 1, x + 2, y + 17, c, True)
def far_detail(L, r, cols):
    for _ in range(10):
        x, y = r.randrange(L.w), r.randint(60, 200); c = r.choice(cols); L.rect(x, y, x + 3, y + 1, c, True); L.rect(x + 5, y, x + 6, y + 1, '#ffffff', True)
    bx = r.randrange(200, 900); L.ell([bx, 70, bx + 70, 92], '#1a1a2e'); L.rect(bx + 20, 92, bx + 50, 98, '#1a1a2e'); L.rect(bx + 14, 76, bx + 56, 87, r.choice(cols), True); L.poly([(bx + 66, 76), (bx + 80, 70), (bx + 80, 92), (bx + 66, 86)], '#1a1a2e')
def near_overhead(L, r, cols, dark='#0a0a14'):
    for x in range(0, L.w, r.randint(150, 210)):
        y0 = r.randint(120, 150); n = 14
        for u in range(n + 1):
            px = x + u * 12; py = y0 + 16 * math.sin(math.pi * u / n)
            if u < n: L.line([(px, py), (px + 12, y0 + 16 * math.sin(math.pi * (u + 1) / n))], dark, 1)
            if u % 2: L.rect(px - 1, py + 1, px + 2, py + 5, r.choice(cols), True)
    for _ in range(12):
        x = r.randrange(L.w - 30); y = r.randint(206, 250)
        if L.img.getpixel((x, y))[3] == 0: continue
        k = r.random()
        if k < 0.4:
            for j in range(r.randint(2, 4)): c = r.choice(cols); L.rect(x + j * 9, y, x + j * 9 + 8, y + 11, mix(c, '#000000', 0.35)); L.rect(x + j * 9 + 1, y + 2, x + j * 9 + 6, y + 3, '#ffffff'); L.rect(x + j * 9 + 1, y + 5, x + j * 9 + 5, y + 6, c)
        elif k < 0.75:
            c = r.choice(cols); pts = [(x + j * 4, y + 6 + r.randint(-5, 5)) for j in range(8)]; L.line(pts, c, 2); L.line([(p[0], p[1] + 2) for p in pts[2:6]], '#ffffff', 1)
        else: L.rect(x, y - 6, x + 2, 300, '#3a3e52'); L.rect(x + 6, y - 2, x + 8, 300, '#2a2d3a'); L.rect(x - 1, y + 14, x + 9, y + 16, '#55586a')
    for _ in range(9): x = r.randrange(L.w - 20); L.e.ellipse([x, G - 2, x + r.randint(12, 26), G + 2], fill=rgb(r.choice(cols), 120))
def nature_detail(L, r, cols, flags=True):
    for _ in range(10):
        x = r.randrange(L.w - 10)
        if flags and r.random() < 0.5:
            c = r.choice(cols); L.rect(x, G - 56, x + 1, G, '#1a1410'); L.rect(x + 1, G - 56, x + 9, G - 16, c); [L.rect(x + 3, G - 50 + j * 8, x + 7, G - 46 + j * 8, '#ffffff') for j in range(4)]
        else:
            for j in range(3): L.ell([x + j * 7, G - 6 - j % 2 * 3, x + j * 7 + 10, G + 2], mix('#55586a', '#000000', j * 0.15))
    for _ in range(50): x = r.randrange(L.w); L.rect(x, G - r.randint(2, 6), x + 1, G, r.choice(['#4a8a4a', '#7ac06a'])); L.rect(x, G - 7, x + 2, G - 5, r.choice(cols)) if r.random() < 0.4 else None

def lights(L, strength=1.0):
    em3 = Image.new('RGBA', (L.w * 3, L.h))
    for i in range(3): em3.paste(L.em, (i * L.w, 0))
    a = np.asarray(em3.filter(ImageFilter.GaussianBlur(2.5)), float)[:, L.w:2 * L.w]; b = np.asarray(em3.filter(ImageFilter.GaussianBlur(8)), float)[:, L.w:2 * L.w]
    g = (a[:, :, :3] * (a[:, :, 3:] / 255) * 1.0 + b[:, :, :3] * (b[:, :, 3:] / 255) * 1.3) * strength; al = np.clip(g.max(axis=2, keepdims=True) * 1.2, 0, 255)
    rgbv = np.where(al > 0, g / np.maximum(al / 255, 1e-3), 0)
    return Image.fromarray(np.concatenate([np.clip(rgbv, 0, 255), np.floor(al / 24) * 24], axis=2).astype(np.uint8), 'RGBA')

NEON = {'port': ['#ff2e88', '#29e6ff', '#ffb000'], 'central': ['#3d7bff', '#ffffff', '#8fc0ff'], 'bay': ['#ff2e88', '#ff5a6e', '#ffb000', '#d070ff'], 'north': ['#39ff7a', '#ffcf8a', '#ff5a3c'], 'dmz': ['#ffb0d0', '#fff3c8', '#ff6a8a']}
def build_all():
    comps = {}
    for i, k in enumerate(['port', 'north', 'central', 'bay', 'dmz']):
        r = random.Random(21 + i * 7); random.seed(9 + i)
        if k in ENV2: s, far, mid, near, front = ENV2[k](r)
        else: s, far, mid, near = art.ENVS[k](r); front = fronts(k, r)
        r2 = random.Random(77 + i)
        if k in ('port', 'central', 'bay'): far_detail(far, r2, NEON[k]); city_detail(mid, r2, NEON[k], n=1.4); near_overhead(near, r2, NEON[k])
        else: nature_detail(near, r2, NEON[k]); near_overhead(near, r2, NEON[k][:2]) if k == 'north' else None
        terrain(near, k, random.Random(3 + i)); props.place(near, k, PROFILES[k], random.Random(40 + i))
        f, m, n, fr = far.final(0.7), mid.final(1.0), near.final(1.15), front.final(0.8); ml, nl = lights(mid, 0.8), lights(near, 0.9)
        sh = Image.new('RGBA', (1280, 2520)); sh.paste(s, (0, 0)); sh.paste(s, (640, 0))
        for j, im in enumerate((f, m, n, fr, ml, nl)): sh.paste(im, (0, 360 * (j + 1)))
        sh.save(f'{OUT}/env3_{k}.png', optimize=True)
        comp = s.copy()
        for lay, off in ((f, 40), (m, 200), (n, 0)): comp.alpha_composite(lay.crop((off, 0, off + W, H)))
        comps[k] = comp; comp.save(f'{OUT}/{k}_preview.png')
    return comps

# ================= THE NETWORK =================
def rot3(v, ay, ax):
    x, y, z = v; x, z = x * math.cos(ay) + z * math.sin(ay), -x * math.sin(ay) + z * math.cos(ay); y, z = y * math.cos(ax) - z * math.sin(ax), y * math.sin(ax) + z * math.cos(ax); return x, y, z
def wire(d, verts, edges, cx, cy, sc, ay, ax, col, w=1):
    p = [rot3(v, ay, ax) for v in verts]
    for a, b in edges: d.line([(cx + p[a][0] * sc, cy + p[a][1] * sc), (cx + p[b][0] * sc, cy + p[b][1] * sc)], fill=rgb(col), width=w)
CUBE = ([(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], [(a, b) for a in range(8) for b in range(a + 1, 8) if bin(a ^ b).count('1') == 1])
ph = (1 + 5 ** 0.5) / 2; ICV = [(0, s1, s2 * ph) for s1 in (-1, 1) for s2 in (-1, 1)] + [(s1, s2 * ph, 0) for s1 in (-1, 1) for s2 in (-1, 1)] + [(s2 * ph, 0, s1) for s1 in (-1, 1) for s2 in (-1, 1)]
ICO = ([tuple(c / 1.9 for c in v) for v in ICV], [(a, b) for a in range(12) for b in range(a + 1, 12) if abs(sum((ICV[a][k] - ICV[b][k]) ** 2 for k in range(3)) - 4) < 0.01])
def torus(R=1.0, r=0.38, n=14, m=6):
    V = [((R + r * math.cos(2 * math.pi * j / m)) * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * j / m), (R + r * math.cos(2 * math.pi * j / m)) * math.sin(2 * math.pi * i / n)) for i in range(n) for j in range(m)]
    return V, [(i * m + j, i * m + (j + 1) % m) for i in range(n) for j in range(m)] + [(i * m + j, ((i + 1) % n) * m + j) for i in range(n) for j in range(m)]
TOR = torus()
def sier(d, x, y, s, lv, col):
    if lv == 0: d.polygon([(x, y), (x + s, y), (x + s / 2, y - s * 0.87)], outline=rgb(col)); return
    sier(d, x, y, s / 2, lv - 1, col); sier(d, x + s / 2, y, s / 2, lv - 1, col); sier(d, x + s / 4, y - s * 0.435, s / 2, lv - 1, col)

def network3():
    g1, g2, g3, am, mg, cy_ = '#39ff7a', '#1c9a4a', '#0c4a22', '#ffb000', '#ff5aa8', '#29e6ff'; HZ, VX = 196, 320; fr = []; rr = random.Random(5)
    stars = [(rr.randrange(W), rr.randrange(HZ - 30), rr.random()) for _ in range(90)]; rain = [(rr.randrange(0, W, 8), rr.randrange(0, 160), rr.randint(3, 7)) for _ in range(34)]
    N = 16
    for f in range(N):
        t = f / N * 2 * math.pi; s = Image.new('RGBA', (W, H), rgb('#010a04')); d = ImageDraw.Draw(s); d.fontmode = '1'
        for (x, y, b) in stars: d.point((x, y), fill=rgb(g1 if (x + f) % 7 == 0 else g3))
        for (x, y, n) in rain:                                       # binary rain
            for j in range(n): d.text((x, (y + f * 6 + j * 8) % 170), '01'[(x + j + f) % 2], fill=rgb(g3 if j < n - 1 else g2), font=FONT_S)
        wire(d, *ICO, VX, HZ - 58, 58, t / 2, 0.5, am, 1)            # the sun is a d20
        wire(d, *ICO, VX, HZ - 58, 34, -t / 2, 0.9, '#7a5200', 1); d.text((VX - 6, HZ - 64), '20', fill=rgb(am), font=FONT)
        pts = [(0, HZ - 26), (60, HZ - 58), (120, HZ - 36), (190, HZ - 70), (230, HZ - 40)]; d.line(pts + [(230, HZ)], fill=rgb(g3)); d.line([(W - x, y) for x, y in pts] + [(W - 230, HZ)], fill=rgb(g3))
        sier(d, 18, HZ, 96, 3, g2); sier(d, 530, HZ, 80, 3, g2)
        gx0 = (f * 6) % 700 - 30; gy0 = 30 + f * 2                   # a Life glider crossing the sky
        for (a, b) in ((1, 0), (2, 1), (0, 2), (1, 2), (2, 2)): d.rectangle([gx0 + a * 4, gy0 + b * 4, gx0 + a * 4 + 2, gy0 + b * 4 + 2], fill=rgb(cy_))
        d.line([(0, HZ), (W, HZ)], fill=rgb(g1))
        for i in range(-18, 19): d.line([(VX + i * 9, HZ), (VX + i * 130, H)], fill=rgb(g3 if i % 2 else g2))
        for k in range(12):
            z = (k + 1 - f / N * 2 % 1) if False else (k + 1 - (f % 8) / 8.0); y = HZ + 170 / z
            if y < H: d.line([(0, y), (W, y)], fill=rgb(g2 if z > 2 else g1))
        base = HZ + 24
        def box(x, w, h, c=g1): d.rectangle([x, base - h, x + w, base], fill=rgb('#010a04'), outline=rgb(c))
        # BBS saloon with false front
        box(8, 92, 64); d.line([(8, base - 64), (14, base - 80), (94, base - 80), (100, base - 64)], fill=rgb(g1)); d.text((20, base - 78), 'PUBLIC BBS', fill=rgb(g1), font=FONT_S)
        for wx in range(16, 90, 18): d.rectangle([wx, base - 54, wx + 10, base - 40], outline=rgb(g2)); d.line([(wx, base - 47), (wx + 10, base - 47)], fill=rgb(g2))
        sw = math.sin(t * 2) * 4; d.polygon([(44, base - 22), (52 + sw, base - 22), (52 + sw, base - 4), (44, base - 4)], outline=rgb(am)); d.polygon([(68, base - 22), (60 - sw, base - 22), (60 - sw, base - 4), (68, base - 4)], outline=rgb(am)); d.text((14, base - 36), '2400 BAUD', fill=rgb(g2), font=FONT_S)
        # floppy-disk depot
        x = 110; d.polygon([(x, base), (x, base - 70), (x + 52, base - 70), (x + 60, base - 62), (x + 60, base)], fill=rgb('#010a04'), outline=rgb(cy_)); d.rectangle([x + 12, base - 70, x + 44, base - 48], outline=rgb(cy_)); d.rectangle([x + 32, base - 66, x + 40, base - 52], outline=rgb(cy_))
        d.rectangle([x + 8, base - 34, x + 52, base], outline=rgb(cy_)); [d.line([(x + 12, base - 28 + j * 6), (x + 48, base - 28 + j * 6)], fill=rgb(g2)) for j in range(4)]; d.text((x + 10, base - 46), 'STORE 1.44', fill=rgb(cy_), font=FONT_S)
        # CRT tower
        x = 182; d.rectangle([x + 14, base - 30, x + 30, base], outline=rgb(g1)); d.rounded_rectangle([x, base - 78, x + 44, base - 30], 5, fill=rgb('#010a04'), outline=rgb(g1)); d.rectangle([x + 5, base - 73, x + 39, base - 40], outline=rgb(g2))
        d.text((x + 8, base - 70), 'READY.', fill=rgb(g1), font=FONT_S); d.rectangle([x + 8, base - 58, x + 12, base - 52], fill=rgb(g1 if f % 4 < 2 else '#010a04')); d.text((x + 6, base - 39), 'FORUM', fill=rgb(g2), font=FONT_S)
        # hanoi tower of rotating cubes
        for j, sc in enumerate((15, 11, 8, 5)): wire(d, *CUBE, 262, base - 12 - j * 21, sc, t * (1 if j % 2 else -1) + j, 0.45, mg if j == 3 else g1)
        # right side: SALOON.EXE, /dev/null well, 403 gate
        x = 386; box(x, 80, 56, am); d.line([(x, base - 56), (x + 8, base - 74), (x + 72, base - 74), (x + 80, base - 56)], fill=rgb(am)); d.text((x + 12, base - 72), 'SALOON.EXE', fill=rgb(am), font=FONT_S)
        for wx in (x + 8, x + 56): d.rectangle([wx, base - 46, wx + 14, base - 30], outline=rgb(am))
        d.polygon([(x + 32, base - 22), (x + 39 + sw, base - 22), (x + 39 + sw, base - 4), (x + 32, base - 4)], outline=rgb(am)); d.polygon([(x + 48, base - 22), (x + 41 - sw, base - 22), (x + 41 - sw, base - 4), (x + 48, base - 4)], outline=rgb(am)); d.text((x + 24, base - 40), 'SHOWS', fill=rgb('#7a5200'), font=FONT_S)
        x = 478; d.ellipse([x, base - 12, x + 34, base], outline=rgb(g1)); d.rectangle([x, base - 6, x + 34, base - 6], fill=rgb(g1)); d.line([(x + 2, base - 8), (x + 2, base - 34), (x + 32, base - 34), (x + 32, base - 8)], fill=rgb(g1)); d.line([(x + 17, base - 34), (x + 17, base - 14 - (f % 8) * 2)], fill=rgb(g2)); d.text((x - 2, base - 46), '/dev/null', fill=rgb(g1), font=FONT_S)
        x = 528; box(x, 104, 84, mg)
        for cxx in range(x, x + 105, 13): d.rectangle([cxx, base - 94, cxx + 7, base - 84], outline=rgb(mg))
        d.pieslice([x + 34, base - 52, x + 70, base + 16], 180, 360, fill=rgb('#010a04'), outline=rgb(mg)); [d.line([(x + 38 + j * 7, base - 30), (x + 38 + j * 7, base)], fill=rgb(mg)) for j in range(5)]; [d.line([(x + 36, base - 24 + j * 8), (x + 68, base - 24 + j * 8)], fill=rgb(mg)) for j in range(3)]
        d.text((x + 8, base - 80), 'C.P.D. INTRANET', fill=rgb(mg), font=FONT_S); d.text((x + 40, base - 66), '403', fill=rgb(mg), font=FONT)
        # street furniture
        for (sxp, txt) in ((300, '127.0.0.1  HOME ST'), (352, '404 NOT FOUND AVE')):
            d.line([(sxp, base + 6), (sxp, base - 40)], fill=rgb(g1)); d.rectangle([sxp - 2, base - 50, sxp + 2 + len(txt) * 4, base - 40], fill=rgb('#010a04'), outline=rgb(g1)); d.text((sxp + 1, base - 50), txt, fill=rgb(g1), font=FONT_S)
        for cxx in (342, 506): d.line([(cxx, base + 4), (cxx, base - 26)], fill=rgb(g1)); d.line([(cxx - 6, base - 8), (cxx - 6, base - 18), (cxx, base - 18)], fill=rgb(g1)); d.line([(cxx + 6, base - 4), (cxx + 6, base - 12), (cxx, base - 12)], fill=rgb(g1))
        wire(d, *ICO, 120 + (f * 26) % 520, 262, 9, t * 3, t * 2, g2)   # tumbleweed
        # highways with packets, and a torus interchange
        for (bx, c) in (((-200, 30, 520, 300), g2), ((-200, 36, 520, 306), g2), ((140, 14, 860, 260), g3), ((140, 20, 860, 266), g3)): d.arc(bx, 200, 340, fill=rgb(c))
        for k in range(6): a = math.radians(200 + ((k * 24 + f * 8.75) % 140)); px_, py_ = 160 + 360 * math.cos(a), 168 + 133 * math.sin(a); d.rectangle([px_ - 3, py_ - 1, px_ + 3, py_ + 1], fill=rgb(am))
        for k in range(5): a = math.radians(340 - ((k * 28 + f * 8.75) % 140)); px_, py_ = 500 + 360 * math.cos(a), 143 + 123 * math.sin(a); d.rectangle([px_ - 2, py_ - 1, px_ + 2, py_ + 1], fill=rgb(cy_))
        wire(d, *TOR, 552, 64, 26, t, 1.1, cy_); d.text((520, 96), 'RING ROAD', fill=rgb(cy_), font=FONT_S); d.text((230, 52), 'HIGHWAY 9  >>  DARK UNDERNET', fill=rgb(g2), font=FONT_S)
        d.text((196, 12 + int(math.sin(t) * 2)), '~ ~ ~  welcome to the public net  ~ ~ ~', fill=rgb(g1), font=FONT_S)
        av = avatar('lantern', 'cowboy', 'poncho', 'green', 2, t * 2); d.ellipse([292, 326, 350, 336], outline=rgb(g2)); s.alpha_composite(av, (320 - 56, 332 - 132)); fr.append(s)
    fr2 = [x.convert('RGB').quantize(colors=48, dither=Image.Dither.NONE) for x in fr]
    fr2[0].save(f'{OUT}/network3.gif', save_all=True, append_images=fr2[1:], duration=85, loop=0)

if __name__ == '__main__':
    comps = build_all()
    sheet = Image.new('RGBA', (960, 120))
    for i in range(8): sheet.alpha_composite(figure(RUN(i / 8 * 2 * math.pi), i / 8 * 2 * math.pi), (i * 120, 0))
    sheet.save(f'{OUT}/hero3_run.png'); figure(IDLE, 0.4).save(f'{OUT}/hero3_idle.png'); figure(IDLE, 0.4, 4).save(f'{OUT}/hero3_big.png')
    na, nb = anim_sets(comps); json.dump([na, nb], open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'anames.json'), 'w'))
    melee3(comps['bay']); gun3(comps['central']); goon_gif(); network3()
    json.dump({k: [round(v, 1) for v in track(k)] for k in PROFILES}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tracks.json'), 'w'))
    cs = Image.new('RGB', (1920, 1320), (16, 16, 26))
    for i, k in enumerate(['port', 'central', 'bay']): cs.paste(comps[k].convert('RGB'), (i * 640, 0))
    for nm, y in (('anims_a', 360),): cs.paste(Image.open(f'{OUT}/{nm}.gif').convert('RGB'), (0, y))
    gb = Image.open(f'{OUT}/anims_b.gif'); gb.seek(8); cs.paste(gb.convert('RGB'), (640, 360))
    m = Image.open(f'{OUT}/melee3.gif'); m.seek(30); cs.paste(m.convert('RGB'), (1280, 360))
    g = Image.open(f'{OUT}/gun3.gif'); g.seek(11); cs.paste(g.convert('RGB'), (0, 720)); n = Image.open(f'{OUT}/network3.gif'); n.seek(5); cs.paste(n.convert('RGB'), (640, 720))
    go = Image.open(f'{OUT}/goons.gif'); go.seek(14); cs.paste(go.convert('RGB').resize((1200, 240), Image.NEAREST), (0, 1080))
    hb = Image.open(f'{OUT}/hero3_big.png').resize((240, 240), Image.NEAREST); cs.paste(hb, (1300, 1080), hb)
    cs.save('/tmp/sheet6.png')
