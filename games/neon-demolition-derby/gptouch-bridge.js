/**
 * gptouch-bridge.js — Neon Demolition Derby (Godot 4.5 Web export) touch bridge.
 *
 * The game was exported from Pillowfort, whose phone gamepad was a host-side
 * bridge that does not exist standalone. (This project ships the
 * PillowfortGamepad autoload but never calls set_controls — there is no
 * declared layout to mirror, so this bridge mirrors the game's own InputMap
 * in project.godot instead.) The wrapper restores touch play WITHOUT
 * touching the game: it hosts the gamepress-standard gptouch overlay
 * (kit/gptouch.js — floating stick on the left half, circular A/B buttons
 * bottom-right, PointerEvent pointerId isolation) and translates the
 * controller state into synthetic keyboard events on the Godot canvas.
 * Proven route across the Pillowfort rescue series (2026-12-06): synthetic
 * KeyboardEvents dispatched on #canvas reach Godot's web input.
 *
 * Mapping (project.godot InputMap: drive_up/down = W/Up + S/Down,
 * steer_left/right = A/Left + D/Right, boost = Space, pause = Esc/P;
 * joypad: left stick + dpad drive, button 0 (A) boost, button 6 pause):
 *   stick    -> Arrow keys   (tank steering: up = throttle, down = brake/
 *                             reverse, left/right = steer — holding a
 *                             direction drives AND steers, standard
 *                             twin-axis car control on one stick)
 *   A button -> Space        (BOOST — hold to keep boosting; the game
 *                             re-triggers on its own 2.2 s cooldown)
 *   B button -> Escape       (pause toggle)
 *   quick tap anywhere else -> Enter (ui_accept: the title screen starts
 *                             the match on ui_accept; in-game it is a
 *                             no-op). Tap travel is tracked via
 *                             pointermove: some browsers report touch
 *                             pointerup at 0,0, which suppressed every tap
 *                             when distance was measured from up coords.
 *
 * Note: the gptouch overlay covers the screen and swallows pointer events,
 * so the title screen's car-grid buttons are not tappable on touch — a tap
 * starts the match with the saved/default car (selection persists via the
 * game's PillowfortStorage -> localStorage save). Desktop mouse play is
 * unaffected (overlay only builds on touch devices).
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
      { id: 'a', label: 'A' }, // primary: boost (Space)
      { id: 'b', label: 'B' }, // secondary: pause (Escape)
    ],
    maxRadius: 56,
    deadzone: 0.18,
  });

  if (TC.enabled) {
    const KEYS = {
      left:   { code: 'ArrowLeft',  key: 'ArrowLeft',  keyCode: 37 },
      right:  { code: 'ArrowRight', key: 'ArrowRight', keyCode: 39 },
      up:     { code: 'ArrowUp',    key: 'ArrowUp',    keyCode: 38 },
      down:   { code: 'ArrowDown',  key: 'ArrowDown',  keyCode: 40 },
      boost:  { code: 'Space',      key: ' ',          keyCode: 32 },
      pause:  { code: 'Escape',     key: 'Escape',     keyCode: 27 },
      accept: { code: 'Enter',      key: 'Enter',      keyCode: 13 },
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

    // Tap-to-start: a quick tap that is not a button press and not a stick
    // drag fires Enter (ui_accept — starts the match from the title
    // screen). Touch pointers only, so desktop mouse behaviour is
    // unchanged.
    let tapStart = null;
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch' && e.pointerType !== 'pen') { tapStart = null; return; }
      tapStart = {
        t: performance.now(), x: e.clientX, y: e.clientY, maxMove: 0,
        onButton: !!(e.target && e.target.closest && e.target.closest('[data-gptouch]')),
      };
    }, true);
    window.addEventListener('pointermove', (e) => {
      if (!tapStart) return;
      // Track travel from the DOWN point. (Some browsers report the
      // pointerup at 0,0 for touch, which made the old up-coords distance
      // check suppress every tap — measured in the Midnight Carnival suite.)
      tapStart.maxMove = Math.max(tapStart.maxMove,
        Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y));
    }, true);
    window.addEventListener('pointerup', (e) => {
      if (!tapStart) return;
      const dt = performance.now() - tapStart.t;
      const moved = tapStart.maxMove;
      const wasButton = tapStart.onButton;
      tapStart = null;
      if (wasButton || dt > 300 || moved > 12) return;
      drive('accept', false, true);
    }, true);

    (function poll() {
      const ti = TC.getInput(); // exactly once per frame; edges auto-consume
      drive('left',   ti.x < -0.35, false);
      drive('right',  ti.x >  0.35, false);
      drive('up',     ti.y < -0.35, false);
      drive('down',   ti.y >  0.35, false);
      drive('boost',  !!ti.a, !!ti.aPressed); // held + edge merged
      drive('pause',  !!ti.b, !!ti.bPressed);
      drive('accept', false, false); // no poll source; lets tap pulses expire
      requestAnimationFrame(poll);
    })();
  }
}
