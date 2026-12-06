/**
 * gptouch-bridge.js — Pixel Highway Drift (Godot 4.5 Web export) touch bridge.
 *
 * The game was exported from Pillowfort, whose phone gamepad was a host-side
 * bridge that does not exist standalone. This wrapper restores touch play
 * WITHOUT touching the game: it hosts the gamepress-standard gptouch overlay
 * (kit/gptouch.js — floating stick on the left half, circular A/B buttons
 * bottom-right, PointerEvent pointerId isolation) and translates the
 * controller state into synthetic keyboard events on the Godot canvas.
 * Proven route: synthetic KeyboardEvents dispatched on #canvas reach Godot's
 * web input (verified across the Pillowfort rescue series, 2026-12-06).
 *
 * Mapping mirrors the game's OWN declared Pillowfort gamepad layout
 * (scripts/main.gd _start_run): dpad = arrows, A = GAS (ArrowRight),
 * B = BRAKE (ArrowLeft) — which are also the physical keyboard bindings in
 * project.godot:
 *   stick Y  -> ArrowUp / ArrowDown        (steer_up / steer_down: weave)
 *   stick X  -> ArrowRight / ArrowLeft     (accelerate / brake; in the
 *                                           garage these cycle vehicles)
 *   A button -> ArrowRight                 (GAS, hold to accelerate)
 *   B button -> ArrowLeft                  (BRAKE, hold to brake)
 *   quick tap anywhere else -> Enter       (garage START DRIVE, game-over
 *                                           retry — both accept Enter/Space)
 *
 * Button reads merge held state + the gptouch *Pressed edge flag (the
 * TOUCH.md edge-flag rule): a tap shorter than one poll frame still fires,
 * via a minimum 70 ms key pulse. Desktop is untouched: the overlay is only
 * built on touch devices (or with ?touch=1 for testing; ?touch=0 disables).
 */
import { TouchController, isTouchDevice } from './gptouch.js';

const params = new URLSearchParams(location.search);
const force = params.get('touch') === '1';

if (isTouchDevice() || force) {
  const TC = new TouchController({
    force,
    zIndex: 1100, // hard gate: HTML UI above the game, per TOUCH.md
    buttons: [
      { id: 'a', label: 'A' }, // primary: GAS
      { id: 'b', label: 'B' }, // secondary: BRAKE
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
    // GAS *is* ArrowRight and BRAKE *is* ArrowLeft in this game, so the
    // A/B buttons merge into the same 'right'/'left' channels as the
    // stick (held = stick OR button; edge = button *Pressed) — one state
    // machine per physical key, so the two can never desync a keyup.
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

    // Tap-to-start / tap-to-confirm: a quick tap that is not a button press
    // and not a stick drag fires Enter (ui_accept). Touch pointers only, so
    // desktop mouse behaviour is unchanged.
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
      tapStart = null;
      if (wasButton || dt > 300 || moved > 12) return;
      drive('accept', false, true);
    }, true);

    (function poll() {
      const ti = TC.getInput(); // exactly once per frame; edges auto-consume
      drive('left',   ti.x < -0.35 || !!ti.b, !!ti.bPressed); // stick-left or B = BRAKE
      drive('right',  ti.x >  0.35 || !!ti.a, !!ti.aPressed); // stick-right or A = GAS
      drive('up',     ti.y < -0.35, false);
      drive('down',   ti.y >  0.35, false);
      drive('accept', false, false); // lets a tap pulse expire
      requestAnimationFrame(poll);
    })();
  }
}
