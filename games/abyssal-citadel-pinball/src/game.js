// ABYSSAL CITADEL — Game Controller, Scoring, HUD, Input & Telemetry API

import { buildMachine, TIER_THEMES, tierTopY } from './levels.js';
import { PhysicsWorld } from './physics.js';
import { Renderer } from './renderer.js';
import { SoundEngine } from './audio.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('pinball-canvas');
    this.machine = buildMachine();
    this.audio = new SoundEngine();

    this.mode = 'attract'; // 'attract' | 'playing' | 'paused' | 'gameover'
    this.score = 0;
    this.ballsLeft = 3;
    this.multiplier = 1;
    this.activeTier = 1;
    this.peakTier = 1;
    this.ballSaverTimer = 0;
    this.pearlHits = 0;
    this.multiballTriggered = false;
    this.focusTierOverride = null;
    this.attractTime = 0;
    this.calloutTimer = 0;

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

  createCallbacks() {
    return {
      onFlipper: (side, up) => {
        if (this.mode === 'playing') this.audio.playFlipper(up);
      },
      onLaunch: (charge, ball) => {
        this.audio.playLaunch(charge);
        this.ballSaverTimer = 8.0;
        this.renderer.spawnSparks(ball.x, ball.y + 8, '#5eead4', 18, 220);
        this.showCallout('LAUNCHED INTO THE ABYSS');
      },
      onNudge: (dirX) => {
        this.renderer.addShake(5);
        this.audio.playSling();
        this.renderer.spawnPopup(300, this.renderer.camY + 420, dirX < 0 ? '« NUDGE' : dirX > 0 ? 'NUDGE »' : 'NUDGE ▲', '#cbd5e1');
      },
      onBumperHit: (b, ball) => {
        const pts = Math.round(b.score * this.multiplier);
        this.addScore(pts);
        this.audio.playBumper(b.tier, 1.0);
        this.renderer.spawnRing(b.x, b.y, b.r + 44, b.ring, 3.2);
        this.renderer.spawnSparks(ball.x, ball.y, b.ring, 10, 220);
        this.renderer.spawnPopup(b.x, b.y - 16, `+${pts}`, b.ring);

        if (b.isPearlCore) {
          this.pearlHits++;
          if (this.pearlHits >= 4 && this.physics.balls.length < 3) {
            this.pearlHits = 0;
            this.triggerCrownMultiball();
          } else {
            this.showCallout(`PEARL CORE ${this.pearlHits}/4`);
          }
        }
      },
      onSling: (s, ball) => {
        const pts = Math.round(150 * this.multiplier);
        this.addScore(pts);
        this.audio.playSling();
        this.renderer.spawnSparks(ball.x, ball.y, '#fda4af', 9, 200);
        this.renderer.spawnPopup(ball.x, ball.y - 10, `+${pts}`, '#fda4af');
      },
      onGearHit: (g, ball) => {
        const pts = Math.round(300 * this.multiplier);
        this.addScore(pts);
        this.audio.playBumper(g.tier, 0.9);
        this.renderer.spawnSparks(ball.x, ball.y, g.color, 12, 240);
        this.renderer.spawnPopup(ball.x, ball.y - 14, `+${pts}`, g.color);
      },
      onTargetHit: (tgt, ball) => {
        const pts = Math.round(tgt.score * this.multiplier);
        this.addScore(pts);
        this.audio.playTarget(tgt.tier);
        this.renderer.spawnRing(tgt.x, tgt.y, 48, tgt.color, 2.8);
        this.renderer.spawnSparks(tgt.x, tgt.y, tgt.color, 14, 240);
        this.renderer.spawnPopup(tgt.x, tgt.y - 14, tgt.isAxe ? 'AXE STRUCK!' : `+${pts}`, tgt.color, tgt.isAxe);
      },
      onRollover: (r, ball) => {
        const pts = Math.round(r.score * this.multiplier);
        this.addScore(pts);
        this.audio.playTarget(r.tier + 2);
        this.renderer.spawnRing(r.x, r.y, 38, r.color, 2.5);
        this.renderer.spawnPopup(r.x, r.y - 12, `+${pts}`, r.color);

        // Check all rollovers lit on that tier
        const tierR = this.machine.rollovers.filter(x => x.tier === r.tier);
        if (tierR.length > 0 && tierR.every(x => x.lit)) {
          tierR.forEach(x => { x.lit = false; });
          this.multiplier = Math.min(8, this.multiplier + 1);
          const bonus = 1500 * r.tier;
          this.addScore(bonus);
          this.showCallout(`${this.multiplier}X MULTIPLIER!`);
          if (r.tier === 10 && this.physics.balls.length < 3) {
            this.triggerCrownMultiball();
          }
        }
      },
      onGeyser: (gy, ball) => {
        const pts = Math.round(450 * this.multiplier);
        this.addScore(pts);
        this.audio.playTubeRide(0.35);
        this.renderer.spawnRing(gy.x, gy.y, 64, gy.color, 3.4);
        this.renderer.spawnSparks(ball.x, ball.y, '#e0f2fe', 16, 260);
        this.renderer.spawnPopup(gy.x, gy.y - 20, 'GEYSER SURGE!', '#67e8f9');
      },
      onSaucerCapture: (s, ball) => {
        this.audio.playSaucerCapture();
        this.renderer.spawnRing(s.x, s.y, 52, s.color, 2.8);
        this.renderer.spawnPopup(s.x, s.y - 24, s.label, s.color);
      },
      onSaucerEject: (s, ball) => {
        const pts = Math.round(s.score * this.multiplier);
        this.addScore(pts);
        this.audio.playLaunch(0.95);
        this.renderer.addShake(4.5);
        this.renderer.spawnRing(s.x, s.y, 70, '#ffffff', 3.5);
        this.renderer.spawnSparks(s.x, s.y, s.color, 20, 320);
        this.renderer.spawnPopup(s.x, s.y - 24, `+${pts}`, '#fde047', true);
      },
      onTubeEnter: (tube, ball, isOpen) => {
        this.audio.playTubeRide(0.65);
        this.renderer.spawnRing(tube.entry.x, tube.entry.y, 58, tube.glow, 3);
        this.renderer.spawnPopup(
          tube.entry.x, tube.entry.y - 22,
          isOpen ? `${tube.label} → T${tube.toTier}` : `${tube.label} · GATE`,
          tube.glow
        );
      },
      onTubeExit: (tube, ball, isOpen) => {
        const pts = Math.round((isOpen ? 1200 : 500) * this.multiplier);
        this.addScore(pts);
        this.renderer.spawnRing(ball.x, ball.y, 62, tube.glow, 3);
        this.renderer.spawnSparks(ball.x, ball.y, tube.glow, 18, 280);
      },
      onBarrierCrack: (bar) => {
        const pts = Math.round(500 * this.multiplier);
        this.addScore(pts);
        this.audio.playBarrierCrack();
        this.renderer.addShake(4);
        this.renderer.spawnSparks(300, bar.y, bar.color, 18, 280);
        this.renderer.spawnPopup(300, bar.y - 22, `SEAL ${bar.hp} HP LEFT`, '#fda4af');
        this.refreshHUD();
      },
      onBarrierShatter: (bar, ball, fromAxe) => {
        const bonus = Math.round(2500 * bar.tier * this.multiplier);
        this.addScore(bonus);
        this.audio.playBarrierShatter();
        this.renderer.addShake(11);
        this.renderer.spawnShards(300, bar.y, bar.color, 34);
        this.renderer.spawnRing(300, bar.y, 130, '#ffffff', 4.5);
        this.renderer.spawnPopup(300, bar.y - 26, `+${bonus} SHATTERED!`, '#fef08a', true);
        this.showCallout(fromAxe ? 'BRIDGE AXED — GATE OPEN!' : `${bar.name.toUpperCase()} SHATTERED!`);
        this.refreshHUD();
      },
      onAscentFlap: (f, ball) => {
        this.renderer.spawnSparks(ball.x, f.py, '#5eead4', 10, 180);
      },
      onTierChange: (newTier, up, ball) => {
        const prevPeak = this.peakTier;
        let topActive = 1;
        for (const b of this.physics.balls) {
          if (b.tier > topActive) topActive = b.tier;
        }
        this.activeTier = topActive;
        if (newTier > this.peakTier) {
          this.peakTier = newTier;
          const tierBonus = 2000 * newTier;
          this.addScore(tierBonus);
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
      onBallDrained: (ball) => {
        if (this.physics.balls.length > 0) {
          // Multiball orb lost while another ball still lives
          this.showCallout(`${this.physics.balls.length} ORBS IN PLAY`);
          this.refreshHUD();
          return;
        }
        if (this.ballSaverTimer > 0) {
          this.showCallout('ABYSSAL SAVER RELAUNCH!');
          this.physics.spawnBallOnPlunger();
          this.refreshHUD();
          return;
        }
        this.ballsLeft--;
        if (this.ballsLeft > 0) {
          this.multiplier = 1;
          this.activeTier = 1;
          this.audio.setTier(1);
          this.physics.spawnBallOnPlunger();
          this.showCallout(`BALL ${4 - this.ballsLeft} READY — HOLD SPACE`);
        } else {
          this.endGame();
        }
        this.refreshHUD();
      },
    };
  }

  triggerCrownMultiball() {
    this.multiballTriggered = true;
    const top10 = tierTopY(10);
    const needed = 3 - this.physics.balls.length;
    for (let i = 0; i < needed; i++) {
      this.physics.spawnBonusBall(270 + i * 60, top10 + 215, (i === 0 ? -240 : 240), -340);
    }
    this.addScore(15000);
    this.audio.playJackpotFanfare();
    this.renderer.addShake(10);
    this.renderer.spawnRing(300, top10 + 320, 180, '#fde047', 4.5);
    this.showCallout('TIDAL CROWN MULTIBALL! 3 ORBS!');
    this.refreshHUD();
  }

  addScore(pts) {
    this.score += pts;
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

    // Also allow tapping canvas halves cleanly for flipper play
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
        ${t < 10 ? `<div class="rail-gate" title="${th.barrierName}"></div>` : `<div class="rail-gate open" title="Summit Core"></div>`}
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
    this.activeTier = 1;
    this.peakTier = 1;
    this.ballSaverTimer = 0;
    this.pearlHits = 0;
    this.multiballTriggered = false;
    this.focusTierOverride = null;

    this.physics.spawnBallOnPlunger();
    this.renderer.camY = this.machine.totalH - this.renderer.viewWorldH;

    document.getElementById('overlay').classList.remove('visible');
    document.getElementById('overlay-summary').style.display = 'none';
    this.audio.setTier(1);
    this.showCallout('HOLD TO LAUNCH');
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
    document.getElementById('overlay-title').textContent = 'RUN COMPLETE';
    document.getElementById('overlay-desc').textContent =
      `You ascended to Tier ${this.peakTier} (${TIER_THEMES[this.peakTier - 1].name}) inside the Abyssal Citadel.`;
    const sum = document.getElementById('overlay-summary');
    sum.style.display = 'block';
    sum.innerHTML = `FINAL SCORE: <strong>${this.score.toLocaleString()}</strong><br/>PEAK ALTITUDE: <strong>TIER ${this.peakTier} / 10</strong>`;
    document.getElementById('btn-play').textContent = 'PLAY AGAIN';
    document.getElementById('overlay').classList.add('visible');
  }

  refreshHUD() {
    const scoreStr = this.score.toLocaleString();
    document.getElementById('ui-score').textContent = scoreStr;
    document.getElementById('hud-score').textContent = scoreStr;
    document.getElementById('ui-peak').textContent = `${this.peakTier} / 10`;
    document.getElementById('ui-mult').textContent = `${this.multiplier}x`;

    const mbRow = document.getElementById('ui-multiball-row');
    if (this.physics.balls.length > 1) {
      mbRow.style.display = 'flex';
      document.getElementById('ui-orbs').textContent = String(this.physics.balls.length);
    } else {
      mbRow.style.display = 'none';
    }

    // Ball pips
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
    document.getElementById('hud-tier-badge').textContent = `TIER ${curT}`;
    document.getElementById('hud-tier-name').textContent = th.name;

    const barEl = document.getElementById('hud-barrier-state');
    if (curT === 10) {
      barEl.textContent = `PEARL CORE · ${this.pearlHits}/4`;
      barEl.classList.remove('sealed');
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

    // Update right rail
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

    if (this.mode === 'playing') {
      if (this.ballSaverTimer > 0) this.ballSaverTimer = Math.max(0, this.ballSaverTimer - dt);
      this.physics.setInputs({
        left: this.keys.left || this.touch.left,
        right: this.keys.right || this.touch.right,
      });
      this.physics.step(dt);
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

  // Deterministic QA / Playwright inspection API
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
      activeTier: this.activeTier,
      peakTier: this.peakTier,
      camY: +this.renderer.camY.toFixed(1),
      flippers: this.machine.flippers.length,
      ball0: b0 ? { x: +b0.x.toFixed(1), y: +b0.y.toFixed(1), vx: +b0.vx.toFixed(1), vy: +b0.vy.toFixed(1), tier: b0.tier, inPlunger: b0.inPlunger, inTube: !!b0.tubeState } : null,
      barriers,
    };
  }
}

const game = new Game();
window.__pinball = {
  start: () => game.startGame(),
  firePlunger: (charge = 0.85) => {
    game.physics.plungerCharging = true;
    game.physics.plungerCharge = charge;
    game.physics.releasePlunger();
  },
  placeBall: (x, y, vx = 0, vy = 0) => {
    let b = game.physics.balls[0];
    if (!b) b = game.physics.spawnBallOnPlunger();
    b.inPlunger = false;
    b.tubeState = null;
    b.saucerState = null;
    b.x = x; b.y = y; b.vx = vx; b.vy = vy;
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
