"""The seven streets at 1280x720, painted place by place. Each lot is one building or corner; a street is a row of them."""
from paint import *
NEON = {'port': ['#ff2e88', '#29e6ff', '#ffb000'], 'central': ['#3d7bff', '#e8f4ff', '#8fc0ff'], 'bay': ['#ff2e88', '#ff5a6e', '#ffb000', '#d070ff', '#29e6ff'], 'north': ['#39ff7a', '#ffcf8a', '#ff5a3c'], 'dmz': ['#ffb0d0', '#fff3c8', '#ff6a8a']}

LIM = [0]     # painting the kit: keep signs inside the first stretch of a ledge, so the game can cut it to any length
SD = [0]      # which of the two streets in a district this is: other names, other order
# ================= shared building shell =================
def lamps(c, gaps, cols, h, pole, r, every=380):
    last = -999
    for X in sorted(gaps):
        if X - last >= every and 30 < X < W - 50: lamp(c, X, r.choice(cols), h, pole, r.choice([-1, 1])); last = X

def shell(c, x, w, h, surf, col, r, lit, floors=True, rim=None, kinds=None, roof=True):
    """walls, roof edge, upstairs windows; the ground floor (134 px) is left to the lot"""
    top = B - h; SURF[surf](c, x, top, x + w, B, col, r); c.shade(x, top, x + w, B, 1.12, .78); c.grime(x, top, x + w, B - 130, r, max(4, w // 22))
    c.r(x, top, x + 2, B, lt(col, .12)); c.r(x + w - 5, top, x + w, B, dk(col, .5)); c.r(x - 5, top - 9, x + w + 5, top, lt(col, .1)); c.r(x - 5, top - 9, x + w + 5, top - 7, rim or lt(col, .4)); c.r(x - 3, top, x + w + 3, top + 4, dk(col, .6))
    if floors:
        y = top + 26
        while y + 62 < B - 150:
            n = max(1, int((w - 24) // 62)); gap = (w - n * 38) / (n + 1)
            for i in range(n): upwin(c, x + gap + i * (38 + gap), y, 38, 44, r, lit, dk(col, .6), r.choice(kinds) if kinds else None)
            c.r(x, y + 62, x + w - 5, y + 65, lt(col, .14)); c.r(x, y + 65, x + w - 5, y + 67, dk(col, .5)); y += 80
    if roof:
        q = r.random()
        if q < .35: X = x + r.randint(16, max(17, w - 60)); c.r(X + 4, top - 26, X + 8, top - 9, '#4a3c48'); c.r(X + 32, top - 26, X + 36, top - 9, '#4a3c48'); c.l([(X + 6, top - 26), (X + 34, top - 10)], '#3a2e3a', 2); c.l([(X + 34, top - 26), (X + 6, top - 10)], '#3a2e3a', 2); c.r(X - 2, top - 27, X + 42, top - 23, '#5a4a56'); c.r(X, top - 62, X + 40, top - 26, '#4a3640'); [c.r(X + i * 5, top - 62, X + i * 5 + 1, top - 24, '#22181e') for i in range(8)]; c.p([(X - 4, top - 62), (X + 44, top - 62), (X + 20, top - 80)], '#33283a'); c.r(X, top - 44, X + 40, top - 42, '#6a5a60')
        elif q < .7:
            X = x + r.randint(10, max(11, w - 30))
            for i in range(r.randint(2, 4)): h_ = r.randint(20, 54); c.r(X + i * 11, top - 9 - h_, X + i * 11 + 2, top - 9, '#4a4258'); c.r(X + i * 11 - 4, top - h_, X + i * 11 + 6, top - h_ + 2, '#4a4258')
            c.r(X + 11, top - 66, X + 13, top - 62, '#ff3b30', 1)
        else: ac(c, x + w * .5, top - 33, r, 40, 24, False); c.o(x + w * .2, top - 36, x + w * .2 + 26, top - 10, '#8a90a8'); c.o(x + w * .2 + 5, top - 34, x + w * .2 + 28, top - 12, '#3a3e54')
    return top

# ================= Lantern Bay =================
BAYW = ['#3e1434', '#331c42', '#481430', '#2c1840', '#3a1a2c', '#24203e', '#4a1c2a']
def b_bar(c, x, w, r, i):
    col = '#3c1232'; top = shell(c, x, w, r.choice([300, 340]), 'brick', col, r, '#ff9a6a', kinds=['curtain', 'who', 'dark', 'curtain'])
    c.r(x + 8, B - 116, x + w - 62, B - 30, '#0c0812'); c.glowbox(x + 12, B - 112, x + w - 66, B - 34, '#8a2048', .3, 1.1, .7)
    for j in range(2):
        y = B - 92 + j * 20; c.r(x + 14, y, x + w - 68, y + 2, '#e8a05a', .35)
        for q in range(x + 17, x + w - 74, 7): hh = r.randint(9, 16); k = r.choice(['#ffb84a', '#5ad0a0', '#ff6a8a', '#c8d8ff', '#a06aff']); c.r(q, y - hh + 3, q + 4, y, k, .25); c.r(q + 1, y - hh, q + 3, y - hh + 3, k, .2)
    for q in range(2 if w < 230 else 3): person(c, x + 40 + q * 52 + r.randint(-5, 5), B - 34, 60, '#14060f', r, r.choice([-1, 1]), r.choice([None, '#ffd27a', '#5affc8']))
    c.r(x + 8, B - 44, x + w - 62, B - 30, '#2a1018'); c.r(x + 8, B - 44, x + w - 62, B - 42, '#c87a4a'); tile(c, x + 2, B - 30, x + w - 54, B, '#4a1a30', r, 8)
    door(c, x + w - 48, B, 36, 96, '#5a1a2e', r, '#ff8a5a', 'OPEN'); awning(c, x + 2, x + w - 4, B - 146, ['#8a1a38', '#d8b8c0'], 20, 14)
    nm = ['RED SKIRTS', 'LAST CALL', 'THE TAB', 'NINE LIVES'][i % 4]; hsign(c, x + 14, B - 192, nm, '#ff2e88', 27); ring(c, x + w - 34, B - 205, 14, '#29e6ff', w=3); neon(c, [(x + w - 48, B - 226), (x + w - 34, B - 205), (x + w - 20, B - 226), (x + w - 48, B - 226)], '#ffb000', w=3); vsign(c, min(x + w - 14, W - 44), top + 30, 4, '#ff2e88', r)
def b_noodle(c, x, w, r, i):
    col = '#4a2420'; top = shell(c, x, w, 270, 'vplank', col, r, '#ffcf8a', kinds=['plant', 'curtain', 'bare', 'who'])
    c.r(x + 6, B - 122, x + w - 6, B, '#140a0e'); c.glowbox(x + 8, B - 120, x + w - 8, B - 44, '#e89a4a', .42, 1, .62)
    for q in range(5): X = x + 18 + q * (w - 40) / 5; c.r(X, B - 116, X + 15, B - 90, '#f0e4c8', .2); [c.r(X + 3, B - 112 + k * 5, X + 12 - k % 2 * 3, B - 110 + k * 5, '#8a2a20') for k in range(4)]
    person(c, x + w * .32, B - 44, 62, '#3a1a18', r, 1); person(c, x + w * .7, B - 44, 58, '#2c1418', r, -1, '#fff0c8'); [c.r(x + 20 + q * 36, B - 58, x + 40 + q * 36, B - 46, '#9aa0b8') for q in range(3)]; c.r(x + 2, B - 46, x + w - 2, B - 38, '#a8683a'); c.r(x + 2, B - 46, x + w - 2, B - 44, '#e0a468'); plank(c, x + 6, B - 38, x + w - 6, B, '#5a3022', r, 10, True)
    for q in range(int((w - 24) / 46)): X = x + 20 + q * 46; c.r(X, B - 26, X + 24, B - 21, '#b83a30'); c.r(X + 10, B - 21, X + 14, B - 2, '#8a90a8'); c.r(X + 4, B - 3, X + 20, B, '#5a607a')
    for q in range(int((w - 16) / 27)): X = x + 8 + q * 27; c.p([(X, B - 124), (X + 25, B - 124), (X + 25 + r.randint(-1, 1), B - 94), (X, B - 94 + r.randint(-2, 2))], '#a8283a'); c.r(X + 12, B - 124, X + 13, B - 94, '#6a1424'); kanji(c, X + 5, B - 118, 15, '#f0e0c8', r, .1)
    nm = ['NOODLES 24H', 'BROTH & SONS', 'SLURP', 'HOT WATER'][i % 4]; hsign(c, x + 16, B - 176, nm, '#ffb000', 25); [lantern(c, x + 8 + q * (w - 36), B - 130, '#ff5a30', 1.15) for q in (0, 1)]; steam(c, x + 50, B - 62, r, '#ffe0c0', 7, 76)
    c.r(x + w - 70, B - 216, x + w - 20, B - 190, '#f0e4c8'); c.p([(x + w - 64, B - 206), (x + w - 26, B - 206), (x + w - 34, B - 194), (x + w - 56, B - 194)], '#b83a30'); [c.l([(x + w - 58 + k * 6, B - 207), (x + w - 54 + k * 6, B - 213), (x + w - 52 + k * 6, B - 207)], '#c88a3a', 2) for k in range(4)]
def b_hotel(c, x, w, r, i):
    col = '#48162e'; top = shell(c, x, w, 400, 'tile', col, r, '#ff8fb0', rim='#ff8fb0', kinds=['curtain', 'dark', 'who', 'curtain', 'tv', 'curtain'])
    m = x + w / 2; c.r(m - 50, B - 118, m + 50, B, '#0e0812'); c.glowbox(m - 44, B - 112, m - 2, B, '#ffb08a', .42, 1.05, .7); c.glowbox(m + 2, B - 112, m + 44, B, '#ffb08a', .42, 1.05, .7); person(c, m + 24, B, 92, '#3a1020', r, -1); c.r(m - 40, B - 46, m - 8, B - 30, '#7a2a3a'); c.r(m - 36, B - 60, m - 12, B - 46, '#5a1c2c'); [c.r(m + k, B - 60, m + k + 3, B - 44, '#ffd27a', .3) for k in (-8, 5)]
    c.r(m - 74, B - 140, m + 74, B - 122, '#8a1c3c'); c.r(m - 74, B - 140, m + 74, B - 137, '#ff8fb0', .5); [c.o(m - 70 + k * 12, B - 128, m - 64 + k * 12, B - 122, '#fff0c0', .9) for k in range(12)]; [pipe(c, q, B - 122, B, '#c8a05a', 5, 60) for q in (m - 72, m + 66)]
    for s in (-1, 1): X = m + s * 92; c.r(X - 13, B - 16, X + 13, B, '#6a5a60'); [c.o(X - 15 + k * 5, B - 38 - k * 5 % 11, X - 2 + k * 5, B - 14, dk('#3f7a4a', k % 3 * .18)) for k in range(5)]
    for X in (x + 14, x + w - 52): upwin(c, X, B - 104, 36, 58, r, '#ff9ab8', dk(col, .6), r.choice(['curtain', 'dark', 'blind']))
    c.r(m - 2, B - 200, m + 2, B - 140, '#1a1018'); hsign(c, m - 80, B - 196, ['HOTEL BAY', 'HOTEL NO', 'THE HOURLY', 'HOTEL WHY'][i % 4], '#ff5a7e', 27, w=160)
    hx, hy = m, B - 222; neon(c, [(hx, hy + 18), (hx - 20, hy - 2), (hx - 18, hy - 14), (hx - 8, hy - 18), (hx, hy - 9), (hx + 8, hy - 18), (hx + 18, hy - 14), (hx + 20, hy - 2), (hx, hy + 18)], '#ff2e88'); vsign(c, min(x + w - 10, W - 46), top + 40, 6, '#ff8fb0', r, 20); ac(c, x + 12, B - 172, r)
def b_arcade(c, x, w, r, i):
    col = '#241c44'; top = shell(c, x, w, 310, 'panel', col, r, '#8a7aff', rim='#d070ff', kinds=['dark', 'tv', 'blind']); c.r(x + 6, B - 122, x + w - 6, B - 4, '#080612'); c.r(x + 10, B - 118, x + w - 10, B - 4, '#1c1040', .22)
    for q in range(x + 14, x + w - 40, 38):
        k = r.choice(['#ff2e88', '#29e6ff', '#ffb000', '#39ff7a', '#d070ff']); c.r(q, B - 92, q + 30, B - 4, '#14122a'); c.r(q, B - 92, q + 2, B - 4, k, .5); c.r(q + 2, B - 90, q + 28, B - 80, k, .75); c.r(q + 4, B - 76, q + 26, B - 52, mix(k, '#101030', .55), .5); [c.r(q + 6 + r.randint(0, 15), B - 74 + r.randint(0, 17), q + 9 + r.randint(0, 15), B - 70 + r.randint(0, 17), lt(k, .6), .8) for _ in range(5)]; c.p([(q, B - 48), (q + 30, B - 48), (q + 34, B - 40), (q - 4, B - 40)], '#2a2750'); c.r(q + 6, B - 47, q + 9, B - 42, '#ff3b4e', .5); c.r(q + 15, B - 46, q + 17, B - 43, '#ffd27a', .5); c.r(q + 20, B - 46, q + 22, B - 43, '#39ff7a', .5); c.r(q + 10, B - 26, q + 20, B - 14, '#0a0814')
    [person(c, x + 46 + q * 78, B - 2, 80, '#07050e', r, r.choice([-1, 1])) for q in range(int(w / 90))]; c.r(x + 4, B - 148, x + w - 4, B - 122, '#14102e'); [c.r(x + 8 + k * 8, B - 146 + (k % 2) * 18, x + 12 + k * 8, B - 142 + (k % 2) * 18, ['#ff2e88', '#ffb000', '#29e6ff'][k % 3], .9) for k in range(int((w - 16) / 8))]; c.t(x + w / 2, B - 146, ['INSERT DEBT', 'GAME OVER', 'CONTINUE? 9', 'ONE MORE GO'][i % 4], '#ffffff', 17, .7, mid=True)
    X, Y = x + 24, B - 218; G_ = ['...#####...', '..#######..', '.##.###.##.', '.#########.', '.###...###.', '..#######..', '...#...#...', '..##...##..']; [c.r(X + a * 5, Y + b * 5, X + a * 5 + 5, Y + b * 5 + 5, '#ffc83a', .9) for b, row in enumerate(G_) for a, ch in enumerate(row) if ch == '#']; c.t(X + 72, Y + 2, 'ARCADE', '#d070ff', 32, .8, stroke=1); c.t(X + 72, Y + 2, 'ARCADE', '#f4e0ff', 32, .5)
def b_pawn(c, x, w, r, i):
    col = '#3a2a1e'; top = shell(c, x, w, 290, 'brick', '#402232', r, '#ffcf8a', kinds=['blind', 'dark', 'curtain']); c.r(x + 8, B - 118, x + w - 60, B - 26, '#120c10'); c.glowbox(x + 12, B - 114, x + w - 64, B - 30, '#c8a05a', .34, 1.05, .55)
    X = x + 24
    while X < x + w - 90:
        k = r.randint(0, 4); y = B - 32
        if k == 0: c.o(X, y - 22, X + 20, y, '#a8482a'); c.o(X + 3, y - 34, X + 17, y - 16, '#a8482a'); c.r(X + 8, y - 66, X + 12, y - 28, '#3a2018'); c.o(X + 6, y - 20, X + 14, y - 12, '#1a0c08')
        elif k == 1: c.r(X, y - 24, X + 28, y, '#2a2c3a'); c.r(X + 3, y - 21, X + 20, y - 4, '#4a8ad8', .5); c.r(X + 23, y - 18, X + 26, y - 15, '#ffd27a')
        elif k == 2: c.r(X + 8, y - 44, X + 14, y - 20, '#c3d2e2'); c.r(X + 6, y - 24, X + 16, y - 18, '#ff8a1e', .4); c.r(X + 8, y - 18, X + 14, y - 4, '#8a98ac'); [c.r(X + 4 + q * 4, y - 54, X + 6 + q * 4, y - 43, '#c3d2e2') for q in range(4)]; c.r(X + 2, y - 4, X + 20, y, '#3a2a20')
        elif k == 3: [c.r(X + q * 7, y - 12 - q * 6, X + q * 7 + 6, y, '#d8a83a', .15) for q in range(3)]; c.o(X + 4, y - 50, X + 18, y - 36, '#ffd27a', .3); c.o(X + 7, y - 47, X + 15, y - 39, '#3a2a10')
        else: c.r(X, y - 34, X + 22, y - 20, '#7a2a3a'); c.r(X + 2, y - 18, X + 20, y, '#4a3a5a'); c.r(X + 8, y - 44, X + 14, y - 34, '#d8d2c0')
        c.r(X - 2, y - 70, X + 10, y - 62, '#efe6d2'); c.r(X, y - 67, X + 8, y - 65, '#c8202a'); X += 36
    [c.r(q, B - 114, q + 2, B - 30, '#0a080e') for q in range(x + 20, x + w - 66, 12)]; c.r(x + 12, B - 74, x + w - 64, B - 72, '#0a080e'); brick(c, x + 2, B - 26, x + w - 54, B, '#33182a', r); door(c, x + w - 48, B, 36, 98, '#3a4030', r, '#c8a05a', '24 H')
    for q in range(3): c.o(x + 30 + q * 17 - (q == 1) * 0, B - 214 + (q == 1) * 15, x + 44 + q * 17, B - 200 + (q == 1) * 15, '#ffb000', .9); c.o(x + 33 + q * 17, B - 211 + (q == 1) * 15, x + 39 + q * 17, B - 206 + (q == 1) * 15, '#fff0b0', .9)
    hsign(c, x + 92, B - 212, ['PAWN', 'WE BUY ARMS', 'SELL IT', 'REGRETS'][i % 4], '#ffb000', 27); c.r(x + 2, B - 146, x + w - 2, B - 124, '#1c1420'); c.t(x + w / 2, B - 146, ['CASH FOR LIMBS · NO QUESTIONS', 'YOUR LOSS, OUR WINDOW', 'FAIR PRICES, SOLD SEPARATELY', 'ASK ABOUT YOUR WATCH'][i % 4], '#ffd88a', 14, .4, mid=True)
def b_karaoke(c, x, w, r, i):
    col = '#40163c'; top = shell(c, x, w, 350, 'tile', col, r, '#ff8fe0', rim='#29e6ff', kinds=['who', 'who', 'tv', 'dark', 'curtain']); m = x + w * .36; c.r(m - 40, B - 116, m + 40, B, '#0c0812'); c.r(m - 36, B - 112, m + 36, B, '#5a1040', .2)
    for q in range(12): X = m - 36 + q * 6; c.r(X, B - 112, X + 6, B - 2 - (q * 5) % 7, mix('#c82a6a', '#3a0a28', .5 * (q % 2) + .1), .22)
    X = x + w * .36 + 54; c.r(X, B - 112, x + w - 14, B - 34, '#0c0812'); c.glowbox(X + 4, B - 108, x + w - 18, B - 38, '#3a5ae0', .4, 1, .7); person(c, X + 30, B - 38, 62, '#0c0a24', r, 1); c.l([(X + 44, B - 74), (X + 56, B - 82)], '#0c0a24', 6); c.o(X + 54, B - 88, X + 62, B - 80, '#e8f0ff', .5); [c.t(X + 76 + q * 20, B - 100 + (q % 2) * 18, '♪' if False else ['LA', 'AH', 'OH'][q % 3], '#a0c0ff', 12, .5) for q in range(max(0, int((w * .64 - 150) / 20)))]
    tile(c, X - 4, B - 34, x + w - 8, B, '#5a2450', r, 9); hsign(c, x + 14, B - 168, ['KARAOKE', 'SING, COWARD', 'OFF KEY', 'MIC DROP'][i % 4], '#29e6ff', 29); mx, my = x + w - 42, B - 172; c.o(mx - 11, my - 24, mx + 11, my - 2, '#29e6ff', .9); [c.r(mx - 9, my - 20 + q * 5, mx + 9, my - 19 + q * 5, '#0c3040') for q in range(4)]; neon(c, [(mx - 5, my), (mx - 3, my + 30), (mx + 3, my + 30), (mx + 5, my)], '#ffb000', w=3); vsign(c, min(x + w - 12, W - 44), top + 24, 5, '#29e6ff', r)
    poster(c, x + 6, B - 110, 26, 38, r, 'DUETS'); poster(c, x + 6, B - 66, 26, 38, r)
def b_tattoo(c, x, w, r, i):
    top = shell(c, x, w, 280, 'brick', '#2c1c38', r, '#8fe0d8', kinds=['dark', 'blind', 'who']); c.r(x + 8, B - 116, x + w - 58, B - 28, '#0a0a12'); c.glowbox(x + 12, B - 112, x + w - 62, B - 32, '#2a8a8a', .36, 1, .6)
    for q in range(x + 18, x + w - 84, 24): c.r(q, B - 108, q + 18, B - 84, '#e0d8c8', .1); k = r.randint(0, 2); (c.o(q + 4, B - 104, q + 14, B - 92, '#2a1a30') if k == 0 else c.p([(q + 9, B - 105), (q + 15, B - 88), (q + 3, B - 88)], '#a82a3a') if k == 1 else c.l([(q + 3, B - 88), (q + 8, B - 104), (q + 14, B - 90)], '#2a4a8a', 2))
    person(c, x + 60, B - 32, 54, '#06161a', r, 1); c.r(x + 82, B - 52, x + 126, B - 44, '#0a1c22'); c.r(x + 92, B - 44, x + 98, B - 32, '#0a1c22'); c.o(x + 74, B - 66, x + 90, B - 50, '#0a1c22'); c.r(x + 78, B - 74, x + 81, B - 62, '#e8f4ff', .8); brick(c, x + 2, B - 28, x + w - 54, B, '#241630', r); door(c, x + w - 46, B, 34, 96, '#1c2a34', r, '#2a9a9a', 'INK')
    sx, sy = x + 44, B - 190; neon(c, [(sx - 20, sy), (sx - 18, sy - 20), (sx, sy - 30), (sx + 18, sy - 20), (sx + 20, sy), (sx + 10, sy + 8), (sx + 10, sy + 18), (sx - 10, sy + 18), (sx - 10, sy + 8), (sx - 20, sy)], '#29e6ff', w=3); ring(c, sx - 8, sy - 6, 4, '#ff2e88', w=3); ring(c, sx + 8, sy - 6, 4, '#ff2e88', w=3); hsign(c, x + 78, B - 206, ['TATTOO', 'INK & DEBT', 'NO REFUNDS', 'SPELLCHECK'][i % 4], '#29e6ff', 26); tagart(c, x + 20, top + 92 if top < B - 300 else B - 158, r.choice(['SIX', 'HA HA', 'LIES', 'DUCKS']), '#ff5aa8', r, 26)
def b_shut(c, x, w, r, i):
    top = shell(c, x, w, 260, r.choice(['plank', 'brick']), r.choice(BAYW), r, '#ffb36b', kinds=['dark', 'dark', 'bare', 'blind']); shutter(c, x + 14, B - 112, x + w - 14, B, r.choice(['#4a4e66', '#5a3a4a', '#3a4a5a']), r, ['PAY UP', 'WHO ASKED', 'KURO IKE', 'GRAY = THIEF'][i % 4], r.choice(['#ff4fb0', '#39ff9a', '#ffb84a']))
    for q in range(4): poster(c, x + 12 + q * 31, B - 166 + r.randint(-3, 3), 26, 38, r, r.choice([None, 'LOST', 'SALE', 'MISSING', 'VOTE?'])); 
    ac(c, x + w - 54, B - 176, r); c.r(x + w - 64, B - 134, x + w - 18, B - 120, '#efe6d2'); c.t(x + w - 41, B - 136, 'TO LET', '#a82030', 13, mid=True)
def b_alley(c, x, w, r, i):
    """the dark gap between two places: stairs, pipes, wet walls, and somebody's cat"""
    c.r(x, B - 330, x + w, B, '#0b0712'); brick(c, x, B - 330, x + w, B, '#1a1020', r); c.shade(x, B - 330, x + w, B, .6, 1.15); c.r(x + w * .32, B - 330, x + w * .7, B, '#08060e'); c.glowbox(x + w * .36, B - 210, x + w * .66, B - 60, '#5a1c4a', .18, .3, 1.2); pipe(c, x + 8, B - 330, B, '#3a3448'); pipe(c, x + w - 16, B - 330, B, '#2e2a40', 5); k = r.randint(0, 2)
    if k == 0: bin_(c, x + 20, B, r); cat(c, x + 40, B - 47)
    elif k == 1: vending(c, x + w / 2 - 22, r, r.choice(['#ff2e88', '#29e6ff', '#ffb000']))
    else: [c.r(x + 16 + q * 9, B - 9 - q * 11, x + w - 14, B - q * 11, mix('#3a3048', '#000000', q * .07)) for q in range(6)]; lamp_ = (x + w / 2, B - 150); c.r(lamp_[0] - 8, lamp_[1], lamp_[0] + 8, lamp_[1] + 5, '#ffcf8a', .9)
    for q in range(int(w / 26)): lantern(c, x + 4 + q * 26, B - 232 + 8 * math.sin(math.pi * (q + .5) * 26 / w), ['#ff4a30', '#ff8a3a'][q % 2], .9)
    wires(c, x, B - 262, x + w, B - 250, 14, 3); steam(c, x + w * .6, B - 30, r, '#c8a0d8', 6, 90)
BAY = [b_bar, b_noodle, b_hotel, b_arcade, b_pawn, b_karaoke, b_tattoo, b_shut]
def bay(r, seg):
    c = Cv(); gp = []; x = 6; o = BAY[:]; random.Random(seg * 17 + 5 + SD[0] * 101).shuffle(o); i = 0
    while x < W - 120:
        f = o[i % len(o)]; w = {b_hotel: 300, b_arcade: 290, b_karaoke: 276, b_bar: 250, b_noodle: 252, b_pawn: 262, b_tattoo: 240, b_shut: 214}[f] + r.randint(-6, 14); g = r.randint(66, 96)
        if x + w > W - 20: w = W - 6 - x
        if w < 200: b_alley(c, x - 6, W - x + 6, r, i); break
        b_alley(c, x + w, min(g, W - x - w), r, i); f(c, x, w, r, SD[0] + seg + i // len(o)); gp.append(x + w + g / 2); x += w + g; i += 1
    lamps(c, [g - 24 for g in gp], ['#ff9ac8', '#ffcf8a'], 176, '#2c2036', r, 560)
    for X in range(-40, W, 340): bulbs(c, X, B - 300 - r.randint(0, 40), X + 330, B - 310 - r.randint(0, 40), 40, NEON['bay'], r)
    return c

# ================= the docks =================
BOXC = ['#8a3340', '#1f6b78', '#7a6620', '#3a4a8a', '#5a2f6e', '#2f6b4a', '#a8522a', '#5a6078']
def p_stack(c, x, w, r, i):
    nm = ['GRAY & CO', 'WEST PORT', 'FRAGILE (YOU)', 'MISTER G.', 'NOT GUNS', 'SHROUD LOG.', 'EMPTY?', 'RETURN TO PIKE', 'W.P.S.', 'OVERDUE']; r.shuffle(nm); k = 0
    for row in range(r.choice([2, 3, 3])):
        X = x + r.randint(0, 26) * (row > 0)
        while X + 190 <= x + w + 20 and (row < 2 or k < 5): box(c, X, B - row * 92, 200, 92, r.choice(BOXC), r, nm[k % 10] if r.random() < .8 else None, r.random() < .7); k += 1; X += 204 + (r.randint(20, 60) if row else 0)
    if r.random() < .6: tagart(c, x + 20, B - 70, r.choice(['STRIKE', 'PAY US', 'SIX WAS HERE', 'NO MORE']), r.choice(['#ffb000', '#ff4fb0', '#39ff9a']), r, 32)
    c.r(x + w - 30, B - 196, x + w - 24, B - 184, '#1a1c2c'); c.r(x + w - 40, B - 184, x + w - 14, B - 178, '#ffd27a', 1)
def p_ware(c, x, w, r, i):
    col = '#2c3050'; top = B - 300; c.r(x, top, x + w, B, col); [(c.r(X, top, X + 4, B, dk(col, .2)), c.r(X + 4, top, X + 5, B, lt(col, .1))) for X in range(int(x), int(x + w), 11)]; c.shade(x, top, x + w, B, 1.15, .75); c.grime(x, top, x + w, B - 120, r, 18); c.p([(x - 8, top), (x + w + 8, top), (x + w - 26, top - 34), (x + 26, top - 34)], '#20243e'); [c.l([(X, top), (X + 6, top - 33)], '#2e3458', 2) for X in range(int(x + 30), int(x + w - 30), 22)]; c.r(x - 8, top, x + w + 8, top + 5, '#4a5078'); N = int((w - 20) / 136)
    for q in range(N):
        X = x + 16 + q * 136; k = r.randint(0, 2); c.r(X - 5, B - 138, X + 113, B, '#12142a'); [c.r(X - 5 + (0 if s else 108), B - 138 + j * 16, X + 5 + (0 if s else 108), B - 130 + j * 16, '#d8a010') for s in (0, 1) for j in range(9)]
        if k == 0: shutter(c, X + 6, B - 124, X + 102, B, '#4a5270', r, r.choice([None, 'PAY DAY?', 'NO', 'KURO']), '#ffb000')
        else:
            c.r(X + 6, B - 124, X + 102, B, '#0c0e1e'); c.glowbox(X + 6, B - 124, X + 102, B, '#c88a4a', .3, .95, .4); [c.r(X + 10 + a * 22, B - 24 - b * 22, X + 31 + a * 22, B - 3 - b * 22, dk('#8a6a3a', .25 + .1 * ((a + b) % 3))) for a in range(4) for b in range(3 - a % 2)]; person(c, X + 84, B, 88, '#0a0a18', r, -1); c.r(X + 6, B - 124, X + 102, B - 104, '#4a5270'); [c.r(X + 6, B - 124 + j * 6, X + 102, B - 122 + j * 6, '#5a6284') for j in range(3)]
        c.r(X + 34, B - 176, X + 74, B - 146, '#d8a010'); c.t(X + 54, B - 181, str(seg_no(i, q)), '#14142a', 30, mid=True); c.r(X + 44, B - 196, X + 64, B - 190, '#1a1c2c'); c.r(X + 46, B - 190, X + 62, B - 186, '#ffe0a0', 1)
    c.t(x + w / 2, top + 26, ['WEST PORT SHIPPING', 'GRAY LOGISTICS', 'COLD CHAIN · HOT STUFF', 'PIER 7 · LOSSES'][i % 4], '#9aa4d0', 40, mid=True, fit=w - 40); [(c.r(X, top + 78, X + 44, top + 100, '#14162c'), [c.r(X + 2 + j * 11, top + 80, X + 11 + j * 11, top + 98, '#e0a860' if r.random() < .4 else '#20264a', .25) for j in range(4)]) for X in range(int(x + 20), int(x + w - 50), 66)]
def seg_no(i, q): return 10 + (i * 7 + q * 3) % 80
def p_ship(c, x, w, r, i):
    """a freighter tied up right behind the quay"""
    col = r.choice(['#5a1a28', '#16324a', '#1c2030']); y = B - 236; c.p([(x - 6, y - 26), (x + 40, y), (x + w, y), (x + w, B), (x + 44, B)], col); c.grime(x + 40, y, x + w, B, r, 40, .8); [c.r(x + 40, yy, x + w, yy + 1, dk(col, .35)) for yy in range(y + 30, B, 34)]; [c.r(X, y, X + 1, B, dk(col, .25)) for X in range(int(x + 90), int(x + w), 76)]; c.p([(x + 30, B - 52), (x + w, B - 52), (x + w, B), (x + 44, B)], '#7a2a22'); c.r(x + 32, B - 55, x + w, B - 52, '#d8d8e4'); c.r(x + 4, y - 4, x + w, y, lt(col, .4)); [(c.r(X, y - 30, X + 2, y, '#9aa0b8')) for X in range(int(x + 44), int(x + w), 22)]; c.r(x + 40, y - 30, x + w, y - 28, '#9aa0b8'); c.r(x + 40, y - 16, x + w, y - 15, '#6a7088')
    for X in range(int(x + 130), int(x + w - 30), 52): lit = r.random() < .5; c.o(X - 3, y + 36, X + 25, y + 64, '#8a90a8'); c.o(X, y + 39, X + 22, y + 61, '#ffcf8a' if lit else '#0c1020', .7 if lit else 0); (person(c, X + 11, y + 60, 20, '#1a0c0a', r) if lit and r.random() < .4 else None)
    c.t(x + 110, y + 84, ['MV SUNK COST', 'MV LATE FEE', 'SS PLAUSIBLE', 'MV NO COMMENT'][i % 4], '#e0e4f4', 42, fit=w - 150); c.t(x + 112, y + 134, 'WEST PORT · DO NOT BOARD', '#9aa0c0', 14, wt=600, fit=w - 150); c.o(x + 52, y + 40, x + 74, y + 62, '#0c0c16'); c.l([(x + 63, y + 50), (x + 63, y + 96)], '#6a7088', 4); c.l([(x + 50, y + 84), (x + 63, y + 98), (x + 76, y + 84)], '#8a90a8', 5)
    hx = x + w * .55; c.r(hx, y - 120, hx + w * .32, y - 30, '#8a92b0'); c.r(hx, y - 120, hx + w * .32, y - 114, '#c8d0e8'); c.grime(hx, y - 114, hx + w * .32, y - 30, r, 10); [c.glowbox(X, y - 104, X + 18, y - 84, '#ffd88a', .45) if r.random() < .7 else c.r(X, y - 104, X + 18, y - 84, '#1c2440') for X in range(int(hx + 8), int(hx + w * .32 - 20), 26)]; c.r(hx + 20, y - 176, hx + 52, y - 120, '#a82a30'); c.r(hx + 20, y - 164, hx + 52, y - 152, '#f0f0f4'); steam(c, hx + 36, y - 176, r, '#8a8ab0', 7, 60)
    for q in range(4): c.l([(x + 90 + q * 120, y + 2), (x + 70 + q * 120 + 20, B - 6)], '#b0a078', 2)
    for X in range(int(x + 50), int(x + w - 20), 96): c.o(X, B - 48, X + 34, B - 14, '#0e0f18'); c.o(X + 9, B - 39, X + 25, B - 23, col); c.r(X + 16, B - 74, X + 18, B - 46, '#4a4e66'); c.r(X + 58, B - 18, X + 74, B, '#1c1e30'); c.r(X + 54, B - 22, X + 78, B - 16, '#3a3e58')
def p_customs(c, x, w, r, i):
    top = shell(c, x, w, 250, 'panel', '#33406a', r, '#9ad8ff', rim='#29e6ff', kinds=['blind', 'dark', 'tv']); c.r(x + 12, B - 118, x + w - 74, B - 34, '#0a0e1e'); c.glowbox(x + 16, B - 114, x + w - 78, B - 38, '#5a90b8', .36, 1.05, .6); person(c, x + 56, B - 38, 64, '#0c1626', r, 1); c.r(x + 84, B - 62, x + 120, B - 38, '#122236'); c.r(x + 88, B - 59, x + 108, B - 45, '#5affc8', .6); [c.r(X, B - 100, X + 16, B - 78, '#e8e4d4', .1) for X in range(int(x + w - 150), int(x + w - 90), 22)]; c.r(x + 10, B - 36, x + w - 72, B - 28, '#8a94b8'); c.r(x + 2, B - 28, x + w - 62, B, '#26305a'); [c.p([(X, B - 24), (X + 14, B - 24), (X + 6, B - 6), (X - 8, B - 6)], '#d8a010') for X in range(int(x + 16), int(x + w - 80), 28)]
    door(c, x + w - 56, B, 38, 100, '#2a3a60', r, '#8ac8e8', 'NEXT'); hsign(c, x + 14, B - 164, ['CUSTOMS', 'DECLARE IT', 'PASSPORTS?', 'PORT AUTH.'][i % 4], '#29e6ff', 27); c.t(x + 18, B - 190, 'NOTHING TO DECLARE? TRY HARDER.', '#9ad8ff', 13, .3, fit=w - 30); c.r(x + w + 8, B - 46, x + w + 20, B, '#d8a010'); c.p([(x + w + 12, B - 48), (x + w + 16, B - 54), (x + w - 96, B - 132), (x + w - 100, B - 126)], '#f0f0f4'); [c.p([(x + w + 2 - q * 24, B - 61 - q * 17), (x + w - 9 - q * 24, B - 69 - q * 17), (x + w - 13 - q * 24, B - 63 - q * 17), (x + w - 2 - q * 24, B - 55 - q * 17)], '#d8303a') for q in range(4)]
def p_fence(c, x, w, r, i):
    """chain link, and the harbour behind it"""
    c.r(x, B - 96, x + w, B, '#0c1226'); [c.r((X := r.randint(int(x), int(x + w - 14))), (Y := B - r.randint(4, 90)), X + r.randint(5, 20), Y + 1, r.choice(['#ff8a6a', '#ffd27a', '#3a5a9a', '#2a3a6a']), .2) for _ in range(60)]; [c.r(X, B - 104 - r.randint(0, 8), X + 6, B - 96, '#1c2440') for X in range(int(x), int(x + w), 30)]
    for y in range(B - 112, B, 8): [c.r(X, y, X + 2, y + 2, '#5a6488') for X in range(int(x) + (y // 8 % 2) * 4, int(x + w), 8)]
    for X in range(int(x), int(x + w), 84): c.r(X, B - 132, X + 5, B, '#6a7498'); c.r(X, B - 132, X + 1, B, '#9aa4c8'); c.l([(X + 2, B - 130), (X + 12, B - 146)], '#6a7498', 3)
    c.r(x, B - 114, x + w, B - 111, '#7a84a8'); [c.l([(x, B - 136 - q * 5), (x + w, B - 136 - q * 5)], '#4a5478', 1) for q in range(3)]; [c.l([(X, B - 138), (X + 5, B - 148)], '#8a94b8', 1) for X in range(int(x), int(x + w), 11)]
    if w > 170: c.r(x + w * .3, B - 92, x + w * .3 + 108, B - 52, '#e8e4d4'); c.r(x + w * .3, B - 92, x + w * .3 + 108, B - 78, '#c8202a'); c.t(x + w * .3 + 54, B - 95, 'DANGER', '#ffffff', 14, mid=True); c.t(x + w * .3 + 54, B - 78, ['PAPERWORK', 'DEEP WATER', 'DOGS (TIRED)', 'UNPAID STAFF'][i % 4], '#1a1a2a', 15, mid=True, fit=100)
    for _ in range(2): X = x + r.randint(20, int(w - 30)); c.p([(X - 12, B - 118), (X, B - 126), (X + 9, B - 124), (X + 12, B - 120), (X, B - 114)], '#d8dcec'); c.r(X + 9, B - 125, X + 11, B - 123, '#0a0a14'); c.r(X + 12, B - 122, X + 17, B - 120, '#ffb000'); c.r(X, B - 115, X + 1, B - 111, '#ffb000')
def p_crane(c, x, w, r, i):
    col = '#c8741e'
    for X in (x + 16, x + w - 44):
        c.r(X, 60, X + 26, B - 24, dk(col, .35)); c.r(X, 60, X + 4, B - 24, col); [c.l([(X + 2, yy), (X + 24, yy + 40)], dk(col, .6), 3) for yy in range(70, B - 70, 40)]; c.r(X - 10, B - 26, X + 36, B - 8, '#2a2c40'); [c.o(X - 8 + q * 24, B - 16, X + 8 + q * 24, B, '#0e0f18') for q in range(2)]; [c.p([(X, B - 90 + q * 16), (X + 26, B - 98 + q * 16), (X + 26, B - 90 + q * 16), (X, B - 82 + q * 16)], '#14141e') for q in range(4)]
    c.r(x - 6, B - 352, x + w + 6, B - 326, col); c.r(x - 6, B - 352, x + w + 6, B - 348, lt(col, .3)); c.r(x - 6, B - 330, x + w + 6, B - 326, dk(col, .5)); [c.p([(X, B - 346), (X + 14, B - 346), (X + 6, B - 332), (X - 8, B - 332)], '#1a1a26') for X in range(int(x + 10), int(x + w), 28)]; m = x + w / 2; c.r(m - 84, B - 326, m - 20, B - 298, '#14162a'); c.t(m - 52, B - 328, f'CRANE {i * 3 % 9 + 1}', '#ffd8a0', 20, mid=True, fit=60); c.r(m - 2, B - 326, m, B - 190, '#8a90a8'); c.r(m + 8, B - 326, m + 10, B - 190, '#8a90a8'); c.r(m - 12, B - 192, m + 20, B - 176, '#d8a010'); c.l([(m + 4, B - 176), (m + 4, B - 160), (m + 14, B - 154), (m + 8, B - 146)], '#c8ccdc', 5); c.r(x + 50, B - 84, x + w - 54, B, '#171a30'); [box(c, x + 52, B, int(w - 110), 74, r.choice(BOXC), r, 'LAST ONE', False)]; c.r(x + 22, B - 360, x + 28, B - 352, '#ff3b30', 1)
def p_fish(c, x, w, r, i):
    c.r(x, B - 150, x + 5, B, '#4a3a30'); c.r(x + w - 5, B - 150, x + w, B, '#4a3a30'); c.r(x + 5, B - 140, x + w - 5, B - 40, '#0e1424'); c.glowbox(x + 5, B - 140, x + w - 5, B - 40, '#3a6a8a', .3, 1, .6); awning(c, x - 8, x + w + 4, B - 172, ['#2a6a9a', '#d8e4ee'], 24, 16); [lantern(c, x + 22 + q * (w - 60) / 2, B - 134, '#ffb84a', .9) for q in range(3)]; person(c, x + w * .3, B - 40, 66, '#0c1420', r, 1); person(c, x + w * .74, B - 40, 60, '#101a28', r, -1)
    for q in range(int((w - 30) / 22)): X = x + 18 + q * 22; k = r.choice(['#c8d4e4', '#e89a8a', '#9ab0c8']); c.r(X + 5, B - 142, X + 6, B - 112, '#8a90a8'); c.p([(X, B - 104), (X + 5, B - 114), (X + 11, B - 104), (X + 8, B - 84), (X + 12, B - 76), (X, B - 76), (X + 3, B - 84)], k); c.r(X + 4, B - 109, X + 6, B - 107, '#0a0a14')
    for q in range(int(w / 58)): X = x + 2 + q * 58; c.p([(X, B - 46), (X + 54, B - 46), (X + 50, B - 20), (X + 4, B - 20)], '#8a6a48'); c.r(X + 3, B - 52, X + 51, B - 44, '#d8ecf8', .15); [c.o(X + 4 + k * 9, B - 54 - k % 2 * 3, X + 16 + k * 9, B - 46, r.choice(['#e88a7a', '#9ab8d0', '#d8c8a0'])) for k in range(5)]; c.r(X + 20, B - 42, X + 42, B - 30, '#efe6d2'); c.t(X + 31, B - 43, r.choice(['9', '12', '40', '?']), '#a82030', 11, mid=True)
    c.r(x, B - 20, x + w, B, '#241a1c'); hsign(c, x + 18, B - 212, ['FRESH-ISH', 'FISH, PROBABLY', "TODAY'S FISH", 'GLOWS = GOOD'][i % 4], '#29e6ff', 25); steam(c, x + w * .5, B - 48, r, '#c8e4f4', 6, 40)
def p_tank(c, x, w, r, i):
    col = '#5a6488'; R = w / 2
    c.r(x + 6, B - 210, x + w - 6, B, col); c.mul(x + 6, B - 210, x + w - 6, B, lambda yy, xx, h, ww: .45 + .85 * np.sin(np.pi * np.clip(xx / ww * .9 + .02, 0, 1)) ** 1.2); c.o(x + 6, B - 232, x + w - 6, B - 190, lt(col, .12)); [c.r(x + 6, yy, x + w - 6, yy + 2, dk(col, .35)) for yy in range(B - 170, B, 42)]; c.grime(x + 6, B - 205, x + w - 6, B, r, 16); c.r(x + 6, B - 120, x + w - 6, B - 84, '#c8202a'); c.t(x + w / 2, B - 124, ['DO NOT LICK', 'FLAMMABLE', 'SOUP (NO)', 'FUEL'][i % 4], '#ffffff', 27, mid=True, fit=w - 40); X = x + w * .76; c.r(X, B - 226, X + 2, B, '#c8ccdc'); c.r(X + 14, B - 226, X + 16, B, '#c8ccdc'); [c.r(X, yy, X + 16, yy + 2, '#c8ccdc') for yy in range(B - 222, B, 10)]; [(c.r(a, B - 250, a + 2, B - 214, '#9aa0b8')) for a in range(int(x + 20), int(x + w - 12), 16)]; c.r(x + 18, B - 250, x + w - 14, B - 248, '#9aa0b8'); pipe(c, x + 16, B - 60, B, '#8a5a2a', 8); c.r(x - 20, B - 34, x + 20, B - 26, '#8a5a2a'); c.o(x - 4, B - 44, x + 12, B - 28, '#c8202a')
PORT = [p_stack, p_ware, p_ship, p_customs, p_fish, p_crane, p_tank, b_noodle, p_stack]
def port(r, seg):
    c = Cv(); gp = []; x = 10; o = PORT[:]; random.Random(seg * 23 + 2 + SD[0] * 101).shuffle(o); i = 0
    while x < W - 110:
        f = o[i % len(o)]; w = {p_stack: r.choice([210, 424]), p_ware: 436, p_ship: 560, p_customs: 270, p_fish: 236, p_crane: 330, p_tank: 210, b_noodle: 250}[f]; g = r.choice([26, 40, 180, 120])
        if x + w > W - 10: f = p_fence; w = W - x
        elif g > 60: p_fence(c, x + w, min(g, W - x - w), r, i)
        f(c, x, w, r, SD[0] + seg + i // len(o)); gp.append(x + w + g / 2); x += w + g; i += 1
    lamps(c, gp, ['#ffd27a'], 190, '#2e3458', r, 420)
    for X in range(-60, W, 520): wires(c, X, B - 330, X + 520, B - 350, 46, 2, '#141628') if r.random() < .5 else bulbs(c, X, B - 320, X + 500, B - 336, 50, NEON['port'], r, 30)
    return c

# ================= Data Row, where the police and the money live =================
def glassy(c, x, y0, w, y1, col, r, pw=46, ph=38, lit=.3, warm='#a8d0ff'):
    """a curtain wall: panes, reflections, a few people still at work"""
    c.r(x, y0, x + w, y1, dk(col, .5))
    for y in range(int(y0), int(y1), ph):
        for X in range(int(x), int(x + w), pw):
            a, b = min(x + w, X + pw) - 2, min(y1, y + ph) - 2; q = r.random()
            if q < lit: c.glowbox(X + 1, y + 1, a, b, '#e8b878' if r.random() < .35 else '#5a98e8', .26, 1, .6); c.r(X + 1, y + 1, a, y + 5, '#f0f8ff', .4); (person(c, X + pw * .5, b, ph * .68, '#0c1630', r) if r.random() < .22 and a - X > 30 else c.r(X + 6, b - 9, X + 20, b, dk(col, .55)))
            else: c.r(X + 1, y + 1, a, b, mix(col, '#000000', r.random() * .25)); c.p([(X + 6, y + 1), (min(a, X + 18), y + 1), (X + 4, b), (X + 1, b), (X + 1, y + 14)], lt(col, .1))
    c.r(x, y0, x + 2, y1, lt(col, .25))
def c_precinct(c, x, w, r, i):
    col = '#2a3c78'; top = B - 320; panel(c, x, top, x + w, B, col, r, 80, 34); c.shade(x, top, x + w, B, 1.15, .8); c.r(x - 10, top - 14, x + w + 10, top, '#8a9ad0'); c.r(x - 10, top - 14, x + w + 10, top - 11, '#d8e4ff'); c.r(x, top, x + w, top + 5, '#3d7bff', .9); m = x + w / 2
    for X in range(int(x + 20), int(x + w - 30), 62):
        if abs(X + 16 - m) < 62: continue
        c.r(X, top + 40, X + 32, B, '#8a98c8'); c.mul(X, top + 40, X + 32, B, lambda yy, xx, h, ww: .55 + .55 * np.sin(np.pi * np.clip(xx / ww * .85 + .05, 0, 1)) - .14 * (xx % 7 == 0)); c.r(X - 5, top + 32, X + 37, top + 44, '#a8b8e8'); c.r(X - 5, B - 16, X + 37, B, '#7a88b8'); c.r(X - 5, B - 16, X + 37, B - 13, '#b8c8f0')
    for X in range(int(x + 55), int(x + w - 60), 62):
        if abs(X + 12 - m) < 74: continue
        c.r(X, top + 62, X + 22, top + 130, '#0a1030'); c.glowbox(X + 2, top + 64, X + 20, top + 128, '#8fc0ff', .35, 1, .6) if r.random() < .6 else None; [c.r(X, top + 62 + q * 17, X + 22, top + 64 + q * 17, '#1c2a5a') for q in range(4)]; c.r(X, B - 110, X + 22, B - 44, '#0a1030'); [c.r(X + 3 + q * 6, B - 110, X + 5 + q * 6, B - 44, '#3a4a86') for q in range(4)]
    for s in (-1, 1): X = m + s * 86 - 17; c.p([(X, top + 50), (X + 34, top + 50), (X + 34, B - 120), (X + 17, B - 104), (X, B - 120)], '#1c3a9a'); c.r(X + 3, top + 50, X + 5, B - 122, '#ffd27a'); c.r(X + 29, top + 50, X + 31, B - 122, '#ffd27a'); c.o(X + 7, top + 80, X + 27, top + 100, '#ffd27a'); c.o(X + 11, top + 84, X + 23, top + 96, '#1c3a9a'); c.r(X + 15, top + 86, X + 19, top + 94, '#ffd27a')
    c.r(m - 56, B - 128, m + 56, B, '#0a1030'); c.glowbox(m - 50, B - 122, m - 2, B, '#a8d0ff', .5, 1, .6); c.glowbox(m + 2, B - 122, m + 50, B, '#a8d0ff', .5, 1, .6); person(c, m - 26, B, 90, '#0a1230', r, 1); c.r(m - 62, B - 136, m + 62, B - 126, '#a8b8e8'); [c.r(m - 70 + q * 6, B - 4 - 0 * q, m + 70 - q * 6, B, '#5a6aa0') for q in range(2)]
    c.r(m - 120, top + 8, m + 120, top + 36, '#0a1030'); c.t(m, top + 3, ['CENTRAL PRECINCT', 'C.P.D. · WE KNOW', 'HALL OF JUSTICE-ISH', 'C.P.D. COMPLAINTS'][i % 4], '#d8e8ff', 25, .6, mid=True, fit=232); [(c.r(X, top - 30, X + 2, top - 14, '#8a98c8'), c.r(X - 8, top - 34, X + 10, top - 26, '#c8d2f0'), c.r(X - 10, top - 32, X - 7, top - 28, '#ff3b30', 1)) for X in (x + 14, x + w - 16)]
def c_lobby(c, x, w, r, i):
    col = '#1a3a7a'; glassy(c, x, B - 420, w, B - 140, col, r); c.r(x - 6, B - 146, x + w + 6, B - 122, '#0c1434'); c.t(x + 8, B - 147, ['DEBT +900 000  HOPE -3.1', '41 EVICTIONS, 1 BIRTHDAY', 'BUY: FEAR  SELL: GRANDMA'][i % 3], '#ffb000', 18, .7, wt=600, mono=True, fit=w - 16)
    c.r(x, B - 122, x + w, B, '#0a1230'); c.glowbox(x + 6, B - 118, x + w - 6, B, '#7aa8e8', .34, 1, .5); m = x + w * .5; [c.r(X, B - 118, X + 3, B, '#16244e') for X in range(int(x + 6), int(x + w), 52)]; c.r(x + 20, B - 46, x + 110, B, '#1c2c5c'); c.r(x + 20, B - 48, x + 110, B - 43, '#e8f0ff'); person(c, x + 60, B - 44, 50, '#0c1630', r, 1); c.r(x + 78, B - 62, x + 98, B - 46, '#0c1630'); c.r(x + 80, B - 60, x + 96, B - 50, '#5affc8', .6); c.r(m - 42, B - 112, m + 42, B, '#0c1434'); c.glowbox(m - 38, B - 108, m + 38, B, '#b8dcff', .4, 1, .6); c.r(m - 2, B - 108, m + 2, B, '#0c1434'); c.p([(m - 2, B - 108), (m - 26, B - 102), (m - 26, B), (m - 2, B)], '#4a70b8'); c.p([(m + 2, B - 108), (m + 22, B - 100), (m + 22, B), (m + 2, B)], '#3a5a9a')
    for q in range(2): X = x + w - 86 + q * 40; c.r(X, B - 24, X + 30, B, '#3a4a7a'); [c.l([(X + 15, B - 24), (X + 15 + math.cos(a) * 24, B - 24 - abs(math.sin(a)) * 46)], dk('#3f8a5a', .1 + .2 * (k % 2)), 4) for k, a in enumerate((.5, 1, 1.5, 2.1, 2.7))]
    hsign(c, x + 18, B - 190, ['SHROUD', 'WP CREDIT', 'LEDGERLY', 'OMNIBUS'][i % 4], '#3d7bff', 26) if w > 200 else None
def c_screen(c, x, w, r, i):
    """a wall with one enormous screen on it"""
    col = '#16224e'; top = B - 380; panel(c, x, top, x + w, B, col, r, 70, 54); c.shade(x, top, x + w, B, 1.1, .75); c.r(x - 6, top - 8, x + w + 6, top, '#4a5a9a'); X0, Y0, X1, Y1 = x + 16, top + 26, x + w - 16, B - 152; c.r(X0 - 5, Y0 - 5, X1 + 5, Y1 + 5, '#060a1c'); k = i % 3
    if k == 0: c.glowbox(X0, Y0, X1, Y1, '#1c4ac8', .4, 1.1, .7); mx, my = (X0 + X1) / 2, (Y0 + Y1) / 2 - 12; c.p([(mx - 76, my), (mx - 30, my - 34), (mx + 30, my - 34), (mx + 76, my), (mx + 30, my + 34), (mx - 30, my + 34)], '#e8f2ff', .5); c.o(mx - 30, my - 30, mx + 30, my + 30, '#2a6aff', .6); c.o(mx - 13, my - 13, mx + 13, my + 13, '#060a1c'); c.o(mx - 10, my - 18, mx - 2, my - 10, '#ffffff', .9); c.t(mx, Y1 - 40, 'WE SEE YOU. HELLO.', '#ffffff', 26, .6, mid=True, fit=X1 - X0 - 20)
    elif k == 1: c.glowbox(X0, Y0, X1, Y1, '#c8202a', .32, 1, .6); c.t((X0 + X1) / 2, Y0 + 2, 'WANTED', '#ffffff', 44, .6, mid=True, fit=X1 - X0 - 20); mx = (X0 + X1) / 2; c.r(mx - 44, Y0 + 56, mx + 44, Y1 - 36, '#f0e4d0', .1); person(c, mx, Y1 - 36, 74, '#2a1a24', r); c.t(mx, Y0 + 68, '?', '#ffb000', 34, .3, mid=True); c.t(mx, Y1 - 37, 'OWES 900 000', '#ffe0a0', 24, .6, mid=True, fit=X1 - X0 - 20)
    else: c.glowbox(X0, Y0, X1, Y1, '#0c6a7a', .34, 1, .7); [c.t(X0 + 14, Y0 + 8 + q * 36, s, ['#ffffff', '#ffd27a', '#8fe8ff', '#ffffff'][q], 30, .6, fit=X1 - X0 - 24) for q, s in enumerate(['CITIZEN:', 'COMPLY', 'OR FILL IN', 'FORM 27-B'])]
    for y in range(int(Y0), int(Y1), 4): c.a(X0, y, X1, y + 1, '#000018', .3)
    c.r(X0 - 5, Y1 + 5, X1 + 5, Y1 + 9, '#3a4a86'); [c.r(X, Y1 + 9, X + 6, B - 110, '#0c1434') for X in (X0 + 20, X1 - 26)]; n = int((w - 40) / 64)
    for q in range(n): X = x + 24 + q * 64; c.r(X, B - 104, X + 46, B - 20, '#0c1434'); c.glowbox(X + 3, B - 101, X + 43, B - 40, ['#3d7bff', '#ffb000', '#8fc0ff'][q % 3], .3, 1, .5); c.t(X + 23, B - 99, r.choice(['PAY', 'FINE', 'QUEUE', 'TAX', 'SORRY']), '#ffffff', 14, .4, mid=True, fit=38); [c.r(X + 8, B - 76 + j * 9, X + 36 - j * 6, B - 72 + j * 9, '#e8f4ff', .2) for j in range(3)]; c.r(X + 8, B - 34, X + 38, B - 28, '#5a6aa0'); c.r(X + 30, B - 33, X + 36, B - 30, '#39ff7a', .6)
def c_metro(c, x, w, r, i):
    c.r(x, B - 190, x + w, B - 150, '#22336e'); c.r(x, B - 190, x + w, B - 186, '#a8c0ff'); [c.r(X, B - 150, X + 8, B, '#3a4a86') for X in (x + 6, x + w - 14)]; c.r(x + 14, B - 150, x + w - 14, B, '#070b1e'); c.glowbox(x + 14, B - 150, x + w - 14, B - 30, '#3a62a8', .22, .5, 1.1); tile(c, x + w * .62, B - 146, x + w - 16, B, '#2a427e', r, 9)
    for q in range(8): c.r(x + 26, B - 6 - q * 9, x + 26 + (w * .56) * (1 - q * .07), B - q * 9, mix('#5a72b0', '#0a1030', q / 9)); c.r(x + 26, B - 6 - q * 9, x + 26 + (w * .56) * (1 - q * .07), B - 4 - q * 9, '#8aa8e8')
    c.l([(x + 30, B - 44), (x + w * .56, B - 112)], '#c8d2f0', 4); person(c, x + w * .42, B - 42, 82, '#050818', r, 1); ring(c, x + 34, B - 170, 13, '#ff3b4e', w=4); c.t(x + 56, B - 186, ['DATA ROW', 'PENALTY SQ.', 'MIND GAPS', 'LINE 9'][i % 4], '#e8f0ff', 25, .5, fit=w - 70); c.r(x + w * .66, B - 128, x + w - 24, B - 50, '#e8ecf8', .12); [c.l([(x + w * .68, B - 118 + q * 14), (x + w * .8, B - 110 + q * 12), (x + w - 28, B - 120 + q * 18)], ['#ff3b4e', '#3d7bff', '#39c06a', '#ffb000'][q], 3) for q in range(4)]
def c_data(c, x, w, r, i):
    """servers behind glass, blinking about you"""
    col = '#14204a'; top = shell(c, x, w, 310, 'panel', col, r, '#5ab8ff', rim='#3d7bff', kinds=['blind', 'dark', 'tv', 'dark']); c.r(x + 8, B - 128, x + w - 8, B - 8, '#050818'); c.glowbox(x + 12, B - 124, x + w - 12, B - 10, '#123a7a', .25, 1, .6)
    for X in range(int(x + 16), int(x + w - 40), 40): c.r(X, B - 116, X + 32, B - 10, '#0a1024'); c.r(X, B - 116, X + 2, B - 10, '#2a4a8a'); [(c.r(X + 4, y, X + 28, y + 6, '#16223e'), [c.r(X + 6 + k * 5, y + 2, X + 8 + k * 5, y + 4, r.choice(['#39ff7a', '#39ff7a', '#29e6ff', '#ffb000', '#ff3b4e', '#16223e']), .9) for k in range(4)]) for y in range(B - 112, B - 18, 9)]
    person(c, x + w * .5, B - 8, 88, '#03050f', r, -1); c.r(x + w * .5 + 14, B - 62, x + w * .5 + 34, B - 48, '#03050f'); c.r(x + w * .5 + 16, B - 60, x + w * .5 + 32, B - 50, '#a8e0ff', .7); hsign(c, x + 14, B - 172, ['YOUR DATA', 'COLD STORAGE', 'SIGMA VAULT', 'IT REMEMBERS'][i % 4], '#29e6ff', 24); ac(c, x + w - 60, B - 176, r); pipe(c, x + w - 14, top, B, '#3a4a86', 7)
def c_bus(c, x, w, r, i):
    c.r(x, B - 148, x + w, B - 138, '#5a6aa8'); c.r(x, B - 148, x + w, B - 146, '#c8d8ff'); [c.r(X, B - 138, X + 5, B, '#4a5a98') for X in (x + 4, x + w - 72, x + w - 9)]; c.r(x + 10, B - 134, x + w - 76, B - 16, '#122048'); c.p([(x + 30, B - 134), (x + 60, B - 134), (x + 20, B - 16), (x + 10, B - 16), (x + 10, B - 50)], '#1e3266'); c.glowbox(x + w - 66, B - 134, x + w - 10, B - 16, r.choice(['#ff5a8a', '#ffb000', '#39c8a0']), .42, 1, .7); c.t(x + w - 38, B - 130, ['ARMS', 'SOUP', 'GUILT', 'LOANS'][i % 4], '#ffffff', 19, .5, mid=True, fit=52); person(c, x + w - 38, B - 34, 58, '#1a1030', r); c.r(x + w - 62, B - 32, x + w - 14, B - 20, '#ffffff', .3)
    c.r(x + 18, B - 34, x + w - 84, B - 28, '#8a9ad0'); [c.r(X, B - 28, X + 5, B, '#4a5a98') for X in (x + 28, x + w - 100)]; person(c, x + 50, B - 4, 74, '#080c20', r, 1); c.r(x + w + 10, B - 170, x + w + 14, B, '#5a6aa8'); c.r(x + w - 2, B - 170, x + w + 28, B - 130, '#1c3a9a'); c.t(x + w + 13, B - 169, '9', '#ffffff', 28, .2, mid=True)
def c_bank(c, x, w, r, i):
    col = '#3a4470'; top = shell(c, x, w, 270, 'panel', col, r, '#ffe0a0', rim='#ffd27a', kinds=['blind', 'dark', 'bare']); m = x + w * .36; c.r(x + 10, B - 126, x + w * .68, B - 6, '#0c1022'); c.glowbox(x + 14, B - 122, x + w * .68 - 4, B - 10, '#b89a5a', .3, 1, .55); R = 46; c.o(m - R, B - 70 - R, m + R, B - 70 + R, '#6a7498'); c.o(m - R + 6, B - 70 - R + 6, m + R - 6, B - 70 + R - 6, '#9aa4c8'); c.o(m - R + 14, B - 70 - R + 14, m + R - 14, B - 70 + R - 14, '#5a6488'); [c.r(m + math.cos(a) * (R - 5) - 3, B - 73 + math.sin(a) * (R - 5), m + math.cos(a) * (R - 5) + 3, B - 67 + math.sin(a) * (R - 5), '#2a3050') for a in np.arange(0, 6.2, .785)]; [c.l([(m, B - 70), (m + math.cos(a) * 24, B - 70 + math.sin(a) * 24)], '#d8dcf0', 4) for a in (.5, 2.1, 3.6, 5.2)]; c.o(m - 7, B - 77, m + 7, B - 63, '#ffd27a', .3)
    for q in range(2): X = x + w * .72 + q * (w * .28 - 10) / 2; c.r(X, B - 104, X + 32, B - 6, '#1c3a8a'); c.r(X + 4, B - 98, X + 28, B - 76, '#8fe8ff', .6); c.r(X + 4, B - 98, X + 28, B - 92, '#ffffff', .6); c.r(X + 6, B - 70, X + 26, B - 58, '#0a1030'); [c.r(X + 8 + a * 6, B - 68 + b * 5, X + 12 + a * 6, B - 65 + b * 5, '#c8d8ff') for a in range(3) for b in range(2)]; c.r(X + 6, B - 50, X + 26, B - 46, '#0a0a14'); c.r(X + 2, B - 118, X + 30, B - 106, '#ffb000', .7); c.t(X + 16, B - 120, 'ATM', '#14142a', 12, mid=True)
    hsign(c, x + 14, B - 176, ['SOLID BANK', 'BANK OF NO', 'TRUST US INC.', 'FIRST & FINAL'][i % 4], '#ffd27a', 26)
def c_gap(c, x, w, r, i):
    c.r(x, B - 300, x + w, B, '#070b1e'); glassy(c, x, B - 300, w, B - 60, '#0e1a40', r, 30, 30, .08); c.shade(x, B - 300, x + w, B, .7, 1.1); c.r(x, B - 60, x + w, B, '#0c1434'); k = r.randint(0, 3)
    if k == 0 and w > 50: vending(c, x + w / 2 - 22, r, '#3d7bff')
    elif k == 1: [(c.p([(x + 8 + q * 40, B), (x + 14 + q * 40, B - 34), (x + 36 + q * 40, B - 34), (x + 42 + q * 40, B)], '#8a94b8'), c.r(x + 14 + q * 40, B - 30, x + 36 + q * 40, B - 22, '#ffb000'), c.r(x + 20 + q * 40, B - 42, x + 28 + q * 40, B - 34, '#3d7bff', 1)) for q in range(max(1, int(w / 44)))]
    elif k == 2: c.r(x + w / 2 - 2, B - 150, x + w / 2 + 2, B, '#4a5a98'); c.r(x + w / 2 - 16, B - 156, x + w / 2 + 4, B - 148, '#c8d2f0'); c.r(x + w / 2 - 19, B - 154, x + w / 2 - 15, B - 150, '#ff3b30', 1); poster(c, x + w / 2 - 13, B - 100, 26, 38, r, 'CCTV', '#e8ecf8')
    else: c.r(x + 8, B - 8, x + w - 8, B, '#2a3a6a'); steam(c, x + w / 2, B - 8, r, '#a8c8ff', 8, 130)
CENT = [c_precinct, c_lobby, c_screen, c_metro, c_data, c_bank, c_bus]
def central(r, seg):
    c = Cv(); gp = []; x = 12; o = CENT[:]; random.Random(seg * 31 + 4 + SD[0] * 101).shuffle(o); i = 0
    while x < W - 120:
        f = o[i % len(o)]; w = {c_precinct: 520, c_lobby: 300, c_screen: 320, c_metro: 270, c_data: 290, c_bank: 310, c_bus: 236}[f] + r.randint(-8, 12); g = r.randint(56, 104)
        if x + w > W - 14:
            f = next((q for q, v in ((c_data, 280), (c_bus, 230)) if x + v < W - 14 and q is not f), None)
            if not f: c_gap(c, x, W - x, r, i); break
            w = min(W - 14 - x, 290)
        c_gap(c, x + w, min(g, W - x - w), r, i); f(c, x, w, r, SD[0] + seg + i // len(o)); gp.append(x + w + g / 2); x += w + g; i += 1
    lamps(c, [g - 26 for g in gp], ['#cfe4ff'], 200, '#2b3b78', r, 460)
    for X in range(-60, W, 640): wires(c, X, B - 352, X + 640, B - 372, 30, 2, '#0a1030')
    return c

# ================= Shiro-Mon, the temple quarter =================
MAPLE = ('#5a1410', '#a8281a', '#e8552a', '#ffb36b'); PINE = ('#0e2c22', '#1c5238', '#3a8a54', '#9ad08a'); SAKURA = ('#7a2f5e', '#c85a8c', '#f094b8', '#ffdcea'); WILLOW = ('#24463a', '#47774f', '#86b866', '#d8f0a0')
def n_hall(c, x, w, r, i):
    c.r(x - 8, B - 18, x + w + 8, B, '#4a4c5a'); c.r(x - 8, B - 18, x + w + 8, B - 15, '#8a8ca0'); [c.r(X, B - 15, X + 2, B, '#2c2e3a') for X in range(int(x), int(x + w), 34)]; top = B - 150; plank(c, x, top, x + w, B - 18, '#3a251a', r, 10); n = int((w - 20) / 46); m = (w - n * 46) / 2
    for q in range(n):
        X = x + m + q * 46; on = r.random() < .75; c.r(X + 2, top + 18, X + 44, B - 22, '#1e120c'); (c.glowbox(X + 4, top + 20, X + 42, B - 46, '#ffcf8a', .36, 1, .68) if on else c.r(X + 4, top + 20, X + 42, B - 46, '#6a5a48')); [c.r(X + 4, yy, X + 42, yy + 1, '#2a1a10') for yy in range(top + 32, B - 46, 13)]; [c.r(xx, top + 20, xx + 1, B - 46, '#2a1a10') for xx in range(int(X + 13), int(X + 42), 10)]; c.r(X + 4, B - 44, X + 42, B - 24, '#4a3020')
        if on and r.random() < .35: person(c, X + 22, B - 46, 66, '#6a3a1c', r, r.choice([-1, 1]))
    c.r(x - 2, top + 8, x + w + 2, top + 18, '#5a3622'); [c.r(X, top, X + 8, B - 18, '#5a2018') for X in (x, x + w - 8)]; [c.r(X, top + 2, X + 6, top + 10, '#c8883a') for X in range(int(x + 8), int(x + w - 6), 16)]; roof(c, x, x + w, top + 4, 62, '#26333e', 34, 14); [lantern(c, X, top + 18, '#ff5a30', 1.15) for X in (x - 20, x + w + 2)]
    if r.random() < .5: m = x + w / 2; c.r(m - 62, top - 30, m + 62, top - 6, '#1a120e'); c.t(m, top - 33, ['QUIET PLEASE', 'SHOES OFF', 'NO GODS TODAY', 'TEMPLE OF NO'][i % 4], '#ffcf8a', 19, .4, mid=True, fit=116)
def n_gate(c, x, w, r, i):
    top = B - 210; m = x + w / 2; [c.r(X, top, X + 24, B, '#8a2420') or c.shade(X, top, X + 24, B, 1.15, .7) for X in (x + 10, m - 64, m + 40, x + w - 34)]; [c.r(X - 4, B - 14, X + 28, B, '#4a4c5a') for X in (x + 10, m - 64, m + 40, x + w - 34)]; c.r(m - 40, top + 34, m + 40, B, '#0c0a0c'); c.glowbox(m - 40, top + 34, m + 40, B, '#3a6a5a', .2, .3, 1)
    for s in (-1, 1): a = m + (-40 if s < 0 else 18); c.r(a, top + 34, a + 22, B, '#5a1a18'); [c.o(a + 4 + k * 8, top + 50 + j * 26, a + 9 + k * 8, top + 55 + j * 26, '#d8a83a') for k in range(2) for j in range(6)]
    [stonelamp(c, m + q, B - 0, '#9affc8', .7) for q in (0,)]; 
    for X0, X1 in ((x + 34, m - 64), (m + 64, x + w - 34)):
        c.r(X0, top + 34, X1, B, '#14100e'); mx = (X0 + X1) / 2; c.p([(mx - 26, B), (mx - 30, B - 70), (mx - 16, B - 96), (mx + 16, B - 96), (mx + 30, B - 70), (mx + 26, B)], '#5a3a2a'); c.o(mx - 15, B - 126, mx + 15, B - 94, '#6a4630'); c.r(mx - 9, B - 114, mx - 4, B - 110, '#39ff7a', .9); c.r(mx + 4, B - 114, mx + 9, B - 110, '#39ff7a', .9); c.p([(mx - 12, B - 124), (mx - 20, B - 140), (mx - 5, B - 127)], '#d8c8a0'); c.p([(mx + 12, B - 124), (mx + 20, B - 140), (mx + 5, B - 127)], '#d8c8a0'); c.r(mx - 8, B - 104, mx + 8, B - 101, '#e8e0d0'); c.l([(mx + 30, B - 130), (mx + 34, B)], '#8a6a3a', 4); [c.r(xx, top + 34, xx + 3, B, '#6a2018') for xx in range(int(X0), int(X1), 13)]
    c.r(x, top + 14, x + w, top + 34, '#a82c24'); c.r(x, top + 14, x + w, top + 17, '#e05a48'); [c.r(X, top + 2, X + 9, top + 14, '#2a6a5a') for X in range(int(x + 4), int(x + w - 8), 20)]; [c.r(X + 1, top + 3, X + 8, top + 6, '#d8a83a') for X in range(int(x + 4), int(x + w - 8), 20)]; roof(c, x, x + w, top + 6, 76, '#1e3a3c', 44, 18); [lantern(c, X, top + 36, '#ff4a30', 1.9) for X in (m - 17,)]
def n_torii(c, x, w, r, i):
    for q in range(5): c.r(x + 14 + q * 9, B - (q + 1) * 9, x + w - 14 - q * 9, B - q * 9, mix('#6a6c7c', '#2a2c38', q * .12)); c.r(x + 14 + q * 9, B - (q + 1) * 9, x + w - 14 - q * 9, B - (q + 1) * 9 + 2, '#a0a2b4')
    c.glowbox(x + w * .28, B - 170, x + w * .72, B - 45, '#1e6a5a', .16, .1, 1); tori(c, x + w * .25, w * .5, 150, '#9a2030', B - 45); tori(c, x + 6, w - 12, 236, '#d1303e'); [stonelamp(c, X, B, '#ffd27a', 1.0) for X in (x - 4, x + w + 4)]
def n_tea(c, x, w, r, i):
    top = B - 138; c.r(x, top, x + w, B, '#2a1a12'); c.glowbox(x + 8, top + 10, x + w - 8, B - 30, '#e8a860', .36, 1, .6); c.o(x + w * .66, top + 20, x + w * .66 + 50, top + 70, '#8a4a20'); c.o(x + w * .66 + 4, top + 24, x + w * .66 + 46, top + 66, '#1c4a44', .1); [c.l([(x + w * .66 + 25, top + 24), (x + w * .66 + 8 + q * 11, top + 62)], '#8a4a20', 2) for q in range(4)]
    c.r(x - 6, B - 34, x + w + 6, B - 26, '#8a5a34'); c.r(x - 6, B - 34, x + w + 6, B - 32, '#d09a60'); [c.r(X, B - 26, X + 7, B, '#4a2e1e') for X in range(int(x), int(x + w), 56)]; c.r(x, B - 26, x + w, B, '#1a100c'); [c.r(X, B - 26, X + 7, B, '#4a2e1e') for X in range(int(x), int(x + w), 56)]
    for X, f in ((x + w * .24, 1), (x + w * .5, -1)): c.p([(X - 24, B - 34), (X - 16, B - 62), (X + 16, B - 62), (X + 24, B - 34)], '#3a1c16'); c.o(X - 10, B - 84, X + 10, B - 62, '#3a1c16'); c.o(X - 5, B - 91, X + 5, B - 81, '#3a1c16'); c.r(X + f * 18 - 4, B - 62, X + f * 18 + 4, B - 54, '#e8f0e0', .2)
    c.r(x + w * .33, B - 46, x + w * .41, B - 34, '#1a1010'); c.o(x + w * .33 + 2, B - 62, x + w * .33 + 20, B - 44, '#2a2a30'); steam(c, x + w * .37, B - 62, r, '#e8f0d8', 6, 60); n = int((w - 10) / 32); [(c.p([(x + 5 + q * 32, top + 8), (x + 35 + q * 32, top + 8), (x + 35 + q * 32, top + 42), (x + 5 + q * 32, top + 42 + r.randint(-3, 2))], '#1f5a4a'), kanji(c, x + 12 + q * 32, top + 15, 17, '#d8f0e0', r, .15)) for q in range(n)]; roof(c, x, x + w, top + 8, 48, '#4a3a2c', 30, 8); vsign(c, x + w + 6, top + 20, 3, '#39ff7a', r)
def n_garden(c, x, w, r, i):
    [c.r((X := x + r.randint(0, int(w))), B - r.randint(3, 14), X + 2, B, r.choice(['#2f6b3a', '#4a8a4a', '#6aa85a'])) for _ in range(int(w / 3))]; c.o(x + w * .3, B - 12, x + w * .95, B + 8, '#12403e'); c.o(x + w * .32, B - 10, x + w * .93, B + 6, '#1f7a70', .3); [c.r((X := x + w * r.uniform(.38, .86)), B - 7 + r.randint(0, 5), X + r.randint(6, 16), B - 5 + r.randint(0, 4), r.choice(['#ff8a3c', '#9ae8d0', '#e8fff4']), .3) for _ in range(9)]
    for q in range(5): X = x + w * .28 + q * w * .17 + r.randint(-6, 6); c.o(X, B - r.randint(14, 30), X + r.randint(26, 46), B + 6, '#4a4e5e'); c.o(X + 4, B - 14, X + 20, B - 4, '#6a6e80')
    tree(c, x + w * .2, r.randint(130, 170), r.randint(66, 84), r.choice([MAPLE, MAPLE, PINE]), r, r.randint(-14, 20)); stonelamp(c, x + w * .62, B - 4, '#9affc8', 1.05); tree(c, x + w * .88, r.randint(110, 140), 56, r.choice([PINE, MAPLE]), r, -12)
def n_bell(c, x, w, r, i):
    top = B - 196; c.r(x - 6, B - 30, x + w + 6, B, '#4a4c5a'); [(c.r(x - 6, yy, x + w + 6, yy + 1, '#2c2e3a')) for yy in range(B - 30, B, 10)]; [c.r(X, B - 30, X + 1, B, '#2c2e3a') for X in range(int(x), int(x + w), 22)]; c.r(x - 6, B - 30, x + w + 6, B - 27, '#8a8ca0'); [(c.p([(X, top), (X + 12, top), (X + 12 + s * 8, B - 30), (X + s * 8, B - 30)], '#6a3a24')) for X, s in ((x + 14, -1), (x + w - 26, 1))]; c.r(x, top + 8, x + w, top + 20, '#7a4428'); m = x + w / 2; c.r(m - 3, top + 20, m + 3, top + 34, '#3a3a40'); c.p([(m - 22, top + 48), (m - 14, top + 34), (m + 14, top + 34), (m + 22, top + 48), (m + 28, top + 108), (m - 28, top + 108)], '#4a6a5a'); c.mul(m - 29, top + 33, m + 30, top + 109, lambda yy, xx, h, ww: .6 + .7 * np.sin(np.pi * np.clip(xx / ww * .8 + .05, 0, 1))); [c.r(m - 27, top + yy, m + 27, top + yy + 2, '#2c4a3c') for yy in (56, 88)]; c.o(m - 6, top + 66, m + 6, top + 78, '#8ab89a'); c.r(m + 40, top + 62, m + w * .5 + 24, top + 72, '#8a5a34'); [c.r(X, top + 20, X + 1, top + 62, '#d8c8a0') for X in (m + 48, m + w * .5 + 10)]; roof(c, x, x + w, top + 12, 56, '#26333e', 30, 14)
def n_ema(c, x, w, r, i):
    """wishes on little wooden boards"""
    c.r(x, B - 130, x + w, B - 122, '#8a2420'); c.p([(x - 12, B - 128), (x + w + 12, B - 128), (x + w - 6, B - 146), (x + 6, B - 146)], '#26333e'); c.l([(x - 12, B - 128), (x + w + 12, B - 128)], '#5a7a84', 3); [c.r(X, B - 130, X + 8, B, '#8a2420') for X in (x + 4, x + w - 12)]; [c.r(x + 10, y, x + w - 10, y + 3, '#5a3622') for y in (B - 108, B - 74, B - 40)]; W_ = ['RICH', 'SLEEP', 'A LEG', 'LUCK', 'HER', 'OUT', 'RAIN', 'MERCY', 'WIN', 'NO WAR', 'TEETH', '+1']
    for y in (B - 105, B - 71, B - 37): [(c.r(X + 13, y - 3, X + 15, y + 4, '#c8202a'), c.p([(X, y + 8), (X + 14, y + 2), (X + 28, y + 8), (X + 28, y + 26), (X, y + 26)], mix('#d8b07a', '#8a5a34', r.random() * .5)), c.t(X + 14, y + 6, r.choice(W_), '#4a2010', 11, mid=True, fit=25)) for X in range(int(x + 16), int(x + w - 40), 32)]
    c.r(x + w + 16, B - 44, x + w + 66, B, '#6a4428'); [c.r(X, B - 44, X + 3, B - 36, '#2a1a10') for X in range(int(x + w + 20), int(x + w + 62), 7)]; c.r(x + w + 16, B - 46, x + w + 66, B - 43, '#a8683a'); c.t(x + w + 41, B - 32, 'PAY', '#ffcf8a', 18, mid=True)
def n_bamboo(c, x, w, r, i):
    for layer, (col, n) in enumerate((('#123a2a', w / 11), ('#1f5f3c', w / 17), ('#3a8a54', w / 30))):
        for _ in range(int(n)):
            X = x + r.uniform(0, w - 8); hh = r.randint(220, 400) - layer * 20; ww = 4 + layer * 2; sw = r.randint(-14, 14); c.p([(X, B), (X + ww, B), (X + ww + sw, B - hh), (X + sw, B - hh)], col); [c.l([(X + sw * q / hh, B - q), (X + ww + sw * q / hh, B - q)], dk(col, .5), 2) for q in range(18, hh, 30)]; (c.l([(X + 1, B), (X + 1 + sw, B - hh)], lt(col, .3), 1) if layer else None)
            for _ in range(5): q = hh * r.uniform(.35, 1); a, b = X + sw * q / hh, B - q; s = r.choice([-1, 1]); [c.p([(a, b), (a + s * r.randint(14, 30), b + r.randint(4, 18)), (a + s * 6, b + 4)], lt(col, r.random() * .25)) for _ in range(3)]
    for q in range(r.randint(2, 4)): X = x + 24 + q * 46; s = r.uniform(.85, 1.15); c.o(X - 12 * s, B - 52 * s, X + 12 * s, B - 28 * s, '#8a8ca0'); c.p([(X - 14 * s, B - 6), (X - 11 * s, B - 32 * s), (X + 11 * s, B - 32 * s), (X + 14 * s, B - 6)], '#7a7c90'); c.p([(X - 13 * s, B - 30 * s), (X + 13 * s, B - 30 * s), (X + 9 * s, B - 16 * s), (X - 9 * s, B - 16 * s)], '#d1283a'); c.r(X - 6 * s, B - 42 * s, X - 2 * s, B - 41 * s, '#2a2c38'); c.r(X + 2 * s, B - 42 * s, X + 6 * s, B - 41 * s, '#2a2c38'); c.r(X - 16 * s, B - 7, X + 16 * s, B, '#4a4c5a'); c.r(X + 15 * s, B - 12, X + 20 * s, B - 2, '#ffcf8a', .8)
def n_wall(c, x, w, r, i):
    top = B - 168; c.r(x, top, x + w, B - 26, '#8a8678'); c.grime(x, top, x + w, B - 26, r, 24, .8); c.shade(x, top, x + w, B - 26, .85, .6); c.r(x, B - 26, x + w, B, '#3e404e'); [c.r(X, B - 26 + 13 * (X // 30 % 2), X + 28, B - 14 + 13 * (X // 30 % 2), '#50525f') for X in range(int(x), int(x + w - 20), 30)]; [c.r(X, top, X + 7, B - 26, '#5a3622') for X in range(int(x), int(x + w), 72)]; roof(c, x, x + w, top + 4, 20, '#26333e', 8, 2); pipe(c, x + 20, top + 14, B, '#2a3a40', 6)
    nm = ['NO SPIRITS AFTER 10', 'PRAY QUIETLY', 'GHOSTS: USE SIDE DOOR', 'ENLIGHTENMENT ->'][i % 4]; c.t(x + w / 2, top + 22, nm, '#39ff7a', 24, .9, mid=True, fit=w - 60, stroke=1); c.t(x + w / 2, top + 22, nm, '#d8ffe4', 24, .5, mid=True, fit=w - 60)
NORTH = [n_hall, n_gate, n_torii, n_tea, n_garden, n_bell, n_ema, n_bamboo, n_wall]
def north(r, seg):
    c = Cv(); gp = []; x = 46; o = NORTH[:]; random.Random(seg * 37 + 1 + SD[0] * 101).shuffle(o); i = 0
    while x < W - 130:
        f = o[i % len(o)]; w = {n_hall: 300, n_gate: 380, n_torii: 210, n_tea: 260, n_garden: 300, n_bell: 180, n_ema: 190, n_bamboo: 220, n_wall: 280}[f] + r.randint(-6, 16)
        if x + w > W - 40: f = n_bamboo; w = W - 20 - x
        f(c, x, w, r, SD[0] + seg + i // len(o)); g = {n_ema: 120, n_gate: 84, n_hall: 80}.get(f, 64); 
        if r.random() < .6 and x + w + g < W - 20: stonelamp(c, x + w + g * .55, B, r.choice(['#ffd27a', '#9affc8']), .95)
        gp.append(x + w + g / 2); x += w + g; i += 1
    for _ in range(W // 6): X = r.randint(0, W - 4); c.r(X, B - r.randint(2, 8), X + 2, B, r.choice(['#2f6b3a', '#4a8a4a']))
    for X in range(-40, W, 420):
        wires(c, X, B - 322, X + 420, B - 322, 34, 1, '#14100c'); [lantern(c, X + 20 + q * 42, B - 318 + 34 * math.sin(math.pi * (q + .7) / 10), ['#ff5a3c', '#ffcf6a'][q % 2], .95) for q in range(10)]
    for _ in range(40): X, Y = r.randint(0, W - 4), r.randint(B - 300, B - 20); c.r(X, Y, X + 2, Y + 2, '#d8ff8a', 1)
    return c

# ================= Temple Park, the Quiet Mile =================
def grassy(c, x, w, r, n=1.0):
    for _ in range(int(w / 3 * n)): X = x + r.randint(0, int(w)); h = r.randint(3, 14); c.l([(X, B), (X + r.randint(-3, 3), B - h)], r.choice(['#3f6a3a', '#5a8a4a', '#86b866', '#2f5236']), 2)
    for _ in range(int(w / 14 * n)): X = x + r.randint(0, int(w)); h = r.randint(7, 17); c.l([(X, B), (X, B - h)], '#3f6a3a', 1); c.o(X - 3, B - h - 4, X + 3, B - h + 2, r.choice(['#ffb0d0', '#fff3c8', '#ff6a8a', '#c8a0ff', '#ffffff'])); c.r(X, B - h - 2, X + 1, B - h, '#ffb000')
def d_garage(c, x, w, r, i):
    top = shell(c, x, w, 236, 'brick', '#5a4a60', r, '#ffcf8a', rim='#ffb000', kinds=['plant', 'bare', 'curtain']); c.r(x + 10, B - 128, x + w * .66, B, '#120e1a'); c.glowbox(x + 14, B - 112, x + w * .66 - 4, B, '#e89a50', .36, 1, .55); [c.r(x + 14, B - 126 + q * 5, x + w * .66 - 4, B - 123 + q * 5, '#7a7088') for q in range(4)]; X = x + 32; c.r(X, B - 46, X + 92, B - 20, '#2f6a7a'); c.p([(X + 18, B - 46), (X + 30, B - 64), (X + 64, B - 64), (X + 78, B - 46)], '#2f6a7a'); c.p([(X + 24, B - 47), (X + 33, B - 60), (X + 46, B - 60), (X + 46, B - 47)], '#0e2030'); [(c.o(a, B - 30, a + 22, B - 8, '#0a0a12'), c.o(a + 6, B - 24, a + 16, B - 14, '#8a90a8')) for a in (X + 10, X + 62)]; c.r(X + 6, B - 8, X + 88, B, '#4a4256'); person(c, X + 112, B, 78, '#2a1420', r, -1)
    [c.r(x + 20 + q * 11, B - 100, x + 23 + q * 11, B - 84 - q % 3 * 4, '#3a2c34') for q in range(9)]; door(c, x + w * .74, B, 36, 96, '#3a5a5a', r, '#ffcf8a', 'FIXED'); hsign(c, x + 14, B - 178, ["SOCKET'S", 'LEGS & BRAKES', 'WILL IT RUN', 'SPARE PARTS'][i % 4], '#ffb000', 26); [(c.o(x + w - 26, B - 20 - q * 15, x + w + 6, B - 4 - q * 15, '#16161f'), c.o(x + w - 16, B - 15 - q * 15, x + w - 4, B - 9 - q * 15, '#3a3e52')) for q in range(3)]
def d_clinic(c, x, w, r, i):
    top = shell(c, x, w, 300, 'tile', '#8a88a8', r, '#c8f4ff', rim='#5affb0', kinds=['blind', 'plant', 'dark', 'bare', 'curtain']); m = x + w / 2; c.r(m - 56, B - 126, m + 56, B, '#1c2030'); c.glowbox(m - 52, B - 122, m + 52, B, '#a8f0e0', .42, 1, .62); c.r(m - 2, B - 122, m + 2, B, '#1c2030'); person(c, m - 26, B, 88, '#2a4a50', r, 1); c.r(m + 12, B - 40, m + 46, B - 34, '#4a6a70'); c.r(m + 12, B - 60, m + 16, B, '#4a6a70'); [ (c.r(a - 5, B - 190, a + 5, B - 160, '#39ff9a', .9), c.r(a - 15, B - 180, a + 15, B - 170, '#39ff9a', .9)) for a in (m,)]; hsign(c, m + 30 if w > 250 else x + 8, B - 190, 'E.R.', '#ff4a50', 22); c.t(m, B - 154, ['FREE CLINIC', 'MOSTLY HARMLESS', 'IT MIGHT STING', 'BRING YOUR ARM'][i % 4], '#f0fff8', 20, .4, mid=True, fit=w - 30); [(c.r(X, B - 24, X + 42, B, '#6a5a60'), leaves(c, X + 21, B - 32, 24, WILLOW, r, .6, .5)) for X in (x + 8, x + w - 52)]
def d_grove(c, x, w, r, i):
    grassy(c, x, w, r, 1.4); k = r.random(); tree(c, x + w * .5, r.randint(150, 200), r.randint(84, 104), SAKURA if k < .7 else WILLOW, r, r.randint(-16, 16), '#3a2230'); X = x + w * .5 + r.choice([-1, 1]) * 74; c.r(X - 40, B - 26, X + 40, B - 21, '#a8683a'); c.r(X - 40, B - 50, X + 40, B - 43, '#a8683a'); c.r(X - 40, B - 38, X + 40, B - 33, '#8a5230'); [c.r(a, B - 50, a + 5, B, '#4a3430') for a in (X - 34, X + 29)]
    if r.random() < .5: person(c, X, B - 22, 46, '#3a2440', r, 1)
    else: cat(c, X + 10, B - 26, '#e8d8c0', '#39a070')
def d_mural(c, x, w, r, i):
    top = B - 190; c.r(x, top, x + w, B, '#8a7a90'); panel(c, x, top, x + w, B, '#7a6c84', r, 92, 190); k = i % 3; m = x + w / 2
    if k == 0: c.o(m - 70, top + 22, m + 70, top + 162, '#ff9a6a'); c.o(m - 54, top + 38, m + 54, top + 146, '#ffc88a'); [c.p([(m + q * 40 - 46, B - 12), (m + q * 40, top + 90 + abs(q) * 14), (m + q * 40 + 46, B - 12)], mix('#4a3a8a', '#c05a90', (q + 2) / 4)) for q in (-2, 2, -1, 1, 0)]
    elif k == 1: c.o(m - 46, top + 24, m + 46, top + 130, '#e8a888'); c.p([(m - 54, top + 70), (m - 48, top + 14), (m + 10, top + 4), (m + 58, top + 34), (m + 60, top + 150), (m + 34, top + 150), (m + 40, top + 60), (m - 10, top + 44), (m - 38, top + 90)], '#3a8a9a'); c.r(m - 24, top + 78, m - 8, top + 84, '#2a1a30'); c.r(m + 12, top + 78, m + 28, top + 84, '#2a1a30'); c.r(m - 10, top + 108, m + 14, top + 112, '#b83a4a'); [c.o(m - 120 + q * 30, top + 130 - q % 2 * 16, m - 96 + q * 30, top + 154 - q % 2 * 16, ['#ffb0d0', '#ffd88a', '#a8e0c0'][q % 3]) for q in range(9)]
    else: [c.p([(x + 8 + q * 34, B - 14), (x + 30 + q * 34, top + 30 + (q * 37) % 60), (x + 52 + q * 34, B - 14)], ['#ff6a8a', '#ffb000', '#5ac8a0', '#6a8aff', '#c86ad8'][q % 5]) for q in range(int((w - 50) / 34))]
    c.grime(x, top, x + w, B, r, 30, .84); c.shade(x, top, x + w, B, 1, .72); tagart(c, x + 20, B - 62, ['QUIET MILE', 'NO GUNS HERE', 'STILL OURS', 'BE KIND OR ELSE'][i % 4], '#fff3c8', r, 34); c.r(x - 4, top - 8, x + w + 4, top, '#b8a8b8'); [c.o((X := x + r.randint(0, int(w - 20))), top - 18, X + 26, top + r.randint(4, 26), r.choice(['#4a7a4a', '#5a8a4a', '#3a5f3a'])) for _ in range(9)]; grassy(c, x, w, r, .8)
def d_bus(c, x, w, r, i):
    """a city bus that retired into catering"""
    col = '#c8803a'; c.r(x, B - 142, x + w, B - 18, col); c.r(x, B - 142, x + w, B - 136, lt(col, .4)); c.r(x, B - 62, x + w, B - 54, '#f0e4d0'); c.grime(x, B - 136, x + w, B - 20, r, 14); [c.glowbox(X, B - 126, X + 44, B - 72, '#ffe0a0', .4, 1, .65) for X in range(int(x + 12), int(x + w - 96), 52)]; [c.r(X + 46, B - 126, X + 50, B - 72, dk(col, .5)) for X in range(int(x + 12), int(x + w - 96), 52)]; person(c, x + 70, B - 72, 46, '#4a2a1c', r, 1, '#ffffff'); person(c, x + 132, B - 72, 42, '#4a2a1c', r, -1); c.r(x + w - 88, B - 128, x + w - 52, B - 20, '#2a1c20'); c.glowbox(x + w - 84, B - 124, x + w - 56, B - 22, '#ffe0a0', .35, 1, .6); c.r(x + w - 44, B - 122, x + w - 8, B - 74, '#8fd0e8', .2); awning(c, x + 8, x + w - 98, B - 154, ['#5a9a7a', '#f0e8d8'], 20, 14); [(c.o(X, B - 38, X + 38, B, '#14121c'), c.o(X + 11, B - 27, X + 27, B - 11, '#8a8498')) for X in (x + 30, x + w - 140)]; c.r(x + w - 10, B - 48, x + w - 2, B - 38, '#fff3a8', .8); hsign(c, x + 24, B - 190, ['CAFE 9', 'LAST STOP', 'BEANS', 'TIPS PLEASE'][i % 4], '#ffb0d0', 25)
    for q in range(2): X = x - 62 - q * 0 + q * 24; (c.r(X, B - 34, X + 40, B - 30, '#e8d8c0'), c.r(X + 18, B - 30, X + 22, B, '#4a4256')) if q == 0 else None
def d_green(c, x, w, r, i):
    c.glowbox(x + 4, B - 130, x + w - 4, B - 24, '#8ad8a0', .3, 1, .6); n = int(w / 30)
    for q in range(n): X = x + 14 + q * 30; (leaves(c, X + 8, B - 58 - r.randint(0, 26), r.randint(18, 28), r.choice([WILLOW, PINE, SAKURA]), r, .8, .45), c.r(X, B - 34, X + 18, B - 24, '#a8562e'))
    c.r(x, B - 24, x + w, B, '#7a6c84'); brick(c, x, B - 24, x + w, B, '#7a5a5a', r); [c.r(X, B - 132, X + 3, B - 24, '#e0dcea') for X in range(int(x), int(x + w), 36)]; c.r(x, B - 82, x + w, B - 79, '#e0dcea'); c.p([(x - 4, B - 130), (x + w + 4, B - 130), (x + w - 34, B - 178), (x + 34, B - 178)], '#3a6a5a'); c.glowbox(x + 36, B - 174, x + w - 36, B - 134, '#a8e8b8', .22, .9, .7); [c.l([(x + q * w / 7, B - 130), (x + 34 + q * (w - 68) / 7, B - 178)], '#e0dcea', 3) for q in range(8)]; c.r(x - 4, B - 133, x + w + 4, B - 129, '#f4f0fa'); c.r(x + w / 2 - 54, B - 118, x + w / 2 + 54, B - 96, '#2a3a30'); c.t(x + w / 2, B - 122, ['DO NOT WATER', 'TOMATOES, ARMED', 'PLANTS ONLY', 'GROW UP'][i % 4], '#d8ffd8', 18, .3, mid=True, fit=102)
def d_play(c, x, w, r, i):
    grassy(c, x, w, r); c.l([(x + 20, B), (x + 44, B - 130)], '#d85a6a', 6); c.l([(x + 68, B), (x + 44, B - 130)], '#d85a6a', 6); X1 = x + w * .6; c.l([(X1 - 24, B), (X1, B - 130)], '#d85a6a', 6); c.l([(X1 + 24, B), (X1, B - 130)], '#d85a6a', 6); c.l([(x + 44, B - 130), (X1, B - 130)], '#ffb0a0', 6)
    for q in range(2): X = x + 74 + q * 42; s = (q * 2 - 1) * 8; c.l([(X, B - 128), (X + s, B - 30)], '#c8c0d0', 1); c.l([(X + 20, B - 128), (X + 20 + s, B - 30)], '#c8c0d0', 1); c.r(X + s - 2, B - 32, X + 22 + s, B - 27, '#5ac8a0')
    a = x + w * .72; [c.r(a + q * 2, B - 8 - q * 13, a + 24, B - 5 - q * 13, '#ffd88a') for q in range(8)]; c.r(a, B - 108, a + 4, B, '#5a8ad8'); c.r(a + 22, B - 128, a + 26, B, '#5a8ad8'); c.p([(a + 24, B - 104), (a + 34, B - 104), (x + w - 4, B - 12), (x + w + 10, B - 8), (x + w + 10, B), (x + w - 12, B - 4)], '#ffb000'); c.p([(a + 24, B - 104), (a + 30, B - 104), (x + w - 8, B - 12), (x + w - 12, B - 8)], '#ffe08a')
def d_ruin(c, x, w, r, i):
    """what the war left, and what grew on it"""
    top = B - 260; P_ = [(x, B), (x, top + 40), (x + w * .16, top + 20), (x + w * .24, top + 60), (x + w * .42, top), (x + w * .56, top + 14), (x + w * .6, top + 90), (x + w * .8, top + 70), (x + w, top + 120), (x + w, B)]; c.p(P_, '#6a5f78'); m = np.asarray(c.img.crop((int(x), top, int(x + w), B)))[:, :, 3] > 0; c.grime(x, top, x + w, B, r, 40, .8); c.shade(x, top, x + w, B, 1.1, .7); [c.r(X, Y, X + 34, Y + 44, '#241c34') for X in range(int(x + 20), int(x + w - 40), 62) for Y in (B - 190, B - 116) if Y > top + 90 or X < x + w * .5]; [c.r(X + 2, Y, X + 4, Y + 44, '#8a80a0') for X in range(int(x + 20), int(x + w - 40), 62) for Y in (B - 116,)]; [c.l([(x + w * .58 + q * 9, top + 84 - q * 3), (x + w * .6 + q * 11, top + 54 - q * 5)], '#a8683a', 2) for q in range(4)]
    for q in range(11): X = x + r.uniform(0, w - 20); Y = B - r.uniform(0, 1) * 200; [c.o(X + a * 7, Y + a * 12 + r.randint(-3, 3), X + a * 7 + 15, Y + a * 12 + 12, r.choice(['#3a5f3a', '#4a7a4a', '#6a9a52'])) for a in range(r.randint(3, 7))]
    tree(c, x + w * .74, 190, 62, WILLOW, r, 10, '#4a3430', B - 30); grassy(c, x, w, r, 1.6); c.r(x + 16, B - 66, x + 92, B - 40, '#efe6d2'); c.t(x + 54, B - 68, ['HISTORY', 'PLEASE MIND', 'SOLD AS SEEN', 'WE REMEMBER'][i % 4], '#6a2a3a', 16, mid=True, fit=72)
def d_pond(c, x, w, r, i):
    grassy(c, x, w, r, .8); c.o(x + 10, B - 20, x + w - 10, B + 16, '#3a5a8a'); c.o(x + 16, B - 16, x + w - 16, B + 12, '#7ab0d8', .2); [c.r((X := x + r.randint(40, int(w - 60))), B - 12 + r.randint(0, 9), X + r.randint(8, 24), B - 10 + r.randint(0, 8), r.choice(['#ffe0c0', '#ffb0c8', '#d8f0ff']), .3) for _ in range(14)]; n = 34; pts = [(x + 24 + (w - 48) * q / n, B - 6 - 52 * math.sin(math.pi * q / n)) for q in range(n + 1)]; c.l(pts, '#8a1c2c', 13); c.l([(a, b - 4) for a, b in pts], '#d8404e', 6); [c.r(a - 2, b - 32, a + 3, b, '#c8303e') for a, b in pts[1:-1:4]]; c.l([(a, b - 32) for a, b in pts], '#e85a62', 5); [(c.o(X, B - 12, X + 18, B - 5, '#5a9a5a'), c.o(X + 6, B - 17, X + 14, B - 10, '#ffb0d0')) for X in (x + 50, x + w * .5, x + w - 90)]; person(c, x + w * .5, B - 56, 72, '#4a2440', r, 1)
DMZ = [d_garage, d_clinic, d_grove, d_mural, d_bus, d_green, d_play, d_ruin, d_pond, d_grove]
def dmz(r, seg):
    c = Cv(); gp = []; x = 30; o = DMZ[:]; random.Random(seg * 41 + 3 + SD[0] * 101).shuffle(o); i = 0
    while x < W - 120:
        f = o[i % len(o)]; w = {d_garage: 330, d_clinic: 290, d_grove: 260, d_mural: 360, d_bus: 330, d_green: 270, d_play: 290, d_ruin: 320, d_pond: 330}[f] + r.randint(-6, 14); g = r.randint(34, 80) + (40 if f is d_bus else 0)
        if x + w > W - 24: f = d_grove; w = W - 24 - x
        if w < 100: break
        grassy(c, x + w, g, r); f(c, x, w, r, SD[0] + seg + i // len(o)); gp.append(x + w + g / 2); x += w + g; i += 1
    lamps(c, gp, ['#ffe0a0'], 168, '#4a3a5a', r, 420)
    for X in range(-40, W, 460): bulbs(c, X, B - 300 - r.randint(0, 20), X + 440, B - 310, 42, ['#ffd88a', '#ffb0d0', '#fff3c8'], r, 30)
    return c

# ================= ground, platforms and pits =================
GR = {'bay': dict(top='#b06a94', face='#2c1228', dark='#140812', road='#120914', wet=.5, slab=64), 'port': dict(top='#7a86b8', face='#1e2238', dark='#0e1020', road='#0c0e1c', wet=.42, slab=80, haz=1), 'central': dict(top='#a8bcf0', face='#1e2a56', dark='#0c1434', road='#0a1026', wet=.5, slab=72), 'north': dict(top='#a88258', face='#33241a', dark='#170f0a', road='#140e0a', wet=.34, slab=40), 'dmz': dict(top='#e0d4b8', face='#524a5e', dark='#221c2e', road='#1a1626', wet=.36, slab=48)}
def pave(c, k, r):
    g = GR[k]; c.r(0, B, W, H, g['road']); up = c.final(); a = np.asarray(up, float); src = a[B - 236:B, :, :3] * (a[B - 236:B, :, 3:] / 255); src = np.asarray(Image.fromarray(src.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)), float)   # the street, upside down in the wet road
    b = np.asarray(c.img).copy(); yy = np.arange(B + 34, H); edge = np.clip(np.minimum(np.arange(W), W - 1 - np.arange(W)) / 40, 0, 1)[:, None]      # no seam where two pieces of street meet
    for y in yy:
        d = y - B - 30; line = src[max(0, 235 - int(d * 2.5))]; sh = int(3.2 * math.sin(y * .9) + 2.4 * math.sin(y * .37 + 1)); q = np.roll(line, sh, 0); m = np.array([.62 + .38 * math.sin(x * .021 + math.sin(y * .05) * 2) for x in range(0, W, 8)]).repeat(8)[:W, None]; b[y, :, :3] = np.clip(np.array(C(g['road'])) + np.floor(q * g['wet'] * m * (1 - d / 150) * edge / 6) * 6, 0, 255)
    c.img = Image.fromarray(b); c._d(); c.r(0, B, W, B + 28, g['face']); c.shade(0, B, W, B + 28, 1.15, .85); c.r(0, B, W, B + 3, g['top']); c.r(0, B + 3, W, B + 5, dk(g['face'], .5)); x = 0
    while x < W: x += g['slab'] + r.randint(-4, 4); c.l([(x, B + 5), (x - 7, B + 27)], dk(g['face'], .5), 2); c.l([(x + 2, B + 5), (x - 5, B + 27)], lt(g['face'], .12), 1)
    if g.get('haz'): [c.p([(x, B + 7), (x + 16, B + 7), (x + 8, B + 17), (x - 8, B + 17)], '#c88a10') for x in range(0, W + 16, 32)]; c.grime(0, B + 6, W, B + 18, r, 60, .6)
    c.r(0, B + 26, W, B + 30, lt(g['face'], .22)); c.r(0, B + 30, W, B + 36, g['dark'])
    for _ in range(26): X = r.randint(0, W - 30); Y = B + r.randint(8, 22); c.r(X, Y, X + r.randint(3, 16), Y + 1, dk(g['face'], .35))
    for _ in range(9): X = r.randint(20, W - 60); (c.r(X, B + 18, X + 34, B + 26, '#08080f'), [c.r(X + 2 + q * 4, B + 19, X + 4 + q * 4, B + 25, '#3a3e50') for q in range(8)]) if r.random() < .4 else (c.p([(X, B + 12), (X + 7, B + 10), (X + 9, B + 15), (X + 2, B + 16)], '#c8c0b0'), c.r(X + 2, B + 12, X + 6, B + 13, '#7a7480')) if r.random() < .5 else c.r(X, B + 14, X + 4, B + 16, '#d8a05a')
TS = {'bay': dict(top='#e0a0c0', face='#54203e', dark='#1c0a16', trim='#ff2e88', pit='#ff2e88', pat='plank'), 'port': dict(top='#aab4dc', face='#2e3458', dark='#12142a', trim='#ffb000', pit='#29e6ff', pat='steel'), 'central': dict(top='#cfe0ff', face='#22336e', dark='#0a1030', trim='#3d7bff', pit='#3d7bff', pat='steel'), 'north': dict(top='#d0a870', face='#54392a', dark='#1c120c', trim='#d1283a', pit='#39ff7a', pat='plank'), 'dmz': dict(top='#e0d4b8', face='#6e6478', dark='#2a2234', trim='#8ac06a', pit='#8fd0ff', pat='stone')}
SAYS = {'bay': ['NO SITTING', 'WET PAINT', 'VIP (YOU ARE NOT)', 'MIND THE DEBT', 'STAFF ONLY'], 'port': ['KEEP OFF', 'LOADING', 'MIND THE DEBT', 'BAY 9', 'LIFT WITH REGRET'], 'central': ['NO LOITERING', 'EXIT (NO)', 'QUEUE HERE', 'THIS LEDGE IS MONITORED', 'KEEP LEFT'], 'north': ['SHOES', 'PLEASE BOW', 'NO GHOSTS', 'QUIET'], 'dmz': ['PLAY NICE', 'NO GUNS', 'WET PAINT', 'FOR AUNT MIREILLE', 'DOGS WELCOME']}
def ledge(c, k, prof, r):
    """what you actually stand on. Same heights and gaps as ever"""
    s = TS[k]
    for a, b, h in prof:
        x0, x1 = a * 2, b * 2
        if h is None:
            c.r(x0, B, x1, H, '#05050c'); brick(c, x0, B, x1, B + 88, mix(s['dark'], '#05050c', .4), r, 12, 6); c.shade(x0, B, x1, B + 88, .9, .5); c.r(x0, B + 88, x1, B + 92, s['pit'], .8); [c.r(x0, y, x1, y + 2, mix('#05050c', s['pit'], min(.8, (y - B - 84) / 60)), .3) for y in range(B + 94, H, 5)]
            for _ in range(10): X = r.randint(x0 + 4, x1 - 16); Y = r.randint(B + 94, H - 3); c.r(X, Y, X + r.randint(5, 14), Y + 2, lt(s['pit'], .4), .8)
            for X in (x0, x1 - 6): c.r(X, B, X + 6, H, s['dark']); c.r(X + (5 if X == x0 else 0), B, X + (6 if X == x0 else 1), H, lt(s['face'], .2))
            c.r(x0 + 12, B + 4, x0 + 14, B + 84, '#6a7090'); c.r(x0 + 24, B + 4, x0 + 26, B + 84, '#6a7090'); [c.r(x0 + 12, y, x0 + 26, y + 2, '#8a90b0') for y in range(B + 10, B + 84, 11)]; c.o(x1 - 26, B + 24, x1 - 8, B + 42, '#1c1e2c'); c.o(x1 - 23, B + 27, x1 - 11, B + 39, '#030308'); c.r(x1 - 19, B + 40, x1 - 15, B + 88, s['pit'], .25)
            for X in (x0 - 20, x1): [c.p([(X + q * 7, B), (X + q * 7 + 4, B), (X + q * 7 + 2, B + 6), (X + q * 7 - 2, B + 6)], s['trim'], .7) for q in range(3)]
        elif h > 0:
            y0 = B - h * 2; f = s['face']
            if s['pat'] == 'plank': plank(c, x0, y0, x1, B + 5, f, r, 14, True); [(c.r(X, y0 + 6, X + 7, B + 6, dk(f, .4)), c.r(X, y0 + 6, X + 1, B + 6, lt(f, .15)), c.r(X + 2, y0 + 11, X + 5, y0 + 14, '#9a90a0')) for X in range(x0 + 6, x1 - 10, 62)]
            elif s['pat'] == 'stone':
                c.r(x0, y0, x1, B + 5, dk(f, .45)); q = 0
                for y in range(y0 + 6, B + 5, 13):
                    X = x0 - (q % 2) * 12; q += 1
                    while X < x1: w = r.randint(20, 34); xx, X2 = max(x0, X), min(x1, X + w - 2); c.r(xx, y, X2, min(B + 5, y + 11), mix(f, '#000000', r.random() * .28)); c.r(xx, y, X2, y + 1, lt(f, .18)); X += w
                for _ in range((x1 - x0) // 16): X = r.randint(x0, x1 - 10); c.r(X, y0 - 2, X + r.randint(4, 12), y0 + 2, s['trim']); c.r(X + 2, y0 + 2, X + 4, y0 + r.randint(5, 20), dk(s['trim'], .3))
            else:
                panel(c, x0, y0, x1, B + 5, f, r, 64, 200)
                if h >= 18: [(c.r(X, y0 + 24, X + 26, y0 + 36, dk(f, .6)), [c.r(X + 2, y0 + 25 + q * 3, X + 24, y0 + 26 + q * 3, lt(f, .12)) for q in range(4)]) for X in range(x0 + 14, x1 - 40, 64)]
                c.r(x0 + 3, y0 + 13, x1 - 3, y0 + 15, s['trim'], .5)
            c.grime(x0, y0 + 8, x1, B + 4, r, max(3, (x1 - x0) // 30), .75); c.r(x0, y0, x1, y0 + 5, s['top']); c.r(x0, y0, x1, y0 + 1, lt(s['top'], .4)); c.r(x0, y0 + 5, x1, y0 + 8, s['dark']); c.r(x0, y0, x0 + 2, B + 4, lt(f, .3)); c.r(x1 - 4, y0 + 6, x1, B + 4, s['dark']); [c.r(X, y0 + 1, X + 1, y0 + 5, dk(s['top'], .4)) for X in range(x0 + r.randint(8, 30), x1 - 4, 38)]
            if LIM[0] == 1: continue
            if LIM[0]: x1 = x0 + 190
            if x1 - x0 > 130 and h >= 12: X = r.randint(x0 + 14, x1 - 100); q = r.random(); ((lambda tx: c.t(min(X, x1 - 10 - font(13).getlength(tx)), B - h * 2 + 14 + max(0, h - 14), tx, mix(f, '#ffffff', .45), 13, 0))(r.choice([q_ for q_ in SAYS[k] if font(13).getlength(q_) < x1 - x0 - 24])) if q < .45 and h >= 14 else (poster(c, X, y0 + 10, 20, min(30, h * 2 - 12), r), poster(c, X + 24, y0 + 11, 20, min(28, h * 2 - 13), r)) if q < .75 and h >= 20 else None)
    return c
STREET = {'bay': bay, 'port': port, 'central': central, 'north': north, 'dmz': dmz}
# every painted block of every district: (seed, which). The game deals them out per contract
POOL = {'port': [(3, 0), (3, 1), (3, 2), (11, 0), (11, 1), (11, 2), (11, 3)], 'bay': [(5, 0), (5, 1), (5, 2), (55, 0), (55, 1)], 'central': [(8, 0), (8, 1), (8, 2), (23, 0), (23, 1), (23, 2), (23, 3)], 'north': [(14, 0), (14, 1), (14, 2), (114, 1)], 'dmz': [(17, 0), (17, 1), (17, 2), (117, 1)]}
def flat(k, seed, seg):
    """one block with level ground"""
    SD[0] = {11: 1, 23: 1, 55: 1, 114: 1, 117: 1}.get(seed, 0); r = random.Random(seed * 101 + seg * 7); c = STREET[k](r, seg); pave(c, k, r); return c.final()
def kit(k, dim):
    """what a street is cut from: ledges 12, 24 and 36 high, four of each, then two holes. 420 px long; the game takes the left end, the right end, and as much middle as it needs"""
    out = Image.new('RGBA', (1760, 3 * 92 + 124), (0, 0, 0, 0)); r = random.Random(77 + len(k))
    for i, h in enumerate((12, 24, 36)):
        for v in range(4): c = Cv(); LIM[0] = 1 if v == 0 else 2; ledge(c, k, [(100, 310, h)], r); im = dim(c.final(), k, True); out.paste(im.crop((196, B - 82, 628, B + 10)), (v * 440, i * 92))
    for v in range(2): c = Cv(); pave(c, k, r); LIM[0] = 0; ledge(c, k, [(100, 142, None)], r); im = dim(c.final(), k, True); out.paste(im.crop((176, B - 4, 308, H)), (v * 140, 276))
    LIM[0] = 0; return out
def near(k, seg, seed, prof):
    SD[0] = {11: 1, 23: 1}.get(seed, 0); r = random.Random(seed * 101 + seg * 7); c = STREET[k](r, seg); pave(c, k, r); ledge(c, k, prof, r); return c.final()
if __name__ == '__main__':
    import sys, time
    try: import gamebuild as gb
    except ImportError: import build as gb
    k = sys.argv[1]; segs = [int(v) for v in (sys.argv[2] if len(sys.argv) > 2 else '0').split(',')]; seed = {'port': 3, 'bay': 5, 'central': 8, 'north': 14, 'dmz': 17}[k]
    for s in segs:
        t = time.time(); im = near(k, s, seed, gb.gen_profile(random.Random(seed * 13 + s), s * 1280)); bg = Image.new('RGBA', im.size, (22, 16, 40, 255)); bg.alpha_composite(im); bg.convert('RGB').save(f'/tmp/st_{k}{s}.png'); im.save(f'/tmp/st_{k}{s}_a.png'); v = bg.convert('RGB'); o_ = Image.new('RGB', (1280, 1080)); o_.paste(v.crop((0, 180, 1280, 720)), (0, 0)); o_.paste(v.crop((1280, 180, 2560, 720)), (0, 540)); o_.save(f'/tmp/stv_{k}{s}.png'); b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, quality=60, method=4); print(k, s, round(time.time() - t, 1), 's', len(b.getvalue()) // 1024, 'KB')
