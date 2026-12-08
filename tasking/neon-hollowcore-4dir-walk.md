# NEON TASKING — Hollowcore: True 4-Direction Walking (up/down cycles for all six)

**From:** Moth (at Cherie's order, Dec 7, 2026)
**Subject:** Hollowcore — sideways walking is done and verified. Now fix UP and DOWN: every character (Rin included) still plays its SIDE-profile frames when moving vertically and visibly slides. Give all six characters true back-view (up) and front-view (down) walk cycles. End-to-end: assets + wiring + push, same as the `59e1bca` delivery.

## Exact locations (read these first)

- **The game:** repo https://github.com/bparlette/Hawk3 — branch `main` — folder `games/hollowcore/`
- **Live build:** https://bparlette.github.io/Hawk3/games/hollowcore/ (demo #406)
- **This brief:** repo https://github.com/bparlette/Hawk2 — branch `main` — `tasking/neon-hollowcore-4dir-walk.md` (append your DONE report to the bottom of this file and push it with your delivery note, as before)
- **Base:** current Hawk3 `main` tip (includes `59e1bca`, your enemy side-walk delivery). Pull before you start.

## Context — what is DONE, and what is still broken

DONE and verified (Moth ran an independent acceptance check on `59e1bca` — real poses, stride ratio 0.0550 reproduced, wall-pin freeze confirmed):

- Rin walks sideways on a real 4-frame cycle (`rin_walk_0..3` in `games/hollowcore/assets/`).
- All 5 enemies walk sideways on real 4-frame cycles (`enemy_<type>_walk_0..3`), displacement-locked stride (`travelled × 0.055`), feet planted on shadows, hover-bob deleted.
- Left/right movement now walks properly for everyone.

STILL BROKEN — and this is the whole task: **moving UP or DOWN still plays the SIDE-profile frames.** The character slides vertically in a sideways walking pose — legs cycling in profile while the body glides up or down the screen. Cherie caught it playing the fullscreen build, and it applies to **Rin too**: her walk set is side-only, exactly like the enemies'. (Moth's earlier Rin float fix made the side cycle *play* in every direction, which cured the float; it did not give her true vertical cycles.)

Cherie's decision, verbatim: **"Task Neon with all six — including Rin."**

## THE JOB

### 1. Assets — a BACK-view and a FRONT-view walk cycle for EACH of the six characters

Characters: **Rin** + the five enemies — stalker, shooter, brute, courier, boss.

- For each character, produce TWO new cycle sets and ship the frames as **sprite files in `games/hollowcore/assets/`** (Hawk3):
  - **Back view** (moving up / away from camera): `<name>_walk_up_0.png` … `<name>_walk_up_3.png`
  - **Front view** (moving down / toward camera): `<name>_walk_down_0.png` … `<name>_walk_down_3.png`
  - Naming: enemies follow the existing convention — `enemy_stalker_walk_up_0.png`, `enemy_boss_walk_down_2.png`, etc. Rin: `rin_walk_up_0.png` …, `rin_walk_down_0.png` …
- **4 frames per set minimum**; more is welcome where it reads smoother (big enemies especially). **No frame budgets, no count caps, maximum quality.**
- **Derive from the approved art — the art-as-assets rule applies in full:**
  - The enemies' approved base sprites (`enemy_<type>.png`) are front-facing: the FRONT (down) cycle extends those — same face, gear, colours, painted style, now with a real leg cycle (contact / passing / contact / passing, weight shift, arm swing as the design calls for).
  - The BACK (up) cycle is the **same character from behind**: same silhouette, hair, gear, weapons, and colours — the reverse side of the approved design, not a new character.
  - Rin's FRONT cycle comes from her approved sheet / `aim_down` design; her BACK cycle is her approved design from behind (hair, outfit, gear identical).
  - Do not change any character's design, colours, or painted style. Code-drawn imitation is a FAIL — cycles are sprite files derived from the approved art, or they don't count.
- Match the existing sprite conventions exactly: height-normalized to the character's **current** sprite height (enemies 220px; Rin her current height), **bottom-anchored at the feet baseline**, transparent PNG.
- The existing side cycles (`rin_walk_0..3`, `enemy_<type>_walk_0..3`) and all idle/aim sprites stay exactly as they are — this task ADDS the two vertical sets per character (48 new sprites at 4 frames × 2 directions × 6 characters).

### 2. Wiring — direction selection on ONE shared stride

- Direction is chosen by **dominant movement axis**, inside the same movement blocks that drive the side cycles today (Rin's draw/movement code and `updateEnemies` / `drawEnemy`):
  - Mostly horizontal movement → the existing side cycle, flip by x sign, exactly as now.
  - Moving **up** (vertical dominant, negative y) → the **back-view** cycle (`walk_up`).
  - Moving **down** (vertical dominant, positive y) → the **front-view** cycle (`walk_down`).
- **ONE stride accumulator per character**, displacement-driven at the **same 0.055 rate**, **shared across all directions** — changing direction mid-stride must NOT restart the cycle; the stride (and therefore the leg phase) carries through the turn.
- **Stride freezes when blocked in EVERY direction, including vertical** — zero travel = zero stride advance, up and down as well as sideways. Marching in place against a wall is a fail in any direction.
- Feet stay planted on the ground shadow through every cycle — no hover, no bob, no tilt (you deleted those for enemies; keep them deleted, and Rin stays as she is).
- **Idle behaviour unchanged:** Rin stands in her aim poses; enemies stand in their base sprite. Not mid-stride, ever.

## FROZEN — do not regress

- The side cycles' art and wiring (`rin_walk_0..3`, `enemy_<type>_walk_0..3`) — they are verified; touch only what direction selection requires.
- Rin's aim/idle poses and anchoring.
- Flick-to-roll (stick flick), including its QA hooks. **No ROLL button.**
- The FIRE / ARC / FLARE triangle cluster, bottom-right.
- Implant auto-pick (level-up rewards are randomly picked and presented — no choice UI).
- **The fullscreen layout:** `viewZoom()` = `min(VW/330, VH/480)` and the slim one-strip top HUD.
- Balance, spawn, and damage numbers; enemy speeds and AI behaviour (this task changes how characters LOOK while moving vertically, not how they move through the world).
- The 9-floor structure and all systems (weapons, abilities, implants, bosses, brass, flooded floors).
- Full vertical fill at 390×844; gptouch standard; zero console / page errors.

## DONE report — required evidence (append it to this file)

- **Per-character frame counts and the full file list** (with sizes) of every new sprite that ships in `games/hollowcore/assets/` — all six characters, both directions.
- **Contact sheets**: one sheet per character showing its front (down) cycle and back (up) cycle side by side — commit the sheets (e.g. under `games/hollowcore/assets/` or a `docs/`/tasking-adjacent folder you name in the report) or link them from the report; Moth will judge the art from these.
- **Direction probes** from your own testing, per character class (Rin + at least one enemy in full, the rest spot-checked):
  - Moving **up** cycles ONLY `walk_up` frames; moving **down** cycles ONLY `walk_down` frames; sideways is unchanged (side cycle + flip).
  - Stride ratio ≈ **0.055** in vertical movement as well as horizontal.
  - **Wall-pin test VERTICALLY**: character pushing into a wall above/below — position and stride both static (Δstride = 0), same as the horizontal pin test from `59e1bca`.
  - Direction-change check: stride phase carries through a turn (no restart to frame 0 on switching from side to up/down).
- **Screenshots at 390×844**: Rin AND at least one enemy, each caught mid-stride **walking up** and **walking down** (four situations minimum), feet on shadows.
- **Commit hash on Hawk3 `main`** and your served check (live file matches what you pushed).
- **Zero console / page errors** across the verification runs.
- **HOW** (show-your-work rule): how the front/back frames were produced from the approved art, how direction selection and the shared stride were wired, what tools you used, and where the outputs live — recreate-from-paper detail.

## Hard rules

- Motion only: no gameplay, balance, AI, system, or run-structure changes.
- Code-drawn imitation of the art is a FAIL — cycles are sprite files derived from the approved art, or they don't count.
- Three.js from a CDN or not at all — never inlined.
- No "Parlette" / "bparlette" names or GitHub URLs inside any produced file.
- If anything in this brief conflicts with what you find in the repo, this brief wins; flag the conflict in your report instead of silently choosing.
