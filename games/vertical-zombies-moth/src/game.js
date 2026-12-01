// 1 vs 1000 ZOMBIES — Game Controller, Horde Director, HUD, Input & QA Telemetry API
// Engine: Abyssal Citadel Pinball baseline (Moth FX pass). Genre layer: Moth bake-off entry.

import { buildMachine, TIER_THEMES, tierTopY, PLAYFIELD_CX } from './levels.js';
import { PhysicsWorld } from './physics.js';
import { Renderer } from './renderer.js';
import { SoundEngine } from './audio.js';

const FLOOR_H = 920;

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
    this.attractTime = 0;
    this.calloutTimer = 0;
    this.slowmoT = 0;
    this._lastBuzz = 0;

    // ---- ZOMBIES state ----
    this.night = 1;
    this.kills = 0;
    this.zombies = [];            // {x, y, floor, speed, phase, state, squashT, gone}
    this.floorSpawned = new Array(11).fill(0);
    this.spawnTimer = 0;
    this.clusterTimer = 4;
    this.chain = { count: 0, timer: 0, best: 0 };
    this.rampageFiredAt = 0;      // chain count at which RAMPAGE last fired
    this.horde = { active: false, y: 0, floor: 1 };
    this.stallT = 0;
    this.heli = { active: false, t: 0 };
    this.extractionT = -1;        // >=0 while the rooftop hold is counting down
    this.extracted = false;
    this.moanTimer = 7;

    this.keys = { left: false, right: false };
    this.touch = { left: false, right: false };
    this._perchPrev = { left: false, right: false };

    this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);
    this.linkRenderer();

    this.bindUI();
    this.buildTierRail();
    this.refreshHUD();

    // Attract-mode flavour: a few shamblers mill around the lobby
    for (let i = 0; i < 6; i++) this.spawnZombie(1, 120 + i * 60, tierTopY(1) + 240 + (i % 3) * 130);

    this.lastTs = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  linkRenderer() {
    this.renderer.zedRef = this.zombies;
    this.renderer.hordeRef = this.horde;
    this.renderer.heliRef = this.heli;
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

  // ---------- ZOMBIE DIRECTOR ----------
  floorBudget(floor) {
    if (floor === 10) return 14;
    return 96 + floor * 4 + (this.night - 1) * 16;
  }

  spawnZombie(floor, x, y) {
    const z = {
      x, y, floor,
      speed: 34 + Math.random() * 24 + (this.night - 1) * 5,
      phase: Math.random() * Math.PI * 2,
      state: 'walk',
      squashT: 0,
      gone: false,
      lift: 0,
      pileProp: null,
      slotA: 0,
      climbSeed: 1,
    };
    this.zombies.push(z);
    return z;
  }

  spawnOne(floor) {
    const top = tierTopY(floor);
    const x = 84 + Math.random() * 400;
    const y = top + 110 + Math.random() * 190;
    this.floorSpawned[floor]++;
    return this.spawnZombie(floor, x, y);
  }

  spawnCluster(floor) {
    const top = tierTopY(floor);
    const cx = PLAYFIELD_CX + (Math.random() * 90 - 45);
    const cy = top + 280 + Math.random() * 320;
    const n = 5 + Math.floor(Math.random() * 4); // 5–8 on the express line
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = 18 + Math.random() * 42;
      this.floorSpawned[floor]++;
      this.spawnZombie(floor, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8);
    }
  }

  aliveZombies() {
    let n = 0;
    for (const z of this.zombies) if (!z.gone && z.state === 'walk') n++;
    return n;
  }

  updateZombies(sdt) {
    if (this.mode !== 'playing') return;
    const ball = this.physics.balls[0];
    const ballFloor = ball ? ball.tier : this.activeTier;

    // Spawning: current floor + the floor above (pre-seeded), trickle + clusters
    this.spawnTimer -= sdt;
    this.clusterTimer -= sdt;
    const alive = this.aliveZombies();
    if (this.spawnTimer <= 0 && alive < 38) {
      this.spawnTimer = Math.max(0.18, 0.55 - (this.night - 1) * 0.05);
      for (const f of [ballFloor, Math.min(10, ballFloor + 1)]) {
        if (this.floorSpawned[f] < this.floorBudget(f) && Math.random() < 0.85) this.spawnOne(f);
      }
    }
    if (this.clusterTimer <= 0 && alive < 34) {
      this.clusterTimer = 6 + Math.random() * 5;
      if (this.floorSpawned[ballFloor] + 8 <= this.floorBudget(ballFloor)) this.spawnCluster(ballFloor);
    }

    // Distant moans, sparse
    this.moanTimer -= sdt;
    if (this.moanTimer <= 0) {
      this.moanTimer = 6 + Math.random() * 9;
      if (alive > 3) this.audio.playMoan();
    }

    // Movement + plow collisions
    for (const z of this.zombies) {
      if (z.gone) continue;
      if (z.state === 'squash') {
        z.squashT += sdt / 0.45;
        if (z.squashT >= 1) z.gone = true;
        continue;
      }
      if (z.state === 'pile' && z.pileProp) {
        // Piled onto a last-stand prop: shuffle to a ring slot around it and
        // climb as the pile grows (the renderer reads z.lift as stack height)
        const prop = z.pileProp;
        const sx = prop.cx + Math.cos(z.slotA || 0) * (prop.w / 2 + 15);
        const sy = prop.cy + Math.sin(z.slotA || 0) * (prop.d / 2 + 15);
        const dx = sx - z.x;
        const dy = sy - z.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1e-4) {
          const step = Math.min(dist, 150 * sdt);
          z.x += (dx / dist) * step;
          z.y += (dy / dist) * step;
        }
        z.lift = prop.pile * prop.roofH * 0.92 * (z.climbSeed || 1);
      } else {
        if (z.state === 'pile') { z.state = 'walk'; z.pileProp = null; z.lift = 0; }
        let speedMul = 1;
        for (const prop of this.machine.props) {
          if (prop.tier !== z.floor) continue;
          const inX = z.x > prop.x1 - 12 && z.x < prop.x2 + 12;
          const inY = z.y > prop.y1 - 12 && z.y < prop.y2 + 12;
          if (!inX || !inY) continue;
          if (prop.kind === 'fence') {
            speedMul = Math.min(speedMul, 0.45); // fences slow the crossing
          } else {
            // cars & trailers are walked around, never through
            const toLeft = z.x - (prop.x1 - 12);
            const toRight = (prop.x2 + 12) - z.x;
            z.x += (toLeft < toRight ? -1 : 1) * 110 * sdt;
          }
        }
        z.y += z.speed * speedMul * sdt;
        z.x += Math.sin(this.physics.time * 1.7 + z.phase) * 9 * sdt;
        const floorBot = tierTopY(z.floor) + FLOOR_H;
        if (z.y > floorBot + 30) {
          if (z.floor > 1) {
            // pours down into the floor below
            z.floor -= 1;
            z.y = tierTopY(z.floor) + FLOOR_H - 6;
            if (z.floor < ballFloor - 1) {
              // left far behind the climb: gone, and the floor may spawn a replacement
              z.gone = true;
              this.floorSpawned[z.floor + 1] = Math.max(0, this.floorSpawned[z.floor + 1] - 1);
            }
          } else {
            z.y = tierTopY(1) + 130; // lobby shamblers loop back to the top of the lobby
          }
        }
      }
      // PLOW: the ball bowls straight through (a perched ball never plows —
      // its roof defence is deliberate, see updatePerch)
      for (const b of this.physics.balls) {
        if (b.inPlunger || b.rampState || b.wireformState || b.tunnelState || b.saucerState || b.perchState) continue;
        const dx = b.x - z.x;
        const dy = b.y - z.y;
        if (dx * dx + dy * dy < 38 * 38) {
          this.plowZombie(z, b);
          break;
        }
      }
    }
    if (this.zombies.length > 90) this.zombies = this.zombies.filter((z) => !z.gone);
    this.linkRenderer();

    // Chain bookkeeping
    if (this.chain.timer > 0) {
      this.chain.timer -= sdt;
      if (this.chain.timer <= 0) {
        if (this.chain.count >= 5) {
          const bonus = this.chain.count * 250;
          this.addScore(bonus);
          this.renderer.spawnPopup(PLAYFIELD_CX, (ball ? ball.y : 4000) - 60, `CHAIN ×${this.chain.count} +${bonus}`, '#7ee787', true);
        }
        this.chain.count = 0;
        this.rampageFiredAt = 0;
      }
    }

    this.updateHorde(sdt, ball, ballFloor);
    this.updateExtraction(sdt, ball);
    this.updatePerch(sdt);
  }

  // ---------- LAST STAND: perch / pile / swarm ----------
  // The ball IS the survivor in this game, so "climb the car" = drop softly
  // onto a prop roof and perch there (physics pins it, z = roof elevation).
  // Up top it keeps its full offence — it bowls climbers off the roof as they
  // arrive — but every zombie on the floor piles onto the prop, the pile
  // climbs at the prop's pileRate, and at pile >= 1 the swarm takes the roof
  // and the ball is dragged down a floor: the game's normal horde death.
  updatePerch(sdt) {
    const input = { left: this.keys.left || this.touch.left, right: this.keys.right || this.touch.right };
    for (const ball of this.physics.balls) {
      const st = ball.perchState;
      if (!st) continue;
      const prop = st.prop;
      st.t += sdt;

      // Bail out: a fresh flipper-side press hops off the roof that way
      const leftEdge = input.left && !this._perchPrev.left;
      const rightEdge = input.right && !this._perchPrev.right;
      if (leftEdge || rightEdge) {
        this.dismountPerch(ball, leftEdge && !rightEdge ? -1 : 1);
        continue;
      }

      // The pile climbs while you sit — faster with more zombies on the
      // floor, faster the longer you stay, faster on later nights
      let aliveFloor = 0;
      for (const z of this.zombies) if (!z.gone && z.floor === prop.tier && z.state !== 'squash') aliveFloor++;
      const growth = prop.pileRate * (0.65 + aliveFloor / 16) * (1 + (this.night - 1) * 0.12) * (1 + st.t / 26);
      prop.pile = Math.min(1, prop.pile + growth * sdt);

      // Nearby zombies break off and pile onto the prop (ring of 9)
      let pileCount = 0;
      for (const z of this.zombies) if (z.pileProp === prop && z.state === 'pile') pileCount++;
      if (pileCount < 9) {
        for (const z of this.zombies) {
          if (pileCount >= 9) break;
          if (z.gone || z.state !== 'walk' || z.floor !== prop.tier || z.pileProp) continue;
          const dx = z.x - prop.cx;
          const dy = z.y - prop.cy;
          if (dx * dx + dy * dy < 165 * 165) {
            z.state = 'pile';
            z.pileProp = prop;
            z.slotA = (pileCount / 9) * Math.PI * 2 + Math.random() * 0.35;
            z.climbSeed = 0.7 + Math.random() * 0.45;
            pileCount++;
          }
        }
      }

      // Roof defence: climbers near the top get bowled off (score + chain
      // through the normal plow path), knocking the pile down a notch
      st.defT -= sdt;
      if (st.defT <= 0) {
        st.defT = 0.55;
        let climber = null;
        let best = -1;
        for (const z of this.zombies) {
          if (z.pileProp === prop && z.state === 'pile' && (z.lift || 0) > best) {
            best = z.lift || 0;
            climber = z;
          }
        }
        if (climber && best >= prop.roofH * 0.3) {
          climber.pileProp = null;
          climber.lift = 0;
          this.plowZombie(climber, ball);
          prop.pile = Math.max(0, prop.pile - 0.07);
        }
      }

      // The readable tell: warnings as the pile climbs
      if (prop.pile >= 0.7 && !prop.warned70) {
        prop.warned70 = true;
        this.audio.playMoan();
        this.renderer.spawnPopup(prop.cx, prop.y1 - 26, 'THE PILE IS CLIMBING!', '#fda4af', true);
      }
      if (prop.pile >= 0.9 && !prop.warned90) {
        prop.warned90 = true;
        this.showCallout('⚠ SWARM AT THE ROOF — BAIL OUT!');
        this.buzz([24, 40, 24]);
      }

      if (prop.pile >= 1) this.swarmOff(ball, prop);
    }
    this._perchPrev = input;

    // Unperched props: the pile slumps back down and its zombies wander off
    for (const prop of this.machine.props) {
      const occupied = this.physics.balls.some((b) => b.perchState && b.perchState.prop === prop);
      if (occupied || prop.pile <= 0) continue;
      prop.pile = Math.max(0, prop.pile - sdt * 0.25);
      if (prop.pile <= 0.3) this.releasePile(prop);
      if (prop.pile <= 0) {
        prop.warned70 = false;
        prop.warned90 = false;
      }
    }
  }

  dismountPerch(ball, dir) {
    const st = ball.perchState;
    if (!st) return;
    const prop = st.prop;
    ball.perchState = null;
    ball.z = 0;
    ball.x = prop.cx + dir * (prop.w / 2 + 4);
    ball.y = prop.cy;
    ball.vx = dir * 340;
    ball.vy = -310;
    ball.propCooldown = 0.9;
    ball.anchorX = ball.x;
    ball.anchorY = ball.y;
    ball.anchorTime = 0;
    this.audio.playTarget(3);
    this.renderer.spawnRing(prop.cx, prop.cy, 44, '#fde047', 2.6);
    this.renderer.spawnPopup(prop.cx, prop.y1 - 24, 'OFF THE ROOF!', '#fde047');
  }

  releasePile(prop) {
    for (const z of this.zombies) {
      if (z.pileProp === prop) {
        z.pileProp = null;
        z.lift = 0;
        if (z.state === 'pile') z.state = 'walk';
      }
    }
  }

  swarmOff(ball, prop) {
    ball.perchState = null;
    ball.z = 0;
    this.releasePile(prop);
    prop.pile = 0.3;
    prop.warned70 = false;
    prop.warned90 = false;
    this.dragBallDown(ball, ball.tier);
    this.showCallout('SWARMED OFF THE ROOF — THE PILE TOOK YOU!');
  }

  plowZombie(z, ball) {
    if (z.pileProp) {
      z.pileProp = null;
      z.lift = 0;
    }
    z.state = 'squash';
    z.squashT = 0;
    this.kills++;
    this.addScore(100);
    this.chain.count++;
    this.chain.timer = 1.15;
    if (this.chain.count > this.chain.best) this.chain.best = this.chain.count;
    this.audio.playThud(this.chain.count);
    this.buzzTiny();
    this.renderer.spawnSparks(z.x, z.y, '#7ee787', 7, 170);
    this.renderer.spawnRing(z.x, z.y, 34, '#a3e635', 2.2);
    if (this.kills % 25 === 0) {
      this.renderer.spawnPopup(z.x, z.y - 30, `${this.kills} DOWN!`, '#fef08a', true);
    }
    // RAMPAGE: 5+ bowled in one pass; bigger chains push the camera in
    if (this.chain.count >= 5 && this.chain.count > this.rampageFiredAt) {
      this.rampageFiredAt = this.chain.count;
      this.slowmoT = Math.max(this.slowmoT, this.chain.count >= 8 ? 0.65 : 0.4);
      this.audio.playRampage(this.chain.count);
      this.renderer.addShake(this.chain.count >= 8 ? 7 : 4.5);
      if (this.chain.count >= 8) this.renderer.fovPunch(5.5);
      this.renderer.spawnPopup(ball.x, ball.y - 44, `RAMPAGE ×${this.chain.count}!`, '#f87171', true);
      this.showCallout(`RAMPAGE ×${this.chain.count} — THE PLOW DOES NOT STOP`);
      this.buzz([18, 40, 18]);
    }
    this.refreshHUD();
  }

  updateHorde(sdt, ball, ballFloor) {
    const hudHorde = document.getElementById('hud-horde');
    if (!ball || ball.inPlunger) {
      this.stallT = 0;
      this.horde.active = false;
      if (hudHorde) hudHorde.style.display = 'none';
      return;
    }
    const top = tierTopY(ballFloor);
    const midY = top + FLOOR_H * 0.52;
    if (ball.y > midY) this.stallT += sdt;
    else this.stallT = Math.max(0, this.stallT - sdt * 2.5);

    if (!this.horde.active && this.stallT > 6) {
      this.horde.active = true;
      this.horde.floor = ballFloor;
      this.horde.y = top + FLOOR_H + 70;
      this.showCallout('⚠ THE HORDE IS RISING — CLIMB!');
      this.audio.playMoan();
    }
    if (this.horde.active) {
      if (this.horde.floor !== ballFloor || ball.y < midY - 60) {
        // escaped upward: the mass sinks back down
        this.horde.y += 95 * sdt;
        if (this.horde.y > top + FLOOR_H + 90 || this.horde.floor !== ballFloor) {
          this.horde.active = false;
          this.stallT = 0;
        }
      } else {
        this.horde.y -= 30 * sdt; // creeps up toward the ball
        if (this.horde.y <= ball.y + 12) {
          this.dragBallDown(ball, ballFloor);
        }
      }
    }
    if (hudHorde) hudHorde.style.display = this.horde.active ? 'block' : 'none';
  }

  dragBallDown(ball, floor) {
    if (ball.perchState) {
      const prop = ball.perchState.prop;
      ball.perchState = null;
      ball.z = 0;
      this.releasePile(prop);
      prop.pile = Math.min(prop.pile, 0.3);
    }
    this.horde.active = false;
    this.stallT = 0;
    this.audio.playDragged();
    this.renderer.addShake(9);
    this.buzz([30, 50, 30]);
    if (floor > 1) {
      const targetFloor = floor - 1;
      ball.rampState = null; ball.wireformState = null; ball.tunnelState = null; ball.saucerState = null;
      ball.x = PLAYFIELD_CX;
      ball.y = tierTopY(targetFloor) + 300;
      ball.vx = 0; ball.vy = -160; ball.z = 0;
      ball.tier = targetFloor;
      this.showCallout(`DRAGGED DOWN TO FLOOR ${targetFloor}!`);
    } else {
      const idx = this.physics.balls.indexOf(ball);
      if (idx >= 0) this.physics.balls.splice(idx, 1);
      this.physics.spawnBallOnPlunger(false);
      this.showCallout('THE HORDE GOT YOU — BACK TO THE LOBBY DOORS!');
    }
    this.refreshHUD();
  }

  updateExtraction(sdt, ball) {
    if (this.extractionT < 0) return;
    this.heli.t = Math.min(1, this.heli.t + sdt / 4);
    if (ball && ball.tier === 10 && !this.extracted) {
      this.extractionT -= sdt;
      if (this.extractionT <= 0) this.completeRun();
    }
  }

  startExtraction() {
    if (this.extractionT >= 0 || this.extracted) return;
    this.extractionT = 6;
    this.heli.active = true;
    this.heli.t = 0;
    this.audio.playHeli();
    this.showCallout('🚁 EXTRACTION INBOUND — HOLD THE ROOF!');
  }

  completeRun() {
    this.extracted = true;
    this.mode = 'extracted';
    this.audio.stopHeli();
    this.audio.playJackpotFanfare();
    this.renderer.spawnConfetti(PLAYFIELD_CX, tierTopY(10) + 400, ['#7ee787', '#fef08a', '#ffffff', '#38bdf8'], 36);
    document.getElementById('overlay-title').textContent = 'EXTRACTION COMPLETE — YOU MADE IT OUT';
    document.getElementById('overlay-desc').textContent =
      `Dawn breaks over the rooftop. The helicopter lifts you out of the building — but the streets below are still full, and night ${this.night + 1} will be worse.`;
    const sum = document.getElementById('overlay-summary');
    sum.style.display = 'block';
    sum.innerHTML = `ZOMBIES PLOWED: <strong>${this.kills} / 1000</strong><br/>BEST RAMPAGE CHAIN: <strong>×${this.chain.best}</strong><br/>FINAL SCORE: <strong>${this.score.toLocaleString()}</strong>`;
    document.getElementById('btn-play').textContent = `NIGHT ${this.night + 1} →`;
    document.getElementById('overlay').classList.add('visible');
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
        this.renderer.spawnSparks(ball.x, ball.y + 8, '#7ee787', 18, 220);
        this.showCallout('INTO THE BUILDING — GO UP!');
      },
      onSkillShot: (ball) => {
        const pts = Math.round(5000 * this.multiplier);
        this.addScore(pts);
        this.advanceCombo(ball.x, ball.y);
        this.audio.playSkillShot();
        this.renderer.addShake(5);
        this.renderer.spawnRing(ball.x, ball.y, 78, '#fef08a', 4);
        this.renderer.spawnPopup(ball.x, ball.y - 16, `SKILL SHOT +${pts}`, '#fef08a', true);
        this.showCallout('STAIRWELL SKILL SHOT!');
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
        this.showCallout(bank.relightKickback ? 'SUPPLIES CLEARED · KICKBACK LIT!' : 'SUPPLY CACHE CLEARED!');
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
        this.renderer.spawnPopup(cb.x2, cb.y2 - 14, `TANK +${pts}`, cb.targetColor, true);
        this.showCallout(`${cb.label} DRAINED!`);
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
            this.showCallout(`ROOF BEACON ${toy.hits % toy.hitsNeeded}/${toy.hitsNeeded}`);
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
        this.renderer.spawnPopup(sp.x, sp.y - 16, 'DOOR SAVE', '#fde047');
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
      onPropMount: (prop, ball) => {
        if (this.mode !== 'playing' || ball.perchState) return;
        ball.perchState = { prop, t: 0, defT: 0.35 };
        this.addScore(150);
        this.audio.playSaucerCapture();
        this.renderer.spawnRing(prop.cx, prop.cy, 52, '#fde047', 3);
        const label = prop.kind === 'fence' ? 'ON THE FENCE!' : prop.kind === 'trailer' ? 'ON THE TRAILER ROOF!' : 'ON THE CAR ROOF!';
        this.renderer.spawnPopup(prop.cx, prop.y1 - 24, label, '#fde047', true);
        this.showCallout(prop.kind === 'fence' ? 'ON THE FENCE — A HOP-UP, NOT A REFUGE!' : 'LAST STAND — HOLD THE ROOF!');
        this.refreshHUD();
      },
      onRampEnter: (ramp, ball, isOpen) => {
        this.audio.playTubeRide(0.65);
        this.advanceCombo(ramp.entry.x, ramp.entry.y);
        this.renderer.spawnRing(ramp.entry.x, ramp.entry.y, 58, ramp.glow, 3);
        this.renderer.spawnPopup(
          ramp.entry.x, ramp.entry.y - 22,
          isOpen ? `${ramp.label} → F${ramp.toTier}` : ramp.label,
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
        this.renderer.spawnPopup(tun.exit.x, tun.exit.y - 22, `SHAFT EJECT +${pts}`, '#fef08a', true);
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
        this.renderer.spawnPopup(PLAYFIELD_CX, bar.y - 24, `BARRICADE ${bar.hp} PLANKS LEFT`, '#fda4af');
        this.refreshHUD();
      },
      onBarrierShatter: (bar, ball, fromAxe) => {
        const bonus = Math.round(3000 * bar.tier * this.multiplier);
        this.addScore(bonus);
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
        this.renderer.spawnPopup(PLAYFIELD_CX, bar.y - 28, `+${bonus} SMASHED!`, '#fef08a', true);
        this.showCallout(fromAxe ? 'AXED THROUGH — DOOR OPEN!' : `${bar.name.toUpperCase()} SMASHED — FLOOR ${bar.tier + 1} OPEN!`);
        this.refreshHUD();
      },
      onAscentFlap: (f, ball) => {
        this.renderer.spawnSparks(ball.x, f.py, '#fde047', 10, 180);
      },
      onUnstick: (ball) => {
        this.renderer.spawnSparks(ball.x, ball.y, '#fef08a', 14, 210);
      },
      onTierChange: (newTier, up) => {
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
          if (newTier === 10) {
            this.startExtraction();
          } else {
            this.showCallout(`FLOOR ${newTier}: ${TIER_THEMES[newTier - 1].name.toUpperCase()}`);
          }
        } else if (!up && this.physics.balls.length === 1) {
          this.showCallout(`DROPPED TO FLOOR ${newTier}`);
        }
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
          this.showCallout('BALL SAVER RELAUNCH!');
          this.physics.spawnBallOnPlunger(false);
          this.refreshHUD();
          return;
        }
        // No deaths in the building: the horde pushes you back to the lobby doors.
        this.multiplier = 1;
        this.combo = 1;
        this.activeTier = 1;
        this.audio.setTier(1);
        this.physics.spawnBallOnPlunger(true);
        this.showCallout('THE HORDE GOT THE BALL — BACK TO THE LOBBY!');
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
    this.renderer.spawnConfetti(PLAYFIELD_CX, topT + 460, ['#7ee787', '#38bdf8', '#fb7185', '#34d399'], 26);
    this.renderer.addShake(8);
    this.renderer.spawnRing(PLAYFIELD_CX, topT + 460, 150, '#fbbf24', 4);
    this.showCallout('SUPPLY CACHE 2-BALL MULTIBALL!');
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
    this.renderer.spawnConfetti(PLAYFIELD_CX, top10 + 325, ['#7ee787', '#38bdf8', '#fb7185', '#34d399'], 30);
    this.renderer.addShake(11);
    this.renderer.spawnRing(PLAYFIELD_CX, top10 + 325, 180, '#fde047', 4.5);
    this.showCallout('ROOFTOP FRENZY 3-BALL MULTIBALL!');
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
          this.startGame(this.mode === 'extracted' ? this.night + 1 : this.night);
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
      if (e.code === 'KeyR') this.startGame(this.night);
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
      this.startGame(this.mode === 'extracted' ? this.night + 1 : this.night);
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.audio.init();
      this.startGame(this.night);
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
        <div class="rail-num">${t === 10 ? 'RF' : t}</div>
        <div class="rail-info">
          <div class="rail-title">${th.name}</div>
          <div class="rail-sub">${th.homage}</div>
        </div>
        ${t < 10 ? `<div class="rail-gate" title="${th.barrierName}"></div>` : `<div class="rail-gate open" title="Extraction"></div>`}
      `;
      rail.appendChild(node);
    }
  }

  disposeRenderer() {
    // Free the old WebGL scene before a restart replaces it (SwiftShader RAM is finite)
    const r = this.renderer;
    if (!r || !r.scene) return;
    try {
      r.scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
        for (const m of mats) {
          for (const k in m) { if (m[k] && m[k].isTexture) m[k].dispose(); }
          m.dispose();
        }
      });
      r.renderer.dispose();
    } catch (_) { /* best effort */ }
  }

  startGame(night = 1) {
    this.audio.stopHeli();
    this.disposeRenderer();
    this.machine = buildMachine();
    this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);

    this.mode = 'playing';
    this.night = night;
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

    // zombie state reset
    this.kills = 0;
    this.zombies = [];
    this.floorSpawned = new Array(11).fill(0);
    this.spawnTimer = 0.4;
    this.clusterTimer = 3.2;
    this.chain = { count: 0, timer: 0, best: 0 };
    this.rampageFiredAt = 0;
    this.horde = { active: false, y: 0, floor: 1 };
    this.stallT = 0;
    this.heli = { active: false, t: 0 };
    this.extractionT = -1;
    this.extracted = false;
    this.moanTimer = 7;
    this._perchPrev = { left: false, right: false };
    this.linkRenderer();

    this.physics.spawnBallOnPlunger(true);
    this.renderer.startSweep();
    this.renderer.updateCamera(0.016, 'playing', 0, 1);

    document.getElementById('overlay').classList.remove('visible');
    document.getElementById('overlay-summary').style.display = 'none';
    this.audio.setTier(1);
    this.showCallout(night > 1 ? `NIGHT ${night} — THEY ARE FASTER NOW` : 'HOLD SPACE OR LAUNCH');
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
    // Runs end by extraction (completeRun), never by drains.
    this.completeRun();
  }

  refreshHUD() {
    const scoreStr = this.score.toLocaleString();
    document.getElementById('ui-score').textContent = scoreStr;
    document.getElementById('hud-score').textContent = scoreStr;
    const killsStr = `${this.kills} / 1000`;
    const uk = document.getElementById('ui-kills');
    if (uk) uk.textContent = killsStr;
    const hk = document.getElementById('hud-kills');
    if (hk) hk.textContent = `🧟 ${killsStr}`;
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
    document.getElementById('hud-tier-badge').textContent = curT === 10 ? 'ROOFTOP' : `FLOOR ${curT}`;
    document.getElementById('hud-tier-name').textContent = th.name;

    const barEl = document.getElementById('hud-barrier-state');
    if (curT === 10) {
      barEl.textContent = this.extractionT >= 0 ? `EXTRACTION IN ${Math.max(0, this.extractionT).toFixed(0)}s — HOLD THE ROOF` : 'ROOFTOP — EXTRACTION ZONE';
      barEl.classList.remove('sealed');
    } else {
      const bar = this.physics.barrierByTier.get(curT);
      if (bar && !bar.broken) {
        barEl.textContent = `${bar.name.toUpperCase()} · ${bar.hp}/${bar.maxHp} PLANKS`;
        barEl.classList.add('sealed');
      } else {
        barEl.textContent = `DOOR OPEN ▲ READY TO CLIMB`;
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
      const sdt = dt * (this.slowmoT > 0 ? 0.3 : 1);
      this.physics.step(sdt);
      this.updateZombies(sdt);
      let rollSpeed = 0;
      for (const b of this.physics.balls) {
        if (!b.rampState && !b.wireformState && !b.tunnelState && !b.saucerState && !b.inPlunger && !b.perchState) {
          rollSpeed = Math.max(rollSpeed, Math.hypot(b.vx, b.vy));
        }
      }
      this.audio.updateRoll(rollSpeed);
    } else if (this.mode === 'attract') {
      this.attractTime += dt;
      this.physics.time += dt;
      for (const g of this.machine.gears) g.angle = (g.angle || 0) + g.omega * dt;
      // attract shamblers keep shambling (no collisions, no spawns)
      for (const z of this.zombies) {
        if (z.state === 'walk') {
          z.y += z.speed * dt * 0.6;
          if (z.y > tierTopY(1) + FLOOR_H - 60) z.y = tierTopY(1) + 150;
        }
      }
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
      kills: this.kills,
      night: this.night,
      chain: { ...this.chain },
      horde: { active: this.horde.active, y: Math.round(this.horde.y), floor: this.horde.floor, stallT: +this.stallT.toFixed(2) },
      zombiesAlive: this.aliveZombies(),
      zombiesTotal: this.zombies.length,
      floorSpawned: this.floorSpawned.slice(1),
      extractionT: this.extractionT,
      extracted: this.extracted,
      ballsLeft: this.ballsLeft,
      activeBalls: this.physics.balls.length,
      multiplier: this.multiplier,
      combo: this.combo,
      activeTier: this.activeTier,
      peakTier: this.peakTier,
      camY: +this.renderer.camY.toFixed(1),
      flippers: this.machine.flippers.length,
      perch: b0 && b0.perchState ? {
        kind: b0.perchState.prop.kind,
        tier: b0.perchState.prop.tier,
        t: +b0.perchState.t.toFixed(2),
        pile: +b0.perchState.prop.pile.toFixed(3),
      } : null,
      props: this.machine.props.map((p) => ({ kind: p.kind, tier: p.tier, pile: +p.pile.toFixed(2) })),
      ball0: b0 ? {
        x: +b0.x.toFixed(1),
        y: +b0.y.toFixed(1),
        z: +b0.z.toFixed(2),
        vx: +b0.vx.toFixed(1),
        vy: +b0.vy.toFixed(1),
        tier: b0.tier,
        inPlunger: b0.inPlunger,
        onRamp: !!b0.rampState,
        onWireform: !!b0.wireformState,
        inTunnel: !!b0.tunnelState,
        perched: !!b0.perchState,
      } : null,
      barriers,
      audioStats: this.audio.stats ? { ...this.audio.stats } : null,
    };
  }
}

const game = new Game();
const debugHandle = {
  start: (night = 1) => game.startGame(night),
  firePlunger: (charge = 0.85) => {
    game.physics.plungerCharging = true;
    game.physics.plungerCharge = charge;
    game.physics.releasePlunger();
  },
  placeBall: (x, y, vx = 0, vy = 0) => {
    let b = game.physics.balls[0];
    if (!b) b = game.physics.spawnBallOnPlunger(false);
    b.inPlunger = false;
    b.rampState = null;
    b.wireformState = null;
    b.tunnelState = null;
    b.saucerState = null;
    b.perchState = null;
    b.propCooldown = 0;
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
  // ---- ZOMBIES debug ----
  spawnCluster: (floor) => { game.spawnCluster(floor); game.linkRenderer(); },
  spawnZombies: (floor, n, cx = 286, cy = null) => {
    const top = tierTopY(floor);
    const y0 = cy === null ? top + 420 : cy;
    for (let i = 0; i < n; i++) {
      game.spawnZombie(floor, cx + (Math.random() * 90 - 45), y0 + (Math.random() * 90 - 45));
    }
    game.linkRenderer();
  },
  forceHorde: () => {
    game.stallT = 99;
  },
  // ---- LAST STAND debug ----
  perch: () => {
    const b = game.physics.balls[0];
    return b && b.perchState
      ? { kind: b.perchState.prop.kind, tier: b.perchState.prop.tier, t: +b.perchState.t.toFixed(2), pile: +b.perchState.prop.pile.toFixed(3) }
      : null;
  },
  // Screenshot staging only: set a prop's pile level directly. (The mount,
  // pile climb, roof defence and swarm are proven organically via stepFrames.)
  stagePile: (tier, kind, v) => {
    const prop = game.machine.props.find((p) => p.tier === tier && p.kind === kind);
    if (!prop) return false;
    prop.pile = v;
    return true;
  },
  // Drives the REAL horde logic in a tight loop: pins the ball low on `floor`
  // (re-pinned each sub-step, as a player hovering low would be) until the
  // horde line rises, touches it, and dragBallDown fires — or time runs out.
  simulateStall: (floor = 2, seconds = 40) => {
    const b = debugHandle.placeBall(PLAYFIELD_CX, tierTopY(floor) + 690, 0, 0);
    const draggedBefore = game.audio.stats.dragged;
    let sawHorde = false;
    for (let t = 0; t < seconds * 10; t++) {
      b.x = PLAYFIELD_CX; b.y = tierTopY(floor) + 690; b.vx = 0; b.vy = 0;
      b.inPlunger = false; b.rampState = null; b.wireformState = null; b.tunnelState = null; b.saucerState = null;
      game.updateZombies(0.1);
      if (game.horde.active) sawHorde = true;
      if (game.audio.stats.dragged > draggedBefore) break;
    }
    return { ...game.getQA(), sawHorde };
  },
  startExtraction: () => { game.startExtraction(); },
  // Screenshot staging only: raise the horde mass to a photogenic distance
  // below the ball. (The rise/creep/drag mechanism is proven via simulateStall.)
  stageHorde: () => {
    const b = game.physics.balls[0];
    if (!b) return false;
    game.horde.active = true;
    game.horde.floor = b.tier;
    game.horde.y = b.y + 170;
    game.linkRenderer();
    return true;
  },
  getZombies: () => game.zombies.filter((z) => !z.gone).map((z) => ({
    x: Math.round(z.x), y: Math.round(z.y), floor: z.floor, state: z.state,
  })),
  stepFrames: (n = 30, dt = 1 / 60) => {
    for (let i = 0; i < n; i++) {
      game.physics.setInputs({ left: game.keys.left, right: game.keys.right });
      if (game.slowmoT > 0) game.slowmoT = Math.max(0, game.slowmoT - dt);
      const sdt = dt * (game.slowmoT > 0 ? 0.3 : 1);
      game.physics.step(sdt);
      if (game.mode === 'playing') game.updateZombies(sdt);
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
window.__ZOMBIES_DEBUG__ = debugHandle;
window.__ABYSSAL_DEBUG__ = debugHandle;
