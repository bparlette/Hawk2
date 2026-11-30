// HADAL TRENCH — Game Controller, Hull Pressure BAR HUD, Anglerfish Pings & Hydrothermal Vent Garden Bottom

import { buildMachine, TIER_THEMES, tierTopY, yToTier, PLAYFIELD_CX } from './levels.js';
import { PhysicsWorld } from './physics.js';
import { Renderer } from './renderer.js';
import { SoundEngine } from './audio.js';

const SOUND_MODES = ['cathedral', '8bit', '16bit'];
const SOUND_LABELS = {
  cathedral: { desktop: '♪ SYNTH: SONAR', mobile: 'SNR', title: 'DEEP SONAR SYNTH' },
  '8bit': { desktop: '♪ SYNTH: 8-BIT', mobile: '8BIT', title: '8-BIT SQUARE SYNTH' },
  '16bit': { desktop: '♪ SYNTH: 16-BIT FM', mobile: 'FM16', title: '16-BIT FM SYNTH' },
};

class Game {
  constructor() {
    this.canvas = document.getElementById('pinball-canvas');
    this.machine = buildMachine(); this.audio = new SoundEngine();
    this.mode = 'attract'; this.score = 0; this.ballsLeft = 3;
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
  setCinematicCam(on, s = false) { this.renderer.setCinematicEnabled(!!on); this.refreshCamModeUI(); if (!s) this.showCallout(on ? 'PRESSURE DROP CAM ON' : 'WIDE TRENCH CAM'); }
  toggleCinematicCam() { this.setCinematicCam(!this.renderer?.director?.enabled, false); }

  createCallbacks() {
    return {
      onFlipper: (_, up) => { if (this.mode === 'playing') this.audio.playFlipper(up); },
      onLaunch: (ch, b) => { this.audio.playLaunch(ch); this.renderer.spawnSparks(b.x, b.y, '#22d3ee', 14, 190); this.showCallout('SUBMERGED! MONITOR HULL PRESSURE!'); },
      onNudge: () => { this.renderer.addShake(4); this.audio.playSling(); },
      onBrake: (fl, b) => { this.score += 120; this.audio.playSpinnerTick(0.6); this.renderer.spawnSparks(b.x, b.y, '#facc15', 8, 150); this.refreshHUD(); },
      onBumperHit: (b) => { this.score += b.score; this.audio.playBumper(b.tier, 1); this.renderer.spawnRing(b.x, b.y, b.r + 32, '#22d3ee', 3); this.renderer.spawnPopup(b.x, b.y + 16, `+${b.score}`, '#67e8f9'); this.refreshHUD(); },
      onAnglerPing: (ang, b) => {
        this.score += 750; this.audio.playBashToy(true);
        this.renderer.spawnRing(ang.x, ang.y, 65, '#67e8f9', 3);
        this.renderer.spawnPopup(b.x, b.y + 18, 'ANGLER SONAR! +750', '#67e8f9', true);
        this.showCallout('ANGLERFISH LURE AVOIDED! +750');
        this.refreshHUD();
      },
      onGateDrop: (dg, ball, spd) => {
        this.score += 2500;
        this.audio.playGateBreakChord(dg.tier);
        this.renderer.triggerShatterCam(ball.x, dg.y + 40, 'drop');
        this.renderer.pulseEdge('#22d3ee');
        this.renderer.spawnConfetti(ball.x, dg.y, ['#22d3ee', '#facc15', '#ffffff'], 24);
        this.renderer.spawnPopup(ball.x, dg.y + 24, `LOCK ${dg.tier} SAFE! (${Math.round(spd)})`, '#2dd4bf', true);
        this.showCallout(`PRESSURE LOCK ${dg.tier} CLEARED!`);
        this.refreshHUD();
      },
      onHotCrash: (dg, ball, spd) => {
        this.audio.playSpringBoing();
        this.renderer.addShake(9); this.renderer.pulseEdge('#fb7185');
        this.renderer.spawnSparks(PLAYFIELD_CX, dg.y, '#fb7185', 26, 260);
        this.renderer.spawnPopup(PLAYFIELD_CX, dg.y - 24, `HULL STRESS! ${Math.round(spd)}`, '#fb7185', true);
        this.showCallout('DIVE TOO FAST! HULL RESET (+2.0s)!');
        this.refreshHUD();
      },
      onRampEnter: (r) => { this.audio.playTubeRide(0.65); this.renderer.spawnPopup(r.entry.x, r.entry.y + 20, 'THERMOCLINE!', '#22d3ee', true); this.showCallout('THERMOCLINE CURRENT CHUTE!'); },
      onRampComplete: () => { this.score += 1500; this.refreshHUD(); },
      onTierChange: (newT) => {
        this.activeTier = newT;
        if (newT > this.peakTier) { this.peakTier = newT; this.audio.playTierScaleNote(newT); this.renderer.setLitTiers(this.physics.litTiers); }
        this.audio.setTier(newT); this.refreshHUD();
      },
      onFinish: (ball) => {
        this.score += 50000; this.audio.playJackpotFanfare();
        this.renderer.triggerShatterCam(ball.x, ball.y, 'finale');
        this.renderer.spawnConfetti(ball.x, ball.y, ['#22d3ee', '#fb923c', '#facc15', '#ffffff'], 42);
        this.showCallout('HADAL FLOOR REACHED! HYDROTHERMAL VENT GARDEN!');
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
    for (let i = 0; i < TIER_THEMES.length; i++) {
      const t = TIER_THEMES[i], node = document.createElement('div');
      node.className = 'rail-node'; node.dataset.tier = String(t.id);
      node.innerHTML = `<div class="rail-num">${t.id}</div><div class="rail-info"><div class="rail-title">${t.name}</div><div class="rail-sub">${t.homage}</div></div>${t.id < 10 ? '<div class="rail-gate"></div>' : '<div class="rail-gate open"></div>'}`;
      rail.appendChild(node);
    }
  }

  startGame() {
    this.audio.init(); this.machine = buildMachine(); this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer.m = this.machine; this.renderer.phys = this.physics;
    this.mode = 'playing'; this.score = 0; this.ballsLeft = 3;
    this.activeTier = 1; this.peakTier = 1; this.focusTierOverride = null;
    document.getElementById('overlay')?.classList.remove('visible');
    this.physics.spawnBallOnPlunger(true); this.renderer.setLitTiers(this.physics.litTiers);
    this.buildOceanRail(); this.refreshHUD(); this.showCallout('DIVE! MONITOR HULL PRESSURE & BRAKE AT LOCKS!');
  }

  showCallout(text) {
    this.lastCallout = text; this.calloutTimer = 2.6;
    const el = document.getElementById('callout'); if (el) { el.textContent = text; el.classList.add('show'); }
  }

  refreshHUD() {
    const curT = this.activeTier, th = TIER_THEMES[Math.max(0, Math.min(9, curT - 1))];
    const b0 = this.physics.balls[0], spd = b0 ? Math.round(Math.hypot(b0.vx, b0.vy)) : 0;
    const totTime = this.physics.descentTime + this.physics.crashPenaltySec;
    document.getElementById('ui-score').textContent = this.score.toLocaleString();
    document.getElementById('hud-score').textContent = this.score.toLocaleString();
    document.getElementById('ui-time').textContent = `${totTime.toFixed(1)}s`;
    document.getElementById('ui-press').textContent = `${this.physics.hullBar} BAR`;
    document.getElementById('hud-press').textContent = String(this.physics.hullBar);
    document.getElementById('ui-spd').textContent = `${spd} / ${th.safeSpeed}`;
    document.getElementById('ui-peak').textContent = `${th.zoneName} ${curT}`;
    const ub = document.getElementById('ui-balls');
    if (ub) { ub.innerHTML = ''; for (let i = 0; i < 3; i++) { const p = document.createElement('span'); p.className = 'ball-pip' + (i >= this.ballsLeft ? ' spent' : ''); ub.appendChild(p); } }
    document.getElementById('hud-tier-badge').textContent = th.depth;
    document.getElementById('hud-tier-name').textContent = th.name;
    const barEl = document.getElementById('hud-barrier-state');
    if (barEl) {
      barEl.classList.toggle('summit', !!this.physics.summitCompleted);
      if (this.physics.summitCompleted) barEl.textContent = `VENTS 10.9KM · ${this.physics.hullBar} BAR`;
      else barEl.textContent = `${this.physics.hullBar} BAR · SPD ${spd}/${th.safeSpeed}`;
    }
    for (const node of document.querySelectorAll('#tier-rail .rail-node')) {
      const n = Number(node.dataset.tier);
      node.classList.toggle('active', n === curT); node.classList.toggle('reached', n <= this.peakTier);
      const dg = this.physics.dropGateByTier.get(n), ge = node.querySelector('.rail-gate');
      if (ge && dg) ge.classList.toggle('open', !!dg.passed);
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
      mode: this.mode, score: this.score, hullBar: this.physics.hullBar, cleanDrops: this.physics.cleanDrops, anglerPings: this.physics.anglerPings,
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
  firePlunger: (ch = 0.85) => { game.physics.plungerCharging = true; game.physics.plungerCharge = ch; game.physics.releasePlunger(); },
  focusTier: (t) => { game.focusTierOverride = t; if (t) { game.renderer.updateCamera(0.016, game.mode, game.attractTime, t, true); game.refreshHUD(); } },
  placeBall: (x, y, vx = 0, vy = 220) => {
    let b = game.physics.balls[0] || game.physics.spawnBallOnPlunger(false);
    b.inPlunger = false; b.rampState = b.dropState = null; b.dropCooldown = 0; b.rampCooldown = 0; b.z = 0; b.y3d = 12;
    b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.tier = yToTier(y);
    game.physics.hullBar = Math.max(1, Math.round(1 + (b.y / 9200) * 1090));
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
    const dg0 = game.machine.dropGates[0];
    debugHandle.placeBall(PLAYFIELD_CX, dg0.y - 30, 0, 420);
    debugHandle.stepFrames(14);
    if (disableCamCheck) return game.getQA();
    const ang0 = game.machine.anglers[0];
    if (ang0) { debugHandle.placeBall(ang0.x, ang0.y - 24, 0, 360); debugHandle.stepFrames(6); }
    debugHandle.placeBall(PLAYFIELD_CX, dg0.y - 30, 0, 420);
    debugHandle.stepFrames(12);
    const qa = game.getQA();
    qa.signatureSummary = `Angler=${qa.anglerPings}, LockDrop Tier=${qa.activeTier}, cam=${qa.camera?.mode}`;
    return qa;
  },
  testSummit: () => {
    const b = game.physics.balls[0] || game.physics.spawnBallOnPlunger(false);
    game.physics.advanceToDepth(10, b);
    debugHandle.placeBall(PLAYFIELD_CX, tierTopY(10) + 600, 0, 320);
    debugHandle.stepFrames(18);
    debugHandle.focusTier(10); debugHandle.stepFrames(8);
    const qa = game.getQA(); qa.summitSummary = `HYDROTHERMAL VENTS! Bar=${qa.hullBar}, Score=${qa.score}`; return qa;
  },
  getState: () => game.getQA(),
};
window.__pinball = debugHandle;
