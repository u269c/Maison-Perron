// ── THE CAREER · what happens between the nights ──────────────────────────────────────────
// A winter is eight storms. After each one Gérard comes home: la cuisine. The garage, the catalogue, the phone, the evenings
// before the next storm, the ledger. Cash, dents, hose, gear and what each client thinks of you carry over.
// 1965 prices are today's Plowbook prices in C$ (US$ ×1.44) divided by 9.84; "game rule" where the research has no number.
const STORMS_N = 8, SIZES = [0, 0, 1, 1, 2, 0, 2, 1], C0 = { cash: 18, rep: 3 };
const GEAR = [
  { k: 'sable', cost: 4, name: 'Six poches de sable', desc: 'Dans la boîte, sur l\'essieu. Le cul du truck suit un peu mieux. Bon pour un hiver.' },                                              // game rule
  { k: 'phares', cost: 14, name: 'Un spotlight sur le toit', desc: 'Tu vois venir les chars, les bancs de neige pis le monde de plus loin.' },                                                    // game rule
  { k: 'pneus', cost: 48, name: 'Quatre pneus à neige neufs, avec chaînes', desc: 'Ça colle : 25 % plus de grip. Tu tournes mieux pis tu glisses moins.' },                                        // game rule
  { k: 'ailes', cost: 62, name: 'Des ailes sur la blade', desc: 'Deux panneaux soudés aux bouts. La blade pousse 35 % plus de neige avant que ça déborde.' },                                       // game rule
  { k: 'hose', cost: 110, name: 'Pompe pis hoses neuves', desc: 'Fini l\'huile sur la neige : la hose ne pète plus.' },                                                                              // hydraulic pump US$500–1,000 today
  { k: 'couteau', cost: 198, name: 'Un couteau au carbure', desc: 'Il gratte jusqu\'à l\'asphalte pis il s\'use deux fois moins vite.' },                                                          // carbide edge US$1,200–1,500 today
  { k: 'quatre', cost: 930, name: 'Un 4×4 usagé, vert, 1956', desc: 'Les quatre roues tirent. Une p\'tite manette le remet en 2×4, pour le fun. Le rêve de Gérard.' },                                                 // a tenth of a new pickup and plow, US$63,500 today
];
const EVES = [
  { k: 'toit', name: 'Pelleter un toit', desc: 'Cinq heures de pelle pour un voisin.', right: () => '+' + money(12.5) },          // five hours at today's $25/h
  { k: 'truck', name: 'Bricoler dans le garage', desc: 'Répare la pire pièce du truck. Tu payes juste la pièce, pas la main-d\'œuvre.', right: () => { const g = worst(); return g ? partName(g.k) + ' · ' + (g.part ? money(g.part) : 'gratis') : 'rien à faire'; } },
  { k: 'portes', name: 'Faire le tour des portes', desc: 'Une chance de signer un nouveau client. Sinon, ça fait toujours plaisir aux autres.', right: () => Math.round(doorOdds() * 100) + ' %' },
  { k: 'souper', name: 'Souper en famille', desc: 'Du pâté chinois avec Thérèse pis Louise. Reposé, t\'es de bonne humeur : 1 $ de tip par driveway vert.', right: () => cr().rest ? 'reposé' : '♥' },
];
const cr = () => (slot() || {}).car || null, own = (k) => !!(cr() && cr().up[k]);
const partName = (k) => ({ blade: 'la blade', mount: 'la frame', front: 'le radiateur', lightL: 'la lumière gauche', lightR: 'la lumière droite', steer: 'la direction', body: 'la carrosserie', engine: 'le moteur' })[k];
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], DAY3 = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'], MON = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juill.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const dayAt = (c, d, add = 0) => new Date(Date.UTC(c.y, 11, 17 + (c.b0 || 0) + d + add)), dateS = (t, long) => (long ? DAYS : DAY3)[t.getUTCDay()] + ' ' + t.getUTCDate() + ' ' + MON[t.getUTCMonth()] + (long ? '' : ' ' + t.getUTCFullYear());
const wName = (c) => c.y + '–' + String(c.y + 1).slice(2);
const fixCar = (c) => { const D = { dmg: {}, up: {}, mood: {}, raise: {}, forf: {}, lost: [], hist: [], seen: [], asked: {}, fam: 0, rep: C0.rep, cash: C0.cash, eve: 2, eveN: 2 }; for (const k in D) if (c[k] == null) c[k] = D[k]; if (c.sup == null) c.sup = c.fam; if (c.fw == null) c.fw = c.fam; return c; };   // a field an older version didn't know
function newCareer(s) { const c = { y: 1965, k: 0, cash: C0.cash, rep: C0.rep, dmg: {}, hose: 1, up: {}, mood: {}, raise: {}, forf: {}, lost: [], hist: [], eve: 2, asked: {}, news: null, seen: [], fam: 0, wn: 0 }; s.car = c; planWinter(c, s.seed); return c; }
// the winter's eight storms: when, how much, in how many bursts. The first one of a new game is always the same small storm
function planWinter(c, seed) {
  const r = mulberry((seed ^ (c.y * 7919)) >>> 0); let d = 0; c.plan = []; c.b0 = c.wn ? -25 + Math.floor(r() * 21) : 0;   // the first winter starts on December 17; the others anywhere from November 22 to December 12
  for (let k = 0; k < STORMS_N; k++) {
    if (k) d += 5 + Math.floor(r() * 9); if (k === 1 && !c.wn) d = 7; const z = k === 0 && c.wn === 0 ? 0 : clamp(SIZES[k] + (r() < 0.2 ? 1 : 0) - (r() < 0.2 ? 1 : 0), 0, 2), d0 = z ? 6 : 5, cm = [11, 15.5, 19][z] + r() * 3; let b;
    if (k === 0 && c.wn === 0) { c.plan.push({ d, z, cm: 12, d0: 5, b: STORMS[0].b }); continue; }
    // bursts: one to three, never touching the city plow's hour, each with its own rate
    const n = z === 2 ? 1 + (r() < 0.6 ? 1 : 0) : r() < 0.35 ? 3 : 2, rate = [2.3, 2.7, 3.4][z], span = (cm - d0) / rate * 60, start = r() * 28, gap = 302 - start - span, w = Array.from({ length: n }, () => 0.5 + r()), g = Array.from({ length: n }, () => 0.35 + r()), W = w.reduce((a, q) => a + q, 0), S = g.reduce((a, q) => a + q, 0); let m = start; b = [];
    for (let i = 0; i < n; i++) { const len = span * w[i] / W, f = 0.85 + r() * 0.3; b.push([Math.round(m), Math.round(m + len / f), +(rate * f).toFixed(2)]); m += len / f + Math.max(8, gap * g[i] / S * (i < n - 1 ? 1 : 0)); }
    if (b[n - 1][1] > 306) { const over = b[n - 1][1] - 306; for (const q of b) { q[0] = Math.max(0, q[0] - over); q[1] -= over; } if (b[0][1] <= b[0][0]) b.shift(); }
    c.plan.push({ d, z, cm: Math.round(cm), d0, b });
  }
  // Christmas Eve: always the second storm of the first winter, one winter out of two after that
  const d24 = 7 - c.b0; if (!c.wn) c.plan[1].noel = 1; else if (r() < 0.5) { const i = c.plan.findIndex((p, k) => k && c.plan[k - 1].d <= d24 - 4 && (k === STORMS_N - 1 || c.plan[k + 1].d >= d24 + 4)); if (i > 0) { c.plan[i].d = d24; c.plan[i].noel = 1; } }
}
// ── start and end of a night ──
function careerNight() {   // called at the end of resetNight, once the street is there
  const c = cr(); G.date = null; if (!c) return; const p = c.plan[c.k] || c.plan[0], P = Truck; G.date = [dateS(dayAt(c, p.d)), dateS(dayAt(c, p.d, 1))];
  G.cash = c.cash; G.rep = c.rep; if (!easy()) { for (const k of PART_KEYS) P.dmg[k] = c.dmg[k] || 0; P.hose = own('hose') ? 1 : c.hose; }
  crewNight(); G.gar0 = garageTotal(); P.drive = own('quatre') && !c.two ? 'awd' : 'rwd'; P.cap = own('ailes') ? 2.7 : 2.0; paintTruck(); for (const q of World.clients) { q.raise = c.raise[q.gap.x] || 0; q.forf = c.forf[q.gap.x] || 0; }
}
function dropLost() { const c = cr(); if (!c || !c.lost.length) return; World.clients = World.clients.filter((q) => { const gone = c.lost.includes(q.gap.x); if (gone) q.gap.client = null; return !gone; }); World.clients.forEach((q, k) => { q.k = k; q.gap.client = k; }); }
const grip = () => cr() ? (own('pneus') ? 1.25 : 1) * (own('sable') ? 1.07 : 1) : 1;
function paintTruck() { const four = own('quatre'); if (paintTruck.now === four) return; paintTruck.now = four; TRUCKC = four ? truckSprite([46, 98, 68], [214, 210, 188]) : truckSprite(); if (TRUCK3) { const x = TRUCK3.getContext('2d'); x.clearRect(0, 0, TRUCK3.width, TRUCK3.height); x.drawImage(TRUCKC, 0, 0, TRUCK3.width, TRUCK3.height); } }
function careerEnd(net) {   // called at the end of endNight
  const c = cr(); G.left = []; if (!c) return; const s = G.st, P = Truck, p = c.plan[c.k]; c.lost = c.lost.filter((x) => !(G.signed || []).includes(x));
  net += crewEnd(); if (s.noel === 'out') { const t = 2 * s.done; G.cash += t; s.tips += t; net += t; } if (c.rest) { const t = s.done; G.cash += t; s.tips += t; c.rest = false; net += t; }
  c.grn = c.grn || {}; for (const q of World.clients) if (q.forf) { const x = q.gap.x, k = c.grn[x] || (c.grn[x] = { n: 0, g: 0 }); k.n++; if (q.ok) k.g++; }
  for (const q of World.clients) { const x = q.gap.x, m = c.mood[x] == null ? 3 : c.mood[x]; let n = m + (q.ok ? 1 : q.everDone ? 0 : -2); if (q.picky && q.ok && q.passes && q.pickN === q.passes) n++;
    if (q.forf && !q.everDone && !easy()) { const v = FORF(x); G.cash -= v; s.claims += v; net -= v; } c.mood[x] = clamp(n, 0, 5); if (n <= 0 && !easy() && World.clients.length - G.left.length > 4) { G.left.push(q.name); c.lost.push(x); if (q.forf) { const v = (STORMS_N - 1 - c.k) * FORF(x); G.cash -= v; s.claims += v; net -= v; } delete c.mood[x]; delete c.forf[x]; delete c.raise[x]; const S = slot(); if (S.extra) S.extra = S.extra.filter((e) => e !== x); } }
  c.cash = +G.cash.toFixed(2); c.rep = G.rep; for (const k of PART_KEYS) c.dmg[k] = easy() ? c.dmg[k] || 0 : +P.dmg[k].toFixed(3); if (!easy()) { if (P.hose > 0) c.hose = P.hose; else { c.hose = 0.6; } }
  c.hist.push({ y: c.y, k: c.k, d: p.d, cm: Math.round(G.fell), done: s.done, n: World.clients.length, net: +net.toFixed(2), cash: c.cash, moved: +s.moved.toFixed(1), passes: s.passes, side: s.sideN, hits: s.hits, L: +s.litres.toFixed(1), km: +s.km.toFixed(2), top: Math.round(s.top) }); if (c.hist.length > 640) c.hist.shift();
  c.k++; c.asked = {}; const gap = c.k < STORMS_N ? c.plan[c.k].d - p.d : 0; c.eve = gap >= 9 ? 3 : 2; c.eveN = c.eve; if (c.k < STORMS_N) morning(c); else c.news = null; c.phase = 'hub'; Save.store(); return net;
}
function nextWinter() {
  const c = cr(), R = { n: [], v: 0 }, F = {}; for (const q of World.clients) { const x = q.gap.x; if (c.forf[x] && renews(x) && !c.lost.includes(x)) { const v = Math.round(STORMS_N * FORF(x)); R.n.push(q.name); R.v += v; F[x] = v; } }
  c.y++; c.k = 0; c.wn++; c.fw = 0; c.forf = F; c.grn = {}; c.rn = R.n.length ? R : null; c.up.sable = false; c.rest = false; c.asked = {}; c.eve = c.eveN = 3; for (const x in c.mood) c.mood[x] = Math.max(2, c.mood[x]); planWinter(c, slot().seed); c.cash = +(c.cash + R.v).toFixed(2); morning(c); Save.store();
}

// ── the garage ──
function carGarage() { const D = cr().dmg; return PART_KEYS.filter((k) => (D[k] || 0) > 0.03).map((k) => { const p = PARTS[k], d = D[k], part = d >= p.at ? p.part : 0; return { k, d, part, cost: Math.max(1, Math.round(p.h * d * MECH + part)) }; }); }
const worst = () => carGarage().sort((a, b) => b.cost - a.cost)[0] || null;
const canPay = (v) => cr().cash >= v;
function pay(v) { const c = cr(); c.cash = +(c.cash - v).toFixed(2); Save.store(); }
// ── the evenings ──
const freeGaps = () => { const c = cr(), s = slot(); return World.gaps.filter((g) => g.client == null && !(s.extra || []).includes(g.x) && !c.lost.includes(g.x)); };
const doorOdds = () => World.clients.length + ((slot().extra || []).filter((x) => !World.clients.some((q) => q.gap.x === x)).length) >= sideMax() || !freeGaps().length ? 0 : clamp(0.25 + cr().rep * 0.1 + (act2() ? 0.15 : 0), 0.25, 0.9);
function evening(k) {
  const c = cr(); if (c.eve <= 0) return Audio.bad();
  if (k === 'toit') { pay(-12.5); H.msg = ['Le toit est clean. T\'as le dos en compote.', '+12,50 $']; }
  else if (k === 'truck') { const g = worst(); if (!g) { H.msg = ['Y a rien de cassé. Profites-en !', '']; return Audio.bad(); } if (g.part > 0 && !canPay(g.part)) { H.msg = ['Y te manque le cash pour la pièce.', money(g.part)]; return Audio.bad(); } pay(g.part); c.dmg[g.k] = 0; H.msg = ['Tu répares ' + partName(g.k) + ' toi-même.', g.part ? '−' + money(g.part) : 'gratis']; Audio.clang(); }
  else if (k === 'portes') { const o = doorOdds(), F = freeGaps(); if (Math.random() < o) { const g = F[Math.random() * F.length | 0], s = slot(); s.extra = s.extra || []; s.extra.push(g.x); hubStreet(); const n = World.clients.find((q) => q.gap.x === g.x); H.msg = [(n ? n.name : 'Un voisin') + ' signe avec toi !', '+1 client']; ach('signe'); if (World.clients.length >= 10) ach('dix'); } else { for (const q of World.clients) c.mood[q.gap.x] = Math.min(5, (c.mood[q.gap.x] == null ? 3 : c.mood[q.gap.x]) + 1); H.msg = ['Pas de nouveau client, mais le monde t\'aime la face.', 'tous +♥']; } }
  else { c.fam++; c.sup = (c.sup || 0) + 1; c.fw = (c.fw || 0) + 1; c.rest = true; H.msg = [SUPPER[(c.sup - 1) % SUPPER.length], 'reposé']; }
  c.eve--; Audio.ding(); Save.store();
}
// ── the phone ──
const FORF = (x) => 9 + 2 * (cr().raise[x] || 0);   // what one night of a flat rate is worth, and what you give back for a night you missed
// a flat rate that finds green at 7:00 more often than yellow renews by itself next winter
const grn = (x) => (cr().grn || {})[x] || { n: 0, g: 0 }, renews = (x) => { const q = grn(x); return q.n >= 3 && q.g > q.n / 2; }, forfTag = (x) => { const q = grn(x); return 'forfait' + (q.n ? ' · ' + q.g + '/' + q.n + (q.g > 1 ? ' verts' : ' vert') : ' payé') + (renews(x) ? ' · renouvelle' : ''); };
const nightsLeft = () => STORMS_N - cr().k, moodOf = (q) => { const m = cr().mood[q.gap.x]; return m == null ? 3 : m; };
const forfPrice = (q) => Math.round(nightsLeft() * FORF(q.gap.x)), raiseOdds = (q) => [0, 0.1, 0.25, 0.45, 0.65, 0.85][moodOf(q)];
function askRaise(q) { const c = cr(), x = q.gap.x; if (c.asked[x] || c.forf[x] || (c.raise[x] || 0) >= 3) return Audio.bad(); c.asked[x] = 1; if (Math.random() < raiseOdds(q)) { c.raise[x] = (c.raise[x] || 0) + 1; H.msg = [q.name + ' : « Correct, tu l\'mérites. »', '+' + money(RAISE) + ' la passe']; Audio.ding(); } else { c.mood[x] = Math.max(1, moodOf(q) - 1); H.msg = [q.name + ' : « T\'es malade ! À c\'prix-là ? »', '−♥']; Audio.bad(); } Save.store(); }
function askForf(q) { const c = cr(), x = q.gap.x; if (c.forf[x] || moodOf(q) < 3) { H.msg = c.forf[x] ? null : [q.name + ' : « On va attendre de voir. »', '']; return Audio.bad(); } if (H.sure !== x) { H.sure = x; return Audio.blip(); } H.sure = null; const v = forfPrice(q); c.forf[x] = v; pay(-v); H.msg = [q.name + ' paye tout l\'hiver d\'un coup.', '+' + money(v)]; Audio.ding(); }
// ── the news: one small thing a day, and a choice ──
const wound = (k, v) => { const D = cr().dmg; D[k] = Math.min(1, (D[k] || 0) + v); }, love = (v) => { for (const q of World.clients) cr().mood[q.gap.x] = clamp(moodOf(q) + v, 1, 5); };
// ── LA CUISINE ──
const H = { sel: 5, open: null, cur: 0, msg: null, sure: null, t: 0 };
const SPOTS = [
  { k: 'cal', name: 'Les soirées', x: 52, y: 92, w: 122, h: 134 }, { k: 'phone', name: 'Le téléphone', x: 206, y: 128, w: 70, h: 116 }, { k: 'garage', name: 'Le garage', x: 322, y: 84, w: 300, h: 168 },
  { k: 'cata', name: 'Le catalogue', x: 356, y: 362, w: 124, h: 64 }, { k: 'livre', name: 'Le livre de Thérèse', x: 520, y: 356, w: 130, h: 70 }, { k: 'go', name: 'Les clés', x: 786, y: 146, w: 84, h: 92 },
  { k: 'crew', name: 'L\'équipe', x: 886, y: 142, w: 66, h: 120, act: 2 },
];
function hubStreet() { loadStreet(slot().seed, slot().extra || []); dropLost(); const c = cr(), p = c && c.plan[Math.min(c.k, c.plan.length - 1)]; pickFancy(slot().seed, p ? p.z : 0); }
const GO = SPOTS.findIndex((s) => s.k === 'go'), spots = () => SPOTS.filter((s) => !s.act || (cr().act || 1) >= s.act);
function openHub() { G.easyN = null; hubStreet(); paintTruck(); G.state = 'hub'; Object.assign(H, { sel: 5, open: null, cur: 0, msg: null, sure: null, sureGo: false }); H.sel = GO; if (cr().news && cr().news.r && cr().q && cr().q.length) cr().news = cr().q.shift(); if (cardOf(cr()) && !cr().news.r) { H.open = 'news'; } if (own('quatre') && !cr().act) startAct2(); Audio.musicOn = true; Audio.engine(false, 0, 0); Audio.blade(0, 0, 0); Audio.tires(0); }
function startNight() { Save.store(); resetNight(slot().seed); G.state = 'play'; G.hint = 8; Audio.musicOn = false; const p = cr().plan[cr().k]; toast(dateS(dayAt(cr(), p.d), true) + ' · ' + p.cm + ' cm', 4); }
function hubRows() {   // what the open panel lists
  const c = cr();
  if (H.open === 'garage') { const g = carGarage().sort((a, b) => b.cost - a.cost), all = g.reduce((a, q) => a + q.cost, 0), R = g.map((q) => ({ name: partName(q.k), right: money(q.cost), bar: q.d, on: canPay(q.cost), desc: q.part ? 'Faut changer la pièce (' + money(q.part) + ') pis la poser.' : 'De la main-d\'œuvre, c\'est toute.', act: () => { pay(q.cost); c.dmg[q.k] = 0; Audio.clang(); } })); if (g.length > 1) R.unshift({ name: 'Tout réparer', right: money(all), on: canPay(all), desc: 'Le garage au coin s\'occupe de tout. Prêt pour la prochaine storm.', act: () => { pay(all); c.dmg = {}; Audio.clang(); } }); if (c.hose < 1 && !own('hose')) R.push({ name: 'la hose (patchée)', right: money(17.5), on: canPay(17.5), desc: 'Le tape tient… for now.', act: () => { pay(17.5); c.hose = 1; Audio.clang(); } }); return R; }
  if (H.open === 'cata') return GEAR.map((q) => ({ name: q.name, right: own(q.k) ? '✓' : money(q.cost), done: own(q.k), on: !own(q.k) && canPay(q.cost), desc: q.desc, act: () => { if (q.cost > 500 && H.sure !== q.k) { H.sure = q.k; H.msg = ['Tu vides la jarre pour vrai ?', kbz('✕ encore')]; return Audio.blip(); } H.sure = null; pay(q.cost); c.up[q.k] = true; if (q.k === 'hose') c.hose = 1; if (q.k === 'quatre') { c.dmg = {}; paintTruck(); } H.msg = null; Audio.ding(); Save.store(); if (q.k === 'quatre' && !c.act) startAct2(); } }));
  if (H.open === 'cal') return EVES.map((q) => ({ name: q.name, right: q.right(), on: c.eve > 0, desc: q.desc, act: () => evening(q.k) }));
  if (H.open === 'crew') return crewRows();
  if (H.open === 'phone') return World.clients.map((q) => ({ q, on: true, act: () => askForf(q) }));
  return [];
}
function hubInput(inp) {
  const c = cr(), e = inp.e; H.t += 1 / 60; if (H.open !== H.lo) { H.lo = H.open; H.lt = H.t; } if (e.x && H.t - H.lt < 0.25 && H.t > 0.5) return;
  if (e.opt && H.open && H.open !== 'news' && H.open !== 'act') e.o = true;
  if (H.open === 'news') { const N = cardOf(c); if (!N) { H.open = null; return; } if (H.nk !== (c.news.r ? 2 : 1)) { H.nk = c.news.r ? 2 : 1; H.nt = H.t; } if (H.t - H.nt < 0.4) return; if (c.news.r) { if (e.x || e.o) { H.nk = 0; H.nt = H.t; Audio.blip(); if (c.q && c.q.length) { c.news = c.q.shift(); H.cur = 0; Save.store(); } else H.open = null; } return; } if (N.b && (e.left || e.right || e.up || e.down)) { H.cur = 1 - (H.cur > 0 ? 1 : 0); Audio.blip(); } if (e.x) { c.news.r = (H.cur && N.b ? N.b : N.a)[1](); H.cur = 0; Audio.ding(); Save.store(); } return; }
  if (H.open === 'act') { if (e.x) { H.open = c.news && !c.news.r ? 'news' : 'crew'; H.cur = 0; Audio.blip(); } return; }
  if (H.open) {
    if (H.open === 'livre') { if (e.left || e.right) { H.page = 1 - (H.page || 0); Audio.blip(); } if (e.o || e.x) { H.open = null; Audio.blip(); } return; }
    const R = hubRows(), n = R.length; if (n) { if (e.up) { H.cur = (H.cur + n - 1) % n; H.sure = null; H.msg = null; Audio.blip(); } if (e.down) { H.cur = (H.cur + 1) % n; H.sure = null; H.msg = null; Audio.blip(); } H.cur = Math.min(H.cur, n - 1); }
    if (e.o) { H.open = null; H.msg = null; H.sure = null; Audio.blip(); return; } if (e.sq && H.open === 'phone' && R[H.cur]) { H.sure = null; return askRaise(R[H.cur].q); }
    if (e.x && n) { const r = R[H.cur]; if (r.on) { if (H.open !== 'phone' && H.open !== 'crew') H.msg = null; r.act(); H.cur = Math.min(H.cur, Math.max(0, hubRows().length - 1)); } else Audio.bad(); } return;
  }
  const SP = spots(), n = SP.length; if (e.left || e.up) { H.sel = (H.sel + n - 1) % n; Audio.blip(); } if (e.right || e.down) { H.sel = (H.sel + 1) % n; Audio.blip(); }
  if (e.o) { if (H.sel !== GO) { H.sel = GO; Audio.blip(); } return; }
  if (e.opt) { Save.store(); resetNight(); G.state = 'title'; G.sel = 0; Audio.blip(); return; }
  if (e.left || e.right || e.up || e.down) H.sureGo = false;
  if (e.x) { const k = SP[H.sel].k; Audio.blip(); if (k === 'go') { if (c.eve > 0 && c.eve === c.eveN && !H.sureGo) { H.sureGo = true; return; } H.sureGo = false; return startNight(); } H.open = k; H.cur = 0; H.msg = null; }
}
// ── drawing: the kitchen, at half size and doubled, like everything else in 1965 ──
let KITC = null;
function kitchen() {
  if (KITC) return KITC; const [c, x] = mk(480, 270), r = mulberry(65), F = (a, b, w, h, q) => { x.fillStyle = typeof q === 'string' ? q : rgb(q); x.fillRect(a, b, w, h); }, N = (a, b, w, h, q, v) => { for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { const k = 1 - v / 2 + r() * v; F(a + xx, b + yy, 1, 1, [q[0] * k, q[1] * k, q[2] * k]); } };
  N(0, 0, 480, 134, [146, 178, 154], 0.06); for (let i = 0; i < 480; i += 16) for (let j = 6; j < 130; j += 16) F(i + (j / 16 % 2 | 0) * 8, j, 2, 2, [166, 196, 170]);   // the wallpaper
  N(0, 134, 480, 34, [214, 200, 164], 0.05); F(0, 132, 480, 3, [120, 84, 54]); for (let i = 0; i < 480; i += 12) F(i, 136, 1, 32, [192, 176, 140]); F(0, 166, 480, 3, [96, 66, 44]);   // wainscot
  for (let j = 0; j < 7; j++) for (let i = -1; i < 26; i++) { const w = 20 + j * 1.5; F(240 + (i - 13) * w, 169 + j * 15, w + 1, 15, (i + j) % 2 ? [176, 92, 66] : [222, 206, 176]); }   // checkered linoleum
  // the back door with a coat, the calendar, the phone, the window frame
  F(380, 28, 58, 140, [112, 78, 50]); F(384, 32, 50, 132, [138, 98, 64]); F(392, 40, 34, 40, [70, 96, 140]); F(408, 40, 2, 40, [112, 78, 50]); F(392, 59, 34, 2, [112, 78, 50]); F(428, 100, 4, 6, [220, 190, 90]);
  F(26, 46, 61, 66, [250, 246, 232]); F(26, 46, 61, 15, [178, 44, 40]); F(24, 44, 65, 3, [90, 64, 42]);
  F(103, 64, 35, 50, [30, 30, 34]); F(106, 67, 29, 44, [46, 46, 52]); x.fillStyle = rgb([230, 226, 210]); x.beginPath(); x.arc(120, 86, 10, 0, TAU); x.fill(); x.fillStyle = rgb([46, 46, 52]); for (let k = 0; k < 10; k++) { x.beginPath(); x.arc(120 + Math.cos(k * 0.62) * 7, 86 + Math.sin(k * 0.62) * 7, 1.5, 0, TAU); x.fill(); } F(101, 60, 39, 7, [30, 30, 34]); F(99, 58, 9, 9, [30, 30, 34]); F(133, 58, 9, 9, [30, 30, 34]); for (let k = 0; k < 9; k++) F(104 + (k % 2) * 3, 114 + k * 2, 3, 2, [30, 30, 34]);
  F(160, 40, 152, 88, [232, 226, 206]); F(154, 128, 164, 6, [240, 234, 216]);
  // the stove and the fridge at the right edge
  F(442, 70, 38, 98, [236, 236, 228]); F(442, 106, 38, 2, [170, 170, 168]); F(446, 80, 3, 18, [180, 180, 184]); F(446, 114, 3, 24, [180, 180, 184]); F(452, 84, 12, 10, [250, 244, 210]); F(455, 86, 3, 5, [200, 60, 50]); F(459, 88, 4, 3, [60, 90, 160]);
  F(0, 104, 14, 64, [226, 226, 220]); F(0, 104, 14, 3, [60, 60, 64]);
  // the table: oilcloth, coffee, the catalogue, the ledger
  F(76, 172, 330, 6, [150, 104, 66]); F(66, 178, 350, 44, [204, 60, 54]); for (let i = 66; i < 416; i += 12) F(i, 178, 6, 44, [232, 224, 208]); x.globalAlpha = 0.4; for (let j = 178; j < 222; j += 12) F(66, j, 350, 6, [204, 60, 54]); x.globalAlpha = 1; F(66, 222, 350, 4, [120, 40, 36]); F(84, 226, 12, 44, [110, 74, 46]); F(386, 226, 12, 44, [110, 74, 46]);
  F(180, 184, 56, 25, [244, 238, 220]); F(180, 184, 28, 25, [214, 60, 50]); F(184, 188, 20, 3, [250, 240, 200]); F(184, 194, 20, 10, [90, 120, 80]); for (let k = 0; k < 5; k++) F(213, 188 + k * 4, 18, 1, [150, 140, 130]); F(212, 188, 8, 7, [120, 150, 190]);
  F(262, 180, 61, 31, [70, 44, 30]); F(264, 182, 28, 27, [246, 238, 214]); F(293, 182, 28, 27, [246, 238, 214]); for (let k = 0; k < 6; k++) { F(267, 186 + k * 4, 22, 1, [130, 150, 190]); F(296, 186 + k * 4, 22, 1, [130, 150, 190]); } F(316, 176, 2, 16, [230, 180, 60]);
  F(150, 188, 11, 10, [250, 250, 246]); F(161, 190, 3, 5, [250, 250, 246]); F(152, 188, 7, 2, [70, 44, 28]);
  return KITC = c;
}
function person2(x, y, coat, hair, skin = [236, 196, 160]) { const F = (a, b, w, h, q) => { ctx.fillStyle = rgb(q); ctx.fillRect(x + a * 2, y + b * 2, w * 2, h * 2); }; F(-10, 8, 20, 26, coat); F(-7, -8, 14, 15, skin); F(-8, -11, 16, 6, hair); F(-4, -1, 2, 2, [30, 24, 24]); F(3, -1, 2, 2, [30, 24, 24]); F(-2, 4, 4, 1, [180, 90, 80]); return F; }
function hubScreen() {
  const c = cr(), t = G.t, p = c.plan[c.k], end = c.k >= STORMS_N; ctx.imageSmoothingEnabled = false; ctx.drawImage(kitchen(), 0, 0, VW, VH);
  // through the window: the yard, the truck, the weather
  ctx.save(); ctx.beginPath(); ctx.rect(332, 90, 280, 156); ctx.clip(); const g = ctx.createLinearGradient(0, 90, 0, 246); g.addColorStop(0, '#6f8fc0'); g.addColorStop(1, '#c9d8ee'); ctx.fillStyle = g; ctx.fillRect(332, 90, 280, 156); ctx.fillStyle = '#7a4a3c'; ctx.fillRect(332, 120, 120, 70); ctx.fillStyle = '#92604c'; ctx.fillRect(480, 132, 132, 60); ctx.fillStyle = '#f2f6fc'; ctx.fillRect(328, 114, 128, 9); ctx.fillRect(476, 126, 140, 9); ctx.fillStyle = '#ffd98a'; for (const [a, b] of [[350, 138], [392, 138], [506, 148], [560, 148]]) ctx.fillRect(a, b, 14, 18); ctx.fillStyle = '#eef3fb'; ctx.fillRect(332, 188, 280, 60); ctx.fillStyle = '#d3deef'; ctx.fillRect(332, 232, 280, 16);
  ctx.fillStyle = 'rgba(40,50,90,0.3)'; ctx.fillRect(402, 226, 160, 8); ctx.drawImage(TRUCKC, 396, 158, TRK.L * 1.9, (TRK.W + 6) * 1.9); if (own('ailes') || true) { ctx.fillStyle = '#e2a61e'; ctx.fillRect(566, own('ailes') ? 156 : 162, 7, own('ailes') ? 74 : 62); } const dents = carGarage().length; ctx.fillStyle = 'rgba(30,20,20,0.6)'; for (let k = 0; k < Math.min(6, dents); k++) ctx.fillRect(420 + k * 23, 172 + (k * 37 % 40), 7, 4);
  ctx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const q = FLK[i * 3 % FLK.length]; ctx.fillRect(332 + ((q.x * 280 + t * 9 + Math.sin(t * q.f + q.p) * 8) % 280), 90 + ((q.y * 156 + t * q.v * 0.35) % 156), 2, 2); } ctx.restore();
  ctx.strokeStyle = '#e8e2ce'; ctx.lineWidth = 8; ctx.strokeRect(332, 90, 280, 156); ctx.fillStyle = '#e8e2ce'; ctx.fillRect(468, 90, 8, 156);
  // the calendar page, and Louise's drawing once she's made it
  const now = dayAt(c, end ? 95 : Math.max(0, p.d - 1)); txt(MON[now.getUTCMonth()].toUpperCase().replace('.', ''), 113, 108, 15, '#fff6e0', 'center', 900, MONO); txt(String(now.getUTCDate()), 113, 168, 50, '#2a2024', 'center', 900); txt(DAYS[now.getUTCDay()], 113, 206, 14, '#8a5a4a', 'center', 800);
  if (c.fam >= 2) { ctx.fillStyle = '#fbf7ea'; ctx.fillRect(654, 96, 84, 62); ctx.fillStyle = '#d84a3a'; ctx.fillRect(668, 120, 40, 16); ctx.fillStyle = '#e8b030'; ctx.fillRect(710, 114, 6, 26); ctx.fillStyle = '#222'; ctx.fillRect(674, 134, 9, 9); ctx.fillRect(696, 134, 9, 9); ctx.fillStyle = '#f0c020'; ctx.fillRect(722, 100, 11, 11); txt('PAPA', 672, 108, 11, '#3a5ab0', 'left', 900); }
  // the family at the table
  const bl = Math.sin(t * 0.9) > 0.985 ? 1 : 0; { const F = person2(700, 276, [110, 150, 180], [90, 56, 36]); F(-9, -6, 3, 14, [90, 56, 36]); F(6, -6, 3, 14, [90, 56, 36]); if (bl) F(-4, -1, 9, 2, [236, 196, 160]); F(-14, 26 + Math.sin(t * 6) * 0.7, 6, 5, [236, 196, 160]); } { const F = person2(206, 266, [170, 80, 90], [60, 40, 34]); F(-9, -9, 18, 5, [60, 40, 34]); F(6, 20 + Math.sin(t * 1.2), 8, 5, [236, 196, 160]); }
  ctx.drawImage(kitchen(), 33, 86, 175, 27, 66, 344, 0, 0); ctx.drawImage(kitchen(), 66, 172, 350, 54, 132, 344, 700, 108);   // the table in front of them
  for (let k = 0; k < 3; k++) { const q = (t * 0.5 + k / 3) % 1; ctx.fillStyle = `rgba(255,255,255,${0.3 * (1 - q)})`; ctx.fillRect(308 + Math.sin(q * 6 + k) * 4, 372 - q * 28, 4, 6); }
  // the money jar, filling up towards the 4×4
  if (!H.open) jar(c, 726, 330, 1.3);
  // keys on the hook
  ctx.fillStyle = '#d8b04a'; ctx.fillRect(824, 196, 5, 22); ctx.beginPath(); ctx.arc(826, 192, 8, 0, TAU); ctx.fill();
  if (c.act === 2) { ctx.fillStyle = '#fbf7ea'; ctx.fillRect(894, 190, 50, 44); if (c.crew) { ctx.fillStyle = rgb(guy().coat); ctx.fillRect(908, 214, 22, 18); ctx.fillStyle = 'rgb(236,196,160)'; ctx.fillRect(912, 200, 14, 15); ctx.fillStyle = 'rgb(70,46,30)'; ctx.fillRect(911, 197, 16, 6); } else txt('?', 919, 214, 28, '#c8323a', 'center', 900); }
  if (!H.open) spots().forEach((s, i) => { const on = i === H.sel, a = on ? 1 : 0.35; ctx.globalAlpha = a; ctx.strokeStyle = on ? '#ff8a2a' : '#fff'; ctx.lineWidth = on ? 4 : 2; rrect(ctx, s.x, s.y, s.w, s.h, 8); ctx.stroke(); ctx.globalAlpha = 1; if (on) { const nm = s.k === 'go' && end ? 'L\'été' : s.name, badge = s.k === 'crew' ? c.crew ? '' : ' · engage !' : s.k === 'cal' ? ' · ' + c.eve : s.k === 'garage' && carGarage().length ? ' · ' + carGarage().length : ''; ctx.font = '900 20px ' + UIF; const w = ctx.measureText(nm + badge).width + 28, x = clamp(s.x + s.w / 2 - w / 2, 8, VW - w - 8), y = s.y + s.h + 6 > 470 ? s.y - 38 : s.y + s.h + 6; ctx.fillStyle = '#ff8a2a'; rrect(ctx, x, y, w, 32, 8); ctx.fill(); txt(nm + badge, x + w / 2, y + 17, 20, '#1a0d08', 'center', 900); } });
  // top: what you have; bottom: what's coming
  if (!H.open) { panel(12, VH - 66, VW - 24, 54, 0.92); if (H.sureGo) txt('Y te reste ' + c.eve + ' soirées avant la storm. ' + kbz('✕ encore pour partir pareil'), VW / 2, VH - 84, 17, '#ffd98a', 'center', 800); txt('PROCHAINE STORM', 28, VH - 50, 12, '#9aa6c8', 'left', 800, MONO); txt(dateS(dayAt(c, p.d), true), 28, VH - 28, 19, '#f4f7fa', 'left', 800); txt(T('lvls')[p.z] + ' · ' + p.cm + ' cm', 250, VH - 28, 17, ['#9fbdf0', '#cfe0ff', '#ff9a6a'][p.z], 'left', 800);
    c.plan.forEach((q, i) => { const x = 440 + i * 31, h = q.cm * 1.3; ctx.fillStyle = i < c.k ? (c.hist.find((z) => z.y === c.y && z.k === i) || {}).net > 0 ? '#5ac07a' : '#b0564a' : i === c.k ? '#ffd23f' : '#3d4a58'; ctx.fillRect(x, VH - 22 - h, 21, h); }); txt((c.k + 1) + "/" + STORMS_N, 696, VH - 32, 16, '#9aa6c8', 'left', 800, MONO); txt(kbz('✕ ouvrir') + (Input.last === 'pad' ? ' · OPTIONS menu' : ' · [Esc] menu'), VW - 28, VH - 28, 14, '#9aa6c8', 'right', 800); }
  else { hubPanel(); jar(c, 878, 372, 1.45); } ctx.imageSmoothingEnabled = false;
}
// the money jar: it fills up towards the 4×4 and the label says how much. It's the only place the kitchen shows the cash
function jar(c, x, y, z) {
  const w = 44 * z, h = 58 * z, f = own('quatre') ? clamp(0.15 + c.cash / 1500, 0.04, 0.95) : clamp(c.cash / 930, 0, 1), H1 = (h - 8) * f; ctx.fillStyle = 'rgba(210,230,240,0.5)'; rrect(ctx, x, y, w, h, 9); ctx.fill(); ctx.fillStyle = '#5a9a5a'; ctx.fillRect(x + 4, y + h - 4 - H1, w - 8, H1); ctx.fillStyle = '#7cc07c'; for (let k = 0; k < H1 - 3; k += 7) ctx.fillRect(x + 6 + (k * 5 % 9), y + h - 6 - k, w - 22, 2);
  ctx.strokeStyle = '#eaf4fa'; ctx.lineWidth = 2; rrect(ctx, x, y, w, h, 9); ctx.stroke(); ctx.fillStyle = '#c0a050'; ctx.fillRect(x + 2, y - 8, w - 4, 9); if (!own('quatre')) { ctx.fillStyle = '#c8323a'; ctx.fillRect(x + w - 9, y + 5, 9, 2); if (x < 840) txt('4×4', x + w + 4, y + 7, 12, '#fff2d8', 'left', 900); }
  const s = Math.abs(c.cash) >= 1000 ? c.cash.toFixed(0).replace('-', '−') + ' $' : money(c.cash); ctx.font = '900 20px ' + MONO; const tw = Math.min(ctx.measureText(s).width, 92), lx = clamp(x + w / 2 - tw / 2 - 8, 4, VW - tw - 20), ly = y + h - 26; ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(lx + 2, ly + 3, tw + 16, 28); ctx.fillStyle = '#fbf3dc'; ctx.fillRect(lx, ly, tw + 16, 28); ctx.fillStyle = 'rgba(200,170,110,0.5)'; ctx.fillRect(lx, ly, tw + 16, 3); ctx.font = '900 20px ' + MONO; const m = ctx.measureText(s).width; txt(s, lx + 8 + tw / 2, ly + 16, m > 92 ? 20 * 92 / m : 20, c.cash < 0 ? '#b0281c' : '#1f5a2a', 'center', 900, MONO);
}
function hearts(x, y, m) { for (let k = 0; k < 5; k++) txt('♥', x + k * 14, y, 15, k < m ? '#ff6a7a' : '#3d4a58', 'left', 900); }
function hubPanel() {
  const c = cr(), k = H.open; ctx.fillStyle = 'rgba(6,8,16,0.45)'; ctx.fillRect(0, 62, VW, VH - 62);
  if (k === 'news') { const N = cardOf(c); if (!N) return; if (H.txt == null || H.txtN !== c.news) { H.txtN = c.news; H.txt = tOf(N.t); } parchment(200, 120, 560, 300); txt(tOf(N.h) || 'À MATIN', 230, 156, 20, '#5a2a14', 'left', 900, MONO); wrapTxt(c.news.r || H.txt, 230, 196, 500, 20, '#2a1a10'); if (c.news.r) txt(kbz('✕ Bon'), 730, 388, 18, '#8a3a1a', 'right', 900); else { const B = N.b ? [N.a, N.b] : [N.a]; txt(kbz(N.b ? '◄ ► choisir · ✕ répondre' : '✕ répondre'), 480, 398, 13, '#8a5a2a', 'center', 700); B.forEach((q, i) => { const on = (H.cur > 0 && N.b ? 1 : 0) === i, x = N.b ? 230 + i * 254 : 357; ctx.fillStyle = on ? '#8a3a1a' : 'rgba(138,90,42,0.18)'; rrect(ctx, x, 338, 244, 44, 8); ctx.fill(); ctx.font = '900 17px ' + UIF; txt(q[0], x + 122, 361, Math.min(17, 17 * 228 / ctx.measureText(q[0]).width), on ? '#fff2d8' : '#5a2a14', 'center', 900); }); } return; }
  if (k === 'act') { parchment(180, 90, 600, 380); txt('ACTE II', 216, 134, 30, '#8a3a1a', 'left', 900, MONO); txt('Deux trucks, une paire de bras', 216, 170, 19, '#5a2a14', 'left', 800); if (!REDC) REDC = truckSprite(); ctx.drawImage(TRUCKC, 560, 104, 168, 76); ctx.drawImage(REDC, 560, 182, 168, 76); let y = 216; for (const l of ['Le 4×4 est à toi. Louise a déjà choisi son nom : « Ti-Vert ».', 'Le vieux rouge, lui, roule encore. Y manque juste quelqu\'un dedans.', c.actN === 0 ? 'La nouvelle a fait le tour. La rue est pleine : pas une porte de plus.' : 'La nouvelle a fait le tour : ' + (c.actN == null || c.actN === 3 ? 'trois voisins de plus ont signé.' : c.actN === 2 ? 'deux voisins de plus ont signé.' : 'un voisin de plus a signé.'), 'Engage un gars, pis séparez-vous la rue. La nuit, ' + kbz('□') + ' pour décider qui fait quoi.']) y = wrapTxt(l, 216, y, y < 250 ? 330 : 520, 17, '#2a1a10') + 28; txt(kbz('✕ Trouver quelqu\'un'), 744, 440, 18, '#8a3a1a', 'right', 900); return; }
  if (k === 'livre') return ledger();
  const R = hubRows(), T0 = { garage: 'LE GARAGE', cata: 'LE CATALOGUE', cal: 'LES SOIRÉES', phone: 'LE TÉLÉPHONE', crew: 'L\'ÉQUIPE' }[k]; panel(110, 74, 740, 440, 0.97); txt(T0, 134, 102, 18, '#ffd23f', 'left', 800, MONO);
  if (k === 'cal') { for (let i = 0; i < (c.eveN || 2); i++) { ctx.fillStyle = i < c.eve ? '#ffd98a' : '#26303d'; ctx.beginPath(); ctx.arc(812 - i * 26, 102, 9, 0, TAU); ctx.fill(); if (i < c.eve) { ctx.fillStyle = '#0c111a'; ctx.beginPath(); ctx.arc(816 - i * 26, 99, 8, 0, TAU); ctx.fill(); } } }
  if (!R.length) txt(k === 'garage' ? 'Le truck est en parfait état. Touche du bois.' : '—', 480, 260, 20, '#9aa6c8', 'center');
  const ph = k === 'phone', rh = ph ? Math.min(40, 300 / R.length) : Math.min(42, 330 / R.length);
  if (ph) txt('la passe', 520, 100, 12, '#9aa6c8', 'right', 800);
  R.forEach((q, i) => { const y = (ph ? 148 : 142) + i * rh, on = i === H.cur; if (on) { ctx.fillStyle = 'rgba(255,138,42,0.16)'; rrect(ctx, 126, y - rh / 2 + 1, 708, rh - 2, 7); ctx.fill(); ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = 2; ctx.stroke(); }
    if (ph) { const x = q.q.gap.x, f = c.forf[x], r = c.raise[x] || 0; txt(q.q.name + (q.q.picky ? ' ★' : ''), 140, y + 1, 17, '#f4f7fa', 'left', 800); hearts(330, y + 1, moodOf(q.q)); txt(f ? '—' : money(PASS + RAISE * r), 520, y + 1, 16, f ? '#5d6b7c' : r ? '#7cf59a' : '#c6d0de', 'right', 800, MONO); txt(f ? forfTag(x) : H.sure === x ? 'sûr ? ' + money(forfPrice(q.q)) + ' pour ' + nightsLeft() + ' nuits' : 'forfait ' + money(forfPrice(q.q)), 822, y + 1, 15, f ? (renews(x) ? '#7cf59a' : '#c6d0de') : H.sure === x ? '#ffd23f' : '#9aa6c8', 'right', 800); return; }
    if (q.g) { crewCard(q, y, q.on); txt(q.right, 822, y + 1, 17, q.on ? '#ffd98a' : '#7d8a9b', 'right', 800, MONO); return; }
    txt(q.name, 140, y + 1, 18, q.done ? '#7cf59a' : q.on ? '#f4f7fa' : '#7d8a9b', 'left', 800); if (q.bar != null) { ctx.fillStyle = '#26303d'; ctx.fillRect(500, y - 4, 180, 9); ctx.fillStyle = dmgCol(q.bar); ctx.fillRect(500, y - 4, 180 * q.bar, 9); } txt(q.right, 822, y + 1, 17, q.done ? '#7cf59a' : q.on ? '#ffd98a' : '#7d8a9b', 'right', 800, MONO); });
  const r = R[H.cur]; ctx.fillStyle = '#3d4a58'; ctx.fillRect(134, 458, 692, 1);
  if (H.msg) { txt(H.msg[0], 134, 476, 15, '#ffe9b8', 'left', 800); txt(H.msg[1], 826, 476, 15, '#7cf59a', 'right', 800); } else if (ph && r) txt(c.forf[r.q.gap.x] ? 'Payé. Rouge à 7 h : tu rembourses ' + money(FORF(r.q.gap.x)) + '. Plus souvent vert que jaune : y renouvelle tout seul.' : 'Augmentation : ' + Math.round(raiseOdds(r.q) * 100) + ' % de chances. Forfait : payé d\'avance, ' + money(FORF(r.q.gap.x)) + ' la nuit. À la visite, y paye à peu près le double.', 134, 476, 13.5, '#9aa6c8'); else if (r) txt(r.desc, 134, 476, 14.5, '#9aa6c8');
  txt(kbz(ph ? '✕ forfait · □ demander une augmentation de 2 $ · ○ back' : k === 'cal' ? '✕ choisir · ○ back' : k === 'crew' ? '✕ choisir · ○ back' : k === 'garage' ? '✕ réparer · ○ back' : '✕ acheter · ○ back'), 826, 500, 14, '#ffd23f', 'right', 800);
}
// what moved in the jar between a night and the next one: gear, garage, roofs, forfaits, news
const between = (A, i, c) => +((i + 1 < A.length ? A[i + 1].cash - A[i + 1].net : c.cash) - A[i].cash).toFixed(2);
const springNet = (c) => { const Q = c.hist.filter((h) => h.y === c.y); return Q.length ? +(c.cash - (Q[0].cash - Q[0].net)).toFixed(2) : 0; };
function ledger() {
  const c = cr(); parchment(90, 70, 780, 446); txt('LE LIVRE DE THÉRÈSE', 120, 104, 20, '#5a2a14', 'left', 900, MONO); txt('hiver ' + wName(c), 840, 104, 15, '#8a5a2a', 'right', 700); const A = c.hist, Q = A.filter((h) => h.y === c.y), I = '#2a1a10', B = '#8a5a2a';
  if (!H.page) { const cols = [[120, 'nuit', 'left'], [304, 'cm', 'right'], [374, 'verts', 'right'], [454, 'passes', 'right'], [510, 'jobs', 'right'], [566, 'coups', 'right'], [652, 'la nuit', 'right'], [752, 'entre-temps', 'right'], [840, 'la jarre', 'right']]; cols.forEach(([x, s, a]) => txt(s, x, 134, 13, B, a, 800)); ctx.fillStyle = B; ctx.fillRect(120, 145, 720, 1);
    c.plan.forEach((p, i) => { const y = 164 + i * 30, h = Q.find((q) => q.k === i), v = [dateS(dayAt(c, p.d)).slice(0, -5), h ? h.cm : p.cm + ' ?', h && h.done + '/' + h.n, h && h.passes, h && h.side, h && h.hits, h && money(h.net), h && (Math.abs(between(A, A.indexOf(h), c)) > 0.004 ? money(between(A, A.indexOf(h), c)) : '·'), h && money(h.cash)]; cols.forEach(([x, , a], j) => { if (v[j] == null) return; txt(String(v[j]), x, y, 16, !h ? '#a98a60' : j === 6 ? (h.net >= 0 ? '#2a6a34' : '#a02a1a') : j === 7 ? (between(A, A.indexOf(h), c) < 0 ? '#a02a1a' : '#2a6a34') : I, a, 700, j ? MONO : UIF); }); });
    const s = (k) => Q.reduce((a, q) => a + q[k], 0); ctx.fillStyle = B; ctx.fillRect(120, 404, 720, 2); txt('Total', 120, 424, 17, I, 'left', 900); txt(String(s('cm')), 304, 424, 16, I, 'right', 800, MONO); txt(s('done') + '/' + s('n'), 374, 424, 16, I, 'right', 800, MONO); txt(String(s('passes')), 454, 424, 16, I, 'right', 800, MONO); txt(String(s('side')), 510, 424, 16, I, 'right', 800, MONO); txt(String(s('hits')), 566, 424, 16, I, 'right', 800, MONO); txt(money(s('net')), 652, 424, 16, s('net') >= 0 ? '#2a6a34' : '#a02a1a', 'right', 800, MONO); const e = +(springNet(c) - s('net')).toFixed(2); if (Q.length) { txt(money(e), 752, 424, 16, e < 0 ? '#a02a1a' : '#2a6a34', 'right', 800, MONO); txt(money(c.cash), 840, 424, 16, I, 'right', 900, MONO); } }
  else { const s = (k) => A.reduce((a, q) => a + q[k], 0), n = A.length, best = A.slice().sort((a, b) => b.net - a.net)[0]; [['Nuits', n], ['Neige tassée', num(s('moved'), 0) + ' m³'], ['Neige tombée', s('cm') + ' cm'], ['Passes payées', s('passes')], ['Driveways verts', n ? Math.round(s('done') / Math.max(1, s('n')) * 100) + ' %' : '—'], ['Km roulés', num(s('km'), 1)], ['Gaz brûlé', num(s('L'), 0) + ' L'], ['Coups', s('hits')], ['Top speed', Math.max(0, ...A.map((q) => q.top)) + ' km/h'], ['Meilleure nuit', best ? money(best.net) : '—'], ['Net par litre', s('L') ? money(s('net') / s('L')) : '—'], ['Soupers en famille', c.sup == null ? c.fam : c.sup]].forEach(([a, b], i) => { const x = i % 2 ? 500 : 120, y = 146 + (i / 2 | 0) * 28; txt(a, x, y, 16, B); txt(String(b), x + 340, y, 16, I, 'right', 800, MONO); });
    const w = 720, H0 = 100, y0 = 430, M = Math.max(100, ...A.map((q) => q.cash)), LO = Math.min(0, ...A.map((q) => q.cash)), yv = (v) => y0 - (v - LO) / (M - LO) * (H0 - 8); txt('LA JARRE, NUIT PAR NUIT', 120, 322, 12, B, 'left', 800, MONO); ctx.fillStyle = 'rgba(138,90,42,0.12)'; ctx.fillRect(120, y0 - H0, w, H0); if (n) { ctx.strokeStyle = '#2a6a34'; ctx.lineWidth = 3; ctx.beginPath(); A.forEach((q, i) => ctx.lineTo(120 + (n > 1 ? i / (n - 1) : 0.5) * w, yv(q.cash))); ctx.stroke(); if (LO < 0) { ctx.fillStyle = '#a02a1a'; ctx.fillRect(120, yv(0), w, 1); } } }
  txt(kbz('◄ ► ' + (H.page ? 'cet hiver' : 'à vie') + ' · ○ back'), 840, 488, 14, '#8a3a1a', 'right', 800);
}
// ── the end of a winter ──
function winterScreen() {
  const c = cr(), Q = c.hist.filter((h) => h.y === c.y), s = (k) => Q.reduce((a, q) => a + q[k], 0), net = springNet(c), pc = s('done') / Math.max(1, s('n')); ctx.fillStyle = '#1a120c'; ctx.fillRect(0, 0, VW, VH); parchment(150, 40, 660, 440); txt('LE PRINTEMPS ' + (c.y + 1), 190, 88, 26, '#5a2a14', 'left', 900, MONO); ctx.fillStyle = '#8a5a2a'; ctx.fillRect(190, 110, 580, 2);
  let y = 146; for (const l of [`Huit storms, ${s('cm')} cm. T'as tassé ${num(s('moved'), 0)} m³ de neige avec ${own('quatre') ? 'Ti-Vert' : 'le vieux pick-up'}.`, (() => { const N = World.clients.filter((q) => c.forf[q.gap.x] && renews(q.gap.x)).length; return N > 1 ? N + ' forfaits vont renouveler tout seuls : c\'était vert. ' : N ? 'Un forfait va renouveler tout seul : c\'était vert. ' : ''; })() + (pc > 0.85 ? 'Le monde de la rue jure rien que par Perron.' : pc > 0.6 ? 'Un bon hiver. Pas parfait, mais les clients sont encore là.' : 'Un hiver tough. Les voisins ont pelleté plus souvent qu\'y voulaient.'), c.job === 1 ? 'La jarre a eu chaud. Thérèse vend des gants chez Dupuis, pis c\'est elle qui a payé l\'huile.' : c.loan ? 'Tu dois encore cent piastres à Marcel. Marcel l\'a pas oublié. Marcel oublie rien.' : c.cash > 300 ? 'La jarre déborde. Thérèse a commencé à fermer la porte d\'armoire à clé.' : c.cash > 5 ? 'Y reste de l\'argent dans la jarre. C\'est mieux qu\'un coup d\'pied.' : 'La jarre fait un drôle de bruit : a sonne vide.', (c.fw || 0) >= 4 ? 'Louise connaît le nom de toutes les pièces du truck.' : 'Louise t\'a pas vu souvent, cet hiver.', own('quatre') ? c.crew ? 'Toi, ' + guy().n + ', deux trucks. Ça commence à ressembler à une compagnie.' : 'Deux trucks, un seul chauffeur. Faudrait engager.' : 'Le 4×4 vert est encore à vendre chez Boileau.']) y = wrapTxt(l, 190, y, 580, 18, '#2a1a10') + 32;
  txt('L\'hiver a rapporté · ' + money(c.cash) + ' dans la jarre', 190, 432, 18, '#8a5a2a'); txt(money(net), 770, 432, 26, net >= 0 ? '#2a6a34' : '#a02a1a', 'right', 900, MONO); txt(kbz('✕ L\'hiver ' + (c.y + 1) + '–' + String(c.y + 2).slice(2)), VW / 2, 508, 19, '#ffd23f', 'center', 800);
}
