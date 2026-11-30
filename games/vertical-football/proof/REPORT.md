# Vertical Football — Verification Report (`games/vertical-football/`)

**Live URL:** https://bparlette.github.io/Hawk2/games/vertical-football/

## Reused Engine & Genre Mechanics
- **Reused modules:** `vendor/three.module.min.js`, `src/camera.js` (`CinematicCameraDirector`), and `src/audio.js` (`SynthAudio`) from `games/abyssal-citadel-pinball-neon/` alongside procedural 10-yard turf `CanvasTexture` decks (`OWN 10`..`END ZONE`) and batched static stadium props in `src/renderer.js`.
- **Genre scoring & signature mechanism:** 10-yard vertical gridiron tiers (`OWN 10` through `END ZONE`), D-Line Shield barrier gates that reset `ballsLeft = 4` downs on every First Down, Kickoff plunger + flipper drive mechanics, and a **2-Point Conversion** skill-shot express warp (`Own 10 -> Own 30`) culminating in yellow upright Goalposts and End-Zone Touchdown celebration (`TOUCHDOWN!`).

## Automated Verification (`node /tmp/slate_verify.mjs games/vertical-football`)
- **Syntax & IP audit:** `syntaxFiles: 6` (`node --check` passed on all `src/*.js`), `ipWordsFound: 0`.
- **3-trial headless physics check (`charges: [0.74, 0.84, 0.92]`):**
  - `stuckCount: 0`, `bestPeak: 2`, `nanSeen: false` across all 3 trials (`peakTier: 2` on `0.74`, `0.84`, `0.92`).
- **Headless Chromium (`1280x800` desktop + `390x844 dpr=2` mobile):**
  - `pageErrors: []`, `consoleErrors: []`, `failedRequests: []`.
  - Desktop toggles: `soundModeAfterM: "8bit"`, `camOff: false`, `camOn: true`.
  - Mobile wide state: `tier: 1`, `camY: 8190.7`, `cameraMode: "wide"`.
  - Cinematic camera off-guard (`testSignature(true)`): `enabled: false`, `blend: 0`, `timeScale: 1`.
  - Signature shot (`testSignature(false)`): `"2-Pt Conversion -> Tier 3, FirstDowns=2, Downs=4"`, `score: 10000`, `cameraMode: "wide"`, `blend: 0`, `timeScale: 1` (football observed mid-express lane on `02_signature_390.png` after saucer warp).
  - Summit (`testSummit()`): `completed: true`, `"TOUCHDOWN! TD=1, Score=75000"`, `score: 75000`.
  - **Audio note:** Headless Chromium does not test audible speaker output; WebAudio triggers were verified via synthesis telemetry counters (`audioStats`: `launch: 1`, `tube: 2`, `fanfare: 3`, `secretWarp: 1`, `organScale: 2`, `organChord: 3`).

## Visual Inspection (`390x844 dpr=2`)
- `proof/01_wide_390.png`: Clean yard-line turf deck (`10`/`20`), leather football with laces, D-Line bumper ring, and single-row top HUD (`OWN 10`, `DOWN 1ST`, `PTS 0`) with zero score/text overlap.
- `proof/02_signature_390.png`: `2-POINT CONVERSION! +20 YARDS +10,000!` banner active at `OWN 30` with ball traveling up the translucent green center conversion lane (`PTS 10,000`).
- `proof/03_summit_390.png`: `END ZONE` top deck with `TOUCHDOWN!`, gold upright goalposts, confetti particles, and `PTS 75,000`.
