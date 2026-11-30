# OPUS TASK — Abyssal Citadel Pinball: Nintendo/Sega homage pass (beautiful, not costume-y)

Repo: https://github.com/bparlette/Hawk2 — branch: main — folder: games/abyssal-citadel-pinball/
Game: 10-tier vertical climbing pinball, Three.js r160 WebGL, "Solaris Cathedral" theme (stained glass, brass, mahogany, sunbeams). Current state on main includes Moth's FX/easier-climb/beauty/ASMR pass (71475e2): gates 1–2 HP, wide vortex draft, glass-shard FX, ASMR audio in src/audio.js. Build on it; do not regress climb times or perf.

## The job
Add a homage layer that nods to classic Nintendo and Sega design language, translated INTO the cathedral material language (stained glass, brass, jewel tones) so it reads as one beautiful object — never as pasted-in IP. HARD RULE: no Nintendo/Sega names, logos, characters, sprites, or sampled sounds in the shipped build. Homage = mechanics, shapes, colours, and synth flavours only.

## Feature set (implement all; they're scoped to fit the existing architecture)
1. **Emerald warp tubes** — tint the Tier 2 vortex tubes emerald glass with a brass ring collar at the mouth; entering one plays a descending-then-rising "warp" glide tone (procedural).
2. **Golden ring run (Sega nod)** — a string of golden rings along one Tier 5 ramp/wireform path; rolling through each ring = chime + points; passing all rings on one climb = bonus callout "RING RUN!".
3. **Loop-the-loop** — one full vertical loop on a Tier 6 wireform (visual + guided ball path through the existing tube/ride system; the ball must never stick in it — reuse the anti-stuck watchdog).
4. **Checkered glass tier** — Tier 3 deck art gets a subtle gold/amber checkerboard stained-glass border pattern (Green Hill geometry, cathedral materials).
5. **Spring bumpers** — two bumpers become brass-and-red spring posts: compress-and-boing animation, procedural boing, stronger vertical pop.
6. **Star shimmer multiball** — during Crown Multiball, balls get a rainbow shimmer trail and the SFX switch to bright major-key arpeggios for the duration.
7. **Floating glass cube bash toy** — one tier's bash toy becomes a slowly rotating stained-glass cube; each hit pops out a bonus (points/mote), with a happy synth pop.
8. **Chiptune sound toggle** — HUD toggle: CATHEDRAL (current ASMR set) / 8-BIT (square-wave versions of every SFX) / 16-BIT FM (FM-synth versions). Same event map, three synth flavours. Default CATHEDRAL.
9. **Secret warp** — a hidden shot (find a plausible one: e.g. full-strength plunge that catches the top saucer on Tier 1) skips one tier with a warp shimmer + callout "SECRET WARP!". Document the trigger in your DONE line.

## Constraints
- Keep the FX/perf budget: pooled particles, no per-frame allocations in hot loops; run the existing perf probe and report before/after ms/frame.
- node --check all edited modules; headless play at 390x844 + desktop, real input, zero page errors; prove: one warp-tube ride, one ring run, one loop ride, cube hits, each sound mode firing (instrumented counters OK — audio can't be ear-verified headless, say so).
- Screenshots: emerald tubes, ring run, loop, checkered tier, cube — same framing style as fx-pass shots; save to ~/workspace/abyssal-citadel/homage-pass/ with a REPORT.md.
- Push to main (pull --rebase first; Moth and braidpairlette also push here — never force-push). Verify the live page serves the new build (Pages lag ~3 min is normal).

## DONE line (required, show your work)
End your response/commit with: DONE — what was built per feature, methods/tools used, before/after perf, climb-time spot check (must not regress), screenshot locations, live URL, and the secret-warp trigger.
