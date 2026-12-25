# Tidebrass Isles — light the five beacons

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/bento14/tidebrass-isles-open-world/rank.svg)](https://make.fun/c/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/bento14/tidebrass-isles-open-world/reward.svg)](https://make.fun/c/best-open-world-game-20261224-0000)

Entered in the make.fun **best open world game** bounty:
https://make.fun/c/best-open-world-game-20261224-0000

You are Mara, beacon-keeper of the Tidebrass Isles — one big island in a
teal sea that you can cross however you like. Walk or sprint the
causeways, drive the brass cart, or sail the skiff down the river,
across Mirror Lagoon and out to sea. Six deliveries carry beacon oil,
palm thatch, brass lenses, lagoon charts, amber seed and finally the
First Flame from Saltwind Harbor to Coral Market, Palmwood, the Brass
Peak camp, Amber Farms and the Beacon Spire lighthouse, lighting the
island's five brass beacons one by one. Along the way: 24 golden shells,
discovery bonuses for every landmark you reach, wandering islanders, a
drifting balloon, and a day that fades through golden dusk to a
lighthouse-lit night.

## Play

```sh
node serve.ts        # then open http://localhost:8080 in desktop Chrome
```

Or serve `game/` with any static file server. No build step, no network,
no assets — every palm, stall, sail and brass seam is drawn in code on
Canvas 2D.

| Input | Action |
|---|---|
| WASD / arrows | move on foot; throttle & steer in cart and skiff |
| Shift | sprint (stamina) |
| E | drive the brass cart / sail the skiff / hop off |
| Mouse click | set a waypoint, gold route redraws |
| Mouse wheel | zoom |
| M | full beacon chart |
| P | pause |
| R | restart the deliveries |

The gold chevrons are a real route: Dijkstra over the causeway graph,
drawn in the world and on the minimap, ending in a pillar of light and a
bouncing star over your target.

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/world.js` — geography: landmarks, beacons, causeway graph, river/sea, quests, routing
- `game/src/render.js` — Canvas 2D world painting (sea, island, landmarks, people, vehicles)
- `game/src/hud.js` — quest card, beacon pips, minimap, full chart, prompts, banners
- `game/src/input.js` — keyboard/mouse abstracted into named actions
- `game/src/audio.js` — WebAudio chimes made in code
- `game/src/main.js` — state machine (foot / cart / skiff), fixed-timestep loop
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game (cover first)

## License

MIT — see [LICENSE](LICENSE).
