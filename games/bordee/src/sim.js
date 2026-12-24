// ── SNOW · a depth grid the blade really moves ──────────────────────────
// D: depth in cm per 12.5 cm cell. M: what stands on the cell (0 ground, 1 building, 2 car, 3 small solid, 9 off-map).
// The blade collects what it covers. sin(angle) decides how much slides off its trailing end, speed² decides how far it flies.
// Not enough angle and it piles in front; past capacity it spills around the ends. A slope steeper than the snow's angle of
// repose slumps; what lands or slumps on a parked car stays on the car, and its owner complains.
const CELLM3 = (CS / PXM) * (CS / PXM) / 100;   // m³ per cm·cell
const REPOSE = 11;                               // cm of height difference one cell can hold
const Snow = { D: new Float32Array(GW * GH), M: new Uint8Array(GW * GH), CID: new Int16Array(GW * GH), DIRT: new Uint8Array(GW * GH), TR: new Uint8Array(GW * GH), stamp: new Uint32Array(GW * GH), frame: 1, noise: new Uint8Array(GW * GH) };
function initSnow(start) {
  const S = Snow; S.D.fill(0); S.M.fill(0); S.CID.fill(-1); S.DIRT.fill(0); S.TR.fill(0);
  const r = mulberry(77); for (let i = 0; i < S.noise.length; i++) S.noise[i] = r() * 255;
  const solid = (x, y, w, h, v, id = -1) => { const x0 = clamp(Math.floor(x / CS), 0, GW), x1 = clamp(Math.ceil((x + w) / CS), 0, GW), y0 = clamp(Math.floor(y / CS), 0, GH), y1 = clamp(Math.ceil((y + h) / CS), 0, GH); for (let cy = y0; cy < y1; cy++) for (let cx = x0; cx < x1; cx++) { const i = cy * GW + cx; S.M[i] = v; S.CID[i] = id; } };
  // the ground, column by column: every column is slid by the bend, so work in straight-street y
  const S0 = World.station, nOpen = new Float32Array(GW).fill(1e9), sOpen = new Float32Array(GW).fill(-1e9), cross = new Uint8Array(GW);   // how far back each side is open
  const cut = (x, w, n, v) => { for (let cx = Math.floor(x / CS); cx < Math.ceil((x + w) / CS); cx++) if (cx >= 0 && cx < GW) (n ? nOpen : sOpen)[cx] = v; };
  for (const g of [...World.gaps, ...World.lots]) cut(g.x, g.w, g.side === 'n', g.side === 'n' ? 30 : WH - 24);
  cut(S0.x, S0.w, true, 72); for (const q of World.cross) { cut(q.x, q.w, true, -1e9); cut(q.x, q.w, false, 1e9); for (let cx = q.x / CS | 0; cx < (q.x + q.w) / CS; cx++) cross[cx] = 1; }
  for (let cx = 0; cx < GW; cx++) { const o = yo(cx * CS); for (let cy = 0; cy < GH; cy++) { const wy = cy * CS, y = wy - o; if ((y < Y.face && y < nOpen[cx]) || (y >= Y.bot && y >= sOpen[cx]) || (cross[cx] && (wy < 14 || wy >= WH - 18))) S.M[cy * GW + cx] = 1; } }
  solid(S0.x + 60, 98 + yo(S0.x + 100), 80, 16, 3);
  for (const p of World.poles) solid(p.x - 3, p.y - 3, 6, 6, 3);
  for (const h of World.hydrants) solid(h.x - 3, h.y - 3, 7, 7, 3);
  for (const t of World.trees) solid(t.x - 3, t.y - 3, 6, 6, 3);
  coneySolid(solid); for (const c of World.cars) { solid(c.x + 1, c.y + 1, c.w - 2, c.h - 2, 2, c.id); c.cells = 0; c.fall = start; c.thrown = 0; c.mine = 0; c.compl = false; c.hit = false; }
  for (let i = 0; i < S.D.length; i++) if (S.M[i] === 2) World.cars[S.CID[i]].cells++;
  for (let cy = 0; cy < GH; cy++) for (let cx = 0; cx < GW; cx++) { const i = cy * GW + cx; if (S.M[i]) continue; const x = cx * CS, y = cy * CS - yo(x);
    let d = start * (0.92 + 0.16 * (S.noise[i] / 255));
    if (y < Y.face + 10 || y > Y.bot - 10) d *= 1.12;   // a little drift against the walls
    S.D[i] = d; }
  // client measuring areas: the driveway itself, then its mouth across the sidewalk and the parking lane
  for (const c of World.clients) {
    const g = c.gap; c.cells = []; c.mouthCells = [];
    const [y0, y1, m0, m1] = g.side === 'n' ? [30, Y.face, Y.face, Y.r1] : [Y.bot, WH - 24, Y.p2, Y.bot];
    const car = c.car && World.cars.find((k) => k.vertical && (k.y < 260) === (g.side === 'n') && k.x >= g.x && k.x < g.x + g.w);
    for (let cx = (g.x + 2) / CS | 0; cx < (g.x + g.w - 2) / CS; cx++) { const o = yo(cx * CS), a = car && g.side === 'n' ? car.y + car.h + 4 : y0 + o, b = car && g.side === 's' ? car.y - 4 : y1 + o; for (let cy = Math.max(1, a / CS | 0); cy < Math.min(GH - 1, b / CS); cy++) { const i = cy * GW + cx; if (!S.M[i]) c.cells.push(i); } }
    for (let cx = (g.x + 2) / CS | 0; cx < (g.x + g.w - 2) / CS; cx++) for (let cy = (m0 + yo(cx * CS)) / CS | 0; cy < (m1 + yo(cx * CS)) / CS; cy++) { const i = cy * GW + cx; if (!S.M[i]) c.mouthCells.push(i); }
    c.state = 'todo'; c.m = 1; c.pickN = 0; c.everDone = false; c.compl = false; c.paid = false;
  }
}
function fall(cm) { const S = Snow, D = S.D, M = S.M, TR = S.TR, k = cm * 150; for (let i = 0; i < D.length; i++) if (!M[i]) { D[i] += cm; if (TR[i]) TR[i] = Math.max(0, TR[i] - k); } for (const c of World.cars) c.fall += cm; }   // fresh snow fills the tire tracks: about 1,7 cm hides one
const cellAt = (x, y) => { const cx = x / CS | 0, cy = y / CS | 0; return (cx < 0 || cy < 0 || cx >= GW || cy >= GH) ? -1 : cy * GW + cx; };
// put m³ of snow around (x,y) px as a soft heap; what lands on a car is counted on the car
function deposit(x, y, m3, sigma, who) {
  if (m3 <= 0) return; const S = Snow, r = Math.max(1, Math.ceil(sigma * 2.2 / CS)), cx0 = x / CS | 0, cy0 = y / CS | 0, s2 = (sigma / CS) ** 2 * 2;
  let tot = 0; const W = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const cx = cx0 + dx, cy = cy0 + dy; if (cx < 0 || cy < 0 || cx >= GW || cy >= GH) continue; const i = cy * GW + cx, m = S.M[i]; if (m !== 0 && m !== 2) continue; const w = Math.exp(-(dx * dx + dy * dy) / s2); W.push(i, w); tot += w; }
  if (!tot) return; const cmc = m3 / CELLM3;
  for (let k = 0; k < W.length; k += 2) { const i = W[k], a = cmc * W[k + 1] / tot; if (S.M[i] === 0) S.D[i] += a; else { const car = World.cars[S.CID[i]]; car.thrown += a / Math.max(1, car.cells); if (who === 'p') { car.mine = (car.mine || 0) + a / Math.max(1, car.cells); carCheck(car); } } }
}
function carCheck(car) {
  if (!car.compl && (car.mine || 0) > 7) { car.compl = true; G.st.carsBuried++; complain('car', car.x + car.w / 2, car.y + car.h / 2); }
}
// slump anything steeper than the angle of repose, in a window around the action
function relax(x0, x1) {
  const S = Snow, D = S.D, M = S.M; const c0 = clamp(x0 / CS | 0, 1, GW - 2), c1 = clamp(x1 / CS | 0, 1, GW - 2);
  for (let cy = 1; cy < GH - 1; cy++) { const row = cy * GW;
    for (let cx = c0; cx < c1; cx++) { const i = row + cx; if (M[i]) continue; const d = D[i]; if (d < REPOSE) continue;
      if (d - REPOSE < 1e-9) continue; let j = i + 1;
      for (let q = 0; q < 4; q++, j = q === 1 ? i + GW : q === 2 ? i - 1 : i - GW) {   // no array here: this runs a few million times a second
        const m = M[j];
        if (m === 0) { const diff = D[i] - D[j]; if (diff > REPOSE) { const mv = (diff - REPOSE) * 0.25; D[i] -= mv; D[j] += mv; } }
        else if (m === 2 && D[i] > REPOSE * 2.2) { const car = World.cars[S.CID[j]], mv = (D[i] - REPOSE * 2.2) * 0.12; D[i] -= mv; car.thrown += mv / Math.max(1, car.cells); }   // slumping is nobody's fault: only what you throw counts
      } } }
}

// ── the blade ──────────────────────────────────────────────────────────
// A blade is a segment (left end → right end). It sweeps the band between where it was and where it is now.
function sweep(prev, cur, residue, mark) {
  const S = Snow; S.frame++; const f = S.frame; let got = 0, scraped = 0;
  const steps = Math.max(1, Math.ceil(Math.max(Math.hypot(cur.ax - prev.ax, cur.ay - prev.ay), Math.hypot(cur.bx - prev.bx, cur.by - prev.by)) / (CS * 0.7)));
  const len = Math.hypot(cur.bx - cur.ax, cur.by - cur.ay), n = Math.max(2, Math.ceil(len / (CS * 0.7)));
  for (let s = 0; s <= steps; s++) { const t = s / steps;
    const ax = lerp(prev.ax, cur.ax, t), ay = lerp(prev.ay, cur.ay, t), bx = lerp(prev.bx, cur.bx, t), by = lerp(prev.by, cur.by, t);
    for (let k = 0; k <= n; k++) { const u = k / n, i = cellAt(lerp(ax, bx, u), lerp(ay, by, u)); if (i < 0 || S.stamp[i] === f || S.M[i]) continue; S.stamp[i] = f;
      const d = S.D[i]; if (d > residue) { got += d - residue; S.D[i] = residue; } S.TR[i] = 0; scraped++; if (mark) S.DIRT[i] = Math.min(255, S.DIRT[i] + 6); }
  }
  return { m3: got * CELLM3, scraped };
}
function bladeGeom(x, y, th, ang, ahead, half, hr = half) {
  const fx = Math.cos(th), fy = Math.sin(th), rx = -fy, ry = fx;   // forward, right (screen, y down)
  const bx = x + fx * ahead, by = y + fy * ahead, ca = Math.cos(ang), sa = Math.sin(ang);
  const dx = rx * ca - fx * sa, dy = ry * ca - fy * sa;   // left→right along the blade; a positive angle sweeps the right end back
  return { ax: bx - dx * half, ay: by - dy * half, bx: bx + dx * hr, by: by + dy * hr, cx: bx, cy: by, fx, fy, rx, ry, dx, dy };
}
// tire tracks: each wheel draws a groove from where it was to where it is
function trackLine(x0, y0, x1, y1, half) {
  const S = Snow, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L > 40 || L < 0.01) return;
  const n = Math.max(1, Math.ceil(L / (CS * 0.6))), nx = -dy / L, ny = dx / L;
  for (let s = 0; s <= n; s++) { const t = s / n, x = x0 + dx * t, y = y0 + dy * t; for (let o = -half; o <= half; o += CS * 0.7) { const i = cellAt(x + nx * o, y + ny * o); if (i >= 0 && !S.M[i] && S.D[i] > 0.6) S.TR[i] = 255; } }
}
function wheelTracks(o, x, y, th, L, W, half) {
  const c = Math.cos(th), s = Math.sin(th), pts = [[0.32, 0.44], [0.32, -0.44], [-0.3, 0.44], [-0.3, -0.44]].map(([a, b]) => [x + c * a * L - s * b * W, y + s * a * L + c * b * W]);
  if (o.wp) for (let k = 0; k < 4; k++) trackLine(o.wp[k][0], o.wp[k][1], pts[k][0], pts[k][1], half);
  o.wp = pts;
}
// cast snow off the trailing end: s = share that slides off, distance grows with speed² and sin(angle)
function cast(geo, ang, vms, m3, who) {
  if (m3 <= 0) return 0; const sa = Math.abs(Math.sin(ang)), side = ang >= 0 ? 1 : -1, kmh = Math.abs(vms) * 3.6;
  const dist = (0.35 + (kmh / 10) ** 2 * sa * 0.25) * PXM, ex = side > 0 ? geo.bx : geo.ax, ey = side > 0 ? geo.by : geo.ay;
  const px = ex + geo.rx * side * dist - geo.fx * PXM * 0.3, py = ey + geo.ry * side * dist - geo.fy * PXM * 0.3;
  deposit(px, py, m3, (0.28 + 0.06 * dist / PXM) * PXM, who); return dist / PXM;
}

// ── the truck ──────────────────────────────────────────────────────────
const Truck = { x: 0, y: 0, th: 0, v: 0, steer: 0, ang: 0.45, down: false, load: 0, cap: 2.0, prev: null, fuel: 34, tank: 72, hose: 1, stuck: false, beacon: 0, hitCool: 0, odo: 0, bladeOdo: 0, stress: 0, rev: false };
let BH = 18.5;   // half the width of your blade, flaps folded; paintTruck sets it with the truck
// the flaps: they open when the blade comes down and fold by themselves, each on its own side, when something's about to be in the way
function flapStep(dt, V) {
  const P = Truck, F = P.fl || (P.fl = [0, 0]), T1 = P.flT || (P.flT = [9, 9]); if (!V.wing) { F[0] = F[1] = 0; return; } const dir = P.v < -0.1 ? -1 : 1, reach = Math.max(5, Math.abs(P.v) * PXM * 0.35), was = F[0] + F[1];
  for (const s of [0, 1]) { const q = s ? 1 : -1, g = bladeGeom(P.x, P.y, P.th, P.ang, TRK.L / 2 + 9, V.half + V.wing + 1.5), ex = s ? g.bx : g.ax, ey = s ? g.by : g.ay, ix = lerp(g.cx, ex, 0.86), iy = lerp(g.cy, ey, 0.86); let hit = !P.down; for (let d = 0; d <= reach && !hit; d += 3) for (const [a, b] of [[ex, ey], [ix, iy]]) { const px = a + g.fx * d * dir, py = b + g.fy * d * dir, i = cellAt(px, py), m = i < 0 ? 1 : Snow.M[i]; if (m === 1 || m === 2 || m === 3 || G.agents.some((o) => o.solid && Math.abs(px - o.x) < o.w / 2 && Math.abs(py - o.y) < o.h / 2)) { hit = true; break; } }
    T1[s] = hit ? 0 : T1[s] + dt; if (hit) { if (P.down && F[s] > 0.9) { Audio.tone(620, 0.04, 'square', 0.05); P.foldT = 0.5; } F[s] = Math.max(0, F[s] - dt / 0.15); } else if (T1[s] > 0.4 || F[s] > 0 || !P.flOpen) { if (F[s] <= 0) Audio.tone(430, 0.05, 'square', 0.04); F[s] = Math.min(1, F[s] + dt / 0.3); } }
  P.flOpen = P.down ? 1 : 0; P.foldT = Math.max(0, (P.foldT || 0) - dt); if (was < 0.1 && F[0] + F[1] > 0.1 && !Save.d.flH && !DRY) { Save.d.flH = 1; toast('✕ La blade descend, les ailes s\'ouvrent. Trop serré ? Y se tassent.', 5, { r: 3 }); }
}
// the oil: pressure climbs while the blade is asked for more than it holds, and with every hit. You hear it before it goes
function oilStep(dt, V, over) {
  const P = Truck, T1 = V.H.T * (P.hose < 1 ? 0.5 : 1); if (P.hose <= 0) { P.stress = 0; return; } if (over > 0) P.stress += dt / T1 * clamp(over / dt / 0.9, 0.35, 1.5); else P.stress = Math.max(0, P.stress - dt / 4);
  if (P.stress > 0.6 && G.t - (P.whT || 0) > 0.42 - P.stress * 0.2) { P.whT = G.t; Audio.tone(700 + P.stress * 900, 0.09, 'sawtooth', 0.02 + 0.03 * P.stress); if (!P.whS) { P.whS = 1; toast('La pompe crie. Angle la blade, ou lève-la.', 3.2, { r: 3 }); } } if (P.stress < 0.2) P.whS = 0;
  if (P.stress >= 1 && !G.modal && !G.coach && !easy()) { G.broke = true; P.hose = 0; P.stress = 0; P.down = true; P.v *= 0.3; G.modal = { kind: 'break', sel: 0 }; Audio.hiss(); Audio.thump(0.8); rumble(1, 1, 400); for (let i = 0; i < 30; i++) G.parts.push({ kind: 'oil', x: P.x + (Math.random() - 0.5) * 20, y: P.y + (Math.random() - 0.5) * 16, t: 999 }); }
  if (G.modal || G.coach || easy()) P.stress = Math.min(P.stress, 0.98);
}
function truckPts(x, y, th, ang) {
  const fx = Math.cos(th), fy = Math.sin(th), rx = -fy, ry = fx, hl = TRK.L / 2 - 2, hw = TRK.W / 2 - 1, pts = [];
  for (const a of [-1, -0.5, 0, 0.5, 1]) { pts.push([x + fx * hl * a + rx * hw, y + fy * hl * a + ry * hw]); pts.push([x + fx * hl * a - rx * hw, y + fy * hl * a - ry * hw]); }
  pts.push([x - fx * hl, y - fy * hl]);
  const g = bladeGeom(x, y, th, ang, TRK.L / 2 + 9, BH); pts.push([g.ax, g.ay], [g.bx, g.by], [g.cx, g.cy], [lerp(g.ax, g.cx, 0.5), lerp(g.ay, g.cy, 0.5)], [lerp(g.bx, g.cx, 0.5), lerp(g.by, g.cy, 0.5)]);
  return pts;
}
function blockedAt(x, y, th, ang) {
  const pts = truckPts(x, y, th, ang);
  for (let idx = 0; idx < pts.length; idx++) { const [px, py] = pts[idx];
    if (px < 2 || py < 2 || px > WW - 2 || py > WH - 2) return { kind: 'edge', x: px, y: py, idx };
    const i = cellAt(px, py), m = Snow.M[i]; if (m === 1 || m === 3) return { kind: 'wall', x: px, y: py, idx }; if (m === 2) return { kind: 'car', car: World.cars[Snow.CID[i]], x: px, y: py, idx };
    for (const a of G.agents) if (a.solid && px > a.x - a.w / 2 && px < a.x + a.w / 2 && py > a.y - a.h / 2 && py < a.y + a.h / 2) return { kind: 'agent', a, x: px, y: py, idx };
  }
  return null;
}
function densePen(x, y, th, ang) {
  const fx = Math.cos(th), fy = Math.sin(th), rx = -fy, ry = fx, hl = TRK.L / 2 - 2, hw = TRK.W / 2 - 1; let n = 0;
  const chk = (px, py) => { if (px < 2 || py < 2 || px > WW - 2 || py > WH - 2) { n++; return; } const m = Snow.M[cellAt(px, py)]; if (m === 1 || m === 2 || m === 3) { n++; return; } for (const a of G.agents) if (a.solid && px > a.x - a.w / 2 && px < a.x + a.w / 2 && py > a.y - a.h / 2 && py < a.y + a.h / 2) { n++; return; } };
  for (let a = -hl; a <= hl; a += 3) { chk(x + fx * a + rx * hw, y + fy * a + ry * hw); chk(x + fx * a - rx * hw, y + fy * a - ry * hw); }
  for (let b = -hw; b <= hw; b += 3) { chk(x + fx * hl + rx * b, y + fy * hl + ry * b); chk(x - fx * hl + rx * b, y - fy * hl + ry * b); }
  const g = bladeGeom(x, y, th, ang, TRK.L / 2 + 9, BH); for (let t = 0; t <= 1.001; t += 0.08) chk(lerp(g.ax, g.bx, t), lerp(g.ay, g.by, t));
  for (const [px, py] of truckPts(x, y, th, ang)) chk(px, py);   // the collision points themselves too
  return n;
}
// push a pose out of whatever it overlaps, a half pixel at a time, never further than max; null when it can't be freed
const PUSH = []; for (let k = 0; k < 16; k++) PUSH.push([Math.cos(k * TAU / 16), Math.sin(k * TAU / 16)]);
function pushOut(x, y, th, ang, max) {
  if (densePen(x, y, th, ang) === 0) return [x, y, th];
  for (let r = 0.5; r <= max; r += 0.5) for (const [dx, dy] of PUSH) if (densePen(x + dx * r, y + dy * r, th, ang) === 0) return [x + dx * r, y + dy * r, th];
  return null;
}
// pinned: something has blocked every move for a second while the player pushes, so walk back along the way we came in
function unpin(dt, wants, blocked) {
  const P = Truck, tr = P.trail || (P.trail = []), last = tr[tr.length - 1];
  if (!P.pin || !wants || Math.hypot(P.x - P.pin[0], P.y - P.pin[1]) > 5) { P.pin = [P.x, P.y]; P.pinT = 0; }
  if (blocked) P.pinT += dt;
  else if (P.pinT === 0 && densePen(P.x, P.y, P.th, P.ang) === 0 && (!last || Math.hypot(P.x - last[0], P.y - last[1]) > 5 || Math.abs(P.th - last[2]) > 0.08)) { tr.push([P.x, P.y, P.th, P.ang]); if (tr.length > 24) tr.shift(); }
  if (P.pinT < 1.1) return;
  const x0 = P.x, y0 = P.y; P.pinT = 1.02;   // one step back every few frames until we're a few pixels clear
  while (tr.length) { const q = tr.pop(); if (densePen(q[0], q[1], q[2], q[3]) > 0) continue; [P.x, P.y, P.th, P.ang] = q; P.vh = P.th; P.v = 0; P.prev = null; P.wp = null; if (Math.hypot(P.x - x0, P.y - y0) > 2) break; }
}
function updateTruck(dt, inp, gameMin) {
  const P = Truck, frozen = G.modal || G.skip > 0, V = gv(), K = V.K === TRKS.tivert ? 'tivert' : myT().k;
  // controls
  let gas = frozen ? 0 : inp.gas, brake = frozen ? 0 : inp.brake; P.gas = gas; P.brk = brake;
  if (P.fuel <= 0) gas = 0;
  const a0 = P.ang;
  if (!frozen) {
    const Dm = dmgEff(), amax = 0.62 * (1 - 0.45 * Dm.mount), bias = Dm.mount * 0.22;
    if (P.hose === 0 || Dm.mount >= 0.8) { /* hydraulics dead or the frame bent: the angle is stuck */ } else if (inp.angle != null) P.ang = lerp(P.ang, clamp(inp.angle * 0.62 + bias, -amax, amax), clamp(dt * V.H.a, 0, 1)); else if (inp.angStep) P.ang = clamp(P.ang + inp.angStep * dt * 1.1 * V.H.s, -amax, amax);
    if (P.ang !== a0 && densePen(P.x, P.y, P.th, P.ang) > densePen(P.x, P.y, P.th, a0)) P.ang = a0;   // the blade can't swing into a wall
    if (inp.e.x || (inp.bl === 1 && P.down) || (inp.bl === -1 && !P.down)) { if (P.hose === 0) { toast(T('tNoBlade'), 1.2); Audio.bad(); } else { if (P.down) dropLoad(); P.down = !P.down; Audio.hiss(); rumble(0.3, 0.1, 90); } }
  }
  if (P.bl == null) P.bl = P.down ? 1 : 0; const bl0 = P.bl; P.bl = clamp(P.bl + (P.down ? dt / V.H.dn : -dt / V.H.up), 0, 1); if (bl0 < 1 && P.bl === 1) { Audio.tone(90, 0.06, 'square', 0.05); P.prev = null; } const onG = P.down && P.bl === 1; flapStep(dt, V);
  const sp = Math.abs(P.v), st = frozen ? 0 : inp.steer, ice = iceAt(P.x, P.y), pull = sp > 0.8 ? dmgEff().steer * (0.07 + 0.03 * Math.sin(G.t * 9)) : 0;
  const steerT = Math.sign(st) * Math.pow(Math.abs(st), 1.4) * 0.68 * (1 - 0.5 * clamp(sp / 14, 0, 1)) + pull; P.gasNow = gas;
  P.steer = lerp(P.steer, steerT, clamp(dt * (Math.abs(steerT) > Math.abs(P.steer) ? 9 : 12), 0, 1));
  // longitudinal: an old V8, a three-speed and snow tires
  let acc = 0;
  const power = P.cooked ? 0.55 : easy() ? 1 : 1 - 0.35 * clamp(((P.dmg.engine || 0) - 0.3) / 0.7, 0, 1);
  if (P.v >= -0.2 && !P.rev) { acc = Math.pow(gas, 1.3) * 3.0 * power - brake * (K === 'boeuf' ? 3.7 : 6.0) * (P.v > 0 ? 1 : 0); if (K === 'mule' && gas > 0.04 && gas < 0.55 && P.v > -0.1) acc = clamp((1.7 + gas * 2.6 - P.v) * 3, -2, 3.2); if (P.v < (K === 'laitier' ? 1.6 : 0.25) && brake > 0.3 && gas < 0.1) { P.rev = true; } }
  else { acc = -(P.fuel > 0 ? brake : 0) * 2.0 + gas * 5.0 * (P.v < 0 ? 1 : 0); if (P.v > (K === 'laitier' ? -1.6 : -0.25) && gas > 0.3) P.rev = false; if (P.v > -0.25 && brake < 0.05 && gas < 0.05) P.rev = false; }
  // resistance: rolling, the snow under the wheels, the pile in front of the blade
  const fxv = Math.cos(P.th), fyv = Math.sin(P.th); let under = 0, cnt = 0;
  for (const [ox, oy] of [[0.3, 0.45], [0.3, -0.45], [-0.3, 0.45], [-0.3, -0.45]]) { const px = P.x + fxv * ox * TRK.L - fyv * oy * TRK.W, py = P.y + fyv * ox * TRK.L + fxv * oy * TRK.W, i = cellAt(px, py); if (i >= 0 && !Snow.M[i]) { under += Snow.D[i]; cnt++; Snow.D[i] = Math.max(Snow.D[i] * (1 - 0.35 * dt * Math.min(1, sp)), Math.min(Snow.D[i], 3)); Snow.DIRT[i] = Math.min(255, Snow.DIRT[i] + (sp > 1 ? 2 : 0)); } }
  under = cnt ? under / cnt : 0;
  const drag = 0.2 + under * 0.026 * V.snow + (onG ? (P.load / P.cap) * (P.v < 0 || P.rev ? 0.9 : 1.25) : 0) + 0.004 * P.v * P.v + Math.abs(P.slip || 0) * 3.5;   // sliding sideways scrubs speed
  // grip: snow tires on a rear-wheel-drive 1965 pickup. A plowed street holds about 0.55 g, packed snow 0.28, the hydrant's ice 0.12.
  const mu0 = (ice ? 0.12 : lerp(0.55, 0.28, clamp(under / 6, 0, 1))) * (P.drive === 'awd' ? 1.06 : 1) * grip() * (ice ? V.ice : under < 0.6 ? V.bare : 1);
  const spin = clamp(gas * gas * clamp((0.62 - mu0) / 0.34, 0, 1) * (P.drive === 'awd' ? 0.35 : 1) * (sp < 5 ? 1 : 0.3), 0, 1);   // the rear wheels break loose on the gas
  acc *= 1 - 0.35 * spin;
  if (ice) acc *= 0.3;   // a frozen hydrant puddle: no grip
  acc -= Math.sign(P.v) * Math.min(Math.abs(P.v) / Math.max(dt, 1e-3), drag * (ice ? 0.3 : 1));
  P.v = clamp(P.v + acc * dt, -2.8, Math.max(V.vmax, P.v - 4 * dt));
  if (Math.abs(P.v) < 0.03 && !gas && !brake) P.v = 0;
  // move, collide
  // past the front tires' grip the nose won't turn any tighter (understeer); on the gas the rear steps out and the truck drifts;
  // hard on the brakes in snow the wheels lock and it slides straight
  const sv = Math.abs(P.v), g9 = mu0 * 9.8, muR = g9 * (P.v > 0 && P.drive !== 'awd' ? 1 - (K === 'comete' ? 0.5 + 0.34 * clamp(gas * 6 - 5, 0, 1) : 0.5) * gas * clamp((0.62 - mu0) / 0.34, 0, 1) : 1);
  let om = P.v / V.wb * Math.tan(P.steer) * (under > 8 ? 0.85 : 1); if (K === 'puce' && onG && P.v > 1 && P.load / P.cap > 0.7) om += Math.sign(P.ang) * 0.3 * (P.load / P.cap - 0.7);
  const dn = !P.down && gas > 0.85 && Math.abs(st) > 0.85 && P.v > 0.5 && P.v < 6.5 && mu0 < 0.5 && P.drive !== 'awd'; P.don = dn ? Math.min(1, (P.don || 0) + dt * 0.9) : Math.max(0, (P.don || 0) - dt * 3);
  if (sv > 1) om = clamp(om, -g9 / sv, g9 / sv);
  if (P.don > 0.35) { om += Math.sign(st) * 1.9 * (P.don - 0.35); P.v = Math.min(P.v, lerp(6.5, 2.4, P.don)); }
  if (brake > 0.6 && sv > 3 && mu0 < 0.4) om *= 0.35;
  const nth = P.th + om * dt;
  if (P.vh == null || sv < 1 || P.v < 0) P.vh = nth;
  else { const d = Math.atan2(Math.sin(nth - P.vh), Math.cos(nth - P.vh)); P.vh += clamp(d, -muR / sv * dt, muR / sv * dt); }
  P.slip = P.v > 1 ? Math.atan2(Math.sin(nth - P.vh), Math.cos(nth - P.vh)) : 0; P.spin = Math.max(spin, P.don > 0.35 ? P.don : 0, clamp(Math.abs(P.slip) * 4 - 0.15, 0, 1));
  G.st.slipMax = Math.max(G.st.slipMax || 0, Math.abs(P.slip) * 180 / Math.PI);
  const nx = P.x + Math.cos(P.vh) * P.v * dt * PXM, ny = P.y + Math.sin(P.vh) * P.v * dt * PXM;
  P.hitCool = Math.max(0, P.hitCool - dt);
  let hit = blockedAt(nx, ny, nth, P.ang), slid = false, frac = 0; const h0 = hit, v0 = Math.abs(P.v);
  if (!hit && densePen(nx, ny, nth, P.ang) > 0) { const q = pushOut(nx, ny, nth, P.ang, 3); if (q) { [P.x, P.y, P.th] = q; slid = true; } else hit = { kind: 'wall', x: nx, y: ny, idx: 0 }; }   // a corner poked in between two contact points
  if (hit) {   // can it slide along? only a glancing touch slides; head-on, it's a knock
    const want = v0 * dt * PXM; let best = null, bm = -1;
    for (const [tx, ty, tth] of [[nx, P.y, nth], [P.x, ny, nth], [nx, ny, P.th], [P.x, P.y, nth]]) if (!blockedAt(tx, ty, tth, P.ang)) { const m = Math.hypot(tx - P.x, ty - P.y) + (tth !== P.th ? 0.01 : 0); if (m > bm) { bm = m; best = [tx, ty, tth]; } }
    if (best && densePen(best[0], best[1], best[2], P.ang) > 0) { best = null; bm = -1; }
    // or: take the step, look at least 1.5 px ahead (the grid is 2 px), and let the wall push us off it
    if (want > 1e-4 && bm < want * 0.55) { const L = Math.max(want, 1.5), k = L / want, ux = (nx - P.x) / want, uy = (ny - P.y) / want; for (const t of [nth, P.th]) { const q = pushOut(P.x + ux * L, P.y + uy * L, t, P.ang, L); if (!q) continue; const pr = (q[0] - P.x) * ux + (q[1] - P.y) * uy; if (pr > L * 0.35) { const f = 1 / k, c = [lerp(P.x, q[0], f), lerp(P.y, q[1], f), t]; const use = densePen(c[0], c[1], c[2], P.ang) === 0 ? c : v0 < 2 ? q : null; if (use && !blockedAt(use[0], use[1], use[2], P.ang)) { best = use; bm = want * clamp(pr / L, 0, 1); break; } } } }
    frac = want > 1e-4 ? clamp(bm / want, 0, 1) : 1;
    if (best && (frac >= 0.55 || v0 < LV[0])) { [P.x, P.y, P.th] = best; P.vh = P.th; P.v *= frac >= 0.55 ? Math.pow(0.4, dt) : 0.5; hit = null; slid = true; if (Math.random() < dt * 6) rumble(0.15, 0.05, 50); }
  }
  if (hit) {
    const imp = v0 * (1 - 0.6 * frac); P.v = -P.v * (imp > LV[2] ? 0.3 : 0.2); P.vh = P.th;
    if (imp > LV[0] && P.hitCool <= 0) { P.hitCool = 0.6; impact(hit, imp, hit.idx); }
    else if (imp > 0.4 && P.hitCool <= 0) { P.hitCool = 0.4; Audio.thump(0.25); rumble(0.15, 0.2, 80); }
  } else if (!slid) { P.th = nth; P.x = nx; P.y = ny; }
  P.slideT = slid && h0 ? (P.slideT || 0) + dt : 0;
  if (P.slideT > 0.06 && v0 > LV[1] && frac >= 0.55) impact(h0, v0, h0.idx, true);   // sliding along it at speed: a scrape
  unpin(dt, !frozen && (gas > 0.2 || brake > 0.2), !!hit || slid);
  wheelTracks(P, P.x, P.y, P.th, TRK.L, TRK.W, 1.8);
  if (!hit) { const d = Math.abs(P.v) * dt; P.odo += d; G.st.km += d / 1000; if (P.down) { P.bladeOdo += d; G.st.bladeKm += d / 1000; } }
  // the blade
  const fw = P.fl || [0, 0], geo = bladeGeom(P.x, P.y, P.th, P.ang, TRK.L / 2 + 9, BH + V.wing * fw[0], BH + V.wing * fw[1]); P.cap = V.cap * (V.wing ? 0.76 + 0.12 * (fw[0] + fw[1]) : 1);
  let castNow = 0, scrape = 0, over1 = 0;
  if (onG && P.v > 0.25) {
    const prev = P.prev || geo, r = sweep(prev, geo, V.res + dmgEff().blade * 2.8, true), s = Math.min(0.92, Math.abs(Math.sin(P.ang)) * 1.8);
    G.st.moved += r.m3; scrape = clamp(r.scraped / 60, 0, 1);
    const side = r.m3 * s; P.load += r.m3 * (1 - s);
    const leak = P.load * s * Math.min(1, P.v / 4) * dt * 2.2; P.load -= leak;
    if (side + leak > 0) { const dist = cast(geo, P.ang, P.v, side + leak, 'p'); castNow = (side + leak) / dt; if (side + leak > 0.002) G.st.castMax = Math.max(G.st.castMax, dist); }
    if (P.load > P.cap) { const over = P.load - P.cap; P.load = P.cap; deposit(geo.ax - geo.fx * 4 - geo.dx * 6, geo.ay - geo.fy * 4 - geo.dy * 6, over / 2, 9, 'p'); deposit(geo.bx - geo.fx * 4 + geo.dx * 6, geo.by - geo.fy * 4 + geo.dy * 6, over / 2, 9, 'p'); if (!(P.foldT > 0)) over1 = over; if (!(P.foldT > 0) && (!G.forceT || G.t - G.forceT > 6)) { G.forceT = G.t; toast(T('tForce'), 1.4); } rumble(0.25, 0.4, 120); }
    G.st.maxLoad = Math.max(G.st.maxLoad, P.load); G.st.angSum += Math.abs(P.ang) * dt; G.st.angT += dt;
    if (scrape > 0.2 && Math.random() < dt * 8) rumble(0.08 + scrape * 0.1, 0, 60);
  } else if (onG && P.v < -0.25) {
    // back-dragging: reversing with the blade down pulls the snow along, the way you clear a driveway with a pickup
    const prev = P.prev || geo, r = sweep(prev, geo, V.rb + dmgEff().blade * 2.4, true); P.load += r.m3; G.st.moved += r.m3; G.st.dragKm = (G.st.dragKm || 0) + Math.abs(P.v) * dt / 1000;
    if (P.load > P.cap) { const over = P.load - P.cap; P.load = P.cap; deposit(geo.ax + geo.fx * 6 - geo.dx * 4, geo.ay + geo.fy * 6 - geo.dy * 4, over / 2, 8, 'p'); deposit(geo.bx + geo.fx * 6 + geo.dx * 4, geo.by + geo.fy * 6 + geo.dy * 4, over / 2, 8, 'p'); }
    scrape = clamp(r.scraped / 80, 0, 1);
  }
  P.prev = geo;
  if (!frozen) oilStep(dt, V, over1);
  G.lastPlayerCell = P.x / CS | 0;
  // fuel: litres per game hour
  const lph = 2.5 + gas * 6 + (P.down ? (P.load / P.cap) * 4 + 1 : 0);   // about 35–45 L a night
  if (!frozen) { const used = lph * gameMin / 60 * (P.drive === 'awd' ? 1.15 : 1); P.fuel = Math.max(0, P.fuel - used); G.st.litres += used; }
  P.beacon += dt * 7;
  Audio.engine(P.fuel > 0, clamp(Math.abs(P.v) / 14 * 0.7 + gas * 0.3, 0, 1), P.down ? P.load / P.cap : 0);
  Audio.tires(frozen ? 0 : P.spin || 0);
  if ((P.spin || 0) > 0.3 && Math.random() < P.spin) { const c = Math.cos(P.th), s = Math.sin(P.th); for (const sd of [-1, 1]) G.parts.push({ kind: 'snow', x: P.x - c * 26 - s * sd * 14, y: P.y - s * 26 + c * sd * 14, vx: -c * 60 + (Math.random() - 0.5) * 40, vy: -s * 60 + (Math.random() - 0.5) * 40, t: 0.5, t0: 0.5 }); }
  Audio.blade(P.down && P.v > 0.25 ? 0.4 + scrape : 0, clamp(castNow * 0.6, 0, 1), G.snowRate > 0 ? 1 : 0.3);
  G.st.top = Math.max(G.st.top, P.v * 3.6);
}
function dropLoad() { const P = Truck; if (P.load <= 0.001) { P.load = 0; return; } const g = bladeGeom(P.x, P.y, P.th, P.ang, TRK.L / 2 + 15, BH); deposit(g.cx, g.cy, P.load, 14, 'p'); P.load = 0; }

// ── other plows and vehicles: the city's plow, the sidewalk tractor, the milkman, a stuck car ──
// can this machine roll from x0 to x1 at offset o without a wall, a car or somebody else in the way?
function agentFits(a, o, x0, x1) {
  const s = x1 > x0 ? 1 : -1; for (let x = x0; (x1 - x) * s >= 0; x += s * 8) { if (x < 4 || x > WW - 4) continue; const y = a.y0 + yo(x) + o; for (let k = -a.h / 2 - 5; k <= a.h / 2 + 5; k += 4) { const i = cellAt(x, y + k); if (i < 0 || Snow.M[i] === 1 || Snow.M[i] === 2 || (Snow.M[i] && a.kind === 'plow')) return false; }
    for (const b of G.agents) if (b !== a && b.solid && Math.abs(b.x - x) < b.w / 2 && Math.abs(b.y - y) < (b.h + a.h) / 2) return false; }
  return true;
}
// out of the line, past x, and back in: every offset in between has to be free while it swings out and swings back
function agentDetour(a, o, x) {
  const T = Math.abs(o) * 2 + a.w / 2 + 50, d = a.dir, p0 = a.x; if (!agentFits(a, o, a.x + d * (a.w / 2 + 20), x + d * T)) return false;
  for (let k = 0; k <= 1.001; k += 0.2) if (!agentFits(a, o * k, p0, a.x + d * 60) || !agentFits(a, o * k, x - d * 20, x + d * T)) return false;
  return true;
}
const agentDetourAny = (a) => { const s = a.y0 < 264 ? 1 : -1; for (const o of [s * 44, s * 58, -s * 30]) if (agentFits(a, o, a.x + a.dir * (a.w / 2 + 10), a.x + a.dir * (a.w * 2.2 + 90))) return o; return null; };   // around another car
function agentStep(a, dt) {
  if (a.kind === 'conv') { if (a.say && (a.say.t -= dt) <= 0) a.say = null; return; }
  if (a.kind === 'crew') return crewStep(a, G.skip > 0 ? dt * 50 / 7 : dt * (G.fast ? 2 : 1));   // a skipped hour is an hour of work for him too
  if (a.kind === 'plow' || a.kind === 'chen' || a.kind === 'auto') {
    const car = a.kind === 'auto';
    if (a.y0 == null) { a.y0 = a.y; a.o = 0; a.y += yo(a.x); }
    const P = Truck, m = a.mode || 'go', hx = Math.abs(Math.cos(P.th)) * 52 + Math.abs(Math.sin(P.th)) * 20, hy = Math.abs(Math.sin(P.th)) * 52 + Math.abs(Math.cos(P.th)) * 20;
    const nose = a.w / 2 + 14, gap = (P.x - a.x) * a.dir - nose - hx, lat = Math.abs(P.y - a.y) - a.h / 2 - hy, past = (P.x - a.x) * a.dir < -a.w / 2 - hx, inWay = !past && lat < 2;
    const horn = () => { Audio.tone(220, 0.4, 'sawtooth', 0.1); Audio.tone(277, 0.4, 'sawtooth', 0.08); };
    let goal = a.goal || 0, vt = a.vmax; a.mt = (a.mt || 0) + dt; const set = (q) => { a.mode = q; a.mt = 0; };
    if (m === 'go') { a.goal = goal = a.tgt || 0; if (inWay && gap < 150) { vt = Math.min(a.vmax, Math.sqrt(Math.max(0, gap - 14) / PXM * 9));   // 4.5 m/s²: it stops in its own length and a bit
      if (gap < 24) { vt = 0; a.honk -= dt; if (a.honk <= 0) { a.honk = a.kind === 'chen' ? 3.5 : 1.5; a.honks = (a.honks || 0) + 1; horn(); if (a.honks > (a.kind === 'chen' ? 9 : 4)) { a.honks = 0; a.tries = a.tries || 0; set('back'); } } } } else if (!inWay) { a.honks = 0; if (past) a.tries = 0; } }
    else if (m === 'back') {   // reverse to get an angle, beeping, then look for a way around
      vt = -2.6; if ((a.mt * 1.6 | 0) !== ((a.mt - dt) * 1.6 | 0)) Audio.tone(980, 0.16, 'square', 0.035);
      if (gap > 105 || a.mt > 4.5) { a.tries++; const need = (s) => P.y + s * (a.h / 2 + hy + 8) - (a.y0 + yo(P.x)), c = [need(-1), need(1)].sort((p, q) => Math.abs(p) - Math.abs(q)).find((o) => agentDetour(a, o, P.x + a.dir * (hx + a.w))); if (!inWay) set('go'); else if (c != null && a.tries < 3) { a.goal = goal = c; set('around'); } else if (car) set('leave'); else { set('shove'); horn(); } }
    } else if (m === 'around') { vt = a.vmax * 0.45; if (inWay && gap < 5) set(a.tries < 2 ? 'back' : car ? 'leave' : 'shove'); else if (past) set('go'); }
    else if (m === 'shove') {   // no room: the City has a schedule. It leans on you till you're out of the way, and you get the bill
      vt = 2.6; if (past || lat > 6) set('go');
      else if (gap < 1) { if (!a.billed) { a.billed = true; const w = blockedAt(P.x - a.dir * 6, P.y, P.th, P.ang); impact(w && w.kind === 'agent' ? w : { kind: 'agent', a, x: P.x - a.dir * hx, y: P.y, idx: Math.cos(P.th) * a.dir > 0 ? 10 : 12 }, a.kind === 'plow' ? 4.4 : 3.2, Math.cos(P.th) * a.dir > 0 ? 10 : 12); if (a.kind === 'plow') toast(T('tShove'), 3.4); ach('ville'); }
        const s = Math.sign(P.y - a.y) || 1; P.x += a.dir * (1 - gap); P.y += s * dt * 14; const a0 = a.solid; a.solid = false; const q = pushOut(P.x, P.y, P.th, P.ang, 70) || pushOut(P.x, P.y, P.th, P.ang, 190); a.solid = a0; if (q) { P.x = clamp(q[0], 60, WW - 60); P.y = q[1]; } P.v = 0; P.vh = P.th; P.prev = null; P.wp = null; P.trail = null; G.shake = Math.max(G.shake || 0, 2); rumble(0.4, 0.5, 90); if (P.x <= 61 || P.x >= WW - 61) a.done = true; }
    }
    else if (m === 'leave') { vt = -3.4; if (Math.abs(a.x - Truck.x) > 1300) a.done = true; const rx = (P.x - a.x) * a.dir; if (rx < 0 && rx > -a.w / 2 - hx - 20 && Math.abs(P.y - a.y) < a.h / 2 + hy) vt = 0; }   // no way through: it backs all the way out
    // whoever is ahead in the same line comes first; after a while a car backs up and goes around, if there's room
    if ((m === 'go' || m === 'around2' || (m === 'around' && car)) && !a.drunk) { let q = null, qb = null; for (const b of G.agents) if (b !== a && b.solid) { const g = (b.x - a.x) * a.dir - (a.w + b.w) / 2 - (car ? 0 : 14); if (g > -30 && g < 140 && Math.abs(b.y - a.y) < (a.h + b.h) / 2 + 2 && (q == null || g < q)) { q = g; qb = b; } }
      if (!car && qb && qb.kind === 'auto' && !qb.drunk && q < 60 && a.v < 0.3) { a.behT = (a.behT || 0) + dt; if (a.behT > 8) { a.behT = 0; if (offView(qb.x, 100)) qb.done = true; else { qb.mode = 'leave'; qb.mt = 0; } } }
      if (!car && qb && qb.kind === 'stuck' && q < 60 && a.v < 0.3) { a.towT = (a.towT || 0) + dt; if (a.towT > 5) { a.towT = 0; qb.done = true; puff('snow', qb.x, qb.y, 26, 70, 0.8); if (!offView(qb.x, 0)) { Audio.horn(); toast('La Ville a tassé le char pris. Avec amour.', 3); } } }
      if (!car && qb && qb.kind === 'crew' && q < 60 && a.v < 0.3 && (qb.st === 'dead' || (qb.st === 'idle' && !qb.inDoor))) { a.towT = (a.towT || 0) + dt; if (a.towT > 4) { a.towT = 0; qb.done = true; if (qb.st === 'dead') toast('La Ville a tassé ' + tName(rd(qb.unit) || ROUGE0) + '.', 3); else { qb.st = 'off'; qb.home = true; } } }
      if (m === 'go') { if (q != null) vt = Math.min(vt, q < 46 ? 0 : a.vmax * (q - 40) / 70); if (q != null && a.v < 0.2) { a.waitT = (a.waitT || 0) + dt; if (car && a.waitT > 9) { a.waitT = 0; const b = agentDetourAny(a); if (b != null) { a.out = b; a.tries = 0; a.ph = 0; set('around2'); } else set('leave'); } } else a.waitT = 0; }
      else if (m === 'around') { if (q != null && q < 14) { vt = 0; a.jam = (a.jam || 0) + dt; if (a.jam > 4) { a.jam = 0; set('leave'); } } }
      else if (!a.ph) { goal = a.o; vt = -2.4; if (q == null || q > 118 || a.mt > 7) { a.ph = 1; a.mt = 0; } }
      else { goal = a.goal = a.out; vt = a.vmax * 0.4; if ((q != null && q < 6) || (inWay && gap < 14)) vt = 0; if (a.mt > 5 && agentFits(a, 0, a.x - a.dir * a.w / 2, a.x + a.dir * 110)) set('go'); if (a.mt > 25) set('leave'); } }
    if (vt < 0) for (const b of G.agents) if (b !== a && b.solid) { const g = (a.x - b.x) * a.dir - (a.w + b.w) / 2; if (g > -40 && g < 34 && Math.abs(b.y - a.y) < (a.h + b.h) / 2 + 3) vt = 0; }   // somebody's bumper behind
    if (car) { vt = m === 'go' || m === 'around2' ? autoBrain(a, dt, vt) : vt; if (vt && !a.drunk && !a.done) { const e = Math.sign(vt) * a.dir * (a.w / 2 + 5); if ([-17, 0, 17].some((k) => { const c = cellAt(a.x + e, a.y + k); return c >= 0 && Snow.M[c] === 2; }) && !(a.slot && m === 'go')) { vt = 0; a.jam = (a.jam || 0) + dt; if (a.jam > 3) { a.jam = 0; set(m === 'go' || m === 'around2' ? 'leave' : 'go'); } } } if (m === 'leave' && !vt && a.mt > 14) set('go'); }
    if (a.mode === 'go' && !a.tgt && !a.slow && !a.slot && Math.abs(a.o) > 1 && !agentFits(a, 0, a.x - a.dir * a.w / 2, a.x + a.dir * (a.w / 2 + 50)) && agentFits(a, a.o, a.x + a.dir * a.w / 2, a.x + a.dir * (a.w / 2 + 70))) goal = a.o;   // stay out until the way back in is free
    a.v += clamp(vt - a.v, -dt * 7, dt * (a.v < 0 ? 9 : 2.5)); let dx = a.v * dt * PXM; const turn = clamp((goal - a.o) / 40, -1, 1) * 0.5; a.st = lerp(a.st || 0, a.v > 0.1 ? turn : 0, clamp(dt * 3, 0, 1));   // it steers: sideways only as far as it rolls forward
    // the last word, whatever the plan was: no car rolls into the truck, and nothing backs into it. Only the City pushes, forward
    if (dx < 0 || (a.mode !== 'shove' && !a.drunk && dx > 0)) { const tx = a.x + a.dir * dx, hitUs = (x, m) => truckPts(P.x, P.y, P.th, P.ang).some(([u, v]) => Math.abs(u - x) < a.w / 2 + m && Math.abs(v - a.y) < a.h / 2 + 4), m = dx < 0 ? 12 : 4; if (hitUs(tx, m) && Math.sign(P.x - a.x) === Math.sign(a.dir * dx)) { dx = 0; a.v = 0; a.jam = (a.jam || 0) + dt; if (dx === 0 && a.jam > 2.5) { a.jam = 0; set(m === 12 ? 'go' : car ? 'leave' : 'back'); } } }
    a.x += a.dir * dx; if (dx > 0) a.o += Math.tan(a.st) * dx; a.y = a.y0 + yo(a.x) + a.o; a.th = yoTh(a.x) + a.st * a.dir * 0.8;
    const th = (a.dir > 0 ? 0 : Math.PI) + a.th, geo = bladeGeom(a.x, a.y, th, a.ang, a.w / 2 + 10, a.half);
    if (a.v > 0.05) { if (a.prev && !car) { const r = sweep(a.prev, geo, a.kind === 'chen' ? 1.5 : 1.0, true); cast(geo, a.ang, a.v, r.m3, 'c'); } a.prev = geo; } else a.prev = null;
    wheelTracks(a, a.x, a.y, th, a.w, a.h, a.kind === 'chen' ? 3 : 2);
    if (a.x < -200 || a.x > WW + 200) a.done = true;
  } else if (a.kind === 'stuck') {   // spinning on the spot: the rear wheels dig two ruts
    for (const sy of [-0.42, 0.42]) { const rx = a.x - a.w * 0.3, ry = a.y + sy * a.h; trackLine(rx - 10, ry, rx + 6, ry, 2.2); }
  }
}
