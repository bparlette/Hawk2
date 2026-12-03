# OPUS TASK — Iron Ring '94: New Opponent Roster + Beauty & Detail Pass

## Location (read first, exactly this)

- **Repo:** https://github.com/bparlette/Hawk2
- **Branch:** `main` — work on main ONLY. No branches, ever.
- **Folder:** `games/iron-ring-94/`
- **Live page:** https://bparlette.github.io/Hawk2/games/iron-ring-94/
- **This file:** `games/iron-ring-94/tasking/OPUS-NEW-ROSTER.md` — append your DONE entry at the bottom of this file when finished (see "Reporting" below).

## What the game is

Iron Ring '94 is a 16-bit, 2.5D side-view boxing game in ONE file: `games/iron-ring-94/index.html` (~3,600 lines, canvas 2D, no build step, no three.js — do not add three.js; if it were ever used it must come from a CDN or the shared repo copy, never inlined). `games/iron-ring-94/gptouch.js` sits alongside it and is bridged in at the bottom of index.html — leave that bridge working exactly as shipped.

## How the fighter system actually works (verified in the code — build on this, don't reinvent it)

- **Roster = data rows.** `const OPPONENTS = [...]` (starts ~line 544) holds 4 boxers: Rico Salazar, Bruno Kovacs, Kenji Sato, Viktor Volkov. Each row has: `id, name, nick, weight, record, venue, arena` (key into `ARENAS`), display `stats {spd, pwr, chin}`, `height`, `build` (draw scale multipliers), palette fields `skin` [light, mid, shadow], `hair`, `hairStyle` (enum: `spiky | buzz | bald_stache | slick | flattop`), `headband` (hex or null), `trunks` [3 shades], `gloves` [3 shades], `boots` [2], plus `maxHp`, `speed`, and an `ai` block `{aggro, guardChance, zCircle, reaction, comboChance, superFreq, powerMult}`.
- **Fighters are drawn procedurally** by `drawFighter(f, camX)` (~line 2525) from those palette rows — there are NO sprite image files. Hair is drawn in `hairStyle` branches (~line 2729). A fighter is ~44 units tall × ~16 wide at scale 1.0 before `height`/`build` multipliers. New looks = new/extended draw branches keyed off the config row (e.g. a new `outfit` field), in the same code style.
- **Moves are one shared table.** `const MOVES = {...}` (~line 690) defines jab, cross, hook, body, uppercut, and `super` ("CYCLONE"), each with frame data: `startup, active, recovery, dmg, stamDmg, stamCost, spGain, rangeX, rangeZ, push, hitstun, hitstop, kind, height, lunge`, optional `guardBreak` / `isSuper`. Moves are NOT per-fighter today — differentiation is stats + AI params + palette only. Your job includes extending this minimally (see below).
- **Arenas** are data too: `const ARENAS = {...}` keyed `metro | harbor | tokyo | vegas`, each a palette block plus crowd personality (`crowdBias, crowdSwing, crowdKd`). Every opponent row points at one arena key.
- **Progression:** Championship Circuit runs `OPPONENTS` in array order (title screen currently hardcodes the label `CHAMPIONSHIP CIRCUIT (4 BOUTS)`); Exhibition mode lets the player pick any opponent. The fighter-select screen lays out one card per opponent — its layout and the mouse-hit math currently assume 4 cards (see the `cardW * 4` math in the select-screen click handler). Both need to scale to the new roster size.
- **Entities already support what the gimmicks need:** fighters have `y`/`vy` (airborne physics), a `dash` state, and there is a working clinch system (`game.clinch`, `clinchPressure`). Use these before inventing new state machines.
- **Controls (do not change the feel):** keyboard per `BIND`; touch via the gptouch bridge (stick = 2.5D movement, A = jab, B tap = cross/hook, B hold = guard/parry, A+B = uppercut / CYCLONE when Super bar is full). Buttons are declared `[{b},{a}]` at zIndex 1200; the page already has the global `touch-action: none` no-zoom rule and a locked viewport. Keep all of it.

## The task — TWELVE new opponents (owner's picks, verbatim intent — the roster is fixed, do not substitute)

Add these opponents. Each one must be a **real, distinct fighter — not a palette reskin**: unique moveset built from the gimmick, unique AI behaviour pattern, stats as a data row in `OPPONENTS` in the exact existing field format.

1. **Karate fighter** — kicks and chops are the identity: longer reach than any boxer (rangeX beyond jab/cross), fast snapping attacks, lower per-hit damage, keeps distance and punishes approaches. AI: high `zCircle`, low aggro, counter-fighter pattern.
2. **Sumo wrestler** — mass is the weapon: huge `build`/`maxHp`, slow, palm strikes with heavy `push`, ring-pressure AI that walks the player toward the ropes/corners and keeps them there, a stomp or shove super. Hard to push back — reduce knockback taken. AI: very low zCircle, relentless forward pressure.
3. **WWF wrestler with top-rope moves** — grapples/clinch-heavy plus the signature: he climbs the corner ropes and launches a flying attack (use the existing `y`/`vy` airborne fields + a climb state at the corner posts; telegraphed, dodgeable, big payoff/big whiff recovery). This is the one genuinely new state — implement it cleanly and only for him.
4. **Street fighter with a weapon** — weapon swings (long range, high damage, slow recovery) WITH disarm risk: clean heavy hits / parries can knock the weapon to the canvas; he then fights barehanded (standard table, weaker) until he picks it back up. Weapon on the canvas is a visible, drawable state.
5. **Football player** — shoulder-charge tackles and blitz rushes: dash-based offence (build on the existing `dash` state), charges from range, devastating on hit, badly exposed on whiff. AI: patient at range, then explosive blitz chains.
6. **Chef with a frying pan** — close-range brawler: short, fast pan swings, small range, scrappy combos, comedic but genuinely dangerous up close. Toque and whites via a new outfit draw branch.
7. **Luchador** — springboard dives off the ropes are the identity: bounces off the ropes into flying attacks (reuse the `y`/`vy` airborne fields; rope-spring is a launch, not the WWF corner climb — his air game is fast and frequent, the WWF fighter's is rare and huge). Fastest feet in the roster, low HP, chains dives and quick strikes. AI: constant motion, high `zCircle`, dives when the player whiffs.
8. **Hockey enforcer** — drops the gloves: bare-knuckle brawling after a glove-drop intro beat, stick-check shoves with big `push`, and he SLIDES — on skates his movement has glide/inertia instead of planted steps (low friction in his movement integration, quick first step, long stopping distance). AI: goon pattern — shove to create space, then rush in swinging.
9. **Robot** — telescoping arms that OUT-RANGE EVERYONE (rangeX well beyond the karate fighter), mechanical timing, and a wind-up haymaker: long visible wind-up (audible/visual tell), devastating if it lands, huge recovery if it misses. AI: metronome pressure at max range, haymaker on a readable cadence the player can learn and punish.
10. **Clown** — giant novelty gloves (oversized glove draw, deceptive range, springy hit reactions), a squirting-flower STUN (short range, brief dizzy state — reuse the existing `dizzy` state), and a pie to the face as his super (blind/wipe animation on the victim, crowd goes wild — big crowd-momentum swing in his favour on hit). AI: erratic, taunting, unpredictable rhythm.
11. **Knight** — frontal shield block: attacks from the front are blocked by the shield (implement as a facing check in hit resolution — even guard-break moves fail frontally while his shield is up); the player MUST get behind him — circle on the z-plane past his guard side or catch him mid-turn/mid-swing. Slow turns are his weakness: cap his facing-flip speed so flanking is a real, learnable strategy. AI: advances behind the shield, shield-bash at close range, sword swings leave his back exposed during recovery.
12. **Grandma** — handbag swings (surprising range on the arc, fast hands — "shockingly fast" is the brief: high `speed` and quick startup on her lights) and she plays dirty: low blows (reuse the `body`/low-height move path), a purse-throw distraction, no respect for the clinch rules. Small `build`, low HP, but her AI is the craftiest of the newcomers — feints, retreats, punishes greed.

**The roster is FIXED at these 12 newcomers** (16 fighters total with the existing 4). Do not add, drop, or substitute opponents. Neon is designing this exact same roster in parallel from the matching prompt in this folder — the two of you are building one roster, not two.

### How to build the movesets

- Add an optional per-opponent `moves` field on the roster row: a map overriding entries of the shared `MOVES` table (frame data, damage, ranges) and/or adding signature entries (e.g. `signature`, `super`). `createFighter` / the attack code should resolve a fighter's move data as `Object.assign({}, MOVES, cfg.moves || {})` or an equivalent minimal mechanism — the shared table stays the base for everyone, the player included. The player keeps the pure shared table.
- Give each new opponent a **signature super** replacing CYCLONE for them (name it in the row; announce text uses it).
- Extend `drawFighter` with outfit/prop branches keyed off new config fields (suggested: `outfit: 'boxer' | 'gi' | 'mawashi' | 'singlet' | 'street' | 'gridiron' | 'chef' | 'lucha' | 'hockey' | 'robot' | 'clown' | 'knight' | 'grandma'`, plus `prop` for weapon/pan/stick/shield/handbag where needed, and new `hairStyle` values like `topknot` / `mohawk` if a design needs one). Follow the existing branch style; dimensional shading from the row's 3-shade palettes, always. The robot is the one full-body departure (metal palette rows instead of skin) — keep him on the same rig, proportions, and shading language.
- New arenas are allowed (same `ARENAS` format, including crowd personality fields) where a newcomer deserves a home venue; reusing an existing arena is fine too. Every row's `arena` key must resolve.
- **Ladder:** slot all new opponents into the circuit by escalating difficulty. Viktor Volkov stays the FINAL title bout. Update the circuit label to the real bout count (derive it from `OPPONENTS.length`, don't hardcode) and make the fighter-select screen handle the full roster cleanly (grid or paged layout — your call, but every fighter selectable in Exhibition and the click/tap hit math must match the drawn layout).
- **Art coordination:** Neon is producing design sheets + spec files for this exact roster in `games/iron-ring-94/assets/new-roster/` (palettes in the spec map 1:1 onto the config fields above) plus arena/crowd/background detail sheets for the beauty pass below. Check that folder first and implement from those specs where they exist. If a spec isn't there yet, design it yourself in the same format and say so in your DONE entry — do not stall waiting.

## Beauty & detail pass (owner addition — same job, same commit)

Alongside the roster, give the game a beauty and detail pass in its own 16-bit style. Beauty serves playability — fighters must pop MORE clearly against the background, never less — and phone performance is a hard constraint (this runs at 60fps on a phone; no per-frame allocations in hot draw paths, no giant offscreen canvases).

- **Ring detail:** rope sag and turnbuckles, corner posts with pads, canvas texture with a centre emblem, apron trim and skirt lettering — richer than the current flat shapes, still palette-driven per arena.
- **Crowd life:** more depth rows, varied silhouettes and colours, and reaction animation wired into the EXISTING crowd momentum system (they already lean/pop on knockdowns — give them visible bounce, arms, and flashbulbs that follow `crowdBias`/momentum instead of static noise).
- **Background depth & atmosphere:** layered backdrop per arena (banners, lighting rigs, haze/glow in the arena's accent colours), parallax or depth shading where cheap, so the ring feels like a place.
- **Fighter lighting/shading polish:** rim light from the spotlight side, consistent light direction across body/gloves/trunks, sweat-sheen highlight on heavy exertion if it stays cheap — all inside `drawFighter`'s existing 3-shade palette approach.
- Everything stays procedural canvas in the current art language — no external image assets in the game file, no new dependencies.

## THE STANDARD (house quality bar — non-negotiable)

- This is a **side-view game, so characters are true side-view**: profile fighters with dimensional shading and real movement cycles — limbs animate, attacks have anticipation and follow-through, squash on impact, ground shadow always (the existing ellipse shadow stays and scales with `build`).
- **Controls measured, not guessed:** do not regress the existing measured control feel (capped turn/movement response, deadzone, eased acceleration). If you touch any movement code for a gimmick (sumo push resistance, football charge), measure before/after with a scripted-input probe and put the numbers in your DONE entry.
- Touch stays the gamepress gptouch standard exactly as bridged: floating stick on the left half, round A/B bottom-right declared `[{b},{a}]`, PointerEvent isolation, double-tap zoom and browser gestures blocked, any in-game HTML UI at z-index ≥ 1100.

## Keep intact

Same controls, same round/knockdown/10-count structure, same clinch and crowd-momentum systems, same player character. The proven core loop does not change — new opponents slot into the existing circuit and exhibition modes.

## Verify, then push

1. Serve the game locally and **actually play it**: a real-input screenshot sequence against EACH new opponent (idle stance, signature move mid-animation, hit reaction) plus the WWF top-rope moment and the street fighter's dropped-weapon state.
2. **Beauty before/after:** screenshots of real play at phone size **390×844**, before your pass and after, same arena — include both in your report.
3. Zero page errors in the console through title → circuit → exhibition → champion flow, with the full roster.
4. Push to `main` in **ONE batched commit** (game code + this file's DONE entry together). Then verify the live page at https://bparlette.github.io/Hawk2/games/iron-ring-94/ serves the new build (allow a few minutes for Pages; a stale 404 in the first minutes is lag, not failure — re-check).

## Reporting — SHOW YOUR WORK

Append a `## DONE — <date>` section at the bottom of THIS file, in the same commit, describing: how the work was done (method, tools/commands), every new opponent's moveset/AI summary (all 12), which of Neon's specs you implemented from vs designed yourself, what the beauty pass changed, the verification performed (screenshots taken, where they are saved, probe numbers if movement code changed), and the live-page check result. A DONE line without the how is not done.

---

<!-- Opus: append your DONE entry below this line. -->
