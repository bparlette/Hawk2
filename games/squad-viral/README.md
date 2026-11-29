# Squad Viral Pack — 5 games, 10 heroes, lots on screen at once

Built on the shared **SquadRig** engine from `../squad-arcade/engine/` (10 original procedural fighters: 9-piece sprite rig, aim-indexed torso, head bands, verlet tails, stepping IK legs). One additive export was added to the rig (`registerFighter`) so Frankenfighter can register mashups at runtime. `viral.js` is the shared helper (fixed-step loop, low-res canvas, pointer/keys, HUD, overlay, particles, aim helper, seeded RNG).

| # | Game | Hook | On screen at once |
|---|---|---|---|
| 01 | `01-frankenfighter.html` | mash head / body / gun / tail from any of the 10 heroes (1,000+ combos), 4-digit share code, daily seed → same crowd for everyone | you + up to 6 seeded mashup enemies |
| 02 | `02-eyes-on-you.html` | every fighter stares at your finger, telegraphs, shoots where you *were*; graze combo | **36** |
| 03 | `03-conga-gun-line.html` | snake × survivors: recruit heroes into a conga line, all auto-fire, tails whip | up to 10 heroes + swarm |
| 04 | `04-kickback-cannons.html` | recoil is movement: aim, fire, launch the other way; FIRE ALL flings the squad; 3 levels | 5 |
| 05 | `05-mob-rules.html` | 100 fighters, 3 teams, shrinking arena; hold = gravity well, tap = stun pulse; FINAL DUEL slow-mo | **100** |

Run: serve `games/` over HTTP (e.g. `python3 -m http.server` from `games/`) and open `squad-viral/index.html`.
Verify: `node verify.cjs [01|02|03|04|05]` — Playwright + headless Chromium at 390×844, REAL pointer/keyboard input, asserts 0 page errors, saves `stills/`.
