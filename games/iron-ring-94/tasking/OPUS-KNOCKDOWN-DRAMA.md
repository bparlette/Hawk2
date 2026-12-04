# OPUS — Iron Ring '94: knockdown drama pass (owner's picks)

**Repo:** https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
**Game:** `games/iron-ring-94/index.html` (live: https://bparlette.github.io/Hawk2/games/iron-ring-94/)
**Work on `main`, no branches.**

## Owner direction (Cherie, Dec 3, 2026)

The knockdown / get-up beat is currently dead time. She picked seven
mechanics to make it the most dramatic moment in the fight. Build EXACTLY
these seven (the one menu item she did NOT pick — blowing up the ref's
count into a screen event — stays out; the existing count keeps working
as it does today):

1. **Crawl for the ropes.** While down and the count runs, the downed
   fighter can crawl (stick = crawl direction, slow). Reaching the ropes
   lets him pull himself up on them: getting up from the ropes is faster
   than getting up mid-ring and skips part of the wobble (item 2). If the
   camera FX pass (OPUS-CAMERA-FX.md) has landed, this is where its rope
   cam earns its keep.
2. **Wobbly get-up.** Rising happens in stages — knees → one knee →
   standing — and for ~2 s after standing the fighter is unsteady:
   stumbles a step, punches weak, guard late. Pairs with the dazed tilt
   from the camera FX pass when it's the player. Surviving a knockdown
   must have a visible cost, not a clean reset.
3. **Tunnel vision.** While the PLAYER is down, the picture narrows to a
   circle around the ref / his own fighter as the count climbs — the
   higher the count, the smaller the circle. If it closes to black, that's
   the 10. Crawling toward the ropes visibly widens it a little (hope has
   a picture). AI knockdowns: no tunnel (it's the player's dread, not a
   spectacle filter).
4. **Heartbeat slows.** Extends the muffled-world audio from the camera
   FX pass: while the player is down, the heartbeat slows beat by beat
   with the count. Rising makes it race back up to normal. If the camera
   FX pass hasn't landed yet, build the audio hook so the two compose
   (duck world audio while down, heartbeat on top).
5. **The opponent looms.** During the player's knockdown, the camera
   drops low near the canvas: the standing opponent is framed big over
   the downed fighter, backlit, flashbulbs behind him (the flashbulb
   system from the camera FX pass if present). He waits — no cheap shots
   during a count, this is theatre.
6. **Second knockdown is worse.** Each knockdown a fighter suffers in the
   SAME round makes the next get-up harder: more mash required, slower
   crawl, longer wobble. Round reset clears it. Applies to both fighters
   (the AI's mash-equivalent scales the same way — state how you modeled
   it). Comebacks should get rarer and more heroic, not routine.
7. **One dramatic save.** Once per FIGHT (not per round), a fighter who
   would stay down at 9 can rise on the save instead: crowd erupts,
   flashbulb storm, and he comes up with his super meter filled. Mark it
   clearly when it fires (popup/callout language in the game's voice) so
   the player knows the miracle is spent. AI can use its save too — once.

## Constraints

- The count itself, round flow, and KO/TKO rules stay as they are except
  where these seven items touch them. No difficulty rebalance beyond
  item 6's escalation.
- Player readability: during crawl/wobble the controls must stay honest —
  show the mash prompt in the game's existing prompt language, and the
  crawl must read clearly at 390×844 (he's moving, direction is obvious).
- THE STANDARD (gamepress docs/THE-STANDARD.md) for all new animation:
  the crawl, the staged rise, and the wobble are real movement cycles
  with follow-through and ground shadow, true to the game's camera.
- Compose with in-flight work (camera FX, super grow, strongman, chef
  cut, foreground crowd): build against what has landed when you start;
  undo none of it.

## Verify (push then verify, per house rule)

- Push to `main` first, then check the SERVED page.
- Evidence at 390×844 from real play (debug hooks to force knockdowns /
  set counts are fine — say what you used), in `tasking/verify/`:
  a. crawl mid-ring → ropes pull-up sequence (2–3 frames);
  b. wobbly rise frames (knees → standing → stumble);
  c. tunnel vision at a high count (8–9);
  d. the looms framing with the opponent over the downed player;
  e. the dramatic save firing (callout visible).
- Report measured numbers: mash counts for knockdown 1 vs 2 vs 3 in a
  round, crawl speed vs walk speed, wobble duration at the ropes vs
  mid-ring, tunnel radius at counts 5 vs 9.
- Audio items (heartbeat): describe trigger + behavior precisely and
  confirm in a full played bout; zero console errors throughout.
- DONE entry in this file: what you built per item (1–7), measurements,
  screenshot locations, live-check result, how the AI's get-up scaling
  was modeled, and anything not tested on a real phone.

## DONE — 2026-12-04 (Opus)

All seven items are built in `games/iron-ring-94/index.html`. Tuning lives in one `KD` table. Everything composes with the camera-FX pass (rope cam, tilt, flashbulbs, the world-audio state machine). The ref's count, the 3-knockdown TKO and KO rules are unchanged.

1. **Crawl for the ropes.**
   - While down, the stick crawls him: face-down, head leading, hand over hand with the legs dragging, and his shadow under the whole body.
   - Speed is 22 px/s on the first knockdown (walk is 88 px/s, so 25%).
   - Reaching a side rope:
     - The rope gives and the rope cam jolts toward that side.
     - An "ON THE ROPES!" popup shows, and the prompt changes to "MASH PUNCH — PULL UP ON THE ROPES!".
     - Every press counts 1.5×.
     - The rise becomes a rope pull-up: 0.7 s instead of 1.2 s, both gloves high on the top rope, with the rope bending in toward him.
     - The wobble is halved (1.0 s instead of 2.0 s).
   - The AI crawls too: toward a rope within 90 px while it still has more than 15% of its get-up to go.
2. **Wobbly get-up.**
   - The rise has three stages: all fours, pushing off the canvas (gloves planted, head coming up); then one knee (back knee on the mat, glove on the front knee); then standing.
   - Then come 2.0 s of wobble (mid-ring):
     - The body sways over the feet and the guard sags.
     - A stumble step every 0.5–0.9 s, with a knee dip and a scuff sound.
     - He moves at 60% speed and his punches land at 60%.
     - The player's guard comes up 0.18 s late; the AI's guard reactions drop to 35%.
   - When it's the player, the camera's dazed tilt runs at 70% for the wobble.
3. **Tunnel vision** (player only).
   - While he's down, a black iris centred on his body closes with the count. Its edge is soft from 72% to 100% of the radius.
   - Radius:
     - count 0: 408 px (off-screen)
     - count 5: 195 px
     - count 8.5: 61 px
     - count 9: ~35 px
     - the 10: it closes to black in about 0.3 s while the KO plays
   - Crawling toward the nearer rope widens it by 12% (at the ropes, +7%).
   - It reopens as he rises.
4. **Heartbeat slows.**
   - The world-audio state machine gains 'down' and 'rising' states (`sfx.worldState`).
   - While he's down: the world is muffled at ≥ 90%, and the heartbeat plays at full level, slowing beat by beat with the count: 66 − 5 × count bpm, floored at 20 (measured 60 → 40 → 23 bpm at counts 1, 5 and 8.5).
   - As he rises it races (measured 168 bpm) and settles back over 2.5 s.
5. **The opponent looms** (player's knockdowns only).
   - The standing man no longer walks to a neutral corner. He stands 46 px off the downed player on the open-ring side, a step nearer the camera, and waits. No cheap shots: the phase blocks them, and he steps back for 0.9 s when the player rises.
   - The camera eases low (horizon down to 70% of the screen, 12% vertical stretch, zoom up to 2.7× within a both-in-frame limit) and frames him over the downed man.
   - A hot backlight halo sits behind him, and flashbulbs keep popping behind him for the whole count.
   - The DOWN / count banner now sits in the crowd band in portrait. Before, it covered the downed man.
6. **Second knockdown is worse.**
   - Each knockdown this round multiplies the get-up mash target, and the wobble, by 1 + 0.5 per earlier knockdown that round. It divides crawl speed by 1 + 0.35 per earlier knockdown.
   - Measured, player, real J presses until he rose:
     - **Knockdown 1:** 9 presses mid-ring, 6 at the ropes.
     - **Knockdown 2 (same round):** 17 presses mid-ring (target 204 vs 104).
     - **Knockdown 3:** none. The existing 3-knockdown TKO ends it, as before.
   - Crawl: 22.4 px/s on KD1, 16.3 px/s on KD2. Wobble: 1.0 s at the ropes and 2.0 s mid-ring on KD1; 3.0 s mid-ring on KD2.
   - The round reset clears it (knockdownsRound and wobble both go to 0).
   - **How the AI is modelled:** the AI fills the same scaled target at its existing per-second rate (chin- and total-knockdown based, also 1.5× at the ropes). So a second knockdown costs it exactly the same proportion of extra time as the player's extra presses.
7. **One dramatic save.**
   - Once per fight, when the count reaches 9 and a fighter would stay down, he rises anyway: a 0.6 s spring-up, with the wobble halved.
   - He has to have been fighting it: at least 30% of his mash target in. The AI always qualifies by its rate.
   - On firing:
     - The crowd erupts and the flashbulb storm runs for 1.4 s, with a fanfare.
     - The super meter fills (so he also grows).
     - Callouts: "MIRACLE SAVE!", banner "UP AT NINE!" / "THE MIRACLE IS SPENT".
   - The HUD has a gold pip beside each man's knockdown pips that greys out once his save is spent.
   - Measured: the player rose at 9 with only 72 of 204 in, and sp read 100. The AI's save fired on its second knockdown.

**Evidence** (390×844, in `verify/`). Knockdowns were forced with `__IR.triggerKnockdown`. Crawling and mashing used real keys (D, J). The pose strip was frozen with `game.hitstop` and posed by hand.
- a: `kd-a1-crawl.png` → `kd-a2-ropes.png` → `kd-a3-pullup.png`
- b: `kd-b1-allfours.png`, `kd-b2-oneknee.png`, `kd-b3-standing.png`, `kd-b4-stumble.png`; close-up strip `kd-b-rise-and-crawl-poses.png` (lying, crawl ×2, all fours ×2, one knee, standing, rope pull-up, wobble)
- c: `kd-c-tunnel-count8.png`
- d: `kd-d-looms.png`
- e: `kd-e-save.png`

**Checks:** soak (all 16 opponents, AI play), the knockdown probe, the AI knockdown probe and the full phone flow all ran with 0 console errors.

**Not tested on a real phone:**
- How the heartbeat and muffle sound.
- How the crawl feels on the touch stick.
- Whether the looming camera or the tunnel feels right in hand.

**Live check (served page, commit 0c65f01), 2026-12-04:**
- I re-ran the knockdown probe against https://bparlette.github.io/Hawk2/games/iron-ring-94/ at 390×844. Every number matched local:
  - Knockdown 1: 9 presses mid-ring, 6 at the ropes.
  - Knockdown 2: 17 presses.
  - Crawl: 22 px/s, then 16.3 px/s on knockdown 2.
  - Wobble: 1.0 s at the ropes; 2.0 s mid-ring on knockdown 1, 3.0 s on knockdown 2.
  - Tunnel radius at count 5: 195 px.
  - The save fired.
- 0 console errors.
