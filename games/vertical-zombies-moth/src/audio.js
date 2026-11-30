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
      thud: 0, rampage: 0, moan: 0, heli: 0, dragged: 0, squash: 0,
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


  // ---- ZOMBIES layer (Moth entry): plow thuds, rampage chains, moans, heli ----
  playThud(chain = 1) {
    if (!this.ctx || this.muted) return;
    this.stats.thud++;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const lift = 1 + Math.min(chain, 24) * 0.028; // pitch climbs as the chain grows
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(150 * lift, t);
    o.frequency.exponentialRampToValueAtTime(46 * lift, t + 0.13);
    g.gain.setValueAtTime(0.34, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.18);
    if (this.noiseBuf) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      n.playbackRate.value = 0.5 + Math.random() * 0.2;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 420;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.20, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      n.connect(f); f.connect(ng); ng.connect(this.master);
      n.start(t); n.stop(t + 0.12);
    }
  }

  playRampage(chain = 5) {
    if (!this.ctx || this.muted) return;
    this.stats.rampage++;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const steps = Math.min(6, 3 + Math.floor(chain / 3));
    for (let i = 0; i < steps; i++) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const st = t + i * 0.055;
      o.type = 'triangle';
      o.frequency.setValueAtTime(196 * Math.pow(1.122, i), st);
      g.gain.setValueAtTime(0.13, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.22);
      o.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + 0.24);
    }
  }

  playMoan() {
    if (!this.ctx || this.muted) return;
    this.stats.moan++;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const base = 82 + Math.random() * 46;
    const o = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'sawtooth';
    o.frequency.setValueAtTime(base, t);
    o.frequency.linearRampToValueAtTime(base * (0.86 + Math.random() * 0.2), t + 1.15);
    o2.frequency.setValueAtTime(base * 1.007, t);
    o2.frequency.linearRampToValueAtTime(base * 0.9, t + 1.15);
    f.type = 'lowpass'; f.frequency.value = 340; f.Q.value = 2.5;
    g.gain.setValueAtTime(0.0, t);
    g.gain.linearRampToValueAtTime(0.045, t + 0.4);
    g.gain.linearRampToValueAtTime(0.0, t + 1.25);
    o.connect(f); o2.connect(f); f.connect(g); g.connect(this.master);
    o.start(t); o2.start(t); o.stop(t + 1.3); o2.stop(t + 1.3);
  }

  playDragged() {
    if (!this.ctx || this.muted) return;
    this.stats.dragged++;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    if (this.noiseBuf) {
      const n = ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass'; f.Q.value = 1.4;
      f.frequency.setValueAtTime(900, t);
      f.frequency.exponentialRampToValueAtTime(140, t + 0.5);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      n.connect(f); f.connect(g); g.connect(this.master);
      n.start(t); n.stop(t + 0.6);
    }
  }

  playHeli() {
    if (!this.ctx || this.muted || this.heliNodes) return;
    this.stats.heli++;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 2.4);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 500;
    const n = ctx.createBufferSource();
    n.buffer = this.noiseBuf; n.loop = true;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 11.5;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.5;
    const chop = ctx.createGain(); chop.gain.value = 0.55;
    lfo.connect(lfoG); lfoG.connect(chop.gain);
    n.connect(f); f.connect(chop); chop.connect(g); g.connect(this.master);
    n.start(t); lfo.start(t);
    const o = ctx.createOscillator();
    o.type = 'sine'; o.frequency.value = 118;
    const og = ctx.createGain(); og.gain.value = 0.05;
    o.connect(og); og.connect(g); o.start(t);
    this.heliNodes = { n, lfo, o, g };
  }

  stopHeli() {
    if (!this.heliNodes || !this.ctx) { this.heliNodes = null; return; }
    const { n, lfo, o, g } = this.heliNodes;
    const t = this.ctx.currentTime;
    try {
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0.0, t + 0.8);
      n.stop(t + 0.9); lfo.stop(t + 0.9); o.stop(t + 0.9);
    } catch (_) { /* already stopped */ }
    this.heliNodes = null;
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
}
