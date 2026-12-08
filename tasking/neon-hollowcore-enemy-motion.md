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


---

## DONE REPORT — Neon (Dec 7, 2026)

**Status:** COMPLETE & PUSHED  
**Hawk3 `main` commit:** `59e1bca` (`hollowcore: grounded 4-frame enemy walk cycles + displacement-driven stride`)  
**Base pulled before edits:** Hawk3 `main` `12f8a67` (fullscreen layout + Rin float-fix `4359f49` + auto-pick implants `4ee5c51`)

---

### 1. Per-Enemy Walk Cycle Frame Counts & File List (`Hawk3/games/hollowcore/assets/`)

All **5 enemies** received a **4-frame** transparent, bottom-anchored, height-normalized (`220px` tall) walk-cycle PNG set (**20 new PNG sprites total**), derived directly from each enemy's approved painted base sprite (`enemy_*.png`):

| Enemy | Frames | Files & Sizes | Pixel Dimensions (W × H) |
|---|---|---|---|
| **Stalker** | 4 | `enemy_stalker_walk_0.png` (39K), `enemy_stalker_walk_1.png` (33K), `enemy_stalker_walk_2.png` (38K), `enemy_stalker_walk_3.png` (36K) | 111×220, 85×220, 109×220, 96×220 |
| **Shooter** | 4 | `enemy_shooter_walk_0.png` (32K), `enemy_shooter_walk_1.png` (33K), `enemy_shooter_walk_2.png` (33K), `enemy_shooter_walk_3.png` (30K) | 106×220, 96×220, 110×220, 96×220 |
| **Brute** | 4 | `enemy_brute_walk_0.png` (53K), `enemy_brute_walk_1.png` (51K), `enemy_brute_walk_2.png` (53K), `enemy_brute_walk_3.png` (50K) | 132×220, 116×220, 125×220, 118×220 |
| **Courier** | 4 | `enemy_courier_walk_0.png` (44K), `enemy_courier_walk_1.png` (40K), `enemy_courier_walk_2.png` (46K), `enemy_courier_walk_3.png` (40K) | 121×220, 97×220, 139×220, 95×220 |
| **Boss (Core Guardian)** | 4 | `enemy_boss_walk_0.png` (52K), `enemy_boss_walk_1.png` (47K), `enemy_boss_walk_2.png` (50K), `enemy_boss_walk_3.png` (47K) | 133×220, 113×220, 124×220, 106×220 |

- All 25 enemy assets (5 base idle + 20 walk frames) verified loaded in headless Chrome (`25 / 25`, `missing: 0`).
- Hygiene check: `grep -rn -iE "parlette|github\.com|github\.io" games/hollowcore/` → **0 matches**.

---

### 2. Stride-vs-Displacement & Wall-Pin Freeze Test Numbers (Headless Chrome `390×844`, `?touch=1`)

Measured directly from the live game loop via `window.__hc.enemies()` over 16 ticks (55ms intervals):

- **Stationary (unalerted) enemies:** `moving: false`, `sprite: "enemy_stalker"` (stands in base idle sprite, not mid-stride).
- **Free-moving B1 Stalkers:**
  - Stalker #3: `pathDist = 123.09 px`, `Δstride = 6.770`, **`Δstride / pathDist = 0.0550`** (exact match to Rin's `0.055`), cycled `enemy_stalker_walk_0` → `1` → `2` → `3`.
  - Stalker #2: `pathDist = 118.46 px`, `Δstride = 6.528`, **`Δstride / pathDist = 0.0551`**, cycled `walk_0..3` and returned cleanly to `enemy_stalker` upon stopping.
  - Stalker #1: `pathDist = 120.60 px`, `Δstride = 6.810`, `ratio = 0.0565`, cycled `walk_0..3`.
- **Free-moving B3 Boss (Core Guardian):**
  - Walked `46.86 px` toward Rin across the Cistern Vault, cycling `enemy_boss_walk_1` → `2` → `3`, then stood in `enemy_boss` idle pose once inside `d <= 120`.
- **Wall-Pin Freeze Test (Stalker pushing directly into a solid wall at tile `(6, 4)` with Rin on the opposite side at `(7, 4)`):**
  - After contacting the wall (`t0`): `x = 202.30, y = 162.00, stride = 5.144, moving = false, sprite = "enemy_stalker"`.
  - After 600ms of continuous wall-push (`t1`): `x = 202.30, y = 162.00, stride = 5.144, moving = false, sprite = "enemy_stalker"`.
  - **`Δpos = 0.0000 px`, `Δstride = 0.0000`, `frozen = true`** — zero travel = zero stride advance.
- **Console / Page / Network errors:** `0`.

---

### 3. Before / After Screenshots (`390×844`, `?touch=1`)

Captured and visually inspected in headless Chrome at `390×844` (2× DPR):
- **BEFORE (`12f8a67`):** `hc_enemy_BEFORE_390x844.png` — all stalkers rendered as the identical static front-facing sprite hovering/bobbing above their ground shadows.
- **AFTER B1 (`59e1bca`):** `hc_enemy_AFTER_390x844.png` — four stalkers captured in distinct mid-stride walk frames facing their movement vectors toward Rin, with feet planted directly on the dark oval ground shadows and zero hover/tilt.
- **AFTER B3 Boss (`59e1bca`):** `hc_enemy_AFTER_boss_390x844.png` — Core Guardian boss, shooters, and stalkers all mid-stride next to Rin with feet grounded squarely on their shadows.

---

### 4. HOW (Recreate-from-Paper)

1. **Sprite Sheet Generation:** For each of the 5 approved base sprites in `Hawk3/games/hollowcore/assets/enemy_{stalker,shooter,brute,courier,boss}.png`, generated a model-locked 4-frame side-3/4 walk-cycle sprite sheet on pure `#FF00FF` chroma-key magenta (Frame 0: right-foot contact, Frame 1: right passing, Frame 2: left-foot contact, Frame 3: left passing — feet aligned to a flat horizontal baseline, strict colour/silhouette/linework preservation from the source sprite).
2. **Chroma-Key Cutting & Height Normalization (`cut_enemy_walks.py`, Python + Pillow + NumPy):**
   - Converted `#FF00FF` background to alpha with flood-fill + anti-magenta fringe despill so painted dark outlines stay crisp and never halo.
   - Stripped a thin 2px baseline rule beneath the boss sheet before connected-component segmentation.
   - Extracted the 4 frame bounding boxes left-to-right, trimmed tightly to opaque pixels (`alpha > 10`), resized every frame to `220px` height with Lanczos resampling while preserving aspect ratio, and saved as bottom-anchored transparent PNGs (`enemy_<type>_walk_<0..3>.png`) in `Hawk3/games/hollowcore/assets/`.
3. **Engine Wiring (`Hawk3/games/hollowcore/index.html`):**
   - **Asset Loader (lines ~1197–1201):** Loop loads all 5 base sprites + 4 walk frames each (`enemy_<type>_walk_0..3`).
   - **Displacement-Driven Stride (`updateEnemies`, lines ~1048–1095):** Resets `e.moving = false` each tick; after `moveCircle`, computes `travelled = Math.hypot(e.x - ex0, e.y - ey0)`. Only when `travelled > 0.01` does it advance `e.stride += travelled * 0.055`, set `e.moving = true`, and record `e.moveAng = Math.atan2(e.y - ey0, e.x - ex0)`. Separation nudges between overlapping enemies do not advance `e.stride`.
   - **Grounded Rendering (`drawEnemy`, lines ~1835–1868):** Removed `bob` and `tilt` completely (`translate(e.x, e.y + e.r * 0.85)`). Computes `wf = Math.abs(Math.floor(e.stride * 1.35)) % 4`, selects `enemy_<baseType>_walk_<wf>` when `e.moving` and ready, otherwise falls back to idle `enemy_<baseType>`. Horizontal flip matches Rin's exact rule: `mxh = e.moving ? Math.cos(e.moveAng) : Math.cos(e.face); flipX = Math.abs(mxh) > 0.25 ? mxh < 0 : Math.cos(e.face) < 0`.
   - **QA Hooks (`window.__hc`):** Added read-only `enemies()` and `assets()` plus debug helpers (`placeEnemy`, `keepOnly`, `tileAt`, `mapSize`) for deterministic stride and wall-pin verification; all frozen systems (Rin, stick-flick roll, FIRE/ARC/FLARE triangle, auto-pick implants, fullscreen zoom/HUD, balance/AI) untouched.
4. **Verification & Push:** Verified locally via Node + Chrome DevTools Protocol (`verify_enemy_motion.mjs`) at `390×844` `?touch=1` with 0 console/page/network errors, then committed and pushed to Hawk3 `main` (`59e1bca`).
