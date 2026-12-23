# La Grande Embordée

<img src="docs/screenshots/affiche.jpg" width="360" align="right" alt="The poster: Gérard on the running board with his shovel up, Louise on the roof with a pot on her head, Thérèse at the wheel, and the City's plow looming behind them">

*Une business de déneigement. Montréal, 1965 → 2040.*

**v1.0.1 · Act I, II, III.** A retro top-down snow-removal career game in a single HTML file, in Montréal Franglais, made for a PlayStation controller.

You start in the winter of 1965 with a used pickup, a straight blade, eighteen dollars and six or seven driveways on one street. People leave for work at 7. The City plow comes by around 3:30 and fills everything back in. Seventy-five winters later your family might be running a company in eight cities, or you might have sold it, or closed it with the whole street watching.

## One file, four things

It's the same file under four names. Rename it and it becomes something else.

| | |
|---|---|
| **[Jouer](release/La_Grande_Embordee.html)** | the game |
| **[Le livre](release/La_Grande_Embordee.pdf)** | 53 pages: the story, how to play, how it was made |
| **[La musique](release/La_Grande_Embordee.mp3)** | the album, 15 tunes, 20 minutes |
| **[L'affiche](release/La_Grande_Embordee.png)** | the poster, 1200 × 1800 |

Just the game, without the rest (1.3 MB): [`bordee.html`](bordee.html). Some mail filters don't like files that are several things at once; share a link instead. Some music players show the wrong length.

What changed, version by version: [docs/CHANGELOG.md](docs/CHANGELOG.md). The real history on the fridge, and its sources: [docs/HISTOIRE.md](docs/HISTOIRE.md).

## Play

Open it in Chrome, click inside the game once (for sound), then press a button on the controller. Saves stay in the browser.

| Action | Controller | Keyboard |
|---|---|---|
| Steer | left stick | ← → |
| Gas / brake, reverse when stopped | R2 / L2 | ↑ / ↓ |
| Blade down / up | ✕ | W / S (Space toggles) |
| Blade angle | right stick, or L1 / R1 | A / D |
| Help out, fill up | ○ | E |
| Client list | □ | Q or Tab |
| Horn | △ | F |
| Fast-forward | touchpad | R |
| 2×4 / 4×4 | R3 | T |
| Change tab in the garage and the catalogue | L1 / R1 | Z / C |
| Debug panel (debug game only) | L3 or Create | G |
| Pause, stats for nerds, options | Options | Esc |

**A driveway:** drive in nose first with the blade up, drop it at the back, reverse out. Lift, then push the pile along the curb with some angle. A straight blade in a deep pile strains the hydraulics until the hose goes.

**Paper stops the clock, metal doesn't.** The kitchen, the ledger and the cards are paper. The dash is metal.

## What's in it

- **Snow that moves.** A grid of 12.5 cm cells: the blade's angle decides how much slides off, speed how far it flies, and steep piles slump.
- **Act I, the machinery.** Eight trucks in three sizes, sixteen pieces that move between them, a garage that costs days as well as cash.
- **Act II, somebody helps.** Three ways to grow: a driver for your other truck, Gaétane who does the stairs on foot, or two subcontractors.
- **Act III, the company.** Contracts and bids, a dispatch desk, staff, three strategies, other cities.
- **75 winters.** Real snowfall until 2015, prices that follow, trucks, tools and kitchens for each period, three generations, three endings.
- **Coney Island.** Signs that contradict each other, cones that guard nothing, construction sites that outlive everybody, potholes, and from 2005 on, wild turkeys who own the street.
- **99 trophies**, 15 tunes, live radio from around the world, and a cat.

| | |
|---|---|
| ![The kitchen, January 1967](docs/screenshots/cuisine.png) | ![Plowing at night, 1965](docs/screenshots/plowing.png) |
| ![The garage: a blade in the air](docs/screenshots/garage.png) | ![Coney Island, 2015](docs/screenshots/coney-island.png) |
| ![The turkeys have priority](docs/screenshots/dindes.png) | ![March 13, 1989, 2:57](docs/screenshots/ciel-vert.png) |
| ![The fridge: one clipping per winter](docs/screenshots/frigo.png) | ![The catalogue: eight trucks](docs/screenshots/catalogue.png) |
| ![The dispatch desk](docs/screenshots/desk.png) | ![The parade of the old Sicard](docs/screenshots/parade.png) |
| ![Summer: lawns and tomatoes](docs/screenshots/ete.png) | ![The title screen](docs/screenshots/title.png) |

## Where the numbers come from

From the Plowbook, the research dossier written before the game. Today's prices are taken back to 1965 with the consumer price index (÷ 9.84). Game rules without a source are marked as such in the notes.

Bots played it before people did: 1,526 full nights for v0.18, then checks for each version. For 1.0, on the same street with the same trucks, the three ways to grow earn between 164 $ and 198 $ a night.

## How it's put together

```
bordee/
├── bordee.html          the game (built: do not edit by hand)
├── release/             the same file under four names
├── src/                 about forty modules, joined in the order given in tools/build.py
├── tools/build.py       src/ → bordee.html
├── tools/release/       build.sh: poster, album, book, then the four-in-one file
├── test/                headless Chrome with a fake DualSense (rig.py, pilot.js)
└── docs/
```

```sh
python3 tools/build.py            # writes bordee.html
python3 test/qa18.py              # each test file runs by itself; needs playwright and Chrome
python3 test/fuzz.py 500 1        # random hands on every screen
tools/release/build.sh 1.0        # the release kit
```

## License

Apache 2.0, like the rest of Les Productions Maison Perron.
