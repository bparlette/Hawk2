/**
 * gptouch-bridge.js — Plain Stampede Roundup (Godot 4.5 Web export) touch bridge.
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
 * (scripts/main.gd _start_game / _resume_game: dpad = wasd,
 * A = {"label": "JUMP", "key": "Space"}, B = {"label": "LASSO", "key": "J"})
 * and the physical keyboard bindings in project.godot:
 *   stick    -> ArrowLeft / ArrowRight (move_left / move_right; the game is
 *               a pure left/right rider — no up/down movement exists)
 *   A button -> Space               (JUMP)
 *   B button -> J                   (LASSO: auto-aim throw — the wrangler
 *               targets the nearest creature in range, preferring the
 *               target species, exactly like the keyboard J/Enter throw)
 *   quick tap anywhere else -> forwarded to the canvas as a synthetic
 *               mouse click at the same spot. This is load-bearing TWICE
 *               over in this game: (1) the title / pause / game-over
 *               screens are mouse-driven GUI buttons (RIDE OUT!, RESUME,
 *               RIDE AGAIN) and the overlay swallows real taps before they
 *               reach the canvas; (2) in gameplay a click IS the game's
 *               mouse lasso — wrangler._unhandled_input throws toward the
 *               click point, so tapping a creature lasso-aims straight at
 *               it, the most natural touch lasso there is.
 *               No Enter pulse (unlike earlier rescues): Enter is bound to
 *               the lasso action in this project, so a pulse after a
 *               click-aim throw would queue a second, auto-aimed throw.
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
      { id: 'a', label: 'JUMP' },  // primary: Space
      { id: 'b', label: 'LASSO' }, // secondary: J (auto-aim throw)
    ],
    maxRadius: 56,
    deadzone: 0.18,
  });

  if (TC.enabled) {
    const KEYS = {
      left:  { code: 'ArrowLeft',  key: 'ArrowLeft',  keyCode: 37 },
      right: { code: 'ArrowRight', key: 'ArrowRight', keyCode: 39 },
      jump:  { code: 'Space',      key: ' ',          keyCode: 32 },
      lasso: { code: 'KeyJ',       key: 'j',          keyCode: 74 },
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
    // layer, so a real tap never reaches the Godot canvas. A quick tap that
    // is not a button press and not a stick drag is forwarded to #canvas as
    // a synthetic mouse click at the same coordinates — menus become
    // directly tappable, and in gameplay the forwarded click is the game's
    // own mouse-aim lasso throw. Touch pointers only, so desktop mouse
    // behaviour is unchanged.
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
    }, true);

    (function poll() {
      const ti = TC.getInput(); // exactly once per frame; edges auto-consume
      drive('left',  ti.x < -0.35, false);
      drive('right', ti.x >  0.35, false);
      drive('jump',  !!ti.a, !!ti.aPressed);  // Space
      drive('lasso', !!ti.b, !!ti.bPressed);  // J: auto-aim lasso throw
      requestAnimationFrame(poll);
    })();
  }
}
