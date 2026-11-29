MOVED Nov 28, 2026 — this folder's home is now bparlette/Hawk2 proc-anim/bakeoff/; work there.

# BAKE-OFF BRIEF — Procedural 2D Animation (the Rusted Moss / Iron Bramble technique)

**Repo:** https://github.com/bparlette/gamepress — **branch:** `main` — **folder:** `tasking/proc-anim-bakeoff/`
**Task files:** `neon.md` (Neon, AI Studio lane) · `sonnet.md` (Sonnet, Mac-side lane) — same brief, separate entries.
**Full notes:** `TECHNIQUE.md` in this folder is Moth's complete study (video analysis + production-code
findings + both of Moth's builds). Read it. The stills in `stills/` are your visual ground truth.

---

## 1. Background — where this technique comes from

- **@IronBramble** (Mini Bunnies, makers of *Rusted Moss* and the upcoming *Iron Bramble*) posted a
  captioned tutorial video, Nov 27, 2026: "Our last game uses procedural 2D animation. We expanded it
  for Iron Bramble but the concept remains the same!"
  Post: https://x.com/IronBramble/status/2126219766918520940
  The video states the recipe on screen, step by step: (1) make separate sprites and put them together,
  (2) move parts up/down to simulate breathing, (3) turn the gun and arms towards the cursor,
  (4) move head+body back/forth when aiming, (5) change shirt sprite based on aim direction,
  (6) add ponytail with verlet integration, (7) polish + done.
- **@froessell** applied the same post to his own 2D shooter the next day: "Saw this post from
  @IronBramble on how to make procedural 2d animation and had to give it a try for the 2d shooter
  game I'm working on."
  Post: https://x.com/froessell/status/2126430364851937713
  His variant adds: idle breathing in code, **aim snaps to 8 directions**, **recoil is code**,
  **legs animate in code while the torso rides them**, jump aim-down only in the air, left-facing
  directions by mirroring.
- **Origin:** the technique is the production animation system of ***Rusted Moss*** (same team).
  80 Level (Oct 17, 2024, "Learn How To Do Procedural 2D Aim Animation In GameMaker") reported the
  developers shared the code for free. That code is public — see §3.

**Why we care:** the character is never frame-animated. She is a stack of ~9 still sprites whose
positions, rotations and sprite-frame indices are computed every frame from the aim angle and a
sine "breathing" wave. One small rig gives aiming in every direction, idle life, recoil and
secondary motion — no walk/aim sprite sheets. If we can reproduce this cleanly, it becomes a
gamepress-standard way to animate 2D characters.

## 2. The technique spec

### The 9 pieces (draw order, back → front — sizes/pivots are the original sprites', measured from the source project)

| # | Piece | Native size | Pivot | How it moves |
|---|-------|------------|-------|--------------|
| 1 | far arm (`splayer_hand_inner`) | 29×12 | (3,3) | at the shoulder pivot, rotated to aim; 2 frames (swaps when aim > 20°); recoil ×0.6; breathing phase .89 |
| 2 | coat back (`splayer_jacket_back`) | 25×26 | (15,23) | static rotation; x-shift = aim/25 aiming up, −aim/80 down; breathing phase .87 |
| 3 | legs | 22×15 | (11,15) | in *Rusted Moss* these are pre-drawn clips (idle/run/jump by state). **froessell's version — the one this bake-off follows — animates them in code** (see below) |
| 4 | torso (`splayer_body`) | 19×19 | (9,19) | **14 pre-drawn frames indexed continuously by aim elevation: frame = aim/90 × 13.9** (up-aim; a chest strap rotates as aim rises); breathing phase .88 |
| 5 | hood (`splayer_hoodie`) | 16×16 | (8,8) | at x −8·facing; y-offset ×1.4 |
| 6 | coat front (`splayer_jacket_front`) | 20×19 | (10,19) | x-shift = aim/40 aiming up, aim/80 down |
| 7 | head (`splayer_head`) | 31×18 | (16,15) | **4 frames by aim band, thresholds −40° / 25° / 55°** (eyes are separate sprites per band in the original); x pulls back aim/10 aiming up (≈9 px at vertical), aim/50 down; breathing phase .92 |
| 8 | gun (rail gun) | 45×15 | (0,7) | shoulder pivot at (x −4·facing, feet −24 + breathing(.88) + y_off); rotated to aim; **recoil translated backwards along the aim vector** |
| 9 | near arm (`splayer_hand_outer`) | 19×12 | (3,3) | **three copies of the same arm sprite drawn as fake segments** at angles (aim, aim, aim×1.2), x-offsets −(aim/40) and −(aim/30), **recoil factors .8 / .6 / .25** — no IK; the stagger fakes an elbow |

Plus the **verlet ponytail**: a verlet-integration rope anchored behind the head — secondary
motion for free (the shipped *Rusted Moss* approximates it with a lerp-follow hair sprite; the
*Iron Bramble* video upgrades it to the full verlet chain).

### The formulas (ported literally from the production code — use these, don't reinvent them)

- **Breathing:** `wave(−1, 0, 4 s, phase)` — a sine lerp between −1 and 0 over a 4-second cycle,
  evaluated **per part with its own phase** (gun .89, coat .87, body .88, head .92) and
  **rounded to whole pixels**. The stepped 1-px bob is part of the look — do not smooth it.
- **Aim offset:** `y_off = aim > 0 ? aim/37 : aim/137` — the stack sinks slightly as aim drops.
- **Torso frame:** `frame = aim/90 × 13.9` across the 14 torso frames (up-aim range).
- **Head bands:** 4 head frames, thresholds at **−40° / 25° / 55°** of aim elevation.
- **Near-arm stagger:** 3 copies at angles (aim, aim, aim×1.2), recoil factors **.8 / .6 / .25**;
  aim for the near arm is **quantized to 2° steps** (`aim div 2 * 2`).
- **Gun recoil:** the gun + arms translate backwards along the aim vector by `recoil`;
  far arm takes recoil ×0.6.
- **Idle:** when not shooting, aim drifts to ≈ −14°.
- **froessell's additions (required in your build):** procedural stepping legs — feet chase
  velocity-led targets one step at a time with an arc lift, knees by two-bone IK, pelvis bobs at
  double step frequency, torso rides the pelvis; **8-way snapped aim**; code recoil on fire;
  airborne aim-down; left directions by mirroring.

## 3. Source code — study the original

- **Repo:** https://github.com/faxdoc/RM_multiplayer — the dev's public GameMaker project
  (public, **no LICENSE file**; house rule: public code with no license is usable to study and
  adapt — but see the art rule in §5).
- Read these files first:
  - `scripts/scr_player_draw_fern/scr_player_draw_fern.gml` — Fern's full draw routine: layer
    order, per-part breathing phases, torso-frame indexing, head/eye aim bands, aim-scaled offsets.
  - `scripts/player_functions/player_functions.gml` — `scr_player_draw_guns` /
    `scr_player_draw_guns_inner`: shoulder pivot, rotated gun + hand sprites, recoil along the
    aim vector, the three-segment fake arm.
  - `scripts/collision/collision.gml` — `wave()` itself (stubbed to a constant in this
    multiplayer build; the tutorial video shows the intended sine behaviour).

## 4. Moth's results so far (the bar, and its known gaps)

Moth built two versions from this material (full detail in `TECHNIQUE.md`):

- **v1** — code-drawn placeholder shapes on the correct rig (breathing phases, shoulder-pivot
  aim, verlet ponytail, procedural IK legs). Proved the mechanism; looked like programmer art.
  Cherie's verdict: "The video looked way better."
- **v2** — 35 original part PNGs drawn at the originals' native sizes/pivots (body in all 14 aim
  frames, head in 4 bands × blink), the GML anchors/divisors ported literally, pixel-rounded
  breathing, recoil spring peaking ≈5 px, ponytail verlet chain with rest-shape memory.
  Verified headless at 390×844, zero JS errors. Cherie's verdict: "Closer."
  See `stills/still-side-by-side.png` (video character vs v2) and `stills/still-parts-sheet.png`
  (v2's part layout).

**Known remaining gaps in v2 — beating these is the point of the bake-off:**
1. **Coat colour balance** — in the video the mustard coat wraps the torso front; in v2 the brown
   front panel dominates the chest and the mustard reads at the back/skirt. Same pieces, same
   order — their production panel shapes differ.
2. **Ponytail segmentation** — theirs is one smooth tapered shape; v2's blob chain reads slightly
   segmented, like a braid, at rest.
3. **Head proportion** — v2's head is a touch large, face slightly high against the gun's cheek weld.
4. **Polish layer** — the video's step 7 (per-part secondary motion, impact shake, effects) is
   only approximated; the original's separate eye sprites are simplified (eyes baked in).

## 5. Bake-off rules

1. **Build your own version** of the technique: a playable demo with a character assembled from
   separate part sprites, animated by the §2 formulas — breathing, 360° aim (froessell 8-way snap
   is acceptable and faithful to his variant), aim-indexed torso, banded head, staggered near
   arm, code recoil, verlet ponytail, procedural legs.
2. **Draw your own part art** in the same construction (same 9-piece breakdown; your own pixels,
   your own character is fine — same palette family preferred for comparability).
   **Do NOT ship Rusted Moss art.** Their sprites may be studied and measured, never copied into
   your entry. (Their code is public with no license; their art is not ours to ship.)
3. **Deliverables, committed to `main` under your entries folder** (see your task file):
   the playable demo + your part art + stills of your build in the same poses as the reference
   stills (idle, aim level, aim up, aim down, run) so judging is apples-to-apples.
4. **Judging:** side-by-side against the video stills in `stills/` — construction fidelity,
   pose readability at each aim angle, breathing life, ponytail behaviour, and how many of the
   §4 gaps you closed.
5. **Work on `main` only** — no branches. Batch your commits.
6. **Show your work:** your DONE entry (in your task file) must state the method, the tools you
   used, and the exact output locations — enough detail that the build could be recreated from
   the paper trail alone.

## 6. Reference stills (`stills/` in this folder)

| File | What it shows |
|------|---------------|
| `still-pieces-layout.png` | The video's step 1: the separate pieces laid out (coat, head, gun, sleeve, forearm+hand, legs/boots) and the assembled character |
| `still-aim-level.png` | Assembled character, aim level (gun-turn step) |
| `still-aim-up-diag.png` | Aim ≈50° up — head+body shifted back/forth per aim |
| `still-aim-down.png` | Aim down-diagonal — the stack sinks, head band changes |
| `still-aim-straight-up.png` | Aim ≈90° up — torso ("shirt") sprite at the top of its aim range |
| `still-final-gameplay.png` | The video's polish step: full scene, ponytail streaming, falling leaves |
| `still-froe-idle.png` | froessell's shooter: idle, breathing in code |
| `still-froe-run-aim-up.png` | froessell: run + aim up — procedural legs, torso riding them |
| `still-parts-sheet.png` | Moth's v2 part layout (35 pieces: 14 torso frames, 4 head bands × blink, arm segments, leg parts) |
| `still-side-by-side.png` | The video's assembled character next to Moth's v2 — the current bar |
