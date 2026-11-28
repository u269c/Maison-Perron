// =====================================================================
// STORY, WORLD 5 — Éprouvette. Villen-Hüüs leaves gear no. 5 with Dr PaNIC, chemistry professor (Pa + Ni + C); the
// warriors are dropped on the roof of his research facility and fight their way down, floor by floor, to the secret
// lab. No flashback this time: he just likes chemistry. Funny and child-friendly.
// =====================================================================
const PNIC = {
  amiral: { arrive: [['Un toit sans bastingage ! Personne ne passe par-dessus bord, compris ?', 'J’ai abordé des navires plus hauts que ça. Mais pas avec des oiseaux à trois yeux.'], ['A roof with no railing! Nobody goes overboard, understood?', 'I’ve boarded ships taller than this. But not with three-eyed birds.']], lab: [['Un labo secret ? On dirait la cale de mon vieux rafiot. En plus vert.'], ['A secret lab? Looks like the hold of my old tub. Greener.']], mercy: [['Moi aussi, j’ai dit oui à Villen-Hüüs pour un beau bateau neuf. On regrette vite.'], ['I said yes to Villen-Hüüs for a shiny new ship once. You regret it fast.']] },
  marge: { arrive: [['Un toit ! Parfait pour un concert. Dommage pour les oiseaux mutants dans le public.', 'Ça sent le labo. Mes loges sentaient pareil, en 1987.'], ['A roof! Perfect for a concert. Shame about the mutant birds in the crowd.', 'Smells like a lab. My dressing room smelled the same in 1987.']], lab: [['Une blouse qui brille ? Je veux la même pour ma prochaine tournée.'], ['A glowing lab coat? I want one for my next tour.']], mercy: [['TES FILS TRAÎNENT PARTOUT, DOC. JE VIENDRAI TE MONTRER À ENROULER UN CÂBLE.'], ['YOUR CABLES ARE EVERYWHERE, DOC. I’LL COME SHOW YOU HOW TO COIL ONE.']] },
  cyborg: { arrive: [['Six étages. Pas d’ascenseur. Je descends. Par le plancher.', 'Oiseaux à trois yeux. Je les fixe avec deux. Ils clignent avant moi.'], ['Six floors. No elevator. I’m going down. Through the floor.', 'Three-eyed birds. I stare with two. They blink first.']], lab: [['Ça brille. Ça bouillonne. Comme chez moi.'], ['Glowing. Bubbling. Like home.']], mercy: [['Je te ferai un bol. Pour tes expériences.'], ['I’ll make you a bowl. For your experiments.']] },
  papi: { arrive: [['De mon temps, les labos n’avaient pas de souris en kimono.', 'Six étages à descendre ? Mes genoux ont déjà porté plainte.'], ['In my day, labs didn’t have mice in kimonos.', 'Six floors down? My knees have already filed a complaint.']], lab: [['La chimie, j’en ai fait au collège. J’ai fait exploser le lavabo.'], ['I did chemistry at school. I blew up the sink.']], mercy: [['Il me rappelle mon prof de chimie. Lui aussi, il criait beaucoup.'], ['He reminds me of my chemistry teacher. He shouted a lot too.']] },
  ruby: { arrive: [['Des oiseaux mutants. Enfin un public à ma hauteur.', 'Pas de rambarde ? J’adore. Je saute toujours dans la foule.'], ['Mutant birds. Finally an audience worthy of me.', 'No railing? Love it. I always dive into the crowd.']], lab: [['Un savant fou. Mon premier batteur était pareil.'], ['A mad scientist. My first drummer was just like him.']], mercy: [['Moi aussi, j’aime les expériences. Jouer de la guitare sous l’orage, par exemple.'], ['I like experiments too. Like playing guitar in a thunderstorm.']] },
  spora: { arrive: [['Un laboratoire ! Nous aimons la science. La science nous a déjà mises dans un bocal.', 'Les fourmis géantes nous regardent. Nous ne sommes PAS un goûter.'], ['A laboratory! We love science. Science once put us in a jar.', 'The giant ants are looking at us. We are NOT a snack.']], lab: [['Ce savant a mis un de nos cousins sous microscope. Nous n’oublions pas.'], ['This scientist put one of our cousins under a microscope. We do not forget.']], mercy: [['Nous lui pardonnons. Sauf pour le microscope.'], ['We forgive him. Except for the microscope.']] },
  magneto: { arrive: [['Des pièces de nickel partout ? Je vais les attirer avant lui.', 'Le toit est en tôle. J’aime bien ce toit.'], ['Nickel coins everywhere? I’ll pull them in before he does.', 'The roof is sheet metal. I like this roof.']], lab: [['Une canne en carbone. Pas magnétique. C’est de la triche.'], ['A carbon cane. Not magnetic. That’s cheating.']], mercy: [['Au catch aussi, on fait ça pour l’amour du sport. Respect. Mais tu perds.'], ['In wrestling we do it for love of the sport too. Respect. But you lose.']] },
  doc: { arrive: [['Un vrai labo ! Si on se blesse, au moins, il y aura des pansements.', 'Ces mutants auraient besoin d’un bilan de santé. Et d’un coiffeur.'], ['A real lab! If we get hurt, at least there’ll be plasters.', 'These mutants need a check-up. And a haircut.']], lab: [['Protactinium ? Ne touchez à rien qui brille. Ordre du médecin.'], ['Protactinium? Don’t touch anything that glows. Doctor’s orders.']], mercy: [['Je te tricote une blouse neuve, docteur. Celle-là est toute froissée.'], ['I’ll knit you a new lab coat, doctor. That one’s all creased.']] },
  demi: { arrive: [['Pas de rambarde. Moitié vertige, moitié courage.', 'Tout est en couleurs vives, ici. Moi, je préfère moitié-moitié.'], ['No railing. Half vertigo, half nerve.', 'Everything’s bright colours here. I prefer half and half.']], lab: [['Il éteint la lumière ? Parfait. Je suis à moitié nuit.'], ['He turns off the lights? Perfect. I’m half night.']], mercy: [['Moitié savant, moitié fou. Garde la bonne moitié, docteur.'], ['Half scientist, half mad. Keep the good half, doc.']] },
  bernache: { arrive: [['HONK ! (Elle a vu des oiseaux à trois yeux. Elle est vexée de n’en avoir que deux.)', 'HONK ? (Un homme-oiseau la regarde. Elle le regarde. Il recule.)'], ['HONK! (She saw three-eyed birds. She is offended she only has two.)', 'HONK? (A man-bird stares at her. She stares back. He backs off.)']], lab: [['HONK !!! (Elle a vu la blouse qui brille. Elle veut la mordre.)'], ['HONK!!! (She saw the glowing coat. She wants to bite it.)']], mercy: [['HONK. (Elle lui pince quand même le mollet. Pour la science.)'], ['HONK. (She pinches his calf anyway. For science.)']] },
  raccoon: { arrive: [['Un labo plein de bocaux et de trucs qui brillent ! C’est Noël !', 'Mon réacteur et les toits sans rambarde, on est de bons amis.'], ['A lab full of jars and glowing things! It’s Christmas!', 'My rocket pack and roofs with no railing are good friends.']], lab: [['Je prends le gros bocal vert. Personne ne le saura.'], ['I’m taking the big green jar. Nobody will know.']], mercy: [['T’as pas un produit contre les puces, doc ? C’est pour un ami. Moi.'], ['Got anything for fleas, doc? Asking for a friend. Me.']] },
  soldier: { arrive: [['Largage sur le toit ! Personne regarde en bas ! … J’ai regardé en bas.', 'Six étages, pas d’ascenseur. Parfait. À l’armée, l’ascenseur, c’était moi.'], ['Roof drop! Nobody look down! … I looked down.', 'Six floors, no elevator. Perfect. In the army, I WAS the elevator.']], lab: [['Cible en blouse blanche, armée de pièces de monnaie. On a vu pire.'], ['Target in a white coat, armed with coins. We’ve seen worse.']], mercy: [['Rompez, docteur. La prison a une salle de chimie. Sans chimie.'], ['Dismissed, doctor. The prison has a chemistry room. With no chemicals.']] }
};
const PANIC_STORY = {
  intro: [['NAR', 'Pendant ce temps. Éprouvette, une planète où même la pluie fait des expériences.', 'Meanwhile. Éprouvette, a planet where even the rain runs experiments.'],
    ['MMF', 'Monseigneur est occupé. C’est mardi. Voici le rouage n° 5.', 'My Lord is busy. It’s Tuesday. Here is gear no. 5.'],
    ['PAN', 'Au sixième sous-sol ! L’ascenseur est en panne : personne n’y descendra jamais !', 'Six floors down! The elevator’s broken: nobody will ever get there!'],
    ['MMF', '@note', 'Rouage n° 5 : sous-sol 6. Réparer l’ascenseur.', 'Gear no. 5: basement 6. Fix the elevator.'],
    ['MMF', '@note', 'Point faible : … ?', 'Weak spot: … ?'],
    ['PAN', 'Et si ces vieux guerriers venaient le chercher ?', 'And if those old warriors come for it?'],
    ['MMF', 'Ils viendront.', 'They will.'],
    ['PAN', 'Mes bébés s’en occuperont ! Oiseaux, fourmis, serpents, souris… et vampires. Des amours.', 'My babies will handle it! Birds, ants, snakes, mice… and vampires. Darlings, all of them.']],
  roof: [['NAR', 'Trois jours plus tard. Sur le toit des laboratoires PaNIC.', 'Three days later. On the roof of PaNIC Labs.'],
    ['PAN', 'Hein ?! Des visiteurs sur mon toit ? SANS RENDEZ-VOUS ?!', 'Huh?! Visitors on my roof? WITHOUT AN APPOINTMENT?!'],
    ['PAN', 'VOUS N’ATTEINDREZ JAMAIS MON LABO SECRET !!! AMUSEZ-VOUS BIEN À MOURIR ENTRE LES PATTES DE MES BÉBÉS !', 'YOU’LL NEVER REACH MY SECRET LAB!!! ENJOY DYING AT THE HANDS OF MY BABIES!'],
    ['PAN', 'Les oiseaux ! ATTAQUEZ ! … S’il vous plaît !', 'Birds! ATTACK! … Please!']],
  pan: [['NAR', 'Pendant ce temps, dans l’escalier de service…', 'Meanwhile, on the service stairs…'],
    ['PAN', 'Personne… ne m’a vu… courir. Parfait. Le génie, ça se mérite.', 'Nobody… saw me… run. Perfect. Genius is earned.']],
  panic: [['PAN', 'Six étages ! À PIED ! Je suis… impressionné. Non. TERRIFIÉ. Non. Impressionné.', 'Six floors! ON FOOT! I’m… impressed. No. TERRIFIED. No. Impressed.'],
    ['PAN', 'Leçon numéro un : le nickel, ça fait mal. Leçon numéro deux : la canne aussi.', 'Lesson one: nickel hurts. Lesson two: so does the cane.']],
  down: [['PAN', 'Temps mort ! Temps mort ! J’abandonne ! Ma blouse est toute froissée.', 'Time out! Time out! I give up! My lab coat is all creased.']],
  ask: [['A', 'Bon. On s’assoit. Vas-y : enfance triste ? Visiteur en cape ? On est prêts.', 'Right. We’re sitting. Go on: sad childhood? Visitor in a cape? We’re ready.']],
  after: [['PAN', 'Oh, pas besoin d’une leçon d’histoire.', 'Oh, no need for a history lesson here.'], ['PAN', 'J’aime juste la chimie, c’est tout. Des fois, c’est plate de même.', 'I just like chemistry, that’s all. Sometimes it’s just boring like that.'],
    ['B', '… C’est tout ? Même pas un petit film ? On avait apporté du maïs soufflé !', '… That’s it? Not even a little film? We brought popcorn!'],
    ['PAN', 'Non. Villen-Hüüs m’a offert un labo. Avec des tubes neufs. Vous auriez dit non ?', 'No. Villen-Hüüs gave me a lab. With brand-new test tubes. Would you have said no?']],
  police: [['POL', 'On a pris l’escalier. Six étages. Toujours pas de stylo.', 'We took the stairs. Six floors. Still no pen.'], ['POL', 'Docteur PaNIC, vous êtes arrêté pour expériences sans permis.', 'Dr PaNIC, you’re under arrest for experimenting without a license.'],
    ['PAN', 'Tenez. Le rouage n° 5. Attention, il est encore chaud.', 'Here. Gear no. 5. Careful, it’s still warm.'],
    ['PAN', 'Je peux garder ma blouse ? Elle brille dans le noir. Pratique, en cellule.', 'May I keep my lab coat? It glows in the dark. Handy in a cell.'],
    ['POL', 'Accordé. Le prêtre de la cellule d’à côté va être ravi.', 'Granted. The priest in the next cell will be thrilled.']],
  end: [['Rouage n° 5 récupéré.', 'Gear no. 5 recovered.']],
  why: [['A', 'Elle leur donne les rouages… puis elle nous dit où ils sont. Pourquoi ?', 'She hands them the gears… then tells us where they are. Why?'],
    ['B', 'Peut-être qu’on ne la poursuit pas. Peut-être qu’on est ses livreurs.', 'Maybe we’re not chasing her. Maybe we’re her delivery service.']],
  meanwhile: ['Pendant ce temps, dans l’astéroïde… C’est mardi.', 'Meanwhile, in the asteroid… It’s Tuesday.'],
  lair: [['VH', 'Un : à moi. Neuf : à moi. Deux, quatre, cinq : à ces deux-là.', 'One: mine. Nine: mine. Two, four, five: those two.'],
    ['VH', 'Et le trois… Madame ? Où est le trois ?', 'And three… Madame? Where is three?'],
    ['MMF', 'Classé, Monseigneur.', 'Filed, my Lord.'],
    ['MMF', '(Elle sourit. Cette fois, il l’a vu.)', '(She smiles. This time, he notices.)']]
};
function buildPanic(aId, bId, seed) {
  const r = rngOf(seed ^ 0x5A5C), first = r() < .5 ? 'A' : 'B', second = first === 'A' ? 'B' : 'A', idOf = w => w === 'A' ? aId : bId;
  const pickV = (w, key) => { const v = (PNIC[idOf(w)] || PNIC.soldier)[key], i = Math.floor(r() * v[0].length); return { who: w, fr: v[0][i], en: v[1][i] }; };
  const W = arr => arr.map(a => { const l = noteL(a); if (l.who === 'A') l.who = first; else if (l.who === 'B') l.who = second; return talker(l, aId, bId); });
  const panic = [...W(PANIC_STORY.panic), retortLine(first, idOf(first), ['Doc', 'Doc'])];
  const intro5 = tagIns(W(PANIC_STORY.intro), /Here is gear no\. 5/, 5, '#1a1a1a');
  const police5 = null; void police5;
  return { intro: intro5, roof: W(PANIC_STORY.roof), pan: W(PANIC_STORY.pan), arrive: [pickV(first, 'arrive'), pickV(second, 'arrive')], lab: [pickV(second, 'lab'), pickV(first, 'lab')], panic,
    down: [...W(PANIC_STORY.down), ...W(PANIC_STORY.ask)], after: [...W(PANIC_STORY.after), pickV(first, 'mercy'), pickV(second, 'mercy')],
    police: tagIns([...W(PANIC_STORY.police), talker({ who: second, fr: 'On viendra te voir. Avec un kit de chimie. Celui pour enfants.', en: 'We’ll come and visit. With a chemistry set. The kids’ one.' }, aId, bId)], /^Here\. Gear no\. 5/, 5, '#f0d8c0'),
    end: [{ who: 'NAR', fr: PANIC_STORY.end[0][0], en: PANIC_STORY.end[0][1] }, ...W(PANIC_STORY.why), { who: 'NAR', fr: PANIC_STORY.meanwhile[0], en: PANIC_STORY.meanwhile[1] }], lair: W(PANIC_STORY.lair) };
}
let STORY5 = null;
// in play, Dr PaNIC's balloons point at him
{ const _an = anchorOf; anchorOf = who => { if (who !== 'PAN') return _an(who); const o = WORLD.panic; if (!o) return [700, 160]; const [x, y] = toInk(o.x, o.z, o.y + 140); return [x, Math.max(70, y)]; }; }

// ---- cutscenes ------------------------------------------------------------------------------------------------------
function stageLab(B, t) { B.fillStyle = '#8ae0b8'; B.fillRect(0, 0, 960, 400); for (let y = 0; y < 400; y += 48) { B.fillStyle = 'rgba(255,255,255,.35)'; B.fillRect(0, y, 960, 2); } B.fillStyle = '#e83a3a'; B.fillRect(0, 30, 960, 12); B.fillStyle = '#2a7af0'; B.fillRect(0, 50, 960, 8);
  for (let x = 60; x < 960; x += 300) { B.fillStyle = '#2a2a5a'; B.fillRect(x, 120, 220, 8); for (let k = 0; k < 10; k++) { const col = ['#c84a3a', '#5ab85a', '#4a7ac8', '#e8c040'][k % 4]; B.fillStyle = 'rgba(220,230,230,.8)'; B.fillRect(x + 10 + k * 21, 90, 12, 30); B.fillStyle = col; B.fillRect(x + 11 + k * 21, 104, 10, 16); } }
  B.fillStyle = '#e83a8a'; B.fillRect(380, 250, 200, 150); B.fillStyle = `rgba(154,255,58,${.85 + Math.sin(t * 3) * .1})`; B.beginPath(); B.ellipse(480, 250, 96, 16, 0, 0, 7); B.fill();
  for (let k = 0; k < 6; k++) { const u = (t * .5 + k * .17) % 1; B.fillStyle = `rgba(200,255,140,${1 - u})`; B.beginPath(); B.arc(420 + k * 24, 246 - u * 80, 4 + u * 4, 0, 7); B.fill(); }
  B.fillStyle = '#f8fcff'; B.fillRect(0, 400, 960, 140); for (let x = 0; x < 960; x += 48) for (let y = 400; y < 540; y += 28) if (((x / 48) + (y - 400) / 28) % 2 < 1) { B.fillStyle = '#8adcec'; B.fillRect(x, y, 48, 28); } }
function stageRoof(B, t) { sky(B, '#2a98f0', '#6ac4fc', '#ace4ff', 400); for (let x = 0; x < 960; x += 40) { const h = 60 + (x * 37 % 90); B.fillStyle = ['#ff6a8a', '#ffb03a', '#5ad0a8', '#8a7aff', '#ffd23f'][(x / 40) % 5]; B.fillRect(x, 380 - h, 34, h); }
  B.fillStyle = '#8a8ab0'; B.fillRect(0, 380, 960, 160); B.fillStyle = '#141020'; B.fillRect(0, 380, 960, 3); B.fillStyle = '#ffc840'; B.fillRect(700, 250, 140, 130); B.fillStyle = '#141020'; B.fillRect(745, 290, 50, 90);
  B.font = 'bold 34px serif'; B.fillStyle = '#141020'; B.fillText('PaNIC LABS', 63, 203); B.fillStyle = '#ff3aa8'; B.fillText('PaNIC LABS', 60, 200); }
function dropShip(F, x, y, t) { F.save(); F.translate(x, y); F.fillStyle = '#d8dce8'; F.beginPath(); F.ellipse(0, 0, 150, 34, 0, 0, 7); F.fill(); F.strokeStyle = '#1a140e'; F.lineWidth = 3; F.stroke();
  F.fillStyle = '#8ad8ff'; F.beginPath(); F.ellipse(0, -24, 60, 30, 0, Math.PI, 0); F.fill(); F.stroke(); for (let k = -3; k <= 3; k++) { F.fillStyle = Math.sin(t * 8 + k) > 0 ? '#ffd23f' : '#8a8270'; F.beginPath(); F.arc(k * 38, 6, 6, 0, 7); F.fill(); }
  F.fillStyle = 'rgba(255,240,180,.25)'; F.beginPath(); F.moveTo(-50, 30); F.lineTo(50, 30); F.lineTo(120, 380); F.lineTo(-120, 380); F.closePath(); F.fill(); F.restore(); }
// the World 5 pan: a cross-section of PaNIC Labs, roof to level −6, the camera sliding down with him on the stairs
const LABFLOORS = [{ fr: '−1 · FOURMIS', en: '−1 · ANTS', c: '#f8fcff' }, { fr: '−2 · SERPENTS', en: '−2 · SNAKES', c: '#f4fff0' }, { fr: '−3 · SOURIS', en: '−3 · MICE', c: '#fff4f8' },
  { fr: '−4 · VAMPIRES', en: '−4 · VAMPIRES', c: '#6a3a8a' }, { fr: '−5 · EXPLOSIFS', en: '−5 · EXPLOSIVES', c: '#fff0a0' }, { fr: '−6 · LABO SECRET', en: '−6 · SECRET LAB', c: '#3a3a7a' }];
const LABFH = 450, LABPAN = 6 * LABFH;   // floor height in the section; total travel
function labCreatures(F, k, y0, t, look) {   // one gag per floor; look: the creatures turn to watch him pass
  const fy = y0 + LABFH - 40, dir = look ? 1 : -1;
  switch (k) {
    case 0: for (let j = 0; j < 4; j++) { const x = 120 + j * 150 + Math.sin(t * 2 + j) * 10; F.fillStyle = '#c83a2a'; for (const [dx, r] of [[-26, 14], [0, 18], [30, 15]]) { F.beginPath(); F.arc(x + dx * dir, fy - 30, r, 0, 7); F.fill(); }   // giant ants carrying a sugar cube
      F.strokeStyle = '#141020'; F.lineWidth = 3; for (let l = 0; l < 3; l++) { F.beginPath(); F.moveTo(x - 10 + l * 12, fy - 22); F.lineTo(x - 18 + l * 12 + Math.sin(t * 9 + l) * 5, fy); F.stroke(); } F.fillStyle = '#ffffff'; F.fillRect(x - 14, fy - 76, 28, 24); } break;
    case 1: F.strokeStyle = '#3ac850'; F.lineWidth = 16; F.lineCap = 'round'; for (let j = 0; j < 3; j++) { F.beginPath(); for (let u = 0; u <= 20; u++) { const x = 110 + j * 210 + u * 7, y = fy - 12 - Math.sin(u * .6 + t * 4 + j) * 14; u ? F.lineTo(x, y) : F.moveTo(x, y); } F.stroke(); }   // snakes doing the wave
      F.lineCap = 'butt'; break;
    case 2: for (let j = 0; j < 5; j++) { const x = 110 + j * 120, bow = look ? .5 : 0; F.save(); F.translate(x, fy); F.rotate(bow * dir * .5); F.fillStyle = '#a8a8b8'; F.beginPath(); F.ellipse(0, -30, 20, 30, 0, 0, 7); F.fill(); F.beginPath(); F.arc(0, -70, 16, 0, 7); F.fill();   // samurai mice, bowing as he runs past
      F.beginPath(); F.arc(-12, -84, 8, 0, 7); F.arc(12, -84, 8, 0, 7); F.fill(); F.fillStyle = '#ff3a6a'; F.fillRect(-16, -78, 32, 5); F.strokeStyle = '#d8d8e8'; F.lineWidth = 3; F.beginPath(); F.moveTo(18, -40); F.lineTo(40, -90); F.stroke(); F.restore(); } break;
    case 3: for (let j = 0; j < 3; j++) { const x = 150 + j * 200; F.fillStyle = '#141020'; F.beginPath(); F.moveTo(x, fy - 120); F.lineTo(x - 50, fy); F.lineTo(x + 50, fy); F.fill(); F.fillStyle = '#f0e8f8'; F.beginPath(); F.arc(x, fy - 120, 18, 0, 7); F.fill();   // vampires, waving hello
      F.strokeStyle = '#141020'; F.lineWidth = 6; F.beginPath(); F.moveTo(x + 20, fy - 90); F.lineTo(x + 46, fy - 130 + Math.sin(t * 10 + j) * 10); F.stroke(); F.fillStyle = '#ff3aa8'; F.fillRect(x - 8, fy - 118, 4, 3); F.fillRect(x + 4, fy - 118, 4, 3); } break;
    case 4: for (let j = 0; j < 6; j++) { const x = 100 + j * 105, sh = Math.sin(t * 14 + j * 2) * (look ? 4 : 1); F.fillStyle = ['#ff3a6a', '#3ad0ff', '#9aff3a'][j % 3]; F.beginPath(); F.moveTo(x - 24 + sh, fy); F.lineTo(x + 24 + sh, fy); F.lineTo(x + 8 + sh, fy - 50); F.lineTo(x - 8 + sh, fy - 50); F.fill();   // flasks, nervous
      F.fillStyle = '#141020'; F.fillRect(x - 9 + sh, fy - 66, 18, 16); } F.fillStyle = '#141020'; F.font = 'bold 30px Impact, sans-serif'; F.fillText('NE PAS SECOUER', 230, y0 + 150); break;
    case 5: F.fillStyle = '#c8c8e8'; F.fillRect(150, fy - 180, 260, 180); F.fillStyle = '#9aff3a'; for (let j = 0; j < 4; j++) F.fillRect(170 + j * 60, fy - 160, 40, 40 + Math.sin(t * 3 + j) * 10);   // the machine, blinking
      F.fillStyle = Math.sin(t * 6) > 0 ? '#ff3a6a' : '#ffd23f'; F.beginPath(); F.arc(280, fy - 200, 14, 0, 7); F.fill(); break;
  }
}
function labPanShot(L) { return { style: 17, floor: -999, lines: L, minDur: 7.6, cam: 'W', draw(B, F, t, li, lt, S) {
  const u = Math.max(0, Math.min(1, (S.T - .6) / 6)), sc = (u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2) * LABPAN;   // ease in-out
  for (const c of [B, F]) { c.save(); c.translate(0, -sc); }
  stageRoof(B, t); B.fillStyle = '#d8d8f0'; B.fillRect(0, 540, 960, LABPAN); B.fillStyle = '#141020'; B.fillRect(0, 534, 960, 8);
  for (let k = 0; k < 6; k++) { const y0 = 540 + k * LABFH, f = LABFLOORS[k]; B.fillStyle = f.c; B.fillRect(20, y0 + 10, 780, LABFH - 30); B.fillStyle = '#141020'; B.fillRect(0, y0 + LABFH - 22, 960, 22);   // the slab
    B.fillStyle = '#b8b8d8'; B.fillRect(800, y0, 160, LABFH - 22); B.strokeStyle = '#141020'; B.lineWidth = 6; B.beginPath(); for (let s = 0; s <= 8; s++) { const x = k % 2 ? 940 - s * 15 : 820 + s * 15, y = y0 + 20 + s * ((LABFH - 42) / 8); s ? B.lineTo(x, y) : B.moveTo(x, y); } B.stroke();   // the stairwell, zigzag
    B.fillStyle = '#ffd23f'; B.fillRect(40, y0 + 30, 300, 46); B.fillStyle = '#141020'; B.font = 'bold 28px Impact, sans-serif'; B.fillText(f[LANG] || f.en, 52, y0 + 64); }
  const py = sc + 440, k = Math.max(-1, Math.floor((py - 540) / LABFH)), down = u > 0 && u < 1;   // where he is now
  for (let j = 0; j < 6; j++) labCreatures(F, j, 540 + j * LABFH, t, j === k);
  const fr = ((py - 540) / LABFH) % 1, px = py < 540 ? 770 : (k % 2 ? 940 - fr * 120 : 820 + fr * 120);
  const end = 540 + 5 * LABFH + LABFH - 22;   // he lands on −6 and stops by his machine
  const hx = u >= 1 ? 560 : px, hy = u >= 1 ? end : Math.min(end, py + 50);
  if (py > 600) drawRig(F, hx, hy, u >= 1 ? -1 : (k % 2 ? -1 : 1), CS * 1.1, PANIC, down ? POSES.run(t * 1.6) : (L[li] || {}).who === 'PAN' ? POSES.chat(t) : POSES.idle(t, 2), t, { shout: false });
  S.anchor.PAN = [hx, hy - 240 - sc];
  if (sc < 300) { S.anchor.A = hero(F, 'A', 640, 380, 1, POSES.bang(t), t); S.anchor.B = hero(F, 'B', 560, 384, 1, POSES.idle(t, 2), t); }   // up top: knocking on the stair door
  for (const c of [B, F]) c.restore(); } }; }
function buildPanicIntro(st) { const shots = [], L1 = st.intro, L2 = st.roof;
  shots.push({ style: 17, floor: 400, lines: L1, tr: 'fade', draw(B, F, t, li, lt, S) { stageLab(B, t); const cur = L1[li] || {}, leave = S.leave !== undefined ? S.T - S.leave : -1;   // Madame comes alone: "My Lord is busy"
    drawRig(F, 620, 470, -1, CS * 1.1, PANIC, cur.who === 'PAN' ? POSES.chat(t) : POSES.idle(t, 2), t, { shout: cur.who === 'PAN', vx: 0 }); S.anchor.PAN = [620, 470 - 240];
    const walkIn = Math.min(1, S.T / 1.2), mx = leave > 0 ? 340 - leave * 300 : lerp(-60, 340, walkIn);
    if (mx > -80) { drawRig(F, mx, 470, leave > 0 ? -1 : 1, CS, MADAME, walkIn < 1 || leave > 0 ? POSES.walk(t, 1.1) : cur.who === 'MMF' ? POSES.check(t) : POSES.idle(t, 7), t, { smile: /They will|Ils viendront/.test(cur.en || '') }); S.anchor.MMF = [mx, 470 - 92]; }
    if (li >= 1) gearShape(F, li >= 2 ? 594 : 372, 470 - 110, 7, t, '#ffd86a', .6); }, on(l, i, S) { if (i === L1.length - 1) S.leave = S.T + 1.4; } });
  shots.push({ style: 17, floor: 380, lines: L2, minDur: 2.5, tr: 'fade', draw(B, F, t, li, lt, S) { stageRoof(B, t); const T = S.T, sy0 = Math.min(1, T / 1.4), drop = Math.max(0, Math.min(1, (T - 1.4) / .5));
    dropShip(F, 300, -60 + sy0 * 160, t);   // the fancy spacecraft drops them straight into the fight
    const hy = lerp(140, 470, drop * drop); S.anchor.A = hero(F, 'A', 330, hy, 1, drop < 1 ? POSES.idle(t, 1) : POSES.guard(t, 1), t); S.anchor.B = hero(F, 'B', 210, hy + 8, 1, drop < 1 ? POSES.idle(t, 2) : POSES.guard(t, 2), t);
    if (drop >= 1 && drop < 1.01) SHAKE_CUT = Math.max(SHAKE_CUT, .3);
    const run = S.flee !== undefined ? Math.max(0, S.T - S.flee) : 0, px = 640 + Math.min(1, run / .8) * 130;   // he dives into the stair hut
    if (run < .9) { drawRig(F, px, 470, run > 0 ? 1 : -1, CS * 1.1, PANIC, run > 0 ? POSES.walk(t * 1.8, 1.6) : li >= 2 ? POSES.chat(t) : POSES.idle(t, 2), t, { shout: (L2[li] || {}).who === 'PAN' }); }
    S.anchor.PAN = [Math.min(px, 760), 470 - 240];
    if (run > .7) { B.fillStyle = '#ffc840'; B.fillRect(700, 250, 140, 130); F.fillStyle = '#5a3a1a'; F.fillRect(745, 290, 50, 90); F.fillStyle = '#141020'; F.fillRect(785, 330, 6, 6); } },   // the door slams
    on(l, i, S) { if (i === L2.length - 1) S.flee = S.T + .9; } });
  if (st.pan) shots.push(labPanShot(st.pan));
  return shots; }
function buildPanicEnd(st) { const shots = [];
  shots.push({ dim: .78, style: 17, floor: 400, lines: st.down, draw(B, F, t, li, lt, S) { stageLab(B, t); const cur = st.down[li] || {}; drawRig(F, 590, 470, -1, CS * 1.1, PANIC, POSES.kneel(t), t, { shout: cur.who === 'PAN' }); S.anchor.PAN = [590, 470 - 170];
    if (li >= 1) pairSitting(F, S, cur, t, '#c8803a'); else { S.anchor.A = hero(F, 'A', 320, 470, 1, POSES.guard(t, 1), t); S.anchor.B = hero(F, 'B', 180, 482, 1, POSES.guard(t, 2), t); } } });
  shots.push({ style: 17, floor: 400, lines: st.after, draw(B, F, t, li, lt, S) { stageLab(B, t); const cur = st.after[li] || {}; drawRig(F, 590, 470, -1, CS * 1.1, PANIC, li === 0 ? POSES.chat(t) : POSES.kneel(t), t, { shout: cur.who === 'PAN' }); S.anchor.PAN = [590, 470 - (li === 0 ? 240 : 170)];
    pairSitting(F, S, cur, t, '#c8803a'); } });
  shots.push({ light: 'police', style: 17, floor: 400, lines: st.police, draw(B, F, t, li, lt, S) { stageLab(B, t); const cur = st.police[li] || {}, walk = Math.min(1, S.T / 1.6), px = 890 - walk * 130;   // out of the stairs door, out of breath
    drawRig(F, px, 470, -1, CS, POLICE[0], walk < 1 ? POSES.walk(t, 1) : cur.who === 'POL' ? POSES.chat(t) : POSES.idle(t, 3), t, { shout: cur.who === 'POL' }); drawRig(F, px + 80, 476, -1, CS, POLICE[1], walk < 1 ? POSES.walk(t + .3, 1) : POSES.salute(t), t, {}); S.anchor.POL = [px, 470 - 150];
    drawRig(F, 590, 470, -1, CS * 1.1, PANIC, li >= 1 ? (cur.who === 'PAN' ? POSES.chat(t) : POSES.idle(t, 2)) : POSES.kneel(t), t, { shout: cur.who === 'PAN' }); S.anchor.PAN = [590, 470 - (li >= 1 ? 240 : 170)];
    if (li >= 1) gearShape(F, 214, 400, 9, t, '#ffd86a', .8);
    S.anchor.A = hero(F, 'A', 300, 470, 1, talkPose(t, cur.who, 'A', POSES.idle(t, 1)), t); S.anchor.B = hero(F, 'B', 200, 480, 1, talkPose(t, cur.who, 'B', POSES.idle(t, 2)), t); } });
  shots.push(pageShot(17, 400, stageLab, st.end));
  shots.push({ style: 2, floor: 400, lines: st.lair, tr: 'fade', cam: [{ on: 'VH', z: 1.7 }, { on: 'VH', z: 2.1 }, { on: ['VH', 'MMF'] }, { on: ['VH', 'MMF'], z: 1.6 }], draw(B, F, t, li, lt, S) { stageLair(B, t); const cur = st.lair[li] || {};   // to be continued: he counts, and comes up one short
    poly(F, [[300, 440], [660, 440], [640, 470], [320, 470]], '#3a2a3a');
    [[1, 380], [3, 480], [9, 580]].forEach(([n, x]) => { if (n === 3) { F.strokeStyle = '#ffd86a'; F.lineWidth = 2; F.setLineDash && F.setLineDash([4, 4]); F.beginPath(); F.arc(x, 426, 16, 0, 7); F.stroke(); F.setLineDash && F.setLineDash([]); } else gearShape(F, x, 426, 15, 0, '#ffd86a', .3);
      F.fillStyle = '#f4ead8'; F.font = 'bold 13px Impact, sans-serif'; F.textAlign = 'center'; F.fillText(String(n), x, 462); F.textAlign = 'left'; });
    const turn = li >= 2; drawRig(F, 470, 452, turn ? 1 : -1, CS * 1.05, VILLEN, cur.who === 'VH' ? POSES.point(t) : turn ? POSES.look(t) : POSES.idle(t, 1), t, { shout: cur.who === 'VH', cane: true }); S.anchor.VH = [470, 452 - 170];
    drawRig(F, 700, 452, -1, CS, MADAME, li >= 2 ? POSES.idle(t, 7) : POSES.check(t), t, { smile: li >= 3 }); S.anchor.MMF = [700, 452 - 90]; } });
  shots.forEach(s => { s.after = true; }); return shots; }
