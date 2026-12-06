# Pixel Isle Planner — touch wrapper

House wrapper for the Pillowfort **POCKET TOWN** build (Godot 4.5, isometric
town-builder toy). The game is mouse-first (click/drag to build, wheel zoom,
right-click pan/erase), so the wrapper's job is: gptouch overlay for the
keyboard-driven parts (camera pan + time/tool hotkeys) and **tap/drag
forwarding** that turns phone taps into the mouse clicks and drags the builder
expects — the Hoopblaze pattern, extended with mouse-move parking so the
game's hover cell settles on the tapped cell before the click lands.

## Files

- `gptouch.js` — house floating-stick + round-button overlay (verbatim).
- `audio-unlock.js` — house iOS audio unlock (verbatim from Hoopblaze wrapper).
- `gptouch-bridge.js` — written for this game (see mapping below).
- `index.html` — export shell + `touch-action:none` / user-select CSS +
  `audio-unlock.js` loaded before `index.js` + bridge module before `</body>`.

## Button mapping (gptouch → game)

| Button | Label shown | Sends | Game action |
|---|---|---|---|
| stick | — | Arrow keys (held) | camera pan (the game's `cam_*` actions) |
| A (primary) | TIME | Space | pause / resume the day-night clock |
| X | ROAD | Digit1 | road tool |
| Y | DEL | Digit2 | erase tool |
| B | FLIP | KeyR | flip building (bridge / asymmetric pieces) |

All key sends use a 70 ms minimum-pulse state machine, because Godot polls
held actions per frame and a same-frame keydown+keyup can be missed entirely.

## Tap / drag forwarding (the important part)

- **Tap** (touch that starts on the right half, or any quick tap): on
  `pointerdown` a synthetic `mousemove` is sent to the canvas so the game's
  `_hover_cell` settles on the tapped cell; on `pointerup` a synthetic
  `mousedown`/`mouseup`/`click` is dispatched at the same point. This selects
  palette cards, places the selected building, and presses HUD buttons.
- **Drag on the right half**: forwarded as a left-mouse drag — paints roads
  (road tool), drag-erases (erase tool), or click-places at drag start
  (building tool). Road painting verified on device-size screenshots.
- **Drag on the left half** belongs to the gptouch stick (camera pan).

## HUD geometry note (hard-won)

The HUD is laid out in game pixels on a 1280-wide viewport that *expands*
vertically on portrait phones (1280×2770 at 390×844 CSS), so on-screen the
top bar is far smaller than it looks in code: the DAY/NIGHT/PAUSE/1X/TOWN/
CLEAR/SFX buttons occupy CSS **y ≈ 6–21** at 390×844, with NIGHT centred at
CSS **(275, 14)**. Taps at y ≥ 22 land below the buttons and do nothing.
Rects were measured by running `debug_hud.gd` (kept in the task workspace)
against `scenes/hud.tscn` in headless Godot and scaling by 390/1280.

## Verification (headless, 390×844, real CDP touch, 0 page errors)

- Starter town renders; palette card tap selects (green highlight), map tap
  places the building (new house on the south-west shore).
- ROAD via wrapper X button + right-half drag paints a connected road
  segment on the southern grass.
- Stick drag pans the camera (frame diff + visible shift).
- NIGHT preset tap flips the grade: open-water mean RGB (51, 135, 178) →
  (10, 34, 81); night shot shows lit windows, streetlight pools and the
  lighthouse islet glowing — the game's real PointLight2D rig at full
  night factor.

## Rebuild

1. Copy `export_presets.cfg` (hoopblaze-derived, Web preset, threads off)
   into the project, export from inside the project dir:
   `godot --headless --export-release "Web" ../build-web/index.html`
2. Copy the four wrapper files into `build-web/` and apply the `index.html`
   edits listed above.
