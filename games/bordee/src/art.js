// ── THE STREET · layout and baked art ───────────────────────────────────
// Rue Masson, winter 1965: triplexes with outside staircases on the north side, roofs of the south side, wooden poles,
// mercury lamps, 1960s cars with fins, a service station. Baked once into world-sized canvases.
const Y = { face: 150, sw1: 150, p1: 174, r1: 206, r2: 322, p2: 354, sw2: 378, bot: 378 };   // north sidewalk 150–174, parking 174–206, road 206–322, parking 322–354, south sidewalk 354–378
const LANE_N = 236, LANE_S = 292;   // lane centres (westbound north, eastbound south)
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
const rgb = (c, k = 1) => `rgb(${clamp(Math.round(c[0] * k), 0, 255)},${clamp(Math.round(c[1] * k), 0, 255)},${clamp(Math.round(c[2] * k), 0, 255)})`;
const World = { gaps: [], buildings: [], botRoofs: [], cars: [], poles: [], trees: [], hydrants: [], cans: [], clients: [], station: null, shops: [] };

const BRICK = [[142, 62, 48], [120, 54, 44], [156, 84, 58], [98, 66, 60], [168, 120, 84], [110, 48, 40], [134, 96, 78], [150, 70, 52]];
const CARC = [[64, 168, 166], [222, 206, 168], [196, 110, 104], [138, 190, 150], [120, 36, 44], [30, 32, 36], [118, 160, 206], [190, 176, 140], [70, 90, 140], [210, 210, 204], [150, 60, 40]];
function makeCarRec(x, y, w, h, dir, vertical = false) {
  const c = carHue(pick(CARC)), roof = rnd() < 0.5 ? [232, 228, 214] : c.map((v) => v * 0.85);
  const r = { x, y, w, h, dir, vertical, col: c, roof, fall: 0, thrown: 0, compl: false, hit: false, id: World.cars.length, cells: 0, seed: ri(1, 1e6), tow: false };
  r.spr = carSprite(r); r.cap = capSprite(r, 0); r.mound = capSprite(r, 9); return r;
}
// a 1960s car seen from above: long hood, fins, chrome bumpers, two-tone roof
function carSprite(r) {
  return carNew(r);   // since 1.3: autos.js. What follows is the old drawing, kept for reference
  if (ageNow()) return carLater(r);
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
// the snow on a parked car, as a lit heap: a low hood, a high roof, round corners, a blue shaded rim so it reads against the
// street. pad 0 = what sits on the car; pad 9 = the whole thing gone under a mound, spilling past the bumpers
function capSprite(r, pad) {
  const w = r.w + pad * 2, h = r.h + pad * 2, [c, x] = mk(w, h), rr = mulberry(r.seed + pad), id = x.createImageData(w, h), d = id.data, H = new Float32Array(w * h), ph = [rr() * 6, rr() * 6, rr() * 6], along = r.vertical ? h : w, flip = r.dir < 0;
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
    const ang = Math.atan2(yy - h / 2, xx - w / 2), wob = (Math.sin(ang * 5 + ph[0]) + Math.sin(ang * 9 + ph[1]) * 0.6) * (pad ? 1.5 : 0.5), R = pad ? 15 : 8, qx = Math.abs(xx + 0.5 - w / 2) - (w / 2 - 2 - R), qy = Math.abs(yy + 0.5 - h / 2) - (h / 2 - 2 - R);
    const dist = R - Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) - Math.min(Math.max(qx, qy), 0) + wob; if (dist <= 0) continue;   // px inside a rounded box
    let t = (r.vertical ? yy : xx) / along; if (flip) t = 1 - t; const roof = clamp(Math.min((t - 0.22) / 0.1, (0.64 - t) / 0.1), 0, 1), dome = 1 - Math.pow(1 - clamp(dist / (pad ? 17 : 9), 0, 1), 2);
    H[yy * w + xx] = dome * (pad ? 11 + roof * 7 : 5 + roof * 4) + Math.sin(xx * 0.31 + ph[2]) * Math.sin(yy * 0.37 + ph[0]) * 0.6 + 0.01;
  }
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { const i = yy * w + xx, v = H[i]; if (!v) continue; const g = (a, b) => (a < 0 || b < 0 || a >= w || b >= h) ? 0 : H[b * w + a];
    const rim = v < (pad ? 5 : 2.2) ? 0.62 : 1, l = rim * clamp(0.97 + ((v - g(xx - 1, yy)) + (v - g(xx, yy - 1)) - (v - g(xx + 1, yy)) - (v - g(xx, yy + 1))) * 0.1, 0.42, 1.12), n = rr() * 6 - 3, o = i * 4; d[o] = 236 * l * (l < 0.9 ? 0.93 : 1) + n; d[o + 1] = 242 * l + n; d[o + 2] = Math.min(255, 254 * (l * 0.86 + 0.14)) + n; d[o + 3] = 255; }
  x.putImageData(id, 0, 0);
  if (!pad) { x.globalCompositeOperation = 'destination-out'; const rw = Math.round(along * 0.58), gw = (r.vertical ? r.w : r.h) - 12; x.globalAlpha = 0.75; if (r.vertical) x.fillRect(6, flip ? h - rw - 5 : rw, gw, 5); else x.fillRect(flip ? w - rw - 5 : rw, 6, 5, gw); }   // the windshield shows through
  else {   // a car is still in there: the windshield, the back window and a side of roof as soft hollows
    const L = along - pad * 2, W2 = (r.vertical ? r.w : r.h), at = (u, len, v0, v1) => { u = flip ? 1 - u - len : u; const a = pad + u * L, b = pad + v0 * W2, e = (v1 - v0) * W2; if (r.vertical) x.fillRect(b, a, e, len * L); else x.fillRect(a, b, len * L, e); };
    x.fillStyle = 'rgba(38,54,98,0.55)'; at(0.58, 0.07, 0.22, 0.78); x.fillStyle = 'rgba(38,54,98,0.4)'; at(0.22, 0.045, 0.26, 0.74); at(0.3, 0.26, 0.9, 0.98); x.fillStyle = 'rgba(255,255,255,0.35)'; at(0.3, 0.26, 0.2, 0.42); }
  return c;
}

// ── baking ─────────────────────────────────────────────────────────────
const Bake = {}, pick2 = (r, A) => A[Math.floor(r() * A.length)];
function bakeWorld() {
  Bake.wins = []; Bake.doors = []; Bake.shops = []; Bake.vents = []; Bake.stoops = []; Bake.lux = null;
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
  // the south row has its doors under the edge of the roof: a little canopy over each, a lamp, a step. People go in and out there
  for (const r of World.botRoofs) { const rr = mulberry(r.seed ^ 0x51ab), n = r.w > 150 ? 2 : 1; for (let k = 0; k < n; k++) { const sx = Math.round(r.x + r.w * (n === 1 ? 0.3 + rr() * 0.4 : k ? 0.72 : 0.26)), c = pick2(rr, [[96, 46, 40], [44, 70, 66], [60, 60, 72], [104, 84, 52]]);
      if (World.gaps.some((g) => g.side === 's' && sx > g.x - 14 && sx < g.x + 70)) continue; Bake.stoops.push(sx);
      F(sx - 9, Y.bot - 3, 20, 10, 'rgba(10,12,34,0.4)'); F(sx - 10, Y.bot - 6, 20, 10, c.map((v) => v * 0.7)); F(sx - 10, Y.bot - 6, 20, 2, [240, 244, 250]); for (let i = sx - 9; i < sx + 9; i += 4) F(i, Y.bot - 4, 2, 8, c); F(sx - 10, Y.bot + 3, 20, 1, c.map((v) => v * 0.5)); F(sx - 7, Y.bot - 9, 14, 3, [150, 150, 156]); F(sx - 7, Y.bot - 10, 14, 1, [240, 244, 250]);
      F(sx + 11, Y.bot - 5, 2, 2, [255, 226, 150]); F(sx + 11, Y.bot - 5, 2, 2, [255, 226, 150], e); lamp(l, sx + 4, Y.bot - 12, 40, [1, 0.8, 0.5], 0.4); } }
  for (const bd of World.buildings) { roof(b, e, l, bd.x, 0, bd.w, 38, true, bd.seed); facade(b, e, l, bd.x, 38, bd.w, Y.face - 38, bd.c, bd.floors, shopOf(bd.shop), bd.seed); for (let k = 0; k < 9; k++) F(bd.x - 1, Y.face + k, bd.w + 2, 1, `rgba(10,12,34,${0.34 * (1 - k / 9) ** 1.5})`, o); }   // where the wall meets the sidewalk
  // driveways: asphalt between the houses, a shed at the back
  for (const g of World.gaps) {
    const y0 = g.side === 'n' ? 30 : Y.bot, y1 = g.side === 'n' ? Y.face : WH - 24;
    noiseFill(g.x, y0, g.w, y1 - y0, [70, 68, 66], 0.18); F(g.x, y0, 2, y1 - y0, [40, 36, 34]); F(g.x + g.w - 2, y0, 2, y1 - y0, [40, 36, 34]);
    const sy = g.side === 'n' ? 0 : WH - 24; F(g.x - 2, sy, g.w + 4, 30, [92, 70, 54]); F(g.x, sy + 4, g.w, 22, [120, 90, 66]); for (let k = g.x + 2; k < g.x + g.w; k += 5) F(k, sy + 4, 1, 22, [96, 72, 52]);
    F(g.x - 2, g.side === 'n' ? 26 : WH - 26, g.w + 4, 3, [238, 243, 250]);
    if (g.client != null) { const px = g.side === 'n' ? g.x - 5 : g.x - 5, py = g.side === 'n' ? Y.face - 16 : Y.bot + 8; F(px, py, 4, 4, [255, 214, 120], e); lamp(l, px + 2, py + 2, 26, [1, 0.8, 0.45], 0.55); }
  }
  // cross streets, parks, empty lots
  for (const q of World.cross) { noiseFill(q.x, 0, q.w, WH, [58, 60, 66], 0.22); F(q.x, 0, 3, Y.p1, [150, 150, 152]); F(q.x + q.w - 3, 0, 3, Y.p1, [150, 150, 152]); F(q.x, Y.p2, 3, WH - Y.p2, [150, 150, 152]); F(q.x + q.w - 3, Y.p2, 3, WH - Y.p2, [150, 150, 152]); }
  for (const q of World.lots) { const n = q.side === 'n', y0 = n ? 30 : Y.bot, h = n ? Y.face - 30 : WH - 24 - Y.bot, pk = q.kind === 'parc'; noiseFill(q.x, y0, q.w, h, pk ? [74, 82, 66] : [66, 66, 70], 0.2); roof(b, e, l, q.x, n ? 0 : WH - 24, q.w, n ? 30 : 24, n, q.x); F(q.x, y0, 2, h, [96, 62, 52]); F(q.x + q.w - 2, y0, 2, h, [96, 62, 52]);
    if (pk) { lamp(l, q.x + q.w / 2, y0 + h / 2, 90, [1, 0.86, 0.6], 0.5); F(q.x + q.w / 2 - 2, y0 + h / 2 - 2, 4, 4, [255, 236, 180], e); for (const bx of [0.3, 0.7]) F(q.x + q.w * bx - 11, y0 + h / 2 + 8, 22, 6, [110, 76, 50]); } else for (let k = 12; k < q.w - 12; k += 38) F(q.x + k, n ? y0 + 6 : y0 + h - 92, 2, 86, [190, 190, 186]); }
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
    const ay = p.side === 'n' ? 1 : -1, hy = p.y + ay * 26; F(p.x - 1, Math.min(p.y, hy), 2, 26, [70, 72, 78], o); F(p.x - 4, hy - 2, 8, 4, [150, 154, 160], o); F(p.x - 3, hy - 1, 6, 2, LAMPS[ageNow()][2], e);
    if (!LUX.on) lamp(l, p.x, hy + ay * 12, 150, ...LAMPS[ageNow()]);   // mercury, sodium or LED. With the new light each lamp is added live, with its shadows (lux.js)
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
    if (kind < 2 && r() < 0.6) Bake.vents.push({ x: vx + (kind ? 3 : 5), y: vy + 3, k: kind === 0, h: r() });
  }
  roofLife(b, e, l, x, y, w, h, north, r);
}
// what the decades leave on a roof: antennas, then dishes, then panels; skylights with somebody still up; tracks in the snow
function roofLife(b, e, l, x, y, w, h, north, r) {
  const a = ageNow(), F = (p, q, ww, hh, col, c = b) => { c.fillStyle = col; c.fillRect(p | 0, q | 0, ww | 0, hh | 0); }, sh = 'rgba(40,52,96,0.3)', y0 = y + (north ? 4 : 10), hh = h - (north ? 12 : 40); if (hh < 14 || w < 40) return;
  // drifts against the parapets, a long blue shadow under the street-side wall
  if (!north) { F(x + 3, y + 3, w - 6, 5, 'rgba(60,76,130,0.28)'); F(x + 3, y + 8, w - 6, 3, 'rgba(60,76,130,0.12)'); } for (let i = 0; i < w / 26; i++) { const dx = x + 6 + r() * (w - 40), dy = y0 + r() * hh, dw = 14 + r() * 30; F(dx, dy, dw, 2, 'rgba(250,252,255,0.75)'); F(dx + 2, dy + 2, dw, 2, 'rgba(60,76,130,0.16)'); }
  const n = Math.max(1, Math.round(w / (north ? 90 : 46))), spot = () => [x + 10 + r() * (w - 44), y0 + r() * Math.max(1, hh - 24)];
  for (let i = 0; i < n; i++) { const [px, py] = spot(), u = r();
    if (u < (a < 2 ? 0.34 : a < 4 ? 0.2 : 0.05)) {   // a TV antenna and its shadow on the snow
      F(px + 5, py + 4, 26, 1, sh); for (const q of [0, 6, 12, 18]) F(px + 7 + q, py + 1, 1, 7, sh); F(px, py, 2, 2, 'rgb(40,42,50)'); F(px + 1, py - 1, 24, 1, 'rgb(170,176,186)'); for (const q of [0, 6, 12, 18]) F(px + 3 + q, py - 5 + q / 6, 1, 9 - q / 3, 'rgb(170,176,186)'); }
    else if (u < 0.5) {   // a skylight; some have a light on
      const on = r() < 0.55, c = r() < 0.5 ? [255, 214, 140] : [190, 214, 255]; F(px + 2, py + 2, 18, 13, sh); F(px, py, 18, 13, 'rgb(74,70,72)'); F(px + 2, py + 2, 14, 9, on ? 'rgb(70,60,40)' : 'rgb(40,52,76)'); F(px + 8, py + 2, 2, 9, 'rgb(74,70,72)'); if (on) { F(px + 2, py + 2, 6, 9, rgb(c), e); F(px + 10, py + 2, 6, 9, rgb(c), e); lamp(l, px + 9, py + 6, 44, c.map((v) => v / 255), 0.42); } else F(px + 3, py + 3, 3, 2, 'rgb(96,120,160)'); snowline(b, px, py, 18, 2, r); }
    else if (u < 0.62 && a >= 2) { F(px + 3, py + 3, 20, 14, sh); F(px, py, 20, 14, 'rgb(176,180,186)'); F(px + 1, py + 1, 18, 2, 'rgb(236,240,248)'); b.fillStyle = 'rgb(60,64,74)'; b.beginPath(); b.arc(px + 10, py + 8, 5, 0, TAU); b.fill(); F(px + 9, py + 4, 2, 9, 'rgb(130,136,146)'); F(px + 6, py + 7, 9, 2, 'rgb(130,136,146)'); Bake.vents.push({ x: px + 10, y: py + 6, k: false, h: r() }); }   // an air conditioner that someone forgot to cover
    else if (u < 0.74 && a >= 3) { F(px + 4, py + 5, 14, 5, sh); b.fillStyle = 'rgb(200,204,212)'; b.beginPath(); b.ellipse(px + 7, py + 4, 7, 5, 0.4, 0, TAU); b.fill(); b.fillStyle = 'rgb(150,156,168)'; b.beginPath(); b.ellipse(px + 8, py + 5, 4, 3, 0.4, 0, TAU); b.fill(); F(px + 7, py + 3, 6, 1, 'rgb(60,62,70)'); F(px + 12, py + 2, 2, 2, 'rgb(60,62,70)'); }   // the dish
    else if (u < 0.9 && a >= 5 && w > 90) { const cols = 3 + (r() * 3 | 0); F(px + 3, py + 3, cols * 13, 22, sh); for (let i2 = 0; i2 < cols; i2++) for (let j = 0; j < 2; j++) { F(px + i2 * 13, py + j * 11, 12, 10, 'rgb(28,44,84)'); F(px + i2 * 13 + 1, py + j * 11 + 1, 10, 1, 'rgb(70,100,160)'); F(px + i2 * 13 + 6, py + j * 11, 1, 10, 'rgb(50,70,120)'); if (r() < 0.45) F(px + i2 * 13, py + j * 11 + 5 + r() * 3, 12, 5, 'rgb(232,238,248)'); } }   // solar panels, half under the snow
    else if (u < 0.82 && a < 2) { F(px + 2, py + 2, 16, 12, sh); F(px, py, 16, 12, 'rgb(120,92,62)'); for (let q = 2; q < 15; q += 3) F(px + q, py + 2, 1, 8, 'rgb(60,46,34)'); F(px, py, 16, 2, 'rgb(236,240,248)'); }   // the pigeon coop
    else if (!north) { let fx = px, fy = py; const d = r() * TAU; for (let q = 0; q < 12 + r() * 14; q++) { F(fx, fy, 2, 3, 'rgba(70,86,140,0.4)'); fx += Math.cos(d) * 6 + (q % 2 ? 2 : -2) * Math.sin(d); fy += Math.sin(d) * 6 - (q % 2 ? 2 : -2) * Math.cos(d); if (fx < x + 6 || fx > x + w - 8 || fy < y0 || fy > y0 + hh) break; } }   // somebody went up: tracks
  }
  // the lights someone strung on a terrasse, from the nineties on
  if (!north && a >= 3 && w > 110 && r() < 0.4) { const tx = x + 12 + r() * (w - 100), ty = y0 + 8 + r() * Math.max(1, hh - 60), C = ['rgb(255,214,140)', 'rgb(255,120,110)', 'rgb(140,220,255)', 'rgb(160,255,170)']; F(tx, ty, 70, 40, 'rgba(120,92,62,0.55)'); for (let q = 2; q < 70; q += 6) F(tx + q, ty, 1, 40, 'rgba(60,46,34,0.4)'); F(tx, ty, 70, 3, 'rgb(236,240,248)'); for (let q = 0; q < 9; q++) { const lx1 = tx + 3 + q * 8, ly = ty - 2 + Math.sin(q / 8 * Math.PI) * 5; F(lx1, ly, 2, 2, C[q % 4], e); } lamp(l, tx + 35, ty + 10, 60, [1, 0.8, 0.55], 0.4); F(tx + 44, ty + 16, 12, 12, 'rgb(90,70,50)'); F(tx + 20, ty + 22, 8, 8, 'rgb(236,240,248)'); }
}
// a store's sign: a dark frame, enamel that catches the light at the top, lit letters. Painted once with the facade and once
// more in one piece after the street is bent (the bend was cutting the letters)
function shopSign(b, e, x, y, w, sc, name) {
  b.fillStyle = 'rgb(22,22,26)'; b.fillRect(x + 3, y - 1, w - 6, 15); e.clearRect(x + 3, y - 1, w - 6, 15); const g = b.createLinearGradient(0, y + 1, 0, y + 12); g.addColorStop(0, rgb(sc.map((v) => Math.min(255, v * 1.4 + 14)))); g.addColorStop(0.5, rgb(sc)); g.addColorStop(1, rgb(sc.map((v) => v * 0.58))); b.fillStyle = g; b.fillRect(x + 4, y + 1, w - 8, 11); b.fillStyle = 'rgba(255,255,255,0.35)'; b.fillRect(x + 4, y + 1, w - 8, 1);
  for (const c of [b, e]) { c.font = '700 9px ' + MONO; c.textBaseline = 'top'; c.textAlign = 'center'; c.fillStyle = c === b ? 'rgb(255,248,220)' : 'rgb(255,240,200)'; c.fillText(name, x + w / 2, y + 2); c.textAlign = 'left'; }
}
function facade(b, e, l, x, y, w, h, c, floors, shop, seed) {
  const r = mulberry(seed), F = (a, cc, ww, hh, col, ctx = b) => { ctx.fillStyle = typeof col === 'string' ? col : rgb(col); ctx.fillRect(a, cc, ww, hh); };
  for (let row = 0; row < h; row += 2) { const off = (row / 2 % 2) * 2; for (let bx = -off; bx < w; bx += 4) F(Math.max(x, x + bx), y + row, Math.min(4, x + w - Math.max(x, x + bx)), 2, c.map((v) => v * (0.86 + r() * 0.24))); }
  // r2: everything added since 1.2 draws from its own dice, so the windows that are lit stay the same ones
  const r2 = mulberry(seed ^ 0x9e37), stone = r2() < 0.24, trimC = stone ? [196, 198, 204] : pick2(r2, [[222, 214, 196], [206, 190, 160], [190, 196, 204], [226, 222, 214]]), dark = (k) => `rgba(14,10,18,${k})`;
  if (stone) { c = pick2(r2, [[134, 136, 144], [146, 142, 134], [120, 126, 136]]); for (let row = 0; row < h; row += 5) { const off = (row / 5 % 2) * 6; for (let bx = -off; bx < w; bx += 12) { const x0 = Math.max(x, x + bx), ww = Math.min(12, x + w - x0); if (ww <= 0) continue; const k = 0.88 + r2() * 0.22; F(x0, y + row, ww, 5, c.map((v) => v * k)); F(x0, y + row, ww, 1, c.map((v) => Math.min(255, v * k * 1.16))); F(x0, y + row + 4, ww, 1, c.map((v) => v * k * 0.66)); F(x0 + ww - 1, y + row, 1, 5, c.map((v) => v * k * 0.7)); } } }
  else { for (let i = 0; i < w * h / 260; i++) { const k = r2() < 0.5; F(x + 2 + r2() * (w - 8), y + 10 + r2() * (h - 14), 4, 2, c.map((v) => v * (k ? 0.62 : 1.28))); } for (let f = 1; f < floors; f++) { const yy = y + 8 + f * ((h - 8) / floors | 0) - 1; F(x + 2, yy, w - 4, 2, c.map((v) => v * 0.7)); F(x + 2, yy - 1, w - 4, 1, c.map((v) => Math.min(250, v * 1.25))); } }   // odd bricks, a soldier course at every floor
  for (let k = 0; k < 6; k++) F(x, y + 8 + k * 2, w, 2, dark(0.26 - k * 0.04));   // the cornice's shadow on the wall
  const co = stone ? [92, 96, 106] : pick2(r2, [c.map((v) => v * 0.55), [62, 84, 74], [84, 60, 46], [70, 74, 90], [96, 88, 70]]), coL = co.map((v) => Math.min(245, v * 1.5 + 24));
  F(x - 2, y - 1, w + 4, 9, co.map((v) => v * 0.6)); F(x - 2, y, w + 4, 3, coL); F(x - 1, y + 3, w + 2, 1, co); for (let i = x; i < x + w; i += 6) { F(i, y + 4, 3, 4, coL.map((v) => v * 0.86)); F(i + 2, y + 4, 1, 4, co.map((v) => v * 0.7)); }
  { const ped = r2(); if (ped < 0.3 && w > 70) { const cx = x + w / 2 | 0; for (let k = 0; k < 7; k++) { F(cx - 18 + k * 2, y - 2 - k, 36 - k * 4, 1, k ? co : coL); } F(cx - 3, y - 6, 6, 4, coL); F(cx - 14, y - 3, 28, 1, 'rgb(240,245,252)'); } else if (ped < 0.5 && w > 60) { const cx = x + w / 2 | 0; F(cx - 16, y - 5, 32, 5, co); F(cx - 16, y - 6, 32, 2, coL); F(cx - 10, y - 9, 20, 4, co); F(cx - 10, y - 10, 20, 2, 'rgb(240,245,252)'); for (const q of [-15, 12]) F(cx + q, y - 8, 3, 3, coL); } }
  snowline(b, x - 1, y, w + 2, 3, r); icicles(b, x, y + 7, w, r);
  // the stone at the foot of the wall, a cellar window, the gutter and its ice
  { F(x + 2, y + h - 5, w - 4, 5, [112, 112, 118]); F(x + 2, y + h - 5, w - 4, 1, [150, 150, 156]); for (let i = x + 10; i < x + w - 20; i += 30 + (r2() * 20 | 0)) { if (shop) break; F(i, y + h - 4, 9, 3, [24, 28, 40]); if (r2() < 0.3) F(i + 1, y + h - 4, 7, 3, [255, 200, 110], e); } const gx = x + 3; F(gx, y + 8, 2, h - 10, [70, 74, 84]); F(gx, y + 8, 1, h - 10, [120, 124, 134]); F(gx - 1, y + h - 8, 5, 6, [214, 230, 248]); F(gx, y + h - 12, 2, 5, [214, 230, 248]); }
  F(x, y, 2, h, c.map((v) => v * 0.45)); F(x + w - 2, y, 2, h, c.map((v) => v * 0.45));
  const fh = (h - 8) / floors | 0, nw = Math.max(1, (w - 12) / 22 | 0);
  for (let f = 0; f < floors; f++) {
    const fy = y + 8 + f * fh, ground = f === floors - 1;
    if (ground && shop) {   // a store: an enamel sign, a striped awning with a scalloped hem, glass you can see into, a door
      const sc = pick([[30, 90, 160], [170, 40, 36], [40, 110, 80], [120, 70, 30], [90, 60, 140]]), wy = fy + 19, wh = fh - 20, dw = 14, dx = x + (w / 2 | 0) - 7, E2 = (a, cc, ww, hh, col) => { F(a, cc, ww, hh, col); F(a, cc, ww, hh, col, e); };
      Bake.shops.push({ name: shop, x, y: wy, w, h: wh, sy: fy + 1, sc }); F(x + 2, fy, w - 4, fh, [58, 44, 40]);
      for (const [a, ww] of [[x + 5, dx - x - 8], [dx + dw + 3, x + w - 5 - (dx + dw + 3)]]) { if (ww < 8) continue; const gi = b.createLinearGradient(0, wy, 0, wy + wh); gi.addColorStop(0, 'rgb(255,217,138)'); gi.addColorStop(1, 'rgb(232,168,80)'); for (const k of [b, e]) { k.fillStyle = gi; k.fillRect(a, wy, ww, wh); }
        E2(a, wy + wh - 4, ww, 1, 'rgb(138,90,48)'); for (let i = a + 2; i < a + ww - 4; i += 4 + (r2() * 3 | 0)) { const hh = 2 + (r2() * (wh - 8) | 0), col = rgb(pick2(r2, [[190, 70, 50], [70, 120, 150], [220, 200, 120], [90, 140, 90], [150, 90, 140], [236, 236, 226]])); E2(i, wy + wh - 4 - hh, 3, hh, col); F(i, wy + wh - 4 - hh, 1, hh, 'rgba(255,255,255,0.3)'); }
        if (ww > 34 && r2() < 0.7) { const px = a + (ww * (0.3 + r2() * 0.4) | 0); E2(px, wy + 3, 4, 4, 'rgb(90,58,42)'); E2(px - 1, wy + 7, 6, wh - 11, rgb(pick2(r2, [[58, 74, 106], [120, 50, 60], [70, 100, 70]]))); }   // somebody inside
        E2(a, wy, ww, 3, 'rgba(60,30,20,0.45)'); E2(a + (ww / 2 | 0), wy, 1, wh, 'rgb(58,42,32)'); F(a - 1, wy - 1, ww + 2, 1, [26, 20, 16]); F(a - 1, wy + wh, ww + 2, 1, [200, 204, 212]);
        b.fillStyle = 'rgba(220,236,255,0.2)'; b.beginPath(); b.moveTo(a + 3, wy); b.lineTo(a + 10, wy); b.lineTo(a + 3, wy + wh); b.lineTo(a, wy + wh); b.lineTo(a, wy + 7); b.fill(); }
      F(dx - 1, wy - 1, dw + 2, wh + 2, [42, 28, 22]); F(dx, wy, dw, wh + 1, [122, 74, 44]); F(dx, wy, 2, wh + 1, [154, 98, 56]); E2(dx + 3, wy + 2, dw - 6, wh - 5, 'rgb(255,207,128)'); F(dx + 3, wy + 2, 2, wh - 5, 'rgba(220,236,255,0.3)'); E2(dx + 4, wy + 3, dw - 8, 3, 'rgb(192,36,30)'); E2(dx + 5, wy + 4, dw - 10, 1, 'rgb(255,255,255)'); F(dx + dw - 4, wy + (wh / 2 | 0) + 2, 2, 2, [232, 200, 104]); F(dx - 3, y + h - 2, dw + 6, 2, [240, 244, 250]);
      for (let i = x + 3, k = 0; i < x + w - 3; i += 6, k++) { const col = k % 2 ? [236, 230, 216] : [196, 48, 44], ww = Math.min(6, x + w - 3 - i); F(i, fy + 14, ww, 2, col.map((v) => Math.min(255, v * 1.08))); F(i, fy + 16, ww, 2, col.map((v) => v * 0.88)); F(i, fy + 18, ww, 1, col.map((v) => v * 0.7)); b.fillStyle = rgb(col.map((v) => v * 0.7)); b.beginPath(); b.arc(i + 3, fy + 19, 3, 0, Math.PI); b.fill(); }
      snowline(b, x + 3, fy + 14, w - 6, 2, r); shopSign(b, e, x, fy + 1, w, sc, shop); for (const q of [0.3, 0.7]) { const lx1 = x + (w * q | 0); F(lx1, fy - 2, 2, 3, [22, 22, 26]); F(lx1, fy, 2, 1, [255, 233, 168]); F(lx1, fy, 2, 1, [255, 233, 168], e); }
      lamp(l, x + w / 2, Y.face + 14, 64, [1, 0.82, 0.55], 0.5);
      continue;
    }
    for (let i = 0; i < nw; i++) {
      const cw = (w - 12) / nw | 0, wx = x + 6 + i * cw + ((cw - 12) / 2 | 0);
      if (ground && i === (nw / 2 | 0)) { Bake.doors.push(wx + 6); { const dc = pick2(r2, [[168, 44, 40], [30, 106, 116], [206, 152, 40], [44, 104, 68], [52, 80, 148], [110, 64, 40], [38, 40, 48]]), on = r2() < 0.7; F(wx - 3, fy + 1, 18, fh, trimC.map((v) => v * 0.8)); F(wx - 2, fy + 2, 16, fh - 1, [40, 28, 24]); F(wx, fy + 10, 12, fh - 9, dc); F(wx, fy + 10, 12, 1, dc.map((v) => Math.min(255, v * 1.35))); F(wx + 1, fy + 12, 4, 7, dc.map((v) => v * 0.78)); F(wx + 7, fy + 12, 4, 7, dc.map((v) => v * 0.78)); F(wx + 1, fy + 21, 10, fh - 23, dc.map((v) => v * 0.84)); F(wx + 9, fy + 19, 2, 2, [226, 196, 110]);
        F(wx, fy + 3, 12, 6, on ? [255, 214, 130] : [36, 52, 82]); if (on) F(wx, fy + 3, 12, 6, [255, 214, 130], e); F(wx + 5, fy + 3, 2, 6, [40, 28, 24]); F(wx + 15, fy + 6, 3, 4, [40, 40, 46]); F(wx + 15, fy + 7, 3, 2, [255, 226, 150], e); lamp(l, wx + 16, fy + 12, 30, [1, 0.82, 0.5], 0.34); F(wx - 5, y + h - 4, 22, 2, [150, 150, 154]); F(wx - 4, y + h - 2, 20, 2, [240, 244, 250]); F(wx - 5, y + h - 5, 22, 1, [240, 244, 250]); } continue; }
      const wy = fy + 6, wh = fh - 14; F(wx - 4, wy - 5, 20, 3, trimC); F(wx - 4, wy - 5, 20, 1, trimC.map((v) => Math.min(255, v * 1.12))); F(wx + 4, wy - 6, 4, 2, trimC); F(wx - 3, wy - 2, 18, 1, dark(0.4)); F(wx - 2, wy - 2, 16, wh + 4, trimC); F(wx - 4, wy + wh + 2, 20, 2, trimC.map((v) => v * 0.82)); F(wx - 3, wy + wh + 4, 18, 2, dark(0.3)); if (!stone && r2() < 0.3) for (let k = 0; k < 3; k++) F(wx - 1 + k * 6, wy + wh + 6, 1, 3 + r2() * 7, dark(0.16));
      const lit = r() < 0.42; Bake.wins.push({ x: wx, y: wy, h: wh, lit });
      if (lit) {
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
      F(x + 4, by - 10, w - 8, 1, [86, 90, 100]); for (const q of [x + 4, x + w - 6, x + (w / 2 | 0)]) F(q, by - 11, 2, 11, [30, 32, 40]); for (let i = x + 7; i < x + w - 7; i += 6) F(i, by - 5, 2, 1, [70, 74, 84]); for (let k = 0; k < 4; k++) F(x + 6, by + 3 + k, w - 12, 1, dark(0.3 - k * 0.07));
      { const u = r2(), bx = x + 10 + r2() * (w - 34); if (u < 0.2) { F(bx, by - 8, 7, 8, [110, 80, 50]); F(bx, by - 13, 2, 6, [110, 80, 50]); F(bx, by - 9, 8, 2, [240, 244, 250]); } else if (u < 0.36) { F(bx, by - 7, 12, 1, [40, 40, 46]); for (const q of [0, 9]) { b.strokeStyle = 'rgb(40,40,46)'; b.lineWidth = 1; b.beginPath(); b.arc(bx + 2 + q, by - 3, 3, 0, TAU); b.stroke(); } F(bx + 3, by - 9, 2, 3, [200, 60, 50]); } else if (u < 0.5) { F(bx, by - 9, 10, 6, [40, 40, 46]); F(bx + 1, by - 3, 1, 3, [40, 40, 46]); F(bx + 8, by - 3, 1, 3, [40, 40, 46]); F(bx, by - 10, 10, 2, [240, 244, 250]); } else if (u < 0.62) { for (let k = 0; k < 6; k++) F(bx + 5 - k, by - 14 + k * 2, 2 + k * 2, 2, [38, 84, 54]); F(bx + 4, by - 15, 3, 2, [240, 244, 250]); F(bx + 2, by - 8, 2, 1, [255, 90, 80], e); F(bx + 8, by - 5, 2, 1, [255, 214, 90], e); } else if (u < 0.72) { F(bx, by - 12, 1, 12, [150, 120, 80]); F(bx - 2, by - 14, 5, 4, [170, 174, 184]); } }
    }
  }
  if (!shop && r() < 0.85) {   // the outside staircase, wrought iron, snow on every step
    const sx = x + w - 14, sy = y + 8 + fh - 6;
    for (let i = 0; i < 13; i++) { const tx = sx + (10 * Math.sin(i / 13 * 2.4) | 0) - i, ty = sy + i * 3; F(tx + 2, ty + 2, 9, 3, dark(0.3)); F(tx, ty, 9, 3, [34, 34, 40]); F(tx + 1, ty, 7, 1, [238, 243, 250]); F(tx - 1, ty - 5, 1, 7, [16, 16, 20]); F(tx + 9, ty - 5, 1, 7, [16, 16, 20]); F(tx - 2, ty - 6, 3, 1, [96, 100, 112]); F(tx + 8, ty - 6, 3, 1, [96, 100, 112]); }
  }
}

// ── the pickup: 1965, two-tone, a gumball beacon on the cab, a straight blade ──
const TRK = { L: 84, W: 32 }, TRM = { L: 84, W: 32 };   // yours tonight; and the middle size, for everybody else's
function truckSprite(col = [176, 40, 36], two = [232, 224, 196]) {
  const L = 84, Wd = 32, [c, x] = mk(L, Wd + 6), o = 3;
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
  F(0, 1, 70, 28, [60, 60, 66]); F(1, 2, 68, 26, DAWNER[ageNow()][1]); F(4, 12, 46, 6, DAWNER[ageNow()][2]); F(56, 4, 8, 22, [36, 52, 82]); F(66, 4, 3, 4, [255, 246, 200]); F(66, 22, 3, 4, [255, 246, 200]);
  return c;
}
function chenSprite() {   // a sidewalk tractor on tracks, Bombardier-style
  const [c, x] = mk(40, 24), F = (a, b, w, h, cc) => { x.fillStyle = rgb(cc); x.fillRect(a, b, w, h); };
  F(0, 0, 30, 4, [20, 20, 24]); F(0, 20, 30, 4, [20, 20, 24]); F(2, 4, 26, 16, [214, 160, 30]); F(14, 6, 10, 12, [36, 52, 82]); F(15, 7, 3, 4, [118, 156, 196]);
  for (let i = 0; i < 30; i += 3) { F(i, 1, 1, 2, [60, 60, 66]); F(i, 21, 1, 2, [60, 60, 66]); }
  return c;
}
