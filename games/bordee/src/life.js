// ── THE NEIGHBOURHOOD · everybody who isn't in a truck ────────────────────────────────────
// Folks on the sidewalks, a cyclist in a snowstorm, cars that drive by, park and leave, deliveries, a man digging his car out,
// stores closing, lives behind the windows, one loud party with snowballs, and some nights a drunk who doesn't make the curve.
// Nobody on foot can be hurt: they jump. Heights are street heights (before the bend); yo(x) is added when drawing.
const L = { peds: [], bikes: [], balls: [], splats: [], screen: [], shops: [], ev: {}, party: null };
const COATS = [[40, 60, 120], [150, 40, 44], [70, 96, 70], [120, 84, 50], [90, 70, 120], [190, 150, 70], [60, 62, 72], [176, 96, 60]], HATS = [[200, 40, 40], [40, 90, 170], [240, 236, 226], [60, 120, 70], [230, 160, 40], [40, 36, 40]];
const rn = (a, b) => a + Math.random() * (b - a), any = (a) => a[Math.random() * a.length | 0], near2 = (x, y, r) => Math.hypot(x - Truck.x, y + yo(x) - Truck.y) < r, offView = (x, m = 80) => x < G.camX - m || x > G.camX + VW + m;
const hearing = (x, r = 700) => clamp(1 - Math.abs(x - Truck.x) / r, 0, 1);
const quiet = () => !!G.conv || (G.min > 268 && G.min < 376);   // the city plow is due: no traffic
// how bad it is out: 0 a calm evening, 1 nobody is out who doesn't have to be (a real storm, the blackout, the small hours)
const rough = () => clamp(Math.max(((G.snowRate || 0) - 1.6) / 2, (G.fell - 12) / 14, typeof blackout === 'function' ? blackout() : 0), 0, 1), bikeable = () => G.fell < 5 && (G.snowRate || 0) < 1.3 && (G.min < 130 || G.min > 450) && !(typeof blackout === 'function' && blackout() > 0) && !G.conv;
function resetLife() { Dn.on = false; Dn.B = [];
  Object.assign(L, { peds: [], bikes: [], balls: [], splats: [], screen: [], ev: {}, party: null, wreck: null, coon: null, dodged: 0, spawnT: 0, bikeT: rn(4, 14), carT: rn(5, 12), parkT: rn(12, 24), foodT: rn(16, 40), digT: rn(6, 16), hornN: 0, cinema: 0 });
  L.shops = (Bake.shops || []).map((s, i) => ({ ...s, at: /TAVERNE|BAR/.test(s.name) ? 300 : 12 + ((s.x * 7 + i * 31) % 88), shut: false }));
  if (window.__calm) return;
  const B = World.buildings.filter((b) => !b.shop && b.w > 100 && b.x > 500 && b.x < WW - 600); if (B.length && Math.random() < 0.85) { const b = any(B), t = rn(55, 95); L.party = { b, x: b.x + b.w / 2, from: t, to: Math.min(262, t + rn(120, 160)), on: false }; }
  if (Math.random() < 0.85) L.drunkAt = rn(105, 205);
}
// shouts come out of a shuffled bag: you hear them all before one comes back
const BAG = {}; function shout(k) { if (!BAG[k] || !BAG[k].length) BAG[k] = T(k).slice().sort(() => Math.random() - 0.5); return BAG[k].pop(); }
// ── people: each one has a list of things to do ──
function ped(x, y, q, o = {}) { const p = Object.assign({ x, y, q, sp: rn(17, 25), coat: any(COATS), hat: any(HATS), t: rn(0, 9), dv: 0, face: 1, white: 0 }, o); L.peds.push(p); return p; }
const go = (x, y) => ({ go: [x, y] }), wait = (t, a) => ({ wait: t, anim: a }), act = (f) => ({ act: f });
const sideY = (n) => n ? rn(157, 168) : rn(361, 371);
function doorNear(x, r = 500) { const D = (Bake.doors || []).filter((d) => Math.abs(d - x) < r); return D.length ? any(D) : null; }
function stoopNear(x, r = 500) { const D = (Bake.stoops || []).filter((d) => Math.abs(d - x) < r); return D.length ? any(D) : null; }
function homeOf(x) { const n = Math.random() < 0.6, d = n ? doorNear(x, 700) : stoopNear(x, 700); if (d != null) return [d, n ? 151 : 384]; const e = doorNear(x, 1200); return e != null ? [e, 151] : [x < WW / 2 ? -40 : WW + 40, 163]; }
function walkBy() {
  const n = Math.random() < 0.55, dir = Math.random() < 0.5 ? 1 : -1, y = sideY(n), x = clamp(dir > 0 ? G.camX - 60 : G.camX + VW + 60, 4, WW - 4), r = curfew() ? 0.1 : rough() > 0.6 ? Math.random() * 0.5 : Math.random(), end = dir > 0 ? WW + 40 : -40;
  if (r < 0.2) ped(x, y, [go(end, y)], { dog: { x: x - dir * 14, c: any([[120, 80, 40], [40, 36, 34], [210, 190, 150]]) }, kind: 'dog' });
  else if (r < 0.32 && G.min > 60) ped(x, y, [go(end, y)], { drunk: true, sp: 14 });
  else if (r < 0.5) { const d = homeOf(x + dir * 500), c = any(COATS); ped(x, sideY(d[1] < 200), [go(d[0], sideY(d[1] < 200)), go(d[0], d[1])], { bag: true, coat: c }); }
  else if (r < 0.66) { const c = any(HATS); const a = ped(x, y, [go(end, y)], { sp: 16, hat: c }); ped(x - dir * 13, y + (y < 260 ? 5 : -5), [go(end, y + (y < 260 ? 5 : -5))], { sp: a.sp }); }   // two friends, side by side
  else ped(x, y, [go(end, y)]);
}
function stepOut() {   // somebody comes out: a smoke on the stoop, a broom on the stairs, or off to work
  if ((curfew() && Math.random() < 0.8) || Math.random() < rough() * 0.9) return;
  const d = doorNear(G.camX + rn(80, VW - 80), 300); if (d == null) return; const r = Math.random();
  if (r < 0.4) ped(d, 151, [go(d + 6, 155), wait(rn(8, 16), 'smoke'), go(d, 151)], { hat: null }); else if (r < 0.75) ped(d, 151, [go(d + 5, 156), wait(rn(8, 15), 'sweep'), go(d, 151)]); else { const e = d + any([-1, 1]) * 900; ped(d, 151, [go(d, 163), go(e < WW / 2 ? -40 : WW + 40, 163)], { bag: true }); }
}
// What a walker goes around: parked cars, poles, trees, hydrants, garbage cans, cones, the fence of a construction site. Returns
// null when the next step is free, or the way to step sideways. Heights here are street heights (before the bend).
function pedBlock(p, nx, ny, gx, gy) {
  const side = (cx, cy, hw, hh) => { if (Math.abs(nx - cx) >= hw || Math.abs(ny - cy) >= hh) return null; if (Math.abs(p.x - cx) < hw - 1.5 && Math.abs(p.y - cy) < hh - 1.5) { const ex = hw - Math.abs(p.x - cx), ey = hh - Math.abs(p.y - cy); return ex < ey ? [Math.sign(p.x - cx) || 1, 0] : [0, Math.sign(p.y - cy) || 1]; }   // already inside: straight out the nearest side
    if (Math.abs(gy) > Math.abs(gx)) { const k = p.sid || (p.sid = (k0 => k0 || 1)(Math.sign(p.x - cx))); return [k, 0]; } const k = (cy < 264 ? (p.y <= cy ? -1 : 1) : (p.y >= cy ? 1 : -1)); return [0.25 * Math.sign(gx), k]; };
  for (const c of World.cars) { if (c.x < 0 || Math.abs(c.x + c.w / 2 - nx) > c.w / 2 + 12) continue; const o = yo(clamp(c.x + c.w / 2 | 0, 0, WW - 1)), S = side(c.x + c.w / 2, c.y + c.h / 2 - o, c.w / 2 + 4, c.h / 2 + 5); if (S) return S; }
  for (const A of [World.poles, World.hydrants, World.cans]) for (const q of A) { if (q.down || q.fly || Math.abs(q.x - nx) > 12) continue; const o = A === World.poles ? 0 : 0, S = side(q.x, (q.y0 != null ? q.y0 : q.y - yo(clamp(q.x | 0, 0, WW - 1))) , 5, 5); if (S) return S; }
  for (const t of World.trees) { if (Math.abs(t.x - nx) > 12) continue; const S = side(t.x, t.y, 5, 5); if (S) return S; }
  for (const c of Cny.cones) { if (c.flat || Math.abs(c.x - nx) > 10) continue; const S = side(c.x, c.y - yo(clamp(c.x | 0, 0, WW - 1)), 4, 4); if (S) return S; }
  for (const s of Cny.sites) { if (nx < s.x - 8 || nx > s.x + s.w + 8) continue; const R = siteRect(s), S = side(R[0] + R[2] / 2, R[1] + R[3] / 2, R[2] / 2 + 4, R[3] / 2 + 4); if (S) return S; }
  p.sid = 0; return null;
}
function pedStep(p, dt) {
  p.t += dt; p.white = Math.max(0, p.white - dt); p.say = p.say && p.say.t > dt ? { ...p.say, t: p.say.t - dt } : null;
  // out of the way: people see a plow coming, and they jump
  const P = Truck, X = p.x, Yp = p.y + yo(p.x), c = Math.cos(P.th), s = Math.sin(P.th), dx = X - P.x, dy = Yp - P.y, al = dx * c + dy * s, la = -dx * s + dy * c, mv = P.v, front = 60 + Math.max(0, mv) * 11, back = -52 - Math.max(0, -mv) * 14;
  if (!p.ride && Math.abs(la) < 30 && al < front && al > back) {
    const fast = Math.abs(mv) > 1.2; if (fast && p.dv <= 0 && al < 60 + mv * 7) { p.say = { s: shout('heille'), t: 1.7 }; bump('dodge'); Audio.tone(rn(380, 560), 0.16, 'triangle', 0.05, 1.3); }
    if (fast) p.dv = 0.5; const sg = la >= 0 ? 1 : -1, v = fast ? 125 : 45; let nx = p.x - s * sg * v * dt, ny = p.y + c * sg * v * dt; if (ny < 151 || ny > 384) { ny = clamp(ny, 151, 384); nx += c * Math.sign(mv || 1) * Math.max(60, Math.abs(mv) * 17) * dt; } p.x = nx; p.y = ny; return;
  }
  // honked at: off the road, or at least out of the headlights
  if (p.sc > 0) { p.sc -= dt; const d = p.scY - p.y; p.anim = 'walk'; if (p.scX != null && Math.abs(p.scX - p.x) > 2) { p.face = Math.sign(p.scX - p.x); p.x += p.face * Math.min(Math.abs(p.scX - p.x), 85 * dt); return; } if (Math.abs(d) > 1.5) { p.y += Math.sign(d) * Math.min(Math.abs(d), 85 * dt); return; } if (p.sc > 0.1 && p.q[0] && p.q[0].go && p.q[0].go[1] > 176 !== p.scY > 260) return; }
  for (const a of G.agents) if ((a.kind === 'chen' || a.kind === 'plow' || a.kind === 'auto' || a.kind === 'crew') && Math.abs(a.v) > 0.5) { const ax = (p.x - a.x) * a.dir; if (ax > -a.w / 2 && ax < a.w / 2 + 46 && Math.abs(Yp - a.y) < a.h / 2 + 9 && a !== p.own) { p.y += (Yp > a.y ? 1 : -1) * 60 * dt; p.y = clamp(p.y, 151, 384); return; } }
  p.dv = Math.max(0, p.dv - dt);
  // a blade throwing snow buries whoever stands on the wrong side of it
  if (P.down && mv > 2.2 && Math.abs(P.ang) > 0.12 && al > 0 && al < 120 && la * Math.sign(P.ang) > 26 && la * Math.sign(P.ang) < 96 && P.load > 0.02 && p.white <= 0) { p.white = 5; p.say = { s: any(T('burr')), t: 1.6 }; bump('shower'); if (p.party) { ach('revanche'); p.cool = 9; } puff('snow', p.x, Yp, 16, 60, 0.7); }
  const k = p.q[0]; if (!k) { p.gone = true; return; }
  if (k.go) { const gx = k.go[0] - p.x, gy = k.go[1] - p.y, d = Math.hypot(gx, gy), v = p.sp * (p.run ? 2.4 : 1) * (p.white ? 0.5 : 1) * dt; p.anim = 'walk'; if (Math.abs(gx) > 1) p.face = Math.sign(gx); if (d <= v) { p.x = k.go[0]; p.y = k.go[1]; p.q.shift(); } else { const nx = p.x + gx / d * v, ny = p.y + gy / d * v, S = d > 16 && !p.ride ? pedBlock(p, nx, ny, gx, gy) : null; if (S) { p.x += S[0] * v; p.y = clamp(p.y + S[1] * v, 151, 384); } else { p.x = nx; p.y = ny; } if (p.drunk && !S) p.y = clamp(p.y + Math.sin(p.t * 1.7) * 14 * dt, 153, 382); } }
  else if (k.act) { p.q.shift(); k.act(p); }
  else { p.anim = k.anim; k.wait -= dt; if (k.tick) k.tick(p, dt); if (k.wait <= 0) p.q.shift(); }
  if (p.dog) { const D = p.dog, tx = p.x + p.face * 15 + Math.sin(p.t * 0.9) * 7, ty = p.y + 4 + Math.sin(p.t * 1.3) * 3; D.x = lerp(D.x, tx, clamp(dt * 3, 0, 1)); D.y = lerp(D.y == null ? p.y : D.y, ty, clamp(dt * 3, 0, 1)); if (near2(p.x, p.y, 110)) { if (Math.random() < dt * 0.7) { Audio.tone(300, 0.09, 'sawtooth', 0.06, 0.6); Audio.tone(280, 0.09, 'sawtooth', 0.06, 0.6, 0.14); p.say = { s: 'Wouf !', t: 0.9 }; } if (Math.abs(mv) < 0.3) { p.pet = (p.pet || 0) + dt; if (p.pet > 2) ach('chien'); } } }
}
// ── cars that go somewhere ──
function autoCol(o = {}) { const col = o.col || carHue(any(CARC)), roof = o.roof || (!ageNow() && Math.random() < 0.5 ? [232, 228, 214] : col.map((v) => v * 0.85)); return { col, roof }; }
function addAuto(dir, o = {}) {   // it drives itself in agentStep, like the city's machines but polite
  const c = autoCol(o), w = o.w || 84, a = Object.assign({ kind: 'auto', x: dir > 0 ? -90 : WW + 90, y0: dir > 0 ? LANE_S : LANE_N, dir, w, h: 28, vmax: rn(5, 7.5), v: 5, ang: 0, half: 0, honk: 0, solid: true, o: 0, th: 0, mode: 'go', col: c.col, roof: c.roof }, o);
  a.spr = a.spr || carSprite({ w, h: 28, col: c.col, roof: c.roof, dir }); a.y = a.y0 + yo(a.x) + a.o; a.goal = 0; const hy = hockOf(Math.min(2039, yearNow())); if (yearNow() >= 1990 && 'CFsq'.includes(hy || 'x') && Math.random() < 0.3) a.flag = 1; G.agents.push(a); return a;
}
const laneFree = (dir) => !G.agents.some((a) => (a.kind === 'auto' && a.dir === dir) || (a.kind === 'stuck' && (a.y - yo(a.x) > 264) === dir > 0) || a.kind === 'plow' || (a.kind === 'wreck' && Math.abs(a.y - yo(a.x) - (dir > 0 ? LANE_S : LANE_N)) < 34) || (a.kind === 'bad' && a.dbl && dir < 0));
// a parked car's cells: free them when it leaves, take them when one arrives
function carCells(x, y, w, h, f) { for (let cy = y / CS | 0; cy < (y + h) / CS; cy++) for (let cx = x / CS | 0; cx < (x + w) / CS; cx++) if (cx >= 0 && cx < GW && cy >= 0 && cy < GH) f(cy * GW + cx); }
function unpark(c) { carCells(c.x - 2, c.y - 2, c.w + 4, c.h + 4, (i) => { if (Snow.M[i] === 2 && World.cars[Snow.CID[i]] === c) { Snow.M[i] = 0; Snow.D[i] = 1.5; } }); c.home = { x: c.x, y: c.y }; c.x = -9999; c.fall = c.thrown = c.mine = 0; }
function repark(c, a) { c.x = c.home.x; c.y = c.home.y; c.fall = c.thrown = 0; c.marks = null; c.dmg = 0; c.col = a.col; c.roof = a.roof; c.seed = 1 + Math.random() * 1e6 | 0; c.spr = carSprite(c); c.cap = capSprite(c, 0); c.mound = capSprite(c, 9); carCells(c.x + 1, c.y + 1, c.w - 2, c.h - 2, (i) => { if (!Snow.M[i]) { Snow.M[i] = 2; Snow.CID[i] = World.cars.indexOf(c); Snow.D[i] = 0; } }); c.home = null; }
function lanePast(c, dir, len) {   // is the curb empty for a while in front of (or behind) this car?
  const x0 = dir > 0 ? c.x + c.w : c.x - len, x1 = x0 + len; if (x0 < 20 || x1 > WW - 20) return false; for (let x = x0 + 3; x < x1; x += 6) for (const y of [c.y + 3, c.y + 14, c.y + 25]) { const i = cellAt(x, y); if (i < 0 || Snow.M[i]) return false; } return !World.clients.some((k) => k.car && k.gap.x + 56 > x0 && k.gap.x < x1 && (k.gap.side === 's') === c.y > 260); }
const curbCars = () => World.cars.filter((c) => !c.vertical && c.x > 0);
function leaveCar(c) {   // pull out and go
  const dir = c.dir, y0 = dir > 0 ? LANE_S : LANE_N, x = c.x + c.w / 2, y = c.y + c.h / 2, spr = c.spr, col = c.col, roof = c.roof, w = c.w; if (blockedBox(x, y, w, 30) || G.agents.some((a) => a.solid && (a.x - x) * dir > -260 && (a.x - x) * dir < 320 && Math.abs(a.y - yo(a.x) - y0) < 40)) return false; unpark(c); addAuto(dir, { x, y0, o: y - y0 - yo(x), v: 0, vmax: 6, w, spr, col, roof, slow: 2 }); bump('left'); return true;
}
const blockedBox = (x, y, w, h) => truckPts(Truck.x, Truck.y, Truck.th, Truck.ang).some(([a, b]) => Math.abs(a - x) < w / 2 + 6 && Math.abs(b - y) < h / 2 + 6);
function digOut() {   // a man, a shovel, and a car under the snow
  const c = any(curbCars().filter((k) => !k.dig && !offView(k.x + k.w / 2, -60) && k.fall + k.thrown > 3)); if (!c) return; const n = c.y < 260, d = homeOf(c.x), cy = c.y - yo(c.x + c.w / 2), yw = n ? 170 : 358, cx = c.x + c.w / 2; c.dig = 1;
  const dig = (sx) => ({ wait: rn(4, 6), anim: 'shovel', tick: (p, dt) => { const k = Math.pow(0.72, dt); c.fall *= k; c.thrown *= k; if (Math.random() < dt * 2.2) { const ry = cy + (n ? 46 : -18); deposit(sx + rn(-14, 14), ry + yo(sx), 0.012, 8, 't'); for (let q = 0; q < 5; q++) G.parts.push({ kind: 'snow', x: p.x, y: p.y + yo(p.x), vx: rn(-26, 26), vy: (n ? 1 : -1) * rn(50, 95), t: 0.5, t0: 0.5 }); } } });
  const out = lanePast(c, c.dir, 130) && Math.random() < 0.75;
  ped(d[0], n ? 151 : 384, [go(c.x - 5, yw), dig(c.x + 8), go(cx, yw), dig(cx), go(c.x + c.w + 5, yw), dig(c.x + c.w - 8), act(() => { c.fall = Math.min(c.fall, 0.4); c.thrown = 0; c.mine = 0; c.dug = G.t; }), ...(out ? [go(cx, n ? 176 : 352), wait(1.5, 'in'), act((p) => { if (!leaveCar(c)) p.q.push(go(cx, yw), go(d[0], n ? 151 : 384)); })] : [wait(2, 'proud'), go(d[0], n ? 151 : 384)])], { shovel: true, kind: 'dig' });
}
function comeHome() {   // somebody takes an empty spot and walks in
  const free = World.cars.filter((c) => c.x < 0 && c.home), c = any(free.filter((k) => { const t = { x: k.home.x, y: k.home.y, w: k.w, h: k.h }; return lanePast(t, -k.dir, 125); })); if (!c || !laneFree(c.dir)) return false;
  const a = addAuto(c.dir, { w: c.w, slot: c }); a.goal = 0; return true;
}
function deliver() {   // hot chicken, double-parked with the flashers on
  const dir = any([1, -1]); if (!laneFree(dir)) return; const n = dir < 0, tx = clamp(Truck.x + dir * rn(-100, 420), 300, WW - 300), d = n ? doorNear(tx, 260) : tx; if (d == null) return;
  const a = addAuto(dir, { col: [244, 200, 40], roof: [250, 250, 240], w: 72, food: true, stopX: d - dir * 6, tgt: 0 });
  a.onStop = () => { a.hold = true; ped(a.x, n ? 204 : 324, [go(d, n ? 160 : 372), go(d, n ? 151 : 384), wait(rn(3, 5), 'in'), act((p) => { p.box = false; if (near2(p.x, p.y, 260)) ach('poulet'); if (hearing(d) > 0.4) Audio.tone(988, 0.12, 'triangle', 0.05); }), go(d, n ? 160 : 372), go(a.x, n ? 204 : 324), act(() => { a.hold = false; a.stopX = null; })], { box: true, run: true, own: a, hat: [240, 200, 40], coat: [200, 40, 40] }); };
}
// ── the party ──
function partyStep(dt) {
  const q = L.party; if (!q || G.conv) return; const m = G.min;
  if (!q.on && !q.over && m > q.from) { q.on = true; q.cars = [];
    for (let k = 0; k < 7; k++) ped(q.x + rn(-60, 60), 152, [go(q.x + rn(-95, 95), rn(156, 171)), wait(9999, 'dance')], { party: true, cool: rn(1, 5), hat: Math.random() < 0.7 ? any(HATS) : null });
    // parked like nobody else lives here: one double-parked, one across a driveway
    const put = (x, y0, o, blk) => { const y = y0 + yo(x) + o; if (Math.abs(x - Truck.x) < 170 && Math.abs(y - Truck.y) < 90) return; if (G.agents.some((a) => Math.abs(a.x - x) < 110 && Math.abs(a.y - y) < 40)) return; const c = autoCol(), a = { kind: 'bad', dbl: !blk, x, y0, o, y, dir: -1, w: 84, h: 28, v: 0, vmax: 6, ang: 0, half: 0, honk: 0, solid: true, th: 0, col: c.col, roof: c.roof, spr: carSprite({ w: 84, h: 28, col: c.col, roof: c.roof, dir: -1 }), honks: 0 }; G.agents.push(a); q.cars.push(a); };
    put(clamp(q.x + any([-1, 1]) * rn(70, 130), 200, WW - 200), LANE_N, -14, false);
    const gs = World.gaps.filter((g) => g.side === 'n' && Math.abs(g.x - q.x) < 900 && !curbCars().some((c) => c.y < 260 && c.x < g.x + 74 && c.x + c.w > g.x - 18)).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x)); if (gs[0]) put(gs[0].x + 28, LANE_N, 190 - LANE_N, true);
  }
  if (!q.on) return;
  if (m > q.to) { q.on = false; q.over = true; let k = 0; for (const p of L.peds) if (p.party) { p.party = false; p.drunk = Math.random() < 0.6; const d = homeOf(p.x + any([-1, 1]) * 500); p.q = [wait(k++ * 0.8, 'dance'), go(d[0], sideY(true)), go(d[0], d[1])]; } for (const a of q.cars) freeBad(a); return; }
  const h = hearing(q.x, 800); q.beat = (q.beat || 0) - dt; if (q.beat <= 0) { q.beat += 0.48; if (q.beat < 0) q.beat = 0.48; if (h > 0.05) { Audio.tone(62, 0.2, 'sine', 0.3 * h * h, 0.6); q.n = (q.n || 0) + 1; if (q.n % 2) Audio.tone([220, 262, 294, 262][(q.n >> 1) % 4], 0.13, 'square', 0.018 * h); } }
  for (const p of L.peds) if (p.party && !p.white) { p.cool -= dt; if (p.cool <= 0) { const d = Math.hypot(p.x - Truck.x, p.y + yo(p.x) - Truck.y); p.cool = rn(1.6, 4.5) * (q.mad ? 0.45 : 1); if (d < 330 && d > 50) toss(p, Truck.x + Math.cos(Truck.th) * Truck.v * 8 + rn(-26, 26), Truck.y + Math.sin(Truck.th) * Truck.v * 8 + rn(-16, 16), true); else { const o = any(L.peds.filter((r) => r.party && r !== p)); if (o) toss(p, o.x + rn(-10, 10), o.y + yo(o.x), false); } } }
  q.mad = Math.max(0, (q.mad || 0) - dt);
}
function toss(p, tx, ty, us) { const y = p.y + yo(p.x), T0 = clamp(Math.hypot(tx - p.x, ty - y) / 300, 0.25, 1.1); p.throwT = 0.3; p.face = Math.sign(tx - p.x) || 1; L.balls.push({ x: p.x, y, z: 12, vx: (tx - p.x) / T0, vy: (ty - y) / T0, vz: 95 * T0 - 12 / T0, us }); }
function ballsStep(dt) {
  for (const b of L.balls) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 190 * dt; const dx = b.x - Truck.x, dy = b.y - Truck.y, c = Math.cos(Truck.th), s = Math.sin(Truck.th), al = dx * c + dy * s, la = -dx * s + dy * c;
    if (b.us && b.z < 13 && Math.abs(al) < TRK.L / 2 && Math.abs(la) < TRK.W / 2) { b.dead = true; bump('balls'); L.splats.push({ al, la, t: 14, r: rn(2.5, 4.5) }); if (L.splats.length > 16) L.splats.shift(); Audio.thump(0.12); Audio.burst(1400, 1.2, 0.07, 0.25); rumble(0.18, 0.1, 60); puff('snow', b.x, b.y, 8, 50, 0.4); if (al > -4 && Math.random() < 0.4) L.screen.push({ x: rn(150, VW - 150), y: rn(110, VH - 170), r: rn(15, 32), t: 2.6, s: Math.random() * 99 }); }
    else if (b.z <= 0) { b.dead = true; puff('snow', b.x, b.y, 5, 30, 0.3); } }
  L.balls = L.balls.filter((b) => !b.dead); for (const a of [L.splats, L.screen]) for (const q of a) q.t -= dt; L.splats = L.splats.filter((q) => q.t > 0); L.screen = L.screen.filter((q) => q.t > 0);
}
function freeBad(a) { if (a.kind !== 'bad') return; Object.assign(a, { kind: 'auto', mode: 'go', goal: 0, tgt: 0, honk: 0, honks: 0, slow: 2, vmax: 6 }); }
// the horn is a tool here: three honks and the owner comes running
function lifeHorn() {
  dindeHorn(); aideHorn(); const bell = myT().k === 'pompiere' && !G.conv; if (bell) for (let k = 0; k < 5; k++) { Audio.tone(1180, 0.5, 'triangle', 0.13, 0, k * 0.17); Audio.tone(2360, 0.3, 'sine', 0.05, 0, k * 0.17); }  bump('horns'); const t = G.t; L.hornL = (L.hornL || []).filter((q) => t - q < 10); L.hornL.push(t); if (L.hornL.length >= 10) ach('klaxon'); L.honked = true;
  if (L.coon && !L.coon.run && near2(L.coon.x, L.coon.y, 260)) { L.coon.run = true; ach('raton'); }
  // people get out of the way, and have opinions; cars ahead hurry up, a car nose to nose with you backs out
  let said = 0; const P = Truck, c = Math.cos(P.th), s = Math.sin(P.th), ahead = (x, y, r) => { const dx = x - P.x, dy = y - P.y, al = dx * c + dy * s, la = -dx * s + dy * c; return al > -70 && al < r && Math.abs(la) < 58; };
  for (const p of L.peds) { const Yp = p.y + yo(p.x), d = Math.hypot(p.x - P.x, Yp - P.y); if (d > 340 || p.party || p.anim === 'in') continue; const road = p.y > 173 && p.y < 355, way = ahead(p.x, Yp, 330);
    if (road || way) { const n = p.y < 264; p.scY = n ? rn(155, 166) : rn(363, 374); if (!(p.sc > 0)) rwCount('scoot'); p.sc = 3.5; if (p.shovel) p.sc = 2; if (!road) { p.scX = p.x + (p.x >= P.x ? 1 : -1) * 70; }  else p.scX = null; }
    if (!p.say && said < 3 && Math.random() < (road || way ? 0.75 : 0.3)) { said++; p.say = { s: shout('tasse'), t: 1.9 }; } }
  for (const b of L.bikes) if (Math.hypot(b.x - P.x, b.y + yo(b.x) - P.y) < 340) { if (!(b.pull > 0)) rwCount('scoot'); b.pull = 4; if (!b.say) b.say = { s: shout('tasse'), t: 1.9 }; }
  for (const a of G.agents) if (a.kind === 'auto' && !a.drunk && !a.hold && (ahead(a.x, a.y, bell ? 760 : 420) || (bell && Math.abs(a.x - P.x) < 520))) { if (bell && a.dir * c < 0) a.slow = 3; if (a.dir * c > 0) a.hurry = 5; else if (a.v < 0.6 && a.mode === 'go' && !a.slot) { a.mode = 'leave'; a.mt = 0; } }
  for (const a of G.agents) if (a.kind === 'bad' && Math.hypot(a.x - Truck.x, a.y - Truck.y) < 210) { a.honks++; if (a.honks >= 3 && !a.called) { a.called = true; toast(T('tMove'), 2.4); ped(L.party ? L.party.x : a.x, 152, [go(a.x, a.o < -30 ? 172 : 200), act(() => { freeBad(a); ach('tasse'); })], { run: true, hat: null, own: a, say: { s: 'J\'arrive, j\'arrive !', t: 2 } }); } else if (a.honks < 3) toast(T('tHonk') + ' ' + a.honks + '/3', 1.2); }
  if (L.party && L.party.on && Math.abs(L.party.x - Truck.x) < 330) { L.party.mad = 9; L.party.horn = (L.party.horn || 0) + 1; if (L.party.horn >= 5) ach('pooper'); }
}
// ── the drunk driver ──
function drunkStep(dt) {
  const m = G.min, W = L.wreck;
  if (L.drunkAt && m > L.drunkAt && !W) { if (quiet() || m > 235) { L.drunkAt = 0; return; } const dir = Math.random() < 0.5 ? 1 : -1; if (!laneFree(dir) || Math.abs(Truck.x - (dir > 0 ? 0 : WW)) < 500) return;
    const C = curbCars().filter((c) => c.dir === dir && Math.abs(c.x - Truck.x) < 700 && !c.dig && !World.clients.some((k) => (k.gap.side === 's') === c.y > 260 && Math.abs(k.gap.x + 28 - (dir > 0 ? c.x - 45 : c.x + c.w + 45)) < 62)), c = any(C); if (!c) return; L.drunkAt = 0; L.wreck = { car: c, st: 'in' }; addAuto(dir, { drunk: true, vmax: 9.5, v: 9, x: dir > 0 ? -90 : WW + 90 }); }
  if (!W || W.st !== 'crashed') return; if (near2(W.a.x, W.a.y - yo(W.a.x), 330)) ach('temoin');
  if (!W.police && m > W.t + 7) { const dir = W.a.dir; if (laneFree(dir) || G.agents.every((a) => a === W.a || a.kind !== 'auto')) { W.police = addAuto(dir, { police: true, col: [30, 40, 60], roof: [240, 240, 240], vmax: 8, stopX: W.a.x - dir * 130 }); W.police.onStop = () => { const pc = W.police; pc.hold = true; const D = W.driver; ped(pc.x, pc.y - yo(pc.x) + (dir > 0 ? 18 : -18), [go(D.x - dir * 12, D.y), wait(4, 'talk'), act(() => { D.q = [go(pc.x, pc.y - yo(pc.x))]; }), go(pc.x + dir * 4, pc.y - yo(pc.x)), wait(1, 'in'), act(() => { pc.hold = false; pc.stopX = null; pc.gone1 = true; W.t2 = G.min; })], { coat: [30, 40, 80], hat: [20, 26, 50], own: pc }); }; } }
  if (W.police && W.police.hold && Math.hypot(W.police.x - Truck.x, W.police.y - Truck.y) < 150 && Math.abs(Truck.v) < 0.3) ach('police');
  const a = W.a; if (((W.t2 && m > W.t2 + 14) || m > 300) && (offView(a.x, 120) || m > 312)) { a.done = true; W.st = 'towed'; }
}
function crash(a, car) {   // into a parked car, at a run
  const W = L.wreck, d = a.dir; a.kind = 'wreck'; a.v = 0; a.th += d * 0.28; a.drunk = false; W.st = 'crashed'; W.t = G.min; W.a = a; const x = a.x + d * a.w / 2, y = a.y;
  if (car) { (car.marks = car.marks || []).push({ x: clamp(x - car.x, 2, car.w - 4), y: clamp(y - car.y, 2, car.h - 4), l: 3, r: Math.random() }); car.dmg = 3; car.fall = Math.min(car.fall, 2); car.thrown = 0; }
  (a.marks = a.marks || []).push({ x: d > 0 ? a.w - 6 : 4, y: a.h / 2, l: 3, r: Math.random() }); puff('glass', x, y, 18, 70, 0.9); puff('spark', x, y, 22, 110, 0.6); puff('snow', x, y, 40, 70, 1); const h = hearing(a.x, 1100); if (h > 0.05) { Audio.crunch(3, 'car'); Audio.glass(); G.shake = Math.max(G.shake || 0, 9 * h); rumble(0.8 * h, 0.9 * h, 350); } toast(T('tCrash'), 3.2);
  W.driver = ped(a.x - d * 10, a.y - yo(a.x) + (d > 0 ? -22 : 22), [wait(1.2, 'in'), go(a.x - d * 40, a.y - yo(a.x) + (d > 0 ? -26 : 26)), wait(9999, 'sway')], { drunk: true, sp: 11, hat: null, coat: [70, 60, 56], own: a, say: { s: any(T('drunk')), t: 4 } });
}
function drunkHitsUs(a) { puff('glass', a.x + a.dir * 40, a.y, 14, 60, 0.8); Audio.crunch(2, 'car'); G.shake = 9; rumble(1, 1, 400); hurt(Math.cos(Truck.th) * a.dir > 0 ? 'body' : 'front', 0.12); G.cash += 15; G.st.tips += 15; toast(T('tDrunkUs') + ' +' + money(15), 4); ach('place'); }
// ── the hook inside agentStep: what a car does beyond "drive on and don't touch the truck" ──
function autoBrain(a, dt, vt) {
  const P = Truck; if (a.hold) return 0; { const D = dindeAhead(a); if (D < 90) { if (Math.random() < dt * 0.14) { Audio.tone(330, 0.3, 'square', 0.05 * hearing(a.x)); Dn.look = Math.max(Dn.look, 0.8); } vt = D < 16 ? 0 : Math.min(vt, (D - 14) / 16); } } if (a.hurry > 0) { a.hurry -= dt; if (vt > 1) vt *= 1.6; }
  if (a.drunk) { const c = L.wreck.car, D = (c.x + (a.dir > 0 ? 0 : c.w) - a.x) * a.dir - a.w / 2, off = c.y + 14 - a.y0 - yo(c.x + c.w / 2); a.wob = (a.wob || 0) + dt; a.tgt = D < Math.abs(off) * 2 + 60 ? off * 1.15 : Math.sin(a.wob * 2.1) * 20; if ((a.wob * 1.1 | 0) !== ((a.wob - dt) * 1.1 | 0) && Math.random() < 0.4) Audio.tone(300, 0.7, 'sawtooth', 0.05 * hearing(a.x));
    for (const [u, v] of [[a.w / 2 + 3, 0], [a.w / 2, -12], [a.w / 2, 12]]) { const i = cellAt(a.x + a.dir * u, a.y + v); if (i >= 0 && Snow.M[i] === 2) { crash(a, World.cars[Snow.CID[i]]); return 0; } if (i >= 0 && Snow.M[i] === 1) { crash(a, null); return 0; } }
    if (Math.abs((P.x - a.x) * a.dir - a.w / 2 - 30) < 22 && Math.abs(P.y - a.y) < 34) { drunkHitsUs(a); crash(a, null); return 0; } return a.vmax; }
  if (a.slot) { const s = a.slot.home; if (!s) { a.slot = null; return vt; } const sx = s.x + a.slot.w / 2, D = (sx - a.x) * a.dir, off = s.y + 14 - a.y0 - yo(sx); if (D < Math.abs(off) * 1.9 + 70) a.tgt = off; if (D < 6) { if (blockedBox(sx, s.y + 14, a.w, 30)) return 0; const c = a.slot; repark(c, a); a.done = true; c.dig = 1; bump('parked'); const n = c.y < 260, d = homeOf(sx); ped(sx, n ? 176 : 352, [wait(1, 'in'), go(sx, n ? 166 : 362), go(d[0], n ? 163 : 366), go(d[0], n ? 151 : 384)], { bag: Math.random() < 0.6 }); return 0; } return Math.min(vt, Math.max(0.9, D / 38)); }
  if (a.stopX != null) { const D = (a.stopX - a.x) * a.dir; if (D < 3) { if (a.onStop) { const f = a.onStop; a.onStop = null; f(); } return 0; } return Math.min(vt, Math.max(0.8, D / 26)); }
  if (a.slow > 0) { a.slow -= dt; return Math.min(vt, 1.6); }
  return vt;
}
// ── every frame ──
function lifeStep(dt0) {
  const dt = Math.min(0.1, dt0 * (G.fast ? 3 : 1)), m = G.min; partyStep(dt); ballsStep(dt); drunkStep(dt);
  for (const p of L.peds) { pedStep(p, dt); p.throwT = Math.max(0, (p.throwT || 0) - dt); if (!p.party && !p.own && Math.abs(p.x - Truck.x) > 1500) p.gone = true; } L.peds = L.peds.filter((p) => !p.gone);
  for (const b of L.bikes) bikeStep(b, dt); L.bikes = L.bikes.filter((b) => !b.gone);
  shopsStep(); coonStep(dt); dindeStep(dt); histStep(dt); if (m > 312 && m < 376) for (const a of G.agents) if ((a.kind === 'auto' || a.kind === 'bad') && offView(a.x, 130)) a.done = true;   // the City is coming through
  if (window.__calm || G.coach || G.skip > 0) return; const pace = m < 120 ? 1 : m < 210 ? 0.6 : m < 390 ? 0.32 : 1.1;
  const rg = rough(); L.spawnT -= dt * pace * (1 - 0.8 * rg); if (L.spawnT <= 0) { L.spawnT = rn(1.6, 5); if (L.peds.length < 26 - 19 * rg) (Math.random() < 0.66 ? walkBy : stepOut)(); }
  L.bikeT -= dt * pace; if (L.bikeT <= 0) { L.bikeT = rn(26, 60); if (!L.bikes.length && bikeable()) { const dir = any([1, -1]); L.bikes.push({ x: clamp(dir > 0 ? G.camX - 70 : G.camX + VW + 70, 0, WW), y: dir > 0 ? 314 : 214, y0: dir > 0 ? 314 : 214, dir, v: rn(52, 72), t: 0, coat: any(COATS), hat: any(HATS) }); } }
  if (!quiet()) { const door = m > 262 && m < 380;
    L.carT -= dt * pace; if (L.carT <= 0 && !door) { L.carT = rn(9, 22); const dir = any([1, -1]); if (laneFree(dir) && Math.abs(Truck.x - (dir > 0 ? 0 : WW)) > 350) addAuto(dir, Math.random() < 0.18 ? { taxi: true, col: [40, 40, 46], roof: [236, 232, 220] } : {}); }
    L.foodT -= dt * pace; if (L.foodT <= 0 && m < 200) { L.foodT = rn(50, 95); deliver(); }
    L.parkT -= dt * pace; if (L.parkT <= 0) { L.parkT = rn(16, 34); if (Math.random() < (World.cars.filter((c) => c.home && c.x < 0).length > 1 ? 0.35 : 0.7) || !comeHome()) { const c = any(curbCars().filter((k) => !k.dig && !offView(k.x, 300) && k.fall + k.thrown < 7 && lanePast(k, k.dir, 130))); if (c && laneFree(c.dir)) { c.dig = 1; const n = c.y < 260, d = homeOf(c.x), cx = c.x + c.w / 2; ped(d[0], d[1] < 200 === n ? d[1] : n ? 151 : 384, [go(cx, n ? 168 : 360), go(cx, n ? 175 : 353), wait(1.5, 'in'), act(() => leaveCar(c))], {}); } } } }
  L.digT -= dt * pace; if (L.digT <= 0) { L.digT = rn(20, 42); if (L.peds.filter((p) => p.shovel).length < 3 && rg < 0.7 && !G.conv) digOut(); }
  for (const c of World.cars) if (c.dug && (c.mine || 0) > 3) { c.dug = 0; ach('rebouche'); const p = L.peds.find((q) => q.kind === 'dig' && Math.abs(q.x - c.x) < 260); if (p) p.say = { s: any(T('burr')), t: 2.4 }; }
  const M = G.agents.find((a) => a.kind === 'milk'); if (M && Math.hypot(M.x - Truck.x, M.y - Truck.y) < 130 && Math.abs(Truck.v) < 1) ach('lait');
  // a free movie: stop in front of a window where they dance
  if (Math.abs(Truck.v) < 0.2 && !G.modal) { L.cinema += dt; if (L.cinema > 8 && (Bake.wins || []).some((w) => w.lit && Math.abs(w.x - Truck.x) < 90 && winDo(w) === 3)) ach('cinema'); } else L.cinema = 0;
}
function bikeStep(b, dt) {
  b.t += dt; const P = Truck, X = b.x, Yb = b.y + yo(X), c = Math.cos(P.th), s = Math.sin(P.th), dx = X - P.x, dy = Yb - P.y, al = dx * c + dy * s, la = -dx * s + dy * c; let v = b.v;
  if (Math.abs((P.x - X) * b.dir - 60) < 70 && Math.abs(Yb - P.y) < 34) { v *= 0.35; b.y += (Yb < P.y ? -1 : 1) * 40 * dt; if (Math.random() < dt * 1.6) { Audio.tone(1900, 0.18, 'sine', 0.07); Audio.tone(1900, 0.2, 'sine', 0.06, 0, 0.16); } } else if (b.pull > 0) { b.pull -= dt; b.y = lerp(b.y, b.y0 < 264 ? 196 : 332, clamp(dt * 2.5, 0, 1)); } else b.y = lerp(b.y, b.y0, clamp(dt * 1.4, 0, 1));
  if (Math.abs(la) < 28 && al < 64 + Math.max(0, P.v) * 10 && al > -54 + Math.min(0, P.v) * 12) { const g = la >= 0 ? 1 : -1; b.x -= s * g * 120 * dt; b.y += c * g * 120 * dt; if (!b.yell) { b.yell = true; b.say = { s: shout('heille'), t: 1.7 }; bump('dodge'); } } b.y = clamp(b.y, 200, 328);
  for (const a of G.agents) if (a.solid && Math.abs(a.x - b.x) < a.w / 2 + 26 && Math.abs(a.y - Yb) < a.h / 2 + 9) b.y += (Yb >= a.y ? 1 : -1) * 70 * dt;
  b.y = clamp(b.y, 200, 328); { const nx = b.x + b.dir * 14, o = yo(clamp(nx | 0, 0, WW - 1)); for (const c of World.cars) { if (c.x < 0 || nx < c.x - 6 || nx > c.x + c.w + 6) continue; const cy = c.y + c.h / 2 - o; if (Math.abs(b.y - cy) < c.h / 2 + 8) { b.y += (cy < 264 ? 1 : -1) * 90 * dt; if (Math.abs(b.y - cy) < c.h / 2 + 3) v = 0; } } const P2 = Truck, ty = P2.y - yo(clamp(P2.x | 0, 0, WW - 1)); if ((P2.x - b.x) * b.dir > 0 && (P2.x - b.x) * b.dir < 70 && Math.abs(ty - b.y) < 26 && Math.abs(P2.v) < 1) v = 0; }   // no room to pass: a foot on the ground, and wait
  b.stop = v === 0; if (!bikeable() && !offView(b.x, 40)) b.v = Math.max(b.v, 80); if (!bikeable() && offView(b.x, 90)) b.gone = true;
  const x0 = b.x; b.x += b.dir * v * dt; if (near2(b.x, b.y, 120)) ach('cyclo'); trackLine(x0, Yb, b.x, b.y + yo(b.x), 0.6); if (b.say && (b.say.t -= dt) <= 0) b.say = null; if (b.x < -60 || b.x > WW + 60 || Math.abs(b.x - P.x) > 1600) b.gone = true;
}
function shopsStep() {
  for (const s of L.shops) if (!s.shut && G.min > s.at) { s.shut = true; if (window.__calm) continue; const x = s.x + s.w / 2, bar = s.at === 300; if (Math.abs(x - Truck.x) > 1300) continue; if (near2(x, 160, 210)) ach('ferme');
    for (let k = 0; k < (bar ? 6 : 2); k++) { const d = homeOf(x + any([-1, 1]) * rn(200, 700)); ped(x, 151, [wait(k * 1.4, 'in'), go(x + rn(-14, 14), 157), ...(k === (bar ? 5 : 1) ? [wait(2.5, 'lock')] : []), go(d[0], sideY(d[1] < 200)), go(d[0], d[1])], { drunk: bar, bag: !bar && k === 0, sp: bar ? 13 : 21, say: bar && !k ? { s: '♪ La la laaaa !', t: 4 } : null }); } if (bar && Math.abs(x - Truck.x) < 480) ach('lastcall'); }
}
function coonStep(dt) {
  const c = L.coon; if (!c) { if (!window.__calm && G.min > 150 && G.min < 480 && !L.ev.coon && Math.random() < dt * 0.06) { const k = any(World.cans.filter((q) => !q.fly && Math.abs(q.x - Truck.x) < 420 && !near2(q.x, q.y - yo(q.x), 150))); if (k) { L.ev.coon = 1; L.coon = { x: k.x + 12, y: k.y - yo(k.x) + 10, k, t: 0 }; } } return; }
  c.t += dt; if (!c.run && (near2(c.x, c.y, 85) || c.t > 45)) c.run = true; if (c.run) { c.x += (c.x > Truck.x ? 1 : -1) * 95 * dt; c.y += (c.y < 260 ? -14 : 14) * dt; c.y = clamp(c.y, 153, 382); c.rt = (c.rt || 0) + dt; if (c.rt > 5) L.coon = null; }
}

// ── drawing ──
// a person on the sidewalk: tuque and pompom, scarf, mitts, boots, a coat lit from the left; a dark line all round so they read
// on the snow. The walk has its arms against its legs. Same place and same size as before, four pixels taller for the pompom
const PSCARF = [[226, 190, 60], [90, 170, 170], [236, 236, 236], [200, 70, 50], [240, 220, 180], [120, 190, 120], [230, 140, 190]], PLEGS = [[40, 44, 60], [50, 40, 50], [60, 50, 40], [36, 40, 48], [70, 74, 90]], PPARTS = [];
function pBody(x, y, p, f, sw, dn) {
  const st = p.pst || (p.pst = (() => { const h = lhash((p.coat ? p.coat[0] * 3 + p.coat[1] * 7 + p.coat[2] : 5) + (p.x0 || 0)), h2 = lhash(h * 91 + 3); return { scarf: PSCARF[h * PSCARF.length | 0], legs: PLEGS[h2 * PLEGS.length | 0], long: h2 < 0.3, hair: h < 0.5 ? [70, 46, 30] : [36, 30, 30] }; })());
  const wk = p.anim === 'walk', sn = wk ? Math.sin(p.t * 7) : 0, ph = sn > 0.4 ? 1 : sn < -0.4 ? -1 : 0, W = p.white, K = (q, k = 1) => W ? `rgb(${236 * Math.min(1, k + 0.1) | 0},${242 * Math.min(1, k + 0.1) | 0},${250 * Math.min(1, k + 0.06) | 0})` : `rgb(${Math.min(255, q[0] * k) | 0},${Math.min(255, q[1] * k) | 0},${Math.min(255, q[2] * k) | 0})`;
  const coat = p.coat || [90, 90, 110], hat = p.hat || (W ? [255, 255, 255] : null), n = PPARTS; n.length = 0; const R = (a, b, w, h, c) => n.push(x + a - 4, y + b - 12, w, h, c), tx = sw, ty = dn / 2 | 0, hx = Math.round(sw * 1.5), sit = p.anim === 'sit';
  if (!sit) { R(1 - ph * 1.5 | 0, 14, 3, 5 - (ph > 0 ? 1 : 0), K(st.legs)); R(5 + ph * 1.5 | 0, 14, 3, 5 - (ph < 0 ? 1 : 0), K(st.legs, 0.8)); R(-ph * 2 | 0, 18 + (ph > 0 ? -1 : 0), 4, 2, '#1c1a20'); R(5 + ph * 2 | 0, 18 + (ph < 0 ? -1 : 0), 4, 2, '#1c1a20'); } else { R(1, 15, 8, 3, K(st.legs)); R(8 * (f > 0 ? 1 : 0) - (f > 0 ? 0 : 3), 16, 4, 2, '#1c1a20'); }
  const ch = st.long ? 11 : 9; R(tx, 6 + ty, 9, ch, K(coat)); R(tx, 6 + ty, 3, ch, K(coat, 1.25)); R(7 + tx, 6 + ty, 2, ch, K(coat, 0.68)); R(4 + tx, 7 + ty, 1, 7, K(coat, 0.6)); if (!W) { R(4 + tx, 9 + ty, 1, 1, '#e8d8a0'); R(4 + tx, 12 + ty, 1, 1, '#e8d8a0'); }
  if (!(p.throwT > 0) && p.anim !== 'dance' && p.anim !== 'proud' && p.anim !== 'wave') { R(-2 + tx, 7 + ty + (ph > 0 ? 1 : 0), 2, 6, K(coat, 0.85)); R(9 + tx, 7 + ty + (ph < 0 ? 1 : 0), 2, 6, K(coat, 0.6)); R(-2 + tx, 12 + ty + (ph > 0 ? 1 : 0), 2, 2, K(st.scarf, 0.9)); R(9 + tx, 12 + ty + (ph < 0 ? 1 : 0), 2, 2, K(st.scarf, 0.7)); }
  R(1 + tx, 5 + ty, 7, 2, K(st.scarf)); R((f > 0 ? 6 : 1) + tx, 6 + ty, 2, 4, K(st.scarf, 0.82)); R(2 + hx, 1 + ty, 6, 5, W ? '#f2f6fc' : 'rgb(240,198,164)'); if (!W) { R((f > 0 ? 6 : 2) + hx, 3 + ty, 1, 1, '#2a2020'); R((f > 0 ? 7 : 1) + hx, 4 + ty, 1, 1, 'rgb(226,150,130)'); }
  if (hat) { R(1 + hx, -1 + ty, 8, 3, K(hat)); R(1 + hx, 1 + ty, 8, 1, K(hat, 0.7)); R(2 + hx, -1 + ty, 3, 1, K(hat, 1.3)); R(4 + hx, -3 + ty, 2, 2, '#f4f4f4'); } else { R(2 + hx, ty, 6, 2, K(st.hair)); R((f > 0 ? 2 : 6) + hx, 1 + ty, 2, 3, K(st.hair)); R(1 + hx, 2 + ty, 1, 2, 'rgb(200,60,60)'); R(8 + hx, 2 + ty, 1, 2, 'rgb(200,60,60)'); }   // no tuque: hair, and earmuffs
  ctx.fillStyle = 'rgba(8,8,18,0.88)'; for (let i = 0; i < n.length; i += 5) ctx.fillRect(n[i] - 1, n[i + 1] - 1, n[i + 2] + 2, n[i + 3] + 2); for (let i = 0; i < n.length; i += 5) { ctx.fillStyle = n[i + 4]; ctx.fillRect(n[i], n[i + 1], n[i + 2], n[i + 3]); }
}
function drawPerson(p, cam) {
  const x = Math.round(p.x - cam), bob = p.anim === 'walk' ? Math.abs(Math.sin(p.t * 7)) * 1.5 : 0, y = Math.round(p.y + yo(p.x) - bob), f = p.face || 1; if (p.anim === 'in' || x < -30 || x > VW + 30) return; const F = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, h); };
  const sw = p.drunk ? Math.sin(p.t * 2.2) * 2 | 0 : 0, dn = p.anim === 'dance' ? Math.round(Math.sin(p.t * 6.5) * 2) : 0, coat = p.white ? 'rgb(236,242,250)' : rgb(p.coat), skin = 'rgb(236,196,160)';
  ctx.fillStyle = 'rgba(8,12,30,0.4)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 7 + bob, 6, 2.6, 0, 0, TAU); ctx.fill();
  pBody(x, y, p, f, sw, dn);
  if (p.throwT > 0) F(f > 0 ? 4 : -7, -8, 3, 6, coat); else if (p.anim === 'dance') { F(-6, -6 + dn, 2, 6, coat); F(4, -6 - dn, 2, 6, coat); } else if (p.anim === 'proud' || p.anim === 'wave') F(4, -8, 2, 7, coat);
  if (p.anim === 'smoke') { F(3 * f, -5, 3, 1, '#fff'); if (Math.sin(p.t * 2) > 0.4) { F(6 * f, -9 - (p.t * 3 % 6), 2, 2, 'rgba(210,214,226,0.6)'); } }
  if (p.shovel || p.anim === 'sweep') { const k = p.anim === 'shovel' || p.anim === 'sweep' ? Math.sin(p.t * 5) * 4 : 0; ctx.strokeStyle = 'rgb(150,110,60)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + 3 * f, y - 2); ctx.lineTo(x + (8 + k) * f, y + 6 - k / 2); ctx.stroke(); F((7 + k) * f - 2, 5 - k / 2, 5, 3, p.shovel ? 'rgb(170,176,188)' : 'rgb(200,170,90)'); }
  if (p.torch) { F(6 * f - 1, -10, 2, 9, '#c8a050'); const w = Math.sin(p.t * 14); F(6 * f - 2, -15 + w, 4, 5, '#ff8a2a'); F(6 * f - 1, -14 + w, 2, 3, '#ffe06a'); } if (p.pot) { F(5 * f - 3, -4, 7, 5, '#9aa2ac'); F(5 * f - 4 + Math.sin(p.t * 11) * 3, -8, 2, 6, '#a8703a'); }
  if (p.bag) F(5 * f - 1, 0, 4, 5, 'rgb(176,140,90)'); if (p.box) { F(3 * f - 3, -1, 8, 5, 'rgb(250,246,230)'); F(3 * f - 3, -1, 8, 2, 'rgb(230,60,40)'); }
  if (p.dog && p.dog.y != null) { const dx = Math.round(p.dog.x - cam), dy = Math.round(p.dog.y + yo(p.dog.x)), w = Math.sin(p.t * 9) * 1.5; ctx.strokeStyle = 'rgba(40,30,30,0.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 3 * f, y); ctx.lineTo(dx, dy); ctx.stroke(); const dc = rgb(p.dog.c), dd = rgb(p.dog.c.map((v) => v * 0.6)), hx = dx + (f > 0 ? 3 : -8), R = [[dx - 5, dy - 2, 10, 4, dc], [dx - 5, dy + 1, 10, 1, dd], [hx, dy - 6, 5, 5, dc], [hx + (f > 0 ? 0 : 3), dy - 7, 2, 2, dd], [hx + (f > 0 ? 4 : 0), dy - 3, 1, 1, '#141014'], [hx + (f > 0 ? 3 : 1), dy - 5, 1, 1, '#141014'], [dx - 4 + w, dy + 2, 2, 3, dd], [dx + 2 - w, dy + 2, 2, 3, dd], [dx - 6 * f - (f > 0 ? 0 : 1), dy - 5 + w / 2, 2, 3, dc]]; ctx.fillStyle = 'rgba(8,8,18,.85)'; for (const q of R) ctx.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, q[2] + 2, q[3] + 2); for (const q of R) { ctx.fillStyle = q[4]; ctx.fillRect(Math.round(q[0]), Math.round(q[1]), q[2], q[3]); } }
}
function drawLife(cam) {   // on the street, under the light
  drawDindes(cam); const S = L.peds.slice().sort((a, b) => a.y - b.y); for (const p of S) drawPerson(p, cam);
  for (const b of L.bikes) { const x = Math.round(b.x - cam), y = Math.round(b.y + yo(b.x)), k = b.t * 8, d = b.dir; if (x < -40 || x > VW + 40) continue; ctx.fillStyle = 'rgba(8,12,30,0.4)'; ctx.fillRect(x - 11, y + 7, 24, 3); ctx.strokeStyle = 'rgb(24,26,32)'; ctx.lineWidth = 1.6; for (const w of [-8, 8]) { ctx.beginPath(); ctx.arc(x + w, y + 4, 4.5, 0, TAU); ctx.stroke(); } ctx.strokeStyle = 'rgb(200,50,44)'; ctx.beginPath(); ctx.moveTo(x - 8, y + 4); ctx.lineTo(x - 2 * d, y - 2); ctx.lineTo(x + 8, y + 4); ctx.moveTo(x + 7 * d, y - 3); ctx.lineTo(x + 8 * d, y + 4); ctx.stroke(); ctx.fillStyle = 'rgb(30,30,40)'; ctx.fillRect(x - 1 + Math.cos(k) * 2, y + 1 + Math.sin(k) * 2, 3, 4); ctx.fillStyle = rgb(b.coat); ctx.fillRect(x - 4, y - 9, 8, 9); ctx.fillStyle = 'rgb(236,196,160)'; ctx.fillRect(x - 2 + 2 * d, y - 13, 5, 4); ctx.fillStyle = rgb(b.hat); ctx.fillRect(x - 3 + 2 * d, y - 16, 7, 4); }
  if (L.coon) { const c = L.coon, x = Math.round(c.x - cam), y = Math.round(c.y + yo(c.x)), h = c.run ? Math.sin(c.t * 20) * 2 : Math.sin(c.t * 5); ctx.fillStyle = 'rgb(110,108,112)'; ctx.fillRect(x - 5, y - 3 + h / 2, 10, 6); ctx.fillRect(x + 4, y - 5, 5, 5); ctx.fillStyle = 'rgb(20,20,24)'; ctx.fillRect(x + 5, y - 4, 4, 2); for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? 'rgb(30,30,34)' : 'rgb(150,148,150)'; ctx.fillRect(x - 8 - k * 2, y - 2 - k + h, 2, 4); } }
  for (const b of L.balls) { ctx.fillStyle = 'rgba(8,12,30,0.35)'; ctx.fillRect(b.x - cam - 1, b.y, 3, 2); }
}
function drawSplats() { for (const q of L.splats) { ctx.fillStyle = `rgba(244,248,255,${clamp(q.t / 3, 0, 1)})`; ctx.beginPath(); ctx.arc(q.al, q.la, q.r, 0, TAU); ctx.arc(q.al + 3, q.la - 2, q.r * 0.5, 0, TAU); ctx.fill(); } }   // in the truck's frame
function lifeLights(l, cam) {
  crewLights(l, cam); convLights(l, cam);
  for (const a of G.agents) { if (a.kind !== 'auto' && a.kind !== 'wreck') continue; const x = a.x - cam; if (x < -340 || x > VW + 340) continue; const th = (a.dir > 0 ? 0 : Math.PI) + a.th; if (!a.hold || a.police) headCone(l, x + Math.cos(th) * a.w / 2, a.y + Math.sin(th) * a.w / 2, th, a.kind === 'wreck' ? 120 : 190, a.kind === 'wreck' ? 0.3 + Math.random() * 0.15 : 0.5); if (a.food && a.hold && Math.sin(G.t * 7) > 0) amber(l, x, a.y, 70, 0.8);
    if (a.police) { const on = Math.sin(G.t * 9), g = l.createRadialGradient(x, a.y, 0, x, a.y, 190); g.addColorStop(0, on > 0 ? 'rgba(255,40,40,0.95)' : 'rgba(255,90,70,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = g; l.fillRect(x - 190, a.y - 190, 380, 380); } }
  const q = L.party; if (q && q.on) { const x = q.x - cam; if (x > -260 && x < VW + 260) { const k = G.t * 2.1 | 0, c = [[255, 60, 120], [80, 120, 255], [255, 190, 60], [90, 240, 150]][k % 4], y = 165 + yo(q.x), g = l.createRadialGradient(x, y, 0, x, y, 150); g.addColorStop(0, `rgba(${c},0.7)`); g.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = g; l.fillRect(x - 150, y - 150, 300, 300); } }
}
// what goes on behind a window: it depends on the window and the hour, and lasts about 25 minutes
function winDo(w) { const s = Math.floor((G.min + (w.x * 13 % 25)) / 25), h = ((w.x * 7.13 + w.y * 3.7 + s * 91.7) * 0.6180339) % 1; const u = (w.x * 0.731 + w.y * 0.377) % 1, late = G.min > 70 + u * 150 && G.min < 395 + ((u * 7.3) % 1) * 100;   // each home has its own bedtime (23 h 10 to 1 h 40) and its own alarm clock (4 h 35 to 6 h 15)
  if (h < (late ? 0.62 : 0.14) || (late && u < 0.55 && h < 0.93)) return 9; const k = (h * 97.3) % 1; return k < 0.2 ? 1 : k < 0.4 ? 2 : k < 0.5 ? 3 : k < 0.6 ? 4 : k < 0.72 ? 5 : k < 0.8 ? 7 : 0; }
function drawWindows(cam) {   // above the night: lights are lights
  const t = G.t, q = L.party, D = 'rgba(26,18,22,0.88)';
  const bo = blackout();
  for (const w of Bake.wins || []) { const x = w.x - cam; if (x < -20 || x > VW + 20) continue; if (bo > (w.x * 37 % 100) / 100) { ctx.fillStyle = 'rgb(10,14,30)'; ctx.fillRect(x, w.y + yo(w.x), 12, w.h); if (w.lit && w.x % 5 < 2) { ctx.fillStyle = `rgba(255,190,90,${0.5 + 0.2 * Math.sin(t * 6 + w.x)})`; ctx.fillRect(x + 4, w.y + yo(w.x) + w.h - 6, 4, 5); } continue; } const y = w.y + yo(w.x), h = w.h, R = (a, b, ww, hh, c) => { ctx.fillStyle = c; const x0 = clamp(a, 0, 12), x1 = clamp(a + ww, 0, 12), y0 = clamp(b, 0, h); ctx.fillRect(x + x0, y + y0, x1 - x0, clamp(b + hh, 0, h) - y0); }, man = (a, b = 0) => { R(a - 2, h - 9 + b, 4, 4, D); R(a - 3, h - 5 + b, 6, 6, D); };
    const rave = q && q.on && w.x > q.b.x && w.x < q.b.x + q.b.w;
    if (rave) { const c = [[255, 80, 140], [90, 130, 255], [255, 200, 80], [100, 240, 160]][(t * 2.1 + w.x * 0.1 | 0) % 4]; R(0, 0, 12, h, rgb(c)); const b = Math.sin(t * 6.5 + w.x) * 2 | 0; man(4, b); man(9, -b); R(1 + b / 2, h - 10 + b, 1, 5, D); continue; }
    if (yearNow() === 2020 && (w.x * 13 + (w.y | 0)) % 5 < 2) { R(0, 0, 12, h, 'rgb(250,240,214)'); ['#e8504a', '#f4a03a', '#f4d84a', '#5ab868', '#4a90d8'].forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + 6, y + h - 3, 6 - i * 1.1, Math.PI, TAU); ctx.stroke(); }); continue; }
    if (!w.lit) { if (G.min > 400 && (w.x * 31 % 100) < (G.min - 400) * 0.5) { R(0, 0, 12, h, 'rgb(255,206,120)'); R(6, 0, 1, h, 'rgb(150,110,60)'); if (w.x % 3 < 1) man(6 + Math.sin(t * 0.7 + w.x) * 4); } continue; }
    const k = winDo(w); if (k === 9) { R(0, 0, 12, h, 'rgb(12,17,36)'); R(1, 1, 3, 2, 'rgb(26,36,60)'); continue; }
    if (k === 1) { const p = (t * 0.5 + w.x) % 4; if (p < 2) man(p * 8 - 2); } else if (k === 2) { const f = 0.35 + 0.3 * Math.abs(Math.sin(t * 5.3 + w.x) * Math.sin(t * 2.7)); R(0, 0, 12, h, `rgba(90,140,255,${f})`); man(4, 2); } else if (k === 3) { const s = Math.sin(t * 1.6 + w.x) * 2; man(4 + s); man(8 + s); } else if (k === 4) { const e = Math.sin(t * 0.8 + w.x) > 0.3 ? 1 : 0; R(3, h - 4, 6, 4, D); R(7, h - 7, 4, 4, D); R(7, h - 8, 1, 1, D); R(10, h - 8, 1, 1, D); R(1 + e, h - 6, 1, 4, D); }
    else if (k === 5) { man(6); if (Math.abs(w.x - Truck.x) < 170) R(9, h - 11 + Math.sin(t * 8) * 1.5, 2, 5, D); } else if (k === 7) { const a = Math.sin(t * 7 + w.x) > 0; man(3, a ? 0 : 1); man(10, a ? 1 : 0); R(5, h - 6 - (a ? 2 : 0), 2, 1, D); } }
  for (const s of L.shops) if (s.shut) { const x = s.x - cam; if (x < -s.w || x > VW) continue; const o = yo(s.x + s.w / 2); ctx.fillStyle = 'rgba(12,14,28,0.88)'; ctx.fillRect(x + 4, s.y + o - 18, s.w - 8, 13); ctx.fillRect(x + 5, s.y + o, s.w - 10, s.h); ctx.fillStyle = 'rgba(120,128,150,0.25)'; for (let k = 2; k < s.h; k += 4) ctx.fillRect(x + 5, s.y + o + k, s.w - 10, 1); }
  // light that comes off things: tail lamps, the roof lights, flying snowballs, and what people shout
  for (const a of G.agents) { if (a.kind !== 'auto' && a.kind !== 'wreck' && a.kind !== 'bad') continue; const x = a.x - cam; if (x < -80 || x > VW + 80) continue; ctx.save(); ctx.translate(x, a.y); ctx.rotate(a.th + (a.dir < 0 ? Math.PI : 0)); if (a.kind !== 'bad') { ctx.fillStyle = a.v < 1 ? 'rgb(255,60,40)' : 'rgb(170,30,24)'; ctx.fillRect(-a.w / 2, -11, 2, 4); ctx.fillRect(-a.w / 2, 7, 2, 4); ctx.fillStyle = 'rgb(255,246,210)'; ctx.fillRect(a.w / 2 - 3, -11, 3, 4); if (a.kind !== 'wreck') ctx.fillRect(a.w / 2 - 3, 7, 3, 4); }
    if (a.taxi) { ctx.fillStyle = 'rgb(255,226,120)'; ctx.fillRect(-3, -4, 6, 8); } if (a.food) { ctx.fillStyle = 'rgb(255,90,40)'; ctx.fillRect(-7, -5, 12, 10); ctx.fillStyle = '#fff'; ctx.fillRect(-4, -2, 6, 4); } if (a.police) { ctx.fillStyle = Math.sin(t * 9) > 0 ? 'rgb(255,60,50)' : 'rgb(120,20,20)'; ctx.fillRect(-3, -3, 6, 6); } ctx.restore(); }
  for (const b of L.balls) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x - cam, b.y - b.z, 2.6, 0, TAU); ctx.fill(); }
  ctx.font = '800 12px ' + UIF; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; for (const p of [...L.peds, ...L.bikes, ...G.agents.filter((a) => a.kind === 'conv' && a.say).map((a) => ({ x: a.x, y: a.y - yo(a.x) - 14, say: a.say })), ...(crews().some((a) => a.say && a.st !== 'off') ? crews().filter((a) => a.say && a.st !== 'off').map((a) => ({ x: a.x, y: a.y - yo(a.x) - 14, say: a.say })) : [])]) if (p.say) { const x0 = p.x - cam, y = p.y + yo(p.x) - 22, w = ctx.measureText(p.say.s).width + 12; if (x0 < -40 || x0 > VW + 40) continue; const x = clamp(x0, w / 2 + 6, VW - w / 2 - 6); ctx.fillStyle = 'rgba(250,250,244,0.94)'; rrect(ctx, x - w / 2, y - 9, w, 18, 7); ctx.fill(); ctx.fillStyle = '#1a2030'; ctx.fillText(p.say.s, x, y + 1); } ctx.textAlign = 'left';
}
function drawScreenSnow() { for (const q of L.screen) { const a = clamp(q.t / 1.4, 0, 1), r = mulberry(q.s * 1000 | 0); ctx.fillStyle = `rgba(240,246,255,${0.85 * a})`; ctx.beginPath(); ctx.arc(q.x, q.y + (2.6 - q.t) * 9, q.r, 0, TAU); for (let k = 0; k < 9; k++) { const g = r() * TAU, d = q.r * (0.8 + r() * 0.7); ctx.moveTo(q.x + Math.cos(g) * d + 9, q.y + Math.sin(g) * d + (2.6 - q.t) * 9); ctx.arc(q.x + Math.cos(g) * d, q.y + Math.sin(g) * d + (2.6 - q.t) * 9, q.r * (0.12 + r() * 0.2), 0, TAU); } ctx.fill(); } }
