// ── SMALL REWARDS, AND WHEN THEY COME ─────────────────────────────────────────────────────
// Every pass you make gets a grade, doors done back to back make a chain, Marcel bets on three silly things a night, records fall,
// neighbours come out to look. Almost none of it is money: 2 $ a bet. Pace spaces out what lands together, and when nothing has
// happened for a while it puts something to WIN on the street. It never hands anything out for free.
const GRADES = [['CORRECT', '#c9d6ea', 1], ['CLEAN !', '#7cf59a', 2], ['ASPHALTE !', '#ffd23f', 3]], CHAIN_T = 80;
const gradeOf = (m) => m <= 0.31 ? 2 : m <= 0.36 ? 1 : 0;   // measured: one good back-drag leaves 32–35 % on the gauge, a second one along the edges 28–30 %
const BETS = [   // [key, how many, the bet, from which night on]
  ['chain3', 1, 'Trois driveways de suite, sans niaiser', 0], ['chain5', 1, 'Cinq driveways de suite', 3], ['clean', 3, 'Trois passes CLEAN ou mieux', 0], ['clean', 6, 'Six passes CLEAN ou mieux', 3], ['asph', 1, 'Une passe à l\'asphalte', 0], ['asph', 3, 'Trois passes à l\'asphalte', 2],
  ['cans', 3, 'Trois poubelles dans les airs', 0], ['cans', 8, 'Huit poubelles', 3], ['donut', 1, 'Un beigne dans la rue', 0], ['donut', 3, 'Trois beignes', 4], ['side', 1, 'Une job à côté', 1], ['pushed', 1, 'Pousser un char pris', 1], ['scoot', 3, 'Tasser trois personnes au klaxon', 0],
  ['early', 2, 'Deux driveways avant 23 h', 1], ['rev', 1, 'Trente mètres de reculons', 0], ['fast', 1, 'Pogner 45 km/h', 0], ['fancy', 1, 'Faire sourire un client fancy', 1], ['END hits', 0, 'La nuit sans une scratch', 2], ['END green', 0, 'Tout vert à 7 h', 1], ['END claims', 0, 'Pas une cenne de claims', 0],
];
const BET = 2, PRAISE = ['Wow, du beau travail !', 'Bravo, mon Gérard !', 'Regarde-moé ça !', 'On dirait l\'été !', 'Ça, c\'est un pro !', 'Enweille, mon champion !', 'J\'vas parler d\'toi !', 'Même la Ville fait pas ça !', 'Ma belle-mère va pouvoir venir. Merci quand même.', 'Chapeau !', 'Oh ben là, chu impressionnée !', 'Y mérite un café, lui !'];
const Rw = { pend: [], pops: [], coins: [], pills: [], cur: null, n: {}, bets: [], chain: 0, chainT: 0, flash: null, pulse: 0, recT: 0 };
const Pace = { log: [], last: 0, asked: 0, got(size, what) { this.log.push([+G.t.toFixed(1), size, what]); if (size > 0) this.last = G.t; }, wait() {   // seconds of nothing before the street offers something: the wave
  const c = cr(), n = c ? c.hist.length : 9, k = c ? c.k : 3; if (n === 0) return 50; if (n <= 2 || (act2() && c.crew && (c.crew.nights || 0) < 2)) return 110; return [110, 150, 190, 210, 190, 160, 120, 100][k % 8] * (G.lvl === 2 ? 0.8 : 1) * (own('cell') ? 0.8 : 1); } };
function rwNight() {
  Object.assign(Rw, { pend: [], pops: [], coins: [], pills: [], cur: null, n: {}, chain: 0, best: 0, chainT: 0, recT: 0, flash: null, flashN: 0, extra: 0, grades: [0, 0, 0], card: 11, rev: 0, atDoor: null }); Object.assign(Pace, { log: [], last: G.t, asked: 0 });
  const c = cr(), n = c ? c.hist.length : 0, r = mulberry(((slot() || {}).seed || 1) * 31 + n * 977 + 5), P = BETS.filter((b) => b[3] <= n && !(b[0] === 'fancy' && !World.clients.some((q) => q.picky && !his(q)))), used = {}; Rw.bets = [];
  while (Rw.bets.length < 3 && P.length) { const b = P.splice(r() * P.length | 0, 1)[0]; if (used[b[0]]) continue; used[b[0]] = 1; Rw.bets.push({ k: b[0], n: b[1], s: b[2], have: 0, st: 0 }); }
}
// anything countable comes through here (bump() calls it too)
function rwCount(key, v = 1) {
  if (G.state !== 'play') return; if (key === 'side' || key === 'pushed' || key === 'fancy' || key === 'donut') Pace.got(1, key); Rw.n[key] = (Rw.n[key] || 0) + v; for (const b of Rw.bets) if (b.k === key && !b.st) { b.have += v; if (b.have >= b.n) betWon(b); else pill('Marcel : ' + b.s, b.have + ' / ' + b.n, '#ffb84a', 0); }
  const f = Rw.flash; if (f && f.k === key) { Rw.flash = null; G.cash += 1; G.st.bets = (G.st.bets || 0) + 1; say(any(['T\'es malade !', 'OK, OK. Une piastre.', 'J\'ai rien vu. Bon, un peu.', 'Encore ! Encore !', 'J\'vas l\'conter à taverne.', 'Maudit chanceux !']), { w: 'Marcel', v: '+' + money(1), d: 2.8 }); Pace.got(1, 'défi'); jingle(1); coins(Truck.x, Truck.y, 3); }
}
function betWon(b) { b.st = 1; G.cash += BET; G.st.bets = (G.st.bets || 0) + BET; pill('Marcel te doit ' + money(BET), b.s, '#ffb84a', 1); jingle(1); coins(Truck.x, Truck.y, 4); }
const jingle = (k) => [[659, 880], [587, 784, 988], [523, 659, 784, 1047]][k].forEach((f, i) => Audio.tone(f, 0.16, 'triangle', 0.11, 0, i * 0.07));
function pop(x, y, s, col, sz) { Rw.pops.push({ x, y, s, col, sz, t: 0 }); }
function coins(wx, wy, n) { for (let i = 0; i < n; i++) Rw.coins.push({ x: scrX(wx) + rn(-12, 12), y: scrY(wy) + rn(-10, 10), t: -i * 0.07 }); }
const scrY = (wy) => { const t = G.zt; return t ? (wy - t.cy) * t.z + VH / 2 : wy; };
const doorXY = (c) => [c.gap.x + 28, (c.gap.side === 'n' ? 206 : 322) + yo(c.gap.x + 28)];
// paid for a pass: the money flies now, the grade comes when you leave the door, so a second go along the edges counts
function rwPass(c, pp) { const [x, y] = doorXY(c), n = Math.max(2, Math.min(7, Math.round(pp))); if (pp > 0) coins(x, y, n); Rw.pend.push({ c, best: c.m == null ? 1 : c.m, t: G.t }); Pace.got(0, 'pass'); if (G.min < 60) rwCount('early'); }
function rwGrade(q) {
  const g = q.end > 0.85 ? 0 : gradeOf(q.best),   // the best you got it, unless the pile fell back in the mouth
     [x, y] = doorXY(q.c), [s, col] = GRADES[g], c = cr(); Rw.grades[g]++; Rw.chain = Rw.chainT > 0 ? Rw.chain + 1 : 1; Rw.chainT = CHAIN_T; Rw.best = Math.max(Rw.best || 0, Rw.chain);
  pop(x, y - 8, s, col, 22 + g * 4); if (Rw.chain > 1) pop(x, y + 20, '×' + Rw.chain, '#ff8a2a', 20); const up = Math.pow(2, Math.min(Rw.chain - 1, 8) * 2 / 12); for (let i = 0; i <= g; i++) Audio.tone([523, 659, 784][i] * up, 0.18, 'triangle', 0.1, 0, i * 0.08); rumble(0.1 + g * 0.1, 0.2, 90);
  if (c) c.xp = (c.xp || 0) + GRADES[g][2] + Math.min(5, Rw.chain - 1); Pace.got(g === 2 || Rw.chain >= 3 ? 1 : 0, s + ' ×' + Rw.chain);
  if (g >= 1) rwCount('clean'); if (g === 2) rwCount('asph'); if (Rw.chain === 3) rwCount('chain3'); if (Rw.chain === 5) rwCount('chain5');
  if ((g === 2 && Math.random() < 0.55) || Rw.chain % 3 === 0) praise(x);
  record('chain', Rw.chain, 'Ta plus longue chaîne', '×' + Rw.chain, 3); record('load', G.st.maxLoad, 'Ta plus grosse pelletée', num(G.st.maxLoad, 2) + ' m³', 0.8); record('cast', G.st.castMax, 'Ton plus long cast', num(G.st.castMax, 1) + ' m', 2);
}
function praise(x) { if (window.__calm) return; const d = doorNear(x, 260), w = PRAISE[(Rw.pr = (Rw.pr == null ? Math.random() * PRAISE.length | 0 : Rw.pr + 1)) % PRAISE.length]; if (d == null) return; ped(d, 151, [go(d + 5, 157), wait(3.2, 'wave'), go(d, 151)], { hat: null, say: { s: w, t: 3.4 }, kind: 'fan' }); }
function record(k, v, name, s, min) { const R = Save.d.pr || (Save.d.pr = {}), was = R[k] || 0; if (v <= was) return; R[k] = v; Tr.dirty = true; if (was && v >= min && v > was * 1.04 && G.t > Rw.recT && ((slot() || {}).nights || 0) > 0) { Rw.recT = G.t + 60; pill('Record ! ' + name, s, '#d9a6ff', 1); jingle(0); } }
function rwHit(lvl) { if (lvl >= 2 && Rw.chain > 1) { pop(Truck.x, Truck.y - 34, 'CHAÎNE CASSÉE', '#ff7a6a', 16); } if (lvl >= 2) { Rw.chain = 0; Rw.chainT = 0; } }
// ── every frame of a night ──
function rwStep(dt) {
  const P = Truck; for (let i = Rw.pend.length - 1; i >= 0; i--) { const q = Rw.pend[i]; q.end = q.c.m == null ? 1 : q.c.m; q.best = Math.min(q.best, q.end); const [x, y] = doorXY(q.c); if (Math.hypot(P.x - x, P.y - y) > 135 || G.t - q.t > 60 || Rw.pend.length > i + 1) { Rw.pend.splice(i, 1); rwGrade(q); } }
  if (Rw.chainT > 0 && !Rw.pend.length && (Rw.chainT -= dt * (G.skip > 0 ? 0 : 1)) <= 0) Rw.chain = 0;
  if (P.v < -0.3) { Rw.rev -= P.v * dt; if (Rw.rev > 30) { Rw.rev = -1e9; rwCount('rev'); } } else if (P.v > 0.3 && Rw.rev > 0) Rw.rev = 0;
  if (!Rw.n.fast && P.v * 3.6 >= 45) rwCount('fast');
  if (Rw.flash && (Rw.flash.t -= dt) <= 0) Rw.flash = null;
  if (Rw.card > 0 && !G.coach) Rw.card -= dt;
  // nothing for a while? put something to win on the street
  if (!G.coach && !Rw.flash && G.skip <= 0 && G.min > 8 && G.min < 515 && G.t - Math.max(Pace.last, Pace.asked) > Pace.wait()) { Pace.asked = G.t; offerSomething(); }
}
function offerSomething() {
  if (window.__calm && !window.__pace) return;
  const O = [], near = (A, r) => A.some((q) => Math.abs(q.x - Truck.x) < r), todo = World.clients.some((c) => c.state !== 'done' && !his(c));
  if (todo) O.push(['clean', 95, 'une passe CLEAN ou mieux']); if (near(World.cans.filter((q) => !q.fly), 700)) O.push(['cans', 45, 'une poubelle dans les airs']); if (G.fell > 2) O.push(['donut', 50, 'un beigne']); if (L.peds.filter((p) => Math.abs(p.x - Truck.x) < 350).length > 1) O.push(['scoot', 30, 'tasse du monde au klaxon']);
  if (Rw.extra < 1 && !G.jobs.some((j) => j.state === 'open') && G.min < 460) O.push(['JOB']);
  const A = O.filter((o) => o[0] !== Rw.lastO), o = (A.length ? A : O)[Math.random() * (A.length || O.length) | 0]; if (!o) return; Rw.lastO = o[0]; if (o[0] === 'JOB') { Rw.extra++; offerDoor(); return; }
  Rw.flash = { k: o[0], t: o[1], t0: o[1], s: o[2] }; Rw.flashN++; Rw.flash.m = null; Audio.tone(880, 0.09, 'square', 0.05); Audio.tone(1175, 0.12, 'square', 0.05, 0, 0.1);
}
function rwEnd() {   // 7:00: the bets that needed the whole night
  while (Rw.pend.length) rwGrade(Rw.pend.shift()); const s = G.st, W = { 'END hits': !s.hits && s.passes > 0, 'END green': World.clients.every((c) => c.ok), 'END claims': !s.claims && s.passes > 0 }; for (const b of Rw.bets) if (!b.st && W[b.k]) { b.st = 1; G.cash += BET; s.bets = (s.bets || 0) + BET; Pace.got(1, b.s); }
}
// the pills take turns with the trophies: one thing at a time, with a breath in between
function rwTick(dt) {
  Rw.pulse = Math.max(0, Rw.pulse - dt * 3); 
  for (const p of Rw.pops) p.t += dt; Rw.pops = Rw.pops.filter((p) => p.t < 1.9);
  for (const c of Rw.coins) { c.t += dt * 1.5; if (c.t >= 1 && !c.d) { c.d = true; Rw.pulse = 1; Audio.tone(1568 + Math.random() * 300, 0.05, 'sine', 0.05); } } Rw.coins = Rw.coins.filter((c) => !c.d);
}
// ── drawing ──
function drawPops(cam) { for (const p of Rw.pops) { const k = Math.min(1, p.t / 0.18), a = clamp((1.9 - p.t) / 0.6, 0, 1), z = p.sz * (p.t < 0.18 ? 0.5 + k * 0.75 : Math.max(1, 1.25 - (p.t - 0.18) * 2)), x = p.x - cam, y = p.y - p.t * 13; ctx.globalAlpha = a; ctx.font = `900 ${z}px ${UIF}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(12,16,30,0.85)'; ctx.strokeText(p.s, x, y); ctx.fillStyle = p.col; ctx.fillText(p.s, x, y); ctx.textAlign = 'left'; ctx.globalAlpha = 1; } }
