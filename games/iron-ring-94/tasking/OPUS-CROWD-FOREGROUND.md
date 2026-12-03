# OPUS — Iron Ring '94: foreground crowd (backs of heads) + announcer table

**Repo:** https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
**Game:** `games/iron-ring-94/index.html` (live: https://bparlette.github.io/Hawk2/games/iron-ring-94/)
**Builds on:** the roster + beauty pass at 40a4681. Work on `main`, no branches.

## Owner direction (Cherie, Dec 3, 2026 — verbatim)

> "Fill the crowd at the bottom of the screen obviously back of their heads and even announcer table"

## What to build

### 1. Foreground crowd strip — bottom of the screen
The spectators between the camera and the ring are seen FROM BEHIND. Fill the
bottom edge of the screen with a ringside crowd drawn as the **backs of their
heads**:

- Rows of head-and-shoulders silhouettes along the bottom edge, overlapping
  the apron/foreground — heads at varied heights, sizes and skin/hair tones,
  varied hair (bald, caps, afros, ponytails, hats), shoulders/shirts below.
- It must read instantly as "we're sitting behind these people": no faces, no
  eyes — backs of heads only. Darker/foreground shading than the far crowd
  bowl so the depth reads (near crowd dark, ring lit, far crowd behind).
- They are alive: gentle idle bob; on knockdowns and big momentum swings they
  bounce, throw arms up, and flashbulbs pop — reuse the existing crowd
  momentum system (`shiftCrowd`, `crowdMomentum`, `crowdFlashes`) rather than
  inventing a parallel one.
- Keep the strip shallow enough that the fighters, the apron lettering and
  the HUD stay fully readable at 390×844 portrait. Heads should overlap the
  bottom edge (cropped by the screen edge) so it feels like a crowd you're
  inside, not a row of icons on a shelf.

### 2. Announcer table at ringside
Add a broadcast/announcer table in the foreground, ringside:

- A table at the bottom of the screen (side or corner placement is fine —
  judge what composes best at 390×844 and desktop), with **two announcers
  seated behind it, also seen from behind / three-quarter back** (headsets on,
  backs of heads to match the foreground crowd).
- Dressing: broadcast monitors on the table (tiny live "feed" glow is a plus),
  mugs, papers, a mic. Keep it readable at phone size with simple shapes —
  don't let it eat the ring.
- Subtle life: one announcer leans in / gestures on knockdowns, synced to the
  same crowd-excitement beats.

## Constraints
- THE STANDARD applies (see gamepress docs/THE-STANDARD.md): consistent key
  light on the new elements, dimensional shading — not flat stickers.
- Don't regress the just-shipped beauty pass (sagging ropes, corner pads,
  "94" mat emblem, 8-kind far crowd, arena backdrops, fighter lighting).
- No new dependencies; keep the game's existing draw architecture. The
  foreground crowd + table draw AFTER the ring (they're in front of it).
- Portrait note: the oversized apron lettering in portrait was pre-existing
  and the owner left it alone last round — don't "fix" it as part of this.

## Verify (push then verify, per house rule)
- Push to `main` first, then check the SERVED page.
- Screenshots from real play at 390×844 AND desktop: idle bout, a knockdown
  moment (foreground crowd reacting), and one shot where the announcer table
  is clearly readable. Save under `games/iron-ring-94/tasking/verify/`.
- Zero console errors in a full title → circuit → bout flow.
- DONE entry in this file: what was built, how the crowd/table are drawn,
  how they hook into the momentum system, the measured frame time, and the
  live-check result. State plainly anything not tested on a real phone.
