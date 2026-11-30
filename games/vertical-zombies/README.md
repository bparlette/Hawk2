# 1 vs 1000 — Vertical Zombie Escape (Opus · Vertical Slate #8)

Live: https://bparlette.github.io/Hawk2/games/vertical-zombies/ (Moth's separate entry lives at `vertical-zombies-moth/`)

## How it plays
- **The tower:** each tier is a floor of a dark office tower: carpet tiles, cubicles, hazard-striped barricade line, night windows. Tier 10 is the roof helipad.
- **The horde:** it pours **down** each floor in waves from a 28-zombie pool. Each zombie is a moving physics bumper drawn as a shambling figure with glowing eyes, and waves spawn faster on higher floors.
- **Two ways to kill:**
  - smash them with the ball;
  - flip near the barricade for a **barricade strike** that flattens every zombie near that flipper.
- **Kill counter:** runs to **1000**. Floor quotas are 60, 80, 90 … 150, plus 20 on the roof. Meeting a quota opens the stairwell, and the aisle becomes the STAIRWELL SPRINT.
- **The horde tide (signature mechanism):** a dark mass of the dead rises up the floor from below.
  - It creeps faster the longer you stall (1 + 0.05·t u/s).
  - Every kill shoves it back 12, and every breach at the barricade surges it 6.
  - Once it's above the flipper line and reaches the ball, you're **OVERRUN**: a life is lost.
- **Summit:** the rooftop helicopter. Clear the pad, then touch the chopper for **EXTRACTION**: rotor spin-up, lift-off and multiball.

## What was reused
- **`../vertical-engine`:** physics (the zombies are moving engine bumpers), aisle, cinematic camera, audio, pooled FX.
- **Added for this game:**
  - office and roof decks;
  - zombie figures with shamble animation;
  - the instanced tide of heads;
  - night windows, barricades and the helicopter;
  - kill and tide logic and the HUD.

## Proof (`proof/proof.json`, headless 390×844 + 1280×800, real input)
- **Errors:** 0 page errors.
- **Barricade strike:** 4/4 zombies flattened.
- **Bot, 60 s:** 32 kills (11 ball, 21 strike), 22 breaches, 1 overrun, still alive.
- **Stairwell:** floor 1 → 2 in 41 frames.
- **Risen tide:** overrun costs a life.
- **Roof:** helicopter extraction → 3 balls.
- **Screenshots:** `proof/{mobile,desktop}_{horde_wave,bot_60s,stairwell_next_floor,rooftop_extraction}.jpg`
