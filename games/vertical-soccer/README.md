# CUP CLIMB — Vertical Soccer (Opus · Vertical Slate #4)

Live: https://bparlette.github.io/Hawk2/games/vertical-soccer/

## How it plays
- **Rounds:** each tier is a knockout round (Group Stage I–III, Round of 32, Round of 16, Quarter-Final, Semi-Final, Extra-Time Epic, Final Eliminator) against a named opponent. Tier 10 is **THE CUP FINAL** under floodlights.
- **Strikers:** the flippers. The goal mouth with a net sits at the far end of each tier.
- **Keeper-guarded goal (signature mechanism):** the keeper tracks the ball's projected x, closing the angle faster each round (150 + 22·round u/s). When a shot comes in close he **dives** with a lunge and a figure roll. Real posts clang wide shots. A save shows "SAVE!" with a crowd gasp.
- **Counter-attack:** the centre aisle carries the ball the length of the pitch and fires it at goal.
- **Match clock:** 45 s per round, shown as 90 minutes.
- **Conceding:** losing the ball past your strikers concedes a goal.
- **Results:**
  - Win at full time: the next-round gate opens and the ball sails up a tier.
  - Draw: golden-goal extra time (15 s).
  - Loss: a life is lost and the round is replayed.
- **Final:** winning it gives **CHAMPIONS**: a spinning trophy, confetti and 3-ball multiball.

## What was reused
- **`../vertical-engine`:** physics, express aisle, braided rails, cinematic ride camera with push-in on goals, audio, tower lighting and pooled FX.
- **Added for this game:**
  - pitch-painted decks (stripes, touchlines, boxes, D, centre circle);
  - goals with nets, the keeper figure with gloves, corner flags and crowd stands;
  - four floodlight towers with light cones on the final;
  - the trophy and the ball skin.

## Proof (`proof/proof.json`, headless 390×844 + 1280×800, real input)
- **Errors:** 0 page errors on both viewports.
- **Counter-attack:** GOAL in 29 frames.
- **Keeper:** dive-save in 8 frames.
- **Bot match:** won the round 4–2 (17 saves faced, 4 counter goals) and advanced to round 2 in 49.9 sim-s.
- **Round won:** next round one tier up in 41 frames.
- **Cup Final:** won → champions, 3 balls.
- **Screenshots:** `proof/{mobile,desktop}_{kickoff_wide,counter_attack_goal,keeper_save,round_won_advance,cup_final_champions}.jpg`
