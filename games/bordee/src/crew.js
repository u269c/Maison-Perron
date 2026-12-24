// ── ACT II · two trucks ────────────────────────────────────────────────────────────────────
// The day the 4×4 comes home, the old red pickup needs somebody. You hire a guy, split the street with him, and he really
// plows: he drives the lane, noses in, drops the blade, back-drags it out and gets rid of the snow, with the same snow as you.
// Wages: today's median $25/h (Plowbook) ÷9.84 is 2.54 $/h, so 23 $ for a nine-hour night; the others are spread around it (game rule).
const GUYS = [
  { n: 'Réal', wage: 23, v: 3, s: 3, f: 4, t: 'Vingt ans de taxi. Y parle beaucoup, y conduit correct.', coat: [70, 96, 70] },
  { n: 'Ti-Guy', wage: 17, v: 5, s: 1, f: 3, t: 'Dix-neuf ans, les deux pieds dans \'même bottine. Mais vite.', coat: [176, 96, 60] },
  { n: 'Conrad', wage: 27, v: 2, s: 5, f: 5, t: 'Retraité de la Ville. Lent, parfait, jamais en retard.', coat: [60, 62, 72] },
  { n: 'Yvon', wage: 19, v: 4, s: 3, f: 1, t: 'Y est bon quand y est là. Des fois, y est pas là.', coat: [120, 84, 50] },
  { n: 'Lucille', wage: 29, v: 4, s: 5, f: 4, t: 'A chauffait des trucks de lait pendant la guerre. A n\'a vu d\'autres.', coat: [150, 40, 44] },
  { n: 'Normand', wage: 21, v: 3, s: 2, f: 4, t: 'Le cousin à Marcel. Personne d\'autre voulait l\'engager.', coat: [90, 70, 120] },
  { n: 'Gino', yr: [1984, 2014], wage: 27, v: 4, s: 4, f: 3, t: 'Un ancien de la Ville. Y connaît toutes les ruelles. « All of them. »', coat: [40, 60, 90], hair: '#2a2224', must: '#2a2224' },
  { n: 'Sylvie', yr: [1984, 2014], fem: 1, wage: 24, v: 3, s: 4, f: 5, t: 'A répartissait des taxis. Donne-y un radio pis une carte, a gère le reste.', coat: [150, 60, 100], hair: '#8a4a2a', long: 1 },
  { n: 'Ti-Marc', yr: [1984, 2014], wage: 17, v: 5, s: 2, f: 2, t: 'Hockey le jeudi. Hockey le samedi. Déneigement les autres soirs.', coat: [60, 110, 70], hair: '#c8b070', brim: '#c8323a' },
  { n: 'Dieudonné', yr: [1984, 2014], wage: 25, v: 3, s: 5, f: 4, t: 'Prof de maths le jour. Y calcule l\'angle de la blade. Pour vrai.', coat: [70, 80, 130], hair: '#1e1a1a', skin: '#8a5a3c', glass: 1 },
  { n: 'Nancy', yr: [1984, 2014], fem: 1, wage: 20, v: 5, s: 3, f: 3, t: 'Championne régionale de ski-doo. Le frein, c\'est une suggestion.', coat: [210, 90, 40], hair: '#c8a060', long: 1 },
  { n: 'Réjean', yr: [1984, 2014], wage: 22, v: 2, s: 4, f: 5, t: 'Mécano à la retraite. Y écoute le moteur avant de démarrer.', coat: [80, 80, 70], hair: '#b9b4ac' },
  { n: 'Kevin', yr: [2009, 2060], wage: 19, v: 5, s: 2, f: 3, t: '« C\'est-tu comme dans un jeu vidéo ? » Oui, Kevin. Un peu.', coat: [60, 60, 70], hair: '#5a3824', brim: '#2a2a30' },
  { n: 'Samira', yr: [2009, 2060], fem: 1, wage: 25, v: 4, s: 4, f: 4, t: 'A livre des colis le jour. A connaît chaque porte, pis chaque chien.', coat: [40, 110, 120], hair: '#1e1a1a', long: 1, skin: '#c89a70' },
  { n: 'Jonathan', yr: [2009, 2060], wage: 21, v: 3, s: 3, f: 3, t: 'Y a un podcast sur les pelles. Quatorze épisodes.', coat: [110, 90, 60], hair: '#6a4a2a', must: '#6a4a2a', glass: 1 },
  { n: 'Fatou', yr: [2009, 2060], fem: 1, wage: 27, v: 3, s: 5, f: 5, t: 'Son premier hiver, a l\'a détesté. Son deuxième, a l\'a pris en main.', coat: [200, 150, 40], hair: '#1e1a1a', long: 1, skin: '#7a4a30' },
  { n: 'Théo', yr: [2009, 2060], wage: 17, v: 4, s: 3, f: 2, t: 'Étudiant. Y étudie entre les portes. Y dort entre les cours.', coat: [90, 130, 90], hair: '#c87a38' },
  { n: 'Diane', yr: [2009, 2060], fem: 1, wage: 29, v: 4, s: 5, f: 4, t: 'Trente ans de saleuse. A dit bonjour au monde avec son klaxon.', coat: [170, 60, 60], hair: '#d4d2cc', long: 1 },
];
GUYS.slice(0, 6).forEach((g) => { g.yr = [1965, 1990]; }); GUYS[4].fem = 1;
const isF = (g) => !!(g && g.fem);
// Three trucks can work beside yours: the old red, the third truck, and a subcontractor with his own. CU says which one the helpers below talk about.
let CU = 1; const withU = (u, f) => { const k = CU; CU = u; try { return f(); } finally { CU = k; } }, crews = () => [G.crew, G.crew2, G.crew3].filter(Boolean);
const cw = (u = CU) => { const c = cr(); return !c || u === 3 ? null : u === 2 ? c.crew2 : c.crew; }, rd = (u = CU) => { const c = cr(), w = u === 3 ? null : u === 2 ? c.crew2 : c.crew; return w && w.sub ? w.tk || (w.tk = newTruck('pick', 0.1, { col: [[96, 120, 88], [196, 200, 206], [170, 130, 70], [120, 60, 60], [70, 90, 120]][w.id % 5], n: 'son truck' })) : u === 2 ? c.t3 : c.red; }, cu = (u = CU) => u === 3 ? G.crew3 : u === 2 ? G.crew2 : G.crew, anyCrew = () => !!(cr() && (cr().crew || cr().crew2 || G.crew3));
const crewAt = (c) => crews().find((a) => a.st !== 'off' && a.st !== 'dead' && (a.q === c || a.inDoor === c)) || null;
const act2 = () => !!(cr() && cr().act >= 2), guy = () => { const w = cw(); return w ? GUYS[w.id] : null; }, sideMax = () => act2() ? cr().path === 'pelle' ? 10 : cr().path === 'carnet' || cr().t3 ? 16 : 14 : SIDE_MAX;
const RED_COST = 6 * MECH;   // the old pickup, fixed from wreck to fine: six hours of a mechanic (game rule)
function rollGuys(c) { const A = GUYS.map((_, i) => i).filter((i) => c.y >= GUYS[i].yr[0] && c.y <= GUYS[i].yr[1] - 4 && (!c.crew || i !== c.crew.id) && (!c.crew2 || i !== c.crew2.id)); c.cand = []; while (c.cand.length < 3 && A.length) c.cand.push(A.splice(Math.random() * A.length | 0, 1)[0]); }
// the split: his half is the far end of the street, so you don't work on top of each other
const drv = () => { const a = cu(); return a && (a.sub || CU === 3) ? a.g : guy(); }, wageOf = () => { const g = guy(); return g && cw().sub ? 0 : g ? g.wage + (cw().w || 0) : 0; };
const holdMax = () => { const g = drv(); return g && Math.min(5, lvlUp('v')) >= 4 ? 7 : 6; };   // nobody does fourteen doors in a night
const subGuy = () => { const c = cr(), i = (c.cand || []).find((k) => (!c.crew || k !== c.crew.id) && (!c.crew2 || k !== c.crew2.id)); return i == null ? null : GUYS[i]; };
const hisDoors = () => World.clients.filter((q) => +cr().asg[q.gap.x] === CU);
function splitDoors() {   // you keep the near end; the others share what's left, never more than each can hold
  const c = cr(), D = World.clients.slice().sort((a, b) => a.gap.x - b.gap.x), U = [1, 2].filter((u) => cw(u)); c.asg = {}; if (!U.length) return; const n = D.length, me = Math.ceil(n / (U.length + 1)), M = U.map((u) => withU(u, holdMax)); let k = n;
  U.forEach((u, i) => { const m = Math.min(M[i], Math.ceil((k - me) / (U.length - i))); for (const q of D.slice(k - m, k)) c.asg[q.gap.x] = u; k -= m; });
}
const gone = (u = 1) => { const a = cu(u); return G.state === 'play' && a && (a.st === 'dead' || (a.st === 'off' && a.at >= 999)); };   // broke down or never came: his doors are yours again
const unitOf = (q) => { const c = cr(), u = act2() && c.asg ? +c.asg[q.gap.x] || 0 : 0; return u && (u === 3 ? !!G.crew3 : !!cw(u)) && !gone(u) ? u : 0; };
const his = (q) => unitOf(q) > 0, hisU = (q) => unitOf(q) === CU;
function hire(id) { const c = cr(), w = { id, xp: 0, nights: 0 }; if (c.path === 'carnet') w.sub = 1; if (!c.crew) c.crew = w; else c.crew2 = w; c.cand = c.cand.filter((i) => i !== id); splitDoors(); H.msg = [GUYS[id].n + ' : « ' + any(['Quand est-ce qu\'on commence ?', 'Tu l\'regretteras pas.', 'Y chauffe-tu, au moins, ton truck ?']) + ' »', w.sub ? 'garde ' + Math.round((1 - SUBK) * 100) + ' %' : '−' + money(GUYS[id].wage) + ' la nuit']; Audio.ding(); Save.store(); }
function fire(u = 1) { const c = cr(), g = GUYS[cw(u).id]; H.msg = [g.n + ' : « ' + any(['Ben, bonne chance avec tes chars.', 'J\'allais lâcher anyway.', 'Pas d\'rancune. Un peu, mettons.']) + ' »', '']; if (u === 2) c.crew2 = null; else c.crew = null; splitDoors(); if (!c.cand.length) rollGuys(c); Save.store(); }
const lvlUp = (k) => { const w = cw() || {}, g = drv(), a = cu(), sub = CU === 3 || (a && a.sub); return clamp(g[k] + (sub ? 0 : k === 'f' ? -2 * (w.sour || 0) + (own('gps') ? 2 : 0) : Math.floor((w.xp || 0) / 40) + (k === 'v' && own('cb') ? 1 : 0) + gearUp(k)), 0, 5); };   // a point of speed and care every forty doors; refuse him his raise and he shows up less

const gearUp = (k) => { const w = cw(), t = w && !w.sub && rd(); return !t ? 0 : k === 'v' ? (TRKS[t.k].st[3] > 3 || t.g.tire ? 1 : 0) + (t.g.hyd && GEARS[t.g.hyd].lv > 1 ? 1 : 0) : k === 's' ? (t.g.blade && GEARS[t.g.blade].res ? 1 : 0) + (t.g.light ? 1 : 0) : 0; };   // what you bolt on his truck, he uses
// ── his night ──
function crewNight() {   // from careerNight
  G.crew = G.crew2 = G.crew3 = null; const c = cr(); aideNight(); if (!act2()) return; for (const k in c.asg) if (c.asg[k] === 3) delete c.asg[k];
  for (const u of [1, 2]) if (cw(u) && rd(u)) withU(u, () => { const A = hisDoors(), M = holdMax(), R0 = rd(); A.slice(0, Math.max(0, A.length - M)).forEach((q) => { delete c.asg[q.gap.x]; }); const g = guy(), f = lvlUp('f'), r = Math.random() * (own('chauffe') ? 1.6 : 1), late = r < (5 - f) * 0.07 ? 999 : r < (5 - f) * 0.17 ? 40 + Math.random() * 60 : 2 + (u - 1) * 7, br = R0.dmg >= 0.85;
    const a = { kind: 'crew', unit: u, g, at: br ? 999 : late, why: br ? 'broke' : late === 999 ? 'absent' : late > 10 ? 'late' : '', sb: !!cw(u).sub, st: 'off', w: 84, h: 32, ang: 0, down: false, load: 0, v: 0, doors: 0, solid: true, dmg: R0.dmg, wage: 0, told: false, call: u === 1 && late === 999 && !br && !cw(u).sub }; if (u === 2) { G.crew2 = a; a.col = R0.col; } else G.crew = a; });
}
const LANES = (dir) => dir > 0 ? LANE_S : LANE_N, nrm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function crewSay(a, s, t = 2.6) { a.say = { s, t }; }
function crewIn(a) { const dir = -1; Object.assign(a, { done: false, st: 'lane', dir, x: WW + 60, th: Math.PI, o: 0 }); a.y = LANES(dir) + yo(WW); G.agents.push(a); a.wage = a.wageN || wageOf(); }
function crewStart(a) { const m = G.min; if (a.st !== 'off' || (a.home && !crewPick(a))) return; if (m >= a.at) { if (crews().some((b) => b !== a && b.st !== 'off' && b.x > WW - 190)) return; crewIn(a); } else if (!a.told && m > 6 && a.why) { a.told = true; if (a.why === 'late' || a.why === 'broke' || (a.why === 'absent' && a.unit === 2)) say(a.why === 'broke' ? tName(rd(a.unit)) + ' part pas. Ses portes te reviennent.' : a.g.n + (a.why === 'late' ? ' est en retard.' : ' est pas rentré. Ses portes te reviennent.'), { d: 4, r: 3 }); } }
// a pose of his truck: does it touch you, or anybody else's car?
function crewBlocked(a, x, y, th) {
  const c = Math.cos(th), s = Math.sin(th), inn = (px, py, m) => { const dx = px - x, dy = py - y, al = dx * c + dy * s, la = -dx * s + dy * c; return al > -44 - m && al < 54 + m && Math.abs(la) < 18 + m; };
  for (const [px, py] of truckPts(Truck.x, Truck.y, Truck.th, Truck.ang)) if (inn(px, py, 7)) return 'you';
  for (const b of G.agents) if (b !== a && b.solid) { const w = b.w / 2 + 3, h = b.h / 2 + 3; for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [0, 0]]) if (inn(b.x + u * w, b.y + v * h, 3)) return b; for (const [u, v] of [[-42, -16], [-42, 16], [0, -16], [0, 16], [52, -17], [52, 17]]) if (Math.abs(x + c * u - s * v - b.x) < w && Math.abs(y + s * u + c * v - b.y) < h) return b; }
  return null;
}
// what's worth doing: his doors that aren't clean, then the ones about to turn; the nearest first
function crewPick(a) {
  let best = null, bd = 1e9; for (const q of World.clients) { if (!hisU(q) || (q.skipT || 0) > G.min) continue; const need = q.state !== 'done' ? 0 : q.m > 0.8 && G.snowRate ? 500 : null; if (need == null) continue; const d = Math.abs(q.gap.x + 28 - a.x) + need; if (d < bd) { bd = d; best = q; } } return best;
}
function crewLine(q, off = 0) {   // the straight line he takes in a driveway: how far to the side, and how deep the nose can go (the shed, the client's bumper, a car half across the mouth)
  const N = q.gap.side === 'n', X0 = q.gap.x + 28, th = N ? -Math.PI / 2 : Math.PI / 2, A = G.agents, yr = (N ? 259 : 269) + yo(X0); if (!q.cells.length) return null; let e = N ? 1e9 : -1e9; for (const i of q.cells) { const y = (i / GW | 0) * CS; e = N ? Math.min(e, y) : Math.max(e, y); }
  G.agents = []; let r = null; for (const sx of [0, -5, 5, -9, 9, -13, 13]) { let d = null; const X = X0 + off + sx; for (let k = 56; k < 130 && d == null; k += 2) { const y = N ? e + k : e - k; if (!blockedAt(X, y, th, 0)) d = y; } if (d == null) continue; let ok = true; for (let y = d; N ? y < yr : y > yr; y += N ? 8 : -8) if (blockedAt(X, y, th, 0)) { ok = false; break; } if (ok) { r = { sx: off + sx, y: d }; break; } }
  if (r && !off) { const S = N ? -1 : 1, X = X0 + r.sx, y0 = (N ? 288 : 240) + yo(X), arc = (d) => { let n = 0; for (let k = 0.5; k < 1.571; k += 0.1) if (blockedAt(X - d * 80 * (1 - Math.sin(k)), y0 + S * 80 * (1 - Math.cos(k)), (d > 0 ? 0 : Math.PI) + (d > 0 ? S : -S) * k, 0)) n++; return n; }, R1 = arc(1), R2 = arc(-1); r.d = R1 === R2 ? 0 : R1 < R2 ? 1 : -1; }   // a car on one side of the mouth: turn in from the other side
  G.agents = A; return r;
}
function crewMove(a, x, y, th, dt) {   // take the step unless somebody's in the way; honk, wait, and never drive through what's on screen
  const b = crewBlocked(a, x, y, th); if (b && !(a.wait > 6 && (offView(a.x, 160) || b.kind === 'chen'))) { a.v = 0; a.wait = (a.wait || 0) + dt; a.jam = (a.jam || 0) + dt; if (b === 'you' && a.wait > 2 && !(a.hk > G.t)) { a.hk = G.t + 4; Audio.tone(300, 0.3, 'sawtooth', 0.06 * hearing(a.x)); crewSay(a, any(['Boss, tasse-toi !', 'J\'passe où, moé ?', 'Heille boss !', 'Après vous…'])); }
    if (a.jam > 9 && b !== 'you') { a.jam = 0;   // he sorts it out himself: a honk for the ones who can move, a push for the one who can't
      if (b.kind === 'bad') { crewSay(a, 'Tasse ton char !'); Audio.tone(300, 0.4, 'sawtooth', 0.08 * hearing(a.x)); freeBad(b); a.wait = 0; } else if (b.kind === 'stuck') { crewSay(a, 'Envoye, pousse !'); b.done = true; a.wait = 0; } else if (b.kind === 'auto' && !b.drunk) { if (offView(b.x, 100)) b.done = true; else { b.mode = 'leave'; b.mt = 0; } a.wait = 4; } }
    return false; }
  if (!b) { a.wait = 0; a.jam = Math.max(0, (a.jam || 0) - dt * 0.7); } a.x = x; a.y = y; a.th = nrm(th); return true;
}
const near1 = (a, b, d) => a < b ? Math.min(b, a + d) : Math.max(b, a - d);
function crewStep(a, dt0) { const k = CU; CU = a.unit || 1; crewStep1(a, dt0); CU = k; }
function crewStep1(a, dt0) {
  let n = Math.max(1, Math.ceil(dt0 / 0.034)); const dt = dt0 / n; while (n--) crewTick(a, dt);
  a.w = Math.abs(Math.cos(a.th)) * 84 + Math.abs(Math.sin(a.th)) * 32; a.h = Math.abs(Math.sin(a.th)) * 84 + Math.abs(Math.cos(a.th)) * 32; a.dir = Math.cos(a.th) >= 0 ? 1 : -1; if (a.say && (a.say.t -= dt0) <= 0) a.say = null;
}
function crewTick(a, dt) {
  const sp = 0.75 + lvlUp('v') * 0.13, q = a.q, m = G.min, city = m > 312 && m < 374;
  if (a.st === 'dead') { a.v = 0; return; } if (a.v) G.st.litres += 0.03 * dt;
  if (a.st === 'idle') {   // parked in the last driveway he did, or at the curb, until something needs him
    a.v = 0; if (city || (a.cool || 0) > m) return; const p = crewPick(a); if (!p) return; a.q = p; a.tries = 0; if (a.inDoor) { if (p === a.inDoor) { a.st = 'in'; return; } a.st = 'out'; } else a.st = 'lane'; return; }
  if (a.st === 'lane') {
    if (!q || !hisU(q) || (q.state === 'done' && q.m < 0.6)) { a.q = crewPick(a); if (!a.q) { a.v = 0; if (a.x > WW - 220) { crewMove(a, a.x - 60 * dt, LANES(-1) + yo(a.x - 60 * dt), Math.PI, dt); return; } a.st = 'idle'; a.inDoor = null; return; } a.tries = 0; return; }
    if (a.lq !== q) { a.lq = q; a.line = crewLine(q); if (!a.line) { q.skipT = m + 90; a.q = null; return; } }
    const N = q.gap.side === 'n', X = q.gap.x + 28 + a.line.sx, R = 80, d = a.d || (a.d = X >= a.x ? 1 : -1), yT = N ? 288 : 240, pd = a.line.d || 0, sx = X - (pd || d) * R, rem = (sx - a.x) * d;
    if (pd && d !== pd) { if (rem < 3) { a.d = pd; return; } } else if (pd && rem < -120) { a.d = -pd; return; }
    else if (pd && rem < -3) a.back = 1;
    else if (rem < -3) { a.d = -d; if ((X - a.d * R - a.x) * a.d < -3) { a.back = 1; a.d = d; } }   // too close to turn in: back up a bit
    if (a.back) { const nx = a.x - d * 40 * dt; if ((sx - nx) * d > 6) a.back = 0; crewMove(a, nx, near1(a.y, yT + yo(nx), 16 * dt), d > 0 ? 0 : Math.PI, dt); a.v = -2.5; return; }
    // a car in the way: back off a truck length, then go around it; three tries and he does another door first
    if (a.rev > 0) { a.rev -= 45 * dt; a.v = -2.5; if (!crewMove(a, a.x - a.d * 45 * dt, near1(a.y, LANES(a.d) + yo(a.x), 9 * dt), a.d > 0 ? 0 : Math.PI, dt)) a.rev = 0; if (a.rev <= 0) { a.wait = 0; const o = [LANES(-a.d) - LANES(a.d), 0][a.fail % 2]; a.off = o; a.offX = 230; } return; }
    const v = Math.min(6.2 * sp, Math.max(1.5, rem / 22)) * PXM * dt, nx = a.x + a.d * Math.min(v, Math.max(0.01, rem)), Y0 = Math.abs(rem) < 150 ? yT : LANES(a.d); let off = a.off || 0;
    const ny = near1(a.y, clamp(Y0 + off, 236, 292) + yo(nx), v * 0.32), th = (a.d > 0 ? 0 : Math.PI) + clamp((ny - yo(nx) - (a.y - yo(a.x))) / Math.max(0.5, v), -0.32, 0.32) * a.d + yoTh(nx);
    if (rem < 2 && rem > -3) { if (Math.abs(a.y - yT - yo(a.x)) > 3) { crewMove(a, a.x, near1(a.y, yT + yo(a.x), 24 * dt), a.d > 0 ? 0 : Math.PI, dt); return; } a.st = 'arc'; a.u = 0; a.ax = a.x; a.ay = a.y; a.off = 0; return; }
    if (crewMove(a, nx, ny, th, dt)) { a.v = v / PXM / dt; crewShed(a, v); a.fail = a.offX > 0 ? a.fail : 0; if (off && ((a.offX -= v) < 0 || rem < 40)) a.off = 0; }
    else if (a.wait > 3.5) { a.wait = 0; a.fail = (a.fail || 0) + 1; if (a.fail > 3) { a.fail = 0; a.off = 0; q.skipT = m + 15; a.q = null; a.d = 0; a.rev = 0; } else a.rev = 95; }
    return;
  }
  const D = a.st === 'out' || a.st === 'in2' ? a.inDoor || q : q, N = D.gap.side === 'n', X = D.gap.x + 28 + (a.line ? a.line.sx : 0), s = N ? -1 : 1, up = N ? -Math.PI / 2 : Math.PI / 2;
  if (a.st === 'arc') {   // the turn into the driveway: a quarter circle of 80 px
    const du = 2.6 * sp * PXM * dt / (80 * Math.PI / 2); if (a.un && a.u <= 0) { a.un = 0; q.skipT = m + 8; a.q = null; a.st = 'lane'; return; }
    const u = clamp(a.u + (a.un ? -du : du), 0, 1), k = u * Math.PI / 2, d = a.d; a.v = 2.6 * sp;
    if (crewMove(a, a.ax + d * 80 * Math.sin(k), a.ay + s * 80 * (1 - Math.cos(k)), (d > 0 ? 0 : Math.PI) + (d > 0 ? s : -s) * k, dt)) { a.u = u; if (u >= 1) { a.x = X; a.st = 'in'; a.depth = a.line.y; a.shift = 0; a.down = false; } } else if (a.wait > 11) { a.wait = 0; a.un = !a.un; }
    return; }
  if (a.st === 'in') { const y = near1(a.y, a.depth, 2.8 * sp * PXM * dt), x = near1(a.x, X + (a.shift || 0), 14 * dt); a.v = 2.6; a.down = false; if (crewMove(a, x, y, up, dt) && Math.abs(y - a.depth) < 0.5) { a.inDoor = q; if (city) { if (!a.smoke) { a.smoke = 1; crewSay(a, 'J\'laisse passer la Ville.', 4); } a.v = 0; return; } a.smoke = 0; a.down = true; a.prev = null; a.st = 'drag'; Audio.tone(70, 0.12, 'sine', 0.12 * hearing(a.x)); } return; }
  if (a.st === 'drag') {
    const yE = (N ? 259 : 269) + yo(X), y = near1(a.y, yE, 2.1 * sp * PXM * dt); a.v = -2.1; if (!crewMove(a, a.x, y, up, dt)) return;
    const geo = bladeGeom(a.x, a.y, up, 0, TRM.L / 2 + 9, 18.5), r = sweep(a.prev || geo, geo, 1.6 - lvlUp('s') * 0.2, true); a.prev = geo; a.load += r.m3;
    if (Math.abs(y - yE) < 0.5) { a.prev = null; a.down = false; clientsCheck(); a.tries++;
      if (q.state !== 'done' && a.tries < 4) { a.shift = [0, 6, -6, 3][a.tries]; const l = crewLine(q, a.line.sx + a.shift); if (!l || l.sx !== a.line.sx + a.shift) a.shift = 0; a.st = 'in'; return; }
      if (q.state !== 'done') q.skipT = m + 25; else { a.doors++; a.fresh = true; subDone(q); }
      crewLuck(a, q); if (a.st === 'dead') return; const nx = crewPick(a); if (nx) { a.q = nx; a.tries = 0; a.st = 'out'; } else { a.q = null; a.st = 'in2'; } }
    return; }
  if (a.st === 'in2') { const p = crewPick(a); if (p && !city && !((a.cool || 0) > m)) { a.q = p; a.tries = 0; a.st = p === D ? 'in' : 'out'; return; } const y0 = (N ? 118 : 418) + yo(X), y = near1(a.y, y0, 2 * PXM * dt); a.v = 1; const A = G.agents; G.agents = []; const w = blockedAt(X, y, up, 0); G.agents = A; if (w || Math.abs(y - y0) < 0.5 || !crewMove(a, a.x, y, up, dt)) { a.v = 0; a.st = 'idle'; a.inDoor = D; if (a.fresh && Math.random() < 0.5) { a.fresh = false; crewSay(a, any(['C\'est clean, boss.', 'Une autre de faite.', 'Café ?', 'Envoye la neige !'])); } } return; }
  if (a.st === 'out') {   // back into the road, tail first, and straighten up towards the next door
    const yB = (N ? 251 : 277) + yo(X), R = 35; if (Math.abs(a.y - yB) > 0.5 && !a.turn) { a.v = -2.4; crewMove(a, a.x, near1(a.y, yB, 2.6 * sp * PXM * dt), up, dt); return; }
    if (!a.turn) { a.turn = 1; a.u = 0; a.ax = a.x; a.ay = a.y; a.d = a.flip || (a.q ? (a.q.gap.x + 28 >= a.x ? 1 : -1) : 1); a.flip = 0; }
    const du = 2 * sp * PXM * dt / (R * Math.PI / 2); if (a.un && a.u <= 0) { a.un = 0; a.turn = 0; a.flip = -a.d; a.st = 'in2'; a.cool = m + 3; return; }
    const u = clamp(a.u + (a.un ? -du : du), 0, 1), k = u * Math.PI / 2, d = a.d; a.v = -2;   // reversing: the nose swings towards d, the tail goes the other way
    if (crewMove(a, a.ax - d * R * (1 - Math.cos(k)), a.ay - s * R * Math.sin(k), up - (d > 0 ? s : -s) * k, dt)) { a.u = u; if (u >= 1) { a.turn = 0; a.inDoor = null; a.st = 'lane'; a.th = d > 0 ? 0 : Math.PI; a.off = 0; } }
    else if (a.wait > 11) { a.wait = 0; a.un = !a.un; }
  }
}
// the snow he dragged out goes to the side of the road, never in front of a driveway
function crewShed(a, px) { if (a.load <= 0.02) { a.load = 0; return; } const x = a.x - a.d * 10; if (World.gaps.some((g) => x > g.x - 26 && x < g.x + 82)) return; const v = Math.min(a.load, px * 0.012); a.load -= v; deposit(x, (a.d > 0 ? Y.r2 - 7 : Y.r1 + 7) + yo(x), v, 9, 'c'); }
function crewLuck(a, q) {   // he bumps things too, the careless ones more; and the old truck doesn't get younger
  const c = cr(), s = lvlUp('s'); a.dmg = Math.min(1, a.dmg + (a.unit === 3 || a.sb ? 0.001 : (own('chauffe') ? 0.003 : 0.006) * (trait('oreille') ? 0.75 : 1) * TOUGHK[TRKS[(rd(a.unit) || ROUGE0).k].st[4]])); if (easy()) return;
  if (Math.random() < (6 - s) * 0.011) { const big = Math.random() < 0.25, claim = big ? CLAIM.car[2] : CLAIM.car[1]; a.dmg = Math.min(1, a.dmg + (big ? 0.16 : 0.07)); if (a.unit !== 3 && !a.sb) { G.cash -= claim; G.st.claims += claim; G.st.crewC = (G.st.crewC || 0) + claim; } say(any(['Heu… boss ? J\'ai accroché un char.', 'Y était mal parké, boss.', 'J\'l\'avais pas vu, y était blanc.', 'Ça paraît presque pas, boss.']), { w: a.g, n: a.g.n, v: a.unit === 3 || a.sb ? 'à ses frais' : '−' + money(claim), col: '#ff8a7e', d: 3.6, r: 3 }); crewSay(a, any(['Oups.', 'Y était là, lui ?', 'Ça paraît quasiment pas.']), 3.5); if (hearing(a.x) > 0.1) Audio.crunch(big ? 2 : 1, 'car'); }
  if (a.dmg > 0.55 && Math.random() < (a.dmg - 0.5) * 0.12) { a.st = 'dead'; a.dmg = Math.max(a.dmg, 0.9); a.down = false; say((a.unit === 3 || a.sb ? 'Mon truck' : tName(rd(a.unit))) + ' a lâché. J\'rentre à pied. Mes portes sont à toi.', { w: a.g, n: a.g.n, d: 4.5, r: 4 }); crewSay(a, 'Boss… a parle pus.', 5); a.smokeT = 1; const n = q.gap.side === 'n'; ped(a.x + 26, n ? 214 : 314, [wait(4, 'proud'), go(a.x + 90, n ? 166 : 364), go(a.x + 900, n ? 166 : 364)], { coat: a.g.coat }); }
}
function crewEnd() {   // from careerEnd: pay everybody
  const c = cr(), s = G.st; let net = aideEnd(); if (!act2()) return net; c.a2n = (c.a2n || 0) + 1; c.pn = c.pn || {}; c.pn[c.path || 'cle'] = (c.pn[c.path || 'cle'] || 0) + 1; G.crewT = []; if (c.path === 'carnet' && !easy()) { let v = 0; for (const q of World.clients) if (q.forf && q.everDone && subOf(q)) v += FORF(q.gap.x) * (1 - SUBK); v = +v.toFixed(2); G.cash -= v; s.wage = (s.wage || 0) + v; net -= v; }
  for (const a of crews()) { const R0 = a.unit === 3 ? null : rd(a.unit), W = cw(a.unit); if (a.sb) { R0.dmg = 0.1; if (W) { W.nights++; W.xp = (W.xp || 0) + a.doors; } G.crewT.push([a.g.n, a.doors]); continue; } if (R0 && !easy()) R0.dmg = +a.dmg.toFixed(3); if (a.unit === 3) { const v = easy() ? 0 : subBill(a); if (v) { (c.owe = c.owe || []).push({ i: a.sid, v }); } continue; } if (a.wage) { const w = easy() ? 0 : a.wage; G.cash -= w; s.wage = (s.wage || 0) + w; net -= w; if (!a.sub && W) { W.nights++; W.xp = (W.xp || 0) + a.doors; } } G.crewT.push([a.g.n, a.doors]); }
  for (const k in c.asg) if (c.asg[k] === 3) delete c.asg[k]; rollGuys(c); return net;
}

// ── drawing ──
const crewSpr = (a) => { const t = a.unit !== 3 && cr() && act2() ? rd(a.unit || 1) : null; return truckSpr(t || (a.col ? newTruck('pick', 0, { col: a.col }) : newTruck('rouge'))); };
function drawCrew(a, cam) {
  const sp0 = crewSpr(a), x = a.x - cam; a.dth = a.dth == null ? a.th : a.dth + clamp(nrm(a.th - a.dth), -0.09, 0.09); ctx.save(); ctx.translate(x + 4, a.y + 5); ctx.rotate(a.dth); ctx.fillStyle = 'rgba(8,12,34,0.4)'; ctx.fillRect(-42, -17, 84, 34); ctx.restore();
  ctx.save(); ctx.translate(x, a.y); ctx.rotate(a.dth); { const k = Math.min(1, 92 / sp0.width); ctx.drawImage(sp0, -sp0.width * k / 2, -sp0.height * k / 2, sp0.width * k, sp0.height * k); } ctx.fillStyle = 'rgba(40,30,30,0.55)'; for (let k = 0; k < a.dmg * 9; k++) ctx.fillRect(-34 + (k * 29 % 62), -12 + (k * 17 % 24), 5, 3);
  ctx.translate(TRM.L / 2 + 9, 0); { const R1 = a.unit !== 3 && cr() ? rd(a.unit || 1) : null, B1 = R1 && GEARS[R1.g.blade]; ctx.fillStyle = B1 ? B1.col[0] : a.down ? '#e2a61e' : '#b08a30'; ctx.fillRect(a.down ? -2 : 0, -18.5, 5, 37); } if (a.down && a.load > 0.02) { ctx.fillStyle = 'rgb(226,234,248)'; ctx.beginPath(); ctx.ellipse(-4, 0, 3 + Math.min(1, a.load / 2) * 6, 15, 0, 0, TAU); ctx.fill(); } ctx.restore();
  if (a.st === 'dead' && Math.random() < 0.4) G.parts.push({ kind: 'puff', x: a.x + Math.cos(a.th) * 30, y: a.y + Math.sin(a.th) * 30, vx: rn(-8, 8), vy: -20, t: 1 });
}
function crewLights(l, cam) { for (const a of crews()) crewLight1(a, l, cam); }
function crewLight1(a, l, cam) { if (a.st === 'off' || a.st === 'dead') return; const x = a.x - cam; if (!(x > -300 && x < VW + 300) || !isFinite(a.y) || !isFinite(a.th)) return; headCone(l, x + Math.cos(a.th) * 44, a.y + Math.sin(a.th) * 44, a.th, 200, 0.5); amber(l, x, a.y, 80, 0.45 + 0.4 * Math.sin(G.t * 7)); }
// ── who does which door: the list, with the clock stopped ──
function dispatchInput(inp) {
  const e = inp.e, D = World.clients, n = D.length; G.dsel = clamp(G.dsel || 0, 0, n - 1); if (e.up) { G.dsel = (G.dsel + n - 1) % n; Audio.blip(); } if (e.down) { G.dsel = (G.dsel + 1) % n; Audio.blip(); }
  if (e.left || e.right) { const r = Math.ceil(n / 2), k = G.dsel < r ? G.dsel + r : G.dsel - r; G.dsel = Math.min(k, n - 1); Audio.blip(); }
  if (e.x) { const x = D[G.dsel].gap.x, c = cr(), U = [1, 2, 3].filter((u) => u === 3 ? G.crew3 : cw(u)); let u = +c.asg[x] || 0; for (;;) { u = U.find((k) => k > u) || 0; if (!u) { delete c.asg[x]; break; } const f = withU(u, () => hisDoors().length < holdMax()); if (f) { c.asg[x] = u; break; } G.listMsg = [withU(u, () => drv().n + ' : « ' + (holdMax() === 7 ? 'Sept' : 'Six') + ', c\'est mon maximum, boss. »'), G.t]; Audio.bad(); } Audio.blip(); Save.store(); }
  if (e.r1 && !G.crew3) { G.list = false; if (!callSub()) Audio.bad(); return; }
  if (e.tri) { splitDoors(); Audio.ding(); Save.store(); } if (e.sq || e.o) { G.list = false; Audio.blip(); }
}
const whoTag = (q, x, y) => { if (!act2() || !anyCrew()) return; const u = unitOf(q), h = u > 0; ctx.fillStyle = ['#2e6244', '#c8323a', '#3a6ab0', '#6a6a74'][u]; rrect(ctx, x, y - 8, 46, 16, 5); ctx.fill(); txt(h ? withU(u, () => drv().n).slice(0, 7) : 'toi', x + 23, y + 1, 10.5, '#fff', 'center', 800); };
// ── the kitchen: the team ──
function crewRows() {
  const c = cr(), R = [], free = c.path === 'pelle' ? false : c.path === 'carnet' ? !c.crew || !c.crew2 : c.t3 ? !c.crew || !c.crew2 : !!c.red && !c.crew; if (c.path === 'pelle') R.push({ aide: 1, name: 'Gaétane', right: money(HELPW), on: false, desc: 'A fait les escaliers à pied pendant que tu pousses.', act() {} }); for (const u of [1, 2]) if (cw(u)) withU(u, () => { const g = guy(), k = 'fire' + u; R.push({ g, u, id: cw().id, mine: true, name: g.n, right: cw().sub ? Math.round((1 - SUBK) * 100) + ' %' : money(wageOf()), on: true, desc: g.t, act: () => { if (H.sure !== k) { H.sure = k; H.msg = ['✕ encore pour mettre ' + g.n + ' dehors.', '']; Audio.blip(); } else { H.sure = null; fire(u); } } }); });
  for (const i of c.cand || []) { const g = GUYS[i]; if (c.path !== 'pelle') R.push({ g, id: i, name: g.n, right: c.path === 'carnet' ? Math.round((1 - SUBK) * 100) + ' %' : money(g.wage), on: free, desc: g.t, act: () => hire(i) }); }
  for (const u of [1, 2]) { const T1 = rd(u); if (!T1 || (cw(u) && cw(u).sub) || c.path === 'pelle') continue; const d = T1.dmg, cost = Math.max(1, Math.round(d * RED_COST)), nm = tName(T1); if (d > 0.03) R.push({ name: 'Réparer ' + nm, tr: u, right: money(cost), bar: d, on: canPay(cost), desc: d > 0.8 ? 'Y part même pas. Sans ça, ton gars reste chez eux.' : 'Passé la moitié, y peut lâcher en pleine nuit.', act: () => { pay(cost); T1.dmg = 0; Audio.clang(); H.msg = null; } }); }
  if (c.k === 0 && c.y > (c.act2y || 0) && !act3()) for (const k of PK3) if (k !== (c.path || 'cle')) R.push({ path: k, name: 'Changer pour ' + PATHS[k].n.toLowerCase(), right: money(100), on: canPay(100), desc: PATHS[k].a, act: () => { if (H.sure !== k) { H.sure = k; H.msg = ['Tout le monde change de job. Sûr ?', kbz('✕ encore')]; return Audio.blip(); } H.sure = null; changePath(k); } });
  return R;
}
