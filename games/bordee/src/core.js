'use strict';
// ── BORDÉE · v0.1 · Les Productions Maison Perron ─────────────────────
// Act I slice: the first storm of winter 1965–66, rue Masson, one pickup, twelve driveways.
// Everything is drawn in code and every sound is synthesized live. One file, no dependencies.
const VERSION = '0.6';
const VW = 960, VH = 540;                 // the screen, in game pixels
const PXM = 16;                           // pixels per metre
const CS = 2;                             // snow cell size in pixels (12.5 cm)
const WW = 3840, WH = 540;                // the world: 240 m of street
const GW = WW / CS, GH = WH / CS;         // snow grid
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let rnd = mulberry(1965);
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const UIF = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

// ── SAVE ──────────────────────────────────────────────────────────────
const Save = { d: { lang: 'fr', rumble: 2, best: null, runs: 0, coachDone: false },
  load() { try { const s = JSON.parse(localStorage.getItem('bordee.v0') || '{}'); Object.assign(this.d, s); } catch (e) { /* private mode */ } },
  store() { try { localStorage.setItem('bordee.v0', JSON.stringify(this.d)); } catch (e) { /* full */ } } };
Save.load();

// ── WORDS (FR first, EN a toggle away) ─────────────────────────────────
const TXT = {
  fr: {
    sub: 'Une compagnie de déneigement. Montréal, 1965 → 2040.', start: 'COMMENCER', opts: 'OPTIONS', vib: 'VIBRATIONS DE LA MANETTE', lang: 'LANGUE : FRANÇAIS', ctl: 'COMMANDES', rumble: 'VIBRATIONS', camL: 'CAMÉRA', camDyn: 'DYNAMIQUE', camFix: 'FIXE',
    rOff: 'NON', rSoft: 'DOUCES', rStrong: 'FORTES', press: 'Appuie sur ✕',
    padOk: 'MANETTE OK', padNone: 'MANETTE : APPUIE SUR UN BOUTON', padFocus: 'MANETTE : CLIQUE DANS LE JEU D\'ABORD', padBlocked: 'MANETTE : BLOQUÉE PAR CETTE PAGE',
    v01: 'v0.6 · Acte I · la première bordée',
    introT: 'HIVER 1965–66',
    intro: ['Gérard Perron a 34 ans, un pick-up usagé, une lame droite et douze clients sur la rue Masson.',
      'Il neige depuis le souper. Les gens partent travailler à 7 h. Leurs entrées doivent être faites.',
      'La charrue de la Ville passe vers 3 h 30. Elle rebouche tout.'],
    go: '✕ Au volant',
    ctlT: 'LA MANETTE', c: [['Stick gauche', 'tourner'], ['R2 / L2', 'gaz / frein, recule à l\'arrêt'], ['Stick droit ou L1 / R1', 'angle de la lame'], ['✕', 'lame en haut / en bas'],
      ['○', 'aider, faire le plein'], ['□', 'la liste des clients'], ['△', 'klaxon'], ['Touchpad', 'avance rapide ×4'], ['Options', 'pause']],
    pause: 'PAUSE', resume: 'Reprendre', nerds: 'Stats for nerds', quit: 'Recommencer la nuit', back: '○ Retour',
    clients: 'LES CLIENTS', done: 'fait', todo: 'à faire', refilled: 'rebouché', blocked: 'bloqué',
    tCity: 'La charrue de la Ville passe. Tes entrées vont être rebouchées.', tCity2: 'Rebouché ! Repasse avant 7 h.',
    tDone: 'Entrée faite', tCarSnow: 'Plainte : un char enterré', tHitCar: 'Accrochage ! Réclamation', tWall: 'Ouch.',
    tStuck: 'Un char est pris dans la rue. ○ pour le pousser.', tPushed: 'Tu l\'as sorti de là. Pourboire', tMilk: 'Le laitier se stationne en double.',
    tFuelLow: 'Réservoir presque vide. Station-service au bout de la rue.', tFuel: 'Le plein', tDry: 'Panne sèche. Le garagiste vient avec un bidon.',
    tSnowStop: 'La neige arrête.', tSeven: '7 h. Les gens partent travailler.', tFast: 'Avance rapide', tForce: 'La lame force !', tNoBlade: 'Lame bloquée',
    bT: 'BRIS ! LA HOSE A LÂCHÉ', b: 'La lame est tombée et remonte plus. Ça pisse l\'huile sur la neige.',
    b1: ['✕ Patcher toi-même', '25 min · 4,00 $ · peut relâcher'], b2: ['○ Appeler le garagiste', 'du téléphone de la station · 45 min · 17,50 $'], b3: ['□ Finir comme ça', 'lame en bas, angle bloqué · pas de réparation'],
    tPatched: 'Patché. Ça tient… pour l\'instant.', tFixed: 'Le garagiste a changé la hose.',
    repT: 'RAPPORT DE LA NUIT', almT: 'L\'ALMANACH', almP: 'page 1 · hiver 1965–66',
    rDone: 'Entrées faites', rPaid: 'Payé', rFuel: 'Essence', rRep: 'Réparations', rClaims: 'Réclamations', rTips: 'Pourboires', rNet: 'Net de la nuit',
    rCompl: 'Plaintes', rRepu: 'Réputation', rSnow: 'Neige tombée', rMoved: 'Neige tassée', rKm: 'Km roulés', rBlade: 'Lame en bas', rCast: 'Plus long jet',
    rMaxLoad: 'Plus gros bourrelet', rHits: 'Accrochages', rLitres: 'Essence brûlée', rTop: 'Vitesse max', rAngle: 'Angle moyen',
    cont: '✕ Continuer', again: '✕ Rejouer la nuit · ○ Titre',
    alm: (s) => [`Première bordée de l'hiver : ${s.fall} cm sur la rue Masson.`,
      s.done === 12 ? 'Les douze entrées faites avant 7 h. Le monde est content.' : `${s.done} entrées sur 12 faites à temps. ${12 - s.done} clients pas contents.`,
      s.compl ? `${s.compl} plainte${s.compl > 1 ? 's' : ''}. Ça va se savoir sur la rue.` : 'Pas une seule plainte. Ça va se savoir aussi.',
      s.broke ? 'La hose a lâché en pleine nuit.' : 'Le vieux pick-up a tenu le coup.',
      'À suivre : le reste de l\'hiver.'],
    endNote: 'Fin de la version 0.1. Le reste de l\'hiver arrive dans la prochaine version.',
    week: ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'], date: '17 déc. 1965', km: 'km/h', blade: 'LAME', up: 'HAUT', down: 'BAS',
    names: ['Mme Gagnon', 'M. Tremblay', 'Les Lapointe', 'M. Roy', 'Mme Côté', 'M. Bouchard', 'Les Gauthier', 'M. Morin', 'Mme Lavoie', 'M. Fortin', 'Les Gagné', 'M. Ouellet'],
    near: '○ ', help: 'Pousser le char', fill: 'Faire le plein', shopN: ['ÉPICERIE', 'BARBIER', 'TAVERNE', 'PHARMACIE', 'CORDONNIER', 'CASSE-CROÛTE', 'QUINCAILLERIE', 'NETTOYEUR'],
    station: 'STATION-SERVICE', plainte: 'plainte',
    howT: 'COMMENT FAIRE UNE ENTRÉE', howGoal: 'Le but : 12 maisons vertes avant 7 h. Pas de neige sur les chars.', howHow: 'Comment faire',
    how: [['Entre le nez en premier', 'lame en haut'], ['✕ baisse la lame', 'au fond de l\'entrée'], ['L2 : recule', 'la lame tire la neige jusque dans la rue'], ['✕ lève, pousse le tas', 'stick droit : angle · loin des chars']],
    coach: ['Va à l\'entrée de {n}. Entre le nez en premier.', '✕ : baisse la lame au fond.', 'L2 : recule jusque dans la rue. La lame tire la neige.', '✕ : lève la lame. Le tas reste dans la rue.', 'Bravo ! Maison verte. Encore 11 · □ pour la liste.'],
    coachK: ['Va à l\'entrée de {n}. Entre le nez en premier.', 'Espace : baisse la lame au fond.', '↓ : recule jusque dans la rue. La lame tire la neige.', 'Espace : lève la lame. Le tas reste dans la rue.', 'Bravo ! Maison verte. Encore 11 · Tab pour la liste.'],
  },
  en: {
    sub: 'A snow removal company. Montreal, 1965 → 2040.', start: 'START', opts: 'OPTIONS', vib: 'CONTROLLER VIBRATION', lang: 'LANGUAGE: ENGLISH', ctl: 'CONTROLS', rumble: 'RUMBLE', camL: 'CAMERA', camDyn: 'DYNAMIC', camFix: 'FIXED',
    rOff: 'OFF', rSoft: 'SOFT', rStrong: 'STRONG', press: 'Press ✕',
    padOk: 'CONTROLLER OK', padNone: 'CONTROLLER: PRESS ANY BUTTON', padFocus: 'CONTROLLER: CLICK INSIDE THE GAME FIRST', padBlocked: 'CONTROLLER: BLOCKED BY THIS PAGE',
    v01: 'v0.6 · Act I · the first storm',
    introT: 'WINTER 1965–66',
    intro: ['Gérard Perron is 34. He has a used pickup, a straight blade and twelve clients on rue Masson.',
      'It has been snowing since supper. People leave for work at 7. Their driveways have to be done.',
      'The city plow comes by around 3:30. It fills everything back in.'],
    go: '✕ Drive',
    ctlT: 'THE CONTROLLER', c: [['Left stick', 'steer'], ['R2 / L2', 'gas / brake, reverse when stopped'], ['Right stick or L1 / R1', 'blade angle'], ['✕', 'blade up / down'],
      ['○', 'help out, fill up'], ['□', 'client list'], ['△', 'horn'], ['Touchpad', 'fast-forward ×4'], ['Options', 'pause']],
    pause: 'PAUSED', resume: 'Resume', nerds: 'Stats for nerds', quit: 'Restart the night', back: '○ Back',
    clients: 'CLIENTS', done: 'done', todo: 'to do', refilled: 'filled in', blocked: 'blocked',
    tCity: 'The city plow is coming. Your driveways will be filled in.', tCity2: 'Filled in! Go back before 7.',
    tDone: 'Driveway done', tCarSnow: 'Complaint: a car got buried', tHitCar: 'Fender bender! Claim', tWall: 'Ouch.',
    tStuck: 'A car is stuck in the street. ○ to push it.', tPushed: 'You got him out. Tip', tMilk: 'The milkman double-parks.',
    tFuelLow: 'Tank almost empty. Gas station at the end of the street.', tFuel: 'Filled up', tDry: 'Out of gas. The mechanic brings a can.',
    tSnowStop: 'The snow stops.', tSeven: '7 a.m. People leave for work.', tFast: 'Fast-forward', tForce: 'The blade is straining!', tNoBlade: 'Blade stuck',
    bT: 'BREAKDOWN! A HOSE BLEW', b: 'The blade dropped and won\'t lift. Hydraulic oil all over the snow.',
    b1: ['✕ Patch it yourself', '25 min · $4.00 · may blow again'], b2: ['○ Call the mechanic', 'from the gas station phone · 45 min · $17.50'], b3: ['□ Finish like this', 'blade down, angle locked · no repair'],
    tPatched: 'Patched. It holds… for now.', tFixed: 'The mechanic changed the hose.',
    repT: 'THE NIGHT\'S REPORT', almT: 'THE ALMANAC', almP: 'page 1 · winter 1965–66',
    rDone: 'Driveways done', rPaid: 'Paid', rFuel: 'Gas', rRep: 'Repairs', rClaims: 'Claims', rTips: 'Tips', rNet: 'Night\'s net',
    rCompl: 'Complaints', rRepu: 'Reputation', rSnow: 'Snowfall', rMoved: 'Snow moved', rKm: 'Km driven', rBlade: 'Blade down', rCast: 'Longest throw',
    rMaxLoad: 'Biggest load', rHits: 'Bumps', rLitres: 'Gas burned', rTop: 'Top speed', rAngle: 'Average angle',
    cont: '✕ Continue', again: '✕ Play the night again · ○ Title',
    alm: (s) => [`First storm of the winter: ${s.fall} cm on rue Masson.`,
      s.done === 12 ? 'All twelve driveways done before 7. Everyone is happy.' : `${s.done} of 12 driveways done on time. ${12 - s.done} unhappy clients.`,
      s.compl ? `${s.compl} complaint${s.compl > 1 ? 's' : ''}. Word gets around on the street.` : 'Not a single complaint. Word gets around too.',
      s.broke ? 'A hose blew in the middle of the night.' : 'The old pickup held up.',
      'To be continued: the rest of the winter.'],
    endNote: 'End of version 0.1. The rest of the winter comes in the next version.',
    week: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], date: 'Dec 17, 1965', km: 'km/h', blade: 'BLADE', up: 'UP', down: 'DOWN',
    names: ['Mrs. Gagnon', 'Mr. Tremblay', 'The Lapointes', 'Mr. Roy', 'Mrs. Côté', 'Mr. Bouchard', 'The Gauthiers', 'Mr. Morin', 'Mrs. Lavoie', 'Mr. Fortin', 'The Gagnés', 'Mr. Ouellet'],
    near: '○ ', help: 'Push the car', fill: 'Fill up', shopN: ['ÉPICERIE', 'BARBIER', 'TAVERNE', 'PHARMACIE', 'CORDONNIER', 'CASSE-CROÛTE', 'QUINCAILLERIE', 'NETTOYEUR'],
    station: 'STATION-SERVICE', plainte: 'complaint',
    howT: 'HOW TO DO A DRIVEWAY', howGoal: 'The goal: 12 green houses before 7 a.m. No snow on the cars.', howHow: 'How to',
    how: [['Drive in nose first', 'blade up'], ['✕ drops the blade', 'at the back of the driveway'], ['L2: back out', 'the blade drags the snow into the street'], ['✕ lift, push the pile', 'right stick: angle · away from cars']],
    coach: ['Go to {n}\'s driveway. Drive in nose first.', '✕: drop the blade at the back.', 'L2: back out into the street. The blade drags the snow.', '✕: lift the blade. The pile stays in the street.', 'Nice! Green house. 11 to go · □ for the list.'],
    coachK: ['Go to {n}\'s driveway. Drive in nose first.', 'Space: drop the blade at the back.', '↓: back out into the street. The blade drags the snow.', 'Space: lift the blade. The pile stays in the street.', 'Nice! Green house. 11 to go · Tab for the list.'],
  } };
const T = (k) => TXT[Save.d.lang][k];
const money = (v) => { if (Math.abs(v) < 0.005) v = 0; return Save.d.lang === 'fr' ? v.toFixed(2).replace('.', ',').replace('-', '−') + ' $' : (v < 0 ? '−$' : '$') + Math.abs(v).toFixed(2); };
const num = (v, d = 0) => Save.d.lang === 'fr' ? v.toFixed(d).replace('.', ',') : v.toFixed(d);

// ── INPUT · PlayStation controller first ───────────────────────────────
// Standard mapping: ✕0 ○1 □2 △3 L1 4 R1 5 L2 6 R2 7 Share 8 Options 9 L3 10 R3 11 D-pad 12-15 PS 16 Touchpad 17
const Input = { keys: {}, prev: {}, padOn: false, padId: '', err: '', last: 'kb' };
addEventListener('keydown', (e) => { Input.keys[e.code] = true; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) e.preventDefault(); Audio.wake(); });
addEventListener('keyup', (e) => { Input.keys[e.code] = false; });
addEventListener('blur', () => { Input.keys = {}; });
function getPads() {
  if (!navigator.getGamepads) { Input.err = 'api'; return []; }
  try { const l = navigator.getGamepads(), out = []; for (let i = 0; i < l.length; i++) if (l[i]) out.push(l[i]); Input.err = ''; return out; }
  catch (e) { Input.err = String(e && e.name); return []; }
}
addEventListener('gamepaddisconnected', () => { if (G.state === 'play' && !getPads().length) G.pause = { sel: 0, nerds: false }; });
function dz(v) { const a = Math.abs(v); if (a < 0.12) return 0; const n = (a - 0.12) / 0.88; return Math.sign(v) * (0.35 * n + 0.65 * n * n); }
function readInput() {
  const K = Input.keys;
  const S = { steer: 0, gas: 0, brake: 0, angle: null, angStep: 0 };
  const raw = { x: false, o: false, sq: false, tri: false, opt: false, pad: false, up: false, down: false, left: false, right: false, l1: false, r1: false };
  S.steer = (K.ArrowRight || K.KeyD ? 1 : 0) - (K.ArrowLeft || K.KeyA ? 1 : 0);
  S.gas = K.ArrowUp || K.KeyW ? 1 : 0; S.brake = K.ArrowDown || K.KeyS ? 1 : 0;
  S.angStep = (K.KeyE ? 1 : 0) - (K.KeyQ ? 1 : 0);
  raw.x = !!(K.Space || K.Enter); raw.o = !!(K.KeyF || K.Backspace); raw.sq = !!K.Tab; raw.tri = !!K.KeyH; raw.opt = !!(K.Escape || K.KeyP); raw.pad = !!K.KeyT;
  raw.up = !!(K.ArrowUp || K.KeyW); raw.down = !!(K.ArrowDown || K.KeyS); raw.left = !!(K.ArrowLeft || K.KeyA); raw.right = !!(K.ArrowRight || K.KeyD);
  raw.l1 = !!K.KeyQ; raw.r1 = !!K.KeyE;
  let seen = false;
  for (const gp of getPads()) {
    seen = true; Input.padId = String(gp.id || '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 26);
    const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), bv = (i) => gp.buttons[i] ? gp.buttons[i].value : 0, ax = gp.axes;
    const lx = dz(ax[0] || 0), rx = dz(ax[2] || 0);
    if (lx || rx || gp.buttons.some((x) => x.pressed)) { Input.last = 'pad'; Audio.wake(); }
    S.steer += lx; S.gas = Math.max(S.gas, bv(7)); S.brake = Math.max(S.brake, bv(6));
    if (Math.abs(ax[2] || 0) > 0.2) S.angle = clamp(rx * 1.15, -1, 1);
    S.angStep += (b(5) ? 1 : 0) - (b(4) ? 1 : 0);
    raw.x ||= b(0); raw.o ||= b(1); raw.sq ||= b(2); raw.tri ||= b(3); raw.opt ||= b(9); raw.pad ||= b(17) || b(8);
    raw.up ||= b(12) || (ax[1] || 0) < -0.6; raw.down ||= b(13) || (ax[1] || 0) > 0.6; raw.left ||= b(14) || (ax[0] || 0) < -0.6; raw.right ||= b(15) || (ax[0] || 0) > 0.6;
    raw.l1 ||= b(4); raw.r1 ||= b(5);
  }
  Input.padOn = seen; S.steer = clamp(S.steer, -1, 1);
  const E = {}; for (const k in raw) E[k] = raw[k] && !Input.prev[k];
  Input.prev = raw; S.e = E; S.h = raw; return S;
}
function padStatus() {
  let pol = ''; try { const fp = document.permissionsPolicy || document.featurePolicy; if (fp && fp.allowsFeature && !fp.allowsFeature('gamepad')) pol = 'x'; } catch (e) { /* unknown */ }
  if (Input.err === 'SecurityError' || pol) return [T('padBlocked'), '#ff6a5a'];
  if (Input.err) return [T('padNone') + ' · ' + Input.err.toUpperCase(), '#ff6a5a'];
  if (Input.padOn) return [T('padOk') + (Input.padId ? ' · ' + Input.padId : ''), '#7cf59a'];
  if (!document.hasFocus()) return [T('padFocus'), '#ffd27a'];
  return [T('padNone'), '#9aa6c8'];
}
let rumbleT = 0;
function rumble(weak, strong, ms) {
  const k = [0, 0.45, 1][Save.d.rumble]; if (!k) return; const now = performance.now(); if (now - rumbleT < 40) return; rumbleT = now;
  try { for (const gp of getPads()) { const va = gp.vibrationActuator; if (va && va.playEffect) { const p = va.playEffect('dual-rumble', { startDelay: 0, duration: ms, weakMagnitude: Math.min(1, weak * k), strongMagnitude: Math.min(1, strong * k) }); if (p && p.catch) p.catch(() => {}); } } } catch (e) { /* none */ }
}

// ── SOUND · synthesized live, thick and low ─────────────────────────────
const Audio = {
  ac: null, master: null, eng: null, scrape: null, wind: null, music: null, musicOn: false, mstep: 0, mtime: 0,
  wake() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ac = this.ac = new AC(); const m = this.master = ac.createGain(); m.gain.value = 0.8;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; m.connect(comp); comp.connect(ac.destination);
    // noise buffer
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.nb = nb;
    // engine: detuned saws + sub square through a lowpass, the old V8 at idle
    const eg = ac.createGain(); eg.gain.value = 0; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320; lp.Q.value = 4;
    const o1 = ac.createOscillator(), o2 = ac.createOscillator(), o3 = ac.createOscillator(); o1.type = 'sawtooth'; o2.type = 'sawtooth'; o3.type = 'square';
    const g3 = ac.createGain(), trem = ac.createGain(); g3.gain.value = 0.6; trem.gain.value = 1; o1.connect(lp); o2.connect(lp); o3.connect(g3); g3.connect(lp); lp.connect(trem); trem.connect(eg); eg.connect(m);
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 9; lg.gain.value = 0.18; lfo.connect(lg); lg.connect(trem.gain);   // the idle lope, inside the volume: silent when the engine is off
    [o1, o2, o3, lfo].forEach((o) => o.start()); this.eng = { g: eg, lp, o1, o2, o3, lfo };
    // blade scrape + snow whoosh
    const mk = (type, f, q) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(m); s.start(); return { g, fl }; };
    this.scrape = mk('bandpass', 2400, 3); this.whoosh = mk('lowpass', 700, 0.7); this.wind = mk('bandpass', 420, 0.6);
    this.spin = mk('bandpass', 900, 1.6); this.spinLo = mk('lowpass', 260, 1.2);   // tires spinning in snow: a hiss on a growl
    this.music = ac.createGain(); this.music.gain.value = 0.22; const mlp = ac.createBiquadFilter(); mlp.type = 'lowpass'; mlp.frequency.value = 2600; this.music.connect(mlp); mlp.connect(m);
  },
  set(p, v, t = 0.06) { if (this.ac) p.setTargetAtTime(v, this.ac.currentTime, t); },
  engine(on, rpm, load) {
    if (!this.ac) return; const e = this.eng, f = 34 + rpm * 46;
    this.set(e.g.gain, on ? 0.2 + load * 0.12 : 0); this.set(e.o1.frequency, f); this.set(e.o2.frequency, f * 1.012); this.set(e.o3.frequency, f / 2); this.set(e.lp.frequency, 220 + rpm * 520 + load * 200); this.set(e.lfo.frequency, 6 + rpm * 14);
  },
  tires(s) { if (!this.ac) return; this.set(this.spin.g.gain, s * 0.55); this.set(this.spin.fl.frequency, 700 + s * 900); this.set(this.spinLo.g.gain, s * 0.6); },
  blade(scrape, cast, wind) { if (!this.ac) return; this.set(this.scrape.g.gain, scrape * 0.07); this.set(this.whoosh.g.gain, cast * 0.5); this.set(this.wind.g.gain, wind * 0.05); },
  thump(s = 1) { // fat, low impact
    const ac = this.ac; if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.35);
    g.gain.setValueAtTime(0.9 * s, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.55);
    const n = ac.createBufferSource(), ng = ac.createGain(), f = ac.createBiquadFilter(); n.buffer = this.nb; f.type = 'lowpass'; f.frequency.value = 900; ng.gain.setValueAtTime(0.5 * s, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.25); n.connect(f); f.connect(ng); ng.connect(this.master); n.start(t); n.stop(t + 0.3);
  },
  tone(f, d, type = 'square', v = 0.15, slide = 0, when = 0, dest) {
    const ac = this.ac; if (!ac) return; const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(dest || this.master); o.start(t); o.stop(t + d + 0.02);
  },
  horn() { this.tone(330, 0.5, 'sawtooth', 0.07); this.tone(415, 0.5, 'sawtooth', 0.06); this.tone(165, 0.5, 'triangle', 0.12); },
  ding() { this.tone(880, 0.12, 'triangle', 0.2); this.tone(1320, 0.3, 'triangle', 0.18, 0, 0.1); },
  bad() { this.tone(110, 0.35, 'sawtooth', 0.22, 0.7); this.tone(104, 0.35, 'square', 0.12, 0.7); },
  blip() { this.tone(660, 0.06, 'triangle', 0.08); },
  brush() { const ac = this.ac, t = ac.currentTime, n = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); n.buffer = this.nb; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = 0.8; g.gain.setValueAtTime(0.025, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.07); n.connect(f); f.connect(g); g.connect(this.music); n.start(t); n.stop(t + 0.08); },
  hiss() { const ac = this.ac; if (!ac) return; const t = ac.currentTime, n = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); n.buffer = this.nb; f.type = 'highpass'; f.frequency.value = 2500; g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.4); n.connect(f); f.connect(g); g.connect(this.master); n.start(t); n.stop(t + 1.5); },
  // a little reel for the title and the almanac: square lead, triangle bass, a ticking hi-hat
  REEL: [[69, 45], [72, 0], [76, 52], [72, 0], [74, 50], [71, 0], [67, 43], [71, 0], [69, 45], [72, 0], [76, 52], [79, 0], [81, 53], [79, 0], [76, 48], [74, 0],
    [72, 45], [74, 0], [76, 52], [77, 0], [76, 48], [74, 0], [72, 43], [71, 0], [69, 45], [71, 0], [72, 40], [74, 0], [72, 45], [71, 0], [69, 45], [0, 0]],
  tick(dt) {
    if (!this.ac || !this.musicOn) return; this.mtime -= dt; const step = 60 / 132 / 2;
    while (this.mtime <= 0) {
      const [n, b] = this.REEL[this.mstep % this.REEL.length], f = (m) => 440 * Math.pow(2, (m - 69) / 12);
      if (n) { this.tone(f(n), step * 0.95, 'triangle', 0.16, 0, 0, this.music); this.tone(f(n) * 2, step * 0.5, 'sine', 0.025, 0, 0, this.music); }
      if (b) this.tone(f(b - 12), step * 1.8, 'sine', 0.34, 0, 0, this.music);
      if (this.mstep % 2 === 1) this.brush();
      this.mstep++; this.mtime += step;
    }
  },
};
