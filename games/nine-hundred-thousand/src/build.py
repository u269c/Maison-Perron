import os; ROOT = os.path.dirname(os.path.abspath(__file__)); os.chdir(ROOT); OUT_FILE = os.environ.get('NINE_OUT') or os.path.join(ROOT, '..', 'nine-hundred-thousand.html')
import base64, io, json, math, random
from PIL import Image
import art, art2, art3, props, skeleton, hd, streets, crowd
from art import *
from art3 import *

def b64(im, fmt='PNG'):
    bio = io.BytesIO(); im.save(bio, fmt, optimize=True); return 'data:image/png;base64,' + base64.b64encode(bio.getvalue()).decode()

import hashlib, pickle
def memo(name, deps, fn):       # pictures take minutes to draw and pack: keep each one until its drawing code changes
    h = hashlib.sha1(name.encode() + b''.join(open(f'{ROOT}/{d}', 'rb').read() for d in deps)).hexdigest()[:16]; d = os.environ.get('NINE_CACHE') or '/tmp/nine-cache'; os.makedirs(d, exist_ok=True); p = f'{d}/{h}'
    if os.path.exists(p): return pickle.load(open(p, 'rb'))
    v = fn(); pickle.dump(v, open(p, 'wb')); return v
MAN, STR = ['art.py', 'art2.py', 'art3.py', 'hd.py', 'skeleton.py', 'crowd.py', 'build.py'], ['art.py', 'art2.py', 'art3.py', 'hd.py', 'paint.py', 'streets.py', 'build.py']
def b64w(im):      # exact pixels, a third smaller than PNG
    bio = io.BytesIO(); im.save(bio, 'WEBP', lossless=True, quality=100, method=6); return 'data:image/webp;base64,' + base64.b64encode(bio.getvalue()).decode()

# ---------- sprites: drawn at twice the size of the 640x360 grid the game counts in ----------
TON = dict(HERO, weapon='tonic')
def frames(keys): return [p for p, _ in chain(keys)]
SKID = P(lean=-16, aF=(40, 90), aB=(-50, -10), lF=(46, 30), lB=(-4, -40)); ROLL1 = P(lean=46, aF=(60, 130), aB=(50, 120), lF=(96, -30), lB=(60, -70)); DIVE = P(lean=58, aF=(110, 120), aB=(70, 110), lF=(20, -10), lB=(-60, -80))
WJ = P(lean=2, aF=(-34, 60), aB=(56, 150), lF=(18, 2), lB=(-22, -16)); JABX = P(lean=20, dx=3, aF=(91, 92), aB=(40, 140), lF=(40, 8), lB=(-38, -28)); WC = P(lean=-4, aB=(-46, 50), aF=(50, 140), lF=(24, 2), lB=(-16, -10)); CROSSX = P(lean=26, dx=4, aB=(92, 92), aF=(-50, 20), lF=(46, 10), lB=(-46, -34))
WH = P(lean=-8, aF=(-60, 10), aB=(60, 150), lF=(18, 0), lB=(-18, -10)); HOOKX = P(lean=18, dx=4, aB=(56, 150), aF=(104, 52), lF=(40, 12), lB=(-38, -30)); CHX = P(lean=-10, lF=(104, -6), lB=(-4, -6), aF=(40, 130), aB=(30, 120)); KICKX = P(lean=-20, dx=2, lF=(99, 95), lB=(-4, -4), aF=(50, 120), aB=(-50, 10))
COAT = P(lean=-4, aF=(82, 108), aB=(66, 168), lF=(20, 0), lB=(-22, -14)); SL1 = P(lean=34, dx=3, aF=(30, 128), aB=(48, 150), lF=(66, -6), lB=(-26, -66)); SL2 = P(lean=44, dx=6, aF=(20, 120), aB=(40, 146), lF=(72, -10), lB=(-44, -60)); SHL = dict(HERO, shield=1)
def legs_of(t, arms): w = WALK(t); return dict(w, lean=arms['lean'], aF=arms['aF'], aB=arms['aB'])
def five(w, x, r=GUARD): return [tw(GUARD, w, .8), w, tw(w, x, .75), x, x, tw(x, r, .55)]
# forward roll: dip, hands down, over the shoulder, along the back, feet under, up and running. (pose, degrees turned)
_T = P(lean=60, curl=78, aF=(44, 4), aB=(56, 14), lF=(106, -36), lB=(94, -48))
ROLLF = [(P(lean=50, curl=14, aF=(44, 52), aB=(60, 66), lF=(80, -36), lB=(20, -74)), 0, .4), (P(lean=96, curl=46, aF=(16, 4), aB=(32, 12), lF=(34, -34), lB=(-26, -62)), 0, .4),
         (P(lean=84, curl=70, aF=(30, -10), aB=(44, 0), lF=(70, -40), lB=(50, -60)), 40, .2), (_T, 92, .06), (_T, 132, .06), (_T, 172, .06), (_T, 212, .06), (_T, 250, .06), (P(lean=52, curl=46, aF=(84, 50), aB=(94, 60), lF=(122, 30), lB=(110, -8)), 296, .06),
         (P(lean=2, curl=24, aF=(82, 84), aB=(70, 76), lF=(104, 6), lB=(84, -36)), 0, .2), (P(lean=38, curl=8, aF=(60, 96), aB=(20, 50), lF=(88, -28), lB=(36, -80)), 0, .35), (P(lean=34, aF=(20, 80), aB=(50, 110), lF=(70, -14), lB=(-8, -66)), 0, .5), (P(lean=24, aF=(-20, 40), aB=(60, 120), lF=(50, 2), lB=(-26, -56)), 0, .7)]
# the fall: struck, one step back, a hand to the chest, knees, a look at the sky, and down. Then the long way up again
def K(**k): return P(**dict(dict(curl=0), **k))
def keyed(keys, n, knee):
    out = []
    for i in range(n):
        u = i / (n - 1); j = max(0, min(len(keys) - 2, max(a for a in range(len(keys)) if keys[a][0] <= u + 1e-9))); (u0, a, _), (u1, b, ease) = keys[j], keys[j + 1]; v = min(1, (u - u0) / (u1 - u0))
        v = v * v if ease == 'in' else 1 - (1 - v) ** 2 if ease == 'out' else v * v * (3 - 2 * v) if ease == 's' else v; p = {}
        for k in a: p[k] = tuple(x + (y - x) * v for x, y in zip(a[k], b[k])) if isinstance(a[k], tuple) else a[k] + (b[k] - a[k]) * v
        th = (p['lF'][0] + p['lB'][0]) / 2; w = 0 if knee is None else max(0, min(1, (u - knee[0]) / knee[1])) if knee[1] > 0 else max(0, min(1, 1 - (u - knee[0]) / -knee[1])); out.append((p, w * (3 - 17 * math.sin(math.radians(th))), u))
    return out
PRONE = K(lean=93, curl=-6, aF=(-70, -96), aB=(96, 88), lF=(-86, -92), lB=(-84, -95))
FALLF = keyed([(0, K(lean=-4, curl=-12, aF=(30, 62), aB=(16, 46), lF=(18, 0), lB=(-14, -10)), 's'),
    (.07, K(lean=-30, curl=-34, aF=(78, 104), aB=(88, 120), lF=(30, 2), lB=(-20, -26)), 'out'),
    (.15, K(lean=-20, curl=6, aF=(28, 62), aB=(-26, 4), lF=(4, -30), lB=(-34, -16)), 's'),
    (.21, K(lean=-8, curl=22, aF=(20, 84), aB=(-34, -14), lF=(26, -6), lB=(-22, -30)), 's'),
    (.30, K(lean=12, curl=26, aF=(34, 128), aB=(-8, 10), lF=(20, -12), lB=(-10, -26)), 's'),
    (.37, K(lean=7, curl=30, aF=(36, 130), aB=(-4, 8), lF=(34, -24), lB=(6, -40)), 's'),
    (.45, K(lean=10, curl=26, aF=(38, 124), aB=(12, 24), lF=(22, -80), lB=(10, -86)), 'in'),
    (.485, K(lean=22, curl=40, aF=(32, 110), aB=(20, 30), lF=(28, -86), lB=(20, -89)), 'out'),
    (.53, K(lean=10, curl=34, aF=(16, 70), aB=(4, 10), lF=(34, -86), lB=(26, -89)), 's'),
    (.64, K(lean=-10, curl=-26, aF=(4, 18), aB=(-6, 2), lF=(26, -86), lB=(20, -89)), 's'),
    (.72, K(lean=-13, curl=-36, aF=(-2, 10), aB=(-8, 0), lF=(24, -86), lB=(18, -89)), 's'),
    (.78, K(lean=4, curl=-4, aF=(4, 10), aB=(2, 8), lF=(8, -87), lB=(4, -90)), 'in'),
    (.84, K(lean=40, curl=16, aF=(16, 6), aB=(36, 20), lF=(-16, -89), lB=(-18, -91)), 'x'),
    (.885, K(lean=78, curl=4, aF=(-20, -40), aB=(76, 60), lF=(-58, -91), lB=(-58, -93)), 'x'),
    (.905, K(lean=95, curl=-8, aF=(-50, -80), aB=(98, 92), lF=(-86, -92), lB=(-84, -95)), 'x'),
    (.93, K(lean=87, curl=-2, aF=(-60, -84), aB=(92, 78), lF=(-84, -104), lB=(-83, -108)), 'out'),
    (.96, PRONE, 'in'), (1, PRONE, 's')], 84, (.36, .1))
RISEF = keyed([(0, PRONE, 's'), (.14, K(lean=90, curl=-14, aF=(-20, 60), aB=(60, 20), lF=(-84, -92), lB=(-82, -94)), 's'), (.34, K(lean=64, curl=-20, aF=(12, 2), aB=(26, 6), lF=(-40, -91), lB=(-36, -92)), 's'),
    (.5, K(lean=58, curl=-4, aF=(14, 4), aB=(28, 10), lF=(10, -88), lB=(0, -90)), 's'), (.66, K(lean=30, curl=10, aF=(54, 70), aB=(10, 30), lF=(84, 0), lB=(4, -88)), 's'), (.82, K(lean=34, curl=4, aF=(50, 50), aB=(0, 30), lF=(66, -16), lB=(-16, -58)), 's'),
    (1, K(lean=6, aF=(25, 75), aB=(-10, 15), lF=(12, 0), lB=(-12, -8)), 's')], 30, (.5, -.3))
HSEQ = [('idle', frames([(IDLE, 4, None), (I2, 4, None)]), HERO), ('run', [RUN(i / 12 * 2 * math.pi) for i in range(12)], HERO), ('walk', [WALK(i / 12 * 2 * math.pi) for i in range(12)], HERO), ('jump', [P(lean=12, aF=(74, 124), aB=(-54, -14), lF=(70, -22), lB=(-22, -40)), P(lean=10, aF=(64, 112), aB=(-44, 4), lF=(66, -34), lB=(14, -58)), P(lean=4, aF=(84, 112), aB=(-72, -44), lF=(44, -8), lB=(-4, -44)), P(lean=8, aF=(66, 100), aB=(-56, -24), lF=(26, 4), lB=(0, -24)), TUCK], HERO),
        ('land', [LAND, tw(LAND, I2, .45), tw(LAND, I2, .8)], HERO), ('skid', [SKID], HERO), ('roll', ROLLF, 'tumble'),
        ('duck', [DUCK], HERO), ('sneak', [SNEAK(i / 8 * 2 * math.pi) for i in range(8)], HERO), ('guard', [GUARD, tw(GUARD, I2, .22)], HERO),
        ('p1', five(WJ, JABX), HERO), ('p2', five(WC, CROSSX), HERO), ('p3', five(WH, HOOKX), HERO), ('p4', [tw(GUARD, UPW, .7), UPW, tw(UPW, UPPER, .5), UPPER, UPPER, tw(UPPER, GUARD, .5)], HERO),
        ('kick', [tw(GUARD, CHX, .6), CHX, tw(CHX, KICKX, .7), KICKX, KICKX, tw(KICKX, GUARD, .55)], HERO), ('unl', [WIND, WIND, WIND, tw(WIND, CROSSX, .6), CROSSX, CROSSX, CROSSX, tw(CROSSX, GUARD, .5)], HERO), ('block', [BLOCK], HERO), ('blockw', [legs_of(i / 12 * 2 * math.pi, BLOCK) for i in range(12)], HERO), ('coat', [COAT], SHL), ('coatw', [legs_of(i / 12 * 2 * math.pi, COAT) for i in range(12)], SHL), ('slip', [tw(GUARD, SL1, .6), SL1, SL2, tw(SL2, GUARD, .35), tw(SL2, GUARD, .75)], HERO), ('aim', [AIM, REC], HERO), ('caim', [CROUCH, CREC], HERO),
        ('hit', [HITP, tw(HITP, GUARD, .5)], HERO), ('down', [DOWN], HERO), ('kneel', [KNEEL], HERO), ('tonic', [BELT, NECKUP, NECK, WINCE, NECK, EXHALE], TON), ('fall', FALLF, 'fall'), ('rise', RISEF, 'fall'), ('rungun', [RUN(i / 12 * 2 * math.pi, 50, 12, False) for i in range(12)], HERO)]
# the walk: one long stride in forty pictures, five to set off, and a way to stand still again from six places in the stride
PLAIN = dict(HERO, weapon=None)
def still(u, ph): p = tw(dict(STROLL(ph)), dict(tw(IDLE, I2, .5), H=0, pF=0, pB=0, sp=.33, curl=0, t=0), u); p.pop('H'); return p
HSEQ += [('stroll', [STROLL(i / 40) for i in range(40)], PLAIN), ('strgo', [still(1 - (j + 1) / 6, .17 + .15 * j / 5) for j in range(5)], PLAIN), ('strend', [still(u, k / 6) for k in range(6) for u in (.34, .62, .86)], PLAIN), ('strgun', [STROLL(i / 12, AIM) for i in range(12)], HERO)]
WALK0 = -(-sum(len(f) for _, f, _ in HSEQ[:-4]) // 12) * 12
def two(name, im): y = WALK0 // 12 * 240; return {name: b64w(im.crop((0, 0, im.width, y))), name + '_w': b64w(im.crop((0, y, im.width, im.height)))}
def hero_sheet(head='hero'):
    cols = 12; n = WALK0 + sum(len(f) for _, f, _ in HSEQ[-4:]); sh = Image.new('RGBA', (cols * 240, ((n + cols - 1) // cols) * 240)); idx = {}; i = 0
    for name, fr, st in HSEQ:
        if name == 'stroll': i = WALK0      # a second sheet: phones have a limit on how big one picture may be
        idx[name] = [i, len(fr)]
        for j, p in enumerate(fr): sh.alpha_composite((hd.tumble(p[0], p[1], j * 0.7, dict(HERO, head=head, tail=p[2]), dict(HERO, head='bald', tail=p[2])) if st == 'tumble' else hd.planted(p[0], p[1], j * 0.35, dict(HERO, head=head, tail=.34, eye='#123040' if name == 'fall' and (p[2] > .965 or .9 < p[2] and j % 3 == 0) or name == 'rise' and p[2] < .1 else HERO['eye'])) if st == 'fall' else hd.fig(p, p.get('t', j * 0.7), dict(st, head=head), False)), ((i % cols) * 240, (i // cols) * 240)); i += 1
    return sh, idx, cols
def shade_sheet(sh):
    # light and shadow for one head, laid over the figure after its jacket, hair and skin have been dyed
    import numpy as np
    a = np.asarray(sh); A = (a[:, :, 3] > 0) & ~((a[:, :, 0] == 7) & (a[:, :, 1] == 8) & (a[:, :, 2] == 26)); m = lambda dx, dy: np.roll(np.roll(A, dy, 0), dx, 1); o = np.zeros_like(a); dark = (A & ~m(3, 0)) | (A & ~m(0, -3)); up = A & ~m(0, 2)
    o[dark] = (0, 0, 0, 56); o[up & ~dark] = (150, 190, 255, 51); o[up & dark] = (110, 150, 220, 64); return Image.fromarray(o, 'RGBA')
GI = P(lean=6, aF=(60, 120), aB=(30, 100), lF=(18, 4), lB=(-18, -12)); GI2 = P(lean=8, aF=(66, 126), aB=(34, 104), lF=(20, 6), lB=(-18, -12))
GAIR = P(lean=-44, aF=(-60, -30), aB=(-90, -60), lF=(60, 30), lB=(30, 60)); HIT2 = P(lean=-16, aF=(10, 70), aB=(-40, 0), lF=(20, 0), lB=(-28, -18)); SWX = P(lean=24, dx=4, aF=(98, 84), aB=(-40, 0), lF=(42, 8), lB=(-40, -28)); LUNGE = P(lean=30, dx=5, aF=(94, 92), aB=(-60, -30), lF=(54, 14), lB=(-50, -40))
def HS(**k): d = dict(HERO); d.update(k); return d
BOSS = dict(
 six=HS(coat='#23202e', coatl='#4a4560', coatd='#100e18', lining='#e0193f', arm='#23202e', armd='#100e18', arml='#4a4560', pant='#3a1420', pantd='#1c0a10', sole='#ff3b4e', skin='#8a5436', skind='#5c3422', hair='#e0193f', hairl='#ff8fa0', haird='#7a0a28', eye='#ff3b4e', weapon='blade', tail=.5),
 warden=HS(coat='#2f4a8a', coatl='#a8c8ff', coatd='#16203c', arm='#3a5aa8', armd='#16203c', arml='#a8c8ff', pant='#22356a', pantd='#101a38', sole='#ff8a1e', skin='#e8b894', skind='#b07e5c', hair='#f0d27a', hairl='#ffffff', haird='#a8884a', eye='#ff8a1e', torso='armor', weapon='pipe', cyber=False, tail=0, bulk=1.42),
 quay=HS(coat='#2a2d4e', coatl='#5a60a0', coatd='#14162a', lining='#c81e3c', arm='#2a2d4e', armd='#14162a', arml='#5a60a0', pant='#1a1c30', pantd='#0c0d18', sole='#ffc24a', skin='#dfae8c', skind='#a87858', hair='#c9cddc', hairl='#ffffff', haird='#5a5f8a', eye='#ffb000', weapon='pistol', cyber=False, tail=.6),
 brandt=HS(coat='#24408f', coatl='#7a9af0', coatd='#14224d', lining='#d8b04a', arm='#24408f', armd='#14224d', arml='#7a9af0', pant='#1d3273', pantd='#101c44', sole='#3d7bff', skin='#9a6844', skind='#6a4428', hair='#2a2630', hairl='#6a6a8a', haird='#141018', eye='#3d9bff', weapon='pistol', cyber=False, tail=.9, bulk=1.1),
 gray=HS(coat='#3a3e4e', coatl='#8a90a8', coatd='#1a1c26', lining='#d8b04a', arm='#3a3e4e', armd='#1a1c26', arml='#8a90a8', pant='#2a2d3a', pantd='#14161e', sole='#d8b04a', skin='#d3b09c', skind='#98786a', hair='#c3d2e2', hairl='#ffffff', haird='#5a6078', eye='#ffd27a', head='chrome', torso='suit', weapon='pistol', cyber=False, tail=.8),
 pike=HS(coat='#56684e', coatl='#8aa07c', coatd='#2c382a', lining='#39805a', arm='#56684e', armd='#2c382a', arml='#8aa07c', pant='#3a3a44', pantd='#1e1e26', sole='#39ff7a', skin='#f0c6a4', skind='#b88a68', hair='#1a9088', hairl='#8affe0', haird='#082a3a', eye='#39ff7a', torso='suit', weapon='pistol', cyber=False, tail=.3),
 mio=HS(coat='#e8ecf8', coatl='#ffffff', coatd='#9aa0c8', lining='#ff4fb0', arm='#e8ecf8', armd='#9aa0c8', arml='#ffffff', pant='#2c2a5e', pantd='#16143a', sole='#49e8ff', skin='#f6d0ba', skind='#c8987e', hair='#3a3680', hairl='#ff6ac8', haird='#1a184a', eye='#ff4fb0', head='long', weapon=None, cyber=False, tail=.5),
 envoy=HS(coat='#3a3244', coatl='#7a6a90', coatd='#1c1824', lining='#39ff9a', arm='#3a3244', armd='#1c1824', arml='#7a6a90', pant='#2c3552', pantd='#161b2e', sole='#39ff9a', head='hood', hair='#3a3244', skin='#3a456a', skind='#232a40', eye='#39ff9a', torso='robe', weapon=None, cyber=False, tail=.9))
def goon_sheet():
    allst = {k: GOON[k] for k in ('dock', 'heavy', 'skirt', 'cop', 'ninja')}; allst.update(BOSS); allst.update(crowd.CROWD); ks = list(allst); sh = Image.new('RGBA', (20 * 240, len(ks) * 240))
    SK_ = {}
    for r, k in enumerate(ks):
        st = allst[k]; gun = st['weapon'] in ('pistol', 'rifle')
        fr = [GI, GI2] + [RUN(i / 8 * 2 * math.pi, 50 if k in BOSS else 26, 8, gun if k not in BOSS else True) for i in range(8)]
        fr += [AIM, AIM, REC, REC, AIM] if gun else [tw(GI, RAISE, .6), RAISE, SWX, LUNGE, tw(LUNGE, GI, .5)]
        fr += [HITP, HIT2, GAIR, DOWN, KNEEL]
        if k in crowd.CROWD: fr = crowd.poses(k, HITP, HIT2, GAIR, DOWN, KNEEL, RAISE, SWX)
        for j, p in enumerate(fr): sh.alpha_composite(hd.fig(p, j * 0.7, st), (j * 240, r * 240))
        SK_[k] = [skeleton.pack(*skeleton.joints(p, st)) for p in fr]
    return sh, ks, SK_

# ---------- props atlas ----------
def prop_atlas():
    cells = []; r = random.Random(4); x = 0; ims = []
    for i, (nm, w, fn, tag) in enumerate(props.PROPS):
        im, tag = props.render(nm, r, i); ims.append((nm, tag, im))
    Wd = sum(i.width for _, _, i in ims); Hd = max(i.height for _, _, i in ims); at = Image.new('RGBA', (Wd, Hd))
    for nm, tag, im in ims:
        at.alpha_composite(im, (x, 0)); cells.append(dict(n=nm, x=x, w=im.width, h=im.height, hide=tag.startswith('HIDE'), brk=('BREAK' in tag or 'KICK' in tag or nm in ('Generator', 'Transformer')), boom='explodes' in tag)); x += im.width
    return hd.prop_sheet([im for _, _, im in ims]), cells

def gen_profile(r, x0):
    segs = []; x = 0; h = 0; pits = 0
    while x < 1280:
        w = r.randint(90, 200)
        if x + w > 1180: w = 1280 - x; nh = 0
        elif x < 100: nh = 0
        else: nh = max(0, min(36, h + r.choice([-12, 0, 0, 12, 12, 24, -24])))
        if 260 < x < 1000 and pits < 2 and r.random() < 0.22 and w > 100:
            pw = r.randint(34, 42); segs.append((x, x + w - pw, nh)); segs.append((x + w - pw, x + w, None)); pits += 1
        else: segs.append((x, x + w, nh))
        h = nh; x += w
    return segs
def build_level(k, seed, nseg=3):
    prof = []; near = []
    for s in range(nseg):
        p = gen_profile(random.Random(seed * 13 + s), s * 1280); near.append(hd.dim(streets.near(k, s, seed, p), k, True)); prof += [[a + s * 1280, b + s * 1280, h] for a, b, h in p]
    return near, prof
def place_props(prof, cells, names, r, x0=120, x1=3400, n=42):
    by = {c['n']: i for i, c in enumerate(cells)}; out = []; x = x0
    def hat(xx):
        for a, b, h in prof:
            if a <= xx < b: return h
        return 0
    while x < x1 and len(out) < n:
        nm = r.choice(names); c = cells[by[nm]]; hs = {hat(x - 2), hat(x + c['w'] / 2), hat(x + c['w'] + 2)}
        if len(hs) > 1 or None in hs: x += 5; continue
        out.append([by[nm], x, hs.pop()]); x += c['w'] + r.randint(8, 34)
    return out

LEVELS = [('port1', 'port', 3, ['Shipping container', 'Forklift', 'Crate', 'Crate stack', 'Fuel barrel', 'Barrel trio', 'Pallet stack', 'Dumpster', 'Delivery van', 'Traffic cone', 'Tire stack', 'Jersey barrier', 'Fire barrel', 'Sandbags', 'Trash bags', 'Drum pyramid', 'Generator', 'Cable spool', 'Fish crates', 'Water tote', 'Gas cage', 'Steel lockers'], ['dock', 'dock', 'heavy']),
          ('bay1', 'bay', 5, ['Parked car', 'Scooter', 'Dumpster', 'Trash bags', 'Vending machine', 'Sign board', 'Food cart', 'Hydrant', 'News box', 'Crate', 'Fuel barrel', 'Bike rack', 'Delivery van', 'Tire stack', 'Ramen stall', 'Arcade cabinet', 'Holo-ad pillar', 'Motorcycle', 'Shopping cart', 'Burnt-out car', 'Sake barrels', 'Phone booth'], ['skirt', 'skirt', 'heavy']),
          ('central1', 'central', 8, ['Police cruiser', 'Jersey barrier', 'Traffic cone', 'Mailbox', 'News box', 'Hydrant', 'Planter', 'Bench', 'Parked car', 'Vending machine', 'Bike rack', 'Sandbags', 'Dumpster', 'Phone booth', 'Holo-ad pillar', 'Transformer', 'Motorcycle', 'Server rack', 'Cargo drone'], ['cop', 'cop', 'dock']),
          ('port2', 'port', 11, ['Shipping container', 'Forklift', 'Crate', 'Crate stack', 'Fuel barrel', 'Barrel trio', 'Pallet stack', 'Dumpster', 'Delivery van', 'Tire stack', 'Jersey barrier', 'Fire barrel', 'Sandbags', 'Drum pyramid', 'Generator', 'Cable spool', 'Scaffold tower', 'Water tote', 'Gas cage', 'Concrete pipe'], ['dock', 'heavy', 'heavy'], 4),
          ('north1', 'north', 14, ['Stone lantern', 'Guardian statue', 'Crate', 'Bench', 'Planter', 'Food cart', 'Barrel trio', 'Sake barrels', 'Ramen stall', 'Cable spool', 'Concrete pipe', 'Crate stack', 'Sign board', 'Sandbags'], ['ninja', 'ninja', 'skirt']),
          ('dmz1', 'dmz', 17, ['Bench', 'Planter', 'Stone lantern', 'Guardian statue', 'Tire stack', 'Scooter', 'Food cart', 'Mailbox', 'Bike rack', 'Crate', 'Barrel trio', 'Parked car', 'Phone booth', 'Shopping cart', 'Arcade cabinet', 'Ramen stall', 'Concrete pipe'], ['dock', 'skirt', 'ninja']),
          ('central2', 'central', 23, ['Police cruiser', 'Jersey barrier', 'Planter', 'Bench', 'Vending machine', 'Sandbags', 'Holo-ad pillar', 'Transformer', 'Server rack', 'Cargo drone', 'Steel lockers', 'Generator', 'Crate stack', 'Delivery van'], ['cop', 'heavy', 'cop'], 4)]

if __name__ == '__main__':
    IMG = {}; DATA = {'levels': {}}
    import numpy as np, assets_more as am, gear
    def heads():
        hs, hidx, hcols = hero_sheet('bald'); O = {**two('hero0', hs), **two('sh_bald', shade_sheet(hs))}; ba = np.array(hs)
        for hd_ in ('hero', 'fringe', 'bob', 'locs', 'tail', 'curls', 'hoodup', 'pomp', 'braid'):     # hair only: what differs from the bald sheet
            full = hero_sheet(hd_)[0]; O.update(two('sh_' + hd_, shade_sheet(full))); a = np.array(full); a[(a == ba).all(axis=2)] = 0; O.update(two('hair_' + hd_, Image.fromarray(a)))
        return O, hidx, hcols
    O_, hidx, hcols = memo('heads', MAN, heads); IMG.update(O_)
    gs_ = Image.open('assets/guns2.png').convert('RGBA'); gm = Image.new('RGBA', (620, 576)); thumbs = []
    for i in range(30):
        c = gs_.crop(((i % 5) * 248, (i // 5) * 192, (i % 5) * 248 + 248, (i // 5) * 192 + 192)); gm.alpha_composite(c.resize((124, 96), Image.LANCZOS), ((i % 5) * 124, (i // 5) * 96)); thumbs.append(c)
    IMG['guns'] = b64(gm.quantize(200, method=Image.Quantize.FASTOCTREE)); IMG['armor'] = b64(Image.open('assets/armor.png').convert('RGBA'))
    IMG['map'], stn, big = am.map_svg(); DATA['stn'] = stn; DATA['stbig'] = big; DATA['rail'] = am.rails(stn); DATA['av'] = am.avatar_parts()
    for nm, d_, cap_ in (('Makarova PM-2', 3, 6), ('Rugar LCP Whisper', 3, 4), ('Glauk G-47 Compact', 2, 20), ('Baretto 98 Neon', 2, 24), ('Walthar PQ-Nine', 3, 10), ('CZ Shade 3', 3, 13), ('H-Kay USP Dusk', 4, 12), ('Glauk G-18 Stutter', 2, 23), ('Skorpio vz.99', 2, 20), ('Ozi Pico', 2, 26), ('Glauk Drum 50', 2, 50), ('Smith & Westin 686', 4, 7), ('Rhino-X 60', 6, 6), ("Gray's Verdict", 7, 8)):
        q = next(x for x in gear.GUNS if x['n'] == nm); q['dmg'] = d_; q['cap'] = cap_
    next(x for x in gear.GUNS if x['n'] == 'MACK-21')['cr'] = 2200; next(x for x in gear.GUNS if x['n'] == 'Ingrid M-12')['cr'] = 7000; next(x for x in gear.JACKETS if x['n'] == 'Velvet Row duster')['pips'] = 2
    DATA['gear'] = dict(guns=[{k: x[k] for k in ('n', 'mode', 'am', 'cap', 'dmg', 'cr', 'note') if k in x} for x in gear.GUNS], jackets=[dict(n=x['n'], pips=x['pips'], cr=x['cr'], note=x['note'], pal=[x['st']['coat'], x['st']['coatl'], x['st']['coatd'], x['st']['lining']]) for x in gear.JACKETS], armor=[dict(n=x['n'], pips=x['pips'], cr=x['cr'], note=x['note']) for x in gear.ARMOR])
    for f_ in ('room', 'counter', 'things', 'head', 'body'): IMG['kes_' + f_] = 'data:image/png;base64,' + base64.b64encode(open(f'assets/kes_{f_}.png', 'rb').read()).decode()   # baked by kestrel.py and kesroom.py
    for w_, fs_ in (('fine', ('room', 'counter', 'things', 'head', 'body')), ('chrome', ('room', 'counter', 'things', 'head', 'body')), ('pip', ('head', 'hands'))):   # baked by staff.py and staffroom.py
        for f_ in fs_: IMG[f'{w_}_{f_}'] = 'data:image/png;base64,' + base64.b64encode(open(f'assets/{w_}_{f_}.png', 'rb').read()).decode()
    for w_ in ('fine', 'chrome'): DATA[w_] = json.load(open(f'assets/{w_}.json')); DATA[w_ + 'T'] = json.load(open(f'assets/{w_}_things.json'))
    DATA['kes'] = json.load(open('assets/kes.json')); DATA['kesT'] = json.load(open('assets/kes_things.json'))
    DATA['hero'] = dict(idx=hidx, cols=hcols)
    (gs, gk, gsk) = memo('goons', MAN, lambda: (lambda g: (b64w(g[0]), g[1], g[2]))(goon_sheet())); _sk = skeleton.hero(HSEQ); _n0 = len(_sk) - sum(len(f) for _, f, _ in HSEQ[-4:]); DATA['skel'] = dict(hero=_sk[:_n0] + [_sk[0]] * (WALK0 - _n0) + _sk[_n0:], goon=gsk); IMG['goon'] = gs; DATA['goonRows'] = gk
    at, cells = memo('props', ['art.py', 'props.py', 'hd.py', 'build.py'], lambda: (lambda q: (b64w(q[0]), q[1]))(prop_atlas())); IMG['props'] = at; DATA['cells'] = cells
    done_env = set()
    def street(k):
        return [b64w(hd.dim(streets.flat(k, a, b), k, True)) for a, b in streets.POOL[k]], b64w(streets.kit(k, hd.dim))
    for lid, k, seed, names, gtypes, *ns in LEVELS:
        nseg = ns[0] if ns else 3; by = {c['n']: i for i, c in enumerate(cells)}
        if k not in done_env:
            IMG.update(memo('backs_' + k, STR, lambda: (lambda q: {k + '_sky': b64w(hd.dim(q[0].convert('RGB'), k)), k + '_far': b64w(hd.dim(q[1], k)), k + '_mid': b64w(hd.dim(q[2], k))})(hd.backs(k, seed)))); done_env.add(k)
            fl, kt = memo('street_' + k, STR, lambda: street(k)); [IMG.__setitem__(f'st_{k}_{i}', im) for i, im in enumerate(fl)]; IMG['kit_' + k] = kt; DATA.setdefault('pool', {})[k] = len(fl); print(k, len(fl), 'blocks', sum(map(len, fl)) // 1024, 'KB, kit', len(kt) // 1024)
        DATA['levels'][lid] = dict(env=k, w=1280 * nseg, seg=nseg, names=[by[n] for n in names], gt=gtypes)      # the rest is up to the seed: see street.js
    CAST = ['nine', 'quay', 'gray', 'pike', 'six', 'mio', 'stranger', 'brandt', 'warden', 'chief']; PICK = json.load(open(ROOT + '/castpick.json')); EX = ['neutral', 'happy', 'angry', 'sad', 'shock', 'sly']
    for c in CAST + [f'nine{k}' for k in range(2, 11)]:
        fs = Image.new('RGB', (192 * 6, 208))
        for i, e in enumerate(EX): fs.paste(Image.open(f'{ROOT}/faces/{c[:4] if c[:4] == 'nine' else c}_{'ABCDEFGHIJ'[int(c[4:] or 1) - 1] if c[:4] == 'nine' else PICK[c]}_{e}.png').convert('RGB'), (i * 192, 0))
        IMG['f_' + c] = b64(fs.quantize(128, dither=Image.Dither.NONE))
    tpl = open(ROOT + '/template.html').read()
    tpl = tpl.replace('/*STORY*/', open(ROOT + '/story.js').read()).replace('/*ACTION*/', open(ROOT + '/action.js').read()).replace('/*FLOW*/', open(ROOT + '/flow.js').read()).replace('/*CITY*/', open(ROOT + '/city.js').read()).replace('/*NET*/', open(ROOT + '/net.js').read())
    import datetime; now_ = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-5))); tpl = tpl.replace('/*STATS*/', open(ROOT + '/stats.js').read()).replace('/*GUNS*/', open(ROOT + '/guns.js').read() + open(ROOT + '/street.js').read() + open(ROOT + '/missions.js').read() + open(ROOT + '/twists.js').read()).replace('/*MUSIC*/', open(ROOT + '/music.js').read() + open(ROOT + '/songs.js').read()).replace('/*KES*/', open(ROOT + '/kes.js').read() + open(ROOT + '/staff.js').read()).replace('/*BONES*/', open(ROOT + '/bones.js').read()).replace('/*PAUSE*/', open(ROOT + '/pause.js').read()).replace('/*AVATAR*/', open(ROOT + '/avatar.js').read()).replace('/*NETGL*/', open(ROOT + '/netgl.js').read()).replace('/*NETSCAPE*/', open(ROOT + '/netscape.js').read()).replace('/*NETDOOR*/', open(ROOT + '/netdoor.js').read() + open(ROOT + '/netjobs.js').read() + open(ROOT + '/kinds.js').read() + open(ROOT + '/hack.js').read()).replace('/*JUKE*/', open(ROOT + '/juke.js').read()).replace('/*DEATH*/', open(ROOT + '/death.js').read()).replace('/*VER*/', open(ROOT + '/version.txt').read().strip()).replace('/*DATE*/', now_.strftime('%-d %b %Y')).replace('/*FONTS*/', open(ROOT + '/fonts.css').read())
    html = tpl.replace('/*IMG*/{}', json.dumps(IMG)).replace('/*DATA*/{}', json.dumps(DATA, separators=(',', ':')))
    open(OUT_FILE, 'w').write(html); print(len(html) // 1024, 'KB')
