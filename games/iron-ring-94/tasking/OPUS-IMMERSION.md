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
