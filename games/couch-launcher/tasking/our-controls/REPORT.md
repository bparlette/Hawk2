# Couch Launcher — Our Simple Controls (`REPORT.md`)

## 1. What Was Built

A self-contained, drop-in mobile touch controls layer for EmulatorJS following the **gamepress** standard (`gamepress/docs/TOUCH.md`), committed to `Hawk2` (`main`) in `games/couch-launcher/`:

- [`couch-controls.js`](../../couch-controls.js): Exposes `window.CouchControls` with:
  - `CouchControls.applyEmulatorJSConfig()` — sets EmulatorJS's supported config to disable its built-in virtual gamepad before `loader.js` initializes.
  - `CouchControls.mount({ force })` — mounts the touch overlay automatically on touch devices (or whenever `?touch=1` is present; `?touch=0` disables it). Desktop keyboard play is completely untouched.
- [`couch-controls.css`](../../couch-controls.css): Styling for the floating joystick, generous round **A / B** buttons (**A** primary, largest, lowest bottom-right), compact **START / SELECT** pills, `z-index: 1200` (`>= 1100`), `touch-action: none`, and safe-area-inset support.
- [`index.html`](../../index.html): Standalone demo harness that loads EmulatorJS (`gb` core) with the open-source GPLv3 Game Boy Color homebrew ROM [`demo-rom/ucity.gbc`](../../demo-rom/ucity.gbc) (µCity v1.3 by AntonioND), hides EmulatorJS's built-in virtual gamepad, and mounts only our controls. Also accepts `?rom=...&core=...&title=...` for drop-in testing.

### Controls & Input Architecture
- **Floating 8-way joystick (left half):** Anchors under the thumb wherever `pointerdown` lands inside `#cc-stick-zone`, drags to steer in 8 directions (including diagonals via `diagThresh: 0.36`, `deadzone: 0.20`, `maxRadius: 56`), and resets cleanly on `pointerup` / `pointercancel` / `lostpointercapture`.
- **Per-`pointerId` tracking:** Joystick and action/meta buttons track independent `pointerId`s, so run + jump (joystick + A/B) work simultaneously without interference.
- **Browser gesture blocking:** `touch-action: none`, `user-select: none`, and `gesturestart` / `gesturechange` / multi-touch `touchmove` prevention block iOS Safari double-tap and pinch zoom.
- **Hold-duration fidelity:** Synthetic `keydown` is emitted on press/direction entry and `keyup` on release/direction exit — held for exactly as long as the touch is held.
- **Event target:** Dispatched on the EmulatorJS canvas/parent (`.ejs_parent canvas` / `#game canvas`) with `bubbles: true` and `keyCode`/`which` defined via `Object.defineProperty`, so EmulatorJS's `keyChange(e)` handler receives each event cleanly without touching desktop keyboard play.

---

## 2. Verified EmulatorJS Default Key Mapping

Verified directly from EmulatorJS official source (`https://raw.githubusercontent.com/EmulatorJS/EmulatorJS/main/data/src/emulator.js`, `this.defaultControllers[0]`, lines 1385–1445) and confirmed at runtime via `window.EJS_emulator.controls[0]`:

| Our Control | EmulatorJS Button | `controls[0]` Index | Default Key | `KeyboardEvent.key` | `KeyboardEvent.code` | `keyCode` |
|---|---|---|---|---|---|---|
| Joystick Up | `DPAD_UP` | `4` | `"up arrow"` | `ArrowUp` | `ArrowUp` | `38` |
| Joystick Down | `DPAD_DOWN` | `5` | `"down arrow"` | `ArrowDown` | `ArrowDown` | `40` |
| Joystick Left | `DPAD_LEFT` | `6` | `"left arrow"` | `ArrowLeft` | `ArrowLeft` | `37` |
| Joystick Right | `DPAD_RIGHT` | `7` | `"right arrow"` | `ArrowRight` | `ArrowRight` | `39` |
| **A** (primary) | `BUTTON_1` | `8` | `"z"` | `z` | `KeyZ` | `90` |
| **B** | `BUTTON_2` | `0` | `"x"` | `x` | `KeyX` | `88` |
| **SELECT** | `SELECT` | `2` | `"v"` | `v` | `KeyV` | `86` |
| **START** | `START` | `3` | `"enter"` | `Enter` | `Enter` | `13` |

---

## 3. EmulatorJS Config Used to Hide Built-in Virtual Gamepad

Verified from `EmulatorJS/EmulatorJS/main/data/loader.js` (line 159) and `emulator.js` (`toggleVirtualGamepad`, line 1938):

```js
window.EJS_defaultOptions = {
  'virtual-gamepad': 'disabled',
};
window.EJS_VirtualGamepadSettings = [];
```

Wrapped in `CouchControls.applyEmulatorJSConfig()` so Moth can call it in one line before loading `loader.js`.

---

## 4. Enhancement Options Remaining Reachable

Because we only disable `virtual-gamepad` and keep our overlay's touch zones clear of EmulatorJS's top-right menu button and bottom toolbar (`pointer-events: none` on the root overlay container; only the stick zone and buttons capture taps), all of EmulatorJS's enhancement features remain reachable:

- **Shaders & Video Smoothing** (Settings → Shaders / Bilinear / CRT / LCD filters)
- **Save States & Load States** (Save State / Load State buttons in the EmulatorJS menu)
- **Fast-Forward / Rewind / Pause / Restart / Mute / Fullscreen**

---

## 5. Proof Screenshots (390×844, Driven Exclusively via Overlay)

Captured in headless Chrome at `390×844` mobile emulation (`?touch=1`) driving `demo-rom/ucity.gbc` using only `PointerEvent`s on our overlay DOM (`0` console/page errors):

1. **Title Screen with our controls visible (EmulatorJS virtual gamepad hidden):** [`shots/01-title.png`](shots/01-title.png)
2. **START (+ A) pressed via overlay → game starts:** [`shots/02-started.png`](shots/02-started.png)
3. **Floating joystick held down-right via overlay → cursor/map moved:** [`shots/03-moved.png`](shots/03-moved.png)

---

## 6. Next Task (Continuous-Work Queue)

**Queue status:** Ready for Moth integration.

- **Next optional polish task (`landscape-layout`):** Add a compact landscape (`@media (orientation: landscape)`) layout tweak to `couch-controls.css` so the floating joystick and A/B buttons sit even tighter to the left/right edges on wide mobile screens, and add optional X/Y/L/R shoulder toggles for SNES/GBA/Genesis cores when Moth wires multi-console ROMs into the couch launcher.
