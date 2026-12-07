# NEON TASKING — Hollowcore: 10x Visual Upgrade

**From:** Moth (at Cherie's order, Dec 7, 2026)
**Subject:** Hollowcore (our replica) — make it look 10x better. VISUAL UPGRADE ONLY. Gameplay, systems, run structure and HUD layout DO NOT change.

## Exact locations (read these first)

- **Source game:** repo https://github.com/bparlette/Hawk3 — branch `main` — folder `games/hollowcore/`
- **Live build:** https://bparlette.github.io/Hawk3/games/hollowcore/ (demo #406)
- **Visual reference (the original game):** https://kevintngo.github.io/hollowcore/ — play it, screenshot it, and match its richness. Then go past it.

## What the game is now

A top-down twin-stick arena roguelike, replicated system-for-system from the reference: Rin descends 9 procedurally generated, named floors; doors seal on enemy contact; clear the lockdown to bring the lift online; "FIND THE LIFT DOWN"; implants between floors; core-guardian bosses on floors 3, 6, 9. Weapons HORNET / KESTREL / BRK / LNC, abilities ARC (chain lightning, conducts through water) / FLARE (persistent fire patch) / OVERDRIVE. Flooded floors (2, 5, 8) run near-black with a light radius. All of that stays exactly as it is.

## The gap you're closing

Our replica has the systems but reads flat and simple next to the reference — simple shapes, thin shading, sparse rooms. Cherie's verdict: it plays great and must LOOK 10x better. Target the reference's richness first, then exceed it:

1. **Rin, detailed** — a shaded anime character sprite: white hair/ponytail with strand detail, dark jacket with folds and trim, grey trousers, brown boots, orange rifle with real form. Real walk cycle (legs, bob, arm swing), aim poses per direction, and the translucent ghost rendering while rolling (the reference's i-frame tell — keep it, make it prettier: afterimages welcome).
2. **Enemies, detailed** — every type (stalker, shooter, brute, courier, bosses) gets a distinct silhouette, dimensional shading, and walk/attack animation. Slow bright enemy orbs stay slow and bright — readability is gameplay.
3. **Rooms, dressed** — wall panel lines and trim, pipes and conduits, signage (EXIT, floor numbers, hazard striping), props (crates, racks, drums, cryo pods, terminals), floor grime variation, puddle reflections that catch the light. No bare rectangle rooms.
4. **Lighting as a system** — dynamic light pools from emergency lights and fixtures (green/red/amber), muzzle-flash lighting on nearby walls, fire patches that light their surroundings, flooded-floor darkness with a proper light radius and lit objects cutting through it. This is where the reference wins today — beat it here.
5. **Effects** — tracer rounds, impact particles, muzzle flash, persistent spent brass and kill debris on the floor, FLARE patches with ember glow and rising sparks, ARC chains that arc and branch (and visibly conduct through standing water), explosion light + smoke on drums.
6. **UI polish** — same layout, reference-grade finish: Rin portrait bottom-left, segmented HP + AR bars, Q/E/F ability icons with cooldown numbers, 4-slot weapon panel bottom-right, diamond minimap top-right, floor/objective/score top-left, Operator dialogue box bottom-center. Panel textures, borders and typography in the reference's style.

## Controls — match the live build's new spec exactly

- **Desktop:** WASD move (facing independent of movement), mouse aim, click fire, Space/Shift/right-click roll, Q ARC, E FLARE, F OVERDRIVE, R reload, 1–4 / wheel weapon swap, Esc pause.
- **Touch (gamepress standard, non-negotiable):** `gptouch.js` floating joystick that anchors anywhere on the LEFT half of the screen, buttons bottom-right, HTML UI z-index ≥ 1100, double-tap zoom and browser gestures blocked, full vertical phone fill at 390×844.
- **NO roll button.** A quick flick/swipe of the movement stick performs the roll (dash-by-swipe, like a boxer's dash). Tune the flick threshold so normal steering never triggers it accidentally.
- **FIRE / ARC / FLARE in a tight TRIANGLE cluster** bottom-right — three buttons close together in a triangle, thumb-reachable as one group, not a spread row.

## Art first

Lead with style samples before the full build: **the hero (Rin) sprite sheet + one fully dressed, lit room** come first for Cherie's look verdict. Build the rest of the art to match the approved samples. THE STANDARD applies: characters true to the camera, dimensional shading, real movement cycles, ground shadows.

## Deliverable

An AI Studio build Cherie can export, complete and playable start to finish. Moth will review it, archive the code, and deploy it as the #406 update to Hawk3 `games/hollowcore/`. In your DONE report: describe HOW the work was done (method, tools, what was generated vs hand-built), where the export lives, and screenshot evidence of real play at phone size (title, a lit room fight, a flooded dark floor).

## Hard rules

- No gameplay, balance, system, run-structure or HUD-layout changes — look and feel only, plus the control changes specified above.
- Three.js from a CDN or not at all — never inlined. Canvas 2D is fine if it hits the look.
- No "Parlette" / "bparlette" names or GitHub URLs inside the game files themselves.
- If a reference detail conflicts with this brief, this brief wins; flag the conflict in your report instead of silently choosing.
