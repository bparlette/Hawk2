/**
 * gptouch-bridge.js — Hoop Blaze Arcade (Godot 4.5 Web export) touch bridge.
 *
 * The game was exported from Pillowfort, whose phone gamepad was a host-side
 * bridge that does not exist standalone. This wrapper restores touch play
 * WITHOUT touching the game: it hosts the gamepress-standard gptouch overlay
 * (kit/gptouch.js — floating stick on the left half, circular buttons
 * bottom-right, PointerEvent pointerId isolation) and translates the
 * controller state into synthetic keyboard events on the Godot canvas.
 * Proven route: synthetic KeyboardEvents dispatched on #canvas reach Godot's
 * web input (verified across the Pillowfort rescue series, 2026-12-06).
 *
 * Mapping mirrors the game's OWN declared Pillowfort gamepad layout
 * (scripts/match.gd _configure_mobile_controls: dpad = arrows,
 * A = SHOOT Space, B = TURBO Shift, X = PASS X) and the physical keyboard
 * bindings in project.godot:
 *   stick    -> Arrow keys          (move_left/right/up/down; the lane
 *                                    up/down movement matters in this game)
 *   A button -> Space               (SHOOT: jump shot / dunk near the rim /
 *                                    block on defence — hold to rise,
 *                                    release to loose the shot, exactly
 *                                    like the keyboard)
 *   B button -> Shift               (TURBO: hold to sprint, drains meter)
 *   X button -> X                   (PASS; on defence: shove when close,
 *                                    player-switch otherwise)
 *   quick tap anywhere else -> forwarded to the canvas as a synthetic
 *                                    mouse click at the same spot + an
 *                                    Enter pulse. (The overlay swallows
 *                                    real taps before they reach the
 *                                    canvas, and this game's menus are
 *                                    mouse-driven GUI buttons with no
 *                                    keyboard focus path — forwarding is
 *                                    what makes title / select-screen
 *                                    buttons and the < > body/head cyclers
 *                                    tappable at all.)
 *
 * Button reads merge held state + the gptouch *Pressed edge flag (the
 * TOUCH.md edge-flag rule): a tap shorter than one poll frame still fires,
 * via a minimum 70 ms key pulse. One state machine per physical key, so a
 * stick direction and a button can never desync a keyup. Desktop is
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
      { id: 'a', label: 'SHOOT' }, // primary: Space
      { id: 'x', label: 'PASS' },  // X key
      { id: 'b', label: 'TURBO' }, // secondary: Shift (held)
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
      shoot: { code: 'Space',      key: ' ',          keyCode: 32 },
      pass:  { code: 'KeyX',       key: 'x',          keyCode: 88 },
      turbo: { code: 'ShiftLeft',  key: 'Shift',      keyCode: 16 },
      accept:{ code: 'Enter',      key: 'Enter',      keyCode: 13 },
    };
    const MIN_PULSE_MS = 70;

    function dispatch(type, def) {
      const canvas = document.getElementById('canvas');
      if (!canvas) return;
      const e = new KeyboardEvent(type, {
        code: def.code, key: def.key, bubbles: true, cancelable: true,
      });
      try { Object.defineProperty(e, 'keyCode', { value: def.keyCode }); } catch (_) {}
      try { Object.defineProperty(e, 'which', { value: def.keyCode }); } catch (_) {}
      canvas.dispatchEvent(e);
    }

    // Per-action state machine: held -> key stays down; edge-only tap ->
    // key pulses for MIN_PULSE_MS so Godot cannot miss it between frames.
    const state = {};
    for (const name in KEYS) state[name] = { down: false, minUntil: 0 };

    function drive(name, held, edge) {
      const s = state[name];
      const now = performance.now();
      if (!s.down && (held || edge)) {
        dispatch('keydown', KEYS[name]);
        s.down = true;
        s.minUntil = held ? 0 : now + MIN_PULSE_MS;
      } else if (s.down && !held && now >= s.minUntil) {
        dispatch('keyup', KEYS[name]);
        s.down = false;
      }
    }

    function releaseAll() {
      for (const name in KEYS) {
        if (state[name].down) {
          dispatch('keyup', KEYS[name]);
          state[name].down = false;
        }
      }
    }
    window.addEventListener('blur', releaseAll);
    document.addEventListener('contextmenu', (e) => { e.preventDefault(); });

    // Tap forwarding: the gptouch overlay is a full-screen pointerEvents
    // layer, so a real tap never reaches the Godot canvas — and this
    // game's menus are mouse-driven GUI buttons with no keyboard focus
    // path (Enter is unbound in project.godot). So a quick tap that is
    // not a button press and not a stick drag is forwarded to the canvas
    // as a synthetic mouse click at the same coordinates (menus become
    // directly tappable, exactly like a desktop click), plus the usual
    // Enter pulse (harmless here; other games use it). Touch pointers
    // only, so desktop mouse behaviour is unchanged.
    function forwardClick(x, y) {
      const canvas = document.getElementById('canvas');
      if (!canvas) return;
      const opts = (type) => ({
        clientX: x, clientY: y, screenX: x, screenY: y,
        button: 0, buttons: type.endsWith('down') ? 1 : 0,
        bubbles: true, cancelable: true, view: window, pointerType: 'mouse',
      });
      try {
        canvas.dispatchEvent(new PointerEvent('pointerdown', opts('pointerdown')));
        canvas.dispatchEvent(new MouseEvent('mousedown', opts('mousedown')));
        canvas.dispatchEvent(new PointerEvent('pointerup', opts('pointerup')));
        canvas.dispatchEvent(new MouseEvent('mouseup', opts('mouseup')));
        canvas.dispatchEvent(new MouseEvent('click', opts('click')));
      } catch (_) {}
    }

    let tapStart = null;
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' && e.pointerType !== 'pen') { tapStart = null; return; }
      tapStart = {
        t: performance.now(), x: e.clientX, y: e.clientY,
        onButton: !!(e.target && e.target.closest && e.target.closest('[data-gptouch]')),
      };
    }, true);
    window.addEventListener('pointerup', (e) => {
      if (!tapStart) return;
      const dt = performance.now() - tapStart.t;
      const moved = Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y);
      const wasButton = tapStart.onButton;
      const tx = e.clientX, ty = e.clientY;
      tapStart = null;
      if (wasButton || dt > 300 || moved > 12) return;
      forwardClick(tx, ty);
      drive('accept', false, true);
    }, true);

    (function poll() {
      const ti = TC.getInput(); // exactly once per frame; edges auto-consume
      drive('left',   ti.x < -0.35, false);
      drive('right',  ti.x >  0.35, false);
      drive('up',     ti.y < -0.35, false);
      drive('down',   ti.y >  0.35, false);
      drive('shoot',  !!ti.a, !!ti.aPressed); // Space: press AND release both matter (jump shot)
      drive('pass',   !!ti.x, !!ti.xPressed); // X
      drive('turbo',  !!ti.b, !!ti.bPressed); // Shift: held sprint
      drive('accept', false, false); // lets a tap pulse expire
      requestAnimationFrame(poll);
    })();
  }
}
