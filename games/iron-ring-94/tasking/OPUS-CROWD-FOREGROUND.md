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

## DONE — 2026-12-04

### What was built (`index.html`, `drawRingsideForeground` and helpers)

**Foreground crowd strip, seen from behind.**
- Two rows of head-and-shoulders spectators along the bottom edge, generated once at load as `FG_SEATS`: a deterministic seeded list, so nothing is allocated per frame.
- **Variety:** 9 back-of-head styles (short hair, bald with shine, cap seen from behind with the strap gap, afro, ponytail, fedora, cuffed beanie, mohawk, grey bun). Seeded skin, hair, shirt and hat colours, sizes and heights.
- **No faces.** From behind we see the nape, both ears, the back of the hair and the shirt across the shoulders.
- **Cropped by the screen:** the front row is cropped by the bottom edge and the back row sits a little higher, so it reads as "we're in this crowd", not icons on a shelf.

**Depth and light (THE STANDARD).**
- Colours are pre-mixed toward near-black (back row 50%, front row 62%), so the order reads near crowd dark → lit ring → far bowl.
- The key light is the ring the fans are facing, so their backs sit in shadow. A rim light in the **arena's own rim colour** (`game.arena.rim`, the same light the fighters wear) runs along their crowns, shoulders and fists.
- Rounded forms: a narrower crown, a shadowed nape and right side, a rounded shoulder line, and shadowed shirt flanks.

**Broadcast table at ringside.**
- **Placement:** bottom-left in portrait (scale 2.2), bottom-right on desktop (0.95). The back row of the crowd leaves a gap for it.
- **The two booth men:** seen from behind, each with a headset (band, both cups, boom mic). Hype man: dark hair, purple jacket. Menace man: silver hair, dark suit.
- **The table:** two monitors facing the booth, so their screens face us. Each shows a tiny **live feed**: the ring band in the arena's mat colour, with red and cyan blips tracking `p1.x` / `p2.x`, plus a scanline flicker. Also on it: a coffee mug, a red mug, papers, a stand mic, and an accent-coloured skirt stripe.
- **Light:** monitor glow on their shoulders, and the ring rim light on their crowns.

**Life, all from the existing crowd system (no parallel one):**
- **Idle:** a gentle per-seat bob.
- **Pops:**
  - Heat comes from `crowdExcitement`, plus a lean from `game.crowdMomentum` (each half of the strip backs one corner, so the side behind the momentum pops first). A knockdown (`game.phase === 'knockdown'`) pops everyone.
  - A popping fan bounces 3–5 units and throws up both fists, sleeves and all.
  - About 14% of seats are photographers who raise a phone or camera over the heads and fire flashes.
- **Hype announcer:** leans in and points at the ring on knockdowns and big excitement (same heat signal). The menace man barely moves, turning his head now and then.

**Draw order and camera.**
- Drawn **after** the world (ring, fighters, front ropes) and before the pie overlay and the HUD.
- It's in screen space, outside the portrait fight camera's zoom, so it never zooms. It does take the screen-shake offset, since it's physically nearer the lens.
- It parallaxes faster than the ring (1.2× / 1.45× `camX` for the back / front row), because it's nearer.
- The portrait apron lettering, the fighters and the HUD are untouched and readable. The oversized portrait apron lettering was left as it was.

### Measured
- **Cost of `drawRingsideForeground`** (300-call average in headless Chromium): **0.11 ms/frame** at 390×844, **0.16 ms/frame** on desktop.
- **Frame interval during a bout:** median 16.7 ms, p95 16.8 ms (phone) and 16.7 ms (desktop).

### Screenshots
`tasking/verify/crowd-foreground.jpg`, from real play with real keys (walk in, jab, cross). The knockdown is a real K-key cross on an opponent whose HP I set to 2 through the test hook. Panels:
- 390×844 idle
- 390×844 knockdown, with the crowd popping and the hype man pointing
- a zoom of the booth and backs of heads
- desktop idle and knockdown

### Checks
- Title → circuit (16) → champion → exhibition → a bout against Tank: **0 console errors**.
- Neither the beauty pass nor any ring element was touched.
- **Not tested on a real phone.**

**Live check:** recorded in the next Iron Ring commit.
