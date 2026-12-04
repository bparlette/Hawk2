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
