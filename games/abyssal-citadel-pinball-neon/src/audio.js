// Procedural Solaris Cathedral WebAudio Synthesizer (3 Synth Flavours)
// Modes:
//   'cathedral' — Moth's ASMR pipe-organ, wooden knocks, bronze bells, glass chimes, room air & roll bed
//   '8bit'      — Crisp square-wave, triangle-bass & retro noise-channel chiptune synthesis
//   '16bit'     — Warm 2-operator FM synthesis (modulator -> carrier frequency) for glossy 16-bit timbres

const TIER_ROOT_MIDI = [38, 40, 42, 43, 45, 47, 48, 50, 52, 55]; // D2 -> G3 gradual ascent
const LYDIAN_SCALE = [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19];
const MAJOR_SPARKLE_SCALE = [0, 4, 7, 11, 12, 14, 16, 19, 24];

function midiToHz(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.mode = 'cathedral'; // 'cathedral' | '8bit' | '16bit'
    try {
      const savedMode = typeof localStorage !== 'undefined' ? localStorage.getItem('abyssal.soundMode') : null;
      if (savedMode === 'cathedral' || savedMode === '8bit' || savedMode === '16bit') this.mode = savedMode;
    } catch {
      // ignore storage errors
    }
    this.starShimmer = false;
    this._starLoopTimer = null;
    this._starStep = 0;
    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.droneSub = null;
    this.droneFilter = null;
    this.droneGain = null;
    this.noiseBuf = null;
    this.bumperStep = 0;
    this.currentTier = 1;
    this.rollGain = null;
    this.rollFilter = null;

    this.stats = {
      flipper: 0, bumper: 0, sling: 0, spinner: 0, drop: 0, kickback: 0,
      gateHit: 0, gateBreak: 0, climb: 0, roll: 0, target: 0, bash: 0,
      captive: 0, tierShift: 0, launch: 0, tube: 0, tunnel: 0, saucer: 0, skill: 0, fanfare: 0,
      warpGlide: 0, ringChime: 0, ringRun: 0, springBoing: 0, cubePop: 0, secretWarp: 0, starShimmer: 0,
      organScale: 0, organChord: 0, organPipe: 0, pipeSlide: 0, coinCube: 0, starLoopNotes: 0,
    };
    this.modeStats = {
      cathedral: 0,
      '8bit': 0,
      '16bit': 0,
    };
  }

  _mark(key) {
    if (key in this.stats) this.stats[key]++;
    this.modeStats[this.mode] = (this.modeStats[this.mode] || 0) + 1;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.42;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.22;

      this.master.connect(comp);
      comp.connect(this.ctx.destination);

      this.buildNoiseBuffer();
      this.initAmbientDrone();
      this.initRollLoop();
      this.setMode(this.mode);
      this.setTier(this.currentTier);
    } catch (_) {
      this.ctx = null;
    }
  }

  buildNoiseBuffer() {
    const len = this.ctx.sampleRate * 1.5;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
  }

  initAmbientDrone() {
    const ctx = this.ctx;
    this.droneFilter = ctx.createBiquadFilter();
    this.droneFilter.type = 'lowpass';
    this.droneFilter.frequency.value = 280;
    this.droneFilter.Q.value = 1.6;

    this.droneGain = ctx.createGain();
    this.droneGain.gain.value = 0.085;

    this.droneOsc1 = ctx.createOscillator();
    this.droneOsc2 = ctx.createOscillator();
    this.droneSub = ctx.createOscillator();

    this.droneOsc1.type = 'sawtooth';
    this.droneOsc2.type = 'triangle';
    this.droneSub.type = 'sine';
    this.droneOsc2.detune.value = 6;

    const g1 = ctx.createGain(); g1.gain.value = 0.28;
    const g2 = ctx.createGain(); g2.gain.value = 0.34;
    const gSub = ctx.createGain(); gSub.gain.value = 0.42;

    this.droneOsc1.connect(g1); g1.connect(this.droneFilter);
    this.droneOsc2.connect(g2); g2.connect(this.droneFilter);
    this.droneSub.connect(gSub); gSub.connect(this.droneFilter);
    this.droneFilter.connect(this.droneGain);
    this.droneGain.connect(this.master);

    this.droneOsc1.start();
    this.droneOsc2.start();
    this.droneSub.start();

    if (this.noiseBuf) {
      const air = ctx.createBufferSource();
      air.buffer = this.noiseBuf;
      air.loop = true;
      const airFlt = ctx.createBiquadFilter();
      airFlt.type = 'bandpass';
      airFlt.frequency.value = 480;
      airFlt.Q.value = 0.6;
      const airGain = ctx.createGain();
      airGain.gain.value = 0.011;
      air.connect(airFlt); airFlt.connect(airGain); airGain.connect(this.master);
      air.start();
    }
  }

  initRollLoop() {
    const ctx = this.ctx;
    if (!this.noiseBuf) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    this.rollFilter = ctx.createBiquadFilter();
    this.rollFilter.type = 'lowpass';
    this.rollFilter.frequency.value = 150;
    this.rollGain = ctx.createGain();
    this.rollGain.gain.value = 0;
    src.connect(this.rollFilter); this.rollFilter.connect(this.rollGain); this.rollGain.connect(this.master);
    src.start();
  }

  setMode(mode) {
    if (mode !== 'cathedral' && mode !== '8bit' && mode !== '16bit') return;
    this.mode = mode;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('abyssal.soundMode', mode);
      }
    } catch {
      // ignore
    }
    if (!this.ctx || !this.droneOsc1) return;
    const t = this.ctx.currentTime;
    if (mode === '8bit') {
      this.droneOsc1.type = 'square';
      this.droneOsc2.type = 'triangle';
      this.droneGain.gain.setTargetAtTime(0.048, t, 0.12);
      this.droneFilter.frequency.setTargetAtTime(620, t, 0.12);
    } else if (mode === '16bit') {
      this.droneOsc1.type = 'triangle';
      this.droneOsc2.type = 'sine';
      this.droneGain.gain.setTargetAtTime(0.068, t, 0.12);
      this.droneFilter.frequency.setTargetAtTime(420, t, 0.12);
    } else {
      this.droneOsc1.type = 'sawtooth';
      this.droneOsc2.type = 'triangle';
      this.droneGain.gain.setTargetAtTime(0.085, t, 0.15);
      this.droneFilter.frequency.setTargetAtTime(240 + this.currentTier * 56, t, 0.15);
    }
  }

  setStarShimmer(active) {
    this.starShimmer = !!active;
    if (this.starShimmer && this.ctx && !this.muted) {
      this.stats.starShimmer++;
      this._playSparkleBurst(this.ctx.currentTime);
      this.startStarLoop();
    } else {
      this.stopStarLoop();
    }
  }

  updateRoll(speed) {
    if (!this.ctx || !this.rollGain) return;
    const t = this.ctx.currentTime;
    const k = Math.max(0, Math.min(1, (speed - 70) / 1250));
    this.rollGain.gain.setTargetAtTime(this.muted ? 0 : k * 0.055, t, 0.07);
    this.rollFilter.frequency.setTargetAtTime(140 + k * 520, t, 0.09);
    if (speed > 220) this.stats.roll++;
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.muted) {
      this.stopStarLoop();
    } else if (this.starShimmer && this.ctx) {
      this.startStarLoop();
    }
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.04);
    }
  }

  setTier(tier) {
    this.currentTier = Math.max(1, Math.min(10, tier));
    if (!this.ctx || !this.droneOsc1) return;
    const t = this.ctx.currentTime;
    const rootMidi = TIER_ROOT_MIDI[this.currentTier - 1];
    this.droneOsc1.frequency.setTargetAtTime(midiToHz(rootMidi + 12), t, 0.45);
    this.droneOsc2.frequency.setTargetAtTime(midiToHz(rootMidi + 19), t, 0.45);
    this.droneSub.frequency.setTargetAtTime(midiToHz(rootMidi), t, 0.45);
    if (this.mode === 'cathedral') {
      this.droneFilter.frequency.setTargetAtTime(240 + this.currentTier * 56, t, 0.5);
    }
  }

  // ---- Shared 8-Bit & 16-Bit FM Synthesis Primitives ----
  _play8BitTone({ freq, endFreq = null, dur = 0.12, amp = 0.16, type = 'square', startTime = null }) {
    const ctx = this.ctx;
    const t = startTime ?? ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (endFreq !== null) {
      o.frequency.exponentialRampToValueAtTime(Math.max(28, endFreq), t + dur * 0.9);
    }
    g.gain.setValueAtTime(amp, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  _play8BitNoise({ dur = 0.08, amp = 0.16, hp = 1100, startTime = null }) {
    if (!this.noiseBuf) return;
    const ctx = this.ctx;
    const t = startTime ?? ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.value = hp;
    const g = ctx.createGain();
    g.gain.setValueAtTime(amp, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(t); src.stop(t + dur + 0.02);
  }

  _playFM({ carrierHz, endCarrierHz = null, modRatio = 2.0, modIndex = 220, dur = 0.25, amp = 0.22, startTime = null }) {
    const ctx = this.ctx;
    const t = startTime ?? ctx.currentTime;
    const car = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const env = ctx.createGain();

    car.type = 'sine';
    mod.type = 'sine';
    car.frequency.setValueAtTime(carrierHz, t);
    mod.frequency.setValueAtTime(carrierHz * modRatio, t);
    if (endCarrierHz !== null) {
      car.frequency.exponentialRampToValueAtTime(Math.max(30, endCarrierHz), t + dur * 0.9);
      mod.frequency.exponentialRampToValueAtTime(Math.max(40, endCarrierHz * modRatio), t + dur * 0.9);
    }

    modGain.gain.setValueAtTime(modIndex, t);
    modGain.gain.exponentialRampToValueAtTime(Math.max(4, modIndex * 0.12), t + dur);

    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(amp, t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.001, t + dur);

    mod.connect(modGain);
    modGain.connect(car.frequency);
    car.connect(env);
    env.connect(this.master);

    car.start(t); mod.start(t);
    car.stop(t + dur + 0.03); mod.stop(t + dur + 0.03);
  }

  _playSparkleBurst(startTime) {
    const ctx = this.ctx;
    const t = startTime ?? ctx.currentTime;
    const notes = [72, 76, 79, 83, 84, 88];
    notes.forEach((m, i) => {
      const hz = midiToHz(m);
      const st = t + i * 0.042;
      if (this.mode === '8bit') {
        this._play8BitTone({ freq: hz, dur: 0.14, amp: 0.11, type: 'square', startTime: st });
      } else if (this.mode === '16bit') {
        this._playFM({ carrierHz: hz, modRatio: 3.5, modIndex: 180, dur: 0.22, amp: 0.14, startTime: st });
      } else {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.11, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.28);
        o.connect(g); g.connect(this.master);
        o.start(st); o.stop(st + 0.3);
      }
    });
  }

  // ---- Core Pinball Event SFX (All 3 Modes: Cathedral ASMR / 8-Bit / 16-Bit FM) ----
  playFlipper(up = true) {
    if (!this.ctx || this.muted) return;
    this._mark('flipper');
    const ctx = this.ctx;
    const t = ctx.currentTime;

    if (this.mode === '8bit') {
      this._play8BitTone({ freq: up ? 240 : 120, endFreq: up ? 75 : 55, dur: up ? 0.065 : 0.045, amp: up ? 0.16 : 0.09, type: 'square' });
      this._play8BitNoise({ dur: 0.025, amp: 0.09, hp: 1600 });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: up ? 210 : 110, endCarrierHz: up ? 64 : 46, modRatio: 1.5, modIndex: 280, dur: up ? 0.08 : 0.05, amp: up ? 0.24 : 0.12 });
      return;
    }

    if (this.noiseBuf) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      n.playbackRate.value = 0.9 + Math.random() * 0.25;
      const nf = ctx.createBiquadFilter();
      nf.type = 'bandpass';
      nf.frequency.value = 1750;
      nf.Q.value = 1.1;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(up ? 0.20 : 0.10, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.032);
      n.connect(nf); nf.connect(ng); ng.connect(this.master);
      n.start(t); n.stop(t + 0.04);
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.detune.value = (Math.random() - 0.5) * 55;
    if (up) {
      osc.frequency.setValueAtTime(175, t);
      osc.frequency.exponentialRampToValueAtTime(54, t + 0.065);
      gain.gain.setValueAtTime(0.32, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    } else {
      osc.frequency.setValueAtTime(94, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.04);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    }
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  playBumper(tier = this.currentTier, intensity = 1) {
    if (!this.ctx || this.muted) return;
    this._mark('bumper');
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const scale = this.starShimmer ? MAJOR_SPARKLE_SCALE : LYDIAN_SCALE;
    const root = TIER_ROOT_MIDI[Math.max(0, Math.min(9, tier - 1))] + (this.starShimmer ? 36 : 24);
    const interval = scale[this.bumperStep % scale.length];
    this.bumperStep++;
    const hz = midiToHz(root + interval) * (1 + (Math.random() - 0.5) * 0.05);
    if (this.starShimmer) this.stats.starShimmer++;

    if (this.mode === '8bit') {
      this._play8BitTone({ freq: hz, endFreq: hz * 1.18, dur: 0.14, amp: 0.16, type: 'square' });
      if (this.starShimmer) {
        this._play8BitTone({ freq: hz * 1.5, dur: 0.12, amp: 0.11, type: 'triangle', startTime: t + 0.04 });
      }
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: hz, modRatio: 3.5, modIndex: 310, dur: 0.28, amp: 0.22, startTime: t });
      if (this.starShimmer) {
        this._playFM({ carrierHz: hz * 1.498, modRatio: 2.0, modIndex: 180, dur: 0.24, amp: 0.14, startTime: t + 0.045 });
      }
      return;
    }

    const knock = ctx.createOscillator();
    const kg = ctx.createGain();
    knock.type = 'triangle';
    knock.frequency.setValueAtTime(185 + Math.random() * 65, t);
    knock.frequency.exponentialRampToValueAtTime(85, t + 0.06);
    kg.gain.setValueAtTime(0.15 * intensity, t);
    kg.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    knock.connect(kg); kg.connect(this.master);
    knock.start(t); knock.stop(t + 0.08);

    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(hz, t);
    o2.frequency.setValueAtTime(hz * (this.starShimmer ? 2.0 : 2.41), t);

    const amp = Math.min(0.45, 0.24 + intensity * 0.14);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);

    const g2 = ctx.createGain();
    g2.gain.value = 0.24;
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(this.master);
    o1.start(t); o2.start(t);
    o1.stop(t + 0.38); o2.stop(t + 0.3);

    if (this.starShimmer) {
      const sp = ctx.createOscillator();
      const sg = ctx.createGain();
      sp.type = 'sine';
      sp.frequency.setValueAtTime(hz * 1.5, t + 0.04);
      sg.gain.setValueAtTime(0.10, t + 0.04);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      sp.connect(sg); sg.connect(this.master);
      sp.start(t + 0.04); sp.stop(t + 0.28);
    }
  }

  playSpinnerTick(speedRatio = 0.6) {
    if (!this.ctx || this.muted) return;
    this._mark('spinner');
    const baseHz = 950 + Math.min(1, speedRatio) * 650;
    if (this.mode === '8bit') {
      this._play8BitTone({ freq: baseHz, endFreq: 520, dur: 0.032, amp: 0.09, type: 'square' });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: baseHz, endCarrierHz: 520, modRatio: 3.0, modIndex: 140, dur: 0.04, amp: 0.11 });
      return;
    }
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(baseHz, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.025);
    g.gain.setValueAtTime(0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.035);
  }

  playDropTarget(complete = false) {
    if (!this.ctx || this.muted) return;
    this._mark('drop');
    if (this.mode === '8bit') {
      this._play8BitTone({ freq: complete ? 587 : 310, endFreq: complete ? 1046 : 160, dur: complete ? 0.18 : 0.08, amp: 0.16, type: 'square' });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: complete ? 587 : 310, endCarrierHz: complete ? 1174 : 155, modRatio: 2.0, modIndex: 320, dur: complete ? 0.24 : 0.10, amp: 0.20 });
      return;
    }
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(complete ? 520 : 280, t);
    o.frequency.exponentialRampToValueAtTime(complete ? 880 : 120, t + (complete ? 0.18 : 0.08));
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (complete ? 0.2 : 0.09));
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.21);
  }

  playKickback() {
    if (!this.ctx || this.muted) return;
    this._mark('kickback');
    if (this.mode === '8bit') {
      this._play8BitTone({ freq: 180, endFreq: 760, dur: 0.18, amp: 0.20, type: 'square' });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: 165, endCarrierHz: 720, modRatio: 2.5, modIndex: 380, dur: 0.20, amp: 0.24 });
      return;
    }
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(620, t + 0.14);
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.19);
  }

  playWireformRoll() {
    if (!this.ctx || this.muted) return;
    this._mark('tube');
    if (this.mode === '8bit') {
      const t = this.ctx.currentTime;
      [440, 554, 659, 880].forEach((hz, i) => {
        this._play8BitTone({ freq: hz, dur: 0.11, amp: 0.11, type: 'triangle', startTime: t + i * 0.07 });
      });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: 420, endCarrierHz: 840, modRatio: 1.5, modIndex: 180, dur: 0.45, amp: 0.17 });
      return;
    }
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(420, t);
    o.frequency.linearRampToValueAtTime(680, t + 0.25);
    o.frequency.linearRampToValueAtTime(340, t + 0.55);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.14, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.58);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.6);
  }

  playTunnelSubway() {
    if (!this.ctx || this.muted || !this.noiseBuf) return;
    this._mark('tunnel');
    if (this.mode === '8bit') {
      this._play8BitTone({ freq: 240, endFreq: 82, dur: 0.38, amp: 0.15, type: 'triangle' });
      this._play8BitNoise({ dur: 0.25, amp: 0.08, hp: 500 });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: 220, endCarrierHz: 95, modRatio: 0.5, modIndex: 280, dur: 0.48, amp: 0.20 });
      return;
    }
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(320, t);
    flt.frequency.exponentialRampToValueAtTime(110, t + 0.55);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.01, t);
    g.gain.linearRampToValueAtTime(0.28, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(t); src.stop(t + 0.64);
  }

  playCaptiveHit(hitSwitch = false) {
    if (!this.ctx || this.muted) return;
    this._mark('captive');
    if (this.mode === '8bit') {
      this._play8BitTone({ freq: hitSwitch ? 1320 : 580, endFreq: hitSwitch ? 880 : 280, dur: 0.13, amp: 0.15, type: 'square' });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: hitSwitch ? 1320 : 580, endCarrierHz: hitSwitch ? 940 : 280, modRatio: 3.5, modIndex: 340, dur: 0.18, amp: 0.20 });
      return;
    }
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(hitSwitch ? 1480 : 620, t);
    o.frequency.exponentialRampToValueAtTime(hitSwitch ? 960 : 280, t + 0.12);
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.15);
  }

  playBashToy(isBell = false) {
    if (!this.ctx || this.muted) return;
    this._mark('bash');
    const partials = isBell ? [440, 659, 880] : [220, 330, 550];
    if (this.mode === '8bit') {
      const t = this.ctx.currentTime;
      partials.forEach((hz, idx) => {
        this._play8BitTone({ freq: hz, dur: 0.2, amp: 0.13 / (idx + 1), type: 'square', startTime: t + idx * 0.025 });
      });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: partials[0], modRatio: isBell ? 3.5 : 1.414, modIndex: 380, dur: isBell ? 0.55 : 0.28, amp: 0.22 });
      return;
    }
    const ctx = this.ctx;
    const t = ctx.currentTime;
    partials.forEach((hz, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = isBell ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(hz, t);
      g.gain.setValueAtTime(0.16 / (idx + 1), t);
      g.gain.exponentialRampToValueAtTime(0.001, t + (isBell ? 0.65 : 0.26));
      o.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + (isBell ? 0.68 : 0.28));
    });
  }

  playSkillShot() {
    if (!this.ctx || this.muted) return;
    this._mark('skill');
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((hz, idx) => {
      const st = t + idx * 0.045;
      if (this.mode === '8bit') {
        this._play8BitTone({ freq: hz, dur: 0.18, amp: 0.15, type: 'square', startTime: st });
      } else if (this.mode === '16bit') {
        this._playFM({ carrierHz: hz, modRatio: 2.0, modIndex: 240, dur: 0.30, amp: 0.19, startTime: st });
      } else {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.22, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.35);
        o.connect(g); g.connect(this.master);
        o.start(st); o.stop(st + 0.37);
      }
    });
  }

  playSling() {
    if (!this.ctx || this.muted) return;
    this._mark('sling');
    if (this.mode === '8bit') {
      this._play8BitTone({ freq: 300, endFreq: 110, dur: 0.10, amp: 0.14, type: 'square' });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: 260, endCarrierHz: 110, modRatio: 1.5, modIndex: 280, dur: 0.12, amp: 0.19 });
      return;
    }
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.11);
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(1400, t);
    flt.frequency.exponentialRampToValueAtTime(320, t + 0.11);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(flt); flt.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + 0.13);
  }

  playLaunch(power = 0.8) {
    if (!this.ctx || this.muted) return;
    this._mark('launch');
    if (this.mode === '8bit') {
      this._play8BitTone({ freq: 220, endFreq: 780 + power * 360, dur: 0.22, amp: 0.18, type: 'square' });
      this._play8BitNoise({ dur: 0.16, amp: 0.12, hp: 900 });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: 190, endCarrierHz: 680 + power * 320, modRatio: 2.0, modIndex: 360, dur: 0.24, amp: 0.23 });
      return;
    }
    if (!this.noiseBuf) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.Q.value = 3.2;
    flt.frequency.setValueAtTime(260, t);
    flt.frequency.exponentialRampToValueAtTime(1200 + power * 800, t + 0.22);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(t); src.stop(t + 0.26);
  }

  playTubeRide(durSec = 0.65) {
    if (!this.ctx || this.muted) return;
    this._mark('tube');
    if (this.mode === '8bit') {
      this._play8BitTone({ freq: 340, endFreq: 1240, dur: Math.min(0.45, durSec), amp: 0.14, type: 'triangle' });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: 320, endCarrierHz: 1080, modRatio: 1.5, modIndex: 220, dur: Math.min(0.55, durSec), amp: 0.18 });
      return;
    }
    if (!this.noiseBuf) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.Q.value = 5.5;
    flt.frequency.setValueAtTime(320, t);
    flt.frequency.exponentialRampToValueAtTime(1950, t + durSec * 0.85);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.01, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + durSec);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(t); src.stop(t + durSec + 0.05);
  }

  playSaucerCapture() {
    if (!this.ctx || this.muted) return;
    this._mark('saucer');
    if (this.mode === '8bit') {
      this._play8BitTone({ freq: 260, endFreq: 720, dur: 0.28, amp: 0.14, type: 'square' });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: 240, endCarrierHz: 680, modRatio: 2.0, modIndex: 210, dur: 0.34, amp: 0.19 });
      return;
    }
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(660, t + 0.36);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.4);
  }

  playBarrierCrack() {
    if (!this.ctx || this.muted) return;
    this._mark('gateHit');
    const gRoot = TIER_ROOT_MIDI[Math.max(0, Math.min(9, this.currentTier - 1))] + 36;
    const ctx = this.ctx;
    const t = ctx.currentTime;

    if (this.mode === '8bit') {
      [0, 4, 7].forEach((iv, i) => {
        this._play8BitTone({ freq: midiToHz(gRoot + iv), dur: 0.14, amp: 0.13, type: 'square', startTime: t + i * 0.032 });
      });
      this._play8BitNoise({ dur: 0.12, amp: 0.15, hp: 1600 });
      return;
    }
    if (this.mode === '16bit') {
      [0, 4, 7].forEach((iv, i) => {
        this._playFM({ carrierHz: midiToHz(gRoot + iv), modRatio: 3.5, modIndex: 280, dur: 0.22, amp: 0.16, startTime: t + i * 0.032 });
      });
      return;
    }

    [0, 4, 7].forEach((iv, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      const st = t + i * 0.032;
      o.frequency.setValueAtTime(midiToHz(gRoot + iv) * (1 + (Math.random() - 0.5) * 0.02), st);
      g.gain.setValueAtTime(0.10, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.24);
      o.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + 0.26);
    });
    [1180, 1740, 2320].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t + i * 0.015);
      o.frequency.exponentialRampToValueAtTime(f * 0.72, t + i * 0.015 + 0.14);
      g.gain.setValueAtTime(0.16, t + i * 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.015 + 0.16);
      o.connect(g); g.connect(this.master);
      o.start(t + i * 0.015); o.stop(t + i * 0.015 + 0.17);
    });
  }

  playBarrierShatter() {
    if (!this.ctx || this.muted) return;
    this._mark('gateBreak');
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];

    if (this.mode === '8bit') {
      notes.forEach((hz, idx) => {
        this._play8BitTone({ freq: hz, dur: 0.22, amp: 0.16, type: 'square', startTime: t + idx * 0.03 });
      });
      this._play8BitNoise({ dur: 0.24, amp: 0.20, hp: 1400 });
      return;
    }
    if (this.mode === '16bit') {
      const deepHz = midiToHz(TIER_ROOT_MIDI[Math.max(0, Math.min(9, this.currentTier - 1))] + 12);
      this._playFM({ carrierHz: deepHz, modRatio: 2.76, modIndex: 420, dur: 1.0, amp: 0.26 });
      notes.forEach((hz, idx) => {
        this._playFM({ carrierHz: hz, modRatio: 3.5, modIndex: 260, dur: 0.35, amp: 0.16, startTime: t + idx * 0.028 });
      });
      return;
    }

    const deepHz = midiToHz(TIER_ROOT_MIDI[Math.max(0, Math.min(9, this.currentTier - 1))] + 12);
    [[1, 0.30, 1.5], [2.76, 0.10, 0.9], [5.4, 0.045, 0.5]].forEach(([mult, amp, dur]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 1100;
      o.type = 'sine';
      o.frequency.setValueAtTime(deepHz * mult, t);
      g.gain.setValueAtTime(amp, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(f); f.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + dur + 0.05);
    });
    [2350, 3160, 4180].forEach((hz, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      const st = t + 0.05 + i * 0.045;
      o.frequency.setValueAtTime(hz * (1 + (Math.random() - 0.5) * 0.03), st);
      g.gain.setValueAtTime(0.045, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.85);
      o.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + 0.9);
    });
    notes.forEach((hz, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      const st = t + idx * 0.028;
      o.frequency.setValueAtTime(hz, st);
      g.gain.setValueAtTime(0.22, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.48);
      o.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + 0.5);
    });
    if (this.noiseBuf) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const flt = ctx.createBiquadFilter();
      flt.type = 'highpass';
      flt.frequency.value = 1800;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.28, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      n.connect(flt); flt.connect(ng); ng.connect(this.master);
      n.start(t); n.stop(t + 0.26);
    }
  }

  playClimb(tier = this.currentTier) {
    if (!this.ctx || this.muted) return;
    this._mark('climb');
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const root = TIER_ROOT_MIDI[Math.max(0, Math.min(9, tier - 1))] + 24;

    if (this.mode === '8bit') {
      [0, 4, 7, 12].forEach((iv, i) => {
        this._play8BitTone({ freq: midiToHz(root + iv), dur: 0.16, amp: 0.13, type: 'square', startTime: t + i * 0.05 });
      });
      return;
    }
    if (this.mode === '16bit') {
      [0, 4, 7, 12].forEach((iv, i) => {
        this._playFM({ carrierHz: midiToHz(root + iv), modRatio: 2.0, modIndex: 200, dur: 0.28, amp: 0.16, startTime: t + i * 0.05 });
      });
      return;
    }

    if (this.noiseBuf) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 2.4;
      f.frequency.setValueAtTime(360, t);
      f.frequency.exponentialRampToValueAtTime(2350, t + 0.62);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.15, t + 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
      n.connect(f); f.connect(g); g.connect(this.master);
      n.start(t); n.stop(t + 0.75);
    }
    [0, 4, 7, 12].forEach((iv, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      const st = t + 0.06 + i * 0.055;
      o.frequency.setValueAtTime(midiToHz(root + iv), st);
      g.gain.setValueAtTime(0.11, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.42);
      o.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + 0.45);
    });
  }

  playTierShift(newTier, up = true) {
    if (!this.ctx || this.muted) return;
    this._mark('tierShift');
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const root = TIER_ROOT_MIDI[Math.max(0, Math.min(9, newTier - 1))] + 24;
    const chord = up ? [0, 4, 7, 11] : [7, 4, 0];

    if (this.mode === '8bit') {
      chord.forEach((iv, i) => {
        this._play8BitTone({ freq: midiToHz(root + iv), dur: 0.16, amp: 0.13, type: 'square', startTime: t + i * 0.045 });
      });
      return;
    }
    if (this.mode === '16bit') {
      chord.forEach((iv, i) => {
        this._playFM({ carrierHz: midiToHz(root + iv), modRatio: 2.0, modIndex: 190, dur: 0.34, amp: 0.17, startTime: t + i * 0.045 });
      });
      return;
    }

    chord.forEach((iv, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      const st = t + i * 0.05;
      o.frequency.setValueAtTime(midiToHz(root + iv), st);
      g.gain.setValueAtTime(up ? 0.17 : 0.11, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + (up ? 0.52 : 0.32));
      o.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + 0.55);
    });
  }

  playTarget(idx = 0) {
    if (!this.ctx || this.muted) return;
    this._mark('target');
    const scale = this.starShimmer ? MAJOR_SPARKLE_SCALE : LYDIAN_SCALE;
    const root = TIER_ROOT_MIDI[this.currentTier - 1] + 36;
    const hz = midiToHz(root + scale[idx % scale.length]);
    if (this.starShimmer) this.stats.starShimmer++;

    if (this.mode === '8bit') {
      this._play8BitTone({ freq: hz, dur: 0.14, amp: 0.13, type: 'square' });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: hz, modRatio: 3.0, modIndex: 210, dur: 0.22, amp: 0.18 });
      return;
    }
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = this.starShimmer ? 'sine' : 'triangle';
    o.frequency.setValueAtTime(hz, t);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.25);
  }

  playJackpotFanfare() {
    if (!this.ctx || this.muted) return;
    this._mark('fanfare');
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const arp = [60, 64, 67, 71, 72, 76, 79, 84];
    arp.forEach((m, i) => {
      const st = t + i * 0.065;
      const hz = midiToHz(m);
      if (this.mode === '8bit') {
        this._play8BitTone({ freq: hz, dur: 0.22, amp: 0.15, type: 'square', startTime: st });
      } else if (this.mode === '16bit') {
        this._playFM({ carrierHz: hz, modRatio: 2.0, modIndex: 250, dur: 0.42, amp: 0.20, startTime: st });
      } else {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.24, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.65);
        o.connect(g); g.connect(this.master);
        o.start(st); o.stop(st + 0.68);
      }
    });
  }

  // ---- OPUS-HOMAGE New Feature Procedural SFX Across All 3 Modes ----
  playWarpGlide() {
    if (!this.ctx || this.muted) return;
    this._mark('warpGlide');
    const ctx = this.ctx;
    const t = ctx.currentTime;

    if (this.mode === '8bit') {
      // Classic 3-step descending then rising warp pulse glide
      const seq = [640, 480, 320, 480, 680, 920];
      seq.forEach((hz, i) => {
        this._play8BitTone({ freq: hz, dur: 0.085, amp: 0.14, type: 'square', startTime: t + i * 0.065 });
      });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: 680, endCarrierHz: 260, modRatio: 1.5, modIndex: 260, dur: 0.22, amp: 0.19, startTime: t });
      this._playFM({ carrierHz: 260, endCarrierHz: 860, modRatio: 2.0, modIndex: 240, dur: 0.30, amp: 0.21, startTime: t + 0.21 });
      return;
    }

    // Cathedral crystal-flute warp glide (descending into crypt resonance, then sweeping up)
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = 640;
    flt.Q.value = 2.0;
    o.type = 'triangle';
    o.frequency.setValueAtTime(660, t);
    o.frequency.exponentialRampToValueAtTime(240, t + 0.21);
    o.frequency.exponentialRampToValueAtTime(840, t + 0.52);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
    o.connect(flt); flt.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.58);
  }

  playRingChime(idx = 0) {
    if (!this.ctx || this.muted) return;
    this._mark('ringChime');
    const ringNotes = [72, 74, 76, 79, 81, 83, 84, 88];
    const hz = midiToHz(ringNotes[idx % ringNotes.length]);
    const t = this.ctx.currentTime;

    if (this.mode === '8bit') {
      this._play8BitTone({ freq: hz, dur: 0.075, amp: 0.13, type: 'square', startTime: t });
      this._play8BitTone({ freq: hz * 1.5, dur: 0.11, amp: 0.11, type: 'square', startTime: t + 0.045 });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: hz, modRatio: 3.5, modIndex: 240, dur: 0.18, amp: 0.18, startTime: t });
      this._playFM({ carrierHz: hz * 1.5, modRatio: 2.0, modIndex: 180, dur: 0.20, amp: 0.14, startTime: t + 0.04 });
      return;
    }

    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o1.type = 'sine'; o2.type = 'sine';
    o1.frequency.setValueAtTime(hz, t);
    o2.frequency.setValueAtTime(hz * 1.5, t + 0.035);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    o1.connect(g); o2.connect(g); g.connect(this.master);
    o1.start(t); o2.start(t + 0.035);
    o1.stop(t + 0.28); o2.stop(t + 0.28);
  }

  playRingRunBonus() {
    if (!this.ctx || this.muted) return;
    this._mark('ringRun');
    const t = this.ctx.currentTime;
    const notes = [67, 71, 74, 79, 83, 86];
    notes.forEach((m, i) => {
      const hz = midiToHz(m);
      const st = t + i * 0.055;
      if (this.mode === '8bit') {
        this._play8BitTone({ freq: hz, dur: 0.18, amp: 0.16, type: 'square', startTime: st });
      } else if (this.mode === '16bit') {
        this._playFM({ carrierHz: hz, modRatio: 3.0, modIndex: 280, dur: 0.34, amp: 0.20, startTime: st });
      } else {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.22, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.44);
        o.connect(g); g.connect(this.master);
        o.start(st); o.stop(st + 0.46);
      }
    });
  }

  playSpringBoing() {
    if (!this.ctx || this.muted) return;
    this._mark('springBoing');
    const ctx = this.ctx;
    const t = ctx.currentTime;

    if (this.mode === '8bit') {
      const o = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(190, t);
      o.frequency.exponentialRampToValueAtTime(620, t + 0.22);
      lfo.frequency.value = 30;
      lfoGain.gain.value = 70;
      lfo.connect(lfoGain); lfoGain.connect(o.frequency);
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      o.connect(g); g.connect(this.master);
      o.start(t); lfo.start(t);
      o.stop(t + 0.36); lfo.stop(t + 0.36);
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: 185, endCarrierHz: 660, modRatio: 1.5, modIndex: 340, dur: 0.36, amp: 0.24, startTime: t });
      return;
    }

    const o = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(170, t);
    o.frequency.exponentialRampToValueAtTime(590, t + 0.18);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.38);
    lfo.frequency.value = 26;
    lfoGain.gain.value = 65;
    lfo.connect(lfoGain); lfoGain.connect(o.frequency);
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.40);
    o.connect(g); g.connect(this.master);
    o.start(t); lfo.start(t);
    o.stop(t + 0.42); lfo.stop(t + 0.42);
  }

  playCubePop(hitCount = 1) {
    if (!this.ctx || this.muted) return;
    this._mark('cubePop');
    const step = (hitCount % 5) * 2;
    const n1 = midiToHz(71 + step);
    const n2 = midiToHz(76 + step);
    const t = this.ctx.currentTime;

    if (this.mode === '8bit') {
      this._play8BitTone({ freq: n1, dur: 0.075, amp: 0.16, type: 'square', startTime: t });
      this._play8BitTone({ freq: n2, dur: 0.22, amp: 0.16, type: 'square', startTime: t + 0.068 });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: n1, modRatio: 2.0, modIndex: 220, dur: 0.09, amp: 0.20, startTime: t });
      this._playFM({ carrierHz: n2, modRatio: 3.0, modIndex: 260, dur: 0.28, amp: 0.21, startTime: t + 0.065 });
      return;
    }

    [n1, n2].forEach((hz, i) => {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      const st = t + i * 0.065;
      o.frequency.setValueAtTime(hz, st);
      g.gain.setValueAtTime(0.22, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + (i === 0 ? 0.09 : 0.34));
      o.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + (i === 0 ? 0.1 : 0.36));
    });
  }

  playSecretWarp() {
    if (!this.ctx || this.muted) return;
    this._mark('secretWarp');
    const t = this.ctx.currentTime;
    const notes = [60, 64, 67, 72, 76, 79, 84, 88];
    notes.forEach((m, i) => {
      const hz = midiToHz(m);
      const st = t + i * 0.048;
      if (this.mode === '8bit') {
        this._play8BitTone({ freq: hz, dur: 0.14, amp: 0.14, type: 'square', startTime: st });
      } else if (this.mode === '16bit') {
        this._playFM({ carrierHz: hz, modRatio: 3.5, modIndex: 310, dur: 0.28, amp: 0.18, startTime: st });
      } else {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.20, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.45);
        o.connect(g); g.connect(this.master);
        o.start(st); o.stop(st + 0.48);
      }
    });
  }

  _playOrganRank(hz, dur = 0.65, amp = 0.16, startOffset = 0) {
    const ctx = this.ctx;
    const t = ctx.currentTime + startOffset;
    if (this.mode === '8bit') {
      this._play8BitTone({ freq: hz, dur, amp: amp * 0.85, type: 'square', startTime: t });
      this._play8BitTone({ freq: hz * 2, dur: dur * 0.75, amp: amp * 0.42, type: 'triangle', startTime: t });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: hz, modRatio: 2.0, modIndex: 180, dur, amp, startTime: t });
      this._playFM({ carrierHz: hz * 2, modRatio: 1.0, modIndex: 90, dur: dur * 0.8, amp: amp * 0.45, startTime: t });
      return;
    }
    // Multi-rank pipe organ voice (fundamental 8' + octave 4' + twelfth/super-octave)
    for (const [mult, gainMult, wave] of [[1, 1.0, 'sawtooth'], [2, 0.52, 'triangle'], [3, 0.24, 'sine']]) {
      const o = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      o.type = wave;
      o.frequency.setValueAtTime(hz * mult, t);
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(Math.min(4800, hz * 5.2), t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(amp * gainMult, t + 0.025);
      g.gain.setValueAtTime(amp * gainMult * 0.85, t + dur * 0.65);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(flt); flt.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + dur + 0.04);
    }
  }

  playTierScaleNote(tier = 1) {
    if (!this.ctx || this.muted) return;
    this._mark('organScale');
    // Ascending cathedral D-major pipe-organ scale across Tiers 1..10
    const scaleMidi = [62, 64, 66, 67, 69, 71, 73, 74, 76, 78];
    const midi = scaleMidi[Math.max(0, Math.min(9, tier - 1))];
    this._playOrganRank(midiToHz(midi), 0.72, 0.14);
  }

  playGateBreakChord(tier = 1) {
    if (!this.ctx || this.muted) return;
    this._mark('organChord');
    const scaleMidi = [62, 64, 66, 67, 69, 71, 73, 74, 76, 78];
    const root = scaleMidi[Math.max(0, Math.min(9, tier - 1))];
    [0, 4, 7, 12].forEach((semi, idx) => {
      this._playOrganRank(midiToHz(root + semi), 0.92, 0.10, idx * 0.025);
    });
  }

  playOrganPipe(pipeIdx = 0) {
    if (!this.ctx || this.muted) return;
    this._mark('organPipe');
    const bankMidi = [62, 66, 69, 73, 74, 78, 81];
    const midi = bankMidi[Math.abs(pipeIdx) % bankMidi.length];
    this._playOrganRank(midiToHz(midi), 0.56, 0.15);
  }

  playPipeSlide() {
    if (!this.ctx || this.muted) return;
    this._mark('pipeSlide');
    const ctx = this.ctx;
    const t = ctx.currentTime;
    // Classic 3-step descending retro pipe glide (synthesized fresh, zero sampled audio)
    const steps = [440, 330, 261.6];
    steps.forEach((hz, i) => {
      const st = t + i * 0.072;
      if (this.mode === '16bit') {
        this._playFM({ carrierHz: hz, endCarrierHz: hz * 0.62, modRatio: 1.5, modIndex: 180, dur: 0.078, amp: 0.18, startTime: st });
      } else {
        this._play8BitTone({ freq: hz, endFreq: hz * 0.62, dur: 0.075, amp: 0.15, type: 'square', startTime: st });
      }
    });
    // Exit pop pulse
    this._play8BitTone({ freq: 523.25, endFreq: 783.99, dur: 0.11, amp: 0.14, type: 'triangle', startTime: t + 0.34 });
  }

  playCoinCubePop(hitCount = 1) {
    if (!this.ctx || this.muted) return;
    this._mark('cubePop');
    this._mark('coinCube');
    const t = this.ctx.currentTime;
    const n1 = midiToHz(83); // B5
    const n2 = midiToHz(88); // E6
    if (this.mode === '8bit') {
      this._play8BitTone({ freq: n1, dur: 0.075, amp: 0.17, type: 'square', startTime: t });
      this._play8BitTone({ freq: n2, dur: 0.28, amp: 0.17, type: 'square', startTime: t + 0.072 });
      return;
    }
    if (this.mode === '16bit') {
      this._playFM({ carrierHz: n1, modRatio: 2.0, modIndex: 190, dur: 0.08, amp: 0.20, startTime: t });
      this._playFM({ carrierHz: n2, modRatio: 3.0, modIndex: 230, dur: 0.30, amp: 0.21, startTime: t + 0.07 });
      return;
    }
    this._play8BitTone({ freq: n1, dur: 0.08, amp: 0.15, type: 'triangle', startTime: t });
    this._play8BitTone({ freq: n2, dur: 0.28, amp: 0.16, type: 'sine', startTime: t + 0.072 });
  }

  startStarLoop() {
    this.stopStarLoop();
    if (!this.ctx || this.muted) return;
    const pattern = [
      72, 76, 79, 84, 79, 76, 72, 79,
      74, 77, 81, 86, 81, 77, 79, 83,
    ];
    this._starStep = 0;
    const fireStep = () => {
      if (!this.ctx || this.muted || !this.starShimmer) {
        this.stopStarLoop();
        return;
      }
      const midi = pattern[this._starStep % pattern.length];
      this._starStep++;
      this._mark('starLoopNotes');
      const hz = midiToHz(midi);
      const t = this.ctx.currentTime;
      if (this.mode === '16bit') {
        this._playFM({ carrierHz: hz, modRatio: 2.0, modIndex: 160, dur: 0.14, amp: 0.12, startTime: t });
      } else {
        this._play8BitTone({ freq: hz, dur: 0.13, amp: 0.10, type: 'square', startTime: t });
      }
    };
    fireStep();
    this._starLoopTimer = setInterval(fireStep, 165);
  }

  stopStarLoop() {
    if (this._starLoopTimer) {
      clearInterval(this._starLoopTimer);
      this._starLoopTimer = null;
    }
  }
}
