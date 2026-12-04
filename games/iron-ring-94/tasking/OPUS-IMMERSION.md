# OPUS — Iron Ring '94: immersion pass (owner picks 1, 5, 7, 8)

**Repo:** bparlette/Hawk2 · `main` · `games/iron-ring-94/index.html`
**Source:** Opus's 10-idea list (Dec 4, 2026). Owner reply: **"1 5 7 8"**,
then, after #1 was built: **"Do them / Remove blocking gloves on screen"** —
#1 is CUT (see below); 5, 7, 8 stand.
**House rule:** push to main → verify the SERVED page at 390×844 →
screenshots in `tasking/verify/` → DONE entry below → 0 console errors →
say what wasn't tested on a real phone.

Art rule still stands: Opus doesn't do character art. The POV gloves and
thrown items below are built as functional code drawings in the existing
pixel style, with their own draw functions so Neon can re-skin them.

## 1. Your guard on screen — CUT by the owner ("Remove blocking gloves on screen")

Built, then removed in the same session before shipping. What stays: a
muffled leather thud under the block click when the PLAYER blocks or
parries (sound only, no on-screen gloves).

<details><summary>Original spec (not shipped)</summary>

- While the player guards, his own gloves rise into the bottom of the
  screen. They're big, in his glove colours, with cuffs and forearms
  running off the bottom edge. The opponent stays visible in the gap
  between them.
- Up in about 0.12 s, down in about 0.15 s. They follow the guard, not a toggle.
- A blocked shot jolts the gloves (back toward the camera, a small
  shake) and plays a muffled leather thud under the normal block sound.
- They never cover the HUD, and they sit between the gptouch stick and
  the A/B buttons on the phone.

</details>

## 5. A crowd that follows the fight (feel like the crowd)
- **Hurt wave:** when someone is hurt (dizzy, wobbling, or HP under 25%),
  the ringside rows stand in a wave that rolls across the seats, rather
  than all at once.
- **Things thrown in:** on a knockdown, a few hats/towels/cups arc up out
  of the foreground rows toward the ring and fall back out of frame.
- **Boo the stall:** if neither man throws a punch for about 5 s during
  live action, the rows turn to thumbs-down and a boo swells on the crowd
  bus. It stops the moment someone lands.

## 7. Overhead ring light, moving shadows, sweat in the light
- A soft cone of light from the lighting rig above the ring onto the
  canvas, brightest at centre.
- The fighters' mat shadows come from that overhead light, so they stretch
  and lean away from ring centre as a man moves out toward the ropes.
- Warm top light: each fighter gets a warm wash from above.
- **Sweat spray:** clean hard hits throw a fine spray of sweat that
  catches the light (bright additive specks), besides the existing particles.

## 8. Broadcast TV mode (optional 1994 TV look)
- A **TV** toggle in the toolbar (also key `B`), off by default and remembered.
- When on: scanlines (the CRT overlay forced on), a corner score bug
  (network badge, the two names, round and clock), and a "LIVE" dot.
- **Instant replay:** after a knockdown or the finishing punch, the last
  2.5 s plays back in slow motion with an "INSTANT REPLAY" banner and
  VHS wobble (line jitter, tracking band, slight colour split). Tap or
  any key skips it. Fight timing isn't affected: the replay plays while
  the game would be showing the count / KO banner anyway.

## DONE — 2026-12-04

Shipped in commit `6c649e3` (merge of the immersion commit). Verified on the SERVED page at 390×844, with **0 console errors** on every probe.

### 1. POV guard gloves: CUT
- Built, then removed on the owner's order. Nothing is drawn on screen when the player guards (`verify/imm-guard-no-gloves.png`).
- **Kept:** a muffled leather thud (low sine knock plus dark noise) under the block click when the player blocks or parries. It's sound only.

### 5. A crowd that follows the fight
- **Hurt wave.** Trigger: someone is dizzy, wobbling, or under 25% HP.
  - The ringside rows stand out of their seats in a wave that rolls across the screen about every 1.25 s.
  - Measured wave level: 0.92 (`imm-crowd-hurt-wave.png`).
- **Thrown in on a knockdown.** Each knockdown throws 3–5 hats, towels or cups.
  - They come up out of the foreground rows toward the ring, shrinking as they go, then fall out of frame.
  - Measured: 5 in the air at 0.35 s, 0 after 3.8 s (`imm-crowd-throws.png`).
  - Drawn in `drawThrows()`, so Neon can re-skin them.
- **Booing a stall.**
  - Any swing resets a stall clock. After 5 s with no swing, the boo builds over 1.5 s.
  - Fans raise thumbs-down arms, keener fans first.
  - A synthesized low "ooo" boo swells on the crowd bus.
  - Measured: after 8.2 s of stall the boo was at 0.96. Within 0.8 s of a jab it was back to 0.04 (`imm-crowd-boo-stall.png`).

### 7. Overhead ring light, shadows and sweat
- **Shafts and pool.** Three soft shafts come down from the rig, and a warm pool of light lies on the canvas, brightest at centre. Both are additive and drawn under the fighters (`imm-light-before-after-centre.png`).
- **Shadows.** Each fighter's mat shadow now comes from the light over ring centre: it shifts, stretches and fades as he moves out toward the ropes (`imm-light-before-after-ropes.png`).
- **Warm top light.** A soft-light wash falls on each fighter's head and shoulders. The replay uses it too.
- **Sweat mist.** Hard clean hits throw 24 additive specks (36 for a super) that twinkle in the light, on top of the existing sweat drops (`imm-sweat-mist.png`).

### 8. 1994 TV mode
- **Toggle.** A **TV** button in the toolbar, or the `B` key.
  - It's off by default and is remembered across reloads (checked).
  - The label is just "TV" and lights up when on: the longer "TV: OFF" label wrapped the phone toolbar onto two lines.
  - Turning it on forces the CRT scanlines on.
- **Score bug** (`imm-tv-scorebug.png`): an IR TV badge, a blinking LIVE dot, both surnames, knockdowns scored, round and clock.
- **Instant replay.** Every fight frame goes into a 150-frame snapshot buffer. A knockdown cuts the last 2 s into a clip, which plays at half speed with an INSTANT REPLAY banner and VHS effects (colour ghost, torn lines, a rolling tracking band).
  - **Opponent knocked down:** the replay plays while the count runs, and cuts the moment he starts to rise (`imm-tv-replay.png`). Measured: the clip had 121 frames and ran 2.02 s.
  - **KO or TKO:** the finish replays while the result banner holds, and the result screen waits for it (`imm-tv-replay-tko.png`). Measured: phaseTimer held at 2.40 through the replay.
  - **Player knocked down:** no replay while he's mashing to get up.
  - **Skipping:** any key or a tap skips it (checked).

### Regression and tests
- The 15-opponent soak passed with 0 errors twice: once with TV off and once with TV on (recording every frame).
- The full-circuit flow passed with 0 errors.

### Not tested on a real phone
- How the boo synth and block thud sound through a real phone speaker.
- Frame rate on a mid-range phone, with the light gradients every frame and the replay's frame copies.
- Tapping to skip the replay on a real touchscreen (tested with a synthetic key press only).
- Whether the light shafts read on a bright screen outdoors.

### Owner follow-up: "Circle shadow is not what I want. I want realistic shadow same shape as boxer" (2026-12-04, commit `9d51456`)

- **Disc shadows removed.** Each boxer, and the referee, now casts his own silhouette: the same pose in the same frame.
- **How it's made:**
  - The figure is drawn offscreen and filled flat dark, darkest at the feet and fading toward the head.
  - It's laid on the mat by flipping it at the foot line, squashing it to about 0.3, and shearing it away from the light over ring centre.
  - A lying man casts a lying shape. A man in the air casts it below him with a gap.
- **Cost:** about 0.13 → 0.55 ms per fighter drawn (headless desktop CPU). Frame time held at 16.7 ms.
- **Live check (served page):** 0 console errors on the lighting, fall and TV probes.
- **Evidence:** `verify/imm-shadow-silhouette-centre.png`, `-ropes.png`, `-down.png`.
- **Not tested on a real phone:** frame rate on a mid-range phone, since the shadows add about 3 offscreen draws per frame.
