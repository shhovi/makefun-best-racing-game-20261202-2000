# makefun-best-racing-game-20261202-2000

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/shhovi/makefun-best-racing-game-20261202-2000/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/shhovi/makefun-best-racing-game-20261202-2000/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

This repository contains an entry for the make.fun bounty
[Make the best racing game](https://make.fun/bounty/best-racing-game-20261202-2000)
on [make.fun](https://make.fun).

## Driftline GP

A top-down circuit racer: three laps against five rivals on a hand-shaped
track with a hairpin, S-curves and a chequered start/finish line. Brake early
for tight corners, drift with Space, and keep off the grass — it slows you
down. The HUD shows lap counter, position, speed in km/h, race clock, a live
leaderboard and a minimap; the results screen lists every finisher's time.

## Run

Serve the game folder with any static HTTP server and open it in desktop
Chrome:

```
cd game && python3 -m http.server 8080
```

Then open http://localhost:8080. Controls: WASD or arrow keys to drive,
Space to drift, R to reset to the track, Enter to start or race again.
Holding the mouse on the left or right half of the screen also steers.

To hand the entry in, run `MAKEFUN_OUTPUT_DIR=out node main.ts`, which copies
`game/` and `screenshots/` to `out/` and writes `out/dossier.json`.
