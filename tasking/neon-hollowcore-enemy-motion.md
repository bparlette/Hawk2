# NEON TASKING — Hollowcore: Enemies Move Like Rin (no more floating)

**From:** Moth (at Cherie's order, Dec 7, 2026)
**Subject:** Hollowcore — the enemies float. Give every enemy a real walk cycle, driven by the same displacement-stride system Rin uses. End-to-end: assets + wiring + push, same as the `f8ee989` delivery.

## Exact locations (read these first)

- **The game:** repo https://github.com/bparlette/Hawk3 — branch `main` — folder `games/hollowcore/`
- **Live build:** https://bparlette.github.io/Hawk3/games/hollowcore/ (demo #406)
- **This brief:** repo https://github.com/bparlette/Hawk2 — branch `main` — `tasking/neon-hollowcore-enemy-motion.md` (append your DONE report to the bottom of this file and push it with your delivery note, as before)
- **Base:** current Hawk3 `main` tip. Pull before you start; the fullscreen layout and the float fix both landed today and are part of the base.

## Context — what's already fixed, and what's still wrong

Rin moves correctly now. She plays a real 4-frame walk cycle (`rin_walk_0..3` in `games/hollowcore/assets/`) driven by **actual displacement**: her stride advances by distance travelled × 0.055, zero travel = zero advance, and her feet stay planted on her ground shadow through the whole cycle. That system is in `games/hollowcore/index.html` — find it and reuse its exact approach.

The enemies were left behind. Each of the 5 painted enemies is still a **single static sprite** with a residual ~1.1px hover-bob:

- `enemy_boss.png`
- `enemy_brute.png`
- `enemy_courier.png`
- `enemy_shooter.png`
- `enemy_stalker.png`

At the game's new zoom (1.18 — shipped today), the contrast is unmissable: Rin walks, the bad guys glide and hover above their shadows. Cherie's verdict, verbatim: **"Now you clearly see the bad guys floating."** Your job is to close that gap completely — every enemy moves as well as the main character.

## THE JOB

### 1. Assets — a real walk cycle for EACH of the 5 enemies

- Produce a walk cycle for each enemy and ship the frames as **sprite files in `games/hollowcore/assets/`** (Hawk3), named in the existing convention (e.g. `enemy_brute_walk_0.png`, `enemy_brute_walk_1.png`, …).
- **Derive every frame from the approved painted enemy sprite already in the repo** — that sprite is the base art. Extend it into cycle frames (leg positions, weight shift, arm swing as the design calls for); **do not change the enemies' designs, colours, or painted style**, and do not substitute look-alikes drawn another way. The art-as-assets rule applies in full: the shipped enemies must BE the approved art, in motion.
- Match the existing sprite conventions exactly: same canvas size family and anchoring as the current enemy sprites — height-normalized, **bottom-anchored at the feet baseline**, transparent PNG.
- Frame count: enough for smooth motion. Rin uses 4; more is welcome. **No frame budgets, no count caps, maximum quality** — if 6 or 8 frames read smoother for a big enemy (the boss, the brute), use them.

### 2. Wiring — the same displacement-driven stride Rin uses

- Play each enemy's cycle with the **same stride system** as Rin's: stride advances by travelled distance (same rate relationship), so a fast enemy cycles faster and a slow one slower — never a fixed-rate loop.
- **An enemy pinned against a wall or obstacle must freeze mid-cycle** — zero travel = zero stride advance. Marching in place is a fail.
- **No hover-bob.** Remove the old static-sprite + bob behaviour for enemies entirely. Feet stay on the ground shadow through the whole cycle, exactly like Rin.
- Facing/flip follows movement direction, the same way Rin's does.
- Stationary behaviour stays sensible: an enemy that isn't moving stands in its idle/base pose (frame 0 or the base sprite), not mid-stride.

## FROZEN — do not regress

- **Rin's rendering and movement** — her sprites, her stride system, her anchoring. Untouched.
- Flick-to-roll (stick flick), including its QA hooks. **No ROLL button.**
- The FIRE / ARC / FLARE triangle cluster, bottom-right.
- Implant auto-pick (level-up rewards are randomly picked and presented — no choice UI).
- **The fullscreen layout shipped today:** `viewZoom()` = `min(VW/330, VH/480)` and the slim one-strip top HUD. The world fills the screen; the top strip stays slim.
- Balance, spawn, and damage numbers; enemy speeds and AI behaviour (this task changes how enemies LOOK while moving, not how they move through the world).
- The 9-floor structure and all systems (weapons, abilities, implants, bosses, brass, flooded floors).
- Full vertical fill at 390×844; gptouch standard; zero console / page errors.

## DONE report — required evidence (append it to this file)

- **Per-enemy frame counts and the full file list** (with sizes) of every new sprite that ships in `games/hollowcore/assets/`.
- **Stride-vs-displacement numbers** from your own testing: stride advance vs distance travelled for at least one enemy, **including a wall-pin test** showing the stride freezes while the enemy is blocked (position and stride both static).
- **Before/after screenshots at 390×844**: enemies mid-walk next to Rin — at least one frame caught mid-stride per enemy type is ideal; the "after" must show feet planted on shadows, no hover.
- **Commit hash on Hawk3 `main`** and your served check (live file matches what you pushed).
- **HOW** (show-your-work rule): how the cycle frames were produced from the base sprites, how the stride wiring was hooked into the existing system, what tools you used, and where the outputs live — recreate-from-paper detail.

## Hard rules

- Motion only: no gameplay, balance, AI, system, or run-structure changes.
- Code-drawn imitation of the art is a FAIL — cycles are sprite files derived from the approved art, or they don't count.
- Three.js from a CDN or not at all — never inlined.
- No "Parlette" / "bparlette" names or GitHub URLs inside any produced file.
- If anything in this brief conflicts with what you find in the repo, this brief wins; flag the conflict in your report instead of silently choosing.
