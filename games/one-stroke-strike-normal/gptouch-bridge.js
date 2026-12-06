/**
 * gptouch-bridge.js — One Stroke Strike — NORMAL engine (Phaser) build — touch bridge.
 *
 * The game was exported from Pillowfort, whose phone gamepad was a host-side
 * bridge that does not exist standalone. This wrapper restores touch play
 * WITHOUT touching the game: it hosts the gamepress-standard gptouch overlay
 * (kit/gptouch.js — floating stick on the left half, circular A/B buttons
 * bottom-right, PointerEvent pointerId isolation) and translates the
 * controller state into synthetic keyboard events on the Godot canvas.
 * Proven route: synthetic KeyboardEvents dispatched on #canvas reach Godot's
 * web input (verified 2026-12-06 — synthetic Enter started the game,
 * synthetic arrows + J scored 9 KOs).
 *
 * Mapping (identical to the physical keyboard bindings in project.godot):
 *   stick X  -> ArrowLeft / ArrowRight     (move_left / move_right)
 *   stick Y  -> ArrowUp / ArrowDown        (move_up / move_down; in the
 *                                           brawler ArrowUp is also jump,
 *                                           exactly as on a real keyboard)
 *   A button -> J                          (strike: tap = flurry,
 *                                           hold = charge / helicopter grab)
 *   B button -> Space                      (jump)
 *   quick tap anywhere else -> Enter       (ui_accept: starts the title
 *                                           screen, confirms menus)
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
      { id: 'a', label: 'A' }, // primary: strike
      { id: 'b', label: 'B' }, // secondary: jump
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
      strike: { code: 'KeyJ',       key: 'j',          keyCode: 74 },
      jump:   { code: 'Space',      key: ' ',          keyCode: 32 },
      accept: { code: 'Enter',      key: 'Enter',      keyCode: 13 },
    };
    const MIN_PULSE_MS = 70;

    function dispatch(type, def) {
      const canvas = document.getElementById('canvas') ||
        document.querySelector('#game-container canvas') || document.body;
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
      drive('left',   ti.x < -0.35, false);
      drive('right',  ti.x >  0.35, false);
      drive('up',     ti.y < -0.35, false);
      drive('down',   ti.y >  0.35, false);
      drive('strike', !!ti.a, !!ti.aPressed); // held + edge merged
      drive('jump',   !!ti.b, !!ti.bPressed);
      drive('accept', false, false); // lets a tap pulse expire
      requestAnimationFrame(poll);
    })();
  }
}
