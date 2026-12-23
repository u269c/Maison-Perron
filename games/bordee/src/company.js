// ── ACT III · Déneigement Perron inc. ─────────────────────────────────────────────────────
// The office around the corner. Your street is still yours; around it, streets, parking lots and City sectors to win, trucks
// and people to run, and only so many hours in a day. This file is the company: what it has, what a storm does to it, and
// what a winter is worth. office.js is the room, bids.js the envelopes, desk.js the night with the map.
//
// Prices are the Plowbook's in 1965 dollars (÷ 9.84): a parking lot 7,500 $ a winter → 762 $; City machines 125 $/h with
// their driver → 12.70 $; a new tandem 250–470 k$ → 25–48 k$; one at auction US$ 9–25 k → 1.3–3.7 k$; a small company sells
// for 4 to 9 times its profit. One "unit" is an hour of one pickup in 12 cm of snow (game rule).
const HOODS = [
  { n: 'Hochelaga', z: [6, 2, 10, 4], slow: 1.05, pay: 1, t: 'Chez vous. Le monde sait ton nom, pis celui de ton truck.' },
  { n: 'Rosemont', z: [3, 2, 6, 4], slow: 1, pay: 1.05, t: 'Des triplex, des escaliers, des matantes aux fenêtres. Y voient toute.' },
  { n: 'Le Plateau', z: [2, 4, 6, 6], slow: 1.35, pay: 1.15, t: 'Des ruelles larges comme un sofa. Les miroirs tombent comme des feuilles.' },
  { n: 'Parc-Extension', z: [0, 2, 3, 4], slow: 1.15, pay: 0.9, t: 'Serré, pas riche. Y payent en deux fois, pis y te gardent une assiette.' },
  { n: 'Saint-Michel', z: [3, 0, 6, 2], slow: 1.05, pay: 0.92, t: 'La carrière, le cirque, le chantier. Barre tes portes, pis débarre ton sourire.' },
  { n: 'Villeray', z: [0, 0, 3, 2], slow: 1.1, pay: 1, t: 'Tranquille. Le pire, c\'est les parties de balle molle en plein mois de mars.' },
  { n: 'Coney Island-Nord', z: [6, 0, 10, 2], slow: 1, pay: 0.92, t: 'Un quartier qui en arrache, pis qui se tient. Fais ta job, y vont te défendre.' },
  { n: 'Côte-des-Neiges', z: [0, 4, 2, 6], slow: 1.25, pay: 1.12, t: 'Ça monte. Ensuite, ça monte.' },
  { n: 'Centre-Sud', z: [6, 4, 10, 6], slow: 1.1, pay: 1.02, t: 'Des tavernes, des studios, un pont. Quelqu\'un est toujours parké dans l\'chemin.' },
];
const KIND = { rue: { n: 'Une rue', u: 5, base: 94, h: 2 }, lot: { n: 'Un stationnement', u: 3.4, base: 82, h: 2 }, plaza: { n: 'Une plaza', u: 9, base: 220, h: 3 }, ville: { n: 'Un secteur de la Ville', u: 24, base: 470, h: 4 }, hop: { n: 'L\'hôpital', u: 7, base: 270, h: 3 } };
const LOTN = ['la Caisse populaire', 'le bingo Saint-Eusèbe', 'l\'épicerie Dionne', 'le garage de taxis', 'la salle de quilles', 'l\'école Baril', 'la binerie du coin', 'le funérarium Gagné', 'l\'aréna', 'le presbytère'], PLAZN = ['Plaza Maisonneuve', 'Plaza Pie-IX', 'Centre d\'achat Boulevard', 'Marché Jean-Talon', 'Galeries d\'à côté'], RUEN = ['rue Fabre', 'rue Bélanger', 'rue Drolet', 'rue Chabot', 'rue Letourneux', 'rue Orléans', 'rue Louvain', 'rue Hutchison', 'rue Querbes', 'rue Panet', 'rue Fullum', 'rue Lajeunesse', 'rue Garnier', 'rue Jeanne-Mance', 'rue Darling', 'rue Cuvillier'];
const TK = {   // what a company truck can be
  pickup: { n: 'pickup', r: 1, buy: 1350, wage: 26, sp: 1, wear: 0.05 }, tandem: { n: 'tandem', r: 2.5, buy: 4300, wage: 34, sp: 0.8, wear: 0.045 }, chargeuse: { n: 'chargeuse', r: 1.8, buy: 2800, wage: 31, sp: 0.6, wear: 0.03 },
};
const STAFF = {
  disp: { n: 'Répartition', who: ['Sylvie-Anne', 'Ginette', 'Omar'], w: [0, 240, 420, 680], t: ['Personne. C\'est toi qui réponds.', 'A répond, a note, a rit fort.', 'A sait où est chaque truck, pis chaque chauffeur.', 'A voit la storm avant la météo.'] },
  meca: { n: 'Mécanique', who: ['Réjean', 'Tony', 'Mireille'], w: [0, 230, 400, 640], t: ['Personne. Du tape pis des prières.', 'Un gars, un coffre, une radio.', 'Une vraie shop. Les trucks sortent plus propres qu\'y entrent.', 'Les autres compagnies viennent voir comment on fait.'] },
  ger: { n: 'Gérance', who: ['Yolande', 'Carmine', 'Aïcha'], w: [0, 330, 600, 940], t: ['Personne. Tu signes toute, même les cartes de fête.', 'Trois heures de moins par jour sur ton dos.', 'A dit non à ta place. C\'est une vocation.', 'A pourrait rouler ça sans toi. A le sait.'] },
};
const STRAT = [
  { k: 0, n: 'Roi du quartier', t: 'Des rues, des voisins, l\'été itou. Pas de dettes, pas de cravate. Une rue se signe deux fois plus vite, pis l\'été rapporte le double.', no: 'Pas de secteurs de la Ville.', c: '#4f9a5c' },
  { k: 1, n: 'Contrats de la Ville', t: 'Des secteurs au complet, pour trois à cinq ans. Ça paye régulier. Ça pardonne pas : un retard, une pénalité.', no: 'Les gros trucks, faut les avoir.', c: '#d8862a' },
  { k: 2, n: 'La plateforme', t: 'Acheter les autres, ville par ville. La banque embarque. Tu vas serrer plus de mains que de steerings.', no: 'La banque veut ses paiements, neige ou pas.', c: '#3a6ab0' },
];
const CITIES = [
  { n: 'Laval', co: 'Déneigement Lafleur', p: 5200, t: 'Le fondateur prend sa retraite. Y pleure un peu, dans le stationnement.' }, { n: 'Trois-Rivières', co: 'Les Frères Cossette', p: 3600, t: 'Trois frères. Deux se parlent.' }, { n: 'Sherbrooke', co: 'Neige Estrie', p: 4100, t: 'Des côtes, des étudiants, des chars en travers.' }, { n: 'Québec', co: 'Blizzard Québec', p: 7800, t: 'Y neige pour vrai, là-bas. Y rient de nous autres.' },
  { n: 'Gatineau–Ottawa', co: 'Capital Plow & Déneigement', p: 9500, t: 'Bilingue. Les factures itou. Les chicanes itou.' }, { n: 'Toronto', co: 'Maple Snow Ltd', p: 15000, t: 'Y appellent l\'armée quand y tombe dix centimètres. Y a de l\'argent à faire.' }, { n: 'Boston', co: 'Yankee Plow Co.', p: 21000, t: 'Payé à l\'heure, pis y crient à l\'heure.' }, { n: 'Helsinki', co: 'Lumi Oy', p: 26000, t: 'Zones de cinq ans, zéro niaisage, un sauna dans le bureau.' },
];
const DON = [   // what money is for, once there's enough of it
  { k: 'hockey', n: 'Une équipe pee-wee', p: 300, t: 'Les Bulldozers de Perron. Chandails bleus, zéro victoire, un trophée pour le plus beau banc.', d: 'Y ont perdu 11 à 2. Le but de la fin, y vont en parler toute leur vie.' }, { k: 'patin', n: 'Une patinoire, avec des lumières', p: 900, t: 'Au parc du coin. C\'est Marcel qui l\'arrose. Y a promis de pas arroser le monde.', d: 'La glace est croche. Tout le monde patine vers le même coin. Personne s\'en plaint.' }, { k: 'soupe', n: 'Une cuisine pour le quartier', p: 2600, t: 'Une salle, douze chaudrons, une affiche : « Y en reste ».', d: 'Le premier soir, y sont venus à quarante. Le deuxième, y ont apporté des chaises.' }, { k: 'aile', n: 'Une aile d\'hôpital', p: 15000, t: 'Pas une grosse aile. Une plume, mettons.', d: 'Y a une plaque avec ton nom. A l\'est vissée croche. Laisse-la de même.' }, { k: 'metro', n: 'Une station de métro', p: 60000, t: 'Tu veux qu\'a s\'appelle Perron. La Ville réfléchit.', d: 'La Ville a dit non. Y ont gardé le chèque, pis y ont mis un banc. Sur le banc, y a ton nom.' }];
const act3 = () => !!(cr() && cr().act >= 3 && cr().co), co = () => cr().co, coN = () => co().S.length;
const hoursN = () => 8 + [0, 3, 5, 8][co().staff.ger] + [0, 1, 2, 3][co().staff.disp] + (trait('parole') ? 2 : 0);
const localOk = () => { const c = cr(); return act2() && !c.co && (c.a2n || 0) >= 8 && c.cash >= 1700 && c.wn >= 1; }, LOCAL = 1500;
function startAct3() {
  const c = cr(); pay(LOCAL); c.act = 3; c.act3y = c.y; c.co = { st: null, S: [], T: [], staff: { disp: 0, meca: 0, ger: 0 }, h: 8, debt: 0, cities: [], rep: 2.5, led: {}, won: 0, lost: 0, tn: 0, sid: 0, res: {} }; const s1 = mkContract('rue', 1, 4), s2 = mkContract('lot', 0, 4); s1.yrs = 2; s2.yrs = 2; c.co.S.push(s1, s2); addTruck('pickup', 0.2); { const p = c.path || 'cle'; c.hs = (c.pn || {})[p] >= 8 ? p : null; if (c.hs === 'pelle') { const q = mkContract('rue', 0, 4); q.yrs = 3; c.co.S.push(q); } if (c.hs === 'cle') { const q = mkContract('ville', 1, 3); q.yrs = 3; c.co.S.push(q); addTruck('tandem', 0.3); } if (c.hs === 'carnet') { const q = mkContract('lot', 2, 4); q.yrs = 3; c.co.S.push(q); c.co.rep = 3.2; } } c.co.h = hoursN(); H.actN = 3; Save.store(); [330, 440, 554, 660, 880].forEach((f, i) => Audio.tone(f, 0.45, 'triangle', 0.15, 0, i * 0.15));
}
// ── contracts ──
function freeCell(hood, big) { const z = HOODS[hood].z, U = new Set(co().S.map((s) => s.x + ',' + s.y)), F = []; for (let x = z[0]; x < z[2]; x++) for (let y = z[1]; y < z[3]; y++) if (!U.has(x + ',' + y) && !(hood === 0 && x === 7 && y === 3)) F.push([x, y]); return F.length ? F[Math.random() * F.length | 0] : null; }
function mkContract(kind, hood, yrs) { const C = co(), K = KIND[kind], L1 = kind === 'lot' ? LOTN : kind === 'plaza' ? PLAZN : RUEN, used = C.S.map((s) => s.n), F = L1.filter((n) => !used.includes(n)), h = HOODS[hood], f = freeCell(hood) || freeCell(0) || [Math.random() * 10 | 0, Math.random() * 6 | 0], v = 0.85 + Math.random() * 0.35; return { id: ++C.sid, k: kind, hood, n: kind === 'ville' ? 'Secteur ' + h.n : kind === 'hop' ? 'L\'hôpital' : (F.length ? F : L1)[Math.random() * (F.length || L1.length) | 0], x: f[0], y: f[1], u: +(K.u * v * h.slow).toFixed(1), base: Math.round(K.base * v * h.pay), p: Math.round(K.base * v * h.pay), m: 'f', yrs, hap: 3, seed: 1 + Math.random() * 2e9 | 0, due: kind === 'hop' ? 360 : kind === 'ville' ? 540 : kind === 'rue' ? 540 : 480 }; }
const TNAMES = ['Gros-Jean', 'La Puce', 'Roger', 'Ti-Loup', 'Bobinette', 'Mastodonte', 'Germaine', 'Le Curé', 'Popeye', 'Tornade', 'Mémère', 'Le Notaire', 'Bijou', 'Tarzan', 'La Reine', 'Pépère', 'Castor', 'Moustique', 'Goliath', 'Fripon', 'Étoile', 'Sardine', 'Bourdon', 'La Comète'];
const DNAMES = ['Mario', 'Denise', 'Gaétan', 'Sonia', 'Hector', 'Line', 'Benoît', 'Carole', 'Luc', 'Manon', 'Ahmed', 'Guylaine', 'Stéphane', 'Rosa', 'Patrice', 'Julie', 'Wilfrid', 'Josée', 'Nelson', 'Claudette', 'Rémi', 'Thuy', 'Alain', 'Marisol'];
function addTruck(k, dmg = 0.1) { const C = co(), t = { id: ++C.tn, k, n: TNAMES[(C.tn * 7 + slot().seed) % TNAMES.length], dmg, d: null }; C.T.push(t); hireFor(t); return t; }
function hireFor(t, lv) { const C = co(), U = C.T.map((q) => q.d && q.d.n), F = DNAMES.filter((n) => !U.includes(n)); t.d = { n: (F.length ? F : DNAMES)[Math.random() * (F.length || DNAMES.length) | 0], lv: lv || 1 + (Math.random() * 3 | 0) }; }
const rateOf = (t) => t.d && t.dmg < 0.92 ? TK[t.k].r * (0.72 + 0.09 * t.d.lv) * (1 - t.dmg * 0.25) : 0, fleetR = () => co().T.reduce((a, t) => a + rateOf(t), 0), wagesN = () => co().T.reduce((a, t) => a + (t.d ? TK[t.k].wage + 2 * t.d.lv : 0), 0);
const led = (k, v) => { const L1 = co().led, y = cr().y; const q = L1[y] || (L1[y] = {}); q[k] = +((q[k] || 0) + v).toFixed(2); }, coPay = (k, v) => { const c = cr(); c.cash = +(c.cash + v).toFixed(2); led(k, v); };
// ── a storm, without the map: how much the trucks can do between the first flake and each deadline ──
// The map (desk.js) gives the real thing; this is what happens when nobody watches, a bit worse than a careful player.
const demand = (cm) => co().S.reduce((a, s) => a + s.u * cm / 12, 0), DISP = [0.66, 0.77, 0.86, 0.94];
function coAuto(cm) {
  const C = co(), W = 7.2 * DISP[C.staff.disp] * fleetR(), S = C.S.slice().sort((a, b) => b.p / b.u - a.p / a.u), res = {}; let left = W; for (const s of S) { const n = s.u * cm / 12, f = clamp(left / n, 0, 1); left = Math.max(0, left - n); res[s.id] = f > 0.97 ? 1 : f > 0.6 ? 0.5 : 0; } return res;
}
// what the storm leaves: res[id] = 1 clean on time, 0.5 late or half done, 0 forgotten
function coSettle(res, how) {
  const c = cr(), C = co(), p = c.plan[c.k] || {}, R = { how, cm: p.cm, L: [], rev: 0, pen: 0, wage: 0, gas: 0, fix: 0, sub: C.subs || 0, ev: C.evn || [], ok: 0 }; C.subs = 0; C.evn = [];
  for (const s of C.S) { const r = res[s.id] == null ? 0 : res[s.id], pay1 = s.m === 'e' ? (c.y === 2034 && c.k < 4 ? 0 : s.p * r) : s.p, pen = r === 1 ? 0 : (s.k === 'ville' ? (C.st === 1 ? 0.7 : 0.5) : s.k === 'hop' ? 1 : 0.35) * s.p * (1 - r); R.rev += pay1; R.pen += pen; s.hap = clamp(s.hap + (r === 1 ? 0.5 : (r ? -0.5 : -1.5) * (trait('parole') ? 0.7 : 1)), 0, 5); if (r === 1) R.ok++; R.L.push({ n: s.n, k: s.k, r, v: +(pay1 - pen).toFixed(2), hap: s.hap }); }
  for (const t of C.T) if (t.d) { const w = TK[t.k].wage + 2 * t.d.lv; R.wage += w; R.gas += 4.2 * TK[t.k].r; t.dmg = Math.min(0.97, t.dmg + TK[t.k].wear * (0.6 + Math.random()) * [1.25, 0.8, 0.55, 0.38][C.staff.meca] * (own('chauffe') ? 0.8 : 1) * (trait('oreille') ? 0.75 : 1)); t.d.x = (t.d.x || 0) + 1; if (t.d.x >= 16 * t.d.lv && t.d.lv < 5) { t.d.lv++; t.d.x = 0; } }
  const bad = C.S.filter((s) => s.hap <= 0); for (const s of bad) { C.S.splice(C.S.indexOf(s), 1); C.lost++; R.ev.push(s.n + ' a déchiré le contrat.'); }
  C.rep = clamp(C.rep + (C.S.length ? (R.ok / Math.max(1, R.L.length) - 0.7) * 0.35 : 0), 0, 5); R.net = +(R.rev - R.pen - R.wage - R.gas - R.sub).toFixed(2); coPay('rev', R.rev); coPay('pen', -R.pen); coPay('wage', -R.wage); coPay('gas', -R.gas); if (R.sub) coPay('sub', -R.sub); C.last = R; C.h = hoursN() - (how === 'volant' ? 3 : 0); C.nites = (C.nites || 0) + 1; if (R.L.length >= 6 && R.ok === R.L.length) ach('tenus'); Save.store(); return R;
}
// ── a winter's worth ──
const staffW = () => { const S = co().staff; return STAFF.disp.w[S.disp] + STAFF.meca.w[S.meca] + STAFF.ger.w[S.ger]; }, RENT = 240, rateI = () => 0.075;
const ebitdaOf = (y = cr().y) => { const q = co().led[y] || {}; return ['rev', 'pen', 'wage', 'gas', 'sub', 'staff', 'rent', 'ins', 'fix', 'city', 'ete'].reduce((a, k) => a + (q[k] || 0), 0); };
// what a normal winter leaves: this one once it's nearly over, last one before that; the cities always at what they bring, never at zero
const cityE = () => co().cities.reduce((a, q) => a + q.e * (q.g || 1), 0);
const runE = () => { const c = cr(), C = co(), y = c.k > 5 || !C.led[c.y - 1] ? c.y : c.y - 1, q = C.led[y] || {}; return ebitdaOf(y) - (q.city || 0) + cityE() - (q.rent ? 0 : staffW() + RENT + 22 * C.T.length); };
const multOf = () => { const c = cr(), g = c.gaz || 0; return +(4 + Math.min(1.6, coN() * 0.12) + (co().rep - 2) * 0.55 + (g >= 8 ? 2.4 : g >= 4 ? 1 : 0) + Math.min(0.9, co().cities.length * 0.15)).toFixed(1); }, valueOf = () => Math.max(0, Math.round((runE() * multOf() - co().debt) / 10) * 10);   // 4–9 times the profit, 8–11 with a summer (Plowbook)
function coYear() {   // called when the winter turns: the bills that come once, the people who leave, the cities
  const c = cr(), C = co(), N = []; coPay('staff', -staffW()); coPay('rent', -RENT); coPay('ins', -Math.round(22 * C.T.length * [1, 1.8, 3.75][c.ins ? c.ins.lv : 0]));
  for (const t of C.T) if (t.d && Math.random() < 0.13) { N.push(t.d.n + ' est parti' + (/^(Denise|Sonia|Line|Carole|Manon|Guylaine|Rosa|Julie|Josée|Claudette|Thuy|Marisol)$/.test(t.d.n) ? 'e' : '') + '. ' + t.n + ' est vide.'); t.d = null; }   // 13 % a year (Plowbook)
  if (C.debt > 0) { const i = Math.round(C.debt * rateI()), k = Math.min(C.debt, Math.round(C.debt * 0.08)); coPay('int', -i); coPay('cap', -k); C.debt = Math.max(0, C.debt - k); }
  for (const q of C.cities) { const snow = (c.cmY || 210) / 210, v = Math.round(q.e * (q.g || 1) * (0.82 + Math.random() * 0.36) * clamp(1 + (snow - 1) * 1.7, -0.25, 1.35));   /* their bills don't melt when the snow does */ coPay('city', v); q.last = v; q.g = Math.max(0.5, (q.g || 1) - 0.03 - Math.random() * 0.06);   /* nobody visits: it slips */ q.e = Math.round(q.e * (1 + (Math.random() - 0.42) * 0.09)); }
  for (const s of C.S.slice()) { s.yrs--; if (s.yrs > 0) continue; if (s.hap >= 3.4) { s.yrs = s.k === 'ville' ? 3 : 2; if (s.hap >= 4.4) s.p = Math.round(s.p * 1.04); N.push(s.n + ' renouvelle.'); } else { C.S.splice(C.S.indexOf(s), 1); N.push(s.n + ' va voir ailleurs.'); } }
  C.news = N; C.val = valueOf(); C.vals = C.vals || []; C.vals.push([c.y, C.val, Math.round(ebitdaOf()), coN(), C.T.length + C.cities.reduce((a, q) => a + (q.t || 0), 0)]); if (C.vals.length > 80) C.vals.shift(); C.tend = null; C.h = hoursN(); if (C.val >= 60000) ach('valeur');
}
const coSummer = () => act3() ? (co().st === 0 ? 2 : 1) : 1;
