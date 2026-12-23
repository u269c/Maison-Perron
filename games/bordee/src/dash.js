// ── THE DASH · chrome-ringed dials on charcoal, the way a 1965 pickup wore them ─────────
// Faces, rings, ticks and numbers never change: they are painted once into two canvases. Only needles, lamps and the load move.
const DASH = { x: 12, y: VH - 128, w: 300, h: 116, fx: VW - 72, fy: VH - 68, fr: 48, pad: 14, L: null, R: null };
const SPD0 = Math.PI * 0.75, SPD1 = Math.PI * 2.25, UPA = -Math.PI / 2, BLMAX = 0.62;
const FU0 = Math.PI * 0.85, FU1 = Math.PI * 1.35, TE0 = -Math.PI * 0.35, TE1 = Math.PI * 0.15;   // E low, F high · C high, H low
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function dialFace(g, x, y, r) {
  const f = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); f.addColorStop(0, '#2f3640'); f.addColorStop(1, '#0e1116'); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  const c = g.createLinearGradient(x - r, y - r, x + r, y + r); c.addColorStop(0, '#fdfdfd'); c.addColorStop(0.25, '#9aa3ad'); c.addColorStop(0.5, '#eef2f6'); c.addColorStop(0.75, '#6c757f'); c.addColorStop(1, '#d9dee4'); g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
}
function dialTicks(g, x, y, r, a0, a1, n, len, every) { g.strokeStyle = '#e8edf2'; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, maj = i % every === 0, L = maj ? len : len * 0.5; g.lineWidth = maj ? 2 : 1; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * (r - L), y + Math.sin(a) * (r - L)); g.stroke(); } }
function dialTxt(g, s, x, y, size, col) { g.font = `800 ${size}px ${UIF}`; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function pumpIcon(g, x, y, col) { g.fillStyle = col; g.fillRect(x - 5, y - 6, 7, 12); g.fillRect(x - 6, y + 5, 9, 2); g.fillStyle = '#0e1116'; g.fillRect(x - 3, y - 4, 3, 3); g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 5, y + 1); g.lineTo(x + 5, y - 4); g.lineTo(x + 3, y - 6); g.stroke(); }
function thermoIcon(g, x, y, col) { g.fillStyle = col; g.fillRect(x - 1.5, y - 7, 3, 10); g.beginPath(); g.arc(x, y + 4, 3.5, 0, TAU); g.fill(); g.fillRect(x + 3, y - 5, 3, 1); g.fillRect(x + 3, y - 2, 3, 1); }
function dashBake() {
  const D = DASH, p = D.pad, [cl, g] = mk(D.w + p * 2, D.h + p * 2); g.translate(p, p);
  g.shadowBlur = 10; g.shadowColor = 'rgba(0,0,0,0.7)'; g.shadowOffsetY = 3; const b = g.createLinearGradient(0, 0, 0, D.h); b.addColorStop(0, '#2b2e34'); b.addColorStop(1, '#16181c'); g.fillStyle = b; rrect(g, 0, 0, D.w, D.h, 14); g.fill();
  g.shadowBlur = 0; g.shadowColor = 'transparent'; g.shadowOffsetY = 0; g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 1; rrect(g, 1, 1, D.w - 2, D.h - 2, 13); g.stroke();
  dialFace(g, 62, 58, 48); dialTicks(g, 62, 58, 43, SPD0, SPD1, 16, 8, 4); [0, 20, 40, 60, 80].forEach((v, i) => { const a = lerp(SPD0, SPD1, i / 4) + (i === 0 ? -0.3 : i === 4 ? 0.3 : 0); dialTxt(g, String(v), 62 + Math.cos(a) * 27, 58 + Math.sin(a) * 27, 11, '#e8edf2'); }); dialTxt(g, 'km/h', 62, 92, 9, '#8a96a8');
  dialFace(g, 180, 58, 48); dialTicks(g, 180, 58, 43, UPA - BLMAX, UPA + BLMAX, 6, 7, 3);
  g.fillStyle = '#0b0d10'; rrect(g, 244, 20, 40, 78, 6); g.fill(); dialTxt(g, 'm³', 264, 11, 9, '#8a96a8');
  const r = D.fr + 8 + p, [cr, h] = mk(r * 2, r * 2); h.shadowBlur = 10; h.shadowColor = 'rgba(0,0,0,0.7)'; h.shadowOffsetY = 3; h.fillStyle = '#1d2026'; h.beginPath(); h.arc(r, r, D.fr + 7, 0, TAU); h.fill(); h.shadowBlur = 0; h.shadowColor = 'transparent'; h.shadowOffsetY = 0;
  dialFace(h, r, r, D.fr); dialTicks(h, r, r, 43, FU0, FU1, 4, 7, 2); dialTicks(h, r, r, 43, TE0, TE1, 4, 7, 2);
  dialTxt(h, 'F', r - 8, r - 29, 11, '#e8edf2'); dialTxt(h, 'E', r - 26, r + 23, 11, '#ff6a5a'); dialTxt(h, 'C', r + 8, r - 29, 11, '#7cc0ff'); dialTxt(h, 'H', r + 26, r + 23, 11, '#ff6a5a');
  D.L = cl; D.R = cr;
}
function needle(x, y, a, len, col, w, tail) {
  const c = Math.cos(a), s = Math.sin(a), draw = (o, k) => { ctx.strokeStyle = k; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - c * tail + o, y - s * tail + o); ctx.lineTo(x + c * len + o, y + s * len + o); ctx.stroke(); };
  ctx.lineCap = 'round'; draw(1.5, 'rgba(0,0,0,0.45)'); draw(0, col); ctx.lineCap = 'butt';
}
function dialHub(x, y, r) { ctx.fillStyle = '#4a515a'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#e8ecf0'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.45, 0, TAU); ctx.fill(); }
function drawDash(dt = 1 / 60) {
  if (dashStyle()) return drawRadial();
  const D = DASH, P = Truck; if (!D.L) dashBake();
  const N = D.n || (D.n = { v: 0, a: 0, f: 0, t: 0, l: 0 }), ease = (k, to, s) => { N[k] = lerp(N[k], to, s); return N[k]; };   // needles have a little weight
  const load = clamp(P.load / P.cap, 0, 1), fuel = clamp(P.fuel / P.tank, 0, 1), heat = P.cooked ? 1 : P.heat || 0, dead = P.hose === 0;
  // left: speed, blade, load
  fadeFor('blade', D.x, D.y, D.w, D.h); ctx.drawImage(D.L, D.x - D.pad, D.y - D.pad);
  let x = D.x + 62; const y = D.y + 58;
  needle(x, y, lerp(SPD0, SPD1, clamp(ease('v', Math.abs(P.v) * 3.6, 0.25) / 80, 0, 1)), 38, '#ff4a32', 3, 9); dialHub(x, y, 6);
  x = D.x + 180; const a = ease('a', P.ang, 0.35), col = dead ? '#ff5a4a' : P.down ? '#ffd23f' : '#8a96a8';
  ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 34, UPA - BLMAX, UPA + BLMAX); ctx.stroke();
  needle(x, y, UPA + a, 36, col, 3, 0);
  ctx.save(); ctx.translate(x, y + 15); ctx.rotate(a);   // the blade seen from above, with its snow
  if (load > 0.02) { ctx.fillStyle = '#eef4ff'; ctx.beginPath(); ctx.ellipse(0, -2, 12, 2 + load * 7, 0, Math.PI, 0); ctx.fill(); }
  ctx.fillStyle = col; ctx.fillRect(-14, -2, 28, 4); ctx.restore(); dialHub(x, y, 5);
  txt(dead ? '✗' : P.down ? T('down') : T('up'), x, y + 34, 10, col, 'center', 800, MONO);
  const l = ease('l', load, 0.2), lh = 70 * l, bx = D.x + 248, by = D.y + 94;
  if (lh > 1) { ctx.fillStyle = load > 0.85 ? '#ff8a7a' : '#c4d2ea'; ctx.fillRect(bx, by - lh, 32, lh); ctx.fillStyle = load > 0.85 ? '#ffc4bb' : '#ffffff'; ctx.fillRect(bx, by - lh, 32, Math.min(5, lh)); }
  txt(num(P.load, 1), D.x + 264, D.y + 107, 11, load > 0.85 ? '#ff8a7a' : '#e8edf2', 'center', 800, MONO);
  // right: fuel and temperature, each with its warning lamp
  fadeFor('fuel', D.fx - 55, D.fy - 55, 110, 110); ctx.drawImage(D.R, D.fx - D.R.width / 2, D.fy - D.R.height / 2);
  needle(D.fx, D.fy, lerp(FU0, FU1, ease('f', fuel, 0.08)), 34, '#ff4a32', 2.5, 4);
  needle(D.fx, D.fy, lerp(TE0, TE1, ease('t', easy() ? 0.25 : 0.25 + heat * 0.75, 0.08)), 34, '#ffffff', 2.5, 4); dialHub(D.fx, D.fy, 5);
  const blink = Math.sin(G.t * 8) > 0;
  pumpIcon(ctx, D.fx - 11, D.fy + 29, fuel < 0.15 ? (blink ? '#ffb02a' : '#5a4420') : '#6a7688'); thermoIcon(ctx, D.fx + 11, D.fy + 29, !easy() && heat > 0.7 ? (blink ? '#ff4a3a' : '#5a2420') : '#6a7688');
  // the hurt truck, just above the dash, only once something is damaged
  fadeFor('icon', D.x, D.y - 58, 118, 48); truckIcon(); ctx.globalAlpha = 1;
}
// ── the other dash: one round cluster. Outside: gas and heat. Ring: speed, with the load in its gap. Middle: your truck, its bruises, its blade ──
const RAD = { x: 104, y: VH - 104, r: 70, c: null };
const dashStyle = () => Save.d.dash === 0 ? 0 : 1, dashLabel = () => T('dashL') + ' : ' + T(dashStyle() ? 'dash1' : 'dash0');
function arcV(g, x, y, r, a0, a1, w, col) { if (Math.abs(a1 - a0) < 0.002) return; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a0, a1, a1 < a0); g.stroke(); }
const LO0 = Math.PI * 0.68, LO1 = Math.PI * 0.32, GA0 = Math.PI * 0.64, GA1 = Math.PI * 1.02, HE0 = Math.PI * 0.36, HE1 = -Math.PI * 0.02;
function radialBake() {
  const R = RAD, m = 104, [cv2, g] = mk(m * 2, m * 2), r = R.r;
  g.shadowBlur = 14; g.shadowColor = 'rgba(0,0,0,0.75)'; g.shadowOffsetY = 4; const f = g.createRadialGradient(m - 20, m - 28, 6, m, m, r + 6); f.addColorStop(0, '#1f2836'); f.addColorStop(1, '#0b0f17'); g.fillStyle = f; g.beginPath(); g.arc(m, m, r + 6, 0, TAU); g.fill(); g.shadowBlur = 0; g.shadowColor = 'transparent'; g.shadowOffsetY = 0;
  const c = g.createLinearGradient(m - r, m - r, m + r, m + r); c.addColorStop(0, '#fdfdfd'); c.addColorStop(0.3, '#8a939d'); c.addColorStop(0.5, '#eef2f6'); c.addColorStop(1, '#79828c'); g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(m, m, r + 4, 0, TAU); g.stroke();
  arcV(g, m, m, r - 8, SPD0, SPD1, 9, '#1c2636'); arcV(g, m, m, r - 8, LO0, LO1, 9, '#1c2636'); arcV(g, m, m, r - 24, UPA - BLMAX, UPA + BLMAX, 5, '#2c3442');
  dialTicks(g, m, m, r - 14, SPD0, SPD1, 8, 5, 2);
  arcV(g, m, m, r + 14, GA0, GA1, 9, 'rgba(8,12,20,0.75)'); arcV(g, m, m, r + 14, HE0, HE1, 9, 'rgba(8,12,20,0.75)'); arcV(g, m, m, r + 14, GA0, GA1, 5, '#2a3446'); arcV(g, m, m, r + 14, HE0, HE1, 5, '#2a3446');
  R.c = cv2;
}
function drawRadial() {
  const R = RAD, P = Truck, D = P.dmg, { x, y, r } = R; if (!R.c) radialBake();
  const N = R.n || (R.n = { v: 0, a: 0, f: 1, t: 0, l: 0 }), ease = (k, to, s) => { N[k] = lerp(N[k], to, s); return N[k]; };
  const load = clamp(P.load / P.cap, 0, 1), fuel = clamp(P.fuel / P.tank, 0, 1), heat = easy() ? 0 : P.cooked ? 1 : P.heat || 0, dead = P.hose === 0, blink = Math.sin(G.t * 8) > 0, kmh = Math.abs(P.v) * 3.6;
  fadeFor('blade', x - 92, y - 92, 184, 196); ctx.drawImage(R.c, x - 104, y - 104);
  const k = clamp(ease('v', kmh, 0.25) / 80, 0, 1); arcV(ctx, x, y, r - 8, SPD0, lerp(SPD0, SPD1, k), 9, k < 0.35 ? '#3ec8ff' : k < 0.6 ? '#7cf59a' : '#ff8a5a');
  arcV(ctx, x, y, r - 8, LO0, lerp(LO0, LO1, ease('l', load, 0.2)), 9, load > 0.85 ? '#ff8a7a' : '#eef4ff');
  const a = ease('a', P.ang, 0.35), col = dead ? '#ff5a4a' : P.down ? '#ffd23f' : '#8a96a8';
  arcV(ctx, x, y, r - 24, UPA, UPA + a, 5, col); ctx.fillStyle = '#e8edf2'; ctx.fillRect(x - 1, y - r + 20, 2, 8);
  // the truck, nose up, painted by its bruises
  const q = (d) => d < 0.12 ? '#66758a' : dmgCol(d), b = (c, dx, dy, w, h) => { ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, w, h); };
  b(q(D.steer), -11, -8, 22, 7); b(q(D.body), -8, -14, 16, 36); b('#0c111a', -6, -1, 12, 6); b('#2a3242', -6, 7, 12, 13); b(q(D.engine), -5, -11, 10, 8); b(q(D.front), -8, -16, 16, 3); b(D.lightL >= 0.5 ? '#ff5a4a' : '#fff2b0', -8, -18, 4, 2); b(D.lightR >= 0.5 ? '#ff5a4a' : '#fff2b0', 4, -18, 4, 2); b(q(D.mount), -2, -22, 4, 5);
  ctx.save(); ctx.translate(x, y - 25); ctx.rotate(a); if (load > 0.02) { ctx.fillStyle = '#eef4ff'; ctx.beginPath(); ctx.ellipse(0, -2, 13, 2 + load * 8, 0, Math.PI, 0); ctx.fill(); } ctx.fillStyle = col; ctx.fillRect(-15, -2, 30, 4); if (D.blade >= 0.12) { ctx.fillStyle = dmgCol(D.blade); ctx.fillRect(-6, -2, 12, 4); } ctx.restore();
  txt(num(kmh), x, y + 34, 21, '#f4f7fa', 'center', 900, MONO); txt('km/h', x, y + 48, 9, '#8a96a8', 'center', 800); if (myT().k === 'tivert') { const f4 = P.drive === 'awd'; ctx.fillStyle = f4 ? '#1f4a34' : '#4a3410'; rrect(ctx, x + 60, y - 96, 40, 20, 6); ctx.fill(); txt(f4 ? '4×4' : '2×4', x + 80, y - 85, 14, f4 ? '#7cf59a' : '#ffb84a', 'center', 900); }
  // gas climbs on the left, heat on the right
  arcV(ctx, x, y, r + 14, GA0, lerp(GA0, GA1, ease('f', fuel, 0.08)), 5, fuel < 0.15 ? (blink ? '#ff6a5a' : '#7a3028') : '#ffd23f'); arcV(ctx, x, y, r + 14, HE0, lerp(HE0, HE1, ease('t', 0.2 + heat * 0.8, 0.08)), 5, heat > 0.7 ? (blink ? '#ff5a4a' : '#7a2820') : '#7cc0ff');
  pumpIcon(ctx, x - 48, y + 84, fuel < 0.15 ? '#ff6a5a' : '#ffd23f'); thermoIcon(ctx, x + 47, y + 84, heat > 0.7 ? '#ff5a4a' : '#7cc0ff'); ctx.globalAlpha = 1;
}
