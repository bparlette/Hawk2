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

## DONE — 2026-12-04 (Opus)

**Fix 1 — the stretch.**
- **Cause:** a knocked-down man was never drawn with the fighter rig. The fall and lying states switched to a separate, simplified figure: three smooth boxes (hips, body, head) rotated flat. That is the "long smooth character". My knockdown-drama pass then made it worse by adding legs to that figure, and the looming camera added a 12% vertical stretch during the player's knockdowns.
- **What I changed:**
  - A falling or lying fighter is now drawn with his normal standing rig (same head, face, arms, legs, gloves, proportions), rotated rigidly about his feet. The angles and lift are exactly the original ones: −0.95 rad in flight, −1.48 rad lying.
  - Arms are flung back limp; the shadow sits under the whole body.
  - The trajectory is untouched (`triggerKnockdown` still launches him across the ring at 135 px/s), and so is the landing and settle. Applies to every knockdown source (punches, supers, dives, the press slam, KO/TKO), since all go through the same fall/down states.
  - The looming camera's vertical stretch is removed. It keeps the low framing and zoom.
  - The knockdown drama is intact. One addition: the crawl figure is now sized to the standing rig's length, so crawling doesn't make him long either.
- **Measured** (major-axis length of the fighter's own pixels, drawn alone; rotation-invariant):

  | Fighter | Standing | Mid-fall | Down | Before the fix (fall / down) |
  |---|---|---|---|---|
  | Rico | 50 px | 52 px | 52 px | 65 / 70 px |
  | Player after Otto's slam | 53–55 px | 55 px | 56 px | 65 / 68 px |

  Lying vs standing for the same man: 55 vs 55 px. The crawl reads 62 px only with a glove reaching past his head.
  - The flight is unchanged: 57 px from the attacker mid-fall and 151 px at landing, vs 56 / 146 px before (same launch; the AI's crawl moves him slightly after).

**Fix 2 — super signal.**
- **The growth is fully gone.** No `grow` field, no easing, no draw scale. Fighters always draw at their normal size; nothing else was keyed off it.
- **New signal:**
  - While the meter is full: a soft gold pool of light at his feet plus a faint warm rim behind him, slow 2.6 rad/s pulse, low alpha (peak about 0.34 at the feet pool, 0.16 rim).
  - At the instant the meter fills: a one-second twinkle of six small four-point stars flashing in sequence around him (each about 0.32 s), then only the glow.
  - The yellow rectangle stays gone; the HUD bar is unchanged.
- The booth's "super charged" trigger now keys on the meter filling.
- **Line-book flag:** Neon's play-by-play #10 ("OH NO — LOOK AT HIM SWELL UP! THE SUPER METER IS BOILING OVER!") and color A #4 ("…he's growing bigger than my tax bracket!") now describe growth that no longer happens. The sound lane should re-cut them. I didn't edit the line book.

**Fix 3 — lens blood.**
- No central mass: each splat is one small pixel droplet (r 1.5–2.5 canvas px) with a 1-px highlight.
- 80% of droplets now earn a drip, up to 30 px on phone, running slightly faster, with a bead at the tip. The trail is the effect.
- Counts: knockdown 5 → 2–3; super 3 → 2; heavy hit under 50% HP 1–2 → 1; suplex 2 → 1. The 4 s fade is kept.
- Nothing else in the FX pass changed.

**Evidence** (390×844, `verify/`). Real crosses and the AI's real press, with debug hooks to set the opponent to 2 HP, stage the press, and set the meter to 99 → 100 for the twinkle.
- a: `fix-a1-hit-after.png`, `fix-a2-midfall-after.png`, `fix-a3-landed-after.png`; before: the `-before` trio.
- b: `fix-b1-slam-fall-after.png`, `fix-b2-slam-down-after.png`
- c: `fix-c1-glow.png` + `fix-c1-glow-close.png`; `fix-c2-twinkle.png` + `fix-c2-twinkle-close.png`
- d: `fix-d-blood-full.png` + `fix-d-drip-closeups.png` (four droplets, each dripping); pre-fix blob in `fix-d-blood-before.png` and `camfx-live-knockdown.png`

**Checks:** soak of all 16 opponents and the full phone flow (16 bouts won by knockdown/KO, champion, exhibition bout), both with 0 console errors.

**Not tested on a real phone:** whether the glow reads as "a little" on her screen brightness, and how the rotated fall reads at full speed in hand.

### Fix 4 — crawl removed (added to this brief after the first DONE; same session)

- **The crawl is out entirely, with no traces left:**
  - the stick does nothing while he's down
  - no crawl fields, no crawl animation, no AI crawl
  - no rope pull-up rise
  - the `ropesMash`, `crawl`, `crawlKd`, `riseRopes` and `wobbleRopes` constants are gone
  - the tunnel's crawl widening is gone; the circle is driven by the count alone
  - the `STICK TO CRAWL` and `PULL UP ON THE ROPES` prompts are gone: the banner reads `MASH PUNCH TO GET UP!` / `MASH PUNCH TO RISE!`
  - `rope_crawl` is removed from the booth's events and from the manifest's event list
- **The rest of the drama pass stays:**
  - the staged rise (all fours → one knee → standing) now always happens on the spot where he fell
  - the 2 s wobble (× 1.5 per earlier knockdown this round)
  - the tunnel, heartbeat, looming opponent, escalation and the one save
- **Why he looked "halfway out of the ring":** the AI crawled into the side ropes, and a lying body extends back from his feet past the ropes. With the crawl gone, the rigid (now longer, correctly proportioned) body could still lie across the ropes after a hard knockdown into them. So as he settles, the head end of a lying man eases back inside the ring (feet anchor kept at least 56 px off the rope on the head side).
  - Measured: knocked hard into the right ropes, he landed at x 443 and settled to 416 with his head end at 466 (ring edge 472). Holding the stick for 1.2 s didn't move him; he rose at 416.
- **Regression caught and fixed:** moving the lying figure to the standing rig in Fix 1 had dropped the downed player's mash progress bar (it was drawn inside the old figure's branch). It is now drawn in `render()` above his body (`verify/fix4-mash-bar.png`).
- The looming camera now frames the downed man by his body's centre, not his feet, so a man down near the ropes stays fully in frame.
- **Re-measured:**
  - Knockdown 1: 9 presses. Wobble 2.0 s.
  - Tunnel radius: 195 px at count 5, 61 px at count 8.5.
  - The save fired ("UP AT NINE!").
  - Proportions: Rico 48 px standing / 52 mid-fall / 53 down; player after Otto's slam 55 / 55 / 55.
- **Line-book flag for the sound lane:** Neon's play-by-play #9 ("CLAWING THE BOTTOM ROPE — PURE STUBBORNNESS HOLDING HIM UPRIGHT!") is now unused. Re-cut or drop it; I didn't edit the line book.
- **Evidence:** `verify/fix4-down-at-ropes.png`, `fix4-rise-on-the-spot.png`, `fix4-tunnel-count8.png`, `fix4-save.png`, `fix4-mash-bar.png`. The `fix-a*-after.png` frames were re-shot on this build.

**Live check (served page, commit 5dc0b87), 2026-12-04:**
- Proportions: Rico 49 / 55 / 55 px (standing / mid-fall / down); player after the slam 53 / 55 / 55.
- Blood droplet radii: 2.3, 2.2, 2.2.
- At the ropes: landed at 443, settled to 416, head end at 466. Banner read "MASH PUNCH TO RISE!".
- Mash: 9 presses. Wobble: 2 s. Tunnel: 195 → 61 px. Save fired ("UP AT NINE!").
- 0 console errors on both probes.

**Follow-up tweak (next commit):** the limp lying pose had the gloves flung past the head, which added about 4 px of length. They now rest loose at head height. Measured down length: Rico 50–52 px vs 48–49 standing.

**Live check of the tweak (served page, commit 1100398), 2026-12-04:**
- Rico measured 51 px standing, 50 px mid-fall and 49 px down: the same length lying down as standing.
- Blood droplet radii were 1.8–2.4.
- 0 console errors.
