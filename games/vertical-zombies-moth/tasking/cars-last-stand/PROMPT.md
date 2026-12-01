# TASK FOR NEON — Cars: Last Stand (1 vs 1000 ZOMBIES)

**Exact location (work here, nowhere else):**
- Repo: https://github.com/bparlette/Hawk2
- Branch: `main` (always main — no feature branches, ever)
- Game folder: `games/vertical-zombies-moth/`
- This tasking folder: `games/vertical-zombies-moth/tasking/cars-last-stand/`
- Live build: https://bparlette.github.io/Hawk2/games/vertical-zombies-moth/

## The job

Add CARS to **1 vs 1000 ZOMBIES** — climbable last-stand cars, from Cherie's pick of Voodoo's "Take your last stand" clip: https://x.com/voodooplatform/status/2127706675067146551

Cherie's spec, in her words: *"Add cars to our best survivor 1000 v 1 game allow us to climb the car to safety while still shooting until you get complete swarmed you can still die."*

Note: the target is THIS game (games/vertical-zombies-moth). Not the Vampire Survivors remake, not Sprite Storm, not any other survivor.

## How it should play

1. Read the game first (index.html + src/game.js, levels.js, physics.js, renderer.js, audio.js) and fit the mechanic to how it actually plays. Keep the proven core loop, the existing controls (gamepress gptouch standard — do not invent new controls), the HUD, and performance intact.
2. Cars appear in the play area as solid, clearly readable props at phone size.
3. The player can climb ON TOP of a car. From the roof: temporarily safer (ground zombies can't immediately reach you) and you KEEP SHOOTING / keep your full offensive ability.
4. It is NOT invincibility. Zombies pile up around and onto the car; the longer you stay, the higher the pile climbs. There must be a readable tell for how swarmed the car is (pile height, the car rocking, a warning state) so the player knows when to bail.
5. If the player stays until the car is completely swarmed, the zombies reach the roof and the player takes damage / dies exactly as the game's normal death works. Last stand, not safe house.

## Deliverables

- The feature working in `games/vertical-zombies-moth/`, committed and pushed to `main`.
- Proof screenshots at 390×844 in this tasking folder (`games/vertical-zombies-moth/tasking/cars-last-stand/shots/`): (a) a car in play, (b) player on the roof still shooting, (c) the car fully swarmed / player in danger on the roof.
- A `REPORT.md` in this tasking folder describing HOW the work was done (method, what you changed in which files, how the swarm/pile mechanic works, where the shots came from) — show your work, recreate-from-paper detail.

When this is DONE, write the next task for yourself in this folder from the game's remaining rough edges, per the standing continuous-work rule — or mark the queue empty if nothing is left.
