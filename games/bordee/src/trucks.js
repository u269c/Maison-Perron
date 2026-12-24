// ── LES TRUCKS ────────────────────────────────────────────────────────────────────────────
// Eight pickups and small trucks you can own, in three sizes, and the pieces that bolt on them. A piece fits some sizes and
// not others; it moves from one truck to another in the garage. Everything you own is in c.tks; c.drv is the one you drive.
const SZ = { P: { L: 68, W: 28, cap: 1.6, half: 16, n: 'petit' }, M: { L: 84, W: 32, cap: 2, half: 18.5, n: 'moyen' }, G: { L: 108, W: 38, cap: 2.6, half: 22, n: 'gros' } };
// st: grip, pousse, tourne, vite, tough — one to five
const TRKS = {
  rouge: { n: 'Le Rouge', s: 'M', cost: 0, st: [2, 2, 3, 3, 2], d: 'Le vieux pickup. Y a trois vitesses, dont une qui marche.', q: 'Y est à toi. C\'est déjà ça.' },
  laitier: { n: 'Le Laitier', s: 'P', cost: 240, st: [2, 2, 4, 2, 3], d: 'Un truck de lait à la retraite. Y sent encore le lait, un peu.', q: 'Avance, recule, avance : sans s\'arrêter. Trente ans de portes.' },
  puce: { n: 'La Puce', s: 'P', cost: 290, st: [4, 1, 5, 2, 2], d: 'Un mini 4×4 d\'armée. A tourne sur un trente sous.', q: 'Les quatre roues tirent. La blade pleine y tasse le nez, par exemple.' },
  mule: { n: 'La Mule', s: 'M', cost: 340, st: [3, 4, 2, 1, 4], d: 'Un pickup de ferme de Saint-Eustache. Y a de la paille dedans depuis 1957.', q: 'Le pied léger, a garde le pas toute seule. Une vraie mule.' },
  comete: { n: 'La Comète', s: 'M', cost: 380, st: [2, 3, 3, 5, 2], d: 'Un V8. Le vendeur a dit « juste pour le dimanche ». Y avait un cou long de même.', q: 'Le pied au plancher, le cul passe en avant.' },
  tivert: { n: 'Ti-Vert', s: 'M', cost: 480, st: [5, 3, 3, 3, 3], d: 'Un 4×4 usagé, vert. Le rêve de la rue au complet.', q: 'Une p\'tite manette : 4×4 pour l\'ouvrage, 2×4 pour les beignes.' },
  pompiere: { n: 'La Pompière', s: 'G', cost: 560, st: [3, 4, 1, 4, 4], d: 'Un ancien truck de pompiers. Le boyau est parti, la cloche est restée.', q: 'Sonne la cloche : tout le monde se tasse.' },
  boeuf: { n: 'Le Bœuf', s: 'G', cost: 620, st: [4, 5, 1, 2, 5], d: 'Trois tonnes. Y a déjà charrié un clocher.', q: 'Y passe à travers les bancs de la Ville. Freiner, ça, y prend son temps.' },
  pick: { n: 'Un pickup', s: 'M', cost: 420, st: [3, 3, 3, 3, 3], d: 'Un pickup avec une blade. Y fait ce qu\'on y dit.', q: '', hid: 1 },
};
const TKK = Object.keys(TRKS).filter((k) => TRKS[k].cost && !TRKS[k].hid), STATN = ['grippe', 'pousse', 'tourne', 'vite', 'tough'];
const GRIPK = [0, 0.9, 1, 1.08, 1.15, 1.22], CAPK = [0, 0.85, 1, 1.15, 1.3, 1.5], WBK = [0, 4.6, 3.8, 3.3, 2.7, 2.2], VMK = [0, 12, 14, 16.5, 18.5, 21], TOUGHK = [0, 1.25, 1, 0.85, 0.7, 0.55];
// the hydraulics: seconds down and up, how fast the blade turns, how close it scrapes, how long it takes to burst, how much a hit adds
const HYD = [{ dn: 0.42, up: 0.5, a: 8, s: 1, r: 0.35, rb: 1.1, T: 5, h: 0.6 }, { dn: 0.42, up: 0.5, a: 8, s: 1, r: 0.35, rb: 1.1, T: 9, h: 0.42 }, { dn: 0.32, up: 0.4, a: 10, s: 1.15, r: 0.28, rb: 0.85, T: 11, h: 0.36 }, { dn: 0.22, up: 0.28, a: 14, s: 1.5, r: 0.2, rb: 0.6, T: 15, h: 0.26 }, { dn: 0.14, up: 0.18, a: 20, s: 2, r: 0.12, rb: 0.4, T: 24, h: 0.16 }];
const GEARS = {
  raseuse: { sn: 'Raseuse', sl: 'blade', fit: 'PM', cost: 165, n: 'La Raseuse', d: 'Étroite, avec un couteau au carbure. A gratte jusqu\'à l\'asphalte.', p: ['gratte au ras', 's\'use deux fois moins'], m: ['pas d\'ailes'], cap: 2, half: 17, res: 0.12, hard: 0.5, col: ['#c2c8d0', '#f0f4f8', '#4a5058'] },
  ailes: { sn: 'P\'tites Ailes', sl: 'blade', fit: 'PM', cost: 140, n: 'Les P\'tites Ailes', d: 'Deux ailes au bout, qui s\'ouvrent quand la blade descend. Trop serré ? Y se tassent toutes seules.', p: ['+35 % de neige', 'ailes automatiques'], m: [], cap: 2.7, half: 18.5, wing: 4, col: ['#e2a61e', '#ffdc78', '#5a4614'] },
  fermiere: { sn: 'Fermière', sl: 'blade', fit: 'MG', cost: 330, n: 'La Grande Fermière', d: 'Une blade de rang. Des grandes ailes, un bon couteau, du caractère.', p: ['+60 % de neige', 'gratte au ras', 'ailes automatiques'], m: ['pesante : tourne −1 sur un moyen'], cap: 3.2, half: 20, wing: 6, res: 0.14, hard: 0.6, heavy: 1, col: ['#a83a2c', '#f08a6a', '#3a1410'] },
  monseigneur: { sn: 'Monseigneur', sl: 'blade', fit: 'G', cost: 440, n: 'La Monseigneur', d: 'Large comme une allée d\'église. Le monde se signe quand a passe.', p: ['+80 % de neige', 'ailes automatiques'], m: ['large : regarde tes coins'], cap: 3.6, half: 22, wing: 7, col: ['#6a4a9a', '#c8a8f0', '#241638'] },
  lamev: { sn: 'Lame en V', sl: 'blade', fit: 'MG', cost: 240, y: 1988, n: 'La lame en V', d: 'A s\'ouvre pis a se referme. A rentre dans un banc comme un couteau dans du beurre.', p: ['+70 % de neige', 'perce les bancs'], m: ['pas d\'ailes'], cap: 3.4, half: 20, res: 0.2, pierce: 1, col: ['#d8b020', '#fff0a0', '#4a3a10'] },
  recape: { sn: 'Recapés', sl: 'tire', fit: 'PM', cost: 28, n: 'Des recapés', d: 'Des vieux pneus avec des dents neuves. Comme mononcle.', p: ['+12 % de grip'], m: [], grip: 1.12 },
  chaines: { sn: 'Chaînes', sl: 'tire', fit: 'MG', cost: 64, n: 'Des chaînes', d: 'Ça mord, ça sonne, pis ça réveille.', p: ['+25 % de grip'], m: ['45 km/h max'], grip: 1.25, max: 12.5 },
  clous: { sn: 'Clous', sl: 'tire', fit: 'PM', cost: 145, n: 'Des pneus à clous', d: 'Cent dix clous par roue. Quelqu\'un les a comptés.', p: ['+32 % de grip', 'tient sur la glace'], m: ['glisse un peu sur l\'asphalte nu'], grip: 1.32, ice: 1.5, bare: 0.9 },
  tracteur: { sn: 'Tracteur', sl: 'tire', fit: 'G', cost: 170, n: 'Des pneus de tracteur', d: 'Y ont fait douze labours. La rue leur fait pas peur.', p: ['+30 % de grip', 'passe dans la neige épaisse'], m: ['40 km/h max'], grip: 1.3, snow: 0.5, max: 11 },
  spot: { sn: 'Spotlight', sl: 'light', fit: 'PMG', cost: 14, n: 'Un spotlight sur le toit', d: 'Tu vois venir les chars, les nids-de-poule pis le monde.', p: ['voit loin, en avant'], m: [] },
  jaunes: { sn: 'Jaunes', sl: 'light', fit: 'PM', cost: 42, n: 'Des lumières jaunes', d: 'Dans la grosse neige, le blanc t\'aveugle. Le jaune, non.', p: ['voit à travers la grosse neige'], m: [] },
  rampe: { sn: 'Rampe', sl: 'light', fit: 'MG', cost: 95, n: 'Une rampe de toit', d: 'Cinq lumières. Les voisins vont penser que c\'est le matin.', p: ['éclaire toute la largeur de la rue'], m: [] },
  hoses: { sn: 'Hoses', sl: 'hyd', fit: 'PMG', cost: 45, lv: 1, n: 'Des hoses neuves', d: 'Du caoutchouc qui a pas encore connu l\'hiver.', p: ['tient presque deux fois plus longtemps'], m: [] },
  pompe: { sn: 'Pompe', sl: 'hyd', fit: 'PM', cost: 125, lv: 2, n: 'Une pompe neuve', d: 'La blade descend quand tu y dis, pas quand a est prête.', p: ['blade plus vite', 'appuie plus fort', 'la hose tient mieux'], m: [] },
  double: { sn: 'Double', sl: 'hyd', fit: 'MG', cost: 335, lv: 3, day: 1, n: 'Une pompe double', d: 'Deux pompes. Si une boude, l\'autre travaille.', p: ['blade deux fois plus vite', 'gratte mieux', 'la hose pète quasiment pus'], m: ['une journée de lift'] },
  bras: { sn: 'Bras', sl: 'hyd', fit: 'G', cost: 380, lv: 4, day: 1, n: 'Le bras de voirie', d: 'Pris sur un plow de la Ville. Avec un reçu. Quelque part.', p: ['tout de suite', 'au ras de l\'asphalte', 'incassable, ou presque'], m: ['une journée de lift'] },
};
const dol = (v) => String(Math.round(v * pxk())).replace(/\B(?=(\d{3})+$)/g, '\u202f') + '\u00a0$';   // a price tag: no cents
const SLOTS4 = [['blade', 'Blades', 'Blade'], ['tire', 'Pneus', 'Pneus'], ['light', 'Lumières', 'Lumières'], ['hyd', 'Huile', 'Huile']], STOCK = { blade: 'd\'origine', tire: 'usés', light: 'de base', hyd: 'd\'origine' };
const fits = (g, t) => GEARS[g].fit.includes(TRKS[t.k].s), fitsK = (g, k) => GEARS[g].fit.includes(TRKS[k].s);
const newTruck = (k, dmg = 0, x = {}) => ({ k, dmg, d: {}, hose: 1, g: {}, ...x });
const tName = (t) => t.n || TRKS[t.k].n, ROUGE0 = newTruck('rouge');
// what your truck can do tonight, with what's bolted on it
const myT = () => { const c = cr(); return c ? c.tks[c.drv] || c.tks[0] : ROUGE0; };
function gv(t = myT()) {
  const K = TRKS[t.k], Z = SZ[K.s], g = t.g, B = GEARS[g.blade], W1 = GEARS[g.tire], lv = g.hyd ? GEARS[g.hyd].lv : 0, Y1 = HYD[lv], s = K.st, turn = Math.max(1, s[2] - (B && B.heavy && K.s === 'M' ? 1 : 0)), res = Math.min(B && B.res || 1, Y1.r);
  return { K, Z, B, lv, H: Y1, half: B ? B.half : Z.half, wing: B && B.wing || 0, cap: (B ? Math.max(B.cap, Z.cap) : Z.cap) * CAPK[s[1]], res, rb: Math.min(res < 0.2 ? 0.6 : 1.1, Y1.rb), hard: B && B.hard || 1, grip: GRIPK[s[0]] * (W1 ? W1.grip : 1), ice: W1 && W1.ice || 1, bare: W1 && W1.bare || 1, snow: (W1 && W1.snow || 1) * (t.k === 'boeuf' ? 0.55 : 1) * (B && B.pierce ? 0.7 : 1), vmax: Math.min(VMK[s[3]], W1 && W1.max || 99), wb: WBK[turn], tough: TOUGHK[s[4]], light: g.light || '', turn };
}
// ── the car's own shortcuts: c.red and c.t3 are the trucks somebody else drives, c.dmg and c.hose belong to yours ──
function linkCar(c) {
  if (!c.tks) c.tks = [newTruck('rouge')]; if (c.drv == null) c.drv = 0; if (!c.shed) c.shed = [];
  const D = (k, get, set) => Object.defineProperty(c, k, { get, set, enumerable: false, configurable: true }), others = () => c.tks.filter((_, i) => i !== c.drv);
  D('dmg', () => (c.tks[c.drv] || c.tks[0]).d, (v) => { (c.tks[c.drv] || c.tks[0]).d = v; }); D('hose', () => (c.tks[c.drv] || c.tks[0]).hose, (v) => { (c.tks[c.drv] || c.tks[0]).hose = v; });
  D('red', () => others()[0] || null, (v) => { if (v) c.tks.push(newTruck('rouge', v.dmg || 0, v)); }); D('t3', () => others()[1] || null, (v) => { const t = others()[1]; if (!v) { if (t) dropTruck(c, t); } else if (!t) c.tks.push(newTruck('pick', v.dmg || 0, v)); });
  D('linked', () => true, () => {}); return c;
}
function dropTruck(c, t) { const i = c.tks.indexOf(t); if (i < 0) return; for (const k in t.g) if (t.g[k]) c.shed.push(t.g[k]); c.tks.splice(i, 1); if (c.drv > i) c.drv--; else if (c.drv === i) c.drv = 0; }
// a truck changes hands: your own is hurt part by part, a driver's as a whole
const wear1 = (t) => { const D = t.d; let m = 0, s = 0; for (const k of PART_KEYS) { m = Math.max(m, D[k] || 0); s += D[k] || 0; } return Math.min(1, Math.max(D.engine || 0, m * 0.6, s / 5)); };
function takeWheel(i) { const c = cr(), a = c.tks[c.drv], b = c.tks[i]; if (!b || a === b) return; a.dmg = +wear1(a).toFixed(3); const v = b.dmg || 0; b.d = {}; if (v > 0.04) { b.d = { engine: v > 0.5 ? +(v * 0.7).toFixed(2) : 0, body: +(v * 0.8).toFixed(2), steer: +(v * 0.6).toFixed(2), blade: +(v * 0.5).toFixed(2) }; } b.dmg = 0; c.drv = i; if (TRKS[b.k].st[0] < 5) c.two = false; paintTruck(); }
const truckWreck = (t) => t === myT() ? (t.d.engine || 0) >= 0.85 : (t.dmg || 0) >= 0.85;
// ── le setup: what's bolted on your trucks, at catalogue price ──
const GOAL = 900, setupOf = (t) => truckWreck(t) ? 0 : (TRKS[t.k].cost ? t.paid != null && TRKS[t.k].hid ? t.paid : TRKS[t.k].cost : 0) + SLOTS4.reduce((a, [s]) => a + (t.g[s] ? GEARS[t.g[s]].cost : 0), 0), setupV = () => cr() ? cr().tks.reduce((a, t) => a + setupOf(t), 0) : 0;

// ── the sprites, from above, nose to the right ──
const TSPR = {}, tsKey = (t) => t.k + (t.col ? t.col.join() : '') + (t.g.light || '') + (t.g.tire || '') + (t.g.hyd || '') + (yearNow() >= 1990 ? 'n' : '');
function truckSpr(t) { const k = tsKey(t); return TSPR[k] || (TSPR[k] = drawTruckSpr(t)); }
const truckSprK = (k) => truckSpr(newTruck(k));
function drawTruckSpr(t) {
  const K = TRKS[t.k], { L, W } = SZ[K.s], o = 3, r = mulberry(t.k.length * 77 + 5); let c, x; if (t.k === 'rouge') c = truckSprite(); else if (t.k === 'tivert') c = truckSprite([46, 98, 68], [214, 210, 188]); else if (t.k === 'pick') c = truckSprite(t.col || [226, 228, 232], [250, 250, 250]); else [c, x] = mk(L, W + 6); x = x || c.getContext('2d');
  const F = (a, b, w, h, q) => { x.fillStyle = typeof q === 'string' ? q : rgb(q); x.fillRect(a, b, w, h); }, dk = (q, v = 0.45) => q.map((n) => n * v), hi = (q, v = 1.28) => q.map((n) => Math.min(255, n * v)), GL = [36, 52, 82], CHR = [214, 218, 224];
  const wheels = (P, w = 11, th = 2) => { for (const a of P) { F(a, o - th, w, th + 1, [16, 16, 20]); F(a, o + W - 1, w, th + 1, [16, 16, 20]); } };
  const forks = (x0, n = 3) => { for (let i = 0; i < n; i++) F(x0, o + W * (0.26 + i * 0.24) - 1, L - x0, 2, [50, 54, 62]); };
  const front = (x0) => { F(x0, o + 2, 3, W - 4, CHR); for (let i = o + 4; i < o + W - 4; i += 2) F(x0 + 1, i, 2, 1, [110, 114, 122]); F(x0 - 2, o + 2, 3, 4, [255, 246, 200]); F(x0 - 2, o + W - 6, 3, 4, [255, 246, 200]); };
  const tails = () => { F(0, o + 3, 2, 4, [200, 40, 40]); F(0, o + W - 7, 2, 4, [200, 40, 40]); }, glass = (a, w, w2 = W - 4) => { F(a, o + (W - w2) / 2, w, w2, GL); F(a + 1, o + (W - w2) / 2 + 1, 2, 4, [118, 156, 196]); };
  const mirrors = (a) => { F(a, 0, 3, 3, [30, 30, 36]); F(a, o + W, 3, 3, [30, 30, 36]); };
  let roof = 42;   // where the lights go
  if (t.k === 'laitier') {   // a retired milk van: a round-shouldered box, a nose like a thumb
    const A = [226, 218, 190], B = [84, 132, 168]; roof = 40; wheels([7, 46], 10); F(1, o + 1, 48, W - 2, dk(A)); F(0, o + 3, 50, W - 6, dk(A)); F(2, o + 2, 46, W - 4, A); F(1, o + 4, 48, W - 8, A); F(2, o + 2, 46, 1, hi(A, 1.12)); for (let i = 6; i < 40; i += 6) F(i, o + 4, 1, W - 8, dk(A, 0.9)); F(2, o + 3, 46, 2, B); F(2, o + W - 5, 46, 2, B); F(10, o + 8, 18, 12, B); F(12, o + 9, 14, 10, [240, 238, 226]); F(16, o + 11, 6, 7, [250, 252, 255]); F(17, o + 10, 4, 1, [200, 60, 50]); F(31, o + 11, 7, 6, dk(A, 0.7)); F(32, o + 12, 5, 4, dk(A, 0.5));
    glass(44, 5, W - 8); F(49, o + 4, 11, W - 8, dk(B)); F(49, o + 5, 11, W - 10, B); F(50, o + 6, 9, 1, hi(B)); F(52, o + 13, 7, 2, CHR); F(60, o + 6, 2, W - 12, CHR); F(58, o + 4, 3, 4, [255, 246, 200]); F(58, o + W - 8, 3, 4, [255, 246, 200]); tails(); mirrors(45); forks(62);
  } else if (t.k === 'puce') {   // the army's little 4×4: canvas on top, fenders, a spare behind
    const A = [122, 124, 76], C = [168, 156, 118]; roof = 26; F(4, o + 1, 13, W - 2, [18, 18, 22]); F(42, o + 1, 13, W - 2, [18, 18, 22]); wheels([4, 42], 13, 3); F(3, o + 5, 56, W - 10, dk(A)); F(4, o + 6, 54, W - 12, A); F(3, o + 3, 15, W - 6, dk(A, 0.7)); F(41, o + 3, 15, W - 6, dk(A, 0.7)); F(4, o + 4, 13, W - 8, A); F(42, o + 4, 13, W - 8, A); F(0, o + 9, 4, 10, [20, 20, 24]); F(1, o + 12, 2, 4, [120, 120, 126]);
    F(7, o + 4, 27, W - 8, dk(C)); F(8, o + 5, 25, W - 10, C); for (let i = 13; i < 32; i += 6) F(i, o + 5, 1, W - 10, dk(C, 0.75)); F(8, o + 5, 25, 1, hi(C, 1.15)); glass(35, 4, W - 8); F(40, o + 7, 17, W - 14, A); F(41, o + 8, 15, 1, hi(A)); F(46, o + 11, 6, 6, [226, 222, 200]); F(48, o + 12, 2, 4, A); F(47, o + 13, 4, 2, A); F(57, o + 6, 3, W - 12, dk(A, 0.6)); F(56, o + 6, 3, 3, [255, 246, 200]); F(56, o + W - 9, 3, 3, [255, 246, 200]); mirrors(36); forks(60);
  } else if (t.k === 'mule') {   // the farm truck: stake sides, hay, one door that came from another truck
    const A = [122, 146, 158], R1 = [150, 88, 54]; wheels([7, 58], 12); F(0, o + 1, 77, W - 2, dk(A)); F(33, o + 1, 43, W - 2, A); F(1, o, 31, W, [84, 58, 36]); F(3, o + 2, 27, W - 4, [120, 88, 56]); for (let i = 5; i < 30; i += 4) F(i, o + 2, 1, W - 4, [92, 66, 42]); for (let i = 2; i < 32; i += 7) { F(i, o - 1, 2, 3, [60, 42, 28]); F(i, o + W - 2, 2, 3, [60, 42, 28]); } for (let k = 0; k < 46; k++) F(5 + r() * 21, o + 5 + r() * (W - 11), 3, 1, r() < 0.5 ? [214, 182, 92] : [184, 150, 70]); F(8, o + 8, 13, 9, [204, 170, 82]); F(8, o + 12, 13, 1, [150, 116, 54]); F(14, o + 8, 1, 9, [150, 116, 54]);
    glass(33, 2); F(35, o + 2, 15, W - 4, hi(A, 1.1)); F(37, o + 4, 11, W - 8, hi(A, 1.2)); F(35, o + W - 5, 15, 3, [96, 128, 78]); glass(50, 6); F(56, o + 2, 18, W - 4, A); F(57, o + 5, 16, 1, hi(A)); F(57, o + W - 6, 16, 1, hi(A)); for (const [a, b, w, h] of [[60, 4, 5, 3], [68, 20, 4, 5], [40, 5, 4, 2], [57, 24, 7, 2], [44, 18, 3, 4]]) { F(a, o + b, w, h, R1); F(a + 1, o + b + 1, w - 2, 1, hi(R1)); } front(74); tails(); mirrors(48); forks(77);
  } else if (t.k === 'comete') {   // the V8: black, two white stripes, a scoop, too much chrome
    const A = [34, 36, 46], S = [236, 236, 230]; wheels([6, 59], 13, 3); F(5, o - 3, 14, 3, [16, 16, 20]); F(5, o + W, 14, 3, [16, 16, 20]); F(0, o + 2, 77, W - 4, dk(A)); F(1, o + 3, 75, W - 6, A); F(2, o + 1, 30, W - 2, A); F(56, o + 1, 19, W - 2, A); F(2, o + 5, 29, W - 10, [22, 20, 24]); F(4, o + 7, 25, W - 14, [58, 44, 36]); for (let i = 7; i < 29; i += 4) F(i, o + 7, 1, W - 14, [44, 34, 28]); F(33, o + 3, 2, W - 6, GL); F(35, o + 3, 14, W - 6, [48, 50, 62]); glass(49, 7, W - 6);
    F(35, o + 11, 14, 3, S); F(35, o + W - 14, 14, 3, S); F(56, o + 11, 18, 3, S); F(56, o + W - 14, 18, 3, S); F(60, o + 14, 10, 4, [70, 74, 90]); F(68, o + 14, 2, 4, [10, 10, 14]); F(1, o + 1, 74, 1, [96, 104, 130]); F(0, o + 2, 2, W - 4, CHR); front(74); tails(); F(3, o + W + 1, 10, 1, CHR); mirrors(48); forks(77);
  } else if (t.k === 'pompiere') {   // out of the fire hall: white roof, ladder, diamond plate, the bell
    const A = [186, 34, 34], P1 = [158, 166, 176]; roof = 66; wheels([10, 24, 82], 13); F(0, o + 1, 99, W - 2, dk(A)); F(1, o + 2, 97, W - 4, A); F(1, o + 2, 97, 1, hi(A)); F(3, o + 5, 50, W - 10, dk(P1, 0.7)); F(4, o + 6, 48, W - 12, P1); for (let i = 5; i < 51; i += 4) for (let j = o + 7; j < o + W - 7; j += 4) F(i + ((j - o) % 8 ? 2 : 0), j, 2, 1, [196, 204, 212]); F(3, o + 9, 52, 2, [206, 178, 112]); F(3, o + 17, 52, 2, [206, 178, 112]); for (let i = 6; i < 54; i += 6) F(i, o + 9, 2, 10, [176, 146, 84]); F(6, o + 23, 18, 9, [120, 30, 28]); F(8, o + 25, 14, 5, [150, 40, 36]); F(30, o + 24, 9, 7, [70, 74, 84]);
    F(56, o + 3, 2, W - 6, GL); F(58, o + 3, 17, W - 6, [238, 236, 228]); F(60, o + 5, 13, W - 10, [250, 248, 242]); F(64, o + 5, 5, 5, [220, 50, 40]); F(64, o + W - 10, 5, 5, [220, 50, 40]); F(65, o + 6, 2, 2, [255, 160, 140]); glass(75, 6); F(81, o + 3, 15, W - 6, A); F(82, o + 7, 13, 1, hi(A)); F(82, o + W - 8, 13, 1, hi(A)); F(84, o + W / 2 - 3, 6, 6, [216, 172, 60]); F(85, o + W / 2 - 2, 3, 3, [255, 232, 150]); F(1, o + 13, 1, 12, [240, 210, 90]); F(3, o + 2, 50, 1, [240, 210, 90]); F(3, o + W - 3, 50, 1, [240, 210, 90]); front(96); tails(); mirrors(73); forks(99);
  } else if (t.k === 'boeuf') {   // three tons: a steel dump box, a flat nose, bumpers like a wharf
    const A = [198, 118, 40], S = [92, 88, 84]; roof = 70; wheels([8, 22, 80], 13, 3); F(0, o + 1, 98, W - 2, [44, 34, 26]); F(1, o, 60, W, dk(S, 0.6)); F(3, o + 2, 56, W - 4, S); F(5, o + 4, 52, W - 8, dk(S, 0.62)); for (let i = 6; i < 60; i += 9) { F(i, o, 2, 3, hi(S)); F(i, o + W - 3, 2, 3, hi(S)); } for (let k = 0; k < 60; k++) F(6 + r() * 48, o + 5 + r() * (W - 11), 2 + r() * 3, 1, r() < 0.5 ? [116, 92, 66] : [74, 66, 60]); F(38, o + 10, 14, 15, [142, 122, 92]); F(40, o + 12, 10, 11, [164, 142, 108]);
    F(63, o + 1, 34, W - 2, dk(A)); F(64, o + 2, 32, W - 4, A); F(64, o + 2, 32, 1, hi(A)); F(66, o + 5, 13, W - 10, hi(A, 1.12)); F(66, o + 5, 13, 1, hi(A, 1.3)); F(70, o + W / 2 - 3, 5, 6, [255, 170, 50]); glass(80, 7); F(87, o + 3, 9, W - 6, A); F(88, o + 8, 7, 2, dk(A, 0.6)); F(88, o + W - 10, 7, 2, dk(A, 0.6)); F(96, o, 4, W, [30, 30, 36]); for (let i = o + 2; i < o + W - 4; i += 8) F(96, i, 4, 4, [226, 178, 40]); F(94, o + 3, 3, 5, [255, 246, 200]); F(94, o + W - 8, 3, 5, [255, 246, 200]); tails(); mirrors(80); forks(100, 3);
  }
  if (t.k === 'tivert') { F(5, o - 3, 13, 2, [16, 16, 20]); F(5, o + W + 1, 13, 2, [16, 16, 20]); F(57, o - 3, 13, 2, [16, 16, 20]); F(57, o + W + 1, 13, 2, [16, 16, 20]); F(36, o + 5, 13, 1, [60, 60, 66]); F(36, o + W - 6, 13, 1, [60, 60, 66]); F(39, o + 5, 1, W - 10, [60, 60, 66]); F(45, o + 5, 1, W - 10, [60, 60, 66]); }
  // what's bolted on
  const g = t.g, wh = { P: [7, 44], M: [8, 58], G: [10, 82] }[K.s], hd = L - (K.s === 'G' ? 14 : 12);
  if (g.tire === 'chaines') for (const a of wh) for (let i = 0; i < 12; i += 3) { F(a + i, o - 3, 1, 3, [196, 200, 208]); F(a + i, o + W, 1, 3, [196, 200, 208]); }
  if (g.tire === 'clous') for (const a of wh) for (let i = 0; i < 12; i += 2) { F(a + i, o - 2, 1, 1, [226, 230, 238]); F(a + i, o + W + 1, 1, 1, [226, 230, 238]); }
  if (g.tire === 'tracteur') for (const a of wh) { F(a - 2, 0, 16, 3, [18, 18, 22]); F(a - 2, o + W, 16, 3, [18, 18, 22]); for (let i = -1; i < 14; i += 3) { F(a + i, 0, 1, 3, [74, 70, 66]); F(a + i, o + W, 1, 3, [74, 70, 66]); } }
  if (g.tire === 'recape') for (const a of wh) { F(a, o - 2, 11, 1, [58, 58, 64]); F(a, o + W + 1, 11, 1, [58, 58, 64]); }
  const nose = K.s === 'P' ? 58 : K.s === 'M' ? 73 : 93; if (g.light === 'spot') { F(roof - 3, o + 4, 7, 7, [40, 42, 50]); F(roof + 1, o + 5, 4, 5, [255, 246, 200]); F(roof - 2, o + 5, 2, 5, [120, 124, 134]); } if (g.light === 'jaunes') { F(nose, o + 8, 4, 4, [255, 206, 60]); F(nose, o + W - 12, 4, 4, [255, 206, 60]); } if (g.light === 'rampe') { F(roof + 1, o + 1, 5, W - 2, [30, 32, 40]); for (let i = 0; i < 5; i++) F(roof + 3, o + 3 + i * (W - 9) / 4, 3, 4, [255, 246, 200]); }
  if (g.hyd) { const q = { hoses: [30, 30, 34], pompe: [190, 60, 50], double: [90, 150, 200], bras: [230, 170, 40] }[g.hyd], n = GEARS[g.hyd].lv; for (let i = 0; i < Math.min(2, n); i++) { F(hd, o + (i ? W - 9 : 7), 11, 2, q); F(hd + 7, o + (i ? W - 9 : 7), 4, 2, [226, 230, 238]); } if (n > 2) F(hd - 2, o + W / 2 - 3, 8, 6, q); }
  return polishSpr(c);
}
// the last coat: light from the top of the screen, a darker side at the bottom, a glint on the glass, a dark line all around so
// the truck reads on the snow
function polishSpr(c) {
  const w = c.width, h = c.height, x = c.getContext('2d'), id = x.getImageData(0, 0, w, h), d = id.data, A = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) A[i] = d[i * 4 + 3] > 40 ? 1 : 0;
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { const i = yy * w + xx, o = i * 4; if (A[i]) { const u = yy / (h - 1), k = u < 0.22 ? 1.1 - u * 0.3 : u > 0.72 ? 1 - (u - 0.72) * 0.75 : 1; d[o] = Math.min(255, d[o] * k); d[o + 1] = Math.min(255, d[o + 1] * k); d[o + 2] = Math.min(255, d[o + 2] * k); }
    else { const n = (xx > 0 && A[i - 1]) || (xx < w - 1 && A[i + 1]) || (yy > 0 && A[i - w]) || (yy < h - 1 && A[i + w]); if (n) { d[o] = 10; d[o + 1] = 10; d[o + 2] = 16; d[o + 3] = 150; } } }
  x.putImageData(id, 0, 0); return c;
}
// the snow that settles on a truck standing in a storm: the same shape, pulled in from the edges, in white with holes
// Only where nothing heats it: the box. The cab and the hood are warm while the engine runs and stay bare
const TCAP = {}, TBOX = { rouge: 0.4, tivert: 0.4, pick: 0.4, mule: 0.4, comete: 0.38, puce: 0.44, laitier: 0.6, pompiere: 0.56, boeuf: 0.6 };
function truckCap(spr, key, kind) {
  if (TCAP[key]) return TCAP[key]; const xmax = Math.round(spr.width * (TBOX[kind] || 0.4)); const w = spr.width, h = spr.height, d = spr.getContext('2d').getImageData(0, 0, w, h).data, [c, x] = mk(w, h), id = x.createImageData(w, h), q = id.data, op = (a, b) => a >= 0 && b >= 0 && a < w && b < h && d[(b * w + a) * 4 + 3] > 200, r = mulberry(w * 31 + h);
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < xmax; xx++) { const n = r(), f = Math.sin(xx * 0.42 + 1) + (xx > xmax - 4 ? -0.5 * (xx - xmax + 4) : 0) * Math.sin(yy * 0.55 + 2) + 0.6 * Math.sin(xx * 0.17 + yy * 0.23); if (!(op(xx - 2, yy) && op(xx + 2, yy) && op(xx, yy - 2) && op(xx, yy + 2)) || f < -0.8) continue; const o = (yy * w + xx) * 4, edge = f < -0.55, v = edge ? 206 : 240 + n * 12; q[o] = v - 8; q[o + 1] = v - 2; q[o + 2] = edge ? 240 : 255; q[o + 3] = 255; }
  x.putImageData(id, 0, 0); return TCAP[key] = c;
}
// a truck with its blade, wherever it's shown: x, y = top left, w = the width of the body
function pic(t, x, y, w, o = {}) {
  const s = truckSpr(t), k = w / s.width, h = s.height * k, V = gv(t), hb = (V.half + (o.open ? V.wing : 0)) * k, cy = y + h / 2, bx = x + w + 3 * k, col = V.B ? V.B.col : ['#e2a61e', '#ffdc78', '#5a4614']; ctx.save(); ctx.imageSmoothingEnabled = false; if (o.sh !== 0) fill(x + 4 * k, y + h - 3 * k, w * 0.94, 5 * k, o.shc || 'rgba(40,30,20,.22)'); if (o.dim) ctx.globalAlpha *= o.dim;
  ctx.drawImage(s, x, y, w, h); if (o.blade !== 0) { fill(bx, cy - V.half * k, 5 * k, V.half * 2 * k, col[0]); fill(bx + 3 * k, cy - V.half * k, Math.max(1, k), V.half * 2 * k, col[1]); fill(bx, cy - V.half * k, Math.max(1, k), V.half * 2 * k, col[2]); if (V.wing) for (const q of [-1, 1]) { ctx.fillStyle = '#e0561e'; if (o.open) { ctx.beginPath(); ctx.moveTo(bx + 1 * k, cy + q * V.half * k); ctx.lineTo(bx + 6 * k, cy + q * hb); ctx.lineTo(bx + 9 * k, cy + q * hb); ctx.lineTo(bx + 5 * k, cy + q * V.half * k); ctx.fill(); } else ctx.fillRect(bx + 4 * k, q < 0 ? cy - V.half * k : cy + (V.half - 3) * k, 5 * k, 3 * k); } }
  const D = t === myT() ? wear1(t) : t.dmg || 0; if (D > 0.1 && o.dents !== 0) { const r = mulberry(11); ctx.fillStyle = 'rgba(26,18,18,.55)'; for (let i = 0; i < D * 12; i++) ctx.fillRect(x + r() * w * 0.92, y + h * 0.15 + r() * h * 0.62, 4 * k, 2 * k); } ctx.restore(); return h;
}
const picH = (t, w) => { const s = truckSpr(t); return s.height * w / s.width; };
const PTC = { rouge: '#d23a32', laitier: '#d8d0b0', puce: '#8a8c54', mule: '#8aa4b0', comete: '#4a4e60', tivert: '#3a8a58', pompiere: '#e0402e', boeuf: '#d8862a', pick: '#c8ccd2' };
