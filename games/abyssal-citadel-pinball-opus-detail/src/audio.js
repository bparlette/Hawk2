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
    this.rollGain = null;
    this.rollFilter = null;
    // ASMR instrumentation: counts every sound trigger so wiring can be verified headless
    this.stats = {
      flipper: 0, bumper: 0, sling: 0, spinner: 0, drop: 0, kickback: 0,
      gateHit: 0, gateBreak: 0, climb: 0, roll: 0, target: 0, bash: 0,
      captive: 0, tierShift: 0, launch: 0, tube: 0, tunnel: 0, saucer: 0, skill: 0, fanfare: 0,
    };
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

    // Cathedral room air: barely-there breath of air so close-mic hits feel intimate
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
    // Continuous ball-roll bed: filtered noise whose gain/brightness track ball speed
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
    this.stats.flipper++;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    // Crisp near-field solenoid clack (short band-passed noise tick)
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
    this.stats.bumper++;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const root = TIER_ROOT_MIDI[Math.max(0, Math.min(9, tier - 1))] + 24;
    const interval = LYDIAN_SCALE[this.bumperStep % LYDIAN_SCALE.length];
    this.bumperStep++;
    // Slight per-hit pitch variety so repeats never sound sampled-identical
    const hz = midiToHz(root + interval) * (1 + (Math.random() - 0.5) * 0.07);
    // Dry wooden knock under the bell so the hit reads tactile & close
    const knock = ctx.createOscillator();
    const kg = ctx.createGain();
    knock.type = 'triangle';
    knock.frequency.setValueAtTime(185 + Math.random() * 65, t);
    knock.frequency.exponentialRampToValueAtTime(85, t + 0.06);
    kg.gain.setValueAtTime(0.15 * intensity, t);
    kg.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    knock.connect(kg); kg.connect(this.master);
    knock.start(t); knock.stop(t + 0.08);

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
    this.stats.spinner++;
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
    this.stats.drop++;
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
    this.stats.kickback++;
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
    this.stats.tunnel++;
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
    this.stats.captive++;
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
    this.stats.bash++;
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
    this.stats.skill++;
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
    this.stats.sling++;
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
    this.stats.launch++;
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
    this.stats.tube++;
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
    this.stats.saucer++;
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
    this.stats.gateHit++;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    // Glass-chime arpeggio in the tier's own scale over the crack partials
    const gRoot = TIER_ROOT_MIDI[Math.max(0, Math.min(9, this.currentTier - 1))] + 36;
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
    this.stats.gateBreak++;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    // Deep resonant cathedral chime (root + inharmonic bell partial), long & warm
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
    // Glass shimmer tail: high sine cluster sparkling down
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

  playClimb(tier = this.currentTier) {
    if (!this.ctx || this.muted) return;
    this.stats.climb++;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    // Warm airy whoosh sweeping upward through the glass tube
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
    // Rising chime arpeggio in the destination tier's scale
    const root = TIER_ROOT_MIDI[Math.max(0, Math.min(9, tier - 1))] + 24;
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
    this.stats.tierShift++;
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
    this.stats.target++;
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
    this.stats.fanfare++;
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

  // ---------- Homage-pass cathedral voices (procedural, no samples) ----------
  _tone(type, hz, st, dur, vol, glideTo = 0) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(hz, st);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, st + dur * 0.9);
    g.gain.setValueAtTime(0.0001, st);
    g.gain.exponentialRampToValueAtTime(vol, st + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, st + dur);
    o.connect(g); g.connect(this.master);
    o.start(st); o.stop(st + dur + 0.02);
  }

  playWarp() {
    // descending-then-rising glide through a glass pipe
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass'; f.Q.value = 6; f.frequency.setValueAtTime(900, t);
    o.type = 'triangle';
    o.frequency.setValueAtTime(880, t);
    o.frequency.exponentialRampToValueAtTime(140, t + 0.34);
    o.frequency.exponentialRampToValueAtTime(1320, t + 0.72);
    f.frequency.exponentialRampToValueAtTime(320, t + 0.34);
    f.frequency.exponentialRampToValueAtTime(2400, t + 0.72);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.3, t + 0.03);
    g.gain.setValueAtTime(0.3, t + 0.6);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    o.connect(f); f.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.82);
  }

  playBoing() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lg = this.ctx.createGain();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(170, t);
    o.frequency.exponentialRampToValueAtTime(420, t + 0.08);
    o.frequency.exponentialRampToValueAtTime(240, t + 0.42);
    lfo.frequency.value = 22; lg.gain.value = 38;
    lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
    o.connect(g); g.connect(this.master);
    o.start(t); lfo.start(t); o.stop(t + 0.48); lfo.stop(t + 0.48);
  }

  playRingChime(idx = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const hz = midiToHz(84 + [0, 4, 7, 12, 16][idx % 5]);
    this._tone('sine', hz, t, 0.32, 0.2);
    this._tone('sine', hz * 2.01, t, 0.18, 0.07);
  }

  playRingRun() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => this._tone('triangle', midiToHz(m), t + i * 0.05, 0.4, 0.2));
  }

  playLoop() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._tone('triangle', 330, t, 0.9, 0.18, 990);
  }

  playCubePop(n = 0) {
    // bright two-step coin chime (B5 -> E6, square), then a sparkle arpeggio
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._tone('square', midiToHz(83), t, 0.07, 0.11);
    this._tone('square', midiToHz(88), t + 0.07, 0.38, 0.11);
    [91, 95, 100].forEach((m, i) => this._tone('triangle', midiToHz(m + (n % 3)), t + 0.16 + i * 0.045, 0.16, 0.08));
  }

  playPipeSlide() {
    // descending "into the pipe" slide: three falling square steps
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    [0, 1, 2].forEach((i) => this._tone('square', midiToHz(67 - i * 5), t + i * 0.09, 0.09, 0.1, midiToHz(60 - i * 5)));
  }

  _organVoice(midi, st, dur, vol) {
    // pipe-organ: 8' + 4' + 2 2/3' ranks through a soft low-pass, slow attack
    const ctx = this.ctx;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 2400;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, st);
    g.gain.exponentialRampToValueAtTime(vol, st + 0.06);
    g.gain.setValueAtTime(vol, st + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0008, st + dur);
    f.connect(g); g.connect(this.master);
    [[1, 1], [2, 0.5], [3, 0.28]].forEach(([mul, amp]) => {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = mul === 1 ? 'sawtooth' : 'sine';
      o.frequency.setValueAtTime(midiToHz(midi) * mul, st);
      og.gain.value = amp * (mul === 1 ? 0.35 : 1);
      o.connect(og); og.connect(f);
      o.start(st); o.stop(st + dur + 0.02);
    });
  }

  playOrganNote(step = 1) {
    // climbing plays a scale: tier n sounds degree n of D major (pipe organ)
    if (!this.ctx || this.muted) return;
    const MAJ = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19];
    const m = 62 + MAJ[Math.max(0, Math.min(MAJ.length - 1, step - 1))];
    this._organVoice(m, this.ctx.currentTime, 1.3, 0.14);
  }

  playOrganChord(step = 1) {
    if (!this.ctx || this.muted) return;
    const MAJ = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19];
    const root = 50 + MAJ[Math.max(0, Math.min(MAJ.length - 1, step - 1))];
    const t = this.ctx.currentTime;
    [0, 4, 7, 12].forEach((iv, i) => this._organVoice(root + iv, t + i * 0.02, 1.8, 0.09));
  }

  _starLoopTick() {
    // original bright major-key "invincible" loop: 8-step pattern, square lead + triangle bass
    if (!this.ctx || this.muted || !this.starShimmer) return;
    const t = this.ctx.currentTime;
    const LEAD = [72, 76, 79, 76, 74, 77, 81, 77];
    const BASS = [48, 48, 50, 50];
    const st = 0.11;
    for (let i = 0; i < 8; i++) {
      this._tone('square', midiToHz(LEAD[i] + 12 * ((this._starBar | 0) % 2)), t + i * st, st * 0.85, 0.045);
    }
    this._tone('triangle', midiToHz(BASS[(this._starBar | 0) % 4]), t, st * 8, 0.12);
    this._starBar = (this._starBar | 0) + 1;
    this.stats.starLoop = (this.stats.starLoop || 0) + 1;
  }

  playSecretWarp() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._tone('sine', 220, t, 1.1, 0.22, 1760);
    [76, 79, 83, 88].forEach((m, i) => this._tone('triangle', midiToHz(m), t + 0.5 + i * 0.07, 0.5, 0.14));
  }
}

// ---------- Sound-mode layer: CATHEDRAL / 8-BIT / 16-BIT FM over one event map ----------
// Every play* event is wrapped once. CATHEDRAL runs the original voice; 8-BIT and FM16 run a
// procedural re-voicing (square pulse or 2-operator FM) from the per-event note table below.
// During Star Shimmer multiball every event becomes a bright major-key arpeggio instead.
const MODES = ['cathedral', 'chip8', 'fm16'];
const MODE_LABEL = { cathedral: 'CATHEDRAL', chip8: '8-BIT', fm16: '16-BIT FM' };
// [root midi, semitone steps, step seconds]
const EVENT_MAP = {
  playFlipper: [55, [0], 0.04], playBumper: [72, [0, 7], 0.05], playSpinnerTick: [88, [0], 0.025],
  playDropTarget: [67, [0, 5], 0.05], playKickback: [48, [0, -5], 0.07], playWireformRoll: [76, [0, 2, 4], 0.05],
  playTunnelSubway: [43, [0, -3, -7], 0.08], playCaptiveHit: [69, [0, 3], 0.05], playBashToy: [60, [0, 7, 12], 0.06],
  playSkillShot: [72, [0, 4, 7, 12], 0.06], playSling: [64, [0, 2], 0.04], playLaunch: [48, [0, 5, 10, 15], 0.04],
  playTubeRide: [60, [0, 5, 10, 15, 20], 0.05], playSaucerCapture: [57, [0, -5], 0.07], playBarrierCrack: [52, [0, 1], 0.06],
  playBarrierShatter: [64, [12, 7, 4, 0], 0.05], playClimb: [60, [0, 4, 7, 12, 16], 0.06], playTierShift: [67, [0, 5, 12], 0.06],
  playTarget: [79, [0], 0.07], playJackpotFanfare: [60, [0, 4, 7, 12, 16, 19, 24], 0.07],
  playWarp: [72, [0, -5, -10, -15, -10, -5, 0, 5], 0.06], playBoing: [55, [0, 12, 5], 0.06], playRingChime: [84, [0, 7], 0.05],
  playRingRun: [72, [0, 4, 7, 12, 16, 19, 24], 0.05], playLoop: [60, [0, 4, 7, 12, 7, 4, 0], 0.09],
  playCubePop: [83, [0, 5], 0.07], playPipeSlide: [67, [0, -5, -10], 0.09], playOrganNote: [62, [0, 12], 0.12], playOrganChord: [50, [0, 4, 7, 12], 0.03], playSecretWarp: [60, [0, 7, 12, 19, 24, 31, 36], 0.06],
};
const STAR_ARP = [0, 4, 7, 12, 16];

function readMode() {
  try { const m = localStorage.getItem('abyssal.soundMode'); if (MODES.includes(m)) return m; } catch (_) {}
  return 'cathedral';
}

Object.assign(SoundEngine.prototype, {
  initModes() {
    if (this.modeStats) return;
    this.soundMode = readMode();
    this.starShimmer = false;
    this.modeStats = { cathedral: 0, chip8: 0, fm16: 0, star: 0 };
    this.eventStats = {};
  },
  setSoundMode(m) {
    this.initModes();
    if (!MODES.includes(m)) return this.soundMode;
    this.soundMode = m;
    try { localStorage.setItem('abyssal.soundMode', m); } catch (_) {}
    return m;
  },
  cycleSoundMode() {
    this.initModes();
    return this.setSoundMode(MODES[(MODES.indexOf(this.soundMode) + 1) % MODES.length]);
  },
  soundModeLabel() { this.initModes(); return MODE_LABEL[this.soundMode]; },
  setStarShimmer(on) {
    this.initModes();
    on = !!on;
    if (on === this.starShimmer) return;
    this.starShimmer = on;
    if (this._starTimer) { clearInterval(this._starTimer); this._starTimer = null; }
    if (on) { this._starBar = 0; this._starLoopTick(); this._starTimer = setInterval(() => this._starLoopTick(), 880); }
  },
  _chip(name, fm) {
    const ev = EVENT_MAP[name];
    if (!ev) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const [root, steps, dt] = ev;
    const r = root + (this.currentTier - 1);
    for (let i = 0; i < steps.length; i++) {
      const st = t + i * dt;
      const hz = midiToHz(r + steps[i]);
      const g = ctx.createGain();
      const o = ctx.createOscillator();
      g.gain.setValueAtTime(fm ? 0.16 : 0.07, st);
      g.gain.exponentialRampToValueAtTime(0.0008, st + dt * (fm ? 2.4 : 0.95));
      o.frequency.setValueAtTime(hz, st);
      if (fm) {
        // 2-operator FM: modulator at 2x carrier, index decays for a bright metallic attack
        o.type = 'sine';
        const mod = ctx.createOscillator();
        const mg = ctx.createGain();
        mod.frequency.setValueAtTime(hz * 2, st);
        mg.gain.setValueAtTime(hz * 3.2, st);
        mg.gain.exponentialRampToValueAtTime(hz * 0.2, st + dt * 2.2);
        mod.connect(mg); mg.connect(o.frequency);
        mod.start(st); mod.stop(st + dt * 2.5);
      } else {
        o.type = 'square';
      }
      o.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + dt * (fm ? 2.5 : 1));
    }
  },
  _starArp() {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const r = 72 + ((this.modeStats.star % 3) * 2);
    for (let i = 0; i < STAR_ARP.length; i++) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const st = t + i * 0.035;
      o.type = this.soundMode === 'chip8' ? 'square' : 'triangle';
      o.frequency.setValueAtTime(midiToHz(r + STAR_ARP[i]), st);
      g.gain.setValueAtTime(0.09, st);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.12);
      o.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + 0.13);
    }
  },
});

for (const name of Object.keys(EVENT_MAP)) {
  const orig = SoundEngine.prototype[name];
  if (typeof orig !== 'function') continue;
  SoundEngine.prototype[name] = function (...args) {
    this.initModes();
    if (!this.ctx || this.muted) return orig.apply(this, args);
    this.eventStats[name] = (this.eventStats[name] || 0) + 1;
    // flipper clacks and the rolling bed stay mechanical even in star mode
    if (this.starShimmer && name !== 'playFlipper') {
      this.modeStats.star++;
      this.stats.star = (this.stats.star || 0) + 1;
      this._starArp();
      return undefined;
    }
    this.modeStats[this.soundMode]++;
    if (this.soundMode === 'cathedral') return orig.apply(this, args);
    this._chip(name, this.soundMode === 'fm16');
    return undefined;
  };
}
