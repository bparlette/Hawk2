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
