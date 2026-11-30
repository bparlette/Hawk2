# Homage pass — Abyssal Citadel / Solaris Cathedral Pinball

This pass adds design nods to classic console platformers and arcade racers, rebuilt in the cathedral's own materials: stained glass, brass and jewel tones.
- No Nintendo or Sega names, logos, characters, sprites or sampled sounds are in the shipped build.
- Every sound is synthesised live with WebAudio.
- The IP-flavoured names already in the code were renamed:
  - "Hyrule Sanctuary Nave" → "Sapphire Sanctuary Nave"
  - "Temple of Time & Triforce Altar" → "Clocktower Nave & Three-Light Altar"
  - "Peach Castle Dome" → "Rose Castle Dome & Glass Cube Vault"
  - `bash_2_triforce` → `bash_2_relic`; the comments were scrubbed too.

## Features
| # | Feature | Where / how |
|---|---|---|
| 1 | **Emerald warp tubes** | `ramp_1_warp` and `ramp_3_cloister` are flagged `warpTube`. *Interpretation:* the Tier-1 glass tube is the one that climbs into Tier 2 and is the existing "WARP TUBE"; Tier 2 itself has no glass tube, so I used that tube plus the Tier-3 cloister tube. Both are emerald glass with a heavy brass ring collar at the mouth and a pulsing emerald inner lip. `audio.playWarp()` is a triangle wave through a band-pass filter that glides 880→140→1320 Hz (falls, then rises). |
| 2 | **Golden ring run** | `ramp_5_L` has `ringRun: [0.16 … 0.8]`. Five gold tori hang along the climb path, tipped back so they read as hoops from the overhead camera. Physics checks the ride fraction for each ring: `onRingPass` gives a chime (major-pentatonic steps) and +300×mult. Passing all 5 in one ride triggers `onRingRun`: the callout **"RING RUN!"**, +5000×mult and a 7-note arpeggio. Collected rings float up and fade, then re-arm on the next entry. |
| 3 | **Loop-the-loop** | `wf_6_L` has `loop {at 0.4, R 40, dur 0.9 s, bank 0.85}`. When the ball reaches 40% of the rail, physics freezes the rail progress and drives a guided banked loop: position = P + T·R·sinθ + N·(lateral + rise·sin bank), with `ball.loopLift` = rise·cos bank added to the ball's rendered height. Anti-stuck: the anchor is refreshed every substep, there is a hard timeout at 2×dur, and a NaN guard snaps the ball back to P. The renderer draws twin brass loop rails, an amber glass disc and chrome legs. |
| 4 | **Checkered glass tier** | Tier 3 gets a CanvasTexture overlay: a 2-square-deep gold/amber checker border with dark leaded cames, glass glints and an inner brass line. The centre is transparent so the original deck art shows through. |
| 5 | **Spring bumpers** | Tier 2 bumpers 1 and 2 are `spring: true` and recoloured red. Each is a brass helical coil (TubeGeometry) under a red cap. A damped compress-and-overshoot animation is driven by `bmp.boing`. `playBoing()` is a sine that sweeps up with a 22 Hz vibrato. The pop always points away from the post, with the vertical part boosted (×1.35, at least 0.7·kick): peak \|vy\| is 816 vs about 610 for a normal bumper. |
| 6 | **Star shimmer multiball** | Crown Multiball sets `crownStar`. While 2 or more balls are in play, the renderer cycles each ball's emissive through the hues and emits a rainbow spark trail from recycled particle objects. Audio switches every SFX except flipper clacks to a bright major arpeggio (0-4-7-12-16). It turns off when the ball count drops below 2. |
| 7 | **Floating glass cube** | `bash_6_vault` has `cube: true`: a floating cube of six jewel panes (MeshPhysical, see-through) with brass edge bars, a gold edge frame and a lit gem core. It rotates and bobs, and jumps on each hit. Every hit pops a bonus "MOTE +750×mult", confetti and `playCubePop()` (square + triangle rising fifth/octave). The original vault multiball logic is unchanged. |
| 8 | **Sound mode toggle** | A HUD button (`#btn-sound-mode` on desktop, `#btn-sound-mode-mobile` in the top HUD) cycles **CATHEDRAL** (default) → **8-BIT** → **16-BIT FM**. The choice persists in `localStorage['abyssal.soundMode']`. All 27 `play*` events go through one dispatcher with one event map (`EVENT_MAP`: root note, steps, step length). CATHEDRAL runs the original voices, 8-BIT plays square pulses, and FM16 uses 2-operator FM (modulator at 2× the carrier, decaying index). Counters: `audio.modeStats` and `audio.eventStats`. |
| 9 | **Secret warp** | **Trigger:** plunge at ≥ 98% charge (hold Space or HOLD LAUNCH all the way), then sink that ball in the Tier 1 **Crypt VUK scoop** (`saucer_1`, right side) within 15 s. **Effect:** the Tier 1 and Tier 2 gates shatter, the ball warps straight into Tier 3, plus a green warp shimmer, the callout **"SECRET WARP!"**, +10000 and a rising glide. In a node bot test, 23 of 120 full plunges reached the scoop naturally, after 9.4–14.6 s: hidden, but findable. |

## Proofs (headless Chromium, 390×844 and 1280×800, real keyboard/click input, `proof.cjs` → `proof.json`)
- **Page errors:** 0 at both viewports.
- **Warp tube:** `warpRides` 1.
- **Ring run:** 5/5 rings and `ringRuns` 1, with "RING RUN!" fired.
- **Loop ride:**
  - peak `loopLift` 48.2, loops 1;
  - the ball exits the rail normally (`onWireform` false) at (86, 4365) with vy +200;
  - node soak: 30 runs × 90 s gave 15 loops, longest 0.898 s (cap 1.8 s), 0 NaN;
  - unstick count 856 vs 868 at HEAD, so no regression.
- **Cube hits:** counters 1 → 2 → 3.
- **Spring:** 1 pop per contact (a first version re-entered the post 119 times in 20 frames; fixed), peak vy −816.
- **Sound modes:** fired through real HUD clicks: CATHEDRAL 40 events, 8-BIT 2, FM16 2; the localStorage value persisted.
- **Star shimmer:** active with 3 balls; star arpeggio counter fired.
- **Secret warp:** a real `firePlunger(1.0)` followed by a scoop capture gave warps 1, ball on tier 3, gates 1 and 2 broken.
- Audio can't be heard in headless mode. The proof is the instrumented counters, which count only events that actually synthesised: the AudioContext existed and was not muted.

## Perf (`probe.cjs`, swiftshader software GL — absolute rAF is CPU-raster bound, compare deltas)
| | before rAF mean / p95 ms | after rAF mean / p95 ms | sim ms/frame before → after | sim+render ms (stepFrames(1)) before → after |
|---|---|---|---|---|
| 390×844 | 210.1 / 283.2 | 211.1 / 300.0 | 0.27 → 0.42 | 4.6 → 5.2 |
| 1280×800 | 253.6 / 483.4 | 232.9 / 299.9 | 0.42 → 0.28 | 5.3 → 3.1 |

The two runs differ only within run-to-run noise.
- New effects use pooled meshes. The rainbow trail recycles particle objects through a free-list, and the ring, loop and cube meshes are built once.
- Nothing new allocates in the hot loop except the shared particle-object path, which the new trail now recycles.

## Climb-time spot check (strong shot at ramp mouth, gate open, frames until tier+1)
`ramp_1_warp`, `ramp_3_cloister`, `ramp_5_L` and `ramp_6_rotunda` each took 0.50 s before and 0.50 s after, at both viewports. No regression.

## Screenshots
Saved in `games/abyssal-citadel-pinball-opus-homage/tasking/homage-pass/` in the repo and in `~/workspace/abyssal-citadel/homage-pass/`:
- `mobile_emerald_tube.png`
- `mobile_ring_run.png`
- `mobile_loop.png` / `desktop_loop.png`
- `mobile_checkered_tier3.png`
- `mobile_cube.png` / `desktop_cube.png`
- `mobile_star_shimmer.png`
- `mobile_secret_warp.png`

## Bake-off note
Another agent is doing the same task in the shared folder, so this build lives side by side for comparison:
- `games/abyssal-citadel-pinball-opus-homage/`: this entry.
- `games/abyssal-citadel-pinball/`: restored to the pre-homage baseline (8316783), so the other entry lands cleanly.
- `games/abyssal-citadel-bakeoff/`: a compare page with both tables in iframes.
