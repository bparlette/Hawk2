# Vertical Racing (Apex Vertical GP) — Verification Report (`games/vertical-racing/`)

**Live URL:** https://bparlette.github.io/Hawk2/games/vertical-racing/

## Reused Engine & Genre Mechanics
- **Reused modules:** `vendor/three.module.min.js`, `src/camera.js` (`CinematicCameraDirector`), and `src/audio.js` (`SynthAudio`) from `games/abyssal-citadel-pinball-neon/` alongside procedural asphalt circuit `CanvasTexture` decks (`LEG 1`..`PODIUM`) with red/white apex kerbs, starting grid boxes, checkered finish, and batched static gantry towers in `src/renderer.js`.
- **Genre scoring & signature mechanisms:** 10 Race Sectors with glowing Checkpoint Timing Gates (`CHECKPOINT 1..9`), an undulating **360° Stunt Loop Express** ramp (`evalRampElevY` hump with slow-mo `ride` cinematic camera tracking behind the ball), **6 live Ghost Rival Formula Cars** (`ghostRivals`) climbing overtake lanes for `+1500 OVERTAKE!` position bonuses, and a **Grand Prix Podium** finish on Tier 10 (`PODIUM P1!`).

## Automated Verification (`node /tmp/slate_verify.mjs games/vertical-racing`)
- **Syntax & IP audit:** `syntaxFiles: 6` (`node --check` passed on all `src/*.js`), `ipWordsFound: 0`.
- **3-trial headless physics check (`charges: [0.74, 0.84, 0.92]`):**
  - `stuckCount: 0`, `bestPeak: 3`, `nanSeen: false` across all 3 trials (`peakTier: 3` on `0.74`, `0.84`, `0.92`).
- **Headless Chromium (`1280x800` desktop + `390x844 dpr=2` mobile):**
  - `pageErrors: []`, `consoleErrors: []`, `failedRequests: []`.
  - Desktop toggles: `soundModeAfterM: "8bit"`, `camOff: false`, `camOn: true`.
  - Mobile wide state: `tier: 1`, `camY: 8190.3`, `cameraMode: "wide"`.
  - Cinematic camera off-guard (`testSignature(true)`): `enabled: false`, `blend: 0`, `timeScale: 1`.
  - Signature shot (`testSignature(false)`): `"Stunt Loop y3d=100.5 + Ghost Rivals Passed=3, cam=ride"`, `cameraMode: "ride"`, `blend: 0.692`, `timeScale: 0.57`, `score: 4500`.
  - Summit (`testSummit()`): `completed: true`, `"PODIUM P1! Wins=1, Score=77000"`, `score: 77000`.
  - **Audio note:** Headless Chromium does not test audible speaker output; WebAudio triggers were verified via synthesis telemetry counters (`audioStats`: `launch: 1`, `tube: 2`, `fanfare: 2`, `ringChime: 8`, `organScale: 1`, `organChord: 3`).

## Visual Inspection (`390x844 dpr=2`)
- `proof/01_wide_390.png`: Dark textured asphalt track, red/white apex kerbs, starting grid slots, Ghost Rival car overtaking in left lane, clean single-row top HUD (`LEG 1`, `PASS 1`, `PTS 1,500`) with zero text collision.
- `proof/02_signature_390.png`: Cinematic slow-mo `ride` chase camera tight behind the crimson/white racer orb soaring over the elevated Stunt Loop Express rails (`y3d=100.5`, `timeScale: 0.57`), with a yellow Ghost Rival car visible ahead.
- `proof/03_summit_390.png`: Tier 10 Checkered Finish deck, 3-step Podium blocks, confetti particles, and `P1 PODIUM FINISH! GRAND PRIX CHAMPION!` (`PTS 77,000`).
