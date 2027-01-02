"""The people who are not fighting: six passers-by, a courier and a noodle cook. Empty hands, ordinary evenings."""
import math
from art3 import HERO, IDLE, I2, WALK, RUN, LOOK, tw
def C(**k): d = dict(HERO); d.update(cyber=False, tail=0, weapon=None, head='fringe', torso='coat'); d.update(k); return d
def wear(c, l, d, **k): return dict(coat=c, coatl=l, coatd=d, arm=c, armd=d, arml=l, **k)
def hair(c, l, d): return dict(hair=c, hairl=l, haird=d)
CROWD = dict(
 civ0=C(**wear('#3f7a72', '#8fd0c0', '#1f443f'), **hair('#1c1a26', '#4a4660', '#0c0b12'), head='bob', lining='#e8c080', pant='#3a3446', pantd='#201c28', sole='#e8e4da', skin='#dfae8c', skind='#a87858', eye='#2a2030', tail=.45),
 civ1=C(**wear('#7a5a8a', '#c0a0d8', '#40304a'), **hair('#8a5a30', '#c89058', '#4a2c14'), head='curls', torso='suit', lining='#f0e0c0', pant='#2a3050', pantd='#161a30', sole='#c8a060', skin='#8a5a3c', skind='#5c3a26', eye='#1a1420', bulk=1.1),
 civ2=C(**wear('#b8b0a0', '#f0e8d8', '#6e685c'), **hair('#c9cddc', '#ffffff', '#7a80a0'), head='pomp', lining='#4a6a9a', pant='#54483c', pantd='#302820', sole='#2a2430', skin='#eab894', skind='#b8805e', eye='#2a2030', tail=.7, bulk=1.05),
 civ3=C(**wear('#a8485a', '#f09aa8', '#5c2430'), **hair('#241c30', '#5a4a78', '#100c18'), head='tail', torso='skirt', skirt='#3a3e5a', lining='#f0d0a0', pant='#54485e', pantd='#302838', boot='#3a2430', sole='#f0e8e0', skin='#f0c6a4', skind='#b88a68', eye='#2a1a2a'),
 civ4=C(**wear('#4a6a9a', '#9ac0f0', '#283c5c'), **hair('#14121c', '#3c384e', '#08070c'), head='locs', torso='vest', lining='#ffb000', pant='#5a5040', pantd='#342e24', sole='#e8d8b0', skin='#6e4630', skind='#4a2e20', eye='#100c14', bulk=1.08),
 civ5=C(**wear('#6a7a4a', '#b0c888', '#3a4428'), **hair('#6a7a4a', '#b0c888', '#3a4428'), head='hoodup', lining='#e8e0d0', pant='#2c2e40', pantd='#181a26', sole='#ff8a5a', skin='#d8a884', skind='#a07450', eye='#2a2030'),
 courier=C(**wear('#e8c41e', '#fff08a', '#8a7010'), **hair('#e0402e', '#ff9a80', '#7a1c12'), head='braid', torso='vest', lining='#1a1a26', pant='#22243a', pantd='#12131f', boot='#e8e8f0', sole='#29e6ff', skin='#eab894', skind='#b8805e', eye='#1a1420'),
 cook=C(**wear('#e8ecf0', '#ffffff', '#9aa4b8'), **hair('#e8ecf0', '#ffffff', '#9aa4b8'), head='bald', torso='robe', lining='#c8202a', pant='#3a3a4a', pantd='#20202c', sole='#c8202a', skin='#dfae8c', skind='#a87858', eye='#2a2030', bulk=1.3))
# twenty pictures each, in the same order as everybody else's
def poses(k, HITP, HIT2, GAIR, DOWN, KNEEL, RAISE, SWX):
    go = [RUN(i / 8 * 2 * math.pi, 50, 12) for i in range(8)] if k == 'courier' else [WALK(i / 8 * 2 * math.pi) for i in range(8)]
    return [IDLE, I2] + go + [tw(IDLE, RAISE, .6), RAISE, SWX, tw(SWX, IDLE, .4), LOOK, HITP, HIT2, GAIR, DOWN, KNEEL]
