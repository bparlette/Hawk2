# Neon task — flight games: make the F/A-18 FLY like it did in Skyfire Jet

Owner feedback (Cherie, Dec 8, 2026, after playing the live builds): "Left and right should turn and roll it. Tilt up and down is unnatural. Needs wind and jet engine look and shadows — things to make it feel more real. The jet in the game we created this week felt better and more real."

She means Skyfire Jet (Hawk2 `games/skyfire-jet/`, the game this jet model came from) felt right, and the two geo flight games feel wrong. Port Skyfire Jet's flight feel — study how `jet.js` and its game loop handle bank, pitch, and speed there, and bring THAT feel to both games below.

## Exact locations

- Games to fix (repo https://github.com/bparlette/Hawk3, branch `main`):
  - `games/pocket-flight/` — live: https://bparlette.github.io/Hawk3/games/pocket-flight/
  - `games/cesium-city-flight/` — live: https://bparlette.github.io/Hawk3/games/cesium-city-flight/
- Feel reference (repo https://github.com/bparlette/Hawk2, branch `main`): `games/skyfire-jet/` — its jet flight model is the target feel.
- Work on `main` only. No branches.

## Required changes (both games)

1. **Banked turns.** Left/right input must ROLL the jet into the turn as it turns — bank angle proportional to turn input/rate, easing in and out smoothly (no snap). Heading change should read as a consequence of the bank, the way Skyfire Jet does it. Level flight returns to wings-level smoothly when input is released.
2. **Natural pitch.** Up/down tilt currently feels unnatural. Pitch must ease (accelerate/decelerate into the commanded attitude), with climb/dive rates that feel like a jet, not a camera slider. Match Skyfire Jet's pitch response curve and limits.
3. **Wind.** Add airflow you can see and feel: speed streaks / air particles streaming past the jet that scale with airspeed, plus a subtle FOV widening at full throttle if the camera supports it. Still air at low speed, rushing at high speed.
4. **Jet engine look.** Exhaust that reads as a jet engine: nozzle glow and afterburner flame that grows with throttle, faint exhaust trail/shimmer. It must respond to throttle input, not be a static sprite.
5. **Shadows.** The jet must cast a shadow on the ground/city below it (real shadow or a projected blob that scales/softens with altitude) so height above ground reads at a glance. In Cesium City Flight use the model's shadow or an equivalent ground-projected blob; in Pocket Flight a ground blob under the jet on the map.
6. **Feel parity check.** Before calling it done, fly both games back-to-back against Skyfire Jet: turn entry, turn exit, pitch up, pitch down, full-throttle run. The geo games should feel like the same jet.

## Do not break

- Gates/rings, HUD, scoring, best-time storage, and the win/finish flow in both games.
- Full-vertical phone fill: canvas exactly 390×844, no letterboxing.
- Touch controls per the gamepress standard (floating stick, getInput() merged with keyboard); HTML UI z-index ≥ 1100; double-tap zoom / browser gestures blocked.
- Zero console/page errors.

## Evidence required in your DONE entry

- Before/after numbers: bank angle at full left/right input, pitch response (time to reach commanded climb/dive attitude), in both games.
- Screenshots or a short clip showing: mid-bank turn, afterburner at full throttle, wind streaks at speed, and the jet's ground shadow.
- Play evidence from real input (not state pokes): a flown gate/ring pass in each game after the changes.
- Write the DONE entry in THIS file with method, tools, and output locations (show your work), then push to `main` and verify the served builds at the live URLs above match what you pushed.
