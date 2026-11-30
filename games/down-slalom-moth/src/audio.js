// DOWN SLALOM — procedural WebAudio ASMR.
// Wind that rises with speed, a ski-carve shush that sharpens in a carve,
// gate "ting" pings that climb in pitch with your clean streak. No samples.

export class SlalomAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      if (window.navigator && navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (e) { /* older iOS */ }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain(); this.master.gain.value = 0.55;
    this.master.connect(ctx.destination);

    // shared noise buffer
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;

    // wind: looped noise through a bandpass, gain/freq track speed
    this.windSrc = ctx.createBufferSource(); this.windSrc.buffer = buf; this.windSrc.loop = true;
    this.windFilter = ctx.createBiquadFilter(); this.windFilter.type = 'bandpass'; this.windFilter.frequency.value = 400; this.windFilter.Q.value = 0.6;
    this.windGain = ctx.createGain(); this.windGain.gain.value = 0;
    this.windSrc.connect(this.windFilter).connect(this.windGain).connect(this.master);
    this.windSrc.start();

    // carve: looped noise through a higher bandpass, gain tracks carve
    this.carveSrc = ctx.createBufferSource(); this.carveSrc.buffer = buf; this.carveSrc.loop = true; this.carveSrc.playbackRate.value = 0.7;
    this.carveFilter = ctx.createBiquadFilter(); this.carveFilter.type = 'bandpass'; this.carveFilter.frequency.value = 1100; this.carveFilter.Q.value = 1.1;
    this.carveGain = ctx.createGain(); this.carveGain.gain.value = 0;
    this.carveSrc.connect(this.carveFilter).connect(this.carveGain).connect(this.master);
    this.carveSrc.start();

    // 1-sample silent buffer inside the first gesture (iOS unlock)
    const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
    const src = ctx.createBufferSource(); src.buffer = silent; src.connect(ctx.destination); src.start();
  }

  // called every frame with live feel values
  update(speed01, carve01, dt) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const windTarget = this.muted ? 0 : speed01 * 0.16;
    this.windGain.gain.setTargetAtTime(windTarget, t, 0.12);
    this.windFilter.frequency.setTargetAtTime(320 + speed01 * 720, t, 0.15);
    const carveTarget = this.muted ? 0 : carve01 * (0.05 + speed01 * 0.11);
    this.carveGain.gain.setTargetAtTime(carveTarget, t, 0.06);
    this.carveFilter.frequency.setTargetAtTime(900 + carve01 * 700, t, 0.06);
  }

  blip(freq, dur, type = 'triangle', vol = 0.16, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }

  noiseBurst(dur, freq, vol, type = 'lowpass') {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(t); src.stop(t + dur + 0.02);
  }

  gateClean(streak) { this.blip(620 * Math.pow(1.059, Math.min(streak, 14)), 0.16, 'triangle', 0.14); }
  gateMiss() { this.blip(150, 0.22, 'sine', 0.22, 70); this.noiseBurst(0.18, 900, 0.10); }
  nearMiss() { this.noiseBurst(0.14, 2400, 0.06, 'bandpass'); }
  obstacle() { this.noiseBurst(0.16, 500, 0.16); this.blip(110, 0.14, 'sine', 0.12, 60); }
  crash() { this.noiseBurst(0.5, 700, 0.3); this.blip(90, 0.5, 'sine', 0.26, 38); }
  section() { this.blip(440, 0.14, 'triangle', 0.08); this.blip(554, 0.18, 'triangle', 0.08); }
  finish() {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.blip(f, 0.34, 'triangle', 0.15), i * 110));
  }
  countGo() { this.blip(784, 0.2, 'triangle', 0.14); }
}
