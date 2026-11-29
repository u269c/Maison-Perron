// ============================================================================
// DUO — the pair combo (Nov 28). Both meters full, standing close, BOTH press special within 0.2 s:
// freeze frame, the two names storm across the screen, the combo's name stamps on, then the pair rushes the
// nearest group together: a flurry of alternating hits in slow motion, both leap, both crash down, shockwave.
// About ten seconds, start to finish. A lone press waits 0.2 s for the partner, then fires the normal special.
// With the computer partner, it joins in when it can.
// ============================================================================
const DUO = { on: false, t: 0, a: null, b: null, tg: [], name: null, hits: 0, words: [], fin: false };
const DUO_WIN = .2, DUO_T = 10;
// pair names and battle cries (review/title/dialogue.md); any other pair gets a generic title
const DUO_PAIRS = {
  'bernache+soldier': [['L’ESCADRON HONK', 'HONK SQUADRON'], { soldier: ['À mon signal !', 'On my signal!'], bernache: ['HONK !', 'HONK!'] }, ['… C’était le signal !', '…That was the signal!']],
  'marge+ruby': [['LE RAPPEL FOUDROYANT', 'THUNDER ENCORE'], { ruby: ['Un, deux, trois…', 'One, two, three…'], marge: ['…BIG BERTHA !', '…BIG BERTHA!'] }],
  'cyborg+demi': [['CHAUD-FROID-CHAUD', 'HOT-COLD-HOT'], { demi: ['Grillés ou surgelés ?', 'Grilled or frozen?'], cyborg: ['Les deux.', 'Both.'] }],
  'magneto+raccoon': [['LA POUBELLE AIMANTÉE', 'MAGNET DUMPSTER'], { magneto: ['Je les rassemble !', 'I round ’em up!'], raccoon: ['Je les ramasse !', 'I pick ’em clean!'] }],
  'doc+papi': [['LA CLINIQUE DES MARÉES', 'TIDAL CLINIC'], { papi: ['De mon temps…', 'In my day…'], doc: ['Chut. Je recouds.', 'Hush. I’m stitching.'] }],
  'amiral+spora': [['LA BORDÉE CHAMPIGNON', 'MUSHROOM BROADSIDE'], { amiral: ['Feu à volonté !', 'Fire at will!'], spora: ['Nous sommes à bord. Toutes.', 'We’re aboard. All of us.'] }]
};
// every pair's move name, in two halves that storm in from either side and slam together (FR, EN)
const DUO_MOVES = {
  'amiral+bernache': [['BORDÉE', 'DE HONK'], ['HONK', 'BROADSIDE']], 'amiral+cyborg': [['CANONNADE', 'DE LAVE'], ['LAVA', 'CANNONADE']], 'amiral+demi': [['FLOTTE', 'FEU-GLACE'], ['FIRE-AND-ICE', 'FLEET']],
  'amiral+doc': [['RECOUSEZ', 'LE PONT !'], ['STITCH', 'THE DECK!']], 'amiral+magneto': [['ARMADA', 'DE FER'], ['IRON', 'ARMADA']], 'amiral+marge': [['BORDÉE', 'BIG BERTHA'], ['BIG BERTHA', 'BROADSIDE']],
  'amiral+papi': [['MARÉE HAUTE,', 'HAUTE MER'], ['HIGH TIDE,', 'HIGH SEAS']], 'amiral+raccoon': [['CHALOUPE', 'À RÉACTION'], ['ROCKET', 'ROWBOAT']], 'amiral+ruby': [['BORDÉE', 'TONNERRE'], ['THUNDER', 'BROADSIDE']],
  'amiral+soldier': [['TOUS SUR LE PONT !', 'CHAAARGEZ !'], ['ALL HANDS!', 'CHAAARGE!']], 'amiral+spora': [['BORDÉE', 'CHAMPIGNON'], ['MUSHROOM', 'BROADSIDE']],
  'bernache+cyborg': [['SÉISME', 'HONK'], ['HONK', 'QUAKE']], 'bernache+demi': [['HONK CHAUD,', 'HONK FROID'], ['HOT HONK,', 'COLD HONK']], 'bernache+doc': [['HONK', 'ET SUTURE'], ['HONK', 'AND STITCH']],
  'bernache+magneto': [['MIGRATION', 'MAGNÉTIQUE'], ['MAGNETIC', 'MIGRATION']], 'bernache+marge': [['LARSEN', 'DE HONK'], ['HONK', 'FEEDBACK']], 'bernache+papi': [['ON DESCEND', 'AU SUD !'], ['FLY SOUTH', 'FOR WINTER!']],
  'bernache+raccoon': [['PIQUÉ', 'DE POUBELLE'], ['DUMPSTER', 'DIVE-BOMB']], 'bernache+ruby': [['HONK', 'TONNERRE'], ['THUNDER', 'HONK']], 'bernache+soldier': [['HONK HONK', 'BOUM !'], ['HONK HONK', 'BOOM!']],
  'bernache+spora': [['VOLÉE', 'DE SPORES'], ['SPORE', 'FLOCK']],
  'cyborg+demi': [['CHAUD-FROID', '-CHAUD'], ['HOT-COLD', '-HOT']], 'cyborg+doc': [['RAPIÉCER', 'ET ÉCRASER'], ['PATCH', 'AND CRUSH']], 'cyborg+magneto': [['SLAM', 'FERRAILLE'], ['SCRAP METAL', 'SLAM']],
  'cyborg+marge': [['LAVE', 'À FOND'], ['LAVA', 'LOUD']], 'cyborg+papi': [['LENT', 'ET ÉCRASANT'], ['SLOW', 'AND STOMPY']], 'cyborg+raccoon': [['TOUR', 'DE FUSÉE'], ['SHOULDER', 'ROCKET RIDE']],
  'cyborg+ruby': [['ROCK', 'VOLCANIQUE'], ['VOLCANO', 'ROCK']], 'cyborg+soldier': [['ÉCRASE !', 'ÉCRAAASE !'], ['CRUSH!', 'CRUUUSH!']], 'cyborg+spora': [['MAGMA', 'CHAMPIGNON'], ['MUSHROOM', 'MAGMA']],
  'demi+doc': [['COMPRESSE CHAUDE,', 'COMPRESSE FROIDE'], ['HOT PACK,', 'ICE PACK']], 'demi+magneto': [['FUSION', 'MAGNÉTIQUE'], ['MAGNETIC', 'MELTDOWN']], 'demi+marge': [['TOURNÉE', 'FEU ET GLACE'], ['FIRE AND ICE', 'WORLD TOUR']],
  'demi+papi': [['MARÉES', 'FUMANTES'], ['STEAMY', 'TIDES']], 'demi+raccoon': [['SLOCHE', 'À RÉACTION'], ['ROCKET', 'SLUSHIE']], 'demi+ruby': [['VERGLAS', 'TONNERRE'], ['THUNDER', 'SLEET']],
  'demi+soldier': [['TERRE BRÛLÉE,', 'TERRE GELÉE'], ['SCORCHED EARTH,', 'FROZEN EARTH']], 'demi+spora': [['CHAMPIGNONS', 'GRILLÉS'], ['ROASTED', 'MUSHROOMS']],
  'doc+magneto': [['POINTS', 'D’ACIER'], ['STEEL', 'STITCHES']], 'doc+marge': [['PANSEMENT', 'BIG BERTHA'], ['BANDAGE', 'BIG BERTHA']], 'doc+papi': [['CLINIQUE', 'DES MARÉES'], ['TIDAL', 'CLINIC']],
  'doc+raccoon': [['PREMIERS SOINS', 'EN ORBITE'], ['FIRST AID', 'FROM ORBIT']], 'doc+ruby': [['SOLO', 'DÉFIBRILLATEUR'], ['DEFIBRILLATOR', 'SOLO']], 'doc+soldier': [['SUTURE', 'ET CHARGE'], ['STITCH', 'AND CHARGE']],
  'doc+spora': [['QUATRE MILLE', 'POINTS DE SUTURE'], ['FOUR THOUSAND', 'STITCHES']],
  'magneto+marge': [['MÉTAL', 'LOURD'], ['HEAVY', 'METAL']], 'magneto+papi': [['PAPI', 'DE FER'], ['IRON', 'GRANDPA']], 'magneto+raccoon': [['POUBELLE', 'AIMANTÉE'], ['MAGNET', 'DUMPSTER']],
  'magneto+ruby': [['AIMANT', 'FOUDROYANT'], ['LIGHTNING', 'MAGNET']], 'magneto+soldier': [['MARTEAU-PILON', 'DE FER'], ['IRON', 'PILEDRIVER']], 'magneto+spora': [['SPORES', 'ROUILLÉES'], ['RUSTY', 'SPORES']],
  'marge+papi': [['MONTE LE SON,', 'PAPI !'], ['TURN IT UP,', 'GRANDPA!']], 'marge+raccoon': [['ROADIE', 'À RÉACTION'], ['ROCKET', 'ROADIE']], 'marge+ruby': [['RAPPEL', 'FOUDROYANT'], ['THUNDER', 'ENCORE']],
  'marge+soldier': [['FORT', 'ET PLUS FORT'], ['LOUD', 'AND LOUDER']], 'marge+spora': [['MOSH PIT', 'DE SPORES'], ['SPORE', 'MOSH PIT']],
  'papi+raccoon': [['NAVETTE', 'DE L’ÂGE D’OR'], ['GOLDEN AGE', 'SPACE SHUTTLE']], 'papi+ruby': [['SURF', 'ET TONNERRE'], ['SURF', 'AND THUNDER']], 'papi+soldier': [['DANS MON', 'TEMPS !'], ['BACK IN', 'MY DAY!']],
  'papi+spora': [['MARÉE', 'CHAMPIGNON'], ['MUSHROOM', 'TIDE']],
  'raccoon+ruby': [['ROCK', 'FUSÉE'], ['ROCKET', 'ROCK']], 'raccoon+soldier': [['FRAPPE', 'AÉRIENNE !'], ['AIR', 'STRIKE!']], 'raccoon+spora': [['CHAMPIGNON', 'DE L’ESPACE'], ['SPACE', 'FUNGUS']],
  'ruby+soldier': [['UN, DEUX,', 'CHAAARGEZ !'], ['ONE, TWO,', 'CHAAARGE!']], 'ruby+spora': [['ORAGE', 'DE SPORES'], ['SPORE', 'STORM']], 'soldier+spora': [['4001', 'SOLDATS !'], ['4,001', 'SOLDIERS!']]
};
const DUO_WORDS = ['BAM !', 'POW !', 'KRAK !', 'WHAM !', 'ZING !', 'PAF !', 'BONK !', 'VLAN !', 'SPLOK !', 'KA-POW !'];
const DUO_CRY = [['ENSEMBLE !', 'TOGETHER!'], ['MAINTENANT !', 'NOW!']];
function fitText(txt, x, y, size, maxW, col) { out.font = `900 ${size}px Impact, "Arial Black", sans-serif`; const w = out.measureText(txt).width; bigText(txt, x, y, w > maxW ? size * maxW / w : size, col); }
function duoKey(a, b) { return [a, b].sort().join('+'); }
function duoReady(p) { const q = players[1 - p.i]; return q && p.meter >= 100 && q.meter >= 100 && p.ko <= 0 && q.ko <= 0 && p.fall <= 0 && q.fall <= 0 && !p.hold && !q.hold && p.state !== 'special' && q.state !== 'special'
  && Math.abs(p.x - q.x) < 150 && Math.abs(p.z - q.z) < 50 && !DUO.on && !scr.sky && duoTargets(p, q).length > 0; }
function duoTargets(p, q) { const mx = (p.x + q.x) / 2, mz = (p.z + q.z) / 2, foes = enemies.filter(e => !e.dead && !e.heldBy && !e.under && e.state !== 'pile' && e.state !== 'drop' && e.state !== 'arrive' && e.state !== 'escape' && e.state !== 'kneel' && !(e.inv > 5) && e.type !== 'mmf' && e.x > camX && e.x < camX + VW);
  if (!foes.length) return []; const c = foes.reduce((a, b) => Math.abs(b.x - mx) + Math.abs(b.z - mz) < Math.abs(a.x - mx) + Math.abs(a.z - mz) ? b : a);
  return foes.filter(e => Math.abs(e.x - c.x) < 180 && Math.abs(e.z - c.z) < 60).slice(0, 6); }
// called on a special press; true = held back (waiting for the partner, or the duo started)
function duoPress(p) { if (!duoReady(p)) return false; const q = players[1 - p.i];
  p.duoT = time; if (q.duoT && time - q.duoT <= DUO_WIN) { duoStart(players[0], players[1]); return true; }
  p.duoWait = true; if (CPU && p.i === 0) q.duoJoin = time + .08 + Math.random() * .08;   // the computer partner joins in, a beat late
  return true; }
// every frame: a lone press past the window becomes the normal special; the computer partner's answer
function duoTick() { if (DUO.on) return; for (const p of players) { if (p.duoJoin && time >= p.duoJoin) { p.duoJoin = 0; const q = players[1 - p.i]; if (q.duoWait && time - q.duoT <= DUO_WIN + .2 && duoReady(p)) { q.duoWait = false; duoStart(players[0], players[1]); return; } }
  if (p.duoWait && time - p.duoT > DUO_WIN) { p.duoWait = false; if (p.meter >= 100 && p.state !== 'special' && p.ko <= 0) special(p); } } }
function duoStart(a, b) { const tg = duoTargets(a, b); if (!tg.length) return; a.duoWait = b.duoWait = false; a.duoT = b.duoT = 0;
  const key = duoKey(a.w.id, b.w.id), P = DUO_PAIRS[key];
  Object.assign(DUO, { on: true, t: 0, a, b, tg, hits: 0, words: [], fin: false, P, mv: DUO_MOVES[key] || [['DOUBLE', 'IMPACT !'], ['DOUBLE', 'IMPACT!']], c: Math.max(camX + 130, Math.min(camX + VW - 130, tg.reduce((s, e) => s + e.x, 0) / tg.length)), cz: tg.reduce((s, e) => s + e.z, 0) / tg.length,
    home: [[a.x, a.z], [b.x, b.z]], nextHit: 3.2 });
  for (const p of [a, b]) { p.meter = 0; p.inv = 12; p.atk = 0; p.dash = 0; p.dodge = 0; p.vx = 0; p.vy = 0; p.duo = { sc: { k: 'st', s: 0 } }; }
  try { RUM.special(0); RUM.special(1); drum('crash', SND.now(), 1); selRallySound(a.w.id); } catch (e) {}
  WORLD.flash = 1; DUOSLOW = 1; }
let DUOSLOW = 1;   // a time scale the update reads
const easeIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
function duoUpdate(dt) {
  const D = DUO, a = D.a, b = D.b; D.t += dt; const t = D.t;
  for (const e of enemies) if (!e.dead) { e.stun = Math.max(e.stun || 0, .25); if (e.state === 'wind' || e.state === 'strike') e.state = 'hurt'; }   // the world holds its breath
  // 0–2.4 s: frozen. The heroes square up where they stand.
  if (t < 2.4) { for (const p of [a, b]) p.duo = { sc: { k: 'sp', s: Math.min(.3, t / 8) } }; return; }
  // 2.4–3.2 s: the rush, both dashing to either side of the group
  if (t < 3.2) { const u = easeIO((t - 2.4) / .8); [a, b].forEach((p, k) => { const side = k ? 1 : -1, tx = D.c + side * 70, tz = D.cz + (k ? 10 : -10); p.x = D.home[k][0] + (tx - D.home[k][0]) * u; p.z = D.home[k][1] + (tz - D.home[k][1]) * u; p.y = 0; p.face = -side; p.duo = { sc: { k: 'st', s: 0 }, dash: true }; }); if (Math.floor(t * 30) % 3 === 0) for (const p of [a, b]) puff(p.x, p.z, 2, 0, .8); return; }
  // 3.2–7.0 s: the flurry. Every 0.3 s, one of them blinks to a target's side and strikes; the goons juggle.
  if (t < 7) {
    if (t >= D.nextHit) { D.nextHit += .3; const k = D.hits % 2, p = k ? b : a, live = D.tg.filter(e => !e.dead), e = live[(D.hits >> 1) % Math.max(1, live.length)] || live[0];
      if (e) { const side = (D.hits >> 1) % 2 ? 1 : -1, R = reachOf(p) * .8; p.x = Math.max(camX + 50, Math.min(camX + VW - 50, e.x + side * R)); p.z = e.z; p.y = 0; p.face = -side; p.duo = { sc: { k: 'c', i: D.hits % 3, s: 0 }, t0: t };
        hitEnemy(e, .6, -side, p, .35); e.y = Math.max(e.y, 6); e.vy = 160; e.stun = .6; HITSTOP = .045; camPunch(e.x, e.z, 30, .1); WORLD.shake = Math.max(WORLD.shake || 0, 2);
        D.words.push({ text: DUO_WORDS[(D.hits * 7) % DUO_WORDS.length], x: e.x - camX, y: sy(e.z, 50), t: 0, rot: (Math.random() - .5) * .5, col: k ? '#8ad8ff' : '#ffb0d0' }); D.hits++; } }
    for (const p of [a, b]) if (p.duo && p.duo.t0 !== undefined) p.duo.sc = { k: 'c', i: p.duo.sc.i, s: Math.min(1, (t - p.duo.t0) / .28) };
    for (const e of D.tg) if (!e.dead) { e.x += (D.c + (e.x > D.c ? 30 : -30) - e.x) * Math.min(1, dt * 1.5); if (e.y > 0) { e.vy = (e.vy || 0) - 520 * dt; e.y = Math.max(0, e.y + e.vy * dt); } }   // the juggle, drifting into one pile
    return; }
  // 7.0–8.6 s: both leap high over the group, hang, then crash down together
  if (t < 8.6) { const u = (t - 7) / 1.6; [a, b].forEach((p, k) => { const side = k ? 1 : -1; p.x = D.c + side * (40 - u * 22); p.z = D.cz; p.y = u < .7 ? Math.sin(u / .7 * Math.PI / 2) * 150 : 150 * (1 - Math.pow((u - .7) / .3, 2)); p.y = Math.max(0, p.y); p.face = -side;
      p.duo = { sc: u < .7 ? { k: 'sp', s: .2 + u * .4 } : { k: 'c', i: 2, s: Math.min(1, (u - .7) / .3) } }; });
    for (const e of D.tg) if (!e.dead) { e.vy = (e.vy || 0) - 520 * dt; e.y = Math.max(0, e.y + e.vy * dt); }
    return; }
  // 8.6 s: the impact
  if (!D.fin) { D.fin = true; WORLD.flash = 1; WORLD.shake = 6; HITSTOP = .18; camPunch(D.c, D.cz, 20, .2); try { drum('crash', SND.now(), 1); drum('kick', SND.now(), 1); RUM.special(0); RUM.special(1); } catch (e) {}
    for (let k = 0; k < 3; k++) puff(D.c + (k - 1) * 30, D.cz, 10, 0, 2.2); inkAccent(D.c, D.cz, 30);
    D.tg.forEach((e, k) => { if (e.dead) return; const dir = Math.sign(e.x - D.c) || (k % 2 ? 1 : -1), big = e.type === 'boss' || e.type === 'oscar' || e.type === 'calve' || (typeof W4BIG !== 'undefined' && W4BIG[e.type]) || e.max > 40;
      e.stun = 0; e.inv = 0; hitEnemy(e, big ? Math.max(3, e.max * .22) : 99, dir, k % 2 ? b : a, 2.4); }); }
  // 8.6–10 s: back to back, the dust settling
  [a, b].forEach((p, k) => { p.y = 0; p.face = k ? 1 : -1; p.x = D.c + (k ? 14 : -14); p.duo = { sc: { k: 'st', s: 0 } }; });
  if (t >= DUO_T) duoEnd(); }
function duoEnd() { const D = DUO; D.on = false; DUOSLOW = 1; for (const p of [D.a, D.b]) { p.duo = null; p.inv = 1.2; p.safe = [p.x, p.z]; } for (const e of enemies) e.stun = 0; }
// the overlay: letterbox, the names storming across, the title stamp, the cries, the hit words, the DUO stamp
function duoOverlay() { const D = DUO, t = D.t, L = LANG === 'fr' ? 0 : 1, a = D.a, b = D.b;
  out.setTransform(2, 0, 0, 2, 0, 0);
  const lb = t < .4 ? t / .4 : t > 9.5 ? (10 - t) / .5 : 1, bar = 58 * Math.max(0, lb); out.fillStyle = '#05030a'; out.fillRect(0, 0, 960, bar); out.fillRect(0, 540 - bar, 960, bar);
  if (t < .3) { out.fillStyle = `rgba(255,255,255,${1 - t / .3})`; out.fillRect(0, 0, 960, 540); }
  if (t < 2.4) { out.fillStyle = 'rgba(14,6,24,.35)'; out.fillRect(0, bar, 960, 540 - bar * 2);   // the freeze: speed lines boiling around the pair
    const cx = ((a.x + b.x) / 2 - camX) * 1.5, cy = sy((a.z + b.z) / 2, 40) * 1.5; out.save(); out.strokeStyle = 'rgba(255,250,230,.75)'; for (let k = 0; k < 36; k++) { const ang = k / 36 * Math.PI * 2 + Math.floor(t * 15) * .13, r0 = 160 + (k * 37 % 60); out.lineWidth = 1 + k % 3; out.beginPath(); out.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0 * .6); out.lineTo(cx + Math.cos(ang) * (r0 + 300), cy + Math.sin(ang) * (r0 + 300) * .6); out.stroke(); } out.restore();
    const storm = (txt, col, y, dir, t0) => { const u = Math.max(0, Math.min(1, (t - t0) / 1.5)), e = u < .3 ? easeOutExpo(u / .3) * .5 : u < .7 ? .5 + (u - .3) * .05 : .52 + easeIO((u - .7) / .3) * .48, x = dir > 0 ? -400 + e * 1760 : 1360 - e * 1760;
      out.save(); out.translate(x, y); out.transform(1, 0, -.25, 1, 0, 0); out.font = '900 64px Impact, "Arial Black", sans-serif'; const w = out.measureText(txt).width + 60;
      out.fillStyle = '#120a14'; out.fillRect(-w / 2 - 8, -44, w + 16, 88); out.fillStyle = col; out.fillRect(-w / 2, -38, w, 76); out.fillStyle = 'rgba(255,255,255,.6)'; for (let k = 0; k < 4; k++) out.fillRect(-w / 2 - 80 - k * 40 * dir, -30 + k * 18, 60, 5);
      out.textAlign = 'center'; out.textBaseline = 'middle'; out.lineWidth = 10; out.strokeStyle = '#120a14'; out.strokeText(txt, 0, 2); out.fillStyle = '#fff'; out.fillText(txt, 0, 2); out.restore(); };
    storm(D.mv[L][0], '#ff4f8a', 170, 1, .35); storm(D.mv[L][1], '#3a8aff', 290, -1, .55);   // the move's name, in two halves
    if (t > 1.5) { const cu = easeOutBack(Math.min(1, (t - 1.5) / .25)); out.save(); out.translate(480, 420); out.rotate(-.05); out.scale(cu, cu); burst(out, 0, 0, 380, 70, 20, t, '#ffd23f', '#120a14', 6); fitText(D.mv[L].join(' '), 0, 4, 48, 700, '#e8302a'); out.restore(); }
    if (t > .9 && t < 2.4) { const cr = D.P && D.P[1], la = cr && cr[a.w.id] ? cr[a.w.id][L] : DUO_CRY[0][L], lb2 = cr && cr[b.w.id] ? cr[b.w.id][L] : DUO_CRY[1][L]; BALLOON_K = 1.5;
      balloon(out, 4, la, 120, 420, 1, true, 200, 1); if (t > 1.3) balloon(out, 4, lb2, 840, 420, -1, true, 200, 1); BALLOON_K = 1; } }
  for (const w of D.words) { w.t += FRAME_DT; if (w.t > .7) continue; const s = w.t < .1 ? easeOutBack(w.t / .1) : 1; out.save(); out.translate(w.x * 1.5, w.y * 1.5); out.rotate(w.rot); out.scale(s, s); out.globalAlpha = Math.min(1, (.7 - w.t) * 4); bigText(w.text, 0, 0, 42, w.col); out.restore(); }
  if (t > 2.4 && t < 8.6) {   // the rush and the flurry: a vignette in the hitter's colour, impact frames, the hit counter
    const k = DUO.hits % 2, col = k ? '58,138,255' : '255,79,138', g = out.createRadialGradient(480, 290, 140, 480, 290, 560); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(${col},.55)`); out.fillStyle = g; out.fillRect(0, bar, 960, 540 - bar * 2);
    if (HITSTOP > 0 && DUO.hits % 3 === 0) { out.fillStyle = 'rgba(255,255,255,.55)'; out.fillRect(0, bar, 960, 540 - bar * 2); }
    if (t > 3.2) { const n = D.hits; bigText(`${n} ${L ? 'HITS' : 'COUPS'} !`, 900, 150, 34 + Math.min(18, n), '#ffd23f', 'right'); } }
  if (t > 8.6) { const u = Math.min(1, (t - 8.6) / .25), s = easeOutBack(u) * (1 + Math.max(0, .2 - (t - 8.6)) * 2); out.save(); out.translate(480, 230); out.rotate(-.08); out.scale(s, s); burst(out, 0, 0, 260, 120, 16, t * .5, '#fff36a', '#120a14', 7); bigText('DUO !', 0, 6, 110, '#e8302a'); out.restore();
    if (t > 9) fitText(D.mv[L].join(' '), 480, 340, 32, 820, '#fff'); }
  out.setTransform(1, 0, 0, 1, 0, 0); }
