# Vertical Rocket Ascent (Starline Ascent) — Verification Report (`games/vertical-rocket-ascent/`)

**Live URL:** https://bparlette.github.io/Hawk2/games/vertical-rocket-ascent/

## Reused Engine & Genre Mechanics
- **Reused modules:** `vendor/three.module.min.js`, `src/camera.js` (`CinematicCameraDirector`), and `src/audio.js` (`SynthAudio`) from `games/abyssal-citadel-pinball-neon/` alongside procedural sky-to-orbit atmospheric gradient `CanvasTexture` decks (`0 KM`..`400 KM`) and batched launch gantry meshes in `src/renderer.js`.
- **Genre scoring & signature mechanism:** Atmospheric altitude tiers (`0 KM` Pad 39A through Troposphere, Stratosphere, Mesosphere, Karman Line, and deep space `400 KM` Orbit), altitude-scaled gravity (`gravScale` lighter at high altitude), live **Mach** & **Altitude KM** HUD, **Stage-Separation Ring Gates** that shatter in slow-mo while jettisoning 2 physical 3D spent booster casings downward (`boosterDebris`), and **Orbit Satellite Deploy** on Tier 10 (`ORBIT 400KM!`).

## Automated Verification (`node /tmp/slate_verify.mjs games/vertical-rocket-ascent`)
- **Syntax & IP audit:** `syntaxFiles: 6` (`node --check` passed on all `src/*.js`), `ipWordsFound: 0`.
- **3-trial headless physics check (`charges: [0.74, 0.84, 0.92]`):**
  - `stuckCount: 0`, `bestPeak: 3`, `nanSeen: false` across all 3 trials (`peakTier: 3` on `0.74`, `0.84`, `0.92`).
- **Headless Chromium (`1280x800` desktop + `390x844 dpr=2` mobile):**
  - `pageErrors: []`, `consoleErrors: []`, `failedRequests: []`.
  - Desktop toggles: `soundModeAfterM: "8bit"`, `camOff: false`, `camOn: true`.
  - Mobile wide state: `tier: 1`, `camY: 8190.1`, `cameraMode: "wide"`.
  - Cinematic camera off-guard (`testSignature(true)`): `enabled: false`, `blend: 0`, `timeScale: 1`.
  - Signature shot (`testSignature(false)`): `"Stage Sep=1, Falling Boosters=2, cam=impact"`, `cameraMode: "impact"`, `blend: 0.661`, `timeScale: 0.36`, `score: 3000`.
  - Summit (`testSummit()`): `completed: true`, `"ORBIT 400KM! Satellites=3/3, Score=68000"`, `score: 68000`.
  - **Audio note:** Headless Chromium does not test audible speaker output; WebAudio triggers were verified via synthesis telemetry counters (`audioStats`: `launch: 1`, `tube: 2`, `fanfare: 2`, `organScale: 1`, `organChord: 4`).

## Visual Inspection (`390x844 dpr=2`)
- `proof/01_wide_390.png`: Concrete Launchpad apron with yellow hazard bar, orange service tower gantry, blue troposphere deck, striped rocket orb, clean HUD (`0 KM`, `MACH 5.1`, `PTS 0`).
- `proof/02_signature_390.png`: Slow-mo Stage Separation camera (`impact`, `timeScale: 0.36`) with `STAGE 1 SEP! +3000` popup and two tumbling orange detached booster cylinders falling below the open gate.
- `proof/03_summit_390.png`: Deep-space `400 KM` summit deck with curved blue Earth limb arc, solar-winged satellites deployed, confetti particles, and `MACH 22.3`, `PTS 68,000`.
