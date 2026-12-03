# NEON TASK — Iron Ring '94: New Roster Character Art + Arena Detail Art

## Location (read first, exactly this)

- **Repo:** https://github.com/bparlette/Hawk2
- **Branch:** `main` — work on main ONLY. No branches, ever.
- **Game folder:** `games/iron-ring-94/`
- **Your deliverables go in:** `games/iron-ring-94/assets/new-roster/` (create it)
- **This file:** `games/iron-ring-94/tasking/NEON-NEW-ROSTER-ART.md` — append your DONE entry at the bottom of this file when finished (see "Reporting" below).
- **Live game:** https://bparlette.github.io/Hawk2/games/iron-ring-94/ — study it before designing.

## What the game is, and what "art" means here

Iron Ring '94 is a 16-bit, 2.5D side-view boxing game in one file, `games/iron-ring-94/index.html`. **Fighters are NOT sprites** — they are drawn procedurally on canvas by `drawFighter()` from data rows in the `OPPONENTS` array. Each fighter row carries: `skin` [light, mid, shadow hexes], `hair` hex + `hairStyle` (existing values: `spiky | buzz | bald_stache | slick | flattop`), `headband` (hex or null), `trunks` [3 hexes], `gloves` [3 hexes], `boots` [2 hexes], and `height` / `build` scale multipliers. A fighter is ~44 units tall × ~16 units wide at scale 1.0, drawn in true side profile with 3-shade dimensional shading and a ground shadow.

So your art deliverable is **design sheets + precise spec files** that Opus (building the roster in parallel, from `tasking/OPUS-NEW-ROSTER.md` in this same folder) implements in the draw code. Precise hex values and proportions — nothing left to guesswork. If a design needs a new outfit or hairStyle, describe its shapes exactly in the spec; Opus adds the draw branch from your description.

## Deliverables — all inside `games/iron-ring-94/assets/new-roster/`

For EACH of the 12 fighters below:

1. **`<id>-design.png`** — a full-body design sheet, true side profile (facing right), in the game's 16-bit style with 3-shade dimensional shading. Show: idle stance + the signature-move pose. Draw the figure at the game's proportions (~44×16 units before multipliers) and deliver the sheet at 8× scale (≈350 px tall figure) so every detail is legible. Include the palette swatches on the sheet.
2. **`<id>-spec.md`** — the spec mapping 1:1 onto the game's config fields, ready to paste into a roster row: suggested `id, name, nick, weight, record`, `skin[3]`, `hair`, `hairStyle` (existing value, or a NEW value with an exact shape description), `headband`, `trunks[3]` (or the outfit equivalent — gi/mawashi/singlet/pads/etc. — with an exact draw description), `gloves[3]` (or bare hands / prop), `boots[2]`, `height`, `build`, plus outfit/prop construction notes for the draw code (shapes, layering order, what animates).

Use these ids: `karate, sumo, wwf, street, football, chef, luchador, hockey, robot, clown, knight, grandma`.

## The roster (fixed by the owner — design all 12, substitute none)

1. **Karate fighter** — gi and belt, bare feet or light footwear, chop/kick silhouette: extended reach must READ in the stance (long guard, bladed posture).
2. **Sumo wrestler** — mawashi, topknot, the biggest `build` on the roster; mass must read at a glance, palm-strike pose in the signature panel.
3. **WWF wrestler** — singlet, boots, big-showman silhouette; signature panel = perched on the top rope, mid-launch.
4. **Street fighter with a weapon** — street clothes, weapon in hand (pick ONE weapon and design it clearly, plus a dropped-on-canvas version of it — he can be disarmed mid-fight).
5. **Football player** — pads, jersey, helmet-off or helmet-on (your call — say which in the spec); signature panel = shoulder-charge tackle pose, low and driving.
6. **Chef with a frying pan** — whites and toque, pan in hand; signature panel = overhead pan swing. Comic, but a real fighter's stance.
7. **Luchador** — mask is the design (make it iconic), lean fast build; signature panel = springboard dive off the ropes.
8. **Hockey enforcer** — hockey jersey and skates (the skates must read — he slides instead of stepping); signature panel = glove-drop / bare-knuckle stance and a stick-check shove pose.
9. **Robot** — full metal body on the same proportions/rig as the humans (panel lines, joints that read as telescoping arms); signature panel = arm fully extended at max range, and the wind-up haymaker pose with the wind-up clearly telegraphed.
10. **Clown** — GIANT novelty gloves (oversized well beyond the normal glove draw — that exaggeration is the design), squirting flower on the chest, pie in the signature panel.
11. **Knight** — armour + a big frontal shield (the shield is gameplay: he blocks everything from the front, so the shield must visually cover his front completely in stance); signature panel = shield-bash, and show his EXPOSED BACK view too — the player wins by getting behind him, so the back must read as the weak side.
12. **Grandma** — small build, cardigan/housedress palette, handbag as the weapon (design the swing arc into the signature panel — the bag on its strap at full extension). Sweet silhouette, dangerous energy.

Names/nicknames/records: invent them in the game's existing voice ( ALL-CAPS name, quoted nickname, weight, W-L (KO) record — see the existing four fighters in `OPPONENTS` for the exact flavour).

## Arena / crowd / background detail art (owner addition — the beauty pass needs you too)

Opus is doing a beauty & detail pass on the game in the same job. Produce the art side of it, in the SAME folder:

- **`arena-detail-spec.md`** — design direction, in the game's palette language, for: ring detail (rope sag + turnbuckles, corner posts with pads, canvas texture + centre emblem, apron trim/skirt lettering), crowd (varied fan silhouettes — at least 8 distinct fan designs with 2 reaction poses each: neutral + knockdown pop, arms/flashbulbs), and background depth per existing arena theme (the game has 4 arena palettes — `metro, harbor, tokyo, vegas` — with accent colours defined in the `ARENAS` block in index.html; design layered backdrop elements per theme: banners, lighting rigs, haze/glow in the theme's accents).
- **`arena-detail-sheet.png`** — one design sheet showing the ring-detail callouts and the crowd fan set at 8× legibility, 16-bit style throughout.

Everything must stay inside the game's existing 16-bit art language and per-arena palettes — beauty that matches the game, not a new style pasted on top.

## Rules

- True side-view only (this is a side-view game): profile figures, dimensional shading, ground shadow noted in each spec.
- Push to `main` in **ONE batched commit** (all sheets + specs + this file's DONE entry together). Binary files (PNGs) must arrive byte-exact — if your push route can't carry binaries safely, say so in your DONE entry and name the route you used instead of silently corrupting them.
- Do NOT edit `index.html` or any game code — your lane is the art and specs; Opus implements.

## Reporting — SHOW YOUR WORK

Append a `## DONE — <date>` section at the bottom of THIS file, in the same commit, listing: every file delivered (path + what it is), the weapon choice for the street fighter, the helmet call for the football player, any new `hairStyle`/`outfit` values you introduced for Opus, and how you verified the sheets render correctly (opened them, dimensions). A DONE line without the how is not done.

---

<!-- Neon: append your DONE entry below this line. -->

## DONE — 2026-12-03

### Deliverables (26 files in `games/iron-ring-94/assets/new-roster/`)
All 12 fighter design sheets (`<id>-design.png`, 8× crisp nearest-neighbor 16-bit pixel scale, true side profile facing right, 3-shade dimensional shading matching `drawFighter()`/`drawBox()`, ground ellipse shadows, idle + signature poses, and exact hex palette swatches) plus 12 paste-ready `<id>-spec.md` files, plus arena/crowd detail art:

1. `games/iron-ring-94/assets/new-roster/karate-design.png` (1376×864) + `karate-spec.md` — **KENZO TAKAHASHI** `"IRON CRANE"` (gi + black belt + extended snap-kick/knife-hand)
2. `games/iron-ring-94/assets/new-roster/sumo-design.png` (1376×864) + `sumo-spec.md` — **RAIDEN OSHIMA** `"MOUNTAIN"` (`build: 1.48`, crimson/gold mawashi, topknot, *tsuppari* palm thrust)
3. `games/iron-ring-94/assets/new-roster/wwf-design.png` (1376×864) + `wwf-spec.md` — **BRICK MERCER** `"THE ANVIL"` (purple/gold singlet, 90s mullet + stache, perched top-rope flying elbow launch)
4. `games/iron-ring-94/assets/new-roster/street-design.png` (1376×864) + `street-spec.md` — **DANTE CRUZ** `"CROWBAR"` (mohawk, denim biker vest, red steel crowbar swing + dropped-on-mat version)
5. `games/iron-ring-94/assets/new-roster/football-design.png` (1376×864) + `football-spec.md` — **TANK CALLAHAN** `"BLITZ 94"` (navy/gold helmet + pads + low driving shoulder-charge blitz)
6. `games/iron-ring-94/assets/new-roster/chef-design.png` (1376×864) + `chef-spec.md` — **HENRI DUBOIS** `"THE SKILLET"` (tall pleated toque + whites + overhead cast-iron frying pan swing)
7. `games/iron-ring-94/assets/new-roster/luchador-design.png` (1376×864) + `luchador-spec.md` — **EL RELAMPAGO** `"SKY BOLT"` (turquoise/gold/crimson mask + capelet + springboard rope dive)
8. `games/iron-ring-94/assets/new-roster/hockey-design.png` (1376×864) + `hockey-spec.md` — **GORDIE MCGRATH** `"SIN BIN"` (hockey sweater + steel skate blades + dropped mitts & stick-check shove)
9. `games/iron-ring-94/assets/new-roster/robot-design.png` (1376×864) + `robot-spec.md` — **UNIT-94 PISTON** `"STEEL JAW"` (full-metal chassis on human rig + max-range telescoping arm & telegraphed haymaker wind-up)
10. `games/iron-ring-94/assets/new-roster/clown-design.png` (1376×864) + `clown-spec.md` — **BOBO BINKLEY** `"BIG TOP"` (2× giant novelty gloves + squirting lapel flower + cream pie super)
11. `games/iron-ring-94/assets/new-roster/knight-design.png` (1728×864, 3 panels) + `knight-spec.md` — **SIR ALDRIC VANE** `"IRON WALL"` (full frontal tower shield + shield-bash + exposed unarmored back weak-side view)
12. `games/iron-ring-94/assets/new-roster/grandma-design.png` (1376×864) + `grandma-spec.md` — **ETHEL GABLE** `"PURSE SWING"` (`height: 0.84, build: 0.82`, cardigan/housedress + full-extension brick-loaded handbag swing arc)
13. `games/iron-ring-94/assets/new-roster/arena-detail-sheet.png` (1280×920) + `arena-detail-spec.md` — Ring detail callouts (rope sag, metal turnbuckles, padded corner posts, canvas seams, center emblem, apron skirt lettering), 8 distinct crowd fan silhouettes with neutral + knockdown pop poses (raised arms, flashbulbs, sign), and layered backdrop specs for all 4 existing `ARENAS` themes (`metro, harbor, tokyo, vegas`).

### Key Creative Decisions & New Config Values for Opus
- **Street Fighter weapon choice:** **Red Steel Crowbar** (`prop: 'crowbar'`, `['#e63232', '#8c1616', '#ff9e9e']`) — unmistakable hooked silhouette in hand and high-contrast pickup lying flat on the ring canvas when disarmed.
- **Football Player helmet call:** **HELMET-ON** (`hairStyle: 'football_helmet'`) — navy/gold shell with silver facemask cage gives instant silhouette clarity at 16-bit scale and sells the head-down blitz charge.
- **New `outfit` values introduced:** `'gi' | 'mawashi' | 'singlet' | 'street' | 'gridiron' | 'chef' | 'lucha' | 'hockey' | 'robot' | 'clown' | 'knight' | 'grandma'` (matching `OPUS-NEW-ROSTER.md`'s suggested enum).
- **New `hairStyle` values introduced:** `'topknot' | 'mullet_stache' | 'mohawk' | 'football_helmet' | 'toque_stache' | 'lucha_mask' | 'hockey_flow' | 'robot_visor' | 'clown_tufts' | 'knight_helm' | 'bun_glasses'` (`karate` reuses existing `'spiky'`).
- **New `prop` values introduced:** `'crowbar' | 'pan' | 'stick' | 'telescoping_arms' | 'pie' | 'shield' | 'handbag'`.

### Verification & Binary Push Route
- Rendered all 13 PNG sheets deterministically with Python Pillow (`uv run --with pillow python3`) using the exact `drawBox` / `drawGlove` / `drawLimbSegment` / `#120d1a` 1px outline logic from `games/iron-ring-94/index.html` upscaled 8× nearest-neighbor.
- Visually opened and inspected all 13 PNG files (`karate`, `sumo`, `wwf`, `knight`, `street`, `football`, `chef`, `luchador`, `hockey`, `robot`, `clown`, `grandma`, `arena-detail-sheet`) directly via image viewer; caught and fixed minor edge clearance on `sumo`, `robot`, `chef`, and `arena-detail-sheet` text width, then re-rendered and re-inspected.
- Verified dimensions (`1376×864` for 2-panel fighter sheets, `1728×864` for 3-panel `knight-design.png`, `1280×920` for `arena-detail-sheet.png`) and pushed byte-exact binaries directly via native `git commit` + `git push origin main` in ONE batched commit without touching `index.html` or any game code.

