// SOLARIS CATHEDRAL — Game Controller, Scoring, HUD, Input & QA Telemetry API

import { buildMachine, TIER_THEMES, tierTopY, PLAYFIELD_CX } from './levels.js';
import { PhysicsWorld } from './physics.js';
import { Renderer } from './renderer.js';
import { SoundEngine } from './audio.js';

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
    this.focusTierOverride = null;
    // SALMON RUN state
    this.salmon = { leaps: 0, clears: 0, swipes: 0, runs: 0, spring: 0 };
    this.summitArmed = true;
    this._distT = 0;
    this._splashFxT = 0;
    this.attractTime = 0;
    this.calloutTimer = 0;
    this.slowmoT = 0;
    this._lastBuzz = 0;

    this.keys = { left: false, right: false };
    this.touch = { left: false, right: false };

    this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);

    this.bindUI();
    this.buildTierRail();
    this.refreshHUD();

    this.lastTs = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  particlesBudgetOk() {
    return this.renderer.particles.length < 190;
  }

  buzz(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) { /* unsupported — tactile layer is optional */ }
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
        this.showCallout('INTO THE CURRENT!');
      },
      onSkillShot: (ball) => {
        const pts = Math.round(5000 * this.multiplier);
        this.addScore(pts);
        this.advanceCombo(ball.x, ball.y);
        this.audio.playSkillShot();
        this.renderer.addShake(5);
        this.renderer.spawnRing(ball.x, ball.y, 78, '#fef08a', 4);
        this.renderer.spawnPopup(ball.x, ball.y - 16, `SKILL SHOT +${pts}`, '#fef08a', true);
        this.showCallout('SKILL SHOT!');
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
      onSling: (s, ball) => {
        const pts = Math.round(180 * this.multiplier);
        this.addScore(pts);
        this.audio.playSling();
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
      onDropTarget: (t, bank, ball) => {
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
      onBashToy: (toy, ball) => {
        const pts = Math.round(toy.score * this.multiplier);
        this.addScore(pts);
        this.audio.playBashToy(toy.kind === 'bell');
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
      onKickback: (kb, ball) => {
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
        this.renderer.spawnPopup(tgt.x, tgt.y - 14, tgt.isAxe ? 'AXE STRUCK!' : `+${pts}`, tgt.color, tgt.isAxe);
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
        this.renderer.spawnPopup(s.x, s.y - 24, s.label, s.color);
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
      onRampEnter: (ramp, ball, isOpen) => {
        this.audio.playTubeRide(0.65);
        this.advanceCombo(ramp.entry.x, ramp.entry.y);
        this.renderer.spawnRing(ramp.entry.x, ramp.entry.y, 58, ramp.glow, 3);
        this.renderer.spawnPopup(
          ramp.entry.x, ramp.entry.y - 22,
          isOpen ? `${ramp.label} → T${ramp.toTier}` : ramp.label,
          ramp.glow
        );
      },
      onRampComplete: (ramp, ball, isOpen) => {
        const pts = Math.round((isOpen ? 1600 : 900) * this.combo * this.multiplier);
        this.addScore(pts);
        this.renderer.spawnRing(ball.x, ball.y, 62, ramp.glow, 3);
        this.renderer.spawnSparks(ball.x, ball.y, ramp.glow, 18, 280);
        if (isOpen && ramp.toTier > ramp.tier) {
          this.audio.playClimb(ramp.toTier);
          this.renderer.beamSurge(0.55);
          this.renderer.spawnRisingStream(ball.x, ball.y + 30, ramp.glow, 14);
          this.renderer.fovPunch(3.5);
        }
      },
      onRampReject: (ramp, ball) => {
        this.renderer.spawnPopup(ball.x, ball.y - 14, 'WEAK SHOT', '#fda4af');
      },
      onWireformEnter: (wf) => {
        this.audio.playWireformRoll();
        this.renderer.spawnSparks(wf.spline.points[0].x, wf.spline.points[0].y, wf.color, 12, 200);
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
      onLeapStart: (ball, bar) => {
        this.salmon.leaps++;
        this.audio.playSplash(0.85);
        this.renderer.spawnSparks(ball.x, bar.y + 14, '#ffffff', 16, 260);
        this.renderer.spawnSparks(ball.x, bar.y + 14, '#a5f3fc', 12, 200);
        this.renderer.spawnRing(ball.x, bar.y + 10, 64, '#ffffff', 3.4);
        this.renderer.addShake(3.5);
        this.buzz(10);
      },
      onLeapSpray: (ball) => {
        if (this.particlesBudgetOk()) {
          this.renderer.spawnSparks(ball.x, ball.y + 10, '#e0f7ff', 2, 120);
        }
      },
      onLeapLand: (ball, leap, size) => {
        this.audio.playSplash(size);
        const pts = Math.round(500 * size * this.multiplier);
        this.addScore(pts);
        this.renderer.spawnSparks(ball.x, ball.y, '#ffffff', Math.round(10 + size * 12), 240);
        this.renderer.spawnSparks(ball.x, ball.y, '#a5f3fc', 8, 180);
        this.renderer.spawnRing(ball.x, ball.y, 46 + size * 34, '#ffffff', 3.4);
        this.renderer.spawnPopup(ball.x, ball.y - 18, size > 1.05 ? 'HUGE SPLASH!' : 'SPLASH!', '#e0f7ff');
        this.buzz(8);
        this.refreshHUD();
      },
      onBearSwipe: (bear, ball) => {
        this.salmon.swipes++;
        this.audio.playSwipe();
        this.audio.playSplash(0.7);
        this.renderer.addShake(8);
        this.renderer.spawnSparks(ball.x, ball.y, '#ffffff', 18, 300);
        this.renderer.spawnPopup(ball.x, ball.y - 22, 'SWIPED!', '#fda4af', true);
        this.showCallout('THE BEAR SWIPED YOU BACK!');
        this.buzz([30, 40, 30]);
        this.refreshHUD();
      },
      onLedgeSplash: (bar, ball) => {
        const now = performance.now();
        if (now - this._splashFxT > 140) {
          this._splashFxT = now;
          this.audio.playSplash(0.35);
          if (ball) this.renderer.spawnSparks(ball.x, bar.y + 12, '#e0f7ff', 6, 150);
        }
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
        if (ball && ball.leap) {
          // SALMON RUN: the ledge was cleared mid-leap — plink + foam burst
          this.salmon.clears++;
          this.audio.playPlink();
          this.audio.playSplash(1.15);
          this.renderer.addShake(6);
          this.renderer.beamSurge(0.8);
          this.renderer.flashGate(bar.tier);
          this.renderer.spawnConfetti(PLAYFIELD_CX, bar.y, ['#ffffff', '#a5f3fc', bar.color], 24);
          this.renderer.spawnRing(PLAYFIELD_CX, bar.y, 120, '#ffffff', 4.2);
          this.buzz([20, 35, 20]);
          this.renderer.spawnPopup(PLAYFIELD_CX, bar.y - 28, `CLEAN LEAP! +${bonus}`, '#fef08a', true);
          this.showCallout(`${bar.name.toUpperCase()} CLEARED — POOL ${bar.tier + 1} ABOVE!`);
          this.refreshHUD();
          return;
        }
        this.audio.playBarrierShatter();
        this.slowmoT = 0.45;
        this.renderer.addShake(11);
        this.renderer.beamSurge(1.0);
        this.renderer.pulseEdge('#fde047');
        this.renderer.flashGate(bar.tier);
        this.renderer.spawnShards(PLAYFIELD_CX, bar.y, bar.color, 34);
        this.renderer.spawnConfetti(PLAYFIELD_CX, bar.y, [bar.color, '#fef08a', '#ffffff'], 22);
        this.buzz([26, 45, 26]);
        this.renderer.spawnRing(PLAYFIELD_CX, bar.y, 130, '#ffffff', 4.5);
        this.renderer.spawnPopup(PLAYFIELD_CX, bar.y - 28, `+${bonus} SHATTERED!`, '#fef08a', true);
        this.showCallout(`${bar.name.toUpperCase()} CLEARED!`);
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
        if (newTier > this.peakTier) {
          this.peakTier = newTier;
          const tierBonus = 2500 * newTier;
          this.addScore(tierBonus);
          this.audio.playClimb(newTier);
          this.renderer.beamSurge(0.7);
          this.renderer.fovPunch(4.5);
          this.renderer.spawnRisingStream(PLAYFIELD_CX, (11 - newTier) * 920, TIER_THEMES[newTier - 1].palette.primary, 18);
          this.showCallout(`POOL ${newTier}: ${TIER_THEMES[newTier - 1].name.toUpperCase()}`);
          if (newTier === 10 && prevPeak < 10) {
            this.audio.playJackpotFanfare();
          }
        } else if (!up && this.physics.balls.length === 1) {
          this.showCallout(`BACK TO POOL ${newTier}`);
        }
        // SALMON RUN: reaching the Spawning Pool completes the run — celebrate,
        // then the ledges reset and the next climb is a harder SPRING RUN.
        if (newTier === 10 && this.summitArmed) {
          this.summitArmed = false;
          this.salmon.runs++;
          this.salmon.spring++;
          this.slowmoT = 1.15;
          this.audio.playJackpotFanfare();
          this.renderer.beamSurge(1.0);
          this.renderer.spawnConfetti(PLAYFIELD_CX, tierTopY(10) + 330, ['#fde047', '#ffffff', '#4ade80', '#f472b6'], 42);
          this.renderer.spawnRing(PLAYFIELD_CX, tierTopY(10) + 330, 190, '#fde047', 4.5);
          this.showCallout('SPAWNING POOL — RUN COMPLETE! SPRING RUN: LEDGES RESET, CURRENT FASTER');
          for (const bar of this.machine.barriers) {
            bar.broken = false;
            bar.hp = bar.maxHp;
          }
          this.physics.difficulty.leapMinVy = Math.min(520, 430 + 25 * this.salmon.spring);
          this.physics.difficulty.bearPeriod = Math.max(2.2, 3.1 - 0.25 * this.salmon.spring);
          this.refreshHUD();
        }
        if (newTier <= 2) this.summitArmed = true;
        this.audio.setTier(this.activeTier);
        this.audio.playTierShift(newTier, up);
        this.refreshHUD();
      },
      onBallDrained: () => {
        if (this.physics.balls.length > 0) {
          this.showCallout(`${this.physics.balls.length} ORBS IN PLAY`);
          this.refreshHUD();
          return;
        }
        if (this.ballSaverTimer > 0) {
          this.showCallout('SECOND CHANCE — BALL SAVER!');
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
          this.showCallout(`SALMON ${4 - this.ballsLeft} READY — HOLD SPACE`);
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
    this.showCallout('2-SALMON RUN!');
    this.refreshHUD();
  }

  triggerCrownMultiball() {
    this.multiballTriggered = true;
    const top10 = tierTopY(10);
    const needed = 3 - this.physics.balls.length;
    for (let i = 0; i < needed; i++) {
      this.physics.spawnBonusBall(PLAYFIELD_CX - 30 + i * 60, top10 + 215, (i === 0 ? -240 : 240), -340);
    }
    this.addScore(20000);
    this.audio.playJackpotFanfare();
    this.renderer.beamSurge(1.0);
    this.renderer.spawnConfetti(PLAYFIELD_CX, top10 + 325, ['#fde047', '#38bdf8', '#fb7185', '#34d399'], 30);
    this.renderer.addShake(11);
    this.renderer.spawnRing(PLAYFIELD_CX, top10 + 325, 180, '#fde047', 4.5);
    this.showCallout('SPAWNING POOL CELEBRATION — 3 SALMON!');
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
    el.textContent = msg;
    el.classList.add('show');
    this.calloutTimer = 2.1;
  }

  bindUI() {
    window.addEventListener('resize', () => this.renderer.resize());

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      this.audio.init();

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
    this.focusTierOverride = null;
    this.slowmoT = 0;
    this.salmon = { leaps: 0, clears: 0, swipes: 0, runs: 0, spring: 0 };
    this.summitArmed = true;

    this.physics.spawnBallOnPlunger(true);
    this.renderer.startSweep();
    this.renderer.updateCamera(0.016, 'playing', 0, 1);

    document.getElementById('overlay').classList.remove('visible');
    document.getElementById('overlay-summary').style.display = 'none';
    this.audio.setTier(1);
    this.showCallout('HOLD SPACE — THEN LEAP THE LEDGES!');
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
    document.getElementById('overlay-title').textContent = 'THE RUN ENDS';
    document.getElementById('overlay-desc').textContent =
      `Your salmon reached Pool ${this.peakTier} (${TIER_THEMES[this.peakTier - 1].name}) — ${this.salmon.leaps} leaps, ${this.salmon.clears} ledges cleared, ${this.salmon.swipes} bear swipes survived, ${this.salmon.runs} run(s) completed.`;
    const sum = document.getElementById('overlay-summary');
    sum.style.display = 'block';
    sum.innerHTML = `FINAL SCORE: <strong>${this.score.toLocaleString()}</strong><br/>HIGHEST POOL: <strong>POOL ${this.peakTier} / 10</strong>`;
    document.getElementById('btn-play').textContent = 'PLAY AGAIN';
    document.getElementById('overlay').classList.add('visible');
  }

  refreshHUD() {
    const scoreStr = this.score.toLocaleString();
    document.getElementById('ui-score').textContent = scoreStr;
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

    const curT = this.focusTierOverride || this.activeTier;
    const th = TIER_THEMES[curT - 1];
    document.getElementById('hud-tier-badge').textContent = `POOL ${curT}`;
    document.getElementById('hud-tier-name').textContent = th.name;

    const barEl = document.getElementById('hud-barrier-state');
    if (curT === 10) {
      barEl.textContent = this.salmon.spring > 0
        ? `SPAWNING POOL · SPRING RUN ×${this.salmon.spring} ARMED BELOW`
        : `SPAWNING POOL · GOLDEN & CALM`;
      barEl.classList.remove('sealed');
    } else {
      const bar = this.physics.barrierByTier.get(curT);
      if (bar && !bar.broken) {
        barEl.textContent = `${bar.name.toUpperCase()} — LEAP IT! ▲`;
        barEl.classList.add('sealed');
      } else {
        barEl.textContent = `LEDGE CLEARED ▲ SWIM UP!`;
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

  loop(ts) {
    const dt = Math.min(0.033, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;

    if (this.calloutTimer > 0) {
      this.calloutTimer -= dt;
      if (this.calloutTimer <= 0) {
        document.getElementById('callout').classList.remove('show');
      }
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 1;
        this.refreshHUD();
      }
    }

    if (this.mode === 'playing') {
      if (this.ballSaverTimer > 0) {
        this.ballSaverTimer = Math.max(0, this.ballSaverTimer - dt);
        window.__SOLARIS_BALL_SAVE__ = this.ballSaverTimer > 0;
      }
      this.physics.setInputs({
        left: this.keys.left || this.touch.left,
        right: this.keys.right || this.touch.right,
      });
      if (this.slowmoT > 0) this.slowmoT = Math.max(0, this.slowmoT - dt);
      // SALMON RUN: cinematic slow-mo rides every leap
      let timeScale = this.slowmoT > 0 ? 0.3 : 1;
      if (this.physics.balls.some((b) => b.leap)) timeScale = Math.min(timeScale, 0.55);
      this.physics.step(dt * timeScale);
      let rollSpeed = 0;
      for (const b of this.physics.balls) {
        if (!b.rampState && !b.wireformState && !b.tunnelState && !b.saucerState && !b.inPlunger) {
          rollSpeed = Math.max(rollSpeed, Math.hypot(b.vx, b.vy));
        }
      }
      this.audio.updateRoll(rollSpeed);
      // SALMON RUN: rushing water swells near the ledge; distance meter ticks
      const b0 = this.physics.balls[0];
      if (b0) {
        const ledgeY = tierTopY(b0.tier) + 56;
        const prox = b0.leap ? 1 : Math.max(0, Math.min(1, 1 - Math.abs(b0.y - ledgeY) / 720));
        this.audio.updateWater(prox);
        this._distT -= dt;
        if (this._distT <= 0) {
          this._distT = 0.12;
          const el = document.getElementById('hud-dist');
          if (el) el.textContent = `${Math.max(0, Math.round((b0.y - 300) / 92))}m`;
        }
      }
    } else if (this.mode === 'attract') {
      this.attractTime += dt;
      this.physics.time += dt;
      for (const g of this.machine.gears) g.angle = (g.angle || 0) + g.omega * dt;
    }

    this.renderer.updateCamera(dt, this.mode, this.attractTime, this.focusTierOverride);
    this.renderer.updateEffects(dt);
    this.renderer.render();

    requestAnimationFrame(this.loop);
  }

  getQA() {
    const b0 = this.physics.balls[0] || null;
    const barriers = {};
    for (const bar of this.machine.barriers) {
      barriers[bar.tier] = { hp: bar.hp, broken: bar.broken };
    }
    return {
      mode: this.mode,
      score: this.score,
      ballsLeft: this.ballsLeft,
      activeBalls: this.physics.balls.length,
      multiplier: this.multiplier,
      combo: this.combo,
      activeTier: this.activeTier,
      peakTier: this.peakTier,
      camY: +this.renderer.camY.toFixed(1),
      flippers: this.machine.flippers.length,
      ball0: b0 ? {
        x: +b0.x.toFixed(1),
        y: +b0.y.toFixed(1),
        z: +b0.z.toFixed(2),
        vx: +b0.vx.toFixed(1),
        vy: +b0.vy.toFixed(1),
        tier: b0.tier,
        leaping: !!b0.leap,
        inPlunger: b0.inPlunger,
        onRamp: !!b0.rampState,
        onWireform: !!b0.wireformState,
        inTunnel: !!b0.tunnelState,
      } : null,
      barriers,
      salmon: { ...this.salmon },
      bears: this.machine.bears.map((b) => ({ tier: b.tier, phase: b.phase, pawAngle: +b.pawAngle.toFixed(2) })),
      difficulty: { ...this.physics.difficulty },
      audioStats: this.audio.stats ? { ...this.audio.stats } : null,
    };
  }
}

const game = new Game();
const debugHandle = {
  start: () => game.startGame(),
  firePlunger: (charge = 0.85) => {
    game.physics.plungerCharging = true;
    game.physics.plungerCharge = charge;
    game.physics.releasePlunger();
  },
  placeBall: (x, y, vx = 0, vy = 0) => {
    let b = game.physics.balls[0];
    if (!b) b = game.physics.spawnBallOnPlunger(false);
    b.inPlunger = false;
    b.leap = null;
    b.leapSpin = 0;
    b.swipeCooldown = 0;
    b.rampState = null;
    b.wireformState = null;
    b.tunnelState = null;
    b.saucerState = null;
    b.tunnelCooldown = 0;
    b.z = 0;
    b.x = x; b.y = y; b.vx = vx; b.vy = vy;
    b.anchorX = x; b.anchorY = y; b.anchorTime = 0;
    b.trail = [];
    b.tier = Math.max(1, Math.min(10, 10 - Math.floor(y / 920)));
    game.activeTier = b.tier;
    if (b.tier > game.peakTier) game.peakTier = b.tier;
    game.focusTierOverride = null;
    document.getElementById('callout').classList.remove('show');
    game.calloutTimer = 0;
    game.refreshHUD();
    return b;
  },
  breakBarrier: (tier) => {
    const bar = game.physics.barrierByTier.get(tier);
    if (bar && !bar.broken) {
      game.physics.damageBarrier(bar, bar.hp, game.physics.balls[0], false, { debug: true });
      game.refreshHUD();
    }
  },
  placeBearBall: (tier = 3) => {
    // QA helper: drop the salmon into the bear's reach on the given tier
    const bear = game.machine.bears.find((b) => b.tier === tier);
    if (!bear) return null;
    return debugHandle.placeBall(bear.x - 60, bear.y + 30, 0, -60);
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
      game.physics.setInputs({ left: game.keys.left, right: game.keys.right });
      game.physics.step(dt);
      game.renderer.updateCamera(dt, game.mode, game.attractTime, game.focusTierOverride);
      game.renderer.updateEffects(dt);
    }
    game.renderer.render();
    game.refreshHUD();
    return game.getQA();
  },
  getState: () => game.getQA(),
};
window.__pinball = debugHandle;
window.__SOLARIS_DEBUG__ = debugHandle;
window.__salmon = debugHandle;
window.__ABYSSAL_DEBUG__ = debugHandle;
