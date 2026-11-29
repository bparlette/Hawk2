// Procedural Solaris Cathedral WebAudio Synthesizer
// Warm pipe-organ harmonic drone ascending across Tiers 1..10 + resonant cathedral bell bumpers +
// tactile solenoid SFX for spinners, drop targets, kickbacks, brass wireforms, captive balls, and bash toys.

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
    this.droneFilter.frequency.value = 280;
    this.droneFilter.Q.value = 1.6;

    this.droneGain = ctx.createGain();
    this.droneGain.gain.value = 0.13;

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
    this.droneFilter.frequency.setTargetAtTime(240 + this.currentTier * 56, t, 0.5);
  }

  playFlipper(up = true) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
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
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const root = TIER_ROOT_MIDI[Math.max(0, Math.min(9, tier - 1))] + 24;
    const interval = LYDIAN_SCALE[this.bumperStep % LYDIAN_SCALE.length];
    this.bumperStep++;
    const hz = midiToHz(root + interval);

    // Cathedral Chime Fundamental + Shimmering Bronze Bell Partial
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g = ctx.createGain();
    o1.type = 'sine';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(hz, t);
    o2.frequency.setValueAtTime(hz * 2.41, t);

    const amp = Math.min(0.45, 0.24 + intensity * 0.14);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);

    const g2 = ctx.createGain();
    g2.gain.value = 0.24;

    o1.connect(g);
    o2.connect(g2);
    g2.connect(g);
    g.connect(this.master);

    o1.start(t); o2.start(t);
    o1.stop(t + 0.38); o2.stop(t + 0.3);
  }

  playSpinnerTick(speedRatio = 0.6) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    const baseHz = 950 + Math.min(1, speedRatio) * 650;
    o.frequency.setValueAtTime(baseHz, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.025);
    g.gain.setValueAtTime(0.11, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.035);
  }

  playDropTarget(complete = false) {
    if (!this.ctx || this.muted) return;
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
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const partials = isBell ? [440, 659, 880] : [220, 330, 550];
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
    const ctx = this.ctx;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((hz, idx) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      const st = t + idx * 0.045;
      o.frequency.setValueAtTime(hz, st);
      g.gain.setValueAtTime(0.22, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.35);
      o.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + 0.37);
    });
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
    g.gain.linearRampToValueAtTime(0.24, t + 0.08);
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
