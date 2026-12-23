// ── A NIGHT YOU CAN PUT DOWN ──────────────────────────────────────────────────────────────
// Fifteen minutes is long when supper's ready. The night is kept while you play (every 20 s, when you pause, when the page
// goes away, right after a bill) under its own key, one per game. Coming back rebuilds the street from its seed, then puts
// the snow, the truck, the clients and the city's machines back where they were. The passers-by and the traffic start afresh.
const packCrew = (a) => ({ id: GUYS.indexOf(a.g), ...Object.fromEntries(['at', 'why', 'doors', 'dmg', 'wage', 'wageN', 'sub', 'told', 'call', 'sid', 't0'].map((k) => [k, a[k]])), dead: a.st === 'dead', in: a.st !== 'off' && a.st !== 'dead' });
const nKey = (i = Save.d.cur) => 'bordee.nuit.' + i, b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }, ub64 = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); return u; };
// Snow lies in long even stretches: say "this much, that many times". A street is a million squares; this makes it a tenth of the size.
const q8 = (d) => { const q = Math.min(255, Math.round(d * 5)); return q > 20 && q < 254 ? (q + (d * 5 > q ? 1 : 0)) & 254 : q; };
const pack = (n, at) => { const o = new Uint8Array(n * 2 + 8); let k = 0, i = 0; while (i < n) { const v = at(i); let r = 1; while (i + r < n && r < 16383 && at(i + r) === v) r++; o[k++] = v; if (r < 128) o[k++] = r; else { o[k++] = 128 | (r >> 7); o[k++] = r & 127; } i += r; } return b64(o.subarray(0, k)); };
const unpack = (s, n) => { const u = ub64(s), o = new Uint8Array(n); let k = 0, i = 0; while (k < u.length) { const v = u[k++]; let r = u[k++]; if (r & 128) r = (r & 127) << 7 | u[k++]; if (i + r > n) return null; o.fill(v, i, i + r); i += r; } return i === n ? o : null; };
const Night = { t: 0, due: false,
  peek(i) { try { const s = localStorage.getItem(nKey(i)); if (!s) return null; const n = JSON.parse(s), S = Save.d.slots[i]; return S && S.car && n.v === 2 && n.seed === S.seed && n.y === S.car.y && n.k === S.car.k && n.hn === S.car.hist.length ? n : null; } catch (e) { return null; } },
  drop(i) { try { localStorage.removeItem(nKey(i)); } catch (e) { /* private mode */ } this.t = 0; },
  save() {
    const c = cr(), S = Snow, P = Truck; if (G.state !== 'play' || !c || G.conv || G.sprint || G.coach || G.skip > 0 || (G.modal && G.modal.kind === 'call') || G.min > END_MIN - 1) return false; this.t = 0; this.due = false;
    let lD = 0, lT = 0; const DD = pack(S.D.length, (i) => S.M[i] ? lD : (lD = q8(S.D[i]))), DR = pack(S.D.length, (i) => S.M[i] ? lT : (lT = Math.round(S.DIRT[i]) & 255));   // 2 mm steps, 4 mm once it's deep, 51 cm at most
    const pickK = (o, K) => Object.fromEntries(K.map((k) => [k, o[k]]));
    const n = { v: 2, seed: slot().seed, y: c.y, k: c.k, hn: c.hist.length, D: DD, DT: DR,
      G: pickK(G, ['min', 'fell', 'cash', 'rep', 'ev', 'st', 'broke', 'gar0', 'easyN', 'jobT', 'bigT', 'sideDoors', 'stuckT', 'camX', 'fast', 'tipN']), M: G.modal ? { kind: G.modal.kind } : null,
      T: pickK(P, ['x', 'y', 'th', 'ang', 'down', 'bl', 'load', 'fuel', 'hose', 'dmg', 'heat', 'cooked', 'stress', 'odo', 'bladeOdo', 'dents', 'drive']),
      C: World.clients.map((q) => [q.gap.x, pickK(q, ['state', 'everDone', 'passes', 'pickN', 'fellAt', 'city', 'hi', 'm', 'skipT', 'picky', 'told', 'esc', 'escF', 'sig', 'sigT'])]),
      cars: World.cars.map((q) => [q.x < 0 ? 1 : 0, +(q.fall || 0).toFixed(2), +(q.thrown || 0).toFixed(2), +(q.mine || 0).toFixed(2), q.compl ? 1 : 0, q.dmg || 0]), cans: World.cans.map((q) => q.fly ? 1 : 0).join(''), hyd: World.hydrants.map((h) => h.sheared ? 1 : 0).join(''), poles: World.poles.map((p) => p.down ? 1 : 0).join(''),
      A: G.agents.filter((a) => (a.kind === 'plow' || a.kind === 'chen') && !a.done).map((a) => pickK(a, ['kind', 'x', 'y', 'dir', 'w', 'h', 'vmax', 'ang', 'half', 'solid'])),
      R: { bets: Rw.bets, n: Rw.n, grades: Rw.grades, best: Rw.best, flashN: Rw.flashN, extra: Rw.extra }, N: pickK(Tr.night, ['ends', 'km', 'm3', 'horn', 'hits']), L: { party: L.party && L.party.over ? 1 : 0, drunk: L.wreck || !L.drunkAt || G.min > L.drunkAt ? 1 : 0 },
      crew: G.crew ? packCrew(G.crew) : null, crew2: G.crew2 ? packCrew(G.crew2) : null, crew3: G.crew3 ? packCrew(G.crew3) : null, a3: G.crew3 ? World.clients.filter((q) => cr().asg[q.gap.x] === 3).map((q) => q.gap.x) : null };
    try { localStorage.setItem(nKey(), JSON.stringify(n)); return true; } catch (e) { return false; }
  },
  load() {   // after resetNight: the street is there, the night isn't
    const n = this.peek(Save.d.cur); if (!n) return false; const S = Snow, P = Truck, D = unpack(n.D, S.D.length), DT = unpack(n.DT, S.D.length); if (!D || !DT || n.cars.length !== World.cars.length) return false;
    n.cars.forEach((q, i) => { const c = World.cars[i]; if (q[0]) unpark(c); else { c.fall = q[1]; c.thrown = q[2]; c.mine = q[3]; } c.compl = !!q[4]; c.dmg = q[5]; });
    for (let i = 0; i < D.length; i++) if (!S.M[i]) { S.D[i] = D[i] / 5; S.DIRT[i] = DT[i]; }
    const rep = n.G.rep; Object.assign(G, n.G, { toasts: [], modal: null, pause: null, coach: null, hint: 6, skip: 0, skipWhy: '' }); G.st = Object.assign(newStats(), n.G.st); Object.assign(P, n.T, { v: 0, steer: 0, slip: 0, vh: null, prev: null, rev: false, dents: n.T.dents || [] });
    for (const [x, q] of n.C) { const c = World.clients.find((k) => k.gap.x === x); if (c) { Object.assign(c, q); c.picky = !!q.picky; } } for (const c of World.clients) if (!n.C.some((q) => q[0] === c.gap.x)) c.state = 'todo';
    [...n.cans].forEach((v, i) => { if (v === '1' && World.cans[i]) World.cans[i].fly = []; }); [...n.hyd].forEach((v, i) => { const h = World.hydrants[i]; if (v === '1' && h) { h.sheared = true; h.dmg = 3; Dmg.ices.push({ x: h.x, y: h.y, r: 52, max: 52, src: h }); } }); [...n.poles].forEach((v, i) => { const p = World.poles[i]; if (v === '1' && p) { p.dmg = 3; snapPole(p); } }); Dmg.arcs = []; G.toasts = []; G.rep = rep;
    for (const a of n.A) G.agents.push(Object.assign({ v: 1, honk: 0 }, a)); Object.assign(Rw, n.R, { card: 0, chain: 0, chainT: 0, pend: [] }); Object.assign(Tr.night, n.N); if (n.L.party) L.party = null; if (n.L.drunk) L.drunkAt = 0;
    if (n.crew3) G.crew3 = newSub(n.crew3.sid); for (const [k, q] of [['crew', n.crew], ['crew2', n.crew2], ['crew3', n.crew3]]) if (q && G[k]) { const a = G[k]; if (GUYS[q.id]) a.g = GUYS[q.id]; Object.assign(a, { at: q.in ? G.min + 1 : q.at, why: q.why, doors: q.doors, dmg: q.dmg, wage: q.wage, wageN: q.wageN, sub: q.sub, told: q.told, call: q.call, home: q.in, t0: q.t0 }); if (q.dead) a.st = 'dead'; } else if (!q) G[k] = null; if (n.a3) for (const x of n.a3) cr().asg[x] = 3;
    if (n.M) G.modal = { kind: n.M.kind, sel: 0 }; clientsCheckQuiet(); this.t = 0; Object.assign(Pace, { log: [], last: G.t, asked: G.t }); return true;
  },
  step(dt) { this.t += dt; if (this.t > 20 || (this.due && this.t > 0.6)) this.save(); },
};
// the gauges, without paying anybody again
function clientsCheckQuiet() { for (const c of World.clients) { c.m = snowGauge(c); } }
const sleepNight = () => { if (typeof G !== 'undefined' && G.state === 'play') Night.save(); };
addEventListener('pagehide', sleepNight); document.addEventListener('visibilitychange', () => { if (document.hidden) sleepNight(); });
