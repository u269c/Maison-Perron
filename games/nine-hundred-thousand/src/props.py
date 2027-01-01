import random
from PIL import Image
from art import *

def car(L, x, b, body, lightbar=None, van=False):
    w, h = (90, 38) if van else (84, 28); dk = mix(body, '#000000', 0.45); lt = mix(body, '#ffffff', 0.35)
    L.rect(x + 4, b - 14, x + w - 2, b - 4, body); L.rect(x + 4, b - 14, x + w - 2, b - 12, lt); L.rect(x + 4, b - 6, x + w - 2, b - 4, dk)
    if van: L.rect(x + 8, b - h, x + w - 14, b - 14, body); L.rect(x + 8, b - h, x + w - 14, b - h + 2, lt); L.rect(x + w - 30, b - h + 5, x + w - 16, b - 18, '#8fd0ff', True); L.rect(x + 12, b - h + 8, x + w - 36, b - 20, dk)
    else:
        L.poly([(x + 18, b - 14), (x + 26, b - h), (x + 58, b - h), (x + 68, b - 14)], body); L.poly([(x + 22, b - 15), (x + 28, b - h + 3), (x + 40, b - h + 3), (x + 40, b - 15)], '#1a2a4a'); L.poly([(x + 43, b - 15), (x + 43, b - h + 3), (x + 56, b - h + 3), (x + 63, b - 15)], '#8fd0ff', True)
    for wx in (x + 14, x + w - 24): L.ell([wx, b - 12, wx + 12, b], '#0a0a12'); L.ell([wx + 3, b - 9, wx + 9, b - 3], '#8a93b8')
    L.rect(x + w - 4, b - 12, x + w - 2, b - 9, '#fff3a8', True); L.rect(x + 4, b - 12, x + 6, b - 9, '#ff3b30', True)
    if lightbar: L.rect(x + 34, b - h - 3, x + 42, b - h, '#ff3b30', True); L.rect(x + 42, b - h - 3, x + 50, b - h, '#3d7bff', True)
def dumpster(L, x, b, c):
    L.rect(x, b - 24, x + 44, b - 2, c); L.rect(x - 2, b - 28, x + 46, b - 24, mix(c, '#ffffff', 0.3)); L.rect(x, b - 12, x + 44, b - 10, mix(c, '#000000', 0.4))
    for xx in range(x + 6, x + 42, 9): L.rect(xx, b - 22, xx + 1, b - 4, mix(c, '#000000', 0.3))
    L.rect(x + 2, b - 2, x + 8, b, '#0a0a12'); L.rect(x + 36, b - 2, x + 42, b, '#0a0a12'); L.rect(x + 30, b - 32, x + 40, b - 28, '#2a2a3a')
def crate(L, x, b, s=20, c='#8a6a3a'):
    L.rect(x, b - s, x + s, b, c); dk = mix(c, '#000000', 0.45)
    for p in ([x, b - s, x + s, b - s + 2], [x, b - 2, x + s, b], [x, b - s, x + 2, b], [x + s - 2, b - s, x + s, b]): L.rect(*p, dk)
    L.line([(x + 2, b - s + 2), (x + s - 3, b - 3)], dk, 2); L.rect(x + 2, b - s + 2, x + s - 2, b - s + 3, mix(c, '#ffffff', 0.3))
def barrel(L, x, b, c='#c8452a', fire=False):
    L.rect(x, b - 22, x + 14, b, c); L.rect(x, b - 22, x + 14, b - 20, mix(c, '#ffffff', 0.35)); L.rect(x + 11, b - 20, x + 14, b, mix(c, '#000000', 0.4))
    for yy in (b - 15, b - 8): L.rect(x, yy, x + 14, yy + 1, mix(c, '#000000', 0.5))
    if fire:
        for i in range(5): L.rect(x + 2 + i * 2, b - 28 - (i * 7 % 5), x + 4 + i * 2, b - 21, '#ffb000' if i % 2 else '#ff5a1e', True)
    else: L.poly([(x + 4, b - 12), (x + 10, b - 12), (x + 7, b - 17)], '#ffd27a')
def bags(L, x, b):
    for (ox, w, h) in ((0, 12, 10), (8, 14, 13), (18, 10, 9)): L.ell([x + ox, b - h, x + ox + w, b + 2], '#1c1e2c'); L.rect(x + ox + w // 2 - 1, b - h - 2, x + ox + w // 2 + 1, b - h, '#3a3e52')
def hydrant(L, x, b): L.rect(x + 1, b - 12, x + 7, b, '#d1283a'); L.rect(x, b - 9, x + 8, b - 7, '#ff5a6e'); L.rect(x + 2, b - 14, x + 6, b - 12, '#ff5a6e'); L.rect(x, b - 2, x + 8, b, '#6a1018')
def bench(L, x, b): L.rect(x, b - 10, x + 44, b - 8, '#8a5a3a'); L.rect(x, b - 18, x + 44, b - 15, '#8a5a3a'); L.rect(x + 3, b - 15, x + 5, b, '#3a2a20'); L.rect(x + 39, b - 15, x + 41, b, '#3a2a20')
def barrier(L, x, b, c='#9aa0b8'):
    L.poly([(x, b), (x + 6, b - 18), (x + 34, b - 18), (x + 40, b)], c); L.rect(x + 6, b - 18, x + 34, b - 16, mix(c, '#ffffff', 0.4))
    for i in range(3): L.poly([(x + 8 + i * 10, b - 12), (x + 13 + i * 10, b - 12), (x + 10 + i * 10, b - 5), (x + 5 + i * 10, b - 5)], '#ffb000')
def pallets(L, x, b):
    for i in range(3):
        y = b - i * 5; L.rect(x, y - 2, x + 34, y, '#b08a4a'); L.rect(x + 2, y - 5, x + 6, y - 2, '#6a4a22'); L.rect(x + 15, y - 5, x + 19, y - 2, '#6a4a22'); L.rect(x + 28, y - 5, x + 32, y - 2, '#6a4a22')
    L.rect(x, b - 17, x + 34, b - 15, '#d0aa6a')
def scooter(L, x, b, c='#29e6ff'):
    L.ell([x, b - 10, x + 10, b], '#0a0a12'); L.ell([x + 24, b - 10, x + 34, b], '#0a0a12'); L.rect(x + 6, b - 12, x + 28, b - 7, c); L.rect(x + 8, b - 16, x + 18, b - 12, '#1c1e2c')
    L.line([(x + 28, b - 8), (x + 26, b - 22)], '#8a93b8', 2); L.rect(x + 22, b - 23, x + 30, b - 21, '#1c1e2c'); L.rect(x + 29, b - 19, x + 31, b - 17, '#fff3a8', True)
def vend(L, x, b, c='#29e6ff'):
    L.rect(x, b - 30, x + 16, b, '#1d2238'); L.rect(x + 1, b - 29, x + 15, b - 12, c, True)
    for i in range(3):
        for j in range(3): L.rect(x + 2 + j * 4, b - 28 + i * 5, x + 5 + j * 4, b - 25 + i * 5, ['#ff2e88', '#ffb000', '#ffffff'][(i + j) % 3])
    L.rect(x + 3, b - 8, x + 13, b - 4, '#0a0a14')
def booth(L, x, b):
    L.rect(x, b - 44, x + 22, b, '#0a1a12'); L.rect(x, b - 44, x + 22, b - 42, '#39ff7a', True); L.rect(x, b - 44, x + 1, b, '#39ff7a', True); L.rect(x + 21, b - 44, x + 22, b, '#39ff7a', True)
    for yy in range(b - 36, b - 14, 4): L.rect(x + 4, yy, x + 18, yy + 1, '#39ff7a', True)
    L.text(x + 3, b - 13, 'NET', '#39ff7a', True, FONT_S)
def cone(L, x, b): L.poly([(x + 1, b - 1), (x + 7, b - 1), (x + 4, b - 11)], '#ff7a1e'); L.rect(x + 2, b - 6, x + 6, b - 4, '#ffffff'); L.rect(x, b - 1, x + 8, b, '#c85a10')
def acunit(L, x, b): L.rect(x, b - 16, x + 24, b, '#6a7088'); L.rect(x, b - 16, x + 24, b - 14, '#9aa0b8'); L.ell([x + 4, b - 13, x + 16, b - 1], '#2a2d3a'); L.line([(x + 6, b - 7), (x + 14, b - 7)], '#6a7088', 1); L.rect(x + 18, b - 12, x + 22, b - 4, '#2a2d3a')
def planter(L, x, b, leaf='#3f8a4a'):
    L.rect(x, b - 12, x + 36, b, '#6a6072'); L.rect(x, b - 12, x + 36, b - 10, '#9a90aa')
    for i in range(9): L.ell([x + 1 + i * 4 - 3, b - 22 + (i * 5 % 6), x + 1 + i * 4 + 5, b - 10], mix(leaf, '#000000', (i % 3) * 0.2))
def slant(L, x, b):
    L.rect(x + 3, b - 6, x + 11, b, '#55586a'); L.rect(x + 5, b - 18, x + 9, b - 6, '#6c7086'); L.rect(x + 2, b - 28, x + 12, b - 18, '#55586a'); L.rect(x + 4, b - 26, x + 10, b - 20, '#ffd27a', True); L.poly([(x, b - 28), (x + 14, b - 28), (x + 7, b - 34)], '#3e4152')
def cart(L, x, b, c='#d1283a'):
    L.rect(x + 2, b - 22, x + 48, b - 6, '#3a2a20'); L.rect(x + 4, b - 20, x + 46, b - 12, '#ffcf8a', True); L.ell([x + 6, b - 8, x + 16, b + 2], '#0a0a12'); L.ell([x + 34, b - 8, x + 44, b + 2], '#0a0a12')
    L.rect(x + 4, b - 36, x + 6, b - 22, '#3a2a20'); L.rect(x + 44, b - 36, x + 46, b - 22, '#3a2a20')
    for i in range(10): L.rect(x + i * 5, b - 40, x + i * 5 + 5, b - 35, c if i % 2 else '#ffffff')
    for i in range(3): L.rect(x + 12 + i * 10, b - 34, x + 16 + i * 10, b - 28, '#ff5a3c', True)
def mailbox(L, x, b, c='#3d7bff'): L.rect(x + 1, b - 22, x + 11, b - 6, c); L.rect(x + 1, b - 22, x + 11, b - 20, mix(c, '#ffffff', 0.4)); L.rect(x + 3, b - 16, x + 9, b - 15, '#0a0a12'); L.rect(x + 5, b - 6, x + 7, b, '#2a2d3a')
def tires(L, x, b):
    for i in range(4): L.rect(x, b - 6 - i * 6, x + 18, b - i * 6, '#14151f'); L.rect(x + 2, b - 5 - i * 6, x + 16, b - 4 - i * 6, '#3a3e52'); L.rect(x + 6, b - 3 - i * 6, x + 12, b - 2 - i * 6, '#3a3e52')
def aframe(L, x, b, c='#ff2e88'): L.poly([(x, b), (x + 8, b - 22), (x + 16, b)], '#14162a'); L.rect(x + 4, b - 16, x + 12, b - 6, c, True); L.rect(x + 6, b - 13, x + 10, b - 12, '#ffffff'); L.rect(x + 6, b - 10, x + 10, b - 9, '#ffffff')
def forklift(L, x, b):
    L.rect(x + 8, b - 20, x + 40, b - 6, '#ffb000'); L.rect(x + 8, b - 20, x + 40, b - 18, '#ffd88a'); L.rect(x + 14, b - 36, x + 16, b - 20, '#2a2d3a'); L.rect(x + 34, b - 36, x + 36, b - 20, '#2a2d3a'); L.rect(x + 12, b - 38, x + 38, b - 36, '#2a2d3a')
    L.rect(x + 42, b - 38, x + 44, b, '#6a7088'); L.rect(x + 44, b - 4, x + 58, b - 2, '#9aa0b8'); L.ell([x + 8, b - 10, x + 20, b + 2], '#0a0a12'); L.ell([x + 28, b - 10, x + 40, b + 2], '#0a0a12')
    L.rect(x + 20, b - 32, x + 30, b - 22, '#14162a')
def bikerack(L, x, b):
    L.rect(x, b - 2, x + 40, b, '#6a7088')
    for i in range(4): L.ell([x + i * 10, b - 16, x + i * 10 + 12, b - 2], None) if False else L.line([(x + 2 + i * 10, b - 2), (x + 6 + i * 10, b - 16), (x + 10 + i * 10, b - 2)], '#9aa0b8', 1)
    L.ell([x + 4, b - 14, x + 16, b - 2], '#0a0a12'); L.ell([x + 6, b - 12, x + 14, b - 4], '#3a3e52'); L.ell([x + 22, b - 14, x + 34, b - 2], '#0a0a12'); L.ell([x + 24, b - 12, x + 32, b - 4], '#3a3e52'); L.line([(x + 10, b - 8), (x + 18, b - 18), (x + 28, b - 8)], '#ff2e88', 2)
def newsbox(L, x, b, c='#ffb000'): L.rect(x, b - 20, x + 14, b - 2, c); L.rect(x + 2, b - 17, x + 12, b - 9, '#e8f1ff', True); L.rect(x + 2, b - 2, x + 4, b, '#2a2d3a'); L.rect(x + 10, b - 2, x + 12, b, '#2a2d3a'); L.rect(x, b - 20, x + 14, b - 19, mix(c, '#ffffff', 0.5))
def sandbags(L, x, b):
    for r_ in range(3):
        for i in range(4 - r_): xx = x + i * 10 + r_ * 5; L.ell([xx, b - 6 - r_ * 5, xx + 11, b - r_ * 5 + 1], '#b0a078'); L.rect(xx + 2, b - 5 - r_ * 5, xx + 9, b - 4 - r_ * 5, '#d8c8a0')
def komainu(L, x, b):
    L.rect(x, b - 8, x + 22, b, '#6c7086'); L.rect(x, b - 8, x + 22, b - 6, '#9a9eb4'); L.poly([(x + 4, b - 8), (x + 4, b - 22), (x + 10, b - 30), (x + 18, b - 26), (x + 18, b - 8)], '#55586a'); L.rect(x + 12, b - 26, x + 14, b - 24, '#ffd27a', True); L.rect(x + 14, b - 20, x + 20, b - 17, '#55586a')
def container(L, x, b, c='#3a4a8a'):
    L.rect(x, b - 44, x + 96, b, c); dk = mix(c, '#000000', 0.3)
    for cx in range(x + 2, x + 95, 4): L.rect(cx, b - 42, cx + 1, b - 2, dk)
    L.rect(x, b - 44, x + 96, b - 43, mix(c, '#ffffff', 0.25)); L.rect(x + 74, b - 40, x + 75, b - 4, mix(c, '#ffffff', 0.25)); L.rect(x + 86, b - 40, x + 87, b - 4, mix(c, '#ffffff', 0.25))

# name, width, draw, tags (H hide, J jump over, B break)
PROPS = [
    ('Dumpster', 46, lambda L, x, b, r: dumpster(L, x, b, r.choice(['#2f6b4a', '#3a4a8a', '#6a3a5a'])), 'HIDE'),
    ('Parked car', 86, lambda L, x, b, r: car(L, x, b, r.choice(['#7d2f3a', '#3a4a8a', '#c8a23a', '#4a4e63'])), 'HIDE'),
    ('Police cruiser', 86, lambda L, x, b, r: car(L, x, b, '#e8f1ff', True), 'HIDE'),
    ('Delivery van', 92, lambda L, x, b, r: car(L, x, b, r.choice(['#d8d2e0', '#ffb000']), None, True), 'HIDE'),
    ('Crate', 22, lambda L, x, b, r: crate(L, x, b), 'BREAK · JUMP'),
    ('Crate stack', 40, lambda L, x, b, r: (crate(L, x, b), crate(L, x + 20, b), crate(L, x + 9, b - 20, 20, '#a07a44')), 'HIDE · BREAK'),
    ('Fuel barrel', 16, lambda L, x, b, r: barrel(L, x, b), 'BREAK · explodes'),
    ('Barrel trio', 36, lambda L, x, b, r: (barrel(L, x, b, '#3a6a8a'), barrel(L, x + 20, b, '#3a6a8a'), barrel(L, x + 10, b, '#c8452a')), 'HIDE · BREAK'),
    ('Trash bags', 30, lambda L, x, b, r: bags(L, x, b), 'JUMP · BREAK'),
    ('Hydrant', 10, lambda L, x, b, r: hydrant(L, x, b), 'BREAK · sprays'),
    ('Bench', 46, lambda L, x, b, r: bench(L, x, b), 'JUMP · crouch'),
    ('Jersey barrier', 42, lambda L, x, b, r: barrier(L, x, b), 'HIDE (crouch)'),
    ('Pallet stack', 36, lambda L, x, b, r: pallets(L, x, b), 'JUMP · BREAK'),
    ('Scooter', 36, lambda L, x, b, r: scooter(L, x, b, r.choice(['#29e6ff', '#ff2e88', '#ffb000'])), 'KICK over'),
    ('Vending machine', 18, lambda L, x, b, r: vend(L, x, b, r.choice(['#29e6ff', '#ff2e88', '#39ff7a'])), 'HIDE · BREAK'),
    ('Network booth', 24, lambda L, x, b, r: booth(L, x, b), 'HIDE · jack in'),
    ('Traffic cone', 10, lambda L, x, b, r: cone(L, x, b), 'KICK'),
    ('A/C unit', 26, lambda L, x, b, r: acunit(L, x, b), 'JUMP'),
    ('Planter', 38, lambda L, x, b, r: planter(L, x, b), 'HIDE (crouch)'),
    ('Stone lantern', 16, lambda L, x, b, r: slant(L, x, b), 'BREAK'),
    ('Food cart', 52, lambda L, x, b, r: cart(L, x, b, r.choice(['#d1283a', '#3d7bff'])), 'HIDE · BREAK'),
    ('Mailbox', 14, lambda L, x, b, r: mailbox(L, x, b), 'BREAK'),
    ('Tire stack', 20, lambda L, x, b, r: tires(L, x, b), 'HIDE · KICK'),
    ('Sign board', 18, lambda L, x, b, r: aframe(L, x, b, r.choice(['#ff2e88', '#29e6ff'])), 'KICK'),
    ('Shipping container', 98, lambda L, x, b, r: container(L, x, b, r.choice(['#3a4a8a', '#7d2f3a', '#1f6b78'])), 'HIDE · climb'),
    ('Forklift', 60, lambda L, x, b, r: forklift(L, x, b), 'HIDE'),
    ('Bike rack', 42, lambda L, x, b, r: bikerack(L, x, b), 'JUMP'),
    ('News box', 16, lambda L, x, b, r: newsbox(L, x, b), 'BREAK'),
    ('Sandbags', 42, lambda L, x, b, r: sandbags(L, x, b), 'HIDE (crouch)'),
    ('Fire barrel', 16, lambda L, x, b, r: barrel(L, x, b, '#3a3e52', True), 'BREAK · burns'),
    ('Guardian statue', 24, lambda L, x, b, r: komainu(L, x, b), 'HIDE'),
]
IDX = {p[0]: p for p in PROPS}
SETS = {
    'port': ['Shipping container', 'Forklift', 'Crate', 'Crate stack', 'Fuel barrel', 'Barrel trio', 'Pallet stack', 'Dumpster', 'Delivery van', 'Traffic cone', 'Tire stack', 'Jersey barrier', 'Fire barrel', 'Network booth', 'Trash bags', 'Sandbags'],
    'north': ['Stone lantern', 'Guardian statue', 'Crate', 'Bench', 'Planter', 'Food cart', 'Barrel trio', 'Pallet stack', 'Sandbags', 'Network booth', 'Fire barrel', 'Crate stack', 'Sign board'],
    'central': ['Police cruiser', 'Jersey barrier', 'Traffic cone', 'Mailbox', 'News box', 'Hydrant', 'Planter', 'Bench', 'Parked car', 'Vending machine', 'Bike rack', 'Sandbags', 'Network booth', 'Dumpster', 'A/C unit'],
    'bay': ['Parked car', 'Scooter', 'Dumpster', 'Trash bags', 'Vending machine', 'Sign board', 'Food cart', 'Hydrant', 'News box', 'Crate', 'Fuel barrel', 'Bike rack', 'Network booth', 'A/C unit', 'Delivery van', 'Tire stack'],
    'dmz': ['Bench', 'Planter', 'Stone lantern', 'Guardian statue', 'Tire stack', 'Scooter', 'Food cart', 'Mailbox', 'Bike rack', 'Crate', 'Barrel trio', 'Parked car', 'Network booth', 'Trash bags', 'Hydrant'],
}
def place(L, k, prof, r, want=32):
    def hat(x):
        for a, b, h in prof:
            if a <= x < b: return h
        return 0
    x, n, names = 6, 0, SETS[k]; last = None
    while x < L.w - 20 and n < want:
        nm = r.choice(names)
        if nm == last or (IDX[nm][1] > 60 and r.random() < 0.6): continue
        _, w, fn, _t = IDX[nm]
        hs = {hat(x - 2), hat(x + w // 2), hat(x + w + 2)}
        if len(hs) > 1 or None in {hat(x - 2), hat(x + w * 3 // 4), hat(x + int(w * 1.5) + 2)} or len({hat(x - 2), hat(x + w * 3 // 4), hat(x + int(w * 1.5) + 2)}) > 1 or x + int(w * 1.5) > L.w - 4: x += 6; continue
        T = Layer(w + 12, 70); fn(T, 6, 66, r); k = 1.5; base = G - hs.pop()
        for src, dst in ((T.img, L.img), (T.em, L.em)):
            big = src.resize((int(src.width * k), int(src.height * k)), Image.NEAREST); dst.alpha_composite(big, (max(0, int(x - 6 * k)), int(base - 66 * k)))
        n += 1; last = nm; x += int(w * k) + r.randint(4, 14)
    return n

def sheet():
    cw, ch = 104, 64; L = Layer(cw * 6, ch * 5 + 6); r = random.Random(4)
    for i, (nm, w, fn, t) in enumerate(PROPS[:30]):
        cx, cy = (i % 6) * cw, (i // 6) * ch; fn(L, cx + (cw - w) // 2, cy + ch - 4, r)
    L.final(1.0).save(f'{OUT}/props.png')

# ======================= v2: crisp 1.5x rendering, detail passes, 20 more props =======================
import numpy as np
from scipy.ndimage import binary_dilation as _dil
K2 = 1.5
class SL(Layer):
    def __init__(s, w, h, k=K2): super().__init__(int(w * k) + 2, int(h * k) + 2); s.k = k
    def _p(s, v): return int(round(v * s.k))
    def rect(s, x0, y0, x1, y1, col, glow=False):
        X0, Y0 = s._p(x0), s._p(y0); super().rect(X0, Y0, max(X0 + 1, s._p(x1)), max(Y0 + 1, s._p(y1)), col, glow)
    def poly(s, pts, col, glow=False): super().poly([(s._p(a), s._p(b)) for a, b in pts], col, glow)
    def line(s, pts, col, w=1, glow=False): super().line([(s._p(a), s._p(b)) for a, b in pts], col, max(1, int(round(w * 1.2))), glow)
    def ell(s, box, col, glow=False): super().ell([s._p(v) for v in box], col, glow)
    def text(s, x, y, t, col, glow=True, font=FONT): super().text(s._p(x) - 1, s._p(y) + 2, t, col, glow, ImageFont.load_default(size=9))
    def px(s, x, y, col, glow=False):      # one real pixel, addressed in old units
        X, Y = s._p(x), s._p(y); Layer.rect(s, X, Y, X + 1, Y + 1, col, glow)
from PIL import ImageFont
def enrich(L, seed=0):
    a = np.array(L.img).astype(float); al = a[..., 3] > 0; em = np.array(L.em)[..., 3] > 0
    if not al.any(): return
    H, W = al.shape; ys = np.where(al.any(1))[0]; xs = np.where(al.any(0))[0]; y0, y1, x0, x1 = ys[0], ys[-1], xs[0], xs[-1]; yy, xx = np.mgrid[0:H, 0:W]
    v = (1.10 - 0.30 * (yy - y0) / max(1, y1 - y0)) * (1.05 - 0.13 * (xx - x0) / max(1, x1 - x0)); rs = np.random.RandomState(seed + 11)
    v *= 1 + (((xx * 7 + yy * 13) % 5 == 0) * -0.07) + (((xx + yy * 3) % 7 == 0) * 0.05)
    for _ in range(max(2, (x1 - x0) // 9)):                                        # grime runs
        sx = rs.randint(x0, x1 + 1); col = np.where(al[:, sx])[0]
        if len(col): t0 = col[0] + rs.randint(0, max(1, len(col) // 2)); v[t0:t0 + rs.randint(4, 14), sx] *= 0.82
    v[yy >= y1 - 2] *= 0.8; sh = al & ~em; rgbv = a[..., :3]; rgbv[sh] = np.clip(rgbv[sh] * v[sh][:, None], 0, 255)
    up = np.roll(al, 1, 0); up[0] = False; lf = np.roll(al, 1, 1); lf[:, 0] = False; rt = np.roll(al, -1, 1); rt[:, -1] = False
    top = sh & ~up; rgbv[top] = rgbv[top] * 0.55 + np.array([190, 235, 255]) * 0.45
    le = sh & ~lf & ~top; rgbv[le] = rgbv[le] * 0.8 + np.array([120, 220, 255]) * 0.2
    re = sh & ~rt & ~top; rgbv[re] = rgbv[re] * 0.62 + np.array([255, 60, 150]) * 0.22
    a[..., :3] = rgbv; out = _dil(al) & ~al; a[out] = (7, 8, 16, 255)
    L.img = Image.fromarray(a.astype(np.uint8)); L.d = ImageDraw.Draw(L.img)
from PIL import ImageDraw

# ---- detail passes for the original 31 ----
def _d_dump(L, x, b, r):
    L.rect(x + 4, b - 20, x + 8, b - 17, '#0a0a12'); L.rect(x + 36, b - 20, x + 40, b - 17, '#0a0a12'); L.rect(x + 14, b - 19, x + 30, b - 16, '#e8e2d0'); L.rect(x + 16, b - 18, x + 20, b - 17, '#2a2a3a'); L.rect(x + 22, b - 18, x + 28, b - 17, '#2a2a3a')
    L.ell([x + 8, b - 33, x + 20, b - 26], '#1c1e2c'); L.rect(x + 22, b - 31, x + 24, b - 28, '#7fe9ff'); L.rect(x - 2, b - 25, x + 46, b - 24, '#0a0a12')
    for i in range(3): L.rect(x + 3 + i * 14, b - 8 + i % 2, x + 6 + i * 14, b - 4, '#6a3a1e')
def _d_car(L, x, b, r, van=False):
    w, h = (90, 38) if van else (84, 28)
    L.rect(x + 4, b - 5, x + w - 2, b - 4, '#c8ccd8'); L.rect(x + 2, b - 8, x + 5, b - 5, '#c8ccd8'); L.rect(x + w - 3, b - 8, x + w, b - 5, '#c8ccd8')
    for wx in (x + 14, x + w - 24): L.ell([wx - 1, b - 13, wx + 13, b + 1], '#0a0a12'); L.ell([wx + 2, b - 10, wx + 10, b - 2], '#9aa0b8'); L.ell([wx + 4, b - 8, wx + 8, b - 4], '#2a2d3a'); L.px(wx + 5, b - 8, '#ffffff')
    if van: L.rect(x + 36, b - 34, x + 37, b - 8, '#0a0a12'); L.rect(x + 40, b - 24, x + 44, b - 23, '#2a2d3a'); L.rect(x + 12, b - 17, x + 58, b - 15, '#ff2e88'); L.rect(x + 14, b - 41, x + 60, b - 39, '#4a4e63'); L.rect(x + 18, b - 41, x + 19, b - 38, '#4a4e63'); L.rect(x + 54, b - 41, x + 55, b - 38, '#4a4e63')
    else: L.rect(x + 41, b - 25, x + 42, b - 6, '#0a0a12'); L.rect(x + 32, b - 12, x + 36, b - 11, '#e8e8f0'); L.rect(x + 48, b - 12, x + 52, b - 11, '#e8e8f0'); L.rect(x + 8, b - 10, x + w - 6, b - 9, '#0a0a12'); L.line([(x + 46, b - 24), (x + 52, b - 17)], '#ffffff', 1); L.rect(x + 64, b - 17, x + 67, b - 15, '#0a0a12'); L.line([(x + 24, b - 28), (x + 20, b - 36)], '#6a7088', 1)
def _d_crate(L, x, b, r, s=20):
    for yy in (b - s + 7, b - s + 13): L.rect(x + 2, yy, x + s - 2, yy + 1, '#5a4224')
    for px_, py_ in ((x + 1, b - s + 1), (x + s - 2, b - s + 1), (x + 1, b - 2), (x + s - 2, b - 2)): L.px(px_, py_, '#d8d8e0')
    L.rect(x + s - 9, b - 9, x + s - 4, b - 4, '#e8e2d0'); L.rect(x + s - 8, b - 8, x + s - 5, b - 7, '#c8202a'); L.px(x + s - 7, b - 6, '#2a2a3a')
def _d_barrel(L, x, b, r): L.rect(x + 2, b - 20, x + 4, b, '#ffffff33' if False else mix('#c8452a', '#ffffff', 0.35)); L.rect(x + 8, b - 24, x + 11, b - 22, '#2a2d3a'); L.rect(x + 5, b - 6, x + 6, b - 1, '#5a1a10'); L.rect(x, b - 1, x + 14, b, '#3a1208')
def _d_bags(L, x, b, r):
    for ox, w, h in ((2, 6, 8), (11, 7, 10), (20, 5, 7)): L.line([(x + ox, b - h + 3), (x + ox + w // 2, b - h + 1)], '#5a6078', 1)
    L.rect(x + 26, b - 3, x + 31, b, '#d8d2c0'); L.rect(x + 27, b - 2, x + 30, b - 1, '#c8202a')
def _d_hyd(L, x, b, r): L.rect(x - 1, b - 8, x, b - 6, '#8a1018'); L.rect(x + 8, b - 8, x + 9, b - 6, '#8a1018'); L.px(x + 3, b - 11, '#ffffff'); L.rect(x + 3, b - 5, x + 5, b - 4, '#ffd27a'); L.px(x + 2, b - 3, '#3a0a10'); L.px(x + 6, b - 3, '#3a0a10')
def _d_bench(L, x, b, r):
    for i in range(1, 6): L.rect(x + i * 7, b - 18, x + i * 7 + 1, b - 15, '#5a3a24')
    L.rect(x, b - 14, x + 44, b - 13, '#6a4428'); L.rect(x + 1, b - 12, x + 3, b - 8, '#2a2d3a'); L.rect(x + 41, b - 12, x + 43, b - 8, '#2a2d3a'); L.rect(x + 2, b - 1, x + 7, b, '#2a1a10'); L.rect(x + 37, b - 1, x + 42, b, '#2a1a10'); L.rect(x + 18, b - 9, x + 24, b - 8, '#ff2e88')
def _d_barrier(L, x, b, r): L.rect(x, b - 2, x + 40, b, '#6a7088'); L.px(x + 8, b - 15, '#ff3b30', True); L.px(x + 32, b - 15, '#ff3b30', True); L.line([(x + 30, b - 14), (x + 33, b - 8), (x + 31, b - 4)], '#5a6078', 1); L.rect(x + 12, b - 17, x + 20, b - 16, '#e8e8f0')
def _d_pallet(L, x, b, r):
    for i in range(3):
        for j in range(1, 6): L.px(x + j * 6, b - i * 5 - 1, '#6a4a22')
    L.rect(x + 20, b - 22, x + 32, b - 17, '#d8d2c0'); L.rect(x + 22, b - 21, x + 30, b - 20, '#3d7bff'); L.rect(x + 4, b - 20, x + 14, b - 17, '#8a6a3a')
def _d_scoot(L, x, b, r): L.ell([x + 3, b - 7, x + 7, b - 3], '#9aa0b8'); L.ell([x + 27, b - 7, x + 31, b - 3], '#9aa0b8'); L.rect(x + 2, b - 20, x + 10, b - 13, '#2a2d3a'); L.rect(x + 3, b - 19, x + 9, b - 18, '#ff2e88', True); L.rect(x + 10, b - 18, x + 18, b - 16, '#0a0a12'); L.line([(x + 24, b - 24), (x + 21, b - 27)], '#8a93b8', 1); L.rect(x + 6, b - 8, x + 28, b - 7, '#0a0a12')
def _d_vend(L, x, b, r): L.rect(x, b - 31, x + 16, b - 30, '#0a0a14'); L.rect(x + 13, b - 11, x + 15, b - 9, '#39ff7a', True); L.rect(x + 1, b - 11, x + 11, b - 10, '#ffffff', True); L.rect(x + 14, b - 28, x + 16, b, '#10131f'); L.rect(x + 1, b - 2, x + 15, b, '#0a0a14'); L.rect(x + 5, b - 7, x + 11, b - 5, '#1d2238')
def _d_booth(L, x, b, r): L.rect(x + 8, b - 50, x + 9, b - 44, '#39ff7a', True); L.px(x + 8, b - 51, '#ffffff', True); L.rect(x + 14, b - 12, x + 19, b - 5, '#0c4a22'); [L.px(x + 15 + (i % 2) * 2, b - 11 + (i // 2) * 2, '#39ff7a', True) for i in range(6)]
def _d_cone(L, x, b, r): L.rect(x + 3, b - 9, x + 5, b - 8, '#ffffff'); L.px(x + 4, b - 11, '#ffd27a')
def _d_ac(L, x, b, r):
    for i in range(5): L.line([(x + 5, b - 11 + i * 2), (x + 15, b - 11 + i * 2)], '#4a4e63', 1)
    L.rect(x + 2, b, x + 5, b + 1, '#2a2d3a'); L.rect(x + 19, b, x + 22, b + 1, '#2a2d3a'); L.px(x + 20, b - 14, '#39ff7a', True); L.line([(x + 24, b - 6), (x + 27, b - 6), (x + 27, b)], '#9aa0b8', 1); L.rect(x + 19, b - 3, x + 21, b - 1, '#7fe9ff')
def _d_plant(L, x, b, r):
    for i in range(7): L.px(x + 3 + i * 5, b - 20 + (i * 3) % 6, ['#ff9ac8', '#ffd27a', '#ffffff'][i % 3])
    for i in range(1, 6): L.rect(x + i * 6, b - 10, x + i * 6 + 1, b, '#4a4256')
    L.rect(x, b - 1, x + 36, b, '#3a3444')
def _d_slant(L, x, b, r): L.px(x + 7, b - 23, '#ffffff', True); L.rect(x + 3, b - 5, x + 6, b - 4, '#3f8a4a'); L.px(x + 10, b - 3, '#3f8a4a'); L.rect(x + 5, b - 12, x + 9, b - 11, '#3e4152'); L.px(x + 7, b - 35, '#6c7086')
def _d_cart(L, x, b, r): L.ell([x + 9, b - 5, x + 13, b - 1], '#8a93b8'); L.ell([x + 37, b - 5, x + 41, b - 1], '#8a93b8'); L.rect(x + 36, b - 34, x + 44, b - 24, '#14162a'); L.rect(x + 37, b - 32, x + 43, b - 31, '#ffd27a', True); L.rect(x + 37, b - 29, x + 41, b - 28, '#ffd27a', True); L.rect(x + 8, b - 25, x + 14, b - 22, '#9aa0b8'); L.line([(x + 11, b - 26), (x + 12, b - 30), (x + 10, b - 33)], '#d8e8ff', 1); L.rect(x + 2, b - 11, x + 48, b - 10, '#6a4a30')
def _d_mail(L, x, b, r): L.rect(x + 3, b - 12, x + 9, b - 9, '#ffffff'); L.px(x + 4, b - 11, '#3d7bff'); L.rect(x + 1, b - 7, x + 11, b - 6, '#1c3a8a'); L.px(x + 9, b - 19, '#ffd27a')
def _d_tires(L, x, b, r):
    for i in range(4):
        for j in range(6): L.px(x + 1 + j * 3, b - 1 - i * 6, '#2a2d3a')
        L.px(x + 3, b - 5 - i * 6, '#6a7088')
def _d_aframe(L, x, b, r): L.px(x + 8, b - 21, '#6a7088'); L.rect(x + 1, b - 1, x + 4, b, '#0a0a12'); L.rect(x + 12, b - 1, x + 15, b, '#0a0a12'); L.px(x + 5, b - 15, '#ffffff', True)
def _d_fork(L, x, b, r):
    L.ell([x + 11, b - 7, x + 17, b - 1], '#8a93b8'); L.ell([x + 31, b - 7, x + 37, b - 1], '#8a93b8'); L.rect(x + 22, b - 41, x + 26, b - 38, '#ffb000', True); L.rect(x + 10, b - 14, x + 38, b - 12, '#1c1e2c')
    for i in range(4): L.rect(x + 12 + i * 6, b - 14, x + 15 + i * 6, b - 12, '#ffb000')
    L.rect(x + 22, b - 24, x + 28, b - 20, '#2a2d3a'); L.line([(x + 30, b - 22), (x + 33, b - 29)], '#2a2d3a', 1); L.rect(x + 41, b - 38, x + 42, b, '#9aa0b8'); L.rect(x + 44, b - 14, x + 46, b - 2, '#6a7088'); L.rect(x + 10, b - 18, x + 16, b - 17, '#0a0a12')
def _d_bike(L, x, b, r): L.px(x + 10, b - 8, '#9aa0b8'); L.px(x + 28, b - 8, '#9aa0b8'); L.rect(x + 16, b - 20, x + 21, b - 19, '#0a0a12'); L.line([(x + 28, b - 8), (x + 30, b - 19), (x + 33, b - 19)], '#9aa0b8', 1); L.rect(x, b - 1, x + 40, b, '#3a3e52')
def _d_news(L, x, b, r): L.rect(x + 3, b - 16, x + 11, b - 15, '#2a2d3a'); L.rect(x + 3, b - 14, x + 8, b - 13, '#6a7088'); L.rect(x + 3, b - 12, x + 10, b - 11, '#6a7088'); L.rect(x + 5, b - 7, x + 9, b - 5, '#2a2d3a'); L.px(x + 12, b - 6, '#ffffff')
def _d_sand(L, x, b, r):
    for r_ in range(3):
        for i in range(4 - r_): xx = x + i * 10 + r_ * 5; L.line([(xx + 5, b - 5 - r_ * 5), (xx + 6, b - r_ * 5)], '#8a7a58', 1); L.px(xx + 9, b - 2 - r_ * 5, '#8a7a58')
def _d_fireb(L, x, b, r):
    for i in range(3): L.px(x + 3 + i * 4, b - 16, '#ff7a1e', True); L.px(x + 5 + i * 3, b - 10, '#ffb000', True)
    L.rect(x, b - 1, x + 14, b, '#14151f'); L.px(x + 6, b - 33, '#ffd27a', True); L.px(x + 10, b - 36, '#ff7a1e', True)
def _d_koma(L, x, b, r): L.rect(x + 6, b - 14, x + 16, b - 13, '#3e4152'); L.rect(x + 2, b - 4, x + 8, b - 3, '#3f8a4a'); L.px(x + 16, b - 22, '#3e4152'); L.rect(x + 7, b - 18, x + 9, b - 10, '#6c7086'); L.rect(x + 8, b - 12, x + 15, b - 10, '#c8202a')
def _d_cont(L, x, b, r):
    c = '#e8e2d0'; L.rect(x + 72, b - 41, x + 94, b - 3, '#00000000' if False else mix('#3a4a8a', '#000000', 0.15))
    for cx in (x + 76, x + 81, x + 87, x + 92): L.rect(cx, b - 40, cx + 1, b - 4, '#c8ccd8'); L.rect(cx - 1, b - 24, cx + 2, b - 21, '#6a7088')
    for px_, py_ in ((x, b - 44), (x + 92, b - 44), (x, b - 4), (x + 92, b - 4)): L.rect(px_, py_, px_ + 4, py_ + 4, '#1c1e2c'); L.px(px_ + 1, py_ + 1, '#6a7088')
    L.rect(x + 6, b - 38, x + 34, b - 30, c); [L.rect(x + 8 + i * 5, b - 36, x + 11 + i * 5, b - 32, '#1c1e2c') for i in range(5)]; L.rect(x + 6, b - 27, x + 22, b - 25, c); L.rect(x + 40, b - 38, x + 50, b - 28, '#ffb000'); L.poly([(x + 45, b - 36), (x + 42, b - 30), (x + 48, b - 30)], '#1c1e2c')
    for i in range(6): L.rect(x + 10 + i * 11, b - 6 - (i * 5) % 9, x + 13 + i * 11, b - 1, '#6a3a1e')
    L.line([(x + 52, b - 20), (x + 58, b - 12), (x + 64, b - 22), (x + 70, b - 10)], '#ff2e88', 1)
DET = {'Dumpster': _d_dump, 'Parked car': _d_car, 'Police cruiser': _d_car, 'Delivery van': lambda L, x, b, r: _d_car(L, x, b, r, True), 'Crate': _d_crate, 'Fuel barrel': _d_barrel, 'Trash bags': _d_bags, 'Hydrant': _d_hyd, 'Bench': _d_bench, 'Jersey barrier': _d_barrier,
       'Crate stack': lambda L, x, b, r: (_d_crate(L, x, b, r), _d_crate(L, x + 20, b, r), _d_crate(L, x + 9, b - 20, r)), 'Barrel trio': lambda L, x, b, r: (_d_barrel(L, x, b, r), _d_barrel(L, x + 20, b, r)),
       'Pallet stack': _d_pallet, 'Scooter': _d_scoot, 'Vending machine': _d_vend, 'Network booth': _d_booth, 'Traffic cone': _d_cone, 'A/C unit': _d_ac, 'Planter': _d_plant, 'Stone lantern': _d_slant, 'Food cart': _d_cart, 'Mailbox': _d_mail, 'Tire stack': _d_tires,
       'Sign board': _d_aframe, 'Shipping container': _d_cont, 'Forklift': _d_fork, 'Bike rack': _d_bike, 'News box': _d_news, 'Sandbags': _d_sand, 'Fire barrel': _d_fireb, 'Guardian statue': _d_koma}

# ---- 20 new props ----
def phonebooth(L, x, b):
    L.rect(x, b - 44, x + 22, b, '#1f4a5a'); L.rect(x + 2, b - 38, x + 20, b - 6, '#0e2630'); L.rect(x + 3, b - 37, x + 10, b - 8, '#8fd0ff33' if False else '#2a6a80'); L.rect(x + 12, b - 37, x + 19, b - 8, '#2a6a80'); L.line([(x + 4, b - 30), (x + 9, b - 36)], '#bfeaff', 1); L.line([(x + 13, b - 24), (x + 18, b - 34)], '#bfeaff', 1)
    L.rect(x - 1, b - 47, x + 23, b - 42, '#14303a'); L.rect(x + 2, b - 46, x + 20, b - 43, '#ffd27a', True); L.rect(x + 13, b - 28, x + 18, b - 18, '#14162a'); L.rect(x + 14, b - 26, x + 17, b - 23, '#39ff7a', True); L.line([(x + 14, b - 18), (x + 12, b - 12), (x + 15, b - 10)], '#0a0a12', 1); L.rect(x, b - 2, x + 22, b, '#0e2630'); L.rect(x + 10, b - 38, x + 12, b - 6, '#1f4a5a')
def hoload(L, x, b, c='#ff2e88'):
    L.rect(x + 2, b - 4, x + 14, b, '#2a2d3a'); L.rect(x + 4, b - 52, x + 12, b - 4, '#14162a'); L.rect(x + 5, b - 50, x + 11, b - 10, c, True)
    for i in range(8): L.rect(x + 5, b - 48 + i * 5, x + 11, b - 47 + i * 5, mix(c, '#ffffff', 0.6), True)
    L.rect(x + 6, b - 40, x + 10, b - 32, '#ffffff', True); L.rect(x + 3, b - 54, x + 13, b - 52, '#4a4e63'); L.px(x + 8, b - 7, '#39ff7a', True); L.rect(x + 6, b - 24, x + 10, b - 18, mix(c, '#000000', 0.5))
def shopcart(L, x, b):
    L.poly([(x + 4, b - 20), (x + 28, b - 20), (x + 24, b - 8), (x + 8, b - 8)], '#6a7088'); L.poly([(x + 6, b - 18), (x + 26, b - 18), (x + 23, b - 10), (x + 9, b - 10)], '#1c1e2c')
    for i in range(5): L.line([(x + 8 + i * 4, b - 19), (x + 10 + i * 3, b - 9)], '#9aa0b8', 1)
    L.line([(x + 6, b - 14), (x + 26, b - 14)], '#9aa0b8', 1); L.line([(x + 4, b - 20), (x, b - 26)], '#9aa0b8', 1); L.rect(x - 1, b - 27, x + 4, b - 25, '#ff2e88'); L.line([(x + 9, b - 8), (x + 8, b - 3)], '#6a7088', 1); L.line([(x + 23, b - 8), (x + 24, b - 3)], '#6a7088', 1)
    L.ell([x + 6, b - 4, x + 10, b], '#0a0a12'); L.ell([x + 22, b - 4, x + 26, b], '#0a0a12'); L.rect(x + 12, b - 17, x + 18, b - 12, '#ffb000'); L.rect(x + 19, b - 16, x + 23, b - 11, '#29e6ff')
def drumstack(L, x, b, c='#3a6a8a'):
    for (ox, oy, cc) in ((0, 0, c), (22, 0, '#8a3a2a'), (11, 19, c)):
        L.ell([x + ox, b - 20 - oy, x + ox + 20, b - oy], mix(cc, '#000000', 0.25)); L.ell([x + ox + 2, b - 18 - oy, x + ox + 18, b - 2 - oy], cc); L.ell([x + ox + 5, b - 15 - oy, x + ox + 15, b - 5 - oy], mix(cc, '#000000', 0.3)); L.ell([x + ox + 6, b - 14 - oy, x + ox + 14, b - 6 - oy], cc); L.rect(x + ox + 12, b - 15 - oy, x + ox + 14, b - 13 - oy, '#d8d8e0'); L.px(x + ox + 6, b - 16 - oy, '#ffffff')
    L.poly([(x - 2, b), (x + 2, b - 4), (x + 4, b)], '#6a4a22'); L.poly([(x + 40, b), (x + 42, b - 4), (x + 46, b)], '#6a4a22')
def generator(L, x, b):
    L.rect(x + 2, b - 22, x + 34, b - 4, '#2a2d3a'); L.rect(x, b - 24, x + 36, b - 22, '#ffb000'); L.rect(x, b - 24, x + 2, b, '#ffb000'); L.rect(x + 34, b - 24, x + 36, b, '#ffb000'); L.rect(x, b - 2, x + 36, b, '#ffb000')
    L.rect(x + 4, b - 30, x + 20, b - 24, '#c8202a'); L.rect(x + 10, b - 32, x + 14, b - 30, '#1c1e2c'); L.rect(x + 4, b - 20, x + 18, b - 8, '#4a4e63')
    for i in range(5): L.rect(x + 5 + i * 3, b - 19, x + 6 + i * 3, b - 9, '#1c1e2c')
    L.rect(x + 21, b - 20, x + 32, b - 8, '#14162a'); L.px(x + 23, b - 18, '#39ff7a', True); L.px(x + 26, b - 18, '#ff3b30', True); L.rect(x + 23, b - 15, x + 30, b - 12, '#ffd27a', True); L.ell([x + 24, b - 11, x + 28, b - 7], '#6a7088')
    L.line([(x + 22, b - 30), (x + 28, b - 30), (x + 28, b - 36)], '#6a7088', 2); L.poly([(x + 6, b - 28), (x + 10, b - 28), (x + 8, b - 25)], '#ffd27a')
def spool(L, x, b):
    L.rect(x + 6, b - 24, x + 24, b - 4, '#14162a')
    for i in range(6): L.rect(x + 6, b - 23 + i * 3, x + 24, b - 22 + i * 3, '#2a2d3a')
    for ox in (0, 20): L.rect(x + ox, b - 30, x + ox + 10, b, '#b08a4a'); L.rect(x + ox, b - 30, x + ox + 2, b, '#d0aa6a'); L.rect(x + ox + 8, b - 30, x + ox + 10, b, '#6a4a22'); [L.rect(x + ox, b - 26 + i * 7, x + ox + 10, b - 25 + i * 7, '#6a4a22') for i in range(4)]; L.px(x + ox + 4, b - 15, '#d8d8e0')
    L.line([(x + 24, b - 6), (x + 30, b - 2), (x + 34, b - 1)], '#14162a', 2); L.rect(x + 12, b - 16, x + 18, b - 12, '#e8e2d0')
def lockers(L, x, b, c='#3a6a6a'):
    for i in range(2):
        xx = x + i * 12; L.rect(xx, b - 40, xx + 12, b - 2, c); L.rect(xx, b - 40, xx + 12, b - 39, mix(c, '#ffffff', 0.4)); L.rect(xx + 11, b - 40, xx + 12, b - 2, mix(c, '#000000', 0.5))
        for j in range(3): L.rect(xx + 3, b - 36 + j * 2, xx + 9, b - 35 + j * 2, mix(c, '#000000', 0.55))
        L.rect(xx + 8, b - 22, xx + 10, b - 18, '#d8d8e0'); L.rect(xx + 3, b - 28, xx + 7, b - 26, '#e8e2d0'); L.rect(xx + 3, b - 8, xx + 9, b - 7, mix(c, '#000000', 0.55))
    L.rect(x + 1, b - 2, x + 3, b, '#1c1e2c'); L.rect(x + 21, b - 2, x + 23, b, '#1c1e2c'); L.line([(x + 14, b - 16), (x + 20, b - 12), (x + 16, b - 9)], '#ff2e88', 1); L.rect(x + 2, b - 43, x + 9, b - 40, '#8a6a3a')
def ramen(L, x, b):
    L.rect(x + 2, b - 18, x + 54, b - 14, '#8a5a34'); L.rect(x + 2, b - 14, x + 54, b, '#5a3a24'); [L.rect(x + 4 + i * 10, b - 13, x + 5 + i * 10, b, '#3a2418') for i in range(6)]
    L.rect(x + 3, b - 44, x + 5, b - 18, '#3a2418'); L.rect(x + 51, b - 44, x + 53, b - 18, '#3a2418'); L.poly([(x - 2, b - 44), (x + 58, b - 44), (x + 54, b - 50), (x + 2, b - 50)], '#2a2d3a'); L.rect(x - 2, b - 45, x + 58, b - 44, '#6a7088')
    for i in range(5): L.rect(x + 5 + i * 9, b - 44, x + 13 + i * 9, b - 34, '#c8202a' if i % 2 == 0 else '#e8e2d0'); L.rect(x + 8 + i * 9, b - 41, x + 10 + i * 9, b - 37, '#e8e2d0' if i % 2 == 0 else '#c8202a')
    L.ell([x + 44, b - 34, x + 52, b - 22], '#ff5a3c', True); L.rect(x + 46, b - 36, x + 50, b - 34, '#1c1e2c'); L.rect(x + 14, b - 24, x + 26, b - 18, '#6a7088'); L.rect(x + 13, b - 25, x + 27, b - 24, '#9aa0b8'); L.line([(x + 18, b - 26), (x + 19, b - 30), (x + 17, b - 33)], '#d8e8ff', 1); L.line([(x + 23, b - 26), (x + 22, b - 31)], '#d8e8ff', 1)
    for i in range(3): L.rect(x + 32 + i * 4, b - 21, x + 35 + i * 4, b - 18, '#e8e2d0')
    L.rect(x + 8, b - 30, x + 22, b - 27, '#ffd27a', True)
def moto(L, x, b, c='#c8202a'):
    for wx in (x, x + 32): L.ell([wx, b - 14, wx + 14, b], '#0a0a12'); L.ell([wx + 3, b - 11, wx + 11, b - 3], '#6a7088'); L.ell([wx + 5, b - 9, wx + 9, b - 5], '#1c1e2c')
    L.poly([(x + 7, b - 8), (x + 18, b - 20), (x + 32, b - 18), (x + 39, b - 8), (x + 24, b - 6)], '#2a2d3a'); L.poly([(x + 18, b - 22), (x + 32, b - 22), (x + 34, b - 16), (x + 20, b - 15)], c); L.rect(x + 20, b - 21, x + 30, b - 20, mix(c, '#ffffff', 0.5)); L.rect(x + 6, b - 20, x + 19, b - 17, '#14162a')
    L.line([(x + 39, b - 8), (x + 35, b - 26)], '#9aa0b8', 2); L.rect(x + 31, b - 28, x + 38, b - 26, '#14162a'); L.rect(x + 37, b - 24, x + 40, b - 20, '#fff3a8', True); L.rect(x + 4, b - 19, x + 6, b - 17, '#ff3b30', True); L.line([(x + 10, b - 6), (x + 26, b - 4)], '#c8ccd8', 2); L.rect(x + 20, b - 14, x + 28, b - 8, '#4a4e63')
def rack(L, x, b):
    L.rect(x, b - 46, x + 20, b, '#14162a'); L.rect(x, b - 46, x + 20, b - 45, '#4a4e63'); L.rect(x + 18, b - 45, x + 20, b, '#0a0a12')
    for i in range(9):
        y = b - 43 + i * 4.6; L.rect(x + 2, y, x + 17, y + 3, '#23262f'); L.px(x + 3, y + 1, ['#39ff7a', '#39ff7a', '#ffb000', '#39ff7a', '#ff3b30'][i % 5], True); L.px(x + 5, y + 1, '#39ff7a', True); L.rect(x + 9, y + 1, x + 15, y + 2, '#3a3e52')
    L.line([(x + 18, b - 30), (x + 24, b - 22), (x + 22, b - 8), (x + 26, b)], '#3d7bff', 1); L.rect(x, b - 1, x + 20, b, '#0a0a12')
def pipe(L, x, b):
    L.rect(x + 14, b - 32, x + 54, b, '#8a8fa0'); L.rect(x + 14, b - 32, x + 54, b - 29, '#b8bcc8'); L.rect(x + 14, b - 6, x + 54, b, '#5a5e6c'); L.ell([x + 42, b - 32, x + 58, b], '#6a6e7c')
    L.ell([x, b - 32, x + 28, b], '#9a9eb0'); L.ell([x + 4, b - 28, x + 24, b - 4], '#0a0a12'); L.ell([x + 8, b - 24, x + 24, b - 6], '#14162a'); L.rect(x + 30, b - 22, x + 44, b - 16, '#e8e2d0'); L.rect(x + 32, b - 20, x + 42, b - 18, '#1c1e2c'); L.line([(x + 34, b - 30), (x + 38, b - 24), (x + 36, b - 12)], '#5a5e6c', 1); L.rect(x + 10, b - 4, x + 14, b - 2, '#3f8a4a')
def scaffold(L, x, b):
    for px_ in (x + 2, x + 40): L.rect(px_, b - 62, px_ + 2, b, '#9aa0b8')
    for y in (b - 22, b - 44): L.rect(x, y, x + 44, y + 3, '#b08a4a'); L.rect(x, y + 3, x + 44, y + 4, '#6a4a22')
    L.line([(x + 3, b - 22), (x + 41, b)], '#6a7088', 1); L.line([(x + 3, b), (x + 41, b - 22)], '#6a7088', 1); L.line([(x + 3, b - 44), (x + 41, b - 24)], '#6a7088', 1); L.rect(x, b - 62, x + 44, b - 60, '#9aa0b8')
    for i in range(7): L.rect(x + 30, b - 4 - i * 6, x + 38, b - 3 - i * 6, '#c8ccd8')
    L.poly([(x + 4, b - 60), (x + 24, b - 60), (x + 22, b - 46), (x + 6, b - 48)], '#29a0b8'); L.rect(x + 10, b - 26, x + 18, b - 22, '#ffb000'); L.rect(x + 2, b - 1, x + 6, b, '#1c1e2c'); L.rect(x + 38, b - 1, x + 42, b, '#1c1e2c')
def gascage(L, x, b):
    for i, cc in enumerate(('#c8202a', '#3d7bff', '#9aa0b8')): L.rect(x + 4 + i * 8, b - 28, x + 10 + i * 8, b - 2, cc); L.rect(x + 4 + i * 8, b - 28, x + 6 + i * 8, b - 2, mix(cc, '#ffffff', 0.35)); L.rect(x + 6 + i * 8, b - 32, x + 8 + i * 8, b - 28, '#d8b04a')
    L.rect(x, b - 36, x + 30, b - 34, '#4a4e63'); L.rect(x, b - 2, x + 30, b, '#4a4e63'); L.rect(x, b - 36, x + 2, b, '#4a4e63'); L.rect(x + 28, b - 36, x + 30, b, '#4a4e63')
    for i in range(1, 6): L.line([(x + i * 5, b - 34), (x + i * 5, b - 2)], '#6a7088', 1)
    for i in range(1, 5): L.line([(x + 2, b - 34 + i * 7), (x + 28, b - 34 + i * 7)], '#6a7088', 1)
    L.poly([(x + 10, b - 12), (x + 20, b - 12), (x + 15, b - 22)], '#ffd21e'); L.rect(x + 14, b - 18, x + 16, b - 15, '#1c1e2c')
def fishcrate(L, x, b):
    for i in range(2):
        y = b - i * 11; L.rect(x + i, y - 11, x + 28 - i, y, '#2a6ab8'); L.rect(x + i, y - 11, x + 28 - i, y - 10, '#6aa8f0'); [L.rect(x + 3 + j * 5, y - 7, x + 6 + j * 5, y - 4, '#14385e') for j in range(5)]
    L.rect(x + 2, b - 25, x + 26, b - 22, '#e8f6ff'); [L.px(x + 3 + j * 3, b - 26, '#ffffff') for j in range(8)]; L.poly([(x + 6, b - 25), (x + 12, b - 29), (x + 16, b - 25)], '#9ab8c8'); L.poly([(x + 18, b - 25), (x + 22, b - 28), (x + 25, b - 25)], '#ff8fa8'); L.px(x + 8, b - 26, '#14162a')
def arcade(L, x, b, c='#6a2a9a'):
    L.poly([(x, b), (x, b - 40), (x + 6, b - 46), (x + 22, b - 46), (x + 22, b)], c); L.poly([(x, b - 40), (x + 6, b - 46), (x + 6, b), (x, b)], mix(c, '#000000', 0.4))
    L.rect(x + 7, b - 45, x + 21, b - 40, '#ffd27a', True); L.rect(x + 8, b - 38, x + 20, b - 26, '#0a0a12'); L.rect(x + 9, b - 37, x + 19, b - 27, '#29e6ff', True); L.rect(x + 11, b - 34, x + 14, b - 31, '#ff2e88', True); L.px(x + 16, b - 30, '#ffffff', True)
    L.poly([(x + 6, b - 24), (x + 22, b - 24), (x + 22, b - 20), (x + 4, b - 20)], '#23262f'); L.rect(x + 10, b - 27, x + 11, b - 24, '#c8ccd8'); L.px(x + 10, b - 28, '#ff3b30'); L.px(x + 15, b - 23, '#ffb000', True); L.px(x + 18, b - 23, '#39ff7a', True)
    L.rect(x + 10, b - 16, x + 18, b - 6, mix(c, '#000000', 0.35)); L.rect(x + 12, b - 13, x + 16, b - 11, '#ffd27a'); L.line([(x + 7, b - 18), (x + 21, b - 2)], mix(c, '#ffffff', 0.35), 1)
def transformer(L, x, b):
    L.rect(x, b - 28, x + 36, b - 2, '#3f6a4a'); L.rect(x, b - 28, x + 36, b - 26, '#6a9a78'); L.rect(x, b - 2, x + 36, b, '#5a5e6c')
    for i in range(7): L.rect(x + 22 + i * 2, b - 24, x + 23 + i * 2, b - 4, '#25402c')
    L.rect(x + 3, b - 24, x + 19, b - 5, '#335a3e'); L.rect(x + 17, b - 16, x + 18, b - 12, '#c8ccd8'); L.poly([(x + 6, b - 9), (x + 14, b - 9), (x + 10, b - 18)], '#ffd21e'); L.line([(x + 10, b - 15), (x + 9, b - 12), (x + 11, b - 12), (x + 10, b - 10)], '#1c1e2c', 1)
    for i in range(3): L.rect(x + 6 + i * 10, b - 34, x + 9 + i * 10, b - 28, '#8a5a3a'); L.rect(x + 5 + i * 10, b - 32, x + 10 + i * 10, b - 31, '#c8a078'); L.px(x + 7 + i * 10, b - 35, '#7fe9ff', True)
    L.line([(x + 7, b - 35), (x + 17, b - 37), (x + 27, b - 35)], '#14162a', 1)
def ibc(L, x, b):
    L.rect(x, b - 4, x + 32, b, '#b08a4a'); L.rect(x + 2, b - 2, x + 8, b, '#1c1e2c'); L.rect(x + 14, b - 2, x + 18, b, '#1c1e2c'); L.rect(x + 24, b - 2, x + 30, b, '#1c1e2c')
    L.rect(x + 1, b - 30, x + 31, b - 4, '#d8e4ec'); L.rect(x + 1, b - 18, x + 31, b - 4, '#6ab8e8'); L.rect(x + 1, b - 19, x + 31, b - 18, '#bfeaff')
    for i in range(7): L.line([(x + 1 + i * 5, b - 30), (x + 1 + i * 5, b - 4)], '#9aa0b8', 1)
    for i in range(4): L.line([(x + 1, b - 30 + i * 7), (x + 31, b - 30 + i * 7)], '#9aa0b8', 1)
    L.rect(x + 12, b - 34, x + 20, b - 30, '#1c1e2c'); L.rect(x + 12, b - 26, x + 22, b - 20, '#e8e2d0'); L.rect(x + 14, b - 24, x + 20, b - 23, '#c8202a'); L.rect(x + 13, b - 8, x + 17, b - 4, '#c8202a')
def drone(L, x, b):
    L.line([(x + 8, b - 2), (x + 8, b - 8)], '#6a7088', 1); L.line([(x + 36, b - 2), (x + 36, b - 8)], '#6a7088', 1); L.rect(x + 4, b - 2, x + 12, b, '#2a2d3a'); L.rect(x + 32, b - 2, x + 40, b, '#2a2d3a')
    L.poly([(x + 10, b - 8), (x + 34, b - 8), (x + 30, b - 16), (x + 14, b - 16)], '#e8eef8'); L.rect(x + 14, b - 16, x + 30, b - 15, '#ffffff'); L.rect(x + 16, b - 13, x + 28, b - 10, '#14162a'); L.px(x + 18, b - 12, '#39ff7a', True); L.px(x + 26, b - 12, '#ff3b30', True)
    for ax in (x + 2, x + 42): L.rect(ax - 2, b - 15, ax + 2, b - 12, '#2a2d3a'); L.line([(ax, b - 13), (x + 22, b - 13)], '#4a4e63', 2); L.rect(ax - 8, b - 17, ax + 8, b - 16, '#9aa0b8'); L.px(ax, b - 18, '#1c1e2c')
    L.rect(x + 16, b - 8, x + 28, b - 1, '#b08a4a'); L.rect(x + 21, b - 8, x + 23, b - 1, '#d8d2c0'); L.rect(x + 17, b - 5, x + 20, b - 3, '#e8e2d0')
def sake(L, x, b):
    for (ox, oy) in ((0, 0), (20, 0), (10, 19)):
        L.rect(x + ox, b - 20 - oy, x + ox + 19, b - oy, '#c8a868'); L.rect(x + ox, b - 20 - oy, x + ox + 19, b - 18 - oy, '#e8cf98'); L.rect(x + ox, b - 2 - oy, x + ox + 19, b - oy, '#8a6e3a')
        for i in range(4): L.line([(x + ox + 1 + i * 5, b - 18 - oy), (x + ox + 3 + i * 5, b - 2 - oy)], '#a88a4c', 1)
        L.rect(x + ox + 4, b - 16 - oy, x + ox + 15, b - 5 - oy, '#f4f0e4'); L.rect(x + ox + 8, b - 14 - oy, x + ox + 11, b - 7 - oy, '#c8202a'); L.rect(x + ox + 6, b - 12 - oy, x + ox + 13, b - 11 - oy, '#c8202a'); L.rect(x + ox, b - 11 - oy, x + ox + 19, b - 10 - oy, '#6a4a22')
def wreck(L, x, b):
    c, dk = '#4a3a34', '#241a18'; L.rect(x + 4, b - 16, x + 82, b - 6, c); L.poly([(x + 18, b - 16), (x + 28, b - 28), (x + 56, b - 27), (x + 68, b - 16)], c); L.poly([(x + 23, b - 17), (x + 30, b - 25), (x + 40, b - 25), (x + 40, b - 17)], '#0a0a12'); L.poly([(x + 43, b - 17), (x + 43, b - 25), (x + 54, b - 24), (x + 62, b - 17)], '#0a0a12')
    L.line([(x + 44, b - 24), (x + 50, b - 18)], '#6a7088', 1); L.line([(x + 50, b - 24), (x + 47, b - 20)], '#6a7088', 1); L.rect(x + 4, b - 8, x + 82, b - 6, dk)
    for wx in (x + 12, x + 60): L.rect(wx, b - 6, wx + 12, b, '#8a8fa0'); L.rect(wx, b - 6, wx + 12, b - 5, '#b8bcc8'); L.rect(wx + 5, b - 6, wx + 6, b, '#5a5e6c')
    for i in range(7): L.rect(x + 8 + i * 11, b - 14 + (i * 3) % 5, x + 13 + i * 11, b - 10 + (i * 3) % 5, '#7a3a1e')
    L.poly([(x + 66, b - 16), (x + 82, b - 18), (x + 84, b - 12), (x + 70, b - 12)], dk); L.px(x + 74, b - 19, '#ff7a1e', True); L.px(x + 78, b - 21, '#ffb000', True); L.px(x + 71, b - 20, '#ff5a1e', True); L.line([(x + 76, b - 22), (x + 74, b - 28), (x + 77, b - 33)], '#5a5e6c', 1); L.rect(x + 2, b - 12, x + 5, b - 9, '#1c1e2c')
NEW = [
    ('Phone booth', 24, lambda L, x, b, r: phonebooth(L, x, b), 'HIDE'), ('Holo-ad pillar', 16, lambda L, x, b, r: hoload(L, x, b, r.choice(['#ff2e88', '#29e6ff', '#ffb000'])), 'HIDE · BREAK · sparks'),
    ('Shopping cart', 30, lambda L, x, b, r: shopcart(L, x + 1, b), 'KICK · rolls'), ('Drum pyramid', 46, lambda L, x, b, r: drumstack(L, x + 2, b), 'HIDE · BREAK'),
    ('Generator', 38, lambda L, x, b, r: generator(L, x, b), 'HIDE · explodes'), ('Cable spool', 36, lambda L, x, b, r: spool(L, x, b), 'HIDE · KICK · rolls'),
    ('Steel lockers', 26, lambda L, x, b, r: lockers(L, x, b, r.choice(['#3a6a6a', '#6a3a4a', '#4a5a7a'])), 'HIDE · BREAK'), ('Ramen stall', 60, lambda L, x, b, r: ramen(L, x + 2, b), 'HIDE'),
    ('Motorcycle', 48, lambda L, x, b, r: moto(L, x, b, r.choice(['#c8202a', '#29a0b8', '#e8d21e'])), 'HIDE (crouch) · KICK over'), ('Server rack', 26, lambda L, x, b, r: rack(L, x, b), 'HIDE · BREAK · sparks'),
    ('Concrete pipe', 60, lambda L, x, b, r: pipe(L, x, b), 'HIDE'), ('Scaffold tower', 46, lambda L, x, b, r: scaffold(L, x, b), 'HIDE · climb'),
    ('Gas cage', 32, lambda L, x, b, r: gascage(L, x, b), 'BREAK · explodes'), ('Fish crates', 30, lambda L, x, b, r: fishcrate(L, x, b), 'JUMP · BREAK'),
    ('Arcade cabinet', 24, lambda L, x, b, r: arcade(L, x, b, r.choice(['#6a2a9a', '#1f6b78', '#8a1f3a'])), 'HIDE · BREAK'), ('Transformer', 38, lambda L, x, b, r: transformer(L, x, b), 'HIDE · sparks'),
    ('Water tote', 34, lambda L, x, b, r: ibc(L, x, b), 'HIDE · BREAK · floods'), ('Cargo drone', 46, lambda L, x, b, r: drone(L, x, b), 'JUMP · BREAK'),
    ('Sake barrels', 42, lambda L, x, b, r: sake(L, x, b), 'HIDE · BREAK'), ('Burnt-out car', 88, lambda L, x, b, r: wreck(L, x, b), 'HIDE'),
]
PROPS += NEW; IDX.update({p[0]: p for p in NEW})
SETS['port'] += ['Drum pyramid', 'Generator', 'Cable spool', 'Fish crates', 'Water tote', 'Scaffold tower', 'Gas cage', 'Steel lockers']
SETS['north'] += ['Sake barrels', 'Ramen stall', 'Cable spool', 'Water tote', 'Concrete pipe']
SETS['central'] += ['Phone booth', 'Holo-ad pillar', 'Transformer', 'Motorcycle', 'Server rack', 'Cargo drone']
SETS['bay'] += ['Ramen stall', 'Arcade cabinet', 'Holo-ad pillar', 'Motorcycle', 'Shopping cart', 'Burnt-out car', 'Sake barrels', 'Phone booth']
SETS['dmz'] += ['Phone booth', 'Shopping cart', 'Arcade cabinet', 'Cargo drone', 'Concrete pipe', 'Ramen stall']

def render(nm, r, seed=0):
    _, w, fn, tag = IDX[nm]; T = SL(w + 14, 72); fn(T, 7, 68, r)
    if nm in DET: DET[nm](T, 7, 68, r)
    enrich(T, seed); im = T.final(1.0); bb = im.split()[3].point(lambda a: 255 if a > 200 else 0).getbbox(); base = T._p(68) + 1
    return im.crop((max(0, bb[0] - 2), max(0, bb[1] - 3), min(im.width, bb[2] + 2), base)), tag
def place(L, k, prof, r, want=32):
    def hat(x):
        for a, b, h in prof:
            if a <= x < b: return h
        return 0
    x, n, names = 6, 0, SETS[k]; last = None; tries = 0
    while x < L.w - 20 and n < want and tries < 4000:
        tries += 1; nm = r.choice(names)
        if nm == last or (IDX[nm][1] > 56 and r.random() < 0.6): continue
        im, _t = render(nm, r, n); w = im.width; hs = {hat(x - 2), hat(x + w // 2), hat(x + w + 2)}
        if len(hs) > 1 or None in hs or x + w > L.w - 4: x += 6; continue
        base = G - hs.pop(); L.img.alpha_composite(im, (x, base - im.height + 1)); L.d = ImageDraw.Draw(L.img); n += 1; last = nm; x += w + r.randint(4, 14)
    return n
def sheet():
    cols, cw, ch = 9, 156, 112; rows = -(-len(PROPS) // cols); sh = Image.new('RGBA', (cols * cw, rows * ch)); r = random.Random(4)
    for i, (nm, w, fn, t) in enumerate(PROPS):
        im, _ = render(nm, r, i); cx, cy = (i % cols) * cw, (i // cols) * ch; sd = Image.new('RGBA', (cw, ch)); ImageDraw.Draw(sd).ellipse([cw // 2 - im.width // 2 - 2, ch - 12, cw // 2 + im.width // 2 + 2, ch - 3], fill=(0, 0, 0, 130))
        sh.alpha_composite(sd.filter(ImageFilter.GaussianBlur(3)), (cx, cy)); sh.alpha_composite(im, (cx + (cw - im.width) // 2, cy + ch - 7 - im.height))
    sh.save(f'{OUT}/props2.png'); return sh
from PIL import ImageFilter
if __name__ == '__main__':
    s = sheet(); bg = Image.new('RGB', s.size, (16, 19, 44)); bg.paste(s, (0, 0), s); bg.save('/tmp/props2.png'); print(len(PROPS), s.size)
