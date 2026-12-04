# FOLDWARD — A Pop-Up Atlas of Strange Planets

[![make.fun competition](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/dtai93/foldward-pop-up-atlas/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/dtai93/foldward-pop-up-atlas/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

Fly a paper starship between pop-up planets, open each world layer by layer, name what you find, and tow a newborn sun home.

FOLDWARD is a space exploration game built as a pop-up atlas: chart a route across die-cut atlas windows, land on a planet, and descend through its paper strata. Every layer has a left and a right flap — opening one seals the other. Hold the page to the light to see silhouettes through the paper, peek or tear a flap open for samples, and bank them back at the ship before the planet's heartbeat collapses the open layers. Wake the heart of three planets, choose a memory at each core, and tow the small sun home.

## How to play

- **Atlas** — pick a route between planets; each route line prints its fuel cost.
- **Descend** — open strata flaps to collect samples. Watch the risk tag on every flap: peek for heat, or open and risk a tear.
- **Listen** — hold `L` to light the page from behind and reveal what hides behind closed flaps.
- **Bank or push** — carried samples are at risk until you return up the plumb line to the ship. The heartbeat ring counts down; at zero the open layers collapse.
- **Win** — wake 3 planet hearts and tow the newborn sun home. **Lose** — hull or fuel reaches zero.

Resources (FUEL, HULL, HEAT, SAMPLES, CODEX) and the field log of numbered specimen plates stay on screen throughout.

## Run it

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Plain Canvas 2D, vanilla JavaScript, no libraries and no build step. Seeded runs (`?seed=4471`) and screenshot states (`?shot=cover|atlas|listen|core&seed=4471`) are reachable in normal play.

## Entry

Built for the make.fun bounty [Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200). MIT licensed — see [LICENSE](LICENSE).
