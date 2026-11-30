# Vertical Candy Summit (Sugar Peak) — Verification Report (`games/vertical-candy-summit/`)

**Live URL:** https://bparlette.github.io/Hawk2/games/vertical-candy-summit/

## Reused Engine & Genre Mechanics
- **Reused modules:** `vendor/three.module.min.js`, `src/camera.js` (`CinematicCameraDirector`), and `src/audio.js` (`SynthAudio`) from `games/abyssal-citadel-pinball-neon/` alongside pastel sprinkle/wafer `CanvasTexture` decks, peppermint-striped shooter & safety rails (`createPeppermintTexture()`), and batched candy pylons in `src/renderer.js`.
- **Genre scoring & signature mechanisms:** Scored Chocolate Bar Doors (`barriers`), high-bounce **Gummy Spring Bumpers** (`boostSpd = 680`, squash-stretch recoil + `playSpringBoing()`), twin spinning **Lollipop Swirl Spinners** (`spinners` + `playSpinnerTick()`), **Caramel Swirl Express** rails, and **3-Ball Ice-Cream Crown Multiball** finale on Tier 10 (`ICE-CREAM CROWN! Balls=3`).

## Automated Verification (`node slate_verify.mjs games/vertical-candy-summit`)
- **Syntax & IP audit:** `syntaxFiles: 6` (`node --check` passed on all `src/*.js`), `ipWordsFound: 0`.
- **3-trial headless physics check (`charges: [0.74, 0.84, 0.92]`):**
  - `stuckCount: 0`, `bestPeak: 3`, `nanSeen: false` across all 3 trials (`peakTier: 3` on `0.74`, `0.84`, `0.92`).
- **Headless Chromium (`1280x800` desktop + `390x844 dpr=2` mobile):**
  - `pageErrors: []`, `consoleErrors: []`, `failedRequests: []`.
  - Desktop toggles: `soundModeAfterM: "8bit"`, `camOff: false`, `camOn: true`.
  - Mobile wide state: `tier: 1`, `camY: 8068.6`, `cameraMode: "wide"`.
  - Cinematic camera off-guard (`testSignature(true)`): `enabled: false`, `blend: 0`, `timeScale: 1`.
  - Signature shot (`testSignature(false)`): `"Gummy=1, Spins=1, ChocoDoors=1, cam=impact"`, `cameraMode: "impact"`, `blend: 0.551`, `timeScale: 0.36`, `score: 3400`.
  - Summit (`testSummit()`): `completed: true`, `"ICE-CREAM CROWN! Balls=3, Score=68400"`, `score: 68400`.
  - **Audio note:** Headless Chromium does not test audible speaker output; WebAudio triggers were verified via synthesis telemetry counters (`audioStats`: `spinner: 1`, `launch: 1`, `tube: 2`, `fanfare: 3`, `springBoing: 1`, `organScale: 1`, `organChord: 4`).

## Visual Inspection (`390x844 dpr=2`)
- `proof/01_wide_390.png`: Pastel berry-wafer Tier 1 deck with sugar sprinkles, peppermint-striped shooter divider wall, golden caramel express channel, and clean zero-overlap HUD (`WAFER 1`, `SPIN 0`, `PTS 0`).
- `proof/02_signature_390.png`: Slow-mo `impact` cinematic push-in (`timeScale: 0.36`) capturing `BOING! +650`, `LOLLI SPIN! +250`, and `CHOCOLATE DOOR 1 SMASHED!` confetti burst simultaneously.
- `proof/03_summit_390.png`: Warm pastel `SUNDAE CROWN` Tier 10 deck with Strawberry, Mint, and Vanilla Ice-Cream Scoop seals and 3 active Multiballs (`PTS 68,400`).
