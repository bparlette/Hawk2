/**
 * CouchControls — Drop-in gamepress-standard mobile touch overlay for EmulatorJS.
 *
 * Verified against EmulatorJS/EmulatorJS/main/data/src/emulator.js (defaultControllers, lines 1385-1445):
 *   DPAD_UP    (4) -> "up arrow"    (ArrowUp,    keyCode 38)
 *   DPAD_DOWN  (5) -> "down arrow"  (ArrowDown,  keyCode 40)
 *   DPAD_LEFT  (6) -> "left arrow"  (ArrowLeft,  keyCode 37)
 *   DPAD_RIGHT (7) -> "right arrow" (ArrowRight, keyCode 39)
 *   BUTTON_1/A (8) -> "z"           (KeyZ,       keyCode 90)
 *   BUTTON_2/B (0) -> "x"           (KeyX,       keyCode 88)
 *   SELECT     (2) -> "v"           (KeyV,       keyCode 86)
 *   START      (3) -> "enter"       (Enter,      keyCode 13)
 *
 * Hide EmulatorJS's built-in virtual gamepad via its supported config:
 *   window.EJS_defaultOptions = { 'virtual-gamepad': 'disabled' };
 *   window.EJS_VirtualGamepadSettings = [];
 */
(function () {
  'use strict';

  const BASE_KEY_MAP = {
    up:     { key: 'ArrowUp',    code: 'ArrowUp',    keyCode: 38 },
    down:   { key: 'ArrowDown',  code: 'ArrowDown',  keyCode: 40 },
    left:   { key: 'ArrowLeft',  code: 'ArrowLeft',  keyCode: 37 },
    right:  { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 },
    a:      { key: 'z',          code: 'KeyZ',       keyCode: 90 },
    b:      { key: 'x',          code: 'KeyX',       keyCode: 88 },
    select: { key: 'v',          code: 'KeyV',       keyCode: 86 },
    start:  { key: 'Enter',      code: 'Enter',      keyCode: 13 },
  };

  function getKeySpec(action, coreOverride, nameOverride) {
    // Core/game-specific 2-button ergonomics:
    // - Super Bomberman (SNES): A = Drop Bomb (SNES A, btn 8), B = Detonate/Special (SNES B, btn 0)
    // - Other SNES action games (TMNT IV, Mega Man X, Contra III, Mario Kart):
    //   A = Jump/Gas (SNES B, btn 0), B = Attack/Shoot/Brake (SNES Y, btn 1)
    const core = coreOverride !== undefined ? coreOverride : window.EJS_core;
    const gameName = nameOverride !== undefined ? nameOverride : window.EJS_gameName;
    if (core === 'snes') {
      const name = String(gameName || '').toLowerCase();
      if (name.includes('bomberman')) {
        if (action === 'a') return { key: 'z', code: 'KeyZ', keyCode: 90, btn: 8 };
        if (action === 'b') return { key: 'x', code: 'KeyX', keyCode: 88, btn: 0 };
      } else {
        if (action === 'a') return { key: 'x', code: 'KeyX', keyCode: 88, btn: 0 };
        if (action === 'b') return { key: 's', code: 'KeyS', keyCode: 83, btn: 1 };
      }
    }
    if (core === 'segaMD') {
      const name = String(gameName || '').toLowerCase();
      if (name.includes('castlevania')) {
        if (action === 'a') return { key: 'z', code: 'KeyZ', keyCode: 90, btn: 8 };
        if (action === 'b') return { key: 's', code: 'KeyS', keyCode: 83, btn: 1 };
      }
    }
    const base = BASE_KEY_MAP[action];
    if (!base) return null;
    const btnMap = { up: 4, down: 5, left: 6, right: 7, a: 8, b: 0, select: 2, start: 3 };
    return Object.assign({ btn: btnMap[action] }, base);
  }

  let audioUnlocked = false;
  let iosSilentBypassDone = false;
  const SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

  function unlockIOSSilentSwitch() {
    if (iosSilentBypassDone) return;
    iosSilentBypassDone = true;
    try {
      const a = document.createElement('audio');
      a.setAttribute('playsinline', '');
      a.setAttribute('webkit-playsinline', '');
      a.src = SILENT_WAV;
      a.volume = 0.01;
      const p = a.play();
      if (p && p.catch) p.catch(() => { iosSilentBypassDone = false; });
    } catch { iosSilentBypassDone = false; }
  }

  function resetAudioUnlock() {
    audioUnlocked = false;
  }
  function autoResumeEmulator() {
    unlockIOSSilentSwitch();
    if (audioUnlocked) return;
    const emus = [];
    if (Array.isArray(window.EJS_emulators) && window.EJS_emulators.length) {
      window.EJS_emulators.forEach((entry) => {
        const e = entry && entry.emu ? entry.emu : entry;
        if (e) emus.push(e);
      });
    } else if (window.EJS_emulator) {
      emus.push(window.EJS_emulator);
    }
    if (!emus.length) return;
    try {
      const ctxs = new Set();
      let anySuspended = false;
      emus.forEach((emu) => {
        const al = emu.Module && emu.Module.AL;
        if (al) {
          if (al.currentCtx && al.currentCtx.audioCtx) ctxs.add(al.currentCtx.audioCtx);
          if (al.contexts) {
            Object.values(al.contexts).forEach((c) => { if (c && c.audioCtx) ctxs.add(c.audioCtx); });
          }
          if (al.currentCtx && al.currentCtx.sources) {
            const list = typeof al.currentCtx.sources.forEach === 'function'
              ? Array.from(al.currentCtx.sources.values ? al.currentCtx.sources.values() : al.currentCtx.sources)
              : Object.values(al.currentCtx.sources);
            list.forEach((src) => {
              if (src && src.gain && src.gain.context) ctxs.add(src.gain.context);
            });
          }
        }
        if (emu.paused && typeof emu.play === 'function') emu.play();
        if (emu.frontend && typeof emu.frontend.closePopup === 'function' && emu.frontend.isPopupOpen && emu.frontend.isPopupOpen()) {
          emu.frontend.closePopup();
        }
      });
      ctxs.forEach((ctx) => {
        try {
          if (ctx && ctx.state === 'suspended') {
            anySuspended = true;
            ctx.resume();
          }
        } catch {}
      });
      if (ctxs.size > 0 && !anySuspended) audioUnlocked = true;
    } catch {}
  }

  function dispatchKey(action, isDown) {
    if (isDown) autoResumeEmulator();
    // Multi-emulator broadcast mode (e.g. 4-CRT Quad Wall): drive all active games simultaneously
    if (Array.isArray(window.EJS_emulators) && window.EJS_emulators.length) {
      const val = isDown ? 1 : 0;
      for (const entry of window.EJS_emulators) {
        if (!entry) continue;
        const emu = entry.emu || entry;
        const gm = emu && emu.gameManager;
        if (!gm || typeof gm.simulateInput !== 'function') continue;
        const spec = getKeySpec(action, entry.core, entry.gameName);
        if (spec && typeof spec.btn === 'number') {
          try { gm.simulateInput(0, spec.btn, val); } catch {}
        }
      }
      return;
    }
    const spec = getKeySpec(action);
    if (!spec) return;
    // Direct EmulatorJS input (100% immune to iOS Safari focus / keyCode quirks)
    const gm = window.EJS_emulator && window.EJS_emulator.gameManager;
    if (gm && typeof gm.simulateInput === 'function' && typeof spec.btn === 'number') {
      gm.simulateInput(0, spec.btn, isDown ? 1 : 0);
      return;
    }
    const type = isDown ? 'keydown' : 'keyup';
    const init = {
      key: spec.key,
      code: spec.code,
      keyCode: spec.keyCode,
      which: spec.keyCode,
      bubbles: true,
      cancelable: true,
    };
    const ev = new KeyboardEvent(type, init);
    // Ensure legacy keyCode/which getters return the exact code for Emscripten/EmulatorJS
    Object.defineProperty(ev, 'keyCode', { get: () => spec.keyCode });
    Object.defineProperty(ev, 'which', { get: () => spec.keyCode });
    // Dispatch on the EmulatorJS canvas/parent so bubbling reaches .ejs_parent, #game, document, and window once.
    const target =
      document.querySelector('.ejs_parent canvas') ||
      document.querySelector('#game canvas') ||
      document.querySelector('.ejs_parent') ||
      document.body ||
      window;
    target.dispatchEvent(ev);
  }

  function isTouchDevice() {
    if (location.search.includes('touch=0')) return false;
    if (location.search.includes('touch=1')) return true;
    return (
      (window.PointerEvent && navigator.maxTouchPoints > 0) ||
      'ontouchstart' in window ||
      (window.matchMedia && window.matchMedia('(any-pointer: coarse)').matches)
    );
  }

  function applyEmulatorJSConfig() {
    window.EJS_defaultOptions = Object.assign({}, window.EJS_defaultOptions || {}, {
      'virtual-gamepad': 'disabled',
      'shader': 'disabled',
      'rewind-enabled': 'disabled',
    });
    window.EJS_VirtualGamepadSettings = [];
  }

  function mount(opts = {}) {
    const force = !!opts.force;
    if (!force && !isTouchDevice()) return null;

    const maxRadius = opts.maxRadius || 56;
    const deadzone = opts.deadzone || 0.20;
    const diagThresh = opts.diagThresh || 0.36;
    const restBottom = opts.restBottom || 134;

    // Build DOM overlay
    const root = document.createElement('div');
    root.className = 'cc-overlay';
    root.innerHTML = `
      <div class="cc-stick-zone" id="cc-stick-zone"></div>
      <div class="cc-stick-base" id="cc-stick-base"><div class="cc-stick-nub" id="cc-stick-nub"></div></div>
      <div class="cc-meta">
        <button type="button" class="cc-btn-pill" data-cc-btn="select">SELECT</button>
        <button type="button" class="cc-btn-pill" data-cc-btn="start">START</button>
      </div>
      <div class="cc-actions">
        <button type="button" class="cc-btn-round cc-btn-b" data-cc-btn="b">B</button>
        <button type="button" class="cc-btn-round cc-btn-a" data-cc-btn="a">A</button>
      </div>
    `;
    document.body.appendChild(root);

    // Unlock iOS Safari & Chrome WebAudio + resume EmulatorJS loop on the very first touch anywhere
    document.addEventListener('touchstart', autoResumeEmulator, { capture: true, passive: true });
    document.addEventListener('touchend', autoResumeEmulator, { capture: true, passive: true });
    document.addEventListener('pointerdown', autoResumeEmulator, { capture: true, passive: true });
    document.addEventListener('pointerup', autoResumeEmulator, { capture: true, passive: true });
    document.addEventListener('click', autoResumeEmulator, { capture: true, passive: true });

    // Block iOS Safari pinch-zoom & double-tap zoom gestures on overlay
    const blockGesture = (e) => e.preventDefault();
    document.addEventListener('gesturestart', blockGesture, { passive: false });
    document.addEventListener('gesturechange', blockGesture, { passive: false });
    root.addEventListener('touchstart', (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
    root.addEventListener('touchmove', (e) => { e.preventDefault(); }, { passive: false });

    const stickZone = root.querySelector('#cc-stick-zone');
    const stickBase = root.querySelector('#cc-stick-base');
    const stickNub = root.querySelector('#cc-stick-nub');

    // Position resting floating stick hint at comfortable bottom-left thumb spot
    function resetStickVisual() {
      const restX = Math.max(76, Math.round(window.innerWidth * 0.20));
      const restY = Math.max(180, window.innerHeight - restBottom);
      stickBase.style.left = `${restX}px`;
      stickBase.style.top = `${restY}px`;
      stickNub.style.transform = 'translate3d(0, 0, 0)';
      stickBase.classList.remove('active');
    }
    resetStickVisual();
    window.addEventListener('resize', () => { if (stickPointerId === null) resetStickVisual(); });

    // Track held keys so we only emit keydown/keyup on state transitions
    const held = { up: false, down: false, left: false, right: false, a: false, b: false, start: false, select: false };
    function setAction(action, active) {
      if (held[action] === active) return;
      held[action] = active;
      dispatchKey(action, active);
    }

    // Floating 8-way joystick (per-pointerId tracking)
    let stickPointerId = null;
    let anchorX = 0, anchorY = 0;

    function updateStick(clientX, clientY) {
      const dx = clientX - anchorX;
      const dy = clientY - anchorY;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, maxRadius);
      const ang = Math.atan2(dy, dx);
      const cx = dist > 0 ? Math.cos(ang) * clamped : 0;
      const cy = dist > 0 ? Math.sin(ang) * clamped : 0;
      stickNub.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(cy)}px, 0)`;

      const nx = cx / maxRadius;
      const ny = cy / maxRadius;
      const mag = Math.hypot(nx, ny);
      if (mag < deadzone) {
        setAction('left', false); setAction('right', false);
        setAction('up', false); setAction('down', false);
      } else {
        setAction('left', nx < -diagThresh);
        setAction('right', nx > diagThresh);
        setAction('up', ny < -diagThresh);
        setAction('down', ny > diagThresh);
      }
    }

    function releaseStick() {
      stickPointerId = null;
      setAction('left', false); setAction('right', false);
      setAction('up', false); setAction('down', false);
      resetStickVisual();
    }

    stickZone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (stickPointerId !== null) return;
      stickPointerId = e.pointerId;
      try { stickZone.setPointerCapture(e.pointerId); } catch {}
      anchorX = e.clientX;
      anchorY = e.clientY;
      stickBase.style.left = `${anchorX}px`;
      stickBase.style.top = `${anchorY}px`;
      stickBase.classList.add('active');
      updateStick(e.clientX, e.clientY);
    });
    stickZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== stickPointerId) return;
      e.preventDefault();
      updateStick(e.clientX, e.clientY);
    });
    stickZone.addEventListener('pointerup', (e) => { if (e.pointerId === stickPointerId) releaseStick(); });
    stickZone.addEventListener('pointercancel', (e) => { if (e.pointerId === stickPointerId) releaseStick(); });

    // Round A/B + START/SELECT buttons (per-pointerId tracking, multi-touch safe!)
    const btnPointers = new Map();
    root.querySelectorAll('[data-cc-btn]').forEach((btn) => {
      const action = btn.dataset.ccBtn;
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        btnPointers.set(e.pointerId, { btn, action });
        try { btn.setPointerCapture(e.pointerId); } catch {}
        btn.classList.add('pressed');
        setAction(action, true);
      });
      const release = (e) => {
        const entry = btnPointers.get(e.pointerId);
        if (!entry) return;
        btnPointers.delete(e.pointerId);
        entry.btn.classList.remove('pressed');
        // Only release key if no other finger is holding the same button
        const stillHeld = [...btnPointers.values()].some((v) => v.action === entry.action);
        if (!stillHeld) setAction(entry.action, false);
      };
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
    });

    return {
      root,
      held,
      KEY_MAP: BASE_KEY_MAP,
      destroy() {
        for (const k of Object.keys(held)) setAction(k, false);
        root.remove();
      },
    };
  }

  window.CouchControls = { mount, applyEmulatorJSConfig, isTouchDevice, resetAudioUnlock, autoResumeEmulator, dispatchKey, KEY_MAP: BASE_KEY_MAP };
})();
