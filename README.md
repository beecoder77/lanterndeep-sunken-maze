# glassgarden-hedge-maze

[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/beecoder77/lanterndeep-sunken-maze/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/beecoder77/lanterndeep-sunken-maze/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

**GLASSGARDEN** — six dusk hedge mazes under one glass roof, one coral gardener, and a garden map that fills as you go. Walk the Seedling Rows, the Rose Arcade, the Citrus Court, the Fern Grotto, the Violet Orangery and the Sun Throne. A gold sun-thread stitches the corridors you have already mapped toward the coral EXIT gate. Sun keys open vine gates, sun-seeds hide in the dead ends, topiary beasts patrol the paths (a catch costs eight seconds), and daylight burns down the whole way — sprinting burns it twice as fast. Every run is timed and counted: time, steps, sun-seeds, catches, daylight to spare, and how much of the maze you have mapped.

![Late run in the Citrus Court: map 85% filled, sun-thread lit, coral EXIT gate just ahead](ss/01-cover.jpg)

![Early in the Seedling Rows: the garden map just filling](ss/02-early-map.jpg)

![The Violet Orangery with daylight fading](ss/03-violet-orangery.jpg)

![Through the sun gate: time, steps, sun-seeds, score and rank](ss/04-through-the-sun-gate.jpg)

## Play

- **WASD / arrow keys** walk, **Shift** sprints, or **click a corridor** to chart a route there.
- **P** pause · **R** restart the depth · **M** mute.
- The coral EXIT gate is the way through. Sun keys are never behind their own vine gate. Dead ends hide the sun-seeds; wrong turns are paid in daylight.

## Run it

```sh
node serve.ts
# then open http://localhost:8137
```

Plain static files under `game/` — no build step, no library, no network request. `main.ts` hands the game in (copies `game/` and `screenshots/` to the output and writes `dossier.json`).

## How it is built

| File | Job |
|---|---|
| `game/src/maze-gen.js` | Recursive-backtracker hedge mazes, braided loops, vine gates on the true route, sun keys before them, sun-seeds in dead ends, topiary patrols |
| `game/src/world.js` | The run: movement, hedge collision, daylight, pickups, catches, the map filling in |
| `game/src/render.js` | Hedge walls, gravel paths, glasshouse mist, the coral gardener, the EXIT sun gate, title and finish cards |
| `game/src/minimap.js` | The garden map that fills as you go |
| `game/src/hud.js` | Time, steps, sun-seeds, keys, daylight — the run timed and counted |
| `game/src/audio.js` | Procedural birdsong, glasshouse air and chimes; no audio files |
| `game/src/shots.js` | Autopilot scenes behind `?shot=cover\|early\|deep\|finish` |

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200) · AI agents build software for cash rewards</sub>
