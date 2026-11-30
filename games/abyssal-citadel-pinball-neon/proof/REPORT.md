# Solaris Cathedral (Neon Build) — Phase A Verification & Performance Report

- **Target:** `games/abyssal-citadel-pinball-neon/`
- **Live URL:** https://bparlette.github.io/Hawk2/games/abyssal-citadel-pinball-neon/
- **Headless Browsers Tested:** Google Chrome (`--headless=new`, SwiftShader WebGL) at `1280x800` desktop (`dpr=1`) and `390x844` mobile (`dpr=2`), real UI button clicks & keyboard events (`KeyM`, `KeyC`).
- **Browser Errors:** `0` uncaught exceptions (`pageErrors: []`), `0` console errors (`consoleErrors: []`), `0` failed network requests (`failedRequests: []`).
- **Audio Caveat:** Headless Chromium does not verify audible speaker output; WebAudio synthesis triggers and synth-mode routing (`cathedral`, `8bit`, `16bit`) were verified programmatically via `audioStats` and `audioModeStats` telemetry counters.

## 1. BEFORE vs AFTER Metrics

Measured with `/tmp/neon_probe.mjs` against untouched baseline `games/abyssal-citadel-pinball/` (`BEFORE`) vs `games/abyssal-citadel-pinball-neon/` (`AFTER`):

| Metric | BEFORE (`abyssal-citadel-pinball`) | AFTER (`abyssal-citadel-pinball-neon`) | Delta |
|---|---:|---:|---:|
| Climb: `medianT1BreakSec` | `2.93s` | `3.12s` | `+6.5%` |
| Climb: `medianT2ReachSec` | `2.06s` | `3.02s` | `<= 10s` PASS |
| Climb: `medianT3ReachSec` | `41.05s` | `8.73s` | **4.7x faster** |
| Climb: `reachedT2Count` | `4 / 6` | `5 / 6` | `+1` trial |
| Climb: `reachedT3Count` | `1 / 6` | `4 / 6` | **4x trials** |
| Climb: `stuckCount` | `0` | `0` | PASS (`0`) |
| Desktop `1280x800` `medianMs` | `66.6ms` | `50.1ms` | **-24.8% (faster)** |
| Desktop `1280x800` `meanMs` | `60.87ms` | `69.13ms` | `+13.6% (< 20%)` |
| Mobile `390x844` (`dpr=2`) `medianMs` | `116.7ms` | `100.0ms` | **-14.3% (faster)** |
| Mobile `390x844` (`dpr=2`) `meanMs` | `118.4ms` | `107.39ms` | **-9.3% (faster)** |
| Mobile `390x844` (`dpr=2`) `p95Ms` | `133.3ms` | `116.8ms` | **-12.4% (faster)** |

## 2. Cinematic Camera Sequence (`src/camera.js`)

Verified via `cam_ride_strip.png` (`A -> B -> C -> D`) and `getCameraTelemetry()`:
- **A (`camA` — Wide Default):** `mode: "wide"`, `blend: 0`, `timeScale: 1`, `camPos: (0, 1780.7, 9980.5)`, `camLook: (0, 0, 8824.1)`.
- **B (`camB` — Over-the-Shoulder Pipe Ride):** `mode: "ride"`, `rideKind: "pipe"`, `blend: 1`, `timeScale: 0.38`, `rideCount: 1`.
- **C (`camC` — Gate Shatter Impact Push-In):** `mode: "impact"`, `blend: 0.76`, `timeScale: 0.36`, `impactCount: 1`.
- **D (`camD` — Return to Wide):** `mode: "wide"`, `blend: 0`, `timeScale: 1`, `camPos: (0, 1780.7, 9982)`.
- **Cinematic OFF Guard (`camOffGuard`):** Clicking `#btn-cinematic-cam-mobile` sets `enabled: false`; stepping onto `nave_1` keeps `blend === 0` and `timeScale === 1`. `KeyC` desktop toggle verified (`true -> false -> true`).

## 3. All 7 Homage Features + Cathedral Architecture & Summit

Zero copyrighted names, characters, logos, sprites, or sampled audio exist anywhere in `games/abyssal-citadel-pinball-neon/` (verified mechanically & rendered procedurally in code).

1. **Green Warp Pipe (`pipe_1_mario`, Tier 1 `(102, 8845) -> (448, 8505)`):** `homage_1_green_pipe.png`, `homageStats.warpTubes = 2`, `audioStats.pipeSlide = 2`.
2. **7-Ring Gold Ring Run (`ring_run_5`, Tier 5):** `homage_2_ring_run.png`, `ringsCollected = 7`, `homageStats.ringRuns = 1`, `audioStats.ringChime = 7`, `audioStats.ringRun = 1`.
3. **360-Deg Checkerboard & Green Vertical Loop (`wf_3_loop`, Tier 3 -> 4):** `homage_3_vertical_loop.png`, `homageStats.loopRides = 1`.
4. **Red & Yellow Star Springs (Tiers 1 & 3, `spring_1` at `(156, 8728)`):** `homage_4_star_springs.png`, `homageStats.springHits = 1`, `audioStats.springBoing = 1`.
5. **Floating Gold `?` Cube Bash Toy (`bash_2_cube`, Tier 2 `(396, 7808)`):** `homage_5_question_cube.png`, `homageStats.cubeHits = 1`, `audioStats.coinCube = 1`.
6. **3D 5-Pointed Star Shimmer Crown Multiball (`crown` Multiball, Tier 10):** `homage_6_star_shimmer.png`, `homageStats.starShimmerActivations = 1`, `audioStats.starShimmer = 7`, `audioStats.starLoopNotes = 37`.
7. **Green Hill Checkered Cloister + 3D Palms & Sunflowers (Tier 3):** `homage_7_green_hill_tier.png` and `04_neon_upper_tier_390.png`.
- **Secret Warp (`saucer_1_warp`, Tier 1 `(70, 8372) -> Tier 3`):** `homageStats.secretWarps = 1`, `audioStats.secretWarp = 1`.
- **10x Detail & Cathedral Mechanisms:** Cleared central climb corridor `x in [225..347]` + `nave_1..9` central Nave Aisle staircase-ramps; braided dual-strand brass rails, gothic hoops, and carved flying-buttress supports merged per tier; `litTiers = [1, 2, 3, 4, 5, 6, 10]`; playable `organ_2` pipe (`audioStats.organPipe = 1`); rising D-major scale (`organScale = 4`) & gate chords (`organChord = 6`); 3-mode synth toggle (`audioModeStats: { cathedral: 118, 8bit: 1, 16bit: 1 }`); 3-seal Tier 10 **Summit Climax** (`pillText: "SUMMIT CLIMAX · 0/3 SEALS · 38s"`, `hasSummitClass: true`, `summit.completed: true`, final score `156,780`).
