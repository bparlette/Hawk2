/* SnowMusic — a gentle, snowy Christmas music-box loop for Big Snowman.
 *
 * Self-contained WebAudio module. No external files, no samples — everything
 * is synthesized: a music-box/celesta voice (sine fundamental + quiet upper
 * partials, soft exponential decay per note) playing short public-domain
 * carol phrases as a seamless medley, over a very soft warm pad.
 *
 * Melodies (all public-domain compositions):
 *   - "Carol of the Bells" (Leontovych, 1914) — the famous four-note motif
 *   - "Silent Night" (Gruber, 1818)
 *   - "Jingle Bells" chorus (Pierpont, 1857)
 *
 * API:
 *   SnowMusic.attach()    — arm auto-start on the first user gesture
 *   SnowMusic.start()     — start (must be called from/after a user gesture)
 *   SnowMusic.stop()      — stop
 *   SnowMusic.toggle()    — start/stop; returns the new playing state
 *   SnowMusic.isPlaying() — boolean
 *   SnowMusic.state()     — the AudioContext state ('running', 'suspended', …)
 *   SnowMusic.debug()     — { state, scheduledNotes, cycles } for harnesses
 *
 * Mobile rules honored: the AudioContext is created/resumed only inside a
 * user gesture; navigator.audioSession.type is set to 'playback' when
 * available (iOS silent-switch fix); playback resumes on visibilitychange.
 * Scheduling uses a lookahead timer — no per-frame work.
 */
(function () {
  'use strict';

  // ---------- tiny music helpers ----------
  var BPM = 96;                 // gentle; beats are eighth-note-ish units below
  var BEAT = 60 / BPM / 1.6;    // ~0.39 s per unit — slow, snowy
  function mf(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

  // Phrases: [midiNote|null(rest), units]. null = rest.
  // Carol of the Bells motif (E minor): B A B G, stated + varied.
  var CAROL = [
    [71, 1], [69, 1], [71, 1], [67, 1],
    [71, 1], [69, 1], [71, 1], [67, 1],
    [74, 1], [72, 1], [74, 1], [71, 1],
    [71, 1], [69, 1], [71, 1], [67, 1],
    [null, 2]
  ];
  // Silent Night (C major), first phrase + answer.
  var SILENT = [
    [67, 1.5], [69, 0.5], [67, 1], [64, 2],
    [67, 1.5], [69, 0.5], [67, 1], [64, 2],
    [74, 2], [74, 1], [71, 2],
    [72, 2], [72, 1], [64, 2],
    [67, 1.5], [69, 0.5], [67, 1], [69, 1.5], [71, 0.5],
    [72, 1.5], [67, 0.5], [64, 1], [null, 2]
  ];
  // Jingle Bells chorus (C major).
  var JINGLE = [
    [64, 1], [64, 1], [64, 2],
    [64, 1], [64, 1], [64, 2],
    [64, 1], [67, 1], [60, 1.5], [62, 0.5],
    [64, 4],
    [65, 1], [65, 1], [65, 1.5], [65, 0.5],
    [65, 1], [64, 1], [64, 1], [64, 0.5], [64, 0.5],
    [64, 1], [62, 1], [62, 1], [64, 1],
    [62, 2], [67, 2], [null, 2]
  ];
  var PHRASES = [CAROL, SILENT, JINGLE];

  // Warm pad chords (MIDI sets), one per ~2 phrase-lengths, crossfaded.
  var PAD_CHORDS = [
    [48, 52, 55, 59],   // Cmaj7
    [45, 48, 52, 55],   // Am7
    [41, 45, 48, 53],   // Fmaj7
    [43, 47, 50, 53]    // G add — soft dominant warmth
  ];
  var PAD_SECONDS = 16;

  // ---------- state ----------
  var ctx = null;
  var master = null;      // master gain -> destination
  var padGain = null;
  var timer = null;       // lookahead scheduler interval
  var playing = false;
  var attached = false;
  var nextNoteTime = 0;   // ctx time of the next melody event
  var phraseOrder = [0, 1, 2];
  var phraseIdx = 0;      // position within phraseOrder
  var noteIdx = 0;        // position within current phrase
  var cycle = 0;
  var padNextTime = 0;
  var padIdx = 0;
  var padNodes = [];
  var stats = { scheduledNotes: 0, cycles: 0 };

  function ensureContext() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (e) { /* not available — fine */ }
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);
    padGain = ctx.createGain();
    padGain.gain.value = 1.0;
    padGain.connect(master);
    return ctx;
  }

  // ---------- voices ----------
  function musicBox(midi, when, velocity) {
    var f = mf(midi);
    var g = ctx.createGain();
    var peak = 0.5 * velocity;
    g.gain.setValueAtTime(0.0, when);
    g.gain.linearRampToValueAtTime(peak, when + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, when + 1.4);
    g.connect(master);
    // Fundamental + two quiet partials = celesta shimmer.
    var partials = [[1, 1.0], [2, 0.28], [4.01, 0.10]];
    for (var i = 0; i < partials.length; i++) {
      var o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * partials[i][0];
      var og = ctx.createGain();
      og.gain.value = partials[i][1];
      o.connect(og); og.connect(g);
      o.start(when); o.stop(when + 1.5);
    }
    stats.scheduledNotes++;
  }

  function padChord(midiSet, when, dur) {
    for (var i = 0; i < midiSet.length; i++) {
      var o = ctx.createOscillator();
      o.type = i % 2 ? 'triangle' : 'sine';
      o.frequency.value = mf(midiSet[i]);
      o.detune.value = (i - 1.5) * 3; // gentle chorus-y spread
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0, when);
      g.gain.linearRampToValueAtTime(0.028, when + dur * 0.35);
      g.gain.setValueAtTime(0.028, when + dur * 0.65);
      g.gain.linearRampToValueAtTime(0.0, when + dur);
      var flt = ctx.createBiquadFilter();
      flt.type = 'lowpass'; flt.frequency.value = 900;
      o.connect(flt); flt.connect(g); g.connect(padGain);
      o.start(when); o.stop(when + dur + 0.1);
      padNodes.push(o);
    }
  }

  // ---------- scheduler ----------
  function scheduleAhead() {
    if (!playing || !ctx) return;
    var horizon = ctx.currentTime + 0.35;
    while (nextNoteTime < horizon) {
      var phrase = PHRASES[phraseOrder[phraseIdx]];
      var ev = phrase[noteIdx];
      if (ev[0] !== null) {
        // Slight velocity jitter so the loop never feels mechanical.
        var vel = 0.75 + Math.random() * 0.35;
        musicBox(ev[0], Math.max(nextNoteTime, ctx.currentTime + 0.02), vel);
      }
      nextNoteTime += ev[1] * BEAT;
      noteIdx++;
      if (noteIdx >= phrase.length) {
        noteIdx = 0;
        phraseIdx++;
        if (phraseIdx >= phraseOrder.length) {
          phraseIdx = 0;
          cycle++;
          stats.cycles = cycle;
          // Vary the medley order a little each cycle: rotate, and swap
          // the last two phrases every other cycle.
          phraseOrder = [phraseOrder[1], phraseOrder[2], phraseOrder[0]];
          if (cycle % 2 === 0) {
            var t = phraseOrder[1]; phraseOrder[1] = phraseOrder[2]; phraseOrder[2] = t;
          }
        }
      }
    }
    while (padNextTime < horizon) {
      padChord(PAD_CHORDS[padIdx % PAD_CHORDS.length], padNextTime, PAD_SECONDS);
      padIdx++;
      padNextTime += PAD_SECONDS;
    }
  }

  // ---------- public API ----------
  function start() {
    if (!ensureContext()) return false;
    if (ctx.state === 'suspended') { ctx.resume(); }
    if (playing) return true;
    playing = true;
    var now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0.2, now + 1.2); // master ~0.2, fades in
    nextNoteTime = now + 0.1;
    padNextTime = now + 0.05;
    if (timer) clearInterval(timer);
    timer = setInterval(scheduleAhead, 110);
    scheduleAhead();
    return true;
  }

  function stop() {
    playing = false;
    if (timer) { clearInterval(timer); timer = null; }
    if (ctx && master) {
      var now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0, now + 0.4);
      var c = ctx;
      setTimeout(function () { if (!playing && c.state === 'running') c.suspend(); }, 500);
    }
    for (var i = 0; i < padNodes.length; i++) {
      try { padNodes[i].stop(); } catch (e) { /* already stopped */ }
    }
    padNodes = [];
  }

  function onGesture(e) {
    // A tap on the host page's own music button (marked data-snowmusic-ui)
    // must not double-fire: the gesture would start the music and the
    // button's toggle() would immediately stop it again.
    if (e && e.target && e.target.closest && e.target.closest('[data-snowmusic-ui]')) return;
    start();
  }
  function onVisibility() {
    if (!document.hidden && playing && ctx && ctx.state === 'suspended') ctx.resume();
  }

  var SnowMusic = {
    attach: function () {
      if (attached) return;
      attached = true;
      var opts = { once: false, passive: true };
      document.addEventListener('pointerdown', onGesture, opts);
      document.addEventListener('touchstart', onGesture, opts);
      document.addEventListener('keydown', onGesture);
      document.addEventListener('visibilitychange', onVisibility);
    },
    start: start,
    stop: stop,
    toggle: function () {
      if (playing) { stop(); return false; }
      return start();
    },
    isPlaying: function () { return playing; },
    state: function () { return ctx ? ctx.state : 'none'; },
    debug: function () {
      return {
        state: ctx ? ctx.state : 'none',
        playing: playing,
        scheduledNotes: stats.scheduledNotes,
        cycles: stats.cycles
      };
    }
  };

  window.SnowMusic = SnowMusic;
})();
