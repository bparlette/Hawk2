// BARREL FALLS — Game Controller (descent inversion of the Solaris engine)
// You are a daredevil in a barrel. Put in at the Headwaters (Tier 10) and ride
// the river DOWN: bash each log jam, plunge over the falls in slow motion,
// thread the rock gates for style, and float into Dawn Lake (Tier 1).

import { buildMachine, TIER_THEMES, tierTopY, PLAYFIELD_CX } from './levels.js';
import { PhysicsWorld } from './physics.js';
import { Renderer } from './renderer.js';
import { SoundEngine } from './audio.js';

// Drop height (metres) for the falls guarded by each barrier tier:
// barrier 9 = Falls 1 (a friendly 6 m) ... barrier 1 = Falls 9 (the 50 m monster).
export const DROP_HEIGHTS = { 9: 6, 8: 8, 7: 11, 6: 14, 5: 18, 4: 23, 3: 29, 2: 38, 1: 50 };

class Game {
  constructor() {
    this.canvas = document.getElementById('pinball-canvas');
    this.machine = buildMachine();
    this.audio = new SoundEngine();

    this.mode = 'attract';
    this.score = 0;
    this.multiplier = 1;
    this.combo = 1;
    this.comboTimer = 0;
    this.activeTier = 10;
    this.deepestTier = 10;
    this.fallsCleared = 0;
    this.style = 0;
    this.styleEvents = 0;
    this.splashes = 0;
    this.bonks = 0;
    this.spinT = 0;
    this.runTime = 0;
    this.runLoop = 1;
    this.timeScale = 1;
    this.slowmoT = 0;
    this.calloutTimer = 0;
    this.attractTime = 0;
    this.focusTierOverride = null;
    this._lastBuzz = 0;
    this._popupThrottle = 0;
    this.lastRockHitT = -99;
    this.nearMissCd = new Map();
    // THE DROP state machine: pending (jam broken, falls armed) -> falling
    // (over the lip, slow-mo) -> splash (landing) -> null.
    this.pendingDrop = null; // { barTier, fallsNo, height, barY }
    this.dropPhase = null;   // 'falling'
    this.dropInfo = null;    // { fallsNo, height, barY, t }
    this.dropMinTimeScale = 1;
    this.lastDrop = null;    // { fallsNo, height, minTimeScale } — QA proof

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

  get fastFactor() { return 1 + 0.18 * (this.runLoop - 1); }
  get heightScale() { return Math.pow(1.5, this.runLoop - 1); }

  buzz(pattern) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (_) { /* optional */ }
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

  addStyle(n, x, y, label) {
    this.style += n;
    this.styleEvents++;
    if (x !== undefined && this.physics.time > this._popupThrottle) {
      this._popupThrottle = this.physics.time + 1.4;
      this.renderer.spawnPopup(x, y - 18, label || `STYLE +${n}`, '#7dd3fc');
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
        this.renderer.spawnSparks(ball.x, ball.y + 8, '#bae6fd', 14, 200);
      },
      onSkillShot: (ball) => {
        const pts = Math.round(5000 * this.multiplier);
        this.addScore(pts);
        this.advanceCombo(ball.x, ball.y);
        this.audio.playSkillShot();
        this.renderer.spawnRing(ball.x, ball.y, 78, '#fef08a', 4);
        this.renderer.spawnPopup(ball.x, ball.y - 16, `SKILL SHOT +${pts}`, '#fef08a', true);
        this.showCallout('PERFECT LINE!');
      },
      onNudge: (dirX) => {
        this.renderer.addShake(5);
        this.audio.playSling();
        this.renderer.spawnPopup(PLAYFIELD_CX, this.renderer.camY + 420, dirX < 0 ? '« PADDLE' : dirX > 0 ? 'PADDLE »' : 'PADDLE ▲', '#bae6fd');
      },
      onBumperHit: (b, ball) => {
        // Bumpers are ROCKS: the barrel knocks hollowly, and a hard enough
        // smack spins the barrel (brief, comedic control loss).
        const speed = Math.hypot(ball.vx, ball.vy);
        const pts = Math.round(b.score * this.multiplier);
        this.addScore(pts);
        this.audio.playWoodKnock(Math.min(1.4, 0.5 + speed / 700));
        this.buzzTiny();
        this.lastRockHitT = this.physics.time;
        this.renderer.spawnRing(b.x, b.y, b.r + 40, '#e2e8f0', 3);
        this.renderer.spawnSparks(ball.x, ball.y, '#f5f0e6', 8, 200);
        if (speed > 560 && this.spinT <= 0 && ball === this.physics.balls[0]) {
          this.spinT = 0.9;
          ball.spinT = 0.9;
          this.bonks++;
          this.audio.playWoodKnock(1.5);
          this.renderer.addShake(6);
          this.renderer.spawnSparks(ball.x, ball.y - 14, '#fde047', 12, 240);
          this.renderer.spawnPopup(ball.x, ball.y - 26, 'BONK! ★ SPINNING!', '#fde047', true);
          this.showCallout('BONK! THE BARREL SPINS!');
          this.buzz([18, 40, 18]);
        } else {
          this.renderer.spawnPopup(b.x, b.y - 16, `+${pts}`, '#e2e8f0');
        }
      },
      onSling: (s, ball) => {
        const pts = Math.round(180 * this.multiplier);
        this.addScore(pts);
        this.audio.playSling();
        this.renderer.spawnSparks(ball.x, ball.y, '#bae6fd', 9, 200);
        this.renderer.spawnPopup(ball.x, ball.y - 10, `+${pts}`, '#bae6fd');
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
        this.showCallout('BANK CLEARED!');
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
      },
      onKickback: (kb, ball) => {
        const pts = Math.round(1200 * this.multiplier);
        this.addScore(pts);
        this.audio.playKickback();
        this.renderer.addShake(6);
        this.renderer.spawnRing(kb.x, kb.y, 58, '#34d399', 3.5);
        this.renderer.spawnSparks(kb.x, kb.y, '#fef08a', 22, 320);
        this.renderer.spawnPopup(kb.x + 18, kb.y - 22, 'CURRENT SAVE!', '#34d399', true);
        this.showCallout('THE CURRENT SAVES YOU!');
      },
      onSaverPostHit: (sp) => {
        this.addScore(250);
        this.audio.playTarget(2);
        this.renderer.spawnSparks(sp.x, sp.y, '#fbbf24', 10, 190);
        this.renderer.spawnPopup(sp.x, sp.y - 16, 'BOULDER SAVE', '#fde047');
      },
      onDiverterToggle: () => { this.audio.playTarget(5); },
      onTargetHit: (tgt) => {
        const pts = Math.round(tgt.score * this.multiplier);
        this.addScore(pts);
        this.audio.playTarget(tgt.tier);
        this.renderer.spawnRing(tgt.x, tgt.y, 48, tgt.color, 2.8);
        this.renderer.spawnSparks(tgt.x, tgt.y, tgt.color, 14, 240);
        this.renderer.spawnPopup(tgt.x, tgt.y - 14, `+${pts}`, tgt.color, tgt.isAxe);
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
        this.renderer.spawnPopup(ramp.entry.x, ramp.entry.y - 22, isOpen ? `${ramp.label} → T${ramp.toTier}` : ramp.label, ramp.glow);
      },
      onRampComplete: (ramp, ball, isOpen) => {
        const pts = Math.round((isOpen ? 1600 : 900) * this.combo * this.multiplier);
        this.addScore(pts);
        this.renderer.spawnRing(ball.x, ball.y, 62, ramp.glow, 3);
        this.renderer.spawnSparks(ball.x, ball.y, ramp.glow, 18, 280);
        if (isOpen && ramp.toTier > ramp.tier) {
          this.audio.playClimb(ramp.toTier);
          this.renderer.spawnRisingStream(ball.x, ball.y + 30, ramp.glow, 14);
        }
      },
      onRampReject: (ramp, ball) => {
        this.renderer.spawnPopup(ball.x, ball.y - 14, 'TOO SLOW', '#fda4af');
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
        this.renderer.spawnPopup(tun.exit.x, tun.exit.y - 22, `EDDY EJECT +${pts}`, '#fef08a', true);
      },
      onBarrierCrack: (bar) => {
        const pts = Math.round(750 * this.multiplier);
        this.addScore(pts);
        this.audio.playWoodKnock(1.2);
        this.renderer.addShake(4);
        this.renderer.flashGate(bar.tier);
        this.renderer.spawnRing(PLAYFIELD_CX, bar.y, 92, '#d6a75c', 3.2);
        this.renderer.spawnSparks(PLAYFIELD_CX, bar.y, '#a9803e', 16, 260);
        this.buzz(12);
        this.renderer.spawnPopup(PLAYFIELD_CX, bar.y - 24, `${bar.name.toUpperCase()} · ${bar.hp} HP LEFT`, '#fda4af');
        this.refreshHUD();
      },
      onBarrierShatter: (bar, ball, fromAxe) => {
        const bonus = Math.round(3000 * (10 - bar.tier + 1) * this.multiplier);
        this.addScore(bonus);
        this.audio.playBarrierShatter();
        this.slowmoT = 0.3;
        this.renderer.addShake(9);
        this.renderer.flashGate(bar.tier);
        this.renderer.spawnShards(PLAYFIELD_CX, bar.y, '#8a5a28', 30);
        this.renderer.spawnRing(PLAYFIELD_CX, bar.y, 120, '#ffffff', 4);
        this.buzz([22, 40, 22]);
        // Arm THE DROP: the falls below this jam is now open.
        const fallsNo = 10 - bar.tier;
        const height = Math.round(DROP_HEIGHTS[bar.tier] * this.heightScale);
        this.pendingDrop = { barTier: bar.tier, fallsNo, height, barY: bar.y };
        this.renderer.spawnPopup(PLAYFIELD_CX, bar.y - 30, `${bar.name.toUpperCase()} SHATTERED!`, '#fef08a', true);
        this.showCallout(`FALLS ${fallsNo} OPEN — ${height} m DROP AHEAD!`);
        this.refreshHUD();
      },
      onAscentFlap: (f, ball) => {
        this.renderer.spawnSparks(ball.x, f.py, '#bae6fd', 10, 180);
      },
      onUnstick: (ball) => {
        this.renderer.spawnSparks(ball.x, ball.y, '#fef08a', 14, 210);
      },
      onTierChange: (newTier, up, ball) => {
        this.activeTier = ball ? ball.tier : newTier;
        if (!up) {
          if (newTier < this.deepestTier) {
            this.deepestTier = newTier;
            this.fallsCleared = 10 - newTier;
            // Clean-line style: descended without a recent rock smack
            if (this.physics.time - this.lastRockHitT > 2.5) {
              const b0 = this.physics.balls[0];
              this.addStyle(12, b0 ? b0.x : PLAYFIELD_CX, b0 ? b0.y : 0, 'CLEAN LINE +12');
            }
          }
          // Going over the lip of an armed falls -> THE DROP begins
          if (this.pendingDrop && newTier === this.pendingDrop.barTier && this.dropPhase !== 'falling') {
            this.beginDrop();
          } else if (!this.pendingDrop) {
            this.showCallout(`${TIER_THEMES[newTier - 1].name.toUpperCase()}`);
          }
        }
        this.audio.setTier(this.activeTier);
        this.audio.playTierShift(newTier, up);
        this.refreshHUD();
      },
      onBallDrained: () => {
        if (this.physics.balls.length > 0) { this.refreshHUD(); return; }
        // The only drain on the river is the bottom of Dawn Lake: the finish.
        if (this.mode === 'playing') this.runComplete();
      },
    };
  }

  beginDrop() {
    const d = this.pendingDrop;
    this.dropPhase = 'falling';
    this.dropInfo = { fallsNo: d.fallsNo, height: d.height, barY: d.barY, t: 0 };
    this.dropMinTimeScale = 1;
    this.audio.silenceBeat(0.55);
    this.renderer.dropZoomTarget = 1;
    this.showCallout(`DROP ${d.fallsNo} — ${d.height} m!`);
    this.buzz([30, 60, 30]);
  }

  splashDown(ball) {
    const d = this.dropInfo;
    const size = Math.max(0.4, Math.min(1.6, d.height / 34));
    this.audio.playSplash(size);
    this.splashes++;
    this.renderer.spawnSparks(ball.x, ball.y, '#eaf7ff', 30, 340);
    this.renderer.spawnSparks(ball.x, ball.y, '#7dd3fc', 20, 260);
    this.renderer.spawnRing(ball.x, ball.y, 110, '#ffffff', 4.5);
    this.renderer.addShake(5 + size * 4);
    this.renderer.spawnPopup(ball.x, ball.y - 34, `DROP ${d.fallsNo} — ${d.height} m!`, '#fef08a', true);
    this.addScore(Math.round(d.height * 120 * this.multiplier));
    this.addStyle(10, ball.x, ball.y, 'BIG SPLASH +10');
    this.buzz([24, 45, 24]);
    this.lastDrop = { fallsNo: d.fallsNo, height: d.height, minTimeScale: +this.dropMinTimeScale.toFixed(3) };
    this.dropPhase = null;
    this.dropInfo = null;
    this.pendingDrop = null;
    this.renderer.dropZoomTarget = 0;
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
          this.startGame(this.mode === 'runcomplete' ? this.runLoop + 1 : 1);
        }
        return;
      }

      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyZ') this.keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Slash') this.keys.right = true;
      if (e.code === 'ArrowUp' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        const dir = this.keys.left ? -1 : this.keys.right ? 1 : 0;
        this.physics.nudge(dir);
      }
      if (e.code === 'KeyP') this.togglePause();
      if (e.code === 'KeyR') this.startGame(1);
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyZ') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Slash') this.keys.right = false;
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
    bindHold(tLaunch, () => {
      if (this.mode !== 'playing') this.startGame(this.mode === 'runcomplete' ? this.runLoop + 1 : 1);
    }, () => {});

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
    });

    document.getElementById('btn-play').addEventListener('click', () => {
      this.audio.init();
      this.startGame(this.mode === 'runcomplete' ? this.runLoop + 1 : 1);
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.audio.init();
      this.startGame(1);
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
        <div class="rail-num">${t === 1 ? '★' : 10 - t + 1}</div>
        <div class="rail-info">
          <div class="rail-title">${th.name}</div>
          <div class="rail-sub">${th.homage}</div>
        </div>
        ${t > 1 ? `<div class="rail-gate" title="${TIER_THEMES[t - 2].barrierName}"></div>` : `<div class="rail-gate open" title="Dawn Lake"></div>`}
      `;
      rail.appendChild(node);
    }
  }

  startGame(loop = 1) {
    this.machine = buildMachine();
    this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);

    this.mode = 'playing';
    this.runLoop = Math.max(1, loop | 0);
    this.score = 0;
    this.multiplier = 1;
    this.combo = 1;
    this.comboTimer = 0;
    this.activeTier = 10;
    this.deepestTier = 10;
    this.fallsCleared = 0;
    this.style = 0;
    this.styleEvents = 0;
    this.splashes = 0;
    this.bonks = 0;
    this.spinT = 0;
    this.runTime = 0;
    this.timeScale = 1;
    this.slowmoT = 0;
    this.pendingDrop = null;
    this.dropPhase = null;
    this.dropInfo = null;
    this.lastDrop = null;
    this.focusTierOverride = null;
    this.nearMissCd = new Map();
    this.lastRockHitT = -99;

    // Put-in at the Headwaters: spawn, then teleport the barrel to Tier 10.
    this.physics.spawnBallOnPlunger(true);
    const b = this.physics.balls[0];
    if (b) {
      b.inPlunger = false;
      b.x = PLAYFIELD_CX; b.y = tierTopY(10) + 190;
      b.vx = 0; b.vy = 90;
      b.z = 0;
      b.tier = 10; b.peakTier = 10;
      b.anchorX = b.x; b.anchorY = b.y; b.anchorTime = 0;
      b.trail = [];
      b.spinT = 0;
    }
    this.renderer.startSweep();
    this.renderer.updateCamera(0.016, 'playing', 0, null);

    document.getElementById('overlay').classList.remove('visible');
    document.getElementById('overlay-summary').style.display = 'none';
    this.audio.setTier(10);
    this.showCallout(this.runLoop > 1 ? `HIGH WATER — RUN ${this.runLoop}! THE RIVER IS UP!` : 'PUT-IN! RIDE THE CURRENT DOWN!');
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

  runComplete() {
    this.mode = 'runcomplete';
    this.dropPhase = null;
    this.pendingDrop = null;
    this.renderer.dropZoomTarget = 0;
    this.audio.playJackpotFanfare();
    this.audio.playSplash(1.6);
    const mins = Math.floor(this.runTime / 60);
    const secs = (this.runTime % 60).toFixed(1).padStart(4, '0');
    document.getElementById('overlay-title').textContent = 'DAWN LAKE — RUN COMPLETE!';
    document.getElementById('overlay-desc').textContent =
      `You rode all 9 falls — including the ${Math.round(50 * this.heightScale)} m monster — and floated into Dawn Lake as the sun came up.`;
    const sum = document.getElementById('overlay-summary');
    sum.style.display = 'block';
    sum.innerHTML = `TIME: <strong>${mins}:${secs}</strong> · STYLE: <strong>${this.style}</strong> · SCORE: <strong>${this.score.toLocaleString()}</strong><br/>BONKS: <strong>${this.bonks}</strong> · BIGGEST DROP: <strong>${Math.round(50 * this.heightScale)} m</strong>`;
    document.getElementById('btn-play').textContent = 'HIGH WATER RUN ↺';
    document.getElementById('overlay').classList.add('visible');
    this.refreshHUD();
  }

  refreshHUD() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('ui-score', this.score.toLocaleString());
    set('hud-score', this.score.toLocaleString());
    set('ui-falls', `${this.fallsCleared} / 9`);
    set('hud-balls', `${this.fallsCleared}/9`);
    set('ui-style', String(this.style));
    const b0 = this.physics.balls[0];
    const curT = this.focusTierOverride || (b0 ? b0.tier : this.activeTier);
    // Next drop: the falls at the bottom of the current stretch
    if (curT > 1) {
      const h = Math.round(DROP_HEIGHTS[curT - 1] * this.heightScale);
      set('ui-drop', `${h} m`);
      set('hud-drop', `${h} m`);
    } else {
      set('ui-drop', '—');
      set('hud-drop', '—');
    }
    const mins = Math.floor(this.runTime / 60);
    const secs = Math.floor(this.runTime % 60);
    set('ui-time', `${mins}:${String(secs).padStart(2, '0')}`);

    const th = TIER_THEMES[curT - 1];
    set('hud-tier-badge', curT === 1 ? 'FINISH' : `FALLS ${Math.max(0, 10 - curT)} ↓`);
    set('hud-tier-name', th.name);

    const barEl = document.getElementById('hud-barrier-state');
    if (barEl) {
      if (curT === 1) {
        barEl.textContent = 'DAWN LAKE — FLOAT TO THE FINISH';
        barEl.classList.remove('sealed');
      } else {
        const bar = this.physics.barrierByTier.get(curT - 1);
        if (bar && !bar.broken) {
          barEl.textContent = `${bar.name.toUpperCase()} BELOW · ${bar.hp}/${bar.maxHp} HP`;
          barEl.classList.add('sealed');
        } else {
          barEl.textContent = `FALLS OPEN — ${Math.round(DROP_HEIGHTS[curT - 1] * this.heightScale)} m DROP!`;
          barEl.classList.remove('sealed');
        }
      }
    }

    const nodes = document.querySelectorAll('#tier-rail .rail-node');
    for (const node of nodes) {
      const tNum = Number(node.dataset.tier);
      node.classList.toggle('active', tNum === curT);
      node.classList.toggle('reached', tNum >= this.deepestTier);
      if (tNum > 1) {
        const bar = this.physics.barrierByTier.get(tNum - 1);
        const gateEl = node.querySelector('.rail-gate');
        if (gateEl && bar) gateEl.classList.toggle('open', !!bar.broken);
      }
    }
  }

  loop(ts) {
    const dt = Math.min(0.033, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    this.frame(dt);
    requestAnimationFrame(this.loop);
  }

  frame(dt) {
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
      this.runTime += dt;
      const b0 = this.physics.balls[0] || null;

      // Spin lockout: while the barrel whirls, paddles are useless.
      if (this.spinT > 0) {
        this.spinT = Math.max(0, this.spinT - dt);
        if (b0) b0.spinT = this.spinT;
        this.physics.setInputs({ left: false, right: false });
      } else {
        if (b0) b0.spinT = 0;
        this.physics.setInputs({
          left: this.keys.left || this.touch.left,
          right: this.keys.right || this.touch.right,
        });
      }

      // Unified time scale: THE DROP runs at 0.35x; jam-shatter beat at 0.3x;
      // HIGH WATER loops run the river faster.
      if (this.slowmoT > 0) this.slowmoT = Math.max(0, this.slowmoT - dt);
      let tsScale;
      if (this.dropPhase === 'falling') tsScale = 0.35;
      else if (this.slowmoT > 0) tsScale = 0.3;
      else tsScale = this.fastFactor;
      this.timeScale = tsScale;
      if (this.dropPhase === 'falling') {
        this.dropMinTimeScale = Math.min(this.dropMinTimeScale, tsScale);
        if (this.dropInfo) this.dropInfo.t += dt;
      }
      this.physics.step(dt * tsScale);

      // Splash-down detection: the plunge ends when the barrel has fallen
      // well past the jam line, or settles after the fall, or 2.4 s pass.
      if (this.dropPhase === 'falling' && this.dropInfo && b0) {
        const fallen = b0.y - this.dropInfo.barY;
        const speed = Math.hypot(b0.vx, b0.vy);
        if (fallen > 175 || (fallen > 70 && speed < 150) || this.dropInfo.t > 2.4) {
          this.splashDown(b0);
        }
      }
      // Safety: if the barrel somehow leaves play mid-drop, close the drop out
      if (this.dropPhase === 'falling' && !b0) {
        this.dropPhase = null; this.dropInfo = null; this.pendingDrop = null;
        this.renderer.dropZoomTarget = 0;
      }

      // Near-miss style: threading close past a rock at speed without touching
      if (b0 && !b0.rampState && !b0.tunnelState) {
        const speed = Math.hypot(b0.vx, b0.vy);
        if (speed > 320) {
          const now = this.physics.time;
          for (const bmp of this.machine.bumpers) {
            if (Math.abs(bmp.tier - b0.tier) > 0) continue;
            const d = Math.hypot(b0.x - bmp.x, b0.y - bmp.y) - (bmp.r + 12);
            if (d > 1 && d < 27) {
              const last = this.nearMissCd.get(bmp) || -99;
              if (now - last > 1.3) {
                this.nearMissCd.set(bmp, now);
                this.addStyle(5, b0.x, b0.y, 'CLEAN +5');
              }
            }
          }
        }
        // Water audio: rush follows speed; the roar swells near the lip below
        const lipY = tierTopY(b0.tier) + 920;
        const roar = Math.max(0, Math.min(1, 1 - (lipY - b0.y) / 640));
        this.audio.updateWater(0.32 + Math.min(0.5, speed / 1600), roar);
        this.audio.updateRoll(speed * 0.7);
      } else {
        this.audio.updateWater(0.25, 0);
      }
      // HUD clock refresh (cheap, once a frame is fine)
      const tEl = document.getElementById('ui-time');
      if (tEl) {
        const mins = Math.floor(this.runTime / 60);
        const secs = Math.floor(this.runTime % 60);
        tEl.textContent = `${mins}:${String(secs).padStart(2, '0')}`;
      }
    } else if (this.mode === 'attract') {
      this.attractTime += dt;
      this.physics.time += dt;
      for (const g of this.machine.gears) g.angle = (g.angle || 0) + g.omega * dt;
      this.audio.updateWater(0.18, 0.1);
    }

    this.renderer.updateCamera(dt, this.mode, this.attractTime, this.focusTierOverride);
    // QA fast-step: physics + game logic run identically; only the GL render
    // is skipped on most frames (rendering does not affect the simulation).
    this._frameCount = (this._frameCount || 0) + 1;
    if (!this._qaFast || this._frameCount % 30 === 0) {
      this.renderer.updateEffects(dt);
      this.renderer.render();
    }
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
      style: this.style,
      styleEvents: this.styleEvents,
      fallsCleared: this.fallsCleared,
      splashes: this.splashes,
      bonks: this.bonks,
      deepestTier: this.deepestTier,
      activeTier: b0 ? b0.tier : this.activeTier,
      spinT: +this.spinT.toFixed(2),
      timeScale: +this.timeScale.toFixed(3),
      drop: {
        phase: this.dropPhase,
        pending: this.pendingDrop ? { fallsNo: this.pendingDrop.fallsNo, height: this.pendingDrop.height } : null,
        last: this.lastDrop,
      },
      runTime: +this.runTime.toFixed(1),
      runLoop: this.runLoop,
      camY: +this.renderer.camY.toFixed(1),
      dropZoom: +this.renderer.dropZoom.toFixed(2),
      ball0: b0 ? {
        x: +b0.x.toFixed(1),
        y: +b0.y.toFixed(1),
        z: +b0.z.toFixed(2),
        vx: +b0.vx.toFixed(1),
        vy: +b0.vy.toFixed(1),
        tier: b0.tier,
        spinT: +(b0.spinT || 0).toFixed(2),
        inPlunger: b0.inPlunger,
        onRamp: !!b0.rampState,
        inTunnel: !!b0.tunnelState,
      } : null,
      barriers,
      audioStats: this.audio.stats ? { ...this.audio.stats } : null,
    };
  }
}

const game = new Game();
const debugHandle = {
  start: (loop = 1) => game.startGame(loop),
  placeBall: (x, y, vx = 0, vy = 0) => {
    let b = game.physics.balls[0];
    if (!b) b = game.physics.spawnBallOnPlunger(false);
    b.inPlunger = false;
    b.rampState = null;
    b.wireformState = null;
    b.tunnelState = null;
    b.saucerState = null;
    b.tunnelCooldown = 0;
    b.z = 0;
    b.x = x; b.y = y; b.vx = vx; b.vy = vy;
    b.anchorX = x; b.anchorY = y; b.anchorTime = 0;
    b.trail = [];
    b.spinT = 0;
    b.tier = Math.max(1, Math.min(10, 10 - Math.floor(y / 920)));
    if (b.tier < game.deepestTier) { game.deepestTier = b.tier; game.fallsCleared = 10 - b.tier; }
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
  stepFrames: (n = 30, dt = 1 / 60) => {
    for (let i = 0; i < n; i++) game.frame(dt);
    return game.getQA();
  },
  stepFast: (n = 60, dt = 1 / 60) => {
    game._qaFast = true;
    for (let i = 0; i < n; i++) game.frame(dt);
    game._qaFast = false;
    game.renderer.updateEffects(dt);
    game.renderer.render();
    return game.getQA();
  },
  getState: () => game.getQA(),
  getMachine: () => game.machine,
};
window.__barrel = debugHandle;
window.__pinball = debugHandle;
window.__SOLARIS_DEBUG__ = debugHandle;
window.__ABYSSAL_DEBUG__ = debugHandle;
