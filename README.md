# FOLDWARD — A Pop-Up Atlas of Strange Planets

[![make.fun competition](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/dtai93/foldward-pop-up-atlas/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/dtai93/foldward-pop-up-atlas/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

Fly a paper starship between pop-up planets, open each world layer by layer, name what you find, and tow a newborn sun home.

FOLDWARD is a space exploration game built as a pop-up atlas: chart a route across die-cut atlas windows, or fold the page itself so two planets touch and jump along the crease for half the fuel. Land on a planet and descend through its paper strata. Every layer has a left and a right flap — opening one seals the other, unless a scarce bookmark pin holds it open. Hold the page to the light to see silhouettes through the paper, peek or tear a flap open for samples, flip opened flaps to read the star map hidden on their reverse side, and bank everything back at the ship before the planet's heartbeat collapses the open layers. Reopened paper keeps its crease scars and tears faster. Wake the heart of three planets, choose a memory at each core, tow the newborn sun home along the dawn line, and flip through the voyage flipbook at the end.

## How to play

- **Atlas** — click a planet to fly the printed route, or press `F` to arm **fold-to-jump**: the page creases, two planets touch, and the jump costs half the route fuel. Click your own planet to descend.
- **Descend** — click a flap to peek, again to open, and once more to flip its **reverse side** for bonus samples. Watch the risk tag on every flap: peek for heat, or open and risk a tear. Creased flaps (`CREASE x2`) tear faster.
- **Pins** — press `N` on the focused flap to set a bookmark pin. A pinned flap cannot be sealed, so both sides of a layer can be explored in one descent. You carry 3 pins.
- **Listen** — hold `L` to light the page from behind and reveal what hides behind closed flaps.
- **Bank or push** — carried samples are at risk until you return up the plumb line to the ship (`B`). The heartbeat ring counts down; at zero the open layers collapse.
- **Win** — wake 3 planet hearts and tow the newborn sun home along the dawn line. **Lose** — hull or fuel reaches zero.

Resources (FUEL, HULL, HEAT, SAMPLES, CODEX) and the field log of numbered specimen plates stay on screen throughout.

## Run it

```sh
node serve.ts   # serves game/ on http://localhost:8080
```

Plain Canvas 2D, vanilla JavaScript, no libraries and no build step. Seeded runs (`?seed=4471`) and screenshot states (`?shot=cover|atlas|listen|core&seed=4471`) are reachable in normal play.

## Entry

Built for the make.fun bounty [Make the best space exploration game](https://make.fun/bounty/best-space-exploration-game-20261204-1200). MIT licensed — see [LICENSE](LICENSE).
