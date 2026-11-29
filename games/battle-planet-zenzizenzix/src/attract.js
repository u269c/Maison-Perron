// ============================================================================
// TITLE + ATTRACT MODE (Nov 28, the "make me go OMG" pass; design: review/title/*.md)
// The title is key art: a spinning sunburst, the planet, warriors mid-move, and a logo that slams in letter by
// letter. Left alone 14 s, the arcade loop runs: roll call of all twelve, two live demo fights on random worlds and
// screens (two computer warriors showing off: demo.js), a "meanwhile…" card, a boss tease that stops at the door,
// and a high-score table. Any button, any time: straight back to the title.
// ============================================================================
const WCOL = { amiral: ['#2a3a7a', '#e0b45a'], marge: ['#ff4f8a', '#ffd23f'], cyborg: ['#ff7a2a', '#3a2a2a'], papi: ['#3ab0c8', '#f4ead8'], ruby: ['#e0302a', '#ffd23f'], spora: ['#7ad84a', '#2a4a1a'],
  magneto: ['#c82a2a', '#7ac8ff'], doc: ['#8a8a4a', '#f4ead8'], demi: ['#ff5a36', '#5ab8ff'], bernache: ['#f4ead8', '#2a2a2a'], raccoon: ['#ffb03a', '#4a3a2a'], soldier: ['#4a5a2e', '#ff4a2a'] };
// roll call: name, epithet, the shout during the special (review/title/dialogue.md)
const ROLL = {
  amiral: ['AMIRAL REMORDS', 'ADMIRAL REMORDS', 'Désobéissant depuis vingt ans', 'Disobeying for twenty years', 'Bordée générale ! Avec remords !', 'All guns! With remorse!'],
  marge: ['MARGE LA ROADIE', 'MARGE THE ROADIE', 'Le volume, c’est elle', 'She IS the volume', 'BIG BERTHA, AU MAX !', 'BIG BERTHA, ALL THE WAY UP!'],
  cyborg: ['LE GROS CYBORG', 'THE BIG CYBORG', 'Ne court jamais. Arrive toujours.', 'Never runs. Always arrives.', 'Pousse-toi. Lave.', 'Move. Lava.'],
  papi: ['PAPI DES MARÉES', 'GRANDPA TIDES', 'Dans la fleur de l’âge', 'In the prime of life', 'Hue, la bête ! Priorité aux aînés !', 'Giddy-up! Seniors first!'],
  ruby: ['RUBY TONNERRE', 'RUBY THUNDER', 'Guitariste à paratonnerre', 'Lightning-rod shredder', 'Un, deux, trois… FOUDRE !', 'One, two, three… ZAP!'],
  spora: ['SPORA', 'SPORA', 'Quatre mille, plus Gérard', 'Four thousand, plus Gérard', 'Nous éternuons. Sur vous.', 'We sneeze. On you.'],
  magneto: ['DOCTEUR MAGNÉTO', 'DOCTOR MAGNETO', 'Lutteur masqué, aimant géant', 'Masked wrestler, giant magnet', 'Viens ici. T’as pas le choix !', 'Come here. You’ve got no choice!'],
  doc: ['DOC SUTURE', 'DOC SUTURE', 'Recoud tout. Juge tout.', 'Stitches all. Judges all.', 'Attrape ! Pas l’aiguille : la trousse !', 'Catch! Not the needle: the kit!'],
  demi: ['DEMI', 'DEMI', 'Moitié flamme, moitié givre', 'Half flame, half frost', 'Grillés ou surgelés ?', 'Grilled or frozen?'],
  bernache: ['BERNACHE', 'BERNACHE', 'Oie. Rage. Principes.', 'Goose. Rage. Principles.', 'HOOONK ! (Traduction : dégagez.)', 'HOOONK! (Translation: scram.)'],
  raccoon: ['LE RATON DE L’ESPACE', 'THE SPACE RACCOON', 'Fusée, poubelles et un plan', 'Rockets, trash and a plan', 'Lève les yeux ! … Trop tard !', 'Look up! … Too late!'],
  soldier: ['JEAN-LOUIS CARNAGE', 'JEAN-LOUIS CARNAGE', 'Hurle d’abord, hurle ensuite', 'Yells first, yells later', 'À mon signal ! … C’ÉTAIT LE SIGNAL !', 'On my signal! … THAT WAS THE SIGNAL!']
};
const PRESS_LINES = [['PÈSE SUR START', 'PRESS START'], ['INSÈRE UNE LIMONADE', 'INSERT LEMONADE'], ['PÈSE SUR START. MÊME SI C’EST PAS MARDI.', 'PRESS START. EVEN IF IT’S NOT TUESDAY.'],
  ['LA BERNACHE ATTEND. PÈSE. VITE.', 'THE GOOSE IS WAITING. PRESS. NOW.'], ['START, OU MADAME TE CLASSE.', 'START, OR MADAME FILES YOU.']];
const BOSS_TEASE = {   // per world: the boss's look, name, title, line
  0: ['VILLEN', 'LORD VILLEN-HÜÜS', ['Seigneur de l’astéroïde', 'Lord of the Asteroid'], ['Je ne sors que le mardi. Devinez quel jour on est.', 'I only go out on Tuesdays. Guess what day it is.']],
  1: ['OSCAR', 'OSCAR', ['Barman de De Soif', 'Bartender of De Soif'], ['Une limonade ? Servie avec un crochet du droit.', 'Lemonade? Served with a right hook.']],
  2: ['CALVE', 'CALVE-HAIR', ['Ciseaux d’or de Bouldaire', 'Golden Scissors of Bouldaire'], ['Juste les pointes ? Non. TOUT.', 'Just the ends? No. EVERYTHING.']],
  4: ['PRETRE', 'PRÊTRE-O-DAME', ['Gardien de la grande cloche', 'Keeper of the Great Bell'], ['Je vous bénis… avec mes pieds !', 'I’ll bless you… with my feet!']],
  5: ['PANIC', 'DR PaNIC', ['Professeur de chimie (Pa + Ni + C)', 'Chemistry professor (Pa + Ni + C)'], ['SANS RENDEZ-VOUS ?! Mes bébés… ATTAQUEZ ! S’il vous plaît !', 'NO APPOINTMENT?! Babies… ATTACK! Please!']]
};
const HISCORES = [['MADAME METAL FACE', 'CLASSÉ', 'FILED'], ['BERNACHE', 'HONK', 'HONK'], ['JEAN-LOUIS CARNAGE', '999 999 !!!', '999 999 !!!'], ['PAPI DES MARÉES', '1977 (ET 1981)', '1977 (AND 1981)'],
  ['LE RATON', '3 CASQUES + 1 SANDWICH', '3 HELMETS + 1 SANDWICH'], ['SPORA', '4000 (+ GÉRARD)', '4000 (+ GÉRARD)'], ['OSCAR', '1 LIMONADE', '1 LEMONADE'], ['CALVE-HAIR', 'JUSTE LES POINTES', 'JUST THE ENDS'],
  ['L’AGENT', '??? (PAS DE STYLO)', '??? (NO PEN)'], ['VILLEN-HÜÜS', 'MARDI', 'TUESDAY']];
const CREDITS = [['Aucun dentier n’a été blessé dans ce jeu.', 'No dentures were harmed in this game.'], ['Coiffure : Calve-Hair. Plaintes : la police.', 'Hair: Calve-Hair. Complaints: the police.'],
  ['Traduction des HONK : Bernache. Sans commentaire.', 'HONK translation: Bernache. No comment.'], ['Rafraîchissements : Oscar. Limonade seulement.', 'Refreshments: Oscar. Lemonade only.'],
  ['Paperasse : Madame Metal Face. Classé.', 'Paperwork: Madame Metal Face. Filed.'], ['Stylo de l’agent : toujours introuvable.', 'Officer’s pen: still missing.'], ['Villen-Hüüs sera de retour… mardi.', 'Villen-Hüüs will be back… Tuesday.']];
const SP_CAP = { bernache: ['HONK-O !', 'HONK-O!'], ruby: ['ZZZAP !', 'ZZZAP!'], demi: ['SURGELÉ !', 'FLASH-FROZEN!'], marge: ['LARSEN !', 'FEEDBACK!'], magneto: ['AIMANTÉS !', 'MAGNETIZED!'],
  doc: ['SOIGNÉ ! (+1 POINT DE SUTURE)', 'PATCHED UP! (+1 STITCH)'], soldier: ['MODE CARNAGE !', 'CARNAGE MODE!'], raccoon: ['CHIPÉ PAR LE RATON !', 'YOINKED BY THE RACCOON!'], amiral: ['BOUM ! BOUM ! BOUM !', 'KA-BOOM ×3!'],
  cyborg: ['LAVE !', 'LAVA!'], papi: ['PRIORITÉ AUX AÎNÉS !', 'SENIORS FIRST!'], spora: ['ATCHOUM ×4000 !', 'ACHOO ×4000!'] };
const ANNOUNCE = [['LES RETRAITÉS SONT DE RETOUR !', 'THE RETIREES ARE BACK!'], ['Douze héros. Neuf rouages. Zéro sieste !', 'Twelve heroes. Nine gears. Zero naps!'],
  ['Tenez vos dentiers… ÇA VA BRASSER !', 'Hold on to your dentures… HERE WE GO!'], ['On est mardi. Villen-Hüüs est SORTI !', 'It’s Tuesday. Villen-Hüüs is OUT!']];
const ATT = { on: false, beat: '', t: 0, idle: 0, slam: 0, loop: 0, cast: [], lastLv: -1, cap: null, frozen: null, demoN: 0 };
const easeOutBack = u => { const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const easeOutExpo = u => u >= 1 ? 1 : 1 - Math.pow(2, -10 * u);
const easeBounce = u => { const n = 7.5625, d = 2.75; if (u < 1 / d) return n * u * u; if (u < 2 / d) return n * (u -= 1.5 / d) * u + .75; if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + .9375; return n * (u -= 2.625 / d) * u + .984375; };
function shuffled(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

// ---- the key art: sky, sunburst, the planet --------------------------------
function titleSky(B, t) {
  const g = B.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, '#1b1240'); g.addColorStop(.7, '#3a1d5a'); g.addColorStop(1, '#140a32'); B.fillStyle = g; B.fillRect(0, 0, 960, 540);
  B.save(); B.translate(480, 200); B.rotate(t * .15); for (let k = 0; k < 28; k++) { B.fillStyle = k % 2 ? '#2b1d6b' : '#ff5a36'; B.globalAlpha = k % 2 ? 1 : .55; B.beginPath(); B.moveTo(0, 0); B.arc(0, 0, 900, k / 28 * Math.PI * 2, (k + 1) / 28 * Math.PI * 2); B.fill(); } B.restore(); B.globalAlpha = 1;
  const gl = B.createRadialGradient(480, 200, 20, 480, 200, 330); gl.addColorStop(0, 'rgba(255,214,90,.75)'); gl.addColorStop(1, 'rgba(255,214,90,0)'); B.fillStyle = gl; B.fillRect(0, 0, 960, 540);
  const px = 150 + Math.sin(t / 8 * Math.PI * 2) * 6;   // ZenzizenziX itself, cut by the frame
  B.fillStyle = '#3ad0c0'; B.beginPath(); B.arc(px, 120, 120, 0, 7); B.fill(); B.save(); B.beginPath(); B.arc(px, 120, 120, 0, 7); B.clip();
  B.fillStyle = '#ffe08a'; for (let k = 0; k < 5; k++) B.fillRect(px - 130, 40 + k * 36 + Math.sin(k * 2) * 6, 260, 9); B.fillStyle = '#1f8f9a'; B.beginPath(); B.arc(px + 70, 150, 130, 0, 7); B.fill(); B.restore();
  B.strokeStyle = '#ffd23f'; B.lineWidth = 9; B.beginPath(); B.ellipse(px, 120, 190, 38, -.35, Math.PI * .9, Math.PI * 2.08); B.stroke();
  B.fillStyle = '#ff4f8a'; B.beginPath(); B.arc(850 - Math.sin(t / 7) * 5, 80, 34, 0, 7); B.fill(); B.fillStyle = '#ffd23f'; B.beginPath(); B.arc(800, 152, 14, 0, 7); B.fill();
  B.save(); B.translate(480, 470); B.rotate(-.035); B.fillStyle = '#2a1a2a'; B.fillRect(-560, 0, 1120, 160); B.fillStyle = '#4a2a3a'; B.fillRect(-560, 0, 1120, 8); B.restore();   // the dock slab, tilted
}
// six warriors in a wedge, all mid-move (their real combos and specials, looped)
function titleCast(F, t) {
  if (!ATT.cast.length || Math.floor(t / 9) !== ATT.castN) { ATT.castN = Math.floor(t / 9); ATT.cast = shuffled(WARRIORS.map(w => w.id)).slice(0, 6); }
  const spots = [[95, 520, 1, 2.1], [250, 492, 1, 1.8], [380, 535, 1, 2.3], [600, 535, -1, 2.3], [720, 492, -1, 1.8], [870, 520, -1, 2.1]];
  ATT.cast.forEach((id, k) => { const [x, y, f, s0] = spots[k], s = s0 * 1.3 * Math.min(1.4, 82 / heroHeight(id, 1)), o = { walk: t * 4, speed: 0 }, sc = showcase(id, t * 1.15 + k * 1.7), pose = showPose(id, sc, t + k, o);
    drawHero(F, id, x, y, f, s, pose, t + k, o); });
  F.save(); F.strokeStyle = '#fff9e6'; const seed = Math.floor(t * 15); for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2 + ((seed * 7 + k * 13) % 10) * .01, r0 = 300 + ((seed + k * 31) % 50), r1 = r0 + 90 + ((seed * 3 + k) % 80); F.lineWidth = 1 + (k % 3); F.globalAlpha = .55;
    F.beginPath(); F.moveTo(480 + Math.cos(a) * r0, 200 + Math.sin(a) * r0 * .7); F.lineTo(480 + Math.cos(a) * r1, 200 + Math.sin(a) * r1 * .7); F.stroke(); } F.restore();
}
function menuFrameArt(style, drawBg, drawFg, floor = 680) {
  INKW = STYLE_INK[style] || STYLE_INK[4];
  bgX.setTransform(1, 0, 0, 1, 0, 0); bgX.clearRect(0, 0, RW, RH); fgX.setTransform(1, 0, 0, 1, 0, 0); fgX.clearRect(0, 0, RW, RH);
  bgX.setTransform(2, 0, 0, 2, 0, 0); fgX.setTransform(2, 0, 0, 2, 0, 0); drawBg(bgX, time); drawFg(fgX);
  if (GL) GL.draw(bgH, fgH, style, time, 2, DIM, WORLD.noir || 0, floor); else { const c = cv.getContext('2d'); c.drawImage(bgH, 0, 0); c.drawImage(fgH, 0, 0); }
  out.setTransform(1, 0, 0, 1, 0, 0); out.clearRect(0, 0, RW, RH); out.setTransform(2, 0, 0, 2, 0, 0);
}
// ---- the logo: extruded, gradient, keylined; BATTLE PLANET slides in, ZENZIZENZIX drops letter by letter ----
function logoWord(c, text, x, y, size, top, bot, ext, steps, prog) {
  c.font = `900 ${size}px Impact, "Arial Black", sans-serif`; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  const ws = [...text].map(ch => c.measureText(ch).width), W = ws.reduce((a, b) => a + b, 0); let cx = x - W / 2;
  [...text].forEach((ch, i) => { const p = prog ? prog(i, text.length) : { dy: 0, s: 1, r: 0, a: 1 }; if (p.a <= 0) { cx += ws[i]; return; }
    c.save(); c.translate(cx + ws[i] / 2, y + p.dy); c.rotate(p.r); c.scale(p.s, p.s); c.globalAlpha = p.a; c.textAlign = 'center';
    for (let k = steps; k > 0; k--) { c.fillStyle = ext; c.fillText(ch, k * .7, k * .9); }   // the extrusion
    c.lineWidth = size * .2; c.strokeStyle = '#120a14'; c.strokeText(ch, 0, 0);
    const g = c.createLinearGradient(0, -size * .78, 0, 0); g.addColorStop(0, top[0]); g.addColorStop(.5, top[1]); g.addColorStop(.5, bot[0]); g.addColorStop(1, bot[1]); c.fillStyle = g; c.fillText(ch, 0, 0);
    c.save(); c.beginPath(); c.rect(-size, -size * .8, size * 2, size * .2); c.clip(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillText(ch, 0, 0); c.restore();   // the shine on top
    c.restore(); cx += ws[i]; });
  return W;
}
function drawLogo(c, t, slam) {   // slam: seconds since the logo started slamming in (big = settled)
  const bob = Math.sin(t * 1.6 * Math.PI) * 3, sh = ATT.shake > 0 ? (Math.random() - .5) * ATT.shake * 6 : 0;
  c.save(); c.translate(sh, sh * .6);
  const bu = clamp01(slam / .25), bs = slam < .25 ? easeOutBack(bu) * 1.25 : 1 + (1.25 - 1) * Math.max(0, 1 - (slam - .25) * 6) + Math.sin(t * 2) * .04;
  c.save(); c.translate(480, 150); c.rotate(-.05); c.scale(bs, bs); burst(c, 0, 0, 360, 140, 18, t * .05, '#ffe88a', '#120a14', 5); c.restore();
  c.save(); c.translate(480, 150); c.transform(1, 0, -.12, 1, 0, 0); c.rotate(-.06); c.translate(-480, -150);
  const u1 = clamp01((slam - .15) / .3), x1 = -600 * (1 - easeOutExpo(u1));
  if (slam > .15) logoWord(c, 'BATTLE PLANET', 480 + x1, 118 + bob, 70, ['#fff1a0', '#ffc23a'], ['#ff6a2a', '#e8302a'], '#7a1414', 12, null);
  const drop = (i, n) => { const t0 = .35 + i * .045, u = clamp01((slam - t0) / .35), last = i === n - 1; if (slam < t0) return { a: 0 };
    return { dy: -260 * (1 - easeBounce(u)) - bob * 2, s: last ? 2 - easeOutBack(u) : 1, r: last ? (1 - u) * .52 : 0, a: 1 }; };
  logoWord(c, 'ZENZIZENZIX', 480, 218, 96, ['#e8fbff', '#7ad8ff'], ['#2a8ad8', '#1a3a9a'], '#0e1650', 14, drop);
  c.restore();
  // a Maison Perron sticker tab
  if (slam > 1.1) { c.save(); c.translate(752, 236); c.rotate(-.06); c.fillStyle = '#e8302a'; c.fillRect(-62, -12, 124, 22); c.strokeStyle = '#120a14'; c.lineWidth = 3; c.strokeRect(-62, -12, 124, 22); c.font = '900 13px Impact, sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MAISON PERRON', 0, 0); c.restore(); }
  // a gear glints in the burst every few seconds
  const gk = Math.floor(t / 2.5) % 3, gp = (t % 2.5) / 2.5; if (gp < .3) { const [gx, gy] = [[255, 95], [700, 80], [735, 205]][gk]; gearShape(c, gx, gy, 14, t, '#ffd86a', 1); c.fillStyle = `rgba(255,255,255,${1 - gp / .3})`; for (const [a, b] of [[0, -22], [0, 22], [-22, 0], [22, 0]]) { c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + a, gy + b); c.lineWidth = 3; c.strokeStyle = c.fillStyle; c.stroke(); } }
  c.restore();
}
// the letter landings shake the screen (and tick)
function logoTicks(prev, slam) { for (let i = 0; i < 11; i++) { const t0 = .35 + i * .045 + .2; if (prev < t0 && slam >= t0) { ATT.shake = i === 10 ? 3 : 1.4; try { drum(i === 10 ? 'crash' : 'hat', SND.now(), i === 10 ? .9 : .4); } catch (e) {} } } }
function pressPlate(c, t, y = 300) { const L = LANG === 'fr' ? 0 : 1, line = PRESS_LINES[Math.floor(t / 4.5) % PRESS_LINES.length][L], s = 1 + Math.sin(t * 10) * .04;
  c.save(); c.translate(480, y); c.scale(s, s); c.font = '900 30px Impact, "Arial Black", sans-serif'; const w = Math.max(380, c.measureText(line).width + 50);
  c.fillStyle = '#120a14'; c.fillRect(-w / 2 - 6, -27, w + 12, 54); c.fillStyle = '#ffd23f'; c.fillRect(-w / 2, -21, w, 42); c.fillStyle = '#e8302a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(line, 0, 1); c.restore(); }

// ---- the title (STATE 'title') ---------------------------------------------
function titleFrame(dt) {
  const ins = menuInputs(), armed = dbgTitle(ins); if (STATE !== 'title') { pressed.clear(); return; }   // the secret code (debug.js)
  const any = ins.some(i => i.a || i.j || i.s || i.start || i.tap || i.x || i.z) || pressed.size > 0; ATT.idle = any ? 0 : ATT.idle + dt;
  if (!armed && (ins.some(i => i.a || i.j || i.s || i.start) || pressed.has('Enter') || pressed.has('Space'))) { DEBUG.pick = null; LEVEL = WSEL; STATE = 'select'; musicPlay(LEVELS[WSEL].id); musicDuck(.7); SEL = { cur: [0, 1], lock: [false, false], solo: false }; beep(660, .1, 'triangle', .05, 200); pressed.clear(); return; }
  if (pressed.has('KeyL')) toggleLang(); for (const i of ins) if (i.tap) { WSEL = (WSEL + i.tap + LEVELS.length) % LEVELS.length; beep(520, .05, 'square', .03); if (MUSIC.on) musicPlay(LEVELS[WSEL].id); }
  const prev = ATT.slam; ATT.slam += dt; logoTicks(prev, ATT.slam); ATT.shake = Math.max(0, (ATT.shake || 0) - dt * 8);
  menuFrameArt(17, titleSky, F => titleCast(F, time));
  if (ATT.slam < .12) { out.fillStyle = `rgba(255,255,255,${1 - ATT.slam / .12})`; out.fillRect(0, 0, 960, 540); }
  drawLogo(out, time, ATT.slam);
  if (ATT.slam > 1.3) { pressPlate(out, time, 296);
    const L = LANG === 'fr' ? 0 : 1, wn = LEVELS[WSEL].name[LANG], ar = Math.sin(time * 6) * 3;   // the world, readable from the couch
    out.font = '900 26px Impact, "Arial Black", sans-serif'; const ww = out.measureText(wn).width + 120; out.fillStyle = 'rgba(18,10,20,.82)'; out.fillRect(480 - ww / 2, 340, ww, 40); out.strokeStyle = '#ffd23f'; out.lineWidth = 3; out.strokeRect(480 - ww / 2, 340, ww, 40);
    bigText(wn, 480, 361, 26, '#f4ead8'); if (WSEL > 0) bigText('◀', 480 - ww / 2 + 24 - ar, 361, 28, '#ffd23f'); if (WSEL < LEVELS.length - 1) bigText('▶', 480 + ww / 2 - 24 + ar, 361, 28, '#ffd23f'); }
  out.font = '700 18px system-ui, sans-serif'; out.textAlign = 'right'; out.textBaseline = 'alphabetic'; const lg = 'L : ' + (LANG === 'fr' ? 'English' : 'Français'), lw = out.measureText(lg).width + 20;
  out.fillStyle = 'rgba(18,10,20,.75)'; out.fillRect(912 - lw, 494, lw, 28); out.fillStyle = '#fff'; out.fillText(lg, 902, 514); out.textAlign = 'left';
  out.strokeStyle = OUT; out.lineWidth = 5; out.strokeRect(2.5, 2.5, 955, 535); out.setTransform(1, 0, 0, 1, 0, 0); pressed.clear();
  if (ATT.idle > 14 && !armed) attractStart();
}
// ---- the attract loop (STATE 'attract') --------------------------------------
function attractStart() { ATT.on = true; ATT.loop++; STATE = 'attract'; ATT.seq = ['roll', 'demo', 'cap', 'demo', 'tease', 'scores']; ATT.k = -1; ATT.demoN = 0; ATT.order = shuffled(WARRIORS.map(w => w.id)); attractNext(); }
function attractNext() { ATT.k++; if (ATT.k >= ATT.seq.length) { attractExit(true); return; } ATT.beat = ATT.seq[ATT.k]; ATT.t = 0;
  if (ATT.beat === 'demo') demoStart(); if (ATT.beat === 'roll') { musicPlay(LEVELS[0].id); musicDuck(.8); } if (ATT.beat === 'scores') { musicPlay(LEVELS[ATT.lastLv].id, 'calm'); demoStop(); }
  if (ATT.beat === 'cap') { ATT.nextLv = demoPickLevel(); } }
function attractExit(looped) { demoStop(); ATT.on = false; STATE = 'title'; ATT.idle = 0; ATT.slam = looped ? 0 : 1.4; INKFX = []; QUIPS.length = 0; DLG.q = []; DLG.cur = null; WORLD.noir = 0; WORLD.levelDone = false; CAM.slow = 0; HITSTOP = 0;
  ambStop(); musicPlay(LEVELS[WSEL].id); musicDuck(.7); pressed.clear(); }
function attractFrame(dt) {
  const ins = menuInputs(); if (ins.some(i => i.a || i.j || i.s || i.start || i.tap) || pressed.size > 0) { beep(880, .06, 'triangle', .05); attractExit(false); return; }   // any button: the title
  ATT.t += dt;
  if (ATT.beat === 'roll') rollFrame(dt);
  else if (ATT.beat === 'demo') { if (demoFrame(dt)) attractNext(); }
  else if (ATT.beat === 'cap') capFrame(dt);
  else if (ATT.beat === 'tease') teaseFrame(dt);
  else if (ATT.beat === 'scores') scoresFrame(dt);
  pressed.clear();
}
function demoBadge(c, t) { pressPlate(c, t, 500); c.save(); c.translate(70, 500); c.rotate(-.08); c.fillStyle = '#e8302a'; c.fillRect(-52, -18, 104, 36); c.strokeStyle = '#120a14'; c.lineWidth = 4; c.strokeRect(-52, -18, 104, 36);
  c.font = '900 24px Impact, sans-serif'; c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(LANG === 'fr' ? 'DÉMO' : 'DEMO', 0, 1); c.restore(); }
// roll call: 1.1 s each — a diagonal panel slams in, the warrior fires its special, freeze, the name card stamps on
const ROLL_T = 1.15;
function rollFrame(dt) {
  const n = Math.floor(ATT.t / ROLL_T), u = (ATT.t % ROLL_T) / ROLL_T; if (n >= ATT.order.length) { attractNext(); return; }
  const id = ATT.order[n], prevId = n > 0 ? ATT.order[n - 1] : null, side = n % 2 ? -1 : 1, col = WCOL[id] || ['#ffd23f', '#120a14'], SP = SPECIALS[id];
  if (u < .02 && !ATT.rollSaid) { ATT.rollSaid = true; try { selRallySound(id); } catch (e) {} } if (u > .5) ATT.rollSaid = false;
  const slide = easeOutExpo(clamp01(u / .14)), freeze = u > .62;
  menuFrameArt(17, (B, t) => {
    B.fillStyle = '#120a14'; B.fillRect(0, 0, 960, 540);
    if (prevId) { const pc = WCOL[prevId][0]; B.save(); B.globalAlpha = .55; B.fillStyle = pc; B.beginPath(); const o = -side * 700 * slide; B.moveTo(o + 0, 0); B.lineTo(o + 960, 0); B.lineTo(o + 960, 540); B.lineTo(o + 0, 540); B.fill(); B.restore(); }
    B.save(); B.translate(side * 1000 * (1 - slide), 0); B.fillStyle = col[0]; B.beginPath(); B.moveTo(140, 0); B.lineTo(960, 0); B.lineTo(820, 540); B.lineTo(0, 540); B.closePath(); B.fill();
    B.save(); B.clip(); B.translate(470, 300); B.rotate(t * .4 * side); for (let k = 0; k < 20; k++) { B.fillStyle = k % 2 ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.12)'; B.beginPath(); B.moveTo(0, 0); B.arc(0, 0, 900, k / 20 * Math.PI * 2, (k + 1) / 20 * Math.PI * 2); B.fill(); } B.restore();
    B.strokeStyle = '#120a14'; B.lineWidth = 10; B.beginPath(); B.moveTo(140, 0); B.lineTo(960, 0); B.lineTo(820, 540); B.lineTo(0, 540); B.closePath(); B.stroke(); B.restore();
  }, F => { const s = 2.9 * Math.min(1.6, 82 / heroHeight(id, 1)), o = { walk: time * 4, speed: 0 }, su = freeze ? .55 : clamp01((u - .1) / .52) * .55;
    const pose = SP ? showPose(id, { k: 'sp', s: su }, time, o) : POSES.idle(time, 0);
    F.save(); F.translate(side * 1000 * (1 - slide), 0); drawHero(F, id, 470, 372, side, s, pose, freeze ? Math.floor(ATT.t / ROLL_T) * 3 : time, o); F.restore(); }, 9999);
  if (freeze) { out.fillStyle = 'rgba(18,10,20,.18)'; out.fillRect(0, 0, 960, 540); }
  if (u > .1) { const L = LANG === 'fr' ? 0 : 1, sh = ROLL[id][4 + L]; BALLOON_K = 1.6; balloon(out, 4, sh, side > 0 ? 560 : 400, 170, side, true, 220, clamp01((u - .1) * 6)); BALLOON_K = 1; }
  if (u > .55) { const L = LANG === 'fr' ? 0 : 1, cu = easeOutBack(clamp01((u - .55) / .2)), tilt = id === 'bernache' ? -.12 + Math.sin(ATT.t * 30) * .03 : -.04;   // the HONK knocks the goose's card crooked
    out.save(); out.translate(side > 0 ? 330 : 630, 412 + (1 - cu) * 40); out.rotate(tilt); out.transform(1, 0, -.2, 1, 0, 0); out.font = '900 48px Impact, "Arial Black", sans-serif'; const nm = ROLL[id][L], w = Math.max(320, out.measureText(nm).width + 50);
    out.fillStyle = '#120a14'; out.fillRect(-w / 2 - 8, -40, w + 16, 98); out.fillStyle = col[0]; out.fillRect(-w / 2, -34, w, 58); out.fillStyle = '#ffd23f'; out.fillRect(-w / 2, 24, w, 28);
    out.textAlign = 'center'; out.textBaseline = 'middle'; out.lineWidth = 8; out.strokeStyle = '#120a14'; out.strokeText(nm, 0, -4); out.fillStyle = '#fff'; out.fillText(nm, 0, -4);
    out.font = '800 22px system-ui, sans-serif'; out.fillStyle = '#120a14'; out.fillText(ROLL[id][2 + L], 0, 39); out.restore(); }
  if (n === 0 && u < .9) { const L = LANG === 'fr' ? 0 : 1; bigText(ANNOUNCE[ATT.loop % ANNOUNCE.length][L], 480, 60, 30, '#ffd23f'); }
  demoBadge(out, time); out.setTransform(1, 0, 0, 1, 0, 0);
}
// "meanwhile, in …": a yellow caption box on a page turning over
function capFrame(dt) { const D = 1.8, u = ATT.t / D; if (u >= 1) { attractNext(); return; }
  const L = LANG === 'fr' ? 0 : 1, lv = ATT.nextLv, nm = LEVELS[lv].name[LANG].replace(/^.*· /, '');
  out.setTransform(2, 0, 0, 2, 0, 0); const curl = easeOutExpo(clamp01(u / .35)); out.fillStyle = '#f4ead8'; out.beginPath(); out.moveTo(960, 540); out.lineTo(960 - curl * 1400, 540); out.lineTo(960, 540 - curl * 1000); out.closePath(); out.fill();
  if (curl >= 1) { out.fillStyle = '#f4ead8'; out.fillRect(0, 0, 960, 540); } out.strokeStyle = '#120a14'; out.lineWidth = 6; out.beginPath(); out.moveTo(960 - curl * 1400, 540); out.lineTo(960, 540 - curl * 1000); out.stroke();
  if (u > .3) { out.save(); out.translate(480, 270); out.rotate(-.03); out.font = '900 40px Impact, "Arial Black", sans-serif'; const tx = L ? `MEANWHILE, IN ${nm.toUpperCase()}…` : `PENDANT CE TEMPS, À ${nm.toUpperCase()}…`, w = out.measureText(tx).width + 60;
    out.fillStyle = '#120a14'; out.fillRect(-w / 2 - 6, -40, w + 12, 80); out.fillStyle = '#ffd23f'; out.fillRect(-w / 2, -34, w, 68); out.fillStyle = '#120a14'; out.textAlign = 'center'; out.textBaseline = 'middle'; out.fillText(tx, 0, 2); out.restore(); }
  demoBadge(out, time); out.setTransform(1, 0, 0, 1, 0, 0); }
// the boss tease: the last frame of the demo freezes and goes dark, the boss steps up in black, VS card, "the rest? press start"
function teaseFrame(dt) { const D = 4.2, u = ATT.t / D; if (u >= 1) { attractNext(); return; }
  const lv = ATT.lastLv, bt = BOSS_TEASE[lv] || BOSS_TEASE[0], look = bossLook(bt[0]), L = LANG === 'fr' ? 0 : 1;
  if (ATT.t < dt * 1.5) { try { musicPlay(LEVELS[lv].id, true); } catch (e) {} }
  out.setTransform(2, 0, 0, 2, 0, 0); out.fillStyle = `rgba(14,6,20,${Math.min(.86, u * 4)})`; out.fillRect(0, 0, 960, 540);
  out.save(); const g = out.createRadialGradient(640, 330, 20, 640, 330, 300); g.addColorStop(0, 'rgba(232,48,42,.85)'); g.addColorStop(1, 'rgba(232,48,42,0)'); out.fillStyle = g; out.fillRect(0, 0, 960, 540); out.restore();
  if (look) { const tmp = ATT.tmpC || (ATT.tmpC = document.createElement('canvas')); tmp.width = 960; tmp.height = 540; const c = tmp.getContext('2d'); c.clearRect(0, 0, 960, 540);
    const x = 640 + (1 - easeOutExpo(clamp01(u / .25))) * 400; drawRig(c, x, 470, -1, 4.4, look, POSES.idle(time, 0), time, {}); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#05030a'; c.fillRect(0, 0, 960, 540);
    out.drawImage(tmp, 0, 0, 960, 540); }
  if (u > .2) { const cu = easeOutBack(clamp01((u - .2) / .15)); out.save(); out.translate(300, 220); out.scale(cu, cu); out.rotate(-.06); burst(out, 0, 0, 150, 90, 14, time, '#ffd23f', '#120a14', 5); bigText('VS', 0, 4, 76, '#e8302a'); out.restore(); }
  if (u > .3) { bigText(bt[1], 300, 330, 40, '#fff'); bigText(bt[2][L], 300, 368, 22, '#ffd23f'); }
  if (u > .45) { BALLOON_K = 1.5; balloon(out, 4, bt[3][L], 600, 170, -1, true, 260, 1); BALLOON_K = 1; }
  if (u > .7) { bigText(L ? 'BOSS AHEAD! WANT MORE?' : 'BOSS DROIT DEVANT ! LA SUITE ?', 480, 440, 30, '#ffd23f'); }
  demoBadge(out, time); out.setTransform(1, 0, 0, 1, 0, 0); }
function bossLook(k) { try { return { VILLEN, OSCAR, CALVE, PRETRE, PANIC }[k] || null; } catch (e) { return null; } }
// high scores and one credits gag
function scoresFrame(dt) { const D = 7, u = ATT.t / D; if (u >= 1) { attractNext(); return; }
  const L = LANG === 'fr' ? 0 : 1; menuFrameArt(17, titleSky, F => {});
  out.fillStyle = 'rgba(18,10,20,.72)'; out.fillRect(150, 40, 660, 420); out.strokeStyle = '#ffd23f'; out.lineWidth = 4; out.strokeRect(150, 40, 660, 420);
  bigText(L ? 'HIGH SCORES' : 'MEILLEURS SCORES', 480, 78, 38, '#ffd23f');
  HISCORES.forEach((h, k) => { const y = 124 + k * 32, a = clamp01((u * D - k * .18) * 3); if (a <= 0) return; out.globalAlpha = a; const c = k === 0 ? '#ffd23f' : k < 3 ? '#fff' : '#d8ccf0';
    bigText(`${k + 1}.`, 200, y, 24, c, 'left'); bigText(h[0], 245, y, 24, c, 'left'); bigText(h[1 + L], 770, y, 24, c, 'right'); out.globalAlpha = 1; });
  const cr = CREDITS[ATT.loop % CREDITS.length][L]; bigText(cr, 480, 485, 22, '#f4ead8');
  demoBadge(out, time); out.setTransform(1, 0, 0, 1, 0, 0); }
