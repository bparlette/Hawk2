# OPUS — Iron Ring '94: super-ready = fighter grows 25% (replaces box AND glow)

**Repo:** https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
**Game:** `games/iron-ring-94/index.html` (live: https://bparlette.github.io/Hawk2/games/iron-ring-94/)
**Work on `main`, no branches.**
**Supersedes:** `OPUS-SUPER-GLOW.md` (deleted) — the owner changed her mind
before either was built. Do NOT build the glow version.

## Owner direction (Cherie, Dec 3, 2026)

The flashing yellow rectangle around a fighter whose super meter is full
looks like a debug box. First fix considered was a glow; her call instead:

> "Or maybe increase their size 25% instead of glow"

So: **when a fighter's super meter is full, the fighter himself grows 25%
bigger.** The size IS the signal — no box, no glow, no rectangle.

## The change

In `index.html`, the fighter draw code has a `// ---- Super Ready Aura ----`
block (search for that comment) that draws the yellow `strokeRect` when
`f.sp >= 100`. Remove the rectangle entirely and instead:

- While `f.sp >= 100`, draw that fighter at **1.25× scale**, anchored at the
  feet (ground position, shadow and ring placement unchanged — he grows UP
  from the canvas, not into it).
- Ease the growth: scale lerps up over ~0.25 s when the meter fills and
  shrinks back over ~0.25 s when the super is spent or the meter drops.
  No popping.
- Visual only: hitboxes, punch range, movement speed and damage stay exactly
  as they are at normal size. (If the game's draw scale and hitbox share a
  constant, separate them — gameplay numbers must not change.)
- Applies to both fighters, player and AI, in every mode.
- The HUD super bar stays as is. No other changes.

## Verify (push then verify, per house rule)

- Push to `main` first, then check the SERVED page.
- Screenshots at 390×844 from real play: same fighter at normal size vs at
  full meter (grown), side by side in the DONE entry — use the game's
  debug/test hooks if it has them to fill the meter, and say what you used.
  Save under `games/iron-ring-94/tasking/verify/`.
- Confirm with a measurement, not eyeballs: report the drawn height in px
  before/after (should be ~1.25×) and confirm punch range/hitbox numbers are
  unchanged.
- Zero console errors in a title → bout flow; confirm he shrinks back after
  the super is used.
- DONE entry in this file: what you changed, measurements, screenshot
  locations, live-check result, and anything not tested on a real phone.

## DONE — 2026-12-04

**Changed in `index.html`:**
- **Box removed:** the `// ---- Super Ready Aura ----` block, the flashing yellow `strokeRect`, is gone. There is no glow and no other marker.
- **`f.grow` (0..1) on every fighter:**
  - Eased in `updateFighter`: toward 1 while `f.sp >= 100`, back toward 0 otherwise, at a rate of 4/s, so about 0.25 s each way.
  - It's a linear ramp drawn through a smoothstep, so the size never pops.
- **Draw scale only:** `drawFighter` scales the body by `1 + 0.25·smoothstep(grow)`.
  - The scale is applied at the existing transform origin, `project(...).sy`, which sits at the feet. He grows up from the canvas and doesn't sink into it.
  - The ground shadow is drawn before that transform and is unchanged.
- **Applies to both fighters** in every mode, since it lives in `updateFighter` / `drawFighter`.
- **Untouched:** hitboxes, ranges, speed and damage. Hit tests use world-unit `rangeX` / `rangeZ` (`resolveHit` line ~1599 and the active-frame check) and never read `grow`. Draw scale and hitboxes shared no constant, so nothing needed separating. The HUD super bar is unchanged.
- **Test hook:** `window.__IR` now also exposes `drawFighter`, `startMove` and `project`.

**Measurements** (headless Chromium, 390×844; `__IR.game.p1.sp = 100` used to fill the meter):

| | Meter < 100 | Meter full | Ratio |
|---|---|---|---|
| Drawn body height, foot anchor → top of head, mean of 24 idle frames | 54.2 px (54–55) | 68.5 px (67–70) | **1.26×** (target 1.25×; pixel rounding plus idle bob) |
| Jab hit/miss by distance; opponent held in place, 3 tries each | 36 hit, 40 miss | 36 hit, 40 miss | identical |

- **Foot position:** identical in both, at y = 396.0.
- **Ease in:** reached full size 245 ms after the meter filled.
- **Shrink:** after the super is thrown, `sp` drops to 0 and `grow` reaches 0 in about 0.4–0.6 s. That includes the super's own startup, during which the meter is still being spent.

**Screenshots:** `tasking/verify/super-grow-390x844.png` shows real play against Rico with real keys: normal, then grown at full meter, then shrunk back after the super (L key).

**Errors:** 0 console errors in the title → bout run, the super throw and the measurement runs. **Not tested on a real phone.**

**Live check:** recorded in the next Iron Ring commit.

**Live check** (after `a50b018` deployed): the served page contains the grow transform, and `Super Ready Aura` is gone. The measurement script was re-run against https://bparlette.github.io/Hawk2/games/iron-ring-94/: body 54.2 → 68.6 px, ratio **1.27**, 0 errors.
