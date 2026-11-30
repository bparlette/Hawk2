# TASK — Abyssal Citadel Pinball: cinematic camera (Cherie, Nov 29 2026)

Repo: https://github.com/bparlette/Hawk2 — branch: main — game folder: games/abyssal-citadel-pinball/ (and the bake-off entry folders beside it)

## Cherie's direction, in her words
"Cinematic. Full zoomed out, but as the good things happen I want zoomed in slow-mo, like a close-up over-the-shoulder of the ball view, to enjoy the beautiful view of the rail or whatever is transporting you."

## What to build
A cinematic camera director for the 3D renderer, layered over the existing follow camera:

1. **DEFAULT — the wide shot.** Full zoomed-out framing: the whole current tier (and a hint of the tiers above/below) in view, calm, readable. This is the resting state; gameplay readability always wins.
2. **THE RIDE SHOT (the money shot).** When the ball enters a transport — vortex tube, glass tube, wireform, ramp ride, loop, secret warp — the camera swings in close BEHIND/ABOVE the ball (over-its-shoulder), time slows (slow-mo ~0.35–0.5×), and the camera rides WITH the ball so the player savours the rail/tube and the cathedral scenery streaming past. On exit, a smooth ease back out to the wide shot as normal speed resumes.
3. **IMPACT PUSH-INS (brief, rarer).** Gate BREAK and Crown Multiball launch: a quick close push-in on the event (with the existing slow-mo beat), then release back to wide. Keep these short (~1 s) so they never fight the player during active flipper play.
4. **Rules of the house:**
   - NEVER zoom in during ordinary flipper play at the bottom of a tier — the player must always see the flippers and the drain. Rides and scripted transports only.
   - Transitions are eased (no cuts, no snaps): ~0.6–0.9 s in, ride, ~0.8 s out. Camera never clips through geometry; keep a min distance from walls/deck.
   - Slow-mo affects the world clock the same way the existing gate-break slow-mo does — one time-scale system, not two.
   - A HUD toggle: CINEMATIC CAM on/off (default ON). Off = today's camera behaviour, untouched.
   - Phone performance: the director only moves the existing camera (no extra render passes); verify no frame-cost regression with the perf probe.
5. **Proof:** headless captures (390×844 + desktop, real input): (a) wide shot during normal play, (b) mid-ride over-shoulder frame inside a tube/wireform ride, (c) gate-break push-in frame, (d) back-to-wide after the ride. Zero page errors. A short screen recording of one full ride (wide → in → ride → out) saved with the report if the harness can produce one; otherwise a 4-frame strip is acceptable — label which.

## Where it lands
The bake-off is live: entry 1 sits in games/abyssal-citadel-pinball-opus-homage/, entry 2 is building in the shared folder. This camera goes on the WINNING build once Cherie picks — OR, if you are entry 2 and your features are not yet locked, you may fold it in now and say so in your DONE line. Do not edit the other entry's folder.

## DONE line (required, show your work)
DONE — where the director lives (files/functions), the triggers and time-scales used, toggle behaviour, perf before/after, proof frames/recording locations, live URL.
