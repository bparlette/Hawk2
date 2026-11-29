# Procedural 2D Animation — technique notes & demo

Replicating the technique from two X posts (Nov 27–28, 2026):

- **@IronBramble** (Mini Bunnies, makers of *Rusted Moss* / *Iron Bramble*): "Our last game
  uses procedural 2D animation. We expanded it for Iron Bramble but the concept remains the same!"
  — video `ironbramble.mp4` (26.9 s, 680×680), frames in `frames-iron/`, sheet `iron-sheet.png`.
- **@froessell**: "Saw this post from @IronBramble on how to make procedural 2d animation and
  had to give it a try for the 2d shooter game I'm working on." — GIF `froessell.mp4`
  (9.7 s, 600×600), frames in `frames-froe/`, sheet `froe-sheet.png`.

## What the videos show

The IronBramble video is a captioned tutorial — the recipe is stated on screen, step by step:

1. **"make separate sprites and put them together"** — the character is a stack of part
   sprites. The parts layout frame (`frames-iron/f010.png`) shows: coat/torso pieces, head,
   gun, a sleeve, a forearm+hand, leg pieces and boots, assembled into the character at right.
2. **"Move parts up/down to simulate breathing"** — the whole stack bobs subtly at idle.
3. **"Turn the gun and arms towards the cursor"** — gun + arm parts rotate around the
   shoulder to track the aim cursor through a full 360° (frames show aim up, down, behind).
4. **"Move head+body back/forth when aiming"** — head and torso translate slightly,
   proportional to aim direction.
5. **"change shirt sprite based on aim direction"** — the torso sprite swaps with the aim
   sector so the chest reads correctly when aiming up vs. level vs. down.
6. **"Add ponytail with verlet-integration"** — hair is a verlet rope: secondary motion for free.
7. **"polish + done"** — final gameplay (`frames-iron/f052.png`): run, aim anywhere, muzzle
   flash, ejecting shells, falling leaves, ponytail swinging.

froessell's shooter variant (captions in `froe-sheet.png`): "idle: breathing is code",
"aim snaps to 8 directions", "fire: recoil is code", "run: legs animate, torso rides them",
"jump: aim down only in the air", left directions handled by mirroring. His legs are animated
in code under a mostly rigid torso; the gun+arms unit rotates in 45° steps; recoil is a code
offset, not a drawn frame.

## Was code found? YES — the original production code

The technique comes from *Rusted Moss* by the same team. 80 Level reported (Oct 17, 2024,
"Learn How To Do Procedural 2D Aim Animation In GameMaker") that "the developers of Rusted
Moss shared the code for free" — the article's GitHub link points to the dev's public project:

- **https://github.com/faxdoc/RM_multiplayer** (GameMaker/GML, public, **no LICENSE file** —
  usable under the house rule for public code with no license). Cloned and studied locally
  during this build (clone removed afterwards; re-clone the URL to re-inspect).
- `ironbramble.com` itself is a marketing/press site — no code or devlog downloads there.

Key files studied, and what they prove:

- `scripts/scr_player_draw_fern/scr_player_draw_fern.gml` — the draw routine for Fern.
  Layer order: inner gun/hand → jacket back → legs → body → hoodie → jacket front → head →
  outer gun/hand. Breathing is a helper `wave(-1, 0, 4s, phase)` evaluated **per part with a
  different phase** (gun .89, jacket .87, body .88, head .92) and rounded to whole pixels.
  The torso ("shirt") sprite frame is `aim_elevation / 90 * 13.9` — a ~14-frame torso indexed
  continuously by aim angle. Head and eye sprites switch among four aim bands with thresholds
  at −40° / 25° / 55°. Head/body offsets scale with aim angle (`var_dir/10`, `/25`, `/40`…).
  Hair position is lerped toward the head with a velocity lead (the shipped game's cheap
  follow; *Iron Bramble* upgraded it to the verlet ponytail in the video).
- `scripts/player_functions/player_functions.gml` — `scr_player_draw_guns[_inner]`: gun and
  hand sprites are drawn rotated by the aim angle around a shoulder pivot at
  (x − 4·facing, y − 24 + breathing + aim-offset), translated backwards along the aim vector
  by `recoil`. The outer arm is **three segment sprites** drawn at slightly different angles
  (aim, aim, aim×1.2) with progressive recoil factors (0.8 / 0.6 / 0.25) — a fake articulated
  arm that appears to bend toward the hand. Aim is lightly quantized (`aim div 2 * 2`).
- `scripts/collision/collision.gml` — `wave()` itself: a sine lerp between min and max over
  a duration with a phase offset (in this multiplayer build it's stubbed to a constant; the
  tutorial video shows the intended sine behaviour).

One honest difference in the original: in *Rusted Moss* the **legs are conventional sprite
clips** (idle / run / jump chosen by state). The fully procedural legs are froessell's
contribution ("legs animate" in code) — the demo follows froessell there, as briefed.

## The demo — `demo/index.html`

Single-file HTML5 canvas, no dependencies, phone-first (touch buttons + pointer aim),
keyboard A/D/arrows + W/Space, B or the on-screen button toggles the skeleton overlay.
Every pose is computed per frame; there is no sprite sheet and no frame animation anywhere.
Parts are drawn as outlined capsules/shapes in the original's palette (mustard coat, teal
sleeves, brown hair) — homage in structure, not copied art.

How each element maps:

| Tutorial step | Demo implementation |
|---|---|
| Separate parts, assembled | Draw-order stack mirroring the GML: verlet tail → far arm → coat back → legs → torso → head → gun → near arm |
| Breathing (wave, phase per part) | `wave()` sine, 4 s cycle, phases .89 gun / .88 body / .92 head, exactly as the original |
| Gun + arms turn to cursor | Gun rotated at the shoulder pivot to the pointer angle; both arms solved with two-bone IK to grip/foregrip points on the gun |
| Head+body shift when aiming | Head offset proportional to aim elevation, using the original's divisor style (/10, /37…) |
| Shirt sprite changes with aim | Torso sash panel switches tilt across the same four aim bands (−40°/25°/55°); head "look" (eye position) switches per band too |
| Verlet ponytail | 5-point verlet rope anchored behind the head, gravity + inertia + drag from body velocity, 3 constraint passes |
| Recoil is code (froessell) | Spring recoil along the aim vector on every shot; muzzle flash, tracer, ejecting casing particle, 1–2 px screen shake |
| Legs animate, torso rides them (froessell) | Procedural stepping: feet chase velocity-led targets one step at a time with an arc lift; knees via two-bone IK; pelvis bobs at double step frequency |
| Jump / land | Airborne feet tuck to bent targets; landing fires a spring squash (scale around the ground contact) + dust burst |
| Polish | Ambient falling leaves, crosshair cursor, blink timer, dust on jump/land |

Skeleton mode (B) draws every bone, joint, foot target and the aim ray, plus a live readout
of aim angle/band, the three breathing wave values, recoil and squash — the mechanism is the
show.

## Verification

Served locally (`python3 -m http.server`) and driven with headless Chromium (Playwright)
at 390×844, `shots/`:

- `1-idle.png` — settled stance, gun on the initial aim point, ponytail hanging, breathing rig live
- `2-run.png` — full-speed run: stepping IK legs mid-stride, torso lean + bob, tail streaming
- `3-aim-shoot.png` — aiming up, firing: muzzle flash + tracer visible
- `4-jump.png` — mid-jump (caught at y < −70 px): legs tucked, aiming down, takeoff dust
- `5-skeleton.png` — debug overlay with joints, foot targets, aim ray and rig readout

Zero page errors / console errors across all runs (`window.__dbg.errCount === 0`).
Two defects found and fixed during verification: (1) a sub-frame Space tap could fall
between animation frames and never jump — jump input is now latched on keydown;
(2) at full run speed the foot targets out-ranged the leg length (strained, floating feet) —
pelvis lowered 4 px and the velocity lead reduced so max reach stays inside the leg.

## Differences from the originals

- Legs: fully procedural stepping + IK (froessell-style) instead of Rusted Moss's sprite clips.
- Torso aim response: the original indexes a 14-frame torso sprite by aim angle; the demo
  switches a sash panel across the same four bands (no art assets exist here to index).
- Arms: the original fakes articulation with three pre-drawn segment sprites at staggered
  angles; the demo solves real two-bone IK for both arms — same visual job, cleaner math.
- Aim is continuous, not froessell's 8-way snap or the original's 2° quantization.
- Art is flat vector shapes drawn in code, not pixel-art sprites; no grappling hook, no
  enemies, flat ground only — the demo isolates the animation technique.

---

## Iteration 2 — real part sprites + the original's literal draw math

Cherie's verdict on v1: "The video looked way better." Diagnosis: v1's gap was (1) art —
code-drawn placeholder shapes instead of real part sprites — and (2) motion tuning. V2
closes both by going back to the sources: the IronBramble video frames
(`frames-iron/`) and the Rusted Moss draw routine in the cloned project
(`rm-code/scripts/scr_player_draw_fern/scr_player_draw_fern.gml`,
`scr_player_draw_guns.gml`, `player_functions.gml`).

### The piece list — Cherie's "~9" is exact

Nine core pieces, in the GML's draw order (back → front). Sizes/pivots are the original
sprites' (measured from the cloned project's sprite folders):

| # | Piece | Native size | Pivot | How it moves |
|---|-------|------------|-------|--------------|
| 1 | far arm (`splayer_hand_inner`) | 29×12 | (3,3) | at the shoulder pivot, rotated to aim; 2 frames (aim > 20° swaps frame); recoil ×0.6; breathing phase .89 |
| 2 | coat back (`splayer_jacket_back`) | 25×26 | (15,23) | static rotation; x-shift = aim/25 aiming up, −aim/80 down; breathing .87 |
| 3 | legs (sprite clips in RM) | 22×15 | (11,15) | RM swaps pre-drawn leg clips; the video's own step 3 is froessell's procedural version — v2 keeps procedural stepping feet + two-bone IK with part art (thigh/shin/boot) |
| 4 | torso (`splayer_body`) | 19×19 | (9,19) | **14 pre-drawn frames indexed continuously by aim: frame = aim/90 × 13.9** (up-aim only) — a strap across the chest rotates as aim rises; breathing .88 |
| 5 | hood (`splayer_hoodie`) | 16×16 | (8,8) | at x −8·facing; y-offset ×1.4 |
| 6 | coat front (`splayer_jacket_front`) | 20×19 | (10,19) | x-shift = aim/40 up, aim/80 down |
| 7 | head (`splayer_head`) | 31×18 | (16,15) | **4 frames by aim band (thresholds −40° / 25° / 55°)**, eyes are separate sprites per band in RM; x pulls back aim/10 up, aim/50 down (9 px at vertical); breathing .92 |
| 8 | gun (rail gun) | 45×15 | (0,7) | shoulder pivot at (x −4·facing, feet −24 + breath(.88) + y_off); rotated to aim; recoil along the aim vector |
| 9 | near arm (`splayer_hand_outer`) | 19×12 | (3,3) | **three copies of the arm sprite drawn as fake segments** at angles (aim, aim, aim×1.2), x-offsets −(aim/40) and −(aim/30), recoil factors .8/.6/.25 — no IK, the stagger fakes an elbow |

Plus the verlet ponytail (video step 6; RM approximates it with a lerp-follow hair sprite).

Key formulas ported literally: aim offset `y_off = aim>0 ? aim/37 : aim/137` (parts sink
as aim drops); breathing = `wave(−1, 0, 4 s, phase)` **rounded to whole pixels** — a 1-px
stepped bob, not a smooth sine (this chunkiness is part of the look); aim quantized to
2° steps for the near arm; idle (not shooting) aim drifts to ≈ −14°.

### What v2 drew

35 original PNGs in `demo2/parts/`, generated by `art/make_parts.py` (pixel maps +
span-filled silhouettes, exported ×4 with NEAREST so they stay crisp): all 9 core pieces
at the originals' native sizes and pivots — body in all 14 aim frames (chest strap
rotating −32°→+32°), head in 4 aim bands × open/blink (eyes baked in, violet glint like
the original's), far arm ×2 frames, near arm ×3 segment variants, plus thigh/shin/boot
for the procedural legs and a hair blob for the verlet chain. Same construction and
palette family as the original (maroon hair, mustard coat, brown front panel, teal hood,
perforated grey rail gun) — drawn for this demo, not copied from their sprite files.
Layout sheet: `art/parts-sheet.png`.

### What v2 tuned

- The whole pose stack is the GML's anchors and divisors, not v1's approximations
  (breathing phases per part, head pull-back, coat x-shifts, 3-segment near arm with its
  recoil stagger, quantized aim).
- Physics re-based to game pixels: run 128 px/s, jump apex ≈ 53 px; recoil spring
  (impulse 150, k 380, damping 20) peaks ≈ 5 px like the original's.
- Ponytail: verlet chain + a weak "shape memory" toward a rest curve down the back, so
  at rest it hugs the coat like the original's hair and streams only in motion.
- Framing: integer scale (3 on phones) so the character sits in the frame like the
  video's, not filling it.

### Verification

`shots2/` — idle, run, aim/shoot (~50° up, tracer + muzzle flash + head pulled back),
jump (aim down, legs tucked), skeleton/debug view (live var_dir, band, body frame,
breath phases), all at 390×844 with **zero JS errors**; `6-side-by-side.png` puts the
video's assembled character (frame f052) next to v2's closest pose.

### Honest remaining gaps

- **Coat colour balance.** In the video the mustard coat wraps the torso front; in v2
  the brown front panel dominates the chest and the mustard reads at the back/skirt.
  Same pieces, same order — their production art shapes the panels differently.
- **Ponytail rendering.** Theirs is one smooth tapered shape; v2's chain of blobs reads
  slightly segmented, like a braid, especially at rest.
- **Head size/proportion.** v2's head is a touch large and the face sits a little high
  against the gun's cheek weld compared to the final video frame.
- **Polish layer.** The video's final pass (their step 7) adds per-part secondary
  motion, impact shake and effects polish that a single-evening port only approximates;
  RM's real leg clips and separate eye sprites are also simplified here (procedural
  legs, eyes baked into the head pieces).
- The demo scene is still a flat ledge — no grappling hook, enemies, or terrain.

---

## Demo3 — "18+ HEROES" roster on the same rig

Cherie uploaded a pixel-art character-select screen (10 fighters, 5×2) and asked for
the roster "in the same style demo as above." `demo3/index.html` is demo2's rig and
GML draw math unchanged, driven by 10 per-fighter part sets.

**Tiles.** The select screen's portraits are crops from the uploaded image itself:
tile border boxes were detected programmatically from the steel-blue borders in the
1024×765 source (cols x 64–223 / 249–408 / 436–594 / 619–778 / 800–959; rows
y 186–391 / 447–644), cropped 4 px inside the border → `demo3/tiles/*.png` (152×190).

**Parts** (`art/make_parts3.py`, ~410 PNGs in `demo3/parts/<fighter>/`). Same canvas
sizes and pivots as demo2, so the rig drives them as-is. Each fighter's set is derived
from their portrait: the aim-indexed torso strap becomes their signature chest gear
(Diesel's and Diablo's bullet bandoliers — Diablo gets a second static strap —
Velvet's harness, Neon's guitar strap, Stallion's shell bandolier, Blaze's shirt
panel); heads are the v2 span head repainted per fighter (Diesel bandana + sunglasses
in all bands + cigar, Chad's metal face plate + red cyborg eye, Diablo's full
luchador mask, Kitty's cat-ear hood + eye mask, Valkyrie's winged helmet, Scarlet's
red eyes + fang, Blaze's mustache + grin, Neon's column-rainbowed hair). The verlet
tail piece is re-roled per fighter: bandana tails, mask ties, a grey cable (Chad),
a cat tail (Kitty), rainbow hair segments that cycle colour per segment (Neon).
Weapons are drawn per fighter at per-fighter pivot/muzzle lengths (config table in
the page): minigun, SMG, pump shotgun, guitar (muzzle = headstock), shoulder cannon,
pistol, revolver, rifle, sawn-off, laser-tipped SMG. Dual-wielders (Velvet, Scarlet,
Diablo) carry their second weapon baked into the far-arm piece, which the rig already
rotates at the shoulder; Kitty's far arm carries her whip as a pink curl.

**Simplifications.** Portraits are waist-up, so all legs/boots are invented in-style
(camo, jeans, fishnet + magenta boots, wrestling trunks + gold boots, silver
greaves…). Faces are profile heads in the demo2 construction, not the portraits'
front-facing faces. The guitar and cannon are single rigid weapon pieces (no string
or glow animation); the whip is a static curl, not a second verlet chain. Per-fighter
tail width is tuned in the page config (bandana/mask ties slimmer than hair).

**Verification** (`shoot3.mjs`, `shots3/`): select screen + Diesel aim/shoot, Neon
run, Kitty jump, Chad skeleton — 390×844, **zero JS/console errors** (the generator
emits all 5 tail-blob variants per fighter so the loader never probes a missing
file). Defects found and fixed during verification: the select grid overflowed the
phone width (tile min-content = the 152 px crop; fixed with minmax(0,1fr) +
min-width:0) and Diesel's bandana-tail chain read as long red hair at hair width
(per-fighter `tailW` config).
