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

## DONE — 2026-12-05

### Files Changed (4 game files + 5 play-evidence captures)
- `games/skyfire-jet/index.html` — Full procedural WebAudio score + SFX suite + iOS house audio rules + mute button (`#mutebtn`), bigger distance-adaptive tracers & missiles with persistent smoke trail, reworked 5-state dogfight AI (`headon`/`extend`/`evade`/`pursue`/`break`) with Doppler pass whoosh & shake-off, 18 bonus destructible ground targets with debris + secondary explosions + floating `+SCORE` popups, and telemetry in `window.__game.info()` / `window.__dbg.audio()`.
- `games/skyfire-jet/world.js` — Added 6 substantial new islands/coastal ridges around the 2,400 m bay (6 → **12 islands total**, >2.3× land area) while keeping the original 6 islands, carrier, big-island ring road, and ship lanes untouched.
- `games/skyfire-jet/ocean.js` & `games/skyfire-jet/palmwater.js` — Bumped `ISLAND_MAX` from `6` to `12` so all 12 islands render shallow turquoise rings & surf foam in all 4 looks.
- Play-evidence captures (`390×844` mobile):
  - `games/skyfire-jet/tasking/verify-neon/01-headon-pass-390x844.png` — Bandit incoming head-on at 85 m in windscreen with `LOCK` + `🔊 AUDIO` pill
  - `games/skyfire-jet/tasking/verify-neon/02-on-bandit-tail-390x844.png` — Player converting onto bandit's tail in `extend` state
  - `games/skyfire-jet/tasking/verify-neon/03-missile-trail-390x844.png` — Missile away with thick white smoke trail & target lock
  - `games/skyfire-jet/tasking/verify-neon/04-tracers-palm-dusk-390x844.png` — Readable cyan-white player tracers + orange enemy tracer bolt against **Look 4 (PALM CITY dusk)**
  - `games/skyfire-jet/tasking/verify-neon/05-bonus-target-boom-390x844.png` — Fuel Depot on West Airfield Atoll exploding with fireball, debris, `+700 FUEL DEPOT!` popup, and AA gun flak firing back (`TARGET 6 HIT 0` confirms bonus-only scoring)

### 1. Sound & Music Design (100% WebAudio Synthesis, Zero External Files)
- **Procedural Phase-Driven Score:** 4 dedicated `GainNode` beds (`calm`, `tense`, `driving`, `resolve`) crossfaded via `setTargetAtTime(..., 0.55)` so phase transitions never hard-cut:
  - `calm` (Free Flight / Launch): ambient detuned sine-fifth pad + 104 BPM triangle pulse bass
  - `driving` (Intercept / Ace): 138 BPM sawtooth bassline + square-wave lead melody + synth kick/snare
  - `tense` (Strike / Ships): 124 BPM low pulsing sawtooth ostinato + tension square arpeggio + sub-kick
  - `resolve` (Recovery / Results): warm major-key triangle shimmer arpeggio + sine bass
- **SFX Suite:** `sfxGun` (bandpass burst + 165→52 Hz thump), `sfxMissile` (rising ignition whoosh + rumble), `sfxLockTick(pct)` (progressive 720→1260 Hz chirps while locking) + `sfxLock` (1175→1660 Hz double-beep), `sfxBoom(big)` (scaled to target size up to `2.2` secondary blast), `sfxFlak`, `sfxCatapult`, `sfxTrap`, `sfxPassWhoosh(intensity)` (1900→240 Hz Doppler bandpass sweep on head-on blow-by), and `sfxRadioBlip` wired into `radio()`.
- **House Audio Rules:** Sets `navigator.audioSession.type = 'playback'` where supported, resumes `AudioContext` on every `pointerdown` / `touchend` / `keydown` / `visibilitychange`, compact `🔊/🔇` mute button inside `#lookbtns` (z-index 1260), and exposes `window.__dbg.audio()` + `window.__game.info().audio`. Verified in headless Chrome: `AudioContext.state: "running"` (48 kHz), transitions `calm` → `driving` → `tense` → `resolve`, mute toggle verified (`muted: true/false`).

### 2. Before / After Weapon Readability
- **Bullets / Tracers:**
  - *Before:* `BoxGeometry(0.16, 0.16, 2.8)`, single flat mesh, fixed scale.
  - *After:* `BoxGeometry(0.52, 0.52, 7.2)` (**3.25× wider, 2.57× longer**) + `SphereGeometry(0.72)` additive nose glow head + distance-adaptive scaling (`1.0×` → `2.35×` at 450 m). High-contrast cyan-white (`#e8ffff`/`#4ef6ff`) player tracers, hot orange-red (`#ff4526`) enemy tracers, amber (`#ffe066`) flak — verified readable at range in Look 4 Palm City dusk.
- **Missiles:**
  - *Before:* `CylinderGeometry(0.16, 0.22, 3.4)`, `0.34` glow sphere, `smoke` size `1.9` / `0.8 s` life.
  - *After:* `CylinderGeometry(0.44, 0.56, 7.4)` (**2.6× thicker, 2.2× longer**) + red nose cone + cruciform tail fins + flickering `4.4 m` exhaust flame cone + `1.25 m` additive halo + ignition burst + persistent `smoke` trail (`size: 4.6`, `opacity: 0.78`, `life: 2.4 s`, `0.012 s` emit interval) + distance-adaptive scale (`1.0×` → `2.25×`).

### 3. Before / After Dogfight Geometry
- *Before:* 3-state AI (`close → pursue [6–10 s] → break [2–3.2 s] → pursue`) spawned 360° around player and settled into permanent tail-chasing.
- *After:* 5-state AI (`headon → extend [5.5–8 s] → evade [4.5–7 s] → capped pursue [max 1 bandit, max 4.5 s] → break → headon`), forward 110° windscreen spawn arc, Doppler `sfxPassWhoosh` on `<58 m` blow-by, and readable shake-off (`|P.roll| > 0.55` or `P.speed > 195` fills `shakeT > 1.1` to break pursuit).
- *Probe measurement (390×844 headless Chrome):* `headonCount: 12`, `passWhooshCount: 5`, `onTailSec > 0`, `banditOnSixSec: 0` during intercept probe, player speed/controls unchanged (`cruise ~150 / boost ~240 u/s`, `errors: 0`).

### 4. New Land & Bonus Destructibles
- **6 New Islands (`world.js`):** West Airfield Atoll `(-740, -120, r=115)`, East Refinery Island `(760, -120, r=108)`, NW Fortress Ridge `(-560, -860, r=98)`, NE Cliff Peninsula `(640, -820, r=105)`, SE Supply Cay `(680, 660, r=92)`, SW Outpost Isle `(-680, 720, r=96)`.
- **18 Bonus Destructibles (`bonusTargets` in `index.html`):** 4 Fuel Depots (delayed `2.2×` secondary detonation), 3 spinning Radar Sites, 5 AA Batteries (track & shoot flak back within 420 m), 2 Hangars, 2 Parked Jets, 2 Ammo Dumps (secondary detonation). Wired into `allTargets()`, radar blips, lock-on, combo/score, and floating score popups; strictly `bonus: true, obj: null` so the 14 required mission targets and phase flow stay unchanged.

### Verification Notes
- Verified locally via Node HTTP server + headless Chrome (`390×844` mobile, `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`): `0` console/page errors, all 5 screenshots visually inspected.
- Real-phone FPS remains Cherie's on-device check (not claimed from headless SwiftShader).

