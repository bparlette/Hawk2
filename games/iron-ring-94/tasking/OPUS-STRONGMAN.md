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

## DONE — 2026-12-04

**Roster shipped: 16.** The chef cut landed first, then Otto. Ladder:
RICO → BOBO → BRUNO → DANTE → KENZO → TANK → GORDIE → RAIDEN → EL RELÁMPAGO → KENJI → BRICK → SIR ALDRIC → UNIT‑94 → ETHEL → **OTTO (15/16)** → **VIKTOR (16/16)**.
Every roster-count string scales from `OPPONENTS.length`: "16 BOUTS", "BOUT 15/16".

### What I built (`index.html`)

**Roster row.** `id: 'strongman'` uses Neon's config 1:1: palette, height 1.04, build 1.38, `outfit: 'strongman'`, `hairStyle: 'bald_handlebar'`, `arena: 'carnival'`. Stats:
- maxHp 165, speed 54, mass 2.2, knock 0.45
- AI powerMult 1.1, comboChance 0.15

**OVERHEAD PRESS** — a new `game.press` state machine (`startPress` / `updatePress` / `cancelPress`):
- **Entry:** the move `fx` hook in `applyMoveFx`, the same plumbing as Raiden's `quake` and Bobo's `pie`. It fires from three places:
  - `grab` (OVERHEAD PRESS): range 28, startup 0.22 s, recovery 0.55 s (a whiff leaves him exposed). It beats a guard (`guardBreak`).
  - `uppercut` (UPPERCUT LIFT): `fx: 'lift'`, presses only when it lands from 22 units or closer. Otherwise it's a plain heavy uppercut.
  - `super` (WORLD'S STRONGEST): `fx: 'pressSuper'`.
- **Phases:** lift → hold → slam.
  - The held man is posed at Neon's anchor: +2 forward, 62 × height up. He's drawn horizontal across the locked-out fists (the down pose's lying rig, rotated, with kicking legs) and is z-biased to draw over the lifter.
  - Both men skip physics (`updateFighter` returns early for `press` / `held`). The fight loop runs `updatePress` the way it runs `updateClinch`.
- **Escape:** the man overhead mashes in the clinch's language (any punch or guard key). The AI mashes at 4.5–7.5 presses/s, scaled by chin. 7 presses escape: he's dropped early for 4 damage with no knockdown, and Otto staggers for 0.4 s.
- **Completed press:** a slam for big damage, then `triggerKnockdown`. Shake and dust reuse Raiden's quake language, bigger. The crowd pops and the carnival bell rings.
- **Super:** can't be escaped, holds longer, and the slam is heavier.
- **Symmetric:** either side can be the lifter.
- **Reused from the clinch/suplex:** `endClinch`, the mash input set, and the AI-tick slot. Otto's AI (`clinchPress`) also hoists you straight out of a clinch, like Brick's suplex.

**FLEX.** A timed state like the clown's taunt, driven by the `lifter` AI pattern:
- He flexes when you keep away (more than 70 units, meter under 100, 3.5–5.5 s cooldown).
- The meter charges at **30/s**. For comparison, a clean jab gives 8.
- It's wide open: a hit on a flexing Otto counts as a COUNTER (×1.4).

**Rest of the kit.** CLUBBIN' CHOP (jab), FOREARM SMASH (cross), BARBELL SWING (hook: wide arc, 0.52 s recovery), BELLY RAM (body: push 150).

**AI pattern `lifter`.** Patient pressure:
- spacing band 12–24
- fishes for the grab on a 2.4–4 s cooldown
- presses out of clinches
- flexes at range
- uses the super at full meter

**Art, from Neon's `strongman-spec.md`:**
- **Body:** traps, barrel torso in the striped singlet, the championship belt with brass buckle (worn in every pose but the win), striped shorts, tall lace-up boots, and bare fists with cream wrist wraps.
- **Arms:** 1.12× thicker than the standard rig.
- **Head:** `bald_handlebar` (dome shine, side fringe, curled handlebar), plus the portrait snippet.
- **Poses:** chop, forearm, barbell arc, belly ram, grab reach, press lift / hold / slam, double-biceps flex with golden sparks, and the win pose (one-arm flex with the belt hoisted).
- **Deviations from the sheet:**
  - Hold hands sit at x −8 / +13 rather than −5 / +9. The game's head is wider than the sheet's, so the arms must flank it.
  - In arms-up poses the head is drawn again after the arms so the face stays readable.

**Fifth arena (the system supported it, so it's real, not a fallback):**
- `ARENAS.carnival` takes Neon's block 1:1.
- `drawBackdrop` gains a `carnival` branch: striped big-top panels with a scalloped valance and gold trim, three catenary string-light runs with twinkling bulbs, and the TEST YOUR STRENGTH high-striker.
- The high-striker's puck shoots up and rings the bell on every press slam (`game.bellT`).
- **Deviation:** Neon's spec puts the high-striker centre-back, but the existing arena-name marquee already owns centre-back, so it stands left of centre.
- Draws allocate nothing and use no gradients.

**Engine changes:**
- **Player moves:** a player-side fighter gets `buildMoves(cfg.moves)`. Danny has no `moves`, so he still gets the pure shared `MOVES`.
- **Test hook:** `__IR` gains `PRESS`, `startPress` and `project`; `game.lastSlam` records the last slam's damage.

### Not as the brief assumed: "playing AS Otto"
The brief says everyone on the roster is player-selectable. They aren't, and weren't before this task. The player is always Danny Vega (`PLAYER_CONFIG`), and the select grid only picks the **opponent**. I did not add a play-as mode.

What I did instead:
- The press is symmetric, the player-side fighter keeps a roster table, and UPPERCUT LIFT gives a player-side Otto a real path into the press.
- A bout **as Otto** was played through the test hook (`game.p1 = createFighter(Otto, true)`) against Rico, with real keys (D to close in, L for UPPERCUT LIFT at point blank): **3 presses, 1 slam, 2 escapes, 0 errors**.
- If the owner wants a play-as mode, it needs its own brief: player-side select, HUD and controls.

### Measurements (headless Chromium, local)

| | |
|---|---|
| Lift | **0.40 s** |
| Hold | **1.02 s**, measured. Super: 1.15 s |
| Slam | **0.25 s** |
| Held man's apex | 64.5 world units (62 × 1.04) |
| Escape | **7 mash presses** across lift + hold. With real J-key presses every 130 ms (~7.7/s) the player escaped about 1.0 s into the press and lost 7 HP (3 from the grab + 4 from the drop) |
| AI escape rate when Otto is the player-side lifter | 7 of 16 presses |
| Completed press damage | **20** (18 × 1.1) + knockdown |
| WORLD'S STRONGEST damage | **35** (32 × 1.1) + knockdown, no escape |
| Flex | 1.52 s flex gained +45 meter (**29.7/s**) |
| Walk speed, same AI walk call for 1 s | **Otto 54** vs **Raiden 46** units/s |
| Press frequency against a passive player (stands still, auto-rises) | about 5 presses per 30 s, mostly out of clinches. Every one is escapable by mashing; punching him or keeping range changes that |

### Screenshots (`tasking/verify/`)
- **`strongman-390x844.jpg`**, all at 390×844 touch emulation:
  1. Select grid with Otto: 16 cards, reached with real arrow keys.
  2. The overhead hold, from real play: walking in, the AI pressed the player.
  3. The slam.
  4. The flex: the player backed away to the far ropes with real keys.
  5. A bout playing as Otto (test hook).
- **`strongman-carnival-desktop.png`**: the MIDNIGHT BIG-TOP on desktop right after a slam, with the bell puck in flight. In 390×844 portrait the crowd bowl covers the backdrop band, which is true of all five arenas.

### Errors
- AI-vs-AI soak across all 16: **0**.
- Title → circuit (16 bouts) → champion → exhibition select, plus a real-key bout against Otto: **0**.
- The press probes and the as-Otto bout: **0**.

**Not tested on a real phone.** Live check: recorded in the next Iron Ring commit.

**Live check** (after `c96215b` deployed):
- **Served file:** contains the `strongman` row.
- **Live run:** the full press probe (`otto.cjs`) was re-run against https://bparlette.github.io/Hawk2/games/iron-ring-94/. Results:
  - Ladder 15/16, then Viktor.
  - No mash: slam + knockdown for 20 damage.
  - Real J-key mash: escaped, 7 HP lost.
  - Flex: 29.7 meter/s.
  - WORLD'S STRONGEST: 35 damage + knockdown.
  - Walk speed: 54 vs Raiden's 46.
  - **0 errors.**
