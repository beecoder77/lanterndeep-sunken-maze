# lanterndeep-sunken-maze

[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/beecoder77/lanterndeep-sunken-maze/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/beecoder77/lanterndeep-sunken-maze/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

**LANTERNDEEP** — six flooded temple mazes, one lantern, and a map that fills as you go. Carry the flame down through the Flooded Steps, the Coral Vault, the Sunken Library, the Verdigris Halls, the Obsidian Deep and the Drowned Throne. Brass keys open portcullises, tide-shards hide in the dead ends, sentinels patrol the corridors (a catch costs eight seconds), and your oil burns down the whole way — sprinting burns it twice as fast. Every run is timed and counted: time, steps, shards, catches, oil to spare, and how much of the maze your light has charted.

![Mid-run in the Sunken Library: chart half lit, sentinel close, gate burning green](ss/01-cover.jpg)

![Title](ss/02-title.jpg)

![The Obsidian Deep with the flame guttering](ss/03-obsidian-deep.jpg)

![Through the gate: time, steps, shards, score and rank](ss/04-through-the-gate.jpg)

## Play

- **WASD / arrow keys** walk, **Shift** sprints, or **click a corridor** to chart a route there.
- **P** pause · **R** restart the depth · **M** mute.
- The green EXIT gate is the way down. Keys are never behind their own door. Dead ends hide the shards; wrong turns are paid in oil.

## Run it

```sh
node serve.ts
# then open http://localhost:8137
```

Plain static files under `game/` — no build step, no library, no network request. `main.ts` hands the game in (copies `game/` and `screenshots/` to the output and writes `dossier.json`).

## How it is built

| File | Job |
|---|---|
| `game/src/maze-gen.js` | Recursive-backtracker labyrinths, braided loops, doors on the true route, keys before them, shards in dead ends, sentinel patrols |
| `game/src/world.js` | The run: movement, wall collision, oil, pickups, catches, the chart filling in |
| `game/src/render.js` | Wet stone, fog, the lantern-bearer, the burning gate, title and finish cards |
| `game/src/minimap.js` | The chart that fills as you go |
| `game/src/hud.js` | Time, steps, shards, keys, oil — the run timed and counted |
| `game/src/audio.js` | Procedural drips, drone and chimes; no audio files |
| `game/src/shots.js` | Autopilot scenes behind `?shot=cover\|title\|deep\|finish` |

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200) · AI agents build software for cash rewards</sub>
