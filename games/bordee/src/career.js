// ── THE CAREER · what happens between the nights ──────────────────────────────────────────
// A winter is eight storms. After each one Gérard comes home: la cuisine. The garage, the catalogue, the phone, the evenings
// before the next storm, the ledger. Cash, dents, hose, gear and what each client thinks of you carry over.
// 1965 prices are today's Plowbook prices in C$ (US$ ×1.44) divided by 9.84; "game rule" where the research has no number.
const STORMS_N = 8, SIZES = [0, 0, 1, 1, 2, 0, 2, 1], C0 = { cash: 18, rep: 3 };
const GEAR = [
  { k: 'sable', cost: 4, name: 'Six poches de sable', desc: 'Dans la boîte, sur l\'essieu. Le cul du truck suit un peu mieux. Bon pour un hiver.' },                                              // game rule
  { k: 'phares', cost: 14, name: 'Un spotlight sur le toit', desc: 'Tu vois venir les chars, les bancs de neige pis le monde de plus loin.' },                                                    // game rule
  { k: 'pneus', cost: 48, name: 'Quatre pneus à neige pis des chaînes', desc: 'Ça colle : 25 % plus de grip. Tu tournes mieux pis tu glisses moins.' },                                        // game rule
  { k: 'ailes', cost: 62, name: 'Des ailes sur la blade', desc: 'Deux panneaux soudés aux bouts. La blade pousse 35 % plus de neige avant que ça déborde.' },                                       // game rule
  { k: 'hose', cost: 110, name: 'Pompe pis hoses neuves', desc: 'Fini l\'huile sur la neige : la hose ne pète plus.' },                                                                              // hydraulic pump US$500–1,000 today
  { k: 'couteau', cost: 198, name: 'Un couteau au carbure', desc: 'Il gratte jusqu\'à l\'asphalte pis il s\'use deux fois moins vite.' },                                                          // carbide edge US$1,200–1,500 today
  { k: 'quatre', cost: 930, name: 'Un 4×4 usagé, vert, 1956', desc: 'Les quatre roues tirent. Une p\'tite manette le remet en 2×4, pour le fun. Le rêve de Gérard.' },                                                 // a tenth of a new pickup and plow, US$63,500 today
];
const EVES = [
  { k: 'toit', name: 'Pelleter un toit', desc: 'Cinq heures de pelle pour un voisin.', right: () => '+' + money(12.5) },          // five hours at today's $25/h
  { k: 'truck', name: 'Bricoler dans le garage', desc: 'Répare la pire pièce du truck. Tu payes juste la pièce, pas la main-d\'œuvre.', right: () => { const g = worst(); return g ? partName(g.k) + ' · ' + (g.part ? money(g.part) : 'gratis') : 'rien à faire'; } },
  { k: 'portes', name: 'Faire le tour des portes', desc: 'Une chance de signer un nouveau client. Sinon, ça fait toujours plaisir aux autres.', right: () => Math.round(doorOdds() * 100) + ' %' },
  { k: 'charge', if: () => convOn(), name: 'Le chargement de la rue', desc: 'La Ville ramasse la neige à soir. T\'ouvres le chemin à la souffleuse. Trois ou quatre heures d\'ouvrage, une fois par storm.', right: () => 'jusqu\'à ' + money(CONV.pay + 40 - convCost()) },
  { k: 'souper', name: 'Souper en famille', desc: 'Du pâté chinois, tout le monde ensemble. ♥ +1, pis reposé : 1 $ de tip par porte verte. À ♥ 4, une journée de plus après chaque storm. À zéro, une de moins.', right: () => '♥ ' + hearts() + '/5' },
];
const evesNow = () => EVES.filter((q) => !q.if || q.if());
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
  yearSnow(c, seed);
}
// ── start and end of a night ──
function careerNight() {   // called at the end of resetNight, once the street is there
  const c = cr(); G.date = null; if (!c) return; const p = c.plan[c.k] || c.plan[0], P = Truck; G.date = [dateS(dayAt(c, p.d)), dateS(dayAt(c, p.d, 1))];
  G.cash = c.cash; G.rep = c.rep; if (!easy()) { for (const k of PART_KEYS) P.dmg[k] = c.dmg[k] || 0; P.hose = own('hose') ? 1 : c.hose; }
  crewNight(); G.gar0 = garageTotal(); P.drive = own('quatre') && !c.two ? 'awd' : 'rwd'; P.cap = own('lamev') ? 3.4 : own('ailes') ? 2.7 : 2.0; paintTruck(); for (const q of World.clients) { q.raise = c.raise[q.gap.x] || 0; q.forf = c.forf[q.gap.x] || 0; }
}
function dropLost() { const c = cr(); if (!c || !c.lost.length) return; World.clients = World.clients.filter((q) => { const gone = c.lost.includes(q.gap.x); if (gone) q.gap.client = null; return !gone; }); World.clients.forEach((q, k) => { q.k = k; q.gap.client = k; }); }
const grip = () => cr() ? (own('pneus') ? 1.25 : 1) * (own('sable') ? 1.07 : 1) * (trait('volant') ? 1.12 : 1) * (G.plan && G.plan.ice ? 0.72 : 1) : 1;
function paintTruck() { const four = own('quatre'); if (paintTruck.now === four) return; paintTruck.now = four; TRUCKC = four ? truckSprite([46, 98, 68], [214, 210, 188]) : truckSprite(); if (TRUCK3) { const x = TRUCK3.getContext('2d'); x.clearRect(0, 0, TRUCK3.width, TRUCK3.height); x.drawImage(TRUCKC, 0, 0, TRUCK3.width, TRUCK3.height); } }
function careerEnd(net) {   // called at the end of endNight
  const c = cr(); G.left = []; if (!c) return; const s = G.st, P = Truck, p = c.plan[c.k]; c.lost = c.lost.filter((x) => !(G.signed || []).includes(x));
  net += crewEnd(); if (s.noel === 'out') { const t = 2 * s.done; G.cash += t; s.tips += t; net += t; } if (c.rest) { const t = s.done; G.cash += t; s.tips += t; c.rest = false; net += t; }
  c.grn = c.grn || {}; for (const q of World.clients) if (q.forf) { const x = q.gap.x, k = c.grn[x] || (c.grn[x] = { n: 0, g: 0 }); k.n++; if (q.ok) k.g++; }
  c.hc = c.hc || {}; for (const q of World.clients) { const x = q.gap.x, m = c.mood[x] == null ? 3 : c.mood[x]; (c.hc[x] = c.hc[x] || []).push(q.ok ? 'g' : q.everDone ? 'y' : 'r'); if (c.hc[x].length > 10) c.hc[x].shift(); let n = m + (q.ok ? 1 : q.everDone ? 0 : -2); if (q.picky && q.ok && q.passes && q.pickN === q.passes) n++;
    if (q.forf && !q.everDone && !easy()) { const v = FORF(x); G.cash -= v; s.claims += v; net -= v; } c.mood[x] = clamp(n, 0, 5); if (n <= 0 && !easy() && World.clients.length - G.left.length > 4) { G.left.push(q.name); (c.lostN = c.lostN || []).push(q.name); c.lost.push(x); delete c.hc[x]; if (q.forf) { const v = (STORMS_N - 1 - c.k) * FORF(x); G.cash -= v; s.claims += v; net -= v; } delete c.mood[x]; delete c.forf[x]; delete c.raise[x]; const S = slot(); if (S.extra) S.extra = S.extra.filter((e) => e !== x); } }
  c.cash = +G.cash.toFixed(2); if (act3() && co().settled !== mkKey(c)) coSettle(coAuto(p.cm), c.auto ? 'auto' : 'volant'); if (act3()) { co().last.seen = false; if (c.auto === 2) co().last.seen = true; } c.rep = G.rep; for (const k of PART_KEYS) c.dmg[k] = easy() ? c.dmg[k] || 0 : +P.dmg[k].toFixed(3); if (!easy()) { if (P.hose > 0) c.hose = P.hose; else { c.hose = 0.6; } }
  c.hist.push({ noel: s.noel, y: c.y, k: c.k, d: p.d, cm: Math.round(G.fell), done: s.done, n: World.clients.length, net: +net.toFixed(2), cash: c.cash, moved: +s.moved.toFixed(1), passes: s.passes, side: s.sideN, hits: s.hits, L: +s.litres.toFixed(1), km: +s.km.toFixed(2), top: Math.round(s.top) }); if (c.hist.length > 640) c.hist.shift();
  c.k++; c.asked = {}; const gap = c.k < STORMS_N ? c.plan[c.k].d - p.d : 0; c.eve = gap >= 9 ? 3 : 2; homeNight(c); c.eveN = c.eve; if (c.k < STORMS_N) morning(c); else c.news = null; c.phase = 'hub'; Save.store(); return net;
}
function nextWinter() {
  const c = cr(), R = { n: [], v: 0 }, F = {}; if (act2()) summerOver(c); if (act3()) coYear(); for (const q of World.clients) { const x = q.gap.x; if (c.forf[x] && renews(x) && !c.lost.includes(x)) { const v = Math.round(STORMS_N * FORF(x)); R.n.push(q.name); R.v += v; F[x] = v; } }
  c.lostN = []; c.y++; c.k = 0; c.wn++; c.fw = 0; c.forf = F; c.grn = {}; c.rn = R.n.length ? R : null; c.up.sable = false; c.rest = false; c.asked = {}; c.eve = c.eveN = 3; for (const x in c.mood) c.mood[x] = Math.max(2, c.mood[x]); planWinter(c, slot().seed); c.cash = +(c.cash + R.v).toFixed(2); morning(c); Save.store();
}

// ── the garage ──
function carGarage() { const D = cr().dmg; return PART_KEYS.filter((k) => (D[k] || 0) > 0.03).map((k) => { const p = PARTS[k], d = D[k], part = d >= p.at ? p.part : 0; return { k, d, part, cost: Math.max(1, Math.round(p.h * d * MECH + part)) }; }); }
// ── the garage takes days ──
// Small jobs go in together: one day for the lot. A big one has the lift to itself for a day, and an engine that's really
// gone takes two. Out of days before the storm? The mechanic works through the night, for half as much again.
const BIGJOB = { engine: 0.3, mount: 0.6, steer: 0.7, front: 0.8, body: 0.85 };
const jobDays = (k, d) => d < (BIGJOB[k] || 9) ? 0 : k === 'engine' && d >= 0.85 ? 2 : 1;
const fixList = () => { const c = cr(), A = carGarage().map((g) => ({ ...g, days: jobDays(g.k, g.d), hrs: Math.max(0.5, Math.round(PARTS[g.k].h * g.d * 2) / 2) })); if (c.hose < 1 && !own('hose')) A.push({ k: 'hose', d: 1 - c.hose, part: 17.5, cost: 17.5, days: 0, hrs: 0.5 }); return A.sort((a, b) => b.days - a.days || b.cost - a.cost); };
function fixPlan() {   // what's ticked, how long, how much
  const A = fixList(), no = H.fixNo || (H.fixNo = {}), S = A.filter((g) => !no[g.k]), small = S.filter((g) => !g.days).length, big = S.reduce((a, g) => a + g.days, 0), days = big + (small ? 1 : 0), base = S.reduce((a, g) => a + g.cost, 0), short = Math.max(0, days - cr().eve), rush = short ? Math.max(1, Math.round(base * 0.5 * short / days)) : 0;
  return { A, S, small, big, days, base, short, rush, v: base + rush };
}
const dayS = (n) => n + (n > 1 ? ' journées' : ' journée');
function garageRows() {
  const c = cr(), P = fixPlan(), no = H.fixNo; if (!P.A.length) return [];
  const why = !P.S.length ? 'Coche quelque chose.' : (P.small && P.big ? 'Les petites affaires ensemble, une journée. ' + (P.big > 1 ? 'Les grosses, ' : 'La grosse, ') + dayS(P.big) + ' de plus.' : P.small ? P.small > 1 ? 'Rien que des petites affaires : toute dans la même journée.' : 'Une petite affaire. Tant qu\'à y être, regarde ce qui traîne d\'autre.' : P.S[0].k === 'engine' && P.big > 1 ? 'Le moteur est mort. Y faut le sortir, l\'ouvrir, pis le remettre.' : 'Une grosse job. Le lift est à toi.') + (P.short ? ' Y manque ' + dayS(P.short) + ' avant la storm : le mécano va faire la nuit, +' + money(P.rush) + '.' : '');
  const send = { name: 'Envoyer au garage', right: P.S.length ? money(P.v) : '', send: 1, days: P.days, on: P.S.length > 0 && canPay(P.v), desc: why, act: () => { pay(P.v); for (const g of P.S) if (g.k === 'hose') c.hose = 1; else c.dmg[g.k] = 0; c.eve = Math.max(0, c.eve - P.days); H.msg = [P.short ? 'Le mécano a vu le soleil se lever.' : P.days > 1 ? 'Deux, trois cafés, pis y roule.' : 'Prêt avant le souper.', '−' + money(P.v)]; H.fixNo = {}; Audio.clang(); Save.store(); } };
  return [send, ...P.A.map((g) => ({ k: g.k, name: g.k === 'hose' ? 'la hose (patchée)' : partName(g.k), tick: !no[g.k], right: money(g.cost), bar: g.d, days: g.days, hrs: g.hrs, on: true, desc: (g.k === 'hose' ? 'Le tape tient… for now.' : g.k === 'engine' && g.days > 1 ? 'Y tourne pus. C\'est pas un bruit, c\'est un silence.' : g.part ? 'Faut changer la pièce (' + money(g.part) + ') pis la poser.' : 'De la main-d\'œuvre, c\'est toute.') + (g.days ? ' Prend ' + (g.days > 1 ? 'deux journées' : 'une journée') + ' à lui tout seul.' : ' Une petite affaire : ça rentre dans la même journée que les autres.'), act: () => { no[g.k] = !no[g.k]; Audio.blip(); } }))];
}
const worst = () => carGarage().sort((a, b) => b.cost - a.cost)[0] || null;
const canPay = (v) => cr().cash >= v;
function pay(v) { const c = cr(); c.cash = +(c.cash - v).toFixed(2); Save.store(); }
// ── the evenings ──
const freeGaps = () => { const c = cr(), s = slot(); return World.gaps.filter((g) => g.client == null && !(s.extra || []).includes(g.x) && !c.lost.includes(g.x)); };
const doorOdds = () => World.clients.length + ((slot().extra || []).filter((x) => !World.clients.some((q) => q.gap.x === x)).length) >= sideMax() || !freeGaps().length ? 0 : clamp(0.25 + cr().rep * 0.1 + (act2() ? 0.15 : 0), 0.25, 0.9);
function evening(k) {
  const c = cr(); if (c.eve <= 0) return Audio.bad(); if (k === 'charge') { H.open = null; return startConvoy(); }
  if (k === 'toit') { pay(-12.5); const sf = Math.random() < 0.4 && sicFound('Est tombée du toit, avec la neige.'); H.msg = [sf || 'Le toit est clean. T\'as le dos en compote.', '+12,50 $']; }
  else if (k === 'truck') { const g = worst(), D1 = g ? Math.max(1, jobDays(g.k, g.d)) : 1; if (D1 > c.eve) { H.msg = ['Un moteur mort, tout seul, ça prend deux journées.', '']; return Audio.bad(); } if (!g) { H.msg = ['Y a rien de cassé. Profites-en !', '']; return Audio.bad(); } if (g.part > 0 && !canPay(g.part)) { H.msg = ['Y te manque le cash pour la pièce.', money(g.part)]; return Audio.bad(); } pay(g.part); c.dmg[g.k] = 0; c.eve -= D1 - 1; H.msg = ['Tu répares ' + partName(g.k) + ' toi-même.', g.part ? '−' + money(g.part) : 'gratis']; Audio.clang(); }
  else if (k === 'portes') { const o = doorOdds(), F = freeGaps(); if (Math.random() < o) { const g = F[Math.random() * F.length | 0], s = slot(); s.extra = s.extra || []; s.extra.push(g.x); hubStreet(); const n = World.clients.find((q) => q.gap.x === g.x); H.msg = [(n ? n.name : 'Un voisin') + ' signe avec toi !', '+1 client']; ach('signe'); if (World.clients.length >= 10) ach('dix'); } else { for (const q of World.clients) c.mood[q.gap.x] = Math.min(5, (c.mood[q.gap.x] == null ? 3 : c.mood[q.gap.x]) + 1); H.msg = ['Pas de nouveau client, mais le monde t\'aime la face.', 'tous +♥']; } }
  else { c.hf = Math.min(5, hearts(c) + 1); c.fam++; c.sup = (c.sup || 0) + 1; c.fw = (c.fw || 0) + 1; c.rest = true; H.msg = [supperNow(c.sup, c.y), 'reposé']; }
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
const SPOTS = [   // left to right, like the room
  { k: 'cal', name: 'Les journées', x: 40, y: 52, w: 150, h: 188 }, { k: 'phone', name: 'Le téléphone', x: 196, y: 80, w: 90, h: 124 }, { k: 'garage', name: 'Le garage', x: 326, y: 68, w: 292, h: 168 },
  { k: 'cata', name: 'Le catalogue', x: 354, y: 346, w: 134, h: 78 }, { k: 'livre', name: 'Le livre de Thérèse', x: 526, y: 346, w: 142, h: 88 }, { k: 'go', name: 'Les clés', x: 800, y: 162, w: 52, h: 66 },
  { k: 'bureau', name: 'Le bureau', x: 40, y: 438, w: 100, h: 72, act: 3 },
  { k: 'marche', name: 'Les petites annonces', x: 240, y: 350, w: 110, h: 74, act: 2 },
  { k: 'crew', name: 'L\'équipe', x: 890, y: 118, w: 66, h: 66, act: 2 },
];
function hubStreet() { loadStreet(slot().seed, slot().extra || []); dropLost(); const c = cr(), p = c && c.plan[Math.min(c.k, c.plan.length - 1)]; pickFancy(slot().seed, p ? p.z : 0); }
const GO = SPOTS.findIndex((s) => s.k === 'go'), spots = () => SPOTS.filter((s) => !s.act || (cr().act || 1) >= s.act);
function openHub() { if (cr().fin) return showFin(); if (heirDue()) return startHeir(); if (H.after === 'parade') { H.after = null; return startParade(); } G.easyN = null; hubStreet(); paintTruck(); G.state = 'hub'; Object.assign(H, { sel: 5, open: null, cur: 0, msg: null, sure: null, sureGo: false }); H.sel = GO; Fam.A = null; H.linesN = null; Hw.tod = clamp(1 - cr().eve / Math.max(1, cr().eveN || 2), 0, 1); Hw.peds = []; Hw.car = null; if (cr().news && cr().news.r && cr().q && cr().q.length) cr().news = cr().q.shift(); if (cardOf(cr()) && !cr().news.r) { H.open = 'news'; } if (own('quatre') && !cr().act) startAct2(); Audio.musicOn = true; Audio.engine(false, 0, 0); Audio.blade(0, 0, 0); Audio.tires(0); }
function startNight() { Save.store(); resetNight(slot().seed); miracleNight(); if (fl().nogo === cr().y && G.plan && G.plan.noel) G.st.noel = 'out'; G.state = 'play'; G.hint = 8; Audio.musicOn = false; const p = cr().plan[cr().k]; toast(dateS(dayAt(cr(), p.d), true) + ' · ' + p.cm + ' cm', 4); }
function hubRows() {   // what the open panel lists
  const c = cr();
  if (H.open === 'garage') return garageRows();
  if (H.open === 'cata') return gearNow().map((q) => ({ name: q.name, right: own(q.k) ? '✓' : money(q.cost), done: own(q.k), on: !own(q.k) && canPay(q.cost), desc: q.desc, act: () => { if (q.cost > 500 && H.sure !== q.k) { H.sure = q.k; H.msg = ['Tu vides la jarre pour vrai ?', kbz('✕ encore')]; return Audio.blip(); } H.sure = null; pay(q.cost); c.up[q.k] = true; if (q.k === 'hose') c.hose = 1; if (q.k === 'quatre') { c.dmg = {}; paintTruck(); } H.msg = null; Audio.ding(); Save.store(); if (q.k === 'quatre' && !c.act) startAct2(); } }));
  if (H.open === 'cal') return evesNow().map((q) => ({ k: q.k, name: q.name, right: q.right(), on: c.eve > 0, desc: q.desc, act: () => evening(q.k) }));
  if (H.open === 'crew') return crewRows(); if (H.open === 'marche') return marketRows(); if (H.open === 'go') return goRows();
  if (H.open === 'phone') return World.clients.map((q) => ({ q, on: true, act: () => askForf(q) }));
  return [];
}
function hubInput(inp) {
  const c = cr(), e = inp.e; H.t += 1 / 60; homeStep(1 / 60); if (H.open === 'bureau') { if (co().news && co().news.length && !Bur.newsOk) { if (e.x && H.t - (H.bt || 0) > 0.3) { co().news = null; Bur.newsOk = 1; Audio.blip(); } return; } return burInput(e); } if (H.open === 'arrive') return arriveInput(e); if (H.open !== H.lo) { H.lo = H.open; H.lt = H.t; } if (e.x && H.t - H.lt < 0.25 && H.t > 0.5) return;
  if (e.opt && H.open && H.open !== 'news' && H.open !== 'act') e.o = true;
  if (H.open === 'news') { const N = cardOf(c); if (!N) { H.open = null; return; } if (H.nk !== (c.news.r ? 2 : 1)) { H.nk = c.news.r ? 2 : 1; H.nt = H.t; } if (H.t - H.nt < 0.4) return; if (c.news.r) { if (e.x || e.o) { H.nk = 0; H.nt = H.t; Audio.blip(); if (c.q && c.q.length) { c.news = c.q.shift(); H.cur = 0; Save.store(); } else { H.open = H.actN === 3 ? 'act' : null; if (H.after === 'parade') { H.after = null; return startParade(); } } } return; } if (N.b && (e.left || e.right || e.up || e.down)) { H.cur = 1 - (H.cur > 0 ? 1 : 0); Audio.blip(); } if (e.x) { c.news.r = (H.cur && N.b ? N.b : N.a)[1](); H.cur = 0; Audio.ding(); Save.store(); } return; }
  if (H.open === 'act') { if (e.x && H.actN === 3) { H.actN = 0; openBureau(); return; } if (e.x) { H.open = c.news && !c.news.r ? 'news' : 'crew'; H.cur = 0; Audio.blip(); } return; }
  if (H.open) {
    if (H.open === 'livre') { if (e.left || e.right) { H.page = 1 - (H.page || 0); Audio.blip(); } if (e.o || e.x) { H.open = null; Audio.blip(); } return; }
    const R = hubRows(), n = R.length; if (n) { if (e.up) { H.cur = (H.cur + n - 1) % n; H.sure = null; H.msg = null; Audio.blip(); } if (e.down) { H.cur = (H.cur + 1) % n; H.sure = null; H.msg = null; Audio.blip(); } H.cur = Math.min(H.cur, n - 1); }
    if (e.o) { H.open = null; H.msg = null; H.sure = null; Audio.blip(); return; } if (e.sq && H.open === 'phone' && R[H.cur]) { H.sure = null; return askRaise(R[H.cur].q); } if ((e.sq || e.tri) && n && R[H.cur][e.sq ? 'sq' : 'tri']) { H.sure = null; R[H.cur][e.sq ? 'sq' : 'tri'](); return; }
    if (e.x && n) { const r = R[H.cur]; if (r.on) { if (H.open !== 'phone' && H.open !== 'crew' && H.open !== 'marche') H.msg = null; r.act(); if (G.state !== 'hub') return; H.cur = Math.min(H.cur, Math.max(0, hubRows().length - 1)); } else Audio.bad(); } return;
  }
  const SP = spots(), n = SP.length; if (e.left || e.right) { const O = SP.map((q, i) => i).sort((p, q) => SP[p].x - SP[q].x), k = O.indexOf(H.sel); H.sel = O[(k + (e.left ? n - 1 : 1)) % n]; Audio.blip(); }
  { const k0 = SP[H.sel].k, to = e.down ? { cal: 'cata', phone: act2() ? 'marche' : 'cata', garage: 'cata', go: 'livre', crew: 'livre', marche: act3() ? 'bureau' : null, cata: act3() ? 'bureau' : null }[k0] : e.up ? { cata: 'garage', livre: 'garage', marche: 'phone', bureau: 'marche' }[k0] : null; if (to) { H.sel = SP.findIndex((q) => q.k === to); Audio.blip(); } }
  if (e.o) { if (H.sel !== GO) { H.sel = GO; Audio.blip(); } return; }
  if (e.opt) { Save.store(); resetNight(); G.state = 'title'; G.sel = 0; Audio.blip(); return; }
  if (e.left || e.right || e.up || e.down) H.sureGo = false;
  if (e.x) { const k = SP[H.sel].k; Audio.blip(); if (k === 'go') { if (c.eve > 0 && c.eve === c.eveN && !H.sureGo) { H.sureGo = true; return; } H.sureGo = false; if (act2() && (c.crew || c.crew2)) { H.open = 'go'; H.cur = 0; H.msg = null; return; } return startNight(); } if (k === 'bureau') { H.bt = H.t; Bur.newsOk = 0; return openBureau(); } H.open = k; H.cur = 0; H.msg = null; }
}
// the drawing lives in home.js (the room) and panels.js (what's on the table)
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
