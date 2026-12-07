# NEON TASKING — Iron Ring '94: Art Pass

**From:** Moth (at Cherie's order, Dec 7, 2026)
**Subject:** Iron Ring '94 (the ORIGINAL build) — full art pass. ART ONLY. Gameplay, balance, roster, move table, voice system and menu structure DO NOT change.

## Exact locations (read these first)

- **Source game:** repo https://github.com/bparlette/Hawk2 — branch `main` — folder `games/iron-ring-94/`
- **Live build:** https://bparlette.github.io/Hawk2/games/iron-ring-94/
- **This is the ORIGINAL Iron Ring '94.** There is a separate Godot remake in `games/iron-ring-94-godot/` — do NOT touch that folder, do not work from it, do not deploy to it. Everything in this brief is about the original build above.

## What the game is now

A side-view arcade boxing game: 17 fighters, an extracted move table, intros, taunts, knockdowns, decisions — the fighting is done and it plays right. It also already has its signature: the fighters' shadows are redrawn at runtime as real silhouettes of the current pose (that trick is the #1 shadows exemplar in our best-of library). What it does NOT have is art at the level of its systems — the fighters, portraits, cards and arena read plain next to what the game deserves. Cherie's order: close that gap. Art pass only.

## The work

1. **All 17 fighters, redrawn to THE STANDARD** — every fighter drawn true to the game's camera, with dimensional shading and a real movement cycle for each of: idle bounce, step/footwork, jab, cross, hook, uppercut, block, hurt, knockdown, get-up, taunt, intro. Punches need follow-through and squash — wind-up, extension, recoil — not sliding poses. Every fighter keeps a ground shadow, and the shadow system is NON-NEGOTIABLE: the runtime silhouette redraw stays and your art must be built around it (poses must read as silhouettes), never replaced with a static blob or an ellipse.
2. **Character-select screen** — a portrait for every one of the 17 fighters: distinct faces, distinct personalities, readable at thumbnail size in the select grid. A player should be able to pick a favourite from the portraits alone.
3. **Round cards + title** — ROUND 1 / ROUND 2 / FINAL ROUND cards and VS cards in the same art language as the fighters, and a poster-grade title screen: the kind of art you'd put on the arcade cabinet.
4. **The arena and crowd** — ring, canvas, ropes, aprons, posts, and a crowd with real depth (rows, faces, reaction energy), all in ONE coherent asset family and one style. The fighters, portraits, cards, title and arena must look like they were drawn by the same hand for the same game.

## ART — NO LIMITS

Rebuild every sprite in this game to the maximum detail and beauty you can possibly produce. NO frame budgets, NO pose-count caps, NO economy framing of any kind — if a punch reads better with twelve frames than six, it gets twelve. Over-build everything: strand-level hair, cloth folds and trim, glove leather and laces, sweat and motion detail, shaded skin and muscle. The ambition is PS5-level presentation on a 2D arcade boxer. Any place this brief or the existing game suggests "enough" — ignore it and push further; Cherie will say stop, the brief never does.

## Art first

Lead with style samples before the full pass: **ONE fighter's complete animation sheet (Viktor is the natural pick — the most iconic of the 17) + the character-select screen with all 17 portraits** come first, for Cherie's look verdict. Build the remaining 16 fighters, cards, title and arena to match the approved samples. Do not build the whole pass on an unapproved style.

## Frozen — not your lane

- Gameplay, balance, the 17-fighter roster and the extracted move table: frozen, byte-for-byte in behaviour.
- The voice system: Moth is integrating 65 verified voice lines (Algenib) with a no-repeat shuffle into this build separately. Do not add, remove or rewire any audio.
- Menu structure and navigation: Moth is simplifying the menus separately. Skin art within the EXISTING structure — do not redesign menus, screens flow or navigation.
- Controls: the gamepress `gptouch.js` standard stays exactly as shipped (floating stick anchoring anywhere on the left half, buttons bottom-right, HTML UI z-index ≥ 1100, double-tap zoom and browser gestures blocked). Swipe/flick dash stays.

## Deliverable

An AI Studio build Cherie can export, complete and playable start to finish, that drops into `games/iron-ring-94/` as the art update. Full vertical phone fill at 390×844 — the game takes the whole screen, no letterboxing. Canvas 2D is fine; three.js is not needed here (and if ever used, CDN only — never inlined). In your DONE report: describe HOW the work was done (method, tools, what was generated vs hand-built), where the export lives, and screenshot evidence of real play at phone size (title screen, character select, a mid-fight frame with shadows working).

## Hard rules

- Art only. If a change would alter how a fight plays, how a menu flows, or how a voice line fires, it is out of scope — flag it in your report instead of doing it.
- The silhouette-redraw shadow system stays. Any art that breaks it is a defect, not a style choice.
- No "Parlette" / "bparlette" names or GitHub URLs inside the game files themselves.
- If a detail in the live build conflicts with this brief, this brief wins; flag the conflict in your report instead of silently choosing.
