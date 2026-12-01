# TASK FOR NEON — Last Stand: climbable cars, fences & trailer homes (1 vs 1000 ZOMBIES)

**Exact location (work here, nowhere else):**
- Repo: https://github.com/bparlette/Hawk2
- Branch: `main` (always main — no feature branches, ever)
- Game folder: `games/vertical-zombies-moth/`
- This tasking folder: `games/vertical-zombies-moth/tasking/cars-last-stand/`
- Live build: https://bparlette.github.io/Hawk2/games/vertical-zombies-moth/

## The job

Add CLIMBABLE PROPS to **1 vs 1000 ZOMBIES** — cars first, plus fences and trailer homes — from Cherie's pick of Voodoo's "Take your last stand" clip: https://x.com/voodooplatform/status/2127706675067146551

Cherie's spec, in her words: *"Add cars to our best survivor 1000 v 1 game allow us to climb the car to safety while still shooting until you get complete swarmed you can still die."* And her follow-up: *"Maybe add other things like fences and trailer homes I can climb on."*

Note: the target is THIS game (games/vertical-zombies-moth). Not the Vampire Survivors remake, not Sprite Storm, not any other survivor.

## How it should play

1. Read the game first (index.html + src/game.js, levels.js, physics.js, renderer.js, audio.js) and fit the mechanic to how it actually plays. Keep the proven core loop, the existing controls (gamepress gptouch standard — do not invent new controls), the HUD, and performance intact.
2. Climbable props appear in the play area as solid, clearly readable objects at phone size: **cars**, **fences**, and **trailer homes**. One shared climb system for all three — do not build three separate mechanics.
3. The player can climb ON TOP of any of them. From up top: temporarily safer (ground zombies can't immediately reach you) and you KEEP SHOOTING / keep your full offensive ability.
4. Height is the tradeoff, and it should be readable at a glance:
   - **Fence** — lowest and quickest to climb; also slows zombies crossing it, but they pull up and over it fast. A hop-up, not a refuge.
   - **Car** — the middle ground, the classic last stand.
   - **Trailer home roof** — highest and longest to overrun, but there are fewer of them and getting down is a commitment.
5. It is NOT invincibility. Zombies pile up around and onto whatever you're standing on; the longer you stay, the higher the pile climbs. There must be a readable tell for how swarmed your perch is (pile height, the prop rocking/shaking, a warning state) so the player knows when to bail.
6. If the player stays until the perch is completely swarmed, the zombies reach the top and the player takes damage / dies exactly as the game's normal death works. Last stand, not safe house.

## Deliverables

- The feature working in `games/vertical-zombies-moth/`, committed and pushed to `main`.
- Proof screenshots at 390×844 in this tasking folder (`games/vertical-zombies-moth/tasking/cars-last-stand/shots/`): (a) the climbables in play, (b) player on a car roof still shooting, (c) player on a trailer home roof or fence, (d) a perch fully swarmed / player in danger up top.
- A `REPORT.md` in this tasking folder describing HOW the work was done (method, what you changed in which files, how the swarm/pile mechanic works, where the shots came from) — show your work, recreate-from-paper detail.

When this is DONE, write the next task for yourself in this folder from the game's remaining rough edges, per the standing continuous-work rule — or mark the queue empty if nothing is left.
