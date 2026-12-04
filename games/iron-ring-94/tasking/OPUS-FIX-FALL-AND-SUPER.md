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

Owner clarification (Dec 3, later the same night):

> "Just keep the original way they got knocked down across the ring.
> Without changing their shape."

- **Keep the ORIGINAL knockdown motion**: the way the game did it HOURS
  AGO — this afternoon's build (as of commit `a50b018`, the super-grow
  build, BEFORE the camera FX pass `4e64c31` and the knockdown drama
  pass `0c65f01` landed). Owner confirmed the reference when asked:
  "Original from hours ago." A fighter hit hard is knocked ACROSS the
  ring, body traveling, then down — exactly that motion. Do not replace
  it with a tip-over-in-place fall. If the FX/drama passes changed the
  trajectory or the fall, restore the `a50b018` behavior for the fall
  itself (the drama pass's count/crawl/wobble systems stay — they start
  AFTER he's down).
- The one and only change: **his shape never changes while it happens.**
  Normal proportions at every frame — no vertical stretch, no
  elongation, no smooth smear. The original flight, the original
  landing, the original settle — drawn rigid throughout.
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

## Fix 3 — lens blood: kill the giant blob, keep the dripping drops

Owner, same play session:

> "There is also some giant blob that covers the screen I don't like.
> I like the blood drop that follows though."

The lens-blood splats (`splatBlood` / the BLOOD pool draw in
`drawScreenFX`) render as one big blobby mass per splat — the two large
overlapping rects at r up to 8 (FILL_VIEW) plus satellite flecks read as
a giant blob smeared on the screen, and a knockdown fires 5 at once.

- **Remove the blob:** no large central mass. A splat becomes a few
  SMALL droplets only (r ≈ 1–2.5, never the current 3–8), scattered,
  mostly edges/corners as now. If a droplet grouping reads as a blob at
  phone size, it's still too big.
- **Keep and feature the drip:** the drip streak that runs down from a
  droplet (`b.drip`) is the part she LIKES — keep it exactly, maybe let
  slightly more droplets earn a drip. The trail is the effect; the
  droplet is just its source.
- **Fewer at once:** knockdown burst drops from 5 splats to ~2–3 small
  ones; heavy-hit/super amounts scale down to match. The 4-second fade
  stays.
- Nothing else about the FX pass changes (hurt vision, double vision,
  flashbulbs, etc. untouched).

## Fix 4 — remove the crawl

Owner, same play session:

> "Also he seemed to crawl halfway out of the ring. Maybe no crawl."

The knockdown drama pass's crawl (OPUS-KNOCKDOWN-DRAMA item 1) lets the
downed fighter crawl — in play he crawls halfway out of the ring. It
looks wrong and she wants it out.

- **Remove the crawl entirely.** A downed fighter stays where he fell;
  the get-up (mash, staged rise, wobble) happens on that spot.
- The ropes pull-up variant goes with it (it only existed as the crawl's
  destination). The rest of the drama pass STAYS: staged wobbly get-up,
  tunnel vision, slowing heartbeat, looming opponent, escalating
  knockdowns, the one dramatic save.
- Tunnel vision loses its "crawling widens it" beat — the circle is
  driven by the count alone now.
- Clean up every crawl trace: the `STICK TO CRAWL` banner text, crawl
  state fields, crawl animation. The get-up prompt should read as mash
  only.
- Neon's rope-crawl play-by-play line ("CLAWING THE BOTTOM ROPE…")
  becomes unused — flag it in the DONE entry for the sound lane; do not
  edit the line book yourself.

## Verify (push then verify, per house rule)

- Push to `main` first, then check the SERVED page.
- Evidence at 390×844 from real play, in `tasking/verify/`:
  a. a knockdown sequence (3 frames: hit → mid-fall → landed) showing
     constant body proportions;
  b. the strongman slam knockdown, same check;
  c. meter-full frame showing the subtle glow, and the twinkle frame
     right at the fill;
  d. a knockdown blood frame: small droplets + at least one visible drip
     trail, and NO blob — compare against a pre-fix frame if you can
     capture one.
- Report a measurement for (a): fighter height in px standing vs
  mid-fall (should match, rotation aside).
- Zero console errors through a full bout incl. a KO.
- DONE entry in this file: what caused the stretch and what you changed,
  confirmation the grow code is fully out, the line-book flag, live-check
  result, anything not tested on a real phone.
