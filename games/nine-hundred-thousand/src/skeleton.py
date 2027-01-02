# where every joint is, in every frame of every sheet, so the x-ray can put real bones inside the moving body
import math
from art3 import figure, FLOOR, HERO, limb, HB
def joints(pose, st):
    bk = st.get('bulk', 1); W = 8.5 * bk; L = lambda o, a, l1, l2: limb(o[0], o[1], a[0], l1, a[1], l2)
    _, fF = limb(0, 0, pose['lF'][0], 17, pose['lF'][1], 18); _, fB = limb(0, 0, pose['lB'][0], 17, pose['lB'][1], 18)
    hx, hy = 58 + pose['dx'], HB - pose.get('H', max(fF[1], fB[1])) - 2; ln = math.radians(pose['lean']); sx, sy = hx + math.sin(ln) * 23, hy - math.cos(ln) * 23; hl = ln + math.radians(pose.get('curl', 0)); hd = (sx + math.sin(hl) * 9 + 1.5, sy - math.cos(hl) * 9)
    pts = [(hx, hy), (sx, sy), hd]
    for o, a, l1, l2 in (((hx - 3.5, hy), pose['lF'], 17, 18), ((hx + 3.5, hy), pose['lB'], 17, 18), ((sx - W + 1.5, sy + 2), pose['aF'], 12, 12), ((sx + W - 1.5, sy + 2), pose['aB'], 12, 12)): e, f = L(o, a, l1, l2); pts += [o, e, f]
    return pts, pose.get('lean', 0) * .5 + pose.get('curl', 0) * .6
def pack(pts, ha, rot=0): return [round(v * 2) for p in pts for v in p] + [round(ha + rot), round(rot)]
def hero(HSEQ):
    out = []
    for name, fr, st in HSEQ:
        for j, p in enumerate(fr):
            if st == 'tumble':
                pts, ha = joints(p[0], HERO); rot = p[1]; bald = dict(HERO, head='bald', tail=p[2]); from PIL import Image; b = Image.new('RGBA', (960, 960)); b.paste(figure(p[0], j * .7, 4, bald, raw=True), (240, 240)); x0, y0, x1, y1 = b.getbbox(); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
                bx = b.rotate(-rot, Image.NEAREST, center=(cx, cy)).getbbox(); ox, oy = round((bx[0] + bx[2]) / 2 - 232), round(bx[3] - FLOOR * 4); r = math.radians(rot); q = []
                for x, y in pts: X, Y = x * 4 + 240 - cx, y * 4 + 240 - cy; q.append(((cx + math.cos(r) * X - math.sin(r) * Y - ox) / 4, (cy + math.sin(r) * X + math.cos(r) * Y - oy) / 4))
                out.append(pack(q, ha, rot))
            elif st == 'fall':
                pts, ha = joints(p[0], HERO); low = figure(p[0], j * .35, 4, dict(HERO, head='bald', tail=0), raw=True).getbbox()[3]; dx, dy = 38 + p[1] - (58 + p[0]['dx']), FLOOR - low / 4; out.append(pack([(x + dx, y + dy) for x, y in pts], ha))
            else: pts, ha = joints(p, st); out.append(pack(pts, ha))
    return out
