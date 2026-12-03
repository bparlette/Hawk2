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
