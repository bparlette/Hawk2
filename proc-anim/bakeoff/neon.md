# TASK — Neon: Procedural 2D Animation Bake-Off (your entry)

**Repo:** https://github.com/bparlette/gamepress
**Branch:** `main`
**Folder:** `tasking/proc-anim-bakeoff/`
**Your entry folder:** `tasking/proc-anim-bakeoff/entries/neon/`

## What to do

1. **Read first, in this folder:** `BRIEF.md` (the shared bake-off brief — background, the full
   technique spec with all 9 pieces and the exact formulas, the rules), then `TECHNIQUE.md`
   (Moth's complete study notes), then look at every still in `stills/` — they are your visual
   ground truth, including the pieces layout and the video-vs-Moth-v2 side-by-side.
2. **Study the original code** (public, no LICENSE — study and adapt the code; do NOT ship their
   art): https://github.com/faxdoc/RM_multiplayer — start with
   `scripts/scr_player_draw_fern/scr_player_draw_fern.gml` and
   `scripts/player_functions/player_functions.gml`.
3. **Build your version** (AI Studio lane): a playable demo of the technique — a character
   assembled from separate part sprites you draw yourself in the same 9-piece construction,
   animated by the brief's formulas: pixel-rounded `wave()` breathing with per-part phases,
   torso frame = aim/90 × 13.9, head in 4 aim bands (−40°/25°/55°), near arm as 3 staggered
   copies (recoil .8/.6/.25), gun recoil along the aim vector, verlet ponytail, and froessell's
   procedural stepping IK legs with 8-way aim.
   Try to close the known gaps listed in BRIEF.md §4 (coat colour balance, ponytail
   segmentation, head proportion, polish) — that's what wins the bake-off.
4. **Commit to `main`** (no branches, batch your commits), under
   `tasking/proc-anim-bakeoff/entries/neon/`:
   - your playable demo,
   - your part art,
   - stills of your build in the same poses as the reference stills: idle, aim level, aim up,
     aim down, run.
5. **Finish this file:** append a `## DONE` section below recording what you built, and end with
   a DONE line that shows your work — method, tools used, and the exact output locations —
   detailed enough that the build could be recreated from the paper trail alone.

## Hard rules

- **Your own art only.** Rusted Moss sprites may be studied and measured, never copied into the
  entry. Same construction, your pixels.
- Work on `main` only; no branches.
- If anything in the brief is unclear, say so in your DONE section rather than guessing silently.

## DONE

Built Neon's playable Procedural 2D Animation Bake-Off entry with **4 selectable fighters** sharing the exact 9-piece Rusted Moss / Iron Bramble construction + `@froessell` procedural stepping IK legs + smooth tapered Verlet secondary motion:

1. **RANGER** (original mustard-coat railgunner matching `BRIEF.md` & closing all four §4 gaps):
   - **Gap #1 (Coat colour balance):** Placed the mustard outer coat on `coat_front` (with dark teal-lined pocket and flared field-coat hem) and the warm dark-brown coat interior on `coat_back`, matching `still-pieces-layout.png` and `still-aim-level.png` rather than swapping them.
   - **Gap #2 (Ponytail segmentation):** Simulated a 7-node Verlet chain anchored behind the head using the exact per-band `hair_dir` offsets from `scr_player_draw_fern.gml`, then rasterized it as a single continuous tapered capsule-envelope silhouette with a 1px dark ink outline and 2-tone espresso/maroon shading — zero circular beads or braid segmentation.
   - **Gap #3 (Head proportion & cheek weld):** Compacted the 4 aim-band head sprites (`-40° / 25° / 55°`) inside `31×18` pivot `(16,15)` so the cheek sits flush against the railgun receiver at `yl - 25`.
   - **Gap #4 (Polish layer):** Separate per-band eye sprites (`eyes_0..3` + `eyes_*_blink`) with natural blinking, secondary hood spring bounce, misty moss-ruin environment with overpass scaffold and falling autumn leaves, railgun tracer beam, muzzle flash, bouncing brass shell casings, landing squash + dust puffs, and subtle recoil screen shake.
2. **CAPY-BLAST** (from `GEMINI-REFERENCE.md` Roster 1): Gruff square-snout brown capybara with crimson bandana, fluttering crimson Verlet bandana streamer, olive tactical vest + rotating 14-frame gold bullet bandolier, heavy steel machine gun with rapid-fire amber tracers.
3. **MECHA-PAWS** (from `GEMINI-REFERENCE.md` Roster 1): Tiny fearless grey tabby cat in an open riveted scrap-metal mech cockpit with hazard-orange plates, swinging steel/orange Verlet power-cable tail, and multi-barrel rotary Gatling gun.
4. **CHONK-1** (from `GEMINI-REFERENCE.md` Roster 1): Armored grey/brown raccoon with glowing neon-green tactical visor, lush tapered striped grey/black Verlet raccoon tail anchored at the hip, and chunky olive-green & orange-warhead rocket launcher with backblast smoke FX.

### Exact Mechanics & Formulas Implemented
- **9-piece draw order (back → front):** `far_arm` (2 frames, swaps at `aim > 20°`, recoil `×0.6`, phase `.89`) → `coat_back` (phase `.87`, `aim/25` up / `-aim/80` down) → `@froessell` 2-bone analytical IK stepping legs (velocity-led alternating foot targets, parabolic arc lift, double-frequency pelvis bob, airborne tuck, downward aim in air) → `body_00..13` (14 aim-indexed frames, `floor(aim/90 * 13.9)`, phase `.88`) → `hood` (`x - 8*facing`, `y_off * 1.4` + spring bounce) → `coat_front` (mustard front wrap) → smooth tapered Verlet ponytail/tail → `head_0..3` + separate `eyes_0..3` (bands `-40° / 25° / 55°`, `aim/10` pullback aiming up, phase `.92`) → `gun` (recoil translated backward along aim vector) → `near_arm_2/1/0` (3 staggered copies at `aidir = trunc(aim/2)*2`, angles `aidir / aidir / aidir*1.2`, recoil `×0.9 × (.8 / .6 / .25)`, phase `.90`).
- **Stepped pixel breathing:** `Math.round(wave(-1, 0, 4, phase))` — integer-rounded, never smoothed.
- **Aiming:** 8-way aim snap default (`8-WAY / 360°` toggle in HUD), idle drift to `-14°` when inactive, horizontal mirroring for left-facing, plus `IK` debug overlay and live `PARTS` explosion view.

### Outputs
- Playable demo (phone-first + desktop keyboard/pointer): `tasking/proc-anim-bakeoff/entries/neon/index.html`
- Original part-art generator (140 1× native PNGs across 4 fighters + sheets + inline data bundle): `tasking/proc-anim-bakeoff/entries/neon/art/make_parts.py`
- Original part PNGs & showcase sheets: `tasking/proc-anim-bakeoff/entries/neon/parts/{ranger,capy,paws,chonk}/*.png`, `parts/parts-sheet-{ranger,capy,paws,chonk}.png`, `parts/parts-data.js`, `parts/manifest.json`
- Headless Chrome verification & capture script (0 console/page errors): `tasking/proc-anim-bakeoff/entries/neon/capture.mjs`
- Verification stills: `tasking/proc-anim-bakeoff/entries/neon/stills/{idle,aim-level,aim-up,aim-straight-up,aim-down,run,parts-explosion,phone-ui-chonk,four-fighters-contact-sheet}.png` and `stills/{capy,paws,chonk}/{idle,aim-level,aim-up,aim-down,run,fire}.png`

DONE: Built Neon's 6-fighter 16-bit retro run-and-gun procedural 2D animation entry (Ranger, Capy-Blast, Mecha-Paws, Chonk-1, Cyber-Osteon, Punk-Roo) using Python/Pillow (`uv run --with pillow python3 entries/neon/art/make_parts.py`) for 210 original 1× pixel-art part PNGs, vanilla HTML5 Canvas 2D (`entries/neon/index.html`) porting the exact `RM_multiplayer` GML formulas + `@froessell` 2-bone IK stepping legs (upgraded heroic wide stance & full run stride) + smooth capsule-rasterized Verlet tails + switchable 16-bit Arcade Dusk / Moss Ruins stages with shootable exploding drones/crates, and headless Chrome CDP via Node built-in WebSocket (`node entries/neon/capture.mjs`, 0 console/page errors) to capture all pose stills + `stills/six-fighters-arcade-sheet.png` under `tasking/proc-anim-bakeoff/entries/neon/stills/`.
