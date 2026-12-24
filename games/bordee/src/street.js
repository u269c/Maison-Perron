// ── THE STREET GENERATOR · every new game gets its own street ───────────────────────────
// A seed decides the bend, the cross streets, parks and empty lots, where the station stands, the driveways, who signed
// the contract, how tight the parking is. The street is laid out and painted straight, then every column is slid up or
// down by the bend: art, collision grid and objects all use the same yo(x).
const YO = new Int16Array(WW + 1);
const yo = (x) => YO[clamp(x | 0, 0, WW)];
const yoTh = (x) => Math.atan((yo(x + 60) - yo(x - 60)) / 120);
const STREETS = ['rue Masson', 'rue Dandurand', 'rue Rachel', 'rue Ontario', 'rue Adam', 'rue Beaubien', 'rue Bélanger', 'rue Fabre', 'rue Drolet', 'rue Cartier', 'avenue Laurier', 'rue Boyer', 'rue de Bordeaux', 'rue Marquette'];
const newSeed = () => 1 + Math.floor(Math.random() * 2147483000);
function bendShape(flat) {
  const kind = flat ? 'droite' : pick(['courbe', 'courbe', 'S', 'S', 'coude', 'croche']), f = new Float32Array(WW + 1), s = rnd() < 0.5 ? -1 : 1, A = ri(20, 28), at = ri(1000, WW - 1000), wd = ri(1100, 1700), lam = ri(1800, 2600), ph = rnd() * TAU, l2 = ri(900, 1300), A2 = ri(5, 9), p2 = rnd() * TAU;
  if (!flat) for (let x = 0; x <= WW; x++) {
    if (kind === 'courbe') f[x] = s * A * (1 - 2 * ((x - WW / 2) / (WW / 2)) ** 2);
    else if (kind === 'S') f[x] = A * Math.sin(x * TAU / lam + ph);
    else if (kind === 'coude') { const u = clamp((x - at) / wd + 0.5, 0, 1); f[x] = s * A * (u * u * (3 - 2 * u) * 2 - 1); }
    else f[x] = A * 0.7 * Math.sin(x * TAU / lam + ph) + A2 * Math.sin(x * TAU / l2 + p2);
  }
  let m = 0, sl = 0; for (let x = 60; x <= WW; x++) { m = Math.max(m, Math.abs(f[x])); sl = Math.max(sl, Math.abs(f[x] - f[x - 60]) / 60); }
  const k = Math.min(1, 28 / (m || 1), 0.085 / (sl || 1)); for (let x = 0; x <= WW; x++) YO[x] = 2 * Math.round(f[x - x % 2] * k / 2);
  return kind;
}
const MORE_NAMES = ['M. Perreault', 'Mme Dubé', 'Les Bergeron', 'M. Cyr', 'Mme Thibault', 'M. Gervais', 'Les Paquette', 'M. Dion', 'Mme Rancourt', 'Les Lemieux', 'M. Savoie', 'Mme Hébert', 'Les Charron', 'M. Pinsonneault', 'Mme Lachance', 'M. Brisebois'];
// a neighbour's name belongs to the house, for the whole career
function houseName(x) {
  const s = typeof slot === 'function' ? slot() : null, N = s ? s.names || (s.names = {}) : {}; if (N[x]) return N[x];
  const base = World.names0 || [], used = new Set([...base, ...Object.values(N)]), P = [...TXT.names, ...MORE_NAMES], F = P.filter((n) => !used.has(n)), A = F.length ? F : MORE_NAMES; return N[x] = A[(x * 7919 >>> 0) % A.length];
}
function layoutWorld(seed, extra = []) {
  rnd = mulberry(seed);
  const W = World; Object.assign(W, { seed, gaps: [], buildings: [], botRoofs: [], cars: [], poles: [], trees: [], hydrants: [], cans: [], clients: [], shops: [], cross: [], lots: [] });
  W.name = pick(STREETS); W.bend = bendShape(window.__flat); W.brick = [0, 1, 2, 3].map(() => pick(BRICK));
  // what breaks the rows of houses, side by side: cross streets cut both, a park or an empty lot cuts one
  const occ = { n: [], s: [] }, free = (side, x, w, m) => occ[side].every(([a, b]) => x + w + m < a || x - m > b);
  const place = (side, w, lo, hi, m) => { for (let t = 0; t < 300; t++) { const x = ri(lo, hi - w); if (side === 'b' ? free('n', x, w, m) && free('s', x, w, m) : free(side, x, w, m)) { for (const q of side === 'b' ? ['n', 's'] : [side]) occ[q].push([x, x + w]); return x; } } return null; };
  for (let i = pick([0, 1, 1, 2]); i > 0; i--) { const x = place('b', 116, 800, WW - 500, 620); if (x != null) W.cross.push({ x, w: 116 }); }
  W.station = { x: place('n', 200, 700, WW - 260, 110), w: 200 };
  for (const side of ['n', 's']) if (rnd() < 0.65) { const w = ri(170, 300), x = place(side, w, 420, WW - 200, 110); if (x != null) W.lots.push({ x, w, side, kind: rnd() < 0.55 ? 'parc' : 'lot' }); }
  for (const side of ['n', 's']) { const xs = []; for (let i = ri(5, 8); i > 0; i--) { const x = place(side, 56, xs.length ? 200 : 230, xs.length ? WW - 180 : 560, 112); if (x != null) xs.push(x); } xs.sort((a, b) => a - b).forEach((x) => W.gaps.push({ x, w: 56, side })); }
  // the contract: six or seven doors, both sides; the first one is the closest on the north side
  const N = rnd() < 0.5 ? 6 : 7, gn = W.gaps.filter((g) => g.side === 'n'), gs = W.gaps.filter((g) => g.side === 's'), shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const first = gn[0], cs = [first, ...shuf(gn.slice(1)).slice(0, 2)], need = shuf([...gs, ...gn.filter((g) => !cs.includes(g))]), sFirst = need.filter((g) => g.side === 's').slice(0, 3);
  cs.push(...sFirst); for (const g of need) if (cs.length < N && !cs.includes(g)) cs.push(g);
  const names = shuf(TXT.names); W.names0 = names.slice(0, cs.length); [first, ...cs.filter((g) => g !== first).sort((a, b) => a.x - b.x)].forEach((g, k) => { g.client = k; W.clients.push({ k, name: names[k], gap: g, state: 'todo', depth: 99, mouth: 99, everDone: false, compl: false, paid: false, car: k > 0 && rnd() < 0.45, cells: [], mouthCells: [] }); });
  // the rows of houses between all that
  let si = ri(0, 7);
  const row = (side, f) => { let x = -20; const segs = []; for (const [a, b] of occ[side].slice().sort((p, q) => p[0] - q[0])) { segs.push([x, a]); x = b; } segs.push([x, WW + 20]); for (const [a, b] of segs) { let p = a; while (p < b - 4) { let w = Math.min(b - p, side === 'n' ? ri(104, 150) : ri(110, 170)); if (b - (p + w) < 60) w = b - p; f(p, w); p += w; } } };
  const shopK = 0.12 + rnd() * 0.4;
  row('n', (p, w) => W.buildings.push({ x: p, w, c: pick(W.brick), floors: 3, shop: rnd() < shopK ? TXT.shopN[(si++) % TXT.shopN.length] : null, seed: ri(1, 1e6) }));
  row('s', (p, w) => W.botRoofs.push({ x: p, w, seed: ri(1, 1e6) }));
  // street furniture
  const cuts = (side) => [...W.gaps.filter((g) => g.side === side), ...W.cross], near = (px, side, m = 34) => occ[side].some(([a, b]) => px > a - m && px < b + m);
  const off = (px, side) => { for (const g of cuts(side)) if (px > g.x - 12 && px < g.x + g.w + 12) return px - g.x < g.w / 2 ? g.x - 12 : g.x + g.w + 12; return px; };
  for (let px = ri(60, 200); px < WW; px += 250) W.poles.push({ x: off(px, 'n'), y: 171, side: 'n' });
  for (let px = ri(150, 300); px < WW; px += 250) W.poles.push({ x: off(px, 's'), y: 357, side: 's' });
  const clearOf = (arr, px, m, side) => !arr.some((p) => (side === 'n') === (p.y < 260) && Math.abs(p.x - px) < m);
  for (const side of ['n', 's']) for (let i = 0, t = 0; i < 2 && t < 80; t++) { const px = ri(300, WW - 200); if (near(px, side, 40) || !clearOf(W.poles, px, 40, side) || !clearOf(W.hydrants, px, 600, side)) continue; W.hydrants.push({ x: px, y: side === 'n' ? 168 : 360 }); i++; }
  const tk = 0.7 + rnd() * 1.1;
  for (const side of ['n', 's']) for (let px = ri(40, 160); px < WW; px += ri(150, 260) * tk | 0) if (!near(px, side, 20) && clearOf(W.poles, px, 30, side) && clearOf(W.hydrants, px, 30, side)) W.trees.push({ x: px, y: side === 'n' ? 170 : 358, r: ri(25, 34), seed: ri(1, 1e6) });
  for (const L of W.lots) if (L.kind === 'parc') for (let i = 0, t = 0; i < L.w / 45 && t < 60; t++) { const x = L.x + ri(22, L.w - 22), y = L.side === 'n' ? ri(48, 128) : ri(402, 492); if (W.trees.some((q) => Math.hypot(q.x - x, q.y - y) < 44)) continue; W.trees.push({ x, y, r: ri(24, 32), seed: ri(1, 1e6) }); i++; }
  // parked cars; now and then one side is no-parking
  const dens = { n: 0.6 + rnd() * 0.32, s: 0.6 + rnd() * 0.32 }; if (rnd() < 0.25) dens[pick(['n', 's'])] = 0.12;
  for (const [side, yc, dir] of [['n', 190, -1], ['s', 338, 1]]) { let px = ri(10, 40); while (px < WW - 100) { const len = ri(80, 92), mid = px + len / 2; if (!near(mid, side, len / 2 + 6) && clearOf(W.hydrants, mid, len / 2 + 24, side) && rnd() < dens[side]) W.cars.push(makeCarRec(px, yc - 14, len, 28, dir)); px += len + ri(6, 26); } }
  // one car blocking half a client's driveway: Montreal. 46 px of the mouth left, a tight squeeze
  const v = W.clients.slice(1).filter((c) => c.gap.side === 's'); if (v.length) { const g = pick(v).gap; W.cars = W.cars.filter((c) => c.y < 300 || c.x + c.w < g.x || c.x > g.x + 136); if (W.cross.every((q) => q.x > g.x + 140 || q.x + q.w < g.x)) W.cars.push(makeCarRec(g.x + 46, 324, 84, 28, 1)); }
  for (const c of W.clients) if (c.car) { const g = c.gap; W.cars.push(makeCarRec(g.x + 13, g.side === 'n' ? 40 : 420, 30, 84, g.side === 'n' ? 1 : -1, true)); }
  for (const L of W.lots) if (L.kind === 'lot') for (let i = 0; i < 2; i++) if (rnd() < 0.6) W.cars.push(makeCarRec(L.x + 10 + i * 38, L.side === 'n' ? 38 : 424, 30, 84, L.side === 'n' ? 1 : -1, true));
  W.cars.forEach((c, i) => { c.id = i; });
  for (let i = 0; i < 18; i++) { const side = rnd() < 0.5 ? 'n' : 's', px = ri(60, WW - 60); if (!near(px, side, 10)) W.cans.push({ x: px, y: side === 'n' ? 157 : 361, n: ri(1, 3), hit: false }); }
  // neighbours who signed after a side job join the contract
  W.extra = extra || []; for (const x of W.extra) { const q = W.gaps.find((a) => a.x === x && a.client == null); if (!q) continue; const k = W.clients.length; q.client = k; W.clients.push({ k, name: houseName(x), gap: q, state: 'todo', depth: 99, mouth: 99, everDone: false, compl: false, paid: false, car: false, cells: [], mouthCells: [] }); }
  W.stuckX = ri(1300, WW - 500); W.milkX = ri(900, WW - 500);
}
// slide every painted column by the bend, stretching the edge pixel into the hole it leaves
function shearBake() {
  for (const k of ['base', 'emis', 'light', 'over']) {
    const src = Bake[k], [c, x] = mk(WW, WH);
    for (let a = 0; a < WW;) { const o = YO[a]; let b = a + 2; while (b < WW && YO[b] === o) b += 2; const w = Math.min(b, WW) - a; x.drawImage(src, a, 0, w, WH, a, o, w, WH); if (o > 0) x.drawImage(src, a, 0, w, 1, a, 0, w, o); else if (o < 0) x.drawImage(src, a, WH - 1, w, 1, a, WH + o, w, -o); a = b; }
    Bake[k] = c;
  }
  // the ends of the cross streets are closed for the night
  const g = Bake.base.getContext('2d'), e = Bake.emis.getContext('2d');
  // a store's sign is painted again in one piece: the bend of the street was cutting the letters
  for (const s of Bake.shops || []) { if (s.sc == null) continue; const y = s.sy + YO[clamp(Math.round(s.x + s.w / 2), 0, WW - 1)]; g.fillStyle = 'rgb(40,40,44)'; g.fillRect(s.x + 3, y - 1, s.w - 6, 15); g.fillStyle = rgb(s.sc); g.fillRect(s.x + 4, y + 1, s.w - 8, 11); g.fillStyle = rgb(s.sc.map((v) => Math.min(255, v * 1.3 + 10))); g.fillRect(s.x + 4, y + 1, s.w - 8, 1); e.clearRect(s.x + 3, y - 2, s.w - 6, 16);
    for (const c of [g, e]) { c.font = '700 9px ' + MONO; c.textBaseline = 'top'; c.textAlign = 'center'; c.fillStyle = c === g ? 'rgb(255,248,220)' : 'rgb(255,240,200)'; c.fillText(s.name, s.x + s.w / 2, y + 2); c.textAlign = 'left'; } }
  for (const q of World.cross) for (const y of [6, WH - 16]) { g.fillStyle = 'rgb(60,50,44)'; for (const px of [14, 56, 98]) g.fillRect(q.x + px, y - 2, 4, 14); for (let i = 0; i < q.w - 8; i += 12) { g.fillStyle = (i / 12) % 2 ? 'rgb(236,232,220)' : 'rgb(236,120,30)'; g.fillRect(q.x + 4 + i, y, 12, 7); } e.fillStyle = 'rgb(255,170,60)'; e.fillRect(q.x + 14, y - 5, 4, 4); e.fillRect(q.x + 98, y - 5, 4, 4); }
}
function loadStreet(seed, extra = []) {
  layoutWorld(seed, extra); const key = seed + '|' + (extra || []).join() + '|' + ageNow();
  if (Bake.seed !== key) { MILKC = milkSprite(); bakeWorld(); shearBake(); Bake.seed = key; }
  for (const k of ['poles', 'trees', 'hydrants', 'cans']) for (const o of World[k]) o.y += yo(o.x);
  for (const c of World.cars) c.y += yo(c.x + c.w / 2);
  buildConey(seed); buildNids(seed);
}
// the street seen from the sky, for the save slots and the client list
function shapeOf() { const W = World; return { name: W.name, yo: Array.from({ length: 97 }, (_, i) => yo(i * 40)), gaps: W.gaps.map((g) => [g.x, g.side, g.client != null ? g.client : -1]), cross: W.cross.map((q) => [q.x, q.w]), lots: W.lots.map((q) => [q.x, q.w, q.side, q.kind]), st: W.station.x, n: W.clients.length }; }
function streetMap(s, x, y, w, h, states) {
  const X = (v) => x + v / WW * w, B = (v) => s.yo[clamp(Math.round(v / 40), 0, 96)] * 0.42, m = y + h / 2, r = h * 0.13;
  ctx.fillStyle = '#4a5664'; for (const q of s.cross) ctx.fillRect(X(q[0]), y, Math.max(4, q[1] / WW * w), h);
  for (const q of s.lots) { ctx.fillStyle = q[3] === 'parc' ? '#3f6a52' : '#5a5f68'; const c = m + B(q[0] + q[1] / 2); ctx.fillRect(X(q[0]), q[2] === 'n' ? c - r - h * 0.24 : c + r, q[1] / WW * w, h * 0.24); }
  ctx.fillStyle = '#66758a'; ctx.beginPath(); for (let i = 0; i <= 96; i++) ctx.lineTo(X(i * 40), m + B(i * 40) - r); for (let i = 96; i >= 0; i--) ctx.lineTo(X(i * 40), m + B(i * 40) + r); ctx.fill();
  ctx.fillStyle = '#e8564a'; ctx.fillRect(X(s.st + 40), m + B(s.st) - r - h * 0.2, Math.max(8, 120 / WW * w), h * 0.16);
  for (const [gx, side, k] of s.gaps) { if (k < 0) continue; const c = m + B(gx + 28); ctx.fillStyle = states ? { todo: '#a4b0c4', done: '#7cf59a', refilled: '#ffc94a' }[states[k]] : '#ffd23f'; ctx.fillRect(X(gx + 28) - 4, side === 'n' ? c - r - 11 : c + r + 3, 8, 8); }
}
