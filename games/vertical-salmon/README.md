# SALMON RUN — leap the falls (Opus · Vertical Slate #10)

Live: https://bparlette.github.io/Hawk2/games/vertical-salmon/ (Moth's separate entry lives at `vertical-salmon-moth/`)

## How it plays
- **You:** the salmon, a scaled silver-pink ball with a flicking 3D tail and dorsal fin.
- **The river:** ten reaches (Estuary → Glacier Stair), each with a downstream current, rapids, a waterfall ledge at the top with an animated falls curtain, pines on the banks, and two bears on rocks.
- **Stamina:** feed to fill it: bumpers, bugs (targets and rollovers), drop banks, spinners, ramps, and simply swimming hard upstream.
- **Bears:** they lunge from the banks when you swim close and swipe 25 stamina away. They are physical, so the paw knocks you aside.
- **The leap (signature mechanism):**
  - Once stamina is full, the **leap pool** under the falls catches you.
  - Hold **SPACE / HOLD LAUNCH** to coil; a HUD meter fills and shows "NOW!" in the sweet spot (0.62–0.95).
  - **Clean leap:** the ledge opens and you ride the falls up the chute to the next reach in cinematic slow-mo.
  - **Too short:** swept back.
  - **Too strong:** you smack the ledge.
- **Lives:** being swept off the bottom of a reach costs a life, from reach 2 onward.
- **Summit:** **THE SPAWNING POOL**. A school of 40 salmon leaps around you, with multiball.

## What was reused
- **`../vertical-engine`:** physics, the aisle (here "The Falls", minimum speed 1400 so only a leap climbs it), cinematic ride camera, audio, pooled FX.
- **Added for this game:**
  - painted river decks (current streaks, rocks, banks, falls foam, leap pool, eggs at the summit);
  - bears with swiping arms;
  - the animated waterfall curtain, pines and the salmon school;
  - the fish skin and tail.

## Proof (`proof/proof.json`, headless 390×844 + 1280×800, real input)
- **Errors:** 0 page errors.
- **Bear:** swipe in 3 frames, stamina 78 → 53.
- **Bot feeding:** full stamina in 3.2 sim-s.
- **Leaps:**

  | Charge | Result |
  |---|---|
  | 0.39 | TOO SHORT, stays in the reach |
  | 0.97 | SMACKED THE LEDGE |
  | 0.80 | CLEAN LEAP, reach 1 → 2 |

- **Summit:** spawning pool reached, 3 balls.
- **Screenshots:** `proof/{mobile,desktop}_{river_wide,bear_swipe,leap_clean_next_reach,spawning_pool}.jpg`
