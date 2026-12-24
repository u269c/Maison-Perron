// ── MONTREAL · signs, cones and holes ──────────────────────────────────────────────────
// The city used to be called Montréal. Nothing here is on the snow plan: the signs contradict each other, the cones guard
// nothing, and the holes have been there longer than the neighbours. Everything grows with the years.
const Cny = { sites: [], signs: [], cones: [], key: '', mir: null };
const cyear = () => { const s = typeof slot === 'function' ? slot() : null; return s && s.car ? s.car.y : 1965; };
const conK = (y) => clamp((y - 1965) / 45, 0, 1);   // 0 in 1965, 1 from 2010 on

// ── tiny letters: 3 × 5, so a sign is really written ──
const T35 = { A: '757 55', B: '656 56', C: '744 47', D: '655 56', E: '746 47', F: '746 44', G: '745 57', H: '557 55', I: '722 27', J: '111 57', K: '556 55', L: '444 47', M: '577 55', N: '755 55', O: '755 57', P: '757 44', Q: '755 71', R: '756 55', S: '747 17', T: '722 22', U: '555 57', V: '555 52', W: '557 75', X: '552 55', Y: '557 22', Z: '712 47', 0: '755 57', 1: '262 27', 2: '717 47', 3: '717 17', 4: '557 11', 5: '747 17', 6: '747 57', 7: '711 11', 8: '757 57', 9: '757 17', '-': '007 00', '$': '767 37', '.': '000 02', ':': '020 20', "'": '220 00', '/': '112 44', '!': '222 02', '?': '712 02', '%': '512 45' };
function t35(g, s, x, y, col, k = 1) { g.fillStyle = col; let X = x; for (const ch of String(s).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')) { const q = (T35[ch] || '').replace(' ', ''); for (let r = 0; r < 5 && q; r++) { const b = +q[r]; for (let i = 0; i < 3; i++) if (b & (4 >> i)) g.fillRect(X + i * k, y + r * k, k, k); } X += (ch === ' ' ? 2 : 4) * k; } return X - x - k; }
const w35 = (s, k = 1) => [...String(s)].reduce((a, c) => a + (c === ' ' ? 2 : 4) * k, -k);
const c35 = (g, s, x, y, col, k = 1) => t35(g, s, Math.round(x - w35(s, k) / 2), y, col, k);

// ── one panel ──
const SHRS = ['8H-17H', '9H-10H30', '12H-13H', '7H-19H', '21H-8H', '15H30-18H', '6H-6H30', '23H-7H'], SDAYS = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'LUN-VEN', 'MAR JEU', 'SAUF DIM', 'LUN MER', 'JOURS PAIRS'];
const SRED = '#d2202a', SGRN = '#1d7a44', SINK = '#1a1c22';
const PANELS = {   // y: from which year · w: how often · h: height · d(g, w, r)
  np: { y: 0, w: 5, h: 27, d(g, w, r) { pcirc(g, w / 2, 7, SRED, 'P', true); c35(g, cAny(r, SHRS), w / 2, 15, SRED); c35(g, cAny(r, SDAYS), w / 2, 21, SRED); } },
  na: { y: 0, w: 3, h: 21, d(g, w, r) { pcirc(g, w / 2, 7, SRED, '', true); c35(g, cAny(r, SHRS), w / 2, 15, SRED); } },
  old: { y: 0, to: 1978, w: 6, h: 21, d(g, w) { c35(g, 'DEFENSE', w / 2, 2, SRED); c35(g, 'DE', w / 2, 8, SRED); c35(g, 'PARKER', w / 2, 14, SRED); } },
  br: { y: 1968, w: 5, h: 28, d(g, w, r) { broom(g, w / 2 - 6, 2); c35(g, cAny(r, ['12H-13H', '9H-10H', '8H-9H']), w / 2, 15, SRED); c35(g, cAny(r, SDAYS), w / 2, 21, SRED); } },
  av: { y: 1974, w: 3, h: 15, d(g, w) { c35(g, '1 AVR', w / 2, 2, SRED); c35(g, '1 DEC', w / 2, 8, SRED); } },
  p2: { y: 0, w: 2, h: 21, d(g, w, r) { pcirc(g, w / 2, 7, SGRN, 'P'); c35(g, cAny(r, ['60 MIN', '120 MIN', '15 MIN', '7 MIN']), w / 2, 15, SGRN); } },
  vig: { y: 1982, w: 4, h: 28, d(g, w, r) { c35(g, 'RESERVE', w / 2, 2, SRED); c35(g, 'S3R', w / 2, 8, SRED); g.fillStyle = '#2a5ab0'; g.fillRect(w / 2 - 8, 14, 16, 12); c35(g, cAny(r, ['23', '4', '117', '9', '88', '42']), w / 2, 17, '#fff'); } },
  sc: { y: 1980, w: 1.4, h: 21, bg: '#d8e22a', d(g, w) { g.fillStyle = SINK; for (const x of [6, 13]) { g.fillRect(x, 3, 3, 3); g.fillRect(x, 7, 3, 5); } c35(g, 'ECOLE', w / 2, 14, SINK); } },
  liv: { y: 1972, w: 2, h: 15, d(g, w) { c35(g, 'LIVRAIS', w / 2, 2, SRED); c35(g, 'SEUL', w / 2, 8, SRED); } },
  hcp: { y: 1985, w: 1.4, h: 18, bg: '#1f58b8', d(g, w) { g.fillStyle = '#fff'; g.fillRect(12, 3, 3, 3); g.fillRect(12, 7, 2, 4); g.fillRect(14, 9, 4, 2); g.strokeStyle = '#fff'; g.strokeRect(9.5, 8.5, 6, 6); } },
  bus: { y: 0, w: 1.2, h: 18, bg: '#1f58b8', d(g, w) { g.fillStyle = '#fff'; g.fillRect(6, 4, 14, 8); g.fillStyle = '#1f58b8'; for (let i = 0; i < 3; i++) g.fillRect(8 + i * 4, 6, 3, 3); g.fillStyle = '#fff'; g.fillRect(8, 12, 3, 2); g.fillRect(15, 12, 3, 2); } },
  velo: { y: 1986, w: 1.8, h: 18, d(g, w) { g.strokeStyle = SGRN; g.lineWidth = 1; for (const x of [8, 18]) { g.beginPath(); g.arc(x, 11, 3.4, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(8, 11); g.lineTo(11, 5); g.lineTo(17, 5); g.lineTo(13, 11); g.lineTo(8, 11); g.stroke(); } },
  auto: { y: 1996, w: 1.4, h: 15, bg: '#2f8a5a', d(g, w) { c35(g, 'AUTOS', w / 2, 2, '#fff'); c35(g, 'PARTAGE', w / 2, 8, '#fff'); } },
  vr: { y: 2013, w: 2, h: 21, bg: '#1c86c8', d(g, w) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(14, 2); g.lineTo(8, 9); g.lineTo(12, 9); g.lineTo(10, 14); g.lineTo(17, 6); g.lineTo(13, 6); g.fill(); c35(g, 'BORNE', w / 2, 15, '#fff'); } },
  sauf: { y: 1970, w: 4, h: 9, d(g, w, r) { c35(g, cAny(r, ['EXCEPTE', 'SAUF VH', 'SAUF 23', 'ET PLUS', 'SAUF S3R', 'PEUTETR']), w / 2, 2, SRED); } },
  snow: { y: 0, w: 2.4, h: 24, bg: '#f07a1c', d(g, w, r) { g.fillStyle = '#fff'; g.fillRect(3, 3, w - 6, 11); pcirc(g, w / 2, 8, SRED, 'P', true, 4); c35(g, cAny(r, ['19H-7H', '7H-19H', 'CE SOIR', 'DEMAIN']), w / 2, 17, '#fff'); } },
  trav: { y: 0, w: 2, h: 15, bg: '#f07a1c', d(g, w, r) { c35(g, cAny(r, ['TRAVAUX', 'DETOUR', 'CHANTIER']), w / 2, 2, SINK); c35(g, cAny(r, ['2 KM', 'ICI', 'PARTOUT', 'ENCORE']), w / 2, 8, SINK); } },
};
const cAny = (r, A) => A[Math.floor(r() * A.length)];
function pcirc(g, x, y, col, s, bar, q = 5.5) { g.strokeStyle = col; g.lineWidth = 1.6; if (s) c35(g, s, x + 0.5, y - 2, bar ? SINK : col); g.beginPath(); g.arc(x, y, q, 0, TAU); g.stroke(); if (bar) { g.beginPath(); g.moveTo(x - q * 0.7, y - q * 0.7); g.lineTo(x + q * 0.7, y + q * 0.7); g.stroke(); } }
function broom(g, x, y) { g.fillStyle = SRED; for (let i = 0; i < 7; i++) g.fillRect(x + 11 - i, y + i, 1.6, 1.6); g.fillRect(x + 1, y + 6, 6, 2); for (let i = 0; i < 4; i++) g.fillRect(x + i * 2, y + 8, 1, 4); }
const SGW = 30, SGS = 0.42;
function stackOf(y, r) {
  const K = Object.keys(PANELS).filter((k) => 0 + PANELS[k].y <= y && (!PANELS[k].to || y < PANELS[k].to)), tot = K.reduce((a, k) => a + PANELS[k].w, 0), n = Math.round(lerp(1, 3.6, conK(y)) + r() * lerp(1.2, 2.6, conK(y))), A = [];
  for (let i = 0; i < n; i++) { let u = r() * tot; for (const k of K) if ((u -= PANELS[k].w) <= 0) { A.push(k); break; } } return A;
}
// a post and everything the City screwed on it, year after year
function signSpr(q) {
  const r = mulberry(q.seed), A = q.k, H = A.reduce((a, k) => a + PANELS[k].h + 1, 0) + 22, [c, g] = mk(SGW + 8, H + 4), ox = 4; g.fillStyle = '#4a5058'; g.fillRect(ox + SGW / 2 - 1, 2, 3, H); g.fillStyle = '#8a929c'; g.fillRect(ox + SGW / 2 - 1, 2, 1, H); let y = 2;
  A.forEach((k, i) => { const P = PANELS[k], [p, x] = mk(SGW, P.h); x.fillStyle = '#2a2e36'; x.fillRect(0, 0, SGW, P.h); x.fillStyle = P.bg || '#eef0ee'; x.fillRect(1, 1, SGW - 2, P.h - 2); P.d(x, SGW, r);
    const a = r(); if (P.h > 14 && k !== 'snow' && k !== 'sc') { x.fillStyle = P.bg ? '#fff' : SRED; const L = a < 0.62, R = a > 0.38; if (L) { x.fillRect(2, P.h - 4, 5, 1); x.fillRect(3, P.h - 5, 1, 3); } if (R) { x.fillRect(SGW - 7, P.h - 4, 5, 1); x.fillRect(SGW - 4, P.h - 5, 1, 3); } }
    g.save(); g.translate(ox + SGW / 2, y + P.h / 2); g.rotate(r() < 0.28 ? (r() - 0.5) * 0.22 : 0); g.drawImage(p, -SGW / 2, -P.h / 2); if (r() < 0.12) { g.fillStyle = cAny(r, ['#ff5a9a', '#4ac0ff', '#ffd23f']); g.fillRect(-9 + r() * 12, -P.h / 2 + 3, 6, 5); } g.fillStyle = 'rgba(240,246,255,.95)'; for (let xx = 0; xx < SGW; xx += 2) if (r() < 0.8) g.fillRect(-SGW / 2 + xx, -P.h / 2 - 1, 2, 1 + (r() < 0.4)); g.restore(); y += P.h + 1; });
  // street size: a panel is a third of a truck's width, not a billboard
  const [c2, g2] = mk(Math.round(c.width * SGS), Math.round(c.height * SGS)); g2.imageSmoothingEnabled = true; g2.imageSmoothingQuality = 'high'; g2.drawImage(c, 0, 0, c2.width, c2.height); return c2;
}

// ── cones ──
const CSPR = [];
function coneSpr(k) {   // 0 small · 1 big · 2 barrel · 3 wooden horse with a lamp
  if (CSPR[k]) return CSPR[k]; const H = [13, 21, 24, 17][k], W = [12, 17, 17, 30][k], [c, g] = mk(W, H + 1), O = '#f26a1a', D = '#b8440c', L = '#ff9a4e', Wt = '#f4f2ea';
  if (k < 2) { const b = k ? 4 : 3; g.fillStyle = k ? '#23252b' : D; g.fillRect(0, H - b, W, b); g.fillStyle = k ? '#3a3e46' : O; g.fillRect(1, H - b, W - 2, 1); const h = H - b, m = W / 2; for (let y = 0; y < h; y++) { const w = Math.max(2, Math.round(2 + (W - 7) * y / h)), x = Math.round(m - w / 2), wt = k ? (y > h * 0.28 && y < h * 0.48) || (y > h * 0.62 && y < h * 0.76) : y > h * 0.4 && y < h * 0.66; g.fillStyle = wt ? Wt : O; g.fillRect(x, y, w, 1); g.fillStyle = wt ? '#c4c6ca' : D; g.fillRect(x + w - Math.max(1, w * 0.3 | 0), y, Math.max(1, w * 0.3 | 0), 1); if (!wt && w > 3) { g.fillStyle = L; g.fillRect(x, y, 1, 1); } } }
  else if (k === 2) { g.fillStyle = '#23252b'; g.fillRect(0, H - 4, W, 4); for (let y = 2; y < H - 3; y++) { const wt = y % 9 < 4, w = W - 3 - (y < 4 ? 1 : 0); g.fillStyle = wt ? Wt : O; g.fillRect(1, y, w, 1); g.fillStyle = wt ? '#c0c4ca' : D; g.fillRect(1 + w - 4, y, 4, 1); g.fillStyle = wt ? '#fff' : L; g.fillRect(2, y, 2, 1); } g.fillStyle = D; g.fillRect(3, 0, W - 7, 2); }
  else { g.fillStyle = '#6a4a30'; for (const x of [2, W - 5]) { g.fillRect(x, 5, 3, H - 5); } for (let x = 0; x < W; x += 6) { g.fillStyle = (x / 6) % 2 ? Wt : O; g.fillRect(x, 5, 6, 6); } g.fillStyle = '#1c1c20'; g.fillRect(W / 2 - 3, 1, 6, 4); }
  return CSPR[k] = c;
}
const cone = (x, y, k, o = {}) => { const q = Object.assign({ x, y: y + yo(x), k, vx: 0, vy: 0, z: 0, vz: 0, a: 0, va: 0, f: 0, t0: 0 }, o); Cny.cones.push(q); return q; };

// ── the holes ──
// The first one opened before the game starts and will outlive it. The others close now and then, for a year or two, until
// somebody remembers the pipe.
const HOLE = [[1964, 999], [1967, 11], [1978, 14], [1988, 19], [1999, 26], [2006, 40]];
function siteAge(i, y, seed) { const [a, n] = HOLE[i], s = a + (i ? (seed >>> i * 3) % 4 : 0); if (y < s) return -1; if (n > 900) return y - s; const p = (y - s) % (n + 3); return p >= n ? -1 : p; }
const EXCUSE = ['PRINT. ', 'AUT. ', 'ETE ', 'MARS ', 'DEC. '];
function buildConey(seed) {
  const y = cyear(), key = seed + '|' + y + '|' + World.gaps.length + '|' + World.clients.length; Cny.key = key; Cny.sites = []; Cny.signs = []; Cny.cones = []; const W = World, r = mulberry(seed ^ 0x5eed), K = conK(y);
  // where a hole fits: a stretch of parking lane with no driveway, no pump, no cross street
  const block = (side) => [...W.gaps.filter((g) => g.side === side).map((g) => [g.x - 62, g.x + g.w + 62]), ...W.cross.map((q) => [q.x - 40, q.x + q.w + 40]), ...(side === 'n' ? [[W.station.x - 30, W.station.x + W.station.w + 30]] : []), [-99, 330], [WW - 190, WW + 99]].sort((a, b) => a[0] - b[0]);
  const spans = []; for (const side of ['n', 's']) { let x = 0; for (const [a, b] of block(side)) { if (a - x > 130) spans.push({ side, a: x, b: a, u: r() }); x = Math.max(x, b); } } spans.sort((a, b) => a.u - b.u);
  spans.slice(0, HOLE.length).forEach((s, i) => { const w = Math.min(s.b - s.a - 8, 130 + r() * 150) | 0, x = s.a + 4 + r() * (s.b - s.a - 8 - w) | 0, sd = (r() * 1e9) | 0, age = siteAge(i, y, seed); if (age >= 0) Cny.sites.push({ i, x, w, side: s.side, seed: sd, age, y0: y - age }); });
  for (const q of Cny.sites) { const n = q.side === 'n'; W.cars.forEach((c) => { if (!c.vertical && (c.y - yo(c.x + c.w / 2) < 260) === n && c.x < q.x + q.w + 14 && c.x + c.w > q.x - 14) c.gone = true; }); }
  if (W.cars.some((c) => c.gone)) { W.cars = W.cars.filter((c) => !c.gone); W.cars.forEach((c, i) => { c.id = i; }); }
  Cny.tx = [[230, 1], [WW - 330, -1]].map(([x, d]) => { for (let i = 0; i < 40 && (W.gaps.some((g) => g.side === 's' && x < g.x + g.w + 8 && x + 118 > g.x - 8) || W.cross.some((q) => x < q.x + q.w + 8 && x + 118 > q.x - 8) || siteNear(x + 59, 60)); i++) x += d * 20; return x; });
  // the signs
  const step = lerp(215, 88, K), nearG = (x, side, m) => W.gaps.some((g) => g.side === side && x > g.x - m && x < g.x + g.w + m) || W.cross.some((q) => x > q.x - m && x < q.x + q.w + m), nearP = (x, side) => W.poles.some((p) => p.side === side && Math.abs(p.x - x) < 16) || W.trees.some((t) => (t.y < 260) === (side === 'n') && Math.abs(t.x - x) < 14) || W.hydrants.some((h) => (h.y < 260) === (side === 'n') && Math.abs(h.x - x) < 16);
  for (const side of ['n', 's']) for (let x = 60 + r() * step; x < WW - 40; x += step * (0.7 + r() * 0.6)) { const X = x | 0, sd = (r() * 1e9) | 0, k = stackOf(y, r); if (nearG(X, side, 20) || nearP(X, side) || (side === 's' && Cny.tx.some((q) => X > q - 20 && X < q + 138))) continue; Cny.signs.push({ x: X, y: (side === 'n' ? 172 : 357) + yo(X), side, seed: sd, k, bent: 0 }); }
  // cones: around every hole, and then everywhere else, for no reason
  for (const q of Cny.sites) { const n = q.side === 'n', ye = n ? 212 : 317; for (let x = q.x - 6; x <= q.x + q.w + 8; x += 26 + r() * 12) cone(x + r() * 4, ye + r() * 4 - 2, y < 1972 ? (r() < 0.4 ? 3 : 0) : r() < 0.4 ? 2 : r() < 0.5 ? 1 : 0); for (let i = 1; i < 5; i++) for (const s of [-1, 1]) if (r() < 0.8) { const x = s < 0 ? q.x - 8 - i * 17 : q.x + q.w + 8 + i * 17; if (!nearG(x, q.side, 14)) cone(x, ye + (n ? -1 : 1) * i * 6, i % 2, { f: r() < 0.12 ? 1 : 0 }); } }
  const N = lerp(30, 72, K); for (let i = 0; i < N; i++) { const side = r() < 0.5 ? 'n' : 's', n = side === 'n', x = 240 + r() * (WW - 420), u = r(); if (nearG(x, side, 12)) continue; const inCar = (xx, yy) => W.cars.some((c) => !c.vertical && xx > c.x - 8 && xx < c.x + c.w + 8 && Math.abs(yy + yo(xx) - c.y - 14) < 22);
    if (u < 0.34) { const yy = n ? 192 : 338; if (!inCar(x, yy)) { cone(x, yy, r() < 0.5 ? 1 : 0); if (r() < 0.6 && !inCar(x + 44, yy)) cone(x + 40, yy + 4, r() < 0.5 ? 1 : 0); } }   // somebody's parking spot
    else if (u < 0.6) cone(x, n ? 157 + r() * 10 : 366 + r() * 8, r() < 0.7 ? 0 : 1, { f: r() < 0.25 ? 1 : 0 });
    else if (u < 0.74) { const yy = 210 + r() * 6; cone(x, n ? yy : 528 - yy, 0); }
    else if (u < 0.84 && K > 0.15) { const yy = 256 + r() * 16; for (let k = 0; k < 3; k++) cone(x + [0, 13, 26][k], yy + [0, 9, 0][k], r() < 0.3 ? 1 : 0); }   // three of them, around nothing at all
    else { const c = W.cars[r() * W.cars.length | 0]; if (c && !c.vertical && !c.cone) c.cone = r() < 0.7 ? 1 : 2; } }
}
// the hole itself, painted flat: sixty shades of brown behind an orange net
function siteSpr(q) {
  if (q.spr) return q.spr; const n = q.side === 'n', H = 34, [c, g] = mk(q.w, H), r = mulberry(q.seed), F = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); }, a = q.age, wood = q.y0 < 1972 && a < 8;
  for (let y = 0; y < H; y += 2) for (let x = 0; x < q.w; x += 2) { const v = r() * 18; F(x, y, 2, 2, `rgb(${84 + v | 0},${66 + v * 0.9 | 0},${50 + v * 0.8 | 0})`); }
  for (let i = 0; i < q.w / 9; i++) F(r() * q.w, r() * H, 2 + r() * 5, 2, cAny(r, ['#5a5e66', '#6a6e76', '#4a3a2c', '#7a6248']));
  const tx = 12, tw = q.w * (0.42 + r() * 0.2) | 0; F(tx - 2, 7, tw + 4, 20, '#3a2c20'); F(tx, 9, tw, 16, '#14100e'); for (let x = 0; x < tw; x += 3) F(tx + x, 9 + r() * 3, 2, 2 + r() * 2, '#2a2018'); F(tx, 21, tw, 4, 'rgba(70,96,130,.55)');   // water, frozen since
  F(tx, 14, tw, 5, '#5c6670'); F(tx, 14, tw, 1, '#98a4ae'); for (let x = 14; x < tw; x += 26) F(tx + x, 13, 3, 7, '#3c444c');   // the famous pipe
  { const lx = tx + 8 + r() * (tw - 24) | 0; F(lx, 5, 2, 22, '#c89a4a'); F(lx + 7, 5, 2, 22, '#c89a4a'); for (let y = 7; y < 27; y += 4) F(lx, y, 9, 1, '#e0b870'); }
  if (a > 2) { const px = tx + tw * 0.6; F(px, 6, 9, 22, '#8a6a44'); F(px + 4, 6, 1, 22, '#5a4028'); }
  const gx = tx + tw + 14, gw = q.w - gx - 8; if (gw > 24) { for (let i = 0; i < gw * 6; i++) { const u = r(), v = r(), x = gx + u * gw, h = Math.sin(u * Math.PI) * 17, y = 27 - v * h; F(x, y, 2, 2, cAny(r, ['#8e8f94', '#74767c', '#a6a7ac', '#5e6066'])); } if (gw > 66) { F(gx + gw - 26, 4, 24, 10, '#7a4a3a'); for (let i = 0; i < 4; i++) F(gx + gw - 26 + i * 6, 4, 5, 9, cAny(r, ['#94604a', '#a86c52', '#8a5644'])); } }
  if (a >= 11) { const x = tx + tw - 12; F(x, 6, 3, 12, '#4a3828'); for (let i = 0; i < 26; i++) F(x + 1 + (r() - 0.5) * 20, 2 + r() * 12, 2, 1, r() < 0.5 ? '#5a4634' : '#6a5440'); }   // a tree has had time to grow
  // the net, or the wooden rails of the old days
  for (const yy of [1, H - 5]) { if (wood) { F(0, yy, q.w, 4, '#caa46a'); for (let x = 0; x < q.w; x += 14) { F(x, yy, 7, 4, '#e8661a'); F(x, yy - 1, 2, 6, '#7a5636'); } } else { F(0, yy, q.w, 4, '#f0701e'); for (let x = 1; x < q.w; x += 3) F(x, yy + 1, 1, 2, '#8a3a0c'); for (let x = 0; x < q.w; x += 26) F(x, yy - 1, 2, 6, '#30343c'); if (q.y0 > 1985 || a > 25) for (let x = 6; x < q.w - 20; x += 40) if (r() < 0.4) F(x, yy, 14, 4, '#c8ccd2'); } }
  for (const x of [0, q.w - 4]) F(x, 1, 4, H - 3, wood ? '#caa46a' : '#f0701e'); if (!n) { const [c2, g2] = mk(q.w, H); g2.translate(0, H); g2.scale(1, -1); g2.drawImage(c, 0, 0); return q.spr = c2; } return q.spr = c;
}
// the sign that says when it ends. It has said so before.
function boardSpr(q) {
  if (q.brd) return q.brd; const y = q.y0 + q.age, L = [], r = mulberry(q.seed + 5), n = Math.min(3, q.age); for (let k = n; k > 0; k--) L.push([cAny(r, EXCUSE) + (y - k + (k > 1 ? 0 : 1)), 1]); L.push([cAny(r, EXCUSE) + (y + 1 + (r() < 0.3 ? 1 : 0)), 0]); const w = 70, h = 27 + L.length * 7, [c, g] = mk(w, h + 14);
  g.fillStyle = '#4a4036'; g.fillRect(8, h - 2, 4, 16); g.fillRect(w - 12, h - 2, 4, 16); g.fillStyle = '#2a1a10'; g.fillRect(0, 0, w, h); g.fillStyle = '#f07a1c'; g.fillRect(2, 2, w - 4, h - 4); c35(g, 'TRAVAUX', w / 2, 5, SINK, 2); g.fillStyle = '#fff4e2'; g.fillRect(4, 18, w - 8, h - 22); c35(g, 'FIN PREVUE', w / 2, 20, SINK); L.forEach(([s, x], i) => { const Y1 = 27 + i * 7; c35(g, s, w / 2, Y1, x ? '#8a8078' : SRED); if (x) { g.fillStyle = SRED; g.fillRect(w / 2 - w35(s) / 2 - 2, Y1 + 2, w35(s) + 4, 1); } });
  g.fillStyle = '#f2f6fc'; g.fillRect(0, -1, w, 3); return q.brd = c;
}
// the two ends of the street: welcome, and come back
function townSpr(k) {
  const y = cyear(), id = k + y; if (Cny.town && Cny.town[id]) return Cny.town[id]; const w = 118, h = 46, [c, g] = mk(w, h + 14); g.fillStyle = '#4a4036'; g.fillRect(14, h - 2, 5, 16); g.fillRect(w - 19, h - 2, 5, 16); g.fillStyle = '#0c2a1c'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d6a44'; g.fillRect(2, 2, w - 4, h - 4); g.strokeStyle = '#f4f2ea'; g.strokeRect(4.5, 4.5, w - 9, h - 9);
  if (k) { c35(g, 'VOUS QUITTEZ', w / 2, 8, '#f4f2ea'); c35(g, 'MONTREAL', w / 2, 17, '#ffd23f', 2); c35(g, 'DETOUR A 300 M', w / 2, 34, '#ff9a4e'); } else { c35(g, 'BIENVENUE A', w / 2, 8, '#f4f2ea'); c35(g, 'MONTREAL', w / 2, 16, '#ffd23f', 2); c35(g, 'POP. 1 ' + (222 + (y - 1965) * 7) + ' 000', w / 2, 29, '#f4f2ea'); c35(g, 'CONES ' + (9 + (y - 1965) * 3) + ' ' + (411 + y % 97 * 5) + ' 000'.slice(0, y > 1990 ? 4 : 0), w / 2, 36, '#ff9a4e'); }
  g.fillStyle = '#f2f6fc'; g.fillRect(0, -1, w, 3); (Cny.town = Cny.town || {})[id] = c; return c;
}
// the machine that was left there. It has a nest in it.
let HOE = null;
function hoeSpr() { if (HOE) return HOE; const [c, g] = mk(66, 26), F = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }; F(4, 2, 34, 5, '#23252a'); F(4, 19, 34, 5, '#23252a'); for (let x = 4; x < 38; x += 4) { F(x, 2, 2, 5, '#3c4048'); F(x, 19, 2, 5, '#3c4048'); } F(6, 6, 30, 14, '#e2a01c'); F(6, 6, 30, 2, '#ffc64a'); F(8, 9, 10, 8, '#a87010'); F(22, 8, 11, 10, '#22303e'); F(23, 9, 4, 4, '#5a7a94'); return HOE = c; }
function drawHoe(x, y, a, b, sc = 1) {   // x, y centre of the tracks · a: where the arm points · b: how far it reaches 0..1
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(8,12,30,.4)'; ctx.fillRect(-15, -9, 38, 24); ctx.drawImage(hoeSpr(), -21, -13); ctx.rotate(a); const L = 24 + b * 16; ctx.fillStyle = 'rgba(8,12,30,.35)'; ctx.fillRect(2, 3, L, 5); ctx.fillStyle = '#b87c12'; ctx.fillRect(0, -3, L, 6); ctx.fillStyle = '#f4b834'; ctx.fillRect(0, -3, L, 2); ctx.fillStyle = '#7a8088'; ctx.fillRect(L * 0.35, -1, L * 0.4, 1); ctx.fillStyle = '#3a3e46'; ctx.fillRect(L - 2, -6, 9, 12); ctx.fillStyle = '#6a707a'; for (let i = 0; i < 3; i++) ctx.fillRect(L + 7, -5 + i * 4, 3, 2); ctx.restore();
}
const siteXY = (q) => ({ x: q.x, y: (q.side === 'n' ? 174 : 320) });
function coneySolid(solid) { for (const q of Cny.sites) for (let x = q.x; x < q.x + q.w; x += CS) solid(x, (q.side === 'n' ? 176 : 322) + yo(x), CS, 30, 1); }
const siteNear = (x, m = 60) => Cny.sites.some((q) => x > q.x - m && x < q.x + q.w + m);

// ── every frame ──
function pushCone(c, al, la, th, v, front, half, me) {   // from inside a machine's box, out through the closest side
  const dF = front - al, dB = al + front, dS = half - Math.abs(la), s = la >= 0 ? 1 : -1, co = Math.cos(th), si = Math.sin(th), sp = Math.abs(v) * PXM; let ux, uy, d;
  if (v >= 0 && dF < 26 && dF < dS + 16) { ux = co; uy = si; d = dF; } else if (v < 0 && dB < 20 && dB < dS + 10) { ux = -co; uy = -si; d = dB; } else { ux = -si * s; uy = co * s; d = dS; }
  const nx = c.x + ux * d, ny = c.y + uy * d, i = cellAt(nx, ny); if (i < 0 || Snow.M[i] === 1 || Snow.M[i] === 2 || Snow.M[i] === 3) { if (!c.flat && sp > 4) { c.flat = 1; c.f = 1; c.vx = c.vy = 0; if (me) { Audio.tone(110, 0.08, 'square', 0.06); toast(any(['Cône écrasé. Y en reste neuf mille.', 'Y était orange. Y est plate.', 'La Ville va en mettre deux.']), 1.8); } } return; }
  c.x = nx; c.y = ny; if (sp > 8) { const hit = !c.f && G.t - c.t0 > 1; c.vx = co * v * PXM * 1.05 + ux * sp * 0.25; c.vy = si * v * PXM * 1.05 + uy * sp * 0.25; if (Math.abs(v) > 1.6 && !c.f) { c.f = 1; c.vz = 20 + sp * 0.35; c.va = (Math.random() - 0.5) * 14; c.vx *= 1.25; c.vy *= 1.25; c.vy += (Math.random() - 0.5) * sp * 0.6; } if (hit && me) { c.t0 = G.t; coneHit(c); } }
}
function coneHit(c) {
  const s = G.st; s.cones = (s.cones || 0) + 1; bump('cones'); Audio.tone(190 + Math.random() * 60, 0.07, 'triangle', 0.16); Audio.tone(95, 0.05, 'square', 0.05); rumble(0.05, 0.18, 50); Cny.str = (Cny.str || []).filter((t) => G.t - t < 6); Cny.str.push(G.t); if (Cny.str.length === 9) { ach('quilles'); pop(Truck.x, Truck.y - 40, 'ABAT !', '#ff8a2a', 26); } else if (s.cones % 10 === 0) pop(c.x, c.y - 16, s.cones + ' cônes', '#ff8a2a', 17); if (s.cones === 3) toast(any(['Personne les compte.', 'Y étaient là pour rien. Y sont ailleurs pour rien.', 'Sont revenus demain matin, tu vas voir.']), 2.4);
}
function coneyStep(dt) {
  const P = Truck, M = Snow.M, A = G.agents.filter((a) => a.v > 0.3 && a.w), co = Math.cos(P.th), si = Math.sin(P.th), hot = Math.abs(P.v) > 0.05;
  for (const c of Cny.cones) {
    if (!c.flat) { if (hot && Math.abs(c.x - P.x) < 80 && Math.abs(c.y - P.y) < 80) { const dx = c.x - P.x, dy = c.y - P.y, al = dx * co + dy * si, la = -dx * si + dy * co, fr = P.down ? 47 : 36, hw = al > 32 ? 20 : 15; if (al > -34 && al < fr && Math.abs(la) < hw && c.z < 12) pushCone(c, al, la, P.th, P.v, al > 0 ? fr : 34, hw, true); }
      for (const a of A) { const dx = c.x - a.x; if (dx > 70 || dx < -70 || Math.abs(c.y - a.y) > 30) continue; const h = a.kind === 'conv' || a.kind === 'crew' || a.kind === 'plow' ? 44 : a.w / 2 + 1, th = (a.th || 0) + (a.dir < 0 && a.kind !== 'crew' ? Math.PI : 0), C2 = Math.cos(th), S2 = Math.sin(th), dy = c.y - a.y, al = dx * C2 + dy * S2, la = -dx * S2 + dy * C2; if (Math.abs(al) < h && Math.abs(la) < a.h / 2 && c.z < 12) pushCone(c, al, la, th, Math.min(a.v, 14), h, a.h / 2, false); } }
    if (c.vx || c.vy || c.z > 0) { const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt, i = cellAt(nx, ny); if (i < 0 || M[i]) { c.vx *= -0.35; c.vy *= -0.35; } else { c.x = nx; c.y = ny; } c.vz -= 160 * dt; c.z = Math.max(0, c.z + c.vz * dt); if (c.z === 0 && c.vz < 0) c.vz = c.vz < -30 ? -c.vz * 0.35 : 0; const f = Math.pow(c.z > 0 ? 0.6 : 0.03, dt); c.vx *= f; c.vy *= f; c.a += c.va * dt; if (!c.z) c.va *= Math.pow(0.02, dt); if (Math.abs(c.vx) + Math.abs(c.vy) < 1.5 && !c.z) c.vx = c.vy = c.va = 0; }
  }
  // a post in the way folds. The City has others.
  if (hot) for (const q of Cny.signs) { if (q.bent || Math.abs(q.x - P.x) > 60) continue; const dx = q.x - P.x, dy = q.y - P.y, al = dx * co + dy * si, la = -dx * si + dy * co; if (al > -34 && al < 40 && Math.abs(la) < 17) { q.bent = 1; q.dir = P.v * co >= 0 ? 1 : -1; q.t = 0; G.st.signs = (G.st.signs || 0) + 1; bump('signs', q.k.length); Audio.clang(); rumble(0.3, 0.4, 120); puff('trash', q.x, q.y, 4, 60, 0.7); toast(any(['Y en restait ' + (q.k.length > 1 ? q.k.length : 'une') + ' dessus.', 'Asteure, on peut-tu parker ici ?', 'La Ville va en mettre une autre, avec une flèche.', 'Interdit de plier. C\'était pas écrit.']), 2.4); } }
  for (const q of Cny.signs) if (q.bent && q.t < 1) q.t = Math.min(1, q.t + dt * 3.2);
  miracleStep(dt); readers(dt);
}
// somebody, somewhere, is always trying to work out whether they can park
const READ = ['Donc… le mardi, c\'est correct ?', 'La flèche, a parle de quel bord ?', 'On est-tu un jour pair ?', 'Ça dit oui pis ça dit non.', 'J\'ai un bac en droit, pis je le sais pas.', 'Entre midi pis midi et demi… peut-être.', 'Celle-là annule-tu celle-là ?', 'M\'as prendre l\'autobus.'];
function readers(dt) {
  if (window.__calm || G.conv || G.skip > 0) return; Cny.rt = (Cny.rt == null ? 14 : Cny.rt) - dt; if (Cny.rt > 0) return; Cny.rt = 26 + Math.random() * 40; const S = Cny.signs.filter((q) => !q.bent && q.k.length > 1 && Math.abs(q.x - Truck.x) > 160 && Math.abs(q.x - Truck.x) < 700); if (!S.length) return; const q = any(S), n = q.side === 'n', y = n ? 162 : 372, d = Math.random() < 0.5 ? -1 : 1;
  ped(q.x - d * 200, y, [go(q.x - 6 * d, n ? 165 : 369), wait(2, 'look'), act((p) => { p.say = { s: any(READ), t: 4 }; }), wait(5, 'look'), act((p) => { if (Math.random() < 0.6) p.say = { s: any(['Bon.', 'Tant pis.', 'M\'as payer le ticket.', 'Hmm.', 'Non. Oui. Non.']), t: 2.4 }; }), wait(3, 'look'), go(q.x + d * 260, y)]);
}
// once in a career, a hole with somebody's engine running in it
const MIR = { on: null };
function miracleNight() { MIR.on = null; const c = typeof slot === 'function' && slot() ? slot().car : null; if (!c || !Cny.sites.length || (c.fl && c.fl.mir)) return; if (c.wn < 1 || c.act < 2 || G.conv) return; const h = ((slot().seed ^ (c.y * 7919 + c.k * 104729)) >>> 0) % 100; if (h < 5) startMiracle(); }
function startMiracle() { const S = Cny.sites.filter((q) => q.w > 130), q = (S.length ? S : Cny.sites)[0]; if (!q) return; MIR.on = q; MIR.t = 0; MIR.seen = false; const n = q.side === 'n'; for (let i = 0; i < 6; i++) { const x = q.x + 14 + i * (q.w - 28) / 5; ped(x, n ? 160 + i % 2 * 5 : 370 - i % 2 * 5, [wait(9999, 'look')], { mir: 1 }); } }
function miracleStep(dt) {
  const q = MIR.on; if (!q) return; MIR.t += dt; const mx = q.x + q.w / 2, h = hearing(mx); if (h > 0.02) { if (Math.random() < dt * 5) Audio.tone(52 + Math.random() * 14, 0.22, 'sawtooth', 0.05 * h); if ((MIR.t * 1.1 | 0) !== ((MIR.t - dt) * 1.1 | 0) && MIR.t % 9 > 6) Audio.tone(1240, 0.24, 'square', 0.022 * h); }
  if (Math.random() < dt * 9) G.parts.push({ kind: 'puff', x: mx - 16, y: (q.side === 'n' ? 186 : 338) + yo(mx), vx: -6, vy: -16 - Math.random() * 10, t: 0.8, t0: 0.8 });
  if (!MIR.seen && Math.abs(Truck.x - mx) < 330) { MIR.seen = true; const c = cr(); if (c) { c.fl = c.fl || {}; c.fl.mir = c.y; c.mirQ = 1; } ach('miracle'); jingle(2); say(any(['Y TRAVAILLENT ! Au chantier ! Appelez les autres !', 'Une pépine. Qui bouge. J\'ai soixante-quatre ans, c\'est ma première.']), { w: 'Un voisin', d: 6, r: 4 }); MIR.sy = 0; }
  if (MIR.seen && MIR.sy < 6 && (MIR.sn = (MIR.sn || 0) - dt) <= 0) { MIR.sn = 2.3; const p = L.peds.filter((z) => z.mir)[[1, 4, 0, 3, 5, 2][MIR.sy]]; if (p) p.say = { s: ['Prends une photo !', 'Mon père m\'en parlait.', 'Ohhh.', 'Y bouge !', 'Chut. Tu vas y faire peur.', 'C\'est-tu vrai ?'][MIR.sy], t: 2.2 }; MIR.sy++; }
}

// ── drawing ──
// where a site sits, in street heights: [x, y, w, h]
const siteRect = (q) => [q.x, q.side === 'n' ? 174 : 320, q.w, 34];
function drawSites(cam) {   // flat on the ground, before the cars
  for (const q of Cny.sites) { const x = q.x - cam; if (x > VW + 20 || x + q.w < -20) continue; const c = siteSpr(q), y0 = q.side === 'n' ? 174 : 320, sn = clamp((G.fell || 0) / 26, 0, 0.93), mir = MIR.on === q;
    for (let a = 0; a < q.w; a += 8) { const Y0 = y0 + yo(q.x + a); ctx.drawImage(c, a, 0, Math.min(8, q.w - a), c.height, x + a, Y0, Math.min(8, q.w - a), c.height); } if (!mir && sn > 0.02) { const r = mulberry(q.seed + 3); ctx.fillStyle = `rgba(230,237,250,${sn})`; for (let i = 0; i < q.w * 0.55; i++) { const u = r() * (q.w - 12), v = 5 + r() * 20, w = 5 + r() * 9; ctx.fillRect(x + u, y0 + yo(q.x + u) + v, w, 3 + r() * 3); } }
    const mx = q.x + q.w * 0.5, my = y0 + 17 + yo(mx); if (mir) { const t = MIR.t * 0.55, u = (Math.sin(t) + 1) / 2, dn = q.side === 'n' ? 1 : -1; drawHoe(mx - cam - 14, my, Math.sin(t) * 0.95 * dn, (Math.sin(t * 2 + 1) + 1) / 2, 1.05); if (u > 0.9) { ctx.fillStyle = '#5a4430'; for (let i = 0; i < 5; i++) ctx.fillRect(mx - cam + 16 + Math.random() * 14, my + dn * (8 + Math.random() * 8), 3, 3); } }
    else if (q.age % 5 !== 1 && q.w > 150) { ctx.globalAlpha = 1; drawHoe(q.x + q.w * 0.78 - cam, my, 0.5 * (q.seed % 3 - 1), 0.3, 0.92); ctx.fillStyle = `rgba(236,242,252,${0.35 + sn * 0.6})`; rrect(ctx, q.x + q.w * 0.78 - cam - 17, my - 8, 32, 15, 5); ctx.fill(); if (q.age > 5) { ctx.fillStyle = '#6a4c30'; ctx.fillRect(q.x + q.w * 0.78 - cam + 3, my - 4, 8, 6); ctx.fillStyle = '#2c2c34'; ctx.fillRect(q.x + q.w * 0.78 - cam + 5, my - 5, 4, 4); } }
  }
}
function drawCones(cam) {
  for (const c of Cny.cones) { const x = Math.round(c.x - cam); if (x < -30 || x > VW + 30) continue; const s = coneSpr(c.k), i = cellAt(c.x, c.y), d = i >= 0 && !c.z ? Snow.D[i] : 0, up = clamp(d / ([46, 92, 104, 80][c.k]), 0, 1), y = Math.round(c.y - c.z);
    if (c.flat) { ctx.fillStyle = '#c8541a'; ctx.beginPath(); ctx.ellipse(x, c.y, s.width * 0.6, 4, 0.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#e8e4da'; ctx.fillRect(x - 3, c.y - 1, 6, 2); continue; }
    if (c.f) { if (up > 0.8) { ctx.fillStyle = '#f26a1a'; ctx.fillRect(x - 2, y - 1, 4, 2); continue; } ctx.fillStyle = 'rgba(8,12,34,.3)'; ctx.fillRect(x - 6, c.y + 2, 14, 4); ctx.save(); ctx.translate(x, y); ctx.rotate(c.a + 1.35); ctx.drawImage(s, -s.width / 2, -s.height / 2); ctx.restore(); continue; }
    const vis = Math.max(up > 0.97 ? 1 : 3, Math.round(s.height * (1 - up))); if (up < 0.9) { ctx.fillStyle = 'rgba(8,12,34,.32)'; ctx.fillRect(x - s.width / 2 + 3, y - 1, s.width, 3); } ctx.drawImage(s, 0, 0, s.width, vis, Math.round(x - s.width / 2), y - vis + 1, s.width, vis);
    if (c.k === 3 && up < 0.8) { ctx.fillStyle = Math.sin(G.t * 9 + c.x) > -0.6 ? '#ffb03a' : '#c8661a'; ctx.fillRect(x - 1, y - vis + 1, 3, 3); } else if (G.fell > 3 && up < 0.95) { ctx.fillStyle = '#f2f6fd'; ctx.fillRect(x - 1, y - vis, c.k === 2 ? 9 : 3, 2); if (c.k === 2) ctx.fillRect(x - 6, y - vis, 7, 2); } }
}
function carCones(c, x) { if (!c.cone) return; const s = coneSpr(c.cone === 2 ? 1 : 0); ctx.drawImage(s, Math.round(x + c.w * 0.44 - s.width / 2), Math.round(c.y + 13 - s.height)); }
function drawSigns(cam) {   // standing up, over the people and the machines
  for (const q of Cny.signs) { const x = Math.round(q.x - cam); if (x < -40 || x > VW + 40) continue; const s = q.spr || (q.spr = signSpr(q)), n = q.side === 'n', H = s.height; ctx.fillStyle = 'rgba(8,12,34,.3)'; ctx.fillRect(x - 1, q.y, 6, 2);
    if (!q.bent) { ctx.drawImage(s, Math.round(x - s.width / 2), Math.round(n ? q.y - H + 2 : q.y - 5)); continue; } ctx.save(); ctx.translate(x, n ? q.y : q.y - 8); ctx.rotate((q.dir || 1) * 1.42 * (1 - Math.pow(1 - q.t, 3))); if (n) ctx.drawImage(s, -s.width / 2, -H + 2); else { ctx.rotate(Math.PI * 0); ctx.drawImage(s, -s.width / 2, -2); } ctx.restore(); }
  for (const [k, X] of [[0, Cny.tx[0]], [1, Cny.tx[1]]]) { const x = X - cam; if (x > -130 && x < VW + 10) { const b = townSpr(k); ctx.drawImage(b, Math.round(x), 354 + yo(X + 60)); } }
  for (const q of Cny.sites) { const b = boardSpr(q), x = Math.round(q.x + 10 - cam); if (x > VW || x < -90) continue; ctx.drawImage(b, x, (q.side === "n" ? 176 - b.height : 351) + yo(q.x + 40)); }
}
function coneyLights(l, cam) {
  for (const c of Cny.cones) if (c.k === 3 && !c.f) { const x = c.x - cam; if (x > -40 && x < VW + 40) amber(l, x, c.y - 12, 30, 0.45 + 0.2 * Math.sin(G.t * 9 + c.x)); }
  for (const q of Cny.sites) { const x = q.x - cam; if (x < -300 || x > VW + 100) continue; const y = (q.side === 'n' ? 178 : 348) + yo(q.x); if (Math.sin(G.t * 4 + q.i) > 0) { amber(l, x + 2, y, 46, 0.7); amber(l, x + q.w - 2, y, 46, 0.7); } if (MIR.on === q) { lampG(l, x + q.w / 2, y + (q.side === 'n' ? 10 : -10), 210, [1, 0.97, 0.88], 0.95); } }
}
function coneyEmis(cam) { for (const q of Cny.sites) { const x = q.x - cam; if (x < -300 || x > VW + 20 || Math.sin(G.t * 4 + q.i) <= 0) continue; ctx.fillStyle = '#ffb84a'; for (const a of [0, q.w - 4]) ctx.fillRect(x + a, (q.side === 'n' ? 174 : 351) + yo(q.x + a), 4, 4); } }
