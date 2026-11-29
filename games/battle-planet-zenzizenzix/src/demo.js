// ============================================================================
// THE ATTRACT DEMO — two computer warriors show off on random screens of random worlds.
// The "show-off" brain below plays like a kid who knows every move: charges in, chains
// combos, jump-kicks, throws the furniture, fires the special the moment it is full.
// It never fights a boss: a segment stops before any boss zone.
// ============================================================================
const SHOW = { m: [{}, {}], fc: 0 };
const sgnD = v => v > 0 ? 1 : v < 0 ? -1 : 0;
function demoBlank() { return { tap: 0, x: 0, z: 0, j: false, a: false, s: false, c: false, start: false, cmd: 0, noTap: false }; }
function demoFoes() { return enemies.filter(e => !e.dead && e.state !== 'pile' && e.state !== 'drop' && e.state !== 'arrive' && !e.under && e.x > camX - 10 && e.x < camX + VW + 10 && e.state !== 'kneel' && e.state !== 'escape'); }
function demoInput(i) {
  const p = players[i], inp = demoBlank(), M = SHOW.m[i]; if (!p) return inp;
  if (M.macro && M.macro.length) return Object.assign(inp, M.macro.shift());
  if (p.ko > 0 || p.fall > 0) return inp;
  const R = Math.random, foes = demoFoes(), other = players[1 - i];
  // holding something: throw it at the nearest goon in line
  if (p.hold) { const e = foes[0]; if (e) { const s = sgnD(e.x - p.x) || p.face; if (Math.abs(e.z - p.z) > 6) inp.z = sgnD(e.z - p.z); else if (p.face !== s) inp.x = s * .2; else if (!p.lift && !p.throwing) inp.a = true; } else inp.a = !p.lift && !p.throwing; return inp; }
  if (!foes.length) {   // nobody to hit: stroll on, side by side, hop the holes
    inp.x = 1; if (Math.abs(p.z - (40 + i * 40)) > 10) inp.z = sgnD(40 + i * 40 - p.z);
    if (p.y <= 0 && ground(p.x + 22, p.z) < -900) inp.j = true;
    if (Math.abs(p.x - (M.lx ?? p.x)) < .3) { M.blk = (M.blk || 0) + 1; if (M.blk > 14) { inp.j = true; inp.z = (M.blk >> 4) % 2 ? 1 : -1; } } else M.blk = 0; M.lx = p.x;
    return inp; }
  // pick a target: the nearest, but not the one the partner is already pounding (spread the show)
  const score = e => Math.abs(e.x - p.x) + Math.abs(e.z - p.z) * 1.6 + (other && foes.length > 1 && Math.abs(e.x - other.x) < 40 && Math.abs(e.z - other.z) < 14 ? 60 : 0);
  const e = foes.reduce((a, b) => score(b) < score(a) ? b : a), dx = e.x - p.x, dz = e.z - p.z, adx = Math.abs(dx), s = sgnD(dx) || p.face, reach = reachOf(p);
  // a piece of furniture next to us and a goon in line: pick it up (throws look great)
  if (!M.itemCD || SHOW.fc > M.itemCD) { const b = BREAK.find(b => !b.broken && !b.held && !b.thrown && b.size !== 'l' && Math.abs(b.x - p.x) < 40 && Math.abs(b.z - p.z) < 14); if (b && R() < .5 && adx > 60) { M.itemCD = SHOW.fc + 400; const bs = sgnD(b.x - p.x) || 1; M.macro = [...Array(8).fill({ x: bs * .6, z: sgnD(b.z - p.z) }), { a: true }]; return inp; } }
  // the special, as soon as it is full and there is someone to blow away
  if (p.meter >= 100 && p.sp <= 0 && foes.filter(o => Math.abs(o.x - p.x) < 140 && Math.abs(o.z - p.z) < 40).length >= 1 && R() < .08) { inp.s = true; return inp; }
  // a wind-up aimed at us: dodge back (double-tap away) — looks slick
  if (e.state === 'wind' && adx < 70 && Math.abs(dz) < 16 && R() < .35) { M.macro = [{ tap: -s }, {}, {}, { tap: -s }]; return inp; }
  // charge in from mid-range (double-tap toward)
  if (adx > 90 && adx < 200 && Math.abs(dz) < 10 && p.face === s && R() < .05) { M.macro = [{ tap: s }, {}, {}, { tap: s }, ...Array(6).fill({ x: s })]; return inp; }
  // a jump kick from a little way off
  if (adx > reach + 10 && adx < reach + 60 && Math.abs(dz) < 10 && p.face === s && R() < .04) { M.macro = [{ j: true, x: s }, { x: s }, { x: s }, { x: s }, { x: s, a: true }, { x: s }, { x: s }]; return inp; }
  // walk into reach and chain the combo: hit, hit, finisher
  if (adx > reach - 2) inp.x = s; else if (adx < 8) inp.x = -s; else if (p.face !== s) inp.x = s * .2;
  if (Math.abs(dz) > 5) inp.z = sgnD(dz);
  if (adx <= reach + 4 && Math.abs(dz) < 11 && p.face === s && p.atk <= 0) { M.chain = (M.chain || 0) + 1; if (M.chain <= 3) inp.a = SHOW.fc % 4 === 0; else if (M.chain > 9) M.chain = 0; }
  if (Math.abs(p.x - (M.lx ?? p.x)) < .3 && inp.x) { M.blk = (M.blk || 0) + 1; if (M.blk > 18) inp.j = true; } else M.blk = 0; M.lx = p.x;
  if (inp.x && p.y <= 0 && ground(p.x + inp.x * 20, p.z) < -900) inp.j = true;
  return inp;
}

// ---- the demo runner: a random world, a random (non-boss) screen, a random pair, straight into a fight ----
const DEMO_LV = [0, 1, 2, 4, 5];
function demoPickLevel() { const pool = DEMO_LV.filter(l => l !== ATT.lastLv && LEVELS[l]); return pool[Math.floor(Math.random() * pool.length)]; }
function demoStart() {
  const lv = ATT.nextLv ?? demoPickLevel(); ATT.nextLv = null; ATT.lastLv = lv; ATT.demoN++;
  const ids = shuffled(WARRIORS.map(w => w.id)), [a, b] = ids;
  LEVEL = lv; SCREENS = LEVELS[lv].screens; CPU = false; DEBUG.god = true; PAIR = [a, b];
  const pool = SCREENS.map((s, i) => i).filter(i => i < SCREENS.length - 1 && !SCREENS[i].sky && SCREENS[i].zones && SCREENS[i].zones.some(z => !z.boss));
  const si = pool[Math.floor(Math.random() * pool.length)] ?? 0;
  players = [makePlayer(0, wById(a)), makePlayer(1, wById(b))]; WORLD.levelDone = false; runT = 0; barSaid = true; endT = 0; LASTBOSS = null; WORLD.calve = null; WORLD.oscarDownT = 0; WORLD.dark = 0;
  loadScreen(si); bannerClear();
  const zi = Math.max(0, scr.zones.findIndex(z => !z.boss)), Z = scr.zones[zi]; WORLD.zoneIdx = zi;
  camX = Math.max(0, Z.cam - 150); for (const p of players) { p.x = camX + 90 + p.i * 50; p.z = 40 + p.i * 40; p.y = Math.max(0, ground(p.x, p.z)); p.safe = [p.x, p.z]; p.meter = 70 + p.i * 30; }
  SHOW.m = [{}, {}]; SHOW.fc = 0; QUIPS.length = 0; DLG.q = []; DLG.cur = null; DLG.blocking = false; INKFX = []; paused = false;
  STATE = 'attract'; musicPlay(LEVELS[lv].id); musicDuck(.75); ambStart(LEVELS[lv].id);
  ATT.dT = 0; ATT.cap = null; ATT.prevSp = [0, 0]; ATT.prevCombo = [0, 0]; ATT.prevFF = [0, 0]; ATT.dur = ATT.demoN % 2 ? 17 : 15;
}
function demoStop() { if (DUO.on) duoEnd(); DEBUG.god = false; enemies = []; fx = []; INKFX = []; QUIPS.length = 0; CAM.slow = 0; HITSTOP = 0; WORLD.dark = 0; }
function bannerClear() { try { banners.length = 0; } catch (e) {} }
// returns true when the segment is over (time up, or the screen's fights done and the next zone is the boss's)
function demoFrame(dt) {
  SHOW.fc++; ATT.dT += dt;
  for (const p of players) { p.meter = Math.min(100, p.meter + dt * 14); if (p.hp < hpMax(p.w) * .5) p.hp = hpMax(p.w); }   // the show must go on: meters fill fast, nobody stays hurt
  const Z = scr.zones[WORLD.zoneIdx]; if (!DUO.on && zoneState === 'idle' && Z && Z.boss && camX >= Z.cam - 140) return true;   // stop at the boss's door
  if (fadeTo !== null) return true;   // walked off the screen
  if (!DUO.on && ATT.dT > 4 && duoReady(players[0]) && Math.random() < .03) duoStart(players[0], players[1]);   // show the pair combo off when it's there
  update(dt * GAME_SPEED); render();
  // callouts: specials, combos, friendly fire
  players.forEach((p, i) => { if (p.sp > 0 && !ATT.prevSp[i]) { const c = SP_CAP[p.w.id]; if (c) demoCap(c[LANG === 'fr' ? 0 : 1], WCOL[p.w.id][0]); slowMo(.5); camPunch(p.x, p.z, 30, .12); }
    if (p.combo >= 3 && ATT.prevCombo[i] < 3) demoCap(p.combo >= 5 ? (LANG === 'fr' ? 'SUPER COMBO ! LE DENTIER TIENT !' : 'SUPER COMBO! DENTURES HOLDING!') : 'COMBO !', '#ffd23f');
    if (p.ff > ATT.prevFF[i]) demoCap(LANG === 'fr' ? 'TIR AMI ! … OUPS.' : 'FRIENDLY FIRE! … OOPS.', '#ff8a6a');
    ATT.prevSp[i] = p.sp > 0 ? 1 : 0; ATT.prevCombo[i] = p.combo; ATT.prevFF[i] = p.ff; });
  out.setTransform(2, 0, 0, 2, 0, 0);
  if (ATT.cap && ATT.cap.t < 1.3) { const c = ATT.cap, s = c.t < .15 ? easeOutBack(c.t / .15) : 1; c.t += dt; out.save(); out.translate(480, 230); out.rotate(-.1); out.scale(s, s); bigText(c.txt, 0, 0, 44, c.col); out.restore(); }
  demoBadge(out, time); out.setTransform(1, 0, 0, 1, 0, 0);
  return ATT.dT > ATT.dur && !DUO.on;
}
function demoCap(txt, col) { if (ATT.cap && ATT.cap.t < .6) return; ATT.cap = { txt, col, t: 0 }; }
