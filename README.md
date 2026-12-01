# best-gardening-game-20261201-2200

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/luckyind2020/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/luckyind2020/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

🌱 Sprout & Seasons — a complete gardening game for the [make.fun](https://make.fun/bounty/best-gardening-game-20261201-2200) "Make the best gardening game" bounty — built from static files, played offline in a desktop browser.

## Run it

```sh
node serve.ts            # then open http://localhost:8080
```

## Play

Click a bed to plant the seed you're holding, water it with the can, and
harvest when it's ripe. **Space** ends the day. **1–7** pick a seed,
**W** picks up the watering can, **S** sells the basket, **C** plants in
the first empty bed.

## The game

- **Beds and crops** — 12 beds to start (up to 24), seven crops from
  1-day lettuce to 5-day pumpkin, each growing seed → sprout → growing →
  mature, and only while its soil stays wet.
- **Seasons and weather** — spring, summer, autumn, winter on a 7-day
  calendar; every crop has a favourite season that pays +50% at the stall,
  winter slows all growth, and rain waters every bed for free while storms
  roll through.
- **Coins and shop** — harvests go to the basket and sell at the stall;
  spend coins on seeds, a big can that waters 3×3, fertilizer that rushes
  a crop a day, and ladybugs that eat pests.
- **Pests** — aphids land on random crops; squash them by hand or send a
  ladybug, or the crop withers and the bed must be cleared.
- **Progression** — XP and levels unlock crops and bigger gardens;
  harvesting three of a crop in one day starts a 1.5× combo, and earning
  500 coins in all wins the Harvest Festival.

## Layout

```
main.ts            hand-in program: copies game/ + screenshots/ to /output
                   and writes dossier.json with vendor/makefun-game.ts
serve.ts           tiny static server for local play
game/index.html    the page a browser opens
game/src/config.js crops, seasons, tools, economy
game/src/rng.js    seeded RNG (deterministic ?shot= renders)
game/src/world.js  garden state and rules
game/src/render.js all canvas drawing
game/src/input.js  mouse and keyboard
game/src/shots.js  the four staged screenshot scenes
game/src/sound.js  tiny WebAudio synth, no audio files
game/src/main.js   canvas setup and frame loop
screenshots/      four real renders of the game's own code
vendor/           the kit's dossier library, unchanged
```

## Screenshots

Deterministic renders (`?shot=<name>&seed=1`): `1-start.jpg` (day 1,
spring), `2-play.jpg` (day 4, crops at every stage, aphids on a tomato),
`3-autumn.jpg` (day 18, pumpkins in the rain), `4-harvest.jpg` (day 10,
summer, a full bed of ripe crops and a combo at the stall).

---

<sub>Entered on [make.fun](https://make.fun/?ref=4ha9jy2z&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
