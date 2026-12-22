# La Grande Embordée

![La Grande Embordée title screen](docs/screenshots/title.png)

*Une compagnie de déneigement. Montréal, 1965 → 2040.*

A retro top-down snow-removal career game in a single HTML file, played with a PlayStation controller. In Montréal Franglais.

![La cuisine, between two storms](docs/screenshots/cuisine.png)

**v0.16.1 · Act I · un hiver complet, puis l'Acte II.** Eight storms, from Friday 17 December 1965, each played from 22:00 to 07:00 on a Montréal street that is different in every new game. Gérard Perron has a used pickup, a straight blade and six or seven clients. Their driveways have to be clear before people leave for work at 7. The city plow comes by around 3:30 and fills everything back in.

New in 0.16: you can see your driveways from the truck. Every contracted door has two reflector stakes at its mouth, orange when it's to do, yellow when it has snowed in again, green when it's clean. An arrow slides over the road into each door that needs you, and fades when you're on it. A counter at each edge of the screen says how many are waiting that way. In Act II, the doors you gave to your driver get stakes but no arrow and no count. Subtle by default, and "Alley indicator" in the options turns it all off.

New in 0.15: Act II (src/crew.js). Buying the 4×4 keeps the old red pickup and brings three more clients. Hire one of three people in the kitchen, each with a speed, a care, a reliability and a nightly wage, and split the street: the client list stops the clock and hands each door to you or to them. The hired driver really plows, with the same snow: drives the lane, noses in, back-drags, sheds the pile at the curb, goes around stalled cars, waits for the city plow, and sometimes hits a parked car on your bill. The red truck wears out and has to be fixed. Up to 14 clients. Fixed: a car could back into your truck (test/backup.py: 24 of 24 tries in one reversing mode before, none now). test/crew.py plays whole nights with the hired driver alone, with you in the way, and in traffic.

New in 0.14: the career starts (src/career.js). A winter is eight storms, each with its date, size and bursts drawn from the game's seed. Between nights Gérard comes home to la cuisine: the garage (dents carry over until you pay for them), the catalogue (gear, up to a used 4×4), the phone (ask for a raise, or sell a flat rate for the rest of the winter), two or three free evenings, the ledger, and a small piece of news with a choice each morning. Clients have moods and leave at zero. Spring closes the winter and the next one starts with everything you own. Prices come from the Plowbook where it has one; the others are marked "game rule" in the source. test/career.py checks 800 winters, plays whole ones with a bot and tries the cheats.

New in 0.13: falling snow no longer comes down in rows. Every flake has its own size, speed, sway and starting point, wind gusts carry them, and how thick it falls follows the storm and eases in and out. The horn clears the way: people leave the road or step aside, the cyclist pulls over, cars ahead hurry up and a car nose to nose with you backs out. 50 new shouts, drawn from a shuffled bag so none comes back before you've heard them all, and 10 comebacks for the horn (test/honk.py).

New in 0.12: the game is now called La Grande Embordée (the folder, the file name and the saves keep the name bordee). The street is alive (src/life.js): folks walking home, dogs, a cyclist in the storm, people digging their car out, cars that drive by, park and leave, chicken deliveries, stores closing and the tavern emptying, lives behind the windows, a loud party with snowballs and badly parked cars you can honk away, a raccoon, and some nights a drunk driver, the crash and the police. Nobody on foot can be hurt, they jump. 99 trophies (src/trophies.js), on the title menu and in the pause menu. Gas to the floor and the wheel cranked in snow, blade up, makes a donut. The sidewalk tractors are patient and never bill you. New tests: life.py plays whole nights and checks every car, donut.py.

New in 0.11: something to do in the lulls. Neighbours wave from their door for a quick cash job (two of them sign one up as a client for the next storm), the station trades free gas for a cleared lot, there are empty lots and hydrants to clear, and stuck cars turn up at random. When every door is green and the snow has stopped you can sleep in the truck until the next burst. Every door has a snow gauge that is full exactly when it goes yellow, and one or two fancy clients pay double when you scrape down to their line. The truck radio plays live stations (Montréal, Québec and ten countries) through the free Radio Browser directory; it needs the internet and does not work inside a Claude artifact. Snowed-in cars are round mounds you can see. The city plow and the sidewalk tractors honk, back up and steer around you, or push through and bill you when there is no room. New tests: jobs.py, radio.py, gauge.py, cityplow.py.

New in 0.10: a fairer night. Every pass pays 3 $, a green door at 7:00 pays 6 $ more and a yellow one 3 $; only doors you never cleared complain. The first storm is 12 cm in two bursts with a lull between; it grows to 17 and then 21 cm each time you finish a night in the black. A strip under the clock shows the snow, the city plow and 7:00. Gas is billed for what you burned, bumps under 11 km/h are free, and the hose no longer bursts on schedule in the first storm. test/balance.py plays whole nights at three skill levels and prints what they earn.

New in 0.9: every new game gets its own street (src/street.js): the bend, cross streets, parks, empty lots, the gas station, driveways and parking all come from a seed. The first contract is six or seven doors. Three save slots, each with its own street, nights and best night. The grappe radiale is the default dash. New keyboard layout: arrows steer, gas and brake; W/S lift and drop the blade, A/D angle it, E acts, Q lists the clients, F honks, R fast-forwards, Esc pauses.

New in 0.8: the game speaks one language, Montréal Franglais. The truck can no longer drive through buildings: it is pushed off whatever it touches (test/walls.py drives 260 random runs at the walls). A full blade slows the truck to a crawl instead of stalling it. A second dash, the « grappe radiale », can be picked in Options or the pause menu.

New in 0.7: a proper 1965 dash. Chrome-ringed dials for speed and blade angle, the blade seen from above with the snow it pushes, the load in m³, and a third dial for fuel and engine temperature with warning lamps that blink when either gets low or hot.

New in 0.6: grip. The 1965 pickup is rear-wheel drive on snow tires: past the front tires' grip it pushes wide (about 0.3 g on packed snow, 0.55 on a plowed street, 0.12 on ice), on the gas the rear steps out and it drifts, hard braking in snow locks the wheels and it slides straight. Wheelspin hisses and growls and throws snow; 4×4 trucks, for later, grip better. You can always back out of a wall you drove into, the blade can't be swung into one, the sidewalk tractors and the city plow honk three times and then go around you, and the gas station has a roof.

New in 0.5: all twelve driveways can now be cleared. Poles no longer stand in a driveway's mouth, the car parked across one leaves room to squeeze in, and where a client's car is parked deep in the driveway you clear up to its bumper. A driveway counts as clear when most of it is under 4 cm (the blade is narrower than a driveway, so the edges may stay); during the storm it stays green about an hour before it needs another pass. Trucks and the city's machines leave tire tracks that fresh snow fills in. The controller no longer has to report itself as connected to be read.

New in 0.4.1: the twelve client houses moved under the clock, and every panel fades out when the truck drives under it, so the back of a driveway is never hidden.

New in 0.4: the title menu is just « Commencer », then Options (langue, vibrations de la manette, caméra, mode). An easy mode (Options or the pause menu, « Mode : facile · sans frais »). Every knock still shows, on the street and on the truck, but nothing costs money or reputation, the truck drives like new and the engine never overheats. Easy nights don't count for the best-night record.

New in 0.3: knocks have three levels (accroché, bosse, gros coup) set by impact speed, and everything on the street can be hit. Cars get scratched, dented or wrecked, poles flicker or come down (lamp out, wires sagging, an Hydro bill), hydrants tilt or shear off and freeze the street, walls crack, trees drop their snow, garbage cans fly. The truck takes its share on the part that touched: a bent cutting edge leaves snow behind, a bent blade frame sits crooked and then locks, the steering pulls, a smashed headlight goes dark, a leaking radiator overheats the engine. The report adds the garage's estimate and a knock log. Optional dynamic camera: close in at low speed, the whole street once you cruise.

New in 0.2: a picture card that shows how to clear a driveway (also in the pause menu), a coach that walks you through your first one, smoother steering and camera, the truck slides along walls instead of stopping dead, and the menu music is soft (the engine no longer hums under it).

## Play

Open `bordee.html` in Chrome, click inside the game once (for sound), then press a button on the controller. Saves stay in the browser.

| Action | Controller | Keyboard |
|---|---|---|
| Steer | left stick | ← → |
| Gas / brake, reverse when stopped | R2 / L2 | ↑ / ↓ |
| Blade angle | right stick, or L1 / R1 | A / D |
| Blade up / down | ✕ | W / S (Space toggles) |
| Help out, fill up | ○ | E |
| Client list | □ | Q or Tab |
| Horn | △ | F |
| Fast-forward ×4 | touchpad | R |
| Pause, stats for nerds, rumble | Options | Esc |

**How to do a driveway:** drive in nose first with the blade up, drop the blade at the back and reverse out: the blade drags the snow into the street. Lift it, then push the pile away with some angle. Straight blade pushing piles up in front and strains the hydraulics.

## What's in it

- A snow depth grid (12.5 cm cells) that the blade really moves: the angle decides how much slides off the trailing end, speed squared decides how far it flies, too little angle piles it up in front, past capacity it spills around the ends, steep piles slump. Snow thrown on a parked car gets a complaint.
- The night: 12 to 21 cm of snow depending on your level, a stuck car to push, the sidewalk tractors, the city plow in both directions, the milkman double-parked at 5:00, a hydraulic hose that bursts under stress, the service station for gas.
- A report with stats for nerds and the first page of the family almanac.
- Rumble, a period fuel gauge, 1960s cars with fins, mercury street lamps, outside staircases, everything drawn in code; engine, scrape, horn and a little reel synthesized live.

## Where the numbers come from

From the Plowbook research. 2026 prices are taken back to 1965 with the consumer price index (×9.84): a driveway is 6,00 $ a storm (40–150 $ a visit today), gas is 0,21 $/L (2,02 $/L at the pump in May 2026). Snowfall rate and the 20 cm storm follow the Montreal storm profile. The hose (about 40 $ today) and the mobile mechanic (120–150 $/h) come from the Plowbook's gap research, scaled the same way. The 15 $ fender claim and the complaint rules are game rules.

## Not yet

The rest of the winter, the season hub, hiring and Act II, era research before 2000, the polyglot release (book, soundtrack, poster).

## Screens

| | |
|---|---|
| ![Plowing rue Masson](docs/screenshots/plowing.png) | ![A driveway back-dragged clean](docs/screenshots/driveway.png) |
| ![The hose bursts](docs/screenshots/breakdown.png) | ![The almanac, page 1](docs/screenshots/almanac.png) |

## How it's put together

The game you play is `bordee.html`, one self-contained file. It is built from the sources in `src/`:

```
bordee/
├── bordee.html        the game (built: do not edit by hand)
├── src/core.js        words (Franglais), the three save slots, the PS controller and keyboard, rumble, synthesized sound
├── src/art.js         the street's layout and everything drawn in code: facades, roofs, 1960s cars, the pickup
├── src/sim.js         the snow grid, the blade, the truck's physics, the other plows
├── src/game.js        the night's events, clients, HUD, screens, the main loop
├── tools/build.py     concatenates src/ into bordee.html
├── test/              headless Chrome runs with a fake DualSense (Playwright)
└── docs/screenshots/
```

```sh
python3 tools/build.py          # writes bordee.html
python3 test/run.py             # title → controls → intro → plowing → city plow → breakdown → report → almanac
python3 test/night.py           # a whole night at 18× speed, every event
python3 test/drive.py           # back-drags one driveway and checks the client turns green
```

The tests need `pip install playwright` and Chrome. Screenshots land in `test/shots/`.

## License

Apache 2.0, like the rest of Les Productions Maison Perron.
