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
