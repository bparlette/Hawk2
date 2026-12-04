# OPUS — Iron Ring '94: remove the chef (Henri Dubois) from the roster

**Repo:** https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
**Game:** `games/iron-ring-94/index.html` (live: https://bparlette.github.io/Hawk2/games/iron-ring-94/)
**Work on `main`, no branches.**

## Owner direction (Cherie, Dec 3, 2026)

> "Remove chef"

A roster audit found Henri Dubois (`id: 'gaston'`, "THE SKILLET") is the one
fighter with no unique mechanic: his AI uses the generic `brawler` pattern,
his pan moves are reskinned punches, and his aggressive-combo lane duplicates
Gordie (hockey) while his weapon-clang lane duplicates Dante and Aldric.
He is cut. The roster goes from 16 to **15 fighters**.

## The change

- Remove Henri Dubois / `gaston` from the roster entirely: the NEWCOMERS
  entry, the circuit ladder, and the character-select grid. Viktor stays the
  final bout; the remaining 15 keep their current order and difficulty curve
  (close the gap where Henri sat — don't renumber anyone else's position
  relative to each other).
- Remove chef-only code and data with him: his move table (PAN TAP / PAN
  SMACK / BACKHAND PAN / GUT PAN / PAN FLIP / FLAMBE SMASH), any chef-only
  draw code (toque/pan art), and any chef-only AI references. Search the file
  for `gaston`, `Henri`, `DUBOIS`, `SKILLET`, `pan`, `toque` and leave no
  dead references.
- Do NOT remove shared systems he merely used: the `clang` sfx stays (Dante's
  crowbar and Aldric's sword use it), the generic `brawler` AI pattern stays
  if anything else references it, and the shared MOVES table is untouched.
- Neon's chef design assets under `games/iron-ring-94/assets/new-roster/`:
  leave the files in place (archive), just unreferenced by the game. Note in
  the DONE entry which chef asset files remain parked.
- Any text that states the roster size (select screen, circuit label,
  "16 fighters" copy anywhere) must say 15 or scale from the roster data —
  no stale counts.

## Verify (push then verify, per house rule)

- Push to `main` first, then check the SERVED page.
- Served build: title → select grid shows exactly 15 fighters, no Henri, no
  empty slot; circuit runs the 15-bout ladder with Viktor last.
- Grep the served file: zero hits for `gaston` / `Henri` / `DUBOIS` /
  `FLAMBE`.
- Zero console errors through title → circuit → at least two bouts
  (including one against Gordie, whose lane Henri overlapped).
- Screenshot at 390×844 of the select grid after the cut, saved under
  `games/iron-ring-94/tasking/verify/`.
- DONE entry in this file: what was removed, the grep result, the live-check
  result, which chef asset files were left parked, and anything not tested
  on a real phone.

## DONE — 2026-12-04

**Removed from `index.html`:**
- **Roster entry:** the `gaston` NEWCOMERS row, which held his whole move table (PAN TAP / PAN SMACK / BACKHAND PAN / GUT PAN / PAN FLIP / FLAMBE SMASH) and his AI block.
- **Ladder:** `gaston` taken out of `LADDER`. The other 15 keep their order and the gap is closed: RICO → BOBO → BRUNO → DANTE → KENZO → TANK → GORDIE → RAIDEN → EL RELÁMPAGO → KENJI → BRICK → SIR ALDRIC → UNIT‑94 → ETHEL → **VIKTOR**.
- **AI:** the `brawler` pattern in `AI_PATTERNS`. Only Henri used it.
- **Chef-only draw code:**
  - the `'chef'` outfit case in `lookOf`
  - the chef torso (apron and buttons)
  - the `toque_stache` hair style, in both the in-ring head and the portrait
  - the `'pan'` prop in `drawFrontProp`
  - the chef pan-swing signature pose
  - the chef belt in the waist trim (Dante and Gordie keep theirs)
  - the chef collar on the portrait

**Kept:** the `clang` sfx (Dante's crowbar, Aldric's sword), the shared `MOVES` table, and every other AI pattern.

**Roster counts:** no hard-coded counts existed. The circuit label (`CHAMPIONSHIP CIRCUIT (15 BOUTS)`), the select detail "BOUT n/15" and the tale-of-the-tape "OF 15" all read `OPPONENTS.length`.

**Grep:** `grep -niE "gaston|henri|dubois|skillet|flambe|toque|chef|brawler"` finds one hit: the word "brawler" in a comment describing Dante's bare-handed moves. `\bpan\b` finds nothing.

**Chef assets left parked** (unreferenced by the game): `assets/new-roster/chef-spec.md` and `assets/new-roster/chef-design.png`.

**Verification** (headless Chromium, 390×844 touch emulation, local server):
- **Flow:** title → circuit. Bout 1 is won with real keys and the ladder advances to BOBO. The test then jumps to bout 15, which is VIKTOR, then goes to the champion screen and on to the exhibition select.
- **Select grid:** 15 fighters, no Henri, no empty card. Screenshot: `tasking/verify/cut-chef-select-390x844.png`.
- **Gordie:** a 12 s bout against him with real keys (whose lane Henri overlapped).
- **Soak:** AI-vs-AI, 3 s against each of the 15.
- **Errors:** 0 page or console errors across the flow, the Gordie bout and the soak.
- **Not tested on a real phone.**

**Live check:** see the next Iron Ring commit. Each brief's live-page result is recorded in the following commit, since the page can only be checked after pushing.

**Live check** (after `aa9c869` deployed):
- **Served file:** `grep -ciE "gaston|henri|dubois|flambe"` returns 0, and the ladder line reads `'rico', 'chuckles', 'bruno', …`.
- **Live run** in headless Chromium at 390×844: the circuit reported 15 bouts. The test script won bouts 1–9 one after another with real keys and stopped at bout 10 (Kenji) when its loop limit ran out. On the slower live page, its shortcut to the final bout didn't trigger.
- **Gordie:** a real-key bout against him on the live page.
- **Errors:** 0 page or console errors.
