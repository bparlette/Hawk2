# Opus detail and flow evolution: Abyssal Citadel Pinball

- **Entry:** `games/abyssal-citadel-pinball-opus-detail/`
- **Starting point:** a copy of my homage entry, which is the shared baseline plus the homage pass. It was then reworked to the OPUS-DETAIL brief, the HOMAGE-READ addendum and the CINEMATIC-CAMERA brief.
- **Live:** https://bparlette.github.io/Hawk2/games/abyssal-citadel-pinball-opus-detail/

## Cherie's three directions

### 1. Less in the way
`levels.js` now runs a post-pass at the end of `buildMachine()`, called "clear climb line". It works on a corridor x = 286 ± 44 between y = top+150 and top+720 on tiers 1–9:
- A centre bumper is retired whenever its tier keeps at least 2 others. Six were retired: T1, T2, T3, T4, T5 and T7.
- Bash toys, scoops and the remaining bumpers are moved to the nearest clear side spot by a small placement search, with ≥22u clearance from every other solid. Ten objects moved: bash_2_relic, saucer_3, bash_4_bell, the bash_6 ? cube, saucer_7, bash_8_shield, both T9 bumpers, and the two T1 bumpers nudged out by 12u.
- The full list is in `machine.flowReport`, which is also exposed in `getState().detail.flow`.
- Every tier now has one clean line from the flippers straight up to the gate. A bright mosaic runner with up-chevrons is baked into each deck along that line, so the line reads at a glance.

### 2. 10× the detail, all of it dressing with no physics (`src/detail.js`)
- **Gothic arcade on both outer walls, full height:** 400 turned columns, brass capitals, pointed arches, brass quatrefoil roundels, and tier-coloured stained-glass lancets in every bay. Hanging banners in each tier's colour carry its colour story.
- **400 altar candles:** in 80 clusters on brass plinths along the arcade ledges, with additive flames and halos. Flames flicker per frame, but only on tiers in view; the update reuses one scratch `Object3D`, so it allocates nothing.
- **Gargoyles** crouch on each tier's top pilasters: body, head, horns, wings and glowing eyes.
- **Rose windows:** 20 of them, one canvas-drawn tracery rose per tier colour story, mounted on both outer walls.
- **Mosaic tesserae inlay** on every deck: border band, corner rosettes, leading lines and the aisle runner. They are baked into the deck texture at load, so they add no planes and no fill cost.
- **Engraved brass rope moulding** on every tier threshold.
- **Dust motes:** 85 → 260, in the existing single Points buffer.
- **Organisation:** every repeated piece is an `InstancedMesh` built per tier inside that tier's group, so the renderer's existing tier culling also culls the dressing.

### 3. No simple rails
- **Wireforms:** every wireform rail is now a braided twisted rope: two helical strands around a slim core, merged into one mesh per rail. The rails pass through tier-coloured stained-glass hoops every ~70u, and a vine scroll with leaves curls along the outer rail.
- **Open ramps:** brass rims are 3-strand braided rope, and the ramps carry stained-glass hoops.
- **Glass tubes:** a vine spirals around every tube.
- **Supports:** all ramp and wireform supports are turned, lathed brass columns with plinth, rings and capital. There are no plain cylinders left.

## Moth's recommendations
- **4. The Nave Aisle:** a central staircase ramp on tiers 1–9 (`nave_N` in `levels.js`). It has marble treads with a crimson runner, turned balusters, braided brass handrails and stained-glass pointed arches that the ball rides through.
  - Entry: (286, top+610), r 14. Minimum speed is 300 + 45·tier, so it gets harder as you climb.
  - Gate open: express straight to the next tier.
  - Gate sealed: the ball tops out under the gate and is kicked to the upper flippers. It does not crack the gate, so the aisle can't be farmed.
  - The ball's height follows the staircase (`physics.js`: aisle z = s/L).
- **5. Climbing plays a scale:** each new peak tier sounds the next degree of a D-major pipe-organ scale (`audio.playOrganNote`: 8′ + 4′ + 2⅔′ ranks). Each gate shatter adds the tier's organ chord (`playOrganChord`). All existing sounds are kept.
- **6. The tower lights up:** `renderer.setTowerLit(peak)`. Reached tiers' decks glow warm and bright; tiers above stay dim, about 55% brightness, until you climb.
- **7. Signature mechanisms**, one per tier:

  | Tier | Signature |
  |---|---|
  | T1 | Green warp pipes |
  | T2 | Red springs |
  | T3 | NEW: 5 tin organ pipes, each struck pipe plays a scale note and lifts and glows |
  | T4 | Swinging bell (existing) |
  | T5 | Gold ring run |
  | T6 | Loop and ? block |
  | T7 | NEW: rose-window spinner, a stained-glass rose turning on the vane |
  | T8 | Battle axe (existing) |
  | T9 | NEW: candle row, 5 altar candles whose flames flare as the ball rolls past |
  | T10 | Summit crown |

- **8. Summit climax:** reaching Tier 10 with one ball starts a 45 s timer, shown in a gold HUD pill.
  - Light the S·U·N·! seals, then strike the crown, for "SUMMIT CONQUERED!", +250k and the Crown Multiball celebration.
  - If the timer runs out you get "SUMMIT SLIPPED" and the sequence re-arms.
- **9. Cinematic camera:** see below.

## HOMAGE-READ: 7 elements and where they live
Sheet: `homage_read_sheet.jpg`. Every element is drawn fresh in code; there are no sprites, logos or sampled audio.

| # | Element | Reads as | Where |
|---|---|---|---|
| 1 | **Green warp pipe:** saturated glossy green, flared rim, highlight streaks, 44u proud of the deck | Mario | T1 crypt tunnel: enter the pipe at (466,345), pop out of the pipe at (122,162), with a descending pipe-slide tone. The T1/T3 warp tubes are also green with green flared mouths. |
| 2 | **Gold rings:** chunky bright gold, spin-wobbling in place and tipped toward the camera; brass hoops removed from this ramp so nothing looks alike | Sonic | T5 left ramp, 5 rings arcing up the climb. "RING RUN!" plus a rising chime arpeggio. |
| 3 | **Loop-the-loop:** grass-green rails on a checkerboard-earth plinth with a grass cap | Sonic | T6 rail `wf_6_L` |
| 4 | **Spring:** red coil, red base, big yellow pad, squash-and-boing | Sonic | T2, two springs at (208,392)/(364,392) area |
| 5 | **? block:** golden cube with a glowing "?" on every face and rivets; pulses and bobs; each hit plays a coin chime (B5→E6) and bursts gold motes | Mario | T6, (208,488) |
| 6 | **Star shimmer:** five-pointed star billboards plus rainbow sparks trailing every ball, and an original 8-step major-key "invincible" loop | Mario | During Crown Multiball |
| 7 | **Green Hill tier:** checkerboard-earth blocks, scalloped grass trim, green and gold frame, 3 palms, 6 sunflowers | Sonic | T6 is the homage tier |

The cathedral stays the home identity; the homage pieces sit in their own colours and don't blend in.

## Cinematic camera (CINEMATIC-CAMERA.md, implemented in full)
**Where it lives:**
- `game.js` `tickFeatures(dt)`: the director and the world clock.
- `game.js` `pushIn()`: impact push-ins.
- `renderer.js` `updateCamera()`: eased blends using real time.
- `renderer.js` `render()`: camera poses.

**Shots and triggers:**
- **Wide:** the default, unchanged from today.
- **Ride shot:**
  - Triggers when a single ball enters a ramp, glass tube, wireform, loop or the Nave Aisle (rejected weak shots don't trigger it).
  - The camera sits behind and above the ball over its shoulder (−120u along travel, +74u up, 26u to the side), looks 190u ahead, and widens the FOV from 42 to 64.
  - It eases in over ~0.7 s and out over ~0.8 s.
- **Push-ins:** on a gate break and on the Crown Multiball launch, ~1 s, moving 55% of the way toward the event.

**Clock:** one world clock. Gate-break slow-mo is 0.3×, ride slow-mo 0.42×, push-in 0.35×. Transitions are eased with no snaps.
- Ride slow-mo is budgeted at about 1.8 s real (3.2 s while looping). After that the clock eases back to 1× while the camera keeps riding, so long rails never drag.

**Never during flipper play:** there are no ride shots in multiball or during ordinary deck play. Push-ins only fire for gate and crown events.

**Toggle:** the 🎬 button (`#btn-cine` and `#btn-cine-mobile`) switches CINEMATIC CAM on or off. It defaults to on and persists in `localStorage['abyssal.cineCam']`. Off means today's camera, untouched.

**Proof:** `camera_strip.jpg` is a 4-frame strip, not a video:
- a) wide
- b) mid-ride, cineBlend 0.84, clock 0.43
- c) gate push-in, clock 0.37
- d) back to wide, blend 0.11, clock 1.0, ride over

## Numbers
**Climb** (`climb.mjs`: standard seeded autoplay, 24 seeds × 120 sim-s, physics only):

| | Tier 2 reached | Median time to T2 | Tier 1 gate hits to break | Mean peak tier in 120 s | Reached T5 / T10 |
|---|---|---|---|---|---|
| Baseline (shared folder) | 24/24 | 10.22 s | 1 | 3.79 | 1/24 / 0/24 |
| **Opus detail** | **24/24** | **8.50 s** | **1** | **6.92** | **22/24 / 5/24** |

No regression: Tier 2 comes faster, and the clear line plus the aisle roughly double the climb rate. A first version that summited in ~67 s was tuned down; the aisle no longer cracks gates and its entry tightens with height.

**Perf** (`probe.cjs`, headless swiftshader software GL, same basis for both builds):

| | Baseline | Opus detail |
|---|---|---|
| Sim ms per frame (mobile / desktop) | 0.28 / 0.30 | 0.27 / 0.32 |
| stepFrames(1) sim+render, T1 wide (mobile) | 4.6 ms | 4.8 ms |
| stepFrames(1) sim+render, T6 wide (mobile) | 4.3 ms | 8.4 ms |
| Ride pose T6 (mobile) | 3.7 ms | 7.7 ms (ride ≤ wide: the director adds no passes) |
| WebGL render only, T6, gl.finish median of 30 | 3.2 ms | ~5.7–6.4 ms |
| rAF interval mean (mobile / desktop) | 205 / 273 ms | 282 / 311 ms |
| Draw calls / triangles at T6 (incl. shadow pass) | ~330 / 37k | ~430–620 / 147–175k |

- These are software-rasteriser numbers. Absolute rAF is CPU-raster bound; compare the ratios.
- Honest summary: the 10× dressing costs about 1.5–2× render time on the busiest tier, and sim cost is unchanged.
- Already done to contain it:
  - per-tier instancing so dressing culls with tiers (615k → 175k triangles);
  - overlays baked into the deck textures (10 full-screen transparent planes removed);
  - merged braided-rail geometry (one draw per rail);
  - instanced palms and sunflowers (126 meshes → 6 draws);
  - lower segment counts on rails, hoops and supports;
  - shadows only on rail cores.
- No new per-frame allocations: particles are pooled, star billboards are a 48-slot pool, particle objects are recycled through a free-list, and flame flicker reuses one scratch object.

**Stability:**
- Node soak, 30 runs × 90 s: 15 loops, longest 0.898 s, 0 NaN.
- Watchdog unsticks: 885 vs 841 at baseline (+5%, close to the soak's run-to-run noise).
- Headless at 390×844 and 1280×800 with real input (PLAY click, Space plunge, arrow flips, HUD clicks): **0 page errors**.

**Functional proofs** (`shots/opus_shots.json`, both viewports):
- ride slow-mo engaged
- push-in fired
- Nave Aisle express ride
- 3 rings collected
- star shimmer with 3 balls
- summit: started, 4/4 seals, crown strike won, multiball
- organ pipe note fired
- candle flare fired
- green-pipe slide fired
- cine toggle clicked off and back on

## Files
- `REPORT.md`: this file
- `homage_read_sheet.jpg`: the 7 homage elements, labelled
- `camera_strip.jpg`: wide → ride → push-in → back to wide
- `before_after_sheet.jpg`: matched framing, baseline vs detail
- `shots/`: every capture, baseline_* and opus_*, mobile and desktop
- `climb.mjs`: the climb measure
- `probe.cjs`: the perf probe
- `shots.cjs`: the captures and proofs
- `make_sheets.py`: builds the sheets
- `*.json`: raw results
