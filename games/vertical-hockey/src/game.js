// SOLARIS RINK — Game Controller, Goal Counter, Hat Trick Multiball w/ Raining Hats & Period Face-Offs

import { buildMachine, TIER_THEMES, tierTopY, PLAYFIELD_CX } from './levels.js';
import { PhysicsWorld } from './physics.js';
import { Renderer } from './renderer.js';
import { SoundEngine } from './audio.js';

const SOUND_MODES = ['cathedral', '8bit', '16bit'];
const SOUND_LABELS = {
  cathedral: { desktop: '♪ SYNTH: ARENA', mobile: 'ARENA', title: 'ARENA ORGAN SYNTH' },
  '8bit': { desktop: '♪ SYNTH: 8-BIT', mobile: '8BIT', title: '8-BIT SQUARE SYNTH' },
  '16bit': { desktop: '♪ SYNTH: 16-BIT FM', mobile: 'FM16', title: '16-BIT FM SYNTH' },
};

class Game {
  constructor() {
    this.canvas = document.getElementById('pinball-canvas');
    this.machine = buildMachine();
    this.audio = new SoundEngine();

    this.mode = 'attract';
    this.score = 0;
    this.goals = 0;
    this.hatTrickProgress = 0;
    this.hatTrickCount = 0;
    this.ballsLeft = 3;
    this.activeTier = 1;
    this.peakTier = 1;
    this.soundMode = this.audio.mode || 'cathedral';
    this.focusTierOverride = null;
    this.attractTime = 0;
    this.calloutTimer = 0;
    this.lastCallout = '';
    this.timeScale = 1.0;

    this.keys = { left: false, right: false };
    this.touch = { left: false, right: false };
    this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);

    this.bindUI();
    this.buildBracket();
    this.refreshSoundModeUI();
    this.refreshCamModeUI();
    this.refreshHUD();

    this.lastTs = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  refreshSoundModeUI() {
    const info = SOUND_LABELS[this.soundMode] || SOUND_LABELS.cathedral;
    const b = document.getElementById('btn-sound-mode'), m = document.getElementById('btn-sound-mode-mobile');
    if (b) { b.textContent = info.desktop; b.dataset.mode = this.soundMode; }
    if (m) { m.textContent = info.mobile; m.dataset.mode = this.soundMode; }
  }
  setSoundMode(mode, silent = false) {
    if (!SOUND_MODES.includes(mode)) return;
    this.soundMode = mode; this.audio.init(); this.audio.setMode(mode); this.refreshSoundModeUI();
    if (!silent) { this.audio.playTarget(2); this.showCallout(SOUND_LABELS[mode].title); }
  }
  cycleSoundMode() { this.setSoundMode(SOUND_MODES[(SOUND_MODES.indexOf(this.soundMode) + 1) % SOUND_MODES.length], false); }

  refreshCamModeUI() {
    const on = !!this.renderer?.director?.enabled;
    const b = document.getElementById('btn-cinematic-cam'), m = document.getElementById('btn-cinematic-cam-mobile');
    if (b) { b.textContent = on ? '🎥 CAM: CINEMATIC' : '🎥 CAM: WIDE'; b.dataset.mode = on ? 'cinematic' : 'wide'; }
    if (m) { m.textContent = on ? 'CINE' : 'WIDE'; m.dataset.mode = on ? 'cinematic' : 'wide'; }
  }
  setCinematicCam(on, silent = false) {
    this.renderer.setCinematicEnabled(!!on); this.refreshCamModeUI();
    if (!silent) this.showCallout(on ? 'CINEMATIC BREAKAWAY CAM' : 'WIDE ARENA CAM');
  }
  toggleCinematicCam() { this.setCinematicCam(!this.renderer?.director?.enabled, false); }

  triggerHatTrickMultiball(tier) {
    this.hatTrickCount++;
    const top = tierTopY(tier);
    const needed = Math.max(0, 3 - this.physics.balls.length);
    for (let i = 0; i < needed; i++) {
      this.physics.spawnBonusBall(PLAYFIELD_CX - 36 + i * 72, top + 660, (i === 0 ? -240 : 240), -480);
    }
    this.score += 15000;
    this.audio.setStarShimmer(true);
    this.audio.playJackpotFanfare();
    this.renderer.setHatRain(true);
    this.renderer.triggerShatterCam(PLAYFIELD_CX, top + 400, 'multiball');
    this.renderer.spawnConfetti(PLAYFIELD_CX, top + 400, ['#e11d48', '#38bdf8', '#fde047', '#ffffff'], 34);
    this.showCallout('HAT TRICK MULTIBALL! HATS RAINING ON THE ICE!');
    this.refreshHUD();
  }

  createCallbacks() {
    return {
      onFlipper: (_, up) => { if (this.mode === 'playing') this.audio.playFlipper(up); },
      onLaunch: (ch, ball) => {
        this.audio.playLaunch(ch);
        if (ch >= 0.9) {
          this.score += 500;
          this.renderer.spawnPopup(ball.x, ball.y - 24, 'SLAP SHOT! +500', '#38bdf8', true);
          this.showCallout('SLAP SHOT FACE-OFF!');
        } else {
          this.showCallout(`PERIOD ${4 - this.ballsLeft} FACE-OFF!`);
        }
      },
      onNudge: () => { this.renderer.addShake(5); this.audio.playSling(); },
      onBumperHit: (b) => {
        this.score += b.score; this.audio.playBumper(b.tier, 1);
        this.renderer.spawnRing(b.x, b.y, b.r + 36, b.ring, 3);
        this.renderer.spawnPopup(b.x, b.y - 16, `+${b.score}`, b.ring); this.refreshHUD();
      },
      onSling: (_, b) => { this.score += 200; this.audio.playSling(); this.renderer.spawnSparks(b.x, b.y, '#38bdf8', 8, 190); },
      onBashToy: (toy) => {
        this.score += toy.score;
        this.audio.playBashToy(toy.kind === 'goalie');
        this.renderer.addShake(4.5);
        this.renderer.spawnPopup(toy.x, toy.y - 22, toy.kind === 'goalie' ? 'GOALIE SAVE!' : `CUP +${toy.score}`, '#f43f5e', true);
        if (toy.triggersCrownMultiball && toy.hits >= toy.hitsNeeded) { toy.hits = 0; this.physics.startSummitClimax(); }
        this.refreshHUD();
      },
      onSaucerCapture: (sc) => {
        this.audio.playSaucerCapture();
        this.renderer.spawnRing(sc.x, sc.y, 70, '#f43f5e', 3.5);
        this.renderer.spawnPopup(sc.x, sc.y - 24, 'GOAL LIGHT!', '#f43f5e', true);
      },
      onGoalScored: (goal, ball) => {
        this.goals++;
        this.hatTrickProgress++;
        this.score += 4000;
        this.audio.playJackpotFanfare();
        this.audio.playGateBreakChord(goal.tier);
        this.renderer.triggerShatterCam(goal.x, goal.y, 'gate');
        this.renderer.pulseEdge('#f43f5e');
        this.renderer.spawnConfetti(goal.x, goal.y, ['#e11d48', '#38bdf8', '#ffffff'], 26);
        this.showCallout(`GOAL #${this.goals}! TOP SHELF SNIPE!`);
        if (this.hatTrickProgress >= 3) {
          this.hatTrickProgress = 0;
          this.triggerHatTrickMultiball(Math.min(10, goal.targetTier));
        }
        if (goal.tier === 9) this.physics.startSummitClimax();
        this.refreshHUD();
      },
      onRampEnter: (r, b) => {
        this.audio.playTubeRide(0.7);
        this.renderer.spawnPopup(r.entry.x, r.entry.y - 20, 'BREAKAWAY!', '#38bdf8', true);
        this.showCallout('BREAKAWAY EXPRESS LANE!');
      },
      onRampComplete: (r, b) => { this.score += 1400; this.audio.playClimb(r.toTier); this.refreshHUD(); },
      onBarrierCrack: (bar) => { this.score += 450; this.audio.playBarrierCrack(); this.refreshHUD(); },
      onBarrierShatter: (bar) => {
        this.score += 2000; this.audio.playGateBreakChord(bar.tier);
        this.renderer.triggerShatterCam(PLAYFIELD_CX, bar.y, 'gate');
        this.showCallout(`${bar.name.toUpperCase()} BROKEN!`); this.refreshHUD();
      },
      onTierChange: (newTier) => {
        this.activeTier = newTier;
        if (newTier > this.peakTier) {
          this.peakTier = newTier;
          this.audio.playTierScaleNote(newTier);
          this.renderer.setLitTiers(this.physics.litTiers);
          if (newTier === 10) this.physics.startSummitClimax();
        }
        this.audio.setTier(newTier); this.refreshHUD();
      },
      onSummitStart: () => {
        this.audio.playJackpotFanfare();
        this.renderer.setHatRain(true);
        this.renderer.triggerShatterCam(PLAYFIELD_CX, tierTopY(10) + 280, 'multiball');
        this.showCallout('CHAMPIONSHIP OVERTIME · 3 TOP-SHELF GOALS!');
        this.refreshHUD();
      },
      onSummitSealHit: (sl, done, total) => {
        this.score += 5000; this.audio.playGateBreakChord(10);
        this.renderer.spawnConfetti(sl.x, sl.y, ['#fde047', '#f43f5e', '#38bdf8'], 20);
        this.showCallout(`OVERTIME GOAL ${done}/${total}!`); this.refreshHUD();
      },
      onSummitComplete: () => {
        this.score += 40000; this.audio.playJackpotFanfare(); this.renderer.setHatRain(true);
        this.renderer.triggerShatterCam(PLAYFIELD_CX, tierTopY(10) + 220, 'multiball');
        this.renderer.spawnConfetti(PLAYFIELD_CX, tierTopY(10) + 220, ['#fde047', '#f43f5e', '#38bdf8', '#ffffff'], 42);
        this.showCallout('CHAMPIONSHIP CUP WON! HATS EVERYWHERE!'); this.refreshHUD();
      },
      onKickback: (kb) => { this.audio.playKickback(); this.renderer.spawnPopup(kb.x + 20, kb.y - 20, 'ICING SAVE!', '#38bdf8', true); },
      onBallDrained: () => {
        if (this.physics.balls.length > 0) return;
        this.audio.setStarShimmer(false);
        this.ballsLeft--;
        if (this.ballsLeft > 0) {
          this.physics.spawnBallOnPlunger(true);
          this.showCallout(`PERIOD ${4 - this.ballsLeft} FACE-OFF — SLAP SHOT!`);
        } else {
          this.endGame();
        }
        this.refreshHUD();
      },
    };
  }

  buildBracket() {
    const rail = document.getElementById('tier-rail');
    if (!rail) return; rail.innerHTML = '';
    for (let t = 10; t >= 1; t--) {
      const th = TIER_THEMES[t - 1];
      const n = document.createElement('div');
      n.className = 'rail-node'; n.dataset.tier = String(t);
      n.innerHTML = `<div class="rail-num">${t}</div><div class="rail-info"><div class="rail-title">${th.name}</div><div class="rail-sub">${th.homage}</div></div><div class="rail-gate ${t === 10 ? 'open' : ''}"></div>`;
      rail.appendChild(n);
    }
  }

  showCallout(msg) {
    const el = document.getElementById('callout'); if (!el) return;
    el.textContent = msg; el.classList.add('show'); this.lastCallout = msg; this.calloutTimer = 2.2;
  }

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
    const bindHold = (el, onDown, onUp) => {
      if (!el) return;
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); this.audio.init(); el.classList.add('active'); onDown(); });
      const rel = () => { el.classList.remove('active'); onUp(); };
      el.addEventListener('pointerup', rel); el.addEventListener('pointercancel', rel); el.addEventListener('pointerleave', rel);
    };
    bindHold(document.getElementById('touch-left'), () => { this.touch.left = true; }, () => { this.touch.left = false; });
    bindHold(document.getElementById('touch-right'), () => { this.touch.right = true; }, () => { this.touch.right = false; });
    bindHold(document.getElementById('touch-launch'), () => { this.physics.startPlunger(); }, () => { this.physics.releasePlunger(); });
    document.getElementById('btn-play')?.addEventListener('click', () => { this.audio.init(); this.startGame(); });
    document.getElementById('btn-restart')?.addEventListener('click', () => { this.audio.init(); this.startGame(); });
    const toggleMute = () => {
      this.audio.init(); this.audio.setMuted(!this.audio.muted);
      const b = document.getElementById('btn-mute'); if (b) b.textContent = this.audio.muted ? '🔇 MUTED' : '🔊 AUDIO ON';
      const m = document.getElementById('btn-mute-mobile'); if (m) m.textContent = this.audio.muted ? '🔇' : '🔊';
    };
    document.getElementById('btn-mute')?.addEventListener('click', toggleMute);
    document.getElementById('btn-mute-mobile')?.addEventListener('click', toggleMute);
    document.getElementById('btn-sound-mode')?.addEventListener('click', () => this.cycleSoundMode());
    document.getElementById('btn-sound-mode-mobile')?.addEventListener('click', () => this.cycleSoundMode());
    document.getElementById('btn-cinematic-cam')?.addEventListener('click', () => this.toggleCinematicCam());
    document.getElementById('btn-cinematic-cam-mobile')?.addEventListener('click', () => this.toggleCinematicCam());
  }

  startGame() {
    this.machine = buildMachine();
    this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);
    this.mode = 'playing'; this.score = 0; this.goals = 0; this.hatTrickProgress = 0; this.hatTrickCount = 0;
    this.ballsLeft = 3; this.activeTier = 1; this.peakTier = 1; this.focusTierOverride = null; this.timeScale = 1.0;
    this.audio.setStarShimmer(false); this.audio.setMode(this.soundMode);
    this.renderer.setLitTiers(this.physics.litTiers); this.refreshCamModeUI();
    this.physics.spawnBallOnPlunger(true); this.renderer.updateCamera(0.016, 'playing', 0, 1);
    document.getElementById('overlay')?.classList.remove('visible');
    const sum = document.getElementById('overlay-summary'); if (sum) sum.style.display = 'none';
    this.showCallout('PERIOD 1 FACE-OFF · SLAP SHOT!'); this.refreshHUD();
  }

  endGame() {
    this.mode = 'gameover';
    document.getElementById('overlay-title').textContent = 'FINAL HORN';
    document.getElementById('overlay-desc').textContent = `Scored ${this.goals} Goals (${this.hatTrickCount} Hat Tricks) reaching Rink ${this.peakTier}/10.`;
    const sum = document.getElementById('overlay-summary');
    if (sum) { sum.style.display = 'block'; sum.innerHTML = `GOALS: <strong>${this.goals}</strong> · SCORE: <strong>${this.score.toLocaleString()}</strong>`; }
    document.getElementById('btn-play').textContent = 'PLAY AGAIN';
    document.getElementById('overlay')?.classList.add('visible');
  }

  refreshHUD() {
    const uScore = document.getElementById('ui-score'); if (!uScore) return;
    uScore.textContent = this.score.toLocaleString();
    const ug = document.getElementById('ui-goals'); if (ug) ug.textContent = String(this.goals);
    const hs = document.getElementById('hud-score'); if (hs) hs.textContent = this.score.toLocaleString();
    const hg = document.getElementById('hud-goals'); if (hg) hg.textContent = String(this.goals);
    const curT = Math.max(1, Math.min(10, Number(this.focusTierOverride || this.activeTier) || 1));
    const th = TIER_THEMES[curT - 1];
    const pk = document.getElementById('ui-peak'); if (pk) pk.textContent = `P${th.period} · ${curT}/10`;
    const mu = document.getElementById('ui-mult'); if (mu) mu.textContent = `${this.hatTrickProgress} / 3`;
    const mb = document.getElementById('ui-multiball-row');
    if (mb) {
      if (this.physics.balls.length > 1) { mb.style.display = 'flex'; document.getElementById('ui-orbs').textContent = String(this.physics.balls.length); }
      else mb.style.display = 'none';
    }
    const ub = document.getElementById('ui-balls');
    if (ub) { ub.innerHTML = ''; for (let i = 0; i < 3; i++) { const p = document.createElement('span'); p.className = 'ball-pip' + (i >= this.ballsLeft ? ' spent' : ''); ub.appendChild(p); } }
    document.getElementById('hud-tier-badge').textContent = `P${th.period} · R${curT}`;
    document.getElementById('hud-tier-name').textContent = th.name;
    const barEl = document.getElementById('hud-barrier-state');
    if (barEl) {
      barEl.classList.toggle('summit', !!this.physics.summitActive || !!this.physics.summitCompleted);
      if (this.physics.summitCompleted) barEl.textContent = 'CUP CHAMPION!';
      else if (this.physics.summitActive) barEl.textContent = `OVERTIME SEALS ${this.physics.m.summitSeals.filter((x) => x.hit).length}/3`;
      else barEl.textContent = `HAT TRICK ${this.hatTrickProgress}/3 ▲`;
    }
    for (const node of document.querySelectorAll('#tier-rail .rail-node')) {
      const n = Number(node.dataset.tier);
      node.classList.toggle('active', n === curT);
      node.classList.toggle('reached', n <= this.peakTier);
      const b = this.physics.barrierByTier.get(n), ge = node.querySelector('.rail-gate');
      if (ge && b) ge.classList.toggle('open', !!b.broken);
    }
  }

  computeTimeScale(dt) {
    const dir = this.renderer?.director;
    if (dir?.step) {
      const r = dir.step(dt, this.physics, this.mode, this.attractTime, this.focusTierOverride, this.renderer.viewWorldH || 1040);
      this.timeScale = typeof r === 'number' ? r : (r?.timeScale ?? dir.timeScale ?? 1);
      return this.timeScale;
    }
    return 1.0;
  }

  loop(ts) {
    const realDt = Math.min(0.033, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    if (this.calloutTimer > 0) { this.calloutTimer -= realDt; if (this.calloutTimer <= 0) document.getElementById('callout')?.classList.remove('show'); }
    const sc = this.computeTimeScale(realDt), simDt = realDt * sc;
    if (this.mode === 'playing') {
      this.physics.setInputs({ left: this.keys.left || this.touch.left, right: this.keys.right || this.touch.right });
      this.physics.step(simDt);
    } else if (this.mode === 'attract') { this.attractTime += realDt; this.physics.time += realDt; }
    this.renderer.updateCamera(realDt, this.mode, this.attractTime, this.focusTierOverride, false);
    this.renderer.updateEffects(simDt); this.renderer.render(realDt);
    requestAnimationFrame(this.loop);
  }

  getQA() {
    const cam = this.renderer.getCameraTelemetry(), b0 = this.physics.balls[0] || null;
    return {
      mode: this.mode, score: this.score, goals: this.goals, hatTricks: this.hatTrickCount, activeBalls: this.physics.balls.length,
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
  firePlunger: (ch = 0.94) => { game.physics.plungerCharging = true; game.physics.plungerCharge = ch; game.physics.releasePlunger(); },
  focusTier: (t) => { game.focusTierOverride = t; if (t) { game.renderer.updateCamera(0.016, game.mode, game.attractTime, t, true); game.refreshHUD(); } },
  placeBall: (x, y, vx = 0, vy = 0) => {
    let b = game.physics.balls[0] || game.physics.spawnBallOnPlunger(false);
    b.inPlunger = false; b.rampState = b.wireformState = b.saucerState = null; b.z = 0; b.y3d = 8;
    b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.tier = Math.max(1, Math.min(10, 10 - Math.floor(y / 920)));
    game.activeTier = b.tier; if (b.tier > game.peakTier) game.peakTier = b.tier;
    game.focusTierOverride = null; game.refreshHUD(); return b;
  },
  stepFrames: (n = 30, dt = 1 / 60) => {
    for (let i = 0; i < n; i++) {
      const sc = game.computeTimeScale(dt), simDt = dt * sc;
      game.physics.setInputs({ left: game.keys.left, right: game.keys.right });
      game.physics.step(simDt);
      game.renderer.updateCamera(dt, game.mode, game.attractTime, game.focusTierOverride, false);
      game.renderer.updateEffects(simDt);
      if (i < n - 1) game.renderer._syncDynamicObjects(game.physics.time);
    }
    game.renderer.render(dt); game.refreshHUD(); return game.getQA();
  },
  testSignature: (disableCamCheck = false) => {
    const r0 = game.machine.ramps[0];
    debugHandle.placeBall(r0.entry.x, r0.entry.y + 12, 0, -780);
    debugHandle.stepFrames(16);
    if (disableCamCheck) return game.getQA();
    // Score 3 goals (allow slow-mo cup hold to complete every goal!) -> trigger Hat Trick Multiball + raining 3D hats!
    for (let k = 0; k < 3; k++) {
      const g = game.machine.saucers[k];
      debugHandle.placeBall(g.x, g.y, 0, -240);
      debugHandle.stepFrames(85);
    }
    debugHandle.stepFrames(8);
    const qa = game.getQA();
    qa.signatureSummary = `Goals=${qa.goals}, HatTricks=${qa.hatTricks}, Pucks=${qa.activeBalls}`;
    return qa;
  },
  testSummit: () => {
    const b = game.physics.balls[0] || game.physics.spawnBallOnPlunger(false);
    game.physics.advanceToRink(10, b);
    game.physics.startSummitClimax();
    for (const s of game.machine.summitSeals) { debugHandle.placeBall(s.x, s.y, 0, -280); debugHandle.stepFrames(8); }
    debugHandle.focusTier(10); debugHandle.stepFrames(12);
    const qa = game.getQA();
    qa.summitSummary = `Championship Cup Won! Goals=${qa.goals}, Score=${qa.score}`;
    return qa;
  },
  getState: () => game.getQA(),
};
window.__pinball = debugHandle;
