// PEARL ASCENT — Game Controller, Depth Zone HUD, Moving Anglerfish Stun & Sunlit Surface Summit

import { buildMachine, TIER_THEMES, tierTopY, PLAYFIELD_CX } from './levels.js';
import { PhysicsWorld } from './physics.js';
import { Renderer } from './renderer.js';
import { SoundEngine } from './audio.js';

const SOUND_MODES = ['cathedral', '8bit', '16bit'];
const SOUND_LABELS = {
  cathedral: { desktop: '♪ SYNTH: DEEP', mobile: 'DEEP', title: 'ABYSSAL ORGAN SYNTH' },
  '8bit': { desktop: '♪ SYNTH: 8-BIT', mobile: '8BIT', title: '8-BIT SQUARE SYNTH' },
  '16bit': { desktop: '♪ SYNTH: 16-BIT FM', mobile: 'FM16', title: '16-BIT FM SYNTH' },
};

class Game {
  constructor() {
    this.canvas = document.getElementById('pinball-canvas');
    this.machine = buildMachine(); this.audio = new SoundEngine();
    this.mode = 'attract'; this.score = 0; this.ballsLeft = 4; this.anglersStunned = 0; this.streamRides = 0;
    this.activeTier = 1; this.peakTier = 1; this.soundMode = this.audio.mode || 'cathedral';
    this.focusTierOverride = null; this.attractTime = 0; this.calloutTimer = 0; this.lastCallout = ''; this.timeScale = 1.0;
    this.keys = { left: false, right: false }; this.touch = { left: false, right: false };

    this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);
    this.bindUI(); this.buildOceanRail(); this.refreshSoundModeUI(); this.refreshCamModeUI(); this.refreshHUD();
    this.lastTs = performance.now(); this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
  }

  refreshSoundModeUI() {
    const info = SOUND_LABELS[this.soundMode] || SOUND_LABELS.cathedral;
    const b = document.getElementById('btn-sound-mode'), m = document.getElementById('btn-sound-mode-mobile');
    if (b) b.textContent = info.desktop; if (m) m.textContent = info.mobile;
  }
  setSoundMode(m, s = false) { if (!SOUND_MODES.includes(m)) return; this.soundMode = m; this.audio.init(); this.audio.setMode(m); this.refreshSoundModeUI(); if (!s) this.showCallout(SOUND_LABELS[m].title); }
  cycleSoundMode() { this.setSoundMode(SOUND_MODES[(SOUND_MODES.indexOf(this.soundMode) + 1) % SOUND_MODES.length], false); }
  refreshCamModeUI() {
    const on = !!this.renderer?.director?.enabled;
    const b = document.getElementById('btn-cinematic-cam'), m = document.getElementById('btn-cinematic-cam-mobile');
    if (b) { b.textContent = on ? '🎥 CAM: CINEMATIC' : '🎥 CAM: WIDE'; b.dataset.mode = on ? 'cinematic' : 'wide'; }
    if (m) { m.textContent = on ? 'CINE' : 'WIDE'; m.dataset.mode = on ? 'cinematic' : 'wide'; }
  }
  setCinematicCam(on, s = false) { this.renderer.setCinematicEnabled(!!on); this.refreshCamModeUI(); if (!s) this.showCallout(on ? 'BUBBLE STREAM CAM ON' : 'WIDE OCEAN CAM'); }
  toggleCinematicCam() { this.setCinematicCam(!this.renderer?.director?.enabled, false); }

  createCallbacks() {
    return {
      onFlipper: (_, up) => { if (this.mode === 'playing') this.audio.playFlipper(up); },
      onLaunch: (ch, b) => { this.audio.playLaunch(ch); this.renderer.spawnSparks(b.x, b.y, '#67e8f9', 16, 220); this.showCallout('HYDRO LAUNCH FROM 4000M HADAL FLOOR!'); },
      onNudge: () => { this.renderer.addShake(5); this.audio.playSling(); },
      onBumperHit: (b) => { this.score += b.score; this.audio.playBumper(b.tier, 1); this.renderer.spawnRing(b.x, b.y, b.r + 36, b.ring, 3); this.renderer.spawnPopup(b.x, b.y - 16, `+${b.score}`, b.ring); this.refreshHUD(); },
      onSling: (_, b) => { this.score += 220; this.audio.playSling(); this.renderer.spawnSparks(b.x, b.y, '#2dd4bf', 8, 180); },
      onBashToy: (toy) => {
        if (toy.kind === 'angler') {
          this.anglersStunned++; this.score += toy.score;
          this.audio.playBashToy(true);
          this.renderer.triggerShatterCam(toy.x, toy.y, 'gate');
          this.renderer.pulseEdge('#22d3ee');
          this.renderer.spawnSparks(toy.x, toy.y, '#67e8f9', 26, 260);
          this.renderer.spawnPopup(toy.x, toy.y - 22, 'ANGLER STUN! +2500', '#67e8f9', true);
          this.showCallout('BIOLUMINESCENT ANGLER LURE STUNNED!');
        } else {
          this.score += 5000; this.audio.playJackpotFanfare();
        }
        this.refreshHUD();
      },
      onBarrierBreak: (bar) => {
        this.score += 2500;
        this.audio.playGateBreakChord(bar.tier);
        this.renderer.triggerShatterCam(PLAYFIELD_CX, bar.y, 'gate');
        this.renderer.pulseEdge('#2dd4bf');
        this.renderer.spawnConfetti(PLAYFIELD_CX, bar.y, ['#67e8f9', '#f472b6', '#fde047'], 24);
        this.showCallout(`DEPTH LOCK ${bar.tier} CLEARED!`);
        this.refreshHUD();
      },
      onRampEnter: (r) => { this.streamRides++; this.audio.playTubeRide(0.75); this.renderer.spawnPopup(r.entry.x, r.entry.y - 20, 'BUBBLE STREAM!', '#67e8f9', true); this.showCallout('BUBBLE-STREAM EXPRESS!'); },
      onRampComplete: (r) => { this.score += 2000; this.audio.playClimb(r.toTier); this.refreshHUD(); },
      onBarrierCrack: (bar) => { this.score += 500; this.audio.playBarrierCrack(); this.refreshHUD(); },
      onTierChange: (newT) => {
        this.activeTier = newT;
        if (newT > this.peakTier) {
          this.peakTier = newT; this.audio.playTierScaleNote(newT); this.renderer.setLitTiers(this.physics.litTiers);
          if (newT === 10) this.physics.startSummitClimax();
        }
        this.audio.setTier(newT); this.refreshHUD();
      },
      onSummitStart: () => { this.audio.playJackpotFanfare(); this.renderer.triggerShatterCam(PLAYFIELD_CX, tierTopY(10) + 280, 'multiball'); this.showCallout('SUNLIT SURFACE 0M! CLAIM ALL 3 CORAL SEALS!'); this.refreshHUD(); },
      onSummitSealHit: (sl, d, tot) => { this.score += 5000; this.audio.playGateBreakChord(10); this.renderer.spawnConfetti(sl.x, sl.y, ['#fde047', '#22d3ee', '#ffffff'], 22); this.showCallout(`SUNBEAM SEAL ${d}/${tot}!`); this.refreshHUD(); },
      onSummitComplete: () => {
        this.score += 50000; this.audio.playJackpotFanfare();
        this.renderer.triggerShatterCam(PLAYFIELD_CX, tierTopY(10) + 220, 'multiball');
        this.renderer.spawnConfetti(PLAYFIELD_CX, tierTopY(10) + 220, ['#fde047', '#22d3ee', '#2dd4bf', '#ffffff'], 42);
        this.showCallout('BREACHED THE SURFACE! SUNLIT PEARL!'); this.refreshHUD();
      },
      onKickback: (kb) => { this.audio.playKickback(); this.renderer.spawnPopup(kb.x + 20, kb.y - 20, 'CURRENT SAVE!', '#22d3ee', true); },
      onBallDrained: () => {
        if (this.physics.balls.length > 0) return;
        this.ballsLeft--;
        if (this.ballsLeft > 0) {
          const b = this.physics.spawnBallOnPlunger(this.peakTier === 1);
          if (this.peakTier > 1) this.physics.advanceToDepthTier(this.peakTier, b);
          this.showCallout(`PEARL LOST — ${this.ballsLeft} LEFT!`);
        } else this.endGame();
        this.refreshHUD();
      },
    };
  }

  bindUI() {
    window.addEventListener('resize', () => this.renderer.resize());
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'KeyA', 'KeyZ'].includes(e.code)) this.keys.left = true;
      if (['ArrowRight', 'KeyD', 'Slash'].includes(e.code)) this.keys.right = true;
      if (e.code === 'Space' || e.code === 'ArrowDown') { if (this.mode === 'playing') { e.preventDefault(); this.physics.startPlunger(); } }
      if ((e.code === 'ArrowUp' || e.code === 'ShiftLeft') && this.mode === 'playing') this.physics.nudge(this.keys.left ? -1 : this.keys.right ? 1 : 0);
      if (e.code === 'KeyM') this.cycleSoundMode();
      if (e.code === 'KeyC') this.toggleCinematicCam();
    });
    window.addEventListener('keyup', (e) => {
      if (['ArrowLeft', 'KeyA', 'KeyZ'].includes(e.code)) this.keys.left = false;
      if (['ArrowRight', 'KeyD', 'Slash'].includes(e.code)) this.keys.right = false;
      if (e.code === 'Space' || e.code === 'ArrowDown') if (this.mode === 'playing') this.physics.releasePlunger();
    });
    const bindHold = (id, fn) => {
      const el = document.getElementById(id); if (!el) return;
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.classList.add('active'); fn(true); });
      const end = () => { el.classList.remove('active'); fn(false); };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    };
    bindHold('touch-left', (d) => { this.touch.left = d; });
    bindHold('touch-right', (d) => { this.touch.right = d; });
    bindHold('touch-launch', (d) => { if (this.mode === 'playing') d ? this.physics.startPlunger() : this.physics.releasePlunger(); });

    const toggleMute = () => { this.audio.init(); const m = this.audio.toggleMute(); const l = m ? '🔇 AUDIO OFF' : '🔊 AUDIO ON'; const bm = document.getElementById('btn-mute'); if (bm) bm.textContent = l; const mm = document.getElementById('btn-mute-mobile'); if (mm) mm.textContent = m ? '🔇' : '🔊'; };
    document.getElementById('btn-mute')?.addEventListener('click', toggleMute);
    document.getElementById('btn-mute-mobile')?.addEventListener('click', toggleMute);
    document.getElementById('btn-sound-mode')?.addEventListener('click', () => this.cycleSoundMode());
    document.getElementById('btn-sound-mode-mobile')?.addEventListener('click', () => this.cycleSoundMode());
    document.getElementById('btn-cinematic-cam')?.addEventListener('click', () => this.toggleCinematicCam());
    document.getElementById('btn-cinematic-cam-mobile')?.addEventListener('click', () => this.toggleCinematicCam());
    document.getElementById('btn-restart')?.addEventListener('click', () => this.startGame());
    document.getElementById('btn-play')?.addEventListener('click', () => this.startGame());
  }

  buildOceanRail() {
    const rail = document.getElementById('tier-rail'); if (!rail) return;
    rail.innerHTML = '';
    for (let i = TIER_THEMES.length - 1; i >= 0; i--) {
      const t = TIER_THEMES[i], node = document.createElement('div');
      node.className = 'rail-node'; node.dataset.tier = String(t.id);
      node.innerHTML = `<div class="rail-num">${t.id}</div><div class="rail-info"><div class="rail-title">${t.name}</div><div class="rail-sub">${t.homage}</div></div>${t.id < 10 ? '<div class="rail-gate"></div>' : '<div class="rail-gate open"></div>'}`;
      rail.appendChild(node);
    }
  }

  startGame() {
    this.audio.init(); this.machine = buildMachine(); this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer.m = this.machine; this.renderer.phys = this.physics;
    this.mode = 'playing'; this.score = 0; this.ballsLeft = 4; this.anglersStunned = 0; this.streamRides = 0;
    this.activeTier = 1; this.peakTier = 1; this.focusTierOverride = null;
    document.getElementById('overlay')?.classList.remove('visible');
    this.physics.spawnBallOnPlunger(true); this.renderer.setLitTiers(this.physics.litTiers);
    this.buildOceanRail(); this.refreshHUD(); this.showCallout('HOLD SURGE & ASCEND TO 0M SUNLIGHT!');
  }

  endGame() {
    this.mode = 'gameover';
    document.getElementById('overlay-title').textContent = this.physics.summitCompleted ? 'SURFACE BREACHED!' : 'SUNKEN TO ABYSS';
    document.getElementById('overlay-desc').textContent = `Score: ${this.score.toLocaleString()} · Depth: ${TIER_THEMES[this.peakTier - 1].depthLabel} · Anglers Stunned: ${this.anglersStunned}`;
    const sum = document.getElementById('overlay-summary'); if (sum) { sum.style.display = 'block'; sum.textContent = `${this.anglersStunned} Anglers · ${this.streamRides} Bubble Streams · Depth ${TIER_THEMES[this.peakTier - 1].depthLabel}`; }
    document.getElementById('btn-play').textContent = 'ASCEND AGAIN';
    document.getElementById('overlay')?.classList.add('visible');
  }

  showCallout(text) {
    this.lastCallout = text; this.calloutTimer = 2.6;
    const el = document.getElementById('callout'); if (el) { el.textContent = text; el.classList.add('show'); }
  }

  refreshHUD() {
    const curT = this.activeTier, th = TIER_THEMES[Math.max(0, Math.min(9, curT - 1))];
    document.getElementById('ui-score').textContent = this.score.toLocaleString();
    document.getElementById('hud-score').textContent = this.score.toLocaleString();
    document.getElementById('hud-anglers').textContent = String(this.anglersStunned);
    document.getElementById('ui-peak').textContent = `${th.depthLabel} → 0M`;
    document.getElementById('ui-zone').textContent = th.zoneName;
    document.getElementById('ui-anglers').textContent = `${this.anglersStunned} · ${this.streamRides} STREAM`;
    const ub = document.getElementById('ui-balls');
    if (ub) { ub.innerHTML = ''; for (let i = 0; i < 4; i++) { const p = document.createElement('span'); p.className = 'ball-pip' + (i >= this.ballsLeft ? ' spent' : ''); ub.appendChild(p); } }
    document.getElementById('hud-tier-badge').textContent = th.depthLabel;
    document.getElementById('hud-tier-name').textContent = th.name;
    const barEl = document.getElementById('hud-barrier-state');
    if (barEl) {
      barEl.classList.toggle('summit', !!this.physics.summitActive || !!this.physics.summitCompleted);
      if (this.physics.summitCompleted) barEl.textContent = '0M SUNLIT SURFACE!';
      else if (this.physics.summitActive) barEl.textContent = `CORAL ${this.physics.m.summitSeals.filter((x) => x.hit).length}/3`;
      else barEl.textContent = `${th.zoneName} · STUN ${this.anglersStunned}`;
    }
    for (const node of document.querySelectorAll('#tier-rail .rail-node')) {
      const n = Number(node.dataset.tier);
      node.classList.toggle('active', n === curT); node.classList.toggle('reached', n <= this.peakTier);
      const b = this.physics.barrierByTier.get(n), ge = node.querySelector('.rail-gate');
      if (ge && b) ge.classList.toggle('open', !!b.broken);
    }
  }

  computeTimeScale(dt) {
    const dir = this.renderer?.director;
    if (dir?.step) {
      const r = dir.step(dt, this.physics, this.mode, this.attractTime, this.focusTierOverride, this.renderer.viewWorldH || 1040);
      this.timeScale = typeof r === 'number' ? r : (r?.timeScale ?? dir.timeScale ?? 1); return this.timeScale;
    }
    return 1.0;
  }

  loop(ts) {
    const realDt = Math.min(0.033, Math.max(0.001, (ts - this.lastTs) / 1000)); this.lastTs = ts;
    if (this.calloutTimer > 0) { this.calloutTimer -= realDt; if (this.calloutTimer <= 0) document.getElementById('callout')?.classList.remove('show'); }
    const sc = this.computeTimeScale(realDt), simDt = realDt * sc;
    if (this.mode === 'playing') { this.physics.setInputs({ left: this.keys.left || this.touch.left, right: this.keys.right || this.touch.right }); this.physics.step(simDt); }
    else if (this.mode === 'attract') { this.attractTime += realDt; this.physics.time += realDt; }
    this.renderer.updateCamera(realDt, this.mode, this.attractTime, this.focusTierOverride, false);
    this.renderer.updateEffects(simDt); this.renderer.render(realDt); requestAnimationFrame(this.loop);
  }

  getQA() {
    const cam = this.renderer.getCameraTelemetry(), b0 = this.physics.balls[0] || null;
    return {
      mode: this.mode, score: this.score, ballsLeft: this.ballsLeft, anglersStunned: this.anglersStunned, streamRides: this.streamRides,
      activeTier: this.activeTier, peakTier: this.peakTier, soundMode: this.soundMode, lastCallout: this.lastCallout,
      timeScale: +this.timeScale.toFixed(2), camY: +(cam?.camY ?? this.renderer.camY).toFixed(1), camera: cam,
      summitCompleted: !!this.physics.summitCompleted,
      ball0: b0 ? { x: +b0.x.toFixed(1), y: +b0.y.toFixed(1), tier: b0.tier } : null,
      audioStats: this.audio.stats ? { ...this.audio.stats } : null,
    };
  }
}

const game = new Game();
const debugHandle = {
  start: () => game.startGame(),
  setSoundMode: (m) => game.setSoundMode(m, false),
  setCinematicCam: (on) => game.setCinematicCam(on, false),
  firePlunger: (ch = 0.92) => { game.physics.plungerCharging = true; game.physics.plungerCharge = ch; game.physics.releasePlunger(); },
  focusTier: (t) => { game.focusTierOverride = t; if (t) { game.renderer.updateCamera(0.016, game.mode, game.attractTime, t, true); game.refreshHUD(); } },
  placeBall: (x, y, vx = 0, vy = 0) => {
    let b = game.physics.balls[0] || game.physics.spawnBallOnPlunger(false);
    b.inPlunger = false; b.rampState = b.saucerState = null; b.z = 0; b.y3d = 12;
    b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.tier = Math.max(1, Math.min(10, 10 - Math.floor(y / 920)));
    game.activeTier = b.tier; if (b.tier > game.peakTier) game.peakTier = b.tier;
    game.focusTierOverride = null; game.refreshHUD(); return b;
  },
  stepFrames: (n = 30, dt = 1 / 60) => {
    for (let i = 0; i < n; i++) {
      const sc = game.computeTimeScale(dt), simDt = dt * sc;
      game.physics.setInputs({ left: game.keys.left, right: game.keys.right }); game.physics.step(simDt);
      game.renderer.updateCamera(dt, game.mode, game.attractTime, game.focusTierOverride, false);
      game.renderer.updateEffects(simDt); if (i < n - 1) game.renderer._syncDynamicObjects(game.physics.time, dt);
    }
    game.renderer.render(dt); game.refreshHUD(); return game.getQA();
  },
  testSignature: (disableCamCheck = false) => {
    const r0 = game.machine.ramps[0];
    debugHandle.placeBall(r0.entry.x, r0.entry.y + 12, 0, -780);
    debugHandle.stepFrames(16);
    if (disableCamCheck) return game.getQA();
    // Stun patrolling Anglerfish Lure #1 on slow-mo impact cam!
    const angler = game.machine.bashToys.find((t) => t.kind === 'angler');
    debugHandle.placeBall(angler.x, angler.y + 20, 0, -640);
    debugHandle.stepFrames(10);
    const qa = game.getQA();
    qa.signatureSummary = `Angler Stun=${qa.anglersStunned}, BubbleStreams=${qa.streamRides}, cam=${qa.camera?.mode}`;
    return qa;
  },
  testSummit: () => {
    const b = game.physics.balls[0] || game.physics.spawnBallOnPlunger(false);
    game.physics.advanceToDepthTier(10, b); game.physics.startSummitClimax();
    for (const s of game.machine.summitSeals) { debugHandle.placeBall(s.x, s.y, 0, -280); debugHandle.stepFrames(8); }
    debugHandle.focusTier(10); debugHandle.stepFrames(12);
    const qa = game.getQA(); qa.summitSummary = `0M SURFACE! Score=${qa.score}`; return qa;
  },
  getState: () => game.getQA(),
};
window.__pinball = debugHandle;
