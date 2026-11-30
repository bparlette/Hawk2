# SKYSCRAPER HEIST — up the tower at night (Opus · Vertical Slate #14)

Live: https://bparlette.github.io/Hawk2/games/vertical-heist/

## How it plays
- **The tower:** each tier is a floor of a corporate tower at night (Lobby → Penthouse): polished navy floors with grid seams, neon edge strips, sweeping security cameras with red LEDs. Tier 10 is the vault.
- **Security doors:** each door (the gate) unlocks with **3 keycards**, glowing, spinning and floating at random spots around the floor. Once it's open, the centre aisle is the **ELEVATOR SHAFT**.
- **Laser grids (signature mechanism):**
  - Red beams cross every floor between wall emitters: 1 beam on low floors, rising to 3 higher up, each on its own on/off rhythm.
  - A **live** beam blocks the ball: it bounces back with sparks and an alarm tone, and the alarm rises 22.
  - A **dark** beam lets you slip through.
  - The alarm decays slowly. At 100 it's **LOCKDOWN**: a life is lost and the floor resets.
- **Summit:** **THE VAULT**. Hit the vault door: the wheel spins, the door swings, and the **LOOT** multiball fires. Then comes the **parachute-drop getaway**: a red canopy opens over the ball and you drift down.

## What was reused
- **`../vertical-engine`:** physics, aisle as the elevator, cinematic camera, audio, pooled FX.
- **Added for this game:**
  - night floor decks;
  - laser beams with emitters and glow;
  - cameras, neon strips and keycards;
  - the vault door and wheel, and the parachute;
  - alarm and keycard logic.

## Proof (`proof/proof.json`, headless 390×844 + 1280×800, real input)
- **Errors:** 0 page errors.
- **Lasers:**
  - live beam: blocked, ball bounced from vy −500 to +344, alarm 22;
  - dark beam: slipped through.
- **Keycards:** 3/3 → door open.
- **Elevator:** floor 1 → 2 in 36 frames.
- **Lockdown:** a full alarm costs a life.
- **Bot, 60 s:** reached floor 2 (4 cards, 5 laser hits, 7 slip-throughs).
- **Vault:** loot multiball plus parachute.
- **Screenshots:** `proof/{mobile,desktop}_{floor_wide,laser_live_blocks,elevator_next_floor,vault_loot_parachute}.jpg`
