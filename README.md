# Feather Fugitive — The Great Thanksgiving Jailbreak

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/rizalarkana77/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/rizalarkana77/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Topics:** `makefun` · `game` · `javascript` · `html5` · `canvas` · `thanksgiving` · `turkey` · `runner`

You are the turkey. The farmer wants you on the table.

**Feather Fugitive** is a complete, original turkey escape game that plays
offline in a desktop browser from static files — no network requests, no
assets, no build step. Sprint 1,200 m from the barnyard, through the
kitchen, to the Forest Freedom gate while the farmer chases you with a
pitchfork and a pocketful of carving knives.

## How to play

Open `game/index.html` in a desktop browser (Chrome works great) and press
**RUN FOR IT!**

| Control | Action |
| --- | --- |
| `SPACE` / `↑` / `W` / click / tap | Jump |
| `↓` / `S` | Duck — and hide inside haystacks, crates and pumpkins |
| `←` / `→` (`A` / `D`) | Slow down / sprint |
| `P` | Pause |
| `M` | Mute |

**The chase.** The farmer is always behind you, and the FARMER bar shows
how close he is. He has three moods:

- **CHASE** — he runs you down and throws carving knives in an arc. Jump or
  duck them; near misses earn bonus points.
- **LUNGE** — a red `!` warns you, then he dashes. Sprint to survive it.
- **SEARCH** — duck inside a haystack, crate or pumpkin and he loses your
  trail, stops, and scratches his head while the gap grows back.

**Hazards.** Jump the fences and rolling pins, duck under the oven flames
in the kitchen (they burst on a timer), and mind the puddles — they slow
you down. Every hit costs one of your three feathers; lose them all, or let
the farmer reach you, and you are dinner.

**Pickups.** Corn is +10 score. A **golden feather** gives you a one-hit
shield. A **cranberry jar** slows the farmer for four seconds.

**Win.** Reach the Forest Freedom gate at 1,200 m. Score = distance +
corn × 10 + near misses × 5 + escape and feather bonuses. Your best score
is kept in `localStorage`.

Three zones, each with its own scenery and palette: **The Barnyard** (barn,
silo, fences), **The Kitchen** (ovens, counters, hanging lamps) and **The
Forest Edge** (trees and fireflies). All art is drawn in code on a canvas;
all sound — gobbles, knife whooshes, oven flames, win/lose jingles and a
banjo-style music loop — is synthesized with WebAudio. There are no image
or audio files at all.

## Run it / build the entry

Play directly:

```sh
open game/index.html        # or serve the folder with any static server
```

Build the make.fun entry output (Node 22, standard library only):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library
(`vendor/makefun-game.ts`, copied unchanged from the kit). The build is
deterministic: the course is laid out from a fixed seed, so two runs write
the same bytes.

## Project layout

```
main.ts                  entrypoint: copies game/ + screenshots/, writes dossier.json
vendor/makefun-game.ts   make.fun game library (vendored, unchanged)
game/index.html          the playable game page
game/src/rng.js          seeded RNG (mulberry32) for a reproducible course
game/src/audio.js        synthesized WebAudio SFX + music
game/src/art.js          all canvas art: turkey, farmer, zones, hazards
game/src/game.js         game loop, farmer AI (chase/search/lunge), HUD, screens
screenshots/             4 real renders of the game (title, barnyard, kitchen, escaped)
```

## License

MIT — see [LICENSE](LICENSE).
