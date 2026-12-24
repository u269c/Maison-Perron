// ── LUX ────────────────────────────────────────────────────────────────
// take a lamp's light out of the light canvas (it is out, it blinks, the pole is down): its own pool, shadows included
function lampCut(l, p, x, y) { if (LUX.on) return; const A = LAMPS[ageNow()]; l.globalCompositeOperation = 'difference'; lampG(l, x, y, 150, A[0], A[1]); l.globalCompositeOperation = 'lighter'; }
// the new light: every lamp that is on adds its own pool, already cut by the shadows of what stands in it
function luxLamps(l, cam) { if (!LUX.on) return; if (!Bake.lux) luxBake(); for (const p of World.poles) { if (p.down || !p.pool) continue; const L1 = poleLamp(p), x = L1.x - cam; if (x < -160 || x > VW + 160 || lampOff(p)) continue; if (p.flick && (Math.sin(G.t * 23 + p.x) > 0.2 || Math.random() < 0.15)) continue; l.drawImage(p.pool, Math.round(x - 150), Math.round(L1.y - 150)); } }
// The second light: a darker night with pools of light, shadows cast by every lamp, wet asphalt that mirrors the lights, halos,
// sparkle and glow. Nearly all of it is painted once when the street is baked; a frame only adds a handful of drawImage.
const LUX = { f: null, get on() { return this.f != null ? this.f : !(Save.d && Save.d.nolux); }, set on(v) { this.f = v; } };   // on unless the title menu says « LUMIÈRE : CLASSIQUE »
let RC = null, rcx = null, VIG = null, HALO = {}, DISC = null;
function luxBake() {
  const X = Bake.lux = {}, l = Bake.light.getContext('2d'), quad = (c, P) => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); c.fill(); };
  // warm pools under the windows that are lit, wider ones in front of the stores
  for (const w of Bake.wins || []) if (w.lit && w.y > Y.face - 46) lamp(l, w.x + 6, Y.face + yo(clamp(w.x, 0, WW - 1)) + 12, 54, [1, 0.76, 0.46], 0.34);
  for (const s of Bake.shops || []) for (const k of [0.3, 0.7]) lamp(l, s.x + s.w * k, Y.face + yo(clamp(s.x | 0, 0, WW - 1)) + 20, 84, [1, 0.8, 0.5], 0.36);
  // what stands in a lamp's pool throws a shadow away from it
  // Each lamp gets a mask of the shadows it throws (white = lit). Its pool of light times that mask is kept on the pole and added
  // live while the lamp is on: a lamp that goes out, blinks or is knocked down takes its light and its shadows with it
  const A0 = LAMPS[ageNow()];
  for (const p of World.poles) { const L1 = poleLamp(p), [m, mx] = mk(300, 300), ox = L1.x - 150, oy = L1.y - 150; mx.fillStyle = '#fff'; mx.fillRect(0, 0, 300, 300); mx.filter = 'blur(3px)'; mx.fillStyle = 'rgb(92,100,126)'; mx.strokeStyle = 'rgb(92,100,126)'; mx.translate(-ox, -oy);
    for (const c of World.cars) { if (Math.abs(c.x + c.w / 2 - L1.x) > 210 || Math.abs(c.y + c.h / 2 - L1.y) > 170) continue; const P = [[c.x, c.y], [c.x + c.w, c.y], [c.x + c.w, c.y + c.h], [c.x, c.y + c.h]], F = P.map(([a, b]) => { const d = Math.hypot(a - L1.x, b - L1.y) || 1, e = clamp(d * 0.5, 12, 64); return [a + (a - L1.x) / d * e, b + (b - L1.y) / d * e]; }); quad(mx, F); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(mx, [P[i], P[j], F[j], F[i]]); } }
    const stick = (bx, by, w) => { const d = Math.hypot(bx - L1.x, by - L1.y); if (d < 10 || d > 190) return; const e = Math.min(d * 0.9, 120); mx.lineWidth = w; mx.beginPath(); mx.moveTo(bx, by); mx.lineTo(bx + (bx - L1.x) / d * e, by + (by - L1.y) / d * e); mx.stroke(); };
    for (const t of World.trees || []) stick(t.x, t.y + yo(clamp(t.x | 0, 0, WW - 1)), 5); for (const q of World.poles) if (q !== p) stick(q.x, q.y, 2); for (const h of World.hydrants || []) stick(h.x, h.y, 4);
    const [pc, px] = mk(300, 300); lampG(px, 150, 150, 150, A0[0], A0[1]); px.globalCompositeOperation = 'multiply'; px.drawImage(m, 0, 0); p.pool = pc; }
  l.filter = 'none'; l.globalCompositeOperation = 'lighter';
  // the glow of everything that shines
  { const [g, gx] = mk(WW, VH); gx.filter = 'blur(5px)'; gx.drawImage(Bake.emis, 0, 0); gx.filter = 'blur(18px)'; gx.globalAlpha = 0.9; gx.drawImage(Bake.emis, 0, 0); X.plain = (() => { const [c0, x0] = mk(WW, VH); x0.drawImage(Bake.emis, 0, 0); return c0; })(); const e = Bake.emis.getContext('2d'); e.globalCompositeOperation = 'destination-over'; e.globalAlpha = 0.6; e.drawImage(g, 0, 0); e.globalAlpha = 1; e.globalCompositeOperation = 'source-over'; }
  // the lights mirrored in wet asphalt: everything that shines, smeared down the street, kept to the ground
  { const A = LAMPS[ageNow()], [t, tx] = mk(WW, VH), [s, sx2] = mk(WW, 30), [r, rx] = mk(WW, VH); tx.drawImage(X.plain, 0, 0); X.plain = null; tx.fillStyle = rgb(A[2]); for (const p of World.poles) { const L1 = poleLamp(p); tx.beginPath(); tx.arc(L1.x, L1.y, 6, 0, TAU); tx.fill(); }
    sx2.imageSmoothingEnabled = true; sx2.drawImage(t, 0, 0, WW, VH, 0, 0, WW, 30); rx.imageSmoothingEnabled = true; rx.filter = 'blur(2px)'; rx.drawImage(s, 0, 0, WW, 30, 0, 14, WW, VH); rx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) rx.drawImage(r, 0, 0); rx.filter = 'none'; rx.globalCompositeOperation = 'source-over';
    for (let x = 0; x < WW; x += 4) { const o = yo(x); rx.clearRect(x, 0, 4, Y.face + o + 3); rx.clearRect(x, Y.bot + o - 3, 4, VH); } X.refl = r; }
}
// ground: the mirrored lights where there is no snow left. Before the cars and the truck, which sit on top of it
function luxGround(cam, off) {
  if (!LUX.on) return; if (!Bake.lux) luxBake(); if (!RC) [RC, rcx] = mk(VW, VH);
  const o0 = yo(clamp(cam, 0, WW - 1)), o1 = yo(clamp(cam + VW / 2, 0, WW - 1)), o2 = yo(clamp(cam + VW, 0, WW - 1)), y0 = Math.max(0, (Y.r1 + Math.min(o0, o1, o2) - 38) & ~1), y1 = Math.min(VH, (Y.r2 + Math.max(o0, o1, o2) + 40) & ~1), hh = y1 - y0;   // the road and its two parking lanes: the only rows where asphalt shows
  rcx.globalCompositeOperation = 'copy'; rcx.drawImage(Bake.lux.refl, cam, y0, VW, hh, 0, 0, VW, hh); rcx.globalCompositeOperation = 'destination-out'; rcx.drawImage(SC, 0, y0 / CS, SC.width, hh / CS, -off, 0, SC.width * CS, hh);
  ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(RC, 0, 0, VW, hh, 0, y0, VW, hh); ctx.globalCompositeOperation = 'source-over';
}
// your truck's own shadow, from the lamps it passes
function luxTruckShadow(cam) {
  if (!LUX.on || blackout() >= 1) return; const P = Truck, c = Math.cos(P.th), s = Math.sin(P.th), hl = TRK.L / 2, hw = TRK.W / 2, Q = [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]].map(([a, b]) => [P.x - cam + c * a - s * b, P.y + s * a + c * b]);
  for (const p of World.poles) { if (p.down || Math.abs(p.x - P.x) > 190 || lampOff(p)) continue; const L1 = poleLamp(p), lx1 = L1.x - cam, d0 = Math.hypot(P.x - L1.x, P.y - L1.y); if (d0 > 185) continue; ctx.fillStyle = `rgba(6,10,32,${0.26 * (1 - d0 / 185)})`;
    const F = Q.map(([a, b]) => { const d = Math.hypot(a - lx1, b - L1.y) || 1, e = clamp(d * 0.5, 10, 60); return [a + (a - lx1) / d * e, b + (b - L1.y) / d * e]; }); ctx.beginPath(); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; ctx.moveTo(Q[i][0], Q[i][1]); ctx.lineTo(Q[j][0], Q[j][1]); ctx.lineTo(F[j][0], F[j][1]); ctx.lineTo(F[i][0], F[i][1]); ctx.closePath(); } ctx.moveTo(F[0][0], F[0][1]); for (let i = 1; i < 4; i++) ctx.lineTo(F[i][0], F[i][1]); ctx.closePath(); ctx.fill(); }
}
// the ambient light, darker than before and darker still in the corners: a small picture stretched over the light canvas
let LAMBC = null, LAMBK = '';
function luxAmb(l) { if (Dw.on) { l.fillStyle = ambOf(); l.fillRect(0, 0, VW, VH); return; } const B = dawnAmb(AMB0[ageNow()]), k = lerp(0.6, 1, dawnK()), key = (B[0] * k | 0) + ',' + (B[1] * k | 0) + ',' + (B[2] * k | 0);
  if (key !== LAMBK) { LAMBK = key; let x; if (!LAMBC) LAMBC = mk(96, 54); x = LAMBC[1]; const g = x.createRadialGradient(48, 27, 22, 48, 27, 60), c = key.split(',').map(Number); g.addColorStop(0, `rgb(${key})`); g.addColorStop(1, `rgb(${c[0] * 0.5 | 0},${c[1] * 0.52 | 0},${c[2] * 0.58 | 0})`); x.fillStyle = g; x.fillRect(0, 0, 96, 54); }
  l.imageSmoothingEnabled = true; l.drawImage(LAMBC[0], 0, 0, 96, 54, 0, 0, VW, VH); }
// air: glow, a halo at every lamp that is on, sparkle in its pool
function luxAir(cam) {
  if (!LUX.on || !Bake.lux) return; const bo = blackout(); if (bo >= 1) return; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - bo;
  const a = ageNow(), H = HALO[a] || (HALO[a] = (() => { const [c, x] = mk(128, 128), A = LAMPS[a][2], g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${A[0]},${A[1]},${A[2]},0.6)`); g.addColorStop(0.16, `rgba(${A[0]},${A[1]},${A[2]},0.2)`); g.addColorStop(0.5, `rgba(${A[0]},${A[1]},${A[2]},0.05)`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; })());
  const t = G.t; ctx.fillStyle = '#fff'; for (const p of World.poles) { const x = p.x - cam; if (x < -70 || x > VW + 70 || p.down || lampOff(p)) continue; const L1 = poleLamp(p), ay = p.side === 'n' ? 1 : -1; ctx.drawImage(H, x - 64, p.y + ay * 26 - 64);
    for (let i = 0; i < 16; i++) { const h1 = lhash(p.x + i * 7.3), h2 = lhash(p.x * 1.7 + i * 3.1), tw = Math.sin(t * (1.5 + h1 * 3) + i * 2.4); if (tw < 0.55) continue; const r = 14 + h2 * 100, an = h1 * TAU; ctx.fillRect((x + Math.cos(an) * r) | 0, (L1.y + Math.sin(an) * r * 0.8) | 0, tw > 0.9 ? 2 : 1, tw > 0.9 ? 2 : 1); } }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
// the last coat: a few big flakes out of focus, right against the lens, and darker corners
function luxLens() {
  if (!LUX.on) return; if (!DISC) DISC = [12, 18, 26].map((n) => { const [c, x] = mk(n, n), d = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); d.addColorStop(0, 'rgba(236,242,255,0.09)'); d.addColorStop(0.6, 'rgba(236,242,255,0.05)'); d.addColorStop(1, 'rgba(236,242,255,0)'); x.fillStyle = d; x.fillRect(0, 0, n, n); return c; });
  const n = Math.round(clamp((G.snowRate || 0) * 7, 0, 30)), t = G.t, w = windAt(t); for (let i = 0; i < n; i++) { const q = FLK2[i], y = ((q.y * (VH + 60) + t * (150 + q.v)) % (VH + 60)) - 30, x = (((q.x * (VW + 60) + w * 2.2 + Math.sin(t * q.f + q.p) * 20) % (VW + 60)) + VW + 60) % (VW + 60) - 30; ctx.drawImage(DISC[i % 3], x | 0, y | 0); }
}
