/**
 * gptouch-bridge.js — Skyward Archipelago (Pillowfort "Standard" engine = Phaser 4)
 * touch bridge.
 *
 * On the Pillowfort host, touch came from the host gamepad SDK
 * (window.pillowfort.gamepad — src/platform.ts declares dpad + A=FIRE).
 * Standalone that SDK does not exist, so this wrapper restores touch play
 * WITHOUT touching the game: it hosts the gamepress-standard gptouch overlay
 * (kit/gptouch.js — floating stick on the left half, circular buttons
 * bottom-right, PointerEvent pointerId isolation) and translates controller
 * state into synthetic keyboard events on window (Phaser's keyboard manager
 * and the game's scoreboard both listen on window).
 *
 * Mapping (matches the game's own controls + its host gamepad declaration):
 *   stick            -> Arrow keys   (fly; WASD also works on desktop)
 *   A button         -> Space        (FIRE — hold for continuous fire)
 *   B button         -> Enter        (start run / commit initials / play again)
 *   quick tap anywhere else -> Enter (same confirm path)
 *
 * The scoreboard initials entry is fully keyboard-driven in the game
 * (arrows step letters and switch slots, Enter commits), so the stick + B
 * cover it end to end. The one canvas-only control is the in-game mute
 * button, which the overlay covers on touch devices; sound defaults on.
 *
 * Button reads merge held state + the gptouch *Pressed edge flag (the
 * TOUCH.md edge-flag rule) with a minimum 70 ms key pulse. Desktop is
 * untouched: the overlay is only built on touch devices (or ?touch=1;
 * ?touch=0 disables).
 */
import { TouchController, isTouchDevice } from './gptouch.js';

const params = new URLSearchParams(location.search);
const force = params.get('touch') === '1';

if (isTouchDevice() || force) {
  const TC = new TouchController({
    force,
    zIndex: 1100, // hard gate: HTML UI above the game, per TOUCH.md
    buttons: [
      { id: 'a', label: 'FIRE' }, // primary: Space, hold to fire
      { id: 'b', label: 'OK' },   // Enter: start / confirm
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
      fire:  { code: 'Space',      key: ' ',          keyCode: 32 },
      ok:    { code: 'Enter',      key: 'Enter',      keyCode: 13 },
    };
    const MIN_PULSE_MS = 70;

    function dispatch(type, def) {
      const e = new KeyboardEvent(type, {
        code: def.code, key: def.key, bubbles: true, cancelable: true,
      });
      try { Object.defineProperty(e, 'keyCode', { value: def.keyCode }); } catch (_) {}
      try { Object.defineProperty(e, 'which', { value: def.keyCode }); } catch (_) {}
      window.dispatchEvent(e);
    }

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

    // Quick tap elsewhere = Enter (start / confirm). Touch pointers only.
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
      drive('ok', false, true);
    }, true);

    (function poll() {
      const ti = TC.getInput(); // exactly once per frame; edges auto-consume
      drive('left',  ti.x < -0.35, false);
      drive('right', ti.x >  0.35, false);
      drive('up',    ti.y < -0.35, false);
      drive('down',  ti.y >  0.35, false);
      drive('fire',  !!ti.a, !!ti.aPressed); // held + edge merged
      drive('ok',    !!ti.b, !!ti.bPressed);
      requestAnimationFrame(poll);
    })();
  }
}
