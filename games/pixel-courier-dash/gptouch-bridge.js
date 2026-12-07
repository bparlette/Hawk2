/**
 * gptouch-bridge.js — Pixel Courier Dash (Godot 4.5 Web export) touch bridge.
 *
 * The game was exported from Pillowfort, whose phone gamepad was a host-side
 * bridge that does not exist standalone. This wrapper restores touch play
 * WITHOUT touching the game: it hosts the gamepress-standard gptouch overlay
 * (kit/gptouch.js — floating stick on the left half, circular buttons
 * bottom-right, PointerEvent pointerId isolation) and translates touch into
 * the synthetic keyboard events the game understands. Proven route:
 * synthetic events dispatched on #canvas reach Godot's web input (verified
 * across the Pillowfort rescue series, 2026-12-06).
 *
 * The game is keyboard-driven (project.godot input map):
 *   W / Up        drive_up        S / Down     drive_down (brake/reverse)
 *   A / Left      steer_left      D / Right    steer_right
 *   Space         handbrake       H            horn
 *   G / Y         open_garage     Esc / P      pause_game
 * There is NO on-foot mode and no enter/exit verb in the shipped game —
 * vehicles are bought/equipped in the GARAGE modal and swapped in place —
 * so the wrapper maps the game's own verbs (its Pillowfort layout used the
 * same idea: dpad + BRAKE / HORN / GARAGE):
 *   stick (left half) -> WASD held keys (drive + steer, diagonals merge)
 *   A button -> Space  (handbrake — the game's "BRAKE")
 *   B button -> H      (horn — scatters pedestrians)
 *   X button -> G      (garage — buy/equip vehicles)
 *   Y button -> P      (pause)
 * Menus (main menu START SHIFT, garage cards, HUD GARAGE / pause buttons,
 * game-over buttons) are mouse-clicked Godot Controls, so quick taps
 * anywhere not on a gptouch control are forwarded to the canvas as
 * synthetic mouse clicks (with a positioning mousemove on pointerdown so
 * hover state settles on the tapped spot first — the Hoopblaze pattern).
 *
 * Button reads merge held state + the gptouch *Pressed edge flag (the
 * TOUCH.md edge-flag rule) via a minimum 70 ms key pulse for tap actions.
 * Desktop is untouched: the overlay is only built on touch devices (or
 * with ?touch=1 for testing; ?touch=0 disables).
 */
import { TouchController, isTouchDevice } from './gptouch.js';

const params = new URLSearchParams(location.search);
const force = params.get('touch') === '1';

if (isTouchDevice() || force) {
  const TC = new TouchController({
    force,
    zIndex: 1100, // hard gate: HTML UI above the game, per TOUCH.md
    buttons: [
      { id: 'a', label: 'BRKE' },  // primary: Space (handbrake)
      { id: 'x', label: 'GAR' },   // G (garage)
      { id: 'y', label: 'PAUSE' }, // P (pause)
      { id: 'b', label: 'HORN' },  // secondary: H (horn)
    ],
    maxRadius: 56,
    deadzone: 0.18,
  });

  if (TC.enabled) {
    const KEYS = {
      up:    { code: 'KeyW',     key: 'w', keyCode: 87 },
      down:  { code: 'KeyS',     key: 's', keyCode: 83 },
      left:  { code: 'KeyA',     key: 'a', keyCode: 65 },
      right: { code: 'KeyD',     key: 'd', keyCode: 68 },
      brake: { code: 'Space',    key: ' ', keyCode: 32 },
      horn:  { code: 'KeyH',     key: 'h', keyCode: 72 },
      gar:   { code: 'KeyG',     key: 'g', keyCode: 71 },
      pause: { code: 'KeyP',     key: 'p', keyCode: 80 },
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
    }
    window.addEventListener('blur', releaseAll);
    document.addEventListener('contextmenu', (e) => { e.preventDefault(); });

    // --- Synthetic mouse tap forwarding (menus / HUD buttons) -----------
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

    let tap = null; // {id, t, x, y, onButton}
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
      const ctl = onControl(e);
      tap = { id: e.pointerId, t: performance.now(), x: e.clientX, y: e.clientY, onButton: ctl };
      if (ctl) return;
      sendMouse('mousemove', e.clientX, e.clientY, 0); // park hover
    }, true);

    function finishPointer(e, cancelled) {
      if (!tap || e.pointerId !== tap.id) return;
      const dt = performance.now() - tap.t;
      const moved = Math.hypot(e.clientX - tap.x, e.clientY - tap.y);
      const wasButton = tap.onButton;
      const tx = e.clientX, ty = e.clientY;
      tap = null;
      if (cancelled || wasButton || dt > 400 || moved > 12) return;
      sendMouse('mousedown', tx, ty, 1);
      sendMouse('mouseup', tx, ty, 0);
    }
    window.addEventListener('pointerup', (e) => finishPointer(e, false), true);
    window.addEventListener('pointercancel', (e) => finishPointer(e, true), true);

    (function poll() {
      const ti = TC.getInput(); // exactly once per frame; edges auto-consume
      drive('up',    ti.y < -0.35, false);
      drive('down',  ti.y >  0.35, false);
      drive('left',  ti.x < -0.35, false);
      drive('right', ti.x >  0.35, false);
      drive('brake', !!ti.a, !!ti.aPressed); // Space: handbrake (held ok)
      drive('horn',  !!ti.b, !!ti.bPressed); // H: horn
      drive('gar',   !!ti.x, !!ti.xPressed); // G: garage
      drive('pause', !!ti.y, !!ti.yPressed); // P: pause
      requestAnimationFrame(poll);
    })();
  }
}
