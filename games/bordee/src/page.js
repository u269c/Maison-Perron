// ── LA PAGE DE LA NUIT ─────────────────────────────────────────────────
// One page of Thérèse's book instead of a report, then an almanac. One plain sentence says what decided the night, then the
// money, then the jar. On the right: only the doors where something changed, her words, and what Louise drew.
const HEAD = {
  best: ['Ta meilleure nuit à date.', 'Jamais t\'avais fait ça en une nuit.', 'Un record. Y a fallu tourner la page.'],
  vert: ['Toute la rue est verte.', 'Pas une porte qui chiale.', 'Une nuit parfaite. Ça existe.', 'La rue au complet. Au complet !'],
  char: ['Les chars accrochés ont mangé ta nuit.', 'T\'as travaillé pour les garages du monde.', 'La rue était étroite. Tes poches aussi.'],
  ville: ['La machine de la Ville a rebouché ta nuit.', 'La Ville est passée. Pas toi, après.', 'À 3 h 30, y a fallu recommencer. Y manquait du temps.'],
  oubli: ['Y a du monde qui t\'ont attendu.', 'Trop de portes, pas assez de nuit.', 'La nuit était trop courte. Ou la rue trop longue.'],
  hose: ['La hose a décidé de ta nuit.', 'Une hose à 4 $, pis toute la nuit y passe.'],
  jobs: ['Les jobs à côté ont sauvé la nuit.', 'T\'as fait plus d\'argent à côté qu\'en avant.'],
  driver: ['{D} a fait plus de portes que toi.', '{D} a sauvé la nuit. Dis-y.'],
  perte: ['Une nuit qui coûte.', 'La jarre a maigri à soir.', 'T\'aurais mieux fait de dormir.'],
  forf: ['Y avaient toute payé d\'avance. Y sont contents.', 'Pas une cenne à matin : l\'argent est déjà dans la jarre.'],
  bon: ['Une bonne nuit.', 'Une nuit honnête.', 'Rien à dire. C\'est bon signe.', 'La job est faite. On dort.', 'Ça avance, mon Gérard.'],
  noel: ['Le réveillon t\'a attendu.', 'Un Noël sur la route.', 'Joyeux Noël, la rue.'],
};
function whyNight() {
  const s = G.st, N = World.clients.length, net = nightNet(s), D = G.sum ? G.sum.list : [], red = D.filter((d) => d.k === 'red' || d.k === 'last' || d.k === 'bye').length, half = D.filter((d) => d.k === 'half').length, c = cr(), H1 = c ? c.hist : [];
  if (s.noel) return 'noel'; if (s.claims - (G.sum ? G.sum.back : 0) >= 30 && s.claims > s.paid * 0.35) return 'char'; if (N && s.done === N) return H1.length > 3 && H1.slice(0, -1).every((h) => h.net < net) ? 'best' : 'vert'; if (G.broke && s.done < N * 0.6) return 'hose';
  if (H1.length > 3 && net > 0 && H1.slice(0, -1).every((h) => h.net < net)) return 'best'; if ((s.crewP || 0) > (s.passes - (s.crewP || 0)) + 1) return 'driver'; if (half >= 2 && half >= red) return 'ville'; if (red >= 2) return 'oubli'; if (s.side > s.paid && s.side > 8) return 'jobs'; if (s.paid < 1 && D.some((d) => d.c.forf) && s.done > N / 2) return 'forf'; return net < 0 ? 'perte' : 'bon';
}
function headline() { const k = G.why || (G.why = whyNight()), A = HEAD[k], r = mulberry((((slot() || {}).seed || 1) * 7 + (cr() ? cr().hist.length : 0) * 131) >>> 0); return A[r() * A.length | 0].replace('{D}', drv() ? drv().n : 'Ton gars'); }
function kidKind() {
  const s = G.st, B = s.claimsBy || {}, k = G.why; if (s.noel === 'in' || k === 'noel') return 'noel'; if (B.ville || B.plow || B.city) return 'ville'; if (Dmg.patched || B.pole) return 'poteau'; if (k === 'char') return 'char'; if (k === 'vert') return 'vert'; if (k === 'hose' || G.broke) return 'hose'; if ((Rw.n.donut || 0) > 0) return 'beigne'; if (L.ev && L.ev.party) return 'party'; if (k === 'oubli') return 'rouge'; if (G.fell >= 19) return 'grosse';
  return ['dodo', 'papa', 'chat', 'papa', 'dodo'][(cr() ? cr().hist.length : 0) % 5];
}
const WHYD = { bye: 'parti', last: 'dernière chance', red: 'oublié', half: 'à moitié', pick: 'enchanté', hap: 'content', forf: 'content' };
const whyd = (d) => { const w = WHYD[d.k]; return /[éti]$/.test(w) && d.k !== 'half' ? w + (/^Mme/.test(d.n) ? 'e' : /^Les/.test(d.n) ? 's' : '') : w; };
function pageLines() {   // the money, only what moved
  const s = G.st, L1 = [], P = (a, v, c) => { if (Math.abs(v) > 0.004) L1.push([a, v, c]); }, B = G.sum ? G.sum.back : 0, nm = payN();
  P(s.passes ? s.passes + (s.passes > 1 ? ' passes, ' : ' passe, ') + s.done + (s.done > 1 ? ' vertes' : ' verte') + (s.half ? ', ' + s.half + (s.half > 1 ? ' jaunes' : ' jaune') : '') : 'les clients', s.paid); P(s.sideN > 1 ? s.sideN + ' jobs à côté' : 'une job à côté', s.side); P('les tips', s.tips); P('Marcel a perdu ses paris', s.bets || 0);
  P('le gaz', -s.fuelCost); P(nm === 'paye' || nm === 'les gars' ? 'la paye' + (nm === 'paye' ? '' : ' des gars') : 'la paye de ' + nm, -(s.wage || 0)); P(G.broke ? 'du tape pour la hose' : 'réparé en route', -s.repairs); P(s.hits > 1 ? 'les chars accrochés' : 'un char accroché', -(s.claims - B), 1); P('des forfaits rendus', -B, 1); return L1;
}
function pageScreen() {
  const s = G.st, c = cr(), Z = G.sum || { list: [], jar0: 0, jar1: G.cash }, y0 = c ? c.y : 1965, F = handOf(y0), p = G.plan, nth = c ? c.hist.length : 1; openBook(true);
  // left: what happened, in one sentence, and the accounts
  pen(G.date ? G.date[1].replace(/ \d{4}$/, '') : 'samedi 18 déc.', 104, 48, 20, INK, 'left', F); pen('page ' + nth, 462, 48, 13.5, SEP, 'right', F); txtFit(headline(), 104, 84, 23, '#5a2a14', 360, 700);
  const L1 = pageLines(), mx = Math.max(20, ...L1.map((q) => Math.abs(q[1]))), rh = Math.min(30, 200 / Math.max(1, L1.length)); L1.forEach(([a, v, bad], i) => { const y = 121 + i * rh; if (bad) fill(98, y - rh / 2 + 1, 366, rh - 2, 'rgba(200,60,40,.12)'); txtFit(a, 104, y, 15.5, bad ? RED : '#2a1a10', 196, bad ? 800 : 600); const w = Math.abs(v) / mx * 62; fill(306, y - 5, w, 10, v > 0 ? '#5a9a5a' : bad ? '#c8442e' : '#b08a5a'); txt((v > 0 ? '+' : '') + money(v), 462, y, 18, v > 0 ? GREEN : bad ? RED : '#2a1a10', 'right', 500, HP); });
  const net = nightNet(s), y1 = 121 + L1.length * rh + 4; fill(368, y1 - 8, 96, 2, INK); fill(368, y1 - 4, 96, 1, INK); txt(easy() ? 'La nuit · EASY' : 'La nuit', 104, y1 + 16, 19, '#2a1a10', 'left', 800); txt((net > 0 ? '+' : '') + money(net), 464, y1 + 17, 27, net >= 0 ? GREEN : RED, 'right', 600, HP);
  // the jar, towards the dream
  const jy = 372; if (c && !act2()) { setBar(104, jy + 8, 360, setupV()); } else if (false) { const f = (v) => clamp(v / 930, 0, 1) * 360, a = f(Z.jar0), b = f(Z.jar1); fill(104, jy, 360, 18, 'rgba(60,80,60,.14)'); fill(104, jy, Math.min(a, b), 18, '#5a9a5a'); if (b > a) fill(104 + a, jy, (b - a) * clamp((G.t - (G.lastST || 0)) / 0.9, 0, 1), 18, '#93cf83'); else fill(104 + b, jy, a - b, 18, 'rgba(200,68,46,.5)'); ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 2; ctx.strokeRect(104, jy, 360, 18); txt('le 4×4 : 930 $', 464, jy + 34, 14, SEP, 'right', 700); }
  txt('la jarre', 104, jy + 34, 14, SEP, 'left', 700); txt(money(Z.jar0) + '  →', 160, jy + 34, 16, SEP, 'left', 500, HP); { ctx.font = `500 16px ${HP}`; const w = ctx.measureText(money(Z.jar0) + '  →').width; txt(money(Z.jar1), 168 + w, jy + 33, 21, Z.jar1 < 0 ? RED : GREEN, 'left', 600, HP); }
  const bill = s.garage || 0; if (c && bill > 0.5) { fill(98, jy + 52, 366, 28, 'rgba(138,90,42,.13)'); txtFit('Au garage : ' + money(bill) + ' de plus. Ça peut attendre.', 106, jy + 66, 14.5, '#2a1a10', 350, 600); }
  // right: the doors that moved
  txt(World.name.toUpperCase(), 508, 46, 15, SEP, 'left', 600, HP); txt(s.done + ' / ' + (Z.list.length || World.clients.length), 890, 46, 20, '#2a1a10', 'right', 600, HP);
  const W = { bye: 0, last: 1, red: 2, half: 3, pick: 4, hap: 5, forf: 5 }, all = Z.list.filter((d) => d.m1 !== d.m0 || d.k === 'bye' || d.k === 'last' || d.k === 'red').sort((a, b) => W[a.k] - W[b.k]), D = all.slice(0, 7), ok = Z.list.length - D.length; D.forEach((d, i) => { const y = 76 + i * 25, bad = d.k === 'bye' || d.k === 'last' || d.k === 'red'; if (bad) fill(500, y - 12, 396, 24, 'rgba(200,60,40,.1)'); houseP(506, y - 11, bad ? 'late' : d.k === 'half' ? 'refilled' : 'done'); txtFit(d.n, 534, y, 15.5, d.k === 'bye' ? '#8a7f80' : '#2a1a10', 128, 700); if (d.k === 'bye') { ctx.strokeStyle = RED; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(528, y + 3); ctx.lineTo(580, y - 3); ctx.lineTo(620, y + 2); ctx.lineTo(744, y - 3); ctx.stroke(); } hrt(672, y, d.m1, 14, Math.max(0, d.m0 - d.m1)); txt(whyd(d) + (d.c.forf && !bad ? ' · forfait' : ''), 890, y, 14, bad ? RED : d.k === 'half' ? '#8a5a10' : GREEN, 'right', 700); });
  if (ok > 0) txt(D.length ? (ok > 1 ? 'Les ' + ok + ' autres : rien de neuf.' : 'L\'autre : rien de neuf.') : 'Rien de neuf aux portes.', 534, 76 + D.length * 25, 14, SEP, 'left', 600);
  // Louise's drawing and Thérèse's words
  const y2 = Math.max(236, 76 + (D.length + (ok > 0 ? 1 : 0)) * 25 + 14), hd = 446 - y2, dw = Math.min(190, hd * 0.72 * KW / KH); if (kidOf(y0) || !SHOT) crayon(G.kid || (G.kid = kidKind()), 510, y2 + 4, dw); else photo(508, y2 + 2, dw, -0.025, G.date ? G.date[1].slice(-4) : '');
  const A = almText(almData()), T = [A[0], A[2], A[A.length - 1]].filter((v, i, q) => v && q.indexOf(v) === i), x3 = 510 + dw + 24, w3 = 888 - x3; let y = y2 + 14; for (const l of T) { const n = penLines(l, w3, 15.5, F); if (y + n * 25 > 448) continue; y = penWrap(l, x3, y, w3, 15.5, 25, INK, F) + 6; } pen(y0 < 1990 ? 'Thérèse' : 'Louise', 890, 452, 17, INK, 'right', F);
  // tonight's caps, dropped on the page; the first dollar, taped in
  if (nth === 1 && s.paid > 0) dollar(296, 20, 84, 36, 0.05);
  { const A2 = G.trs || [], gy = y1 + 46, room = Math.floor((356 - gy) / 34) * 2, n = Math.min(A2.length, room, 8), one = n <= room / 2 && n <= 4; for (let i = 0; i < n; i++) { const t = TROPHY[A2[i]], x = 122 + (one ? 0 : (i % 2) * 182), y3 = gy + (one ? i : i / 2 | 0) * 34; if (!t) continue; if (i === n - 1 && A2.length > n) { txt('+' + (A2.length - n + 1) + ' autres trophées', x - 14, y3, 14, SEP, 'left', 700); break; } cap(x, y3, 15, TCAT[t[0]][1], String(A2[i] + 1)); txtFit(t[2], x + 22, y3 + 1, 14, '#5a2a14', one ? 300 : 138, 700); } }
  if (G.signed && G.signed.length) txt(T_sign(), 106, 484 - 14, 14, '#8a5a10', 'left', 800);
  tape(kbz('□ stats for nerds   △ les coups'), 190, 514, 15); tape(kbz('✕ ' + (c && c.k >= STORMS_N ? 'Le printemps' : 'Bon matin')), 838, 514, 18);
  if (G.slip) { fill(0, 0, VW, VH, 'rgba(30,14,6,.45)'); ctx.save(); ctx.translate(480, 268); ctx.rotate(0.008); ctx.translate(-230, -226); fill(5, 6, 460, 452, 'rgba(30,14,6,.4)'); fill(0, 0, 460, 452, '#f7d9d2'); txt('LA SLIP DE GAZ · STATS FOR NERDS', 26, 30, 17, '#8a2a24', 'left', 600, HP); nerdRows().forEach(([a, b], i) => { const yy = 60 + i * 23.4; if (i % 2) fill(18, yy - 11, 424, 23, 'rgba(180,90,80,.1)'); txt(a, 26, yy, 15, '#5a3a34', 'left', 600); txt(b, 434, yy, 16, '#4a2a24', 'right', 500, HP); }); txt(kbz('○ back'), 434, 436, 14, '#8a2a24', 'right', 600, HP); ctx.restore(); }
  if (G.carnet) { fill(0, 0, VW, VH, 'rgba(6,10,24,0.6)'); carnetPanel(110, 50, 740, 440); txt(T_back(), 826, 474, 14, '#9aa6c8', 'right'); }
}
const T_back = () => T('back'), T_sign = () => T(G.signed.length > 1 ? 'signN' : 'sign1').replace('{k}', G.signed.length);
const almData = () => ({ fall: Math.round(G.fell), done: G.st.done, compl: G.st.compl, broke: G.broke, garage: G.st.garage || 0, late: World.clients.length - G.st.done - G.st.half, truck: cr() ? tName(myT()) : 'Le vieux pick-up', noel: G.st.noel, bets: G.st.bets || 0, n: World.clients.length, st: (World.name[0] === 'a' ? 'l\'' : 'la ') + World.name, k: cr() ? cr().k : 1 });
function pageInput(e) {
  if (G.slip) { if (e.x || e.o || e.sq) { G.slip = false; Audio.blip(); } return; } if (G.carnet) { if (e.x || e.o || e.tri) { G.carnet = false; Audio.blip(); } return; }
  if (e.sq) { G.slip = true; Audio.blip(); } else if (e.tri) { G.carnet = true; Audio.blip(); } else if (e.x) { Audio.blip(); if (act3() && co().last && !co().last.seen) { G.state = 'corep'; return; } if (cr() && cr().k >= STORMS_N) G.state = 'winter'; else if (cr()) openHub(); else { resetNight(); G.state = 'title'; } }
}
