// ── PROFILES ───────────────────────────────────────────────────────────
// Every truck seen from the side, nose to the right, wheels on the bottom row: for the kitchen window, the yard in summer,
// the last spring. The street keeps the ones from above (trucks.js).
const PSPR = {};
function sideSpr(t, blade = 1) { const k = tsKey(t) + (blade ? 'b' : ''); return PSPR[k] || (PSPR[k] = drawSideSpr(t, blade)); }
function drawSideSpr(t, blade) {
  const K = TRKS[t.k], S = K.s, L = SZ[S].L, H = { P: 40, M: 44, G: 52 }[S], [c, x] = mk(L + 14, H), gy = H - 1, g = t.g || {};
  const F = (a, b, w, h, q) => { x.fillStyle = typeof q === 'string' ? q : rgb(q); x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); }, dk = (q, v = 0.6) => q.map((n) => n * v), hi = (q, v = 1.25) => q.map((n) => Math.min(255, n * v + 8));
  const GL = [150, 190, 220], GLD = [70, 104, 140], CHR = [214, 218, 224], TY = [22, 22, 26], big = g.tire === 'chaines' || g.tire === 'clous';
  const wheel = (cx, r) => { x.fillStyle = rgb(TY); x.beginPath(); x.arc(cx, gy - r, r, 0, TAU); x.fill(); x.fillStyle = rgb([120, 124, 132]); x.beginPath(); x.arc(cx, gy - r, r * 0.45, 0, TAU); x.fill(); F(cx - 1, gy - r - 1, 2, 2, [60, 62, 70]); if (big) { x.fillStyle = rgb([170, 174, 182]); for (let a = 0; a < 6; a++) x.fillRect(Math.round(cx + Math.cos(a * 1.047) * (r - 0.5) - 0.5), Math.round(gy - r + Math.sin(a * 1.047) * (r - 0.5) - 0.5), 1, 1); } };
  const arch = (cx, r, by, q) => { x.fillStyle = rgb(q); x.beginPath(); x.arc(cx, gy - r, r + 2.5, Math.PI, 0); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(cx, gy - r, r + 1, 0, TAU); x.fill(); x.globalCompositeOperation = 'source-over'; };
  const win = (a, b, w, h) => { F(a, b, w, h, GLD); F(a + 1, b + 1, w - 2, h - 2, GL); F(a + 1, b + 1, Math.max(1, w / 3), 1, [220, 236, 248]); };
  const lamp = (a, b) => { F(a, b, 2, 3, [255, 246, 200]); }, tail = (b) => F(0, b, 2, 3, [200, 40, 40]);
  // a pickup, in all its trades: o = { A, two, r, lift, bed, low, hood }
  const pickup = (o) => {
    const A = o.A, r = o.r || 7, by = gy - r - 1 - (o.lift || 0), bh = o.low ? 11 : 14, xb = 2, xc = Math.round(L * 0.4), xh = Math.round(L * (o.hood || 0.66)), ch = o.low ? 20 : 26, w1 = Math.round(L * 0.2), w2 = Math.round(L * 0.84);
    F(xb, by - bh, L - xb - 2, bh, dk(A)); F(xb, by - bh, L - xb - 2, bh - 2, A); F(xb, by - bh, L - xb - 2, 1, hi(A)); if (o.two) F(xb, by - 6, L - xb - 2, 3, o.two); F(xh, by - bh, L - xh - 2, 2, hi(A, 1.12));
    F(xc, by - ch, xh - xc, ch - bh + 1, A); F(xc + 1, by - ch - 1, xh - xc - 3, 2, o.top || dk(A, 0.8)); win(xc + 2, by - ch + 2, xh - xc - 6, ch - bh - 3); F(xc + (xh - xc) / 2 - 1, by - ch + 1, 2, ch - bh - 1, A); F(xh - 4, by - ch + 2, 3, ch - bh - 2, dk(A, 0.75));
    F(xc, by - bh + 2, 1, bh - 4, dk(A, 0.5)); F(xh - 4, by - bh + 2, 1, bh - 4, dk(A, 0.5)); F(xc + 4, by - bh + 4, 3, 1, CHR);
    if (o.bed === 'stake') { for (let i = xb; i < xc - 1; i += 5) F(i, by - bh - 9, 2, 10, [84, 58, 36]); F(xb, by - bh - 8, xc - xb - 1, 2, [120, 88, 56]); F(xb, by - bh - 4, xc - xb - 1, 2, [120, 88, 56]); F(xb + 3, by - bh - 6, xc - xb - 8, 6, [204, 170, 82]); F(xb + 5, by - bh - 8, 9, 2, [214, 182, 92]); F(xb, by - bh, xc - xb, bh - 2, [120, 88, 56]); F(xb, by - bh + 3, xc - xb, 1, [92, 66, 42]); }
    else { F(xb, by - bh - 1, xc - xb, 2, dk(A, 0.8)); F(xb + 1, by - bh + 3, xc - xb - 3, 1, dk(A, 0.75)); }
    F(0, by - 4, 3, 3, CHR); F(L - 3, by - 4, 4, 3, CHR); lamp(L - 4, by - bh + 2); tail(by - bh + 2); F(xh - 6, by - ch + 5, 2, 3, [30, 30, 36]);
    arch(w1, r, by, dk(A, 0.45)); arch(w2, r, by, dk(A, 0.45)); wheel(w1, r); wheel(w2, r); return { roof: [xc + (xh - xc) / 2, by - ch - 1], front: by };
  };
  let R = { roof: [L * 0.5, 10], front: gy - 8 };
  if (t.k === 'rouge') R = pickup({ A: [176, 40, 36], two: [232, 224, 196], top: [232, 224, 196] });
  else if (t.k === 'tivert') R = pickup({ A: [46, 98, 68], two: [214, 210, 188], r: 8, lift: 2 });
  else if (t.k === 'pick') R = pickup({ A: t.col || [226, 228, 232], two: [250, 250, 250] });
  else if (t.k === 'mule') { R = pickup({ A: [122, 146, 158], bed: 'stake' }); F(L * 0.74, gy - 16, 5, 3, [150, 88, 54]); F(L * 0.5, gy - 13, 4, 2, [150, 88, 54]); F(L * 0.42, gy - 12, L * 0.24, 2, [96, 128, 78]); }
  else if (t.k === 'comete') { const A = [34, 36, 46]; R = pickup({ A, r: 7, low: 1, hood: 0.6, two: [236, 236, 230] }); F(L * 0.7, gy - 19, 8, 2, [70, 74, 90]); F(2, gy - 20, L - 4, 1, [96, 104, 130]); F(4, gy - 9, 10, 1, CHR); }
  else if (t.k === 'laitier') {   // the milk van: a tall box, a thumb of a nose
    const A = [226, 218, 190], B = [84, 132, 168], r = 6, by = gy - r - 1; F(1, by - 25, 50, 25, dk(A, 0.8)); F(2, by - 26, 48, 24, A); F(3, by - 27, 46, 2, hi(A, 1.05)); F(2, by - 8, 48, 3, B); F(2, by - 22, 48, 2, B); for (let i = 8; i < 40; i += 8) F(i, by - 20, 1, 12, dk(A, 0.88));
    F(12, by - 18, 9, 9, [250, 252, 255]); F(14, by - 20, 5, 2, [250, 252, 255]); F(15, by - 21, 3, 1, [200, 60, 50]); win(38, by - 22, 10, 9); F(36, by - 12, 1, 10, dk(A, 0.6)); F(50, by - 14, 10, 14, dk(B, 0.8)); F(50, by - 15, 9, 13, B); F(50, by - 15, 9, 1, hi(B)); F(59, by - 4, 3, 3, CHR); F(0, by - 4, 2, 3, CHR); lamp(58, by - 11); tail(by - 12);
    arch(11, r, by, dk(A, 0.45)); arch(51, r, by, dk(B, 0.45)); wheel(11, r); wheel(51, r); R = { roof: [34, by - 28], front: by };
  } else if (t.k === 'puce') {   // the army's little 4×4
    const A = [122, 124, 76], C = [168, 156, 118], r = 7, by = gy - r - 2; F(4, by - 9, 54, 9, dk(A)); F(4, by - 9, 54, 7, A); F(4, by - 9, 54, 1, hi(A)); F(6, by - 22, 28, 13, dk(C, 0.8)); F(7, by - 22, 26, 12, C); F(7, by - 22, 26, 1, hi(C, 1.1)); for (let i = 12; i < 32; i += 6) F(i, by - 21, 1, 11, dk(C, 0.78)); F(12, by - 18, 8, 6, dk(C, 0.55));
    F(35, by - 21, 2, 12, dk(A, 0.6)); win(37, by - 20, 3, 10); F(40, by - 12, 17, 4, A); F(44, by - 8, 6, 5, [226, 222, 200]); F(46, by - 7, 2, 3, A); F(57, by - 8, 3, 6, dk(A, 0.6)); lamp(56, by - 11); x.fillStyle = rgb(TY); x.beginPath(); x.arc(3, by - 10, 5, 0, TAU); x.fill(); F(2, by - 11, 2, 2, [120, 120, 126]);
    arch(13, r, by, dk(A, 0.4)); arch(47, r, by, dk(A, 0.4)); wheel(13, r); wheel(47, r); R = { roof: [22, by - 23], front: by };
  } else if (t.k === 'pompiere') {   // out of the fire hall
    const A = [186, 34, 34], r = 8, by = gy - r - 1; F(1, by - 14, 96, 14, dk(A)); F(1, by - 14, 96, 12, A); F(1, by - 14, 96, 1, hi(A)); F(3, by - 4, 92, 1, [240, 210, 90]); F(3, by - 22, 52, 8, [158, 166, 176]); for (let i = 5; i < 54; i += 4) F(i, by - 20, 2, 1, [196, 204, 212]); F(3, by - 27, 54, 2, [206, 178, 112]); F(3, by - 23, 54, 2, [206, 178, 112]); for (let i = 6; i < 56; i += 6) F(i, by - 27, 2, 6, [176, 146, 84]);
    F(8, by - 12, 16, 7, [120, 30, 28]); F(30, by - 12, 8, 6, [70, 74, 84]); F(58, by - 30, 20, 17, A); F(58, by - 32, 19, 3, [250, 248, 242]); win(61, by - 28, 13, 11); F(67, by - 29, 2, 13, A); F(64, by - 35, 5, 3, [220, 50, 40]); F(78, by - 17, 18, 4, A); F(84, by - 21, 5, 5, [216, 172, 60]); F(85, by - 20, 2, 2, [255, 232, 150]); F(96, by - 5, 4, 4, CHR); F(0, by - 5, 2, 4, CHR); lamp(95, by - 12); tail(by - 12);
    for (const q of [12, 29, 86]) arch(q, r, by, dk(A, 0.4)); wheel(12, r); wheel(29, r); wheel(86, r); R = { roof: [68, by - 33], front: by };
  } else if (t.k === 'boeuf') {   // three tons
    const A = [198, 118, 40], S1 = [92, 88, 84], r = 8, by = gy - r - 1; F(1, by - 6, 96, 6, [44, 34, 26]); F(1, by - 26, 60, 21, dk(S1, 0.6)); F(2, by - 26, 58, 19, S1); F(1, by - 28, 60, 3, hi(S1)); for (let i = 6; i < 60; i += 9) F(i, by - 26, 2, 19, dk(S1, 0.72)); F(1, by - 9, 60, 2, dk(S1, 0.5)); F(40, by - 32, 14, 5, [164, 142, 108]); F(44, by - 34, 7, 3, [142, 122, 92]);
    F(63, by - 31, 22, 25, dk(A)); F(63, by - 31, 21, 23, A); F(63, by - 32, 20, 2, hi(A)); win(68, by - 28, 14, 11); F(85, by - 17, 11, 11, A); F(85, by - 17, 11, 1, hi(A)); F(88, by - 13, 6, 2, dk(A, 0.6)); F(96, by - 10, 4, 10, [30, 30, 36]); F(96, by - 8, 4, 3, [226, 178, 40]); lamp(94, by - 15); tail(by - 12); F(72, by - 35, 5, 3, [255, 170, 50]);
    for (const q of [12, 29, 84]) arch(q, r, by, [30, 26, 24]); wheel(12, r); wheel(29, r); wheel(84, r); R = { roof: [74, by - 33], front: by };
  }
  // what's bolted on: the lights, the beacon, the blade
  const [rx, ry] = R.roof; if (g.light === 'rampe') { F(rx - 8, ry - 3, 16, 3, [40, 42, 50]); for (let i = -7; i < 8; i += 4) F(rx + i, ry - 2, 2, 1, [255, 246, 200]); } else if (g.light === 'spot') { F(rx + 4, ry - 4, 4, 4, [200, 204, 212]); F(rx + 7, ry - 3, 1, 2, [255, 246, 200]); } else if (g.light === 'jaunes') { F(rx + 3, ry - 3, 3, 3, [255, 200, 70]); F(rx + 8, ry - 3, 3, 3, [255, 200, 70]); }
  if (t.k !== 'pompiere' && t.k !== 'boeuf') { F(rx - 4, ry - 3, 3, 3, [255, 170, 40]); F(rx - 4, ry - 3, 3, 1, [255, 220, 130]); }
  if (blade) { const V = gv(t), bc = V.B ? V.B.col : ['#e2a61e', '#ffdc78', '#5a4614'], bh = S === 'G' ? 20 : S === 'M' ? 17 : 15, by = R.front; F(L - 2, by - 4, 6, 2, [50, 54, 62]); F(L + 1, by - 9, 2, 6, [50, 54, 62]); F(L + 1, by - 10, 4, 2, [70, 74, 84]);
    for (let i = 0; i < bh; i++) { const u = i / (bh - 1), cx = L + 4 + Math.round(3 * (1 - Math.sin(u * Math.PI)) + u * 2); F(cx, gy - bh + i, 4, 1, bc[0]); F(cx + 3, gy - bh + i, 1, 1, bc[1]); F(cx - 1, gy - bh + i, 1, 1, bc[2]); } F(L + 6, gy - 1, 6, 1, [40, 42, 50]); if (V.wing) F(L + 5, gy - bh, 4, 3, '#e0561e'); }
  return c;
}
// the City's and the company's iron, from the side
const sideCo = (col) => sideSpr({ k: 'pick', col, g: {} });
function sideBig(kind) {
  return cached('side' + kind, 132, 60, () => { const F = (a, b, w, h, q) => fill(a, b, w, h, typeof q === 'string' ? q : rgb(q)), wh = (cx, r) => { ctx.fillStyle = '#16161a'; ctx.beginPath(); ctx.arc(cx, 59 - r, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#7c8088'; ctx.beginPath(); ctx.arc(cx, 59 - r, r * 0.45, 0, TAU); ctx.fill(); };
    if (kind === 'dix') { F(2, 14, 84, 30, [70, 74, 84]); F(3, 12, 82, 3, [120, 126, 138]); for (let i = 8; i < 84; i += 11) F(i, 15, 2, 28, [54, 58, 66]); F(6, 6, 74, 7, [238, 243, 250]); F(12, 3, 50, 4, [226, 232, 244]); F(2, 44, 124, 5, [40, 36, 34]); F(90, 14, 22, 30, [220, 140, 40]); F(90, 13, 21, 2, [250, 180, 80]); F(95, 18, 13, 11, [70, 104, 140]); F(96, 19, 11, 9, [150, 190, 220]); F(112, 28, 14, 16, [220, 140, 40]); F(126, 38, 4, 8, [40, 42, 50]); F(124, 31, 2, 3, [255, 246, 200]); F(98, 10, 5, 3, [255, 170, 40]); for (const q of [16, 34, 104]) wh(q, 9); }
    else if (kind === 'load') { F(30, 20, 62, 24, [224, 168, 30]); F(30, 19, 62, 2, [255, 212, 110]); F(50, 4, 26, 18, [224, 168, 30]); F(53, 7, 20, 12, [150, 190, 220]); F(62, 6, 2, 14, [224, 168, 30]); F(34, 26, 10, 12, [40, 36, 30]); F(88, 28, 22, 5, [60, 56, 50]); F(96, 20, 5, 12, [60, 56, 50]); F(108, 26, 18, 30, [70, 74, 84]); F(106, 24, 22, 3, [120, 126, 138]); F(110, 16, 14, 9, [238, 243, 250]); F(60, 1, 5, 3, [255, 170, 40]); wh(42, 14); wh(84, 14); }
    else { F(4, 22, 70, 24, [210, 60, 40]); F(4, 21, 70, 2, [250, 120, 90]); F(40, 6, 26, 18, [210, 60, 40]); F(43, 9, 20, 11, [150, 190, 220]); F(74, 16, 40, 34, [60, 64, 74]); F(76, 18, 36, 30, [90, 96, 108]); for (let i = 22; i < 46; i += 6) F(80, i, 28, 2, [200, 206, 216]); F(86, 0, 9, 18, [60, 64, 74]); F(84, 0, 20, 6, [60, 64, 74]); F(102, 2, 14, 3, [238, 243, 250]); F(50, 3, 5, 3, [255, 170, 40]); wh(18, 10); wh(56, 10); } });
}
