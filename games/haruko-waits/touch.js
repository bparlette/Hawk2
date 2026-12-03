/* House touch layer for Haruko Waits (upstream game is keyboard + pointer-lock
 * mouse only, zero native touch support). Translates the standard gptouch
 * overlay into the game's own inputs:
 *   floating stick (left half)  -> W/A/S/D key events (move)
 *   A button (physically left)  -> E (interact / use)
 *   B button                    -> Shift (sprint, hold)
 *   drag on the right half      -> mousemove with movementX/Y (look)
 * Desktop is untouched: TouchController no-ops without touch hardware.
 */
import { TouchController, isTouchDevice } from './gptouch.js';

function key(code, k, down) {
  const ev = new KeyboardEvent(down ? 'keydown' : 'keyup', {
    code, key: k, bubbles: true, cancelable: true,
  });
  // STANDARD PASS: dispatch ONCE, on window only. The upstream input class
  // listens on window; the old window+document double dispatch bubbled the
  // document copy up to window too, so every synthetic key fired TWICE
  // (KeyE emitted 'interact' twice per tap).
  window.dispatchEvent(ev);
}

if (isTouchDevice()) {
  const tc = new TouchController({
    buttons: [{ id: 'b', label: 'RUN' }, { id: 'a', label: 'USE' }],
    zIndex: 1100,
  });

  const held = { KeyW: false, KeyA: false, KeyS: false, KeyD: false, KeyE: false, ShiftLeft: false };
  const KEYS = { KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', KeyE: 'e', ShiftLeft: 'Shift' };
  function set(code, on) {
    if (held[code] === on) return;
    held[code] = on;
    key(code, KEYS[code], on);
  }

  (function poll() {
    const ti = tc.getInput();
    // STANDARD PASS: 0.35 -> 0.15. gptouch already applies the 0.18 deadzone
    // + rescale, so 0.35 stacked to ~47% raw throw before WASD engaged.
    const T = 0.15;
    set('KeyW', ti.y < -T);
    set('KeyS', ti.y > T);
    set('KeyA', ti.x < -T);
    set('KeyD', ti.x > T);
    set('KeyE', !!ti.a);
    set('ShiftLeft', !!ti.b);
    requestAnimationFrame(poll);
  })();

  /* Look-drag: observe pointers that start on the right half (away from the
   * button cluster) and feed their deltas to the game as mouse movement. */
  const drags = new Map();
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return;
    if (e.clientX < innerWidth / 2) return;               // stick territory
    if (e.clientY > innerHeight - 210 && e.clientX > innerWidth - 210) return; // buttons
    drags.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }, { passive: true });
  addEventListener('pointermove', (e) => {
    const d = drags.get(e.pointerId);
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    d.x = e.clientX; d.y = e.clientY;
    if (!dx && !dy) return;
    const ev = new MouseEvent('mousemove', { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY });
    // STANDARD PASS: single dispatch on window (see key() note — the old
    // double dispatch doubled the effective look gain) and gain retuned.
    // Upstream yaw rate is 0.0022 rad per movementX unit at sensitivity 1,
    // so per full-width drag: BEFORE (2 dispatches x 2.2 gain) = ~468 deg at
    // 844px landscape width (~710 deg at 1280px); AFTER (1 x 3.0) = ~319 deg
    // at 844px, ~147 deg at 390px portrait — inside the ~270-360 deg target
    // band for the landscape play orientation.
    Object.defineProperty(ev, 'movementX', { value: dx * 3.0 });
    Object.defineProperty(ev, 'movementY', { value: dy * 3.0 });
    window.dispatchEvent(ev);
  }, { passive: true });
  const endDrag = (e) => drags.delete(e.pointerId);
  addEventListener('pointerup', endDrag, { passive: true });
  addEventListener('pointercancel', endDrag, { passive: true });
}
