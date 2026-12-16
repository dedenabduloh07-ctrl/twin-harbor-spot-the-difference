# Twin Harbor — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/dedenabduloh07-ctrl/twin-harbor-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/dedenabduloh07-ctrl/twin-harbor-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

An entry for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Two pictures, nearly twins. Click every difference you can find in either
picture before the clock runs out. Three hand-painted canvas scenes —
**Harbor Morning** (7 differences), **Garden Market** (9) and
**Night Observatory** (11) — with combo scoring for quick finds in a row,
a limited hint that glows on both pictures, a magnifier lens, synthesized
sound, and full keyboard play (arrows + Enter, `H` hint, `M` magnifier,
`R` restart, `1`–`3` scene). A wrong click costs points and five seconds.

## How it is built

- `game/` — the playable game as static files, no network, no build step.
  Open `game/index.html` in a desktop browser, or serve the folder with any
  static server. Deep links can open a scene mid-hunt, e.g.
  `index.html?scene=2&found=4`.
  - `game/src/scenes.js` — the three pictures as item lists, and each
    difference as an edit that turns the list into its twin.
  - `game/src/paint.js` — one small canvas painter per kind of thing
    (lighthouse, sailboat, market stall, observatory, owl…).
  - `game/src/game.js` — rules, input, scoring, markers, magnifier, HUD.
  - `game/src/audio.js` — tiny WebAudio sounds, no audio files.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the kit's `buildDossier`
  from `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game, taken in headless Chrome
  through the deep-link staging above.

## Run the hand-in locally

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed; see `LICENSE`.
