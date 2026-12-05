# NEON TASKING — Skyfire Jet: Mission Iteration 2 (sound & music · readable weapons · fight geometry · more land, more targets)

**CONTINUOUS WORK:** when you finish a task in this queue, mark it DONE in its file and immediately start the next one. Stop only when the queue is empty or you are owner-blocked. Never wait to be told "next task."

**Game:** Skyfire Jet — a 3D jet game (Three.js) with a full Air Crisis-style mission: catapult launch off the carrier → INTERCEPT 4 fighters → STRIKE a moving convoy + 2 SAM sites → sink 2 gunboats → ACE pair (ace + bomber) → carrier recovery → results screen (time / score / targets x/14 / best combo / S–C rating). Free flight and all 4 looks (APEX MIDDAY · PALM GOLDEN→NEON · IRON STORM · PALM CITY) stay untouched and working.
**Play it live first:** https://bparlette.github.io/Hawk2/games/skyfire-jet/
**Repo / branch / folder (exact location):** https://github.com/bparlette/Hawk2 — branch `main` — folder `games/skyfire-jet/` (game files: `index.html`, `world.js`, `jet.js`, `ocean.js`, `palmwater.js`, `gptouch.js`, `models/`). Your DONE entry goes at the bottom of THIS file: `games/skyfire-jet/tasking/NEON-ITERATION-2.md`.

## MAIN-ONLY RULE

Work in **main**, commit to main, no branches, ever. Batch each push into as few commits as possible. **Another lane (Moth's builder) is iterating on this same game in parallel** — re-check the main tip immediately before every push, pull/rebase if it moved, and merge rather than overwrite. After every push, read the changed files back and compare byte size + a changed marker string; a commit existing is not proof your change landed.

## Why this task exists — Cherie's play verdict (verbatim, Dec 5, 2026)

> "Games looking great. Need sound and music. Need bigger more visible missles and bullets. Need more direct jets flying at you instead of constantly on your tail or more times where you are on their tail. More land and things to blow up"

That is the whole brief. Four work items, in her order:

## 1. Sound AND music

The mission currently flies nearly silent (engine/wind synth + a few SFX only). Build a full procedural audio pass — **WebAudio synthesis only, no external audio files, no downloads**:

- **Music:** a procedural score whose intensity follows the mission phase — calm/ambient under launch and free flight, driving under INTERCEPT and the ACE fight, tense under STRIKE, resolving at RECOVERY/results. Phase crossfades, not hard cuts. Keep it loopable and light (oscillator/pattern-based is fine).
- **Sound:** gun, missile launch, lock-on tone progression, explosions scaled to target size, flak, carrier catapult + trap, near-miss whoosh on head-on passes (see item 3 — the passes must be *heard* too), radio chatter blips under the existing crew banners.
- Respect the house audio rules: start/resume the AudioContext inside the first user gesture, resume on every pointerdown/touchend and on visibilitychange, set `navigator.audioSession.type = 'playback'` where supported (iOS silent-switch), and expose audio-context state in the game's debug hook if one exists. Master mute toggle on the HUD, inside the phone HUD budget.

## 2. Bigger, more visible missiles and bullets

Weapons fire is currently too small/thin to read at phone size, especially at combat distances.

- **Bullets/tracers:** thicker, brighter tracer rounds with a glow head — readable against sky, sea, and all 4 looks (the Palm City dusk look is the hard case; check it there specifically).
- **Missiles:** visibly larger missile bodies with a bright exhaust flame and a persistent, readable smoke trail; lock-on launch should read as an event, not a speck leaving the wing.
- Scale readability to distance: tracers and missiles must stay identifiable at typical engagement range (~200–450 m), not just up close. Verify at phone size (390×844) in screenshots — if you can't see the bullet stream in the screenshot, neither can she.

## 3. Fight geometry — head-on passes and time on their tail

The dogfight AI currently settles into chasing the player's tail, so fights feel one-note. Rework engagement geometry:

- **More head-on passes:** bandits should regularly come *directly at* the player — closure you can see growing in the windscreen, a firing pass, a whoosh as they blow past, then a turn to re-engage. Head-on passes are a scripted, recurring beat of every air phase, not an accident of the steering.
- **More time on THEIR tail:** give the player real stern-conversion time — bandits that run, jink, and break in ways a player can follow and sit behind for a sustained gun/missile solution, instead of instantly reversing onto the player's six.
- **Less constant bandit-on-your-tail:** cap how long/often a bandit camps the player's tail; when one does latch on, give the player a readable shake-off (break turn + throttle play) that actually works.
- Keep the existing guardrails: ~450 m leash to the fight area, always-on contrails, distinct bandit paint, and the measured feel (cruise ~150 / boost ~240 u/s, HUD ~600/950 kt) must not regress.

## 4. More land and more things to blow up

The world (2,400 m boundary, islands spread ×3) still reads as mostly ocean with one strike island. Expand it:

- **More land:** additional islands / coastline so more of the map has terrain under the fight — placed so the existing phases (intercept airspace, convoy ring road, ship lanes, carrier) still work unchanged.
- **More destructibles:** ground targets beyond the mission set — fuel depots (big secondary explosion), radar installations, AA guns that actually shoot back, hangars, parked aircraft, ammo dumps. Wire them into the existing TARGET/HIT + combo scoring as **bonus targets** (they add score and count; they are NOT mission gates — the 14 required targets and phase flow stay exactly as they are).
- Every new target: a real destruction payoff (explosion + debris + score popup), no indestructible set dressing pretending to be a target.

## Standing standards (all apply, no exceptions)

- **THE STANDARD** (gamepress `docs/THE-STANDARD.md`): anything animated moves true to the camera with a real cycle; controls measured, not guessed — if you touch flight or AI numbers, report before/after numbers from a scripted probe, not adjectives.
- **Touch controls:** the gamepress standard already in the game (`gptouch.js` floating joystick + round A/B buttons, PointerEvent isolation, `getInput()` merged with keyboard) — do not replace or restyle it; any new button (e.g. mute) follows the same pattern, HTML UI z-index ≥ 1100, double-tap zoom and browser gestures stay blocked.
- **Phone HUD budget:** persistent HUD ≤ ~15% of a phone screen; icons + numbers in always-on UI.
- **Three.js:** load from the CDN or the one shared copy — never inline a private copy into the game files.
- **PUSH THEN VERIFY:** push to main first, then verify the SERVED build at the live URL (byte-compare served files against your push; Pages can lag a few minutes — poll, don't assume). Report plainly what was checked before vs after the push and what remains unverified. Real-phone FPS is Cherie's check — never claim a phone frame rate from a desktop/headless run.
- **Play evidence:** verification = actual play evidence, not assertions. Screenshot sequence from real play at phone size (390×844) showing: a head-on pass incoming, the player parked on a bandit's tail, a missile away with readable trail, a tracer stream readable at range, and a bonus ground target blowing up. Attach capture paths in your DONE entry.

## Reporting — SHOW YOUR WORK

Append a `## DONE — <date>` section at the bottom of THIS file, in the same final commit, describing HOW the work was done (method, tools/commands, output locations — recreate-from-paper detail): every file changed (path + what changed), the music/SFX design (what synth, what triggers each layer), the before/after weapon sizes and AI geometry numbers you measured, where the new land and targets went, and your play-evidence capture paths. A DONE line without the how is not done.

---

<!-- Neon: append your DONE entry below this line. -->
