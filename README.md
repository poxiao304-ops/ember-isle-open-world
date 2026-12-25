![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)
![rank](https://make.fun/badge/best-open-world-game-20261224-0000/poxiao304-ops/ember-isle-open-world/rank.svg)
![reward](https://make.fun/badge/best-open-world-game-20261224-0000/poxiao304-ops/ember-isle-open-world/reward.svg)

# Ember Isle


**Ember Isle** is a hand-painted, top-down open-world lantern adventure that runs entirely
offline in your browser: wake five forgotten shrines across one seamless island, gather
stardust fireflies to brighten your lantern, and light the Great Bonfire before the long
night settles in.

Entry for the make.fun bounty **Make the best open world game**:
<https://make.fun/bounty/best-open-world-game-20261224-0000>

![Ember Isle cover — morning on the village green](screenshots/1-cover.jpg)

## Play

No build step, no dependencies, no network requests. The game is plain static files in `game/`.

```bash
node serve.ts              # serves game/ on http://localhost:8080
# then open http://localhost:8080 in a desktop or mobile browser
```

`serve.ts` needs Node 22. Any static file server pointed at `game/` works just as well
(for example `npx serve game` or `python -m http.server -d game 8080`). Once the page is
loaded it keeps working offline; progress lives in memory for one sitting.

## How to play

You are the island's last lamplighter, starting on the village green beside the cold Great
Bonfire. Five shrines have gone dark. Walk up to each sleeping shrine, press **E** to wake
its flame, and follow the HUD compass from one to the next. Every lit shrine sends a golden
light column into the sky and opens the next hint. When all five burn, return to the village
and press **E** at the Great Bonfire to finish the journey and see your time and stardust
count.

- **Five shrines**: Hearth (village green), Wildwood (western forest), Frostpeak (snowy
  north-east), Sunken (ruins south of the river) and Tidewatch (eastern sand cove).
- **Stardust fireflies**: 36 glowing pickups sit along the trails. Catching **6 / 14 / 24**
  grows the lantern through Ember → Warm → Bright → Radiant Glow, widening the pool of light
  around you at night.
- **Villagers**: Elder Maren, Tilo the Fisher, Brann the Woodcutter, Sila the Stargazer and
  Pip each have four lines of real directions and lore. Walk close and press **E** to talk.
- **Day and night**: a full cycle lasts four minutes. At night only your lantern, lit
  shrines, lamps, windows, fireflies and the bonfire hold back the dark.
- **One continuous island**: 4400 × 4400 world units with nine connected trails. Water is
  impassable; use the two plank bridges over the river and the dock on Mirror Lake. Trees,
  rocks, cottages, stalls, wells, columns and crags all block movement.
- **No fail state**: explore at your own pace. Restart any time from the ending screen.

### Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | `W` `A` `S` `D` or arrow keys | Virtual joystick (bottom-left) |
| Sprint | hold `Shift` | hold **Sprint** (above **E**) |
| Interact / awaken / talk / next line | `E` | round **E** button (or tap the bubble) |
| Close dialogue | `Esc` | tap **E** |
| Sound on/off | `M` or ♪ button | ♪ button |
| Start / restart | `Enter`, `Space` or the on-screen buttons | tap the on-screen buttons |
| Restart from ending | `R`, `Enter` or `Space` | tap **Wander Again** |

## Screenshots

All four are real 1280 × 720 frames captured in Chrome from the staged `?shot=` scenes
(`shots.json` lists the exact queries; each JPEG is under 256 KB).

| | |
| --- | --- |
| ![Daytime village and Hearth Shrine](screenshots/1-cover.jpg) **`?shot=cover`** — morning above Ember Village: player, cottages, bonfire, lit Hearth Shrine, quest HUD and minimap in one frame. | ![Night at Sunken Shrine](screenshots/2-night-shrine.jpg) **`?shot=night`** — 21:50 in Sunken Ruins: lantern pool, golden shrine beam, columns and fireflies in the dark. |
| ![Elder Maren dialogue](screenshots/3-village-npc.jpg) **`?shot=village`** — golden hour conversation with Elder Maren, talk bubble open. | ![Frostpeak trail](screenshots/4-snow-lake.jpg) **`?shot=snow`** — the snowy trail to Frostpeak Shrine, crag ring, snow-laden pines, footprints and the sea beyond. |

Staging parameters never change gameplay rules: `?shot=cover`, `night`, `village` and `snow`
simply place the player, set the clock, light the relevant shrines and set the stardust count
before the first frame. `window.__shotReady === true` once the frame is painted.

## What is inside

- **World**: one 4400 × 4400 island generated from smooth analytic fields (coast, lake,
  river, snow, forest, ruins, village green, cove) plus a seeded layout of trails and fixed
  landmarks. Nine regions include Ember Village, Verdant Meadow, Mirror Lake, Wildwood,
  Frostpeak, Sunken Ruins, Tidewatch Cove, Lantern Shore and Old Plank Bridge / Mirror Lake
  Dock. Two bridges, a dock, four cottages, a market stall, a well, lamps, signposts, crates,
  five villagers, nine ruin columns, nine Frostpeak crags, 257 trees, 47 rocks and
  36 stardust fireflies.
- **Rendering**: Canvas 2D with zero image assets. Terrain is pre-rendered into 256 px chunks
  on demand and cached; only visible chunks, props and characters are drawn each frame.
  Trees, rocks, columns, cottages, the stall, well and glows are procedural sprites painted
  once into offscreen canvases. Night is a screen-space mask with soft radial holes for
  every light source, followed by an additive pass for pools, beams, flames, windows and
  particles.
- **Audio**: 100% WebAudio synthesis — looping filtered-noise wind, surface-aware footsteps
  (grass, dirt, stone, snow, sand, wood), sparse music-box notes, stardust sparkles, a deep
  inharmonic bronze bell for each shrine and a victory fanfare. No audio files.
- **Characters**: the lamplighter has a walk cycle, sprint lean, fluttering scarf, backpack,
  satchel, wide-brimmed feathered hat and a swinging lantern; each of the five villagers has
  a distinct silhouette, palette and prop.
- **Accessibility & mobile**: keyboard controls, focus-safe buttons, ARIA live status text,
  semantic labels, responsive HUD from 360 px phones to widescreen desktops, and a virtual
  joystick plus E and Sprint buttons on touch screens.

## Repository layout

```text
game/
  index.html          entry point, UI markup and single stylesheet
  src/
    main.js           boot, game loop, HUD, dialogue, screens, ?shot= mode, input wiring
    config.js         shared constants and pure helpers
    world.js          terrain fields, chunk painter, colliders, props, collectibles
    player.js         movement, sprinting, axis-separated collision, footsteps
    shrines.js        five shrine definitions, lighting rules and quest hints
    npc.js            five villagers, palettes, dialogue lines and talk state machine
    daynight.js       clock, daylight/tint keyframes, lantern tiers, darkness mask
    minimap.js        pre-painted island overview plus live markers
    render.js         frame renderer: terrain, water, objects, lighting, particles
    sprites.js        procedural cached sprites (trees, rocks, buildings, props, glows)
    audio.js          synthesized wind, footsteps, chimes, bells and fanfare
    input.js          keyboard, touch joystick and action buttons
    shots.js          ?shot= cover / night / village / snow staging
screenshots/          four 1280x720 JPEG captures (first by name is the cover)
shots.json            screenshot name -> query map for local re-captures
main.ts, serve.ts, vendor/   official make.fun kit files, copied unchanged
LICENSE               MIT
README.md             this file
```

Total source (HTML + CSS + JS) is under 160 KB. World generation is deterministic from seed
`20261225`, so every visit gets the same island, trail collectibles and screenshot scenes.
Debug/testing hook: `window.__EMBER__` exposes the current `state`, `world`, input, audio and
renderer for inspection; it is not needed to play.

## Kit & dossier

The official kit entry files (`main.ts`, `serve.ts`, `vendor/makefun-game.ts`) are copied from
`kit-starter/` without modification. To try the grader hand-in locally:

```bash
MAKEFUN_OUTPUT_DIR=out node main.ts
# Windows PowerShell: $env:MAKEFUN_OUTPUT_DIR="out"; node main.ts
```

This copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json` using the
vendored `buildDossier`.

## License

MIT — see [LICENSE](LICENSE). The vendored kit files under `vendor/` and the copied
`main.ts` / `serve.ts` come from the make.fun starter kit.
