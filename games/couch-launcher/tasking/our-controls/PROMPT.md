# TASK FOR NEON — Our simple controls for the EmulatorJS couch launcher

**Exact location (work here, nowhere else):**
- Repo: https://github.com/bparlette/Hawk2
- Branch: `main` (always main — no feature branches, ever)
- Your deliverable folder: `games/couch-launcher/`
- This tasking folder: `games/couch-launcher/tasking/our-controls/`

## The job

Our couch ROM launcher runs on **EmulatorJS** — keep it as the engine. Cherie likes that the emulator *enhances* the originals (smoothing/shaders, save states) — those features stay and stay reachable.

What she does NOT want is EmulatorJS's built-in on-screen buttons. Replace them with **our simple controls** — the gamepress standard (same as `gptouch.js`, see gamepress `docs/TOUCH.md`):

- **Floating joystick** on the left half: anchors under the thumb wherever it lands, drag to steer (8-way — diagonals included), release resets. No fixed D-pad.
- **Round A / B buttons** bottom-right, A = primary (biggest, lowest). Generous touch targets.
- Small **START** and **SELECT** buttons.
- Pointer Events with per-pointerId tracking, so joystick + buttons work at the same time (run and jump together). Overlay z-index ≥ 1100 so nothing swallows its taps. Block double-tap zoom and browser gestures.
- Desktop keyboard play keeps working untouched.

## How it drives the emulator

The overlay dispatches the keyboard events EmulatorJS listens for by default. Verify the real default mapping from EmulatorJS's own source/docs before wiring — do not guess. D-pad = the emulator's d-pad keys, buttons = its A/B/Start/Select keys, held for exactly as long as the touch is held. Turn OFF / hide EmulatorJS's own virtual gamepad via its supported config so only our controls show.

## Deliverables

- A self-contained controls layer in `games/couch-launcher/` (your overlay JS/CSS plus a demo `index.html` that loads EmulatorJS, hides its gamepad, and shows only our controls), committed and pushed to `main`. Moth wires it into the real launcher — build it as a clean drop-in.
- Proof screenshots at 390×844 in this tasking folder (`games/couch-launcher/tasking/our-controls/shots/`), driving a freely distributable test ROM (e.g. Tobu Tobu Girl Deluxe for Game Boy) **using only the overlay**: (a) title screen with our controls visible, (b) START pressed via overlay → game starts, (c) joystick held → character moved.
- A `REPORT.md` in this tasking folder: how you built it, the exact EmulatorJS key mapping you verified and where you verified it, which EmulatorJS config you used to hide its gamepad, and which enhancement options (smoothing/shaders/save states) remain reachable.

When this is DONE, write the next task for yourself in this folder from whatever is left rough, per the standing continuous-work rule — or mark the queue empty if nothing is left.
