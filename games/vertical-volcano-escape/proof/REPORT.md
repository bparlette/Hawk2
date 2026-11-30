# Vertical Volcano Escape (Caldera Rise) — Verification Report (`games/vertical-volcano-escape/`)

**Live URL:** https://bparlette.github.io/Hawk2/games/vertical-volcano-escape/

## Reused Engine & Genre Mechanics
- **Reused modules:** `vendor/three.module.min.js`, `src/camera.js` (`CinematicCameraDirector`), and `src/audio.js` (`SynthAudio`) from `games/abyssal-citadel-pinball-neon/` alongside procedural basalt magma-fissure `CanvasTexture` decks (`VENT 1`..`SUNRISE`) and batched caldera pillars in `src/renderer.js`.
- **Genre scoring & signature mechanism:** 10 volcanic rock tiers leading to the golden `SUNRISE RIM` summit, cracked basalt gates, **Thermal Updraft Express** jets, and a live **Rising 3D Molten Lava Floor (`lavaY` + `lavaGroup`)** with live `LAVA +XXm` distance HUD (touching magma triggers an explosive Heat Rebound launch and pushes the lava surface back slightly so play continues cleanly).

## Automated Verification (`node /tmp/slate_verify.mjs games/vertical-volcano-escape`)
- **Syntax & IP audit:** `syntaxFiles: 6` (`node --check` passed on all `src/*.js`), `ipWordsFound: 0`.
- **3-trial headless physics check (`charges: [0.74, 0.84, 0.92]`):**
  - `stuckCount: 0`, `bestPeak: 3`, `nanSeen: false` across all 3 trials (`peakTier: 3` on `0.74`, `0.84`, `0.92`).
- **Headless Chromium (`1280x800` desktop + `390x844 dpr=2` mobile):**
  - `pageErrors: []`, `consoleErrors: []`, `failedRequests: []`.
  - Desktop toggles: `soundModeAfterM: "8bit"`, `camOff: false`, `camOn: true`.
  - Mobile wide state: `tier: 1`, `camY: 8190.3`, `cameraMode: "wide"`.
  - Cinematic camera off-guard (`testSignature(true)`): `enabled: false`, `blend: 0`, `timeScale: 1`.
  - Signature shot (`testSignature(false)`): `"Thermal Updraft=2, LavaY=9006.9, cam=ride"`, `cameraMode: "ride"`, `blend: 0.641`, `timeScale: 0.6`.
  - Summit (`testSummit()`): `completed: true`, `"SUNRISE RIM! Seals=0, Score=65000"`, `score: 65000`.
  - **Audio note:** Headless Chromium does not test audible speaker output; WebAudio triggers were verified via synthesis telemetry counters (`audioStats`: `launch: 1`, `tube: 2`, `fanfare: 2`, `organScale: 1`, `organChord: 3`).

## Visual Inspection (`390x844 dpr=2`)
- `proof/01_wide_390.png`: Basalt fissure cavern deck with the glowing 3D rising molten lava surface cresting right below Tier 1 (`LAVA +114m`) and clean zero-overlap HUD.
- `proof/02_signature_390.png`: Slow-mo `ride` cinematic camera tracking the golden shield orb up the Thermal Updraft Express while `LAVA +51m` surges beneath.
- `proof/03_summit_390.png`: Tier 10 golden `SUNRISE RIM` gradient deck, confetti, and `SUNRISE RIM ESCAPE COMPLETE! SAFE ABOVE MAGMA!` (`LAVA +886m`, `PTS 65,000`).
