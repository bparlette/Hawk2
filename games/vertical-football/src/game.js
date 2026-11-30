// SOLARIS BOWL — Game Controller, 4-Down Reset on First Down, 2-Point Conversion Skill Shot & Touchdown End Zone

import { buildMachine, TIER_THEMES, tierTopY, PLAYFIELD_CX } from './levels.js';
import { PhysicsWorld } from './physics.js';
import { Renderer } from './renderer.js';
import { SoundEngine } from './audio.js';

const SOUND_MODES = ['cathedral', '8bit', '16bit'];
const SOUND_LABELS = {
  cathedral: { desktop: '♪ SYNTH: STADIUM', mobile: 'STAD', title: 'STADIUM BRASS SYNTH' },
  '8bit': { desktop: '♪ SYNTH: 8-BIT', mobile: '8BIT', title: '8-BIT SQUARE SYNTH' },
  '16bit': { desktop: '♪ SYNTH: 16-BIT FM', mobile: 'FM16', title: '16-BIT FM SYNTH' },
};
const DOWN_NAMES = ['1ST & 10', '2ND & 10', '3RD & 10', '4TH DOWN'];

class Game {
  constructor() {
    this.canvas = document.getElementById('pinball-canvas');
    this.machine = buildMachine(); this.audio = new SoundEngine();
    this.mode = 'attract'; this.score = 0; this.ballsLeft = 4; this.firstDowns = 0; this.touchdowns = 0;
    this.activeTier = 1; this.peakTier = 1; this.soundMode = this.audio.mode || 'cathedral';
    this.focusTierOverride = null; this.attractTime = 0; this.calloutTimer = 0; this.lastCallout = ''; this.timeScale = 1.0;
    this.keys = { left: false, right: false }; this.touch = { left: false, right: false };

    this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);
    this.bindUI(); this.buildFieldRail(); this.refreshSoundModeUI(); this.refreshCamModeUI(); this.refreshHUD();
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
  setCinematicCam(on, s = false) { this.renderer.setCinematicEnabled(!!on); this.refreshCamModeUI(); if (!s) this.showCallout(on ? 'CINEMATIC BLITZ CAM ON' : 'WIDE STADIUM CAM'); }
  toggleCinematicCam() { this.setCinematicCam(!this.renderer?.director?.enabled, false); }

  createCallbacks() {
    return {
      onFlipper: (_, up) => { if (this.mode === 'playing') this.audio.playFlipper(up); },
      onLaunch: (ch, b) => { this.audio.playLaunch(ch); this.renderer.spawnSparks(b.x, b.y, '#facc15', 16, 220); this.showCallout('HIKE! DRIVE FOR THE FIRST DOWN!'); },
      onNudge: () => { this.renderer.addShake(5); this.audio.playSling(); },
      onBumperHit: (b) => { this.score += b.score; this.audio.playBumper(b.tier, 1); this.renderer.spawnRing(b.x, b.y, b.r + 36, b.ring, 3); this.renderer.spawnPopup(b.x, b.y - 16, `+${b.score}`, b.ring); this.refreshHUD(); },
      onSling: (_, b) => { this.score += 200; this.audio.playSling(); this.renderer.spawnSparks(b.x, b.y, '#4ade80', 8, 180); },
      onFirstDown: (bar) => {
        this.firstDowns++;
        this.ballsLeft = 4; // Classic Football: First Down resets all 4 Downs!
        this.score += 2500;
        this.audio.playGateBreakChord(bar.tier);
        this.renderer.triggerShatterCam(PLAYFIELD_CX, bar.y, 'gate');
        this.renderer.pulseEdge('#4ade80');
        this.renderer.spawnConfetti(PLAYFIELD_CX, bar.y, ['#facc15', '#4ade80', '#ffffff'], 24);
        this.showCallout('FIRST DOWN! DOWNS RESET TO 1ST & 10!');
        this.refreshHUD();
      },
      onTwoPointStart: (sc) => { this.audio.playSecretWarp(); this.renderer.spawnRing(sc.x, sc.y, 90, '#facc15', 4); },
      onTwoPointConversion: (sc, ball) => {
        this.firstDowns += 2; this.ballsLeft = 4; this.score += sc.score;
        this.audio.playJackpotFanfare(); this.renderer.triggerShatterCam(ball.x, ball.y, 'multiball');
        this.renderer.spawnConfetti(ball.x, ball.y, ['#facc15', '#4ade80', '#ffffff'], 30);
        this.showCallout('2-POINT CONVERSION! +20 YARDS +10,000!'); this.refreshHUD();
      },
      onRampEnter: (r) => { this.audio.playTubeRide(0.7); this.renderer.spawnPopup(r.entry.x, r.entry.y - 20, 'BLITZ EXPRESS!', '#facc15', true); this.showCallout('BLITZ EXPRESS ROUTE!'); },
      onRampComplete: (r) => { this.score += 1500; this.audio.playClimb(r.toTier); this.refreshHUD(); },
      onBarrierCrack: (bar) => { this.score += 500; this.audio.playBarrierCrack(); this.refreshHUD(); },
      onTierChange: (newT) => {
        this.activeTier = newT;
        if (newT > this.peakTier) {
          this.peakTier = newT; this.audio.playTierScaleNote(newT); this.renderer.setLitTiers(this.physics.litTiers);
          if (newT === 10) this.physics.startSummitClimax();
        }
        this.audio.setTier(newT); this.refreshHUD();
      },
      onSummitStart: () => { this.audio.playJackpotFanfare(); this.renderer.triggerShatterCam(PLAYFIELD_CX, tierTopY(10) + 280, 'multiball'); this.showCallout('GOAL TO GO! BREAK ALL 3 END-ZONE PYLONS!'); this.refreshHUD(); },
      onSummitSealHit: (sl, d, tot) => { this.score += 5000; this.audio.playGateBreakChord(10); this.renderer.spawnConfetti(sl.x, sl.y, ['#facc15', '#4ade80', '#ffffff'], 20); this.showCallout(`PYLON SMASHED ${d}/${tot}!`); this.refreshHUD(); },
      onSummitComplete: () => {
        this.touchdowns++; this.score += 50000; this.audio.playJackpotFanfare();
        this.renderer.triggerShatterCam(PLAYFIELD_CX, tierTopY(10) + 220, 'multiball');
        this.renderer.spawnConfetti(PLAYFIELD_CX, tierTopY(10) + 220, ['#facc15', '#4ade80', '#ef4444', '#ffffff'], 42);
        this.showCallout('TOUCHDOWN! CHAMPIONS OF THE GRIDIRON!'); this.refreshHUD();
      },
      onKickback: (kb) => { this.audio.playKickback(); this.renderer.spawnPopup(kb.x + 20, kb.y - 20, 'STIFF ARM SAVE!', '#facc15', true); },
      onBallDrained: () => {
        if (this.physics.balls.length > 0) return;
        this.ballsLeft--;
        if (this.ballsLeft > 0) {
          const b = this.physics.spawnBallOnPlunger(this.peakTier === 1);
          if (this.peakTier > 1) this.physics.advanceToYardTier(this.peakTier, b);
          const downIdx = Math.max(0, Math.min(3, 4 - this.ballsLeft));
          this.showCallout(`${DOWN_NAMES[downIdx]} — SNAP BALL!`);
        } else this.endGame();
        this.refreshHUD();
      },
    };
  }

  buildFieldRail() {
    const rail = document.getElementById('tier-rail'); if (!rail) return; rail.innerHTML = '';
    for (let t = 10; t >= 1; t--) {
      const th = TIER_THEMES[t - 1];
      const n = document.createElement('div'); n.className = 'rail-node'; n.dataset.tier = String(t);
      n.innerHTML = `<div class="rail-num">${t === 10 ? 'TD' : `${t}0`}</div><div class="rail-info"><div class="rail-title">${th.name}</div><div class="rail-sub">${th.homage}</div></div><div class="rail-gate ${t === 10 ? 'open' : ''}"></div>`;
      rail.appendChild(n);
    }
  }

  showCallout(msg) { const el = document.getElementById('callout'); if (!el) return; el.textContent = msg; el.classList.add('show'); this.lastCallout = msg; this.calloutTimer = 2.2; }

  bindUI() {
    window.addEventListener('resize', () => this.renderer.resize());
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
      this.audio.init();
      if (e.code === 'KeyM') { this.cycleSoundMode(); return; }
      if (e.code === 'KeyC') { this.toggleCinematicCam(); return; }
      if (this.mode !== 'playing') { if (e.code === 'Space' || e.code === 'Enter') this.startGame(); return; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyZ') this.keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Slash') this.keys.right = true;
      if (e.code === 'Space' || e.code === 'ArrowDown') this.physics.startPlunger();
      if (e.code === 'ArrowUp' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.physics.nudge(this.keys.left ? -1 : this.keys.right ? 1 : 0);
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyZ') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Slash') this.keys.right = false;
      if (e.code === 'Space' || e.code === 'ArrowDown') this.physics.releasePlunger();
    });
    const bindHold = (el, d, u) => { if (!el) return; el.addEventListener('pointerdown', (e) => { e.preventDefault(); this.audio.init(); el.classList.add('active'); d(); }); const rel = () => { el.classList.remove('active'); u(); }; el.addEventListener('pointerup', rel); el.addEventListener('pointercancel', rel); el.addEventListener('pointerleave', rel); };
    bindHold(document.getElementById('touch-left'), () => { this.touch.left = true; }, () => { this.touch.left = false; });
    bindHold(document.getElementById('touch-right'), () => { this.touch.right = true; }, () => { this.touch.right = false; });
    bindHold(document.getElementById('touch-launch'), () => { this.physics.startPlunger(); }, () => { this.physics.releasePlunger(); });
    document.getElementById('btn-play')?.addEventListener('click', () => { this.audio.init(); this.startGame(); });
    document.getElementById('btn-restart')?.addEventListener('click', () => { this.audio.init(); this.startGame(); });
    const tm = () => { this.audio.init(); this.audio.setMuted(!this.audio.muted); const b = document.getElementById('btn-mute'); if (b) b.textContent = this.audio.muted ? '🔇 MUTED' : '🔊 AUDIO ON'; const m = document.getElementById('btn-mute-mobile'); if (m) m.textContent = this.audio.muted ? '🔇' : '🔊'; };
    document.getElementById('btn-mute')?.addEventListener('click', tm); document.getElementById('btn-mute-mobile')?.addEventListener('click', tm);
    document.getElementById('btn-sound-mode')?.addEventListener('click', () => this.cycleSoundMode()); document.getElementById('btn-sound-mode-mobile')?.addEventListener('click', () => this.cycleSoundMode());
    document.getElementById('btn-cinematic-cam')?.addEventListener('click', () => this.toggleCinematicCam()); document.getElementById('btn-cinematic-cam-mobile')?.addEventListener('click', () => this.toggleCinematicCam());
  }

  startGame() {
    this.machine = buildMachine(); this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);
    this.mode = 'playing'; this.score = 0; this.ballsLeft = 4; this.firstDowns = 0; this.touchdowns = 0;
    this.activeTier = 1; this.peakTier = 1; this.focusTierOverride = null; this.timeScale = 1.0;
    this.audio.setMode(this.soundMode); this.renderer.setLitTiers(this.physics.litTiers); this.refreshCamModeUI();
    this.physics.spawnBallOnPlunger(true); this.renderer.updateCamera(0.016, 'playing', 0, 1);
    document.getElementById('overlay')?.classList.remove('visible');
    const sum = document.getElementById('overlay-summary'); if (sum) sum.style.display = 'none';
    this.showCallout('1ST & 10 ON OWN 10 · HOLD KICKOFF!'); this.refreshHUD();
  }

  endGame() {
    this.mode = 'gameover';
    document.getElementById('overlay-title').textContent = 'TURNOVER ON DOWNS';
    document.getElementById('overlay-desc').textContent = `Drove to ${TIER_THEMES[this.peakTier - 1].yardLabel} with ${this.firstDowns} First Downs.`;
    const sum = document.getElementById('overlay-summary'); if (sum) { sum.style.display = 'block'; sum.innerHTML = `FIRST DOWNS: <strong>${this.firstDowns}</strong> · SCORE: <strong>${this.score.toLocaleString()}</strong>`; }
    document.getElementById('btn-play').textContent = 'KICKOFF NEW DRIVE'; document.getElementById('overlay')?.classList.add('visible');
  }

  refreshHUD() {
    const us = document.getElementById('ui-score'); if (!us) return;
    us.textContent = this.score.toLocaleString();
    document.getElementById('hud-score').textContent = this.score.toLocaleString();
    const curT = Math.max(1, Math.min(10, Number(this.focusTierOverride || this.activeTier) || 1));
    const th = TIER_THEMES[curT - 1];
    const dIdx = Math.max(0, Math.min(3, 4 - this.ballsLeft));
    document.getElementById('ui-peak').textContent = th.yardLabel;
    document.getElementById('ui-mult').textContent = DOWN_NAMES[dIdx];
    document.getElementById('ui-fds').textContent = `${this.firstDowns} · ${this.touchdowns}`;
    document.getElementById('hud-down').textContent = `${dIdx + 1}${['ST','ND','RD','TH'][dIdx]}`;
    const ub = document.getElementById('ui-balls');
    if (ub) { ub.innerHTML = ''; for (let i = 0; i < 4; i++) { const p = document.createElement('span'); p.className = 'ball-pip' + (i >= this.ballsLeft ? ' spent' : ''); ub.appendChild(p); } }
    document.getElementById('hud-tier-badge').textContent = th.yardLabel;
    document.getElementById('hud-tier-name').textContent = th.name;
    const barEl = document.getElementById('hud-barrier-state');
    if (barEl) {
      barEl.classList.toggle('summit', !!this.physics.summitActive || !!this.physics.summitCompleted);
      if (this.physics.summitCompleted) barEl.textContent = 'TOUCHDOWN CHAMPION!';
      else if (this.physics.summitActive) barEl.textContent = `PYLONS ${this.physics.m.summitSeals.filter((x) => x.hit).length}/3`;
      else barEl.textContent = `D-LINE ▲ FIRST DOWN`;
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
      mode: this.mode, score: this.score, ballsLeft: this.ballsLeft, firstDowns: this.firstDowns, touchdowns: this.touchdowns,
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
    // Hit Two-Point Conversion Skill Shot -> Warps from Own 10 -> Own 30 (+10,000, First Downs reset!)
    const tp = game.machine.saucers[0];
    debugHandle.placeBall(tp.x, tp.y, 0, -220);
    debugHandle.stepFrames(85);
    const qa = game.getQA();
    qa.signatureSummary = `2-Pt Conversion -> Tier ${qa.peakTier}, FirstDowns=${qa.firstDowns}, Downs=${qa.ballsLeft}`;
    return qa;
  },
  testSummit: () => {
    const b = game.physics.balls[0] || game.physics.spawnBallOnPlunger(false);
    game.physics.advanceToYardTier(10, b); game.physics.startSummitClimax();
    for (const s of game.machine.summitSeals) { debugHandle.placeBall(s.x, s.y, 0, -280); debugHandle.stepFrames(8); }
    debugHandle.focusTier(10); debugHandle.stepFrames(12);
    const qa = game.getQA(); qa.summitSummary = `TOUCHDOWN! TD=${qa.touchdowns}, Score=${qa.score}`; return qa;
  },
  getState: () => game.getQA(),
};
window.__pinball = debugHandle;
