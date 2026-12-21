// ── THE STREET · layout and baked art ───────────────────────────────────
// Rue Masson, winter 1965: triplexes with outside staircases on the north side, roofs of the south side, wooden poles,
// mercury lamps, 1960s cars with fins, a service station. Baked once into world-sized canvases.
const Y = { face: 150, sw1: 150, p1: 174, r1: 206, r2: 322, p2: 354, sw2: 378, bot: 378 };   // north sidewalk 150–174, parking 174–206, road 206–322, parking 322–354, south sidewalk 354–378
const LANE_N = 236, LANE_S = 292;   // lane centres (westbound north, eastbound south)
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
const rgb = (c, k = 1) => `rgb(${clamp(Math.round(c[0] * k), 0, 255)},${clamp(Math.round(c[1] * k), 0, 255)},${clamp(Math.round(c[2] * k), 0, 255)})`;
const World = { gaps: [], buildings: [], botRoofs: [], cars: [], poles: [], trees: [], hydrants: [], cans: [], clients: [], station: null, shops: [] };

function layoutWorld() {
  rnd = mulberry(1965);
  const W = World; W.gaps = []; W.buildings = []; W.botRoofs = []; W.cars = []; W.poles = []; W.trees = []; W.hydrants = []; W.cans = []; W.clients = []; W.shops = [];
  const topX = [250, 610, 930, 1330, 1700, 2150, 2570, 3450], botX = [420, 800, 1180, 1560, 1960, 2420, 2880, 3320];
  topX.forEach((x) => W.gaps.push({ x, w: 56, side: 'n' })); botX.forEach((x) => W.gaps.push({ x, w: 56, side: 's' }));
  W.station = { x: 2960, w: 200 };
  // twelve clients: six on each side
  const cl = [0, 1, 3, 4, 6, 7, 8, 9, 11, 12, 13, 15];
  cl.forEach((gi, k) => { const g = W.gaps[gi]; g.client = k; W.clients.push({ k, gap: g, state: 'todo', depth: 99, mouth: 99, everDone: false, compl: false, paid: false, car: rnd() < 0.45, cells: [], mouthCells: [] }); });
  // north row of buildings, broken by the gaps and the station
  const cuts = [...W.gaps.filter((g) => g.side === 'n').map((g) => [g.x, g.x + g.w]), [W.station.x, W.station.x + W.station.w]].sort((a, b) => a[0] - b[0]);
  let x = -20, ci = 0, si = 0;
  const segs = []; for (const [a, b] of cuts) { segs.push([x, a]); x = b; } segs.push([x, WW + 20]);
  for (const [a, b] of segs) { let p = a; while (p < b - 20) { let w = Math.min(b - p, ri(104, 150)); if (b - (p + w) < 60) w = b - p; const shop = rnd() < 0.34 ? TXT.fr.shopN[(si++) % TXT.fr.shopN.length] : null; W.buildings.push({ x: p, w, c: pick(BRICK), floors: 3, shop, seed: ri(1, 1e6) }); p += w; } }
  const bcuts = W.gaps.filter((g) => g.side === 's').map((g) => [g.x, g.x + g.w]); x = -20; const bsegs = []; for (const [a, b] of bcuts) { bsegs.push([x, a]); x = b; } bsegs.push([x, WW + 20]);
  for (const [a, b] of bsegs) { let p = a; while (p < b - 20) { let w = Math.min(b - p, ri(110, 170)); if (b - (p + w) < 60) w = b - p; W.botRoofs.push({ x: p, w, seed: ri(1, 1e6) }); p += w; } }
  // street furniture
  const offGap = (px, side) => { for (const g of W.gaps) if (g.side === side && px > g.x - 12 && px < g.x + g.w + 12) return px - g.x < g.w / 2 ? g.x - 12 : g.x + g.w + 12; return px; };
  for (let px = 120; px < WW; px += 250) W.poles.push({ x: offGap(px, 'n'), y: 171, side: 'n' });
  for (let px = 240; px < WW; px += 250) W.poles.push({ x: offGap(px, 's'), y: 357, side: 's' });
  W.hydrants.push({ x: 760, y: 168 }, { x: 2390, y: 168 }, { x: 1400, y: 360 }, { x: 3200, y: 360 });
  const nearGap = (px, side, m = 34) => W.gaps.some((g) => g.side === side && px > g.x - m && px < g.x + g.w + m) || (side === 'n' && px > W.station.x - m && px < W.station.x + W.station.w + m);
  for (let px = 60; px < WW; px += ri(150, 260)) { if (!nearGap(px, 'n', 20) && !W.poles.some((p) => Math.abs(p.x - px) < 30)) W.trees.push({ x: px, y: 170, r: ri(26, 34), seed: ri(1, 1e6) }); }
  for (let px = 150; px < WW; px += ri(170, 280)) { if (!nearGap(px, 's', 20) && !W.poles.some((p) => Math.abs(p.x - px) < 30)) W.trees.push({ x: px, y: 358, r: ri(24, 32), seed: ri(1, 1e6) }); }
  // parked cars, both sides, never across a driveway (well, almost never) or on a hydrant
  for (const [side, yc, dir] of [['n', 190, -1], ['s', 338, 1]]) {
    let px = ri(10, 40);
    while (px < WW - 60) {
      const len = ri(80, 92);
      const blocked = nearGap(px + len / 2, side, len / 2 + 6) || W.hydrants.some((h) => (side === 'n' ? h.y < 200 : h.y > 300) && Math.abs(h.x - (px + len / 2)) < len / 2 + 24);
      if (!blocked && rnd() < 0.86) W.cars.push(makeCarRec(px, yc - 14, len, 28, dir));
      px += len + ri(6, 26);
    }
  }
  // one car blocking half a client's driveway: Montreal
  const vic = W.clients[7].gap; W.cars.push(makeCarRec(vic.x + 46, 338 - 14, 84, 28, 1));   // 46 px of the mouth left: a tight squeeze
  // client cars parked deep in their driveways
  for (const c of W.clients) if (c.car) { const g = c.gap; const yy = g.side === 'n' ? 40 : 420; W.cars.push(makeCarRec(g.x + 13, yy, 30, 84, g.side === 'n' ? 1 : -1, true)); }
  // metal garbage cans at the curb
  for (let i = 0; i < 18; i++) { const side = rnd() < 0.5 ? 'n' : 's', px = ri(60, WW - 60); if (nearGap(px, side, 10)) continue; W.cans.push({ x: px, y: side === 'n' ? 157 : 361, n: ri(1, 3), hit: false }); }
}
const BRICK = [[142, 62, 48], [120, 54, 44], [156, 84, 58], [98, 66, 60], [168, 120, 84], [110, 48, 40], [134, 96, 78], [150, 70, 52]];
const CARC = [[64, 168, 166], [222, 206, 168], [196, 110, 104], [138, 190, 150], [120, 36, 44], [30, 32, 36], [118, 160, 206], [190, 176, 140], [70, 90, 140], [210, 210, 204], [150, 60, 40]];
function makeCarRec(x, y, w, h, dir, vertical = false) {
  const c = pick(CARC), roof = rnd() < 0.5 ? [232, 228, 214] : c.map((v) => v * 0.85);
  const r = { x, y, w, h, dir, vertical, col: c, roof, fall: 0, thrown: 0, compl: false, hit: false, id: World.cars.length, cells: 0, seed: ri(1, 1e6), tow: false };
  r.spr = carSprite(r); r.cap = capSprite(r); return r;
}
// a 1960s car seen from above: long hood, fins, chrome bumpers, two-tone roof
function carSprite(r) {
  const L = r.vertical ? r.h : r.w, Wd = r.vertical ? r.w : r.h;
  const [c, x] = mk(L, Wd); const col = r.col, dk = col.map((v) => v * 0.45), lt = col.map((v) => Math.min(255, v * 1.22 + 14));
  const F = (a, b, w, h, cc) => { x.fillStyle = typeof cc === 'string' ? cc : rgb(cc); x.fillRect(a, b, w, h); };
  F(3, 1, L - 6, Wd - 2, dk); F(1, 3, L - 2, Wd - 6, dk); F(4, 2, L - 8, Wd - 4, col); F(2, 4, L - 4, Wd - 8, col);
  F(5, 2, L - 12, 1, lt); F(5, Wd - 3, L - 12, 1, col.map((v) => v * 0.7));
  // fins at the rear (x=0 is the back)
  F(0, 2, 8, 3, col); F(0, Wd - 5, 8, 3, col); F(0, 2, 2, 3, [200, 40, 40]); F(0, Wd - 5, 2, 3, [200, 40, 40]);
  // chrome
  F(L - 2, 3, 2, Wd - 6, [214, 218, 224]); F(0, 5, 1, Wd - 10, [200, 204, 210]); F(6, Math.floor(Wd / 2) - 7, L - 14, 1, [210, 214, 220]); F(6, Math.floor(Wd / 2) + 6, L - 14, 1, [210, 214, 220]);
  F(L - 4, 3, 2, 3, [255, 246, 200]); F(L - 4, Wd - 6, 2, 3, [255, 246, 200]); F(L - 6, 3, 2, 3, [255, 246, 200]); F(L - 6, Wd - 6, 2, 3, [255, 246, 200]);
  const ws = Math.round(L * 0.58), rw = Math.round(L * 0.24), gl = [36, 52, 82], gll = [118, 156, 196];
  F(ws, 4, 7, Wd - 8, gl); F(ws + 1, 5, 3, 3, gll); F(rw, 5, 5, Wd - 10, gl); F(rw + 1, 6, 2, 2, gll);
  F(rw + 5, 4, ws - rw - 5, 2, gl); F(rw + 5, Wd - 6, ws - rw - 5, 2, gl);
  F(rw + 5, 6, ws - rw - 5, Wd - 12, r.roof); F(rw + 7, 7, ws - rw - 9, 1, r.roof.map((v) => Math.min(255, v * 1.1)));
  F(ws + 3, 0, 3, 2, dk); F(ws + 3, Wd - 2, 3, 2, dk);   // mirrors
  for (const wx of [Math.round(L * 0.18), Math.round(L * 0.74)]) { F(wx, 0, 9, 2, [18, 18, 22]); F(wx, Wd - 2, 9, 2, [18, 18, 22]); }
  if (!r.vertical) { if (r.dir < 0) { const [c2, x2] = mk(L, Wd); x2.translate(L, 0); x2.scale(-1, 1); x2.drawImage(c, 0, 0); return c2; } return c; }
  const [c3, x3] = mk(r.w, r.h); x3.translate(r.w / 2, r.h / 2); x3.rotate(r.dir > 0 ? -Math.PI / 2 : Math.PI / 2); x3.drawImage(c, -L / 2, -Wd / 2); return c3;
}
function capSprite(r) {   // the snow that lands on a car: roof, hood and trunk first, lumpy edges
  const [c, x] = mk(r.w, r.h); const rr = mulberry(r.seed), id = x.createImageData(r.w, r.h), d = id.data;
  for (let yy = 0; yy < r.h; yy++) for (let xx = 0; xx < r.w; xx++) {
    const u = (xx + 0.5) / r.w * 2 - 1, v = (yy + 0.5) / r.h * 2 - 1, e = Math.max(Math.abs(u) ** 6, Math.abs(v) ** 6);
    if (e > 0.78 + rr() * 0.2) continue; const i = (yy * r.w + xx) * 4, s = 228 + rr() * 22 | 0, sh = (u + v) > 0.6 ? 0.88 : 1;
    d[i] = s * 0.97 * sh; d[i + 1] = s * 0.99 * sh; d[i + 2] = Math.min(255, s * 1.04 * sh); d[i + 3] = 255;
  }
  x.putImageData(id, 0, 0); return c;
}

// ── baking ─────────────────────────────────────────────────────────────
const Bake = {};
function bakeWorld() {
  const [base, b] = mk(WW, WH), [emis, e] = mk(WW, WH), [light, l] = mk(WW, WH), [over, o] = mk(WW, WH);
  Bake.base = base; Bake.emis = emis; Bake.light = light; Bake.over = over;
  rnd = mulberry(4242);
  const F = (x, y, w, h, c, ctx = b) => { ctx.fillStyle = typeof c === 'string' ? c : rgb(c); ctx.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const noiseFill = (x0, y0, w, h, c, n, ctx = b) => { const id = ctx.createImageData(w, h), d = id.data; for (let i = 0; i < w * h; i++) { const k = 1 + (rnd() - 0.5) * n; d[i * 4] = c[0] * k; d[i * 4 + 1] = c[1] * k; d[i * 4 + 2] = c[2] * k; d[i * 4 + 3] = 255; } ctx.putImageData(id, x0, y0); };
  // ground
  noiseFill(0, Y.r1 - 32, WW, Y.r2 - Y.r1 + 64, [58, 60, 66], 0.22);
  for (let i = 0; i < 90; i++) { const w = ri(20, 90), h = ri(8, 26); F(ri(0, WW - w), ri(Y.p1, Y.p2 - h), w, h, pick([[52, 54, 60], [66, 68, 72], [48, 50, 56]])); }
  for (let i = 0; i < 160; i++) { let x = ri(0, WW), y = ri(Y.p1, Y.p2); for (let k = 0; k < ri(10, 60); k++) { F(x, y, 1, 1, [34, 34, 38]); x += ri(-1, 2); y += ri(-1, 1); } }
  for (const [y0, y1] of [[Y.sw1, Y.p1], [Y.p2, Y.sw2]]) { noiseFill(0, y0, WW, y1 - y0, [170, 170, 172], 0.12); for (let x = 0; x < WW; x += 24) F(x, y0, 1, y1 - y0, [140, 140, 144]); }
  F(0, Y.p1 - 2, WW, 2, [120, 120, 124]); F(0, Y.p2, WW, 2, [120, 120, 124]);
  // manholes, potholes
  for (let i = 0; i < 8; i++) { const x = ri(100, WW - 100), y = pick([LANE_N, LANE_S]); F(x, y, 10, 10, [40, 42, 48]); F(x + 1, y + 1, 8, 8, [70, 72, 78]); F(x + 3, y + 3, 4, 4, [44, 46, 54]); }
  // the south roofs and the north row
  for (const r of World.botRoofs) roof(b, e, l, r.x, Y.bot, r.w, WH - Y.bot, false, r.seed);
  for (const bd of World.buildings) { roof(b, e, l, bd.x, 0, bd.w, 38, true, bd.seed); facade(b, e, l, bd.x, 38, bd.w, Y.face - 38, bd.c, bd.floors, bd.shop, bd.seed); }
  // driveways: asphalt between the houses, a shed at the back
  for (const g of World.gaps) {
    const y0 = g.side === 'n' ? 30 : Y.bot, y1 = g.side === 'n' ? Y.face : WH - 24;
    noiseFill(g.x, y0, g.w, y1 - y0, [70, 68, 66], 0.18); F(g.x, y0, 2, y1 - y0, [40, 36, 34]); F(g.x + g.w - 2, y0, 2, y1 - y0, [40, 36, 34]);
    const sy = g.side === 'n' ? 0 : WH - 24; F(g.x - 2, sy, g.w + 4, 30, [92, 70, 54]); F(g.x, sy + 4, g.w, 22, [120, 90, 66]); for (let k = g.x + 2; k < g.x + g.w; k += 5) F(k, sy + 4, 1, 22, [96, 72, 52]);
    F(g.x - 2, g.side === 'n' ? 26 : WH - 26, g.w + 4, 3, [238, 243, 250]);
    if (g.client != null) { const px = g.side === 'n' ? g.x - 5 : g.x - 5, py = g.side === 'n' ? Y.face - 16 : Y.bot + 8; F(px, py, 4, 4, [255, 214, 120], e); lamp(l, px + 2, py + 2, 26, [1, 0.8, 0.45], 0.55); }
  }
  // the service station
  const S = World.station; noiseFill(S.x, 30, S.w, Y.face - 30, [150, 150, 152], 0.1);
  noiseFill(S.x, 0, S.w, 30, [196, 202, 216], 0.07); F(S.x, 26, S.w, 4, [92, 86, 84]); for (let px = S.x + 8; px < S.x + S.w - 8; px += 24) F(px, 4, 14, 2, [150, 156, 170]);   // the snowy roof of the garage behind the pumps
  F(S.x + 6, 30, S.w - 12, 40, [214, 210, 200]); F(S.x + 6, 30, S.w - 12, 4, [190, 40, 34]); F(S.x + 20, 44, 50, 22, [255, 230, 160], e); F(S.x + 90, 44, 26, 26, [60, 50, 40]);
  F(S.x + 6, 70, S.w - 12, 3, [238, 243, 250]); sign(b, e, S.x + 30, 32, 'STATION-SERVICE', [190, 40, 34]);
  F(S.x + 60, 98, 80, 16, [120, 120, 124]); for (const px of [S.x + 74, S.x + 118]) { F(px, 96, 10, 20, [200, 40, 34]); F(px + 2, 98, 6, 6, [255, 240, 200], e); }
  F(S.x + 56, 84, 88, 4, [230, 230, 220]); lamp(l, S.x + 100, 100, 160, [1, 0.97, 0.9], 0.95);
  // poles, lamps, wires (over layer), hydrants, trees
  for (const p of World.poles) {
    F(p.x - 3, p.y - 3, 6, 6, [86, 66, 48]); F(p.x - 2, p.y - 2, 4, 4, [110, 84, 60]);
    const ay = p.side === 'n' ? 1 : -1, hy = p.y + ay * 26; F(p.x - 1, Math.min(p.y, hy), 2, 26, [70, 72, 78], o); F(p.x - 4, hy - 2, 8, 4, [150, 154, 160], o); F(p.x - 3, hy - 1, 6, 2, [230, 236, 255], e);
    lamp(l, p.x, hy + ay * 12, 150, [0.82, 0.88, 1.0], 0.62);   // mercury vapour: a cold white
  }
  for (const side of ['n', 's']) { const ps = World.poles.filter((p) => p.side === side); for (let i = 0; i + 1 < ps.length; i++) for (const off of [-2, 1]) wire(o, ps[i].x, ps[i].y + off, ps[i + 1].x, ps[i + 1].y + off); }
  for (const h of World.hydrants) { F(h.x - 3, h.y - 3, 7, 7, [150, 28, 28]); F(h.x - 2, h.y - 2, 5, 5, [214, 48, 40]); F(h.x - 1, h.y - 1, 2, 2, [240, 230, 220]); }
  for (const t of World.trees) tree(b, o, t);
  // window light spilling on the north sidewalk is part of the facades; the night sky glow on the south roofs:
  l.globalCompositeOperation = 'lighter';
}
function lamp(l, x, y, r, c, I) { l.globalCompositeOperation = 'lighter'; const g = l.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c[0] * 255 * I | 0},${c[1] * 255 * I | 0},${c[2] * 255 * I | 0},1)`); g.addColorStop(0.45, `rgba(${c[0] * 120 * I | 0},${c[1] * 120 * I | 0},${c[2] * 120 * I | 0},1)`); g.addColorStop(1, 'rgba(0,0,0,1)'); l.fillStyle = g; l.fillRect(x - r, y - r, r * 2, r * 2); }
function wire(o, x0, y0, x1, y1) { o.fillStyle = 'rgba(20,20,26,0.85)'; const n = Math.abs(x1 - x0); for (let i = 0; i <= n; i++) { const t = i / n, y = y0 + (y1 - y0) * t + 6 * 4 * t * (1 - t) * 0.6; o.fillRect(x0 + (x1 - x0) * t, y, 1, 1); if (i % 4 === 0 && rnd() < 0.6) { o.fillStyle = 'rgba(236,242,250,0.9)'; o.fillRect(x0 + (x1 - x0) * t, y - 1, 2, 1); o.fillStyle = 'rgba(20,20,26,0.85)'; } } }
function tree(b, o, t) {
  const r = mulberry(t.seed);
  b.fillStyle = 'rgb(60,46,38)'; b.fillRect(t.x - 3, t.y - 3, 6, 6);
  const br = (x0, y0, a, len, d) => { const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len, n = Math.ceil(len);
    for (let i = 0; i <= n; i++) { const xx = x0 + (x1 - x0) * i / n, yy = y0 + (y1 - y0) * i / n; o.fillStyle = 'rgba(12,14,24,0.18)'; o.fillRect(xx + 4, yy + 4, d > 1 ? 2 : 1, 1); o.fillStyle = d > 1 ? 'rgb(64,50,42)' : 'rgba(92,76,66,0.85)'; o.fillRect(xx, yy, d > 2 ? 2 : 1, d > 2 ? 2 : 1); }
    if (d > 0) for (let k = 0; k < 2 + (d > 2 ? 1 : 0); k++) br(x1, y1, a + (r() - 0.5) * 1.8, len * (0.55 + r() * 0.2), d - 1);
    else if (r() < 0.7) { o.fillStyle = 'rgb(236,242,250)'; o.fillRect(x1, y1, 2, 1); } };
  for (let k = 0; k < 5; k++) br(t.x, t.y, k * 1.257 + r() * 0.5, t.r * 0.42, 3);
}
function sign(b, e, x, y, text, bg) {
  b.font = '700 10px ' + MONO; const w = b.measureText(text).width + 10; b.fillStyle = rgb(bg.map((v) => v * 0.6)); b.fillRect(x - 1, y - 1, w + 2, 14); b.fillStyle = rgb(bg); b.fillRect(x, y, w, 12);
  e.font = '700 10px ' + MONO; e.fillStyle = 'rgb(255,246,214)'; e.textBaseline = 'top'; e.fillText(text, x + 5, y + 1); b.fillStyle = 'rgb(255,246,214)'; b.textBaseline = 'top'; b.fillText(text, x + 5, y + 1);
}
function snowline(ctx, x, y, w, t, r) { for (let i = 0; i < w; i++) { const h = t + (r() < 0.3 ? 1 : 0); ctx.fillStyle = r() < 0.85 ? 'rgb(240,245,252)' : 'rgb(208,220,240)'; ctx.fillRect(x + i, y - h + 1, 1, h); } ctx.fillStyle = 'rgb(150,162,186)'; ctx.fillRect(x, y + 1, w, 1); }
function icicles(ctx, x, y, w, r) { for (let i = x; i < x + w; i += 3) if (r() < 0.5) { const l = 2 + (r() * 5 | 0); ctx.fillStyle = 'rgb(214,230,248)'; ctx.fillRect(i, y, 1, l); } }
function roof(b, e, l, x, y, w, h, north, seed) {
  const r = mulberry(seed), id = b.createImageData(w, h), d = id.data;
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { const n = Math.sin(xx * 0.06 + yy * 0.02 + seed) * 0.5 + Math.sin(yy * 0.11 + xx * 0.013) * 0.5, k = 0.9 + n * 0.05 + (r() - 0.5) * 0.05, i = (yy * w + xx) * 4; d[i] = 214 * k; d[i + 1] = 224 * k; d[i + 2] = 240 * k; d[i + 3] = 255; }
  b.putImageData(id, x, y);
  const F = (a, c, ww, hh, col) => { b.fillStyle = col; b.fillRect(a, c, ww, hh); };
  F(x, y, 3, h, 'rgb(96,62,52)'); F(x + w - 3, y, 3, h, 'rgb(96,62,52)');
  const ey = north ? y + h - 3 : y; F(x, ey, w, 3, 'rgb(96,62,52)'); snowline(b, x, ey, w, 2, r);
  for (let k = 0; k < Math.max(2, w / 40 | 0); k++) {
    const vx = x + 8 + (r() * (w - 24) | 0), vy = y + 6 + (r() * Math.max(1, h - 24) | 0), kind = r() * 3 | 0;
    if (kind === 0) { F(vx + 2, vy + 2, 10, 10, 'rgba(20,24,40,0.3)'); F(vx, vy, 10, 10, 'rgb(140,70,52)'); F(vx + 2, vy + 2, 6, 6, 'rgb(24,20,22)'); snowline(b, vx, vy, 10, 2, r); }
    else if (kind === 1) { F(vx - 2, vy - 2, 10, 10, 'rgba(70,68,74,0.6)'); F(vx, vy, 6, 6, 'rgb(150,156,166)'); F(vx + 1, vy + 1, 4, 4, 'rgb(70,76,86)'); }
    else { F(vx, vy, 14, 10, 'rgb(200,206,214)'); F(vx + 2, vy + 2, 10, 6, 'rgb(70,90,120)'); }
  }
}
function facade(b, e, l, x, y, w, h, c, floors, shop, seed) {
  const r = mulberry(seed), F = (a, cc, ww, hh, col, ctx = b) => { ctx.fillStyle = typeof col === 'string' ? col : rgb(col); ctx.fillRect(a, cc, ww, hh); };
  for (let row = 0; row < h; row += 2) { const off = (row / 2 % 2) * 2; for (let bx = -off; bx < w; bx += 4) F(Math.max(x, x + bx), y + row, Math.min(4, x + w - Math.max(x, x + bx)), 2, c.map((v) => v * (0.86 + r() * 0.24))); }
  F(x - 1, y, w + 2, 7, c.map((v) => v * 0.55)); F(x - 1, y + 1, w + 2, 2, c.map((v) => Math.min(240, v * 1.4 + 20)));
  for (let i = x; i < x + w; i += 6) F(i, y + 4, 3, 3, c.map((v) => Math.min(240, v * 1.2 + 10)));
  snowline(b, x - 1, y, w + 2, 3, r); icicles(b, x, y + 7, w, r);
  F(x, y, 2, h, c.map((v) => v * 0.45)); F(x + w - 2, y, 2, h, c.map((v) => v * 0.45));
  const fh = (h - 8) / floors | 0, nw = Math.max(1, (w - 12) / 22 | 0);
  for (let f = 0; f < floors; f++) {
    const fy = y + 8 + f * fh, ground = f === floors - 1;
    if (ground && shop) {
      F(x + 3, fy + 1, w - 6, 13, [40, 40, 44]); F(x + 4, fy + 2, w - 8, 11, pick([[30, 90, 160], [170, 40, 36], [40, 110, 80], [120, 70, 30], [90, 60, 140]]));
      b.font = '700 9px ' + MONO; e.font = '700 9px ' + MONO; b.textBaseline = e.textBaseline = 'top'; b.textAlign = e.textAlign = 'center'; b.fillStyle = 'rgb(255,248,220)'; e.fillStyle = 'rgb(255,240,200)';
      b.fillText(shop, x + w / 2, fy + 3); e.fillText(shop, x + w / 2, fy + 3); b.textAlign = e.textAlign = 'left';
      for (let i = x + 3; i < x + w - 3; i += 6) { F(i, fy + 14, 3, 4, [200, 50, 44]); F(i + 3, fy + 14, 3, 4, [240, 236, 226]); }
      snowline(b, x + 3, fy + 14, w - 6, 2, r);
      const wy = fy + 19, wh = fh - 20; F(x + 5, wy, w - 10, wh, [244, 200, 124], e); F(x + 5, wy, w - 10, wh, [120, 100, 70]);
      for (let i = x + 8; i < x + w - 10; i += 7) F(i, wy + wh - (3 + r() * (wh - 4) | 0), 4, 3 + r() * (wh - 6) | 0, pick([[190, 130, 80], [150, 104, 70], [210, 90, 70], [110, 150, 120]]), e);
      F(x + w / 2 - 6, wy, 12, wh + 1, [70, 46, 34]); F(x + w / 2 - 6, wy, 12, wh + 1, [70, 46, 34], e);
      lamp(l, x + w / 2, Y.face + 14, 64, [1, 0.82, 0.55], 0.5);
      continue;
    }
    for (let i = 0; i < nw; i++) {
      const cw = (w - 12) / nw | 0, wx = x + 6 + i * cw + ((cw - 12) / 2 | 0);
      if (ground && i === (nw / 2 | 0)) { F(wx - 2, fy + 4, 16, fh - 3, [52, 34, 26]); F(wx, fy + 6, 12, fh - 5, [110, 64, 40]); F(wx + 2, fy + 8, 8, 6, [36, 52, 82]); F(wx - 3, y + h - 2, 18, 2, [240, 244, 250]); continue; }
      const wy = fy + 6, wh = fh - 14; F(wx - 2, wy - 2, 16, wh + 4, [222, 214, 196]);
      if (r() < 0.42) {
        const cc = pick([[255, 214, 120], [255, 196, 110], [190, 220, 255], [255, 180, 150]]); F(wx, wy, 12, wh, cc, e); F(wx, wy, 12, wh, cc);
        const k = r(); if (k < 0.45) { const cu = pick([[190, 60, 50], [220, 200, 150], [90, 120, 170], [150, 110, 160]]).map((v) => v * 0.8); F(wx, wy, 3, wh, cu, e); F(wx + 9, wy, 3, wh, cu, e); }
        else if (k < 0.6) { F(wx + 2, wy + wh - 4, 4, 4, [60, 120, 60], e); }
        else if (k < 0.68) { F(wx + 6, wy + wh - 5, 4, 3, [40, 36, 40], e); F(wx + 6, wy + wh - 6, 1, 1, [40, 36, 40], e); F(wx + 9, wy + wh - 6, 1, 1, [40, 36, 40], e); }
        F(wx + 6, wy, 1, wh, [150, 110, 60], e); F(wx, wy + (wh / 2 | 0), 12, 1, [170, 130, 80], e);
        if (ground) lamp(l, wx + 6, Y.face + 8, 24, [1, 0.8, 0.5], 0.22);
      } else { F(wx, wy, 12, wh, [36, 52, 82]); F(wx + 1, wy + 1, 3, 2, [80, 104, 140]); F(wx + 6, wy, 1, wh, [20, 28, 46]); F(wx, wy + (wh / 2 | 0), 12, 1, [20, 28, 46]); }
      snowline(b, wx - 2, wy + wh + 1, 16, 2, r);
    }
    if (!ground) {
      const by = fy + fh - 3; F(x + 4, by, w - 8, 3, [118, 122, 130]); snowline(b, x + 4, by, w - 8, 3, r);
      F(x + 4, by - 9, w - 8, 1, [22, 24, 30]); for (let i = x + 4; i < x + w - 4; i += 3) F(i, by - 9, 1, 9, [22, 24, 30]);
      if (r() < 0.25) { const cols = [[255, 70, 60], [90, 220, 120], [90, 150, 255], [255, 210, 70]]; for (let i = x + 6; i < x + w - 6; i += 6) { const t = ((i - x) % 18) / 18; F(i, by - 12 + (t * (1 - t) * 16 | 0), 1, 1, cols[(((i / 6) | 0) % 4 + 4) % 4], e); } }
      icicles(b, x + 4, by + 3, w - 8, r);
    }
  }
  if (!shop && r() < 0.85) {   // the outside staircase, wrought iron, snow on every step
    const sx = x + w - 14, sy = y + 8 + fh - 6;
    for (let i = 0; i < 13; i++) { const tx = sx + (10 * Math.sin(i / 13 * 2.4) | 0) - i, ty = sy + i * 3; F(tx, ty, 9, 3, [34, 34, 40]); F(tx + 1, ty, 7, 1, [238, 243, 250]); F(tx - 1, ty - 2, 1, 4, [16, 16, 20]); F(tx + 9, ty - 2, 1, 4, [16, 16, 20]); }
  }
}

// ── the pickup: 1965, two-tone, a gumball beacon on the cab, a straight blade ──
const TRK = { L: 84, W: 32 };
function truckSprite(col = [176, 40, 36], two = [232, 224, 196]) {
  const L = TRK.L, Wd = TRK.W, [c, x] = mk(L, Wd + 6), o = 3;
  const F = (a, b, w, h, cc) => { x.fillStyle = rgb(cc); x.fillRect(a, b, w, h); };
  const hi = col.map((v) => Math.min(255, v * 1.3)), dk = col.map((v) => v * 0.4);
  F(0, o, 77, Wd, dk); F(1, o + 1, 75, Wd - 2, col); F(2, o + 1, 73, 1, hi);
  // the box: planks, sandbags for traction, the shovel
  F(2, o + 3, 30, Wd - 6, [40, 34, 30]); F(4, o + 5, 26, Wd - 10, [104, 78, 52]); for (let i = 6; i < 30; i += 4) F(i, o + 5, 1, Wd - 10, [84, 62, 42]);
  F(6, o + 7, 9, 6, [150, 130, 90]); F(18, o + 14, 9, 6, [150, 130, 90]); F(8, o + 21, 16, 2, [170, 170, 180]); F(23, o + 20, 4, 4, [120, 90, 60]);
  F(0, o + 3, 2, 4, [200, 40, 40]); F(0, Wd - 4, 2, 4, [200, 40, 40]);
  // the cab, two-tone roof, rear window, windshield
  F(33, o + 2, 2, Wd - 4, [36, 52, 82]); F(35, o + 2, 15, Wd - 4, two); F(37, o + 4, 11, Wd - 8, two.map((v) => Math.min(255, v * 1.04)));
  F(50, o + 2, 6, Wd - 4, [36, 52, 82]); F(51, o + 3, 2, 4, [118, 156, 196]); F(54, o + 4, 1, Wd - 8, [20, 22, 28]);
  F(40, o + Wd / 2 - 2, 4, 4, [255, 150, 30]);
  F(48, 0, 3, 3, [30, 30, 36]); F(48, Wd + 3, 3, 3, [30, 30, 36]);
  // the long hood
  F(56, o + 2, 18, Wd - 4, col.map((v) => v * 0.94)); F(57, o + 5, 16, 1, hi); F(57, o + Wd - 6, 16, 1, hi); F(64, o + Wd / 2 - 1, 8, 2, [214, 218, 224]);
  F(74, o + 2, 3, Wd - 4, [214, 218, 224]); for (let i = o + 4; i < o + Wd - 4; i += 2) F(75, i, 2, 1, [110, 114, 122]);
  F(72, o + 2, 3, 4, [255, 246, 200]); F(72, o + Wd - 6, 3, 4, [255, 246, 200]);
  for (const wx of [8, 58]) { F(wx, o - 2, 11, 2, [16, 16, 20]); F(wx, o + Wd, 11, 2, [16, 16, 20]); }
  F(77, o + 8, 7, 2, [50, 54, 62]); F(77, o + Wd - 10, 7, 2, [50, 54, 62]); F(77, o + Wd / 2 - 1, 7, 2, [50, 54, 62]);
  return c;
}
function citySprite() {   // the city's plow truck: big, orange, a one-way blade and a wing
  const [c, x] = mk(120, 44), F = (a, b, w, h, cc) => { x.fillStyle = rgb(cc); x.fillRect(a, b, w, h); };
  F(0, 4, 70, 36, [40, 42, 50]); F(2, 6, 66, 32, [120, 124, 134]); F(4, 8, 62, 28, [150, 140, 124]); for (const i of [24, 46]) F(i, 6, 1, 32, [90, 94, 104]);
  F(72, 6, 26, 32, [236, 108, 26]); F(74, 8, 22, 28, [250, 128, 40]); F(84, 10, 8, 24, [36, 52, 82]); F(85, 11, 3, 6, [118, 156, 196]); F(78, 20, 4, 4, [255, 200, 40]);
  F(96, 10, 4, 4, [255, 246, 200]); F(96, 30, 4, 4, [255, 246, 200]);
  for (const wx of [8, 30, 78]) { F(wx, 1, 12, 3, [16, 16, 20]); F(wx, 40, 12, 3, [16, 16, 20]); }
  return c;
}
function milkSprite() {
  const [c, x] = mk(70, 30), F = (a, b, w, h, cc) => { x.fillStyle = rgb(cc); x.fillRect(a, b, w, h); };
  F(0, 1, 70, 28, [60, 60, 66]); F(1, 2, 68, 26, [238, 236, 226]); F(4, 12, 46, 6, [40, 110, 180]); F(56, 4, 8, 22, [36, 52, 82]); F(66, 4, 3, 4, [255, 246, 200]); F(66, 22, 3, 4, [255, 246, 200]);
  return c;
}
function chenSprite() {   // a sidewalk tractor on tracks, Bombardier-style
  const [c, x] = mk(40, 24), F = (a, b, w, h, cc) => { x.fillStyle = rgb(cc); x.fillRect(a, b, w, h); };
  F(0, 0, 30, 4, [20, 20, 24]); F(0, 20, 30, 4, [20, 20, 24]); F(2, 4, 26, 16, [214, 160, 30]); F(14, 6, 10, 12, [36, 52, 82]); F(15, 7, 3, 4, [118, 156, 196]);
  for (let i = 0; i < 30; i += 3) { F(i, 1, 1, 2, [60, 60, 66]); F(i, 21, 1, 2, [60, 60, 66]); }
  return c;
}
