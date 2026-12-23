// ── SIDE JOBS · what a fast plowman does while the snow takes a break ──────────────────────
// Neighbours who wave you down, a lot to clear for the grocer or the gas station, a hydrant to dig out for the City.
// No menu: the offer hangs over the place with its price and its clock. Clear it and you're paid. Ignore it and it goes away.
const SIDE_MAX = 10;   // doors on the contract, once the neighbours start signing
function cellsIn(x0, x1, y0, y1) { const out = []; for (let cx = Math.ceil(x0 / CS); cx < x1 / CS; cx++) { const o = yo(cx * CS); for (let cy = Math.max(1, Math.ceil((y0 + o) / CS)); cy < Math.min(GH - 1, (y1 + o) / CS); cy++) { const i = cy * GW + cx; if (i >= 0 && !Snow.M[i]) out.push(i); } } return out; }
const covOf = (cells, lim = 4) => { let n = 0; for (const i of cells) if (Snow.D[i] < lim) n++; return cells.length ? n / cells.length : 1; };
function resetJobs() {
  G.jobs = []; G.jobT = 0; G.bigT = 0; G.sideDoors = []; G.sleepT = 0;
  const r = () => Math.random(); G.stuckT = [70 + r() * 50, 150, 215 + r() * 35, 372 + r() * 30, 462 + r() * 20].filter((_, i) => i === 1 || r() < 0.7);
}
const jobBusy = () => { const d = World.clients.filter((c) => c.state === 'done').length; return d / World.clients.length < 0.6 && G.snowRate > 0; };   // nobody bothers you while you're behind in a storm
function addJob(j) { G.jobs.push(Object.assign({ state: 'open', t0: G.min, cov: 0 }, j)); Audio.ding(); rumble(0.2, 0.1, 90); say(j.say.replace(/^« | »$/g, ''), { w: 'voisin', d: 4, r: 3 }); }
function offerDoor() {
  const used = G.jobs.map((j) => j.gap), free = World.gaps.filter((g) => g.client == null && !used.includes(g)); if (!free.length) return;
  const near = free.sort((a, b) => Math.abs(a.x - Truck.x) - Math.abs(b.x - Truck.x)).slice(0, 3), g = near[Math.random() * near.length | 0], n = g.side === 'n';
  const name = houseName(g.x);
  const cells = n ? cellsIn(g.x + 2, g.x + 54, 30, Y.face) : cellsIn(g.x + 2, g.x + 54, Y.bot, WH - 24), mouth = n ? cellsIn(g.x + 2, g.x + 54, Y.face, Y.r1) : cellsIn(g.x + 2, g.x + 54, Y.p2, Y.bot);
  if (covOf(cells) > 0.5) return; const pay = G.fell > 13 ? 7 : 5;
  addJob({ kind: 'door', gap: g, name, pay, cells, mouth, need: 0.6, until: G.min + 60, x: g.x + 28, y: (n ? Y.face - 44 : Y.bot + 44) + yo(g.x + 28), px: g.x - 9, py: (n ? Y.face + 8 : Y.bot - 12) + yo(g.x), box: [g.x + 2, n ? 32 : Y.bot + 2, 52, n ? Y.r1 - 34 : WH - 28 - Y.bot], say: name + ' : ' + T('jDoor')[Math.random() * T('jDoor').length | 0] + ' · ' + money(pay) });
}
function offerBig() {
  const S = World.station, opts = [], has = (k) => G.jobs.some((j) => j.kind === k);
  if (!has('station')) opts.push(() => ({ kind: 'station', pay: 0, cells: cellsIn(S.x + 6, S.x + S.w - 6, 118, 200), need: 0.55, x: S.x + 100, y: 74 + yo(S.x + 100), box: [S.x + 6, 118, S.w - 12, 82], say: T('jStation') }));
  const L = World.lots.find((q) => q.kind === 'lot'); if (L && !has('lot')) { const n = L.side === 'n', pay = Math.round(L.w / 18); opts.push(() => ({ kind: 'lot', pay, cells: n ? cellsIn(L.x + 6, L.x + L.w - 6, 62, Y.face) : cellsIn(L.x + 6, L.x + L.w - 6, Y.bot, 476), need: World.cars.some((c) => c.vertical && c.x > L.x && c.x < L.x + L.w) ? 0.38 : 0.5, x: L.x + L.w / 2, y: (n ? 70 : 460) + yo(L.x + L.w / 2), box: [L.x + 6, n ? 62 : Y.bot, L.w - 12, n ? Y.face - 62 : 476 - Y.bot], say: T('jLot') + ' · ' + money(pay) })); }
  const H = World.hydrants.filter((h) => !h.sheared && !World.cars.some((c) => Math.abs(c.x + c.w / 2 - h.x) < 68 && Math.abs(c.y + 14 - h.y) < 50) && !G.jobs.some((j) => j.hyd === h)); if (H.length && G.min > 200) opts.push(() => { const h = H[Math.random() * H.length | 0], n = h.y < 260; return { kind: 'hydrant', hyd: h, pay: 4, cells: n ? cellsIn(h.x - 26, h.x + 26, 176, 204) : cellsIn(h.x - 26, h.x + 26, 324, 352), need: 0.55, x: h.x, y: h.y + (n ? -26 : 30), box: [h.x - 26, n ? 176 : 324, 52, 28], say: T('jHyd') + ' · ' + money(4) }; });
  if (!opts.length) return; const j = opts[Math.random() * opts.length | 0](); if (covOf(j.cells) > 0.4) return; addJob(Object.assign(j, { until: G.min + 105 }));
}
function jobsStep(dt) {
  const m = G.min, E = G.ev, open = G.jobs.filter((j) => j.state === 'open');
  // stuck cars, a few a night, anywhere there's room; never when the city plow is due
  while (G.stuckT.length && m >= G.stuckT[0]) { const at = G.stuckT.shift(); if (m > 318 && m < 366) continue;
    for (let k = 0; k < 40; k++) { const x = 500 + Math.random() * (WW - 900), east = !G.amb && Math.random() < 0.5; if (Math.abs(x - Truck.x) < 340 || Math.abs(x - World.milkX) < 240 || G.agents.some((a) => Math.abs(a.x - x) < 320)) continue; const col = CARC[Math.random() * CARC.length | 0]; G.agents.push({ kind: 'stuck', x, y: (east ? LANE_S : LANE_N) + yo(x), w: 86, h: 28, solid: true, until: Math.min(at + 85, at < 318 ? 322 : 530), spr: carSprite({ w: 86, h: 28, col, roof: [232, 228, 214], dir: east ? 1 : -1 }) }); toast(T('tStuck'), 3); break; } }
  if (!G.coach && m > 40 && m < 490 && !(m > 318 && m < 362) && !jobBusy()) {
    if (m >= G.jobT && open.filter((j) => j.kind === 'door').length < 2) { G.jobT = m + 14 + Math.random() * 12; offerDoor(); }
    if (m >= G.bigT && !open.some((j) => j.kind !== 'door')) { G.bigT = m + 90; offerBig(); }
  }
  if ((G.t * 4 | 0) === ((G.t - dt) * 4 | 0)) return;
  for (const j of open) {
    j.cov = Math.min(covOf(j.cells) / j.need, j.mouth ? covOf(j.mouth) / 0.65 : 9);
    if (j.cov >= 1) { j.state = 'done'; j.cov = 1; G.cash += j.pay; G.st.side += j.pay; G.st.sideN++; G.rep += 0.1; bump('side'); if (G.st.sideN >= 3) ach('lot'); if (j.kind === 'hydrant') bump('hyd'); if (j.kind === 'station') ach('gazfree'); if (j.kind === 'lot') ach('lot'); Audio.ding(); rumble(0.4, 0.5, 200);
      if (j.kind === 'door') G.sideDoors.push(j.gap.x); if (j.kind === 'station') { G.st.freeGas = true; Truck.fuel = Truck.tank; }
      toast(T('jDone') + ' · ' + (j.kind === 'station' ? T('jFree') : '+' + money(j.pay)), 2.8); }
    else if (m > j.until && Math.abs(j.x - Truck.x) > 150) j.state = 'gone';   // they wait if you're on it
  }
}
// every second door you do on the side, the last neighbour signs up for the next storm
function signUps() { const s = slot(); G.signed = []; if (!s) return; s.side = (s.side || 0) + G.sideDoors.length; s.extra = s.extra || []; let due = Math.floor(s.side / 2) - (s.signedN || 0); for (const x of G.sideDoors.slice().reverse()) if (due > 0 && World.clients.length + G.signed.length < sideMax() && !s.extra.includes(x)) { due--; s.signedN = (s.signedN || 0) + 1; s.extra.push(x); G.signed.push(x); } }
// ── a nap in the truck: straight to the next thing that matters ──
function sleepTo() { const m = G.min, c = [...storm().b.map((q) => q[0]), 316, END_MIN - 1].filter((q) => q > m + (q === 316 ? 0.5 : 6)); return Math.min(...c); }
function canSleep() { return !G.snowRate && G.min > 5 && !(G.min > 316 && G.min < 364) && World.clients.every((c) => c.state === 'done') && !G.agents.some((a) => a.kind === 'plow'); }

// ── drawing ──
const jobCol = (j) => j.kind === 'door' ? '#ffb84a' : j.kind === 'hydrant' ? '#ff7a6a' : '#6fe0ff', jobTag = (j) => j.kind === 'station' ? T('jGas') : money(j.pay).replace(',00', '');
function drawJobs(cam) {
  for (const j of G.jobs) {
    if (j.state !== 'open') continue; const x = j.x - cam; if (x < -200 || x > VW + 200) continue; const col = jobCol(j), left = clamp((j.until - G.min) / (j.until - j.t0), 0, 1), bob = Math.sin(G.t * 4 + j.x) * 3, [bx, by, bw, bh] = j.box, o = yo(j.x);
    ctx.strokeStyle = col; ctx.globalAlpha = 0.55; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.strokeRect(bx - cam, by + o, bw, bh); ctx.setLineDash([]); ctx.globalAlpha = 1;
    if (j.kind === 'door') {   // the neighbour in a tuque, waving
      const px = j.px - cam, py = j.py, w = Math.sin(G.t * 9) * 3; const g = ctx.createRadialGradient(px, py, 0, px, py, 26); g.addColorStop(0, 'rgba(255,220,140,0.45)'); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.fillRect(px - 26, py - 26, 52, 52);
      ctx.fillStyle = 'rgb(40,60,120)'; ctx.fillRect(px - 4, py - 2, 8, 7); ctx.fillStyle = 'rgb(236,196,160)'; ctx.fillRect(px - 2, py - 5, 5, 4); ctx.fillStyle = 'rgb(200,40,40)'; ctx.fillRect(px - 3, py - 8, 7, 4); ctx.fillStyle = '#fff'; ctx.fillRect(px - 1, py - 10, 3, 2); ctx.fillStyle = 'rgb(40,60,120)'; ctx.fillRect(px + 4, py - 6 + w / 2, 2, 6); ctx.fillStyle = 'rgb(236,196,160)'; ctx.fillRect(px + 4 + w / 3, py - 8 + w / 2, 3, 3);
    }
    // the tag: price, how much time is left (ring), how much is done (bar)
    const s = jobTag(j); ctx.font = '900 16px ' + UIF; const tw = ctx.measureText(s).width + 38, ty = clamp(j.y + bob, 20, VH - 24), tx = x - tw / 2; ctx.fillStyle = 'rgba(10,16,28,0.9)'; rrect(ctx, tx, ty - 14, tw, 28, 14); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.arc(tx + 15, ty, 8, 0, TAU); ctx.fill(); ctx.fillStyle = left < 0.25 ? '#ff6a5a' : col; ctx.beginPath(); ctx.moveTo(tx + 15, ty); ctx.arc(tx + 15, ty, 8, -Math.PI / 2, -Math.PI / 2 + TAU * left); ctx.fill();
    txt(s, tx + 28, ty + 1, 16, '#f4f7fa', 'left', 900); if (j.cov > 0.05) { ctx.fillStyle = '#7cf59a'; ctx.fillRect(tx + 10, ty + 16, (tw - 20) * clamp(j.cov, 0, 1), 3); }
  }
}
// what's off screen gets a small arrow at the edge, in screen space so the zoom never hides it
function scrX(wx) { const z = G.zt ? G.zt.z : 1, cx = G.zt ? G.zt.cx : VW / 2; return (wx - G.camX - cx) * z + VW / 2; }
// ── your driveways, on the street itself ──
// Every contracted door has its two reflector stakes at the mouth, like the real ones: orange = to do, yellow = snowed in again,
// green = clean. While there's work, an arrow slides over the ROAD into the mouth. Nothing is ever drawn on a wall or in the driveway
const doorCol = (c) => c.state === 'done' ? (c.m > 0.75 ? '#ffe27a' : '#7cf59a') : c.state === 'refilled' ? '#ffd23f' : '#ff8a2a';
function drawDoors(cam) {
  if (!doorsOn()) return;
  for (const c of World.clients) {
    const g = c.gap, x0 = g.x - cam, N = g.side === 'n', mine = !his(c), col = doorCol(c), todo = c.state !== 'done', X = g.x + 28; if (x0 < -90 || x0 > VW + 40) continue;
    for (const dx of [-5, 57]) { const x = Math.round(x0 + dx), y = Math.round((N ? 176 : 354) + yo(g.x + dx)); ctx.globalAlpha = 0.6; ctx.fillStyle = 'rgba(8,12,30,0.45)'; ctx.fillRect(x + 1, y - 1, 7, 2); ctx.fillStyle = '#e8622a'; ctx.fillRect(x, y - 19, 3, 19); ctx.globalAlpha = 0.12 + (todo ? 0.05 * Math.sin(G.t * 3) : 0); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + 1.5, y - 18, 9, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.7; ctx.fillRect(x - 1, y - 22, 5, 8); ctx.globalAlpha = 1; }
    if (!todo || !mine || (G.coach && G.coach.stage < 4 && G.coach.k === c.k)) continue;
    const d = Math.hypot(X - Truck.x, (N ? 214 : 314) + yo(X) - Truck.y), a = clamp((d - 34) / 40, 0, 1) * (d < 420 ? 0.42 : 0.26); if (a <= 0) continue;   // gone once you're on it
    const s = N ? -1 : 1, slide = 4 + 4 * Math.sin(G.t * 2.4), y = (N ? 232 : 296) + yo(X) + s * slide, x = x0 + 28; ctx.globalAlpha = a; for (const [q, w] of [['rgba(10,14,26,0.35)', 6], [col, 3.5]]) { ctx.strokeStyle = q; ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath(); for (const k of [0, 11]) { ctx.moveTo(x - 13, y - s * (k + 9)); ctx.lineTo(x, y - s * k); ctx.lineTo(x + 13, y - s * (k + 9)); } ctx.stroke(); } ctx.globalAlpha = 1;
  }
}
function edgeTags() {   // one at most: the nearest door still to do, only when none of yours is on the screen. No door left: the nearest job
  const see = (x) => { const s = scrX(x); return s > 10 && s < VW - 10; }, near = (A, f) => A.slice().sort((a, b) => Math.abs(f(a) - Truck.x) - Math.abs(f(b) - Truck.x))[0]; let wx = null, s = '', col = '#ff8a2a', hs = true;
  if (G.coach && G.coach.stage < 4) { wx = World.clients[G.coach.k].gap.x + 28; col = '#ffd23f'; if (see(wx)) return; }
  else { const D = doorsOn() ? World.clients.filter((c) => c.state !== 'done' && !his(c)) : [], f = (c) => c.gap.x + 28; if (D.length) { if (D.some((c) => see(f(c)))) return; const c = near(D, f); wx = f(c); col = c.state === 'refilled' ? '#ffd23f' : '#ff8a2a'; }
    else { const J = G.jobs.filter((j) => j.state === 'open'); if (!J.length || J.some((j) => see(j.x))) return; const j = near(J, (q) => q.x); wx = j.x; s = jobTag(j) + ' · '; col = jobCol(j); hs = false; } }
  s += Math.round(Math.abs(wx - Truck.x) / PXM) + ' m'; const side = wx < Truck.x ? -1 : 1; ctx.font = '900 14px ' + UIF; const w = ctx.measureText(s).width + (hs ? 50 : 30), y = side > 0 ? Math.max(176, (Rw.low || 0) + 14) : 190, x = side < 0 ? 8 : VW - 8 - w; ctx.globalAlpha = 0.7; ctx.fillStyle = 'rgba(10,16,28,0.85)'; rrect(ctx, x, y - 13, w, 26, 8); ctx.fill(); ctx.fillStyle = col; const ax = side < 0 ? x + 8 : x + w - 8; ctx.beginPath(); ctx.moveTo(ax, y); ctx.lineTo(ax - side * 9, y - 6); ctx.lineTo(ax - side * 9, y + 6); ctx.fill(); if (hs) house3(side < 0 ? x + 22 : x + 9, y - 9, col); txt(s, (side < 0 ? x + 21 : x + 9) + (hs ? 21 : 0), y + 1, 14, '#f4f7fa', 'left', 900); ctx.globalAlpha = 1;
}
