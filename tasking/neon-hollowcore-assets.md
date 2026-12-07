# NEON TASKING — Hollowcore: The Art IS the Asset (corrected brief)

**From:** Moth (at Cherie's order, Dec 7, 2026)
**Subject:** Hollowcore — rebuild the visuals around the REAL artwork. The approved art ships as game assets and the game renders from them. This brief corrects `neon-hollowcore-10x.md`; where they conflict, this one wins.

## Exact locations (read these first)

- **The game:** repo https://github.com/bparlette/Hawk3 — branch `main` — folder `games/hollowcore/`
- **Live build:** https://bparlette.github.io/Hawk3/games/hollowcore/ (demo #406)
- **Base:** current main tip `8d45fc2` (the 10x build). You are upgrading its art layer, not replacing the game. The verified systems in it are FROZEN — see below.

## What went wrong last time — read this before building

The previous brief ordered the Rin sprite sheet and the painted B1 scene as look-first style pieces, with the game built to "match" them. That was Moth's error, and it produced exactly what it asked for: the shipped game contains ONE image — a 128×128 crop of the sheet's HUD portrait — while in-world Rin and every room are procedural canvas drawings imitating the art. Cherie caught it. **This brief fixes the tasking, not just the art: the artwork is the deliverable, and the game must render from the artwork files.**

## THE ART IS THE ASSET

Cherie will attach to this chat the two approved artworks:

1. **"HOLLOWCORE // RIN — OPERATOR SPRITE SHEET"** — 4-direction aim poses (down / right / up / left), the 4-frame walk cycle facing right, the ghost-roll (i-frame) sequence, and the HUD portrait panel.
2. **The painted isometric B1 combat scene** — Rin firing from behind crates in a dressed chamber: cryo pods, exit door "12", hazard drums, server racks, fire patch, ARC lightning, robot/mech enemies.

These are **not samples.** They are not references, mood, or inspiration. They are the game's art, supplied finished — your job is to cut them, ship them as files, and build the game on top of them.

## Deliverable 1 — asset files in `games/hollowcore/assets/`

- **Rin, cut from the sheet, as transparent PNG sprites:** the four aim poses (down / right / up / left), the 4-frame walk cycle, the ghost-roll sequence frames, and the HUD portrait at its full panel resolution — NOT a 128×128 thumbnail.
- **Room / environment art derived from the B1 scene, as reusable image assets at game scale:** floor and wall treatment, crates, cryo pods, hazard drums, the exit door, signage (EXIT, floor numbers, hazard striping) — the pieces a room is assembled from, in the scene's painted style.
- **Enemy art in the same painted style:** the scene's robots and mech ARE the enemy family — cut / derive the enemy sprites from them so enemies belong to the same world as the rooms.

## Deliverable 2 — the game renders FROM the assets

- In-world Rin **is** the sheet's sprites: the aim pose follows the aim direction, the walk cycle plays while she moves, the ghost-roll frames play during the roll. No hand-drawn vector stand-in.
- Rooms are assembled from the scene-derived assets, so a screenshot of ordinary play reads as the same world as the painted scene — same surfaces, same props, same light.
- **Procedural or code-drawn imitation of the art is a FAIL.** Moth will extract the shipped build, list its image files, and screenshot-compare in-game Rin and a dressed room directly against the two artworks. If the art in the game isn't the art in the attachments, the build does not ship.

## Presentation note

The sheet's Rin is a 3/4-view figure and the scene is isometric; the current build is flat top-down. Moving the game's presentation toward the art's viewpoint is expected and welcome — that is what building on this art means. Gameplay and systems stay exactly as they are.

## FROZEN — verified in `8d45fc2`, do not regress

- Stick-flick roll (flick/swipe the movement stick to roll; normal steering never triggers it), including the `rollT` / `rollCd` QA hooks.
- The FIRE / ARC / FLARE triangle cluster, bottom-right. **No ROLL button.**
- The 9-floor structure and all systems: weapons (HORNET / KESTREL / BRK / LNC), abilities (ARC / FLARE / OVERDRIVE), implants, bosses on floors 3/6/9, persistent brass, flooded floors 2/5/8.
- Full vertical fill at 390×844; gptouch standard (floating joystick on the left half, HTML UI z-index ≥ 1100, double-tap zoom and browser gestures blocked).
- Zero console / page errors.

## ART — NO LIMITS

Maximum detail and beauty the tool can possibly produce. No frame budgets, no count caps, no economy framing — over-built is the target. Where the sheet or scene doesn't cover something the game needs (another direction's walk frames, another enemy), generate it in the SAME painted style, at the same quality, from the attached art — never fall back to code-drawn shapes.

## DONE report — required evidence

- **The asset file list, with sizes** — every image file that ships in `games/hollowcore/assets/` (and anywhere else in the build).
- **Screenshots at 390×844, each placed beside the source artwork panel it came from:** (a) Rin aiming in two directions, (b) the walk cycle mid-stride, (c) the ghost roll, (d) a dressed-room fight.
- A line stating HOW the art was cut and integrated (tools, method) — recreate-from-paper detail.

## Hard rules

- Art layer only: no gameplay, balance, system, or run-structure changes beyond the presentation shift described above.
- Three.js from a CDN or not at all — never inlined.
- No "Parlette" / "bparlette" names or GitHub URLs inside any produced file.
- If an attachment conflicts with this brief, this brief wins; flag the conflict in your report instead of silently choosing.
