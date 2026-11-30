# Avalanche Run (`games/down-avalanche`) — Verification Report

- **Live Target**: `https://bparlette.github.io/Hawk2/games/down-avalanche/`
- **Scripted Runner**: `slate_verify.mjs games/down-avalanche --down` (exit code `0`)
- **Timestamp**: `2026-11-30T11:20:14.948Z`

## Checks & Metrics
- **Syntax Check**: 6/6 ES modules (`index.html` + `src/{levels,physics,camera,renderer,audio,game}.js`) valid (`syntaxFiles: 6`).
- **IP Cleanliness**: `ipWordsFound: 0`.
- **3-Trial Downward Physics Stress**: 3/3 plunger charges (`0.74`, `0.84`, `0.92`) descended cleanly to `bestPeak: 3`, `stuckCount: 0`, `nanSeen: false`.
- **Desktop Viewport (`1280x800`)**: `M` key cycles synth mode (`soundModeAfterM: "8bit"`); camera toggle verified (`camOff: false`, `camOn: true`).
- **Mobile Viewport (`390x844, dpr=2`)**:
  - Wide Shot (`01_wide_390.png`): `tier: 1`, `camY: 7`, `cameraMode: "wide"`.
  - Off-Guard Check: `{ enabled: false, blend: 0, timeScale: 1 }`.
  - Signature Shot (`02_signature_390.png`): `AvalGap=223m, CleanDrop Tier=2, cam=ride` (`blend: 0.353`, `timeScale: 0.83`, `score: 5600`).
  - Valley Safe Zone Finale (`03_summit_390.png`): `VALLEY SAFE ZONE! Gap=331m, Score=66000` (`completed: true`).
- **Runtime Errors**: `pageErrors: []`, `consoleErrors: []`, `failedRequests: []`.

## Telemetry Caveat
- Headless Chromium executed with an unlocked `AudioContext` (`launch: 1`, `fanfare: 1`, `organScale: 2`, `organChord: 2`); WebAudio counters reflect triggered events while acoustic speaker output and multi-minute human playtest feel were not directly heard.
