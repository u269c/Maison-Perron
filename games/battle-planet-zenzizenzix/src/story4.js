// =====================================================================
// STORY, WORLD 4 — Zombimare. Villen-Hüüs leaves gear no. 4 in the church with Prêtre-o-Dame; the warriors wade
// through the marsh and the cemetery; the choir; the priest's defeat, his little confession, the police.
// Funny and child-friendly: a silly villain who happens to wear a cassock.
// =====================================================================
const ZOMB = {
  amiral: { arrive: [['Un marais. Enfin de l’eau ! Elle est verte et elle me regarde, mais c’est de l’eau.', 'J’ai navigué sur sept mers. Celle-ci a des yeux.'], ['A marsh. Water at last! It’s green and it’s looking at me, but it’s water.', 'I’ve sailed seven seas. This one has eyes.']], church: [['Une église. Je retire mon chapeau. Et je sors mon sabre.'], ['A church. I take off my hat. And draw my sabre.']], mercy: [['Allumez une bougie pour moi, mon père. Une seule. Je ne suis pas difficile.'], ['Light a candle for me, Father. Just one. I’m easy to please.']] },
  marge: { arrive: [['Des squelettes ? J’en ai vu danser dans mes concerts. Ceux-là ont moins de rythme.', 'Ça sent la vase. Ça me rappelle ma première tournée.'], ['Skeletons? I’ve seen them dance at my concerts. These ones have less rhythm.', 'Smells of mud. Takes me back to my first tour.']], church: [['UN ORGUE ! ÇA SE BRANCHE OÙ ?'], ['AN ORGAN! WHERE DOES IT PLUG IN?']], mercy: [['T’AS PEUR DU NOIR ? MOI, JE FAIS LES ÉCLAIRAGES. JE T’INSTALLE UN SPOT. GRATUIT.'], ['SCARED OF THE DARK? I DO LIGHTING. I’LL RIG YOU A SPOTLIGHT. FREE.']] },
  cyborg: { arrive: [['Humide. Ma lave n’aime pas ça. Moi non plus.', 'Des squelettes. Fragiles. Comme mes vases.'], ['Damp. My lava hates it. So do I.', 'Skeletons. Fragile. Like my vases.']], church: [['Beaucoup de bougies. Je peux toutes les allumer. D’un coup.'], ['Lots of candles. I can light them all. At once.']], mercy: [['Tu as peur du noir. Moi, je brille. Je viendrai.'], ['You’re scared of the dark. I glow. I’ll visit.']] },
  papi: { arrive: [['De mon temps, les marais restaient tranquilles. Et les morts aussi.', 'J’ai des genoux qui craquent plus fort que ces squelettes.'], ['In my day, marshes stayed quiet. And so did the dead.', 'My knees creak louder than these skeletons.']], church: [['Je me suis marié dans une église comme ça. La mariée était en retard. Moi aussi.'], ['I got married in a church like this. The bride was late. So was I.']], mercy: [['Allez, mon père. On a tous fait des bêtises. Moi, surtout le mardi.'], ['Come on, Father. We’ve all done silly things. Me, mostly on Tuesdays.']] },
  ruby: { arrive: [['Un marais qui pue et des morts qui marchent. Parfait pour une pochette d’album.', 'Mes bottes vont adorer cette boue. Mes cheveux, beaucoup moins.'], ['A stinking marsh and walking dead. Perfect for an album cover.', 'My boots will love this mud. My hair, much less.']], church: [['Une église pour moi toute seule. Et une acoustique de rêve.'], ['A church all to myself. And dream acoustics.']], mercy: [['Peur du noir ? Viens à mes cours. Avec moi, il y a un éclair toutes les cinq minutes.'], ['Scared of the dark? Come to my lessons. There’s lightning every five minutes.']] },
  spora: { arrive: [['Un marais ! Humide, sombre, plein de pourriture. Nous sommes chez nous. Toutes les quatre mille.', 'Les arbres nous saluent. Nous saluons les arbres.'], ['A marsh! Damp, dark, full of rot. We are home. All four thousand of us.', 'The trees greet us. We greet the trees.']], church: [['Une église. Nous chuchotons. Quatre mille chuchotements, c’est quand même fort.'], ['A church. We whisper. Four thousand whispers is still quite loud.']], mercy: [['Nous prierons pour toi. Quatre mille prières, ça devrait suffire.'], ['We will pray for you. Four thousand prayers should be enough.']] },
  magneto: { arrive: [['Tous ces os… Dommage qu’ils ne soient pas en fer.', 'Ce marais a la force d’un catcheur. Il m’a pris une botte.'], ['All these bones… Shame they’re not iron.', 'This marsh grips like a wrestler. It took my boot.']], church: [['Les cloches sont en bronze. Je les sens vibrer d’ici.'], ['The bells are bronze. I can feel them hum from here.']], mercy: [['Tu as perdu à la loyale. Au catch, on se serre la main après.'], ['You lost fair and square. In wrestling, we shake hands after.']] },
  doc: { arrive: [['Des squelettes debout. Médicalement, c’est très intéressant. Et très mauvais signe.', 'Ne marchez pas dans le vert. Ordre du médecin.'], ['Standing skeletons. Medically fascinating. And a very bad sign.', 'Don’t step in the green. Doctor’s orders.']], church: [['Je compte les sorties de secours. Il n’y en a pas. Évidemment.'], ['Counting the emergency exits. There are none. Of course.']], mercy: [['Tension un peu haute, mon père. Moins d’encens, plus de sommeil.'], ['Blood pressure a bit high, Father. Less incense, more sleep.']] },
  demi: { arrive: [['Pas de crépuscule, ici. Juste la nuit. Mon côté feu fait des heures sup’.', 'Moitié marais, moitié cimetière. Enfin un endroit qui me ressemble.'], ['No dusk here. Just night. My fire side is working overtime.', 'Half swamp, half graveyard. Finally a place like me.']], church: [['Des bougies d’un côté, des ombres de l’autre. Je suis chez moi.'], ['Candles on one side, shadows on the other. I’m home.']], mercy: [['Le noir, c’est juste la moitié de la journée. L’autre moitié revient toujours.'], ['The dark is only half the day. The other half always comes back.']] },
  bernache: { arrive: [['HONK ! (Elle a trouvé un étang. Il est vert. Elle s’en fiche.)', 'HONK ? (Une grenouille la regarde. Elle regarde la grenouille. La grenouille recule.)'], ['HONK! (She found a pond. It’s green. She doesn’t care.)', 'HONK? (A frog stares at her. She stares at the frog. The frog backs off.)']], church: [['honk… (Elle chuchote. C’est une église, quand même.)'], ['honk… (She whispers. It is a church, after all.)']], mercy: [['HONK. (Elle lui pince le bout de la soutane. C’est un pardon.)'], ['HONK. (She nips the hem of his cassock. That means forgiven.)']] },
  raccoon: { arrive: [['Un marais plein de trucs à fouiller ! Bon, ça bouge un peu. Mais quand même !', 'Mon réacteur n’aime pas l’humidité. Moi non plus. On a ça en commun.'], ['A marsh full of stuff to rummage! OK, it moves a bit. Still!', 'My rocket pack hates the damp. So do I. We have that in common.']], church: [['Un tronc à aumônes ! Je ne touche à rien. Promis. Presque.'], ['An alms box! I won’t touch it. Promise. Almost.']], mercy: [['La nuit, c’est mon quart, mon père. Je vous fais visiter. Le noir est plein de trésors.'], ['Night’s my shift, Father. I’ll show you around. The dark is full of treasures.']] },
  soldier: { arrive: [['Marais, zéro visibilité, ennemis morts-vivants. Exercice classique à Valcartier.', 'Jean-Louis Carnage, au rapport. Les squelettes, eux, ne font pas de rapport.'], ['Swamp, zero visibility, undead hostiles. Standard drill back at Valcartier.', 'Jean-Louis Carnage, reporting. The skeletons don’t report.']], church: [['Silence radio dans l’église. Je respecte. Puis je charge.'], ['Radio silence in church. I respect that. Then I charge.']], mercy: [['À l’armée, on monte la garde chacun son tour. Cette nuit, mon père, c’est moi.'], ['In the army we take turns on watch. Tonight, Father, it’s my turn.']] }
};
const ZOMB_STORY = {
  intro: [['NAR', 'Pendant ce temps. Zombimare, une planète où même les marais ont la chair de poule.', 'Meanwhile. Zombimare, a planet where even the swamps have goosebumps.'],
    ['VH', 'Ils ont battu Oscar. ET Calve-Hair. Mon père, vous êtes mon dernier espoir.', 'They beat Oscar. AND Calve-Hair. Father, you are my last hope.'],
    ['VH', 'Enfin… un de mes derniers. J’en ai plusieurs.', 'Well… one of my last. I have several.'],
    ['VH', 'Madame ! Le rouage n° 3, vous l’avez récupéré, chez ces deux-là ?', 'Madame! Gear no. 3: did you get it back from those two?'],
    ['MMF', 'Classé, Monseigneur.', 'Filed, my Lord.'],
    ['MMF', '(Elle le glisse dans son sac à main. Discrètement.)', '(She slips it into her handbag. Quietly.)'],
    ['VH', 'Voici le n° 4, mon père. Gardez-le comme une relique.', 'Here is no. 4, Father. Guard it like a relic.'],
    ['PRE', 'Sous la grande cloche, Monseigneur. Personne n’ose toucher à ma cloche.', 'Under the great bell, my Lord. Nobody dares touch my bell.'],
    ['VH', 'Et si deux vieilles reliques viennent sonner à la porte, mon père ?', 'And if two old relics come knocking, Father?'],
    ['PRE', 'Je les bénirai, Monseigneur. Avec mes pieds.', 'I shall bless them, my Lord. With my feet.'],
    ['PRE', 'Et Monseigneur… en partant, vous laisserez une petite lumière allumée ?', 'And my Lord… when you go, will you leave a little light on?'],
    ['VH', 'Une QUOI ?', 'A WHAT?'],
    ['MMF', '@note', 'Rouage n° 4 : sous la cloche. Point faible : le noir.', 'Gear no. 4: under the bell. Weak spot: the dark.']],
  pretre: [['PRE', 'Silence dans l’église ! Je fais la quête… et je rends la monnaie en coups de pied !', 'Silence in church! I’m passing the plate… and giving change in kicks!'],
    ['PRE', 'Le rouage ? Sous la cloche. Mais d’abord : le sermon.', 'The gear? Under the bell. But first: the sermon.']],
  down: [['PRE', 'Assez… assez ! Je capitule. Mes pieds n’en peuvent plus.', 'Enough… enough! I give up. My feet can’t take any more.'],
    ['PRE', 'Vous voulez savoir pourq—', 'You want to know wh—']],
  sit: ['On sait, on sait. On s’assoit. Allez-y, mon père.', 'We know, we know. We’re sitting. Go ahead, Father.'],
  shy: ['PRE', '… C’est un peu gênant.', '… It’s a bit embarrassing.'],
  film: [['Prêtre-o-Dame, sept ans.', 'Prêtre-o-Dame, age seven.'], ['(Il faisait nuit. Il fait toujours nuit, ici.)', '(It was night. It’s always night here.)']],
  light: ['… On peut allumer une lumière ?', '… Can we turn on a light?'],
  after: [['PRE', 'Petit, j’avais une peur bleue du noir.', 'As a boy, I was terrified of the dark.'],
    ['PRE', 'Alors je suis devenu prêtre. Pour avoir le droit d’allumer des bougies partout.', 'So I became a priest. Priests get to light candles everywhere.'],
    ['PRE', 'Mais ici, il fait toujours nuit. Et Villen-Hüüs m’a promis le jour. Avec son horloge.', 'But here it’s always night. And Villen-Hüüs promised me daylight. With his clock.'],
    ['PRE', 'Alors j’ai bricolé mon crucifix-lampe de poche. Désolé pour vos yeux.', 'So I rigged up my flashlight crucifix. Sorry about your eyes.']],
  police: [['POL', 'Prêtre-o-Dame, vous êtes en état d’arrestation pour éblouissement aggravé.', 'Prêtre-o-Dame, you are under arrest for aggravated dazzling.'],
    ['POL', 'Et vous deux, vos papiers. On a eu un incident à Bouldaire.', 'And you two, ID please. We had an incident on Bouldaire.'],
    ['POL', 'Et quelqu’un aurait vu mon stylo ?', 'Also, has anyone seen my pen?'],
    ['PRE', 'Le rouage est sous la cloche. Soulevez-la… doucement.', 'The gear is under the bell. Lift it… gently.'],
    ['PRE', 'Puis-je au moins garder mon encensoir ?', 'May I at least keep my censer?'],
    ['POL', 'Non, mon père. Défense de fumer en cellule.', 'No, Father. No smoking in the cells.']],
  end: [['Rouage n° 4 récupéré. Madame Metal Face garde toujours le n° 3. Et ses notes.', 'Gear no. 4 recovered. Madame Metal Face still has no. 3. And her notes.']],
  endLine: ['Sous la cloche, il y avait aussi ça : « Rouage n° 5 : Éprouvette. Sous-sol 6. »', 'Under the bell there was this too: “Gear no. 5: Éprouvette. Basement 6.”']
};
function buildZombi(aId, bId, seed) {
  const r = rngOf(seed ^ 0x2A4B), first = r() < .5 ? 'A' : 'B', second = first === 'A' ? 'B' : 'A', idOf = w => w === 'A' ? aId : bId, L = (w, fr, en) => ({ who: w, fr, en });
  const pickV = (w, key) => { const v = (ZOMB[idOf(w)] || ZOMB.soldier)[key], i = Math.floor(r() * v[0].length); return { who: w, fr: v[0][i], en: v[1][i] }; };
  const W = arr => arr.map(([w, fr, en]) => L(w, fr, en));
  const intro = ZOMB_STORY.intro.map(noteL);
  const arrive = [pickV(first, 'arrive'), pickV(second, 'arrive')];
  const church = [pickV(second, 'church'), pickV(first, 'church')];
  const pretre = [...W(ZOMB_STORY.pretre), retortLine(first, idOf(first), ['mon père', 'Father'])];
  const down = [...W(ZOMB_STORY.down), talker({ who: first, fr: ZOMB_STORY.sit[0], en: ZOMB_STORY.sit[1] }, aId, bId), L(...ZOMB_STORY.shy)], film = ZOMB_STORY.film.map(([fr, en], i) => ({ who: 'NAR', card: i === 0, fr, en })), light = [talker({ who: second, fr: ZOMB_STORY.light[0], en: ZOMB_STORY.light[1] }, aId, bId)], after = [...W(ZOMB_STORY.after), pickV(first, 'mercy'), pickV(second, 'mercy')];
  const police = [...W(ZOMB_STORY.police), { who: second, fr: 'On viendra vous voir. Avec une veilleuse.', en: 'We’ll come and visit. With a night light.' }];
  const end = [{ who: 'NAR', fr: ZOMB_STORY.end[0][0], en: ZOMB_STORY.end[0][1] }, talker({ who: first, fr: ZOMB_STORY.endLine[0], en: ZOMB_STORY.endLine[1] }, aId, bId)];
  tagIns(intro, /Here is no\. 4/, 4, '#1a1a1a'); tagIns(police, /under the bell\. Lift it/, 4, '#e8d0b8');
  return { intro, arrive, church, pretre, down, film, light, after, police, end };
}
let STORY4 = null;

// ---- cutscenes ------------------------------------------------------------------------------------------------------
function stageChurch(B, t) {
  B.fillStyle = '#6a6864'; B.fillRect(0, 0, 960, 400); for (let y = 0; y < 400; y += 24) for (let x = (y / 24 % 2) * 28; x < 960; x += 56) { B.fillStyle = (x + y) % 112 ? '#74726e' : '#5e5c58'; B.fillRect(x, y, 54, 22); }
  for (const x of [120, 400, 680]) { B.fillStyle = '#0e0e10'; B.beginPath(); B.moveTo(x - 4, 320); B.lineTo(x - 4, 120); B.arc(x + 50, 120, 54, Math.PI, 0); B.lineTo(x + 104, 320); B.closePath(); B.fill();
    for (let r = 0; r < 24; r++) for (let c = 0; c < 8; c++) { const px = x + c * 12.5, py = 70 + r * 10.5; if (py < 120 && Math.hypot(px + 6 - x - 50, py + 5 - 120) > 50) continue; B.fillStyle = (r * 7 + c * 3) % 9 === 0 ? '#4ad828' : ['#e8e8e0', '#b8b8b0', '#8a8a86', '#d0d0c8'][(r + c * 2) % 4]; B.fillRect(px + 1, py + 1, 10.5, 8.5); } }
  for (const x of [60, 340, 620, 900]) { B.fillStyle = '#4a4844'; B.fillRect(x - 18, 0, 36, 400); B.fillStyle = 'rgba(255,255,255,.12)'; B.fillRect(x - 12, 0, 4, 400); }
  B.fillStyle = '#a8a49c'; B.fillRect(0, 400, 960, 140); for (let x = 0; x < 960; x += 60) { B.fillStyle = 'rgba(40,40,40,.25)'; B.fillRect(x, 400, 2, 140); } B.fillStyle = '#3a3a3a'; B.fillRect(0, 440, 960, 50); B.fillStyle = '#c8a040'; B.fillRect(0, 440, 960, 2); B.fillRect(0, 488, 960, 2);
  for (let k = 0; k < 9; k++) { const x = 40 + k * 110; B.fillStyle = '#c8a040'; B.fillRect(x, 330, 3, 70); B.fillStyle = '#f4f0e8'; B.fillRect(x - 3, 314, 9, 18); B.fillStyle = `rgba(255,240,170,${.8 + Math.sin(t * 12 + k) * .2})`; B.beginPath(); B.ellipse(x + 1.5, 308, 3, 6, 0, 0, 7); B.fill(); }
}
function stageMarshCut(B, t) { sky(B, '#1a1a1c', '#2a2a2c', '#4a4a48', 380); B.fillStyle = '#f4f4ee'; B.beginPath(); B.arc(720, 90, 40, 0, 7); B.fill();
  for (let x = -40; x < 1000; x += 170) { B.fillStyle = '#141414'; B.beginPath(); B.moveTo(x - 30, 400); B.lineTo(x - 8, 120); B.lineTo(x - 30, 60); B.lineTo(x + 34, 60); B.lineTo(x + 12, 120); B.lineTo(x + 34, 400); B.closePath(); B.fill(); for (let k = 0; k < 6; k++) { B.strokeStyle = '#3a3a38'; B.lineWidth = 2; B.beginPath(); B.moveTo(x + k * 9 - 20, 80); B.quadraticCurveTo(x + k * 9 - 18, 140, x + k * 9 - 22, 170 + (k * 13) % 50); B.stroke(); } }
  B.fillStyle = '#4a4844'; B.fillRect(0, 380, 960, 160); for (let k = 0; k < 8; k++) { B.fillStyle = '#2a3a22'; B.beginPath(); B.ellipse(80 + k * 120, 440 + (k % 3) * 25, 40, 8, 0, 0, 7); B.fill(); B.fillStyle = '#4ad828'; B.beginPath(); B.ellipse(74 + k * 120, 438 + (k % 3) * 25, 18, 3, 0, 0, 7); B.fill(); } }
function buildZombiIntro(st) { const lines = st.intro;
  return [{ style: 3, floor: 400, lines, draw(B, F, t, li, lt, S) { stageChurch(B, t); const cur = lines[li] || {}, leave = S.leave !== undefined ? S.T - S.leave : -1;
    drawRig(F, 300, 470, 1, CS * 1.15, PRETRE, cur.who === 'PRE' ? POSES.chat(t) : li >= 2 ? POSES.salute(t) : POSES.idle(t, 2), t, { shout: cur.who === 'PRE', vx: 0 }); S.anchor.PRE = [300, 470 - 250];
    if (leave < 1.2) { const vx = 600 + Math.max(0, leave) * 300; drawRig(F, vx, 460, leave > 0 ? 1 : -1, CS * 1.05, VILLEN, leave > 0 ? POSES.walk(t, 1.4) : cur.who === 'VH' ? POSES.chat(t) : POSES.idle(t, 1), t, { shout: cur.who === 'VH', gear: li < 2, cane: li >= 2 }); S.anchor.VH = [vx, 460 - 175];
      drawRig(F, vx + 90, 460, -1, CS, MADAME, cur.who === 'MMF' ? POSES.check(t) : POSES.idle(t, 7), t, {}); S.anchor.MMF = [vx + 90, 460 - 90];
      const bagAt = lines.findIndex(l => /handbag/.test(l.en || '')); if (bagAt >= 0 && li >= bagAt - 1) { const bx = vx + 70, by = 410; poly(F, [[bx - 16, by], [bx + 16, by], [bx + 20, by + 26], [bx - 20, by + 26]], '#6a2a7a'); F.strokeStyle = '#3a1a4a'; F.lineWidth = 3; F.beginPath(); F.arc(bx, by, 11, Math.PI, 0); F.stroke();   // her handbag
        if (li === bagAt) { const u = Math.min(1, lt / 1.2); gearShape(F, bx, by - 30 + u * 34, 8, t, '#ffd86a', .6 * (1 - u)); } } }
    const n4 = lines.findIndex(l => l.ins === 4); if (li >= n4 && n4 >= 0) gearShape(F, 330, 470 - 120, 6, t, '#ffd86a', .6); }, on(l, i, S) { if (i === lines.length - 1) S.leave = S.T + 1.2; } }]; }
function buildPretreEnd(st) { const shots = [];
  shots.push({ dim: .78, style: 3, floor: 400, lines: st.down, cam: [null, null, { on: ['A', 'B'], z: 1.5 }], draw(B, F, t, li, lt, S) { stageChurch(B, t); const cur = st.down[li] || {}; drawRig(F, 590, 470, -1, CS * 1.15, PRETRE, POSES.kneel(t), t, { shout: cur.who === 'PRE' }); S.anchor.PRE = [590, 470 - 180];
    if (li >= 2) pairSitting(F, S, cur, t); else { S.anchor.A = hero(F, 'A', 320, 470, 1, POSES.guard(t, 1), t); S.anchor.B = hero(F, 'B', 180, 482, 1, POSES.guard(t, 2), t); } } });
  shots.push({ style: 3, floor: -999, lines: [st.film[0]], film: true, cardOnly: true, minDur: 0, draw(B) { B.fillStyle = '#0c0a08'; B.fillRect(0, 0, 960, 540); } });
  shots.push({ style: 3, floor: -999, lines: [st.film[1]], film: true, minDur: 2.6, draw(B, F, t, li, lt, S) { B.fillStyle = '#050505'; B.fillRect(0, 0, 960, 540);   // the film is pitch black: two little eyes blink in it
    if (Math.sin(t * 1.7) < .85) { F.fillStyle = '#f4f4ee'; F.beginPath(); F.ellipse(450, 280, 9, 13, 0, 0, 7); F.ellipse(500, 280, 9, 13, 0, 0, 7); F.fill(); F.fillStyle = '#050505'; F.beginPath(); F.arc(452 + Math.sin(t) * 3, 284, 4, 0, 7); F.arc(502 + Math.sin(t) * 3, 284, 4, 0, 7); F.fill(); } } });
  shots.push({ style: 3, floor: 400, lines: st.light, cam: [{ on: 'B', z: 2.3 }], draw(B, F, t, li, lt, S) { stageChurch(B, t); B.fillStyle = 'rgba(0,0,0,.55)'; B.fillRect(0, 0, 960, 540); drawRig(F, 590, 470, -1, CS * 1.15, PRETRE, POSES.kneel(t), t, {}); S.anchor.PRE = [590, 290];
    pairSitting(F, S, st.light[li] || {}, t); } });
  st.after.forEach(l => { if (/crucifix/i.test(l.en || '')) l.flash = true; });   // the crucifix: a white flash
  shots.push({ style: 3, floor: 400, lines: st.after, spot: [450, 400, 340], draw(B, F, t, li, lt, S) { stageChurch(B, t); const cur = st.after[li] || {};
    lr(F, 444, 432, 12, 38, '#f4ecd8'); lr(F, 436, 466, 28, 6, '#c8a040'); F.fillStyle = '#ffd86a'; F.beginPath(); F.ellipse(450 + Math.sin(t * 11) * 1.5, 422, 5, 10, 0, 0, 7); F.fill(); F.fillStyle = '#fff6d8'; F.beginPath(); F.ellipse(450, 425, 2, 5, 0, 0, 7); F.fill();   // the candle he lit drawRig(F, 590, 470, -1, CS * 1.15, PRETRE, POSES.kneel(t), t, { shout: cur.who === 'PRE', cross: li === 3 ? .6 + Math.sin(t * 6) * .3 : 0 }); S.anchor.PRE = [590, 470 - 180];
    if (li < 4) pairSitting(F, S, cur, t); else { S.anchor.A = hero(F, 'A', 300, 470, 1, talkPose(t, cur.who, 'A', POSES.idle(t, 1)), t); S.anchor.B = hero(F, 'B', 180, 482, 1, talkPose(t, cur.who, 'B', POSES.idle(t, 2)), t); } } });
  shots.push({ light: 'police', style: 3, floor: 400, lines: st.police, draw(B, F, t, li, lt, S) { stageChurch(B, t); const cur = st.police[li] || {}, walk = Math.min(1, S.T / 1.6), px = 1060 - walk * 300;
    drawRig(F, px, 470, -1, CS, POLICE[0], walk < 1 ? POSES.walk(t, 1) : cur.who === 'POL' ? POSES.chat(t) : POSES.idle(t, 3), t, { shout: cur.who === 'POL' }); drawRig(F, px + 80, 476, -1, CS, POLICE[1], walk < 1 ? POSES.walk(t + .3, 1) : POSES.salute(t), t, {}); S.anchor.POL = [px, 470 - 150];
    drawRig(F, 590, 470, -1, CS * 1.15, PRETRE, li >= 1 ? (cur.who === 'PRE' ? POSES.chat(t) : POSES.idle(t, 2)) : POSES.kneel(t), t, { shout: cur.who === 'PRE' }); S.anchor.PRE = [590, 470 - (li >= 1 ? 250 : 180)];
    if (li >= 1) gearShape(F, 214, 400, 9, t, '#ffd86a', .8);
    S.anchor.A = hero(F, 'A', 300, 470, 1, talkPose(t, cur.who, 'A', POSES.idle(t, 1)), t); S.anchor.B = hero(F, 'B', 200, 480, 1, talkPose(t, cur.who, 'B', POSES.idle(t, 2)), t); } });
  shots.push(pageShot(3, 400, stageChurch, st.end));
  shots.forEach(s => { s.after = true; }); return shots; }
