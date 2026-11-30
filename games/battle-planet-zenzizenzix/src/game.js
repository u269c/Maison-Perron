// =====================================================================
// Battle Planet ZenzizenziX — the game. Core: screens, waves, fighters,
// friendly fire, enemies, dialogue hooks, the comic print pipeline and the HUD.
// =====================================================================
const VW = 640, VH = 360, FLOOR = 212, DEPTH = 122, GRAV = 760, SPR = 1.3;
const WORLD = { zoneIdx: 0, zoneWave: 0, flash: 0, shake: 0, boss: null, levelDone: false };
let LANG = (() => { try { return localStorage.getItem('bp-lang') || 'fr'; } catch (e) { return 'fr'; } })();
const T = {
  fr: { get level() { return { soif: 'DE SOIF', bouldaire: 'BOULDAIRE', tour: 'LA TOUR', zombimare: 'ZOMBIMARE', eprouvette: 'ÉPROUVETTE' }[LEVELS[LEVEL].id] || 'HAVRE'; }, screen: 'Écran', p1: 'J1', p2: 'J2', ready: 'PRÊT', special: 'SPÉCIAL', paused: 'PAUSE', fell: 'PLOUF !', ff: 'TIR AMI !', dodge: 'ESQUIVE !', counter: 'CONTRÉ !', ffc: 'Tirs amis', ko: 'K.O. !', up: 'RELÈVE-TOI !', go: 'GO', left: 'ennemis', wipe: 'K.O. TOUS LES DEUX — ON RECOMMENCE L\'ÉCRAN', wipe1: 'K.O. — ON RECOMMENCE L\'ÉCRAN', cpu: 'ORDI', done: 'NIVEAU 1 TERMINÉ', flee: 'Je reviendrai !', time: 'Temps', again: 'R pour rejouer', reroll: 'Deux nouveaux guerriers', lang: 'English', boss: 'Lord Villen-Hüüs',
    help: '<b>J1</b> <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> bouger · <kbd>Espace</kbd> sauter · <kbd>F</kbd> frapper · <kbd>G</kbd> spécial · <kbd>Q</kbd> changer · <b>double avant</b> charge · <b>double arrière</b> esquive', help2: '<b>J2</b> <kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd><kbd>↓</kbd> · <kbd>Maj droite</kbd> sauter · <kbd>K</kbd> frapper · <kbd>L</kbd> spécial · <kbd>P</kbd> changer', help3: 'Manettes : appuie sur un bouton (1re manette = J1, 2e = J2) · ✕ sauter · □ frapper · ○ spécial · Select changer · <kbd>Échap</kbd> pause · <kbd>N</kbd> écran suivant (test)' },
  en: { get level() { return { soif: 'DE SOIF', bouldaire: 'BOULDAIRE', tour: 'THE TOWER', zombimare: 'ZOMBIMARE', eprouvette: 'ÉPROUVETTE' }[LEVELS[LEVEL].id] || 'HAVRE'; }, screen: 'Screen', p1: 'P1', p2: 'P2', ready: 'READY', special: 'SPECIAL', paused: 'PAUSED', fell: 'SPLASH!', ff: 'FRIENDLY FIRE!', dodge: 'DODGED!', counter: 'COUNTERED!', ffc: 'Friendly fire', ko: 'K.O.!', up: 'GET UP!', go: 'GO', left: 'enemies', wipe: 'BOTH DOWN — RESTARTING THE SCREEN', wipe1: 'K.O. — RESTARTING THE SCREEN', cpu: 'CPU', done: 'LEVEL 1 COMPLETE', flee: 'I\'ll be back!', time: 'Time', again: 'R to play again', reroll: 'Two new warriors', lang: 'Français', boss: 'Lord Villen-Hüüs',
    help: '<b>P1</b> <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move · <kbd>Space</kbd> jump · <kbd>F</kbd> attack · <kbd>G</kbd> special · <kbd>Q</kbd> switch · <b>double-tap forward</b> charge · <b>double-tap back</b> dodge', help2: '<b>P2</b> <kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd><kbd>↓</kbd> · <kbd>Right Shift</kbd> jump · <kbd>K</kbd> attack · <kbd>L</kbd> special · <kbd>P</kbd> switch', help3: 'Gamepads: press any button (first = P1, second = P2) · ✕ jump · □ attack · ○ special · Select switch · <kbd>Esc</kbd> pause · <kbd>N</kbd> next screen (testing)' }
};
/*WARRIORS*/

// ---- canvas: low-res game buffer scaled up crisp, HUD text at screen resolution
const HI = 3, RW = VW * HI, RH = VH * HI;
const cv = document.getElementById('gl'), ocv = document.getElementById('ov'); cv.width = ocv.width = RW; cv.height = ocv.height = RH;
let out = ocv.getContext('2d');
const buf = document.createElement('canvas'); buf.width = VW; buf.height = VH; const gBuf = buf.getContext('2d'); let g = gBuf;
const mkHi = () => { const c = document.createElement('canvas'); c.width = RW; c.height = RH; return c; };
const bgH = mkHi(), fgH = mkHi(), bgX = bgH.getContext('2d'), fgX = fgH.getContext('2d');
let GL = null; try { GL = initGL(cv); } catch (e) { console.error(e); }
function resize() {}

// ---- sounds
let AC = null; const ac = () => (AC = AC || new (window.AudioContext || window.webkitAudioContext)());
function beep(f, d = .08, type = 'square', v = .05, slide = 0) { try { const a = ac(), o = a.createOscillator(), gn = a.createGain(); o.type = type; o.frequency.value = f; if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), a.currentTime + d); gn.gain.value = v; gn.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d); o.connect(gn).connect(typeof buses === 'function' ? buses().sfx : a.destination); o.start(); o.stop(a.currentTime + d); } catch (e) {} }
function noise(d = .2, v = .08) { try { SND.crash(Math.min(2.2, d * 3 + v * 4)); } catch (e) {} }   // crashes go through the layered crash (audio.js)
function rumble(i, s = .5, ms = 120) { if (typeof AUD !== 'undefined' && AUD.rumble === 'off') return; if (typeof AUD !== 'undefined' && AUD.rumble === 'light') s *= .4; try { const pad = typeof padOf === 'function' ? padOf(i) : null; pad && pad.vibrationActuator && pad.vibrationActuator.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: s * .7 }); } catch (e) {} }

// ---- world state
let scrIdx = 0, scr = null, camX = 0, lockCam = null, players = [], enemies = [], fx = [], banners = [], pops = [], time = 0, paused = false, fade = 0, fadeTo = null, wipeT = 0, goT = 0, runT = 0;
let zoneState = 'idle', waveIdx = 0, waveDelay = 0;
const sy = (z, y) => FLOOR + z - y;
function ground(x, z) { if (scr.sky) { let g0 = -999; for (const b of scr.boxes) if (x > b.x && x < b.x + b.w && z > b.z && z < b.z + b.d) g0 = Math.max(g0, b.h); return g0; } for (const h of scr.holes) if (x > h.x0 + 5 && x < h.x1 - 5) return -999; let gnd = 0; for (const b of scr.boxes) if (x > b.x && x < b.x + b.w && z > b.z && z < b.z + b.d) gnd = Math.max(gnd, b.h); return gnd; }
// anyone caught inside something solid (a wreck landing on them, a crate pushed onto them) steps out to the nearest free spot
function unstick(o) { const g = ground(o.x, o.z); if (!(g > 0 && o.y < g - 4 && blocked(o.x, o.z, o.y))) { o.stuckT = 0; return; } o.stuckT = (o.stuckT || 0) + FRAME_DT; if (o.stuckT < .15) return;
  for (let r = 6; r <= 200; r += 6) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r * .5;
    if (z < 1 || z > DEPTH - 1 || x < camX + 12 || x > camX + VW - 12) continue; if (!blocked(x, z, 0) && ground(x, z) === 0) { o.x = x; o.z = z; o.y = 0; o.vy = 0; o.stuckT = 0; puff(x, z, 3, 0); return; } } }
// after a fall: back to the last dry spot, but on screen (the camera clamp would push an off-screen spot back over the water),
// well clear of the edge, and on free ground; the nearest such spot if the last one doesn't qualify
function respawnSpot(p) {
  const L = Math.max(30, camX + 34), R = Math.min(scr.W - 30, camX + VW - 34);
  const ok = (x, z) => x >= L && x <= R && [-36, 0, 36].every(d => ground(x + d, z) > -900) && [-12, 12].every(d => ground(x, z + d) > -900 || z + d < 0 || z + d > DEPTH) && !blocked(x, z, Math.max(0, ground(x, z)));
  const x0 = Math.max(L, Math.min(R, p.safe[0])), z0 = p.safe[1];
  for (let r = 0; r <= VW; r += 12) for (const sd of r ? [1, -1] : [1]) for (const z of [z0, DEPTH * .5, DEPTH * .25, DEPTH * .75]) { const x = x0 + sd * r; if (ok(x, z)) return [x, z]; }
  return [x0, z0];
}
function blocked(x, z, y) { for (const b of scr.boxes) if (x > b.x - 3 && x < b.x + b.w + 3 && z > b.z - 2 && z < b.z + b.d + 2 && y < b.h - 3) return true; return false; }

function hpMax(w) { return 4 + w.st[0] * 2; }
function makePlayer(i, w) { return { i, w, x: 70 + i * 40, z: 50 + i * 30, y: 0, vy: 0, vx: 0, face: 1, hp: hpMax(w), meter: 50, atk: 0, combo: 0, comboT: 0, hitDone: false, walk: 0, inv: 0, safe: [70, 50], fall: 0, sp: 0, state: '', ko: 0, rev: 0, ff: 0, ffTaken: 0, dash: 0, dodge: 0, frozen: 0, rage: 0, tapDir: 0, tapT: -9, tapFace: 1, prevX: 0, dashHit: null }; }
function pick2() { const a = WARRIORS.slice().sort(() => Math.random() - .5); return [a[0], a[1]]; }
function banner(text, who, big, col) { banners.push({ text, who, t: big ? 1.6 : 1.2, big, col }); }
function pop(x, z, y, text, col) { pops.push({ x, z, y, text, col, t: 1 }); }

function loadScreen(i, keepPlayers) {
  scrIdx = i; scr = SCREENS[i]; BGP = []; if (!scr.L) { scr.build(); (scr.floorBuild || buildFloor)(scr); } else { scr.build(); } scr.boxes = scr.boxes.filter(b => !b.bk); initBreakables(scr); DECALS = []; WORLD.oscar = null; setScreen(scr.id);
  if (typeof musicPlay === 'function' && typeof LEVELS !== 'undefined' && MUSIC.on) musicPlay(LEVELS[LEVEL].id);   // a fresh screen (or a retry) drops back from the boss theme; it comes back when the boss arrives
  camX = 0; lockCam = null; enemies = []; fx = []; WORLD.zoneIdx = 0; WORLD.zoneWave = 0; WORLD.boss = null; zoneState = 'idle'; waveIdx = 0;
  for (const p of players) { p.x = 70 + p.i * 40; p.z = 50 + p.i * 30; p.y = 0; p.vy = 0; p.vx = 0; p.fall = 0; p.ko = 0; p.sp = 0; p.state = ''; p.inv = 1; if (!keepPlayers) p.hp = hpMax(p.w); p.safe = [p.x, p.z]; p.st = []; p.hold = null; }
  banner(`${T[LANG].screen} ${i + 1}/${SCREENS.length} · ${scr.name[LANG]}`, -1, true, '#ffe6a8');
}
function newGame(ws) { const [a, b] = ws || pick2(); players = [makePlayer(0, a), makePlayer(1, b)]; WORLD.levelDone = false; runT = 0; loadScreen(0); }
function cycle(p) { const i = WARRIORS.indexOf(p.w); let n = (i + 1) % WARRIORS.length; if (WARRIORS[n] === players[1 - p.i].w) n = (n + 1) % WARRIORS.length; p.w = WARRIORS[n]; p.hp = hpMax(p.w); p.meter = 100; beep(660, .06); banner(p.w.name, p.i); }

// ---- input
const keys = new Set(), pressed = new Set();
addEventListener('keydown', e => { if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (!keys.has(e.code)) pressed.add(e.code); keys.add(e.code); });
addEventListener('keyup', e => keys.delete(e.code));
const KB = [{ l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', j: 'Space', a: 'KeyF', s: 'KeyG', c: 'KeyQ' }, { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', d: 'ArrowDown', j: 'ShiftRight', a: 'KeyK', s: 'KeyL', c: 'KeyP' }];
// ---- gamepads: the first controller to press a button plays P1, the second P2.
// Slots are sticky: unplugging one controller never moves the other to a new player.
const SLOTS = [null, null], padPrev = [{}, {}];
const allPads = () => (navigator.getGamepads ? [...navigator.getGamepads()] : []).filter(Boolean);
function padName(pad) { const id = pad.id.toLowerCase(); if (/054c|dualsense|dualshock|playstation|wireless controller/.test(id)) return 'PlayStation'; if (/045e|xbox|xinput/.test(id)) return 'Xbox'; if (/057e|switch|pro controller|joy-con/.test(id)) return 'Switch'; if (/8bitdo/.test(id)) return '8BitDo'; return LANG === 'fr' ? 'manette' : 'controller'; }
function assignPads() {
  const pads = allPads();
  for (let i = 0; i < 2; i++) if (SLOTS[i] !== null && !pads.some(p => p.index === SLOTS[i])) { SLOTS[i] = null; banner(LANG === 'fr' ? `Manette J${i + 1} débranchée` : `P${i + 1} controller unplugged`, i); }
  for (const pad of pads) { if (SLOTS.includes(pad.index)) continue; const active = pad.buttons.some(b => b.pressed); const free = SLOTS.indexOf(null); if (free < 0 || !active) continue;
    SLOTS[free] = pad.index; padPrev[free] = Object.fromEntries(pad.buttons.map((x, n) => [n, x.pressed])); banner(LANG === 'fr' ? `J${free + 1} : ${padName(pad)} connectée` : `P${free + 1}: ${padName(pad)} connected`, free); rumble(free, .4, 150); beep(880, .08, 'triangle', .04); }
}
addEventListener('gamepadconnected', () => { /* picked up on its first button press */ });
addEventListener('gamepaddisconnected', () => assignPads());
const padOf = i => SLOTS[i] === null ? null : allPads().find(p => p.index === SLOTS[i]) || null;
// button layout: standard mapping, with a fallback for PlayStation pads that report a raw layout
function layout(pad) { const raw = pad.mapping !== 'standard', sony = /054c|dualsense|dualshock|playstation|wireless controller/i.test(pad.id);
  return raw && sony ? { jump: 1, attack: 0, special: 2, select: 8, start: 9 } : { jump: 0, attack: 2, special: 1, select: 8, start: 9 }; }
function readInput(i) {
  const k = KB[i]; const inp = { tap: pressed.has(k.r) ? 1 : pressed.has(k.l) ? -1 : 0, x: (keys.has(k.r) ? 1 : 0) - (keys.has(k.l) ? 1 : 0), z: (keys.has(k.d) ? 1 : 0) - (keys.has(k.u) ? 1 : 0), j: pressed.has(k.j), a: pressed.has(k.a), s: pressed.has(k.s), c: pressed.has(k.c), start: false, cmd: i === 0 ? ['Digit1', 'Digit2', 'Digit3', 'Digit4'].findIndex(d => pressed.has(d)) + 1 : 0 };
  const pad = padOf(i);
  if (pad) { const L = layout(pad), b = n => !!(pad.buttons[n] && pad.buttons[n].pressed), was = padPrev[i], edge = n => b(n) && !was[n];
    const dead = v => Math.abs(v) > .3 ? v : 0; let ax = dead(pad.axes[0] || 0), az = dead(pad.axes[1] || 0);
    let dx = (b(15) ? 1 : 0) - (b(14) ? 1 : 0), dz = (b(13) ? 1 : 0) - (b(12) ? 1 : 0);
    if (pad.mapping !== 'standard' && pad.axes.length > 9) { const h = pad.axes[9]; // D-pad reported as a "hat" axis: -1 up … 1 up-left, ~1.29 when released
      if (h >= -1.01 && h <= 1.01) { const d = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]][Math.round((h + 1) / 2 * 7)]; dx = dx || d[0]; dz = dz || d[1]; } }
    inp.x = inp.x || ax || dx; inp.z = inp.z || az || dz;
    inp.j = inp.j || edge(L.jump); inp.a = inp.a || edge(L.attack); inp.s = inp.s || edge(L.special); inp.c = inp.c || edge(L.select); inp.start = edge(L.start); if (i === 0) { const c = [4, 5, 6, 7].findIndex(edge); if (c >= 0) inp.cmd = c + 1; }
    padPrev[i] = Object.fromEntries(pad.buttons.map((x, n) => [n, x.pressed])); }
  return inp;
}

// =====================================================================
// COMBAT — friendly fire is ON: every attack and special hits your partner
// =====================================================================
function hitPlayer(t, dmg, dir, src) {
  if (DEBUG.god) { t.inv = Math.max(t.inv, .3); return false; }
  if (t.dodge > 0) { if (!t.dodged) { t.dodged = true; pop(t.x, t.z, t.y + 70, T[LANG].dodge, '#7dffc0'); RUM.dodge(t.i); SFX.dodged(t.x); t.meter = Math.min(100, t.meter + 5); } return false; }
  if (t.ko > 0 || t.inv > 0 || t.fall > 0) return false; const friendly = src && src.w && src !== t;
  if (dmg > 0 && !friendly && WORLD.boss && !WORLD.boss.dead && (!src || src === WORLD.boss)) {   // boss fights hit softer: every lost point is skipped now and then
    t.bossDebt = (t.bossDebt || 0) + dmg * (1 - BOSS_EASE.dmg); if (t.bossDebt >= 1) { t.bossDebt -= 1; dmg -= 1; } }
  if (dmg > 0 && !friendly) t.meter = Math.min(100, (t.meter || 0) + 4 * dmg);   // taking a hit fills the meter a bit (anger management)
  t.hp -= dmg; t.inv = .5; t.vx = dir * 150; jolt(t, -2.6, 1.8, (t.face === dir ? 3 : -4)); sparks(t.x, t.z, t.y + 40, dir, dmg >= 2); RUM.hit(t.i, dmg, friendly); t.hurtT = .35; t.hv = (Math.random() * 5) | 0; inkHit(t.x, t.z, t.y + 40, dmg >= 2 && !friendly, 'hurt');
  if (friendly) { src.ff++; t.ffTaken++; onFriendlyFire(src, t); pop(t.x, t.z, t.y + 70, T[LANG].ff, '#ffd23f'); SFX.impact(hitKind(src), .6, t.x); } else SFX.impact(src ? (src.look && WKIND[src.look.wpn]) || (src.type === 'brute' ? 'heavy' : 'punch') : 'zap', Math.min(1, dmg / 2 + .2), t.x);
  SFX.voice(t.w.id, t.hp <= 0 ? 'ko' : 'hurt', t.x);
  if (t.hp <= 0) { RUM.ko(t.i); crowdReact('cheer', t); t.hp = 0; t.ko = 8; t.rev = 0; t.state = ''; t.sp = 0; banner(T[LANG].ko + (friendly ? ' (' + T[LANG].ff.replace(/ ?!$/, '') + ')' : ''), t.i, false, friendly ? '#ffd23f' : null); noise(.25, .08); }
  return true;
}
const hitKind = src => src && src.w ? HKIND[src.w.id] || 'punch' : src && src.look ? WKIND[src.look.wpn] || 'punch' : 'punch';
function hitEnemy(e, dmg, dir, src, kb = 1) {
  if (src && src.w && CPU) dmg = buddyDmg(src, dmg);   // solo: the computer partner hits softer, and less when it's doing more than its share
  if (e.type === 'mmf') return mmfHit(e, dmg, dir, src); if (e.dead || e.inv > 0 || (e.under && e.state === 'under')) return false; if (e.type === 'calve' && !calveCanHit(e, src)) return false; e.hp -= dmg; e.flash = .14; jolt(e, -2.8 - dmg * .3, 1.8, e.face === dir ? 3 : -4.5); sparks(e.x, e.z, e.y + 40, dir, INK_STRONG); e.hv = (Math.random() * 5) | 0; inkHit(e.x, e.z, e.y + 40, INK_STRONG); if (Math.random() < .12 && e.type !== 'oscar') bark(e, 'hurt'); WORLD.shake = Math.max(WORLD.shake, 2);
  if (w4Hit(e, dmg, dir, src, kb)) return true;   // Zombimare (zombi.js)
  if (e.type === 'calve') { calveHit(e, src); e.vx = dir * 25 * kb; if (src && src.meter !== undefined) src.meter = Math.min(100, src.meter + 2.5); if (e.hp <= 0) calveDown(e); else { SFX.impact(hitKind(src), Math.min(1, dmg / 3 + .2), e.x); if (Math.random() < .3) SFX.goon(e, 'hurt'); } return true; }
  if (e.type === 'oscar') { oscarHit(e, src); e.vx = dir * 30 * kb; if (src && src.meter !== undefined) src.meter = Math.min(100, src.meter + 2.5); if (e.hp <= 0) { oscarDown(e); SFX.goon(e, 'down'); } else { SFX.impact(hitKind(src), Math.min(1, dmg / 3 + .2), e.x); if (Math.random() < .4) SFX.goon(e, 'hurt'); } return true; }
  // a soldier winding up an attack keeps going through ordinary hits: only a well-timed charge stops it
  if (e.state === 'wind' || e.state === 'strike' || e.type === 'boss' && e.dashT > 0) e.vx = dir * 40 * kb; else { e.vx = dir * 150 * kb; e.stun = e.type === 'brute' || e.type === 'boss' ? .12 : .28; e.state = 'hurt'; }
  if (src && src.meter !== undefined) src.meter = Math.min(100, src.meter + 2.5);
  if (e.type === 'boss' && e.hp < e.max * .4 && e.state !== 'escape') { e.state = 'escape'; e.inv = 99; onBossEscape(e); banner(T[LANG].flee, -1, true, '#ff8a6a'); beep(110, .8, 'sawtooth', .07, 200); return true; }
  if (e.hp <= 0) { onEnemyDown(e); e.dead = 1.2; e.vy = 180; e.y = Math.max(1, e.y); e.vx = dir * 200; e.launchBy = src && src.w ? src : null; if (!enemies.some(o => o !== e && !o.dead && o.type !== 'oscar')) { slowMo(.55); camPunch(e.x, e.z, 40, .07); WORLD.winT = 2.6; WORLD.hfDone = false; } noise(.15, .06); if (src) rumble(src.i, .3, 80); SFX.impact(hitKind(src), 1, e.x); SFX.goon(e, 'down'); } else { SFX.impact(hitKind(src), Math.min(1, dmg / 3 + (INK_STRONG ? .4 : 0)), e.x); if (Math.random() < .35) SFX.goon(e, 'hurt'); }
  return true;
}
// everyone a player's hit can reach: enemies and the partner
function victims(p, test) { const out = []; for (const e of enemies) if (!e.dead && test(e)) out.push([e, false]); const q = players[1 - p.i]; if (q.ko <= 0 && test(q)) out.push([q, true]); return out; }
function applyHit(p, list, dmg, kbFn) { for (const [o, isP] of list) { const dir = Math.sign(o.x - p.x) || p.face; if (isP) hitPlayer(o, dmg, dir, p); else hitEnemy(o, dmg, dir, p); if (kbFn) kbFn(o, isP); } }
const reachOf = p => (14 + p.w.st[3] * 5) * SPR, dmgOf = p => 1 + Math.floor(p.w.st[2] / 2);
function strike(p) {
  const S = p.cs || comboStep(p), R = reachOf(p) * S.reach, third = !!S.big, D = dmgOf(p) + S.dmg;
  const list = victims(p, o => Math.abs(o.z - p.z) < 14 && Math.abs(o.y - p.y) < 40 && (o.x - p.x) * p.face > -4 && Math.abs(o.x - p.x) < R);
  INK_STRONG = third; applyHit(p, list, D, null); INK_STRONG = false; comboStrike(p, list, R); hitBreakables(p, R, D);
  if (third) p.combo = 0;
}
const near = (p, r, dz = 60) => o => Math.abs(o.x - p.x) < r && Math.abs(o.z - p.z) < dz;
function special(p) {
  if (p.meter < 100) { beep(110, .05); return; } p.meter = 0; banner(p.w.sp, p.i, true); const f = p.face; INK_STRONG = true; inkAccent(p.x, p.z, p.y + 40); SPECIAL_T = .6; if (startSpecial(p)) return;
  switch (p.w.fx) {
    case 'broadside': for (let k = 0; k < 3; k++) fx.push({ k: 'ball', x: p.x + f * 12, z: p.z - 12 + k * 12, y: 22, vx: f * 380, t: .55, from: p, delay: k * .12, hit: new Set() }); fx.push({ k: 'smoke', x: p.x + f * 16, z: p.z, y: 22, t: .9, f }); noise(.4, .1); WORLD.shake = 6; break;
    case 'ampdive': p.vy = 300; p.state = 'dive'; p.sp = 2; break;
    case 'lavaroll': p.state = 'roll'; p.sp = .75; p.inv = .85; break;
    case 'stomp': p.state = 'roll'; p.sp = .55; p.inv = .65; p.after = 'shock'; break;
    case 'thunder': { const list = victims(p, near(p, 150, 50)).slice(0, 6); for (const [o, isP] of list) { fx.push({ k: 'bolt', x: o.x, z: o.z, t: .35 }); if (!isP) o.frozen = 1.4; } applyHit(p, list, 3); fx.push({ k: 'ring', x: p.x, z: p.z, max: 110, t: .5, col: '#9fd8ff' }); noise(.3, .1); WORLD.shake = 5; break; }
    case 'spores': { fx.push({ k: 'cloud', x: p.x + f * 50, z: p.z, t: 4.5, r: 90, from: p }); const q = players[1 - p.i]; if (q.ko <= 0 && near(p, 170, 70)(q)) q.hp = Math.min(hpMax(q.w), q.hp + 2); for (const e of enemies) if (!e.dead && near(p, 140, 70)(e)) e.frozen = 3; beep(440, .3, 'sine', .05, 200); break; }
    case 'magnet': for (const [o] of victims(p, near(p, 150, 50))) o.pull = { x: p.x + f * 26, z: p.z, t: .7 }; p.sp = .8; p.after = 'slam'; fx.push({ k: 'field', x: p.x, z: p.z, t: .8 }); beep(90, .6, 'sawtooth', .05, 300); break;
    case 'patch': { const q = players[1 - p.i]; fx.push({ k: 'kit', x: p.x, z: p.z, y: 24, t: .7, T: .7, to: q }); beep(660, .1, 'triangle'); break; }
    case 'flip': { p.fire = !p.fire; const list = victims(p, o => (o.x - p.x) * f > 0 && Math.abs(o.x - p.x) < 140 && Math.abs(o.z - p.z) < 30); for (const [o, isP] of list) { if (p.fire) { if (isP) hitPlayer(o, 2, f, p); else { o.burn = 3; hitEnemy(o, 2, f, p); } } else { o.frozen = 3; if (isP) { o.inv = 0; hitPlayer(o, 1, f, p); } } } fx.push({ k: 'stream', x: p.x, z: p.z, f, t: .5, fire: p.fire }); noise(.3, .07); break; }
    case 'honk': applyHit(p, victims(p, near(p, 140, 50)), 2, (o, isP) => { if (!isP && !['oscar', 'calve', 'mmf', 'boss'].includes(o.type)) o.flee = 3; o.vx = Math.sign(o.x - p.x) * 260; }); fx.push({ k: 'ring', x: p.x + f * 10, z: p.z, max: 140, t: .6, col: '#fff4d8' }); beep(330, .35, 'sawtooth', .09, -120); WORLD.shake = 5; break;
    case 'rocket': p.state = 'fly'; p.sp = 2.2; p.inv = 2.4; p.vy = 0; p.shots = 0; beep(200, .5, 'sawtooth', .04, 400); break;
    case 'rage': p.inv = 3; p.rage = 3; applyHit(p, victims(p, near(p, 140, 50)), 2, o => { o.vx = Math.sign(o.x - p.x) * 360; }); fx.push({ k: 'ring', x: p.x, z: p.z, max: 140, t: .5, col: '#ff4a2a' }); noise(.5, .1); WORLD.shake = 8; break;
  }
}

// =====================================================================
// ENEMIES — Villen-Hüüs's troops: troopers (melee), gunners (ranged),
// brutes (heavy), and the Lord himself on the last screen
// =====================================================================
// boss difficulty knob (Nov 2026 playtest: bosses felt too hard). hp scales the bosses' health, dmg the damage their fights deal;
// .85 × .85 ≈ .72 of the damage you take over a boss fight
const BOSS_EASE = { hp: .85, dmg: .85 };
const ETYPES = { trooper: { hp: 9, spd: 46, reach: 22, dmg: 1, wind: .38, cd: 1.1 }, gunner: { hp: 7, spd: 40, reach: 0, dmg: 1, wind: .55, cd: 2.2 }, brute: { hp: 26, spd: 26, reach: 32, dmg: 2, wind: .6, cd: 1.6 }, boss: { hp: 90, spd: 54, reach: 34, dmg: 2, wind: .45, cd: 1.0 } };
function spawn(type, from, k) {
  const T0 = ETYPES[type]; let x, z = 10 + Math.random() * (DEPTH - 20), y = 0, state = 'walk';
  if (from === 'R') x = camX + VW + 24 + k * 30; else if (from === 'L') x = camX - 24 - k * 30;
  else if (from === 'bar') { x = scr.barX || camX + VW * .8; }
  else if (from === 'drop') { const pts = scr.dropPoints ? scr.dropPoints() : [camX + VW / 2]; x = pts[k % pts.length] + (Math.random() - .5) * 60; y = 220; state = 'drop'; }
  else { x = camX + VW * .7; y = 260; state = 'arrive'; }
  const e = { type, x, z, y, vy: 0, vx: 0, hp: T0.hp, max: T0.hp, face: -1, walk: Math.random() * 6, state, t: 0, cd: 1 + Math.random(), flash: 0, frozen: 0, burn: 0, flee: 0, stun: 0, dead: 0, inv: 0, phase: 0 };
  e.look = type === 'boss' ? VILLEN : makeGoonLook(G_WEAP[type] ? type : 'trooper', SEEDN++); e.hv = 0; e.mv = 0; if (type === 'boss') { WORLD.boss = e; e.inv = 3; WORLD.bossHasGear = false; } soifSpawn(e, from); bouldSpawn(e, from); mmfSpawn(e); w4Spawn(e, from); enemies.push(e); if (type === 'oscar') { musicPlay('soif', true); if (STORY2) playLines(STORY2.oscar, false); }
}
function targetOf(e) { const alive = players.filter(p => p.ko <= 0 && p.fall <= 0); if (!alive.length) return null; return alive.reduce((a, p) => Math.hypot(p.x - e.x, (p.z - e.z) * 2) < Math.hypot(a.x - e.x, (a.z - e.z) * 2) ? p : a); }
// nobody stands inside anybody: a goon too close to a hero eases back to arm's length
function personalSpace(e) { if (e.dead || e.y > 2 || e.heldBy || e.state === 'strike' || e.state === 'drop' || e.type === 'oscar' || e.type === 'calve' || e.type === 'mmf') return;
  for (const q of players) { if (q.ko > 0 || q.y > 6 || Math.abs(q.z - e.z) > 9) continue; const d = e.x - q.x, m = e.type === 'brute' ? 26 : 22; if (Math.abs(d) < m) { const tx = q.x + (Math.sign(d) || -e.face) * m, nx = e.x + (tx - e.x) * .25; if (!blocked(nx, e.z, e.y)) e.x = nx; } } }
// once a goon has walked on screen it stays there: no getting knocked or walking off where nobody can reach it
const inView = (e, m = 24) => e.x > camX + m && e.x < camX + VW - m;
function keepOnScreen(e) { if (e.dead || e.flee > 0 || e.state === 'escape' || e.state === 'arrive' || e.state === 'drop' || e.heldBy) return;
  const lo = camX + 10, hi = camX + VW - 10; if (e.x > lo && e.x < hi) { e.onScr = true; return; }
  if (!e.onScr) { if (e.t > 1.2) { e.x += Math.sign(camX + VW / 2 - e.x) * Math.min(110, 40 + e.t * 30) * FRAME_DT; e.walk = (e.walk || 0) + FRAME_DT * 9; e.mv = 1; } return; }   // stragglers walk in: nobody fights from off screen
  e.x = Math.max(lo, Math.min(hi, e.x)); if (e.vx && Math.sign(e.vx) === (e.x <= lo ? -1 : 1)) e.vx = -e.vx * .3; }
function updateEnemy(e, dt) {
  e.flash = Math.max(0, e.flash - dt); e.t += dt; e.inv = Math.max(0, e.inv - dt); const T0 = ETYPES[e.type]; e.mv = 0;
  if (e.dead) { e.dead -= dt; if (e.dead <= 0) e.dead = -1; e.vy -= GRAV * dt; const wasUp = e.y > 0; e.y = Math.max(0, e.y + e.vy * dt); e.x += e.vx * dt; if (e.y > 0) e.vx *= Math.pow(.6, dt); else { e.vx *= Math.pow(.05, dt); if (Math.abs(e.vx) > 50 && Math.random() < dt * 20) puff(e.x, e.z, 1, -Math.sign(e.vx)); }
    if (wasUp && e.y === 0 && e.vy < -200 && !e.bnc) { e.bnc = 1; SFX.bodyfall(e.x, e.type === 'brute' ? 1.4 : 1); e.vy = -e.vy * .3; e.y = .5; puff(e.x, e.z, 4, 0, 1.2); jolt(e, 3, -3); WORLD.shake = Math.max(WORLD.shake, 2); } return; }
  if (e.type === 'mmf') { updateMMF(e, dt); return; }
  if (e.under && e.state !== 'under' && e.state !== 'dig') e.under = 0;   // knocked out of its tunnel (a hit, a stun, a special): it's above ground again
  if (e.state === 'drop') { e.vy -= GRAV * .5 * dt; e.y += e.vy * dt; if (e.y <= 0) { e.y = 0; e.vy = 0; e.state = 'walk'; WORLD.shake = Math.max(WORLD.shake, 2); } return; }
  if (e.state === 'arrive') { e.y = Math.max(0, e.y - 80 * dt); if (e.y <= 0) { e.state = 'walk'; banner(T[LANG].boss, -1, true, '#ff8a6a'); onBossArrive(e); } return; }
  if (e.state === 'escape') { e.y += 70 * dt; if (e.y > 300) { e.dead = .01; WORLD.boss = null; } return; }
  if (e.burn > 0) { e.burn -= dt; if (Math.random() < dt * 2) hitEnemy(e, 1, 0, null); }
  if (e.pull) { e.x += (e.pull.x - e.x) * dt * 6; e.z += (e.pull.z - e.z) * dt * 6; e.pull.t -= dt; if (e.pull.t <= 0) e.pull = null; }
  if (e.y > 0 || e.vy > 0) { e.vy -= GRAV * dt; e.y = Math.max(0, e.y + e.vy * dt); e.airT = (e.airT || 0) + dt; if (e.hop) e.x += e.hop * dt; if (e.y === 0 && !e.hop && e.vy < -230 && !e.bnc) { e.bnc = 1; e.vy = -e.vy * .28; e.y = .5; puff(e.x, e.z, 4, 0, 1.2); jolt(e, 3, -3); } else if (e.y === 0) { e.bnc = 0; if (e.airT > .25) jolt(e, 2.2, -2.4); e.vy = 0; if (e.hop) { e.hop = 0; e.airT = 0; dustAt(e.x, e.z); } if (e.airT > .25 && e.type !== 'boss' && e.type !== 'oscar') { e.getup = .6; dustAt(e.x, e.z); } e.airT = 0; } }
  if (e.getup > 0) { e.getup -= dt; return; }
  { const nx = e.x + e.vx * dt; if (!blocked(nx, e.z, e.y) || blocked(e.x, e.z, e.y)) e.x = nx; else e.vx = -e.vx * .2; } e.vx *= Math.pow(.03, dt); e.z = Math.max(0, Math.min(DEPTH, e.z));   // knock-backs bounce off walls and wrecks instead of going through
  if (e.frozen > 0) { e.frozen -= dt; return; }
  if (e.heldBy) return;
  if (foeStatusTick(e, dt)) return;   // poison mist and fizz on enemies (boom.js)
  if (e.stun > 0) { e.stun -= dt; if (e.stun <= 0 && e.state === 'hurt') e.state = 'walk'; return; }
  if (e.flee > 0 && (e.type === 'oscar' || e.type === 'calve' || W4BIG[e.type])) e.flee = 0;   // bosses never run off: a stale flee flag would also switch off keepOnScreen
  if (e.type === 'oscar') { e.y = 0; e.vy = 0; updateOscar(e, dt); return; }
  if (e.type === 'calve') { updateCalve(e, dt); return; }
  if (w4Update(e, dt)) return;   // Zombimare: minibosses, the priest, the bone piles (zombi.js)
  if (e.react && e.react.t > 0) { e.react.t -= dt; return; }
  const p = targetOf(e); if (!p) return; e.cd -= dt;
  if (e.flee > 0) { e.flee -= dt; const d = Math.sign(e.x - p.x) || 1; e.x += d * 70 * dt; e.face = d; e.walk += dt * 14; return; }
  if (W3T[e.type] && e.state !== 'wind' && e.state !== 'strike' && w3Pre(e, dt, p)) return;
  if (W4T[e.type] && e.state !== 'wind' && e.state !== 'strike' && w4Pre(e, dt, p)) return;
  if (e.state === 'wind') { e.t2 -= dt; if (e.t2 <= 0) { e.state = 'strike'; e.t2 = .18; if (!(e.type === 'boss' && e.dash)) enemyStrikeFx(e, isRanged(e) || e.shoot ? 'gun' : e.type === 'brute' ? 'heavy' : ['knife', 'prod', 'harpoon'].includes(e.look.wpn) ? 'thrust' : 'melee');
      e.wasShoot = !!(e.type === 'boss' && e.shoot); if (isRanged(e) && e.type !== 'gunner') (W4T[e.type] ? w4Shot(e) : w3Shot(e)); else if (e.type === 'gunner' || e.type === 'boss' && e.shoot) { for (let k = 0; k < (e.type === 'boss' ? 3 : 1); k++) fx.push({ k: 'laser', x: e.x + e.face * 14, z: e.z + (k - (e.type === 'boss' ? 1 : 0)) * 10, y: 26 * SPR, vx: e.face * 230, t: 3, dmg: 1 }); SFX.laser(e.x); e.shoot = false; }
      else if (e.type === 'boss' && e.dash) { e.vx = e.face * 520; e.dashT = .45; e.dash = false; }
      else { const tq = targetOf(e); if (tq) { const st = Math.max(0, Math.min(18, Math.abs(tq.x - e.x) - T0.reach * SPR * .8)); if (!blocked(e.x + e.face * st, e.z, e.y)) e.x += e.face * st; }   // the step in that closes the distance
        for (const q of players) if (q.ko <= 0 && Math.abs(q.z - e.z) < 14 && (q.x - e.x) * e.face > -6 && Math.abs(q.x - e.x) < T0.reach * SPR && Math.abs(q.y - e.y) < 40) { if (hitPlayer(q, T0.dmg, e.face, e)) { if (W3T[e.type]) w3OnHit(e, q); else if (W4T[e.type]) w4OnHit(e, q); } } }
      e.cd = T0.cd * (.8 + Math.random() * .5); } return; }
  if (e.state === 'strike') { e.t2 -= dt; if (e.dashT > 0) { e.dashT -= dt; for (const q of players) if (q.ko <= 0 && Math.abs(q.z - e.z) < 16 && Math.abs(q.x - e.x) < 26) hitPlayer(q, 2, e.face, e); } if (e.t2 <= 0 && !(e.dashT > 0)) e.state = 'walk'; return; }
  // walking toward a fighting position
  const dx = p.x - e.x, dz = p.z - e.z; if (Math.abs(dx) > 24 || !e.side) e.side = Math.sign(dx) || e.face || 1; if (Math.abs(dx) > 6) e.face = Math.sign(dx);   // a dead zone: a hero right on top doesn't make it spin every frame
  let tx, spd = T0.spd;
  if (isRanged(e)) tx = p.x - e.side * (e.type === 'sprayer' ? 120 : 150); else if (e.engaged || e.type === 'boss') tx = p.x - e.side * (T0.reach * SPR + 6 + Math.sin(time * 1.9 + (e.look.seed || 0) * 1.7) * 7);   // fighting distance: just outside reach, shuffling in and out else tx = p.x - e.side * (78 + (e.slot || 0) * 24);
  tx = Math.max(camX + 22, Math.min(camX + VW - 22, tx));   // never wait or shoot from off screen, where nobody can reach you
  if (!e.engaged && !isRanged(e) && e.type !== 'boss' && Math.random() < dt * .08) bark(e, 'wait');
  const wz = !e.engaged && !isRanged(e) && e.type !== 'boss' ? Math.max(4, Math.min(DEPTH - 4, p.z + [0, 22, -22, 40, -40][(e.slot || 0) % 5])) - e.z : dz;   // waiters fan out around the hero instead of queueing in one line
  let mx = Math.abs(tx - e.x) > 4 ? Math.sign(tx - e.x) : 0; let mz = Math.abs(wz) > 4 ? Math.sign(wz) : 0;
  if (e.zdet) { e.zdet.t -= dt; if (e.zdet.t <= 0 || Math.abs(e.x - e.zdet.x) < 4) e.zdet = null; else mx = Math.sign(e.zdet.x - e.x); }
  for (const b of scr.boxes) if (e.y < b.h - 3 && e.x > b.x - 3 && e.x < b.x + b.w + 3 && e.z > b.z - 2 && e.z < b.z + b.d + 2) {   // spawned or knocked inside a crate stack: step out the near side
    const up = e.z - (b.z - 3), dn = b.z + b.d + 3 - e.z; e.z = up < dn && b.z - 3 > 0 || b.z + b.d + 3 > DEPTH ? b.z - 3 : b.z + b.d + 3; break; }
  if (e.detour > 0) { e.detour -= dt; mz = e.detZ; if (e.z <= 1 || e.z >= DEPTH - 1) e.detZ = -e.detZ; }
  const close = (e.engaged || e.type === 'boss') && Math.abs(dx) < T0.reach * SPR + 24; e.shuffle = close && mx !== 0; if (close) spd *= .55;
  const nx = e.x + mx * spd * dt, nz = e.z + mz * spd * .6 * dt;
  if (!blocked(nx, e.z, e.y)) e.x = nx; else if (mx && !(e.detour > 0)) {   // walk around a crate, a car or a table instead of pushing on it forever
    const b = scr.boxes.find(b => nx > b.x - 3 && nx < b.x + b.w + 3 && e.z > b.z - 2 && e.z < b.z + b.d + 2);
    e.detZ = b ? (e.z - b.z < b.d / 2 ? (b.z > 8 ? -1 : 1) : (b.z + b.d < DEPTH - 8 ? 1 : -1)) : (Math.random() < .5 ? -1 : 1); e.detour = .7; }
  if (!blocked(e.x, nz, e.y)) e.z = nz; else if (mz && !e.zdet) { const b = scr.boxes.find(b => e.x > b.x - 3 && e.x < b.x + b.w + 3 && nz > b.z - 2 && nz < b.z + b.d + 2 && e.y < b.h - 3); if (b) e.zdet = { x: e.x - b.x < b.x + b.w - e.x ? b.x - 16 : b.x + b.w + 16, t: 5 }; }
  // a goon on the wrong side of the water hops across instead of waiting there forever
  if (!(e.hop && e.y > 0)) for (const h of scr.holes) if (e.x > h.x0 - 10 && e.x < h.x1 + 10) {
    if (mx && e.y <= 0 && e.type !== 'boss' && (mx > 0 ? tx > h.x1 : tx < h.x0)) { e.hop = mx * (h.x1 - h.x0 + 40) / .78; e.vy = 300; e.y = .5; continue; }
    e.x = e.x < (h.x0 + h.x1) / 2 ? h.x0 - 10 : h.x1 + 10; }
  if (mx || mz) { e.walk += dt * 9; e.mv = 1; }
  for (const o of enemies) if (o !== e && !o.dead && !o.heldBy && Math.abs(o.x - e.x) < 18 && Math.abs(o.z - e.z) < 10) { const tie = (e.look.seed || 0) > (o.look.seed || 0) ? 1 : -1, sx = Math.sign(e.x - o.x) || tie, sz = Math.sign(e.z - o.z) || tie;   // neighbours ease apart, harder the deeper they overlap; a tie is broken the same way every frame
    const k = 1 - Math.abs(o.x - e.x) / 18; const nx = e.x + sx * 46 * k * dt; if (!blocked(nx, e.z, e.y)) e.x = nx; e.z = Math.max(0, Math.min(DEPTH, e.z + sz * 22 * k * dt)); }
  const inRange = !inView(e, 16) ? false : isRanged(e) ? Math.abs(dz) < (e.type === 'sprayer' ? 40 : 6) && Math.abs(dx) < 260 : (e.engaged || e.type === 'boss') && Math.abs(dz) < 10 && Math.abs(dx) < T0.reach * SPR + 14;
  if (e.type === 'boss' && e.cd <= 0) { const r = Math.random(); if (r < .3 && Math.abs(dz) < 10) { e.dash = true; e.state = 'wind'; e.t2 = .5; return; } if (r < .55) { e.shoot = true; e.state = 'wind'; e.t2 = .45; return; } }
  if (inRange && e.cd <= 0) { e.state = 'wind'; e.t2 = T0.wind; e.atkV = (Math.random() * 2) | 0; jolt(e, 1.2, -1.4, -1); }
}

// =====================================================================
// UPDATE
// =====================================================================
function updateZones(dt) {
  const zones = scr.zones, Z = zones[WORLD.zoneIdx];
  if (zoneState === 'idle' && Z && camX >= Z.cam - 2) { zoneState = 'fight'; lockCam = Z.cam; waveIdx = 0; waveDelay = Z.delay || .3; WORLD.zoneWave = 0; scr.onZone && scr.onZone(WORLD.zoneIdx); }
  if (zoneState === 'fight') { const alive = enemies.filter(e => !e.dead).length;
    if (waveDelay > 0) { waveDelay -= dt; if (waveDelay <= 0) { const wave = Z.waves[waveIdx]; if (wave.set) startSet(wave.set, wave); else wave.forEach(([type, from], k) => spawn(type, from, k)); WORLD.zoneWave = waveIdx; scr.onWave && scr.onWave(WORLD.zoneIdx, waveIdx); } return; }
    if (alive === 0 && !SETP.hold) { waveIdx++; if (waveIdx < Z.waves.length) waveDelay = 1; else { zoneState = 'idle'; lockCam = null; WORLD.zoneIdx++; WORLD.zoneWave = 0; goT = 3; if (Z.boss) { WORLD.levelDone = true; banner(T[LANG].done, -1, true, '#ffe6a8'); } } } }
}
function update(dt) {
  if (HITSTOP > 0) { HITSTOP -= dt; camTick(dt); return; }
  ambTick(dt);
  if (CAM.slow > 0) { CAM.slow -= dt; dt *= .35; }
  time += dt; INK_STRONG = false; WORLD.noir = Math.max(0, (WORLD.noir || 0) - dt * 4); inkCD -= dt; accCD -= dt; SPECIAL_T = Math.max(0, SPECIAL_T - dt);
  if (pressed.has('Escape') && !DLG.blocking) paused = !paused;
  assignPads(); const inputs = STATE === 'attract' ? [demoInput(0), demoInput(1)] : [readInput(0), readInput(1)]; if (STATE !== 'attract' && (inputs.some(x => x.start) || pressed.has('Enter'))) { if (DLG.blocking) skipDialog(); else paused = !paused; }   // the attract demo plays itself (demo.js)
  if (CPU && players[1]) { if (inputs[0].cmd && !paused) buddyOrder(inputs[0].cmd); inputs[1] = buddyInput(players[1], inputs[1], paused ? 0 : dt); }
  updateDialog(dt, inputs); updateQuips(dt);
  if (paused) { pauseMenuInput(inputs[0]); if (pressed.has('KeyL')) toggleLang(); if (pressed.has('KeyB')) { DIM = DIM >= 1 ? .5 : Math.round((DIM + .125) * 1000) / 1000; try { localStorage.setItem('bp-dim', DIM); } catch (e) {} } pressed.clear(); return; }
  if (pressed.has('KeyN')) { enemies = []; WORLD.zoneIdx = scr.zones.length; zoneState = 'idle'; lockCam = null; if (scrIdx < SCREENS.length - 1) { fadeTo = scrIdx + 1; } }
  if (!WORLD.levelDone) runT += dt;
  WORLD.flash = Math.max(0, WORLD.flash - dt * 1.5); goT = Math.max(0, goT - dt);
  scr.update(dt, time, camX); updBGP(dt);
  if (fadeTo !== null) { fade += dt * 2.2; if (fade >= 1) { loadScreen(fadeTo, true); fadeTo = null; } pressed.clear(); return; } else fade = Math.max(0, fade - dt * 2);
  // both down: restart the screen
  const soloDown = false;   // solo plays like two: the computer partner comes to revive player 1; the screen restarts only when both are down
  if (soloDown || players.every(p => p.ko > 0 || (p.fall > 0 && !scr.sky && p.hp <= 2))) /* a fall that won't knock you out is not "down": two warriors in the same hole come back up */ { wipeT += dt; if (wipeT > .2 && wipeT - dt <= .2) banner(soloDown ? T[LANG].wipe1 : T[LANG].wipe, -1, true, '#ff8a6a'); if (wipeT > 2.5) { wipeT = 0; loadScreen(scrIdx); } } else wipeT = 0;
  duoTick(); if (DUO.on) { duoUpdate(dt); if (DUO.t < 2.4) { camTick(dt); pressed.clear(); return; } }   // the pair combo drives both heroes; frozen world at its start and end
  if (!DUO.on) for (const p of players) {
    if (p.ko <= 0 && p.fall <= 0 && statusTick(p, dt)) { p.vy -= GRAV * dt; p.y = Math.max(Math.max(0, ground(p.x, p.z)), p.y + p.vy * dt); if (p.y <= Math.max(0, ground(p.x, p.z))) p.vy = 0; continue; }
    const inp = statusInput(p, inputs[p.i]);
    p.inv = Math.max(0, p.inv - dt); p.hurtT = Math.max(0, (p.hurtT || 0) - dt); p.rage = Math.max(0, (p.rage || 0) - dt); p.comboT = Math.max(0, p.comboT - dt); if (p.comboT <= 0) p.combo = 0;
    if (p.ko > 0) { p.ko -= dt; const q = players[1 - p.i]; if (q.ko <= 0 && Math.abs(q.x - p.x) < 30 && Math.abs(q.z - p.z) < 18) p.rev += dt; else p.rev = Math.max(0, p.rev - dt * .5);
      if (p.rev > 1.5 || p.ko <= 0) { p.ko = 0; p.rev = 0; p.hp = Math.ceil(hpMax(p.w) / 2); p.inv = 2; banner(T[LANG].up, p.i); RUM.revived(p.i); beep(660, .2, 'triangle', .05, 300); } continue; }
    p.meter = Math.min(100, p.meter + dt * 3.5);   // Nov 29: half as fast as before
    if (p.fall > 0) { p.fall -= dt; p.y -= (scr.sky ? 420 : 60) * dt; if (p.fall <= 0) { const [rx, rz] = respawnSpot(p); p.x = rx; p.z = rz; p.safe = [rx, rz]; p.y = Math.max(0, ground(p.x, p.z)); p.vy = 0; p.vx = 0; p.dash = 0; p.dodge = 0; p.pull = null; p.hp = scr.sky ? Math.max(1, p.hp - 1) : Math.max(0, p.hp - 2); p.inv = 2; if (p.hp <= 0) { p.ko = 8; RUM.ko(p.i); banner(T[LANG].ko, p.i); } } continue; }
    const airborne = p.y > Math.max(0, ground(p.x, p.z)) + 1; const spd = Math.max(airborne ? 125 : 0, (50 + p.w.st[1] * 15) * (p.rage > 0 ? 1.3 : 1)) * statusSpeed(p) * carrySpeed(p);
    if (p.pull) { p.x += (p.pull.x - p.x) * dt * 6; p.z += (p.pull.z - p.z) * dt * 6; p.pull.t -= dt; if (p.pull.t <= 0) p.pull = null; }
    if (p.frozen > 0) { p.frozen -= dt; }
    if (p.state === 'special') specialTick(p, dt); else if (p.sp > 0) { p.sp -= dt;
      if (p.state === 'roll') { const nx = p.x + p.face * 320 * dt; if (!blocked(nx, p.z, p.y)) p.x = nx; applyHit(p, victims(p, o => !o.rollHit && Math.abs(o.x - p.x) < 24 && Math.abs(o.z - p.z) < 18), 2, o => { o.vy = 170; o.y = Math.max(1, o.y); o.rollHit = .3; });
        if (p.w.fx === 'lavaroll' && Math.random() < .7) fx.push({ k: 'lava', x: p.x - p.face * 10, z: p.z, t: 3, from: p });
        if (p.sp <= 0 && p.after === 'shock') { p.after = null; fx.push({ k: 'ring', x: p.x, z: p.z, max: 120, t: .5, col: '#e8f4ff' }); applyHit(p, victims(p, near(p, 120, 50)), 2, o => { o.vy = 220; o.y = Math.max(1, o.y); }); WORLD.shake = 7; noise(.3, .1); } }
      if (p.state === 'fly') { p.y += (70 - p.y) * dt * 4; if (p.shots < 3 && p.sp < 1.8 - p.shots * .4) { p.shots++; fx.push({ k: 'zap', x: p.x + p.face * 10, z: p.z, y: p.y + 24, vx: p.face * 270, vy: -160, t: .7, from: p }); beep(880, .08, 'square', .04, -400); } }
      if (p.sp <= 0) { if (p.after === 'slam') { p.after = null; fx.push({ k: 'ring', x: p.x + p.face * 26, z: p.z, max: 100, t: .4, col: '#9fd0ff' }); applyHit(p, victims(p, near(p, 80, 46)), 4, o => { o.vy = 240; o.y = Math.max(1, o.y); }); WORLD.shake = 9; noise(.35, .12); } p.state = ''; }
    }
    for (const o of [...enemies, ...players]) if (o.rollHit) o.rollHit = Math.max(0, o.rollHit - dt / 2);
    // double-tap: forward = charge, back = dodge (you keep facing the enemy)
    const sx = !inp.noTap && Math.abs(inp.x) > .5 ? Math.sign(inp.x) : 0, edgeX = inp.tap || (sx && !p.prevX ? sx : 0);
    if (edgeX && p.frozen <= 0 && p.state !== 'roll' && p.state !== 'fly') {
      const dx0 = edgeX; if (dx0 === p.tapDir && time - p.tapT < .28) { if (dx0 === p.tapFace || !enemies.some(e => !e.dead && Math.abs(e.x - p.x) < 170 && Math.abs(e.z - p.z) < 50)) { p.dash = .24; p.face = dx0; p.dashHit = new Set(); SFX.dash(p.w.id, p.x); } else { p.dodge = .28; p.dodged = false; p.face = p.tapFace; SFX.dodge(p.x); } p.tapDir = 0; }
      else { p.tapDir = dx0; p.tapT = time; p.tapFace = p.face; } }
    p.prevX = sx;
    const ledge = nx => p.y <= Math.max(0, ground(p.x, p.z)) + .5 && ground(p.x, p.z) > -900 && ground(nx, p.z) < -900;   // a dodge or a charge on the ground stops at the edge of the water (or the void)
    if (p.dodge > 0) { p.dodge -= dt; const nx2 = p.x - p.face * 300 * dt; if (!blocked(nx2, p.z, p.y) && !ledge(nx2)) p.x = nx2; p.x = Math.max(camX + 12, Math.min(camX + VW - 12, p.x)); }
    if (p.dash > 0) { p.dash -= dt; const nx2 = p.x + p.face * 430 * dt; if (!blocked(nx2, p.z, p.y) && !ledge(nx2)) p.x = nx2; p.x = Math.max(camX + 12, Math.min(camX + VW - 12, p.x));
      for (const b of BREAK) if (!p.dashHit.has(b) && Math.abs(b.z - p.z) < 14 + b.d / 3 && (b.x - p.x) * p.face > 0 && Math.abs(b.x - p.x) < b.w / 2 + 16 && p.y < 20) { p.dashHit.add(b); pushBreakable(b, p); }
      for (const [o, isP] of victims(p, o => !p.dashHit.has(o) && Math.abs(o.x - p.x) < 22 && Math.abs(o.z - p.z) < 16 && Math.abs(o.y - p.y) < 40)) { p.dashHit.add(o);
        if (isP) { hitPlayer(o, 1, p.face, p); o.vx = p.face * 260; continue; }
        const melee = o.state === 'wind' && o.type !== 'gunner' && !(o.type === 'boss' && o.shoot);
        if (melee) { o.state = 'hurt'; o.stun = .7; o.dash = false; o.cd = Math.max(o.cd, 1); pop(o.x, o.z, 70, T[LANG].counter, '#ffd23f'); RUM.counter(p.i); p.meter = Math.min(100, p.meter + 7.5); WORLD.shake = 4; SFX.counter(p.x); }
        hitEnemy(o, 1, p.face, p, o.type === 'boss' ? 0 : 1.5); if (o.type === 'boss') o.vx = 0; } }
    const lockM = p.frozen > 0 || p.dash > 0 || p.dodge > 0 || p.state === 'special'; let mx = lockM ? 0 : inp.x, mz = lockM ? 0 : inp.z; if (p.state === 'roll') mx = 0;
    if (Math.abs(mx) > .1) p.face = Math.sign(mx);
    const nx = p.x + mx * spd * dt + p.vx * dt, nz = p.z + mz * spd * .62 * dt; p.vx *= Math.pow(.02, dt);
    if (!blocked(nx, p.z, p.y)) p.x = nx; if (!blocked(p.x, nz, p.y)) p.z = nz;
    p.z = Math.max(0, Math.min(DEPTH, p.z)); p.x = Math.max(camX + 12, Math.min(camX + VW - 12, Math.max(12, Math.min(scr.W - 12, p.x))));
    p.walk += (Math.abs(mx) + Math.abs(mz) > .1 ? dt * 12 : 0);
    const gnd = ground(p.x, p.z);
    if (inp.j && p.y <= Math.max(0, gnd) + .5 && p.state !== 'fly' && p.state !== 'special' && p.frozen <= 0) { p.vy = 270; SFX.jump(p.w.id, p.x); jolt(p, -2.2, 3.4); puff(p.x, p.z, 2, 0, .8); }
    if (p.state !== 'fly' && !(p.state === 'special' && p.spec && SPECIALS[p.spec.id].fly)) { p.vy -= GRAV * dt; p.y += p.vy * dt; }
    if (gnd > -900 && p.y <= gnd) {
      if (p.state === 'dive' && p.vy < 0) { p.state = ''; fx.push({ k: 'amp', x: p.x, z: p.z, t: 5 }); fx.push({ k: 'ring', x: p.x, z: p.z, max: 140, t: .7, col: '#ffd0a0' }); applyHit(p, victims(p, o => Math.abs(o.x - p.x) < 140 && Math.abs(o.z - p.z) < 50 && o.y < 6), 3, o => { o.vy = 180; o.y = Math.max(1, o.y); }); WORLD.shake = 12; noise(.5, .14); }
      p.y = gnd; p.vy = 0; if (gnd === 0 || (scr.sky && Math.abs(gnd) < 3)) p.safe = [p.x, p.z]; }
    if (gnd <= -900 && p.y <= (scr.sky ? -6 : 0) && p.state !== 'fly' && !(p.hopT > 0)) { p.fall = .7; RUM.fall(p.i); pop(p.x, p.z, 20, scr.sky ? (LANG === 'fr' ? 'AAAAAH !' : 'AAAAAH!') : T[LANG].fell, '#9fd8ff'); noise(.4, .08); if (scr.sky) SFX.voice(p.w.id, 'hurt', p.x); }
    if (p.atk > 0) { p.atk -= dt; if (p.cs && !p.lunged && p.atkDur - p.atk >= p.cs.charge) { p.lunged = true; p.vx += p.face * (p.cs.lunge || 0); if (p.cs.hop && p.y <= Math.max(0, ground(p.x, p.z)) + .5) p.vy = p.cs.hop; } if (!p.hitDone && p.cs && p.atk < p.atkDur * (1 - (p.cs.hitF ?? p.cs.hit))) { p.hitDone = true; strike(p); } }
    if (p.state === 'special') {} else if (inp.a && p.atk <= 0 && p.state !== 'roll' && p.frozen <= 0 && carryAction(p)) {} else if (inp.a && p.atk <= 0 && p.state !== 'roll' && p.frozen <= 0 && !p.hold) { p.combo = p.comboT > 0 && p.combo > 0 && p.combo < 4 ? p.combo + 1 : 1; comboStart(p); }
    if (inp.s && p.hold) carryThrow(p); else if (inp.s && p.sp <= 0 && p.frozen <= 0 && !p.duoWait) { if (!duoPress(p)) special(p); }   // both full and close: it may be a duo (duo.js)
  }
  if (scr.sky) skyPost(dt);
  for (const p of players) if (p.ko <= 0 && p.fall <= 0 && !p.hold && !scr.sky) unstick(p);
  for (const e of enemies) { updateEnemy(e, dt); if (DUO.on && e.duoY !== undefined) { e.y = e.duoY; e.vy = 0; }   /* a duo finisher holds it up (duofin.js) */ keepOnScreen(e); personalSpace(e); if (!e.dead && !e.heldBy && e.type !== 'oscar' && e.type !== 'calve' && e.type !== 'mmf') unstick(e); } rumTick(dt); rumShakeWatch(); animTick(dt); enemies = enemies.filter(e => !(e.dead && e.dead <= 0));
  // effects
  for (const f of fx) { f.t -= dt; if (animFx(f, dt) || craneFx(f, dt) || boomFx(f, dt) || w4Fx(f, dt) || bouldFx(f, dt) || set3Fx(f, dt) || statusFx(f, dt) || breakFx(f, dt) || carryFxTick(f, dt) || soifFx(f, dt) || comboFx(f, dt)) continue;
    if (f.k === 'ball') { if (f.delay > 0) { f.delay -= dt; f.t += dt; continue; } f.x += f.vx * dt; INK_STRONG = true; applyHit(f.from, victims(f.from, o => !f.hit.has(o) && Math.abs(o.x - f.x) < 14 && Math.abs(o.z - f.z) < 16 && o.y < 50).map(v => (f.hit.add(v[0]), v)), 3); }
    if (f.k === 'zap') { f.x += f.vx * dt; f.y += f.vy * dt; if (f.y <= 0) { f.t = 0; fx.push({ k: 'ring', x: f.x, z: f.z, max: 50, t: .3, col: '#8affc8' }); applyHit(f.from, victims(f.from, near(f, 34, 34)), 3); } }
    if (f.k === 'lava' && Math.random() < dt * 3) applyHit(f.from, victims(f.from, o => Math.abs(o.x - f.x) < 9 && Math.abs(o.z - f.z) < 9 && o.y < 4), 1);
    if (f.k === 'kit') { const u = 1 - f.t / f.T; f.x += (f.to.x - f.x) * Math.min(1, dt * 8); f.z += (f.to.z - f.z) * Math.min(1, dt * 8); f.y = 24 + Math.sin(u * Math.PI) * 60; if (f.t <= 0) { if (f.to.ko > 0) { f.to.rev = 9; } else f.to.hp = Math.min(hpMax(f.to.w), f.to.hp + 2); fx.push({ k: 'plus', x: f.to.x, z: f.to.z, t: 1 }); SFX.heal(f.to.x); } }
    if (f.k === 'laser') { f.x += f.vx * dt; for (const q of players) if (q.ko <= 0 && Math.abs(q.x - f.x) < 10 && Math.abs(q.z - f.z) < 10 && q.y < 50) { if (hitPlayer(q, f.dmg, Math.sign(f.vx), null)) f.t = 0; } if (blocked(f.x, f.z, 10)) f.t = 0; }
    if (f.k === 'ring') { f.T = f.T || f.t + dt; f.r = Math.max(0, f.max * (1 - Math.max(0, f.t) / f.T)); }
  }
  updateBreakables(dt); updateDecals(dt); w4Tick(dt);
  fx = fx.filter(f => f.t > 0); banners = banners.filter(b => (b.t -= dt) > 0); pops = pops.filter(p => (p.t -= dt) > 0);
  if (!DLG.blocking) updateZones(dt); assignTokens();
  // camera follows both fighters, held at the wave lock until the zone is cleared
  const alive = players.filter(p => p.ko <= 0); const mid = alive.length ? alive.reduce((a, p) => a + p.x, 0) / alive.length : camX + VW / 2;
  let tc = Math.max(0, Math.min(scr.W - VW, mid - VW / 2)); if (scr.sky && alive.length) tc = Math.max(0, Math.min(tc, Math.min(...alive.map(p => p.x)) - 50)); if (lockCam !== null) tc = Math.min(tc, lockCam); const Z = scr.zones[WORLD.zoneIdx]; if (zoneState === 'idle' && Z) tc = Math.min(tc, Z.cam);
  camX += (tc - camX) * Math.min(1, dt * 5); if (zoneState === 'idle' && Z && Math.abs(camX - Z.cam) < 2 && tc >= Z.cam) camX = Z.cam;
  // leaving the screen on the right once every zone is clear
  if (WORLD.zoneIdx >= scr.zones.length && !WORLD.levelDone && fadeTo === null && players.some(p => p.ko <= 0 && p.x > scr.W - 26)) { fadeTo = scrIdx + 1 < SCREENS.length ? scrIdx + 1 : null; }
  WORLD.shake = Math.max(0, WORLD.shake - dt * 20); pressed.clear();
}

// =====================================================================
// RENDER
// =====================================================================
/*RENDER*/
function drawBox(b) { const x = Math.round(b.x - camX), top = sy(b.z, b.h), front = sy(b.z + b.d, b.h); if (x > VW + 20 || x + b.w < -20) return;
  if (b.pier) { g.fillStyle = '#8a6438'; g.fillRect(x, top, b.w, b.d); for (let k = 0; k < b.d; k += 6) { g.fillStyle = 'rgba(40,24,10,.5)'; g.fillRect(x, top + k, b.w, 1); } g.fillStyle = '#4a2e18'; g.fillRect(x, front, b.w, b.h); for (let k = 0; k < b.w; k += 22) { g.fillStyle = '#3a2210'; g.fillRect(x + k, front, 4, b.h); } g.fillStyle = 'rgba(255,220,160,.35)'; g.fillRect(x, top, b.w, 1); return; }
  if (b.rock) { g.fillStyle = '#5a5248'; g.beginPath(); g.ellipse(x + b.w / 2, front + 2, b.w / 2 + 2, b.d / 2 + b.h / 2, 0, Math.PI, 0); g.fill(); g.fillStyle = '#7a7064'; g.fillRect(x + 6, top + 2, b.w - 14, 3); g.fillStyle = '#3a6a4a'; for (let k = 0; k < 6; k++) g.fillRect(x + 4 + k * 6, front - 2 - (k % 3), 3, 2); return; }
  if (b.fountain) { g.fillStyle = '#8a8478'; g.fillRect(x, top, b.w, b.d); g.fillStyle = '#4a6a7a'; g.fillRect(x + 4, top + 3, b.w - 8, b.d - 6); g.fillStyle = 'rgba(200,230,255,.6)'; for (let k = 0; k < 6; k++) g.fillRect(x + 8 + (k * 7 + Math.floor(time * 8)) % (b.w - 16), top + 6 + (k % 3) * 8, 3, 1); g.fillStyle = '#6a6458'; g.fillRect(x, front, b.w, b.h); g.fillStyle = '#9a9488'; g.fillRect(x + b.w / 2 - 3, top - 18, 6, 22); g.fillStyle = 'rgba(200,230,255,.7)'; g.fillRect(x + b.w / 2 - 1, top - 26 + (Math.floor(time * 10) % 3), 2, 8); return; }
  if (b.stall) { g.fillStyle = '#6a4426'; g.fillRect(x, front, b.w, b.h); g.fillStyle = '#8a5a30'; g.fillRect(x, top, b.w, b.d); for (let k = 0; k < 8; k++) { g.fillStyle = ['#a8b8c8', '#c8d0d8', '#e08a5a'][k % 3]; g.fillRect(x + 3 + k * 4, top + 4 + (k % 3) * 5, 3, 2); } g.fillStyle = '#4a2a18'; g.fillRect(x, top - 24, 2, 24); g.fillRect(x + b.w - 2, top - 24, 2, 24); for (let k = 0; k < b.w; k += 6) { g.fillStyle = '#2a5a8a'; g.fillRect(x + k, top - 30, 3, 6); g.fillStyle = '#efe6d2'; g.fillRect(x + k + 3, top - 30, 3, 6); } return; }
  g.fillStyle = '#b8864a'; g.fillRect(x, top, b.w, b.d); g.fillStyle = '#8a5a2a'; g.fillRect(x, front, b.w, b.h); g.fillStyle = '#5a3a1a'; g.fillRect(x, front, b.w, 2); g.fillRect(x, front + b.h - 2, b.w, 2); g.fillRect(x, front, 2, b.h); g.fillRect(x + b.w - 2, front, 2, b.h);
  g.strokeStyle = '#5a3a1a'; g.beginPath(); g.moveTo(x + 2, front + 2); g.lineTo(x + b.w - 2, front + b.h - 2); g.stroke(); g.fillStyle = 'rgba(255,230,180,.4)'; g.fillRect(x, top, b.w, 1); }
function shadow(x, z, y, w) { const g1 = ground(x, z); if (g1 < -900 && scr.sky) return; const gnd = Math.max(0, g1); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(Math.round(x - camX), Math.round(sy(z, gnd)), Math.max(1, w * Math.max(.4, 1 - (y - gnd) / 140)), 3, 0, 0, 7); g.fill(); }
function drawFx(f) {
  if (drawAnimFx(f) || drawCraneFx(f) || drawBoomFx(f) || drawW4Fx(f) || drawBouldFx(f) || drawSet3Fx(f) || drawStatusFx(f) || drawBreakFx(f) || drawCarryFx(f) || drawSoifFx(f) || drawComboFx(f)) return;
  const x = f.x - camX, y = sy(f.z, f.y || 0);
  switch (f.k) {
    case 'ring': g.strokeStyle = f.col; g.globalAlpha = Math.max(0, Math.min(1, f.t / (f.T || .6))); g.lineWidth = 2; g.beginPath(); g.ellipse(x, sy(f.z, 0), Math.max(.1, f.r || 0), Math.max(.1, (f.r || 0) * .35), 0, 0, 7); g.stroke(); g.globalAlpha = 1; g.lineWidth = 1; break;
    case 'ball': if (f.delay > 0) break; g.fillStyle = '#1a1614'; g.fillRect(Math.round(x - 3), Math.round(y - 3), 7, 7); g.fillStyle = 'rgba(255,230,180,.6)'; g.fillRect(Math.round(x - f.vx / 30 - 10), Math.round(y - 1), 10, 2); break;
    case 'smoke': g.fillStyle = `rgba(230,220,200,${Math.max(0, f.t)})`; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + k * 7 * f.f, y - k * 3, 7 + k, 0, 7); g.fill(); } break;
    case 'bolt': g.strokeStyle = '#e8f4ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 0); for (let k = 1; k <= 7; k++) g.lineTo(x + (Math.random() - .5) * 16, sy(f.z, 40) * k / 7); g.stroke(); g.lineWidth = 1; g.fillStyle = 'rgba(200,230,255,.25)'; g.fillRect(0, 0, VW, VH); break;
    case 'cloud': for (let k = 0; k < 24; k++) { const a = k * 2.4 + time, r = (k * 7) % f.r; g.fillStyle = `rgba(220,240,140,${.4 * Math.min(1, f.t)})`; g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(sy(f.z, 0) - 10 - ((k * 13 + time * 20) % 60)), 2, 2); } g.fillStyle = `rgba(160,255,190,${.08 * Math.min(1, f.t)})`; g.beginPath(); g.ellipse(x, sy(f.z, 0), f.r, f.r * .35, 0, 0, 7); g.fill(); break;
    case 'field': g.strokeStyle = 'rgba(140,200,255,.8)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x, y - 26, 20 + k * 34 + (time * 80) % 34, -1, 1); g.stroke(); g.beginPath(); g.arc(x, y - 26, 20 + k * 34 + (time * 80) % 34, 2.1, 4.2); g.stroke(); } break;
    case 'kit': g.fillStyle = '#efe6d2'; g.fillRect(Math.round(x - 4), Math.round(y - 3), 8, 7); g.fillStyle = '#3a8a4a'; g.fillRect(Math.round(x - 1), Math.round(y - 2), 2, 5); g.fillRect(Math.round(x - 3), Math.round(y), 6, 1); break;
    case 'plus': g.fillStyle = `rgba(140,255,170,${f.t})`; for (let k = 0; k < 3; k++) { const yy = y - 40 - (1 - f.t) * 20 - k * 8, xx = x - 8 + k * 8; g.fillRect(xx, yy - 3, 2, 7); g.fillRect(xx - 2, yy - 1, 6, 2); } break;
    case 'stream': g.fillStyle = f.fire ? 'rgba(255,140,50,.85)' : 'rgba(170,220,255,.85)'; for (let k = 0; k < 24; k++) g.fillRect(Math.round(x + f.f * (12 + k * 7)), Math.round(y - 30 + Math.sin(k + time * 30) * 3), 5, 3); break;
    case 'lava': g.fillStyle = `rgba(255,${100 + Math.random() * 80 | 0},30,${Math.min(1, f.t)})`; g.fillRect(Math.round(x - 5), Math.round(sy(f.z, 0) - 2), 10, 3); break;
    case 'amp': { const ax = Math.round(x - 13), ay = Math.round(sy(f.z, 0)); g.fillStyle = '#141010'; g.fillRect(ax, ay - 24, 26, 24); g.fillStyle = '#2a2020'; g.beginPath(); g.arc(ax + 13, ay - 12, 8, 0, 7); g.fill(); g.fillStyle = 'rgba(255,220,160,.4)'; g.fillRect(ax, ay - 24, 26, 1); break; }
    case 'zap': g.fillStyle = '#8affc8'; g.fillRect(Math.round(x - 2), Math.round(y - 1), 6, 2); break;
    case 'laser': g.fillStyle = '#ff5a3a'; g.fillRect(Math.round(x - 6), Math.round(y - 1), 12, 2); g.fillStyle = 'rgba(255,120,80,.4)'; g.fillRect(Math.round(x - 10), Math.round(y - 2), 20, 4); break;
  }
}
function heart(x, y, s, amt) { const P2 = [[1, 0], [2, 0], [4, 0], [5, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2], [5, 2], [6, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [2, 4], [3, 4], [4, 4], [3, 5]]; for (const [a, b] of P2) { out.fillStyle = amt >= (a < 1.5 ? .5 : a < 3.5 ? 1 : a < 5 ? 1.5 : 2) ? '#ff4f6a' : '#3a1a2a'; out.fillRect(x + a * s, y + b * s, s, s); } }
function txt(t, x, y, size, col, al = 'left', stroke = true) { out.font = `800 ${Math.round(size)}px system-ui,sans-serif`; out.textAlign = al; out.textBaseline = 'top'; if (stroke) { out.lineWidth = Math.max(2, size / 5); out.strokeStyle = '#0a0710'; out.strokeText(t, x, y); } out.fillStyle = col; out.fillText(t, x, y); }
// its flames, drawn before the hearts so they burn behind them: two layers of tongues with a comic outline, and sparks
function specialFlames(x, y, w, h, v, pi) { const t = time, n = 11; out.save(); out.lineJoin = 'round';
  for (const [col, sc, ln] of [['#d8280c', 1, true], ['#ff8a1a', .72, false], ['#ffe45a', .42, false]]) for (let k = 0; k < n; k++) {
    const cx = x + (k + .5) / n * w, ph = t * 8 + k * 2.1 + pi * 3, fh = (h * .9 + h * .6 * (.5 + .5 * Math.sin(ph) * Math.sin(ph * .43 + 1))) * sc, sway = Math.sin(t * 6 + k * 1.3) * .8 * v * sc, hw = w / n * .62 * (sc * .6 + .4), by = y + h * .5;
    out.beginPath(); out.moveTo(cx - hw, by); out.bezierCurveTo(cx - hw, by - fh * .45, cx - hw * .2 + sway, by - fh * .7, cx + sway * 1.8, by - fh); out.bezierCurveTo(cx + hw * .2 + sway, by - fh * .7, cx + hw, by - fh * .45, cx + hw, by); out.closePath();
    out.fillStyle = col; out.fill(); if (ln) { out.strokeStyle = '#3a0a06'; out.lineWidth = .45 * v; out.stroke(); } }
  for (let k = 0; k < 7; k++) { const q = t * 1.4 + k / 7 + pi * .5, ph = q % 1, sx = x + ((k * 37 + Math.floor(q) * 53) % 100) / 100 * w; out.fillStyle = `rgba(255,${190 + 65 * (1 - ph)},90,${1 - ph})`; out.fillRect(sx + Math.sin(ph * 9 + k) * v, y - h * .6 - ph * 5 * v, .8 * v, .8 * v); }
  out.restore(); }
// the special meter: dark red → bright yellow as it fills; full, it throbs, glows and burns
function specialBar(x, y, w, h, f, right, v, pi) { f = Math.max(0, Math.min(1, f)); const full = f >= 1, t = time;
  out.save();
  if (full) { const pu = 1 + Math.sin(t * 9) * .07; out.translate(x + w / 2, y + h / 2); out.scale(pu, pu); out.translate(-(x + w / 2), -(y + h / 2));
    out.shadowColor = Math.sin(t * 9) > 0 ? '#ffb020' : '#ff4a10'; out.shadowBlur = 6 * v; }
  out.fillStyle = '#1a0a10'; out.fillRect(x - .6 * v, y - .6 * v, w + 1.2 * v, h + 1.2 * v); out.shadowBlur = 0;   // the dark frame
  const g = out.createLinearGradient(right ? x + w : x, 0, right ? x : x + w, 0); g.addColorStop(0, '#5a0606'); g.addColorStop(.35, '#c81e10'); g.addColorStop(.65, '#ff7a14'); g.addColorStop(.88, '#ffc828'); g.addColorStop(1, '#fff36a');
  const fw = w * f, fx = right ? x + w - fw : x; out.fillStyle = g; out.fillRect(fx, y, fw, h);
  out.fillStyle = 'rgba(255,255,255,.35)'; out.fillRect(fx, y + h * .12, fw, h * .22);   // gloss
  if (!full && f > 0) { const sx = fx + ((t * .6) % 1) * fw; out.fillStyle = 'rgba(255,255,220,.35)'; out.fillRect(sx, y, 1.2 * v, h); }   // a glint running along the fill
  for (let k = 1; k < 4; k++) { out.fillStyle = 'rgba(26,10,16,.55)'; out.fillRect(x + w * k / 4 - .25 * v, y, .5 * v, h); }   // quarter notches
  out.strokeStyle = full ? '#fff36a' : '#0a0710'; out.lineWidth = full ? .5 * v : .35 * v; out.strokeRect(x, y, w, h);
  out.restore(); }
function hud(ox, oy, sc) {
  const L = T[LANG], u = sc;
  const K = TVUI.hud, v = u * K;   // v: one HUD pixel, TV-sized (3× the old HUD)
  for (const p of players) { const right = p.i === 1, bx = right ? ox + (VW - 6) * u : ox + 6 * u, by = oy + 5 * u, al = right ? 'right' : 'left', col = right ? '#8ad8ff' : '#ffb0d0';
    txt(`${right ? (buddyOn() ? L.cpu : L.p2) : L.p1} · ${p.w.name}`, bx, by, 5.2 * v, col, al);   // the name a bit under 3×, so two long names still fit side by side
    if (p.meter >= 100) { const mw = 62 * v; specialFlames(right ? bx - mw : bx, by + 18 * v, mw, 4 * v, v, p.i); }   // the full meter burns behind the hearts
    const n = hpMax(p.w) / 2, hs = Math.max(1, v * 1.1); for (let k = 0; k < n; k++) heart(right ? bx - (k + 1) * 9 * hs : bx + k * 9 * hs, by + 7 * v, hs, Math.max(0, Math.min(2, p.hp - k * 2)));
    const mw = 62 * v, mh = 4 * v, mx = right ? bx - mw : bx, my = by + 18 * v; specialBar(mx, my, mw, mh, p.meter / 100, right, v, p.i);
    { const full = p.meter >= 100, pu = full ? 1 + Math.sin(time * 9) * .08 : 1; txt(full ? `${L.special} ${L.ready} · ${p.w.sp}` : `${L.special} · ${p.w.sp}`, bx, my + 5 * v, 4.2 * v * pu, full ? (Math.floor(time * 8) % 2 ? '#fff36a' : '#ff8a2a') : '#d8ccf0', al); }
    if (p.ff) txt(`${L.ffc} : ${p.ff}`, bx, my + 10 * v, 3.4 * v, '#ffd23f', al);
    if (right && buddyOn()) { txt((LANG === 'fr' ? '🤖 ordre : ' : '🤖 order: ') + ORDER_NAME[BUDDY.mode][LANG === 'en' ? 1 : 0] + (LANG === 'fr' ? ' · L1 à moi · R1 fonce · L2 tiens bon · R2 libre (1 2 3 4)' : ' · L1 to me · R1 charge · L2 hold · R2 free (1 2 3 4)'), bx, my + 14.5 * v, 2.6 * v, '#8ad8ff', al); continue; } }
  // level and screen, in the middle
  txt(`${L.level} · ${scrIdx + 1}/${SCREENS.length}`, ox + VW * u / 2, oy + 5 * u, 4 * v, 'rgba(255,240,220,.9)', 'center');
  for (let k = 0; k < SCREENS.length; k++) { out.fillStyle = k < scrIdx ? '#ffd23f' : k === scrIdx ? '#fff' : 'rgba(255,255,255,.25)'; out.fillRect(ox + VW * u / 2 + (k - SCREENS.length / 2) * 7 * v + v, oy + 5 * u + 5 * v, 5 * v, 1.4 * v); }
  const alive = enemies.filter(e => !e.dead && e.type !== 'boss').length; if (zoneState === 'fight') txt(`${alive + (WORLD.boss ? 1 : 0)} ${L.left}`, ox + VW * u / 2, oy + 5 * u + 8 * v, 3.6 * v, '#ff9a8a', 'center');
  // boss health
  const B = WORLD.boss; if (B && !B.dead) { const bw = 300 * u, bx = ox + (VW / 2 - 150) * u, bh = 4 * v, byy = oy + VH * u - bh - 6 * u; txt(bossLabel(B), ox + VW * u / 2, byy - 5.5 * v, 4.5 * v, '#ff8a6a', 'center'); out.fillStyle = '#2a1018'; out.fillRect(bx, byy, bw, bh); out.fillStyle = '#e04a3a'; out.fillRect(bx, byy, bw * Math.max(0, B.hp) / B.max, bh); out.fillStyle = 'rgba(255,255,255,.4)'; out.fillRect(bx + bw * .4, byy, 1 * u, bh); out.strokeStyle = '#0a0710'; out.lineWidth = u; out.strokeRect(bx, byy, bw, bh); }
  // GO arrow
  const Z = scr.zones[WORLD.zoneIdx]; const canGo = zoneState === 'idle' && !WORLD.levelDone && (Z ? camX >= Z.cam - 4 || true : true);
  if (canGo && (goT > 0 || WORLD.zoneIdx >= scr.zones.length) && Math.floor(time * 3) % 2) txt(`${L.go} →`, ox + (VW - 14) * u, oy + 130 * u, 30 * u, '#ffd23f', 'right');
  // KO and revive rings
  for (const p of players) if (p.ko > 0) { const x = ox + (p.x - camX) * u, y = oy + (sy(p.z, 0) - 50) * u; txt(T[LANG].up, x, y - 8 * u, 5 * u, '#fff', 'center'); out.strokeStyle = '#2a2a3a'; out.lineWidth = 3 * u; out.beginPath(); out.arc(x, y + 6 * u, 6 * u, 0, 7); out.stroke(); out.strokeStyle = '#7dffc0'; out.beginPath(); out.arc(x, y + 6 * u, 6 * u, -1.57, -1.57 + 6.28 * Math.max(p.rev / 1.5, 1 - p.ko / 8)); out.stroke(); }
  // popups (friendly fire!) and banners
  for (const q of pops) { const x = ox + (q.x - camX) * u, y = oy + (sy(q.z, q.y) - (1 - q.t) * 18) * u; out.globalAlpha = Math.min(1, q.t * 2); txt(q.text, x, y, 8 * u, q.col, 'center'); out.globalAlpha = 1; }
  banners.forEach((b, i) => { out.globalAlpha = Math.min(1, b.t * 3); const x = ox + (b.who === 0 ? VW * .28 : b.who === 1 ? VW * .72 : VW / 2) * u, y = oy + (b.who < 0 ? 70 : 92 + i * 6) * u; txt(b.text, x, y, (b.big ? (b.who < 0 ? 15 : 16) : 10) * u, b.col || (b.who === 0 ? '#ffb0d0' : b.who === 1 ? '#8ad8ff' : '#fff'), 'center'); out.globalAlpha = 1; });
  if (false && WORLD.levelDone) { const cx = ox + VW * u / 2, cy = oy + 120 * u; out.fillStyle = 'rgba(10,7,16,.55)'; out.fillRect(cx - 170 * u, cy - 10 * u, 340 * u, 104 * u); txt(L.done, cx, cy, 16 * u, '#ffe6a8', 'center');
    txt(`${L.time} ${Math.floor(runT / 60)}:${String(Math.floor(runT % 60)).padStart(2, '0')}`, cx, cy + 26 * u, 7 * u, '#fff', 'center');
    players.forEach((p, k) => txt(`${k ? L.p2 : L.p1} ${p.w.name} · ${L.ffc} : ${p.ff}`, cx, cy + (40 + k * 12) * u, 6 * u, k ? '#8ad8ff' : '#ffb0d0', 'center'));
    const worst = players[0].ff === players[1].ff ? null : players[0].ff > players[1].ff ? players[0] : players[1]; if (worst && worst.ff > 0) txt((LANG === 'fr' ? 'Pire coéquipier : ' : 'Worst teammate: ') + worst.w.name, cx, cy + 66 * u, 6 * u, '#ffd23f', 'center');
    txt(L.again, cx, cy + 82 * u, 6 * u, '#b8acd0', 'center'); }
  if (paused) drawPauseControls(ox, oy, u);
}

/*GAMEEXTRA*/
