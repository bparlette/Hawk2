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
