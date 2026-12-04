# NEON — Iron Ring '94: STRONGMAN design spec (Otto Brandt)

**Repo:** https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
**Deliver into:** `games/iron-ring-94/assets/new-roster/` (same pattern as the
12-fighter roster art drop). Work on `main`, no branches.

## Owner direction (Cherie, Dec 3, 2026)

> "Add strongman"

Design the 16th fighter for Iron Ring '94: **OTTO BRANDT, "THE LIFTER"** —
an old-time circus strongman, the bout right before the final boss.

## The look

- Classic carnival strongman: **striped singlet** (deep red + cream
  horizontal stripes), wide championship **belt** with a big round buckle,
  bald head with dark hair at the sides, **great handlebar mustache**,
  bare arms the size of the other fighters' legs, old-style lace-up boots.
- Silhouette first: he is the WIDEST man on the roster — barrel chest,
  traps up to his ears, short thick legs. Next to Viktor he should read
  "stronger, slower, older school."
- Palette row in the same format as the existing roster specs (skin /
  hair / hairStyle / headband / trunks / gloves / boots / height / build)
  — for him: singlet colors replace the trunks row; gloves = bare hands /
  wrist wraps (say what reads at pixel scale); build ~1.35, height ~1.04.
- Portrait for the select grid + HUD in the same style as the current 15.

## Poses / frames Opus needs (name them clearly in the spec)

1. Idle + walk cycle (heavy, deliberate — THE STANDARD: real movement
   cycle, ground shadow, dimensional shading)
2. Chop, forearm smash, wide barbell-swing hook, belly ram, heavy uppercut
3. **THE PRESS set (the signature):** grab → lift opponent overhead →
   HOLD (arms locked out, opponent horizontal above his head) → slam.
   Draw Otto's side of it; note where the opponent sprite anchors.
4. Flex taunt (double biceps, chest out) — held pose, meter charging
5. Hurt, dizzy (stars), knocked down, get-up, win pose (one-arm flex with
   the belt raised)

## Arena note

If the backdrop system takes a fifth stage: a carnival big-top at night —
striped tent walls, string lights, a "TEST YOUR STRENGTH" high-striker in
the back. Spec it as a backdrop variant in the same format as the existing
four. If unsure, deliver the fighter first and the backdrop as a separate
clearly-labeled extra.

## DONE entry

In this file: the palette row, the pose list delivered, file names in
`assets/new-roster/`, and anything Opus needs to know about anchors
(especially the overhead-hold anchor point).

---

## DONE — 2026-12-03

### Files Delivered (in `games/iron-ring-94/assets/new-roster/`)
1. `games/iron-ring-94/assets/new-roster/strongman-design.png` (2224×928, 8× crisp 16-bit side profile) — 4-panel sheet: Idle Stance, **THE PRESS** Overhead Hold (with glowing anchor crosshair), Flex Taunt (double biceps + meter sparks), and Win Pose (raised championship belt) + exact 22×22 HUD/select portrait + full hex palette swatches.
2. `games/iron-ring-94/assets/new-roster/strongman-spec.md` — 1:1 `OPPONENTS` config row, `outfit: 'strongman'` + `hairStyle: 'bald_handlebar'` draw notes, `drawPortrait` code snippet, and all 5 pose/frame sets.
3. `games/iron-ring-94/assets/new-roster/arena-carnival-sheet.png` (1280×752, 8× crisp 16-bit extra) + `arena-carnival-spec.md` — Optional 5th stage **MIDNIGHT BIG-TOP (`carnival`)** with striped tent walls, draped string lights, and center "TEST YOUR STRENGTH" high-striker bell tower (`ARENAS.carnival` block ready to paste; falls back cleanly to `harbor` if unused).

### Palette Row (Paste-Ready for `OPPONENTS`)
```js
id: 'strongman', name: 'OTTO BRANDT', nick: '"THE LIFTER"', weight: '318 LBS', record: '54-1 (47 KO)',
venue: 'MIDNIGHT BIG-TOP', arena: 'carnival', height: 1.04, build: 1.38,
outfit: 'strongman', hairStyle: 'bald_handlebar', headband: null, prop: null,
skin: ['#f4c4a4', '#d49772', '#996040'], hair: '#241b17',
trunks: ['#b81d2e', '#730f1b', '#f2e8cf'],   // deep red + dark shade + cream horizontal singlet stripes
gloves: ['#f4c4a4', '#996040', '#f2e8cf'],   // bare massive fists + cream wrist wraps
boots:  ['#4a2d1b', '#d9b98c'],              // old-style brown leather lace-up boots + tan laces
// Belt constants: leather '#2b1c14', round brass buckle '#f5c542' (hi '#fff2a6')
```

### Pose List Delivered (Sheet + Spec)
1. **Idle + Heavy Walk Cycle:** Barrel chest (`torW = 16 * Wmod`), high traps, slow deliberate stomping gait, extra-wide ground shadow (`17 * s * build`).
2. **Melee Kit:** Clubbin' Chop (`jab`), Forearm Smash (`cross`), Barbell Swing (`hook`), Belly Ram (`body`), Heavy Uppercut Lift (`uppercut`).
3. **THE PRESS (Signature):** `press_grab` → `press_lift` → `press_hold` (arms locked straight vertical, Panel 2) → `press_slam` / **WORLD'S STRONGEST** super.
4. **Flex Taunt (`flex`):** Double-biceps chest-out pose with pulsing `#ffd54a` meter-charge sparks (Panel 3, zero guard).
5. **Hurt, Dizzy (orbiting `#ffe44d` stars), Knocked Down, Get-Up, and Win Pose** (one-arm flex with championship belt hoisted high, Panel 4) + **22×22 Select/HUD Portrait**.

### Overhead-Hold Anchor Point for Opus
- Relative to Otto's foot origin `(otto.x, otto.y = 0)`:
  - **`anchorX = +2 * otto.facing`** (world X offset)
  - **`anchorY = -62 * otto.cfg.height`** (screen Y offset `p.sy - 62 * Hmod * s`, or world altitude `y = +62 * Hmod`)
  - **`oppRotation = -Math.PI / 2 * otto.facing`** (opponent rendered horizontal across Otto's two locked overhead fists at `backHand = (-5, -59*H)` and `frontHand = (+9, -59*H)`, oscillating `±2px` vertically while mashing to escape).

### Verification
- Generated both PNGs deterministically with Pillow at 8× nearest-neighbor scale matching `drawFighter()`/`drawPortrait()` in `index.html`, visually inspected both images (`strongman-design.png` 2224×928, `arena-carnival-sheet.png` 1280×752), adjusted Panel 4 portrait spacing and re-verified, and pushed byte-exact via native `git push origin main` without modifying `index.html`.

