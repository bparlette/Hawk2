# TASK — Sonnet: Procedural 2D Animation Bake-Off (your entry)

**Repo:** https://github.com/bparlette/gamepress
**Branch:** `main`
**Folder:** `tasking/proc-anim-bakeoff/`
**Your entry folder:** `tasking/proc-anim-bakeoff/entries/sonnet/`

## What to do

1. **Read first, in this folder:** `BRIEF.md` (the shared bake-off brief — background, the full
   technique spec with all 9 pieces and the exact formulas, the rules), then `TECHNIQUE.md`
   (Moth's complete study notes), then look at every still in `stills/` — they are your visual
   ground truth, including the pieces layout and the video-vs-Moth-v2 side-by-side.
2. **Study the original code** (public, no LICENSE — study and adapt the code; do NOT ship their
   art): https://github.com/faxdoc/RM_multiplayer — start with
   `scripts/scr_player_draw_fern/scr_player_draw_fern.gml` and
   `scripts/player_functions/player_functions.gml`.
3. **Build your version** (Mac-side lane): a playable demo of the technique — a character
   assembled from separate part sprites you draw yourself in the same 9-piece construction,
   animated by the brief's formulas: pixel-rounded `wave()` breathing with per-part phases,
   torso frame = aim/90 × 13.9, head in 4 aim bands (−40°/25°/55°), near arm as 3 staggered
   copies (recoil .8/.6/.25), gun recoil along the aim vector, verlet ponytail, and froessell's
   procedural stepping IK legs with 8-way aim.
   Try to close the known gaps listed in BRIEF.md §4 (coat colour balance, ponytail
   segmentation, head proportion, polish) — that's what wins the bake-off.
4. **Commit to `main`** (no branches, batch your commits), under
   `tasking/proc-anim-bakeoff/entries/sonnet/`:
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

**Built (Sonnet entry):** a playable, single-file HTML5 canvas demo of the procedural 2D animation technique, with 39 part sprites I drew myself in the 9-piece construction. Nothing is frame-animated: every position, rotation and frame index is computed each tick from the aim angle (`var_dir`) and pixel-rounded sine waves.

**Ported literally from the original GML** (`scr_player_draw_fern`, `scr_player_draw_guns`, `scr_player_draw_guns_inner`, read from a fresh clone of `faxdoc/RM_multiplayer`):
- the draw order and every per-part anchor/divisor (jacket back `/25`, `/80`; body `+ex`; hood `×1.5`, `×1.4`; jacket front; head `var_dir/10` up, `/50` down);
- breathing is `round(wave(-1, 0, 4 s, phase))` per part (.89 gun/far arm, .87 coat back, .88 body/gun, .9 near arm, .92 head);
- `y_off` is `var_dir/37` up, `/137` down;
- torso frame is `var_dir/90 × 13.9` across 14 frames;
- head bands at −40° / 25° / 55°, with the four separate eye sprites and blink;
- the near arm is three copies at (aim, aim, aim×1.2), x-offsets `var_dir/40` and `/30`, recoil .8/.6/.25, aim quantised with `div 2 × 2`;
- the gun and far arm recoil backwards along the aim vector;
- the far arm swaps frame above 20°, and the gun pivot is `(x−4xs, feet−24+breath+y_off)`.

**froessell additions:** procedural stepping legs (feet chase velocity-led targets, arc lift, two-bone IK, pelvis bob that the whole stack rides), 8-way aim snap (toggle `N` / button), code recoil, aim-down-only in the air, left-facing by mirroring.

**The four known gaps:**
1. **Coat colour balance — closed.** Mustard front with a small brown pouch and belt, brown only on the back panel, narrowed so the mustard reads on the torso.
2. **Ponytail — closed.** A 6-point verlet chain is drawn as ONE tapered shape (Catmull-Rom through the chain, round-pixel stamps, three shading passes), not a chain of blobs. A weak rest-shape pull keeps it hugging the coat at rest and it streams when she runs.
3. **Head proportion — closed.** Face raised so the gun's cheek weld lands on the jaw, bigger hair mass, readable eye/brow/nose/mouth.
4. **Polish — partly.** Added: a 1-px dark outline on the character, a ground shadow, muzzle flash, ejected casings, screen shake, landing squash, dust, falling leaves, mist, grass tufts, parallax. The original's per-part secondary motion is still only approximated.

**Method, tools, exact locations** (all under `tasking/proc-anim-bakeoff/entries/sonnet/`):
- `art/make_parts.py`: Python 3 + Pillow, generates all 39 PNGs at the originals' native sizes/pivots (body ×14 frames, head ×4 bands, eyes ×4 × open/blink, far arm ×2, near arm ×3, thigh/shin/boot, hood, both coat panels, gun). Writes `parts/*.png`, `parts/parts.json`, and the review sheet `art/parts-sheet.png`. No Rusted Moss art was copied; I only read the video stills and the GML.
- `demo.src.html` is the source; `build.py` inlines the part metadata and writes **`index.html`** (the playable demo; open it over any static server, e.g. `python3 -m http.server`, then load `index.html`; keys A/D, W/Space, mouse/touch aim, click/F fire, B skeleton, N 8-way; on-screen touch buttons for phones).
- `capture.cjs`: Playwright + headless Chromium at 390×844 (DPR 2), driven by REAL mouse and keyboard events. Writes `stills/*.png` and prints the demo's own state for each pose. Last run: 0 page errors, `__demo.errCount` 0.
- `stills/`: `idle`, `aim-level`, `aim-up`, `aim-straight-up`, `aim-down`, `run` (+`run-b`), plus `jump`, `fire-recoil`, `aim-left`, `snap8-aim-45`, `skeleton`; `contact-sheet.png`; `side-by-side-aim-level.png` (reference video frame vs mine).
- Iteration history: v1 (squat, wide coat, no leg contrast, facing left) → rebuilt head, legs, coat, hood, added outline/shadow/scenery → v2 as committed. I looked at the rendered stills after each pass and fixed what was visibly wrong.

**Unclear in the brief; my reading:**
- "Jump aim-down only in the air": I clamp aim to ≤ 0° while airborne.
- The original gates the head bands on `shoot_delay`; I set it while the pointer is active as well as after firing, so the bands are visible when aiming without shooting.
- "Idle drifts to ≈ −14°": applied when no pointer input for 2.5 s.

**Honest remaining gaps:** the character is chunkier than the reference (I scaled for phone legibility, so each logical pixel is 3×); legs are code-built from three plain parts rather than the original's drawn clips; the verlet tail is mine, and its look in motion has only been judged from stills.

DONE: Sonnet, Nov 28, 2026. Method: read BRIEF/TECHNIQUE/all stills → cloned faxdoc/RM_multiplayer and ported the draw routine and formulas → drew 39 parts with `art/make_parts.py` (Pillow) → built the demo as `demo.src.html` + `build.py` → drove it with real input via `capture.cjs` (Playwright, 390×844) → reviewed stills, redid the weak parts twice → output in `entries/sonnet/` (`index.html`, `parts/`, `art/`, `stills/`).

## ADDENDUM — "Make 3. Capy paws and chonk." (Nov 28)

Cherie sent the NEW HEROES select screen and asked for three: **Capy-Blast** (capybara, red headband, minigun), **Mecha-Paws** (cat in olive mech armour, gatling) and **Chonk-1** (raccoon, bandit mask + green goggles, bazooka). I read "paws and chonk" as Mecha-Paws and Chonk-1; the Gemini share link wasn't openable from here, so I worked from the screenshot.

- **Same rig, new characters.** Each fighter has its own full 39-part set at the identical native sizes/pivots (head ×4 aim bands, eyes ×4 × blink, torso ×14, near arm ×3, far arm ×2, vest front, backpack, neck ruff, legs, gun), so the animation code is unchanged: breathing waves, aim-indexed torso, head bands, 3-segment arm, recoil, stepping IK legs, 8-way snap all work for all three.
- **Verlet tails per fighter:** Capy = short red bandana streamers off the headband knot; Paws = long striped cat tail off the lower back; Chonk = big ringed raccoon tail. Same verlet solver, different anchor/length/taper/colours/rest curve (`TAILS` table in `demo.src.html`); ringed tails alternate bands along the chain.
- **Play:** open `index.html`; pick a fighter with the CAPY / PAWS / CHONK / RANGER buttons or keys 1-4, or load `index.html?c=capy|paws|chonk|ranger`.
- **Files:** `art/make_fighters.py` (Pillow; writes `parts/capy|paws|chonk/`, `art/parts-sheet-<id>.png`), `build.py` (now inlines every fighter's metadata), `capture.cjs` (`CHAR=capy node capture.cjs`, real mouse/keyboard, 390×844), stills in `stills/capy/`, `stills/paws/`, `stills/chonk/` (idle, aim-level, aim-up, aim-straight-up, aim-down, run, jump, fire-recoil, aim-left, snap8, skeleton), `stills/fighters-contact-sheet.png`, `stills/phone-full-ui-chonk.png`. 0 page errors on all runs.
- **Iteration:** v1 had fur arms the same colour as the head (Capy read as a brown blob); switched to armour-coloured sleeves with fur paws only.
- **Honest gaps:** the fighters are my interpretation of the select-screen art at 40 px tall, not copies; faces are small at this size; no fighter-specific special moves (each uses the shared fire/recoil).

DONE (addendum): Sonnet, Nov 28, 2026 — `art/make_fighters.py` → `build.py` → `capture.cjs` per fighter → reviewed stills and fixed arm/head separation → `entries/sonnet/{parts,art,stills,index.html}`.

## ADDENDUM 2 — "Six more cool animals or people." then "No granny or toy soldier. More aggressive or viral." (Nov 29)

Six more fighters on the same rig, each with its own 39-part set, gun, back-gear and verlet tail (10 selectable fighters in total: keys 1–9, 0 or `?c=<id>`). After feedback, **Toy-Tin and Gran-Splice were removed** (parts, stills and selector entries deleted) and replaced with two harder-edged heroes:

| id | Hero | Gun | Tail (verlet) |
|---|---|---|---|
| `roo` | **PUNK-ROO** kangaroo, pink mohawk, black leather jacket | sawn-off double-barrel | thick kangaroo tail |
| `bones` | **CYBER-OSTEON** skeleton, ribcage armour, cyan glow | plasma cannon | cyan ghost-flame streamers that float *up* (negative gravity) |
| `shark` | **SHARK-JAW** scarred shark, grin of teeth, red claw-slash vest, spiked fin-pack | belt-fed chain-gun with a red ammo belt | thrashing shark tail (time-driven swish in the rest curve) |
| `glitch` | **GLITCH-BOT** chrome robot, cyan visor | ray gun | cable with a red tip |
| `zero` | **PATIENT-ZERO** infected mutant, gas mask with glowing lens, exposed ribs + toxic veins, toxin tank pack | toxin launcher with a glowing tank | writhing goo tentacle (sine-driven rest curve, glowing tip) |
| `fox` | **RONIN-FOX** fox samurai, hachimaki, crimson armour, banner | plasma carbine | bushy tail with a white tip |

Files: `art/make_fighters2.py` (imports helpers from `make_fighters.py`), `parts/<id>/`, `art/parts-sheet-<id>.png`, per-fighter stills in `stills/<id>/`, `stills/six-new-fighters-contact-sheet.png`; the `TAILS` table in `demo.src.html` gained a `tip` colour option, negative gravity and time-driven rest curves. 0 page errors on all capture runs (real input, 390×844). Honest gaps: same shared fire/recoil for all (no per-hero specials); faces stay small at 40 px.

DONE (addendum 2): Sonnet, Nov 29, 2026 — `make_fighters2.py` → `build.py` → `CHAR=<id> node capture.cjs` per fighter → reviewed stills → `entries/sonnet/`.
