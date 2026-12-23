// QA pilot: plays La Grande Embordée through a fake PlayStation pad only. Nothing here moves the truck or edits the game.
(() => {
const Q = window.QA = { t: 0, log: [], pad: null, dt: 1 / 60, notes: {} };
const pad = Q.pad = { id: 'QA PAD', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
getPads = () => [pad];
const B = Q.B = { x: 0, o: 1, sq: 2, tri: 3, l1: 4, r1: 5, l2: 6, r2: 7, share: 8, opt: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15, touch: 17 };
Q.set = (b, v) => { const q = pad.buttons[B[b]]; q.value = +v; q.pressed = v > 0.02; };
Q.clear = () => { pad.axes.fill(0); pad.buttons.forEach((b) => { b.pressed = false; b.value = 0; }); };
const realUpdate = update, realRender = render; update = () => {}; render = () => {}; Q.realUpdate = realUpdate; Q.realRender = realRender;
Q.err = []; const oerr = console.error; console.error = (...a) => { Q.err.push(a.map(String).join(' ').slice(0, 300)); oerr(...a); };
// one frame of the real game
Q.frame = () => { try { realUpdate(Q.dt); } catch (e) { if (Q.err.length < 20) Q.err.push(String(e.stack || e).slice(0, 500)); throw e; } Q.t += Q.dt; if (Q.watch) Q.watch(); };
Q.draw = () => { realRender(); };
Q.tap = (b, hold = 3, gap = 3) => { Q.set(b, 1); for (let i = 0; i < hold; i++) Q.frame(); Q.set(b, 0); for (let i = 0; i < gap; i++) Q.frame(); };
Q.drive = (steer, gas, brake) => { pad.axes[0] = clamp(steer, -1, 1); Q.set('r2', clamp(gas, 0, 1)); Q.set('l2', clamp(brake, 0, 1)); };
Q.wait = (s) => { Q.drive(0, 0, 0); for (let i = 0; i < s / Q.dt && G.state === 'play'; i++) Q.frame(); };
Q.playing = () => G.state === 'play' && !G.pause;
// ── driving ──
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// deals with whatever stops the game: breakdown panel, list left open. P.modal(kind) may choose
Q.handle = (P) => { if (G.modal) { const m = G.modal; if (P && P.modal) { P.modal(m); if (!G.modal) return; } Q.clear(); Q.tap('x'); if (G.modal) { Q.tap('down'); Q.tap('x'); } } if (G.list && !(P && P.keepList)) Q.tap('sq'); };
Q.blade = (down) => { if (!!Truck.down !== !!down) Q.tap('x', 2, 1); };
Q.angle = (a) => { for (let i = 0; i < 80 && Q.playing() && Math.abs(Truck.ang - a) > 0.06; i++) { const b = Truck.ang < a ? 'r1' : 'l1'; Q.set(b, 1); Q.frame(); Q.set(b, 0); } };
// follow a list of points; dir 1 forward, -1 reverse. Returns 'ok' | 'stuck' | 'time' | 'end'. o: {v, tol, time, P, end(heading), stop()}
Q.follow = (pts, dir, o = {}) => {
  const v = o.v || 3, tol = o.tol || 14; let i = 0, t = 0, still = 0, lx = Truck.x, ly = Truck.y;
  while (Q.playing()) {
    const T = Truck; if (G.modal || G.list) { Q.handle(o.P); continue; } if (G.skip > 0) { Q.drive(0, 0, 0); Q.frame(); continue; }
    if (o.stop && o.stop()) return 'ok';
    while (i < pts.length - 1 && Math.hypot(pts[i][0] - T.x, pts[i][1] - T.y) < (o.look || 42)) i++;
    const [gx, gy] = pts[i], d = Math.hypot(gx - T.x, gy - T.y), last = i === pts.length - 1; if (last) { const pr = pts[i - 1] || [T.x, T.y], ux = gx - pr[0], uy = gy - pr[1], L = Math.hypot(ux, uy) || 1; if (d < tol || ((T.x - gx) * ux + (T.y - gy) * uy) / L > -2) return 'ok'; }
    const want = Math.atan2(gy - T.y, gx - T.x), hd = dir > 0 ? T.th : T.th + Math.PI, e = wrap(want - hd), k = 2 * Math.sin(e) / Math.max(d, 24), phi = Math.atan(k * 3.3 * 16) * dir;   // pure pursuit
    const cap = 0.68 * (1 - 0.5 * clamp(Math.abs(T.v) / 14, 0, 1)), st = clamp(phi / cap, -1, 1), s = Math.sign(st) * Math.pow(Math.abs(st), 1 / 1.4);
    let vt = v * (Math.abs(e) > 0.5 ? 0.55 : 1); if (last && o.slow) vt = Math.min(vt, Math.max(0.7, d / 30)); const sp = T.v * dir;
    if (o.guard !== false && dir > 0) for (const a of G.agents) if (a.solid) { const dx = a.x - T.x, dy = a.y - T.y, al = dx * Math.cos(T.th) + dy * Math.sin(T.th), la = -dx * Math.sin(T.th) + dy * Math.cos(T.th); if (al > 0 && al < 120 + sp * 20 && Math.abs(la) < 34 + (Math.abs(Math.cos(T.th)) > 0.7 ? 0 : a.w / 2)) vt = Math.min(vt, Math.max(0, (al - 120) / 25)); }
    let ax = (vt - sp) * 0.9; const go = clamp(ax + (vt > 0 ? 0.25 : 0), 0, 1), br = clamp(-ax * 0.8, 0, 1); const nz = (Q.noise || 0) * (Math.sin(Q.t * 1.7) + Math.sin(Q.t * 0.63 + 1)) * 0.5;
    if (dir > 0) Q.drive(s + nz, T.rev || T.v < -0.1 ? Math.max(go, 0.5) : go, vt === 0 && sp < 0.2 ? 0 : br); else Q.drive(s + nz, br, go);
    if (o.each) o.each(); Q.frame(); t += Q.dt; if (Math.hypot(T.x - lx, T.y - ly) > 5) { lx = T.x; ly = T.y; still = 0; } else still += Q.dt;
    if (still > (o.patience || 3)) { Q.drive(0, 0, 0); return 'stuck'; } if (t > (o.time || 60)) { Q.drive(0, 0, 0); return 'time'; }
  }
  return 'end';
};
const LN = (d) => d > 0 ? LANE_S : LANE_N, yL = (y, x) => y + yo(clamp(x, 0, WW - 1));
Q.line = (x0, x1, y, step = 24) => { const A = [], s = Math.sign(x1 - x0) || 1; for (let x = x0 + s * step; (x1 - x) * s > 0; x += s * step) A.push([x, yL(y, x)]); A.push([x1, yL(y, x1)]); return A; };
Q.stop = () => { for (let i = 0; i < 90 && Q.playing() && Math.abs(Truck.v) > 0.12; i++) { if (G.modal || G.list) { Q.handle(); continue; } Q.drive(0, Truck.v < 0 ? 0.6 : 0, Truck.v > 0 ? 0.6 : 0); Q.frame(); } Q.drive(0, 0, 0); };
Q.unstick = (o = {}) => { const s = Math.random() < 0.5 ? 1 : -1; for (const [g, b, st, T] of [[0, 1, s * 0.6, 1.4], [0.8, 0, -s * 0.6, 1.2]]) for (let t = 0; t < T && Q.playing(); t += Q.dt) { if (G.modal || G.list) Q.handle(o.P); else { Q.drive(st, g, b); Q.frame(); } } Q.stop(); Q.unstuck = (Q.unstuck || 0) + 1; };
// who is right in front, and how to get around them: back up a bit, take the other lane
Q.ahead = (d) => G.agents.find((a) => a.solid && (a.x - Truck.x) * d > 0 && (a.x - Truck.x) * d < 210 && Math.abs(a.y - Truck.y) < 46 + a.h / 2);
Q.pass = (a, d, o = {}) => { const T = Truck; Q.follow(Q.line(T.x, clamp(T.x - d * 90, 60, WW - 60), T.y - yo(clamp(T.x, 0, WW - 1))), -1, { v: 2.2, time: 5, patience: 1.2, P: o.P }); const y = a.y - yo(clamp(a.x, 0, WW - 1)) > 264 ? 232 : 296; Q.follow(Q.line(T.x, clamp(a.x + d * 110, 60, WW - 60), y), 1, { v: 3.5, time: 14, patience: 2, guard: false, P: o.P }); };

// ── a parking planner: hybrid A* on (x, y, heading) with the truck's real turning circle, forward and back ──
Q.free = (x, y, th, ag) => { const c = Math.cos(th), s = Math.sin(th); if (x < 40 || x > WW - 40) return false; for (const u of [-45, -22, 0, 22, 44, 57]) for (const v of u === 57 ? [-20, 0, 20] : [-19, 19]) { const px = x + c * u - s * v, py = y + s * u + c * v, i = cellAt(px, py); if (i < 0 || Snow.M[i]) return false; for (const a of ag) if (Math.abs(px - a.x) < a.w / 2 + 5 && Math.abs(py - a.y) < a.h / 2 + 5) return false; } return true; };
Q.plan = (goal, h, o = {}) => {
  const T = Truck, ag = G.agents.filter((a) => a.solid && Math.hypot(a.x - T.x, a.y - T.y) < 700 && (Math.abs(a.v || 0) < 0.3 || a.kind === 'stuck' || a.kind === 'bad')), R = 76, ST = 19, key = (x, y, t) => (x / 9 | 0) + ',' + (y / 9 | 0) + ',' + ((Math.round(t / (Math.PI / 12)) % 24 + 24) % 24), seen = new Map(), heap = [];
  const push = (n) => { let i = heap.length; heap.push(n); while (i) { const p = i - 1 >> 1; if (heap[p].f <= n.f) break; heap[i] = heap[p]; i = p; } heap[i] = n; }, popH = () => { const r = heap[0], n = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++; if (heap[c].f >= n.f) break; heap[i] = heap[c]; i = c; } heap[i] = n; } return r; };
  push({ x: T.x, y: T.y, t: T.th, d: 0, g: 0, f: h(T.x, T.y, T.th), p: null }); let it = 0, loose = !Q.free(T.x, T.y, T.th, ag);
  while (heap.length && it++ < (o.max || 26000)) { const n = popH(), kk = key(n.x, n.y, n.t) + (n.d < 0 ? 'r' : ''); if (seen.has(kk)) continue; seen.set(kk, 1); if (goal(n.x, n.y, n.t)) { const P = []; for (let q = n; q; q = q.p) P.push(q); return P.reverse(); }
    for (const d of [1, -1]) for (const k of [-1, 0, 1]) { const a = k * d * ST / R, tm = n.t + a / 2, x = n.x + Math.cos(tm) * ST * d, y = n.y + Math.sin(tm) * ST * d, t = n.t + a; if (!Q.free(x, y, t, ag) && !(loose && n.g < 60 && !blockedAt(x, y, t, 0))) continue; const g = n.g + ST * (d < 0 ? 1.5 : 1) + (k ? 1.5 : 0) + (n.d && n.d !== d ? 45 : 0); push({ x, y, t, d, g, f: g + h(x, y, t), p: n }); } }
  return null; };
Q.exec = (path, o = {}) => { let i = 1; while (i < path.length && Q.playing()) { const d = path[i].d, seg = []; while (i < path.length && path[i].d === d) { seg.push([path[i].x, path[i].y]); i++; } Q.stop(); const h0 = G.st.hits, r = Q.follow(seg, d, { v: d > 0 ? (o.v || 3) : 2.2, look: 30, tol: 9, slow: true, P: o.P, patience: 1.6, time: 40, stop: () => G.st.hits > h0 + 3 }); if (r === 'end') return 'end'; if (r !== 'ok' || G.st.hits > h0 + 3) return 'stuck'; } return 'ok'; };
const dth = (a, b) => Math.abs(wrap(a - b));
// get rolling along the street towards d, from any position
Q.face = (d, o = {}) => { const t = d > 0 ? 0 : Math.PI; for (let n = 0; n < 4 && Q.playing(); n++) { const y = Truck.y - yo(clamp(Truck.x, 0, WW - 1)); if (dth(Truck.th, t) < 0.3 && y > 218 && y < 310) return true; Q.blade(false); const P = Q.plan((x, yy, th) => dth(th, t) < 0.25 && Math.abs(yy - yo(x) - 264) < 34, (x, yy, th) => dth(th, t) * 76 + Math.max(0, Math.abs(yy - yo(clamp(x, 0, WW - 1)) - 264) - 34)); if (!P) { Q.unstick(o); continue; } const r = Q.exec(P, o); if (r === 'end') return false; if (r !== 'ok') Q.unstick(o); } return dth(Truck.th, t) < 0.5; };
// a badly parked car close by: three honks and wait for the owner
Q.honkBad = (P) => { const a = G.agents.find((q) => q.kind === 'bad' && !q.called && Math.hypot(q.x - Truck.x, q.y - Truck.y) < 205); if (!a) return false; for (let i = 0; i < 3; i++) { Q.tap('tri'); Q.wait(0.4); } Q.wait(7); return true; };
// a car stuck in the snow: stop beside it and push (circle)
Q.pushStuck = () => { const a = G.agents.find((q) => q.kind === 'stuck' && !q.done && Math.hypot(q.x - Truck.x, q.y - Truck.y) < 150); if (!a) return false; Q.stop(); for (let i = 0; i < 4 && Q.playing() && !a.done; i++) { Q.tap('o'); if (!a.done) { Q.drive(0, 0.4, 0); for (let k = 0; k < 0.4 / Q.dt; k++) Q.frame(); Q.stop(); } } return a.done; };
// drive along the street to x. o.v speed, o.lane y
Q.goX = (x, o = {}) => { x = clamp(x, 90, WW - 90); for (let n = 0; n < 6 && Q.playing(); n++) { const T = Truck; if (Math.abs(x - T.x) < 26) return true; const d = x > T.x ? 1 : -1; if (!o.keepBlade) Q.blade(false); if (dth(T.th, d > 0 ? 0 : Math.PI) > 0.8 && !Q.face(d, o) && !Q.playing()) return false; const h0 = G.st.hits;
  const r = Q.follow(Q.line(T.x, x, o.lane || LN(d)), 1, { v: o.v || 6, P: o.P, each: o.each, time: 80, patience: o.patience || 4, stop: o.stop || (() => G.st.hits > h0 + 4) }); if (r === 'end') return false; if (r === 'ok' && !(G.st.hits > h0 + 4)) return true; if (o.stop && o.stop()) return true; if (o.onStuck) o.onStuck(); const ag = Q.ahead(d); if (ag && ag.kind === 'stuck' && Q.pushStuck()) continue; if (ag) { Q.tap('tri'); Q.pass(ag, d, o); } else Q.unstick(o); } return Math.abs(x - Truck.x) < 60; };
// one driveway, like a person: turn in blade up, drop it, back-drag out, again along the edges if asked (o.passes)
Q.door = (c, o = {}) => {
  const g = c.gap, N = g.side === 'n', X = g.x + 28, s = N ? -1 : 1, v = o.v || 2.8, P = o.P, up = N ? -Math.PI / 2 : Math.PI / 2; if (!c.cells.length) return 'nocells';
  const ys = c.cells.map((i) => (i / GW | 0) * CS), deep = N ? Math.min(...ys) + 58 : Math.max(...ys) - 58, yin = N ? Math.max(yL(176, X), deep) : Math.min(yL(352, X), deep), yE = yL(N ? 270 : 258, X); Q.stat.tries = (Q.stat.tries || 0) + 1;
  const inn = (ox) => { const A = []; for (let y = Truck.y + s * 24; (deep - y) * s > 0; y += s * 24) A.push([X + ox, y]); A.push([X + ox, deep]); return Q.follow(A, 1, { v, P, slow: true, patience: 1.2, time: 15, guard: false, look: 36 }); }, out = (ox) => { const A = []; for (let y = Truck.y - s * 30; (y - yE) * s > 0; y -= s * 26) A.push([X + ox, y]); A.push([X, yE]); return Q.follow(A, -1, { v: 2.4, P, time: 25, patience: 2.5 }); };
  for (let a = 0; a < 3 && Q.playing(); a++) {
    Q.blade(false); if (Math.abs(Truck.x - X) > 230) { if (!Q.goX(X - (Truck.x < X ? 1 : -1) * 150, { P, v: o.vd || 6 })) { if (!Q.playing()) return 'end'; } } Q.stop();
    const path = Q.plan((x, y, t) => Math.abs(x - X) < 7 && dth(t, up) < 0.16 && (y - yin) * s > 0, (x, y, t) => Math.hypot(x - X, Math.max(0, (yin - y) * s)) + dth(t, up) * 26); if (!path) { Q.stat.noplan = (Q.stat.noplan || 0) + 1; if (Q.honkBad(P)) continue; Q.unstick({ P }); continue; }
    let r = Q.exec(path, { P, v }); if (r === 'end') return 'end'; if (r !== 'ok') { Q.unstick({ P }); continue; } r = inn(0); if (r === 'end') return 'end';
    const passes = o.passes || 1; for (let p = 0; p < 4 && Q.playing(); p++) { Q.stop(); Q.blade(true); if (!o.angled) Q.angle(0); const ox = p ? (p % 2 ? 7 : -7) : 0; r = out(ox); if (r === 'end') return 'end'; Q.stop(); Q.blade(false); for (let k = 0; k < 0.4 / Q.dt; k++) Q.frame(); if (c.state === 'done' && p + 1 >= passes) return 'done'; if (Math.abs(Truck.x - X) > 24 || dth(Truck.th, up) > 0.35) break; r = inn(p % 2 ? -7 : 7); if (r === 'end') return 'end'; }
    if (c.state === 'done') return 'done';
  }
  return c.state === 'done' ? 'done' : 'failed';
};
Q.stat = {};
Q.mine = () => World.clients.filter((c) => !his(c)); Q.todo = () => Q.mine().filter((c) => c.state !== 'done'); Q.nearest = (A) => A.slice().sort((a, b) => Math.abs(a.gap.x + 28 - Truck.x) - Math.abs(b.gap.x + 28 - Truck.x))[0];
// ── menus: from any screen to a night, with the pad. H(ub policy) gets to spend money first ──
// batch speed: the snow settles every 3rd frame instead of every frame, 20 fps, no sound graph. Physics and rules are the game's own
Q.batch = () => { Q.dt = 1 / 20; /* same maths, no array per cell */ relax = function (x0, x1) {
  const S = Snow, D = S.D, M = S.M; const c0 = clamp(x0 / CS | 0, 1, GW - 2), c1 = clamp(x1 / CS | 0, 1, GW - 2);
  for (let cy = 1; cy < GH - 1; cy++) { const row = cy * GW;
    for (let cx = c0; cx < c1; cx++) { const i = row + cx; if (M[i]) continue; const d = D[i]; if (d < REPOSE) continue;
      if (d - REPOSE < 1e-9) continue; let j = i + 1;
      for (let q = 0; q < 4; q++, j = q === 1 ? i + GW : q === 2 ? i - 1 : i - GW) {   // no array here: this runs a few million times a second
        const m = M[j];
        if (m === 0) { const diff = D[i] - D[j]; if (diff > REPOSE) { const mv = (diff - REPOSE) * 0.25; D[i] -= mv; D[j] += mv; } }
        else if (m === 2 && D[i] > REPOSE * 2.2) { const car = World.cars[S.CID[j]], mv = (D[i] - REPOSE * 2.2) * 0.12; D[i] -= mv; car.thrown += mv / Math.max(1, car.cells); }   // slumping is nobody's fault: only what you throw counts
      } } }
}; const r0 = relax; let n = 0; relax = (a, b) => { if (++n % 6 === 0) r0(a, b); }; for (const k of ['tone', 'burst', 'engine', 'blade', 'tires', 'tick', 'thump', 'crunch', 'horn', 'clang', 'glass']) if (Audio[k]) Audio[k] = () => {}; };
Q.slot = (seed, o = {}) => { Save.d.cur = 0; const s = Save.d.slots[0] = { seed, nights: 0, best: null, coachDone: !!o.coachDone }; newCareer(s); Object.assign(s.car, o.car || {}); Save.store(); };
Q.toNight = (hub) => { for (let i = 0; i < 120 && G.state !== 'play'; i++) { Q.clear(); Q.ready(); if (G.state === 'hub') { if (H.open === 'news') { if (hub && hub.news && !cr().news.r) hub.news(cardOf(cr())); Q.tap('x'); Q.tap('x'); continue; } if (H.open === 'visite') { Q.visit(hub); continue; } if (H.open === 'act') { for (let q = 0; q < 60; q++) Q.frame(); Q.tap('x'); continue; } if (H.open === 'go') { H.cur = 0; for (let q = 0; q < 20; q++) Q.frame(); Q.tap('x'); continue; } if (H.open) { Q.tap('o'); continue; } if (hub && hub.hub && !Q._hubbed) { Q._hubbed = true; hub.hub(); continue; } Q.pick('go'); Q._hubbed = false; continue; } if (G.state === 'ete') { H.ete.mowed = 1; for (let q = 0; q < 30; q++) Q.frame(); if (!H.ete.msg) Q.srow(hub); Q.tap('x'); continue; } if (G.state === 'convoi') for (let q = 0; q < 60; q++) Q.frame(); Q.tap('x'); } return G.state === 'play'; };
Q.srow = (P) => { const R = summerRows(), W = (P && P.summer) || ['flotte', 'tonte', 'porte', 'tonte', 'gars', 'pave'], k = W[H.ete.i % W.length], i = R.findIndex((r) => r.k === k); H.ete.cur = Math.max(0, i); };
Q.convoy = () => { startConvoy(); let n = 0; while (G.conv && n++ < 60000) { Truck.x = clamp(G.conv.s.x + G.conv.s.dir * 500, 150, 3700); Truck.y = yo(Truck.x) + (G.conv.s.dir > 0 ? 345 : 183); Truck.v = 0; Q.frame(); } const r = G.convR; for (let q = 0; q < 60; q++) Q.frame(); Q.tap('x'); for (let q = 0; q < 30; q++) Q.frame(); return r; };
Q.ready = () => { for (let i = 0; i < 90 && ((H.lt != null && H.t - H.lt < 0.27) || (G.lastST != null && G.t - G.lastST < 0.45)); i++) Q.frame(); };
Q.pick = (k) => { Q.ready(); for (let i = 0; i < 12 && spots()[H.sel].k !== k; i++) Q.tap('right'); Q.tap('x'); if (k === 'go' && G.state === 'hub' && H.sureGo) Q.tap('x'); Q.ready(); };   // open a spot of the kitchen
Q.row = (i) => { for (let n = 0; n < 40 && H.cur !== i && hubRows().length; n++) Q.tap('down'); };
Q.buy = (key) => { let t = -1, i = -1; TABS.forEach(([k], q) => { const j = tabRows(k).findIndex((r) => r.k === key); if (j >= 0) { t = q; i = j; } }); if (t < 0) return false; const r = tabRows(TABS[t][0])[i], c = cr(), has = () => r.t ? c.tks.some((z) => z.k === key) : r.u ? own(key) : myT().g[GEARS[key].sl] === key; if (has() || c.cash < r.cost || (r.g && !fits(key, myT())) || (r.t && c.tks.length >= TMAX)) return false; Q.pick('cata'); for (let q = 0; q < 8 && H.tab !== t; q++) Q.tap('r1'); for (let q = 0; q < 12 && H.cur !== i; q++) Q.tap('down'); for (let q = 0; q < 5 && r.g && H.ti !== c.drv; q++) Q.tap('right'); Q.tap('x'); if (!has()) Q.tap('x'); Q.ready(); if (H.open) Q.tap('o'); return has(); };
Q.visit = (P) => { for (let z = 0; z < 40 && H.open === 'visite'; z++) { for (let q = 0; q < 40; q++) Q.frame(); if (H.vs < 4) { Q.tap('x'); continue; } const w = PK3.indexOf((P && P.path) || 'cle'); for (let q = 0; q < 3 && H.cur !== w; q++) Q.tap('right'); Q.tap('x'); } };
Q.night = () => { const s = G.st, c = cr(), h = c && c.hist[c.hist.length - 1]; return { state: G.state, min: G.min | 0, doors: World.clients.length, green: s.done, passes: s.passes, grades: (Rw.grades || []).join('/'), chain: Rw.best || 0, bets: s.bets || 0, side: s.sideN, hits: s.hits, by: s.hitsBy && s.hitsBy.join('/'), claims: s.claims, garage: +(s.garage || 0).toFixed(2), L: +s.litres.toFixed(1), km: +s.km.toFixed(2), top: Math.round(s.top), net: +nightNet(s).toFixed(2), cash: c ? c.cash : +G.cash.toFixed(2), rep: +G.rep.toFixed(2), left: (G.left || []).length, trophies: trN(), realMin: +(Q.t / 60).toFixed(1), missed: Q.stat.missed || 0, unstuck: Q.unstuck || 0, small: Pace.log.filter((q) => q[1] > 0).length, err: Q.err.slice(0, 3), gerr: G.err || '' }; };
// play one night with a policy P: { turn() -> does something and returns, ... }. Returns the stats. Stops at the report
Q.playNight = (P, o = {}) => { Q.t = 0; Q.stat = {}; Q.unstuck = 0; let guard = 0; while (G.state === 'play' && Q.t < (o.max || 1500)) { const t0 = Q.t; if (G.pause) { Q.tap('o'); continue; } if (G.modal || G.list) { Q.handle(P); if (G.modal || (G.list && !P.keepList)) { Q.frame(); } continue; } if (G.skip > 0) { Q.clear(); Q.frame(); continue; } P.turn(); if (Q.t === t0) { Q.clear(); Q.frame(); if (++guard > 200000) break; } } Q.clear(); if (G.state === 'dawn') Q.dawn(); return Q.night(); };
Q.dawn = () => { const full = Math.random() < 0.3; for (let i = 0; i < 1500 && G.state === 'dawn'; i++) { if (i % 60 === 0) { if (typeof Q.drawDawn === 'function') Q.drawDawn(); } if (!full && i > 40 && i % 30 === 0) Q.tap('x'); else if (full && Dw.i >= Dw.tour.length && Dw.st > 1) Q.tap('x'); else Q.frame(); } };
// the plain good player, for a start
Q.basic = (o = {}) => ({ turn() { const c = Q.nearest(Q.todo().filter((q) => !(q._skip > G.min))); if (c) { const r = Q.door(c, { passes: o.passes || 1, P: this }); if (r === 'failed') c._skip = G.min + 25; return; } const w = Q.nearest(Q.mine().filter((q) => q.m > 0.75)); if (w && G.snowRate) { Q.goX(w.gap.x + 28 - 90, { P: this, v: 3 }); } Q.wait(3); } });
})();
