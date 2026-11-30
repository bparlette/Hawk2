# FAST BREAK — Vertical Basketball (Opus · Vertical Slate #6)

Live: https://bparlette.github.io/Hawk2/games/vertical-basketball/

## How it plays
- **Stages:** each tier is a stage of the game (Tip-Off → quarters → Crunch Time → Overtime → Double OT). Tier 10 is the **BUZZER-BEATER**.
- **The court:** a hoop with a glass backboard and net crowns every tier, and the rim posts are physical, so misses clang.
- **Scoring:**

  | Shot | Points |
  |---|---|
  | Jumper rising through the rim | 2 |
  | Left ramp (LAYUP) | 2 |
  | Long right/back ramp (THREE) | 3 |
  | Centre fast-break lane (SLAM DUNK) | 2 |

- **The slam (signature mechanism):**
  - The centre aisle is the fast-break lane. At the rim, a defender jumps on a 2.4 s rhythm, staying up for 0.9 s; his physics hitbox is only active while he's in the air.
  - Arrive while he's down and you get a **SLAM DUNK**: slow-mo, a push-in, screen shake, and a rim-and-net shudder.
  - Arrive while he's up and he **BLOCKS** it, swatting the ball back into play. The HUD shows "D UP" to help you time it.
- **Shot clock:** 24 s, reset by every basket. A violation costs a possession life.
- **Quota:** 4 + 2·tier points per tier. Making it triggers a fast break up to the next tier.
- **Buzzer-beater:** 12 s on the final tier. Score anything for **CHAMPIONS**, with confetti and 3-ball multiball.

## What was reused
- **`../vertical-engine`:** physics, aisle, braided rails, cinematic camera with slow-mo and push-in, audio, pooled FX.
- **Added for this game:**
  - hardwood decks (planks, key, arc, free-throw circle, half-court logo);
  - hoops with backboards and nets;
  - defender figures;
  - crowd stands and a jumbotron;
  - a pebbled basketball skin.

## Proof (`proof/proof.json`, headless 390×844 + 1280×800, real input)
- **Errors:** 0 page errors.
- **Dunk:** SLAM DUNK with the defender down, 20 frames.
- **Block:** BLOCKED with the defender up, 20 frames.
- **Jumper:** through the rim in 4 frames.
- **Bot, 60 s:** reached Tier 3 with 17 pts (5 dunks, 5 blocks).
- **Fast break:** Tier 3 → 4 in 41 frames.
- **Buzzer-beater:** champions at 11.7 s, 3 balls.
- **Screenshots:** `proof/{mobile,desktop}_{tipoff_wide,slam_dunk_defender_down,jumper_through_rim,quota_fast_break,buzzer_beater}.jpg`
