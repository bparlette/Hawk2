// Procedural Abyssal Biolume WebAudio Synthesizer
// Hypnotic ambient harmonic pad shifting gently by tier + melodic glass bumpers & crisp mechanical solenoids.

const TIER_ROOT_MIDI = [38, 40, 42, 43, 45, 47, 48, 50, 52, 55]; // D2 -> G3 gradual ascent
const LYDIAN_SCALE = [0, 2, 4, 6, 7, 9, 11, 12, 14, 16, 18, 19];

function midiToHz(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.droneSub = null;
    this.droneFilter = null;
    this.droneGain = null;
    this.noiseBuf = null;
    this.bumperStep = 0;
    this.currentTier = 1;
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
    this.droneFilter.frequency.value = 260;
    this.droneFilter.Q.value = 1.8;

    this.droneGain = ctx.createGain();
    this.droneGain.gain.value = 0.14;

    this.droneOsc1 = ctx.createOscillator();
    this.droneOsc2 = ctx.createOscillator();
    this.droneSub = ctx.createOscillator();

    this.droneOsc1.type = 'sine';
    this.droneOsc2.type = 'triangle';
    this.droneSub.type = 'sine';

    this.droneOsc2.detune.value = 7;

    const g1 = ctx.createGain(); g1.gain.value = 0.45;
    const g2 = ctx.createGain(); g2.gain.value = 0.28;
    const gSub = ctx.createGain(); gSub.gain.value = 0.35;

    this.droneOsc1.connect(g1); g1.connect(this.droneFilter);
    this.droneOsc2.connect(g2); g2.connect(this.droneFilter);
    this.droneSub.connect(gSub); gSub.connect(this.droneFilter);
    this.droneFilter.connect(this.droneGain);
    this.droneGain.connect(this.master);

    this.droneOsc1.start();
    this.droneOsc2.start();
    this.droneSub.start();
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.04);
    }
  }

  setTier(tier) {
    this.currentTier = Math.max(1, Math.min(10, tier));
    if (!this.ctx || !this.droneOsc1) return;
    const t = this.ctx.currentTime;
    const rootMidi = TIER_ROOT_MIDI[this.currentTier - 1];
    const rootHz = midiToHz(rootMidi + 12);
    const fifthHz = midiToHz(rootMidi + 19);
    const subHz = midiToHz(rootMidi);
    this.droneOsc1.frequency.setTargetAtTime(rootHz, t, 0.45);
    this.droneOsc2.frequency.setTargetAtTime(fifthHz, t, 0.45);
    this.droneSub.frequency.setTargetAtTime(subHz, t, 0.45);
    this.droneFilter.frequency.setTargetAtTime(220 + this.currentTier * 58, t, 0.5);
  }

  playFlipper(up = true) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    if (up) {
      osc.frequency.setValueAtTime(165, t);
      osc.frequency.exponentialRampToValueAtTime(52, t + 0.065);
      gain.gain.setValueAtTime(0.32, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    } else {
      osc.frequency.setValueAtTime(92, t);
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
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const root = TIER_ROOT_MIDI[Math.max(0, Math.min(9, tier - 1))] + 24;
    const interval = LYDIAN_SCALE[this.bumperStep % LYDIAN_SCALE.length];
    this.bumperStep++;
    const hz = midiToHz(root + interval);

    // Warm marimba fundamental + shimmering glass overtone
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(hz, t);
    o2.frequency.setValueAtTime(hz * 2.003, t);

    const amp = Math.min(0.45, 0.24 + intensity * 0.14);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

    const g2 = ctx.createGain();
    g2.gain.value = 0.28;

    o1.connect(g);
    o2.connect(g2);
    g2.connect(g);
    g.connect(this.master);

    o1.start(t);
    o2.start(t);
    o1.stop(t + 0.36);
    o2.stop(t + 0.28);
  }

  playSling() {
    if (!this.ctx || this.muted) return;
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
    if (!this.ctx || this.muted || !this.noiseBuf) return;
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
    if (!this.ctx || this.muted || !this.noiseBuf) return;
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
    g.gain.linearRampToValueAtTime(0.26, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + durSec);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(t); src.stop(t + durSec + 0.05);
  }

  playSaucerCapture() {
    if (!this.ctx || this.muted) return;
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
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const freqs = [1180, 1740, 2320];
    freqs.forEach((f, i) => {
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
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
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

  playTierShift(newTier, up = true) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const root = TIER_ROOT_MIDI[Math.max(0, Math.min(9, newTier - 1))] + 24;
    const chord = up ? [0, 4, 7, 11] : [7, 4, 0];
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
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const root = TIER_ROOT_MIDI[this.currentTier - 1] + 36;
    const hz = midiToHz(root + LYDIAN_SCALE[idx % LYDIAN_SCALE.length]);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(hz, t);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.25);
  }

  playJackpotFanfare() {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const arp = [60, 64, 67, 71, 72, 76, 79, 84];
    arp.forEach((m, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      const st = t + i * 0.065;
      o.frequency.setValueAtTime(midiToHz(m), st);
      g.gain.setValueAtTime(0.24, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.65);
      o.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + 0.68);
    });
  }
}
