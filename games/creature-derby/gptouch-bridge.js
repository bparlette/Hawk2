/**
 * gptouch-bridge.js — Creature Derby (Godot 4.5 Web export) touch bridge.
 *
 * The game is a Godot export; this wrapper restores phone play WITHOUT
 * touching the game: it hosts the gamepress-standard gptouch overlay
 * (kit/gptouch.js — floating stick on the left half, circular buttons
 * bottom-right, PointerEvent pointerId isolation, z-index 1100) and
 * translates controller state into synthetic keyboard events on the
 * Godot canvas (proven route across the Pillowfort rescue series).
 *
 * Mapping (mirrors the game's own input actions in project.godot):
 *   A button "URGE" -> Space, HELD semantics: the key stays down while
 *                      the button is held — URGE is a hold-to-sprint verb.
 *                      A short tap still fires via a 70 ms minimum pulse.
 *   B button "GO"   -> Enter (the game's `confirm` action; menus are also
 *                      directly tappable via tap forwarding below).
 *   stick           -> unused by this game (a tap-timing racer); the
 *                      overlay still anchors it per the standard, it
 *                      simply drives no keys.
 *   quick tap anywhere else -> forwarded to the canvas as a synthetic
 *                      mouse click at the same spot. The gptouch overlay
 *                      swallows real taps, and the game's stable grid,
 *                      program card and results screens are Godot GUI
 *                      buttons — forwarded clicks make them tappable.
 *                      In a race, a forwarded tap also lands on the
 *                      in-game URGE button when aimed at it.
 *
 * Desktop is untouched: the overlay is only built on touch devices
 * (or with ?touch=1 for testing; ?touch=0 disables).
 */
import { TouchController, isTouchDevice } from './gptouch.js';

const params = new URLSearchParams(location.search);
const force = params.get('touch') === '1';

if (isTouchDevice() || force) {
  const TC = new TouchController({
    force,
    zIndex: 1100, // hard gate: HTML UI above the game, per TOUCH.md
    buttons: [
      { id: 'a', label: 'URGE' }, // primary: Space (hold to sprint)
      { id: 'b', label: 'GO' },   // secondary: Enter (confirm)
    ],
    maxRadius: 56,
    deadzone: 0.18,
  });

  if (TC.enabled) {
    const KEYS = {
      urge: { code: 'Space', key: ' ', keyCode: 32 },
      go:   { code: 'Enter', key: 'Enter', keyCode: 13 },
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

    // Tap forwarding: quick taps that are not button presses and not
    // stick drags become synthetic mouse clicks on the canvas.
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
      drive('urge', !!ti.a, !!ti.aPressed); // Space, held = sprint
      drive('go', !!ti.b, !!ti.bPressed);   // Enter, confirm
      requestAnimationFrame(poll);
    })();
  }
}
