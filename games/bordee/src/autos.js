// ── LES CHARS ──────────────────────────────────────────────────────────
// Every parked or passing car, drawn from above with round bodies, shaded paint, glass that reflects and the chrome or the
// plastic of its decade. Nose to the right; carSprite turns it for the cars that park across.
const CSPEC = {   // nf, nr: how long the nose and the tail round off; g: rear glass, roof start, roof end, windshield end (parts of the length)
  fin: { nf: 14, nr: 5, g: [0.24, 0.33, 0.56, 0.67], chrome: 1, fins: 1, hl: 'round' },
  boat: { nf: 8, nr: 6, g: [0.2, 0.3, 0.6, 0.7], chrome: 1, hl: 'rect' },
  box: { nf: 4, nr: 4, g: [0.15, 0.23, 0.58, 0.66], black: 1, hl: 'rect' },
  soap: { nf: 16, nr: 10, g: [0.15, 0.26, 0.56, 0.69], hl: 'oval' },
  van: { nf: 10, nr: 4, g: [0.04, 0.1, 0.7, 0.81], hl: 'rect', rails: 1 },
  suv: { nf: 8, nr: 5, g: [0.05, 0.12, 0.6, 0.72], hl: 'rect', rails: 1 },
  ev: { nf: 18, nr: 12, g: [0.11, 0.23, 0.6, 0.75], hl: 'led', glass: 1, bar: 1 } };
function carKind(r) { const a = ageNow(); if (!a) return 'fin'; const u = mulberry((r.seed || r.w * 7 + r.col[0] * 13) >>> 0)(); return a === 1 ? (u < 0.65 ? 'boat' : 'box') : a === 2 ? (u < 0.5 ? 'box' : u < 0.7 ? 'van' : u < 0.8 ? 'boat' : 'soap') : a === 3 ? (u < 0.62 ? 'soap' : u < 0.84 ? 'van' : 'suv') : a === 4 ? (u < 0.5 ? 'soap' : u < 0.62 ? 'van' : 'suv') : (u < 0.55 ? 'suv' : u < 0.8 ? 'ev' : 'soap'); }
function carNew(r) {
  const kind = carKind(r), S = CSPEC[kind], L = r.vertical ? r.h : r.w, W = r.vertical ? r.w : r.h, [c, x] = mk(L, W), m = W / 2, col = r.col, led = ageNow() === 5, rr2 = mulberry(((r.seed || 7) * 3 + 11) >>> 0);
  const C = (q, k = 1, add = 0) => `rgb(${q.map((v) => clamp(v * k + add, 0, 255) | 0).join(',')})`, rr = (a, b, w, h, rad) => { x.beginPath(); x.roundRect(a, b, w, h, rad); };
  x.fillStyle = '#101014'; for (const wx of [Math.round(L * 0.16), Math.round(L * 0.74)]) { x.fillRect(wx, 0, 11, 2); x.fillRect(wx, W - 2, 11, 2); }   // the tires, under the body
  const g = x.createLinearGradient(0, 1, 0, W - 1); g.addColorStop(0, C(col, 0.5)); g.addColorStop(0.14, C(col, 1.05)); g.addColorStop(0.3, C(col, 1.3, 18)); g.addColorStop(0.5, C(col, 1.02)); g.addColorStop(0.8, C(col, 0.82)); g.addColorStop(1, C(col, 0.42));
  const nf = S.nf, nr = S.nr; x.beginPath(); x.moveTo(nr, 1.5); x.lineTo(L - nf, 1.5); x.quadraticCurveTo(L - 1, 1.8, L - 1, m); x.quadraticCurveTo(L - 1, W - 1.8, L - nf, W - 1.5); x.lineTo(nr, W - 1.5); x.quadraticCurveTo(1, W - 1.8, 1, m); x.quadraticCurveTo(1, 1.8, nr, 1.5); x.closePath(); x.fillStyle = g; x.fill(); x.strokeStyle = 'rgba(8,8,16,.85)'; x.lineWidth = 1; x.stroke();
  if (S.fins) { x.fillStyle = C(col, 1.15, 10); x.beginPath(); x.moveTo(1, 2); x.lineTo(16, 2.5); x.lineTo(16, 5); x.lineTo(1, 4); x.fill(); x.beginPath(); x.moveTo(1, W - 2); x.lineTo(16, W - 2.5); x.lineTo(16, W - 5); x.lineTo(1, W - 4); x.fill(); }
  // tail lights: two small ones, wide ones on the boxes, one bar across on the electrics
  x.fillStyle = '#e02a26'; if (S.bar) x.fillRect(1, 4, 1.5, W - 8); else if (S.black || kind === 'van' || kind === 'suv') { x.fillRect(1, 3, 2, 6); x.fillRect(1, W - 9, 2, 6); } else { x.fillRect(1, 2.5, 3, 3); x.fillRect(1, W - 5.5, 3, 3); } x.fillStyle = '#ff8a7a'; x.fillRect(1, 3, 1, 1); x.fillRect(1, W - 5, 1, 1);
  // bumpers: chrome until the eighties, then black plastic, then the body's own colour
  if (S.chrome) { const ch = x.createLinearGradient(0, 0, 0, W); ch.addColorStop(0, '#8e96a4'); ch.addColorStop(0.3, '#f4f6fa'); ch.addColorStop(0.6, '#c2c8d2'); ch.addColorStop(1, '#6e7684'); x.fillStyle = ch; rr(0, 5, 2, W - 10, 1); x.fill(); rr(L - 3, 5, 3, W - 10, 1.5); x.fill(); x.fillStyle = 'rgba(240,244,250,.8)'; x.fillRect(8, 4, L - 24, 0.8); x.fillStyle = 'rgba(20,20,30,.5)'; x.fillRect(8, W - 4.6, L - 24, 0.8); }
  else if (S.black) { x.fillStyle = '#26282e'; rr(0, 3, 2.5, W - 6, 1); x.fill(); rr(L - 3, 3, 3, W - 6, 1); x.fill(); x.fillStyle = 'rgba(20,20,26,.7)'; x.fillRect(3, 4.5, L - 7, 1); x.fillRect(3, W - 5.5, L - 7, 1); }
  // the grille and the headlights of the decade
  if (kind !== 'ev') { x.fillStyle = '#2a2e38'; x.fillRect(L - 5, 8, 2, W - 16); x.fillStyle = S.chrome ? '#aab0bc' : '#50545e'; for (let i = 9; i < W - 9; i += 2) x.fillRect(L - 5, i, 2, 1); }
  const hc = led ? '#e6f0ff' : '#fff8d8'; for (const yy of [4, W - 8]) { if (S.hl === 'round') { x.fillStyle = hc; x.beginPath(); x.arc(L - 5.5, yy + 2, 2.3, 0, TAU); x.fill(); x.strokeStyle = '#d8dce4'; x.lineWidth = 0.8; x.stroke(); } else if (S.hl === 'rect') { x.fillStyle = hc; x.fillRect(L - 5, yy, 3, 4); x.fillStyle = 'rgba(8,8,16,.6)'; x.fillRect(L - 5, yy + 4, 3, 0.6); } else if (S.hl === 'oval') { x.fillStyle = hc; x.beginPath(); x.ellipse(L - 6.5, yy + 2, 3, 1.8, yy < m ? 0.5 : -0.5, 0, TAU); x.fill(); } else { x.fillStyle = hc; x.fillRect(L - 9, yy + (yy < m ? 0 : 3), 6, 1.2); } }
  // hood and trunk: a crease on each side, a shine across
  x.strokeStyle = C(col, 0.6); x.lineWidth = 0.8; x.beginPath(); x.moveTo(L * S.g[3], 4); x.lineTo(L - nf * 0.6, 5.5); x.moveTo(L * S.g[3], W - 4); x.lineTo(L - nf * 0.6, W - 5.5); if (S.g[0] > 0.12) { x.moveTo(6, 6); x.lineTo(L * (S.g[0] - 0.02), 5); x.moveTo(6, W - 6); x.lineTo(L * (S.g[0] - 0.02), W - 5); } x.stroke();
  const hw = L - nf * 0.5 - L * S.g[3]; if (hw > 8) { const sh = x.createLinearGradient(L * S.g[3], 0, L * S.g[3] + hw, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,.28)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = sh; x.fillRect(L * S.g[3], 7, hw, 3); }
  // the glass all round, then the roof on top of it
  const a0 = L * S.g[0], a1 = L * S.g[1], b0 = L * S.g[2], b1 = L * S.g[3], gl = x.createLinearGradient(0, 3, 0, W - 3); gl.addColorStop(0, '#5f86b4'); gl.addColorStop(0.35, '#22344e'); gl.addColorStop(1, '#0e1826');
  x.fillStyle = gl; x.beginPath(); x.moveTo(a0, 5.5); x.lineTo(b1, 4.5); x.quadraticCurveTo(b1 + 3, m, b1, W - 4.5); x.lineTo(a0, W - 5.5); x.quadraticCurveTo(a0 - 2.5, m, a0, 5.5); x.fill(); x.strokeStyle = 'rgba(8,8,16,.7)'; x.lineWidth = 0.7; x.stroke();
  x.fillStyle = 'rgba(210,230,255,.55)'; x.beginPath(); x.moveTo(b0 + 3, 6); x.lineTo(b1 - 1, 5.5); x.lineTo(b1 - 3, 9); x.lineTo(b0 + 2, 8.5); x.fill(); x.fillStyle = 'rgba(210,230,255,.3)'; x.fillRect(a0 + 1, 6.5, Math.min(4, a1 - a0 - 1), 3);
  const roof = kind === 'fin' ? (r.roof || col) : kind === 'boat' && rr2() < 0.55 ? [50, 44, 40] : S.glass ? [26, 32, 44] : col.map((v) => Math.min(255, v * 1.06 + 4)), rg = x.createLinearGradient(0, 5, 0, W - 5); rg.addColorStop(0, C(roof, 0.8)); rg.addColorStop(0.28, C(roof, 1.16, 14)); rg.addColorStop(0.6, C(roof, 0.98)); rg.addColorStop(1, C(roof, 0.62));
  x.fillStyle = rg; rr(a1, 5.5, b0 - a1, W - 11, kind === 'box' || kind === 'van' ? 1.5 : 3.5); x.fill(); x.strokeStyle = 'rgba(8,8,16,.55)'; x.stroke(); x.fillStyle = 'rgba(255,255,255,.32)'; rr(a1 + 3, 7, Math.max(2, b0 - a1 - 8), 2, 1); x.fill();
  if (S.glass) { x.fillStyle = 'rgba(120,160,210,.35)'; rr(a1 + 4, 8, b0 - a1 - 8, W - 16, 2); x.fill(); } if (S.rails) { x.fillStyle = '#b4bac4'; x.fillRect(a1 + 3, 6.2, b0 - a1 - 6, 0.9); x.fillRect(a1 + 3, W - 7.1, b0 - a1 - 6, 0.9); for (const q of [0.3, 0.7]) { x.fillStyle = '#3a3e48'; x.fillRect(a1 + (b0 - a1) * q, 6, 1, W - 12); } }
  // pillars, wipers, mirrors, handles
  x.fillStyle = C(roof, 0.7); x.fillRect(b0 + 3, 4.8, 1, 2); x.fillRect(b0 + 3, W - 6.8, 1, 2); x.strokeStyle = '#0c0c12'; x.lineWidth = 0.6; x.beginPath(); x.moveTo(b1 - 1, m - 5); x.lineTo(b0 + 4, m - 1); x.moveTo(b1 - 1, m + 2); x.lineTo(b0 + 4, m + 6); x.stroke();
  x.fillStyle = S.chrome ? '#d8dce4' : C(col, 0.7); x.fillRect(b0 + 5, 0.6, 2.5, 1.6); x.fillRect(b0 + 5, W - 2.2, 2.5, 1.6); x.fillStyle = S.chrome ? '#d8dce4' : 'rgba(10,10,16,.6)'; x.fillRect(L * 0.44, 3, 2, 0.8); x.fillRect(L * 0.44, W - 3.8, 2, 0.8);
  if (!r.vertical) { if (r.dir < 0) { const [c2, x2] = mk(L, W); x2.translate(L, 0); x2.scale(-1, 1); x2.drawImage(c, 0, 0); return c2; } return c; }
  const [c3, x3] = mk(r.w, r.h); x3.translate(r.w / 2, r.h / 2); x3.rotate(r.dir > 0 ? -Math.PI / 2 : Math.PI / 2); x3.drawImage(c, -L / 2, -W / 2); return c3;
}
