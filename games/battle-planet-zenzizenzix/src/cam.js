// =====================================================================
// CUTSCENE CAMERA — every shot used to be one locked wide frame. Now each line gets a framing: a wide shot to open,
// the pair as a two-shot, a medium on a villain, a close-up for a punchline or a reaction, a crash zoom on a shout,
// an insert on the gear changing hands. A shot can set its own framings (shot.cam[lineIndex]); otherwise the camera
// picks one from the line. Balloons are drawn through the camera at a constant size; a speaker off the frame gets a
// balloon at its edge. Madame Metal Face's notes are note cards, stage directions are italic captions, never balloons.
// =====================================================================
const CAMC = { x: 480, y: 270, z: 1, tx: 480, ty: 270, tz: 1, rate: 6, key: '', last: '', same: 0 };
const isAct = l => !!l && l.who !== 'NAR' && /^\(.*\)$/.test((l[LANG] || '').trim());   // "(She smiles.)": acted, not said
const isShout = s => /!!|[A-ZÉÈÀÇ]{6,}/.test(s);
const HEROW = w => w === 'A' || w === 'B';
function camClamp(c) { const z = Math.max(1, c.z); c.x = Math.max(480 / z, Math.min(960 - 480 / z, c.x)); c.y = Math.max(270 / z, Math.min(540 - 270 / z, c.y)); return c; }
function frameOn(a, z) { return camClamp({ x: a[0], y: a[1] + 128 / z, z }); }
function framePair(a, b) { const dx = Math.abs(a[0] - b[0]), z = Math.max(1.15, Math.min(1.7, 860 / (dx + 380))); return camClamp({ x: (a[0] + b[0]) / 2, y: Math.min(a[1], b[1]) + 128 / z, z }); }
const WIDE = () => ({ x: 480, y: 270, z: 1 });
// the framing for one line of a shot
function camPick(sh, li, S) {
  const l = sh.lines[li], A = S.anchor || {};
  if (sh.film || sh.split || sh.grid || sh.cam === 'W') return { ...WIDE(), cut: true };
  const own = Array.isArray(sh.cam) ? sh.cam[li] : null;
  if (own) { if (own === 'W') return WIDE(); if (own.on) { const ons = [].concat(own.on).map(w => A[w]).filter(Boolean); if (ons.length === 2) return { ...framePair(ons[0], ons[1]), ...(own.z ? { z: own.z } : {}), cut: own.cut, rate: own.rate }; if (ons.length) return { ...frameOn(ons[0], own.z || 1.8), cut: own.cut, rate: own.rate }; } if (own.z) return { ...camClamp({ x: own.x ?? 480, y: own.y ?? 270, z: own.z }), cut: own.cut, rate: own.rate }; }
  if (!l || li === 0 || l.who === 'NAR' || l.card) return WIDE();
  if (l.note) return A.MMF ? frameOn(A.MMF, 1.6) : null;              // her note: on her, the card opposite
  const a = A[l.who]; if (!a) return WIDE();
  const txt = l[LANG] || '';
  if (isAct(l)) return frameOn(a, 1.7);
  if (isShout(txt) && txt.length < 70) return { ...frameOn(a, 2.1), rate: 14 };
  if (txt.replace(/[.…!? ]/g, '').length <= 12) return frameOn(a, 2.4);   // "…", "Noted!", "Yes.": a close-up
  if (HEROW(l.who) && A.A && A.B) return framePair(A.A, A.B);
  if (A.A && A.B) { const near = Math.abs(A.A[0] - a[0]) < Math.abs(A.B[0] - a[0]) ? A.A : A.B, far = near === A.A ? A.B : A.A, f = framePair(far, a); if (f.z >= 1.15) return f; return framePair(near, a); }   // a villain speaks: keep the heroes in the shot with him
  return frameOn(a, 1.75);
}
function camStep(sh, dt, S) {
  const key = CUT.i + ':' + CUT.li;
  if (CAMC.key !== key && S._drawn) {   /* wait one frame: the scene has to place its actors before we can frame them */ const first = CAMC.key.split(':')[0] !== String(CUT.i); CAMC.key = key; const c = camPick(sh, CUT.li, S);
    if (c) { camGuard(c, S);
      const small = !first && c.z > 1.05 && CAMC.tz > 1.05 && Math.abs(c.z - CAMC.tz) / CAMC.tz < .15 && Math.abs(c.x - CAMC.tx) * c.z < 110 && Math.abs(c.y - CAMC.ty) * c.z < 70;   // almost the same framing: hold it, don't drift
      if (!small) { CAMC.tx = c.x; CAMC.ty = c.y; CAMC.tz = c.z; CAMC.rate = c.rate || 6; if (first || !c.rate) { CAMC.x = c.x; CAMC.y = c.y; CAMC.z = c.z; } } } }   /* a cut by default; eased only for a crash zoom or a slow push */
  const k = 1 - Math.exp(-dt * CAMC.rate); CAMC.x += (CAMC.tx - CAMC.x) * k; CAMC.y += (CAMC.ty - CAMC.y) * k; CAMC.z += (CAMC.tz - CAMC.z) * k;
  return CAMC; }
// nobody sliced at the edge of the frame: pull back to include them, or push them out cleanly
function camGuard(c, S) { if (c.z <= 1.01) return; const A = S.anchor || {};
  for (let pass = 0; pass < 2; pass++) for (const k in A) { const a = A[k]; if (!a) continue; const hw = 480 / c.z, L = c.x - hw, Rr = c.x + hw, x = a[0], pad = 46;
    const cutL = x > L - pad && x < L + pad, cutR = x > Rr - pad && x < Rr + pad; if (!cutL && !cutR) continue;
    const need = Math.abs(x - c.x) + pad + 20, z2 = 480 / need; if (z2 >= 1.15) c.z = Math.min(c.z, z2); else c.x += cutL ? (x + pad + 10) - L : (x - pad - 10) - Rr; camClamp(c); } }
function camReset() { CAMC.x = CAMC.tx = 480; CAMC.y = CAMC.ty = 270; CAMC.z = CAMC.tz = 1; CAMC.key = ''; CAMC.last = ''; CAMC.same = 0; }
// a point of the scene (960×540 design space) on the screen
const camProj = (x, y) => [(x - CAMC.x) * CAMC.z + 480, (y - CAMC.y) * CAMC.z + 270];

// ---- lettering that isn't a balloon -------------------------------------------------------------------------------------
// Madame Metal Face's note card: a little white index card in her tiny handwriting, pinned at an angle
function noteCard(c, text, t = 0, px = 640, py = 300) { c.save(); c.font = 'italic 600 15px "Segoe Print", "Bradley Hand", "Comic Neue", Georgia, cursive'; const lines = wrap(c, text, 250), w = 290, h = 46 + lines.length * 21;
  c.translate(px, py); c.rotate(-.035 + Math.sin(t * 1.3) * .004); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-w / 2 + 6, -h / 2 + 7, w, h);
  c.fillStyle = '#fbf8ee'; c.fillRect(-w / 2, -h / 2, w, h); c.strokeStyle = '#2a2232'; c.lineWidth = 2; c.strokeRect(-w / 2, -h / 2, w, h);
  c.strokeStyle = 'rgba(220,60,70,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-w / 2 + 6, -h / 2 + 30); c.lineTo(w / 2 - 6, -h / 2 + 30); c.stroke(); c.strokeStyle = 'rgba(90,140,200,.35)';
  for (let k = 1; k <= lines.length; k++) { c.beginPath(); c.moveTo(-w / 2 + 6, -h / 2 + 30 + k * 21); c.lineTo(w / 2 - 6, -h / 2 + 30 + k * 21); c.stroke(); }
  c.fillStyle = '#7a2a8a'; c.beginPath(); c.arc(0, -h / 2 + 4, 6, 0, 7); c.fill(); c.fillStyle = '#c8a0d8'; c.beginPath(); c.arc(-2, -h / 2 + 2, 2, 0, 7); c.fill();   // the pin
  c.fillStyle = '#8a7a90'; c.font = 'bold 10px "Arial Narrow", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(LANG === 'fr' ? 'NOTES DE MADAME M. F.' : 'NOTES OF MADAME M. F.', -w / 2 + 10, -h / 2 + 22);
  c.fillStyle = '#2a1a3a'; c.font = 'italic 600 15px "Segoe Print", "Bradley Hand", "Comic Neue", Georgia, cursive'; lines.forEach((l, i) => c.fillText(l, -w / 2 + 12, -h / 2 + 46 + i * 21));
  c.restore(); }
// a stage direction: what someone does, in italics, in a small box at the bottom of the frame
function stageNote(c, text) { const s = text.trim().replace(/^\(|\)$/g, ''); c.save(); c.font = 'italic 600 14px Georgia, serif'; const lines = wrap(c, s, 520), w = Math.max(...lines.map(l => c.measureText(l).width)) + 28, h = lines.length * 18 + 14;
  const x = 480 - w / 2, y = 512 - h; c.fillStyle = 'rgba(252,246,230,.94)'; c.fillRect(x, y, w, h); c.strokeStyle = '#3a2a20'; c.lineWidth = 2; c.strokeRect(x, y, w, h);
  c.fillStyle = '#3a2a20'; c.textAlign = 'center'; c.textBaseline = 'top'; lines.forEach((l, i) => c.fillText(l, 480, y + 8 + i * 18)); c.restore(); }
// a caption that wraps (the old one ran out of the split screen)
function captionW(c, si, text, x, y, maxw = 700) { c.save(); c.font = si === 4 ? 'italic 600 13px Georgia, serif' : si === 1 ? 'bold 13px "Trebuchet MS", sans-serif' : 'bold 13px "Arial Narrow", "DejaVu Sans Condensed", sans-serif';
  const lines = wrap(c, text, maxw), w = Math.max(...lines.map(l => c.measureText(l).width)) + 20, h = lines.length * 17 + 9;
  const bgc = ['#ffe880', '#ffffff', '#0c0a0c', '#ffffff', '#f2e2c0'][si] || '#ffffff', fg = si === 2 ? '#f4ece0' : si === 4 ? '#3a2420' : '#0c0810';
  c.fillStyle = bgc; c.fillRect(x, y, w, h); c.lineWidth = 2.5; c.strokeStyle = si === 4 ? '#3a2420' : '#0c0810'; c.strokeRect(x, y, w, h); c.fillStyle = fg; c.textBaseline = 'top'; c.textAlign = 'left'; lines.forEach((l, i) => c.fillText(l, x + 10, y + 5 + i * 17)); c.restore(); }
// one dialogue line, wherever it goes (cutscenes and play share it)
function sayLine(c, si, l, anchor, opts = {}) { const txt = l[LANG] || '';
  if (l.note) { let px = 690; if (anchor) { const [mx] = opts.cam ? camProj(anchor[0], anchor[1]) : anchor; px = mx < 480 ? 690 : 270; } return noteCard(c, txt, time, px, 300); }
  if (isAct(l)) return stageNote(c, txt);
  if (l.who === 'NAR') return captionW(c, si, txt, opts.capX ?? 14, opts.capY ?? 14, opts.capW ?? 700);
  if (!anchor) return; let [x, y] = anchor;
  if (opts.cam) [x, y] = camProj(x, y);
  const off = x < 40 || x > 920 || y < 40; x = Math.max(70, Math.min(890, x)); y = Math.max(off ? 120 : 90, Math.min(470, y));   // off the frame: a balloon at its edge, pointing out
  balloon(c, si, txt, x, y, opts.bs || (x < 480 ? 1 : -1), isShout(txt), opts.bw || 230); }

// the last shot of a world: the pair, B holding the gear, A reading the page Madame left behind
function pageShot(style, floor, stage, lines, gear = true) { return { style, floor, lines, minDur: 3, draw(B, F, t, li, lt, S) { stage(B, t); const cur = lines[li] || {};
  S.anchor.A = hero(F, 'A', 520, 470, -1, cur.who === 'A' ? POSES.chat(t) : POSES.look(t), t); S.anchor.B = hero(F, 'B', 400, 480, 1, talkPose(t, cur.who, 'B', POSES.idle(t, 2)), t);
  const hA = heroHeight(hid('A'), CS); F.save(); F.translate(492, 470 - hA * .5); F.rotate(-.12); F.fillStyle = 'rgba(0,0,0,.25)'; F.fillRect(3, 3, 30, 38); F.fillStyle = '#fbf8ee'; F.fillRect(0, 0, 30, 38); F.strokeStyle = '#2a2232'; F.lineWidth = 1.5; F.strokeRect(0, 0, 30, 38);
  F.strokeStyle = '#7a2a8a'; F.lineWidth = 1; for (let k = 0; k < 5; k++) { F.beginPath(); F.moveTo(4, 8 + k * 6); F.lineTo(26 - (k % 2) * 6, 8 + k * 6); F.stroke(); } F.restore();   // her page, in tiny handwriting
  if (gear) { const hB = heroHeight(hid('B'), CS); gearShape(F, 432, 480 - hB * .48, 10, t, '#ffd86a', .7); } } }; }
// the pair sitting down for a confession (on a pew, a crate, a stool)
function pairSitting(F, S, cur, t, seat = '#5a3a24') { for (const [w, x] of [['B', 200], ['A', 320]]) { lr(F, x - 34, 446, 68, 10, seat); lr(F, x - 30, 456, 6, 16, shadeC(seat, -.2)); lr(F, x + 24, 456, 6, 16, shadeC(seat, -.2));
  S.anchor[w] = hero(F, w, x, 472, 1, cur.who === w ? (() => { const q = SITP(t); q.aF = [1.6 + Math.sin(t * 6) * .3, .6]; return q; })() : SITP(t + (w === 'A' ? 0 : .7)), t); } }
// mark the first line matching a pattern (English text) as a close-up on gear n
function tagIns(lines, re, n, glove) { const l = lines.find(l => re.test(l.en || '')); if (l) { l.ins = n; if (glove) l.glove = glove; } return lines; }
// ---- the gear board: the clock's nine gears and who holds each one, shown at the end of every world -----------------------------
const GEARCOL = { H: '#ffd86a', V: '#e8402a', M: '#a050c8', G: '#9a9a9a', '?': '#3a3a4a' };
function gearHolders(done) { const h = { 1: 'V', 9: 'V', 8: '?' }; for (let n = 2; n <= 7; n++) h[n] = 'G'; if (done >= 1) h[2] = 'H'; if (done >= 2) h[3] = 'M'; if (done >= 4) h[4] = 'H'; if (done >= 5) h[5] = 'H'; return h; }
function gearBoard(c, cx, cy, R, done, t) { const h = gearHolders(done); c.save(); c.fillStyle = '#f4ead8'; c.beginPath(); c.arc(cx, cy, R + 34, 0, 7); c.fill(); c.strokeStyle = OUT; c.lineWidth = 4; c.stroke();
  c.strokeStyle = '#8a7a5a'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(-t * .3) * R * .55, cy - Math.cos(-t * .3) * R * .55); c.stroke(); c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(t * .05) * R * .8, cy - Math.cos(t * .05) * R * .8); c.stroke();   // the hands run backwards
  for (let n = 1; n <= 9; n++) { const a = (n - 1) / 9 * Math.PI * 2, x = cx + Math.sin(a) * R, y = cy - Math.cos(a) * R, k = h[n];
    gearShape(c, x, y, 17, k === 'H' ? t * .8 : 0, GEARCOL[k], k === 'H' ? .5 : 0); c.fillStyle = k === '?' ? '#c8c8d8' : '#2a1a0a'; c.font = 'bold 15px Impact, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k === '?' ? '?' : String(n), x, y + 1); }
  c.textBaseline = 'alphabetic'; c.font = 'bold 11px "Arial Narrow", sans-serif'; const leg = LANG === 'fr' ? [['H', 'à nous'], ['V', 'Villen-Hüüs'], ['M', 'Madame'], ['G', 'ses généraux']] : [['H', 'ours'], ['V', 'Villen-Hüüs'], ['M', 'Madame'], ['G', 'his generals']];
  leg.forEach(([k, s], i) => { const x = cx - 120 + i * 80, y = cy + R + 56; c.fillStyle = GEARCOL[k]; c.beginPath(); c.arc(x - 30, y - 4, 6, 0, 7); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#f4ead8'; c.textAlign = 'left'; c.fillText(s, x - 21, y); });
  c.textAlign = 'left'; c.restore(); }
// the page each world leaves behind: where the next gear is
const NEXTPAGE = { 0: ['Rouage n° 2 : De Soif. Derrière le comptoir. Point faible : se sent seul.', 'Gear no. 2: De Soif. Behind the counter. Weak spot: lonely.'], 1: ['Rouage n° 3 : Bouldaire. Sous le séchoir. Point faible : les miroirs.', 'Gear no. 3: Bouldaire. Under the dryer. Weak spot: mirrors.'],
  3: ['Rouage n° 4 : Zombimare. Sous la cloche. Point faible : le noir.', 'Gear no. 4: Zombimare. Under the bell. Weak spot: the dark.'], 4: ['Rouage n° 5 : Éprouvette. Sous-sol 6. Point faible : … ?', 'Gear no. 5: Éprouvette. Basement 6. Weak spot: … ?'], 5: ['Rouage n° 6 : Fumerolle. … (la suite est déchirée)', 'Gear no. 6: Fumerolle. … (the rest is torn off)'] };
// ---- the gear insert: a close-up of the gear changing hands, big enough to read its number --------------------------------
function insertGear(B, F, t, n, glove = '#e8c0a0') { B.fillStyle = '#2a2234'; B.fillRect(0, 0, 960, 540); for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; B.fillStyle = k % 2 ? '#3a3046' : '#2a2234'; B.beginPath(); B.moveTo(480, 270); B.arc(480, 270, 900, a, a + Math.PI / 28); B.fill(); }
  poly(F, [[300, 540], [330, 380], [420, 330], [560, 330], [640, 390], [660, 540]], glove); for (let k = 0; k < 4; k++) poly(F, [[420 + k * 40, 340], [424 + k * 40, 300], [452 + k * 40, 300], [456 + k * 40, 340]], glove);   // an open hand
  gearShape(F, 490, 290, 125, t * .4, '#ffd86a', .5); F.font = 'bold 96px Impact, "Arial Black", sans-serif'; F.textAlign = 'center'; F.textBaseline = 'middle'; F.lineWidth = 8; F.strokeStyle = '#fff6d8'; F.strokeText(String(n), 490, 296); F.fillStyle = '#5a3a10'; F.fillText(String(n), 490, 296); F.textAlign = 'left'; F.textBaseline = 'alphabetic'; }
