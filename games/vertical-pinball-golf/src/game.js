// SOLARIS LINKS — Game Controller, 9-Hole Golf Scorecard, Stroke/Hazard Logic & QA Hooks

import { buildMachine, TIER_THEMES, HOLE_PARS, tierTopY, PLAYFIELD_CX } from './levels.js';
import { PhysicsWorld } from './physics.js';
import { Renderer } from './renderer.js';
import { SoundEngine } from './audio.js';

const SOUND_MODES = ['cathedral', '8bit', '16bit'];
const SOUND_LABELS = {
  cathedral: { desktop: '♪ SYNTH: LINKS', mobile: 'LINKS', title: 'ACOUSTIC LINKS SYNTH' },
  '8bit': { desktop: '♪ SYNTH: 8-BIT', mobile: '8BIT', title: '8-BIT SQUARE SYNTH' },
  '16bit': { desktop: '♪ SYNTH: 16-BIT FM', mobile: 'FM16', title: '16-BIT FM SYNTH' },
};

function formatRelPar(diff) {
  if (diff === 0) return 'E';
  return diff > 0 ? `+${diff}` : String(diff);
}

function scoreTerm(strokes, par) {
  if (strokes === 1) return { label: 'HOLE IN ONE!', cls: 'eagle' };
  const d = strokes - par;
  if (d <= -2) return { label: 'EAGLE!', cls: 'eagle' };
  if (d === -1) return { label: 'BIRDIE!', cls: 'birdie' };
  if (d === 0) return { label: 'PAR', cls: 'par' };
  if (d === 1) return { label: 'BOGEY', cls: 'bogey' };
  return { label: d >= 4 ? 'MAX PICKUP' : `+${d}`, cls: 'bogey' };
}

class Game {
  constructor() {
    this.canvas = document.getElementById('pinball-canvas');
    this.machine = buildMachine();
    this.audio = new SoundEngine();

    this.mode = 'attract';
    this.score = 0;
    this.ballsLeft = 3;
    this.activeTier = 1;
    this.peakTier = 1;
    this.soundMode = this.audio.mode || 'cathedral';
    this.focusTierOverride = null;
    this.attractTime = 0;
    this.calloutTimer = 0;
    this.lastCallout = '';
    this.timeScale = 1.0;

    this.holeStrokes = new Array(10).fill(0);
    this.holeScores = new Array(10).fill(null);
    this.holesCompleted = 0;

    this.golfStats = {
      teeShots: 0,
      strokes: 0,
      cupHoleOuts: 0,
      birdiesOrBetter: 0,
      bunkersHit: 0,
      waterPenalties: 0,
      pickups: 0,
    };

    this.keys = { left: false, right: false };
    this.touch = { left: false, right: false };

    this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);

    this.bindUI();
    this.buildScorecard();
    this.refreshSoundModeUI();
    this.refreshCamModeUI();
    this.renderer.setLitTiers(this.physics.litTiers);
    this.refreshHUD();

    this.lastTs = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  recordStroke(hole, reason = 'STROKE') {
    const hIdx = Math.max(0, Math.min(9, hole - 1));
    this.holeStrokes[hIdx]++;
    this.golfStats.strokes++;
    const st = this.holeStrokes[hIdx];
    if (hIdx < 9 && st >= 8 && this.holeScores[hIdx] === null) {
      this.holeScores[hIdx] = 8;
      this.holesCompleted++;
      this.golfStats.pickups++;
      this.showCallout(`HOLE ${hole} · 8-STROKE PICKUP → HOLE ${hole + 1}`);
      const b = this.physics.balls[0];
      if (hole < 9) this.physics.advanceToHole(hole + 1, b);
      else this.physics.advanceToHole(10, b);
    }
    this.refreshHUD();
  }

  refreshSoundModeUI() {
    const info = SOUND_LABELS[this.soundMode] || SOUND_LABELS.cathedral;
    const btn = document.getElementById('btn-sound-mode');
    const mob = document.getElementById('btn-sound-mode-mobile');
    if (btn) { btn.textContent = info.desktop; btn.dataset.mode = this.soundMode; }
    if (mob) { mob.textContent = info.mobile; mob.dataset.mode = this.soundMode; }
  }

  setSoundMode(mode, silent = false) {
    if (!SOUND_MODES.includes(mode)) return;
    this.soundMode = mode;
    this.audio.init();
    this.audio.setMode(mode);
    this.refreshSoundModeUI();
    if (!silent) { this.audio.playTarget(2); this.showCallout(SOUND_LABELS[mode].title); }
  }

  cycleSoundMode() {
    const next = SOUND_MODES[(SOUND_MODES.indexOf(this.soundMode) + 1) % SOUND_MODES.length];
    this.setSoundMode(next, false);
  }

  refreshCamModeUI() {
    const on = !!this.renderer?.director?.enabled;
    const btn = document.getElementById('btn-cinematic-cam');
    const mob = document.getElementById('btn-cinematic-cam-mobile');
    if (btn) { btn.textContent = on ? '🎥 CAM: CINEMATIC' : '🎥 CAM: WIDE'; btn.dataset.mode = on ? 'cinematic' : 'wide'; }
    if (mob) { mob.textContent = on ? 'CINE' : 'WIDE'; mob.dataset.mode = on ? 'cinematic' : 'wide'; }
  }

  setCinematicCam(on, silent = false) {
    this.renderer.setCinematicEnabled(!!on);
    this.refreshCamModeUI();
    if (!silent) this.showCallout(on ? 'CINEMATIC FOLLOW CAM ON' : 'WIDE COURSE CAM (CLASSIC)');
  }

  toggleCinematicCam() { this.setCinematicCam(!this.renderer?.director?.enabled, false); }

  createCallbacks() {
    return {
      onFlipper: (side, up) => { if (this.mode === 'playing') this.audio.playFlipper(up); },
      onLaunch: (charge, ball) => {
        this.audio.playLaunch(charge);
        this.golfStats.teeShots++;
        this.recordStroke(this.activeTier, 'TEE');
        this.renderer.spawnSparks(ball.x, ball.y + 8, '#fde047', 16, 220);
        this.showCallout(`HOLE ${this.activeTier} TEE SHOT!`);
      },
      onStroke: (tier, ball) => {
        this.audio.playTarget(tier);
        this.recordStroke(tier, 'IRON');
        this.renderer.spawnSparks(ball.x, ball.y, '#ffffff', 10, 180);
      },
      onNudge: () => {
        this.renderer.addShake(4);
        this.audio.playSling();
      },
      onBumperHit: (b, ball) => {
        this.score += b.score;
        this.audio.playBumper(b.tier, 1.0);
        this.renderer.spawnRing(b.x, b.y, b.r + 36, b.ring, 3.2);
        this.renderer.spawnPopup(b.x, b.y - 16, `+${b.score}`, b.ring);
        this.refreshHUD();
      },
      onSling: (s, ball) => {
        this.score += 150;
        this.audio.playSling();
        this.renderer.spawnSparks(ball.x, ball.y, '#86efac', 8, 190);
      },
      onBashToy: (toy, ball) => {
        this.score += toy.score;
        this.audio.playBashToy(toy.kind === 'windmill');
        this.renderer.addShake(5);
        this.renderer.spawnRing(toy.x, toy.y, toy.r + 44, '#fde047', 3.4);
        this.renderer.spawnPopup(toy.x, toy.y - 20, `${toy.label} +${toy.score}`, '#fde047', true);
        if (toy.triggersCrownMultiball && toy.hits >= toy.hitsNeeded) {
          toy.hits = 0;
          this.physics.startSummitClimax();
        }
        this.refreshHUD();
      },
      onTargetHit: (tg) => {
        this.score += tg.score;
        this.audio.playTarget(tg.tier);
        this.renderer.spawnPopup(tg.x, tg.y - 16, `PIN BONUS +${tg.score}`, '#fde047');
        this.refreshHUD();
      },
      onBunkerHit: (bk, ball) => {
        this.golfStats.bunkersHit++;
        this.audio.playBarrierCrack();
        this.renderer.spawnSparks(ball.x, ball.y, '#fde68a', 14, 150);
        this.renderer.spawnPopup(bk.x, bk.y - 18, 'BUNKER TRAP!', '#fde68a');
      },
      onBunkerSave: (bk, ball) => {
        this.score += 750;
        this.audio.playLaunch(0.7);
        this.renderer.spawnPopup(ball.x, ball.y - 18, 'SAND SAVE +750', '#fef08a', true);
        this.refreshHUD();
      },
      onWaterPenalty: (w, ball) => {
        this.golfStats.waterPenalties++;
        this.audio.playSaucerCapture();
        this.renderer.pulseEdge('#38bdf8');
        this.renderer.spawnSparks(w.x, w.y, '#38bdf8', 20, 240);
        this.renderer.spawnPopup(w.x, w.y - 22, 'WATER HAZARD · +1 PENALTY', '#38bdf8', true);
        this.showCallout('WATER PENALTY (+1 STROKE) · DROPPED');
        this.recordStroke(w.tier, 'PENALTY');
      },
      onSaucerCapture: (sc) => {
        this.audio.playSaucerCapture();
        this.renderer.spawnRing(sc.x, sc.y, 64, '#fde047', 3.4);
        this.renderer.spawnPopup(sc.x, sc.y - 22, 'IN THE CUP!', '#fde047', true);
      },
      onHoleOut: (hole, sc, ball) => {
        const hIdx = hole - 1;
        const par = HOLE_PARS[hIdx] || 4;
        if (this.holeStrokes[hIdx] < 1) this.holeStrokes[hIdx] = 1;
        const st = this.holeStrokes[hIdx];
        if (this.holeScores[hIdx] === null) {
          this.holeScores[hIdx] = st;
          this.holesCompleted++;
        }
        const term = scoreTerm(st, par);
        const bonus = Math.max(1000, 5000 + (par - st) * 3500);
        this.score += bonus;
        this.golfStats.cupHoleOuts++;
        if (st < par) this.golfStats.birdiesOrBetter++;
        this.audio.playJackpotFanfare();
        this.audio.playGateBreakChord(hole);
        this.renderer.triggerShatterCam(sc.x, sc.y, 'gate');
        this.renderer.beamSurge(0.95);
        this.renderer.pulseEdge('#4ade80');
        this.renderer.spawnConfetti(sc.x, sc.y, ['#fde047', '#4ade80', '#ffffff'], 28);
        this.showCallout(`HOLE ${hole} · ${term.label} (${st} ON PAR ${par})!`);
        if (hole === 9) this.physics.startSummitClimax();
        this.refreshHUD();
      },
      onRampEnter: (r, ball) => {
        this.audio.playTubeRide(0.65);
        this.renderer.spawnRisingStream(ball.x, ball.y, '#86efac', 14);
        this.renderer.spawnPopup(r.entry.x, r.entry.y - 20, 'FAIRWAY EXPRESS!', '#86efac', true);
        this.showCallout('FAIRWAY EXPRESS DRIVE!');
      },
      onRampComplete: (r, ball) => {
        this.score += 1200;
        this.audio.playClimb(r.toTier);
        this.renderer.spawnSparks(ball.x, ball.y, '#fde047', 16, 240);
        this.refreshHUD();
      },
      onBarrierCrack: (bar) => {
        this.score += 400;
        this.audio.playBarrierCrack();
        this.renderer.spawnRing(PLAYFIELD_CX, bar.y, 76, '#4ade80', 3.0);
        this.refreshHUD();
      },
      onBarrierShatter: (bar) => {
        this.score += 1800;
        this.audio.playGateBreakChord(bar.tier);
        this.renderer.triggerShatterCam(PLAYFIELD_CX, bar.y, 'gate');
        this.renderer.spawnConfetti(PLAYFIELD_CX, bar.y, ['#4ade80', '#fde047', '#ffffff'], 22);
        this.showCallout(`${bar.name.toUpperCase()} CLEARED!`);
        this.refreshHUD();
      },
      onTierChange: (newTier, up) => {
        this.activeTier = newTier;
        if (newTier > this.peakTier) {
          this.peakTier = newTier;
          if (newTier > 1 && this.holeStrokes[newTier - 1] === 0 && newTier < 10) {
            this.holeStrokes[newTier - 1] = 1; // automatic tee/approach credit upon reaching hole
          }
          this.audio.playTierScaleNote(newTier);
          this.renderer.setLitTiers(this.physics.litTiers);
          if (newTier === 10) this.physics.startSummitClimax();
        }
        this.audio.setTier(this.activeTier);
        this.refreshHUD();
      },
      onSummitStart: () => {
        this.audio.playJackpotFanfare();
        this.renderer.triggerShatterCam(PLAYFIELD_CX, tierTopY(10) + 280, 'multiball');
        this.showCallout('19TH CLUBHOUSE · SINK 3 CHAMPION PUTTS!');
        this.refreshHUD();
      },
      onSummitSealHit: (sl, done, total) => {
        this.score += 5000;
        this.audio.playGateBreakChord(10);
        this.renderer.spawnConfetti(sl.x, sl.y, ['#fde047', '#4ade80', '#ffffff'], 20);
        this.showCallout(`CHAMPION PUTT ${done}/${total}!`);
        this.refreshHUD();
      },
      onSummitComplete: () => {
        this.score += 35000;
        this.audio.playJackpotFanfare();
        this.renderer.triggerShatterCam(PLAYFIELD_CX, tierTopY(10) + 220, 'multiball');
        this.renderer.spawnConfetti(PLAYFIELD_CX, tierTopY(10) + 200, ['#fde047', '#4ade80', '#38bdf8', '#ffffff'], 40);
        this.showCallout('CLARET JUG CHAMPION! TOURNAMENT WON!');
        this.refreshHUD();
      },
      onKickback: (kb) => {
        this.audio.playKickback();
        this.renderer.spawnPopup(kb.x + 20, kb.y - 20, 'CART PATH SAVE!', '#fde047', true);
      },
      onSaverPostHit: () => { this.audio.playTarget(2); },
      onUnstick: () => {},
      onBallDrained: () => {
        if (this.physics.balls.length > 0) return;
        this.ballsLeft--;
        if (this.ballsLeft > 0) {
          const resumeHole = Math.max(1, Math.min(9, this.peakTier));
          if (resumeHole === 1) {
            this.physics.spawnBallOnPlunger(true);
            this.showCallout('NEXT BALL ON TEE — HOLD SPACE');
          } else {
            const b = this.physics.spawnBallOnPlunger(false);
            this.physics.advanceToHole(resumeHole, b);
            this.showCallout(`RESUMING HOLE ${resumeHole} (+1 PENALTY)`);
            this.recordStroke(resumeHole, 'DROP');
          }
        } else {
          this.endGame();
        }
        this.refreshHUD();
      },
    };
  }

  getTotalToPar() {
    let diff = 0;
    for (let i = 0; i < 9; i++) {
      if (this.holeScores[i] !== null) diff += (this.holeScores[i] - HOLE_PARS[i]);
    }
    return diff;
  }

  buildScorecard() {
    const rail = document.getElementById('tier-rail');
    if (!rail) return;
    rail.innerHTML = '';
    for (let h = 1; h <= 10; h++) {
      const th = TIER_THEMES[h - 1];
      const node = document.createElement('div');
      node.className = 'rail-node';
      node.dataset.tier = String(h);
      node.innerHTML = `
        <div class="rail-num">${h === 10 ? '★' : h}</div>
        <div class="rail-info">
          <div class="rail-title">${th.name}</div>
          <div class="rail-sub">${h < 10 ? `${th.yds} yds · ${th.homage}` : th.homage}</div>
        </div>
        <div class="rail-score-pill" data-hole-pill="${h}">${h === 10 ? 'CLUB' : `P${th.par}`}</div>
      `;
      rail.appendChild(node);
    }
  }

  showCallout(msg) {
    const el = document.getElementById('callout');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    this.lastCallout = msg;
    this.calloutTimer = 2.2;
  }

  bindUI() {
    window.addEventListener('resize', () => this.renderer.resize());
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
      this.audio.init();
      if (e.code === 'KeyM') { this.cycleSoundMode(); return; }
      if (e.code === 'KeyC') { this.toggleCinematicCam(); return; }
      if (this.mode !== 'playing') {
        if (e.code === 'Space' || e.code === 'Enter') this.startGame();
        return;
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyZ') this.keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Slash') this.keys.right = true;
      if (e.code === 'Space' || e.code === 'ArrowDown') this.physics.startPlunger();
      if (e.code === 'ArrowUp' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.physics.nudge(this.keys.left ? -1 : this.keys.right ? 1 : 0);
      }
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
      this.audio.init();
      this.audio.setMuted(!this.audio.muted);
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

    this.mode = 'playing';
    this.score = 0;
    this.ballsLeft = 3;
    this.activeTier = 1;
    this.peakTier = 1;
    this.focusTierOverride = null;
    this.timeScale = 1.0;
    this.holeStrokes = new Array(10).fill(0);
    this.holeScores = new Array(10).fill(null);
    this.holesCompleted = 0;

    this.audio.setMode(this.soundMode);
    this.renderer.setLitTiers(this.physics.litTiers);
    this.refreshCamModeUI();
    this.physics.spawnBallOnPlunger(true);
    this.renderer.updateCamera(0.016, 'playing', 0, 1);

    document.getElementById('overlay')?.classList.remove('visible');
    const sum = document.getElementById('overlay-summary'); if (sum) sum.style.display = 'none';
    this.showCallout('HOLE 1 TEE · HOLD SPACE TO DRIVE');
    this.refreshHUD();
  }

  endGame() {
    this.mode = 'gameover';
    const rel = formatRelPar(this.getTotalToPar());
    const tEl = document.getElementById('overlay-title'); if (tEl) tEl.textContent = 'ROUND COMPLETE';
    const dEl = document.getElementById('overlay-desc');
    if (dEl) dEl.textContent = `Finished on Hole ${this.peakTier} with ${this.holesCompleted}/9 Holes Completed.`;
    const sum = document.getElementById('overlay-summary');
    if (sum) {
      sum.style.display = 'block';
      sum.innerHTML = `TOURNAMENT SCORE: <strong>${rel}</strong><br/>POINTS: <strong>${this.score.toLocaleString()}</strong>`;
    }
    const btn = document.getElementById('btn-play'); if (btn) btn.textContent = 'PLAY NEW ROUND';
    document.getElementById('overlay')?.classList.add('visible');
  }

  refreshHUD() {
    const uiScore = document.getElementById('ui-score');
    if (!uiScore) return;
    const relStr = formatRelPar(this.getTotalToPar());
    uiScore.textContent = relStr;
    const ptsEl = document.getElementById('ui-points'); if (ptsEl) ptsEl.textContent = this.score.toLocaleString();
    const curT = Math.max(1, Math.min(10, Number(this.focusTierOverride || this.activeTier) || 1));
    const th = TIER_THEMES[curT - 1];
    const stNow = this.holeStrokes[curT - 1] || 0;

    const pk = document.getElementById('ui-peak'); if (pk) pk.textContent = curT === 10 ? 'CLUBHOUSE' : `${curT} · PAR ${th.par}`;
    const mu = document.getElementById('ui-mult'); if (mu) mu.textContent = `${stNow} / 8`;
    const hs = document.getElementById('hud-score'); if (hs) hs.textContent = relStr;
    const hb = document.getElementById('hud-balls'); if (hb) hb.textContent = `${stNow}/8`;

    const uiBalls = document.getElementById('ui-balls');
    if (uiBalls) {
      uiBalls.innerHTML = '';
      for (let i = 0; i < 3; i++) {
        const p = document.createElement('span');
        p.className = 'ball-pip' + (i >= this.ballsLeft ? ' spent' : '');
        uiBalls.appendChild(p);
      }
    }

    const badge = document.getElementById('hud-tier-badge'); if (badge) badge.textContent = curT === 10 ? '19TH' : `HOLE ${curT}`;
    const tName = document.getElementById('hud-tier-name'); if (tName) tName.textContent = th.name;

    const barEl = document.getElementById('hud-barrier-state');
    if (barEl) {
      const isSummit = !!this.physics.summitActive || !!this.physics.summitCompleted;
      barEl.classList.toggle('summit', isSummit);
      if (this.physics.summitCompleted) {
        barEl.textContent = 'CLARET CHAMPION!';
      } else if (this.physics.summitActive) {
        const done = (this.physics.m.summitSeals || []).filter((s) => s.hit).length;
        barEl.textContent = `PUTT SEALS ${done}/3 · ${Math.ceil(this.physics.summitTimer)}s`;
      } else {
        barEl.textContent = `FAIRWAY TO CUP ▲`;
      }
    }

    const totRow = document.getElementById('scorecard-total-row');
    if (totRow) totRow.textContent = `PAR 35 · THRU ${this.holesCompleted} · ${relStr === 'E' ? 'EVEN' : relStr}`;

    for (const node of document.querySelectorAll('#tier-rail .rail-node')) {
      const tNum = Number(node.dataset.tier);
      node.classList.toggle('active', tNum === curT);
      node.classList.toggle('reached', tNum <= this.peakTier);
      const pill = node.querySelector('[data-hole-pill]');
      if (pill && tNum < 10) {
        const hsVal = this.holeScores[tNum - 1];
        pill.className = 'rail-score-pill';
        if (hsVal !== null) {
          const term = scoreTerm(hsVal, HOLE_PARS[tNum - 1]);
          pill.textContent = `${hsVal} (${formatRelPar(hsVal - HOLE_PARS[tNum - 1])})`;
          pill.classList.add(term.cls);
        } else {
          pill.textContent = tNum === curT ? `S${stNow}/P${HOLE_PARS[tNum - 1]}` : `P${HOLE_PARS[tNum - 1]}`;
        }
      }
    }
  }

  computeTimeScale(realDt) {
    const dir = this.renderer?.director;
    if (dir && typeof dir.step === 'function') {
      const res = dir.step(realDt, this.physics, this.mode, this.attractTime, this.focusTierOverride, this.renderer.viewWorldH || 1040);
      this.timeScale = typeof res === 'number' ? res : (res?.timeScale ?? dir.timeScale ?? 1.0);
      return this.timeScale;
    }
    return 1.0;
  }

  loop(ts) {
    const realDt = Math.min(0.033, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    if (this.calloutTimer > 0) {
      this.calloutTimer -= realDt;
      if (this.calloutTimer <= 0) document.getElementById('callout')?.classList.remove('show');
    }

    const scale = this.computeTimeScale(realDt);
    const simDt = realDt * scale;
    if (this.mode === 'playing') {
      this.physics.setInputs({ left: this.keys.left || this.touch.left, right: this.keys.right || this.touch.right });
      this.physics.step(simDt);
    } else if (this.mode === 'attract') {
      this.attractTime += realDt;
      this.physics.time += realDt;
    }
    this.renderer.updateCamera(realDt, this.mode, this.attractTime, this.focusTierOverride, false);
    this.renderer.updateEffects(simDt);
    this.renderer.render(realDt);
    requestAnimationFrame(this.loop);
  }

  getQA() {
    const b0 = this.physics.balls[0] || null;
    const cam = this.renderer.getCameraTelemetry();
    return {
      mode: this.mode,
      score: this.score,
      toPar: formatRelPar(this.getTotalToPar()),
      holesCompleted: this.holesCompleted,
      activeTier: this.activeTier,
      peakTier: this.peakTier,
      soundMode: this.soundMode,
      lastCallout: this.lastCallout,
      timeScale: +this.timeScale.toFixed(2),
      camY: +(cam?.camY ?? this.renderer.camY).toFixed(1),
      camera: cam,
      summitCompleted: !!this.physics.summitCompleted,
      summit: {
        active: !!this.physics.summitActive,
        completed: !!this.physics.summitCompleted,
        timer: +(this.physics.summitTimer || 0).toFixed(1),
      },
      golfStats: { ...this.golfStats },
      holeScores: [...this.holeScores],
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
  firePlunger: (ch = 0.86) => { game.physics.plungerCharging = true; game.physics.plungerCharge = ch; game.physics.releasePlunger(); },
  focusTier: (t) => { game.focusTierOverride = t; if (t) { game.renderer.updateCamera(0.016, game.mode, game.attractTime, t, true); game.refreshHUD(); } },
  placeBall: (x, y, vx = 0, vy = 0) => {
    let b = game.physics.balls[0] || game.physics.spawnBallOnPlunger(false);
    b.inPlunger = false; b.rampState = b.wireformState = b.cupState = null; b.z = 0; b.y3d = 12;
    b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.tier = Math.max(1, Math.min(10, 10 - Math.floor(y / 920)));
    game.activeTier = b.tier; if (b.tier > game.peakTier) game.peakTier = b.tier;
    game.focusTierOverride = null;
    game.refreshHUD();
    return b;
  },
  stepFrames: (n = 30, dt = 1 / 60) => {
    for (let i = 0; i < n; i++) {
      const sc = game.computeTimeScale(dt);
      const simDt = dt * sc;
      game.physics.setInputs({ left: game.keys.left, right: game.keys.right });
      game.physics.step(simDt);
      game.renderer.updateCamera(dt, game.mode, game.attractTime, game.focusTierOverride, false);
      game.renderer.updateEffects(simDt);
      if (i < n - 1) game.renderer._syncDynamicObjects(game.physics.time, dt);
    }
    game.renderer.render(dt);
    game.refreshHUD();
    return game.getQA();
  },
  testSignature: (disableCamCheck = false) => {
    const r0 = game.machine.ramps[0];
    debugHandle.placeBall(r0.entry.x, r0.entry.y + 12, 0, -760);
    debugHandle.stepFrames(16);
    if (disableCamCheck) return game.getQA();
    // Sink Hole 1 Putting Cup Scoop (Birdie on Par 3 if <=2 strokes!)
    const c1 = game.machine.saucers[0];
    debugHandle.stepFrames(40);
    debugHandle.placeBall(c1.x, c1.y, 0, -140);
    debugHandle.stepFrames(42);
    const qa = game.getQA();
    qa.signatureSummary = `Cup Hole-Out! Score=${qa.toPar}, Holes=${qa.holesCompleted}`;
    return qa;
  },
  testSummit: () => {
    const b = game.physics.balls[0] || game.physics.spawnBallOnPlunger(false);
    game.physics.advanceToHole(10, b);
    game.physics.startSummitClimax();
    for (const s of game.machine.summitSeals) {
      debugHandle.placeBall(s.x, s.y, 0, -280);
      debugHandle.stepFrames(8);
    }
    debugHandle.focusTier(10);
    debugHandle.stepFrames(10);
    const qa = game.getQA();
    qa.summitSummary = `19th Clubhouse Claret Champion! Points=${qa.score}`;
    return qa;
  },
  getState: () => game.getQA(),
};
window.__pinball = debugHandle;
