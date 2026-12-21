
// ── DAMAGE · what the truck does to the street, and what the street does back ─────────────
// A knock has a level set by the impact speed: 1 accroché (4–12 km/h), 2 bosse (12–23), 3 gros coup (over 23).
// Sliding along something at speed counts as a level-1 scrape. The other side's bill comes from the research where a
// number exists (cars, utility poles, hydrants, the mechanic's rate, a cutting edge); everything else is a game rule.
// The truck's share lands on the part that touched, and every part changes how the truck drives.
const LV = [1.2, 3.3, 6.4];                       // m/s: 4.3, 12 and 23 km/h
const lvlOf = (v) => v < LV[0] ? 0 : v < LV[1] ? 1 : v < LV[2] ? 2 : 3;
const MECH = 20;                                  // $/h: mobile mechanic US$120–150 today ×1.44 ÷9.84 (Plowbook, Appendix E)
// the other side's bill by level [–, 1, 2, 3], in 1965 dollars
const CLAIM = {
  car: [0, 15, 35, 100],        // scratch C$150, dent C$350 (minor body work C$150–500 in 2026), smashed front C$1,000 (C$200–1,500+); ÷9.84
  milk: [0, 15, 35, 100],       // the dairy's truck: same as a car
  city: [0, 0, 35, 100],        // a city machine: same as a car from a dent up (game rule)
  pole: [0, 0, 0, 250],         // a snapped wooden pole: 1969 court claims of US$127–1,064, US$128–266 after depreciation
  hydrant: [0, 0, 51, 305],     // reset C$500, sheared C$3,000 (Langley Township / ICBC); ÷9.84
  wall: [0, 0, 15, 60],         // brick, stairs, railings: game rule
  pump: [0, 0, 30, 150],        // the station's pump: game rule
  tree: [0, 0, 0, 0], edge: [0, 0, 0, 0],
};
const HARD = { car: 0.6, milk: 0.8, city: 1.3, pole: 1.0, hydrant: 1.1, wall: 1.25, pump: 0.9, tree: 1.0, edge: 1.25 };
const METAL = { car: 1, milk: 1, city: 1, hydrant: 1, pump: 1 };
// the truck: repair hours at 100 %, part price, damage from which the part is replaced
const PARTS = {
  blade: { h: 2, part: 73, at: 0.5 },     // new cutting edge: US$500 today (Plowbook) ×1.44 ÷9.84
  mount: { h: 3, part: 0, at: 9 },        // the blade's A-frame: welding
  front: { h: 1.5, part: 25, at: 0.4 },   // radiator recore: game rule
  lightL: { h: 0.25, part: 3, at: 0.5 }, lightR: { h: 0.25, part: 3, at: 0.5 },   // sealed beams: game rule
  steer: { h: 1.5, part: 8, at: 0.5 },    // tie rod and alignment: game rule
  body: { h: 3, part: 0, at: 9 },         // panel beating
  engine: { h: 6, part: 40, at: 0.3 },    // head gasket after cooking it: game rule
};
const PART_KEYS = Object.keys(PARTS);
// easy mode: the damage still shows, on the truck and on the street, but nothing costs money or reputation and the truck drives like new
const easy = () => Save.d.easy === true;
const NO_DMG = Object.fromEntries(Object.keys(PARTS).map((k) => [k, 0]));
const dmgEff = () => easy() ? NO_DMG : Truck.dmg;
const Dmg = { decals: [], ices: [], arcs: [], walls: new Map(), cool: new Map(), patched: false, said: {} };

Object.assign(TXT.fr, {
  lv: ['', 'Accroché', 'Bosse', 'Gros coup !'],
  what: { car: 'char', milk: 'camion de lait', city: 'machine de la Ville', pole: 'poteau', hydrant: 'borne-fontaine', wall: 'mur', pump: 'pompe à gaz', tree: 'arbre', edge: 'bordure' },
  part: { blade: 'Lame (couteau)', mount: 'Châssis de lame', front: 'Radiateur', lightL: 'Phare gauche', lightR: 'Phare droit', steer: 'Direction', body: 'Carrosserie', engine: 'Moteur' },
  tPoleSnap: 'Le poteau a cassé ! Hydro va facturer', tHydrant: 'Borne-fontaine arrachée ! Ça gèle partout', tLight: 'Un phare de pété',
  tLeak: 'Le radiateur coule', tMount: 'Châssis de lame tordu : l\'angle bloque', tSteer: 'La direction tire à droite',
  tEdge: 'Le couteau est croche : il laisse de la neige', tCarSmash: 'Char magané ! Le propriétaire est réveillé', tWallC: 'Le client a entendu le coup',
  tCans: 'Les poubelles !', tPump: 'La pompe ! Le garagiste est pas content', tCooked: 'Le moteur a cuit',
  hT: 'LE MOTEUR CHAUFFE', h: 'Le radiateur est vide. L\'aiguille est dans le rouge, ça boucane.',
  h1: ['✕ Bourrer le radiateur de neige', '15 min · gratis · ça va recouler'], h2: ['○ Appeler le garagiste', 'il colmate le radiateur · 45 min · 22,00 $'], h3: ['□ Continuer pareil', 'le moteur va cuire · moins de jus, grosse facture'],
  modeL: 'MODE', modeN: 'NORMAL', modeE: 'FACILE · SANS FRAIS', easyTag: 'facile', rGarage: 'Garage (devis)', rSlip: 'Plus gros dérapage', rHitsLv: 'Coups 1 · 2 · 3', rWorst: 'Pire coup', rTruck: 'État du camion', rTemp: 'Moteur', rHose: 'Hose',
  carnet: 'CARNET DES COUPS', carnetK: '△ carnet des coups', truckT: 'LE CAMION · DEVIS DU GARAGE', noHits: 'Aucun coup. Beau travail.', page: '◀ ▶ page', ok: 'correct',
});
Object.assign(TXT.en, {
  lv: ['', 'Scrape', 'Dent', 'Smash!'],
  what: { car: 'car', milk: 'milk truck', city: 'city machine', pole: 'pole', hydrant: 'hydrant', wall: 'wall', pump: 'gas pump', tree: 'tree', edge: 'edge' },
  part: { blade: 'Blade (cutting edge)', mount: 'Blade frame', front: 'Radiator', lightL: 'Left headlight', lightR: 'Right headlight', steer: 'Steering', body: 'Body', engine: 'Engine' },
  tPoleSnap: 'Snapped the pole! Hydro will bill you', tHydrant: 'Hydrant sheared off! It\'s freezing over', tLight: 'A headlight is smashed',
  tLeak: 'The radiator is leaking', tMount: 'Blade frame bent: the angle is stuck', tSteer: 'The steering pulls right',
  tEdge: 'The cutting edge is bent: it leaves snow behind', tCarSmash: 'Wrecked a car! The owner is up', tWallC: 'The client heard that',
  tCans: 'The garbage cans!', tPump: 'The pump! The station owner is not happy', tCooked: 'The engine cooked',
  hT: 'THE ENGINE IS OVERHEATING', h: 'The radiator is dry. The needle is in the red and it\'s steaming.',
  h1: ['✕ Pack the radiator with snow', '15 min · free · it will leak again'], h2: ['○ Call the mechanic', 'he patches the radiator · 45 min · $22.00'], h3: ['□ Keep going', 'the engine will cook · less power, big bill'],
  modeL: 'MODE', modeN: 'NORMAL', modeE: 'EASY · NO COSTS', easyTag: 'easy', rGarage: 'Garage (estimate)', rSlip: 'Biggest slide', rHitsLv: 'Knocks 1 · 2 · 3', rWorst: 'Worst knock', rTruck: 'Truck condition', rTemp: 'Engine', rHose: 'Hose',
  carnet: 'KNOCK LOG', carnetK: '△ knock log', truckT: 'THE TRUCK · GARAGE ESTIMATE', noHits: 'Not one knock. Nice work.', page: '◀ ▶ page', ok: 'fine',
});

// ── sounds: thick and low, the way Francis likes his impacts ──
Object.assign(Audio, {
  burst(freq, q, v, d, type = 'bandpass', when = 0) { const ac = this.ac; if (!ac) return; const t = ac.currentTime + when, n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = this.nb; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); n.connect(f); f.connect(g); g.connect(this.master); n.start(t); n.stop(t + d + 0.05); },
  sub(f0, f1, v, d) { const ac = this.ac; if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + d + 0.05); },
  crunch(lvl, type) {
    if (!this.ac) return; this.thump([0, 0.4, 0.8, 1.25][lvl]);
    const f = type === 'wall' ? 420 : type === 'pole' || type === 'tree' ? 650 : 1700;
    this.burst(f, 1.1, [0, 0.22, 0.38, 0.6][lvl], [0, 0.1, 0.22, 0.45][lvl]);
    if (lvl >= 2) for (let k = 0; k < lvl * 2; k++) this.burst(f * (1.4 + Math.random()), 3, 0.12, 0.05, 'bandpass', 0.03 + k * 0.04);   // the crinkle
    if (lvl === 3) this.sub(55, 28, 0.9, 0.8);
    if (METAL[type] && lvl >= 2) { this.tone(196, 0.22, 'square', 0.05, 0.7); this.tone(311, 0.16, 'square', 0.04, 0.75, 0.02); }
    if (type === 'pole' && lvl === 3) { this.burst(300, 0.7, 0.5, 0.9, 'lowpass', 0.15); this.sub(70, 30, 0.7, 1.1); }
  },
  glass() { for (let i = 0; i < 7; i++) this.tone(2200 + Math.random() * 2600, 0.04 + Math.random() * 0.09, 'triangle', 0.05, 1.05, i * 0.022); },
  clang() { this.tone(520, 0.28, 'square', 0.05, 0.8); this.tone(780, 0.22, 'triangle', 0.06, 0.9, 0.03); this.tone(410, 0.3, 'square', 0.04, 0.85, 0.09); },
  zap() { this.burst(3800, 0.6, 0.16, 0.09, 'highpass'); this.tone(60, 0.14, 'sawtooth', 0.08); },
  gush() { this.burst(900, 0.5, 0.25, 1.6, 'lowpass'); },
});

function dmgReset() {
  if (Dmg.patched) { bakeWorld(); Dmg.patched = false; }
  Truck.dmg = {}; for (const k of PART_KEYS) Truck.dmg[k] = 0; Truck.heat = 0; Truck.cooked = false; Truck.dents = []; Truck.gasNow = 0;
  Dmg.decals = []; Dmg.ices = []; Dmg.arcs = []; Dmg.walls = new Map(); Dmg.cool = new Map(); Dmg.said = {};
  for (const c of World.cans) { c.fly = null; c.hit = false; }
}
function say(key, d = 2.6) { if (Dmg.said[key]) return; Dmg.said[key] = true; toast(T(key), d); }

// what did we hit, exactly?
function whatAt(hit) {
  if (hit.kind === 'car') return { type: 'car', obj: hit.car };
  if (hit.kind === 'agent') { const k = hit.a.kind; return { type: k === 'plow' || k === 'chen' ? 'city' : k === 'milk' ? 'milk' : 'car', obj: hit.a }; }
  if (hit.kind === 'edge') return { type: 'edge' };
  const near = (arr, r) => { let b = null, bd = r; for (const o of arr) { const d = Math.hypot(o.x - hit.x, o.y - hit.y); if (d < bd) { bd = d; b = o; } } return b; };
  let o = near(World.poles, 10); if (o) return { type: 'pole', obj: o };
  o = near(World.hydrants, 10); if (o) return { type: 'hydrant', obj: o };
  o = near(World.trees, 10); if (o) return { type: 'tree', obj: o };
  const S = World.station; if (hit.x > S.x + 56 && hit.x < S.x + 146 && hit.y > 90 && hit.y < 120) { if (!S.pump) S.pump = { x: hit.x, y: hit.y, dmg: 0 }; return { type: 'pump', obj: S.pump }; }
  const side = hit.y < (Y.r1 + Y.r2) / 2 ? 'n' : 's', key = side + Math.round(hit.x / 48);
  if (!Dmg.walls.has(key)) Dmg.walls.set(key, { x: hit.x, y: hit.y, side, dmg: 0, client: World.clients.find((c) => c.gap.side === side && hit.x > c.gap.x - 34 && hit.x < c.gap.x + c.gap.w + 34) });
  return { type: 'wall', obj: Dmg.walls.get(key) };
}
// which parts of the truck took it, from the contact point (see truckPts: 0–9 the body corners rear to front, 10 the tail, 11+ the blade)
function zoneParts(idx) {
  const P = Truck;
  if (idx >= 11) return [['blade', 1], ['mount', P.down ? 0.45 : 0.85]];
  if (idx === 8 || idx === 9) return [['front', 1], [idx === 8 ? 'lightR' : 'lightL', 1.3], ['body', 0.3]];
  if (idx === 6 || idx === 7) return [['body', 1], ['steer', 0.7]];
  if (idx >= 2 && idx <= 5) return [['body', 1]];
  return [['body', 1], ['steer', 0.15]];
}
function hurt(part, amt) {
  const D = Truck.dmg, was = D[part]; D[part] = Math.min(1, D[part] + amt * (0.8 + Math.random() * 0.4));
  const crossed = (t) => was < t && D[part] >= t;
  if (easy()) { if ((part === 'lightL' || part === 'lightR') && crossed(0.5)) Audio.glass(); return; }
  if ((part === 'lightL' || part === 'lightR') && crossed(0.5)) { Audio.glass(); say('tLight'); }
  if (part === 'front' && crossed(0.22)) say('tLeak');
  if (part === 'mount' && crossed(0.8)) { say('tMount', 3); Audio.bad(); }
  if (part === 'steer' && crossed(0.3)) say('tSteer');
  if (part === 'blade' && crossed(0.45)) say('tEdge', 3);
}
function puff(kind, x, y, n, sp, life, extra = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, s = sp * (0.3 + Math.random()); G.parts.push(Object.assign({ kind, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: life * (0.6 + Math.random() * 0.6), t0: life }, extra)); } }

function impact(hit, v, idx, scrape = false) {
  const P = Truck, w = whatAt(hit), lvl = scrape ? 1 : lvlOf(v); if (!lvl) return;
  if (scrape) { const key = w.obj || w.type, last = Dmg.cool.get(key) || -9; if (G.t - last < 1.1) return; Dmg.cool.set(key, G.t); }
  const kmh = v * 3.6, o = w.obj, prev = o ? (o.dmg || 0) : 0, tbl = CLAIM[w.type] || CLAIM.edge;
  let claim = 0; if (o && lvl > prev) { claim = easy() ? 0 : tbl[lvl] - tbl[prev]; o.dmg = lvl; }
  // the truck's share, on the parts that touched
  const amt = [0, 0.05, 0.18, 0.45][lvl] * (HARD[w.type] || 1) * (scrape ? 0.45 : 1); let main = null, mainA = 0;
  for (const [part, k] of zoneParts(idx)) { hurt(part, amt * k); if (amt * k > mainA) { mainA = amt * k; main = part; } }
  if (lvl >= 2) hurt('steer', amt * 0.12);
  P.stress += amt * (idx >= 11 ? 1.2 : 0.4);
  // a dent where it touched, in the truck's own frame
  if (idx < 11 && lvl >= 1) { const c = Math.cos(P.th), s = Math.sin(P.th), dx = hit.x - P.x, dy = hit.y - P.y; P.dents.push({ x: clamp(dx * c + dy * s, -TRK.L / 2 + 2, TRK.L / 2 - 3), y: clamp(-dx * s + dy * c, -TRK.W / 2 + 1, TRK.W / 2 - 2), l: lvl, r: Math.random() }); if (P.dents.length > 24) P.dents.shift(); }
  // what happens to the other side
  if (o && lvl > prev) { const rep = G.rep, compl = G.st.compl; consequences(w.type, o, lvl, hit); if (easy()) { G.rep = rep; G.st.compl = compl; } }
  if (w.type === 'wall') Dmg.decals.push({ kind: 'crack', x: hit.x, y: hit.y, l: lvl, r: Math.random() * 1e6 | 0, side: o.side });
  // money and the book
  if (claim) { G.cash -= claim; G.st.claims += claim; G.st.claimsBy[w.type] = (G.st.claimsBy[w.type] || 0) + claim; }
  G.st.hits++; G.st.hitsBy[lvl]++; G.st.worst = Math.max(G.st.worst, kmh);
  G.st.log.push({ min: G.min, type: w.type, l: lvl, kmh, claim, part: main, scrape });
  // feel it
  const metal = METAL[w.type];
  puff(metal ? 'spark' : w.type === 'wall' ? 'dust' : w.type === 'tree' || w.type === 'pole' ? 'chip' : 'dust', hit.x, hit.y, 4 + lvl * 6, 30 + lvl * 30, 0.5);
  if (metal && lvl >= 2) puff('glass', hit.x, hit.y, lvl * 4, 50, 0.7);
  if (!scrape) { Audio.crunch(lvl, w.type); rumble([0, 0.3, 0.7, 1][lvl], [0, 0.4, 0.9, 1][lvl], [0, 120, 260, 450][lvl]); G.shake = Math.max(G.shake || 0, [0, 2, 5, 11][lvl]); }
  else { Audio.burst(METAL[w.type] ? 2600 : 900, 2, 0.12, 0.25); rumble(0.25, 0.2, 140); }
  if (scrape && w.type !== 'car' && w.type !== 'milk') return;   // a scrape on a wall doesn't need a word, the sparks say it
  G.parts.push({ kind: 'dtxt', x: hit.x, y: hit.y - 14, s: T('lv')[lvl] + (claim ? ' −' + money(claim) : ''), l: lvl, t: 1.9, t0: 1.9 });
}

function consequences(type, o, lvl, hit) {
  if (type === 'car' || type === 'milk') {
    (o.marks = o.marks || []).push({ x: clamp(hit.x - o.x, 2, (o.w || 40) - 4), y: clamp(hit.y - o.y, 2, (o.h || 20) - 4), l: lvl, r: Math.random() });
    G.rep -= [0, 0.25, 0.5, 1][lvl];
    if (lvl === 3 && type === 'car') { say('tCarSmash', 3); G.st.compl++; G.st.complByCause.hit = (G.st.complByCause.hit || 0) + 1; Audio.glass(); }
    if (type === 'milk' && lvl >= 2) Dmg.decals.push({ kind: 'milk', x: hit.x, y: hit.y, l: lvl, r: Math.random() * 1e6 | 0 });
  } else if (type === 'city') { G.rep -= 0.5 * lvl; }
  else if (type === 'pole') { if (lvl === 2) o.flick = true; if (lvl === 3) snapPole(o); }
  else if (type === 'hydrant') { if (lvl === 2) o.tilt = 0.5 * (Math.random() < 0.5 ? -1 : 1); if (lvl === 3) { o.sheared = true; Dmg.ices.push({ x: o.x, y: o.y, r: 6, max: 52, src: o }); say('tHydrant', 3.2); Audio.gush(); G.rep -= 0.5; } }
  else if (type === 'wall') { if (o.client && lvl >= 2 && !o.told && !easy()) { o.told = true; complain('wall', hit.x, hit.y); toast(T('tWallC'), 2.4); } }
  else if (type === 'tree') {
    if (lvl >= 2) { const t = o, dy = t.y < 260 ? 12 : -12; deposit(t.x, t.y + dy, 0.25 * lvl, 12, 't'); puff('snow', t.x, t.y, 30 * lvl, 40, 1.1); if (Truck.down) Truck.load = Math.min(Truck.cap, Truck.load + 0.1 * lvl); }
    if (lvl === 3) Dmg.decals.push({ kind: 'branch', x: o.x, y: o.y + (o.y < 260 ? 18 : -18), l: 3, r: Math.random() * 1e6 | 0 });
  } else if (type === 'pump' && lvl >= 2) { say('tPump', 2.6); G.rep -= 0.25 * lvl; }
}

// a pole goes down: take its lamp out of the baked light, its arm and wires out of the over layer, lay it on the sidewalk
function lampG(l, x, y, r, c, I) { const g = l.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c[0] * 255 * I | 0},${c[1] * 255 * I | 0},${c[2] * 255 * I | 0},1)`); g.addColorStop(0.45, `rgba(${c[0] * 120 * I | 0},${c[1] * 120 * I | 0},${c[2] * 120 * I | 0},1)`); g.addColorStop(1, 'rgba(0,0,0,1)'); l.fillStyle = g; l.fillRect(x - r, y - r, r * 2, r * 2); }
const poleLamp = (p) => { const ay = p.side === 'n' ? 1 : -1; return { x: p.x, y: p.y + ay * 38 }; };
function snapPole(p) {
  if (p.down) return; p.down = true; p.flick = false; Dmg.patched = true;
  const L = poleLamp(p), l = Bake.light.getContext('2d'); l.globalCompositeOperation = 'difference'; lampG(l, L.x, L.y, 150, [0.82, 0.88, 1.0], 0.62); l.globalCompositeOperation = 'lighter';
  const ay = p.side === 'n' ? 1 : -1, hy = p.y + ay * 26, o = Bake.over.getContext('2d'), e = Bake.emis.getContext('2d');
  o.clearRect(p.x - 40, Math.min(p.y, hy) - 6, 80, 34); e.clearRect(p.x - 5, hy - 3, 10, 6);
  // the pole lies across the sidewalk, away from the street; the wires sag down to it
  const fall = -ay, tx = p.x + (Math.random() - 0.5) * 30, ty = p.y + fall * 64, n = 64;
  for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(p.x, tx, t), y = lerp(p.y, ty, t); o.fillStyle = 'rgb(86,66,48)'; o.fillRect(x - 3, y - 2, 6, 4); o.fillStyle = 'rgb(118,90,64)'; o.fillRect(x - 2, y - 2, 2, 3); }
  o.fillStyle = 'rgb(150,154,160)'; o.fillRect(tx - 5, ty - 2, 10, 4); o.fillStyle = 'rgb(60,62,70)'; o.fillRect(tx - 3, ty - 1, 6, 2);
  for (const q of World.poles) if (q.side === p.side && Math.abs(q.x - p.x) < 260 && q !== p) for (const off of [-2, 1]) { o.fillStyle = 'rgba(20,20,26,0.85)'; const m = Math.abs(q.x - tx); for (let i = 0; i <= m; i++) { const t = i / m, x = lerp(q.x, tx, t), y = lerp(q.y + off, ty, t) + 18 * 4 * t * (1 - t); o.fillRect(x, y, 1, 1); } }
  Dmg.arcs.push({ x: tx, y: ty, t: 14 }); say('tPoleSnap', 3.4); G.rep -= 0.75;
}

// cans: not solid, but they go flying
function cansStep(dt) {
  const P = Truck, sp = Math.abs(P.v);
  for (const c of World.cans) {
    if (!c.fly && sp > 0.6 && Math.abs(c.x + c.n * 4 - P.x) < 70) {
      const pts = truckPts(P.x, P.y, P.th, P.ang); if (pts.some(([x, y]) => x > c.x - 3 && x < c.x + c.n * 8 + 3 && y > c.y - 3 && y < c.y + 12)) {
        c.fly = []; for (let k = 0; k < c.n; k++) { const a = P.th + (Math.random() - 0.5) * 1.6; c.fly.push({ x: c.x + k * 8, y: c.y, vx: Math.cos(a) * sp * PXM * (1 + Math.random() * 0.6), vy: Math.sin(a) * sp * PXM * (1 + Math.random() * 0.6) + (Math.random() - 0.5) * 60, r: Math.random() * TAU, vr: (Math.random() - 0.5) * 18, lid: Math.random() < 0.7 }); }
        puff('trash', c.x + c.n * 4, c.y + 4, 14, sp * PXM * 0.7, 1.4); Audio.clang(); rumble(0.15, 0.3, 90); G.st.cans = (G.st.cans || 0) + c.n; if (Math.random() < 0.5) say('tCans', 1.6);
      }
    }
    if (c.fly) for (const f of c.fly) { f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; const k = Math.pow(0.08, dt); f.vx *= k; f.vy *= k; f.vr *= k; f.y = clamp(f.y, Y.face + 2, Y.bot - 10); }
  }
}
function drawCans(cam) {
  for (const c of World.cans) {
    if (c.x < cam - 120 || c.x > cam + VW + 120) continue;
    if (!c.fly) { for (let k = 0; k < c.n; k++) { const x = c.x - cam + k * 8, y = c.y + (k % 2) * 3; ctx.fillStyle = 'rgba(10,14,30,0.35)'; ctx.fillRect(x + 2, y + 2, 7, 7); ctx.fillStyle = 'rgb(120,124,130)'; ctx.fillRect(x, y, 7, 7); ctx.fillStyle = 'rgb(170,174,182)'; ctx.fillRect(x + 1, y + 1, 5, 5); ctx.fillStyle = 'rgb(236,242,250)'; ctx.fillRect(x + 1, y + 1, 5, 2); } continue; }
    for (const f of c.fly) { ctx.save(); ctx.translate(f.x - cam + 4, f.y + 4); ctx.rotate(f.r); ctx.fillStyle = 'rgba(10,14,30,0.35)'; ctx.fillRect(-3, -2, 10, 7); ctx.fillStyle = 'rgb(120,124,130)'; ctx.fillRect(-5, -4, 10, 7); ctx.fillStyle = 'rgb(160,164,172)'; ctx.fillRect(-4, -3, 8, 2); ctx.fillStyle = 'rgb(40,40,44)'; ctx.fillRect(4, -3, 1, 5); ctx.restore(); if (f.lid) { ctx.fillStyle = 'rgb(150,154,162)'; ctx.fillRect(f.x - cam + 10 + Math.sin(f.r) * 6, f.y - 2, 6, 6); } }
  }
}

// heat, ice, arcing wires: called once a frame from update
function dmgTick(dt) {
  const P = Truck, D = P.dmg; cansStep(dt);
  if (!G.modal && !(G.skip > 0) && !easy()) {
    if (D.front > 0.2 && !P.cooked) P.heat = Math.min(1, P.heat + (D.front - 0.2) * 0.02 * (0.4 + P.gasNow + (P.down ? 0.3 : 0)) * dt);
    if (P.heat >= 1 && !P.cooked) { G.modal = { kind: 'heat', sel: 0 }; P.v *= 0.3; Audio.hiss(); rumble(0.6, 0.3, 300); }
  }
  if ((P.heat > 0.7 || P.cooked) && Math.random() < dt * 14) { const c = Math.cos(P.th), s = Math.sin(P.th); G.parts.push({ kind: 'steam', x: P.x + c * 36, y: P.y + s * 36, vx: c * 10 + (Math.random() - 0.5) * 16, vy: s * 10 - 14, t: 1.2, t0: 1.2 }); }
  for (const i of Dmg.ices) { if (i.r < i.max) i.r += dt * 2.2; if (i.src && Math.random() < 0.9) puff('water', i.src.x, i.src.y, 3, 90, 0.5);
    i.melt = (i.melt || 0) + dt; if (i.melt > 0.4) { i.melt = 0; const S = Snow, r = Math.ceil(i.r / CS); for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const k = cellAt(i.x + dx * CS * 1.4, i.y + dy * CS * 0.8); if (k >= 0 && !S.M[k] && dx * dx + dy * dy <= r * r) S.D[k] = Math.min(S.D[k], 0.4); } } }
  for (const a of Dmg.arcs) { a.t -= dt; if (Math.random() < dt * 3) { a.flash = 0.12; Audio.zap(); puff('spark', a.x, a.y, 6, 60, 0.35); } a.flash = Math.max(0, (a.flash || 0) - dt); }
  Dmg.arcs = Dmg.arcs.filter((a) => a.t > 0);
}
const iceAt = (x, y) => !easy() && Dmg.ices.some((i) => Math.hypot(x - i.x, y - i.y) < i.r);
const lightI = (k) => { const d = Truck.dmg[k]; return d >= 0.5 ? 0 : d > 0.2 ? (Math.random() < 0.08 ? 0.25 : 0.8) : 1; };

// ── drawing ──
function drawDamageGround(cam) {   // after the snow, before the cars
  for (const i of Dmg.ices) { const x = i.x - cam; if (x < -80 || x > VW + 80) continue; ctx.fillStyle = 'rgba(84,118,150,0.75)'; ctx.beginPath(); ctx.ellipse(x, i.y, i.r * 1.4, i.r * 0.8, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(150,190,225,0.6)'; ctx.beginPath(); ctx.ellipse(x - i.r * 0.2, i.y - i.r * 0.15, i.r * 0.9, i.r * 0.45, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(235,245,255,0.85)'; for (let k = 0; k < 7; k++) ctx.fillRect(x - i.r + k * i.r / 3.5, i.y - 4 + (k % 3) * 4, i.r / 4, 1); }
  for (const d of Dmg.decals) {
    const x = d.x - cam; if (x < -40 || x > VW + 40) continue; const r = mulberry(d.r);
    if (d.kind === 'crack') { ctx.fillStyle = 'rgba(30,20,18,0.85)'; let px = x, py = d.y; for (let k = 0; k < 4 + d.l * 5; k++) { ctx.fillRect(px | 0, py | 0, 1, 1); px += (r() - 0.5) * 3; py += (r() - 0.5) * 3; } if (d.l >= 2) { ctx.fillStyle = 'rgba(160,90,70,0.9)'; ctx.fillRect(x - 2, d.y - 1, 4, 3); } if (d.l === 3) { ctx.fillStyle = 'rgba(70,40,30,0.9)'; ctx.fillRect(x - 4, d.y - 3, 8, 6); ctx.fillStyle = 'rgba(190,120,90,0.9)'; for (let k = 0; k < 5; k++) ctx.fillRect(x + (r() - 0.5) * 16, d.y + (d.side === 'n' ? 6 : -6) + (r() - 0.5) * 6, 2, 2); } }
    else if (d.kind === 'milk') { ctx.fillStyle = 'rgba(250,250,244,0.9)'; ctx.beginPath(); ctx.ellipse(x, d.y + 6, 10 + d.l * 4, 4 + d.l, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(140,200,140,0.9)'; for (let k = 0; k < 4; k++) ctx.fillRect(x + (r() - 0.5) * 20, d.y + 4 + (r() - 0.5) * 6, 2, 3); }
    else if (d.kind === 'branch') { ctx.fillStyle = 'rgb(60,44,34)'; let px = x - 10, py = d.y; for (let k = 0; k < 22; k++) { ctx.fillRect(px | 0, py | 0, 2, 2); px += 1; py += (r() - 0.5) * 2; if (k % 6 === 3) ctx.fillRect(px, py - 3, 1, 3); } }
  }
  for (const h of World.hydrants) { const x = h.x - cam; if (x < -10 || x > VW + 10 || !h.dmg) continue;
    if (h.sheared) { ctx.fillStyle = 'rgb(60,60,64)'; ctx.fillRect(x - 3, h.y - 3, 7, 7); ctx.fillStyle = 'rgb(30,30,34)'; ctx.fillRect(x - 1, h.y - 1, 3, 3); ctx.save(); ctx.translate(x + 9, h.y + (h.y < 260 ? -8 : 8)); ctx.rotate(1.2); ctx.fillStyle = 'rgb(180,36,32)'; ctx.fillRect(-3, -4, 7, 9); ctx.restore(); }
    else if (h.tilt) { ctx.save(); ctx.translate(x, h.y); ctx.rotate(h.tilt); ctx.fillStyle = 'rgb(150,28,28)'; ctx.fillRect(-4, -4, 8, 8); ctx.fillStyle = 'rgb(214,48,40)'; ctx.fillRect(-3, -3, 6, 6); ctx.fillStyle = 'rgb(240,230,220)'; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); }
  }
}
function drawCarMarks(c, x) {
  if (!c.marks) return; for (const m of c.marks) { const r = mulberry(m.r * 1e6 | 0), mx = x + m.x, my = c.y + m.y;
    if (m.l === 1) { ctx.fillStyle = 'rgba(220,226,232,0.9)'; for (let k = 0; k < 6; k++) ctx.fillRect(mx - 3 + k, my + (r() - 0.5) * 2, 1, 1); }
    else if (m.l === 2) { ctx.fillStyle = 'rgba(20,20,26,0.55)'; ctx.fillRect(mx - 4, my - 2, 8, 4); ctx.fillStyle = 'rgba(220,226,232,0.85)'; ctx.fillRect(mx - 3, my - 1, 6, 1); }
    else { ctx.fillStyle = 'rgba(14,14,18,0.75)'; ctx.beginPath(); ctx.moveTo(mx - 7, my - 5); ctx.lineTo(mx + 6, my - 3); ctx.lineTo(mx + 3, my + 5); ctx.lineTo(mx - 6, my + 4); ctx.fill(); ctx.fillStyle = 'rgba(230,240,250,0.9)'; const wx = x + (c.w || 40) * 0.55, wy = c.y + (c.h || 20) / 2; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ctx.fillRect(wx + Math.cos(a) * (2 + r() * 4), wy + Math.sin(a) * (2 + r() * 3), 1, 1); } }
  }
}
function drawTruckDamage() {   // inside drawTruck's transform
  const P = Truck, D = P.dmg;
  for (const d of P.dents) { ctx.fillStyle = 'rgba(16,14,18,' + (0.35 + d.l * 0.15) + ')'; ctx.fillRect(d.x - d.l, d.y - 1, 1 + d.l * 2, 2); ctx.fillStyle = 'rgba(210,214,220,0.8)'; ctx.fillRect(d.x - d.l + 1, d.y - 1, d.l, 1); }
  if (D.front > 0.25) { ctx.fillStyle = 'rgba(16,14,18,0.6)'; ctx.fillRect(TRK.L / 2 - 4, -8, 3, 16 * Math.min(1, D.front)); }
  for (const [k, y] of [['lightL', -14], ['lightR', 10]]) if (D[k] >= 0.5) { ctx.fillStyle = 'rgb(30,30,36)'; ctx.fillRect(31, y, 3, 4); ctx.fillStyle = 'rgb(200,220,240)'; ctx.fillRect(32, y + 1, 1, 1); }
}
function drawBladeShape(lift, col, hi, lo) {   // the moldboard, bowed and nicked by what it hit
  const D = Truck.dmg, bow = D.blade * 5, x0 = -2 - lift * 0.3;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, -18.5); ctx.lineTo(x0 + 5, -18.5); ctx.lineTo(x0 + 5 + bow, 0); ctx.lineTo(x0 + 5, 18.5); ctx.lineTo(x0, 18.5); ctx.lineTo(x0 + bow, 0); ctx.fill();
  ctx.fillStyle = hi; ctx.fillRect(x0 + 3 + bow * 0.5, -18.5, 1, 37); ctx.fillStyle = lo; ctx.fillRect(x0 - 1, -18.5, 1, 37);
  if (D.blade > 0.15) { const r = mulberry(7); ctx.fillStyle = 'rgb(40,34,24)'; for (let k = 0; k < D.blade * 8; k++) ctx.fillRect(x0 + 4 + bow * 0.4, -17 + r() * 34, 2, 2); }
}
function drawDamageParts(cam) {   // under the lighting: dust, chips, snow, trash, water, steam
  for (const p of G.parts) { const a = clamp(p.t / (p.t0 || 1), 0, 1), x = p.x - cam;
    if (p.kind === 'dust') { ctx.fillStyle = `rgba(170,110,90,${a})`; ctx.fillRect(x, p.y, 2, 2); }
    else if (p.kind === 'chip') { ctx.fillStyle = `rgba(130,96,64,${a})`; ctx.fillRect(x, p.y, 2, 1); }
    else if (p.kind === 'snow') { ctx.fillStyle = `rgba(245,248,255,${a})`; ctx.fillRect(x, p.y, 2, 2); }
    else if (p.kind === 'trash') { ctx.fillStyle = `rgba(${200 + (p.x * 7 % 50)},${190 + (p.y * 3 % 40)},170,${a})`; ctx.fillRect(x, p.y, 3, 2); }
    else if (p.kind === 'steam') { ctx.fillStyle = `rgba(220,224,232,${a * 0.6})`; const s = 3 + (1 - a) * 8; ctx.fillRect(x - s / 2, p.y - s / 2, s, s); }
  }
}
function drawDamageLights(l, cam) {   // in the light buffer: flickering lamps, arcing wires
  for (const p of World.poles) if (p.flick && !p.down && (Math.sin(G.t * 23 + p.x) > 0.2 || Math.random() < 0.15)) { const L = poleLamp(p), x = L.x - cam; if (x < -160 || x > VW + 160) continue; l.globalCompositeOperation = 'difference'; lampG(l, x, L.y, 150, [0.82, 0.88, 1.0], 0.62); l.globalCompositeOperation = 'lighter'; }
  for (const a of Dmg.arcs) if (a.flash > 0) { const g = l.createRadialGradient(a.x - cam, a.y, 0, a.x - cam, a.y, 120); g.addColorStop(0, 'rgba(170,200,255,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); l.fillStyle = g; l.fillRect(a.x - cam - 120, a.y - 120, 240, 240); }
}
function drawDamageGlow(cam) {   // above the lighting: sparks, glass, the words
  for (const p of G.parts) { const a = clamp(p.t / (p.t0 || 1), 0, 1), x = p.x - cam;
    if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,${200 + 55 * a | 0},${120 * a | 0},${a})`; ctx.fillRect(x, p.y, 2, 1); }
    else if (p.kind === 'glass') { ctx.fillStyle = `rgba(210,236,255,${a})`; ctx.fillRect(x, p.y, 1, 1); }
    else if (p.kind === 'water') { ctx.fillStyle = `rgba(190,220,250,${a * 0.75})`; ctx.fillRect(x, p.y, 2, 2); }
  }
  for (const a of Dmg.arcs) if (a.flash > 0) { ctx.fillStyle = 'rgba(220,235,255,0.95)'; let px = a.x - cam, py = a.y; for (let k = 0; k < 10; k++) { ctx.fillRect(px, py, 2, 2); px += (Math.random() - 0.5) * 8; py += (Math.random() - 0.5) * 8; } }
  for (const p of G.parts) if (p.kind === 'dtxt') { const a = clamp(p.t / 0.5, 0, 1), y = p.y - (p.t0 - p.t) * 16; ctx.globalAlpha = a; ctx.font = `900 ${[0, 15, 18, 22][p.l]}px ${UIF}`; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillText(p.s, p.x - cam + 2, y + 2); ctx.fillStyle = ['', '#ffd23f', '#ff9a4a', '#ff5a4a'][p.l]; ctx.fillText(p.s, p.x - cam, y); ctx.textAlign = 'left'; ctx.globalAlpha = 1; }
}
// the little truck in the corner, only once something is hurt
const dmgCol = (d) => d < 0.12 ? '#5d6b7c' : d < 0.35 ? '#ffd23f' : d < 0.65 ? '#ff9a4a' : '#ff5a4a';
function truckIcon() {
  const P = Truck, D = P.dmg; if (!PART_KEYS.some((k) => D[k] > 0.04) && P.heat < 0.05) return;
  const x0 = 12, y0 = VH - 150; panel(x0, y0, 196, 52, 0.8);
  const bx = x0 + 16, by = y0 + 14;
  ctx.fillStyle = dmgCol(D.body); ctx.fillRect(bx, by, 64, 24); ctx.fillStyle = '#0c111a'; ctx.fillRect(bx + 20, by + 3, 14, 18);
  ctx.fillStyle = dmgCol(D.engine); ctx.fillRect(bx + 40, by + 4, 12, 16);
  ctx.fillStyle = dmgCol(D.front); ctx.fillRect(bx + 54, by + 3, 6, 18);
  ctx.fillStyle = dmgCol(D.lightL); ctx.fillRect(bx + 61, by + 1, 3, 4); ctx.fillStyle = dmgCol(D.lightR); ctx.fillRect(bx + 61, by + 19, 3, 4);
  ctx.fillStyle = dmgCol(D.steer); ctx.fillRect(bx + 44, by - 3, 10, 3); ctx.fillRect(bx + 44, by + 24, 10, 3);
  ctx.fillStyle = dmgCol(D.mount); ctx.fillRect(bx + 65, by + 10, 7, 4);
  ctx.fillStyle = dmgCol(D.blade); ctx.fillRect(bx + 73, by - 4, 4, 32);
  // temperature
  if (!easy() && (D.front > 0.2 || P.heat > 0.05 || P.cooked)) { const tx = x0 + 104, w = 80; ctx.fillStyle = '#2a3440'; ctx.fillRect(tx, y0 + 32, w, 8); ctx.fillStyle = P.heat > 0.8 || P.cooked ? '#ff5a4a' : P.heat > 0.5 ? '#ff9a4a' : '#7cc0ff'; ctx.fillRect(tx, y0 + 32, w * clamp(P.cooked ? 1 : 0.35 + P.heat * 0.65, 0, 1), 8); txt(Math.round(82 + (P.cooked ? 1 : P.heat) * 40) + ' °C', tx, y0 + 18, 15, '#f4f7fa', 'left', 800, MONO); }
}
// the bill the garage will send, part by part
function garage() { const D = Truck.dmg; return PART_KEYS.filter((k) => D[k] > 0.03).map((k) => { const p = PARTS[k], d = D[k]; return { k, d, cost: easy() ? 0 : Math.round(p.h * d * MECH + (d >= p.at ? p.part : 0)) }; }); }
const garageTotal = () => garage().reduce((a, g) => a + g.cost, 0);
const truckCond = () => 1 - PART_KEYS.reduce((a, k) => a + Truck.dmg[k], 0) / PART_KEYS.length;

function heatInput(inp) {
  const M = G.modal, P = Truck;
  const choose = (k) => {
    if (k === 0) { G.skip = 15; G.skipWhy = T('h1')[0].slice(2) + '…'; P.heat = 0.15; }
    else if (k === 1) { G.skip = 45; G.skipWhy = T('h2')[0].slice(2) + '…'; G.cash -= 22; G.st.repairs += 22; P.dmg.front = Math.min(P.dmg.front, 0.15); P.heat = 0; }
    else { P.cooked = true; P.dmg.engine = Math.max(P.dmg.engine, 0.6); P.heat = 1; setTimeout(() => toast(T('tCooked'), 2.6), 200); Audio.thump(1); Audio.sub(50, 30, 0.7, 0.9); }
    G.modal = null; Audio.blip();
  };
  if (inp.e.up) M.sel = (M.sel + 2) % 3; if (inp.e.down) M.sel = (M.sel + 1) % 3;
  if (inp.e.x) choose(Input.last === 'pad' ? 0 : M.sel); else if (inp.e.o) choose(1); else if (inp.e.sq) choose(2);
}
// the knock log and the garage estimate, for the pause menu and the report
function carnetPanel(x, y, w, h) {
  panel(x, y, w, h, 0.97); txt(T('carnet'), x + 24, y + 26, 15, '#ffd23f', 'left', 800, MONO);
  const L = G.st.log.slice(-13), cw = w * 0.56;
  if (!L.length) txt(T('noHits'), x + 24, y + 64, 16, '#9aa6c8');
  L.forEach((e, i) => { const yy = y + 60 + i * 24; txt(clock(e.min), x + 24, yy, 14, '#9aa6c8', 'left', 700, MONO); txt(T('lv')[e.l].replace(' !', '').replace('!', ''), x + 96, yy, 14, ['', '#ffd23f', '#ff9a4a', '#ff5a4a'][e.l], 'left', 800); txt(T('what')[e.type], x + 186, yy, 14, '#f4f7fa'); txt(Math.round(e.kmh) + ' km/h', x + cw - 74, yy, 14, '#9aa6c8', 'right', 700, MONO); txt(e.claim ? money(-e.claim) : '', x + cw - 4, yy, 14, '#ff8a7e', 'right', 800, MONO); });
  const gx = x + cw + 20; ctx.fillStyle = '#3d4a58'; ctx.fillRect(gx - 10, y + 44, 2, h - 70);
  txt(T('truckT'), gx, y + 26, 13, '#ffd23f', 'left', 800, MONO);
  const D = Truck.dmg, G2 = Object.fromEntries(garage().map((g) => [g.k, g.cost]));
  PART_KEYS.forEach((k, i) => { const yy = y + 60 + i * 30; txt(T('part')[k], gx, yy - 4, 13, '#d6dee8'); ctx.fillStyle = '#2a3440'; ctx.fillRect(gx, yy + 6, 120, 5); ctx.fillStyle = dmgCol(D[k]); ctx.fillRect(gx, yy + 6, 120 * D[k], 5); txt(G2[k] ? money(-G2[k]) : easy() && D[k] > 0.03 ? '—' : T('ok'), x + w - 22, yy + 2, 13, G2[k] ? '#ff8a7e' : easy() && D[k] > 0.03 ? '#9aa6c8' : '#7cf59a', 'right', 800, MONO); });
  txt(T('rGarage'), gx, y + h - 40, 15, '#9aa6c8'); txt(money(-garageTotal()), x + w - 22, y + h - 40, 16, '#ff8a7e', 'right', 800, MONO);
}
