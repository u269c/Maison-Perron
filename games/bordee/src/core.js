'use strict';
// ── LA GRANDE EMBORDÉE · Les Productions Maison Perron ─────────────────────
// Act I slice: the first storm of winter 1965–66, rue Masson, one pickup, twelve driveways.
// Everything is drawn in code and every sound is synthesized live. One file, no dependencies.
const VERSION = '0.27';
const VW = 960, VH = 540;                 // the screen, in game pixels
let DRY = false;                          // true while the game tries an answer on a copy of your life (choices.js)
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
const UIF = '"Perron", "Trebuchet MS", "Segoe UI", system-ui, sans-serif';   // the typefaces travel inside the file: the same page everywhere
const MONO = '"PerronMono", ui-monospace, "SF Mono", Menlo, Consolas, monospace';

// ── SAVE ──────────────────────────────────────────────────────────────
const Save = { d: { rumble: 2, cur: 0, slots: [null, null, null] },   // three games; each one keeps its street (a seed), its nights and its best
  load() { try { const s = JSON.parse(localStorage.getItem('bordee.v1') || 'null'), o = s || JSON.parse(localStorage.getItem('bordee.v0') || '{}'); if (s) Object.assign(this.d, s); else for (const k of ['rumble', 'dynCam', 'easy']) if (k in o) this.d[k] = o[k]; if (!Array.isArray(this.d.slots) || this.d.slots.length !== 3) this.d.slots = [null, null, null]; if (this.d.slots.some((q) => q && q.car && !q.car.tks)) { this.d.slots = this.d.slots.map((q) => q && q.car && !q.car.tks ? null : q); this.d.wiped = 1; } } catch (e) { try { const bad = localStorage.getItem('bordee.v1'); if (bad) localStorage.setItem('bordee.v1.bad', bad); } catch (_) { /* private mode */ } } },
  store() { if (DRY) return; if (typeof DBG !== 'undefined' && DBG.on) return DBG.store(); const s = JSON.stringify(this.d); try { localStorage.setItem('bordee.v1', s); } catch (e) { try { for (const i of [0, 1, 2]) localStorage.removeItem('bordee.nuit.' + i); localStorage.setItem('bordee.v1', s); } catch (f) { /* no room at all, or a private window */ } } } };   // no room left: the careers go before the nights put aside
Save.load();
// another tab saved: take its version, but stay on your own slot. Last one to write used to wipe the other
addEventListener('storage', (e) => { if (e.key !== 'bordee.v1' || !e.newValue || (typeof DBG !== 'undefined' && DBG.on)) return; const cur = Save.d.cur; Save.load(); Save.d.cur = cur; });

// ── WORDS (FR first, EN a toggle away) ─────────────────────────────────
// One language, the city's: Franglais. No French or English version.
const TXT = {
    sub: 'Une business de déneigement. Montréal, 1965 → 2040.', start: 'COMMENCER', opts: 'OPTIONS', vib: 'VIBRATIONS DU CONTROLLER', ctl: 'LES CONTROLS', rumble: 'VIBRATIONS', camL: 'CAMÉRA', camDyn: 'SMOOTH, ELLE ZOOME', camFix: 'FIXE',
    dashL: 'DASH', dash0: 'FORD 65', dash1: 'GRAPPE RADIALE',
    rOff: 'OFF', rSoft: 'SOFT', rStrong: 'FULL PIN', press: 'Pèse sur ✕',
    padOk: 'CONTROLLER OK', padNone: 'CONTROLLER : PÈSE SUR UN PITON', padFocus: 'CONTROLLER : CLIQUE DANS LA GAME D\'ABORD', padBlocked: 'CONTROLLER : BLOQUÉ PAR CETTE PAGE',
    v01: 'v0.27 · des trucks, des trous pis des dindes',
    introT: 'HIVER 1965–66',
    intro: ['Gérard Perron a 34 ans, un pick-up usagé, une blade droite pis {Nw} clients sur {st}.',
      'Il neige depuis le souper. Le monde part travailler à 7 h. Leurs driveways doivent être clean.',
      'Le plow de la Ville passe vers 3 h 30. Y va toute reboucher ça.'],
    go: '✕ Start le truck',
    ctlT: 'LE CONTROLLER', c: [['Stick gauche', 'steerer'], ['R2 / L2', 'gaz / brake, pis reculer une fois stoppé'], ['Stick droit ou L1 / R1', 'l\'angle de la blade'], ['✕', 'blade up / down'],
      ['○', 'donner un coup de main, faire le plein'], ['□', 'la liste des clients'], ['△', 'le horn'], ['Touchpad', 'fast-forward ×4'], ['R3', 'Ti-Vert : 2×4 / 4×4'], ['Options', 'pause']],
    pause: 'PAUSE', resume: 'Back au volant', nerds: 'Stats for nerds', quit: 'Recommencer la nuit', toMenu: 'Menu principal', slotT: 'CHOISIS TA GAME', slotNew: 'NOUVELLE GAME', slotNew2: 'une rue toute neuve, juste pour toi', slotN: 'Clients', slotP: 'Nuits jouées', slotL: 'Prochaine storm', slotB: 'Meilleure nuit', slotWipe: 'Scrapper cette game pis repartir sur une nouvelle rue ?', slotK1: '✕ Starter la game · ○ Back', slotK2: '✕ Jouer · □ Repartir à neuf · ○ Back', slotK3: '✕ Oui, scrappe ça · ○ Non', back: '○ Back',
    clients: 'LES CLIENTS', done: 'clean', todo: 'à faire', refilled: 'rebouché', blocked: 'bloqué',
    tCity: 'Le plow de la Ville s\'en vient. Tes driveways vont se faire reboucher.', tCity2: 'Rebouché ! Repasse avant 7 h.',
    tDone: 'Driveway clean', tCarSnow: 'Plainte : un char enterré', tHitCar: 'Accrochage ! Claim', tWall: 'Ouch.',
    tStuck: 'Un char est stuck dans la rue. ○ pour le pousser.', tPushed: 'Tu l\'as sorti de là. Tip', tMilk: 'Le milkman se parke en double.',
    tFuelLow: 'La tank est quasiment vide. Station de gaz au bout de la rue.', tFuel: 'Tank pleine', tDry: 'Out of gas. Le mécano s\'en vient avec un bidon.',
    tSnowStop: 'La neige a lâché pour de bon.', tLull: 'Ça slaque un peu. C\'est le temps d\'en faire.', tSnowBack: 'La neige repart.', rPasses: 'Passes payées', rHalf: 'à moitié prix', lvlUp: 'Night in the black ! Prochaine storm : plus grosse.', lvls: ['petite', 'moyenne', 'grosse'], fSnow: 'neige', fPlow: 'plow de la Ville', tSeven: '7 h. Le monde part travailler.', tFast: 'Fast-forward', tForce: 'La blade force !', tNoBlade: 'Blade jammée',
    bT: 'BREAKDOWN ! LA HOSE A LÂCHÉ', b: 'La blade est tombée pis a remonte pus. Ça pisse l\'huile sur la neige.',
    b1: ['✕ Patcher ça toi-même', '25 min · 4,00 $ · peut relâcher'], b2: ['○ Caller le mécano', 'du téléphone de la station · 45 min · 17,50 $'], b3: ['□ Finir la run de même', 'blade down, angle jammé · pas de réparation'],
    tPatched: 'Patché. Ça tient… for now.', tFixed: 'Le mécano a changé la hose.',
    repT: 'LE REPORT DE LA NUIT', almT: 'L\'ALMANACH', almP: 'page 1 · hiver 1965–66',
    rDone: 'Driveways clean', rPaid: 'Payé cash', rFuel: 'Gaz', rRep: 'Réparations', rClaims: 'Claims', rTips: 'Tips', rNet: 'Net de la nuit',
    rCompl: 'Plaintes', rRepu: 'Réputation', rSnow: 'Neige tombée', rMoved: 'Neige tassée', rKm: 'Km roulés', rBlade: 'Blade down', rCast: 'Plus long cast',
    rMaxLoad: 'Plus gros load', rHits: 'Accrochages', rLitres: 'Gaz brûlé', rTop: 'Top speed', rAngle: 'Angle moyen',
    cont: '✕ Continuer', again: '✕ Rejouer la nuit · ○ Menu',
    endNote: 'C\'est tout pour l\'Acte I so far. Le reste de l\'hiver s\'en vient.',
    week: ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'], date: '17 déc. 1965', date2: '18 déc. 1965', nap: 'Dormir dans le truck', napping: 'Zzz… le heater au boutte', rSide: 'Jobs à côté', sign1: 'Un voisin signe avec toi pour la prochaine storm !', signN: '{k} voisins signent pour la prochaine storm !', rdNet: 'Radio : pas de signal ici. Joue avec le fichier téléchargé, avec internet.', rdNone: 'rien que du static', rdClick: 'clique une fois dans la game', howRadK: 'Radio : V on/off · Z / X change de poste · C change de pays (Coney Island, France, 日本…), en direct', howRadP: 'Radio : D-pad ↓ on/off · ← → change de poste · ↑ change de pays (Montréal, France, 日本…), en direct', picky: 'fancy', tPicky: ' : « Ça c\'est clean ! »', howPicky: '★ Client fancy : gratte jusqu\'à la ligne sur sa jauge, pis y paye 3 $ de plus la passe, 6 $ de plus à 7 h.', tShove: 'La Ville te tasse, pis t\'envoie le bill !', trT: 'TROPHÉES', donut: ['Un beigne !', 'Deux beignes !', 'LA TOUPIE !'], heille: ['Heille !', 'Woh !', 'Wô menute !', 'T\'es malade !', 'Attention !', 'Ayoye !', 'Es-tu tombé sur la tête ?', 'Woh les moteurs !', 'Wô bec !', 'R\'garde où tu vas !', 'Ôte-toi d\'là !', 'Maudit fou !', 'Espèce de cornichon !', 'Gros nono !', 'Grand niaiseux !', 'Tabarouette !', 'Tabarnouche !', 'Câline de bine !', 'Saperlipopette !', 'Mautadit !', 'Bout d\'viarge !', 'Torrieu !', 'Batinse !', 'Bonyenne !', 'Cré maudit !', 'Ben là là !', 'T\'as-tu ton permis ?', 'Yé où, ton permis ?', 'Apprends à chauffer !', 'Chauffard !', 'Les yeux, c\'est pour voir !', 'Mets tes lunettes !', 'C\'t un trottoir, ça !', 'Va jouer dans l\'trafic !', 'T\'es pas tout seul !', 'J\'ai failli mourir !', 'Mon cœur !', 'Mes bottes neuves !', 'Mon foulard !', 'Ma tuque !', 'Tu vas m\'tuer !', 'Slaque un peu !', 'Pogne pas les nerfs !', 'Capote pas !', 'Franchement !', 'Voyons, toé !', 'Ça va pas, non ?', 'T\'as l\'air fin, là !', 'Fais attention, épais !', 'Tête de pioche !', 'Tête d\'eau !', 'Pas d\'allure !', 'J\'vas l\'dire à ta mère !', 'J\'appelle la police !', 'J\'ai pris ta plaque !', 'Retourne à Laval !'], tasse: ['Correct, correct !', 'Les nerfs !', 'On t\'a entendu !', 'Y a du monde qui dort !', 'Oui, oui, j\'me tasse !', 'Minute, papillon !', 'Klaxonne pas après moé !', 'Ça va, ça va !', 'Deux secondes !', 'Bon, bon, bon…'], burr: ['Ben voyons donc !', 'Brrr !', 'Ah ben là !', 'Mon char !'], drunk: ['J\'ai rien bu !', 'Y était pas là, lui…', 'Chu correct, chu correct'], tCrash: 'BANG ! Un gars chaud vient de rentrer dans un char.', tDrunkUs: 'Le gars chaud te rentre dedans. Il paye cash, pas de police', tMove: 'Le gars s\'en vient tasser son char', tHonk: 'Mal parké ! Klaxonne', jDone: 'Job faite', jFree: 'gaz gratis pour la nuit !', jGas: 'GAZ GRATIS', jDoor: ['Hey, tu ferais-tu la mienne ?', 'Mon gars m\'a lâché. T\'as-tu deux minutes ?', 'Cash, là, tout de suite !', 'J\'ai le dos fini. Tu me sauves la vie ?'], jStation: 'La station : cleane ma cour, ton gaz est gratis à soir', jLot: 'L\'épicier : faut que ma cour soit clean pour l\'ouverture', jHyd: 'La Ville : une borne-fontaine à dégager', km: 'km/h', blade: 'BLADE', up: 'UP', down: 'DOWN',
    names: ['Mme Gagnon', 'M. Tremblay', 'Les Lapointe', 'M. Roy', 'Mme Côté', 'M. Bouchard', 'Les Gauthier', 'M. Morin', 'Mme Lavoie', 'M. Fortin', 'Les Gagné', 'M. Ouellet'],
    near: '○ ', help: 'Pousser le char', fill: 'Faire le plein', shopN: ['ÉPICERIE', 'BARBIER', 'TAVERNE', 'PHARMACIE', 'CORDONNIER', 'CASSE-CROÛTE', 'QUINCAILLERIE', 'NETTOYEUR'],
    station: 'STATION-SERVICE', plainte: 'plainte',
    howT: 'COMMENT CLEANER UN DRIVEWAY', howGoal: '6 $ la passe, 12 $ de plus si c\'est vert à 7 h, 6 $ si c\'est jaune. Pas de neige sur les chars !', howHow: 'How to',
    how: [['Rentre le nez first', 'blade up'], ['✕ : drop la blade', 'dans le fond du driveway'], ['L2 : recule', 'la blade tire la neige jusque dans la rue'], ['✕ lève, tasse le tas', 'stick droit : angle · loin des chars']],
    coach: ['Va au driveway de {n}. Rentre le nez first.', '✕ : drop la blade dans le fond.', 'L2 : recule jusque dans la rue. La blade tire la neige.', '✕ : lève la blade. Le tas reste dans la rue.', 'Nice ! Maison verte. Encore {R} · □ pour la liste.'],
    coachK: ['Va au driveway de {n}. Rentre le nez first, avec les flèches.', 'S : drop la blade dans le fond.', '↓ : recule jusque dans la rue. La blade tire la neige.', 'W : lève la blade. Le tas reste dans la rue.', 'Nice ! Maison verte. Encore {R} · Q pour la liste.'],
    howK: [['Rentre le nez first', 'flèches · blade up'], ['S : drop la blade', 'dans le fond du driveway'], ['↓ : recule', 'la blade tire la neige jusque dans la rue'], ['W lève, tasse le tas', 'A / D : angle · loin des chars']],
    howKeys: 'Flèches : steerer, gaz, brake · W/S : blade up/down · A/D : angle · E : action · Q : clients · F : horn · R : fast-forward · T : 2×4 / 4×4 · Esc : pause', howPad: 'R2 gaz · L2 brake · ✕ blade · stick droit : angle · ○ action · □ clients · △ horn · Touchpad : fast-forward · Options : pause',
    hintPad: 'R2 gaz · ✕ blade · stick droit : angle · □ clients', hintKey: 'Flèches : drive · W/S : blade · A/D : angle · Q : clients', snd: '♪ Clique une fois dans la game pour le son', keys: '',
};
// on the keyboard the PlayStation signs turn into keys, and the text knows which street and how many doors
const KEYN = { '✕': '[Espace]', '○': '[E]', '□': '[Q]', '△': '[F]' }, NW = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
const kbz = (s) => Input.last === 'pad' ? s : s === 'L1' ? 'Z' : s === 'R1' ? 'C' : s.replace(/[✕○□△]/g, (c) => KEYN[c]);
const WORDS = { st: () => (World.name[0] === 'a' ? 'l\'' : 'la ') + World.name, Nw: () => NW[World.clients.length], N: () => World.clients.length, R: () => World.clients.length - 1 };
const fillT = (v) => typeof v === 'string' ? kbz(v).replace(/\{(st|N|Nw|R)\}/g, (_, k) => WORDS[k]()) : Array.isArray(v) ? v.map(fillT) : v;
const T = (k) => fillT(TXT[k]);
const money = (v) => fmtD(v * pxk());   // dollars of 1965 in, dollars of the day out (years.js)
const num = (v, d = 0) => v.toFixed(d).replace('.', ',');

// ── INPUT · PlayStation controller first ───────────────────────────────
// Standard mapping: ✕0 ○1 □2 △3 L1 4 R1 5 L2 6 R2 7 Share 8 Options 9 L3 10 R3 11 D-pad 12-15 PS 16 Touchpad 17
const Input = { keys: {}, prev: {}, padOn: false, padId: '', err: '', last: 'kb' };
addEventListener('keydown', (e) => { Input.keys[e.code] = true; Input.last = 'kb'; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) e.preventDefault(); Audio.wake(); });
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
  const raw = { x: false, o: false, sq: false, tri: false, opt: false, pad: false, up: false, down: false, left: false, right: false, l1: false, r1: false, rl: false, rr: false, ru: false, rd: false, lev: false, dbg: false };
  // right hand on the arrows drives; left hand on WASD works the blade and the rest
  const now = performance.now(), kd = Math.min(0.05, (now - (Input.kt || now)) / 1000); Input.kt = now;
  const ramp = (k, to, up, dn) => { const v = Input[k] || 0, r = (Math.abs(to) > Math.abs(v) && to * v >= 0 ? up : dn) * kd; return Input[k] = Math.abs(to - v) <= r ? to : v + Math.sign(to - v) * r; };
  S.steer = ramp('ks', (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0), 3.6, 8);   // a tap nudges, holding turns the wheel all the way
  const kg = Input.kg || 0; S.gas = ramp('kg', K.ArrowUp ? 1 : 0, kg < 0.7 ? 5 : 0.5, 9); S.brake = ramp('kb', K.ArrowDown ? 1 : 0, 5, 12);   // eases in, so the tires don't spin at every start
  S.angStep = (K.KeyD ? 1 : 0) - (K.KeyA ? 1 : 0);
  const kw = !!K.KeyW, kz = !!K.KeyS; S.bl = kw && !Input.pw ? 1 : kz && !Input.ps ? -1 : 0; Input.pw = kw; Input.ps = kz;
  raw.x = !!(K.Space || K.Enter); raw.o = !!(K.KeyE || K.Backspace); raw.sq = !!(K.KeyQ || K.Tab); raw.tri = !!K.KeyF; raw.opt = !!(K.Escape || K.KeyP); raw.pad = !!K.KeyR;
  raw.up = !!(K.ArrowUp || kw); raw.down = !!(K.ArrowDown || kz); raw.left = !!(K.ArrowLeft || K.KeyA); raw.right = !!(K.ArrowRight || K.KeyD);
  raw.rl = !!K.KeyZ; raw.rr = !!K.KeyX; raw.ru = !!K.KeyC; raw.rd = !!K.KeyV; raw.lev = !!K.KeyT; raw.r1 = !!K.KeyC; raw.l1 = !!K.KeyZ; raw.dbg = !!K.KeyG;
  let seen = false;
  for (const gp of getPads()) {
    seen = true; Input.padId = String(gp.id || '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 26);
    const b = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed), bv = (i) => gp.buttons[i] ? gp.buttons[i].value : 0, ax = gp.axes;
    const lx = dz(ax[0] || 0), rx = dz(ax[2] || 0);
    if (lx || rx || gp.buttons.some((x) => x.pressed)) { Input.last = 'pad'; Audio.wake(); }
    S.steer += lx; S.gas = Math.max(S.gas, bv(7)); S.brake = Math.max(S.brake, bv(6));
    if (Math.abs(ax[2] || 0) > 0.2) S.angle = clamp(rx * 1.15, -1, 1);
    S.angStep += (b(5) ? 1 : 0) - (b(4) ? 1 : 0);
    raw.x ||= b(0); raw.o ||= b(1); raw.sq ||= b(2); raw.tri ||= b(3); raw.opt ||= b(9); raw.pad ||= b(17) || (gp.buttons.length < 18 && b(8));   // the touchpad; Share only where there's no touchpad
    raw.up ||= b(12) || (ax[1] || 0) < -0.6; raw.down ||= b(13) || (ax[1] || 0) > 0.6; raw.left ||= b(14) || (ax[0] || 0) < -0.6; raw.right ||= b(15) || (ax[0] || 0) > 0.6;
    raw.l1 ||= b(4); raw.r1 ||= b(5); raw.rl ||= b(14); raw.rr ||= b(15); raw.ru ||= b(12); raw.rd ||= b(13); raw.lev ||= b(11); raw.dbg ||= b(10) || (gp.buttons.length >= 18 && b(8));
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
