// =====================================================================
// CUTSCENE SETS — the art director's notes: each ending plays in the boss room you just fought in, so the set shows the
// fight's aftermath; the props the story talks about are actually there (the great bell, the mirrors, the broken elevator);
// the flashbacks get a real little set per scene instead of one grey colonnade.
// =====================================================================
let SET_AFTER = false;   // the fight's aftermath shows only in the endings (renderCut sets it from shot.after)
// Le Poisson Blanc after the brawl: the sign, the balcony with a broken rail, swinging doors on the right (the police come in
// through them), overturned tables, a leaking keg
{ const _st = stageSaloon; stageSaloon = (B, t) => { _st(B, t);
  B.fillStyle = '#0c0810'; B.fillRect(34, 24, 312, 52); B.fillStyle = '#fff8e0'; B.fillRect(40, 30, 300, 40); B.fillStyle = '#0c0810'; B.font = 'bold 26px Georgia, serif'; B.fillText('LE POISSON BLANC', 56, 60);   // the sign
  B.fillStyle = '#4a2a16'; B.fillRect(0, 150, 470, 10); for (let x = 6; x < 470; x += 22) { if (x > 250 && x < 330) continue; B.fillStyle = '#6a3a22'; B.fillRect(x, 160, 5, 34); } B.fillRect(0, 194, 470, 6);   // the balcony rail, a gap where someone went through
  B.save(); B.translate(290, 205); B.rotate(.7); B.fillStyle = '#6a3a22'; B.fillRect(0, 0, 60, 6); B.restore();
  for (const s of [-1, 1]) { const sw = Math.sin(t * 3) * .12 * s; B.save(); B.translate(905 + s * 0, 270); B.rotate(sw); B.fillStyle = '#8a5a30'; B.fillRect(s < 0 ? -44 : 0, 0, 44, 90); B.fillStyle = '#5a3a1a'; for (let k = 0; k < 4; k++) B.fillRect((s < 0 ? -40 : 4) , 10 + k * 20, 36, 4); B.restore(); }   // swinging doors
  B.fillStyle = '#3a1e10'; B.fillRect(855, 250, 100, 18);
  if (SET_AFTER) { poly(B, [[60, 470], [150, 440], [160, 452], [70, 482]], '#7a4a2a'); limb(B, [[80, 466], [64, 500]], 4, '#5a3220'); limb(B, [[140, 446], [150, 486]], 4, '#5a3220');   // an overturned table
  poly(B, [[700, 500], [760, 490], [762, 498], [702, 508]], '#7a4a2a'); limb(B, [[730, 494], [720, 530]], 3, '#5a3220');   // a broken chair
  B.fillStyle = '#6a4426'; B.beginPath(); B.ellipse(560, 470, 26, 34, 0, 0, 7); B.fill(); B.fillStyle = '#3a2210'; B.fillRect(534, 450, 52, 4); B.fillRect(534, 488, 52, 4);   // the keg
  B.fillStyle = 'rgba(255,220,120,.55)'; B.beginPath(); B.ellipse(600, 506, 40, 8, 0, 0, 7); B.fill(); B.fillStyle = 'rgba(255,220,120,.8)'; B.fillRect(580, 470, 3, 34);   // leaking lemonade
  for (let k = 0; k < 7; k++) { B.fillStyle = 'rgba(220,240,250,.7)'; B.fillRect(200 + k * 70 + (k * 13) % 20, 500 + (k * 7) % 20, 6, 3); } } };   // broken glass
}
// Calve-Hair's salon after the fight: a calmer floor, mirrors that reflect a little, the giant scissors stuck in the floor
{ const _st = stageSalonCut; stageSalonCut = (B, t) => { _st(B, t);
  for (let y = 400; y < 540; y += 28) for (let x = (y / 28 % 2) * 28; x < 960; x += 56) { B.fillStyle = '#e0b8c6'; B.fillRect(x, y, 28, 28); } for (let y = 400; y < 540; y += 28) for (let x = ((y / 28 + 1) % 2) * 28; x < 960; x += 56) { B.fillStyle = '#f8ecf0'; B.fillRect(x, y, 28, 28); }   // the checkerboard, toned down
  for (let x = 60; x < 900; x += 220) { B.fillStyle = 'rgba(255,255,255,.45)'; B.beginPath(); B.moveTo(x + 20, 104); B.lineTo(x + 50, 104); B.lineTo(x + 20, 160); B.closePath(); B.fill(); B.fillStyle = 'rgba(200,120,150,.25)'; B.beginPath(); B.ellipse(x + 84, 230, 26, 40, 0, 0, 7); B.fill(); }   // shine, a pink reflection
  if (SET_AFTER) { B.save(); B.translate(800, 470); B.rotate(.18); poly(B, [[-6, 0], [6, 0], [24, -170], [10, -172]], '#e8c040'); poly(B, [[-6, 0], [6, 0], [-14, -170], [-28, -168]], '#d8b030'); B.strokeStyle = '#e8c040'; B.lineWidth = 10; B.beginPath(); B.arc(-30, 22, 22, 0, 7); B.stroke(); B.beginPath(); B.arc(30, 22, 22, 0, 7); B.stroke(); B.restore();   // the golden scissors, planted
  for (let k = 0; k < 9; k++) { B.strokeStyle = '#5a3a20'; B.lineWidth = 2; const x = 120 + k * 90, y = 470 + (k % 3) * 18; B.beginPath(); B.moveTo(x, y); B.quadraticCurveTo(x + 8, y - 6, x + 16, y); B.stroke(); } } };   // locks of hair on the floor
}
// the choir: the altar, and the great bell hanging over everyone (the gear was under it); after the fight, broken pews
{ const _st = stageChurch; stageChurch = (B, t) => { _st(B, t);
  poly(B, [[700, 400], [700, 330], [900, 330], [900, 400]], '#e8e6e0'); B.fillStyle = '#c8c6c0'; B.fillRect(692, 322, 216, 10); B.fillStyle = '#c8a040'; B.fillRect(797, 268, 6, 54); B.fillRect(784, 282, 32, 6);   // the altar and its cross
  const a = Math.sin(t * .9) * .06; B.save(); B.translate(480, 0); B.rotate(a); B.strokeStyle = '#2a2a2a'; B.lineWidth = 3; B.beginPath(); B.moveTo(0, 0); B.lineTo(0, 60); B.stroke();
  B.fillStyle = '#b89030'; B.beginPath(); B.moveTo(-14, 60); B.quadraticCurveTo(-18, 80, -40, 136); B.lineTo(40, 136); B.quadraticCurveTo(18, 80, 14, 60); B.closePath(); B.fill(); B.strokeStyle = '#0e0e10'; B.lineWidth = 2; B.stroke();
  B.fillStyle = 'rgba(255,255,255,.3)'; B.fillRect(-16, 76, 5, 50); B.fillStyle = '#7a5a20'; B.beginPath(); B.arc(0, 140, 8, 0, 7); B.fill(); B.restore();   // the great bell
  if (SET_AFTER) for (const [x, r] of [[110, .3], [300, -.2]]) { B.save(); B.translate(x, 470); B.rotate(r); B.fillStyle = '#5a3a24'; B.fillRect(-60, -10, 120, 12); B.fillRect(-56, 2, 8, 20); B.fillRect(48, 2, 8, 20); B.restore(); } };   // broken pews
}
// the secret lab: a glass tank instead of the pink box, the elevator out of order, glowing puddles from the protactinium
{ const _st = stageLab; stageLab = (B, t) => { _st(B, t);
  B.fillStyle = '#3a3a6a'; B.fillRect(374, 236, 212, 18); B.fillRect(374, 392, 212, 12); B.fillStyle = 'rgba(220,245,255,.75)'; B.fillRect(384, 254, 192, 138); B.fillStyle = '#9aff3a'; B.fillRect(384, 300, 192, 92); B.fillStyle = 'rgba(255,255,255,.5)'; B.fillRect(394, 262, 6, 120);   // the tank
  for (let k = 0; k < 6; k++) { const u = (t * .5 + k * .17) % 1; B.fillStyle = `rgba(230,255,200,${1 - u})`; B.beginPath(); B.arc(410 + k * 30, 380 - u * 80, 4 + u * 3, 0, 7); B.fill(); }
  B.fillStyle = '#141020'; B.fillRect(836, 236, 108, 164); B.fillStyle = '#ffd23f'; B.fillRect(842, 242, 96, 158); B.fillStyle = '#141020'; B.font = 'bold 14px Impact, sans-serif'; B.textAlign = 'center'; B.fillText(LANG === 'fr' ? 'ESCALIER' : 'STAIRS', 890, 266); B.textAlign = 'left';   // the stairs door
  B.fillStyle = '#2a2a5a'; B.fillRect(40, 200, 150, 200); B.fillStyle = '#9aa0b8'; B.fillRect(50, 210, 63, 190); B.fillRect(117, 210, 63, 190); B.fillStyle = '#141020'; B.fillRect(113, 210, 4, 190);   // the elevator
  B.save(); B.translate(115, 300); B.rotate(-.12); B.fillStyle = '#ffd23f'; B.fillRect(-58, -16, 116, 32); B.strokeStyle = '#141020'; B.lineWidth = 2; B.strokeRect(-58, -16, 116, 32); B.fillStyle = '#141020'; B.font = 'bold 15px Impact, sans-serif'; B.textAlign = 'center'; B.fillText(LANG === 'fr' ? 'EN PANNE' : 'OUT OF ORDER', 0, 6); B.textAlign = 'left'; B.restore();
  if (SET_AFTER) for (const [x, y] of [[300, 470], [760, 500], [560, 520]]) { B.fillStyle = 'rgba(154,255,58,.75)'; B.beginPath(); B.ellipse(x, y, 34, 8, 0, 0, 7); B.fill(); }   // glowing puddles
  if (SET_AFTER) for (let k = 0; k < 5; k++) { B.fillStyle = 'rgba(200,235,250,.85)'; B.save(); B.translate(640 + k * 60, 500 - (k % 2) * 14); B.rotate(k); B.fillRect(-5, -2, 10, 4); B.restore(); } };   // broken flasks
}
// ---- flashback sets: a real little place for every scene of a silent film --------------------------------------------------
function filmSet(B, kind, t) { B.fillStyle = '#d8d0c0'; B.fillRect(0, 0, 960, 400); B.fillStyle = '#a89a88'; B.fillRect(0, 400, 960, 140);
  if (kind === 'park') { limb(B, [[180, 400], [190, 200]], 18, '#6a5a48'); for (let k = 0; k < 5; k++) { B.fillStyle = '#8a8070'; B.beginPath(); B.arc(150 + k * 22, 190 - (k % 2) * 30, 50, 0, 7); B.fill(); } limb(B, [[760, 400], [760, 180]], 6, '#3a3a3a'); B.fillStyle = '#3a3a3a'; B.fillRect(740, 168, 40, 14); B.fillStyle = 'rgba(255,250,220,.5)'; B.beginPath(); B.moveTo(744, 182); B.lineTo(776, 182); B.lineTo(820, 400); B.lineTo(700, 400); B.fill();
    for (let k = 0; k < 3; k++) { B.fillStyle = '#9a9080'; B.beginPath(); B.arc(860 + k * 30, 380, 10, 0, 7); B.fill(); B.fillRect(854 + k * 30, 388, 12, 14); } }   // a tree, a lamppost, other kids playing far off
  else if (kind === 'alley') { for (let y = 0; y < 400; y += 22) for (let x = (y / 22 % 2) * 30; x < 960; x += 60) { B.fillStyle = (x + y) % 120 ? '#b0a494' : '#a09484'; B.fillRect(x, y, 58, 20); } B.fillStyle = '#5a5248'; B.fillRect(80, 260, 70, 140); B.fillRect(810, 300, 60, 100); B.fillStyle = '#d8d0c0'; B.fillRect(400, 60, 160, 90); }   // a brick alley, bins
  else if (kind === 'street') { for (let x = 0; x < 960; x += 160) { B.fillStyle = '#b8b0a0'; B.fillRect(x + 10, 120, 140, 280); B.fillStyle = '#8a8274'; for (let k = 0; k < 6; k++) B.fillRect(x + 24 + (k % 2) * 64, 140 + ((k / 2) | 0) * 80, 40, 50); }
    const on = Math.sin(t * 12) > 0; poly(B, [[600, 400], [610, 340], [700, 330], [760, 340], [780, 400]], '#5a5a5a'); B.fillStyle = on ? '#ffffff' : '#7a7a7a'; B.fillRect(676, 316, 18, 14); }   // a street at night, a police car with its lamp
  else if (kind === 'prison') { B.fillStyle = '#8a8478'; B.fillRect(0, 0, 960, 400); for (let k = 0; k < 16; k++) limb(B, [[60 + k * 56, 0], [60 + k * 56, 540]], 6, '#3a3a3a'); B.fillStyle = '#3a3a3a'; B.fillRect(0, 60, 960, 10); B.fillRect(0, 330, 960, 10); }   // bars right across the frame
  else if (kind === 'corridor') { B.fillStyle = '#9a9488'; B.fillRect(0, 0, 960, 400); B.fillStyle = 'rgba(255,250,220,.4)'; B.beginPath(); B.moveTo(700, 0); B.lineTo(900, 0); B.lineTo(960, 400); B.lineTo(620, 400); B.fill(); for (let k = 0; k < 6; k++) limb(B, [[40 + k * 40, 0], [40 + k * 40, 400]], 5, '#3a3a3a'); }   // a prison corridor, light at the far end
  else if (kind === 'salon') { for (let x = 60; x < 900; x += 220) { B.fillStyle = '#9a8a70'; B.fillRect(x, 90, 150, 180); B.fillStyle = '#e8e4dc'; B.fillRect(x + 8, 98, 134, 164); } }
  else if (kind === 'flash') { for (let k = 0; k < 12; k++) { B.fillStyle = k % 2 ? '#c8c0b0' : '#b8b0a0'; B.beginPath(); B.moveTo(480, 200); B.arc(480, 200, 900, k * Math.PI / 6, (k + 1) * Math.PI / 6); B.fill(); } }   // the magazines' flashbulbs
  else if (kind === 'catwalk') { B.fillStyle = '#bab2a2'; B.fillRect(0, 0, 960, 400); poly(B, [[300, 400], [660, 400], [560, 250], [400, 250]], '#e8e0d0'); for (let k = 0; k < 10; k++) { B.fillStyle = '#7a7266'; B.beginPath(); B.arc(40 + k * 90, 380, 18, 0, 7); B.fill(); } }   // the catwalk, the crowd
  else if (kind === 'mirror') { B.fillStyle = '#b8b0a2'; B.fillRect(0, 0, 960, 400); }
  else { for (let x = 0; x < 960; x += 80) { B.fillStyle = 'rgba(80,70,60,.4)'; B.fillRect(x, 120, 50, 280); } } }
const OSCAR_SETS = ['park', 'alley', 'alley', 'street', 'prison', 'corridor'], CALVE_SETS = ['salon', 'flash', 'catwalk', 'salon', 'mirror', 'corridor'];
// the kids of Oscar's old gang: street kids in caps, not Villen-Hüüs's soldiers
const KIDS = [0, 1, 2].map(k => { const L = makeGoonLook('trooper', 300 + k); L.helm = 'cap'; L.skin = ['#e0b090', '#c88a62', '#a86a4a'][k]; L.top = ['#8a6a4a', '#5a6a8a', '#7a4a4a'][k]; L.wpn = 'paws'; L.b = BONES(.85, {}); return L; });

