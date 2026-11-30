# Solaris Links (Pinball Golf — 9 Holes) — Verification Report

- **Folder:** `games/vertical-pinball-golf/`
- **Live URL:** https://bparlette.github.io/Hawk2/games/vertical-pinball-golf/
- **Reused Engine:** Reused Three.js bundle (`vendor/three.module.min.js`), `src/camera.js` (`CinematicCameraDirector`), and `src/audio.js` (`SoundEngine` + 3 synth modes) from `games/abyssal-citadel-pinball-neon/`, paired with dedicated golf `levels.js`, `physics.js`, procedural links `renderer.js`, and `game.js`.
- **Signature Mechanism:** 9-hole Par 35 scorecard with Tee Shot plunge, debounced flipper stroke counting, Fairway Express drive ramp, Sand Bunkers (high damping + sand save kickout), Water Hazards (`+1 penalty` & drop zone), 8-stroke pickup rule, and Putting Cup Scoops that hole-out, score Eagles/Birdies/Pars, lower animated flags, and advance to the next hole.
- **Summit Moment:** Tier 10 **19th Clubhouse Pavilion** with Claret Jug Trophy bash toy + 3 Champion Putt Seals (`summitCompleted: true`, `score: 62000`).
- **Verification Results (`node /tmp/slate_verify.mjs games/vertical-pinball-golf`):**
  - `syntaxFiles: 6`, `ipWordsFound: 0`, `pageErrors: []`, `consoleErrors: []`, `failedRequests: []`.
  - Physics 3-trial check (`[0.74, 0.84, 0.92]`): `stuckCount: 0`, `bestPeak: 2`, `nanSeen: false`.
  - Desktop `1280x800`: `soundModeAfterM: "8bit"`, `camOff: false`, `camOn: true`.
  - Mobile `390x844` (`dpr=2`): `offGuard: { enabled: false, blend: 0, timeScale: 1 }`, `signature: { summary: "Cup Hole-Out! Score=-2, Holes=1", cameraMode: "impact", timeScale: 0.36, score: 12000 }`, `summit: { completed: true, score: 62000 }`.
  - Audio caveat: Headless Chrome verifies WebAudio triggers via telemetry (`launch: 1, tube: 2, saucer: 1, fanfare: 3, organScale: 2, organChord: 4`), not audible speakers.
- **Screenshots:** `proof/01_wide_390.png`, `proof/02_signature_390.png`, `proof/03_summit_390.png`.
