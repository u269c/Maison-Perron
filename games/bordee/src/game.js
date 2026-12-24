// ── GAME ──────────────────────────────────────────────────────────────
const cv = document.getElementById('c'); let ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
const [LC, lx] = mk(VW, VH), [SC, sx] = mk(GW / (WW / VW) + 2, GH);   // light buffer, snow buffer
const SNOWID = sx.createImageData(SC.width, SC.height);
let TRUCKC, TRUCK3, CITYC, MILKC, CHENC;
const PRICE_L = 2.02 / 9.84;   // gasoline, Montréal pump May 2026 (Régie de l'énergie) taken back to 1965 with the CPI
const FEE = 12.0, FANCY = 3, FANCY7 = 6, RAISE = 2;   // a driveway per storm: 40–150 $ a visit today, ×0,10 for 1965. By the visit is twice what a flat rate comes to (Francis, 22 Dec 2026)
const G = { state: 'title', t: 0, min: 0, speed: 1, fast: false, skip: 0, skipWhy: '', modal: null, pause: null, list: false, cash: 18, rep: 3, toasts: [], agents: [], parts: [], flakes: [],
  camX: 0, shake: 0, sel: 0, snowRate: 0, fallAcc: 0, fell: 6, ev: {}, st: null, broke: false, forceT: 0, hint: 0, prompt: null, repPage: 0, lastPlayerCell: 0, endT: 0 };
const TIME = 0.6;   // game minutes per real second: a night is about fifteen minutes
// the storm grows with the player: start depth, then bursts [from, to, cm per hour] in game minutes. You climb a level by finishing a night in the black.
const STORMS = [{ d0: 5, b: [[20, 110, 2.3], [215, 300, 2.5]] }, { d0: 6, b: [[10, 140, 2.6], [195, 305, 2.7]] }, { d0: 6, b: [[0, 300, 3.0]] }];   // 12, 17 and 21 cm
const level = () => Math.min(2, (slot() && slot().wins) || 0), storm = () => G.storm || STORMS[G.lvl || 0];
const passPay = (c) => ((c.forf ? 0 : PASS + RAISE * (c.raise || 0)) + (c.prem ? PREM : 0)) * (subOf(c) ? SUBK : 1), feePay = (c) => (c.forf ? 0 : FEE) * (subOf(c) ? SUBK : 1);   // a client on a flat rate has already paid for the winter
const START_MIN = 22 * 60, END_MIN = 540, PASS = 6.0;   // 22:00 → 07:00 · 6 $ a pass, like a contractor billing per push, and FEE more when it's clean at 7:00
function newStats() { return { moved: 0, km: 0, bladeKm: 0, castMax: 0, maxLoad: 0, hits: 0, claims: 0, litres: 0, top: 0, angSum: 0, angT: 0, carsBuried: 0, compl: 0, tips: 0, fuelCost: 0, repairs: 0, paid: 0, passes: 0, picky: 0, half: 0, side: 0, sideN: 0, freeGas: false, done: 0, complByCause: { car: 0, late: 0 }, doneTimes: [], hitsBy: [0, 0, 0, 0], worst: 0, claimsBy: {}, log: [], cans: 0 }; }
const slot = () => Save.d.slots[Save.d.cur] || null;
const pickFancy = (sd, lvl) => { const R = mulberry(sd + 99), L = World.clients.filter((c) => c.k > 0 && !c.car); for (let n = lvl ? 2 : 1; n > 0 && L.length; n--) L.splice(R() * L.length | 0, 1)[0].picky = true; };
function resetNight(seed) {
  G.easyN = null; G.conv = null; G.sprint = null; G.amb = null; G.crewT = null;
  if (Dmg.patched) { Bake.seed = null; Dmg.patched = false; }   // a pole came down last night: repaint the street
  const sd = seed || World.seed || newSeed(), C = slot() && slot().seed === sd ? slot().car : null; G.storm = C ? C.plan[C.k] || C.plan[0] : null; G.lvl = C ? G.storm.z : level(); G.gar0 = 0;
  loadStreet(sd, slot() && slot().seed === sd ? slot().extra : []); if (C) dropLost(); resetJobs(); initSnow(storm().d0); resetLife(); trNight(); rwNight();
  pickFancy(sd, G.lvl);
  Object.assign(Truck, { x: 150, y: LANE_S + yo(150), th: yoTh(150), v: 0, steer: 0, ang: 0.45, down: false, load: 0, prev: null, wp: null, vh: null, slip: 0, spin: 0, drive: 'rwd', trail: null, pin: null, pinT: 0, fuel: 50, hose: 1, beacon: 0, hitCool: 0, odo: 0, bladeOdo: 0, stress: 0, rev: false, bl: 0, fl: [0, 0], flT: [9, 9], flOpen: 0 }); paintTruck();
  Object.assign(G, { min: 0, speed: 1, fast: false, skip: 0, modal: null, pause: null, list: false, cash: 18, rep: 3, toasts: [], agents: [], parts: [], fallAcc: 0, fell: storm().d0, ev: {}, st: newStats(), broke: false, hint: 22, camX: 0, endT: 0, lead: 0, zoom: 1, coach: slot() && slot().coachDone ? null : { k: 0, stage: 0, t: 0 }, carnet: false }); Object.assign(Voice, { q: [], cur: null, t: 0, free: 0 }); Dw.on = false;
  G.tip = null; G.tipN = 0; G.plan = C ? G.storm : null; dmgReset(); if (C) { careerNight(); if (!easy() && Truck.dmg.blade > 0.06 && World.clients.some((q) => q.picky && !q.forf)) toast('Ta blade est usée : les fancy vont le voir.', 5); } else { G.date = null; Truck.cap = 2; }
}
function complain(cause, x, y) { G.st.compl++; G.st.complByCause[cause] = (G.st.complByCause[cause] || 0) + 1; G.rep -= 0.25; Audio.bad(); rumble(0.2, 0.6, 200); if (cause === 'car') toast(T('tCarSnow'), 2.6); G.parts.push({ kind: 'bang', x, y, t: 1.6 }); }
const clock = (m) => { const t = (START_MIN + m) % 1440, h = t / 60 | 0, mm = t % 60 | 0; return (h < 10 ? '0' : '') + h + ' h ' + (mm < 10 ? '0' : '') + mm; };

// ── events through the night ───────────────────────────────────────────
function events(dt) {
  const m = G.min, E = G.ev;
  const B = storm().b, on = B.findIndex((q) => m >= q[0] && m < q[1]), was = G.snowRate; G.snowRate = on >= 0 ? B[on][2] : 0;
  if (was && !G.snowRate) toast(T(m >= B[B.length - 1][1] ? 'tSnowStop' : 'tLull'), 3, { r: 3 }); else if (!was && on > 0) toast(T('tSnowBack'), 2.6);
  if (m >= 205 && !E.chenS) { E.chenS = 1; G.agents.push({ kind: 'chen', x: WW + 60, y: 366, dir: -1, w: 40, h: 22, vmax: 3.2, v: 0, ang: 0.55, half: 11, honk: 0, solid: true }); }
  if (m >= 215 && !E.chenN) { E.chenN = 1; G.agents.push({ kind: 'chen', x: -60, y: 162, dir: 1, w: 40, h: 22, vmax: 3.2, v: 0, ang: 0.55, half: 11, honk: 0, solid: true }); }
  if (m >= 318 && !E.cityWarn) { E.cityWarn = 1; say(any(['On passe. Tassez-vous.', 'La grosse s\'en vient. Tes driveways vont y goûter.', 'La Ville ! Ce qui est clean le sera pus.', 'Trois heures et demie. C\'est notre tour.']), { w: 'La Ville', d: 4, r: 4 }); Audio.horn(); const y = Truck.y - yo(Truck.x); if (Math.abs(Truck.v) < 0.5 && y > 214 && y < 316) toast('Reste pas parké dans la rue : a va te tasser.', 4, { r: 4 }); }
  if (m >= 330 && !E.cityE) { E.cityE = 1; G.agents.push({ kind: 'plow', x: -80, y: LANE_S + 4, dir: 1, w: 120, h: 44, vmax: 9, v: 4, ang: 0.6, half: 30, honk: 0, solid: true }); }
  if (m >= 348 && !E.cityW) { E.cityW = 1; G.agents.push({ kind: 'plow', x: WW + 80, y: LANE_N - 4, dir: -1, w: 120, h: 44, vmax: 9, v: 4, ang: 0.6, half: 30, honk: 0, solid: true }); }
  if (m >= 420 && m < 440 && !E.milk && Math.hypot(Truck.x - World.milkX, Truck.y - 222 - yo(World.milkX)) > 120) { E.milk = 1; G.agents.push({ kind: 'milk', x: World.milkX, y: 222 + yo(World.milkX), w: 70, h: 30, solid: true, until: 452 }); toast(DAWNER[ageNow()][0], 2.4); }
  if (Truck.fuel < 9 && !E.fuelLow) { E.fuelLow = 1; toast(T('tFuelLow'), 3.4, { r: 4 }); }
  if (Truck.fuel <= 0 ) { G.skip = 40; G.skipWhy = T('tDry'); ach('seche'); Truck.fuel = 10; bill(3); }
  for (const a of G.agents) if (a.until && m >= a.until) a.done = true;
  if (m >= END_MIN && G.state === 'play') endNight();
}
const PICKY = 0.31;   // a picky client's line on the gauge
// how close a door is to going yellow: 1 = exactly when the check below lets go, 0 = bare asphalt everywhere. Half of it is
// the depth that decides (the median-ish cell), the rest is whatever got left along the edges
const GH_ = new Uint32Array(23);
function snowGauge(c) {
  const D = Snow.D, part = (cells, share) => { if (!cells.length) return [0, 0]; GH_.fill(0); let r = 0; for (const i of cells) { const d = D[i]; r += d < 5.5 ? d : 5.5; GH_[d < 5.5 ? d * 4 | 0 : 22]++; } let need = cells.length * share, k = 0; while (k < 22 && need > GH_[k]) need -= GH_[k++]; return [k >= 22 ? 1 : !k ? 0 : (k + need / Math.max(1, GH_[k])) / 22, r / cells.length / 5.5]; };
  const a = part(c.cells, c.car ? 0.35 : 0.45), b = part(c.mouthCells, 0.5), q = Math.max(a[0], b[0]), r = (a[1] * c.cells.length + b[1] * c.mouthCells.length) / Math.max(1, c.cells.length + c.mouthCells.length);
  return clamp(q + (1 - q) * r * 0.35, 0, 1);
}
// the gauge: a strip of asphalt that fills up with snow, a little plow at the edge of it; the notch is a picky client's line
function snowBar(x, y, w, h, c) {
  const m = c.m == null ? 1 : c.m, e = Math.round(m * w), late = c.state !== 'done';
  ctx.fillStyle = '#2b2f37'; ctx.fillRect(x, y, w, h); if (h > 7) { ctx.fillStyle = '#c9a23a'; for (let k = 4; k < w - 4; k += 14) ctx.fillRect(x + k, y + (h >> 1), 7, 1.5); }
  ctx.save(); ctx.beginPath(); ctx.rect(x, y - 3, w, h + 3); ctx.clip(); ctx.fillStyle = late ? '#ffd98a' : m > 0.75 ? '#ffe9b8' : '#eaf2ff'; ctx.fillRect(x, y, e, h);
  if (h > 7) { for (let k = 0; k < e; k += 7) { ctx.beginPath(); ctx.arc(x + k + 3, y + 1, 3 + (k * 13 % 5) * 0.4, 0, TAU); ctx.fill(); } ctx.fillStyle = 'rgba(80,110,170,0.28)'; ctx.fillRect(x, y + h - 3, e, 3); }
  ctx.restore();
  if (h > 7 && e < w - 4) { ctx.fillStyle = '#ffb84a'; ctx.fillRect(x + e, y - 2, 3, h + 4); const px = Math.min(x + e + 5, x + w - 15); ctx.fillStyle = '#c8323a'; ctx.fillRect(px, y + 1, 15, h - 2); ctx.fillStyle = '#9fd0e8'; ctx.fillRect(px + 4, y + 2.5, 3, h - 5); }
  if (c.picky) { ctx.fillStyle = c.passes && c.pickN === c.passes ? '#7cf59a' : '#ff8a7e'; ctx.fillRect(x + PICKY * w - 1, y - (h > 7 ? 5 : 1), 2, h + (h > 7 ? 10 : 2)); }
}
function clientsCheck() {
  const D = Snow.D;
  for (const c of World.clients) {
    // clear = most of the driveway and of its mouth down to under 4 cm; the blade is narrower than a driveway, so the edges may stay
    let s = 0, n = 0; const lim = c.state === 'done' ? 5.5 : 4; for (const i of c.cells) { s += D[i]; if (D[i] < lim) n++; } c.depth = c.cells.length ? s / c.cells.length : 0; c.cov = c.cells.length ? n / c.cells.length : 1;
    let sm = 0, nm = 0; for (const i of c.mouthCells) { sm += D[i]; if (D[i] < lim) nm++; } c.mouth = c.mouthCells.length ? sm / c.mouthCells.length : 0; c.mcov = c.mouthCells.length ? nm / c.mouthCells.length : 1;
    c.m = snowGauge(c);
    const was = c.state === 'done', lo = c.car ? 0.1 : 0, ok = was ? c.cov > 0.45 - lo && c.mcov > 0.5 : c.cov >= 0.6 - lo && c.mcov >= 0.65; c.ok = ok;   // a little slack once done, so it doesn't flicker
    c.hi = Math.max(c.hi || 0, c.m); const redo = ok && was && !c.forf && G.fell - c.fellAt >= 1.5 && c.hi - c.m > 0.12;   // cleaned again before it turned yellow: same pay
    if ((ok && !was) || redo) { const first = !c.everDone; c.state = 'done'; c.everDone = true; Audio.ding(); 
      // a pass is paid once per snowfall: at least 1.5 cm more on the ground, or the city plow came by, since the last one
      if (first || G.fell - c.fellAt >= 1.5 || (G.ev.cityE && !c.city)) { c.fellAt = G.fell; c.hi = c.m; c.city = !!G.ev.cityE; c.passes = (c.passes || 0) + 1; const pp = passPay(c); G.cash += pp; G.st.paid += pp; G.st.passes++; if (crewAt(c)) G.st.crewP = (G.st.crewP || 0) + 1; else rwPass(c, pp); trPass(); say(c.name + (c.forf ? ' · forfait' : ''), { r: 1, d: 1.8, v: c.forf ? '' : '+' + money(pp), key: 'done' }); }
      if (first) G.st.doneTimes.push(G.min); }
    // picky ones: 3 $ more for the pass when the gauge gets down to their line
    if (c.picky && !c.forf && c.ok && c.m <= PICKY && (c.pickN || 0) < (c.passes || 0)) { c.pickN = c.passes; G.cash += FANCY; G.st.paid += FANCY; G.st.picky++; bump('fancy'); Audio.ding(); say(any(DAWN.pick), { w: 'Fancy', n: c.name + ' ★', v: '+' + money(FANCY), d: 2.8 }); }
    else if (!ok && c.state === 'done') { c.state = 'refilled'; if (G.ev.cityE && c.mouth > 6 && !G.ev.refT) { G.ev.refT = 1; say('Rebouché ! Repasse avant 7 h.', { d: 3.4, r: 3, col: '#ffd23f' }); } }
  }
}
function endNight() {
  Night.drop();
  clientsCheck(); rwEnd(); const jar0 = cr() ? cr().cash : 18, C0L = World.clients.slice(), M0 = C0L.map((c) => cr() ? moodOf(c) : 3), V0 = []; G.why = null; G.kid = null; G.slip = false; for (const c of World.clients) { const g0 = G.cash; if (c.ok) { const f = feePay(c); c.paid = true; G.cash += f; G.st.paid += f; G.st.done++; G.rep += 0.12; if (c.picky && !c.forf && c.passes && c.pickN === c.passes) { G.cash += FANCY7; G.st.paid += FANCY7; G.st.picky++; G.rep += 0.1; } } else if (c.everDone) { G.cash += feePay(c) / 2; G.st.paid += feePay(c) / 2; G.st.half++; } else { c.compl = true; G.st.compl++; G.st.complByCause.late++; G.rep -= 0.25; } V0.push(G.cash - g0); }
  G.rep = clamp(G.rep, 0, 5); G.state = 'report'; G.sel = 0; Audio.musicOn = true; Audio.mstep = 0; Audio.engine(false, 0, 0); Audio.blade(0, 0, 0); Audio.tires(0);
  if (cr() && !easy() && Truck.hose === 0) { G.cash -= 4; G.st.repairs += 4; }   // the tape, at home
  const gar = Math.max(0, garageTotal() - (G.gar0 || 0)); if (!cr()) G.cash -= gar; G.st.garage = gar;   // in a career the dents wait for you at the garage
  // you pay for the gas you burned, not for what's still in the tank
  const burned = G.st.freeGas || easy() ? 0 : G.st.litres * PRICE_L; signUps(); G.cash += G.st.fuelCost - burned; G.st.fuelCost = burned;
  const sl = slot() || {}, s = G.st; sl.nights = (sl.nights || 0) + 1; const net = nightNet(s);
  if (!easy() && (!sl.best || net > sl.best.net)) sl.best = { net, done: s.done, n: World.clients.length }; G.up = !easy() && net > 0 && level() < 2; if (!easy() && net > 0) sl.wins = (sl.wins || 0) + 1; Save.store(); { const s0 = G.st.claims, w0 = G.st.wage || 0, n2 = careerEnd(net); trEnd(n2 == null ? net : n2);
    const lost = cr() ? cr().lost : [], back = Math.max(0, G.st.claims - s0 - (G.st.crewC0 || 0)), list = C0L.map((c, i) => { const m1 = lost.includes(c.gap.x) && (G.left || []).includes(c.name) ? 0 : cr() ? moodOf(c) : 3, m0 = M0[i], bye = (G.left || []).includes(c.name); return { c, n: c.name, v: V0[i], m0, m1, k: bye ? 'bye' : c.ok ? (c.picky && c.passes && c.pickN === c.passes ? 'pick' : c.forf ? 'forf' : 'hap') : c.everDone ? 'half' : m1 <= 2 && cr() && !easy() ? 'last' : 'red' }; });
    const v1 = list.reduce((a, d) => a + d.v, 0), jar1 = cr() ? cr().cash : G.cash, S1 = G.st; G.sum = { list, jar0, jar1, back }; G.trs = Tr.tonight || [];
    if (!window.__nodawn) { G.state = 'dawn'; Truck.v = 0; Truck.steer = 0; dawnStart({ list, jar0: jar0 + S1.paid - v1 + S1.side + S1.tips + (S1.bets || 0), jar1, out: [['les passes', +(S1.paid - v1).toFixed(2)], ['jobs', S1.side], ['tips', S1.tips], ['Marcel', S1.bets || 0], ['gaz', -S1.fuelCost], [payN(), -(S1.wage || 0)], ['réparations', -S1.repairs], ['chars accrochés', -(S1.claims - back)], ['forfaits rendus', -back]] }); } }
}
const nightNet = (s) => s.paid + s.side + s.tips + (s.bets || 0) - s.fuelCost - s.repairs - s.claims - (s.wage || 0) - (cr() ? 0 : garOwed(s));
const garOwed = (s) => s.garage != null ? s.garage : Math.max(0, garageTotal() - (G.gar0 || 0));   // in a career it's a bill to come, not cash gone
function interact(inp, dt) {
  const P = Truck; G.prompt = null; if (G.modal || G.skip > 0) return;
  const stuck = G.agents.find((a) => a.kind === 'stuck' && !a.done && Math.hypot(a.x - P.x, a.y - P.y) < 120);
  if (stuck && Math.hypot(stuck.x - P.x, stuck.y - P.y) < 120 && Math.abs(P.v) < 1.5) {
    G.prompt = { x: stuck.x, y: stuck.y - 30, s: T('near') + T('help') };
    if (inp.e.o) { stuck.done = true; bump('pushed'); G.skip = 8; G.skipWhy = T('help') + '…'; G.cash += 2; G.st.tips += 2; G.rep += 0.25; Audio.ding(); setTimeout(() => toast(T('tPushed') + ' +' + money(2), 2.6), 400); }
    return;
  }
  const S = World.station;
  if (P.x > S.x + 30 && P.x < S.x + S.w - 30 && P.y < Y.face + 6 + yo(P.x) && Math.abs(P.v) < 1.2 && P.tank - P.fuel > 1.5) {
    G.prompt = { x: P.x, y: P.y - 34, s: T('near') + T('fill') };
    if (inp.e.o) { const l = P.tank - P.fuel, cost = l * PRICE_L; P.fuel = P.tank; G.cash -= cost; G.st.fuelCost += cost; G.skip = 6; G.skipWhy = T('fill') + '…'; Audio.blip(); setTimeout(() => toast(T('tFuel') + ' · ' + num(l / 4.546, 1) + ' gal · −' + money(cost), 2.6), 300); }
  }
  // nothing left to do: a nap, straight to the next thing that matters
  G.sleepT = Math.abs(P.v) < 0.2 && !G.prompt && canSleep() ? (G.sleepT || 0) + dt : 0;
  if (G.sleepT > 0.8) { const to = sleepTo(); G.prompt = { x: P.x, y: P.y - 34, s: T('near') + T('nap') + ' → ' + clock(to) }; if (inp.e.o) { G.skip = to - G.min; G.skipWhy = T('napping'); G.sleepT = 0; G.fast = false; bump('naps'); Audio.blip(); } }
}
const bill = (v) => { if (!easy()) { G.cash -= v; G.st.repairs += v; } };
function breakdownInput(inp) {
  const M = G.modal; if (!M) return; const P = Truck; if (M.kind === 'heat') return heatInput(inp); if (M.kind === 'call') return callInput(inp);
  const choose = (k) => {
    if (k === 0) { ach('tape'); P.hose = 0.6; P.stress = 0; G.skip = 25; G.skipWhy = T('b1')[0].replace(/^\S+ /, '') + '…'; bill(4); setTimeout(() => toast(T('tPatched'), 2.6), 300); }
    else if (k === 1) { P.hose = 1; P.stress = 0; G.skip = 45; G.skipWhy = T('b2')[0].replace(/^\S+ /, '') + '…'; bill(17.5); setTimeout(() => toast(T('tFixed'), 2.6), 300); }
    else { P.hose = 0; P.down = true; }
    G.modal = null; Audio.blip();
  };
  if (!M.t0) M.t0 = G.t; if (G.t - M.t0 < 0.4) return;   // a thumb still on the blade button doesn't get to choose
  if (inp.e.up) M.sel = (M.sel + 2) % 3; if (inp.e.down) M.sel = (M.sel + 1) % 3;
  if (inp.e.x) choose(M.sel); else if (inp.e.o) choose(1); else if (inp.e.sq) choose(2);
}

// ── update ─────────────────────────────────────────────────────────────
function update(dt) {
  const inp = readInput(); G.t += dt; Audio.tick(dt); trTick(dt); rwTick(dt);
  if (DBG.on && DBG.input(inp)) return;
  if (G.state !== G.lastS) { G.lastS = G.state; G.lastST = G.t; } if (G.t - G.lastST < ({ report: 0.7, winter: 0.8, hub: 0.4 }[G.state] || 0)) return;
  if (G.state === 'trophies') return trophiesInput(inp);
  if (G.state === 'hub') return hubInput(inp);
  if (G.state === 'heir') { Heir.t += dt; return heirInput(inp.e); }
  if (G.state === 'temps') return tpsStep(dt, inp);
  if (G.state === 'parade') return paradeInput(dt, inp.e);
  if (G.state === 'fin') return finInput(dt, inp.e);
  if (G.state === 'depart') return depInput(inp.e);
  if (G.state === 'winter' && Fin.menu) { const R = finRows(), e = inp.e; if (e.up || e.down || e.left || e.right) { Fin.cur = (Fin.cur + (e.up || e.left ? R.length - 1 : 1)) % R.length; Audio.blip(); } if (e.o && cr().y < LASTY) Fin.menu = false; if (e.x && G.t - Fin.mt > 0.5) { Fin.menu = false; startFin(R[Fin.cur].k); } return; }
  if (G.state === 'winter' && Tps.menu && !skipRows().length) Tps.menu = false;
  if (G.state === 'winter' && Tps.menu) { const R = skipRows(), e = inp.e; if (e.up || e.down) { Tps.cur = (Tps.cur + (e.up ? R.length - 1 : 1)) % R.length; Audio.blip(); } if (e.o) { Tps.menu = false; Audio.blip(); } if (e.x && G.t - Tps.mt > 0.3) { Tps.menu = false; Audio.ding(); startSkip(R[Tps.cur].n); } return; }
  if (G.state === 'winter' && inp.e.tri && canStay() && cr().y < LASTY && skipRows().length) { Tps.menu = true; Tps.cur = 0; Tps.mt = G.t; Audio.blip(); return; }
  if (G.state === 'winter' && inp.e.x && cr().y >= LASTY) { Fin.menu = true; Fin.cur = 0; Fin.mt = G.t; Audio.blip(); return; }
  if (G.state === 'winter') { if (inp.e.x) { Audio.blip(); if (act2()) startSummer(); else { nextWinter(); openHub(); } } return; }
  if (G.state === 'desk') return dkStep(dt, inp);
  if (G.state === 'corep') { if (inp.e.x && G.t - G.lastST > 0.5) { Audio.blip(); co().last.seen = true; if (cr().k >= STORMS_N) G.state = 'winter'; else openHub(); } return; }
  if (G.state === 'ete') return summerInput(inp);
  if (G.state === 'tonte') return mowStep(dt, inp);
  if (G.state === 'convoi') { if (inp.e.x && G.t - G.lastST > 0.8) { Audio.blip(); resetNight(slot().seed); openHub(); } return; }
  if (G.state === 'title') return titleInput(inp);
  if (G.state === 'controls') { if (inp.e.x || inp.e.o) { G.state = G.ctlFrom || 'title'; Audio.blip(); } return; }
  if (G.state === 'intro') { if (inp.e.x) { G.state = 'howto'; G.howT = 0; G.howFrom = 'intro'; Audio.blip(); } return; }
  if (G.state === 'howto') { G.howT += dt; if (inp.e.x || inp.e.o) { if (G.howFrom === 'pause') { G.state = 'play'; G.pause = { sel: 1, nerds: false }; } else { G.state = 'play'; Audio.musicOn = false; } Audio.blip(); } return; }
  if (G.state === 'slots') { slotsInput(inp); return; }
  if (G.state === 'dawn') return dawnStep(dt, inp);
  if (G.state === 'report') return pageInput(inp.e);
  // play
  if (G.easyN == null) G.easyN = Save.d.easy === true;
  if (G.pause) { Pace.last += dt; Pace.asked += dt; return pauseInput(inp); }
  if (inp.e.opt) { Night.save(); G.pause = { sel: 0, nerds: false }; Audio.blip(); return; }
  if (G.modal) { breakdownInput(inp); Audio.tires(0); Audio.engine(true, 0.05, 0); Audio.blade(0, 0, G.snowRate ? 1 : 0.3); return; }
  if (G.list && act2() && anyCrew()) { dispatchInput(inp); Audio.tires(0); Audio.engine(true, 0.05, 0); Audio.blade(0, 0, 0.2); return; }
  if (inp.e.sq && !G.conv) { G.list = !G.list; Audio.blip(); }
  if (inp.e.tri) { Audio.horn(); lifeHorn(); rumble(0.15, 0, 80); }
  if (inp.e.lev && myT().k === 'tivert') { const two = Truck.drive === 'awd'; Truck.drive = two ? 'rwd' : 'awd'; cr().two = two; Audio.clang(); rumble(0.3, 0.4, 120); toast(two ? '2×4 : le cul est lousse. Beignes permis.' : '4×4 : les quatre roues tirent.', 2.2); }
  Radio.knob(inp.e);
  if (inp.e.pad) { G.fast = !G.fast; Audio.blip(); if (G.fast) toast(T('tFast') + ' ×4', 1.2); }
  let gm = dt * TIME * (G.fast ? 4 : 1) * (G.dbg || 1); if (G.skip > 0) { gm = Math.min(G.skip, dt * 30); G.skip -= gm; }
  G.min += gm; G.hint = Math.max(0, G.hint - dt);
  if (G.snowRate) { G.fallAcc += G.snowRate / 60 * gm; if (G.fallAcc > 0.05) { fall(G.fallAcc); G.fell += G.fallAcc; G.fallAcc = 0; } }
  updateTruck(dt, inp, gm);
  for (const a of G.agents) if (!a.done) agentStep(a, dt * (G.fast ? 2 : 1) + (G.skip > 0 ? dt * 6 : 0));
  G.agents = G.agents.filter((a) => !a.done);
  relax(Truck.x - 420, Truck.x + 420); for (const a of G.agents) if (a.kind === 'plow' || a.kind === 'chen') relax(a.x - 260, a.x + 260);
  if (G.conv) { convStep(dt); if (!G.conv) return; lifeStep(dt); coneyStep(dt); nidsStep(); dmgTick(dt); zoomStep(dt); } else {
  if ((G.t * 4 | 0) !== ((G.t - dt) * 4 | 0)) clientsCheck();
  Night.step(dt); for (const a of crews()) withU(a.unit || 1, () => crewStart(a)); interact(inp, dt); events(dt); callsStep(); ambStep(dt); tipStep(dt); jobsStep(dt); lifeStep(dt); trStep(dt); rwStep(dt); coachStep(dt); coneyStep(dt); nidsStep(); aideStep(dt); subStep(); dmgTick(dt); zoomStep(dt); }
  if (G.sprint) { sprintStep(); if (!G.sprint) return; }
  voiceStep(dt);
  // spray from the trailing end of the blade
  const P = Truck;
  bladeSpray(dt); exhaust(dt);
  for (const p of G.parts) { p.t -= dt; if (p.vx != null) { p.x += p.vx * dt; p.y += p.vy * dt; const f = p.z != null ? 0.97 : 0.9; p.vx *= f; p.vy *= f; } if (p.z != null) { p.z += p.vz * dt; p.vz -= 150 * dt; if (p.z < 0) p.t = 0; } }
  G.parts = G.parts.filter((p) => p.t > 0).slice(-900);
  G.lead = lerp(G.lead || 0, clamp(Math.cos(P.th) * P.v * 14, -200, 200), clamp(dt * 1.2, 0, 1)); G.camX = lerp(G.camX, clamp(P.x - VW / 2 + G.lead, 0, WW - VW), clamp(dt * 4, 0, 1)); G.shake *= Math.pow(0.02, dt);
}
const TITLE_ITEMS = ['start', 'ach', 'opts'], TITLE_OPTS = ['dash', 'rumble', 'cam', 'doors', 'mode', 'mus', 'lux'];   // Commencer, les trophées, pis le panneau des switches
const TITLE_Y = [232, 270, 304];
const doorsOn = () => Save.d.doors !== false, doorsLabel = () => 'ALLEY INDICATOR : ' + (doorsOn() ? 'ON' : 'OFF');
const modeLabel = () => T('modeL') + ' : ' + (Save.d.easy === true ? T('modeE') : T('modeN')) + (G.pause && G.easyN != null && G.easyN !== (Save.d.easy === true) ? ' · la prochaine nuit' : '');
const dynCam = () => Save.d.dynCam !== false;
const camLabel = () => T('camL') + ' : ' + (dynCam() ? T('camDyn') : T('camFix'));
function titleInput(inp) {
  if (Radio.on) Radio.off();
  const L0 = G.opt ? TITLE_OPTS : TITLE_ITEMS, k0 = G.opt ? 'optSel' : 'sel'; G[k0] = clamp(G[k0] || 0, 0, L0.length - 1); G.optRv = inp.h.up || inp.h.down ? (G.optRv || 0) + 1 : 0; const hold = G.optRv > 18 && G.optRv % 5 === 0;
  if (inp.e.up || (hold && inp.h.up)) { G[k0] = (G[k0] + L0.length - 1) % L0.length; Audio.blip(); } else if (inp.e.down || (hold && inp.h.down)) { G[k0] = (G[k0] + 1) % L0.length; Audio.blip(); }
  if (G.opt && (inp.e.o || inp.e.sq)) { G.opt = false; Audio.blip(); return; }
  const it = L0[G[k0]]; if (it === 'opts') { if (inp.e.x || inp.e.right) { G.opt = true; G.optSel = 0; Audio.wake(); Audio.clang ? Audio.clang() : Audio.blip(); } G.camX = (Math.sin(G.t * 0.05) * 0.5 + 0.5) * (WW - VW); return; }
  if (inp.e.x || ((inp.e.left || inp.e.right) && (it === 'dash' || it === 'rumble' || it === 'cam' || it === 'doors' || it === 'mode' || it === 'mus' || it === 'lux'))) {
    Audio.wake(); Audio.musicOn = true; Audio.blip();
    if (it === 'start' && inp.e.x) openSlots(); else if (it === 'ach' && inp.e.x) openTrophies('title');
    else if (it === 'ctl' && inp.e.x) { G.state = 'controls'; G.ctlFrom = 'title'; }
    else if (it === 'dash') { Save.d.dash = 1 - dashStyle(); Save.store(); }
    else if (it === 'rumble') { Save.d.rumble = (Save.d.rumble + (inp.e.left ? 2 : 1)) % 3; Save.store(); rumble(0.5, 0.8, 200); }
    else if (it === 'doors') { Save.d.doors = !doorsOn(); Save.store(); }
    else if (it === 'cam') { Save.d.dynCam = !dynCam(); Save.store(); }
    else if (it === 'mus') { Save.d.nomus = Save.d.nomus ? 0 : 1; Save.store(); }
    else if (it === 'lux') { Save.d.nolux = Save.d.nolux ? 0 : 1; Save.store(); Bake.seed = null; if (World.buildings && World.buildings.length) { bakeWorld(); shearBake(); } }   // the light is painted into the street: paint it again
    else if (it === 'mode') { Save.d.easy = !(Save.d.easy === true); Save.store(); }
  }
  G.camX = (Math.sin(G.t * 0.05) * 0.5 + 0.5) * (WW - VW);
}
const canRedo = () => !cr() || !cr().hist.length || cr().redo !== cr().y;   // one night to do over, every winter
function pauseInput(inp) {
  const P = G.pause, n = 11;
  if (P.nerds) { if (inp.e.left || inp.e.right) { P.page = 1 - (P.page || 0); Audio.blip(); } else if (inp.e.o || inp.e.x || inp.e.opt) { P.nerds = false; Audio.blip(); } return; }
  if (inp.e.up || inp.e.down) P.sure = null; if (inp.e.up) P.sel = (P.sel + n - 1) % n; if (inp.e.down) P.sel = (P.sel + 1) % n;
  if (inp.e.x && P.sel === 9 && (G.conv || G.sprint || !canRedo())) { Audio.bad(); return; }
  if (inp.e.x && P.sel === 10 && Night.save()) P.sure = 10;   // kept: nothing to ask
  if (inp.e.x && P.sel >= 9 && P.sure !== P.sel) { P.sure = P.sel; Audio.blip(); return; }   // a night is fifteen minutes: ask twice
  if (inp.e.opt || inp.e.o) { G.pause = null; return; }
  if (inp.e.x || ((inp.e.left || inp.e.right) && (P.sel >= 3 && P.sel <= 7))) {
    Audio.blip(); if (P.sel === 7) { Save.d.doors = !doorsOn(); Save.store(); return; } if (P.sel === 8) { openTrophies('pause'); return; }
    if (P.sel === 0) G.pause = null; else if (P.sel === 1) { G.pause = null; G.state = 'howto'; G.howT = 0; G.howFrom = 'pause'; } else if (P.sel === 2) P.nerds = true; else if (P.sel === 3) { Save.d.rumble = (Save.d.rumble + 1) % 3; Save.store(); rumble(0.5, 0.8, 200); } else if (P.sel === 4) { Save.d.dynCam = !dynCam(); Save.store(); } else if (P.sel === 5) { Save.d.easy = !(Save.d.easy === true); if (G.min < 5) G.easyN = Save.d.easy; Save.store(); } else if (P.sel === 6) { Save.d.dash = 1 - dashStyle(); Save.store(); }
    else if (P.sel === 9) { if (cr()) { cr().redo = cr().y; Save.store(); } Night.drop(); resetNight(); G.state = cr() && cr().hist.length ? 'play' : 'intro'; G.pause = null; }
    else { resetNight(); G.state = 'title'; G.sel = 0; Audio.musicOn = true; Audio.engine(false, 0, 0); Audio.blade(0, 0, 0); Audio.tires(0); return; }
  }
  Audio.engine(true, 0.02, 0); Audio.blade(0, 0, 0.2); Audio.tires(0);
}

// ── drawing ────────────────────────────────────────────────────────────
// the drifts the wind leaves: slopes to add to the snow's own, long along the street. Built once
function snowDrift() { const A = new Float32Array(GW * GH), r = mulberry(1966), gw = (GW >> 4) + 2, gh = (GH >> 2) + 2, Nz = new Float32Array(gw * gh); for (let i = 0; i < Nz.length; i++) Nz[i] = r(); const at = (x, y) => { const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, a = Nz[y0 * gw + x0], b = Nz[y0 * gw + x0 + 1], c = Nz[(y0 + 1) * gw + x0], e = Nz[(y0 + 1) * gw + x0 + 1]; return (a + (b - a) * fx) * (1 - fy) + (c + (e - c) * fx) * fy; };
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) A[y * GW + x] = (at((x + 1) / 16, y / 4) - at(x / 16, y / 4)) * 26 + (at(x / 16, (y + 1) / 4) - at(x / 16, y / 4)) * 9; return A; }
function drawSnow(cx0) {
  const S = Snow, D = S.D, M = S.M, DT = S.DIRT, TR = S.TR, N = S.noise, w = SC.width, h = SC.height, d = SNOWID.data, LX = LUX.on, DR = LX ? (S.drift || (S.drift = snowDrift())) : null;
  for (let cy = 0; cy < h; cy++) { const row = cy * GW;
    for (let k = 0; k < w; k++) { const cx = cx0 + k, o = (cy * w + k) * 4; if (cx >= GW) { d[o + 3] = 0; continue; } const i = row + cx;
      if (M[i]) { d[o + 3] = 0; continue; } const v = D[i]; if (v < 0.12) { d[o + 3] = 0; continue; }
      const gx = (cx > 0 && !M[i - 1] ? D[i - 1] : v) - (cx < GW - 1 && !M[i + 1] ? D[i + 1] : v), gy = (cy > 0 && !M[i - GW] ? D[i - GW] : v) - (cy < GH - 1 && !M[i + GW] ? D[i + GW] : v);
      const lam = LX ? clamp(1 + (gx + gy + (v > 2.5 ? DR[i] : 0)) * 0.07, 0.42, 1.36) : clamp(1 + (gx + gy) * 0.032, 0.55, 1.2), n = (N[i] - 128) / 128 * 7, dirt = DT[i] / 255 * 0.55, deep = v > 26 ? 6 : 0;
      const tr = TR[i] ? TR[i] / 255 * (0.26 + ((cx + cy) & 1) * 0.08) : 0, tl = lam * (1 - tr);   // packed snow in a tire track: darker, a little bluer, with a tread
      d[o] = (226 * (1 - dirt) + 128 * dirt + n + deep) * tl; d[o + 1] = (233 * (1 - dirt) + 118 * dirt + n + deep) * tl; d[o + 2] = (247 * (1 - dirt) + 108 * dirt + n + deep) * (tl + tr * 0.12);
      d[o + 3] = clamp(v / 2.2, 0, 1) * 255; } }
  sx.putImageData(SNOWID, 0, 0);
}
function drawScene(withTruck = true) {
  const cam = Math.round(G.camX + (G.shake ? (Math.random() - 0.5) * G.shake : 0)), cx0 = Math.floor(cam / CS), off = cam - cx0 * CS;
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#10141c'; ctx.fillRect(0, 0, VW, VH); ctx.drawImage(Bake.base, cam, 0, VW, VH, 0, 0, VW, VH);
  drawNids(cam); drawSnow(cx0); ctx.drawImage(SC, 0, 0, SC.width, SC.height, -off, 0, SC.width * CS, SC.height * CS); luxGround(cam, off); convRoad(cam);
  // oil from a burst hose
  for (const p of G.parts) if (p.kind === 'oil') { ctx.fillStyle = 'rgba(40,30,20,0.55)'; ctx.fillRect(p.x - cam, p.y, 3, 2); }
  wisps(cam); drawNidsTop(cam); drawDamageGround(cam); drawSites(cam); drawStairs(cam); drawCans(cam);
  // cars and their snow
  for (const c of World.cars) {
    if (c.x + c.w < cam - 10 || c.x > cam + VW + 10) continue; const x = c.x - cam;
    const depth = c.fall + c.thrown, mo = clamp((depth - 9) / 9, 0, 1), gr = mo * 7;   // a car under snow casts a longer, softer shadow
    ctx.fillStyle = 'rgba(8,12,34,0.28)'; rrect(ctx, x + 1 - gr, c.y + 2 - gr, c.w + 6 + gr * 2, c.h + 7 + gr * 2, 8 + gr); ctx.fill(); ctx.fillStyle = 'rgba(8,12,34,0.4)'; rrect(ctx, x + 2 - gr, c.y + 3 - gr, c.w + 2 + gr * 2, c.h + 2 + gr * 2, 6 + gr); ctx.fill(); ctx.drawImage(c.spr, x, c.y);
    ctx.globalAlpha = clamp((depth - 0.5) / 6, 0.12, 1); ctx.drawImage(c.cap, x, c.y);
    if (mo > 0) { ctx.globalAlpha = mo; ctx.drawImage(c.mound, x - 9, c.y - 9); ctx.globalAlpha = 1; const f = c.vertical ? [[3, c.dir < 0 ? c.h - 1 : -1], [c.w - 6, c.dir < 0 ? c.h - 1 : -1]] : [[c.dir > 0 ? -1 : c.w - 2, 3], [c.dir > 0 ? -1 : c.w - 2, c.h - 6]]; ctx.fillStyle = '#b3262c'; for (const q of f) ctx.fillRect(x + q[0], c.y + q[1], 3, 3); ctx.fillStyle = rgb(c.col); if (c.vertical) { ctx.fillRect(x - 1, c.y + c.h * 0.4, 2, 9); } else ctx.fillRect(x + c.w * 0.36, c.y + c.h - 1, 12, 2); }
    if (c.thrown > 5) { const s = 1 + Math.min(0.2, c.thrown / 110), mw = c.mound.width * s, mh = c.mound.height * s; ctx.globalAlpha = clamp((c.thrown - 5) / 10, 0, 1); ctx.drawImage(c.mound, x + c.w / 2 - mw / 2, c.y + c.h / 2 - mh / 2, mw, mh); }
    ctx.globalAlpha = 1; drawCarMarks(c, x); carCones(c, x);
  }
  // other vehicles
  for (const a of G.agents) {
    const x = a.x - cam; if (x < -150 || x > VW + 150) continue;
    if (a.kind === 'plow' || a.kind === 'chen') {
      const sp = a.kind === 'plow' ? CITYC : CHENC; ctx.save(); ctx.translate(x, a.y); ctx.rotate(a.th || 0); if (a.dir < 0) ctx.scale(-1, 1);
      ctx.fillStyle = 'rgba(10,14,30,0.35)'; ctx.fillRect(-a.w / 2 + 4, -a.h / 2 + 4, a.w, a.h); ctx.drawImage(sp, -a.w / 2, -a.h / 2);
      ctx.translate(a.w / 2 + 10, 0); ctx.rotate(a.dir < 0 ? -a.ang : a.ang); ctx.fillStyle = a.kind === 'plow' ? 'rgb(240,160,30)' : 'rgb(200,200,206)'; ctx.fillRect(-3, -a.half, 5, a.half * 2); ctx.fillStyle = 'rgb(255,220,120)'; ctx.fillRect(1, -a.half, 1, a.half * 2); ctx.restore();
    } else if (a.kind === 'stuck') { ctx.fillStyle = 'rgba(10,14,30,0.35)'; ctx.fillRect(x - a.w / 2 + 3, a.y - a.h / 2 + 3, a.w, a.h); ctx.drawImage(a.spr, x - a.w / 2, a.y - a.h / 2); if (Math.random() < 0.5) G.parts.push({ kind: 'puff', x: a.x - a.w / 2 - 4, y: a.y + (Math.random() - 0.5) * 10, vx: -20 - Math.random() * 30, vy: (Math.random() - 0.5) * 20, t: 0.6 }); }
    else if (a.kind === 'crew') drawCrew(a, cam); else if (a.kind === 'conv') drawConv(a, cam);
    else if (a.kind === 'milk') { ctx.fillStyle = 'rgba(10,14,30,0.35)'; ctx.fillRect(x - a.w / 2 + 3, a.y - a.h / 2 + 3, a.w, a.h); ctx.save(); ctx.translate(x, a.y); ctx.scale(-1, 1); ctx.drawImage(MILKC, -a.w / 2, -a.h / 2); ctx.restore(); }
    else if (a.kind === 'auto' || a.kind === 'wreck' || a.kind === 'bad') { ctx.save(); ctx.translate(x, a.y); ctx.rotate(a.th || 0); ctx.fillStyle = 'rgba(8,12,34,0.4)'; rrect(ctx, -a.w / 2 + 2, -a.h / 2 + 3, a.w + 2, a.h + 2, 6); ctx.fill(); ctx.drawImage(a.spr, -a.w / 2, -a.h / 2); if (a.flag) for (const s of [-1, 1]) { const w = Math.sin(G.t * 17 + s) * 1.4, X = -a.dir * 6 - (a.dir > 0 ? 12 : 0), Y1 = s * a.h / 2 + w; fill(X, Y1 - 2, 12, 2, '#b8242c'); fill(X, Y1, 12, 1.4, '#f4f4f0'); fill(X, Y1 + 1.4, 12, 2, '#24408a'); } ctx.restore(); if (a.kind === 'wreck' && Math.random() < 0.3) G.parts.push({ kind: 'puff', x: a.x + a.dir * 34, y: a.y, vx: rn(-8, 8), vy: -18, t: 0.9 }); }
    if (a.marks) drawCarMarks(Object.assign({ y: a.y - a.h / 2 }, a), x - a.w / 2);
  }
  drawCones(cam); convSigns(cam); drawLife(cam); drawAide(cam);
  if (withTruck) { if (G.state === 'play') camLines(cam); luxTruckShadow(cam); drawTruck(cam); }
  drawDamageParts(cam);
  partsDraw(cam); breaths(cam);
  drawSigns(cam); ctx.drawImage(Bake.over, cam, 0, VW, VH, 0, 0, VW, VH); roofSteam(cam);
  // night: ambient + lamps + headlights, multiplied in
  lx.globalCompositeOperation = 'source-over'; if (LUX.on) luxAmb(lx); else { lx.fillStyle = ambOf(); lx.fillRect(0, 0, VW, VH); }
  lx.globalCompositeOperation = 'lighter'; { const bo = blackout(); if (Dw.on) lx.globalAlpha = 1 - 0.85 * Dw.sun; else if (bo > 0) lx.globalAlpha = 1 - bo * (0.93 + 0.07 * Math.sin(G.t * 31) * (bo < 1 ? 6 : 0)); } lx.drawImage(Bake.light, cam, 0, VW, VH, 0, 0, VW, VH); luxLamps(lx, cam);
  lx.globalAlpha = 1; lampsOut(lx, cam); if (withTruck) truckLights(lx, cam); lx.globalAlpha = 1; dawnWash(lx);
  lifeLights(lx, cam); aideLights(lx, cam); aurora(lx, cam); coneyLights(lx, cam);
  drawDamageLights(lx, cam);
  for (const a of G.agents) if (a.kind === 'plow') { const x = a.x - cam, fx = x + a.dir * (a.w / 2 + 6); headCone(lx, fx, a.y, (a.dir > 0 ? 0 : Math.PI) + (a.th || 0), 200, 0.75); amber(lx, x + a.dir * 18, a.y, 90, 0.5 + 0.5 * Math.sin(G.t * 9)); }
  ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(LC, 0, 0); ctx.globalCompositeOperation = 'source-over';
  { const bo = blackout(); if (bo < 1) { ctx.globalAlpha = 1 - bo; ctx.drawImage(Bake.emis, cam, 0, VW, VH, 0, 0, VW, VH); ctx.globalAlpha = 1; } } luxAir(cam); lampHeads(cam); drawWindows(cam); coneyEmis(cam);
  if (withTruck) truckEmis(cam); sprayGlow(cam);
  drawDamageGlow(cam); if (withTruck && !Dw.on) { drawDoors(cam); drawSigs(cam); drawJobs(cam); drawPops(cam); }
  if (withTruck && G.coach && G.coach.stage < 4) coachArrow(cam);
  for (const p of G.parts) if (p.kind === 'bang') { ctx.fillStyle = `rgba(255,90,70,${clamp(p.t, 0, 1)})`; ctx.font = '900 22px ' + UIF; ctx.textAlign = 'center'; ctx.fillText('!', p.x - cam, p.y - 6 - (1.6 - p.t) * 20); ctx.textAlign = 'left'; }
  // falling snow
  fallingSnow2(); luxLens();
}
// every flake has its own size, speed, sway and, each time it comes back to the top, a new place to fall from; the wind gusts
// carry them all, the near ones more. How thick it falls follows the storm and eases in and out
const FLK = []; { const r = mulberry(1965); for (let i = 0; i < 720; i++) { const z = Math.pow(r(), 1.7); FLK.push({ x: r(), y: r(), z, v: (34 + z * 78) * (0.75 + r() * 0.5), a: (2 + r() * 9) * (0.6 + z), f: 0.5 + r() * 1.7, p: r() * TAU, k: r() * 1000, s: z > 0.8 ? 3 : z > 0.35 ? 2 : 1 }); } }
function fallingSnow() {
  const t = G.t, W = VW + 60, H = VH + 24, wind = t * 20 + 46 * Math.sin(t * 0.23) + 24 * Math.sin(t * 0.61 + 1.3) + 9 * Math.sin(t * 1.47 + 4);
  const want = G.snowRate ? clamp(260 + G.snowRate * 130, 300, 720) : 26; G.flk = lerp(G.flk == null ? want : G.flk, want, 0.012); for (const [sz, o] of [[1, 0.65], [2, 0.8], [3, 0.95]]) { ctx.fillStyle = `rgba(240,244,254,${o})`; ctx.beginPath();   // one fill per size
  for (let i = 0; i < G.flk; i++) { const q = FLK[i]; if (q.s !== sz) continue; const d = q.y * H + t * q.v, c = Math.floor(d / H), h = Math.sin(c * 127.1 + q.k * 311.7) * 43758.5453, x0 = (h - Math.floor(h)) * W;
    const x = x0 + wind * (0.45 + q.z * 0.9) + Math.sin(t * q.f + q.p) * q.a - G.camX * (0.55 + q.z * 0.6); ctx.rect(((x % W) + W) % W - 30 | 0, d - c * H - 12 | 0, sz, sz); } ctx.fill(); }
}
function headCone(l, x, y, th, len, I) {
  l.save(); l.translate(x, y); l.rotate(th); const g = l.createRadialGradient(0, 0, 4, 0, 0, len); g.addColorStop(0, `rgba(255,244,214,${I})`); g.addColorStop(0.5, `rgba(200,190,160,${I * 0.5})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  l.fillStyle = g; l.beginPath(); l.moveTo(0, -9); l.lineTo(len, -len * 0.42); l.lineTo(len, len * 0.42); l.lineTo(0, 9); l.closePath(); l.fill(); l.restore();
}
function amber(l, x, y, r, I) { const g = l.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,170,40,${0.9 * I})`); g.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = g; l.fillRect(x - r, y - r, r * 2, r * 2); }
function yellowCone(l, x, y, th, len, I) { l.save(); l.translate(x, y); l.rotate(th); const g = l.createRadialGradient(0, 0, 4, 0, 0, len); g.addColorStop(0, `rgba(255,214,120,${I})`); g.addColorStop(0.7, `rgba(230,170,70,${I * 0.6})`); g.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = g; l.beginPath(); l.moveTo(0, -14); l.lineTo(len, -len * 0.36); l.lineTo(len, len * 0.36); l.lineTo(0, 14); l.closePath(); l.fill(); l.restore(); }
function truckLights(l, cam) { const P = Truck, x = P.x - cam, c = Math.cos(P.th), s = Math.sin(P.th), fx = x + c * (TRK.L / 2 + 4), fy = P.y + s * (TRK.L / 2 + 4), iL = lightI('lightL'), iR = lightI('lightR');
  const li = gv().light, lw = TRK.W * 0.22; if (li === 'spot') headCone(l, x + c * 6, P.y + s * 6, P.th, 400, 0.5); if (li === 'jaunes') yellowCone(l, fx, fy, P.th, 330, G.snowRate > 2.4 ? 0.95 : 0.55); if (li === 'rampe') { const g = l.createRadialGradient(40, 0, 10, 40, 0, 290); g.addColorStop(0, 'rgba(255,248,226,.2)'); g.addColorStop(0.55, 'rgba(210,206,190,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); l.save(); l.translate(x, P.y); l.rotate(P.th); l.fillStyle = g; for (const w of [0.5, 0.75, 1, 1.25, 1.5]) { l.beginPath(); l.moveTo(4, -12); l.lineTo(210, -190 * w); l.lineTo(330, -190 * w); l.lineTo(330, 190 * w); l.lineTo(210, 190 * w); l.lineTo(4, 12); l.closePath(); l.fill(); } l.restore(); }
  if (iL > 0) headCone(l, fx + s * lw, fy - c * lw, P.th - 0.03, 260, 0.6 * iL); if (iR > 0) headCone(l, fx - s * lw, fy + c * lw, P.th + 0.03, 260, 0.6 * iR); const b = Math.sin(P.beacon); amber(l, x + Math.cos(P.th) * 2, P.y + Math.sin(P.th) * 2, 110, 0.55 + 0.45 * b);
  { const rx = x - c * (TRK.L / 2 + 6), ry = P.y - s * (TRK.L / 2 + 6), rev = P.v < -0.1, I = rev ? 0.4 : (P.brk || 0) > 0.1 ? 0.5 : 0.1, g = l.createRadialGradient(rx, ry, 0, rx, ry, rev ? 80 : 46); g.addColorStop(0, rev ? `rgba(255,250,236,${I})` : `rgba(255,40,30,${I})`); g.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = g; l.fillRect(rx - 90, ry - 90, 180, 180); } }
function drawTruck(cam) {
  const P = Truck, x = P.x - cam; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.translate(x, P.y); ctx.rotate(P.th);
  ctx.fillStyle = 'rgba(10,14,30,0.4)'; ctx.fillRect(-TRK.L / 2 + 4, -TRK.W / 2 + 3, TRK.L - 8, TRK.W);
  // blade: push frame, then the moldboard at its angle; lifted it floats and its shadow drifts
  const lift = 3 * (1 - (P.bl == null ? (P.down ? 1 : 0) : P.bl)), V = gv(), bc = V.B ? V.B.col : ['#e2a61e', '#ffdc78', '#5a4614']; ctx.save(); ctx.translate(TRK.L / 2 + 9, 0); ctx.rotate(P.ang);
  ctx.fillStyle = 'rgba(10,14,30,0.35)'; ctx.fillRect(-2 + lift + 2, -BH + lift + 2, 5, BH * 2);
  if (P.down && P.load > 0.01) { const k = P.load / P.cap; ctx.fillStyle = 'rgb(232,238,250)'; ctx.beginPath(); ctx.ellipse(4 + k * 4, 0, 3 + k * 7, BH - 2.5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgb(198,210,232)'; ctx.fillRect(4, -BH + 4, 2, BH * 2 - 8); }
  drawBladeShape(lift, P.hose === 0 ? 'rgb(120,104,60)' : bc[0], bc[1], bc[2], BH); if (V.wing) for (const q of [0, 1]) { const f = (P.fl || [0, 0])[q], s1 = q ? 1 : -1, x1 = 1 - lift * 0.3; ctx.fillStyle = '#e0561e'; ctx.beginPath(); ctx.moveTo(x1, s1 * BH); ctx.lineTo(x1 + 9 - f * 3, s1 * (BH + V.wing * f)); ctx.lineTo(x1 + 11 - f * 3, s1 * (BH + V.wing * f - 2 + f * 2)); ctx.lineTo(x1 + 4, s1 * (BH - 3)); ctx.fill(); ctx.fillStyle = '#ffb08a'; ctx.fillRect(x1 + 7 - f * 2, s1 * (BH + V.wing * f) - (q ? 1.5 : 0), 3, 1.5); } if (V.B && V.B.pierce) { ctx.fillStyle = bc[1]; ctx.beginPath(); ctx.moveTo(1, -7); ctx.lineTo(9, 0); ctx.lineTo(1, 7); ctx.fill(); }
  ctx.restore();
  ctx.drawImage(TRUCK3, -TRK.L / 2, -(TRK.W + 6) / 2, TRK.L, TRK.W + 6); if (P.snowTop > 0.03) { ctx.globalAlpha = Math.min(1, P.snowTop); ctx.imageSmoothingEnabled = false; ctx.drawImage(truckCap(TRUCKC, paintTruck.now, myT().k), -TRK.L / 2, -(TRK.W + 6) / 2, TRK.L, TRK.W + 6); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true; } drawTruckDamage();
  ctx.restore(); ctx.imageSmoothingEnabled = false;
}
function truckEmis(cam) {
  const P = Truck, x = P.x - cam; ctx.save(); ctx.translate(x, P.y); ctx.rotate(P.th);
  const b = Math.sin(P.beacon); ctx.fillStyle = b > 0 ? 'rgb(255,200,60)' : 'rgb(200,110,20)'; ctx.fillRect(-2, -2, 4, 4); if (b > 0.3) { ctx.fillStyle = 'rgba(255,190,60,0.5)'; ctx.fillRect(-5, -5, 10, 10); }
  ctx.fillStyle = 'rgb(255,250,220)'; const hx = TRK.L / 2 - 11, hy = TRK.W / 2 - 2; if (lightI('lightL') > 0.3) ctx.fillRect(hx, -hy, 3, 4); if (lightI('lightR') > 0.3) ctx.fillRect(hx, hy - 4, 3, 4);
  ctx.fillStyle = P.v < -0.1 ? 'rgb(255,255,255)' : 'rgb(255,60,50)'; ctx.fillRect(-TRK.L / 2, -hy + 1, 2, 4); ctx.fillRect(-TRK.L / 2, hy - 5, 2, 4);
  ctx.restore();
}

// ── HUD and screens ────────────────────────────────────────────────────
function panel(x, y, w, h, a = 0.86) { if (G.state === 'play') { const k = ctx.globalAlpha; plate(x, y, w, h); ctx.globalAlpha = k; return; } ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x + 4, y + 4, w, h); ctx.fillStyle = `rgba(12,17,26,${a})`; ctx.fillRect(x, y, w, h); ctx.strokeStyle = 'rgb(244,247,250)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); }
function txt(s, x, y, size = 18, col = '#f4f7fa', align = 'left', w = 700, font = UIF) { s = pz(s); ctx.font = `${w} ${size}px ${font}`; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); ctx.textAlign = 'left'; }
function house(x, y, st) { const col = { todo: '#ff8a2a', done: '#7cf59a', refilled: '#ffc94a', late: '#ff6a5a' }[st]; ctx.fillStyle = col; ctx.fillRect(x, y + 6, 14, 10); ctx.beginPath(); ctx.moveTo(x - 2, y + 7); ctx.lineTo(x + 7, y); ctx.lineTo(x + 16, y + 7); ctx.fill(); ctx.fillStyle = '#0c111a'; ctx.fillRect(x + 5, y + 10, 4, 6); }
// the night at a glance: when it snows, when the city plow comes, and where you are in it
function forecast(x, y, w) {
  const X = (m) => x + clamp(m / END_MIN, 0, 1) * w; ctx.fillStyle = '#2a3440'; ctx.fillRect(x, y, w, 8);
  for (const [a, b, r] of storm().b) { ctx.fillStyle = r > 2.8 ? '#dfe9ff' : '#9fbdf0'; ctx.fillRect(X(a), y, X(b) - X(a), 8); }
  ctx.fillStyle = '#ff9a2a'; ctx.fillRect(X(330) - 1, y - 2, X(362) - X(330) + 2, 12);
  ctx.fillStyle = '#ffd23f'; const p = X(G.min); ctx.beginPath(); ctx.moveTo(p, y + 1); ctx.lineTo(p - 5, y - 7); ctx.lineTo(p + 5, y - 7); ctx.fill(); ctx.fillRect(p - 1, y, 2, 8);
  txt(T('fSnow'), x, y + 19, 11, '#9fbdf0', 'left', 800); txt(T('fPlow'), X(346), y + 19, 11, '#ff9a2a', 'center', 800); txt('7 h', x + w, y + 19, 11, '#9aa6c8', 'right', 800);
}
function hud() {
  const P = Truck;
  hudTruckBox();
  drawScreenSnow(); if (G.conv) convHud(); else if (G.sprint) sprintHud(); else routePlate(); moneyPlate(); if (!G.conv) doorPlate(); ambHud(); if (!G.list) edgeTags(); aideTag(G.camX); Radio.draw(); drawDash(); rewardPlates(); voiceDraw();
  ctx.globalAlpha = 1;
  if (G.prompt) { ctx.font = '800 17px ' + UIF; const w = ctx.measureText(G.prompt.s).width + 20, x = clamp(G.prompt.x - G.camX - w / 2, 8, VW - w - 8); plate(x - 4, G.prompt.y - 32, w + 8, 34); txt(G.prompt.s, x + w / 2, G.prompt.y - 14, 17, '#ffd23f', 'center', 800); }
  ctx.globalAlpha = 1; fadeFor('coach', 324, VH - 78, 492, 64);
  if (G.coach) coachDraw(); else if (G.tip) tipDraw();
  else if (G.hint > 0 && Input.last === 'pad') { const s = T('hintPad'); ctx.globalAlpha = clamp(G.hint / 3, 0, 1); ctx.font = '700 17px ' + UIF; const w = ctx.measureText(s).width + 24; panel(600 - w / 2, VH - 52, w, 34, 0.85); txt(s, 600, VH - 35, 17, '#f4f7fa', 'center'); ctx.globalAlpha = 1; }
  else if (G.hint > 0) { const s = T('hintKey'); ctx.globalAlpha = clamp(G.hint / 3, 0, 1); ctx.font = '700 17px ' + UIF; const w = ctx.measureText(s).width + 24; panel(600 - w / 2, VH - 52, w, 34, 0.85); txt(s, 600, VH - 35, 17, '#f4f7fa', 'center'); ctx.globalAlpha = 1; }
  ctx.globalAlpha = 1;
  if (G.skip > 0) { ctx.fillStyle = 'rgba(6,10,20,0.55)'; ctx.fillRect(0, 0, VW, VH); txt(G.skipWhy, VW / 2, VH / 2, 26, '#f4f7fa', 'center', 800); txt(clock(G.min), VW / 2, VH / 2 + 36, 22, '#ffd23f', 'center', 800, MONO); }
  if (G.list) clientList();
  if (G.modal) breakdownPanel();
  if (G.pause) pausePanel();
}
function clientList() {
  panel(160, 80, 640, 390, 0.95); txt(T('clients'), 184, 106, 15, '#ffd23f', 'left', 800, MONO);
  const two = World.clients.length > 7;
  const half = Math.ceil(World.clients.length / 2), rh = two ? Math.min(41, 206 / half) : 30, disp = act2() && anyCrew();
  World.clients.forEach((c, k) => { const col = two && k >= half ? 1 : 0, row = col ? k - half : k, x = 184 + col * 304, y = (two ? 140 : 136) + row * rh, col2 = c.state === 'done' ? '#7cf59a' : c.state === 'refilled' ? '#ffc94a' : '#9aa6c8', st = T(c.state === 'done' ? 'done' : c.state === 'refilled' ? 'refilled' : 'todo');
    if (disp && k === (G.dsel || 0)) { ctx.fillStyle = 'rgba(255,138,42,0.2)'; rrect(ctx, x - 6, y - 12, two ? 300 : 604, two ? Math.min(35, rh - 1) : 26, 6); ctx.fill(); ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = 2; ctx.stroke(); }
    house(x, y - 8, c.state); txt(c.name, x + 26, y, two ? 15 : 17); const star = c.picky ? '★ ' + T('picky') : ''; if (two) whoTag(c, x + 150, y); else whoTag(c, x + 236, y);
    if (two) { txt(star ? star : st, x + 288, y, 13, star ? '#ffb84a' : col2, 'right'); snowBar(x + 26, y + 13, 262, 9, c); }
    else { if (star) txt(star, x + 176, y, 13, '#ffb84a'); snowBar(x + 290, y - 6, 206, 12, c); txt(st, x + 592, y, 15, col2, 'right'); } });
  // the street in one line: clients, you, the station
  ctx.fillStyle = '#1c2530'; ctx.fillRect(184, 352, 592, 74); streetMap(shapeOf(), 184, 352, 592, 74, World.clients.map((c) => c.state));
  for (const j of G.jobs) if (j.state === 'open') { ctx.fillStyle = jobCol(j); ctx.beginPath(); ctx.arc(184 + j.x / WW * 592, 389 + yo(j.x) * 0.42 + (j.y < 270 ? -17 : 17), 4, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#ff8a2a'; const tx = 184 + Truck.x / WW * 592; ctx.beginPath(); ctx.arc(tx, 389 + yo(Truck.x) * 0.42, 5, 0, TAU); ctx.fill();
  txt(World.name, 776, 106, 15, '#9aa6c8', 'right'); for (const a of crews()) if (a.st !== 'off') { ctx.fillStyle = ['', '#ff4a44', '#6fa8ff', '#e0e0e6'][a.unit]; const cx = 184 + clamp(a.x, 0, WW) / WW * 592; ctx.beginPath(); ctx.arc(cx, 389 + yo(a.x) * 0.42, 5, 0, TAU); ctx.fill(); }
  if (disp && G.listMsg && G.t - G.listMsg[1] < 3) txt(G.listMsg[0], 184, 446, 15, '#ffb84a', 'left', 800); else if (disp) { let X = 184; for (const u of [1, 2, 3]) if (u === 3 ? G.crew3 : cw(u)) withU(u, () => { const s = drv().n + ' ' + hisDoors().length + '/' + holdMax(); txt(s, X, 446, 13.5, ['', '#ff8a7e', '#8fc4ff', '#d8d8e0'][u], 'left', 800); X += ctx.measureText(s).width + 14; }); } txt(kbz(disp ? '✕ qui ?   △ split   ' + (G.crew3 ? '' : (Input.last === 'pad' ? 'R1' : 'C') + ' un sous-traitant   ') + '□ Back' : '□ Back'), 776, 446, 14, '#9aa6c8', 'right');
}
function callInput(inp) {
  const M = G.modal, n = M.O.length, pick1 = (k) => { G.modal = null; Audio.blip(); M.O[k][2](); }; if (!M.t0) M.t0 = G.t; if (G.t - M.t0 < 0.6) return;
  if (inp.e.up) M.sel = (M.sel + n - 1) % n; if (inp.e.down) M.sel = (M.sel + 1) % n; if (inp.e.x) pick1(M.sel); else if (inp.e.o && n > 1) pick1(n - 1);
}
function callPanel() {
  const M = G.modal; ctx.fillStyle = 'rgba(6,10,20,0.5)'; ctx.fillRect(0, 0, VW, VH); const nO = M.O.length, h0 = 162 + nO * 64 + (nO > 2 ? 4 : 0), dy = nO > 2 ? -62 : 0; ctx.save(); ctx.translate(0, dy); panel(210, 120, 540, h0, 0.96); ctx.strokeStyle = '#ffb84a'; ctx.strokeRect(211, 121, 538, h0 - 2); txt(CALLS[M.id].t(), 234, 148, 15, '#ffb84a', 'left', 800, MONO); wrapTxt(M.S, 234, 180, 492, 17, '#f4f7fa');
  M.O.forEach((b, i) => { const y = 272 + i * 64, on = M.sel === i; ctx.fillStyle = on ? '#1f2c3a' : '#141c27'; ctx.fillRect(234, y, 492, 54); ctx.strokeStyle = on ? '#ffd23f' : '#3d4a58'; ctx.lineWidth = 2; ctx.strokeRect(235, y + 1, 490, 52); txt(kbz(on ? '✕ ' : i === nO - 1 ? '○ ' : '   ') + b[0], 250, y + 18, 18, '#f4f7fa', 'left', 800); txtFit(b[1], 250, y + 39, 14, '#9aa6c8', 460); }); ctx.restore();
}
function breakdownPanel() {
  if (G.modal.kind === 'call') return callPanel();
  ctx.fillStyle = 'rgba(6,10,20,0.5)'; ctx.fillRect(0, 0, VW, VH); panel(230, 120, 500, 300, 0.96); ctx.strokeStyle = '#ff6a5a'; ctx.strokeRect(231, 121, 498, 298);
  const k = G.modal.kind === 'heat' ? 'h' : 'b';
  txt(T(k + 'T'), 254, 150, 17, '#ff8a7e', 'left', 800, MONO); wrapTxt(T(k), 254, 176, 452, 15, '#d6dee8');
  [T(k + '1'), T(k + '2'), T(k + '3')].forEach((b, i) => { const y = 214 + i * 64, on = G.modal.sel === i; ctx.fillStyle = on ? '#1f2c3a' : '#141c27'; ctx.fillRect(254, y, 452, 54); ctx.strokeStyle = on ? '#ffd23f' : '#3d4a58'; ctx.lineWidth = 2; ctx.strokeRect(255, y + 1, 450, 52); txt(kbz(on ? '✕' : i ? '○□'[i - 1] : ' ') + ' ' + b[0].replace(/^\S+ /, ''), 270, y + 18, 18, '#f4f7fa', 'left', 800); txt(easy() ? b[1].replace(/ · [\d,]+ \$/, ' · gratis') : b[1], 270, y + 39, 14, '#9aa6c8'); });
}
function pausePanel() {
  ctx.fillStyle = 'rgba(6,10,20,0.6)'; ctx.fillRect(0, 0, VW, VH);
  if (G.pause.nerds) return nerdsPanel();
  panel(270, 40, 420, 400, 0.96); txt(T('pause'), 294, 68, 16, '#ffd23f', 'left', 800, MONO);
  const rl = [T('rOff'), T('rSoft'), T('rStrong')][Save.d.rumble]; drawBets(270, 446, 420);
  [T('resume'), T('howHow'), T('nerds'), T('rumble') + ' : ' + rl, camLabel(), modeLabel(), dashLabel(), doorsLabel(), T('trT') + ' · ' + trN() + '/99', T('quit') + (!cr() || !cr().hist.length ? '' : canRedo() ? ' · 1 fois par hiver' : ' · déjà fait cet hiver'), G.coach ? T('toMenu') : 'Sauver pis quitter'].forEach((s, i) => { const on = G.pause.sel === i; txt((on ? '▶ ' : '  ') + s + (G.pause.sure === i ? ' · ' + (i === 9 ? '' : 'nuit perdue, ') + 'sûr ?' : ''), 294, 102 + i * 32, 18.5, i === 9 && !canRedo() ? '#5d6b7c' : on ? '#ffd23f' : '#f4f7fa', 'left', 800); });
}
function nerdRows() {
  const s = G.st, P = Truck;
  return [[T('rMoved'), num(s.moved, 1) + ' m³'], [T('rSnow'), num(G.fell, 1) + ' cm'], [T('rKm'), num(s.km, 2) + ' km'], [T('rBlade'), num(s.bladeKm, 2) + ' km'],
    [T('rCast'), num(s.castMax, 1) + ' m'], [T('rMaxLoad'), num(s.maxLoad, 2) + ' m³'], [T('rAngle'), num(s.angT ? s.angSum / s.angT * 180 / Math.PI : 0, 0) + '°'], [T('rTop'), num(s.top, 0) + ' km/h'],
    [T('rLitres'), num(s.litres, 1) + ' L · ' + num(s.litres / 4.546, 1) + ' gal'], [T('rHitsLv'), s.hitsBy[1] + ' · ' + s.hitsBy[2] + ' · ' + s.hitsBy[3]], [T('rWorst'), num(s.worst, 0) + ' km/h'], [T('rSlip'), num(s.slipMax || 0, 0) + '°'], [T('rTruck'), num(truckCond() * 100, 0) + ' %'],
    [T('rTemp'), Math.round(82 + (P.cooked ? 1 : P.heat) * 40) + ' °C'], [T('rCompl'), String(s.compl)], [T('rHose'), P.hose === 1 ? 'OK' : P.hose > 0 ? 'patch' : '✗']];
}
function nerdsPanel() {
  if (G.pause.page === 1) { carnetPanel(110, 50, 740, 440); txt(T('page') + '   ' + T('back'), 826, 474, 14, '#9aa6c8', 'right'); return; }
  panel(260, 50, 440, 450, 0.96); txt('STATS FOR NERDS', 284, 76, 15, '#ffd23f', 'left', 800, MONO); nerdRows().forEach(([a, b], i) => { txt(a, 284, 106 + i * 23, 16, '#9aa6c8'); txt(b, 676, 106 + i * 23, 16, '#f4f7fa', 'right', 800, MONO); }); txt(T('page') + '   ' + T('back'), 676, 482, 14, '#9aa6c8', 'right'); }
function titleScreen() {
  drawScene(false); const g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, 'rgba(6,10,24,0.82)'); g.addColorStop(0.55, 'rgba(6,10,24,0.35)'); g.addColorStop(1, 'rgba(6,10,24,0.85)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  // the title, snow on its shoulders
  ctx.textBaseline = 'alphabetic'; for (const [s, y, f, cl] of [['LA GRANDE', 66, 44, 0], ['EMBORDÉE', 168, 112, 112]]) { ctx.font = `900 ${f}px ${UIF}`; const k = f / 112, W = (c, dx, dy) => { ctx.fillStyle = c; ctx.fillText(s, 48 + dx * k, y + dy * k); };
    W('#1a0d08', 8, 8); W('#f4f8ff', 0, -7); W('#c8d6f0', 0, -5); W('#ff8a2a', 0, 0); if (cl) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW, cl); ctx.clip(); W('#ffb060', 0, 0); ctx.restore(); } }
  txt(T('sub'), 52, 196, 20, '#ffd23f', 'left', 700);
  TITLE_ITEMS.forEach((it, i) => { const on = G.sel === i && !G.opt, s = it === 'start' ? T('start') : it === 'ach' ? T('trT') + ' · ' + trN() + '/99' : 'LES SWITCHES · options', y = TITLE_Y[i];
    if (on) { ctx.fillStyle = '#ff8a2a'; ctx.fillRect(52, y - 14, 480, 28); } else if (G.opt && G.sel === i) { ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = 2; ctx.strokeRect(53, y - 13, 478, 26); } txt((on ? '▶ ' : '   ') + s, 64, y, i ? 18 : 22, on ? '#1a0d08' : '#f4f7fa', 'left', 800, MONO); });
  if (G.opt) switchPanel();
  const [ps, pc] = padStatus(); txt(ps, 52, VH - 54, 15, pc, 'left', 800, MONO);
  if (!Audio.ac || Audio.ac.state !== 'running') txt(T('snd'), VW - 24, VH - 54, 14, '#ffd27a', 'right', 700, MONO);
  txt('LES PRODUCTIONS MAISON PERRON · ' + T('v01'), 52, VH - 28, 13, '#9aa6c8', 'left', 700, MONO);
}
// the options, as the switch panel bolted under a plow truck's dash: one rocker per option, a lamp when it's on
function switchPanel() {
  const X = 548, Y = 212, W = 380, RH = 33, R = TITLE_OPTS, H = 58 + R.length * RH + 30, t = G.t;
  ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(X + 6, Y + 8, W, H); ctx.fillStyle = '#2a2f38'; ctx.fillRect(X, Y, W, H); ctx.fillStyle = '#3a414c'; ctx.fillRect(X, Y, W, 3); ctx.fillStyle = '#14171c'; ctx.fillRect(X, Y + H - 3, W, 3);
  ctx.save(); ctx.beginPath(); ctx.rect(X, Y + 6, W, 12); ctx.clip(); for (let k = -1; k < W / 16 + 1; k++) { ctx.fillStyle = k % 2 ? '#1a1a1e' : '#ffc82a'; ctx.beginPath(); ctx.moveTo(X + k * 16, Y + 18); ctx.lineTo(X + k * 16 + 12, Y + 6); ctx.lineTo(X + k * 16 + 28, Y + 6); ctx.lineTo(X + k * 16 + 16, Y + 18); ctx.fill(); } ctx.restore();
  for (const [a, b] of [[10, 28], [W - 10, 28], [10, H - 12], [W - 10, H - 12]]) { ctx.fillStyle = '#8a929c'; ctx.beginPath(); ctx.arc(X + a, Y + b, 4, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a414c'; ctx.fillRect(X + a - 3, Y + b - 0.5, 6, 1.5); }
  txt('LE PANNEAU DES SWITCHES', X + 26, Y + 40, 15, '#ffc82a', 'left', 800, MONO);
  const V = { dash: [dashStyle() ? 1 : 0, 'DASH', dashLabel().split(' : ')[1]], rumble: [Save.d.rumble / 2, 'VIBRATIONS', [T('rOff'), T('rSoft'), T('rStrong')][Save.d.rumble]], cam: [dynCam() ? 1 : 0, T('camL'), dynCam() ? T('camDyn') : T('camFix')], doors: [doorsOn() ? 1 : 0, 'ALLEY INDICATOR', doorsOn() ? 'ON' : 'OFF'], mode: [Save.d.easy === true ? 1 : 0, T('modeL'), Save.d.easy === true ? T('modeE') : T('modeN')], mus: [Save.d.nomus ? 0 : 1, 'MUSIQUE', Save.d.nomus ? 'OFF' : 'ON'], lux: [Save.d.nolux ? 0 : 1, 'LUMIÈRE', Save.d.nolux ? 'CLASSIQUE' : 'NEUVE'] };
  R.forEach((k, i) => { const [p, lab, val] = V[k], y = Y + 58 + i * RH, on = G.optSel === i; if (on) { ctx.fillStyle = '#ff8a2a'; ctx.fillRect(X + 8, y - 4, W - 16, RH - 3); }
    // the rocker: a housing, the paddle leaning left or right, a lamp
    ctx.fillStyle = '#0c0e12'; ctx.fillRect(X + 20, y, 44, 22); ctx.fillStyle = '#4a525e'; ctx.fillRect(X + 22 + p * 20, y + 2, 20, 18); ctx.fillStyle = '#6a7482'; ctx.fillRect(X + 22 + p * 20, y + 2, 20, 4); ctx.fillStyle = p > 0 ? (p < 1 ? '#ffc82a' : '#6cf08a') : '#3a1a16'; ctx.beginPath(); ctx.arc(X + 76, y + 11, 5, 0, TAU); ctx.fill(); if (p > 0) { ctx.fillStyle = p < 1 ? 'rgba(255,200,42,.25)' : 'rgba(108,240,138,.25)'; ctx.beginPath(); ctx.arc(X + 76, y + 11, 9 + Math.sin(t * 4 + i), 0, TAU); ctx.fill(); }
    txtFit(String(lab).toUpperCase(), X + 94, y + 12, 14, on ? '#1a0d08' : '#f4f7fa', 150, 800, MONO); txtFit(String(val).toUpperCase(), X + W - 22 - 110, y + 12, 13, on ? '#1a0d08' : '#ffc82a', 110, 800, MONO); });
  txt(kbz('◄ ► changer · ○ fermer'), X + W - 20, Y + H - 14, 13, '#aeb8c6', 'right', 700);
}
// ── the three save slots ──
function openSlots() { G.state = 'slots'; G.slotSel = Save.d.cur || 0; G.wipe = -1; G.nights = [0, 1, 2].map((i) => Night.peek(i)); slotMaps(); }
function slotMaps() { const cur = [World.seed, World.extra]; G.maps = Save.d.slots.map((s) => { if (!s) return null; layoutWorld(s.seed, s.extra); return shapeOf(); }); loadStreet(...cur); }
function slotsInput(inp) {
  if (inp.e.left || inp.e.up) { G.slotSel = (G.slotSel + 2) % 3; G.wipe = -1; Audio.blip(); } if (inp.e.right || inp.e.down) { G.slotSel = (G.slotSel + 1) % 3; G.wipe = -1; Audio.blip(); }
  const k = G.slotSel, s = Save.d.slots[k];
  if (inp.e.o) { if (G.wipe >= 0) G.wipe = -1; else G.state = 'title'; Audio.blip(); return; }
  if (inp.e.tri) { Audio.wake(); DBG.enter(); return; }
  if (inp.e.sq && s) { G.wipe = G.wipe === k ? -1 : k; Audio.blip(); return; }
  if (inp.e.x) {
    Audio.blip(); Save.d.cur = k;
    if (!s || G.wipe === k) { G.dep = 0; G.state = 'depart'; return; }
    if (s.car && s.car.fin) { G.wipe = -1; loadStreet(s.seed, s.extra); showFin(); return; }
    playSlot(k);
  }
}
function newSlot(k) { const s = Save.d.slots[k]; let sd = newSeed(); while (s && sd === s.seed) sd = newSeed(); Save.d.slots[k] = { seed: sd, nights: 0, best: null, coachDone: false }; Night.drop(k); playSlot(k); }
function playSlot(k) {
  {
    const S = Save.d.slots[k]; Save.d.wiped = 0; if (!S.car) newCareer(S); fixCar(S.car); H.actN = 0; G.wipe = -1; Save.store(); resetNight(S.seed); if (Night.load()) { G.state = 'play'; Audio.musicOn = false; G.pause = { sel: 0, nerds: false }; toast('La nuit continue. ' + clock(G.min), 4); } else if (S.car.k >= STORMS_N) G.state = 'winter'; else if (S.car.hist.length) openHub(); else G.state = 'intro';
  }
}
function slotsScreen() {
  drawScene(false); ctx.fillStyle = 'rgba(6,10,24,0.82)'; ctx.fillRect(0, 0, VW, VH); txt(T('slotT'), 40, 48, 22, '#ffd23f', 'left', 800, MONO); if (Save.d.wiped) txt('Les vieilles parties roulaient pus avec les nouveaux trucks. Les trophées, eux, sont restés.', 920, 48, 13.5, '#ffb84a', 'right', 700);
  for (let i = 0; i < 3; i++) {
    const s = Save.d.slots[i], m = G.maps[i], x = 40 + i * 300, y = 90, w = 280, h = 330, on = G.slotSel === i; panel(x, y, w, h, 0.95); if (on) { ctx.strokeStyle = '#ff8a2a'; ctx.lineWidth = 4; ctx.strokeRect(x - 3, y - 3, w + 6, h + 6); }
    txt('GAME ' + (i + 1) + (s && s.car && s.car.fin ? ' · FIN' : s && s.car && s.car.y > 1965 ? ' · ' + s.car.y : ''), x + 18, y + 28, 15, on ? '#ff8a2a' : '#9aa6c8', 'left', 800, MONO);
    if (!s || !m) { txt(T('slotNew'), x + w / 2, y + 160, 22, on ? '#ffd23f' : '#d6dee8', 'center', 800); txt(T('slotNew2'), x + w / 2, y + 190, 14, '#9aa6c8', 'center'); continue; }
    txt(m.name, x + 18, y + 60, 22, '#f4f7fa', 'left', 800); ctx.fillStyle = '#1c2530'; ctx.fillRect(x + 14, y + 84, w - 28, 96); streetMap(m, x + 14, y + 84, w - 28, 96);
    if (G.wipe === i) { wrapTxt(T('slotWipe'), x + 18, y + 212, w - 36, 16, '#ff8a7e'); continue; }
    { const n = G.nights && G.nights[i]; if (n) txt('EN COURS · ' + clock(n.G.min), x + w - 18, y + 28, 13, '#ffb84a', 'right', 800, MONO); }
    [[T('slotN'), String(m.n)], [T('slotP'), String(s.nights || 0)], s.car ? ['La jarre', money(s.car.cash)] : [T('slotL'), T('lvls')[Math.min(2, s.wins || 0)]], [T('slotB'), s.best ? money(s.best.net) + ' · ' + s.best.done + '/' + s.best.n : '—']].forEach(([a, b], r) => { txt(a, x + 18, y + 210 + r * 32, 16, '#9aa6c8'); txt(b, x + w - 18, y + 210 + r * 32, 16, '#f4f7fa', 'right', 800, MONO); });
  }
  const s = Save.d.slots[G.slotSel]; txt(G.wipe >= 0 ? T('slotK3') : s ? T('slotK2') : T('slotK1'), 40, VH - 50, 17, '#ffd23f', 'left', 800); txt(kbz('△ Debug'), VW - 60, VH - 50, 15, '#ff9ad6', 'right', 800);
}
function controlsScreen() {
  ctx.fillStyle = '#0b1220'; ctx.fillRect(0, 0, VW, VH); txt(T('ctlT'), 60, 60, 18, '#ffd23f', 'left', 800, MONO);
  // a little DualSense, drawn
  const cx = 250, cy = 290; ctx.fillStyle = '#e8ecf2'; ctx.beginPath(); ctx.ellipse(cx - 110, cy + 40, 70, 90, -0.4, 0, TAU); ctx.ellipse(cx + 110, cy + 40, 70, 90, 0.4, 0, TAU); ctx.fill(); ctx.fillRect(cx - 120, cy - 60, 240, 110);
  ctx.fillStyle = '#20242c'; ctx.fillRect(cx - 54, cy - 56, 108, 50); ctx.fillStyle = '#3a404c'; ctx.beginPath(); ctx.arc(cx - 50, cy + 30, 22, 0, TAU); ctx.arc(cx + 50, cy + 30, 22, 0, TAU); ctx.fill();
  const btn = (x, y, s, c) => { ctx.fillStyle = '#20242c'; ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.fill(); txt(s, x, y + 1, 14, c, 'center', 900); };
  btn(cx + 120, cy - 10, '✕', '#9ab8ff'); btn(cx + 146, cy - 34, '○', '#ff8a8a'); btn(cx + 94, cy - 34, '□', '#ff9ad6'); btn(cx + 120, cy - 58, '△', '#7cf59a');
  ctx.fillStyle = '#20242c'; ctx.fillRect(cx - 132, cy - 44, 12, 34); ctx.fillRect(cx - 143, cy - 33, 34, 12);
  T('c').forEach(([a, b], i) => { txt(a, 470, 120 + i * 40, 18, '#ffd23f', 'left', 800); txt(b, 690, 120 + i * 40, 17, '#f4f7fa'); });
  txt(T('keys'), 60, VH - 60, 14, '#9aa6c8');
  txt(T('back').replace('○', '✕ / ○'), VW - 60, VH - 30, 15, '#9aa6c8', 'right');
}
function introScreen() {
  drawScene(true); ctx.fillStyle = 'rgba(6,10,24,0.72)'; ctx.fillRect(0, 0, VW, VH);
  parchment(170, 90, 620, 340); txt(T('introT'), 200, 128, 22, '#5a2a14', 'left', 900, MONO);
  T('intro').forEach((s, i) => wrapTxt(s, 200, 176 + i * 70, 560, 19, '#2a1a10'));
  txt(T('go'), 760, 404, 19, '#8a3a1a', 'right', 900);
}
function txtFit(s, x, y, size, col, max, weight = 700, font = UIF, al = 'left') { s = pz(s); ctx.font = `${weight} ${size}px ${UIF}`; const w = ctx.measureText(s).width; txt(s, x, y, w > max ? size * max / w : size, col, al, weight); }
function wrapTxt(s, x, y, w, size, col) { s = pz(s); ctx.font = `700 ${size}px ${UIF}`; const words = s.replace(/« /g, '«\u00a0').replace(/ ([»!?:;])/g, '\u00a0$1').split(' '); let line = '', yy = y; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (ctx.measureText(t).width > w && line) { txt(line, x, yy, size, col); line = wd; yy += size + 6; } else line = t; } if (line) txt(line, x, yy, size, col); return yy; }
function parchment(x, y, w, h) { sheet(x, y, w, h);
}
function zoomStep(dt) {   // slow: up close, 1.6×; cruising past 30 km/h: the whole street
  const kmh = Math.abs(Truck.v) * 3.6, tgt = dynCam() ? lerp(1.6, 1, clamp((kmh - 3) / 27, 0, 1)) : 1;
  G.zoom = lerp(G.zoom || 1, tgt, clamp(dt * (tgt < (G.zoom || 1) ? 1.6 : 0.7), 0, 1));
}
// where the truck and its blade are on screen, so a panel over it can step aside
function hudTruckBox() {
  const P = Truck, z = G.zt ? G.zt.z : 1, cx = G.zt ? G.zt.cx : VW / 2, cy = G.zt ? G.zt.cy : VH / 2; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [wx, wy] of truckPts(P.x, P.y, P.th, P.ang)) { const sx = (wx - G.camX - cx) * z + VW / 2, sy = (wy - cy) * z + VH / 2; x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx); y1 = Math.max(y1, sy); }
  G.tbox = [x0 - 28, y0 - 28, x1 + 28, y1 + 28];
}
function fadeFor(key, x, y, w, h) {
  const b = G.tbox, over = b && b[0] < x + w && b[2] > x && b[1] < y + h && b[3] > y, A = G.hudA || (G.hudA = {});
  A[key] = lerp(A[key] == null ? 1 : A[key], over ? 0.15 : 1, over ? 0.25 : 0.12); ctx.globalAlpha = A[key];
}
function zoomOn() {   // scale the scene around the truck: no extra copy, the canvas clips what falls outside
  const z = G.zoom || 1; G.zt = null; if (z < 1.005) return false; const P = Truck, sw = VW / z, sh = VH / z;
  const cx = clamp(P.x - G.camX + (G.lead || 0) * 0.5, sw / 2, VW - sw / 2), cy = clamp(P.y, sh / 2, VH - sh / 2);
  ctx.setTransform(z, 0, 0, z, VW / 2 - cx * z, VH / 2 - cy * z); ctx.imageSmoothingEnabled = true; G.zt = { z, cx, cy }; return true;
}
function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  if (G.state === 'title') titleScreen();
  else if (G.state === 'controls') controlsScreen();
  else if (G.state === 'slots') slotsScreen();
  else if (G.state === 'intro') introScreen();
  else if (G.state === 'howto') howtoScreen();
  else if (G.state === 'trophies') trophiesScreen();
  else if (G.state === 'hub') hubScreen();
  else if (G.state === 'winter') { winterScreen(); if (Tps.menu) skipMenu(); else if (Fin.menu) finMenu(); else if (canStay() && cr().y < LASTY && skipRows().length) tape(kbz('△ Laisser passer des hivers'), 160, VH - 60, 14); }
  else if (G.state === 'heir') heirScreen();
  else if (G.state === 'temps') tempsScreen();
  else if (G.state === 'parade') paradeScreen();
  else if (G.state === 'fin') finScreen();
  else if (G.state === 'depart') depScreen();
  else if (G.state === 'ete') summerScreen();
  else if (G.state === 'desk') deskScreen();
  else if (G.state === 'corep') corepScreen();
  else if (G.state === 'tonte') mowScreen();
  else if (G.state === 'convoi') convScreen();
  else if (G.state === 'play') { zoomOn(); drawScene(true); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; hud(); }
  else if (G.state === 'dawn') dawnScreen();
  else if (G.state === 'report') pageScreen();
  trBanner(); DBG.draw();
  if (G.err) txt('ERR ' + G.err, 10, VH - 10, 12, '#ff6a5a', 'left', 700, MONO);
}

// ── boot ───────────────────────────────────────────────────────────────
function fit() { const s = Math.max(0.3, Math.min(innerWidth / VW, innerHeight / VH)), k = s; cv.style.width = VW * k + 'px'; cv.style.height = VH * k + 'px'; }
addEventListener('resize', fit);
function boot() {
  fit(); paintTruck(); CITYC = citySprite(); MILKC = milkSprite(); CHENC = chenSprite();
  loadStreet(slot() ? slot().seed : newSeed(), slot() ? slot().extra : []); initSnow(6); resetJobs(); G.st = newStats(); dmgReset();
  Object.assign(Truck, { x: 600, y: LANE_S + yo(600), th: 0 });
  let last = performance.now();
  const loop = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; try { update(dt); render(); } catch (e) { console.error(e); G.err = String(e); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  cv.addEventListener('pointerdown', () => { Audio.wake(); window.focus(); });
}
window.__G = G; window.__T = Truck; window.World = World; window.__reset = resetNight; window.__D = Dmg; window.__impact = impact;
boot();

// ── the coach: walks you through your first driveway, then gets out of the way ──
function coachInside(c) { const g = c.gap, P = Truck; return P.x > g.x - 4 && P.x < g.x + g.w + 4 && (g.side === 'n' ? P.y < Y.face + 6 + yo(P.x) : P.y > Y.bot - 6 + yo(P.x)); }
function coachStep(dt) {
  const C = G.coach; if (!C) return; const c = World.clients[C.k], P = Truck; C.t += dt;
  if (C.stage < 4 && (P.hose === 0 || G.min > 90)) { G.coach = null; return; }   // it lets go: the street has work for you. The lesson comes back tomorrow
  if (c.state === 'done' && C.stage < 4) { C.stage = 4; C.t = 0; Audio.ding(); }
  else if (C.stage < 4) {
    const inside = coachInside(c), g = c.gap, inRoad = g.side === 'n' ? P.y > Y.r1 + 52 + yo(P.x) : P.y < Y.r2 - 52 + yo(P.x);   // the blade has to be past the curb, not only the truck
    if (inside && !P.down) C.stage = 1;
    else if (inside && P.down) C.stage = 2;
    else if (P.down && C.stage >= 2) C.stage = inRoad ? 3 : 2;
    else if (!P.down && C.stage !== 3) C.stage = 0;
    else if (!P.down && C.stage === 3 && C.t > 0 && !inside) { C.lift = (C.lift || 0) + dt; if (C.lift > 4) { C.stage = 0; C.lift = 0; } }
  }
  if (C.stage === 4 && C.t > 6) { G.coach = null; if (slot()) slot().coachDone = true; Save.store(); }
}
function coachDraw() {
  const C = G.coach, c = World.clients[C.k], lines = T(Input.last === 'pad' ? 'coach' : 'coachK'), s = lines[C.stage].replace('{n}', c.name);
  // it sits between the two halves of the dash, on two lines when one won't fit
  ctx.font = '800 18px ' + UIF; let L = [s]; if (ctx.measureText(s).width > 430) { const ws = s.split(' '); let best = 1e9; for (let i = 1; i < ws.length; i++) { const a = ws.slice(0, i).join(' '), b = ws.slice(i).join(' '), m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width); if (m < best) { best = m; L = [a, b]; } } }
  const w = Math.max(...L.map((q) => ctx.measureText(q).width)) + 56, h = L.length > 1 ? 60 : 42, x = 570 - w / 2, y = VH - 16 - h;
  panel(x, y, w, h, 0.94); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i <= C.stage ? '#ffd23f' : '#3d4a58'; ctx.fillRect(x + 14, y + h / 2 - 14 + i * 6, 8, 4); }
  L.forEach((q, i) => txt(q, x + 34, y + h / 2 + (i - (L.length - 1) / 2) * 23, 18, '#f4f7fa', 'left', 800));
}
function coachArrow(cam) {
  const c = World.clients[G.coach.k], g = c.gap, cx = g.x + g.w / 2 - cam, bob = Math.sin(G.t * 6) * 5;
  const north = g.side === 'n', o = yo(g.x + 28), ty = o + (north ? Y.face - 40 + bob : Y.bot + 40 - bob);
  if (cx < -40 || cx > VW + 40) return;   // off screen: edgeTags() points the way
  ctx.strokeStyle = 'rgba(255,210,63,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.strokeRect(g.x - cam + 2, o + (north ? 32 : Y.bot + 2), g.w - 4, north ? Y.r1 - 34 : WH - 26 - Y.bot + (Y.bot - Y.p2)); ctx.setLineDash([]);
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); if (north) { ctx.moveTo(cx, ty + 14); ctx.lineTo(cx - 12, ty - 4); ctx.lineTo(cx + 12, ty - 4); } else { ctx.moveTo(cx, ty - 14); ctx.lineTo(cx - 12, ty + 4); ctx.lineTo(cx + 12, ty + 4); } ctx.fill();
}
// ── the how-to card: four little looping scenes ──
function miniTruck(x, y, th, down, ang, k = 0.62, load = 0) {
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.translate(x, y); ctx.rotate(th); ctx.scale(k, k);
  ctx.save(); ctx.translate(TRK.L / 2 + 9, 0); ctx.rotate(ang);
  if (load > 0.02) { ctx.fillStyle = '#eef2fa'; ctx.beginPath(); ctx.ellipse(6 + load * 6, 0, 4 + load * 10, 17, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = down ? '#e2a61e' : '#9a8a5a'; ctx.fillRect(-2 + (down ? 0 : 2), -BH, 5, BH * 2); ctx.restore();
  ctx.drawImage(TRUCK3, -TRK.L / 2, -(TRK.W + 6) / 2, TRK.L, TRK.W + 6); ctx.restore(); ctx.imageSmoothingEnabled = false;
}
function miniScene(x0, y0, w, h, step, t) {
  // a driveway between two houses at the top, the street at the bottom
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
  ctx.fillStyle = '#dfe7f4'; ctx.fillRect(x0, y0, w, h);
  const gx = x0 + w / 2 - 22, gw = 44, top = y0 + 8, face = y0 + 78, road = y0 + 112;
  ctx.fillStyle = '#8a4a3a'; ctx.fillRect(x0, y0, gx - x0, face - y0); ctx.fillRect(gx + gw, y0, x0 + w - gx - gw, face - y0);
  ctx.fillStyle = '#ffd98a'; for (const wx of [x0 + 10, x0 + 40, gx + gw + 14, gx + gw + 44]) ctx.fillRect(wx, y0 + 30, 12, 14);
  ctx.fillStyle = '#7a6250'; ctx.fillRect(gx, top - 8, gw, 14);
  ctx.fillStyle = '#5a5e68'; ctx.fillRect(x0, road, w, h - (road - y0));
  ctx.fillStyle = '#b8c0d0'; ctx.fillRect(x0 + 4, face + 6, 40, 16); ctx.fillRect(x0 + w - 44, face + 6, 40, 16);   // parked cars under snow
  // how much of the driveway is clear in this step
  const cyc = (t % 3.2) / 3.2, ease = (u) => u * u * (3 - 2 * u);
  let tx = gx + gw / 2, ty, th = -Math.PI / 2, down = false, ang = 0, load = 0, clearTo = null, pile = null, house = '#8a96ad';
  if (step === 0) { ty = lerp(road + 40, top + 40, ease(clamp(cyc * 1.25, 0, 1))); }
  else if (step === 1) { ty = top + 40; down = cyc > 0.35; }
  else if (step === 2) { const u = ease(clamp(cyc * 1.2, 0, 1)); ty = lerp(top + 40, road + 60, u); down = true; load = u; clearTo = ty - 31; }
  else { const u = ease(clamp(cyc * 1.2, 0, 1)); clearTo = road + 30; tx = lerp(gx + gw / 2 - 30, x0 + w + 40, u); ty = road + 30; th = 0; down = u > 0.05; ang = 0.5;
    pile = { x: lerp(gx + gw / 2 + 14, x0 + w + 80, u), y: road + 30 }; house = cyc > 0.5 ? '#7cf59a' : '#8a96ad'; }
  // snow everywhere except what's been cleared
  ctx.fillStyle = 'rgba(244,247,252,0.95)'; ctx.fillRect(gx, top + 6, gw, road + 20 - top); ctx.fillStyle = 'rgba(244,247,252,0.55)'; ctx.fillRect(x0, road, w, 50);
  if (clearTo != null) { ctx.fillStyle = '#5a5e68'; ctx.fillRect(gx + 2, top + 6, gw - 4, Math.max(0, Math.min(clearTo, road + 30) - top - 6)); }
  if (step === 3) { ctx.fillStyle = 'rgba(244,247,252,0.9)'; ctx.beginPath(); ctx.ellipse(lerp(gx + gw / 2 + 60, x0 + w - 10, 1), road + 48, 70, 6, 0, 0, TAU); ctx.fill(); }
  if (pile) { ctx.fillStyle = '#eef2fa'; ctx.beginPath(); ctx.ellipse(pile.x, pile.y + 2, 12, 10, 0, 0, TAU); ctx.fill(); }
  miniTruck(tx, ty, th, down, ang, 0.62, step === 2 ? load : 0);
  house3(x0 + w - 26, y0 + 6, house);
  if (step === 1 && down) { ctx.fillStyle = '#9ab8ff'; ctx.beginPath(); ctx.arc(tx + 30, ty - 30, 11, 0, TAU); ctx.fill(); txt(Input.last === 'pad' ? '✕' : 'S', tx + 30, ty - 29, 14, '#0c111a', 'center', 900); }
  ctx.restore();
}
function house3(x, y, col) { ctx.fillStyle = col; ctx.fillRect(x, y + 6, 14, 10); ctx.beginPath(); ctx.moveTo(x - 2, y + 7); ctx.lineTo(x + 7, y); ctx.lineTo(x + 16, y + 7); ctx.fill(); }
function howtoScreen() {
  ctx.fillStyle = '#0b1220'; ctx.fillRect(0, 0, VW, VH);
  txt(T('howT'), 40, 44, 20, '#ffd23f', 'left', 800, MONO); txt(T('howGoal'), 40, 74, 17, '#f4f7fa', 'left', 700); txt(T('howPicky'), 40, 96, 14, '#ffb84a');
  const w = 212, h = 230; T(Input.last === 'pad' ? 'how' : 'howK').forEach(([a, b], i) => {
    const x = 32 + i * 228, y = 110; ctx.fillStyle = '#000'; ctx.fillRect(x + 4, y + 4, w, h); miniScene(x, y, w, h, i, G.howT + i * 0.4);
    ctx.strokeStyle = '#f4f7fa'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    txt(String(i + 1), x + 4, y + h + 26, 26, '#ffd23f', 'left', 900, MONO); txt(a, x + 30, y + h + 22, 17, '#f4f7fa', 'left', 800); wrapTxt(b, x + 30, y + h + 46, w - 34, 15, '#9aa6c8');
  });
  txt(T(Input.last === 'pad' ? 'howPad' : 'howKeys'), 40, VH - 76, 14, '#9aa6c8'); txt(T(Input.last === 'pad' ? 'howRadP' : 'howRadK'), 40, VH - 54, 14, '#ffb84a'); txt(T('cont'), VW - 40, VH - 30, 19, '#ffd23f', 'right', 800);
}
