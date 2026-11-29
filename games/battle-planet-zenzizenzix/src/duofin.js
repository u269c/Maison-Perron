// ============================================================================
// DUO FINISHERS — every warrior brings a SETUP (what it does to the pile) and a PAYOFF (its giant move).
// In a pair, the better set-up artist opens and the other one finishes: 66 pairs, 66 different finales.
// 6.2–7.4 s: the setup. 7.4–8.6 s: the payoff (impact at 8.4). 8.6–9.4 s: both colours fuse in one burst.
// Effects are drawn on the overlay, over the shaded scene, in world space (×1.5 to the 960 design space).
// ============================================================================
const SETUP_ORDER = ['magneto', 'bernache', 'demi', 'spora', 'doc', 'ruby', 'soldier', 'papi', 'marge', 'raccoon', 'cyborg', 'amiral'];
const DUOFX = {   // per warrior: setup kind (what it does to the goons), names, colours
  magneto: { setup: 'pull', col: ['#c82a2a', '#7ac8ff'], sN: ['ATTRACTION !', 'PULL!'], pN: ['CLAQUE MAGNÉTIQUE !', 'MAGNET CLAP!'] },
  bernache: { setup: 'lift', col: ['#f4ead8', '#2a2a2a'], sN: ['HONK ASCENSIONNEL !', 'UPLIFTING HONK!'], pN: ['MÉGA-HONK !', 'MEGA-HONK!'] },
  demi: { setup: 'freeze', col: ['#ff5a36', '#5ab8ff'], sN: ['SURGELÉS !', 'DEEP-FROZEN!'], pN: ['TORNADE CHAUD-FROID !', 'HOT-COLD TORNADO!'] },
  spora: { setup: 'cloud', col: ['#7ad84a', '#e8ff9a'], sN: ['NUAGE DE SPORES !', 'SPORE CLOUD!'], pN: ['CHAMPIGNON GÉANT !', 'GIANT MUSHROOM!'] },
  doc: { setup: 'wrap', col: ['#f4ead8', '#d83a3a'], sN: ['EMBALLÉS ! (MOMIES)', 'ALL WRAPPED UP!'], pN: ['TROUSSE GÉANTE !', 'GIANT MED KIT!'] },
  ruby: { setup: 'pin', col: ['#e0302a', '#9fd8ff'], sN: ['ÉLECTROCUTÉS !', 'ZAPPED IN PLACE!'], pN: ['ACCORD DU TONNERRE !', 'THUNDER CHORD!'] },
  soldier: { setup: 'cower', col: ['#4a5a2e', '#ff4a2a'], sN: ['RUGISSEMENT !', 'THE ROAR!'], pN: ['POING CARNAGE !', 'CARNAGE FIST!'] },
  papi: { setup: 'lift', col: ['#3ab0c8', '#f4ead8'], sN: ['RUADE !', 'BUCKING KICK!'], pN: ['RAZ-DE-MARÉE !', 'TIDAL WAVE!'] },
  marge: { setup: 'lift', col: ['#ff4f8a', '#ffd23f'], sN: ['LARSEN !', 'FEEDBACK!'], pN: ['BIG BERTHA DU CIEL !', 'BIG BERTHA FROM ABOVE!'] },
  raccoon: { setup: 'pin', col: ['#ffb03a', '#8affc8'], sN: ['POUBELLES EN PLUIE !', 'TRASH-CAN RAIN!'], pN: ['RAYON ORBITAL !', 'ORBITAL BEAM!'] },
  cyborg: { setup: 'pin', col: ['#ff7a2a', '#3a2a2a'], sN: ['CERCLE DE LAVE !', 'RING OF LAVA!'], pN: ['VOLCAN !', 'VOLCANO!'] },
  amiral: { setup: 'pull', col: ['#2a3a7a', '#e0b45a'], sN: ['À L’ABORDAGE !', 'BOARDING HOOKS!'], pN: ['BORDÉE FANTÔME !', 'GHOST BROADSIDE!'] }
};
const FINX = { parts: [] };
// who opens: usually the better set-up artist, but every third pair flips it, so every warrior's payoff gets used (magneto's clap, the admiral's hooks…)
function finRoles(a, b) { const ia = SETUP_ORDER.indexOf(a.w.id), ib = SETUP_ORDER.indexOf(b.w.id), key = duoKey(a.w.id, b.w.id); let h = 0; for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const r = ia <= ib ? [a, b] : [b, a]; return h % 3 === 0 ? [r[1], r[0]] : r; }
const W2S = (x, z, y) => [(x - camX) * 1.5, sy(z, y || 0) * 1.5];
function finPart(o) { FINX.parts.push(Object.assign({ t: 0, T: 1, vx: 0, vy: 0, g: 0, s: 6, rot: 0, vr: 0 }, o)); }
function finBoom(x, y, col, n = 18, sp = 260) { for (let k = 0; k < n; k++) { const a = Math.random() * Math.PI * 2, v = sp * (.4 + Math.random() * .8); finPart({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, g: 420, T: .5 + Math.random() * .5, col: Math.random() < .5 ? col : '#fff6c8', s: 3 + Math.random() * 5 }); } }

// ---- per frame, 6.2–8.6 s ----------------------------------------------------
function finUpdate(dt, t) {
  const D = DUO; if (!D.fin0) { D.fin0 = true; const [S, P] = finRoles(D.a, D.b); D.S = S; D.P2 = P; D.done = {}; FINX.parts = []; }
  const S = D.S, P = D.P2, sid = S.w.id, pid = P.w.id, live = D.tg.filter(e => !e.dead);
  // the heroes: the opener steps up and plays its special; then the finisher takes over
  const su = Math.max(0, Math.min(1, (t - 6.2) / 1.2)), pu = Math.max(0, Math.min(1, (t - 7.4) / 1.2));
  const sx = S === D.a ? -1 : 1;
  S.x = D.c + sx * 78; S.z = D.cz; S.y = 0; S.face = -sx; S.duo = { sc: t < 7.4 ? { k: 'sp', s: su } : { k: 'st', s: 0 } };
  P.x = D.c - sx * 78; P.z = D.cz; P.y = t >= 7.4 && SPECIALS[pid] && SPECIALS[pid].fly ? Math.sin(pu * Math.PI) * 50 : 0; P.face = sx; P.duo = { sc: t < 7.4 ? { k: 'st', s: 0 } : { k: 'sp', s: pu } };
  // the goons: what the opener does to them
  const kind = DUOFX[sid].setup;
  live.forEach((e, k) => { const ang = k / Math.max(1, live.length) * Math.PI * 2, hx = D.c + Math.cos(ang) * 26, hz = D.cz + Math.sin(ang) * 10; e.stun = Math.max(e.stun || 0, .3); e.vx = 0;
    if (t < 7.4) { const pull = kind === 'pull' || kind === 'cower' ? 3 : 1.4; e.x += (hx - e.x) * Math.min(1, dt * pull); e.z += (hz - e.z) * Math.min(1, dt * pull);
      const ty = kind === 'lift' ? (su > .3 ? 70 + Math.sin(t * 6 + k) * 8 : 0) : kind === 'cloud' ? 30 + Math.sin(t * 3 + k) * 10 : 0; e.duoY = (e.duoY ?? e.y) + (ty - (e.duoY ?? e.y)) * Math.min(1, dt * 6);
      if (kind === 'pin') e.x += (Math.random() - .5) * 2; }
    else if (pid === 'cyborg' && t > 8.1) { e.duoY = (e.duoY ?? e.y) + (180 - (e.duoY ?? e.y)) * dt * 4; }   // the volcano throws them up
    else if (pid === 'magneto') { e.x += (D.c - e.x) * Math.min(1, dt * 5); }
    else if (pid === 'papi' && t > 8.0) { e.x += sx * -1 * 0; } });
  // the effects, as they start
  if (t < 7.4) finSetupFx(sid, S, su, dt, live); else finPayFx(pid, P, pu, dt, live);
  if (t >= 8.4 && !D.done.hit) { D.done.hit = true; finImpact(pid, live); }
}
function finSetupFx(id, S, u, dt, live) { const D = DUO, [cx, cy] = W2S(D.c, D.cz, 0), [sx0, sy0] = W2S(S.x, S.z, 40), f = DUOFX[id], R = Math.random;
  if (!D.done.s0) { D.done.s0 = true; demoCapFin(f.sN[LANG === 'fr' ? 0 : 1], f.col[0]); try { SFX.special(id, S.x); } catch (e) {} }
  const rate = (n) => R() < dt * n;
  switch (id) {
    case 'magneto': if (rate(30)) finPart({ k: 'mline', x: sx0, y: sy0, x2: cx + (R() - .5) * 80, y2: cy - 30 + (R() - .5) * 50, T: .25, col: '#9fd0ff' }); break;
    case 'amiral': if (!D.done.hook && u > .2) { D.done.hook = true; live.forEach(e => { const [ex, ey] = W2S(e.x, e.z, 20); finPart({ k: 'chain', x: sx0, y: sy0, x2: ex, y2: ey, T: 1, col: '#e0b45a', e }); }); } break;
    case 'bernache': if (rate(10)) finPart({ k: 'ring', x: sx0, y: sy0, r: 10, vr: 380, T: .5, col: '#fff', w: 6 }); if (rate(14)) finPart({ k: 'feather', x: cx + (R() - .5) * 120, y: cy - 20, vx: (R() - .5) * 80, vy: -120, g: 60, T: 1.2, col: '#f4ead8' }); break;
    case 'papi': if (!D.done.st && u > .45) { D.done.st = true; finPart({ k: 'ring', x: cx, y: cy, r: 20, vr: 520, T: .55, col: '#e8d8b0', w: 10 }); WORLD.shake = 8; finBoom(cx, cy, '#d8c890', 16, 200); } break;
    case 'marge': if (u > .3 && rate(8)) finPart({ k: 'ring', x: sx0, y: sy0, r: 10, vr: 300, T: .45, col: '#ffe8a0', w: 5 }); if (rate(10)) finPart({ k: 'note', x: sx0, y: sy0 - 20, vx: (R() - .5) * 160, vy: -140, g: 40, T: 1.1, col: R() < .5 ? '#ff4f8a' : '#ffd23f', s: 26 }); break;
    case 'demi': if (rate(40)) finPart({ k: 'shard', x: sx0, y: sy0, vx: (cx - sx0) * 2.4 + (R() - .5) * 60, vy: (cy - 30 - sy0) * 2.4 + (R() - .5) * 60, T: .45, col: '#e8f8ff', s: 7 }); break;
    case 'spora': if (rate(40)) finPart({ k: 'spore', x: cx + (R() - .5) * 160, y: cy - 30 + (R() - .5) * 80, vx: (R() - .5) * 30, vy: -20, T: 1.4, col: '#e8ff9a', s: 4 + R() * 4 }); break;
    case 'doc': if (rate(20)) finPart({ k: 'ribbon', x: cx, y: cy - 40, a: R() * 6, r: 60 + R() * 30, T: .9, col: '#f4ead8' }); break;
    case 'ruby': if (u > .3 && rate(12)) { const e = live[Math.floor(R() * live.length)]; if (e) { const [ex, ey] = W2S(e.x, e.z, 30); finPart({ k: 'bolt', x: ex, y: ey, T: .18, col: '#e8f8ff' }); } } break;
    case 'soldier': if (rate(6)) finPart({ k: 'ring', x: sx0, y: sy0, r: 10, vr: 420, T: .5, col: '#ff4a2a', w: 8 }); if (u > .2 && u < .25) WORLD.shake = 7; break;
    case 'raccoon': if (rate(5) && u > .15 && u < .85) { const e = live[Math.floor(R() * live.length)]; if (e) { const [ex, ey] = W2S(e.x, e.z, 0); finPart({ k: 'can', x: ex, y: ey - 400, vy: 900, g: 0, stopY: ey - 20, T: 1.4, col: '#8a9a9a' }); } } break;
    case 'cyborg': if (!D.done.ring && u > .3) { D.done.ring = true; WORLD.shake = 8; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; finPart({ k: 'lavaspout', x: cx + Math.cos(a) * 95, y: cy + Math.sin(a) * 30, T: 1.1 + R() * .3, col: '#ff7a2a' }); } } break;
  }
  // what holds the goons: drawn per goon by the overlay
}
function finPayFx(id, P, u, dt, live) { const D = DUO, [cx, cy] = W2S(D.c, D.cz, 0), [px0, py0] = W2S(P.x, P.z, 40), f = DUOFX[id], R = Math.random, rate = n => R() < dt * n;
  if (!D.done.p0) { D.done.p0 = true; demoCapFin(f.pN[LANG === 'fr' ? 0 : 1], f.col[0]); try { SFX.special(id, P.x); } catch (e) {} }
  switch (id) {
    case 'magneto': if (!D.done.mag) { D.done.mag = true; finPart({ k: 'magnet', x: cx, y: cy - 40, T: 1.2, side: -1 }); finPart({ k: 'magnet', x: cx, y: cy - 40, T: 1.2, side: 1 }); } break;
    case 'amiral': if (!D.done.ship) { D.done.ship = true; finPart({ k: 'ship', x: px0 > cx ? 1060 : -100, y: 250, T: 1.2, dir: px0 > cx ? -1 : 1 }); } if (u > .2 && u < .85 && rate(9)) finPart({ k: 'cball', x: cx + (R() - .5) * 600, y: -40, tx: cx + (R() - .5) * 80, ty: cy - 10, T: .55 }); break;
    case 'bernache': if (rate(9)) finPart({ k: 'ring', x: px0, y: py0, r: 20, vr: 700, T: .7, col: '#ffffff', w: 12 }); if (!D.done.flock) { D.done.flock = true; for (let k = 0; k < 9; k++) finPart({ k: 'goose', x: -80 - k * 60, y: 120 + (k % 3) * 40, vx: 1100, T: 1.2, s: 1 + (k % 2) * .4 }); } break;
    case 'papi': if (!D.done.wave) { D.done.wave = true; finPart({ k: 'wave', x: px0 > cx ? 1100 : -140, y: cy, dir: px0 > cx ? -1 : 1, T: 1.2 }); } break;
    case 'marge': if (!D.done.amp) { D.done.amp = true; finPart({ k: 'amp', x: cx, y: -200, ty: cy - 10, T: 1.2 }); } if (u > .85 && rate(30)) finPart({ k: 'note', x: cx, y: cy - 60, vx: (R() - .5) * 500, vy: -300 * R(), g: 200, T: 1, col: R() < .5 ? '#ff4f8a' : '#ffd23f', s: 30 }); break;
    case 'demi': if (rate(70)) { const a = R() * Math.PI * 2, h = R(); finPart({ k: 'vortex', x: cx, y: cy, a, h, r: 30 + h * 110, T: .6, col: R() < .5 ? '#ff7a2a' : '#9fe0ff', s: 5 + R() * 5 }); } break;
    case 'spora': if (!D.done.shroom) { D.done.shroom = true; finPart({ k: 'shroom', x: cx, y: cy + 10, T: 1.2 }); } break;
    case 'doc': if (!D.done.kit) { D.done.kit = true; finPart({ k: 'kit', x: cx, y: -220, ty: cy - 30, T: 1.2 }); } break;
    case 'ruby': if (u > .3 && rate(18)) finPart({ k: 'bolt', x: cx + (R() - .5) * 200, y: cy - 10 + (R() - .5) * 30, T: .2, col: '#ffffff', big: 1 }); if (rate(12)) finPart({ k: 'note', x: px0, y: py0 - 20, vx: (cx - px0) * 1.5, vy: -100, g: 60, T: .9, col: '#9fd8ff', s: 26 }); break;
    case 'soldier': if (!D.done.fist) { D.done.fist = true; finPart({ k: 'fist', x: cx, y: -260, ty: cy - 40, T: 1.2 }); } break;
    case 'raccoon': if (!D.done.beam) { D.done.beam = true; finPart({ k: 'beam', x: cx, y: cy, T: 1.2 }); } break;
    case 'cyborg': if (u > .5 && !D.done.volc) { D.done.volc = true; finPart({ k: 'geyser', x: cx, y: cy, T: .9 }); } if (u > .5 && rate(40)) finPart({ k: 'blob', x: cx + (R() - .5) * 30, y: cy - 30, vx: (R() - .5) * 500, vy: -500 - R() * 300, g: 900, T: 1, col: R() < .5 ? '#ff7a2a' : '#ffd23f', s: 6 + R() * 8 }); break;
  }
}
// the payoff lands: the giant thing hits, everyone in the pile flies
function finImpact(pid, live) { for (const e of live) e.duoY = undefined; const D = DUO, [cx, cy] = W2S(D.c, D.cz, 0), [c1, c2] = DUOFX[pid].col;
  WORLD.shake = 9; HITSTOP = .14; try { drum('crash', SND.now(), 1); drum('kick', SND.now(), 1); } catch (e) {}
  finPart({ k: 'ring', x: cx, y: cy, r: 30, vr: 900, T: .5, col: c1, w: 18 }); finPart({ k: 'ring', x: cx, y: cy, r: 10, vr: 600, T: .6, col: '#fff', w: 10 }); finBoom(cx, cy - 30, c1, 40, 520); finBoom(cx, cy - 30, c2, 20, 360);
  for (let k = 0; k < 3; k++) puff(D.c + (k - 1) * 30, D.cz, 10, 0, 2.2);
  // and every breakable in range goes up with it, nearest first, in a quick ripple
  BREAK.filter(b => !b.broken && !b.held && Math.abs(b.x - D.c) < 260 && b.x > camX - 10 && b.x < camX + VW + 10).sort((p, q) => Math.abs(p.x - D.c) - Math.abs(q.x - D.c))
    .forEach((b, k) => { b.duoSmash = time + k * .05; }); }
function finSmashTick() { for (const b of BREAK) if (b.duoSmash && time >= b.duoSmash) { b.duoSmash = 0; if (!b.broken) { const [bx, by] = W2S(b.x, b.z, 10); smash(b, Math.sign(b.x - DUO.c) || 1); finBoom(bx, by, '#ffd23f', 10, 240); WORLD.shake = Math.max(WORLD.shake || 0, 4); } } }
// the fusion: both colours in one spinning burst
function finFusion(t) { const D = DUO, [cx, cy] = W2S(D.c, D.cz, 30), ca = DUOFX[D.S.w.id].col[0], cb = DUOFX[D.P2.w.id].col[0], u = (t - 8.6) / .8; if (u < 0 || u > 1) return;
  out.save(); out.translate(cx, cy); out.rotate(t * 3); out.globalAlpha = 1 - u; for (let k = 0; k < 16; k++) { out.fillStyle = k % 2 ? ca : cb; out.beginPath(); out.moveTo(0, 0); out.arc(0, 0, 120 + u * 500, k / 16 * Math.PI * 2, (k + .6) / 16 * Math.PI * 2); out.fill(); } out.restore(); }
function demoCapFin(txt, col) { FINX.cap = { txt, col, t: 0 }; }

// ---- drawing ------------------------------------------------------------------
function finDraw(dt) { const D = DUO; if (!D.fin0) return; const t = D.t, kind = DUOFX[D.S.w.id].setup, live = D.tg.filter(e => !e.dead);
  // what holds the goons (setup), until the impact
  if (t < 8.4) for (const e of live) { const [x, y] = W2S(e.x, e.z, e.y), h = 60;
    if (kind === 'freeze') { out.fillStyle = 'rgba(190,235,255,.55)'; out.strokeStyle = '#e8f8ff'; out.lineWidth = 3; out.beginPath(); out.moveTo(x - 30, y + 4); out.lineTo(x - 34, y - h - 10); out.lineTo(x + 6, y - h - 22); out.lineTo(x + 32, y - h); out.lineTo(x + 28, y + 4); out.closePath(); out.fill(); out.stroke(); out.strokeStyle = 'rgba(255,255,255,.8)'; out.beginPath(); out.moveTo(x - 20, y - h); out.lineTo(x - 10, y - h + 30); out.stroke(); }
    if (kind === 'wrap') { out.strokeStyle = '#f4ead8'; out.lineWidth = 7; for (let k = 0; k < 6; k++) { out.beginPath(); out.moveTo(x - 18, y - 8 - k * 10); out.lineTo(x + 18, y - 14 - k * 10); out.stroke(); } out.strokeStyle = '#120a14'; out.lineWidth = 1.5; for (let k = 0; k < 6; k++) { out.beginPath(); out.moveTo(x - 18, y - 4 - k * 10); out.lineTo(x + 18, y - 10 - k * 10); out.stroke(); } }
    if (kind === 'pin' && D.S.w.id === 'ruby') { out.strokeStyle = Math.random() < .5 ? '#e8f8ff' : '#9fd8ff'; out.lineWidth = 2; out.beginPath(); let px = x - 20, py = y - 30; out.moveTo(px, py); for (let k = 0; k < 6; k++) { px += 8; py = y - 30 + (Math.random() - .5) * 40; out.lineTo(px, py); } out.stroke(); }
    if (kind === 'cloud') { out.fillStyle = 'rgba(160,220,90,.35)'; out.beginPath(); out.arc(x, y - 30, 34, 0, 7); out.fill(); out.font = '900 22px Impact, sans-serif'; out.fillStyle = '#e8ff9a'; out.fillText('?', x + 14, y - 66 + Math.sin(t * 6) * 4); }
    if (kind === 'cower') { out.font = '900 20px Impact, sans-serif'; out.fillStyle = '#ffe8e0'; out.textAlign = 'center'; out.fillText('!!', x, y - 72); out.textAlign = 'left'; } }
  // particles
  for (const p of FINX.parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.stopY !== undefined && p.y > p.stopY) { p.y = p.stopY; p.vy = 0; } }
  FINX.parts = FINX.parts.filter(p => p.t < p.T);
  for (const p of FINX.parts) { const u = p.t / p.T; out.save();
    switch (p.k) {
      case 'spark': out.globalAlpha = 1 - u; out.fillStyle = p.col; out.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); break;
      case 'ring': out.globalAlpha = 1 - u; out.strokeStyle = p.col; out.lineWidth = p.w * (1 - u) + 1; out.beginPath(); out.ellipse(p.x, p.y, p.r + p.vr * p.t, (p.r + p.vr * p.t) * .45, 0, 0, 7); out.stroke(); break;
      case 'mline': out.globalAlpha = 1 - u; out.strokeStyle = p.col; out.lineWidth = 2; out.beginPath(); out.moveTo(p.x, p.y); out.quadraticCurveTo((p.x + p.x2) / 2, Math.min(p.y, p.y2) - 40, p.x2, p.y2); out.stroke(); break;
      case 'chain': { const e = p.e; if (e && !e.dead) { const [ex, ey] = W2S(e.x, e.z, 20); p.x2 = ex; p.y2 = ey; } out.strokeStyle = p.col; out.lineWidth = 4; out.setLineDash([8, 5]); out.beginPath(); out.moveTo(p.x, p.y); out.lineTo(p.x2, p.y2); out.stroke(); out.setLineDash([]); out.fillStyle = p.col; out.beginPath(); out.arc(p.x2, p.y2, 6, 0, 7); out.fill(); break; }
      case 'feather': out.globalAlpha = 1 - u; out.translate(p.x, p.y); out.rotate(p.t * 4); out.fillStyle = p.col; out.beginPath(); out.ellipse(0, 0, 9, 3, 0, 0, 7); out.fill(); break;
      case 'note': out.globalAlpha = 1 - u; out.font = `900 ${p.s}px Georgia, serif`; out.fillStyle = p.col; out.strokeStyle = '#120a14'; out.lineWidth = 3; out.strokeText('♪', p.x, p.y); out.fillText('♪', p.x, p.y); break;
      case 'shard': out.globalAlpha = 1 - u; out.fillStyle = p.col; out.beginPath(); out.moveTo(p.x - p.s, p.y); out.lineTo(p.x, p.y - p.s * .6); out.lineTo(p.x + p.s * 1.4, p.y); out.lineTo(p.x, p.y + p.s * .6); out.closePath(); out.fill(); break;
      case 'spore': out.globalAlpha = Math.min(1, (1 - u) * 2); out.fillStyle = p.col; out.beginPath(); out.arc(p.x, p.y, p.s, 0, 7); out.fill(); break;
      case 'ribbon': { const a = p.a + p.t * 9; out.globalAlpha = 1 - u; out.strokeStyle = p.col; out.lineWidth = 6; out.beginPath(); out.ellipse(p.x, p.y, p.r * (1 - u * .7), p.r * .35 * (1 - u * .7), 0, a, a + 2.2); out.stroke(); break; }
      case 'bolt': { out.globalAlpha = 1 - u; out.strokeStyle = p.col; out.shadowColor = '#9fd8ff'; out.shadowBlur = 14; out.lineWidth = p.big ? 7 : 3; out.beginPath(); let bx = p.x + (Math.random() - .5) * 20, by = p.big ? 0 : p.y - 120; out.moveTo(bx, by); while (by < p.y) { by += 30; bx += (Math.random() - .5) * 40; out.lineTo(bx, Math.min(by, p.y)); } out.stroke(); break; }
      case 'can': out.translate(p.x, p.y); out.fillStyle = p.col; out.strokeStyle = '#120a14'; out.lineWidth = 3; out.fillRect(-16, -40, 32, 40); out.strokeRect(-16, -40, 32, 40); out.fillStyle = '#5a6a6a'; out.fillRect(-19, -46, 38, 8); break;
      case 'lavaspout': { const h = 70 * Math.sin(Math.min(1, u * 2) * Math.PI) + 10; out.fillStyle = '#ff7a2a'; out.beginPath(); out.moveTo(p.x - 9, p.y); out.quadraticCurveTo(p.x - 4, p.y - h, p.x, p.y - h - 8); out.quadraticCurveTo(p.x + 4, p.y - h, p.x + 9, p.y); out.fill(); out.fillStyle = '#ffd23f'; out.beginPath(); out.ellipse(p.x, p.y - h * .5, 3, h * .35, 0, 0, 7); out.fill(); break; }
      case 'magnet': { const e = Math.min(1, u / .55), x = p.x + p.side * (520 - 470 * (1 - Math.pow(1 - e, 3))), sh = u > .55 && u < .62 ? (Math.random() - .5) * 10 : 0; out.translate(x + sh, p.y); out.scale(-p.side, 1); out.lineWidth = 34; out.strokeStyle = '#c82a2a'; out.beginPath(); out.arc(0, 0, 60, -Math.PI / 2, Math.PI / 2, true); out.stroke(); out.fillStyle = '#e8f0f8'; out.fillRect(-12, -77, 30, 34); out.fillRect(-12, 43, 30, 34); out.strokeStyle = '#120a14'; out.lineWidth = 4; out.strokeRect(-12, -77, 30, 34); out.strokeRect(-12, 43, 30, 34); break; }
      case 'ship': { const x = p.x + p.dir * Math.min(1, u / .3) * 260; out.translate(x, p.y); out.scale(p.dir, 1); out.globalAlpha = .85; out.fillStyle = '#1a2440'; out.beginPath(); out.moveTo(-160, 0); out.lineTo(160, 0); out.lineTo(120, 60); out.lineTo(-130, 60); out.closePath(); out.fill(); out.fillRect(-10, -170, 10, 170); out.fillRect(-90, -130, 8, 130);
        out.fillStyle = '#e8e0c8'; out.beginPath(); out.moveTo(0, -160); out.quadraticCurveTo(70, -110, 0, -50); out.fill(); out.beginPath(); out.moveTo(-82, -120); out.quadraticCurveTo(-30, -90, -82, -50); out.fill(); if (u > .2 && u < .85 && Math.floor(p.t * 12) % 2) { out.fillStyle = '#ffd23f'; for (let k = 0; k < 4; k++) { out.beginPath(); out.arc(150, 20 + k * 2, 14, 0, 7); out.fill(); } } break; }
      case 'cball': { const e = u, x = p.x + (p.tx - p.x) * e, y = p.y + (p.ty - p.y) * e - Math.sin(e * Math.PI) * 120; out.fillStyle = '#2a2628'; out.beginPath(); out.arc(x, y, 11, 0, 7); out.fill(); out.strokeStyle = 'rgba(255,255,255,.5)'; out.lineWidth = 2; out.beginPath(); out.arc(x - 3, y - 3, 5, 3.4, 4.6); out.stroke(); if (e > .93 && !p.boomed) { p.boomed = true; finBoom(p.tx, p.ty, '#ffb040', 14, 260); WORLD.shake = 5; } break; }
      case 'goose': { const x = p.x + p.vx * p.t; out.translate(x, p.y); out.scale(p.s, p.s); out.fillStyle = '#f4ead8'; out.strokeStyle = '#120a14'; out.lineWidth = 3; out.beginPath(); out.ellipse(0, 0, 26, 12, 0, 0, 7); out.fill(); out.stroke(); const wing = Math.sin(p.t * 30) * 18; out.beginPath(); out.moveTo(-6, -4); out.lineTo(-20, -18 - wing); out.lineTo(10, -6); out.fill(); out.stroke();
        out.fillStyle = '#2a2a2a'; out.beginPath(); out.moveTo(20, -4); out.lineTo(42, -18); out.lineTo(46, -14); out.lineTo(26, 2); out.fill(); out.fillStyle = '#ff9a2a'; out.beginPath(); out.moveTo(46, -16); out.lineTo(56, -15); out.lineTo(46, -12); out.fill(); break; }
      case 'wave': { const x = p.x + p.dir * u * 1300, h = 260; out.translate(x, p.y); out.scale(p.dir, 1); const gr = out.createLinearGradient(0, -h, 0, 40); gr.addColorStop(0, '#e8fbff'); gr.addColorStop(.3, '#3ab0c8'); gr.addColorStop(1, '#1a4a7a'); out.fillStyle = gr; out.strokeStyle = '#120a14'; out.lineWidth = 6;
        out.beginPath(); out.moveTo(-900, 40); out.lineTo(-900, -h * .6); out.quadraticCurveTo(-200, -h * .7, 0, -h); out.quadraticCurveTo(80, -h * .9, 40, -h * .6); out.quadraticCurveTo(10, -h * .4, 60, -h * .3); out.quadraticCurveTo(40, 0, 60, 40); out.closePath(); out.fill(); out.stroke();
        out.fillStyle = '#ffffff'; for (let k = 0; k < 8; k++) { out.beginPath(); out.arc(20 + Math.sin(k + p.t * 9) * 20, -h + k * 22, 10, 0, 7); out.fill(); } break; }
      case 'amp': { const e = Math.min(1, u / .5), y = p.y + (p.ty - p.y) * (e * e), sq = u > .5 && u < .6 ? 1.15 : 1; out.translate(p.x, y); out.scale(sq, 2 - sq); out.fillStyle = '#141010'; out.strokeStyle = '#120a14'; out.lineWidth = 5; out.fillRect(-90, -170, 180, 170); out.fillStyle = '#2a2020'; out.beginPath(); out.arc(0, -100, 52, 0, 7); out.fill();
        out.fillStyle = '#e8c77a'; out.fillRect(-80, -160, 160, 18); out.font = '900 16px Impact, sans-serif'; out.fillStyle = '#141010'; out.textAlign = 'center'; out.fillText('BIG BERTHA', 0, -145); out.textAlign = 'left'; if (u > .5) { out.globalAlpha = (1 - u) * 2; out.fillStyle = 'rgba(255,240,160,.5)'; for (let k = -2; k <= 2; k++) { out.beginPath(); out.moveTo(0, -170); out.lineTo(k * 120 - 40, -600); out.lineTo(k * 120 + 40, -600); out.fill(); } } break; }
      case 'vortex': { const a = p.a + p.t * 14, r = p.r * (1 - u * .3), x = p.x + Math.cos(a) * r, y = p.y - p.h * 260 + Math.sin(a) * r * .3; out.globalAlpha = 1 - u; out.fillStyle = p.col; out.beginPath(); out.arc(x, y, p.s, 0, 7); out.fill(); break; }
      case 'shroom': { const e = Math.min(1, u / .6), s = (e < 1 ? e * 1.15 : 1) * (u > .85 ? 1 + (u - .85) * 3 : 1); out.translate(p.x, p.y); out.scale(s, s); out.globalAlpha = u > .85 ? (1 - u) * 6 : 1; out.fillStyle = '#f4ead8'; out.strokeStyle = '#120a14'; out.lineWidth = 5; out.fillRect(-30, -140, 60, 140); out.strokeRect(-30, -140, 60, 140);
        out.fillStyle = '#e8302a'; out.beginPath(); out.ellipse(0, -140, 140, 80, 0, Math.PI, 0); out.closePath(); out.fill(); out.stroke(); out.fillStyle = '#fff'; for (const [dx, dy, r] of [[-70, -170, 16], [0, -195, 20], [60, -165, 14], [-20, -160, 10]]) { out.beginPath(); out.arc(dx, dy, r, 0, 7); out.fill(); } if (u > .85 && !p.popped) { p.popped = true; for (let k = 0; k < 60; k++) finPart({ k: 'spore', x: p.x + (Math.random() - .5) * 200, y: p.y - 150, vx: (Math.random() - .5) * 600, vy: (Math.random() - .5) * 600, T: 1.2, col: '#e8ff9a', s: 4 + Math.random() * 5 }); } break; }
      case 'kit': { const e = Math.min(1, u / .55), y = p.y + (p.ty - p.y) * (e * e), sq = u > .55 && u < .63 ? 1.2 : 1; out.translate(p.x, y); out.rotate(Math.sin(p.t * 8) * .1 * (1 - e)); out.scale(sq, 2 - sq); out.fillStyle = '#f4ead8'; out.strokeStyle = '#120a14'; out.lineWidth = 6; out.fillRect(-90, -110, 180, 110); out.strokeRect(-90, -110, 180, 110); out.fillStyle = '#d83a3a'; out.fillRect(-14, -95, 28, 80); out.fillRect(-40, -69, 80, 28);
        if (u > .55) { out.globalAlpha = (1 - u) * 2.2; out.strokeStyle = '#d83a3a'; out.lineWidth = 12; out.beginPath(); out.ellipse(0, 0, (u - .55) * 900, (u - .55) * 300, 0, 0, 7); out.stroke(); } break; }
      case 'fist': { const e = Math.min(1, u / .55), y = p.y + (p.ty - p.y) * (e * e * e); out.translate(p.x, y); out.fillStyle = '#e8b890'; out.strokeStyle = '#120a14'; out.lineWidth = 6; out.beginPath(); out.roundRect ? out.roundRect(-80, -100, 160, 120, 30) : out.rect(-80, -100, 160, 120); out.fill(); out.stroke(); out.fillStyle = '#4a5a2e'; out.fillRect(-60, -260, 120, 165); out.strokeRect(-60, -260, 120, 165);
        out.strokeStyle = '#120a14'; out.lineWidth = 4; for (let k = -1; k <= 1; k++) { out.beginPath(); out.moveTo(-80, -50 + k * 0); out.moveTo(k * 40, -100); out.lineTo(k * 40, -60); out.stroke(); } if (u < .55) { out.strokeStyle = 'rgba(255,255,255,.7)'; out.lineWidth = 3; for (let k = 0; k < 6; k++) { out.beginPath(); out.moveTo(-70 + k * 28, -280); out.lineTo(-70 + k * 28, -380); out.stroke(); } } break; }
      case 'beam': { const w = u < .15 ? u / .15 * 70 : u > .8 ? (1 - u) / .2 * 70 : 70 + Math.sin(p.t * 40) * 8; const gr = out.createLinearGradient(p.x - w, 0, p.x + w, 0); gr.addColorStop(0, 'rgba(138,255,200,0)'); gr.addColorStop(.3, 'rgba(138,255,200,.85)'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(.7, 'rgba(138,255,200,.85)'); gr.addColorStop(1, 'rgba(138,255,200,0)');
        out.fillStyle = gr; out.fillRect(p.x - w, 0, w * 2, p.y + 10); out.fillStyle = 'rgba(200,255,230,.6)'; out.beginPath(); out.ellipse(p.x, p.y, w * 1.6, w * .5, 0, 0, 7); out.fill(); break; }
      case 'geyser': { const h = 520 * Math.sin(Math.min(1, u * 1.5) * Math.PI / 2) * (u > .7 ? 1 - (u - .7) / .3 : 1); const gr = out.createLinearGradient(0, p.y - h, 0, p.y); gr.addColorStop(0, '#ffd23f'); gr.addColorStop(.5, '#ff7a2a'); gr.addColorStop(1, '#c81e10'); out.fillStyle = gr; out.beginPath(); out.moveTo(p.x - 50, p.y); out.quadraticCurveTo(p.x - 70, p.y - h * .5, p.x - 30, p.y - h); out.quadraticCurveTo(p.x, p.y - h - 40, p.x + 30, p.y - h); out.quadraticCurveTo(p.x + 70, p.y - h * .5, p.x + 50, p.y); out.closePath(); out.fill(); out.strokeStyle = '#3a0a06'; out.lineWidth = 5; out.stroke(); break; }
      case 'blob': out.globalAlpha = 1 - u; out.fillStyle = p.col; out.beginPath(); out.arc(p.x, p.y, p.s, 0, 7); out.fill(); break;
    }
    out.restore(); }
  finFusion(t);
  if (FINX.cap && FINX.cap.t < 1.1) { const c = FINX.cap, s = c.t < .12 ? easeOutBack(c.t / .12) : 1; c.t += dt; out.save(); out.translate(480, 150); out.rotate(-.06); out.scale(s, s); fitText(c.txt, 0, 0, 46, 760, c.col === '#f4ead8' || c.col === '#2a3a7a' || c.col === '#4a5a2e' ? '#ffd23f' : c.col); out.restore(); }
}
// ---- DUO READY: a faint haze between the two heroes (hard to spot). One presses ○: the link lights up from that hero's end
// and races to the other — who has 0.2 s to press too. Too late: it SNAPS, with a spark (and the first one's special fires alone).
let DUO_SNAP = null;
function duoLinkPts(a, b) { const [x1, y1] = W2S(a.x, a.z, 36), [x2, y2] = W2S(b.x, b.z, 36); return [x1, y1, x2, y2]; }
function duoBand(x1, y1, x2, y2, w, col, al) { const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1; out.save(); out.translate(x1, y1); out.rotate(Math.atan2(dy, dx));
  const g = out.createLinearGradient(0, -w, 0, w); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.5, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},0)`); out.fillStyle = g;
  out.beginPath(); out.moveTo(0, -w * .5); out.quadraticCurveTo(len / 2, -w * .9, len, -w * .5); out.lineTo(len, w * .5); out.quadraticCurveTo(len / 2, w * .9, 0, w * .5); out.closePath(); out.fill(); out.restore(); }
function duoReadyHint() { const [a, b] = players; if (!a || !b || STATE !== 'play' || paused || DUO.on) return; out.setTransform(2, 0, 0, 2, 0, 0); out.save(); out.globalCompositeOperation = 'lighter';
  if (duoReady(a) || a.duoWait || b.duoWait) { const [x1, y1, x2, y2] = duoLinkPts(a, b), breathe = .5 + .5 * Math.sin(time * 2.2);
    duoBand(x1, y1, x2, y2, 30, '110,170,255', .07 + breathe * .05);   // the haze: barely there
    const pr = a.duoWait ? a : b.duoWait ? b : null;
    if (pr) { const u = Math.min(1, (time - pr.duoT) / DUO_WIN), [sx, sy0, ex, ey] = pr === a ? [x1, y1, x2, y2] : [x2, y2, x1, y1], hx = sx + (ex - sx) * u, hy = sy0 + (ey - sy0) * u;   // it lights up from the presser's end
      duoBand(sx, sy0, hx, hy, 34, '130,190,255', .45); duoBand(sx, sy0, hx, hy, 10, '230,245,255', .9);
      const g = out.createRadialGradient(hx, hy, 2, hx, hy, 30); g.addColorStop(0, 'rgba(240,250,255,.95)'); g.addColorStop(1, 'rgba(120,180,255,0)'); out.fillStyle = g; out.beginPath(); out.arc(hx, hy, 30, 0, 7); out.fill(); }
    out.globalCompositeOperation = 'source-over'; const mx = (x1 + x2) / 2, my = Math.min(y1, y2) - 62, hot = !!pr;
    out.font = `900 ${hot ? 26 : 20}px Impact, "Arial Black", sans-serif`; out.textAlign = 'center'; out.textBaseline = 'middle'; out.globalAlpha = hot ? 1 : .35 + breathe * .15; out.lineWidth = 5; out.strokeStyle = '#0a1a3a'; out.strokeText('DUO+○+○!', mx, my); out.fillStyle = hot ? '#ffffff' : '#bcd8ff'; out.fillText('DUO+○+○!', mx, my); out.globalAlpha = 1; }
  if (DUO_SNAP) { const u = (time - DUO_SNAP.t) / .6; if (u > 1) DUO_SNAP = null; else { const S = DUO_SNAP, [x1, y1, x2, y2] = duoLinkPts(S.a, S.b), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, k = 1 - u;   // the snap: two halves whip back, a spark at the break
    out.globalCompositeOperation = 'lighter'; duoBand(x1, y1, mx - (mx - x1) * u * .8, my - (my - y1) * u * .8 + u * 20, 10, '200,230,255', .8 * k); duoBand(x2, y2, mx + (x2 - mx) * u * .8, my + (y2 - my) * u * .8 + u * 20, 10, '200,230,255', .8 * k);
    out.strokeStyle = `rgba(255,250,220,${k})`; out.lineWidth = 3; for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2 + S.seed, r0 = 6 + u * 10, r1 = r0 + 18 * k + 8; out.beginPath(); out.moveTo(mx + Math.cos(an) * r0, my + Math.sin(an) * r0); out.lineTo(mx + Math.cos(an) * r1, my + Math.sin(an) * r1); out.stroke(); }
    out.globalCompositeOperation = 'source-over'; out.globalAlpha = k; bigText(LANG === 'fr' ? 'CLAC !' : 'SNAP!', mx, my - 30 - u * 20, 26, '#bcd8ff'); out.globalAlpha = 1; } }
  out.restore(); out.setTransform(1, 0, 0, 1, 0, 0); }
