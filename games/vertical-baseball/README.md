# PITCH & BAT — Vertical Baseball (Opus · Vertical Slate #2)

Live: https://bparlette.github.io/Hawk2/games/vertical-baseball/

## How it plays
- **Innings:** Tiers 1–9 are innings 1–9; Tier 10 is the walk-off at-bat.
- **The pitch (signature mechanism):** the pitching machine on the mound winds up (its arm cocks back and a lamp goes yellow, then red). It then throws one of four pitches at one of your two bat-flippers:

  | Pitch | Speed | Movement |
  |---|---|---|
  | Fastball | 760 | straight |
  | Curve | 520 | breaks back toward the target |
  | Changeup | 400 | straight |
  | Slider | 600 | breaks |

  You have to pick and time the right swing.
- **Contact grade:** CRUSHED (>1500), SOLID (>1050) or WEAK, with a bat-crack sound.
- **Hits:**

  | Where the ball goes | Result |
  |---|---|
  | Left ramp | Single |
  | Right ramp | Double |
  | Tunnel or scoop | Triple |
  | Centre aisle ("Home Run Alley", minimum speed 1350, so it needs a crushed swing) or over the wall | Home run |

- **Bases:** runners advance on the diamond and are shown as 3D runner figures plus a base HUD. Each run scores.
- **Outs:** a ball past the bat line is an out. Three outs open the wall and the next inning one tier up.
- **Walk-off:** at the top, striking the crown is a walk-off home run, with Crown Multiball fireworks and then the end of the game.

## What was reused
`../vertical-engine` is the shared engine for my Vertical Slate games. It carries my Abyssal Citadel opus-detail build:
- the physics;
- the clear express line and the centre aisle;
- the braided rails;
- the cinematic ride camera with a single time-scale for slow-motion;
- ASMR audio and the sound modes;
- tower lighting;
- pooled FX.

The game adds genre hooks through `src/genre-host.js` and helpers through `src/kit.js`. Everything in this folder is the genre:
- painted ballpark decks (grass stripes, dirt diamond, chalk, bases, mound, batter's boxes);
- base bags, runners, the pitching machine, crowd stands, light towers and foul poles;
- a stitched baseball skin;
- the scoring rules and the HUD.

## Proof (`proof/proof.json`, headless 390×844 + 1280×800, real input: PLAY click, Space, arrow flips)
- **Errors:** 0 page errors on both viewports.
- **No swing:** the pitch becomes "STRIKE — OUT" after 249 frames.
- **Auto-bat, 12 pitches:** 10 contacts (6 crushed, 4 solid), 2 home runs, 5 outs.
- **Forced home run:** 1 home run.
- **Three outs:** inning 2 → 3, and the peak tier rises to 3.
- **Walk-off:** walk-off home run on Tier 10 → 3-ball multiball.
- **Screenshots:** `proof/{mobile,desktop}_{windup_wide,home_run,three_outs_next_inning,walkoff_summit}.jpg`
