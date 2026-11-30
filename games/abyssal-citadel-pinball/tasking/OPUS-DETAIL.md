# OPUS TASK — detail & flow evolution

# THE BRIEF — Abyssal Citadel Pinball, next evolution (Cherie, Nov 29 2026)

Repo: https://github.com/bparlette/Hawk2 — branch: main.
Base build: games/abyssal-citadel-pinball/ as of the FX/beauty/ASMR pass (gates 1–2 HP, wide vortex draft, ASMR audio, instant score). Start from that baseline. You may borrow ideas/code from games/abyssal-citadel-pinball-opus-homage/ (entry 1) but your entry is a fresh build in games/abyssal-citadel-pinball-opus-detail/.

## Cherie's three directions (verbatim intent, non-negotiable)
1. **Less in the way.** Fewer bumpers/obstacles blocking the ball's direct route UP to the next level. Every tier gets one clean, readable express line upward; clutter moves to the sides as dressing and side-targets, never parked on the climb line.
2. **10× the detail.** Detail density an order of magnitude up — but detail lives in DRESSING, not obstacles: carved arches and tracery, candle clusters with flickering flames, dust motes drifting in the sunbeams, mosaic inlay on decks and ramps, engraved brass, gargoyles, rose-window tracery, per-tier colour stories. If a screenshot at phone size doesn't look richer than the current build at a glance, it isn't done.
3. **No simple rails.** Every wireform/ramp is ornate: braided/twisted dual rails, arch- and vine-shaped forms, glass channels on carved supports, rails passing through stained-glass hoops. A plain tube on sticks is a defect.

## Moth's recommendations (also in scope)
4. **The Nave Aisle** — one grand central express ramp per tier (the skill shot): a ceremonial staircase-ramp up the middle; hitting it clean is the fastest climb and the cinematic camera's favourite ride.
5. **Climbing plays a scale** — each tier ascent sounds the next note of a pipe-organ scale; gate breaks add the chord. (Extends the ASMR audio; keep all existing event sounds.)
6. **The tower lights up** — tiers you've reached this run stay lit (glass glows warmer/brighter); unlit tiers above are dimmer. Progress you can SEE from the wide shot.
7. **Signature mechanism per tier** — one per tier, in-theme: organ pipes that play when struck, a swinging bell you can ring, a rose-window spinner, candle rows that flare as the ball passes, etc. (At least 5 tiers with distinct signatures; reuse existing mechanisms where they already sing.)
8. **Summit climax** — Tier 10 gets a short timed final sequence (all seals, one ball, generous timer) ending in the Crown Multiball celebration.
9. **Cinematic camera** — implement tasking/CINEMATIC-CAMERA.md in full: wide default, slow-mo over-the-shoulder ride shots on transports, push-ins on gate breaks, HUD toggle, never zoom during live flipper play.

## Rules
- No Nintendo/Sega names/logos/characters/sounds in the build (the homage mechanics from OPUS-HOMAGE.md may carry over; the IP scrub stands).
- Climb must not regress: Tier 1 gate ≈1 hit, Tier 2 reachable in ~10 sim-s under the standard autoplay measure; report before/after.
- Perf: pooled particles, no hot-loop allocations; report frame cost before/after on the same probe basis you use for the baseline.
- Verify: node --check; headless real-input play at 390×844 + desktop, zero page errors; screenshots at matched framing vs the baseline (Tier 1 wide, one ride close-up, one upper tier) so the 10× detail claim is visible, not asserted.
- Push to main (pull --rebase first; other builders are active — never force-push, never edit another entry's folder). Verify live (Pages lag ~3 min).

## DONE line (required, show your work)
DONE — per-direction what was built (methods/tools), climb + perf numbers before/after, screenshot locations, live URL.

## Your entry
Build in: games/abyssal-citadel-pinball-opus-detail/ (copy the baseline build as your starting point; your earlier homage entry stays untouched in games/abyssal-citadel-pinball-opus-homage/). Live URL will be https://bparlette.github.io/Hawk2/games/abyssal-citadel-pinball-opus-detail/

## ADDENDUM (Nov 29, later) — READ THIS TOO
Homage must READ — follow tasking/HOMAGE-READ.md in this same folder; it overrides the IP-scrub wording anywhere it conflicts in this file.
