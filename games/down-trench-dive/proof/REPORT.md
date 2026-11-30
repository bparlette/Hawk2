# Down Trench Dive (Hadal Trench) — Verification Report (`games/down-trench-dive/`)

**Live URL:** https://bparlette.github.io/Hawk2/games/down-trench-dive/

## Reused Engine & Genre Mechanics
- **Reused modules:** `vendor/three.module.min.js` and `src/audio.js` (`SynthAudio`) from `games/abyssal-citadel-pinball-neon/` paired with the inverted `src/camera.js` (`DownCameraDirector` keeping `pos.z > look.z`) and Down-Slate engine pattern from `games/down-slalom/`.
- **Genre scoring & signature mechanisms:** Sunlight-to-Hadal color-graded ocean zones (`0M` to `10.9KM`), live **Hull Pressure (`1 -> 1090 BAR`)** gauge + **Pressure-Lock Drop Gates** (arriving too hot spikes hull stress -> ledge reset), patrolling glowing **Anglerfish Hazards** (`anglers`), Thermocline chutes, and glowing **Hydrothermal Vent Garden** chimneys at Tier 10 (`HYDROTHERMAL VENTS!`).

## Automated Verification (`node slate_verify.mjs games/down-trench-dive --down`)
- **Syntax & IP audit:** `syntaxFiles: 6` (`node --check` passed on all `src/*.js`), `ipWordsFound: 0`.
- **3-trial headless `--down` physics check (`charges: [0.74, 0.84, 0.92]`):**
  - `stuckCount: 0`, `bestPeak: 3`, `nanSeen: false` across all 3 trials (`peakTier: 3` on `0.74`, `0.84`, `0.92`).
- **Headless Chromium (`1280x800` desktop + `390x844 dpr=2` mobile):**
  - `pageErrors: []`, `consoleErrors: []`, `failedRequests: []`.
  - Desktop toggles: `soundModeAfterM: "8bit"`, `camOff: false`, `camOn: true`.
  - Mobile wide state: `tier: 1`, `camY: -7.4`, `cameraMode: "wide"`.
  - Cinematic camera off-guard (`testSignature(true)`): `enabled: false`, `blend: 0`, `timeScale: 1`.
  - Signature shot (`testSignature(false)`): `"Angler=1, LockDrop Tier=2, cam=ride"`, `cameraMode: "ride"`, `blend: 0.972`, `timeScale: 0.4`, `score: 8250`.
  - Bottom Finish (`testSummit()`): `completed: true`, `"HYDROTHERMAL VENTS! Bar=1064, Score=58250"`, `score: 58250`.
  - **Audio note:** Headless Chromium does not test audible speaker output; WebAudio triggers were verified via synthesis telemetry counters (`audioStats`: `bash: 1`, `launch: 1`, `fanfare: 1`, `organScale: 2`, `organChord: 3`).

## Visual Inspection (`390x844 dpr=2`)
- `proof/01_wide_390.png`: Sunlight surface turquoise `0M` zone diving toward darker `200M` water below, submersible orb past patrolling anglerfish lure, clean HUD (`0M`, `BAR 47`, `STYLE 0`).
- `proof/02_signature_390.png`: Slow-mo `ride` ledge-drop close-up (`timeScale: 0.4`, `blend: 0.972`) past Pressure Lock 1 into `200M` (`BAR 113`, `STYLE 8,250`).
- `proof/03_summit_390.png`: Hadal floor `10.9KM` pitch darkness lit by bioluminescent plankton specks and 4 glowing orange-tipped Hydrothermal Vent Chimneys (`BAR 1064`, `STYLE 58,250`).
