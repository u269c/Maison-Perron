// ── LA MUSIQUE ────────────────────────────────────────────────────────────────────────────
// Fifteen tunes, all written for this game, in ABC-style notes (c = middle do up an octave, C below, c' above; a number is a length in
// eighths). One compiler turns a tune into dated notes, one set of instruments plays them, live here or offline for the album.
const SONGS = {
  reel: { n: 'Le reel de la première bordée', k: 0, bar: 8, q: 0.152, st: 'reel', ld: ['violon', 'accord'], form: 'AABBCCDD',
    A: ['AcecdBGB|Acegaged|cdefedcB|ABcdcBAz|AcecdBGB|Acegaged|cdefedB^G|A2 c2 A4', 'Am/G Am/C F/G Am Am/G Am/C F/E Am'],
    B: ['a2 ea ceag|f2 cf Acfe|d2 Ad FAde|edcB ^GBe2|a2 ea ceag|fgaf dfag|egec dB^GB|A2 c2 A4', 'Am F Dm E Am Dm C/E Am'],
    C: ['d2 ^fd Ad^fd|e2 ge ^cege|d2 ^fd Ad^fa|g2 ^fe d2 AB|d2 ^fd Ad^fd|e2 ge ^ceg^f|ed^cB A^ceg|^f2 d2 d4', 'D A D G/A D A A D'],
    D: ['a2 ^fa da^fa|b2 gb dbgb|a2 ^fa d^fa^f|g^fed ^c2 A2|a2 ^fa da^fa|b2 gb d\'bgb|ag^fe d^cB^c|d2 ^f2 d4', 'D G D A D G A D'] },
  cuis1: { n: 'La valse du radiateur', k: 1, bar: 6, q: 0.215, st: 'valse', ld: ['accord', 'violon'], form: 'AABB',
    A: ['B3 AG2|B2 d2 g2|f3 ed2|c4 A2|c3 BA2|c2 e2 a2|g3 fe2|d4 D2|B3 AG2|B2 d2 g2|f3 ed2|e4 c2|e2 d2 c2|B2 d2 G2|A3 BA2|G6', 'G G D Am Am Am C D G G D C C G D G'],
    B: ['g4 b2|a3 gf2|e2 g2 e2|d4 B2|c2 e2 g2|B2 d2 g2|A2 B2 c2|d6|g4 b2|a3 gf2|e2 g2 e2|d4 B2|c3 de2|d2 B2 G2|A2 F2 D2|G6', 'G D C G C G Am D G D C G C G D G'] },
  cuis2: { n: 'Deux chars dans la cour', k: 0, bar: 8, q: 0.34, st: 'ballade', ld: ['epiano', 'flute'], form: 'AABB',
    A: ['e4 d2 c2|G6 AB|c4 B2 A2|G8|A4 c2 e2|d4 B2 G2|c2 d2 e2 f2|d8', 'C Em F C Am G F G'], B: ['e3 fg4|a2 g2 e4|f3 ed2 c2|d6 ef|g3 fe2 c2|a4 g2 f2|e4 d2 B2|c8', 'C Am Dm G C F C/G C'] },
  cuis3: { n: 'Décembre, vert', k: 0, bar: 8, q: 0.37, st: 'verre', ld: ['cloche', 'cloche'], form: 'ABAB',
    A: ['z2 e2 a2 e2|z2 d2 g2 d2|z2 c2 e2 a2|b4 z4|z2 e2 a2 c\'2|z2 b2 g2 d2|e2 c2 A2 c2|e4 z4', 'Am G F Em Am G F Em'], B: ['a4 g2 e2|c4 d2 e2|f4 e2 c2|d8|a4 b2 c\'2|b4 g2 e2|d2 e2 c2 B2|A8', 'Am F Dm G F Em G Am'] },
  matin: { n: 'Sept heures du matin', k: 1, bar: 8, q: 0.235, st: 'pas', ld: ['piano', 'violon'], form: 'AABB',
    A: ['G2 B2 d2 B2|c2 e2 d4|B2 d2 g2 f2|e2 c2 A4|G2 B2 d2 B2|c2 e2 g2 e2|d2 B2 A2 F2|G4 z4', 'G C/G G Am G C G/D G'], B: ['e2 e2 g2 e2|d2 B2 d4|c2 c2 e2 c2|B2 G2 B4|e2 e2 g2 e2|d2 g2 b2 g2|a2 f2 e2 f2|g4 z4', 'C G Am G C G D G'] },
  sloche: { n: 'La gigue de la sloche', k: 1, bar: 6, q: 0.17, st: 'gigue', ld: ['violon', 'accord'], form: 'AABBAABB',
    A: ['GBd gdB|cec BGD|EGB dBG|AcA FED|GBd gdB|cea gec|dcB AGF|G3 G3', 'G C/G Em/G D G Am/C D G'], B: ['gfg bgd|egc\' bge|faf dfa|gfg b3|gfg bgd|egc\' age|dfa c\'af|g3 g3', 'G C/Em D G G C/Am D G'] },
  ete: { n: 'La pelouse à madame Tremblay', k: 2, bar: 8, q: 0.225, st: 'yeye', ld: ['orgue', 'guitare'], form: 'AABBA',
    A: ['f3 f3 e2|d3 d3 A2|B3 d3 B2|A8|f3 f3 g2|a3 f3 d2|e3 f3 e2|e8', 'D Bm G A D D Em A'], B: ['b3 a3 g2|a3 f3 d2|g3 f3 e2|f6 a2|b3 a3 g2|a3 f3 d2|e2 f2 g2 c2|d8', 'G D Em D G D A D'] },
  bureau: { n: 'Le calorifère du bureau', k: 1, bar: 8, q: 0.285, st: 'funk', ld: ['orgue', 'cuivre'], form: 'AABB',
    A: ['e2 ze g2 e2|d2 zB d4|e2 ze a2 g2|b4 z4|e2 ze g2 e2|d2 zB A2 G2|A2 B2 d2 B2|e4 z4', 'Em D Am Em Em G D Em'], B: ['g4 f2 e2|f4 d2 B2|c2 e2 g2 e2|f2 ^d2 B4|g4 a2 b2|a2 f2 d4|e2 g2 f2 ^d2|e8', 'Em Bm C B Em D B Em'] },
  desk: { n: 'Cent quatre-vingts rues', k: 0, bar: 8, q: 0.215, st: 'tendu', ld: ['epiano', 'violon'], form: 'AABBA',
    A: ['A2 e2 A2 f2|A2 e2 ^G2 d2|A2 c2 e2 a2|^g4 e4|A2 e2 A2 f2|A2 e2 ^G2 B2|c2 B2 A2 ^G2|A8', 'Am E Am E Am E E Am'], B: ['d4 f2 a2|g2 e2 c4|B2 d2 f2 d2|e8|d4 f2 a2|c\'2 b2 a2 e2|f2 e2 d2 ^G2|A8', 'Dm C Dm E Dm Am E Am'] },
  parade: { n: 'Une Sicard, 1925', k: 1, bar: 8, q: 0.255, st: 'marche', ld: ['cuivre', 'accord'], form: 'AABBA',
    A: ['d3 dg4|b3 ag4|e3 ea4|f3 ed4|d3 dg4|b3 ag2 e2|d2 b2 a2 f2|g4 z4', 'G G Am D G C D G'], B: ['c\'4 b2 a2|b4 g4|a4 g2 f2|g4 d4|c\'4 b2 a2|b4 d\'4|c\'2 b2 a2 f2|g8', 'Am G D G Am G D G'] },
  hivers: { n: 'Les hivers qui passent', k: 0, bar: 8, q: 0.2, st: 'horloge', ld: ['cloche', 'piano'], form: 'AABBAB',
    A: ['c2 g2 e2 g2|c2 a2 f2 a2|B2 g2 d2 g2|c2 g2 e2 g2|A2 e2 c2 e2|A2 f2 d2 f2|G2 d2 B2 f2|e4 c4', 'C F G C Am Dm G C'], B: ['g4 e4|a4 f4|g4 d4|e8|c\'4 a4|f4 a4|g4 b4|c\'8', 'C F G C Am Dm G C'] },
  cles: { n: 'Les clés', k: 2, bar: 6, q: 0.36, st: 'air', ld: ['violon', 'violon'], form: 'ABAB', A: ['d3 ef2|a4 f2|g3 fe2|f4 d2|B3 cd2|A4 F2|G2 A2 B2|A6', 'D D Em D G D G A'], B: ['d3 ef2|a4 b2|a3 fd2|e4 c2|B2 d2 g2|f2 e2 d2|e3 dc2|d6', 'D D D A G D A D'] },
  nuit: { n: '2 h 44', k: 3, bar: 8, q: 0.5, st: 'nuit', ld: ['cloche', 'flute'], form: 'AB', A: ['a8|z4 e\'4|c\'8|z4 b4|a8|z4 f4|e8|z8', 'A A F#m F#m D D E E'], B: ['c\'4 b2 a2|e8|f4 a4|b8|c\'4 e\'4|d\'2 c\'2 b2 a2|b4 e4|a8', 'A F#m D E A D E A'] },
  noel: { n: 'La veillée du 24', k: 2, bar: 8, q: 0.16, st: 'reel', ld: ['accord', 'violon'], form: 'AABB', A: ['f2 ag f2 d2|e2 gf e2 c2|d2 fe dcBA|B2 G2 A4|f2 ag f2 d2|e2 gf e2 c2|dfed cABc|d2 d2 d4', 'D A D G/A D A D/A D'], B: ['A2 dA fAdA|B2 dB gBdB|c2 ec aece|f2 af d4|A2 dA fAdA|B2 dB gfed|cBAc egfe|d2 d2 d4', 'D G A D D G A D'] },
  fin: { n: 'Soixante-quinze hivers', k: 0, bar: 8, q: 0.31, st: 'air', ld: ['accord', 'violon'], form: 'CDCD', of: 'reel' },
};
const ALBUM = ['reel', 'cuis1', 'matin', 'noel', 'sloche', 'ete', 'cuis2', 'bureau', 'desk', 'parade', 'nuit', 'hivers', 'cuis3', 'cles', 'fin'];
const Mus = {
  cache: {}, bus: null, id: null, t0: 0, i: 0, loop: 0,
  parse(s, k) {   // ABC-style notes → [start, length, midi] in eighths
    const out = [], sh = 'FCGDAEB'.slice(0, k); let t = 0; for (const m of s.matchAll(/(\^?)([A-Ga-gz])('?)(\d*)/g)) { const [, ac, L1, up, n] = m, d = +(n || 1); if (L1 !== 'z') { const U = L1.toUpperCase(); out.push([t, d, { C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 71 }[U] + (L1 !== U ? 12 : 0) + (up ? 12 : 0) + (ac || sh.includes(U) ? 1 : 0)]); } t += d; } out.len = t; return out;
  },
  chord(s) { const m = /^([A-G])(#?)(m?)$/.exec(s), r = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0); return { r, T: [0, m[3] ? 3 : 4, 7] }; },
  comp(id) {   // the whole tune as [seconds, length, instrument, midi, volume]
    if (this.cache[id]) return this.cache[id]; const S = SONGS[id], P = S.of ? SONGS[S.of] : S, E = [], q = S.q, N = S.bar; let T1 = 0; const seen = {};
    for (const f of S.form) {
      const [ab, ch] = P[f], pass = seen[f] = (seen[f] || 0) + 1, L1 = this.parse(ab.replace(/\|/g, ' '), P.k), ld = S.ld[(pass - 1) % 2], ld2 = pass % 2 === 0 && S.st !== 'nuit' && S.st !== 'verre' ? S.ld[0] : null, bars = ch.split(' ');
      for (const [t, d, m] of L1) { const acc = t % (N === 6 ? 3 : 4) === 0 ? 1 : 0.8, sw = t % 2 === 1 && (S.st === 'reel' || S.st === 'gigue') ? q * 0.07 : 0; E.push([T1 + t * q + sw, d * q * (S.st === 'reel' || S.st === 'gigue' ? 0.92 : 0.97), ld, m, 0.26 * acc]); if (ld2 && ld2 !== ld && d >= 2) E.push([T1 + t * q, d * q * 0.9, ld2, m - 12, 0.1]); }
      bars.forEach((b, i) => { const C = b.split('/').map((s) => this.chord(s)), at = (x) => C[C.length > 1 && x >= N / 2 ? 1 : 0]; for (let x = 0; x < N; x++) this.acc(E, S.st, x, N, at(x), T1 + (i * N + x) * q, q, i, pass); });
      T1 += bars.length * N * q;
    }
    E.sort((a, b) => a[0] - b[0]); E.len = T1; return this.cache[id] = E;
  },
  acc(E, st, x, N, C, t, q, i, pass) {
    const B = C.r + (C.r > 7 ? 24 : 36), F = B + (C.r > 4 && C.r <= 7 ? -5 : 7), M = C.T.map((v) => { let m = 48 + C.r + v; while (m > 64) m -= 12; while (m < 53) m += 12; return m; }).sort((a, b) => a - b), p = (inst, m, v, d) => E.push([t, d * q, inst, m, v]), ch = (inst, v, d) => M.forEach((m, j) => p(inst, m, v * (j ? 1 : 0.85), d)), hit = (k, v) => E.push([t, 0.1, k, 0, v]);
    if (st === 'reel') { if (x === 0) p('basse', B, 0.3, 3); if (x === 4) p('basse', F, 0.26, 3); if (x % 4 === 2) ch('piano', 0.05, 1.2); if ([0, 2, 3].includes(x % 4)) hit('pied', x % 4 === 0 ? 0.3 : 0.16); if (pass % 2 === 0 && x % 2) hit('cuill', 0.07); }
    else if (st === 'gigue') { if (x % 3 === 0) p('basse', x ? F : B, 0.28, 2); if (x % 3 === 2) ch('piano', 0.05, 0.9); if (x % 3 !== 1) hit('pied', x % 3 === 0 ? 0.3 : 0.15); if (pass % 2 === 0 && x % 3 === 1) hit('cuill', 0.07); }
    else if (st === 'valse') { if (x === 0) p('basse', i % 2 ? F : B, 0.3, 3); if (x === 2 || x === 4) ch('guitare', 0.06, 1.8); if (x === 2 || x === 4) hit('balai', 0.03); }
    else if (st === 'air') { const A = [B + 12, M[0], M[1], M[2], M[1], M[0], M[1], M[2]]; p('guitare', A[x % A.length], x ? 0.07 : 0.11, 3); if (x === 0) { p('basse', B, 0.2, N); ch('nappe', 0.018, N); } }
    else if (st === 'ballade') { if (x === 0 || x === 3) p('basse', B, 0.26, x ? 1 : 3); if (x === 4) p('basse', F, 0.24, 3); if (x === 0 || x === 4) ch('epiano', 0.05, 3.6); if (x === 0) { ch('nappe', 0.02, 8); hit('kick', 0.3); } if (x === 5) hit('kick', 0.16); if (x % 4 === 2) hit('caisse', 0.09); hit('balai', x % 2 ? 0.02 : 0.035); }
    else if (st === 'verre') { if (x === 0) { p('basse', B, 0.2, 8); ch('nappe', 0.024, 8.4); } if (x === 4) hit('kick', 0.1); if (x % 4 === 3) p('cloche', M[(i + x) % 3] + 24, 0.022, 3); }
    else if (st === 'pas') { if (x === 0) p('basse', B, 0.28, 2); if (x === 4) p('basse', F, 0.25, 2); if (x % 4 === 2) ch('guitare', 0.055, 1); if (x % 2 === 0) hit('cuill', x % 4 ? 0.09 : 0.05); if (x === 7) hit('cuill', 0.05); if (x % 4 === 0) hit('pied', 0.16); }
    else if (st === 'yeye') { if ([0, 3, 4, 7].includes(x)) p('basse', x === 4 ? F : x === 7 ? B + 12 : B, 0.27, 1); if ([0, 3, 6].includes(x)) ch('guitare', 0.06, 0.9); hit('balai', x % 2 ? 0.05 : 0.025); if (x % 4 === 0) hit('kick', 0.24); if (x % 4 === 2) hit('caisse', 0.08); if ((i % 2 ? [2, 4] : [0, 3, 6]).includes(x)) hit('bois', 0.07); }
    else if (st === 'funk') { const R = { 0: B, 1: 0, 3: B + 12, 4: B, 6: F, 7: B + 10 }; if (R[x]) p('basse', R[x], 0.27, 0.8); if (x === 2 || x === 5) ch('orgue', 0.035, 0.6); if (x === 0 || x === 3 || x === 4) hit('kick', x ? 0.17 : 0.3); if (x % 4 === 2) hit('caisse', 0.12); hit('balai', x % 2 ? 0.05 : 0.03); }
    else if (st === 'tendu') { p('basse', x === 6 ? F : B, x % 4 === 0 ? 0.24 : 0.13, 0.8); if (x === 0) ch('nappe', 0.026, 8); if (x % 2 === 0) hit('bois', x ? 0.03 : 0.06); if (x === 0) hit('kick', 0.26); if (x === 6 && i % 2) hit('kick', 0.2); }
    else if (st === 'marche') { if (x === 0) p('basse', B, 0.32, 1.6); if (x === 4) p('basse', F, 0.3, 1.6); if (x % 4 === 2) ch('cuivre', 0.03, 1); if (x % 4 === 0) hit('kick', 0.32); if ([2, 3, 6, 7].includes(x)) hit('caisse', x % 4 === 2 ? 0.12 : 0.06); if (x === 7 && i % 4 === 3) hit('caisse', 0.12); }
    else if (st === 'horloge') { if (x === 0) p('basse', B, 0.25, 3); if (x === 4) p('basse', F, 0.2, 3); if (x % 2 === 0) hit('bois', x % 4 ? 0.035 : 0.075); if (x === 0 && pass > 1) ch('nappe', 0.02, 8); }
    else if (st === 'nuit') { if (x === 0) { p('basse', B, 0.16, 8.5); ch('nappe', 0.034, 9); M.forEach((m) => p('nappe', m + 12, 0.012, 9)); } if (x % 3 === 1) p('cloche', M[(i * 2 + x) % 3] + 24, 0.02, 4); }
  },
  rig(ac, out) {   // a small room: dry, plus a second of wood and plaster
    const g = ac.createGain(), w = ac.createGain(), cv = ac.createConvolver(), n = ac.sampleRate * 1.3 | 0, b = ac.createBuffer(2, n, ac.sampleRate); let s = 9; const R = () => (s = (s * 16807) % 2147483647) / 1073741823.5 - 1; for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { lp += (R() - lp) * 0.42; d[i] = lp * Math.pow(1 - i / n, 3.2) * 0.55; } }
    const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = R(); cv.normalize = true; cv.buffer = b; w.gain.value = 0.32; g.connect(out); g.connect(cv); cv.connect(w); w.connect(out); return { ac, g, nb };
  },
  note(R, [, d, inst, m, v], t) {
    const { ac, nb } = R, f = 440 * Math.pow(2, (m - 69) / 12), G1 = ac.createGain(), end = (x) => { G1.connect(R.g); return x; }, osc = (ty, fr, g, det = 0) => { const o = ac.createOscillator(), a = ac.createGain(); o.type = ty; o.frequency.value = fr; o.detune.value = det; a.gain.value = g; o.connect(a); o.start(t); return [o, a]; }, env = (at, sus, rel) => { const p = G1.gain; p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(v, t + at); p.setTargetAtTime(v * sus, t + at, 0.12); p.setTargetAtTime(0.0001, t + Math.max(at, d - rel * 0.4), rel / 3); return t + d + rel * 1.3; }, dec = (T1) => { const p = G1.gain; p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(v, t + 0.004); p.exponentialRampToValueAtTime(0.0002, t + T1); return t + T1 + 0.02; }, go = (L1, T1, fl) => { for (const [o, a] of L1) { if (fl) a.connect(fl); else a.connect(G1); o.stop(T1); } if (fl) fl.connect(G1); end(); }, lp = (fr, Q = 0.7, ty = 'lowpass') => { const x = ac.createBiquadFilter(); x.type = ty; x.frequency.value = fr; x.Q.value = Q; return x; }, noise = (ty, fr, Q, T1) => { const n = ac.createBufferSource(), x = lp(fr, Q, ty); n.buffer = nb; n.connect(x); x.connect(G1); dec(T1); n.start(t, (t * 7.13) % 0.7); n.stop(t + T1 + 0.02); end(); };
    switch (inst) {
      case 'violon': { v *= 1.15; const T1 = env(0.028, 0.82, 0.09), L1 = [osc('sawtooth', f, 0.5), osc('sawtooth', f, 0.34, 6)], x = lp(Math.min(5200, 1500 + f * 2.2), 0.8); if (d > 0.26) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = 5.6; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(14, t + 0.3); o.connect(a); for (const q of L1) a.connect(q[0].detune); o.start(t); o.stop(T1); } go(L1, T1, x); break; }
      case 'accord': go([osc('square', f, 0.24, -7), osc('square', f, 0.24, 8), osc('sawtooth', f * 2, 0.07, 3)], env(0.03, 0.9, 0.07), lp(2300)); break;
      case 'flute': go([osc('sine', f, 0.8), osc('triangle', f * 2, 0.1)], env(0.06, 0.85, 0.12)); break;
      case 'orgue': go([osc('sine', f, 0.5), osc('sine', f * 2, 0.32), osc('sine', f * 3, 0.16), osc('sine', f / 2, 0.24)], env(0.012, 0.92, 0.05)); break;
      case 'cuivre': { const x = lp(500, 1.6), T1 = env(0.035, 0.85, 0.1); x.frequency.setValueAtTime(420, t); x.frequency.linearRampToValueAtTime(Math.min(4200, 900 + f * 3), t + 0.07); x.frequency.setTargetAtTime(700 + f * 1.5, t + 0.09, 0.15); go([osc('sawtooth', f, 0.45, -4), osc('sawtooth', f, 0.4, 5)], T1, x); break; }
      case 'nappe': go([osc('sawtooth', f, 0.5, -9), osc('sawtooth', f, 0.5, 10)], env(Math.min(0.5, d * 0.3), 1, 0.6), lp(850)); break;
      case 'piano': go([osc('triangle', f, 0.75), osc('sine', f * 2, 0.22, 2), osc('sine', f * 3, 0.09)], dec(Math.min(2.2, 0.5 + d * 1.6))); break;
      case 'epiano': go([osc('sine', f, 0.8), osc('sine', f * 2, 0.12, 4), osc('sine', f * 7, 0.035)], dec(Math.min(2.6, 0.7 + d * 1.5))); break;
      case 'guitare': { const x = lp(3200, 0.8); x.frequency.setValueAtTime(3400, t); x.frequency.exponentialRampToValueAtTime(500, t + 0.35); go([osc('sawtooth', f, 0.36), osc('triangle', f, 0.6, 3)], dec(Math.min(1.8, 0.35 + d * 1.2)), x); break; }
      case 'cloche': go([osc('sine', f, 0.7), osc('sine', f * 2.76, 0.14), osc('sine', f * 5.4, 0.05)], dec(2.4)); break;
      case 'basse': go([osc('sine', f, 0.34), osc('triangle', f, 0.22), osc('sine', f * 2, 0.16), osc('triangle', f * 3, 0.05)], env(0.012, 0.7, 0.08)); break;
      case 'kick': { const L1 = [osc('sine', 120, 0.6)]; L1[0][0].frequency.setValueAtTime(125, t); L1[0][0].frequency.exponentialRampToValueAtTime(42, t + 0.12); go(L1, dec(0.22)); break; }
      case 'pied': { const L1 = [osc('sine', 150, 0.42)]; L1[0][0].frequency.setValueAtTime(190, t); L1[0][0].frequency.exponentialRampToValueAtTime(70, t + 0.05); const n = ac.createBufferSource(), x = lp(1100, 0.9, 'bandpass'), a = ac.createGain(); a.gain.value = 0.7; n.buffer = nb; n.connect(x); x.connect(a); a.connect(G1); n.start(t, 0.1); n.stop(t + 0.06); go(L1, dec(0.09)); break; }
      case 'caisse': noise('bandpass', 1900, 0.5, 0.13); break; case 'balai': noise('highpass', 5200, 0.6, 0.06); break; case 'cuill': noise('bandpass', 3600, 5, 0.05); break; case 'bois': go([osc('triangle', 920, 0.8), osc('sine', 1480, 0.3)], dec(0.05)); break;
    }
  },
  want() {   // which tune goes with what's on the screen
    const s = G.state, c = cr(); if (s === 'play') return auroraNight() && G.min > 285 && !G.pause ? 'nuit' : null; if (s === 'parade') return 'parade'; if (!Audio.musicOn) return null;
    if (s === 'hub') return H.open === 'bureau' || H.open === 'visite' ? 'bureau' : c && c.plan && c.plan[c.k] && c.plan[c.k].noel ? 'noel' : { 1965: 'cuis1', 1990: 'cuis2', 2031: 'cuis3' }[eraOf(c.y)]; return { report: 'matin', dawn: 'matin', corep: 'bureau', winter: 'sloche', ete: 'ete', tonte: 'ete', desk: 'desk', heir: 'cles', temps: 'hivers', fin: 'fin' }[s] || 'reel';
  },
  tick() {
    const ac = Audio.ac; if (!ac) return; const w = Save.d.nomus ? null : this.want(), now = ac.currentTime;
    if (w !== this.id) { if (this.bus) { const b = this.bus; b.g.gain.setTargetAtTime(0.0001, now, 0.22); setTimeout(() => { try { b.g.disconnect(); } catch (e) { /* gone */ } }, 1600); this.bus = null; } this.id = w; if (w) { this.bus = this.rig(ac, Audio.music); this.t0 = now + 0.12; this.i = 0; } }
    if (!w) return; const E = this.comp(w); if (now - this.t0 > E.len + 2) { this.t0 = now + 0.1; this.i = 0; }   // the tab slept: start over
    for (let z = 0; z < 80; z++) { if (this.i >= E.length) { this.t0 += E.len; this.i = 0; } const t = this.t0 + E[this.i][0]; if (t > now + 0.18) break; if (t > now - 0.05) this.note(this.bus, E[this.i], Math.max(t, now + 0.002)); this.i++; }
  },
  async album(id, sr = 44100) {   // the same notes, offline; the export tool calls this
    const E = this.comp(id), L1 = E.len * (E.len < 45 ? 2 : 1) + 3, ac = new OfflineAudioContext(2, Math.ceil(L1 * sr), sr), g = ac.createGain(), x = ac.createBiquadFilter(), cp = ac.createDynamicsCompressor(); x.type = 'lowpass'; x.frequency.value = 6500; cp.threshold.value = -16; cp.ratio.value = 3; g.gain.value = 1; g.connect(x); x.connect(cp); cp.connect(ac.destination); const R = this.rig(ac, g), A = []; for (let r = 0; r * E.len < L1 - 4; r++) for (const e of E) A.push([e, 0.05 + r * E.len + e[0]]); let i = 0; const put = (t) => { while (i < A.length && A[i][1] < t) { this.note(R, A[i][0], A[i][1]); i++; } }; put(1.2); for (let t = 1; t < L1 - 0.1; t++) ac.suspend(t).then(() => { put(t + 1.2); ac.resume(); }); return ac.startRendering();
  },
};
