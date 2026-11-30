// SOLARIS CATHEDRAL — Game Controller, Scoring, HUD, Input, 3-Flavour Synth Toggle & QA Telemetry

import { buildMachine, TIER_THEMES, tierTopY, PLAYFIELD_CX } from './levels.js';
import { PhysicsWorld } from './physics.js';
import { Renderer } from './renderer.js';
import { SoundEngine } from './audio.js';

const SOUND_MODES = ['cathedral', '8bit', '16bit'];
const SOUND_MODE_LABELS = {
  cathedral: { desktop: '♪ SYNTH: CATHEDRAL', mobile: 'CATH', title: 'CATHEDRAL SYNTH' },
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
    this.ballsLeft = 3;
    this.multiplier = 1;
    this.combo = 1;
    this.comboTimer = 0;
    this.activeTier = 1;
    this.peakTier = 1;
    this.ballSaverTimer = 0;
    this.crownHits = 0;
    this.multiballTriggered = false;
    this.starShimmerActive = false;
    this.soundMode = this.audio.mode || 'cathedral';
    this.focusTierOverride = null;
    this.attractTime = 0;
    this.calloutTimer = 0;
    this.lastCallout = '';
    this.timeScale = 1.0;
    this.shatterSlowTimer = 0;
    this._lastBuzz = 0;
    this._hudTickTimer = 0;

    this.homageStats = {
      warpTubes: 0,
      ringsCollected: 0,
      ringRuns: 0,
      loopRides: 0,
      springHits: 0,
      cubeHits: 0,
      secretWarps: 0,
      starShimmerActivations: 0,
    };

    this.keys = { left: false, right: false };
    this.touch = { left: false, right: false };

    this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);

    this.bindUI();
    this.buildTierRail();
    this.refreshSoundModeUI();
    this.refreshCamModeUI();
    this.renderer.setLitTiers(this.physics.litTiers);
    this.refreshHUD();

    this.lastTs = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  buzz(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) { /* optional tactile haptics */ }
  }

  buzzTiny() {
    const now = performance.now();
    if (now - this._lastBuzz < 90) return;
    this._lastBuzz = now;
    this.buzz(6);
  }

  advanceCombo(popupX = null, popupY = null) {
    this.combo = Math.min(8, this.combo + 1);
    this.comboTimer = 4.5;
    if (this.combo >= 2 && popupX !== null) {
      this.renderer.spawnPopup(popupX, popupY - 26, `COMBO ${this.combo}X!`, '#fef08a', true);
    }
    this.refreshHUD();
  }

  refreshSoundModeUI() {
    const info = SOUND_MODE_LABELS[this.soundMode] || SOUND_MODE_LABELS.cathedral;
    const btn = document.getElementById('btn-sound-mode');
    const mob = document.getElementById('btn-sound-mode-mobile');
    if (btn) {
      btn.textContent = info.desktop;
      btn.dataset.mode = this.soundMode;
    }
    if (mob) {
      mob.textContent = info.mobile;
      mob.dataset.mode = this.soundMode;
    }
  }

  setSoundMode(mode, silent = false) {
    if (!SOUND_MODES.includes(mode)) return;
    this.soundMode = mode;
    this.audio.init();
    this.audio.setMode(mode);
    this.refreshSoundModeUI();
    if (!silent) {
      this.audio.playTarget(2);
      this.showCallout(SOUND_MODE_LABELS[mode].title);
    }
  }

  cycleSoundMode() {
    const idx = SOUND_MODES.indexOf(this.soundMode);
    const next = SOUND_MODES[(idx + 1) % SOUND_MODES.length];
    this.setSoundMode(next, false);
  }

  refreshCamModeUI() {
    const on = !!this.renderer?.director?.enabled;
    const btn = document.getElementById('btn-cinematic-cam');
    const mob = document.getElementById('btn-cinematic-cam-mobile');
    if (btn) {
      btn.textContent = on ? '🎥 CAM: CINEMATIC' : '🎥 CAM: WIDE';
      btn.dataset.mode = on ? 'cinematic' : 'wide';
      btn.setAttribute('aria-pressed', String(on));
    }
    if (mob) {
      mob.textContent = on ? 'CINE' : 'WIDE';
      mob.dataset.mode = on ? 'cinematic' : 'wide';
      mob.setAttribute('aria-pressed', String(on));
    }
  }

  setCinematicCam(on, silent = false) {
    if (this.renderer?.setCinematicEnabled) {
      this.renderer.setCinematicEnabled(!!on);
    }
    this.refreshCamModeUI();
    if (!silent) {
      this.audio.playTarget(on ? 4 : 2);
      this.showCallout(on ? 'CINEMATIC RIDE CAM ON' : 'WIDE TOWER CAM (CLASSIC)');
    }
  }

  toggleCinematicCam() {
    const cur = !!this.renderer?.director?.enabled;
    this.setCinematicCam(!cur, false);
  }

  createCallbacks() {
    return {
      onFlipper: (side, up) => {
        if (this.mode === 'playing') this.audio.playFlipper(up);
      },
      onLaunch: (charge, ball) => {
        this.audio.playLaunch(charge);
        this.ballSaverTimer = 12.0;
        window.__SOLARIS_BALL_SAVE__ = true;
        this.renderer.spawnSparks(ball.x, ball.y + 8, '#fde047', 18, 220);
        this.showCallout('LAUNCHED INTO THE CATHEDRAL');
      },
      onSkillShot: (ball) => {
        const pts = Math.round(5000 * this.multiplier);
        this.addScore(pts);
        this.advanceCombo(ball.x, ball.y);
        this.audio.playSkillShot();
        this.renderer.addShake(5);
        this.renderer.spawnRing(ball.x, ball.y, 78, '#fef08a', 4);
        this.renderer.spawnPopup(ball.x, ball.y - 16, `SKILL SHOT +${pts}`, '#fef08a', true);
        this.showCallout('CATHEDRAL SKILL SHOT!');
      },
      onNudge: (dirX) => {
        this.renderer.addShake(5);
        this.audio.playSling();
        this.renderer.spawnPopup(PLAYFIELD_CX, this.renderer.camY + 420, dirX < 0 ? '« NUDGE' : dirX > 0 ? 'NUDGE »' : 'NUDGE ▲', '#fde68a');
      },
      onBumperHit: (b, ball) => {
        const pts = Math.round(b.score * this.multiplier);
        this.addScore(pts);
        this.audio.playBumper(b.tier, 1.0);
        this.buzzTiny();
        this.renderer.spawnRing(b.x, b.y, b.r + 44, b.ring, 3.2);
        this.renderer.spawnSparks(ball.x, ball.y, b.ring, 10, 220);
        this.renderer.spawnPopup(b.x, b.y - 16, `+${pts}`, b.ring);
      },
      onSpringBumper: (b, ball) => {
        const pts = Math.round(b.score * this.multiplier);
        this.addScore(pts);
        this.homageStats.springHits++;
        this.audio.playSpringBoing();
        this.buzz(14);
        this.renderer.addShake(3.2);
        this.renderer.spawnRing(b.x, b.y, b.r + 52, '#fde047', 3.6);
        this.renderer.spawnSparks(ball.x, ball.y, '#ef4444', 14, 250);
        this.renderer.spawnPopup(b.x, b.y - 18, `BOING! +${pts}`, '#fde047', true);
      },
      onSling: (s, ball) => {
        const pts = Math.round(180 * this.multiplier);
        this.addScore(pts);
        this.audio.playSling();
        this.buzzTiny();
        this.renderer.spawnSparks(ball.x, ball.y, '#fbbf24', 9, 200);
        this.renderer.spawnPopup(ball.x, ball.y - 10, `+${pts}`, '#fda4af');
      },
      onGearHit: (g, ball) => {
        const pts = Math.round(350 * this.multiplier);
        this.addScore(pts);
        this.audio.playBumper(g.tier, 0.9);
        this.renderer.spawnSparks(ball.x, ball.y, g.color, 12, 240);
        this.renderer.spawnPopup(ball.x, ball.y - 14, `+${pts}`, g.color);
      },
      onDropTarget: (t, bank) => {
        const pts = Math.round(600 * this.multiplier);
        this.addScore(pts);
        this.audio.playDropTarget(false);
        this.renderer.spawnSparks(t.cx, t.cy, bank.color, 12, 220);
        this.renderer.spawnPopup(t.cx, t.cy - 12, `+${pts}`, bank.color);
      },
      onDropBankComplete: (bank) => {
        const pts = Math.round(3000 * bank.tier * this.multiplier);
        this.addScore(pts);
        this.advanceCombo();
        this.audio.playDropTarget(true);
        this.renderer.addShake(6);
        this.showCallout(bank.relightKickback ? 'BANK CLEARED · KICKBACK LIT!' : 'DROP BANK CLEARED!');
        this.refreshHUD();
      },
      onSpinnerTick: (sp) => {
        const pts = Math.round(sp.score * this.multiplier);
        this.addScore(pts);
        this.audio.playSpinnerTick(Math.min(1, Math.abs(sp.omega) / 55));
        if (sp.totalRevs % 3 === 0) {
          this.renderer.spawnSparks(sp.cx, sp.cy, sp.color, 6, 160);
          this.renderer.spawnPopup(sp.cx, sp.cy - 14, `+${pts}`, sp.color);
        }
      },
      onRoseSpinner: (sp) => {
        const pts = Math.round(400 * this.multiplier);
        this.addScore(pts);
        this.audio.playSpinnerTick(Math.min(1, Math.abs(sp?.omega || 20) / 55));
        const sx = sp?.cx ?? PLAYFIELD_CX;
        const sy = sp?.cy ?? 0;
        this.renderer.beamSurge(0.65);
        this.renderer.spawnRing(sx, sy, 74, '#f472b6', 3.4);
        this.renderer.spawnPopup(sx, sy - 20, `ROSE WINDOW +${pts}`, '#f9a8d4', true);
      },
      onOrganPipeHit: (pipe, ball) => {
        const pts = Math.round(650 * this.multiplier);
        this.addScore(pts);
        const noteIdx = pipe?.noteIdx ?? pipe?.idx ?? 0;
        if (this.audio.playOrganPipe) this.audio.playOrganPipe(noteIdx);
        else this.audio.playTarget(pipe?.tier || 2);
        const px = pipe?.x ?? ball?.x ?? PLAYFIELD_CX;
        const py = pipe?.y ?? ball?.y ?? 0;
        this.renderer.spawnRing(px, py, 44, pipe?.color || '#fde047', 2.8);
        this.renderer.spawnSparks(px, py, pipe?.color || '#fde047', 12, 220);
        this.renderer.spawnPopup(px, py - 18, `♪ +${pts}`, '#fde047');
      },
      onCandleFlare: (candle, bank, ball) => {
        const pts = Math.round(550 * this.multiplier);
        this.addScore(pts);
        this.audio.playTarget(candle?.tier || bank?.tier || 5);
        const cx = candle?.x ?? ball?.x ?? PLAYFIELD_CX;
        const cy = candle?.y ?? ball?.y ?? 0;
        this.renderer.spawnSparks(cx, cy, '#fb923c', 14, 240);
        this.renderer.spawnPopup(cx, cy - 16, `FLARE +${pts}`, '#fed7aa');
        const row = bank?.litCount !== undefined ? bank : ball?.litCount !== undefined ? ball : null;
        if (row && row.litCount >= row.totalCount) {
          const bonus = Math.round(2500 * this.multiplier);
          this.addScore(bonus);
          this.showCallout(`CANDLE ROW LIT! +${bonus}`);
        }
      },
      onCaptiveImpact: (cb, ball) => {
        const pts = Math.round(450 * this.multiplier);
        this.addScore(pts);
        this.audio.playCaptiveHit(false);
        this.renderer.spawnSparks(ball.x, ball.y, cb.color, 10, 210);
      },
      onCaptiveTarget: (cb) => {
        const pts = Math.round(cb.score * this.multiplier);
        this.addScore(pts);
        this.advanceCombo(cb.x2, cb.y2);
        this.audio.playCaptiveHit(true);
        this.renderer.addShake(5.5);
        this.renderer.spawnRing(cb.x2, cb.y2, 56, cb.targetColor, 3.2);
        this.renderer.spawnPopup(cb.x2, cb.y2 - 14, `CAPTIVE +${pts}`, cb.targetColor, true);
        this.showCallout(`${cb.label} CRUSHED SEAL!`);
        this.refreshHUD();
      },
      onCubeHit: (toy, ball) => {
        const pts = Math.round((toy.score + toy.hits * 500) * this.multiplier);
        this.addScore(pts);
        this.homageStats.cubeHits++;
        if (this.audio.playCoinCubePop) this.audio.playCoinCubePop(toy.hits);
        else this.audio.playCubePop(toy.hits);
        this.buzz(10);
        this.renderer.addShake(4.2);
        this.renderer.spawnRing(toy.x, toy.y, toy.r + 48, '#fde047', 3.4);
        this.renderer.spawnRisingStream(toy.x, toy.y, '#34d399', 16);
        this.renderer.spawnSparks(ball.x, ball.y, '#fde047', 16, 260);
        this.renderer.spawnPopup(toy.x, toy.y - 22, `CUBE BONUS +${pts}`, '#fde047', true);
      },
      onBashToy: (toy, ball) => {
        const pts = Math.round(toy.score * this.multiplier);
        this.addScore(pts);
        this.audio.playBashToy(toy.kind === 'bell');
        this.buzz(10);
        this.renderer.addShake(4.5);
        this.renderer.spawnRing(toy.x, toy.y, toy.r + 48, toy.color, 3.5);
        this.renderer.spawnSparks(ball.x, ball.y, toy.ring, 16, 260);
        this.renderer.spawnPopup(toy.x, toy.y - 20, `${toy.label} +${pts}`, toy.color, true);

        if (toy.triggersHiveMultiball && toy.hits >= toy.hitsNeeded && this.physics.balls.length < 2) {
          toy.hits = 0;
          this.triggerBelltowerMultiball(toy.tier);
        } else if (toy.triggersCrownMultiball) {
          this.crownHits = toy.hits % toy.hitsNeeded;
          if (toy.hits >= toy.hitsNeeded && this.physics.balls.length < 3) {
            toy.hits = 0;
            this.crownHits = 0;
            this.triggerCrownMultiball();
          } else {
            this.showCallout(`SOLSTICE CORE ${toy.hits % toy.hitsNeeded}/${toy.hitsNeeded}`);
          }
          this.refreshHUD();
        }
      },
      onKickback: (kb) => {
        const pts = Math.round(1200 * this.multiplier);
        this.addScore(pts);
        this.audio.playKickback();
        this.renderer.addShake(6);
        this.renderer.spawnRing(kb.x, kb.y, 58, '#34d399', 3.5);
        this.renderer.spawnSparks(kb.x, kb.y, '#fef08a', 22, 320);
        this.renderer.spawnPopup(kb.x + 18, kb.y - 22, 'KICKBACK SAVE!', '#34d399', true);
        this.showCallout('OUTLANE KICKBACK SAVE!');
      },
      onSaverPostHit: (sp) => {
        this.addScore(250);
        this.audio.playTarget(2);
        this.renderer.spawnSparks(sp.x, sp.y, '#fbbf24', 10, 190);
        this.renderer.spawnPopup(sp.x, sp.y - 16, 'GATE SAVE', '#fde047');
      },
      onDiverterToggle: () => {
        this.audio.playTarget(5);
      },
      onTargetHit: (tgt) => {
        const pts = Math.round(tgt.score * this.multiplier);
        this.addScore(pts);
        this.audio.playTarget(tgt.tier);
        this.renderer.spawnRing(tgt.x, tgt.y, 48, tgt.color, 2.8);
        this.renderer.spawnSparks(tgt.x, tgt.y, tgt.color, 14, 240);
        this.renderer.spawnPopup(tgt.x, tgt.y - 14, tgt.isAxe ? 'LEVER STRUCK!' : `+${pts}`, tgt.color, tgt.isAxe);
      },
      onRollover: (r) => {
        const pts = Math.round(r.score * this.multiplier);
        this.addScore(pts);
        this.audio.playTarget(r.tier + 2);
        this.renderer.spawnRing(r.x, r.y, 38, r.color, 2.5);
        this.renderer.spawnPopup(r.x, r.y - 12, `+${pts}`, r.color);

        const groupR = this.machine.rollovers.filter((x) => x.group === r.group && !x.isSkillShot);
        if (groupR.length > 0 && groupR.every((x) => x.lit)) {
          groupR.forEach((x) => { x.lit = false; });
          this.multiplier = Math.min(8, this.multiplier + 1);
          const bonus = 1500 * r.tier;
          this.addScore(bonus);
          this.showCallout(`${this.multiplier}X BONUS MULTIPLIER!`);
          if (r.group === 'sola') this.physics.relightKickbacks();
          if (r.tier === 10 && this.physics.balls.length < 3) {
            this.triggerCrownMultiball();
          }
          this.refreshHUD();
        }
      },
      onSaucerCapture: (s) => {
        this.audio.playSaucerCapture();
        this.renderer.spawnRing(s.x, s.y, 52, s.color, 2.8);
        if (s.label) this.renderer.spawnPopup(s.x, s.y - 24, s.label, s.color);
      },
      onSaucerEject: (s) => {
        const pts = Math.round(s.score * this.multiplier);
        this.addScore(pts);
        this.audio.playLaunch(0.95);
        this.renderer.addShake(4.5);
        this.renderer.spawnRing(s.x, s.y, 70, '#ffffff', 3.5);
        this.renderer.spawnSparks(s.x, s.y, s.color, 20, 320);
        this.renderer.spawnPopup(s.x, s.y - 24, `+${pts}`, '#fde047', true);
      },
      onSecretWarpStart: (s) => {
        this.audio.playSecretWarp();
        this.buzz([20, 35, 25]);
        this.renderer.beamSurge(0.9);
        this.renderer.pulseEdge('#34d399');
        this.renderer.spawnRing(s.x, s.y, 110, '#10b981', 4.5);
        this.renderer.spawnRisingStream(s.x, s.y, '#34d399', 22);
      },
      onSecretWarp: (s, ball, targetTier) => {
        const bonus = Math.round((s.score || 10000) * this.multiplier);
        this.addScore(bonus);
        this.homageStats.secretWarps++;
        this.activeTier = targetTier;
        if (targetTier > this.peakTier) this.peakTier = targetTier;
        this.audio.setTier(targetTier);
        this.renderer.fovPunch(6.0);
        this.renderer.beamSurge(1.0);
        this.renderer.pulseEdge('#10b981');
        this.renderer.spawnConfetti(ball.x, ball.y, ['#10b981', '#fde047', '#ffffff'], 28);
        this.renderer.spawnPopup(ball.x, ball.y - 24, `SECRET WARP +${bonus}`, '#34d399', true);
        this.showCallout(`SECRET WARP! TIER 1 → ${targetTier}`);
        this.refreshHUD();
      },
      onWarpTube: (ramp, ball) => {
        this.homageStats.warpTubes++;
        this.audio.playWarpGlide();
        this.renderer.pulseEdge('#10b981');
        this.renderer.spawnRing(ramp.entry.x, ramp.entry.y, 72, '#10b981', 3.5);
        this.renderer.spawnRisingStream(ball.x, ball.y, '#34d399', 16);
      },
      onWarpPipeEnter: (pipe, ball) => {
        this.homageStats.warpTubes++;
        if (this.audio.playPipeSlide) this.audio.playPipeSlide();
        else this.audio.playWarpGlide();
        this.buzz(14);
        this.renderer.pulseEdge('#10b981');
        const px = pipe?.x ?? ball?.x ?? PLAYFIELD_CX;
        const py = pipe?.y ?? ball?.y ?? 0;
        this.renderer.spawnRing(px, py, 82, '#10b981', 3.8);
        this.renderer.spawnRisingStream(px, py, '#34d399', 20);
        this.renderer.spawnPopup(px, py - 24, 'EMERALD WARP PIPE!', '#34d399', true);
        this.showCallout('WARP PIPE EXPRESS!');
      },
      onWarpPipeExit: (pipe, ball) => {
        const pts = Math.round(2500 * this.multiplier);
        this.addScore(pts);
        const ex = ball?.x ?? pipe?.exitX ?? PLAYFIELD_CX;
        const ey = ball?.y ?? pipe?.exitY ?? 0;
        this.advanceCombo(ex, ey);
        this.audio.playLaunch(0.95);
        this.renderer.addShake(5.5);
        this.renderer.spawnRing(ex, ey, 88, '#34d399', 4.0);
        this.renderer.spawnConfetti(ex, ey, ['#10b981', '#34d399', '#fde047'], 20);
        this.renderer.spawnPopup(ex, ey - 24, `PIPE EJECT +${pts}`, '#34d399', true);
        this.refreshHUD();
      },
      onNaveAisleRide: (ramp, ball) => {
        const pts = Math.round(900 * this.multiplier);
        this.addScore(pts);
        this.audio.playClimb(ramp?.toTier || ((ball?.tier || 1) + 1));
        this.renderer.beamSurge(0.75);
        const rx = ball?.x ?? PLAYFIELD_CX;
        const ry = ball?.y ?? ramp?.entry?.y ?? 0;
        this.renderer.spawnRisingStream(rx, ry, '#fde047', 16);
        this.renderer.spawnPopup(rx, ry - 22, `NAVE EXPRESS +${pts}`, '#fde047', true);
        this.showCallout('NAVE AISLE EXPRESS!');
      },
      onRingCollect: (rr, rg) => {
        const pts = Math.round(500 * this.multiplier);
        this.addScore(pts);
        this.homageStats.ringsCollected++;
        this.audio.playRingChime(rg.idx);
        this.renderer.spawnSparks(rg.x, rg.y, '#fde047', 10, 210);
        this.renderer.spawnPopup(rg.x, rg.y - 16, `+${pts}`, '#fde047');
      },
      onRingRunComplete: (rr, ball) => {
        const bonus = Math.round(5000 * this.multiplier);
        this.addScore(bonus);
        this.homageStats.ringRuns++;
        this.audio.playRingRunBonus();
        this.renderer.beamSurge(0.9);
        this.renderer.pulseEdge('#fde047');
        this.renderer.spawnConfetti(ball.x, ball.y, ['#fde047', '#f59e0b', '#ffffff'], 26);
        this.renderer.spawnPopup(ball.x, ball.y - 28, `RING RUN! +${bonus}`, '#fde047', true);
        this.showCallout(`RING RUN! +${bonus.toLocaleString()}`);
      },
      onRampEnter: (ramp, ball, isOpen) => {
        if (!ramp.isWarpTube) this.audio.playTubeRide(0.65);
        this.advanceCombo(ramp.entry.x, ramp.entry.y);
        this.renderer.spawnRing(ramp.entry.x, ramp.entry.y, 58, ramp.glow, 3);
        this.renderer.spawnPopup(
          ramp.entry.x, ramp.entry.y - 22,
          isOpen ? `${ramp.label} → T${ramp.toTier}` : `${ramp.label} · SEAL CRACK!`,
          ramp.glow
        );
      },
      onRampComplete: (ramp, ball, isOpen) => {
        const pts = Math.round((isOpen ? 1600 : 1100) * this.combo * this.multiplier);
        this.addScore(pts);
        this.renderer.spawnRing(ball.x, ball.y, 62, ramp.glow, 3);
        this.renderer.spawnSparks(ball.x, ball.y, ramp.glow, 18, 280);
        if (isOpen && ramp.toTier > ramp.tier) {
          this.audio.playClimb(ramp.toTier);
          this.renderer.beamSurge(0.55);
          this.renderer.spawnRisingStream(ball.x, ball.y + 30, ramp.glow, 14);
          this.renderer.fovPunch(3.5);
        } else if (!isOpen) {
          this.renderer.spawnPopup(ball.x, ball.y - 16, 'UPPER DECK!', ramp.glow);
        }
      },
      onRampReject: () => {},
      onLoopRide: (wf) => {
        this.renderer.fovPunch(5.0);
        this.renderer.beamSurge(0.75);
        this.showCallout('360° LOOP-THE-LOOP!');
        const p = wf.spline.points[0];
        this.renderer.spawnSparks(p.x, p.y, '#fde047', 16, 260);
      },
      onLoopComplete: (wf, ball) => {
        const bonus = Math.round(4000 * this.multiplier);
        this.addScore(bonus);
        this.homageStats.loopRides++;
        this.audio.playClimb(wf.toTier || 7);
        this.renderer.pulseEdge('#fbbf24');
        this.renderer.spawnConfetti(ball.x, ball.y, ['#fde047', '#38bdf8', '#ffffff'], 24);
        this.renderer.spawnPopup(ball.x, ball.y - 24, `LOOP +${bonus}`, '#fde047', true);
      },
      onWireformEnter: (wf) => {
        this.audio.playWireformRoll();
        if (wf.isVerticalLoop) return;
        const startPt = wf.spline.points[0];
        this.renderer.spawnSparks(startPt.x, startPt.y, wf.color, 14, 220);
        this.renderer.spawnPopup(
          startPt.x, startPt.y - 18,
          wf.isAscentBridge ? `SKYBRIDGE → T${wf.toTier}!` : 'UPWARD ELEVATOR!',
          wf.color, wf.isAscentBridge
        );
      },
      onWireformExit: (wf, ball) => {
        this.addScore(500 * this.multiplier);
        this.renderer.spawnSparks(ball.x, ball.y, wf.color, 12, 180);
      },
      onTunnelEnter: (tun) => {
        this.audio.playTunnelSubway();
        this.advanceCombo(tun.entry.x, tun.entry.y);
        this.renderer.spawnRing(tun.entry.x, tun.entry.y, 52, tun.color, 3);
        this.renderer.spawnPopup(tun.entry.x, tun.entry.y - 20, `${tun.label}!`, tun.color);
      },
      onTunnelExit: (tun, ball) => {
        const pts = Math.round(1500 * this.multiplier * this.combo);
        this.addScore(pts);
        this.audio.playLaunch(0.9);
        this.renderer.addShake(5);
        this.renderer.spawnRing(tun.exit.x, tun.exit.y, 68, '#fef08a', 3.5);
        this.renderer.spawnSparks(tun.exit.x, tun.exit.y, tun.color, 22, 300);
        this.renderer.spawnPopup(tun.exit.x, tun.exit.y - 22, `HATCH EJECT +${pts}`, '#fef08a', true);
      },
      onBarrierCrack: (bar) => {
        const pts = Math.round(750 * this.multiplier);
        this.addScore(pts);
        this.audio.playBarrierCrack();
        this.renderer.addShake(4);
        this.renderer.flashGate(bar.tier);
        this.renderer.pulseEdge(bar.color);
        this.renderer.spawnRing(PLAYFIELD_CX, bar.y, 92, bar.color, 3.2);
        this.renderer.spawnSparks(PLAYFIELD_CX, bar.y, bar.color, 18, 280);
        this.buzz(12);
        this.renderer.spawnPopup(PLAYFIELD_CX, bar.y - 24, `SEAL ${bar.hp} HP LEFT`, '#fda4af');
        this.refreshHUD();
      },
      onBarrierShatter: (bar, ball, fromAxe) => {
        const bonus = Math.round(3000 * bar.tier * this.multiplier);
        this.addScore(bonus);
        this.shatterSlowTimer = 0.52;
        this.renderer.triggerShatterCam(PLAYFIELD_CX, bar.y, 'gate');
        if (this.audio.playGateBreakChord) this.audio.playGateBreakChord(bar.tier);
        this.audio.playBarrierShatter();
        this.renderer.addShake(11);
        this.renderer.beamSurge(1.0);
        this.renderer.pulseEdge('#fde047');
        this.renderer.flashGate(bar.tier);
        this.renderer.spawnShards(PLAYFIELD_CX, bar.y, bar.color, 34);
        this.renderer.spawnConfetti(PLAYFIELD_CX, bar.y, [bar.color, '#fef08a', '#ffffff'], 22);
        this.buzz([26, 45, 26]);
        this.renderer.spawnRing(PLAYFIELD_CX, bar.y, 130, '#ffffff', 4.5);
        this.renderer.spawnPopup(PLAYFIELD_CX, bar.y - 28, `+${bonus} SHATTERED!`, '#fef08a', true);
        this.showCallout(fromAxe ? 'DRAWBRIDGE UNLOCKED — GATE OPEN!' : `${bar.name.toUpperCase()} SHATTERED!`);
        this.refreshHUD();
      },
      onAscentFlap: (f, ball) => {
        this.renderer.spawnSparks(ball.x, f.py, '#fde047', 10, 180);
      },
      onUnstick: (ball) => {
        this.renderer.spawnSparks(ball.x, ball.y, '#fef08a', 14, 210);
      },
      onTierChange: (newTier, up) => {
        const prevPeak = this.peakTier;
        let topActive = 1;
        for (const b of this.physics.balls) {
          if (b.tier > topActive) topActive = b.tier;
        }
        this.activeTier = topActive;
        if (this.renderer?.setLitTiers && this.physics.litTiers) {
          this.renderer.setLitTiers(this.physics.litTiers);
        }
        if (up && this.audio.playTierScaleNote) {
          this.audio.playTierScaleNote(newTier);
        }
        if (newTier > this.peakTier) {
          this.peakTier = newTier;
          const tierBonus = 2500 * newTier;
          this.addScore(tierBonus);
          this.audio.playClimb(newTier);
          this.renderer.beamSurge(0.7);
          this.renderer.fovPunch(4.5);
          this.renderer.spawnRisingStream(PLAYFIELD_CX, (11 - newTier) * 920, TIER_THEMES[newTier - 1].palette.primary, 18);
          this.showCallout(`TIER ${newTier}: ${TIER_THEMES[newTier - 1].name.toUpperCase()}`);
          if (newTier === 10 && prevPeak < 10) {
            this.audio.playJackpotFanfare();
          }
        } else if (!up && this.physics.balls.length === 1) {
          this.showCallout(`DROPPED TO TIER ${newTier}`);
        }
        this.audio.setTier(this.activeTier);
        this.audio.playTierShift(newTier, up);
        this.refreshHUD();
      },
      onSummitStart: () => {
        const y10 = tierTopY(10) + 340;
        this.renderer.triggerShatterCam(PLAYFIELD_CX, y10, 'multiball');
        this.starShimmerActive = true;
        this.audio.setStarShimmer(true);
        this.audio.playJackpotFanfare();
        this.renderer.setStarShimmer(true);
        this.renderer.beamSurge(1.0);
        this.renderer.pulseEdge('#fde047');
        this.showCallout('SUMMIT CLIMAX! SHATTER ALL 3 CROWN SEALS!');
        this.refreshHUD();
      },
      onSummitSealHit: (seal, hitsDone, total) => {
        const pts = Math.round(5000 * this.multiplier);
        this.addScore(pts);
        if (this.audio.playGateBreakChord) this.audio.playGateBreakChord(10);
        this.audio.playBarrierShatter();
        this.renderer.addShake(7);
        const sx = seal?.x ?? PLAYFIELD_CX;
        const sy = seal?.y ?? tierTopY(10) + 320;
        this.renderer.spawnRing(sx, sy, 95, '#fde047', 4.0);
        this.renderer.spawnConfetti(sx, sy, ['#fde047', '#ffffff', '#38bdf8'], 20);
        this.renderer.spawnPopup(sx, sy - 22, `SEAL ${hitsDone ?? ''}/${total ?? 3} +${pts}`, '#fde047', true);
        this.showCallout(`CROWN SEAL BROKEN (${hitsDone ?? ''}/${total ?? 3})!`);
        this.refreshHUD();
      },
      onSummitComplete: () => {
        const pts = Math.round(50000 * this.multiplier);
        this.addScore(pts);
        if (this.audio.playGateBreakChord) this.audio.playGateBreakChord(10);
        this.audio.playJackpotFanfare();
        const y10 = tierTopY(10) + 320;
        this.renderer.triggerShatterCam(PLAYFIELD_CX, y10, 'multiball');
        this.renderer.beamSurge(1.0);
        this.renderer.pulseEdge('#fef08a');
        this.renderer.spawnConfetti(PLAYFIELD_CX, y10, ['#fde047', '#38bdf8', '#fb7185', '#34d399', '#ffffff'], 42);
        this.renderer.spawnRing(PLAYFIELD_CX, y10, 210, '#fde047', 5.0);
        this.renderer.spawnPopup(PLAYFIELD_CX, y10 - 26, `SOLSTICE ASCENDED! +${pts}`, '#fef08a', true);
        this.showCallout('SOLSTICE SUMMIT CROWNED! +50,000!');
        this.refreshHUD();
      },
      onSummitTimeout: () => {
        this.showCallout('SUMMIT WINDOW CLOSED — RECHARGE CROWN!');
        this.refreshHUD();
      },
      onBallDrained: () => {
        if (this.physics.balls.length > 0) {
          this.showCallout(`${this.physics.balls.length} ORBS IN PLAY`);
          this.refreshHUD();
          return;
        }
        if (this.starShimmerActive) {
          this.starShimmerActive = false;
          this.audio.setStarShimmer(false);
          this.renderer.setStarShimmer(false);
        }
        if (this.ballSaverTimer > 0) {
          this.showCallout('SOLARIS BALL SAVER RELAUNCH!');
          this.physics.spawnBallOnPlunger(false);
          this.refreshHUD();
          return;
        }
        this.ballsLeft--;
        if (this.ballsLeft > 0) {
          this.multiplier = 1;
          this.combo = 1;
          this.activeTier = 1;
          this.audio.setTier(1);
          this.physics.spawnBallOnPlunger(true);
          this.showCallout(`BALL ${4 - this.ballsLeft} READY — HOLD SPACE`);
        } else {
          this.endGame();
        }
        this.refreshHUD();
      },
    };
  }

  triggerBelltowerMultiball(tier) {
    const topT = tierTopY(tier);
    this.physics.spawnBonusBall(PLAYFIELD_CX, topT + 260, -240, -320);
    this.addScore(8000);
    this.audio.playJackpotFanfare();
    this.renderer.beamSurge(0.8);
    this.renderer.spawnConfetti(PLAYFIELD_CX, topT + 460, ['#fde047', '#38bdf8', '#fb7185', '#34d399'], 26);
    this.renderer.addShake(8);
    this.renderer.spawnRing(PLAYFIELD_CX, topT + 460, 150, '#fbbf24', 4);
    this.showCallout('ROTUNDA 2-BALL MULTIBALL!');
    this.refreshHUD();
  }

  triggerCrownMultiball() {
    this.multiballTriggered = true;
    this.starShimmerActive = true;
    this.homageStats.starShimmerActivations++;
    const top10 = tierTopY(10);
    const needed = 3 - this.physics.balls.length;
    for (let i = 0; i < needed; i++) {
      this.physics.spawnBonusBall(PLAYFIELD_CX - 30 + i * 60, top10 + 215, (i === 0 ? -240 : 240), -340);
    }
    this.addScore(20000);
    this.audio.setStarShimmer(true);
    this.audio.playJackpotFanfare();
    this.renderer.setStarShimmer(true);
    this.renderer.triggerShatterCam(PLAYFIELD_CX, top10 + 325, 'multiball');
    this.renderer.beamSurge(1.0);
    this.renderer.spawnConfetti(PLAYFIELD_CX, top10 + 325, ['#fde047', '#38bdf8', '#fb7185', '#34d399'], 30);
    this.renderer.addShake(11);
    this.renderer.spawnRing(PLAYFIELD_CX, top10 + 325, 180, '#fde047', 4.5);
    this.showCallout('STAR SHIMMER CROWN 3-BALL MULTIBALL!');
    this.refreshHUD();
  }

  addScore(pts) {
    this.score += pts;
    const str = this.score.toLocaleString();
    const a = document.getElementById('ui-score');
    if (a) a.textContent = str;
    const b = document.getElementById('hud-score');
    if (b) b.textContent = str;
  }

  showCallout(msg) {
    const el = document.getElementById('callout');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    this.lastCallout = msg;
    this.calloutTimer = 2.1;
  }

  bindUI() {
    window.addEventListener('resize', () => this.renderer.resize());

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      this.audio.init();
      if (e.code === 'KeyM') {
        this.cycleSoundMode();
        return;
      }
      if (e.code === 'KeyC') {
        this.toggleCinematicCam();
        return;
      }

      if (this.mode !== 'playing') {
        if (e.code === 'Space' || e.code === 'Enter') {
          this.startGame();
        }
        return;
      }

      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyZ') this.keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Slash') this.keys.right = true;
      if (e.code === 'Space' || e.code === 'ArrowDown') this.physics.startPlunger();
      if (e.code === 'ArrowUp' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        const dir = this.keys.left ? -1 : this.keys.right ? 1 : 0;
        this.physics.nudge(dir);
      }
      if (e.code === 'KeyP') this.togglePause();
      if (e.code === 'KeyR') this.startGame();
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyZ') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Slash') this.keys.right = false;
      if (e.code === 'Space' || e.code === 'ArrowDown') this.physics.releasePlunger();
    });

    const tLeft = document.getElementById('touch-left');
    const tRight = document.getElementById('touch-right');
    const tLaunch = document.getElementById('touch-launch');

    const bindHold = (el, onDown, onUp) => {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.audio.init();
        el.classList.add('active');
        onDown();
      });
      const release = () => {
        el.classList.remove('active');
        onUp();
      };
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('pointerleave', release);
    };

    bindHold(tLeft, () => { this.touch.left = true; }, () => { this.touch.left = false; });
    bindHold(tRight, () => { this.touch.right = true; }, () => { this.touch.right = false; });
    bindHold(tLaunch, () => { this.physics.startPlunger(); }, () => { this.physics.releasePlunger(); });

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.mode !== 'playing') return;
      this.audio.init();
      const rect = this.canvas.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      if (relX < 0.5) this.touch.left = true;
      else this.touch.right = true;
    });
    window.addEventListener('pointerup', () => {
      this.touch.left = false;
      this.touch.right = false;
      if (this.physics.plungerCharging) this.physics.releasePlunger();
    });

    document.getElementById('btn-play').addEventListener('click', () => {
      this.audio.init();
      this.startGame();
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.audio.init();
      this.startGame();
    });

    const toggleMute = () => {
      this.audio.init();
      this.audio.setMuted(!this.audio.muted);
      const label = this.audio.muted ? '🔇 MUTED' : '🔊 AUDIO ON';
      document.getElementById('btn-mute').textContent = label;
      document.getElementById('btn-mute-mobile').textContent = this.audio.muted ? '🔇' : '🔊';
    };
    document.getElementById('btn-mute').addEventListener('click', toggleMute);
    document.getElementById('btn-mute-mobile').addEventListener('click', toggleMute);

    const btnMode = document.getElementById('btn-sound-mode');
    const btnModeMob = document.getElementById('btn-sound-mode-mobile');
    if (btnMode) btnMode.addEventListener('click', () => this.cycleSoundMode());
    if (btnModeMob) btnModeMob.addEventListener('click', () => this.cycleSoundMode());

    const btnCam = document.getElementById('btn-cinematic-cam');
    const btnCamMob = document.getElementById('btn-cinematic-cam-mobile');
    if (btnCam) btnCam.addEventListener('click', () => this.toggleCinematicCam());
    if (btnCamMob) btnCamMob.addEventListener('click', () => this.toggleCinematicCam());
  }

  buildTierRail() {
    const rail = document.getElementById('tier-rail');
    rail.innerHTML = '';
    for (let t = 10; t >= 1; t--) {
      const th = TIER_THEMES[t - 1];
      const node = document.createElement('div');
      node.className = 'rail-node';
      node.dataset.tier = String(t);
      node.innerHTML = `
        <div class="rail-num">${t}</div>
        <div class="rail-info">
          <div class="rail-title">${th.name}</div>
          <div class="rail-sub">${th.homage}</div>
        </div>
        ${t < 10 ? `<div class="rail-gate" title="${th.barrierName}"></div>` : `<div class="rail-gate open" title="Solstice Core"></div>`}
      `;
      rail.appendChild(node);
    }
  }

  startGame() {
    this.machine = buildMachine();
    this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);

    this.mode = 'playing';
    this.score = 0;
    this.ballsLeft = 3;
    this.multiplier = 1;
    this.combo = 1;
    this.comboTimer = 0;
    this.activeTier = 1;
    this.peakTier = 1;
    this.ballSaverTimer = 0;
    window.__SOLARIS_BALL_SAVE__ = false;
    this.crownHits = 0;
    this.multiballTriggered = false;
    this.starShimmerActive = false;
    this.focusTierOverride = null;
    this.timeScale = 1.0;
    this.shatterSlowTimer = 0;

    this.audio.setStarShimmer(false);
    this.audio.setMode(this.soundMode);
    this.renderer.setLitTiers(this.physics.litTiers);
    this.refreshCamModeUI();

    this.physics.spawnBallOnPlunger(true);
    this.renderer.startSweep();
    this.renderer.updateCamera(0.016, 'playing', 0, 1);

    document.getElementById('overlay').classList.remove('visible');
    document.getElementById('overlay-summary').style.display = 'none';
    this.audio.setTier(1);
    this.showCallout('HOLD SPACE OR LAUNCH');
    this.refreshHUD();
  }

  togglePause() {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.showCallout('PAUSED');
    } else if (this.mode === 'paused') {
      this.mode = 'playing';
      this.showCallout('RESUMED');
    }
  }

  endGame() {
    this.mode = 'gameover';
    document.getElementById('overlay-title').textContent = 'CATHEDRAL ASCENSION COMPLETE';
    document.getElementById('overlay-desc').textContent =
      `You climbed to Tier ${this.peakTier} (${TIER_THEMES[this.peakTier - 1].name}) inside Solaris Cathedral.`;
    const sum = document.getElementById('overlay-summary');
    sum.style.display = 'block';
    sum.innerHTML = `FINAL SCORE: <strong>${this.score.toLocaleString()}</strong><br/>PEAK TIER: <strong>TIER ${this.peakTier} / 10</strong>`;
    document.getElementById('btn-play').textContent = 'PLAY AGAIN';
    document.getElementById('overlay').classList.add('visible');
  }

  refreshHUD() {
    const uiScore = document.getElementById('ui-score');
    if (!uiScore) return;
    const scoreStr = this.score.toLocaleString();
    uiScore.textContent = scoreStr;
    document.getElementById('hud-score').textContent = scoreStr;
    document.getElementById('ui-peak').textContent = `${this.peakTier} / 10`;
    document.getElementById('ui-mult').textContent = this.combo > 1 ? `${this.multiplier}x · C${this.combo}` : `${this.multiplier}x`;

    const mbRow = document.getElementById('ui-multiball-row');
    if (this.physics.balls.length > 1) {
      mbRow.style.display = 'flex';
      document.getElementById('ui-orbs').textContent = String(this.physics.balls.length);
    } else {
      mbRow.style.display = 'none';
    }

    const uiBalls = document.getElementById('ui-balls');
    uiBalls.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const pip = document.createElement('span');
      pip.className = 'ball-pip' + (i >= this.ballsLeft ? ' spent' : '');
      uiBalls.appendChild(pip);
    }
    document.getElementById('hud-balls').textContent = '●'.repeat(Math.max(0, this.ballsLeft)) + '○'.repeat(Math.max(0, 3 - this.ballsLeft));

    const curT = Math.max(1, Math.min(10, Math.round(Number(this.focusTierOverride || this.activeTier)) || 1));
    const th = TIER_THEMES[curT - 1] || TIER_THEMES[0];
    document.getElementById('hud-tier-badge').textContent = `TIER ${curT}`;
    document.getElementById('hud-tier-name').textContent = th.name;

    const barEl = document.getElementById('hud-barrier-state');
    const isSummit = !!this.physics.summitActive;
    const isSummitDone = !!this.physics.summitCompleted;
    barEl.classList.toggle('summit', isSummit || isSummitDone);
    if (curT === 10) {
      if (isSummitDone) {
        barEl.textContent = 'SUMMIT CROWNED · SOLSTICE KING!';
        barEl.classList.remove('sealed');
      } else if (isSummit) {
        const seals = this.physics.summitSeals || [];
        const hitCount = seals.filter((s) => s.lit || s.hit).length;
        const secs = Math.max(0, Math.ceil(this.physics.summitTimer || 0));
        barEl.textContent = `SUMMIT CLIMAX · ${hitCount}/${seals.length || 3} SEALS · ${secs}s`;
        barEl.classList.remove('sealed');
      } else {
        barEl.textContent = `SOLSTICE CORE · ${this.crownHits}/4`;
        barEl.classList.remove('sealed');
      }
    } else {
      const bar = this.physics.barrierByTier.get(curT);
      if (bar && !bar.broken) {
        barEl.textContent = `${bar.name.toUpperCase()} · ${bar.hp}/${bar.maxHp} HP`;
        barEl.classList.add('sealed');
      } else {
        barEl.textContent = `GATE OPEN ▲ READY TO CLIMB`;
        barEl.classList.remove('sealed');
      }
    }

    const nodes = document.querySelectorAll('#tier-rail .rail-node');
    for (const node of nodes) {
      const tNum = Number(node.dataset.tier);
      node.classList.toggle('active', tNum === curT);
      node.classList.toggle('reached', tNum <= this.peakTier);
      if (tNum < 10) {
        const bar = this.physics.barrierByTier.get(tNum);
        const gateEl = node.querySelector('.rail-gate');
        if (gateEl && bar) gateEl.classList.toggle('open', !!bar.broken);
      }
    }
  }

  computeTimeScale(realDt) {
    const dir = this.renderer?.director;
    if (dir && typeof dir.step === 'function') {
      const res = dir.step(
        realDt,
        this.physics,
        this.mode,
        this.attractTime,
        this.focusTierOverride,
        this.renderer.viewWorldH || 1040
      );
      const ts = typeof res === 'number' ? res : (res && typeof res.timeScale === 'number' ? res.timeScale : dir.timeScale);
      if (typeof ts === 'number' && Number.isFinite(ts)) {
        this.timeScale = ts;
        return this.timeScale;
      }
    }
    let targetScale = 1.0;
    if (this.mode === 'playing' && this.focusTierOverride === null) {
      if (this.shatterSlowTimer > 0) {
        this.shatterSlowTimer = Math.max(0, this.shatterSlowTimer - realDt);
        targetScale = 0.32;
      } else {
        const actionBall = this.physics.balls.find((b) => b.rampState || b.wireformState || b.tunnelState || b.pipeState);
        if (actionBall?.wireformState?.wf?.isVerticalLoop) targetScale = 0.42;
        else if (actionBall?.pipeState) targetScale = 0.42;
        else if (actionBall?.wireformState?.wf?.isAscentBridge) targetScale = 0.44;
        else if (actionBall?.rampState) targetScale = 0.44;
        else if (actionBall?.wireformState || actionBall?.tunnelState) targetScale = 0.48;
      }
    }
    this.timeScale += (targetScale - this.timeScale) * Math.min(1, realDt * 9.5);
    return this.timeScale;
  }

  loop(ts) {
    const realDt = Math.min(0.033, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;

    if (this.calloutTimer > 0) {
      this.calloutTimer -= realDt;
      if (this.calloutTimer <= 0) {
        document.getElementById('callout').classList.remove('show');
      }
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= realDt;
      if (this.comboTimer <= 0) {
        this.combo = 1;
        this.refreshHUD();
      }
    }

    const scale = this.computeTimeScale(realDt);
    const simDt = realDt * scale;

    if (this.mode === 'playing') {
      if (this.ballSaverTimer > 0) {
        this.ballSaverTimer = Math.max(0, this.ballSaverTimer - simDt);
        window.__SOLARIS_BALL_SAVE__ = this.ballSaverTimer > 0;
      }
      this.physics.setInputs({
        left: this.keys.left || this.touch.left,
        right: this.keys.right || this.touch.right,
      });
      this.physics.step(simDt);

      let rollSpeed = 0;
      for (const b of this.physics.balls) {
        if (!b.rampState && !b.wireformState && !b.tunnelState && !b.saucerState && !b.inPlunger) {
          rollSpeed = Math.max(rollSpeed, Math.hypot(b.vx, b.vy));
        }
      }
      this.audio.updateRoll(rollSpeed);

      if (this.starShimmerActive && this.physics.balls.length < 2 && !this.physics.summitActive) {
        this.starShimmerActive = false;
        this.audio.setStarShimmer(false);
        this.renderer.setStarShimmer(false);
      }
      if (this.physics.summitActive) {
        this._hudTickTimer += realDt;
        if (this._hudTickTimer >= 0.25) {
          this._hudTickTimer = 0;
          this.refreshHUD();
        }
      }
    } else if (this.mode === 'attract') {
      this.attractTime += realDt;
      this.physics.time += realDt;
      for (const g of this.machine.gears) g.angle = (g.angle || 0) + g.omega * realDt;
    }

    this.renderer.updateCamera(realDt, this.mode, this.attractTime, this.focusTierOverride, false);
    this.renderer.updateEffects(simDt);
    this.renderer.render(realDt);

    requestAnimationFrame(this.loop);
  }

  getQA() {
    const b0 = this.physics.balls[0] || null;
    const barriers = {};
    for (const bar of this.machine.barriers) {
      barriers[bar.tier] = { hp: bar.hp, broken: bar.broken };
    }
    const cam = this.renderer.getCameraTelemetry ? this.renderer.getCameraTelemetry() : null;
    return {
      mode: this.mode,
      score: this.score,
      ballsLeft: this.ballsLeft,
      activeBalls: this.physics.balls.length,
      multiplier: this.multiplier,
      combo: this.combo,
      activeTier: this.activeTier,
      peakTier: this.peakTier,
      starShimmerActive: this.starShimmerActive,
      soundMode: this.soundMode,
      plungerCharge: +this.physics.plungerCharge.toFixed(2),
      lastCallout: this.lastCallout,
      timeScale: +(cam?.timeScale ?? this.timeScale).toFixed(2),
      actionCamBlend: +(cam?.blend ?? this.renderer.actionBlend ?? 0).toFixed(2),
      camY: +(cam?.camY ?? this.renderer.camY).toFixed(1),
      camera: cam,
      litTiers: this.physics.litTiers ? Array.from(this.physics.litTiers).sort((a, b) => a - b) : [1],
      summit: {
        active: !!this.physics.summitActive,
        completed: !!this.physics.summitCompleted,
        timer: +(this.physics.summitTimer || 0).toFixed(1),
        sealsHit: (this.physics.summitSeals || []).filter((s) => s.lit || s.hit).length,
      },
      flippers: this.machine.flippers.length,
      ball0: b0 ? {
        x: +b0.x.toFixed(1),
        y: +b0.y.toFixed(1),
        z: +b0.z.toFixed(2),
        y3d: +(b0.y3d ?? 12).toFixed(1),
        vx: +b0.vx.toFixed(1),
        vy: +b0.vy.toFixed(1),
        tier: b0.tier,
        inPlunger: b0.inPlunger,
        onRamp: !!b0.rampState,
        onWireform: !!b0.wireformState,
        inTunnel: !!b0.tunnelState,
        inPipe: !!b0.pipeState,
        inVerticalLoop: !!b0.inVerticalLoop,
      } : null,
      barriers,
      audioStats: this.audio.stats ? { ...this.audio.stats } : null,
      audioModeStats: this.audio.modeStats ? { ...this.audio.modeStats } : null,
      homageStats: { ...this.homageStats },
    };
  }
}

const game = new Game();
const debugHandle = {
  start: () => game.startGame(),
  setSoundMode: (mode) => game.setSoundMode(mode, false),
  setCinematicCam: (on) => game.setCinematicCam(on, false),
  triggerSummitClimax: () => {
    if (typeof game.physics.startSummit === 'function') game.physics.startSummit();
    else if (typeof game.physics.triggerSummit === 'function') game.physics.triggerSummit();
    else if (typeof game.physics.startSummitClimax === 'function') game.physics.startSummitClimax();
    else {
      game.physics.summitActive = true;
      game.physics.summitTimer = 38;
      game.physics.summitCompleted = false;
      game.callbacks?.onSummitStart?.(game.physics.summitSeals);
    }
    game.refreshHUD();
  },
  firePlunger: (charge = 0.85) => {
    game.physics.plungerCharging = true;
    game.physics.plungerCharge = charge;
    game.physics.releasePlunger();
  },
  loadPlunger: () => {
    let b = game.physics.balls[0];
    if (!b) b = game.physics.spawnBallOnPlunger(true);
    b.inPlunger = true;
    b.x = 562;
    b.y = 9095;
    b.vx = 0;
    b.vy = 0;
    b.z = 0;
    b.rampState = null;
    b.wireformState = null;
    b.tunnelState = null;
    b.pipeState = null;
    b.saucerState = null;
  },
  placeBall: (x, y, vx = 0, vy = 0, preserveLaunch = false) => {
    const sx = Number.isFinite(x) ? x : PLAYFIELD_CX;
    const sy = Number.isFinite(y) ? y : 8800;
    const svx = Number.isFinite(vx) ? vx : 0;
    const svy = Number.isFinite(vy) ? vy : 0;
    let b = game.physics.balls[0];
    if (!b) b = game.physics.spawnBallOnPlunger(false);
    b.inPlunger = false;
    if (!preserveLaunch) b.launchCharge = 0;
    b.inVerticalLoop = false;
    b.rampState = null;
    b.wireformState = null;
    b.tunnelState = null;
    b.pipeState = null;
    b.saucerState = null;
    b.tunnelCooldown = 0;
    b.rampCooldown = 0;
    b.pipeCooldown = 0;
    b.saucerCooldown = 0;
    b.vukCooldown = 0;
    b.secretWarpFlight = 0;
    b.z = 0;
    b.y3d = 12;
    b.x = sx; b.y = sy; b.vx = svx; b.vy = svy;
    b.anchorX = sx; b.anchorY = sy; b.anchorTime = 0;
    b.trail = [];
    b.tier = Math.max(1, Math.min(10, 10 - Math.floor(sy / 920)));
    game.activeTier = b.tier;
    if (b.tier > game.peakTier) game.peakTier = b.tier;
    if (game.physics.litTiers) {
      game.physics.litTiers.add(b.tier);
      game.renderer.setLitTiers(game.physics.litTiers);
    }
    game.focusTierOverride = null;
    document.getElementById('callout').classList.remove('show');
    game.calloutTimer = 0;
    game.refreshHUD();
    return b;
  },
  breakBarrier: (tier) => {
    const bar = game.physics.barrierByTier.get(tier);
    if (bar && !bar.broken) {
      game.physics.damageBarrier(bar, bar.hp, game.physics.balls[0]);
      game.refreshHUD();
    }
  },
  setFlippers: (l, r) => {
    game.keys.left = l;
    game.keys.right = r;
  },
  focusTier: (tier) => {
    game.focusTierOverride = tier;
    if (tier) {
      game.renderer.updateCamera(0.016, game.mode, game.attractTime, tier);
      game.refreshHUD();
    }
  },
  triggerMultiball: () => {
    game.triggerCrownMultiball();
  },
  stepFrames: (n = 30, dt = 1 / 60) => {
    for (let i = 0; i < n; i++) {
      const scale = game.computeTimeScale(dt);
      const simDt = dt * scale;
      game.physics.setInputs({ left: game.keys.left, right: game.keys.right });
      game.physics.step(simDt);
      game.renderer.updateCamera(dt, game.mode, game.attractTime, game.focusTierOverride, false);
      game.renderer.updateEffects(simDt);
      if (i < n - 1) {
        game.renderer._syncDynamicObjects(game.physics.time, dt);
      }
    }
    game.renderer.render(dt);
    game.refreshHUD();
    return game.getQA();
  },
  getState: () => game.getQA(),
};
window.__pinball = debugHandle;
window.__SOLARIS_DEBUG__ = debugHandle;
window.__ABYSSAL_DEBUG__ = debugHandle;
