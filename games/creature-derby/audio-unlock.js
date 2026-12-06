/**
 * audio-unlock.js — One Stroke Strike standalone audio unlock (wrapper level).
 *
 * Why this exists (diagnosed 2026-12-06, after "no sound or music" on an
 * iPhone): the Godot export's audio pipeline is healthy — measured in
 * Chromium, the AudioContext runs and the title BGM outputs real signal
 * (RMS ~0.05) with zero gestures. iOS Safari is stricter in two ways the
 * bare export never addresses:
 *
 *  1. UNLOCK: an AudioContext created before any user gesture starts
 *     'suspended' on iOS, and WebKit only honours resume() when it is
 *     called from inside a genuine user-gesture handler. In this build
 *     that never happens: Godot's own resume path fires from its engine
 *     loop, and on touch devices every input the engine sees is a
 *     SYNTHETIC KeyboardEvent dispatched by gptouch-bridge.js from an
 *     rAF poll — synthetic events carry no user activation. Every real
 *     tap lands on the full-screen gptouch overlay (z-index 1100) and
 *     never reaches the canvas. Desktop works because a real click
 *     reaches the canvas; the phone never gets its unlock moment.
 *  2. SILENT SWITCH: nothing in the page sets navigator.audioSession,
 *     so on iOS 17+ WebAudio plays in the default (ambient) session and
 *     is muted by the hardware silent switch — the house Miso lesson.
 *     Setting type='playback' makes WebAudio behave like media playback.
 *
 * Fix, entirely in the wrapper (game untouched): this classic script is
 * loaded in <head>, BEFORE the engine's index.js (in <body>), and
 *   - wraps the AudioContext constructors to keep a registry of every
 *     context the engine creates (GodotAudio is closure-scoped in the
 *     export and unreachable from page code, so the registry is the
 *     only handle);
 *   - sets navigator.audioSession.type = 'playback' (guarded);
 *   - on every genuine gesture (capture-phase pointerdown / touchstart /
 *     touchend / mousedown / keydown on window — capture fires inside
 *     the gesture's own call stack, before the overlay consumes it)
 *     calls resume() on every registered context that is not running,
 *     and retries on visibilitychange (iOS 'interrupted' state).
 *
 * window.__audioUnlock { contexts, stats, resumeAll } is exposed for
 * headless verification (test_audio_unlock.py).
 */
(function () {
  'use strict';

  var contexts = [];
  var stats = { gestures: 0, resumeCalls: 0 };

  function setPlaybackSession() {
    try {
      if ('audioSession' in navigator) {
        navigator.audioSession.type = 'playback';
      }
    } catch (e) { /* older iOS / unsupported: ignore */ }
  }
  setPlaybackSession();

  function wrap(name) {
    var Real = window[name];
    if (!Real || Real.__ossAudioWrapped) return;
    function PatchedAudioContext(opts) {
      var ctx = new Real(opts);
      contexts.push(ctx);
      return ctx;
    }
    PatchedAudioContext.prototype = Real.prototype;
    PatchedAudioContext.__ossAudioWrapped = true;
    try { window[name] = PatchedAudioContext; } catch (e) { /* ignore */ }
  }
  wrap('AudioContext');
  wrap('webkitAudioContext');

  function resumeAll() {
    setPlaybackSession();
    for (var i = 0; i < contexts.length; i++) {
      var ctx = contexts[i];
      if (ctx && ctx.state !== 'running') {
        stats.resumeCalls++;
        try {
          var p = ctx.resume();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } catch (e) { /* ignore */ }
      }
    }
  }

  function onGesture() {
    stats.gestures++;
    resumeAll();
  }

  var gestureEvents = ['pointerdown', 'touchstart', 'touchend', 'mousedown', 'keydown'];
  for (var i = 0; i < gestureEvents.length; i++) {
    window.addEventListener(gestureEvents[i], onGesture, { capture: true, passive: true });
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) resumeAll();
  });

  window.__audioUnlock = { contexts: contexts, stats: stats, resumeAll: resumeAll };
})();
