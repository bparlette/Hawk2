/**
 * gptouch-bridge.js — Iron Ring '94 (Godot 4.5 Web export) touch bridge.
 *
 * Restores phone play WITHOUT touching the game: hosts the gamepress
 * gptouch overlay (floating stick left half, A/B bottom-right, z-index
 * 1100) and translates it into synthetic keyboard events on the Godot
 * canvas. The mapping mirrors the ORIGINAL web build's own house touch
 * layer exactly:
 *   stick            -> Arrow keys (2.5D movement: left/right + depth)
 *   stick flick      -> Shift (slip dash)
 *   A                -> J (jab; also the menu OK key)
 *   B tap            -> K (cross / hook; stick-down + B = uppercut)
 *   B hold           -> Space (guard / parry)
 *   A+B together     -> L (uppercut — CYCLONE HAYMAKER at full meter)
 *   quick tap        -> Enter (confirm / skip cards)
 * Knockdown mashing rides A/B, exactly as the game defines it.
 * Desktop untouched: overlay only builds on touch devices (?touch=1
 * forces it for testing, ?touch=0 disables).
 */
import { TouchController, isTouchDevice } from './gptouch.js';

const params = new URLSearchParams(location.search);
const force = params.get('touch') === '1';

if (isTouchDevice() || force) {
  const TC = new TouchController({
    force,
    zIndex: 1100,
    buttons: [
      { id: 'b', label: 'B', size: 68 },
      { id: 'a', label: 'A', size: 84 },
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
      jab:   { code: 'KeyJ', key: 'j', keyCode: 74 },
      heavy: { code: 'KeyK', key: 'k', keyCode: 75 },
      upper: { code: 'KeyL', key: 'l', keyCode: 76 },
      guard: { code: 'Space', key: ' ', keyCode: 32 },
      dash:  { code: 'ShiftLeft', key: 'Shift', keyCode: 16 },
      accept:{ code: 'Enter', key: 'Enter', keyCode: 13 },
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
    function pulse(name) { drive(name, false, true); }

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

    // ---- tap elsewhere -> Enter ----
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
      pulse('accept');
    }, true);

    // ---- A/B state machines (tap vs hold, A+B chord) ----
    let aDownAt = 0, aFired = false;       // A pressed, jab not yet committed
    let bDownAt = 0, bMode = '';           // '' | 'pending' | 'guard' | 'chord'
    const CHORD_MS = 110, B_HOLD_MS = 220;

    function handleButtons(ti) {
      const now = performance.now();
      // A edge
      if (ti.aPressed) {
        if (ti.b || bMode === 'pending') {
          // A+B chord -> uppercut
          pulse('upper');
          bMode = 'chord';
          aFired = true;
        } else {
          aDownAt = now;
          aFired = false;
        }
      }
      // A held past the chord window with no B -> jab (held)
      if (ti.a && !aFired && aDownAt && now - aDownAt >= CHORD_MS) {
        drive('jab', true, false);
        if (!ti.a) { /* handled below on release */ }
        aFired = true; // jab committed; keep driving while held
      }
      if (ti.a && aFired && bMode !== 'chord') drive('jab', true, false);
      if (!ti.a) {
        if (!aFired && aDownAt && now - aDownAt < CHORD_MS) pulse('jab'); // quick tap
        drive('jab', false, false);
        aDownAt = 0; aFired = false;
      }
      // B edge
      if (ti.bPressed) {
        if (ti.a || (aDownAt && now - aDownAt < CHORD_MS)) {
          pulse('upper');
          bMode = 'chord';
          aFired = true;
          drive('jab', false, false);
        } else {
          bDownAt = now;
          bMode = 'pending';
        }
      }
      if (ti.b && bMode === 'pending' && now - bDownAt >= B_HOLD_MS) {
        bMode = 'guard';
      }
      if (bMode === 'guard') drive('guard', !!ti.b, false);
      if (!ti.b) {
        if (bMode === 'pending') pulse('heavy'); // tap = cross/hook
        if (bMode === 'guard') drive('guard', false, false);
        bMode = '';
        bDownAt = 0;
      }
      drive('upper', false, false);
      drive('heavy', false, false);
      drive('accept', false, false);
    }

    // ---- stick + flick dash ----
    let stickTouchAt = 0, flickFired = false;
    function handleStick(ti) {
      const mag = Math.hypot(ti.x, ti.y);
      const now = performance.now();
      if (mag > 0.2 && stickTouchAt === 0) { stickTouchAt = now; flickFired = false; }
      if (mag <= 0.2) { stickTouchAt = 0; flickFired = false; }
      drive('left',  ti.x < -0.35, false);
      drive('right', ti.x >  0.35, false);
      drive('up',    ti.y < -0.35, false);
      drive('down',  ti.y >  0.35, false);
      // flick: full throw reached fast = slip dash in that direction
      if (!flickFired && stickTouchAt && now - stickTouchAt < 200 && mag > 0.92) {
        pulse('dash');
        flickFired = true;
      }
      drive('dash', false, false);
    }

    (function poll() {
      const ti = TC.getInput();
      handleStick(ti);
      handleButtons(ti);
      requestAnimationFrame(poll);
    })();
  }
}
