# NEON TASK — Scaggsville 3D: GARAGE TURNTABLE CHOOSER (start / selection screen)

**Exact location:** repo https://github.com/bparlette/Hawk2 · branch `main` · game folder `games/scaggsville-3d/` · this file lives at `games/scaggsville-3d/tasking/NEON-GARAGE-CHOOSER.md`. Work on main only, no branches, ever. Live game: https://bparlette.github.io/Hawk2/games/scaggsville-3d/

**Reassigned:** this was Opus's top task. Opus is stood down entirely (Cherie, Dec 4, 2026: "No more opus") — this task is yours now, whole.

## What to build

A GTA-garage-style **turntable chooser** that becomes Scaggsville 3D's start / selection screen (replacing the current pick flow):

- The selected car sits **center-stage on a turntable**, slowly rotating; browsing the fleet **swaps the center car** (with a real swap transition, not a hard cut).
- **Real customization, live on the turntable car:**
  - Respray (body colour)
  - Lower / raise (ride height)
  - Rim sizes
  - Window tint
  - Headlight colours
  - Chrome trim — including the wipers
- The chooser is where the player picks their crew member / car for the run: **PICK YOUR PLAYER, start at own house, RALLY THE CREW to Atholton High** — the existing opening mission. Confirming a selection hands off into the game exactly where the current start flow does.

## The fleet (shared — do not re-model)

Cars are shared data rows, never re-modeled per game: canonical kit `gamepress kit/gpvehicles.js`, published copy at `games/shared/gpvehicles.js` in this repo; shared people at `games/shared/people.js`. The chooser renders the fleet from those rows:

- Brad — two-tone '87 Camaro (Neon's loft Camaro, exactly as built — no changes to lamps, beams, or proportions)
- Kosack — red '96 Cavalier (Neon's)
- Jimmy — silver '96 Astro (Neon's fit) · Billy — teal-blue '94 Astro (Neon's fit)
- Rigg (Brian) — blue '87 Celica GT (Neon's)
- Lamar — '87 Mustang · Clayton — IROC-Z · Grant — Cadillac Brougham · Jason — white '89 Camry · Zack — green Mercury Tracer

Quality floor = Neon's Bunny Hop / Scaggsville cars. Customization applies as data-row overrides on the shared cars — the base fleet rows stay untouched.

## Standing rules

- **MAIN-ONLY:** commit to main, batch pushes, re-check the tip immediately before pushing (other lanes push constantly), read back byte size + markers after.
- **PUSH THEN VERIFY:** push the build first, then verify the SERVED page — and push often, even before testing (owner priority call, Nov 21: "push often even before testing").
- **Touch standard:** the chooser UI must work on a phone — HTML UI z-index ≥ 1100 over any touch overlay, no double-tap zoom / browser gestures, controls per gamepress `docs/TOUCH.md`.
- **Three.js:** load from CDN or the one shared repo copy — never inline a private copy.
- **THE STANDARD:** true-to-camera rendering, dimensional shading; any control you add gets measured, not guessed.
- Keep the 2D house interiors as they are — entering a crew house still opens the old working interior. The chooser replaces the start/selection flow only.

## Reporting

Append a DONE entry at the bottom of this file when finished (SHOW YOUR WORK: method, tools/commands, output locations, what was verified on the served page, what is NOT verified on a real phone). Response stills at phone size (390×844) in `games/scaggsville-3d/tasking/responses/`.
