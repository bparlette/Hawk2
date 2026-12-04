# OPUS — Iron Ring '94: two owner corrections — knockdown fall + super signal

**Repo:** https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
**Game:** `games/iron-ring-94/index.html` (live: https://bparlette.github.io/Hawk2/games/iron-ring-94/)
**Work on `main`, no branches.**

## Owner direction (Cherie, Dec 3, 2026 — from playing the live build)

> "I don't like how they turn into long smooth characters when they get
> knocked down. I also don't like when they grow in size for power punch.
> Let's just have them glow a little or twinkle for a second."

Two fixes. Both are corrections to shipped work — the rest of tonight's
builds (crowd, camera FX, knockdown drama, strongman) stay untouched.

## Fix 1 — the knockdown fall stretches the fighter. Stop that.

When a fighter is knocked down, his body currently stretches into a long,
smooth shape as he falls. It reads wrong and she hates it.

- The falling fighter keeps his **normal proportions at every frame** —
  no vertical stretch, no elongation, no smooth smear. He goes down as a
  rigid pixel body: rotate/tip over from the feet (or a short airborne
  tumble for big knockdowns), land on his back, one small settle bounce,
  done.
- Keep the knockdown drama pass intact on top of it: the count, crawl,
  tunnel vision, looming camera all still work — this fix is only about
  HOW the body falls.
- If the stretch is coming from a squash-and-stretch setting, the answer
  is *less*, tuned to a frame or two of impact squash on LANDING only
  (wide, not long) — never a stretched fall.
- Applies to every knockdown source: punches, supers, dives, the
  strongman's slam, TKO/KO falls.

## Fix 2 — super-ready: kill the growth, back to a subtle glow + twinkle

This **supersedes OPUS-SUPER-GROW.md** (built in a50b018) and the original
box. Owner's final word: no growth at all.

- Fighters are **always their normal size**. Remove the 1.25× draw scale
  and its easing completely — check nothing else keyed off it (shadows,
  the camera FX punch-zoom framing, the looming knockdown camera).
- New super-ready signal, deliberately subtle:
  - While the meter is full: a **soft, low glow** around the fighter —
    gentle gold light pooled at the feet with a faint rim, low alpha,
    slow pulse. "Glow a little" is the spec — if it reads at a glance
    across the room, it's too much.
  - The moment the meter FILLS: a **one-second twinkle** — a few small
    sparkle stars around the fighter that flash and fade (~1 s), then
    only the soft glow remains.
- The yellow rectangle stays gone. The HUD super bar is unchanged.
- Neon's play-by-play line for super-charged ("LOOK AT HIM SWELL UP!")
  is now wrong — flag it in the DONE entry so the line gets re-cut by
  the sound lane; do not edit the line book yourself.

## Verify (push then verify, per house rule)

- Push to `main` first, then check the SERVED page.
- Evidence at 390×844 from real play, in `tasking/verify/`:
  a. a knockdown sequence (3 frames: hit → mid-fall → landed) showing
     constant body proportions;
  b. the strongman slam knockdown, same check;
  c. meter-full frame showing the subtle glow, and the twinkle frame
     right at the fill.
- Report a measurement for (a): fighter height in px standing vs
  mid-fall (should match, rotation aside).
- Zero console errors through a full bout incl. a KO.
- DONE entry in this file: what caused the stretch and what you changed,
  confirmation the grow code is fully out, the line-book flag, live-check
  result, anything not tested on a real phone.
