# Vertical Abyss Ascent (Pearl Ascent) — Verification Report (`games/vertical-abyss-ascent/`)

**Live URL:** https://bparlette.github.io/Hawk2/games/vertical-abyss-ascent/

## Reused Engine & Genre Mechanics
- **Reused modules:** `vendor/three.module.min.js`, `src/camera.js` (`CinematicCameraDirector`), and `src/audio.js` (`SynthAudio`) from `games/abyssal-citadel-pinball-neon/` alongside color-graded `4000M -> 0M` ocean depth-zone `CanvasTexture` decks and batched reef pillars in `src/renderer.js`.
- **Genre scoring & signature mechanism:** Ocean depth climb from Hadal darkness through Midnight and Twilight waters into the sunlit turquoise surface (`4000M` to `0M`), buoyant underwater gravity (`GRAVITY = 420`), **Bubble-Stream Express** jets, patrolling 3D **Anglerfish Lure** bash toys (`kind === 'angler'` sweeping horizontally across decks for `+2500 ANGLER STUN!` & bioluminescent sparks), and **Sunlit Surface** Coral Seal summit (`0M SURFACE!`).

## Automated Verification (`node slate_verify.mjs games/vertical-abyss-ascent`)
- **Syntax & IP audit:** `syntaxFiles: 6` (`node --check` passed on all `src/*.js`), `ipWordsFound: 0`.
- **3-trial headless physics check (`charges: [0.74, 0.84, 0.92]`):**
  - `stuckCount: 0`, `bestPeak: 3`, `nanSeen: false` across all 3 trials (`peakTier: 3` on `0.74`, `0.84`, `0.92`).
- **Headless Chromium (`1280x800` desktop + `390x844 dpr=2` mobile):**
  - `pageErrors: []`, `consoleErrors: []`, `failedRequests: []`.
  - Desktop toggles: `soundModeAfterM: "8bit"`, `camOff: false`, `camOn: true`.
  - Mobile wide state: `tier: 1`, `camY: 8068.6`, `cameraMode: "wide"`.
  - Cinematic camera off-guard (`testSignature(true)`): `enabled: false`, `blend: 0`, `timeScale: 1`.
  - Signature shot (`testSignature(false)`): `"Angler Stun=1, BubbleStreams=2, cam=impact"`, `cameraMode: "impact"`, `blend: 0.421`, `timeScale: 0.36`, `score: 2500`.
  - Summit (`testSummit()`): `completed: true`, `"0M SURFACE! Score=67500"`, `score: 67500`.
  - **Audio note:** Headless Chromium does not test audible speaker output; WebAudio triggers were verified via synthesis telemetry counters (`audioStats`: `bash: 1`, `launch: 1`, `tube: 2`, `fanfare: 2`, `organScale: 1`, `organChord: 3`).

## Visual Inspection (`390x844 dpr=2`)
- `proof/01_wide_390.png`: Hadal darkness `4000M` deck with cyan plankton dots, pearl orb, patrolling anglerfish lure, and clean single-row mobile HUD (`4000M`, `STUN 0`, `PTS 0`).
- `proof/02_signature_390.png`: Slow-mo `impact` cinematic push-in (`timeScale: 0.36`) during `ANGLER STUN! +2500` showing the glowing cyan lure, pink fins, and spark burst.
- `proof/03_summit_390.png`: Sunlit turquoise `0M` surface lagoon with golden caustics, coral seals, confetti, and `BREACHED THE SURFACE! SUNLIT PEARL!` (`PTS 67,500`).
