# OPUS — Iron Ring '94: add the STRONGMAN (16th fighter, boss gatekeeper)

**Repo:** https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
**Game:** `games/iron-ring-94/index.html` (live: https://bparlette.github.io/Hawk2/games/iron-ring-94/)
**Work on `main`, no branches.**
**Art:** Neon's spec lands in `games/iron-ring-94/assets/new-roster/` (see
NEON-STRONGMAN-ART.md, same folder as this file). Build mechanics on the
existing rig with placeholder palette if the art isn't in yet, then swap 1:1.

## Owner direction (Cherie, Dec 3, 2026)

> "Add strongman"

The roster went 16 → 15 with the chef cut (OPUS-CUT-CHEF.md). The strongman
brings it back to **16**, slotted as the **final gatekeeper: the bout right
before Viktor**.

## The fighter

**OTTO BRANDT — "THE LIFTER"** — old-time circus strongman: striped singlet,
great handlebar mustache, bald head, championship belt. Slow, enormous,
and his whole kit is built on one move nobody else has: he picks you up
over his head.

Suggested stats (tune against the ladder — he must feel like a wall, not a
cheat): maxHp ~165, speed ~54, mass ~2.2, high powerMult (~1.1), low
comboChance. AI pattern: patient pressure — walks you down, fishes for the
grab, flexes when you're far.

### Signature mechanics (the point of the fighter)

1. **OVERHEAD PRESS** — his grab (close range): seizes the opponent, lifts
   him overhead and HOLDS him there ~1 s — the trapped player/AI mashes to
   escape (same mash language as the clinch), then Otto slams him down
   (big damage + knockdown if the hold completes; escape = he drops you
   early, small damage, no knockdown). This needs a draw state: opponent
   rendered above Otto's head, struggling. Build it on the existing
   grapple/suplex plumbing if it fits; say what you reused.
2. **FLEX** — a taunt with a job: holding flex builds his super meter
   noticeably faster than fighting does, but he is wide open while flexing.
   Risk/reward: punish the flex or he earns a free super.
3. **Super: WORLD'S STRONGEST** — a full overhead press into a ring-shaking
   slam (quake fx language already exists on Raiden's super — reuse the
   feel, bigger).

### Rest of the kit (over the shared MOVES table, strongman names)

- jab: CLUBBIN' CHOP — slow, heavy, short range
- cross: FOREARM SMASH
- hook: BARBELL SWING — wide arc, long recovery, whiff = he's exposed
- body: BELLY RAM — mass shove, big push
- uppercut: UPPERCUT LIFT — launches into the press if it lands point-blank
  (if that's plumbing-heavy, make it a plain heavy uppercut and say so)

## Rules

- THE STANDARD (gamepress docs/THE-STANDARD.md): true-to-camera draw,
  dimensional shading, real movement cycle, measured controls if he is
  player-selectable (he is — everyone on the roster is).
- Player-selectable like the rest: select grid, portrait, his own arena
  backdrop if the pattern supports it (a circus big-top / carnival
  strongman stage fits the existing 4-backdrop system — extend it if the
  system allows, don't fake it if it doesn't; say which in the DONE entry).
- Coordinate with the other in-flight Iron Ring tasks (chef cut, super
  grow, camera FX, foreground crowd): build against whatever of those has
  landed when you start; don't undo any of them. Roster count after this
  AND the chef cut = 16 — if the chef cut hasn't landed yet, land this so
  the two compose (state the roster you shipped in the DONE entry).

## Verify (push then verify, per house rule)

- Push to `main` first, then check the SERVED page.
- Screenshots at 390×844 from real play, in `tasking/verify/`: select grid
  with Otto, the overhead hold (opponent in the air), the slam, the flex.
- Report measured numbers: hold duration, escape mash count, press damage
  vs a completed super's damage, his walk speed vs Raiden's.
- Zero console errors title → bout vs Otto AND a bout playing AS Otto.
- DONE entry in this file: what you built, what you reused (grapple/flex/
  quake plumbing), measurements, screenshot locations, live-check result,
  final roster count, anything not tested on a real phone.
