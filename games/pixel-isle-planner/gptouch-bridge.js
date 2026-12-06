/**
 * gptouch-bridge.js — Pixel Isle Planner (Godot 4.5 Web export) touch bridge.
 *
 * The game was exported from Pillowfort, whose phone gamepad was a host-side
 * bridge that does not exist standalone. This wrapper restores touch play
 * WITHOUT touching the game: it hosts the gamepress-standard gptouch overlay
 * (kit/gptouch.js — floating stick on the left half, circular buttons
 * bottom-right, PointerEvent pointerId isolation) and translates touch into
 * the synthetic keyboard/mouse events this MOUSE-FIRST builder understands.
 * Proven route: synthetic events dispatched on #canvas reach Godot's web
 * input (verified across the Pillowfort rescue series, 2026-12-06).
 *
 * This game declares NO Pillowfort gamepad layout (PillowfortGamepad is
 * autoloaded but set_controls is never called — same quirk as Neon
 * Demolition Derby), and its real bindings are mouse + a few keys
 * (project.godot / scripts/main.gd / scripts/hud.gd):
 *   LMB click / drag   place building, paint roads (drag), press HUD buttons
 *   RMB drag / WASD / arrows   pan camera        wheel   zoom
 *   1 / 2              ROAD / ERASE tools        R       flip placement
 *   Space              pause / resume the day-night clock
 *
 * Touch mapping built from those bindings:
 *   stick (left half)  -> Arrow keys = camera pan (cam_* actions bind both
 *                         WASD and arrows in project.godot).
 *   A button -> Space   (pause / resume time)     B button -> R (flip)
 *   X button -> 1       (ROAD tool)               Y button -> 2 (ERASE tool)
 *   quick tap anywhere not on a control -> forwarded to the canvas as a
 *     synthetic mouse click at the same spot (a positioning mousemove goes
 *     first, on pointerdown, so the game's _hover_cell — read from the
 *     engine mouse position in _process — settles on the tapped cell before
 *     the click lands). This makes HUD palette buttons AND one-cell
 *     placement work by tap.
 *   drag on the RIGHT half (not on a button) -> forwarded as a left-mouse
 *     drag (positioning move, mousedown, mousemoves, mouseup) = painting
 *     roads by dragging, the builder's core gesture. Left-half drags stay
 *     with the stick (camera pan).
 *   Not forwarded: mouse-wheel zoom (no touch equivalent in this bridge) —
 *     on touch the camera stays at the game's default 0.82 zoom and pans
 *     with the stick; pinch is swallowed by gptouch per TOUCH.md.
 *
 * Button reads merge held state + the gptouch *Pressed edge flag (the
 * TOUCH.md edge-flag rule) via a minimum 70 ms key pulse. Desktop is
 * untouched: the overlay is only built on touch devices (or with
 * ?touch=1 for testing; ?touch=0 disables).
 */
import { TouchController, isTouchDevice } from './gptouch.js';

const params = new URLSearchParams(location.search);
const force = params.get('touch') === '1';

if (isTouchDevice() || force) {
  const TC = new TouchController({
    force,
    zIndex: 1100, // hard gate: HTML UI above the game, per TOUCH.md
    buttons: [
      { id: 'a', label: 'TIME' }, // primary: Space (pause/resume clock)
      { id: 'x', label: 'ROAD' }, // Digit1 (road tool)
      { id: 'y', label: 'DEL' },  // Digit2 (erase tool)
      { id: 'b', label: 'FLIP' }, // secondary: R (flip placement)
    ],
    maxRadius: 56,
    deadzone: 0.18,
  });

  if (TC.enabled) {
    const KEYS = {
      left:  { code: 'ArrowLeft',  key: 'ArrowLeft',  keyCode: 37 },
      right: { code: 'ArrowRight', key: 'ArrowRight', keyCode: 39 },
      up:    { code: 'ArrowUp',    key: 'ArrowUp',    keyCode: 38 },
      down:  { code: 'ArrowDown',  key: 'ArrowDown',  keyCode: 40 },
      time:  { code: 'Space',      key: ' ',          keyCode: 32 },
      road:  { code: 'Digit1',     key: '1',          keyCode: 49 },
      erase: { code: 'Digit2',     key: '2',          keyCode: 50 },
      flip:  { code: 'KeyR',       key: 'r',          keyCode: 82 },
    };
    const MIN_PULSE_MS = 70;

    function canvas() { return document.getElementById('canvas'); }

    function dispatchKey(type, def) {
      const c = canvas();
      if (!c) return;
      const e = new KeyboardEvent(type, {
        code: def.code, key: def.key, bubbles: true, cancelable: true,
      });
      try { Object.defineProperty(e, 'keyCode', { value: def.keyCode }); } catch (_) {}
      try { Object.defineProperty(e, 'which', { value: def.keyCode }); } catch (_) {}
      c.dispatchEvent(e);
    }

    // Per-action state machine: held -> key stays down; edge-only tap ->
    // key pulses for MIN_PULSE_MS so Godot cannot miss it between frames.
    const state = {};
    for (const name in KEYS) state[name] = { down: false, minUntil: 0 };

    function drive(name, held, edge) {
      const s = state[name];
      const now = performance.now();
      if (!s.down && (held || edge)) {
        dispatchKey('keydown', KEYS[name]);
        s.down = true;
        s.minUntil = held ? 0 : now + MIN_PULSE_MS;
      } else if (s.down && !held && now >= s.minUntil) {
        dispatchKey('keyup', KEYS[name]);
        s.down = false;
      }
    }

    function releaseAll() {
      for (const name in KEYS) {
        if (state[name].down) {
          dispatchKey('keyup', KEYS[name]);
          state[name].down = false;
        }
      }
      endDrag();
    }
    window.addEventListener('blur', releaseAll);
    document.addEventListener('contextmenu', (e) => { e.preventDefault(); });

    // --- Synthetic mouse forwarding -------------------------------------
    // The gptouch overlay is a full-screen pointerEvents layer, so a real
    // touch never reaches the Godot canvas. Everything the game does is
    // mouse-driven (HUD Control buttons hit-test from the event position;
    // placement reads the engine mouse position via _hover_cell), so taps
    // and right-half drags are forwarded as synthetic mouse events.
    function mouseOpts(type, x, y, buttons) {
      return {
        clientX: x, clientY: y, screenX: x, screenY: y,
        button: 0, buttons: buttons,
        bubbles: true, cancelable: true, view: window, pointerType: 'mouse',
      };
    }
    function sendMouse(type, x, y, buttons) {
      const c = canvas();
      if (!c) return;
      try {
        const ptype = type === 'mousemove' ? 'pointermove'
          : type === 'mousedown' ? 'pointerdown' : 'pointerup';
        c.dispatchEvent(new PointerEvent(ptype, mouseOpts(type, x, y, buttons)));
        c.dispatchEvent(new MouseEvent(type, mouseOpts(type, x, y, buttons)));
        if (type === 'mouseup') {
          c.dispatchEvent(new MouseEvent('click', mouseOpts('click', x, y, 0)));
        }
      } catch (_) {}
    }

    function onControl(e) {
      return !!(e.target && e.target.closest && e.target.closest('[data-gptouch]'));
    }

    // Tap tracking: any touch pointer not claimed by a gptouch button.
    // On down: park the engine mouse at the touch point (hover settles).
    // On up: if it was quick and still -> click; drag state handles the rest.
    let tap = null;   // {id, t, x, y, onButton}
    let drag = null;  // {id, sx, sy, active} right-half mouse drag

    function endDrag() {
      if (drag && drag.active) sendMouse('mouseup', drag.lx, drag.ly, 0);
      drag = null;
    }

    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
      const ctl = onControl(e);
      tap = { id: e.pointerId, t: performance.now(), x: e.clientX, y: e.clientY, onButton: ctl };
      if (ctl) return;
      // Park the engine mouse so _hover_cell matches the touch point.
      sendMouse('mousemove', e.clientX, e.clientY, 0);
      // Right-half drags become mouse drags (road painting). Left-half
      // drags belong to the stick (camera pan) and are not forwarded.
      if (e.clientX > window.innerWidth / 2) {
        drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, active: false };
      }
    }, true);

    window.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.lx = e.clientX; drag.ly = e.clientY;
      if (!drag.active) {
        if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) <= 12) return;
        drag.active = true;
        sendMouse('mousedown', drag.sx, drag.sy, 1);
      }
      sendMouse('mousemove', e.clientX, e.clientY, 1);
    }, true);

    function finishPointer(e, cancelled) {
      if (drag && e.pointerId === drag.id) {
        const wasActive = drag.active;
        if (wasActive) sendMouse('mouseup', e.clientX, e.clientY, 0);
        drag = null;
        if (wasActive) { tap = null; return; }
      }
      if (!tap || e.pointerId !== tap.id) return;
      const dt = performance.now() - tap.t;
      const moved = Math.hypot(e.clientX - tap.x, e.clientY - tap.y);
      const wasButton = tap.onButton;
      const tx = e.clientX, ty = e.clientY;
      tap = null;
      if (cancelled || wasButton || dt > 400 || moved > 12) return;
      // Quick tap -> click at the tap point (mouse already parked there on
      // pointerdown, so _hover_cell is correct when the press is handled).
      sendMouse('mousedown', tx, ty, 1);
      sendMouse('mouseup', tx, ty, 0);
    }
    window.addEventListener('pointerup', (e) => finishPointer(e, false), true);
    window.addEventListener('pointercancel', (e) => finishPointer(e, true), true);

    (function poll() {
      const ti = TC.getInput(); // exactly once per frame; edges auto-consume
      drive('left',  ti.x < -0.35, false);
      drive('right', ti.x >  0.35, false);
      drive('up',    ti.y < -0.35, false);
      drive('down',  ti.y >  0.35, false);
      drive('time',  !!ti.a, !!ti.aPressed); // Space: pause/resume clock
      drive('road',  !!ti.x, !!ti.xPressed); // 1: road tool
      drive('erase', !!ti.y, !!ti.yPressed); // 2: erase tool
      drive('flip',  !!ti.b, !!ti.bPressed); // R: flip placement
      requestAnimationFrame(poll);
    })();
  }
}
