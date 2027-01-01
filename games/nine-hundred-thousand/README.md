# Nine Hundred Thousand

*Reasons to keep going.* A retro cyberpunk brawler with a story, in a single HTML file.

![Twelve short takes: a fist fight on the docks, the temple, a gunfight, thermal vision, the arm, the Network, Six, a conversation, a kicked barrel, the raised coat, a new name, and going down](docs/highlights.gif)

**Version 21 · three acts, five endings · in English.** From Les Productions Maison Perron.

You sat down at a card table with four hundred credits and stood up owing nine hundred thousand. Now everyone calls you Nine. Mister Gray owns the debt, Dolores Quay hands out the work, and nineteen contracts stand between you and the door. Pay off a hundred thousand and you get a new name. Whoever owns you that week will want to celebrate.

The game is one HTML file: [`nine-hundred-thousand.html`](nine-hundred-thousand.html) (6 MB). What changed, version by version: [docs/CHANGELOG.md](docs/CHANGELOG.md).

## Play

Open it in Chrome, then press a button on the controller. It was made for an Xbox controller, and the keyboard works too. Three save slots, kept in the browser.

| Action | Xbox controller | Keyboard |
|---|---|---|
| Move, duck | left stick or d-pad | arrows |
| Jump (hold to go higher) | A | Space |
| Roll | hold down + A | ↓ + Space |
| Punch, or shoot with the gun out | X | A |
| Kick | B | D |
| Gun out, gun away | Y | W |
| Unleash the arm (gun away, gauge full) | X then Y | S |
| Next enemy, gun out | RB, or hold + right stick | E, or hold + ← → |
| Head, body or legs, gun out | RT, or hold + right stick | C, or hold + ↑ ↓ |
| Drink from belt 1 or 2 | LB or LT (hold + right stick to choose) | Q or Z (hold + ← → to choose) |
| Block | hold back | hold back |
| Dodge | forward, twice | forward, twice |
| Use a booth or a crate | up | ↑ |
| Eye on or off, change eye | stick click, View | Shift, Tab |
| Pause, stats for nerds | Menu | Esc |

**Wrong buttons?** Some controllers number theirs in their own order. Press C on the main menu to see every button light up, and to teach the game any that are off.

**Reading a fight:** a white mark over somebody's head means a punch is coming, and a red laser shows where a shot will land. Hold back to block. A raised coat stops most of a body shot, and nothing above the collar or below the hem: duck the high ones, jump the low ones.

## What's in it

- **Fights with weight.** Chained punches, kicks that send barrels rolling, parries, and a mechanical arm that empties a street.
- **Gunfights like a jet fighter.** Pick who, pick where, and read the odds. Thirty guns, light and heavy.
- **Five ways of seeing.** X-ray, thermal, ultraviolet, signal, and the next second.
- **Nineteen contracts** over three acts, a debt that gets sold, people who remember what you said, and five endings.
- **The Network.** Two streets you walk through, buried in adverts you can smash.
- **Conversations** with a thread you can scroll back through.
- **Stats for nerds.** Eight pages of graphs, and remarks about how you play that are mostly fair.

| | |
|---|---|
| ![A fist fight on Pier 7](docs/screenshots/fists.jpg) | ![A gunfight at the Stair Temple](docs/screenshots/gunfight.jpg) |
| ![X-ray vision on Velvet Row](docs/screenshots/x-ray.jpg) | ![The public Network](docs/screenshots/network.jpg) |
| ![A conversation with Mio](docs/screenshots/conversation.jpg) | ![The city, a subway map](docs/screenshots/map.jpg) |
| ![The Quiet Mile, in the DMZ](docs/screenshots/temple.jpg) | ![Stats for nerds](docs/screenshots/stats.jpg) |
| ![Going down, in black and white](docs/screenshots/down.jpg) | ![Known as Eight](docs/screenshots/eight.jpg) |

## How it's put together

All the art is drawn by code. Unlike the other games, most of it is drawn ahead of time by Python scripts and baked into the file as images, and the browser adds light, weather, effects and the whole interface. The music and sounds are synthesized live.

```sh
pip install pillow numpy
python3 src/build.py        # writes nine-hundred-thousand.html
```

| | |
|---|---|
| `src/template.html` | input, controller set-up, sound, saves, eyes, pause |
| `src/story.js` | contracts, dialogue, endings |
| `src/action.js` | movement, fighting, bosses, the street |
| `src/flow.js`, `src/death.js` | conversations, the story machine, falling and getting up, names |
| `src/city.js`, `src/net.js` | the map and the shops, the Network |
| `src/stats.js` | stats for nerds |
| `src/art*.py`, `fig.py`, `props.py`, `gear.py`, `assets_more.py` | the drawing code, called by `build.py` |
| `src/faces/`, `src/assets/` | portraits and gear, drawn by earlier scripts |
| `test/` | a simulated controller, every line of dialogue, and a bot that plays the whole story |

```sh
pip install playwright
python3 test/controls.py    # every control, one at a time
python3 test/dialogue.py    # every line fits on the screen
python3 test/playthrough.py # the bot plays from the first contract to an ending
```

Version number: `src/version.txt`.

## License

[Apache License 2.0](LICENSE). The two fonts inside the file, [Chakra Petch](https://github.com/m4rc1e/Chakra-Petch) and [IBM Plex Mono](https://github.com/IBM/plex), are under the [SIL Open Font License](src/fonts). Design and direction by Francis Perron ([@u269c](https://github.com/u269c)).
