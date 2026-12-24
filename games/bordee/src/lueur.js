// ── LA LUEUR ───────────────────────────────────────────────────────────
// What makes the street look like a night that is going somewhere: the dawn that comes up in the east and puts the lamps out
// one by one, the snow that shows in the headlights, the wisps that run on the asphalt, the steam on the roofs, the breath.
const lhash = (x) => { const v = Math.sin(x * 12.9898) * 43758.5453; return v - Math.floor(v); };
// 0 in the night, 1 when the sun is there. The last 75 minutes
const dawnK = () => Dw.on ? 1 : clamp((G.min - 465) / 75, 0, 1);
const DAWN1 = [150, 122, 150];   // the street just before 7 h: mauve, with pink coming
function dawnAmb(B) { const k = dawnK(); if (k <= 0) return B; const a = clamp(k / 0.55, 0, 1), b = clamp((k - 0.4) / 0.6, 0, 1), M = [74, 80, 132]; return [0, 1, 2].map((i) => lerp(lerp(B[i], M[i], a), DAWN1[i], b * b)); }
// the east is on the right: a warm wash that grows
function dawnWash(l) { const k = clamp((dawnK() - 0.35) / 0.65, 0, 1) * (Dw.on ? 1 - 0.6 * Dw.sun : 1); if (k <= 0) return; const g = l.createLinearGradient(VW, 0, VW * 0.15, 0); g.addColorStop(0, `rgba(255,150,96,${0.42 * k})`); g.addColorStop(0.45, `rgba(240,120,110,${0.16 * k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); l.globalCompositeOperation = 'lighter'; l.fillStyle = g; l.fillRect(0, 0, VW, VH); }
// each lamp has its minute to go out, and a few never stop blinking (not the LED ones)
const lampOff = (p) => { const k = dawnK(), th = 0.6 + lhash(p.x) * 0.34; if (k > th) return 1; if (k > th - 0.03) return Math.sin(G.t * 31 + p.x) > 0 ? 1 : 0; if (ageNow() < 5 && lhash(p.x + 7) < 0.14) { const u = (G.t * 0.21 + lhash(p.x + 3) * 9) % 1; return u < 0.035 || (u > 0.06 && u < 0.075) ? 1 : 0; } return 0; };
function lampsOut(l, cam) {
  if (LUX.on || blackout() >= 1) return; const A = LAMPS[ageNow()]; l.globalCompositeOperation = 'difference'; if (Dw.on) l.globalAlpha = 1 - 0.85 * Dw.sun;
  for (const p of World.poles) { if (p.down || p.flick) continue; const x = p.x - cam; if (x < -160 || x > VW + 160 || !lampOff(p)) continue; const L1 = poleLamp(p); lampG(l, x, L1.y, 150, A[0], A[1]); }
  l.globalAlpha = 1; l.globalCompositeOperation = 'lighter';
}
function lampHeads(cam) { for (const p of World.poles) { if (p.down) continue; const x = p.x - cam; if (x < -10 || x > VW + 10 || !lampOff(p)) continue; const ay = p.side === 'n' ? 1 : -1; ctx.fillStyle = '#4a4e58'; ctx.fillRect(x - 3, p.y + ay * 26 - 1, 6, 2); } }
// ── the snow in the air ──
// the wind, in px: the same that carries the flakes
const windAt = (t) => t * 20 + 46 * Math.sin(t * 0.23) + 24 * Math.sin(t * 0.61 + 1.3) + 9 * Math.sin(t * 1.47 + 4), windV = (t) => 20 + 10.6 * Math.cos(t * 0.23) + 14.6 * Math.cos(t * 0.61 + 1.3) + 13.2 * Math.cos(t * 1.47 + 4);
const FLK2 = []; { const r = mulberry(1971); for (let i = 0; i < 1500; i++) { const z = Math.pow(r(), 1.7); FLK2.push({ x: r(), y: r(), z, v: (34 + z * 78) * (0.75 + r() * 0.5), a: (2 + r() * 9) * (0.6 + z), f: 0.5 + r() * 1.7, p: r() * TAU, k: r() * 1000, s: z > 0.8 ? 3 : z > 0.35 ? 2 : 1 }); } }
function fallingSnow2() {
  const t = G.t, W = VW + 60, H = VH + 24, wind = windAt(t), rate = G.snowRate || 0, want = rate ? clamp(240 + rate * 270, 400, 1500) : 26; G.flk = lerp(G.flk == null ? want : G.flk, want, 0.012);
  // what lights a flake: your headlights, and the lamps that are on
  const P = Truck, on = G.state === 'play' || Dw.on, px = P.x - G.camX, co = Math.cos(P.th), si = Math.sin(P.th), hx = px + co * TRK.L / 2, hy = P.y + si * TRK.L / 2, bo = blackout(), LP = []; if (bo < 0.6) for (const p of World.poles) { const x = p.x - G.camX; if (x > -80 && x < VW + 80 && !p.down && !lampOff(p)) LP.push(x, poleLamp(p).y); }
  const day = dawnK(), streak = rate > 3 ? clamp((rate - 3) / 1.5, 0, 1) : 0, sl = Math.round(3 + streak * 5), dim = [], lit = [];
  for (let i = 0; i < G.flk; i++) { const q = FLK2[i], d = q.y * H + t * q.v, c = Math.floor(d / H), h = Math.sin(c * 127.1 + q.k * 311.7) * 43758.5453, x0 = (h - Math.floor(h)) * W;
    const x1 = x0 + wind * (0.45 + q.z * 0.9) + Math.sin(t * q.f + q.p) * q.a - G.camX * (0.55 + q.z * 0.6), x = (((x1 % W) + W) % W - 30) | 0, y = (d - c * H - 12) | 0; let L1 = 0;
    if (on) { const dx = x - hx, dy = y - hy, al = dx * co + dy * si; if (al > 0 && al < 250 && Math.abs(-dx * si + dy * co) < 9 + al * 0.4) L1 = 1; }
    if (!L1) for (let j = 0; j < LP.length; j += 2) { const dx = x - LP[j], dy = y - LP[j + 1]; if (dx * dx + dy * dy < 4900) { L1 = 1; break; } }
    (L1 ? lit : dim).push(x, y, q.s); }
  const draw = (A, col, grow) => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < A.length; i += 3) { const s = A[i + 2] + grow; if (streak && A[i + 2] === 3) { ctx.rect(A[i], A[i + 1], sl, 2); ctx.rect(A[i] - sl + 2, A[i + 1] - 1, sl, 1); } else ctx.rect(A[i], A[i + 1], s, s); } ctx.fill(); };
  draw(dim, `rgba(214,224,246,${lerp(0.42, 0.75, day)})`, 0); draw(lit, 'rgba(255,250,232,0.98)', 0);
  if (streak) { ctx.fillStyle = `rgba(226,234,250,${0.05 * streak})`; for (let k = 0; k < 5; k++) { const y = ((t * (30 + k * 9) + k * 131) % (VH + 80)) - 40, x = ((wind * (1.6 + k * 0.2) + k * 233) % (VW + 500)) - 250; ctx.fillRect(x, y, 380, 26 + k * 6); } }   // the gusts: veils that cross the whole street
}
// the wisps: powder that runs low on the road when it blows
function wisps(cam) {
  const rate = G.snowRate || 0, k = clamp(rate / 4, 0, 1) * 0.9 + 0.1 * clamp(G.fell / 10, 0, 1); if (k < 0.12 || G.conv) return; const t = G.t, w = windAt(t), n = Math.round(4 + k * 12);
  for (let i = 0; i < n; i++) { const sp = 1.5 + lhash(i) * 1.4, L1 = 70 + lhash(i + 9) * 110, X = (((w * sp + i * 377) % (VW + 400)) + VW + 400) % (VW + 400) - 200, y0 = Y.p1 + 10 + lhash(i + 5) * (Y.p2 - Y.p1 - 20), a = (0.07 + 0.1 * k) * (0.6 + 0.4 * Math.sin(t * 0.7 + i));
    ctx.fillStyle = `rgba(236,242,255,${a})`; for (let u = 0; u < L1; u += 6) { const x = X - u, e = Math.sin(u / L1 * Math.PI), y = y0 + yo(clamp(x + cam, 0, WW - 1)) + Math.sin((x + cam) * 0.035 + i * 2 + t * 1.3) * 7; ctx.fillRect(x, y, 7, 1 + e * 2.4); } }
}
// ── steam and breath ──
function roofSteam(cam) {
  const t = G.t, wv = windV(t) * 0.22, cold = `214,222,238`; for (const v of Bake.vents || []) { const x = v.x - cam; if (x < -40 || x > VW + 40) continue; const y = v.y + yo(clamp(v.x, 0, WW - 1));
    for (let q = 0; q < 3; q++) { const u = (t * (0.2 + v.h * 0.12) + q / 3 + v.h) % 1, s = 4 + u * 10; ctx.fillStyle = `rgba(${cold},${0.5 * (1 - u) * (v.k ? 1 : 0.7)})`; ctx.fillRect(x + u * wv * 2.2 + Math.sin(u * 5 + v.h * 9) * 3 - s / 2, y - u * 26 - s / 2, s, s * 0.8); } }
}
function breaths(cam) {
  const t = G.t; for (const p of L.peds) { const x = p.x - cam; if (x < -20 || x > VW + 20 || p.white) continue; const u = ((t + (p.t0 == null ? (p.t0 = Math.random() * 9) : p.t0)) * 0.42) % 1; if (u > 0.45) continue; const v = u / 0.45, s = 2 + v * 6, f = p.face || 1; ctx.fillStyle = `rgba(226,232,246,${0.45 * (1 - v)})`; ctx.fillRect(x + f * (4 + v * 9) - s / 2, p.y + yo(clamp(p.x, 0, WW - 1)) - 13 - v * 7 - s / 2, s, s * 0.8); }
}
// the exhaust of your truck, and what the blade throws: both have a height (z) and are drawn under the light, so the headlights
// and the beacon colour them
function exhaust(dt) {
  const P = Truck; P.snowTop = clamp((P.snowTop || 0) + dt * ((G.snowRate || 0) * 0.0022 * (Math.abs(P.v) < 1.5 ? 1 : 0) - Math.max(0, Math.abs(P.v) - 1.5) * 0.09), 0, 0.85); if (G.state !== 'play' || G.skip > 0 || P.fuel <= 0 || (P.dmg && P.dmg.engine >= 1)) return; const g = Math.abs(P.gas || 0), n = (5 + g * 14 + Math.abs(P.v) * 0.6) * dt; P.exA = (P.exA || 0) + n;
  while (P.exA >= 1) { P.exA--; const c = Math.cos(P.th), s = Math.sin(P.th), w = windV(G.t) * 0.5; G.parts.push({ kind: 'exh', x: P.x - c * (TRK.L / 2 + 2) + s * (TRK.W / 2 - 3), y: P.y - s * (TRK.L / 2 + 2) - c * (TRK.W / 2 - 3), vx: -c * (10 + g * 30) + w + rn(-6, 6), vy: -s * (10 + g * 30) - 9 + rn(-6, 6), t: 1.1 + Math.random() * 0.5, t0: 1.6 }); }
}
function bladeSpray(dt) {
  const P = Truck; if (!(P.down && P.bl === 1 && Math.abs(P.v) > 1.2) || G.state !== 'play') return; const k = clamp(P.load / P.cap, 0, 1), sp0 = Math.abs(P.v), g = bladeGeom(P.x, P.y, P.th, P.ang, TRK.L / 2 + 9, BH), ang = Math.abs(P.ang) > 0.12;
  if (P.v < 0 || !(k > 0.02 || ang)) return; const ends = ang ? [[P.ang > 0 ? 1 : -1, 1]] : [[1, 0.35], [-1, 0.35]];
  for (const [side, amt] of ends) { const ex = side > 0 ? g.bx : g.ax, ey = side > 0 ? g.by : g.ay, sp = sp0 * (0.4 + Math.abs(Math.sin(P.ang))) + 1, n = (40 + k * 190 + sp0 * 14) * amt * dt; P.spA = (P.spA || 0) + n;
    while (P.spA >= 1) { P.spA--; const m = Math.random() < 0.3, q = 0.45 + Math.random() * 0.9; G.parts.push({ kind: m ? 'mist' : 'spray', x: ex + rn(-2, 2), y: ey + rn(-2, 2), vx: g.rx * side * sp * PXM * q + g.fx * P.v * PXM * 0.55, vy: g.ry * side * sp * PXM * q + g.fy * P.v * PXM * 0.55, z: 2, vz: m ? 20 + Math.random() * 20 : (26 + Math.random() * 60) * (0.5 + k * 0.5 + sp0 * 0.06), t: m ? 0.7 + Math.random() * 0.5 : 0.9, t0: 1.2, s: Math.random() < 0.25 ? 3 : 2 }); } }
}
// the clumps catch the light: full white in your headlights, half of it in the dark
function sprayGlow(cam) { const P = Truck, co = Math.cos(P.th), si = Math.sin(P.th), A = [], B = []; for (const p of G.parts) if (p.kind === 'spray') { const dx = p.x - P.x, dy = p.y - P.y, al = dx * co + dy * si, s = p.s || 2; (al > 0 && Math.abs(-dx * si + dy * co) < 12 + al * 0.42 ? A : B).push(p.x - cam, p.y - (p.z || 0), s); }
  for (const [Q, c] of [[B, 'rgba(236,242,255,0.6)'], [A, 'rgba(255,253,244,1)']]) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < Q.length; i += 3) ctx.rect(Q[i], Q[i + 1], Q[i + 2], Q[i + 2]); ctx.fill(); } }
function partsDraw(cam) {
  for (const p of G.parts) { const k = p.kind; if (k === 'spray') { const x = p.x - cam, z = p.z || 0; ctx.fillStyle = 'rgba(10,14,34,0.16)'; ctx.fillRect(x + z * 0.3, p.y + z * 0.2, 2, 1); ctx.fillStyle = 'rgba(150,172,222,0.9)'; ctx.fillRect(x, p.y - z + 1, p.s || 2, p.s || 2); }
    else if (k === 'mist') { const u = clamp(p.t / p.t0, 0, 1), s = 4 + (1 - u) * 9; ctx.fillStyle = `rgba(232,240,255,${0.3 * u})`; ctx.fillRect(p.x - cam - s / 2, p.y - (p.z || 0) - s / 2, s, s * 0.8); }
    else if (k === 'exh') { const u = clamp(p.t / p.t0, 0, 1), s = 3 + (1 - u) * 9; ctx.fillStyle = `rgba(196,200,214,${0.4 * u})`; ctx.fillRect(p.x - cam - s / 2, p.y - s / 2, s, s * 0.8); }
    else if (k === 'puff') { ctx.fillStyle = `rgba(200,200,210,${p.t})`; ctx.fillRect(p.x - cam, p.y, 3, 3); } }
}
