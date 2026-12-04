# OPUS — Iron Ring '94: camera & damage FX pass (owner's picks)

**Repo:** https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
**Game:** `games/iron-ring-94/index.html` (live: https://bparlette.github.io/Hawk2/games/iron-ring-94/)
**Work on `main`, no branches.**

## Owner direction (Cherie, Dec 3, 2026)

From her own gameplay video: the camera sits wide and static and the fight
feels flat. She asked for camera tricks and damage feedback, then picked
from a menu. Build EXACTLY these seven — nothing else from the menu
(no KO slow-mo, no hit-shake package, no sweat spray this pass):

1. **Hurt vision (hers).** When the PLAYER's fighter is getting beaten bad:
   - Below ~35% HP: screen edges go soft/dark (vignette + slight blur feel),
     colors desaturate a notch. It breathes with his state — worse as HP drops.
   - After a heavy hit (haymaker-class and up) or a knockdown against him:
     brief DOUBLE VISION — a ghost copy of the scene offset a few pixels,
     ~0.5 s, then it clears.
   - Playability guardrail: effects live at the edges and stay brief; the
     fighters, HUD, and touch controls stay readable at all times. If she
     can't read the fight, the effect is too strong.
2. **Blood on the lens (hers).** When EITHER fighter is beaten bad — big
   hits, knockdowns, low-HP exchanges — blood droplets splatter onto the
   camera (screen-space, mostly edges/corners, a few streaks that drip
   slightly). Splatter accumulates with damage taken and fades over ~4 s.
   Pixel-art droplets in the game's palette, not photo-real gore.
3. **Living camera (hers).** The camera stops sitting still:
   - Slow push-in as the fighters close distance; ease back out when they
     separate. The fight should fill the phone screen (portrait 390×844 is
     the reference framing — today the bout plays in the top third).
   - Quick punch-zoom on knockdowns and on supers (fast in, hold a beat,
     ease back).
   - Keep both fighters + their shadows in frame at all times; the HUD is
     screen-fixed and never zooms.
4. **Dazed tilt.** While a fighter is in the dizzy state (stars out), the
   whole picture tilts a few degrees and sways gently until he recovers.
   Applies whichever fighter is dazed; if it's the player, it stacks with
   hurt vision.
5. **Muffled world.** When the PLAYER is the one hurt bad (same ~35% HP
   trigger): crowd and music duck down and muffle (lowpass if the audio
   stack allows, volume duck at minimum), a heartbeat and a faint ear-ring
   come up. Sound recovers as he survives / the round resets. If he's the
   one dishing it out, audio stays normal — this is a *you're in trouble*
   signal.
6. **Rope cam.** A fighter knocked/thrown into the ropes: the ropes ripple
   visibly and the camera bumps like a jostled ringside cameraman (one
   short jolt, not a shake package).
7. **Flashbulb storm.** On every knockdown, a burst of camera flashbulbs
   pops across the crowd for ~1 s. Plug into the existing crowd system
   (`shiftCrowd` / `crowdMomentum` from the beauty pass) rather than
   building a parallel one.

## Constraints

- THE STANDARD applies (docs/THE-STANDARD.md in gamepress): everything at
  phone size, 390×844, real-play evidence.
- Do not regress: the 15-fighter roster work, the beauty pass (ropes,
  corner pads, crowd, backdrops), the foreground-crowd task if it has
  landed, or the super-grow task if it has landed. If those aren't in yet,
  build this pass so it composes with them (screen-space FX layer + camera
  transform are the natural seams).
- Performance: FX must hold the game's current frame rate on a phone —
  no per-frame full-screen canvas copies at full res if a cheaper route
  (CSS filter on the canvas element, pre-rendered splatter sprites,
  transform on a wrapper) gets the same look. Say which route you chose
  and the measured frame cost in the DONE entry.
- Every effect needs an off-ramp: round end, KO, and rematch reset all FX
  state cleanly.

## Verify (push then verify, per house rule)

- Push to `main` first, then check the SERVED page.
- Evidence at 390×844 from real play (debug hooks to set HP / force a
  knockdown are fine — say what you used), saved under
  `games/iron-ring-94/tasking/verify/`:
  a. hurt vision + double vision frame(s) with the player below 35% HP;
  b. blood-on-lens frame after a knockdown;
  c. camera pushed-in frame vs today's wide frame (before/after pair);
  d. dazed tilt frame; flashbulb frame on a knockdown.
- For muffled world and rope cam (hard to screenshot): describe exactly
  what triggers and what changes, and confirm by playing a bout start to
  finish with zero console errors.
- DONE entry in this file: what you built per item (1–7), the tech route
  for the screen effects, measured frame cost, screenshot locations,
  live-check result, and anything not tested on a real phone.

## DONE — 2026-12-04 (Opus)

All seven items are in `games/iron-ring-94/index.html`. There are two seams:
- `applyFightCamera()` is the world transform. It replaces the old portrait-only zoom.
- `drawScreenFX()` is a screen-space layer drawn after the foreground crowd and under the HUD.

State lives in one `FX` object. `updateFX(dt)` runs every frame.

1. **Hurt vision + double vision.**
   - Hurt vision starts when the player is below 35% HP. `FX.hurtK` = 0.35 → 1.0 as HP goes from 35% → 0, eased.
   - It brings a dark elliptical vignette that breathes faster the worse he is, and desaturates the canvas (CSS `saturate()` down to 0.5).
   - Double vision is a 0.5 s ghost of the scene, offset 2–6 px at α ≤ 0.33. It fires on any hit to the player of 15+ damage, a super, or a knockdown.
2. **Blood on the lens.**
   - A pool of 28 preallocated pixel-art droplets: a body, a highlight, two spatter specks and an optional drip.
   - Mostly at the screen edges and corners; each fades within 4 s.
   - Spawns:
     - 5 drops on every knockdown
     - 3 on a super
     - 1–2 on a heavy hit to a man under 50% HP
     - 1 on any hit to a man under 25% HP
     - 2 on a suplex
3. **Living camera** (portrait and desktop).
   - Portrait zoom target is 1.45–2.5× (desktop 1.0–1.28×). It pushes in as they close and eases out as they part (rate dt×2.2).
   - It is always capped by a fit limit so both fighters and their shadows stay in frame. Measured: 1.29× at 220 px apart, 2.26× at 40 px.
   - Punch-zoom: +20% on a super, +30% on a knockdown. Envelope is 0.1 s in, held to 0.35 s, eased out by 1.0 s.
4. **Dazed tilt.** While either fighter is dizzy, the world camera rolls slowly (±0.05 rad at 1.7 rad/s) and adds 6% zoom. It eases back out when the dizzy ends. The HUD never tilts.
5. **Muffled world.**
   - The SoundEngine now has a world bus: music + crowd → lowpass → duck gain → out. Punches stay dry.
   - Below 35% HP the lowpass slides 18 kHz → 650 Hz and the world ducks to 45%, both following hurtK (measured 1.4–1.8 kHz at 12% HP).
   - Also on the dry path:
     - A lub-dub heartbeat at 74→118 bpm.
     - A faint 3.52 kHz ear ring at gain 0.008×hurtK, faded rather than re-created.
   - `sfx.worldState` reads 'hurt' / 'normal'. The sound pass extends this same state machine.
6. **Rope cam.**
   - Any rope bounce (impact > 35) makes the three ropes ripple out of phase as the bend decays (cos 34 rad/s, 1.2 s).
   - A hard bounce (impact > 70) also gives one 0.24 s camera jostle toward that side (5 px over, 2 px down) and a rope-creak noise.
   - Measured: a 260 px/s bounce into the right ropes → bend 11, jolt fired.
7. **Flashbulb storm.** For 1 s after a knockdown the crowd fires 3 flashes per frame, with the flash cap raised to 40 for the storm only (normal cap stays 12).

**Off-ramps.**
- `resetFX()` runs at bout start (including rematch) and at every round start. It clears blood, tilt, double vision, storm, punch-zoom and rope clocks.
- Hurt vision only counts during the active and knockdown phases, so it fades out at round end and KO.
- The CSS filter is cleared on every non-fight screen.

**Tech route and cost.**
- Vignette: a 64×128 offscreen gradient, built once and stretched.
- Desaturation: a CSS filter on the canvas element, written only when its quantised value changes.
- Blood: plain pixel rects.
- Double vision: the one self-copy (`drawImage(canvas)`). It runs only for its 0.5 s, at the game's native 384-wide canvas (not device resolution).
- Measured in headless Chromium (software raster, so a real phone's GPU should do better):
  - `drawScreenFX` with everything maxed (full hurt vision, 28 drops) = 0.80 ms phone / 0.36 ms desktop.
  - With the double-vision copy also running = 1.79 ms / 0.38 ms.
  - `updateFX` = 0.001 ms.
  - Frame interval held at 16.7 ms median and 16.8 ms p95.

**Evidence** (390×844, in `verify/`). Debug hooks were used: `__IR.game.p1.hp` to set low HP, `FX.dv` re-armed for the double-vision frame, and the opponent set to dizzy for the tilt. Knockdowns come from a real cross keypress against an opponent left on 2 HP.
- a: `camfx-a-hurt-doublevision.png`
- b: `camfx-b-knockdown-storm-blood.png` (blood + flashbulb storm + punch-zoom)
- c: `camfx-c-before-live-camera.png` (the live page before this push) vs `camfx-c-after-living-camera.png`, at the same 40 px separation
- d: `camfx-d-dazed-tilt.png`
- e: `camfx-e-rope.png`

**Checks.**
- Soak: all 16 opponents × 25 s of AI play, 0 errors.
- FX probe run: 0 errors.
- Full phone flow (title → bout 1 win → jump to the final bout → champion → exhibition select → a bout), real keys: 0 errors. Time-to-result per bout is the same as the pre-change build (15.2 s vs 15.1 s).

**Foreground-crowd live check** (commit 5e6081e): `camfx-c-before-live-camera.png` was shot on the served page and shows the ringside backs of heads and the broadcast table live, with 0 errors.

**Not tested on a real phone:**
- How the audio sounds: muffle depth, heartbeat level, ear ring. The owner's phone is the audio gate.
- Real-GPU frame cost.
- Whether the tilt or the double vision feels nauseating in hand.

**Live check (served page, commit 4e64c31), 2026-12-04:**
- I re-ran the FX probe against https://bparlette.github.io/Hawk2/games/iron-ring-94/ at 390×844, with the same results as local:
  - zoom 1.29× far and 2.26× close
  - hurt vision: hurtK 0.72, `saturate(0.65)`, world lowpass at 1.78 kHz, state 'hurt'
  - tilt 0.94
  - knockdown by real cross: storm, punch-zoom 2.38×, 6 blood drops, all cleared by 4.7 s
  - rope bounce: bend 11, jolt fired
- 0 console errors.
- Frame: `verify/camfx-live-knockdown.png`.
