// ── DEBUG ──────────────────────────────────────────────────────────────
// △ on the "Choisis ta game" screen. A fourth game that lives apart: its own save ('bordee.debug'), nothing it does reaches
// the three real ones, their trophies or their records. In there, L3 (or the Create button, or G) opens this panel anywhere.
const DBG = { on: false, open: false, tab: 0, cur: 0, sm: 0, god: false, info: true, card: 0, msg: '', tr: 0, real: '',
  enter() { Save.store(); this.real = JSON.stringify(Save.d); this.on = true; this.open = true; this.tab = 0; this.cur = 0; let s = null; try { s = JSON.parse(localStorage.getItem('bordee.debug') || 'null'); } catch (e) { /* none */ } Save.d.slots[3] = s; Save.d.cur = 3; Save.d.tr = { ...(Save.d.tr || {}) }; Save.d.cnt = {}; this.has = !!(s && s.car); if (!this.has) { this.start({}); this.open = true; } else { fixCar(s.car); resetNight(s.seed); openHub(); this.open = true; } },
  off() { if (!this.on) return; this.on = false; this.open = false; G.dbg = 1; this.god = false; for (const k in Save.d) delete Save.d[k]; Object.assign(Save.d, JSON.parse(this.real)); Save.load(); loadStreet(slot() ? slot().seed : newSeed(), slot() ? slot().extra : []); },
  store() { try { localStorage.setItem('bordee.debug', JSON.stringify(Save.d.slots[3])); } catch (e) { /* full */ } },
  // build a career at a given point: o = { seed, y, k, cash, act, up, crew, night, … }
  start(o) {
    H.actN = 0; H.gt = 0; H.sw = null; H.txt = null;
    const sl = o.slot == null ? 3 : o.slot, s = { seed: o.seed || newSeed(), nights: 0, best: null, coachDone: !o.tuto, extra: [] }; Night.drop(sl); Save.d.slots[sl] = s; Save.d.cur = sl; const c = newCareer(s); fixCar(c); c.y = o.y || 1965; c.wn = c.y - 1965; planWinter(c, s.seed); c.k = o.k || 0; if (o.leg) { const i = c.plan.findIndex((p) => p.leg); if (i >= 0) c.k = i; } c.cash = o.cash == null ? C0.cash : o.cash; c.rep = o.rep || 3; for (const u of o.up || []) c.up[u] = true; loadStreet(s.seed, []);
    for (let y = Math.max(1965, c.y - 1); y <= c.y; y++) for (let k = 0; k < (y < c.y ? STORMS_N : c.k); k++) c.hist.push({ y, k, d: (c.plan[k] || {}).d || k * 9, cm: 14, done: 5, n: World.clients.length, net: 40, cash: 40 * k, moved: 60, passes: 12, side: 1, hits: 1, L: 40, km: 1.4, top: 30 }); s.nights = c.hist.length;
    if (o.doors) { const F = freeGaps(); while (World.clients.length < o.doors && F.length) { s.extra.push(F.splice(Math.random() * F.length | 0, 1)[0].x); loadStreet(s.seed, s.extra); } }
    if (o.forf) World.clients.slice(0, o.forf).forEach((q) => { c.forf[q.gap.x] = 72; c.grn = c.grn || {}; c.grn[q.gap.x] = { n: c.k, g: c.k }; });
    for (const [k, g] of o.tks || (o.act >= 2 ? [['tivert', { blade: 'ailes', tire: 'recape', hyd: 'pompe' }]] : [])) { const t = newTruck(k); t.g = { ...g }; if (k === 'rouge') c.tks[0].g = { ...g }; else { c.tks.push(t); c.drv = c.tks.length - 1; } } for (const g of o.shed || []) c.shed.push(g); if (o.act >= 2) { c.act = 2; c.act2y = c.y; c.path = o.path || 'cle'; c.a2n = 8; c.pn = { [c.path]: 8 }; if (c.path === 'pelle') c.help = { xp: 14, n: 4 }; c.asg = {}; rollGuys(c); hubStreet(); fillPrem(); if (o.crew != null) { hire(o.crew); H.msg = null; } if (o.crew2 != null) { c.tks.push(newTruck('pick', 0.1, { n: 'Le Bleu', col: [58, 96, 160], paid: 420 })); hire(o.crew2); splitDoors(); H.msg = null; } if (o.own) { c.blow = { dmg: 0.1 }; c.dix = { n: 2, dmg: 0.1 }; } }
    if (o.set) o.set(c, s); c.tr = c.tr || []; for (let i = 1; i <= genOf(c.y); i++) c.tr[i] = c.tr[i] || 'volant'; if (sl === 3) this.store(); else Save.store();
    if (o.end) { G.state = 'winter'; hubStreet(); } else if (o.night) { startNight(); if (o.tuto) G.state = 'intro'; } else { if (c.k && !c.news) morning(c); openHub(); } this.open = false;
  },
  co(y, st, n, t, cities, sl) { this.start({ slot: sl, y, k: 3, cash: 9000, act: 2, doors: 12, crew: y < 1984 ? 4 : y < 2010 ? 7 : 13, crew2: y < 1984 ? 2 : y < 2010 ? 9 : 15, own: 1 }); startAct3(); H.actN = 0; const C = co(); C.st = st; C.staff = { disp: 2, meca: 1, ger: 1 }; C.rep = 3.4; const K = st === 1 ? ['ville', 'lot', 'plaza', 'rue', 'hop'] : ['rue', 'lot', 'rue', 'plaza', 'hop']; while (C.S.length < n) C.S.push(mkContract(K[C.S.length % (C.S.some((q) => q.k === 'hop') ? 4 : 5)], C.S.length % HOODS.length, 1 + C.S.length % 4)); while (C.T.length < t) addTruck(['pickup', 'tandem', 'pickup', 'chargeuse'][C.T.length % 4], Math.random() * 0.4); for (let i = 0; i < (cities || 0); i++) C.cities.push({ i, e: CITIES[i].p, g: 1, t: 8, mg: 'Farah' }); for (let i = 1; i < 9; i++) { C.vals = C.vals || []; C.vals.push([y - 9 + i, 4000 * i, 900 * i, i, i]); } C.led[y] = { rev: 4200, wage: -900, gas: -160, pen: -210 }; C.h = hoursN(); this.open = false; },
  say(s) { this.msg = s; this.msgT = G.t; },
  hub() { return G.state === 'hub'; }, play() { return G.state === 'play'; },
  tabs: [
    ['DÉPART', () => [
      ['Première nuit, avec la leçon', '', () => DBG.start({ night: 1, tuto: 1 })],
      ['Première nuit, sans la leçon', '', () => DBG.start({ night: 1 })],
      ['24 décembre 1965', '', () => DBG.start({ k: 1, cash: 60, night: 1 })],
      ['Nuit 3 : le tip de Conrad', '', () => DBG.start({ k: 2, cash: 95, night: 1 })],
      ['Milieu de l\'hiver 1, dans la cuisine', '', () => DBG.start({ k: 4, cash: 160, forf: 2, up: ['sable'], tks: [['rouge', { light: 'spot', tire: 'recape' }]] })],
      ['Le printemps, fin de l\'hiver 1', '', () => DBG.start({ k: 8, cash: 420, forf: 3, end: 1 })],
      ['La visite de M. Sansregret', '900 $', () => DBG.start({ k: 6, cash: 210, tks: [['rouge', { blade: 'ailes', tire: 'recape', light: 'spot', hyd: 'pompe' }], ['comete', { blade: 'raseuse', tire: 'recape', light: 'jaunes' }]] })],
      ['Une cour pleine, pour jouer au garage', '1 500 $', () => DBG.start({ k: 3, cash: 1500, tks: [['rouge', { blade: 'ailes', tire: 'recape', light: 'spot' }], ['mule', { blade: 'fermiere', hyd: 'pompe' }], ['boeuf', { tire: 'chaines' }]], shed: ['raseuse', 'clous', 'hoses'] })],
      ['Acte II : la pelle (Gaétane)', '', () => DBG.start({ y: 1966, k: 1, cash: 240, act: 2, doors: 9, path: 'pelle' })], ['Acte II : le carnet (sous-traitants)', '', () => DBG.start({ y: 1966, k: 1, cash: 240, act: 2, doors: 14, path: 'carnet', crew: 0, crew2: 2 })],
      ['Acte II, premier driver', '', () => DBG.start({ y: 1966, k: 1, cash: 240, act: 2, doors: 10 })],
      ['Acte II, rue pleine, Lucille, tout le gear', '', () => DBG.start({ y: 1967, k: 3, cash: 700, act: 2, doors: 14, crew: 4, forf: 6, up: GEAR.map((q) => q.k) })],
      ['Acte II, deux chauffeurs, trois trucks', '', () => DBG.start({ y: 1968, k: 2, cash: 900, act: 2, doors: 15, crew: 4, crew2: 2, up: ['pneus', 'ailes'] })],
      ['Le chargement : le convoi', '', () => { DBG.start({ y: 1968, k: 3, cash: 900, act: 2, doors: 12, crew: 4, crew2: 2, own: 1 }); startConvoy(); DBG.open = false; }],
      ['L\'été', '', () => { DBG.start({ y: 1968, k: 7, cash: 400, act: 2, doors: 12, crew: 4 }); cr().k = STORMS_N; startSummer(); DBG.open = false; }],
      ['Le gazon', '', () => { DBG.start({ y: 1968, k: 7, cash: 400, act: 2, doors: 12, crew: 4 }); cr().k = STORMS_N; startSummer(); startMow(); DBG.open = false; }],
      ['Acte III, le bureau, premier jour', '', () => { DBG.start({ y: 1970, k: 2, cash: 4200, act: 2, doors: 12, crew: 4, crew2: 2, up: ['pneus', 'ailes'] }); startAct3(); H.open = 'act'; DBG.open = false; }],
      ['Acte III, dix contrats', '', () => { DBG.co(1978, 1, 10, 9); openBureau(); }],
      ['Le Storm Desk', '', () => { DBG.co(1978, 1, 9, 8); startDesk(); }],
      ['La plateforme, trois villes', '', () => { DBG.co(1996, 2, 12, 12, 3); openBureau(); }],
      ['1990 : Louise prend les clés', '', () => { DBG.co(1989, 1, 8, 9); cr().k = 8; cr().tr = []; for (let y = 1966; y < 1989; y++) for (let k = 0; k < 8; k++) cr().hist.push({ y, k, d: k * 9, cm: 15, done: 9, n: 12, net: 160, cash: 900, moved: 150, passes: 20, side: 1, hits: 1, L: 40, km: 1.4, top: 30 }); nextWinter(); startHeir(); }],
      ['Laisser passer des hivers', '', () => { DBG.co(1973, 0, 6, 5); cr().k = 8; hubStreet(); G.state = 'winter'; Tps.menu = true; Tps.cur = 0; Tps.mt = G.t; }],
      ['La Sicard : la grange, pis le défilé', '', () => { DBG.start({ y: 1968, k: 3, act: 2, crew: 4, doors: 10, cash: 400 }); cr().sic = 5; cr().news = { s: 'sic2', r: null }; cr().q = []; H.open = 'news'; H.nk = 0; }],
      ['L\'ambulance', '', () => { DBG.start({ y: 1970, leg: 1, act: 2, crew: 4, doors: 10, cash: 400, up: ['pneus', 'ailes'], night: 1 }); G.min = 94; fall(9); G.fell += 9; }],
      ['L\'enveloppe brune, 2011', '', () => { DBG.co(2011, 1, 7, 6); cr().k = 2; cr().news = { s: 'env', r: null }; cr().q = []; H.open = 'news'; H.nk = 0; }],
      ['Le dernier printemps, 2040', '', () => { DBG.co(2039, 0, 9, 8); for (let y = 1965; y < 2039; y++) for (let k = 0; k < 8; k++) cr().hist.push({ y, k, d: k * 9, cm: 15, done: 9, n: 12, net: 160, cash: 900, moved: 150, passes: 20, side: 1, hits: 1, L: 40, km: 1.4, top: 30 }); cr().k = 8; hubStreet(); G.state = 'winter'; Fin.menu = true; Fin.cur = 0; Fin.mt = G.t; }],
      ['4 mars 1971 : la tempête du siècle', '', () => DBG.start({ y: 1970, k: 7, cash: 300, leg: 1, night: 1 })],
      ['5 janvier 1998 : le verglas', '', () => DBG.start({ y: 1997, leg: 1, cash: 500, act: 2, doors: 10, crew: 4, up: ['cb', 'lamev', 'cell'], night: 1 })],
      ['Dans le trou', '−120 $', () => DBG.start({ k: 4, cash: -120, set: (c) => { c.deb = 0; } })],
    ]],
    ['LA NUIT', () => [
      ['Avancer', () => DBG.play() ? clock(G.min) : 'pas en camion', () => DBG.jump(G.min + 60), (d) => DBG.jump(G.min + (d > 0 ? 30 : 0))],
      ['Aller au plow de la Ville', '3 h 28', () => DBG.jump(328)], ['Aller à la fin', '6 h 50', () => DBG.jump(530)], ['Finir la nuit drette là', '7 h', () => { if (DBG.need()) { G.modal = null; G.skip = 0; G.min = 539.9; DBG.open = false; } }],
      ['L\'horloge', () => '×' + (G.dbg || 1), null, (d) => { const V = [0, 1, 4, 15, 60], i = clamp(V.indexOf(G.dbg == null ? 1 : G.dbg) + d, 0, 4); G.dbg = V[i] || 0.0001; }],
      ['Toutes les portes', 'vertes', () => DBG.fill(0.2)], ['Toutes les portes', 'rouges', () => DBG.fill(18)], ['Neige', '+5 cm', () => { if (DBG.need()) { fall(5); G.fell += 5; clientsCheck(); } }],
      ['Dégâts sur le truck', () => Math.round(PART_KEYS.reduce((a, k) => a + Truck.dmg[k], 0) / PART_KEYS.length * 100) + ' %', null, (d) => { for (const k of PART_KEYS) Truck.dmg[k] = clamp(Truck.dmg[k] + d * 0.25, 0, 1); }],
      ['La tank', () => Math.round(Truck.fuel) + ' L', null, (d) => { Truck.fuel = clamp(Truck.fuel + d * 15, 1, Truck.tank || 76); }],
      ['Péter la hose', '', () => { if (DBG.need()) { Truck.stress = 0; Truck.hose = 0; Truck.down = false; G.broke = true; G.modal = { kind: 'hose', sel: 0 }; DBG.open = false; } }],
      ['Incassable, tank pleine', () => DBG.god ? 'ON' : 'OFF', () => { DBG.god = !DBG.god; }, () => { DBG.god = !DBG.god; }],
      ['Le téléphone : driver absent', '', () => { if (!DBG.need()) return; if (!G.crew) return DBG.say('Ça prend un driver.'); G.crew.at = 999; G.crew.why = 'absent'; G.agents = G.agents.filter((a) => a !== G.crew); G.crew.st = 'off'; callUp('absent'); DBG.open = false; }],
      ['Le ciel vert, 13 mars 1989', '2 h 40', () => { DBG.start({ y: 1988, k: 7, cash: 900, act: 2, doors: 9, night: 1 }); G.min = 279; }],
      ['Les dindes', '', () => { if (DBG.need()) { dindeStart(clamp(Truck.x + 330, 60, WW - 60), -1); DBG.open = false; } }],
      ['Le chantier qui travaille', '', () => { if (DBG.need()) { if (cr().fl) cr().fl.mir = 0; startMiracle(); if (MIR.on) { Truck.x = clamp(MIR.on.x - 260, 80, WW - 80); Truck.y = LANE_S + yo(Truck.x); } DBG.open = false; } }],
      ['Le téléphone : le réveillon', '', () => { if (DBG.need()) { callUp('noel'); DBG.open = false; } }],
    ]],
    ['LA CARRIÈRE', () => { const c = cr(), all = DBG.cards(); return [
      ['La jarre', () => money(DBG.play() ? G.cash : c.cash), null, (d, big) => { const v = d * (big ? 500 : 25); if (DBG.play()) G.cash += v; else c.cash = +(c.cash + v).toFixed(2); }],
      ['La nuit', () => (c.k + 1) + '/8 · ' + (c.plan[c.k] ? dateS(dayAt(c, c.plan[c.k].d)) + ' · ' + c.plan[c.k].cm + ' cm' : 'printemps'), null, (d) => { c.k = clamp(c.k + d, 0, STORMS_N - 1); if (DBG.hub()) openHub(); }],
      ['L\'hiver', () => wName(c) + ' · ' + c.cmY + ' cm · ×' + num(cpiOf(c.y) / 16.8, 2), null, (d, big) => { c.y = clamp(c.y + d * (big ? 10 : 1), 1965, 2039); c.wn = c.y - 1965; c.tr = c.tr || []; for (let i = 1; i <= genOf(c.y); i++) c.tr[i] = c.tr[i] || 'volant'; planWinter(c, slot().seed); if (DBG.hub()) openHub(); }],
      ['Partir la nuit', '', () => { c.k = Math.min(c.k, STORMS_N - 1); startNight(); DBG.open = false; }], ['Retour à la cuisine', '', () => { c.k = Math.min(c.k, STORMS_N - 1); openHub(); DBG.open = false; }], ['Voir le printemps', '', () => { c.k = STORMS_N; hubStreet(); G.state = 'winter'; DBG.open = false; }],
      ['Réputation', () => '★'.repeat(Math.round(DBG.play() ? G.rep : c.rep)), null, (d) => { c.rep = G.rep = clamp(Math.round(c.rep) + d, 0, 5); }],
      ['Les cœurs de tout le monde', () => '♥ ' + Math.min(...World.clients.map(moodOf)), null, (d) => { for (const q of World.clients) c.mood[q.gap.x] = clamp(moodOf(q) + d, 0, 5); }],
      ['Portes', () => String(World.clients.length), null, (d) => { const s = slot(); s.extra = s.extra || []; if (d < 0) s.extra.pop(); else { const F = freeGaps(); if (F.length) s.extra.push(F[Math.random() * F.length | 0].x); } if (DBG.hub()) hubStreet(); else DBG.say('Compte à la prochaine nuit.'); }],
      ['Ton truck', () => tName(myT()), null, (d) => { const K = ['rouge', ...TKK], i = (K.indexOf(myT().k) + d + K.length) % K.length; c.tks[c.drv].k = K[i]; delete c.tks[c.drv].n; for (const s in myT().g) if (myT().g[s] && !fits(myT().g[s], myT())) delete myT().g[s]; paintTruck(); if (DBG.play()) { Truck.drive = driveOf(); Truck.bl = Truck.down ? 1 : 0; } }],
      ...SLOTS4.map(([s, n]) => [n, () => myT().g[s] ? GEARS[myT().g[s]].n : STOCK[s], null, (d) => { const A = [null, ...Object.keys(GEARS).filter((g) => GEARS[g].sl === s && fits(g, myT()))], i = (A.indexOf(myT().g[s] || null) + d + A.length) % A.length; if (A[i]) myT().g[s] = A[i]; else delete myT().g[s]; paintTruck(); }]),
      ['Une carte, dans la cuisine', () => all[DBG.card][0] + ' · ' + all[DBG.card][1], () => { const k = all[DBG.card][2]; if (!DBG.hub()) { c.k = Math.min(c.k, STORMS_N - 1); openHub(); } if (k.s === 'sous' && !(c.owe && c.owe.length)) c.owe = [{ i: 0, v: 60 }]; c.news = { ...k, r: null }; c.q = []; H.open = 'news'; H.cur = 0; H.nk = 0; DBG.open = false; }, (d, big) => { DBG.card = (DBG.card + d * (big ? 10 : 1) + all.length * 10) % all.length; }],
      ['Le driver', () => c.crew ? guy().n : c.act >= 2 ? 'personne' : 'Acte II', null, (d) => { if (!(c.act >= 2)) return DBG.say('Commence par l\'Acte II.'); const i = c.crew ? c.crew.id : -1; hire((i + d + GUYS.length) % GUYS.length); H.msg = null; }],
      ['Le deuxième driver', () => c.crew2 ? GUYS[c.crew2.id].n : 'personne', null, (d) => { if (!(c.act >= 2) || !c.crew) return DBG.say('Ça prend un premier driver.'); if (!c.t3) c.tks.push(newTruck('pick', 0.1, { n: 'Le Bleu', col: [58, 96, 160], paid: 420 })); const i = c.crew2 ? c.crew2.id : -1; let k = (i + d + GUYS.length) % GUYS.length; if (k === c.crew.id) k = (k + d + GUYS.length) % GUYS.length; c.crew2 = null; hire(k); H.msg = null; }],
      ['La souffleuse pis deux dix-roues', () => c.blow && nDix() === 2 ? 'à toi' : 'non', () => { const on = c.blow && nDix() === 2; c.blow = on ? null : { dmg: 0.1 }; c.dix = on ? null : { n: 2, dmg: 0.1 }; }],
      ['Heures de boss', () => act3() ? co().h + ' h' : 'Acte III', () => { if (act3()) co().h = 40; }],
      ['Un contrat de plus', () => act3() ? coN() + ' contrats' : 'Acte III', () => { if (act3()) co().S.push(mkContract(any(['rue', 'lot', 'plaza', 'ville']), Math.random() * 9 | 0, 3)); }],
      ['Finir l\'hiver sans toi', '', () => { if (!canStay()) return DBG.say('Ça prend une équipe.'); DBG.open = false; autoWinter(); }],
      ['L\'expérience du driver', () => c.crew ? (c.crew.xp || 0) + ' driveways' : '—', null, (d) => { if (c.crew) c.crew.xp = Math.max(0, (c.crew.xp || 0) + d * 20); }],
    ]; }],
    ['L\'ÉTAT', () => [
      ['Les chiffres à l\'écran', () => DBG.info ? 'ON' : 'OFF', () => { DBG.info = !DBG.info; }, () => { DBG.info = !DBG.info; }],
      ['Un trophée, pour voir', () => TROPHY[DBG.tr][2] || TROPHY[DBG.tr][1], () => { const id = TROPHY[DBG.tr][1]; delete trGot()[id]; ach(id); DBG.open = false; }, (d, big) => { DBG.tr = (DBG.tr + d * (big ? 10 : 1) + TROPHY.length) % TROPHY.length; }],
      ['Copier l\'état', 'pour Claude', () => { try { navigator.clipboard.writeText(JSON.stringify({ v: VERSION, slot: slot(), min: G.min, state: G.state })).then(() => DBG.say('Copié. Colle ça dans la conversation.'), () => DBG.say('Le presse-papier est bloqué ici.')); } catch (e) { DBG.say('Le presse-papier est bloqué ici.'); } }],
      ['Nouvelle rue', () => 'seed ' + slot().seed, () => DBG.start({})],
      ['Sortir du debug', 'tes trois games ont pas bougé', () => { DBG.off(); resetNight(); G.state = 'title'; G.sel = 0; }],
    ]],
  ],
  cards() { const c = cr(), T1 = (v) => { try { return tOf(v) || 'À matin'; } catch (e) { return 'À matin'; } }; return [...Object.keys(STORY).map((s) => [s, T1(STORY[s].h), { s }]), ...NEWS.map((q, i) => ['news ' + (i + 1), T1(q.h), { i }])]; },
  need() { if (this.play()) return true; this.say('Embarque dans le truck d\'abord.'); Audio.bad(); return false; },
  jump(to) { if (!this.need()) return; to = Math.min(to, 538); if (to <= G.min) return; G.modal = null; G.skip = to - G.min; G.skipWhy = 'Debug'; this.open = false; },
  fill(v) { if (!this.need()) return; for (const c of World.clients) for (const i of [...c.cells, ...c.mouthCells]) Snow.D[i] = v; clientsCheck(); },
  input(inp) {   // true: the game holds its breath
    const e = inp.e; if (G.state === 'title') { this.off(); return false; }
    if (this.god) { for (const k of PART_KEYS) Truck.dmg[k] = 0; Truck.fuel = Truck.tank || 76; if (Truck.hose < 1) Truck.hose = 1; }
    if (e.dbg) { this.open = !this.open; Audio.blip(); if (this.open) { Audio.tires(0); Audio.blade(0, 0, 0); } return true; } if (!this.open) return false;
    if (e.o || e.opt) { this.open = false; Audio.blip(); return true; }
    if (e.sq || e.r1 || e.l1) { this.tab = (this.tab + (e.l1 ? 3 : 1)) % 4; this.cur = 0; Audio.blip(); return true; }
    const R = this.tabs[this.tab][1](), n = R.length; this.rv = inp.h.up || inp.h.down ? (this.rv || 0) + 1 : 0; const hold = this.rv > 18 && this.rv % 4 === 0; if (e.up || (hold && inp.h.up)) { this.cur = (this.cur + n - 1) % n; Audio.blip(); } else if (e.down || (hold && inp.h.down)) { this.cur = (this.cur + 1) % n; Audio.blip(); }
    const r = R[this.cur]; this.rep = inp.h.left || inp.h.right ? (this.rep || 0) + 1 : 0; const go = e.left || e.right || (this.rep > 24 && this.rep % 5 === 0);
    if (go && r[3]) { r[3](inp.h.left ? -1 : 1, !!inp.h.tri); if (e.left || e.right) Audio.blip(); this.store(); } else if (e.x) { if (r[2]) { Audio.ding(); r[2](); } else if (r[3]) r[3](1, false); if (this.on) this.store(); } return true;
  },
  draw() {
    if (!this.on) return; ctx.globalAlpha = 1; if (!this.open) { txt('DEBUG · ' + (Input.last === 'pad' ? 'L3' : 'G'), VW - 12, VH - 8, 11, '#ff9ad6', 'right', 800, MONO); if (this.info && G.state === 'play') { const P = Truck; txt([clock(G.min), 'min ' + G.min.toFixed(0), 'x ' + P.x.toFixed(0) + ' y ' + (P.y - yo(P.x)).toFixed(0), (P.v * 3.6).toFixed(0) + ' km/h', P.drive, 'neige ' + G.fell.toFixed(1), 'seed ' + World.seed, G.dbg && G.dbg !== 1 ? '×' + G.dbg : ''].join(' · '), VW / 2, VH - 8, 11, '#ff9ad6', 'center', 700, MONO); } return; }
    ctx.fillStyle = 'rgba(4,6,14,0.55)'; ctx.fillRect(0, 0, VW, VH); panel(150, 24, 660, 492, 0.97); let x = 174; this.tabs.forEach((t, i) => { ctx.font = '800 15px ' + MONO; const w = ctx.measureText(t[0]).width; txt(t[0], x, 50, 15, i === this.tab ? '#ff9ad6' : '#6f7c92', 'left', 800, MONO); if (i === this.tab) { ctx.fillStyle = '#ff9ad6'; ctx.fillRect(x, 62, w, 3); } x += w + 26; });
    const R = this.tabs[this.tab][1](), VIS = 14; this.top = clamp(this.top || 0, Math.max(0, this.cur - VIS + 2), Math.max(0, Math.min(this.cur - 1, R.length - VIS))); const top = this.top; if (top > 0) txt('▲', 480, 76, 11, '#ff9ad6', 'center', 800); if (top + VIS < R.length) txt('▼ ' + (R.length - top - VIS) + ' de plus', 480, 474, 11, '#ff9ad6', 'center', 800); R.forEach((r, i) => { if (i < top || i >= top + VIS) return; const y = 90 + (i - top) * 28, on = i === this.cur, v = typeof r[1] === 'function' ? r[1]() : r[1]; if (on) { ctx.fillStyle = 'rgba(255,154,214,0.16)'; ctx.fillRect(162, y - 14, 636, 28); } txt(r[0], 176, y, 16, on ? '#fff' : '#c3cddb', 'left', on ? 800 : 700); if (v) { const s = (r[3] ? '◄ ' : '') + v + (r[3] ? ' ►' : ''); ctx.font = '800 14px ' + MONO; const w = ctx.measureText(s).width; txt(s, 784, y, w > 330 ? 14 * 330 / w : 14, on ? '#ffd23f' : '#9aa6c8', 'right', 800, MONO); } });
    if (this.msg && G.t - this.msgT < 3) txt(this.msg, 174, 486, 14, '#ffb84a', 'left', 800); txt(kbz('✕ faire · ◄ ► changer (△ : gros pas) · □ onglet · ○ fermer'), 784, 504, 12, '#8794ab', 'right', 700);
  },
};
