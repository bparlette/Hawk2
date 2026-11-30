// AVALANCHE — Procedural WebAudio: wind, carve, and THE RUMBLE.
// The avalanche is an audio proximity cue: a deep bass rumble (sub oscillator +
// low-passed noise) whose gain tracks 1/gap. You hear it before you see it.
// Wind + carve beds track the boarder's speed and lateral edge bite.
// Church bell on passing the church. All synthesised, no samples.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.noiseBuf = null;
    this.windGain = null; this.windFilter = null;
    this.carveGain = null; this.carveFilter = null;
    this.rumbleGain = null; this.rumbleOsc = null; this.rumbleNoiseGain = null;
    this.stats = {
      carve: 0, rumble: 0, bell: 0, closeCall: 0, crash: 0,
      gate: 0, wipeout: 0, finish: 0, launch: 0,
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
      this.master.gain.value = this.muted ? 0 : 0.45;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 16; comp.ratio.value = 5;
      comp.attack.value = 0.004; comp.release.value = 0.24;
      this.master.connect(comp); comp.connect(this.ctx.destination);
      this.buildNoise();
      this.initWind();
      this.initCarve();
      this.initRumble();
    } catch (_) { this.ctx = null; }
  }

  buildNoise() {
    const len = this.ctx.sampleRate * 1.5;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
  }

  noiseSource() {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuf; s.loop = true;
    return s;
  }

  initWind() {
    const ctx = this.ctx;
    const src = this.noiseSource();
    this.windFilter = ctx.createBiquadFilter();
    this.windFilter.type = 'bandpass'; this.windFilter.frequency.value = 400; this.windFilter.Q.value = 0.7;
    this.windGain = ctx.createGain(); this.windGain.gain.value = 0.012;
    src.connect(this.windFilter); this.windFilter.connect(this.windGain); this.windGain.connect(this.master);
    src.start();
  }

  initCarve() {
    const ctx = this.ctx;
    const src = this.noiseSource();
    src.playbackRate.value = 0.7;
    this.carveFilter = ctx.createBiquadFilter();
    this.carveFilter.type = 'lowpass'; this.carveFilter.frequency.value = 240;
    this.carveGain = ctx.createGain(); this.carveGain.gain.value = 0;
    src.connect(this.carveFilter); this.carveFilter.connect(this.carveGain); this.carveGain.connect(this.master);
    src.start();
  }

  initRumble() {
    const ctx = this.ctx;
    // Sub oscillator — the chest pressure of the front
    this.rumbleOsc = ctx.createOscillator();
    this.rumbleOsc.type = 'sine';
    this.rumbleOsc.frequency.value = 41;
    const og = ctx.createGain(); og.gain.value = 0.5;
    this.rumbleGain = ctx.createGain(); this.rumbleGain.gain.value = 0;
    this.rumbleOsc.connect(og); og.connect(this.rumbleGain); this.rumbleGain.connect(this.master);
    this.rumbleOsc.start();
    // Low-passed noise — tumbling snow mass
    const src = this.noiseSource();
    src.playbackRate.value = 0.32;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 130;
    this.rumbleNoiseGain = ctx.createGain(); this.rumbleNoiseGain.gain.value = 0;
    src.connect(f); f.connect(this.rumbleNoiseGain); this.rumbleNoiseGain.connect(this.master);
    src.start();
  }

  // Called every frame: speed drives wind+carve, gap drives the rumble.
  update(speed, lateral, gap) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const k = Math.max(0, Math.min(1, speed / 1100));
    if (this.windGain) {
      this.windGain.gain.setTargetAtTime(this.muted ? 0 : 0.012 + k * 0.075, t, 0.09);
      this.windFilter.frequency.setTargetAtTime(320 + k * 720, t, 0.1);
    }
    if (this.carveGain) {
      const bite = Math.min(1, Math.abs(lateral) / 620);
      this.carveGain.gain.setTargetAtTime(this.muted ? 0 : bite * (0.02 + k * 0.05), t, 0.06);
      this.carveFilter.frequency.setTargetAtTime(200 + k * 480, t, 0.08);
      if (speed > 240) this.stats.carve++;
    }
    // Rumble: inaudible beyond ~700px, oppressive inside 160px
    const prox = Math.max(0, Math.min(1, 1 - (gap - 90) / 620));
    const rg = this.muted ? 0 : Math.pow(prox, 1.6) * 0.5;
    if (this.rumbleGain) this.rumbleGain.gain.setTargetAtTime(rg, t, 0.12);
    if (this.rumbleNoiseGain) this.rumbleNoiseGain.gain.setTargetAtTime(rg * 0.85, t, 0.12);
    if (this.rumbleOsc) this.rumbleOsc.frequency.setTargetAtTime(38 + prox * 14, t, 0.2);
    if (prox > 0.25) this.stats.rumble++;
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.45, this.ctx.currentTime, 0.04);
    }
  }

  blip(freqA, freqB, dur, amp, type = 'sine') {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freqA, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t + dur);
    g.gain.setValueAtTime(amp, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  playLaunch() { this.stats.launch++; this.blip(300, 720, 0.22, 0.16, 'triangle'); }

  playGate(name) {
    this.stats.gate++;
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx, t = ctx.currentTime;
    [523.25, 783.99].forEach((hz, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      const st = t + i * 0.06;
      o.frequency.setValueAtTime(hz, st);
      g.gain.setValueAtTime(0.14, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.3);
      o.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + 0.32);
    });
  }

  playBell() {
    this.stats.bell++;
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx, t = ctx.currentTime;
    // Church bell: fundamental + inharmonic partials, long decay, struck twice
    [0, 0.55].forEach((off) => {
      [[196, 0.20], [294, 0.10], [392 * 1.19, 0.06], [587, 0.04]].forEach(([hz, amp]) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(hz, t + off);
        g.gain.setValueAtTime(amp, t + off);
        g.gain.exponentialRampToValueAtTime(0.001, t + off + 1.6);
        o.connect(g); g.connect(this.master);
        o.start(t + off); o.stop(t + off + 1.65);
      });
    });
  }

  playCloseCall(chain) {
    this.stats.closeCall++;
    // Escalating pitch with the chain — style you can hear stacking
    const base = 660 + Math.min(8, chain) * 90;
    this.blip(base, base * 1.5, 0.16, 0.15, 'triangle');
  }

  playCrash() {
    this.stats.crash++;
    if (!this.ctx || this.muted || !this.noiseBuf) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const n = ctx.createBufferSource(); n.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    n.connect(f); f.connect(g); g.connect(this.master);
    n.start(t); n.stop(t + 0.2);
    this.blip(160, 60, 0.16, 0.18, 'triangle');
  }

  playWipeout() {
    this.stats.wipeout++;
    if (!this.ctx || this.muted || !this.noiseBuf) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const n = ctx.createBufferSource(); n.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(2400, t);
    f.frequency.exponentialRampToValueAtTime(120, t + 0.7);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
    n.connect(f); f.connect(g); g.connect(this.master);
    n.start(t); n.stop(t + 0.8);
    this.blip(220, 38, 0.7, 0.3, 'sine');
  }

  playFinish() {
    this.stats.finish++;
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx, t = ctx.currentTime;
    [392, 523.25, 659.25, 783.99].forEach((hz, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle';
      const st = t + i * 0.09;
      o.frequency.setValueAtTime(hz, st);
      g.gain.setValueAtTime(0.16, st);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.6);
      o.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + 0.62);
    });
  }
}
