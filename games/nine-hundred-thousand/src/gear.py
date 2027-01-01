import json, re, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from art import Layer, rgb, mix, OUT
from art3 import figure, HERO, IDLE, GUARD, P

# ---------------- guns ----------------
ST, STD, BLK, POLY, WOOD, GOLD, FDE, NICK = '#9aa6b8', '#5a6478', '#23262f', '#2f3340', '#8a5a34', '#d8b04a', '#b89a6a', '#d8dee8'
def gun(L, g):
    k = g.get('k', 'auto'); x0 = 20; Ls = g.get('L', 34); h = g.get('h', 8); sl = g.get('slide', ST); body = g.get('body', POLY); gr = g.get('grip', body); ga = g.get('ga', 5); top = 22 - h; acc = g.get('acc')
    hi, lo = mix(sl, '#ffffff', 0.45), mix(sl, '#000000', 0.45); mz = x0 + Ls
    if k == 'rev':
        bl = g.get('bar', 22); cyl = 15; cx = x0 + 8
        L.rect(cx + cyl, top + 1, cx + cyl + bl, top + 6, sl); L.rect(cx + cyl, top, cx + cyl + bl, top + 1, hi); L.rect(cx + cyl, top + 6, cx + cyl + bl - 4, top + 8, lo); L.rect(cx + cyl + bl - 2, top - 2, cx + cyl + bl, top, lo)
        L.rect(cx - 2, top, cx + cyl + 2, top + 2, sl); L.rect(cx - 2, top + 2, cx + 1, 24, sl); L.rect(cx, 22, cx + cyl + 6, 25, sl)
        L.rect(cx + 1, top + 2, cx + cyl, 22, mix(sl, '#ffffff', 0.15))
        for i in range(3): L.rect(cx + 2 + i * 5, top + 4, cx + 5 + i * 5, top + 7, lo); L.rect(cx + 2 + i * 5, 22 - 6, cx + 5 + i * 5, 22 - 3, lo)
        L.poly([(cx - 3, top + 1), (cx - 7, top - 3), (cx - 5, top - 4), (cx - 1, top)], lo); mz = cx + cyl + bl
        L.poly([(cx - 3, 24), (cx + 8, 24), (cx + 5 - ga, 42), (cx - 9 - ga, 41), (cx - 8, 30)], gr); L.poly([(cx - 3, 26), (cx + 2, 26), (cx - 1 - ga, 40), (cx - 7 - ga, 39)], mix(gr, '#ffffff', 0.2))
        L.line([(cx + 9, 25), (cx + 10, 31), (cx + 19, 31), (cx + 21, 25)], lo, 1); L.line([(cx + 14, 25), (cx + 13, 29)], hi, 1)
    else:
        if k == 'smg':
            L.rect(x0 - 2, top, mz, 22, body); L.rect(x0 - 2, top, mz, top + 1, mix(body, '#ffffff', 0.4)); L.rect(x0 + 4, top + 3, x0 + 14, top + 5, '#0a0b10'); L.rect(mz - 12, top + 2, mz - 2, top + 4, '#0a0b10')
            L.rect(x0 + 18, 22, x0 + 25, 22 + g.get('mag', 16), g.get('magc', STD)); L.rect(x0 + 18, 22 + g.get('mag', 16) - 2, x0 + 25, 22 + g.get('mag', 16), lo)
            if g.get('stock'): L.line([(x0 - 2, top + 1), (x0 - 14, top + 1), (x0 - 14, top + 8)], STD, 1)
        else:
            L.rect(x0, top, mz, 22, sl); L.rect(x0, top, mz, top + 1, hi); L.rect(x0, 21, mz, 22, lo)
            for i in range(4): L.rect(x0 + 2 + i * 2, top + 2, x0 + 3 + i * 2, 21, lo)
            L.rect(x0 + Ls // 2 - 2, top + 2, x0 + Ls // 2 + 6, top + 5, '#0a0b10'); L.rect(mz - 3, top - 1, mz - 1, top, lo); L.rect(x0 + 1, top - 1, x0 + 4, top, lo)
            if g.get('ports'):
                for i in range(3): L.rect(mz - 12 + i * 3, top + 1, mz - 10 + i * 3, top + 3, '#0a0b10')
            L.rect(x0 + 2, 22, mz - (2 if g.get('rail', 1) else 10), 26, body); L.rect(x0 + 2, 25, mz - 2, 26, mix(body, '#000000', 0.4))
            for i in range(3): L.rect(mz - 12 + i * 3, 24, mz - 11 + i * 3, 26, '#0a0b10')
        gx = x0 + (2 if k != 'smg' else 4)
        L.poly([(gx, 24), (gx + 12, 24), (gx + 10 - ga, 41), (gx - 2 - ga, 41)], gr); L.poly([(gx + 8, 24), (gx + 12, 24), (gx + 10 - ga, 41), (gx + 6 - ga, 41)], mix(gr, '#000000', 0.35))
        for i in range(4):
            for j in range(2): L.rect(gx + 2 + j * 3 - i * ga // 4, 28 + i * 3, gx + 3 + j * 3 - i * ga // 4, 29 + i * 3, mix(gr, '#ffffff', 0.3))
        L.rect(gx - 3 - ga, 41, gx + 11 - ga, 43, g.get('magc', STD))
        if g.get('ext'): L.rect(gx - 2 - ga - 1, 43, gx + 10 - ga - 1, 43 + g['ext'], g.get('magc', STD)); L.rect(gx - 2 - ga - 1, 43 + g['ext'] - 1, gx + 10 - ga - 1, 43 + g['ext'], lo)
        if g.get('drum'): L.ell([gx - 9 - ga, 38, gx + 13 - ga, 55], STD); L.ell([gx - 5 - ga, 42, gx + 9 - ga, 51], lo); L.ell([gx - 1 - ga, 45, gx + 5 - ga, 49], ST)
        L.line([(gx + 12, 26), (gx + 13, 32), (gx + 23, 32), (gx + 25, 26)], mix(body, '#000000', 0.2), 1); L.line([(gx + 17, 26), (gx + 16, 30)], hi, 1)
        bar = g.get('bar', 0)
        if bar: L.rect(mz, top + 2, mz + bar, top + 6, STD); L.rect(mz, top + 2, mz + bar, top + 3, ST)
        if g.get('comp'): L.rect(mz + bar - 1, top, mz + bar + 8, top + 8, lo); L.rect(mz + bar + 1, top, mz + bar + 2, top + 3, '#0a0b10'); L.rect(mz + bar + 4, top, mz + bar + 5, top + 3, '#0a0b10'); bar += 8
        if g.get('supp'):
            n = g['supp']; L.rect(mz + bar, top, mz + bar + n, top + 8, '#181a22'); L.rect(mz + bar, top, mz + bar + n, top + 1, '#4a4e63')
            for i in range(2, n, 4): L.rect(mz + bar + i, top + 1, mz + bar + i + 1, top + 8, '#0a0b10')
            bar += n
        if g.get('shroud'):
            n = g['shroud']; L.rect(mz, top + 1, mz + n, top + 9, '#181a22')
            for i in range(2, n - 1, 4): L.ell([mz + i, top + 3, mz + i + 3, top + 6], '#4a4e63')
            bar = max(bar, n)
        mz += bar
    if g.get('optic'):
        ox = x0 + (4 if k != 'rev' else 12); L.rect(ox, top - 6, ox + 10, top - 1, '#181a22'); L.rect(ox + 7, top - 5, ox + 9, top - 2, g['optic'], True)
    if g.get('laser'):
        lx = x0 + Ls - 12; L.rect(lx, 26, lx + 10, 30, '#181a22'); L.rect(lx + 9, 27, lx + 10, 29, g['laser'], True); L.line([(lx + 11, 28), (lx + 26, 28)], g['laser'], 1, True)
    if acc: L.rect(x0 + 10, top + (6 if k != 'rev' else 0), x0 + Ls - 6, top + (7 if k != 'rev' else 1), acc, True)
    if g.get('trim'): L.rect(x0, 22, x0 + Ls, 23, g['trim'])

G = lambda n, mode, am, cap, dmg, cr, **k: dict(n=n, mode=mode, am=am, cap=cap, dmg=dmg, cr=cr, **k)
GUNS = [
    G('VX-9 Kestrel', 'Semi', 'L', 15, 2, 0, L=32, acc='#29e6ff', note='Yours from the start'),
    G('Makarova PM-2', 'Semi', 'L', 8, 2, 300, L=26, h=7, slide=STD, grip='#6a2a1e', rail=0),
    G('Rugar LCP Whisper', 'Semi', 'L', 6, 1, 200, L=22, h=6, slide=BLK, supp=14, ga=3),
    G('Glauk G-47 Compact', 'Semi', 'L', 12, 2, 400, L=28, slide=BLK, body=POLY),
    G('Tokarin TT-77', 'Semi', 'L', 9, 3, 550, L=32, h=7, slide='#4a5468', grip='#3a2418', rail=0, bar=3),
    G('Baretto 98 Neon', 'Semi', 'L', 17, 2, 650, L=36, slide=NICK, grip=BLK, acc='#ff2e88', bar=3),
    G('Walthar PQ-Nine', 'Semi', 'L', 15, 2, 800, L=30, slide=BLK, supp=18, body='#3a3e52'),
    G('CZ Shade 3', 'Semi', 'L', 18, 2, 1100, L=38, slide='#2a3a6a', grip='#3d7bff', optic='#ff3b30', ports=1),
    G('SIGIL P-420', 'Semi', 'L', 17, 3, 1400, L=35, h=9, slide=FDE, body=FDE, grip='#8a744a', optic='#39ff7a'),
    G('H-Kay USP Dusk', 'Semi', 'L', 15, 3, 1600, L=34, h=9, slide=BLK, laser='#ff3b30', body='#30343f'),
    G('Kestrel VX-9B', 'Burst 3', 'L', 18, 2, 2000, L=34, acc='#ffb000', ext=4, comp=1),
    G('Baretto 93-R Triplet', 'Burst 3', 'L', 20, 2, 2200, L=38, slide=BLK, ext=6, bar=4, comp=1, grip='#5a3a24'),
    G('Glauk G-18 Stutter', 'Burst 3', 'L', 19, 2, 2600, L=30, slide=BLK, ext=10, ports=1, acc='#39ff7a'),
    G('Steyer TMP-3', 'Burst 3', 'L', 25, 2, 3000, k='smg', L=34, h=11, body='#30343f', mag=18, stock=1, bar=4),
    G('SIGIL P-Burst', 'Burst 2', 'L', 16, 3, 3400, L=36, h=9, slide=NICK, body=BLK, optic='#29e6ff', comp=1, ext=4),
    G('Skorpio vz.99', 'Auto', 'L', 20, 1, 2900, k='smg', L=30, h=9, body='#4a5468', mag=12, stock=1, bar=6, grip=WOOD),
    G('MACK-21', 'Auto', 'L', 30, 1, 3200, k='smg', L=28, h=12, body=BLK, mag=20, supp=20),
    G('Tek-Nine DC', 'Auto', 'L', 36, 1, 2500, k='smg', L=30, h=10, body='#23262f', mag=22, shroud=22),
    G('Ozi Pico', 'Auto', 'L', 32, 1, 3800, k='smg', L=34, h=12, body='#3a4a3a', mag=20, bar=5, grip='#2a3a2a'),
    G('Ingrid M-12', 'Auto', 'L', 34, 2, 4600, k='smg', L=38, h=11, body='#5a3a5a', mag=22, stock=1, bar=4, acc='#ff9ac8'),
    G('Glauk Drum 50', 'Auto', 'L', 50, 1, 5200, L=30, slide=BLK, drum=1, ports=1, optic='#ffb000'),
    G('Vektor CR-45', 'Auto', 'H', 25, 2, 6400, k='smg', L=36, h=13, body='#e8eef8', mag=18, magc='#3d7bff', bar=3, acc='#3d7bff', optic='#3d7bff', grip='#9aa6b8'),
    G('M2 Brute', 'Semi', 'H', 6, 4, 1800, L=38, h=11, slide='#5a4a3a', grip=WOOD, bar=4, rail=0),
    G('Mozer C-2096', 'Semi', 'H', 10, 3, 2800, k='smg', L=26, h=8, body='#4a5468', mag=10, bar=22, grip=WOOD, ga=8),
    G('Smith & Westin 686', 'Revolver', 'H', 6, 4, 2400, k='rev', slide=NICK, grip=WOOD, bar=22),
    G('Colter 2011 Longslide', 'Semi', 'H', 8, 4, 3600, L=46, h=9, slide=NICK, body=BLK, grip='#7a1f2a', ports=1, trim=GOLD),
    G('Minotaur Judge', 'Revolver', 'H', 5, 5, 4200, k='rev', slide=BLK, grip='#30343f', bar=16, h=10, acc='#ff3b30'),
    G('Desert Kestrel .50', 'Semi', 'H', 7, 5, 5000, L=46, h=12, slide=GOLD, body=GOLD, grip=BLK, bar=6, comp=1),
    G('Rhino-X 60', 'Revolver', 'H', 6, 5, 7000, k='rev', slide='#2a3a6a', grip='#3d7bff', bar=28, h=10, optic='#29e6ff', acc='#29e6ff'),
    G("Gray's Verdict", 'Semi', 'H', 5, 5, 12000, L=48, h=11, slide='#3a3e52', body='#23262f', grip='#d8dee8', bar=8, ports=1, trim=GOLD, laser='#ffb000', optic='#ffb000', note='Not for sale. Yet.'),
]
def gun_sheet():
    CW, CH = 240, 132; sh = Image.new('RGBA', (CW * 6, CH * 5))
    for i, g in enumerate(GUNS):
        L = Layer(110, 64); gun(L, g); im = L.final(1.0); im = im.crop(im.getbbox()); im = im.resize((im.width * 3, im.height * 3), Image.NEAREST)
        sh.alpha_composite(im, ((i % 6) * CW + (CW - im.width) // 2, (i // 6) * CH + (CH - im.height) // 2))
    sh.save(f'{OUT}/guns.png'); return sh

# ---------------- jackets and armour ----------------
def J(n, arm, cr, note, **k): d = dict(HERO); d.update(arm=k.get('coat', HERO['coat']), armd=k.get('coatd', HERO['coatd']), arml=k.get('coatl', HERO['coatl'])); d.update(k); return dict(n=n, pips=arm, cr=cr, note=note, st=d)
JACKETS = [
    J("Nine's amber trench", 1, 0, 'Yours from the start', ),
    J('Cropped bomber', 0, 250, 'Trendy. Stops nothing.', coat='#d8268a', coatl='#ff7ac0', coatd='#7a1050', lining='#29e6ff', tail=0.0),
    J('Vinyl raincoat', 0, 300, 'See-through, wipe-clean', coat='#6fd8e8', coatl='#d8fbff', coatd='#2a7f90', lining='#ffffff', tail=0.9),
    J('Dockside oilskin', 1, 500, 'Smells of the Port', coat='#3f5a3a', coatl='#7a9a6a', coatd='#1f2e1c', lining='#ffb000', tail=1.1),
    J('Velvet Row duster', 1, 900, 'Long, loud, Red Skirts cut', coat='#8a1f3a', coatl='#d8506a', coatd='#4a0f1e', lining='#ffd27a', tail=1.5),
    J('Courier shell', 2, 1400, 'Hi-vis over soft plates', coat='#e8d21e', coatl='#fff78a', coatd='#8a7a0a', lining='#23262f', tail=0.5),
    J('Kevlar-lined mac', 2, 1800, 'Looks like an accountant', coat='#8a8fa0', coatl='#c8cede', coatd='#4a4e5c', lining='#3d7bff', tail=1.0),
    J('Shrouded haori', 2, 2400, 'North cut, green lining', coat='#2c3552', coatl='#55608c', coatd='#161b2e', lining='#39ff7a', tail=0.8, torso='robe'),
    J('Ballistic trench Mk II', 3, 3600, 'Weave stops light rounds', coat='#1f3a6a', coatl='#4a7ac8', coatd='#0f1e3a', lining='#ff2e88', tail=1.2),
    J('Chrome-thread greatcoat', 3, 5200, 'Shines under neon', coat='#c3d2e2', coatl='#ffffff', coatd='#66798e', lining='#b18cff', tail=1.4),
    J('Riot longcoat', 4, 7800, 'Police surplus, badge removed', coat='#24408f', coatl='#7a9af0', coatd='#14224d', lining='#ffb000', tail=1.2),
    J("Gray's own", 5, 15000, 'Charcoal, gold lining', coat='#2a2d3a', coatl='#5a6078', coatd='#12141c', lining='#d8b04a', tail=1.5, torso='suit'),
]
def A(n, arm, cr, note, pat=None, fx=None, **k): d = dict(HERO); d.update(tail=0, torso='vest'); d.update(k); d.update(arm=k.get('arm', d['coat']), armd=k.get('armd', d['coatd']), arml=k.get('arml', d['coatl'])); return dict(n=n, pips=arm, cr=cr, note=note, st=d, pat=pat, fx=fx)
ARMOR = [
    A('Grey wool shirt', 0, 80, 'Warm. That is all.', coat='#7a8098', coatl='#a8aec4', coatd='#4a4e63'),
    A('Ugly winter sweater', 0, 120, 'Reindeer, snow, regret', pat=('#ffffff', '#1f8a3a'), coat='#c8202a', coatl='#ff5a5a', coatd='#7a1018'),
    A('Neon argyle knit', 0, 160, 'Bay Street fashion crime', pat=('#29e6ff', '#ffb000'), coat='#6a2a9a', coatl='#a05ad8', coatd='#3a1058'),
    A('Twin-plate shirt', 1, 900, 'Two chest plates sewn in', torso='armor', coat='#4a5a4a', coatl='#9aa6b8', coatd='#2a342a'),
    A('Twin-plate, carbon', 2, 1600, 'Lighter, black weave', torso='armor', coat='#23262f', coatl='#5a6478', coatd='#0e1016'),
    A('Full breastplate', 3, 3800, 'Shrugs off pipes and fists', torso='armor', coat='#8a93b8', coatl='#e8eef8', coatd='#4a5270', bulk=1.1),
    A('Gilded breastplate', 4, 6500, 'Syndicate lieutenant issue', torso='armor', coat='#b8902a', coatl='#ffe08a', coatd='#6a4a10', bulk=1.1),
    A('Aegis field', 5, 18000, 'Skin-tight force field', fx='field', torso='armor', coat='#23262f', coatl='#4a5270', coatd='#0e1016'),
]
def wear(item, cw=200, ch=240):
    st = item['st']; f = figure(IDLE, 0.4, 2, st); a = np.array(f)
    if item.get('pat'):
        c = rgb(st['coat'])[:3]; m = (a[..., 0] == c[0]) & (a[..., 1] == c[1]) & (a[..., 2] == c[2]); yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; p1, p2 = rgb(item['pat'][0])[:3], rgb(item['pat'][1])[:3]
        z = m & ((yy % 10 < 2) & (((xx // 2) + (yy // 2)) % 2 == 0)); a[z, :3] = p1; z = m & (yy % 10 == 5) | (m & (yy % 10 == 6) & ((xx // 3) % 2 == 0)); a[z, :3] = p2; f = Image.fromarray(a)
    cell = Image.new('RGBA', (cw, ch)); cell.alpha_composite(f, (cw // 2 - 116, ch - 236))
    if item.get('fx') == 'field':
        from scipy.ndimage import binary_dilation
        al = np.array(cell.split()[3]) > 0; big = binary_dilation(al, iterations=7); mid = binary_dilation(al, iterations=5); yy, xx = np.mgrid[0:ch, 0:cw]
        o = np.zeros((ch, cw, 4), float); o[big] = (60, 210, 255, 34)
        hexm = big & ~al & ((((xx + (yy // 6 % 2) * 5) % 10) == 0) | (yy % 6 == 0)); o[hexm] = (150, 240, 255, 70)
        shell = big & ~mid; o[shell] = (120, 235, 255, 150); rim = big & ~binary_dilation(al, iterations=6); o[rim] = (230, 252, 255, 235)
        sheen = big & (np.abs((xx - yy * 0.55) % 64 - 20) < 3); o[sheen, 3] = np.minimum(255, o[sheen, 3] + 70)
        ov = Image.fromarray(o.astype(np.uint8)); glow = Image.fromarray((o * [1, 1, 1, 0.8]).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4)); cell.alpha_composite(glow); cell.alpha_composite(ov)
        d = ImageDraw.Draw(cell); d.ellipse([cw // 2 + 1, ch - 126, cw // 2 + 8, ch - 119], fill=(230, 252, 255, 255), outline=(41, 230, 255, 255))
    return cell
def wear_sheet(items, name, cols):
    sh = Image.new('RGBA', (200 * cols, 240 * math.ceil(len(items) / cols)))
    for i, it in enumerate(items): sh.alpha_composite(wear(it), ((i % cols) * 200, (i // cols) * 240))
    sh.save(f'{OUT}/{name}.png'); return sh

if __name__ == '__main__':
    g = gun_sheet(); j = wear_sheet(JACKETS, 'jackets', 6); a = wear_sheet(ARMOR, 'armor', 4)
    for im, n in ((g, 'g'), (j, 'j'), (a, 'a')):
        bg = Image.new('RGB', im.size, (14, 17, 38)); bg.paste(im, (0, 0), im); bg.save(f'/tmp/gear_{n}.png')
    json.dump(dict(guns=[{k: v for k, v in x.items() if k in ('n', 'mode', 'am', 'cap', 'dmg', 'cr', 'note')} for x in GUNS], jackets=[{k: v for k, v in x.items() if k != 'st'} for x in JACKETS], armor=[{k: v for k, v in x.items() if k not in ('st', 'pat', 'fx')} for x in ARMOR]), open('/tmp/gear.json', 'w'))
