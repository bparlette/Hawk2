// 480 Hz Sub-Stepped 2.5D Continuous Pinball Physics Engine — Solaris Cathedral
// Handles 5 vertical layers (subterranean -20, deck 12, elevated ramps/wireforms 54..98, 360-deg loop 54..138),
// 40 dynamic flippers, swept capsules, physical drop-target banks, high-speed spinners,
// Newton's cradle captive balls, bash toys, diverters, VUK scoops, kickback, saver posts,
// golden ring runs, coiled spring bumpers, hidden full-plunge secret warp, and anti-stuck watchdog.

import {
  yToTier, tierTopY, TIER_H, PLAYFIELD_CX,
  evalRampBallY, evalWireformElevY, evalVerticalLoopPose,
} from './levels.js';

const GRAVITY = 780;
const MAX_SPEED = 1600;
const SUBSTEPS = 8;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function closestPointOnSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-8) return { x: x1, y: y1, u: 0 };
  const u = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
  return { x: x1 + u * dx, y: y1 + u * dy, u };
}

function evalSplineAtS(spline, s) {
  const pts = spline.points;
  const target = clamp(s, 0, spline.length);
  for (let i = 1; i < pts.length; i++) {
    if (pts[i].s >= target || i === pts.length - 1) {
      const a = pts[i - 1];
      const b = pts[i];
      const span = Math.max(1e-5, b.s - a.s);
      const t = clamp((target - a.s) / span, 0, 1);
      const tx = b.x - a.x;
      const ty = b.y - a.y;
      const tl = Math.max(1e-5, Math.hypot(tx, ty));
      return {
        x: a.x + tx * t,
        y: a.y + ty * t,
        dx: tx / tl,
        dy: ty / tl,
      };
    }
  }
  return { x: pts[0].x, y: pts[0].y, dx: 0, dy: -1 };
}

export class PhysicsWorld {
  constructor(machine, callbacks = {}) {
    this.m = machine;
    this.cb = callbacks;
    this.balls = [];
    this.barrierByTier = new Map();
    this.wireformById = new Map();
    this.diverterById = new Map();
    this.saverByTier = new Map();
    this.ringRunByRampId = new Map();

    for (const b of machine.barriers) this.barrierByTier.set(b.tier, b);
    for (const wf of machine.wireforms) this.wireformById.set(wf.id, wf);
    for (const dv of machine.diverters) this.diverterById.set(dv.id, dv);
    for (const sp of machine.saverPosts) this.saverByTier.set(sp.tier, sp);
    if (machine.ringRuns) {
      for (const rr of machine.ringRuns) this.ringRunByRampId.set(rr.rampId, rr);
    }

    this.leftActive = false;
    this.rightActive = false;
    this.plungerCharge = 0;
    this.plungerCharging = false;
    this.nudgeCooldown = 0;
    this.skillShotTimer = 0;
    this.time = 0;
    this.hitstop = 0;
    this.litTiers = new Set([1]);
    this.summitActive = false;
    this.summitTimer = 0;
    this.summitCompleted = false;
  }

  startSummitClimax() {
    if (this.summitActive || this.summitCompleted) return;
    this.summitActive = true;
    this.summitTimer = 38.0;
    if (this.m.summitSeals) {
      for (const s of this.m.summitSeals) {
        s.sealed = false;
        s.flash = 0;
        s.cooldown = 0;
      }
    }
    this.cb.onSummitStart && this.cb.onSummitStart(this.summitTimer);
  }

  relightKickbacks() {
    for (const kb of this.m.kickbacks) {
      kb.lit = true;
    }
  }

  spawnBallOnPlunger(newTurn = false) {
    if (newTurn) this.relightKickbacks();
    const p = this.m.plunger;
    const b = {
      id: Math.random().toString(36).slice(2, 8),
      x: p.x,
      y: p.restY,
      vx: 0,
      vy: 0,
      z: 0,
      y3d: 12,
      r: this.m.ballR,
      tier: 1,
      peakTier: 1,
      inPlunger: true,
      launchCharge: 0,
      inVerticalLoop: false,
      rampState: null,
      wireformState: null,
      tunnelState: null,
      rampCooldown: 0,
      tunnelCooldown: 0,
      pipeState: null,
      pipeCooldown: 0,
      secretWarpFlight: 0,
      saucerState: null,
      saucerCooldown: 0,
      ascentFlapCooldown: 0,
      anchorX: p.x,
      anchorY: p.restY,
      anchorTime: 0,
      trail: [],
      glowColor: '#fde047',
      isBonus: false,
    };
    this.balls.push(b);
    return b;
  }

  spawnBonusBall(x, y, vx, vy) {
    const b = {
      id: Math.random().toString(36).slice(2, 8),
      x, y, vx, vy,
      z: 0,
      y3d: 12,
      r: this.m.ballR,
      tier: yToTier(y),
      peakTier: 10,
      inPlunger: false,
      launchCharge: 0,
      inVerticalLoop: false,
      rampState: null,
      wireformState: null,
      tunnelState: null,
      rampCooldown: 0.45,
      tunnelCooldown: 0.45,
      pipeState: null,
      pipeCooldown: 0.45,
      secretWarpFlight: 0,
      saucerState: null,
      saucerCooldown: 0.45,
      ascentFlapCooldown: 0,
      anchorX: x,
      anchorY: y,
      anchorTime: 0,
      trail: [],
      glowColor: '#fef08a',
      isBonus: true,
    };
    this.balls.push(b);
    return b;
  }

  setInputs({ left, right }) {
    if (left !== this.leftActive) {
      this.leftActive = left;
      if (left) this.shiftRollovers(-1);
      this.cb.onFlipper && this.cb.onFlipper('left', left);
    }
    if (right !== this.rightActive) {
      this.rightActive = right;
      if (right) this.shiftRollovers(1);
      this.cb.onFlipper && this.cb.onFlipper('right', right);
    }
  }

  shiftRollovers(dir) {
    const groups = new Map();
    for (const r of this.m.rollovers) {
      if (!r.group || r.isSkillShot) continue;
      if (!groups.has(r.group)) groups.set(r.group, []);
      groups.get(r.group).push(r);
    }
    for (const arr of groups.values()) {
      if (arr.length < 2) continue;
      arr.sort((a, b) => a.idx - b.idx);
      const prev = arr.map((r) => r.lit);
      if (prev.every((v) => !v) || prev.every((v) => v)) continue;
      for (let i = 0; i < arr.length; i++) {
        const src = (i - dir + arr.length) % arr.length;
        arr[i].lit = prev[src];
      }
    }
  }

  startPlunger() {
    this.plungerCharging = true;
  }

  releasePlunger() {
    if (!this.plungerCharging) return;
    this.plungerCharging = false;
    const charge = Math.max(0.24, this.plungerCharge);
    this.plungerCharge = 0;

    let launched = false;
    for (const ball of this.balls) {
      if (ball.inPlunger || (ball.x > this.m.plunger.laneXMin && ball.y > this.m.plunger.restY - 40)) {
        ball.vy = -(1040 + charge * 400);
        ball.vx = -6;
        ball.inPlunger = false;
        ball.launchCharge = charge;
        ball.anchorX = ball.x;
        ball.anchorY = ball.y;
        ball.anchorTime = 0;
        launched = true;
        this.cb.onLaunch && this.cb.onLaunch(charge, ball);
      }
    }
    if (launched) {
      this.skillShotTimer = 4.2;
    }
  }

  nudge(dirX = 0) {
    if (this.nudgeCooldown > 0) return false;
    this.nudgeCooldown = 0.75;
    for (const b of this.balls) {
      if (b.rampState || b.wireformState || b.tunnelState || b.saucerState || b.inPlunger) continue;
      b.vx += dirX * 145 + (Math.random() - 0.5) * 65;
      b.vy -= 175;
    }
    this.cb.onNudge && this.cb.onNudge(dirX);
    return true;
  }

  step(frameDt) {
    const dt = Math.min(frameDt, 1 / 30);
    if (this.hitstop > 0) {
      this.hitstop = Math.max(0, this.hitstop - dt);
      return;
    }

    this.time += dt;
    if (this.nudgeCooldown > 0) this.nudgeCooldown = Math.max(0, this.nudgeCooldown - dt);
    if (this.skillShotTimer > 0) this.skillShotTimer = Math.max(0, this.skillShotTimer - dt);

    if (this.plungerCharging) {
      this.plungerCharge = clamp(this.plungerCharge + dt * 1.45, 0, 1);
    }

    // Update fixture animations & timers
    for (const bmp of this.m.bumpers) {
      if (bmp.hit > 0) bmp.hit = Math.max(0, bmp.hit - dt * 5.2);
      if (bmp.hitCooldown > 0) bmp.hitCooldown = Math.max(0, bmp.hitCooldown - dt);
      if (bmp.isSpring && bmp.springCompress > 0.005) {
        bmp.springPhase += dt * 34;
        bmp.springCompress *= Math.exp(-7.0 * dt);
      } else if (bmp.isSpring) {
        bmp.springCompress = 0;
      }
    }
    for (const s of this.m.slingshots) {
      if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 6);
    }
    for (const bar of this.m.barriers) {
      if (bar.flash > 0) bar.flash = Math.max(0, bar.flash - dt * 4.5);
      if (bar.hitCooldown > 0) bar.hitCooldown = Math.max(0, bar.hitCooldown - dt);
    }
    for (const s of this.m.saucers) {
      if (s.cooldown > 0) s.cooldown = Math.max(0, s.cooldown - dt);
      if (s.captureFlash > 0) s.captureFlash = Math.max(0, s.captureFlash - dt * 2.5);
    }
    for (const kb of this.m.kickbacks) {
      if (kb.flash > 0) kb.flash = Math.max(0, kb.flash - dt * 4);
    }
    for (const toy of this.m.bashToys) {
      if (toy.recoil > 0) toy.recoil = Math.max(0, toy.recoil - dt * 4.5);
      if (toy.hitCooldown > 0) toy.hitCooldown = Math.max(0, toy.hitCooldown - dt);
      if (toy.spinBoost > 0) toy.spinBoost = Math.max(0, toy.spinBoost - dt * 5.0);
      if (toy.swingAngle !== undefined) {
        toy.swingAngle *= Math.exp(-3.2 * dt);
      }
    }
    for (const sp of this.m.saverPosts) {
      if (sp.timer > 0) {
        sp.timer = Math.max(0, sp.timer - dt);
        sp.active = sp.timer > 0;
      }
    }
    for (const bank of this.m.dropTargetBanks) {
      for (const t of bank.targets) {
        if (t.flash > 0) t.flash = Math.max(0, t.flash - dt * 4);
      }
      if (bank.resetTimer > 0) {
        bank.resetTimer -= dt;
        if (bank.resetTimer <= 0) {
          bank.resetTimer = 0;
          for (const t of bank.targets) t.down = false;
        }
      }
    }
    for (const cb of this.m.captiveBalls) {
      if (cb.flash > 0) cb.flash = Math.max(0, cb.flash - dt * 4);
    }
    if (this.m.ringRuns) {
      for (const rr of this.m.ringRuns) {
        for (const rg of rr.rings) {
          if (rg.flash > 0) rg.flash = Math.max(0, rg.flash - dt * 3.5);
        }
        const ridingThis = this.balls.some((b) => b.rampState && b.rampState.ramp.id === rr.rampId);
        if (!ridingThis && rr.collectedCount > 0) {
          if (rr.resetCooldown > 0) {
            rr.resetCooldown -= dt;
            if (rr.resetCooldown <= 0) {
              rr.resetCooldown = 0;
              rr.collectedCount = 0;
              rr.completedThisRun = false;
              for (const rg of rr.rings) {
                rg.collected = false;
                rg.flash = 0;
              }
            }
          } else {
            rr.resetCooldown = 1.4;
          }
        }
      }
    }

    if (this.m.organBanks) {
      for (const ob of this.m.organBanks) {
        for (const p of ob.pipes) {
          if (p.flash > 0) p.flash = Math.max(0, p.flash - dt * 3.8);
          if (p.cooldown > 0) p.cooldown = Math.max(0, p.cooldown - dt);
        }
      }
    }
    if (this.m.candleRows) {
      for (const cr of this.m.candleRows) {
        for (const c of cr.candles) {
          if (c.flare > 0) c.flare = Math.max(0, c.flare - dt * 2.2);
          if (c.cooldown > 0) c.cooldown = Math.max(0, c.cooldown - dt);
        }
      }
    }
    if (this.m.summitSeals) {
      for (const sl of this.m.summitSeals) {
        if (sl.flash > 0) sl.flash = Math.max(0, sl.flash - dt * 2.8);
        if (sl.cooldown > 0) sl.cooldown = Math.max(0, sl.cooldown - dt);
      }
    }
    if (this.summitActive && !this.summitCompleted) {
      this.summitTimer = Math.max(0, this.summitTimer - dt);
      if (this.summitTimer <= 0) {
        this.summitActive = false;
        this.cb.onSummitTimeout && this.cb.onSummitTimeout();
      }
    }

    // Spinners integration & half-revolution scoring
    for (const sp of this.m.spinners) {
      if (sp.hitCooldown > 0) sp.hitCooldown = Math.max(0, sp.hitCooldown - dt);
      if (Math.abs(sp.omega) > 0.25) {
        const prevHalf = Math.floor(Math.abs(sp.angle) / Math.PI);
        sp.angle += sp.omega * dt;
        sp.omega *= Math.exp(-2.15 * dt);
        const newHalf = Math.floor(Math.abs(sp.angle) / Math.PI);
        const ticks = Math.max(0, newHalf - prevHalf);
        for (let k = 0; k < ticks; k++) {
          sp.totalRevs++;
          this.cb.onSpinnerTick && this.cb.onSpinnerTick(sp);
          if (sp.crackEvery > 0 && sp.totalRevs % sp.crackEvery === 0) {
            const bar = this.barrierByTier.get(sp.tier);
            if (bar && !bar.broken && this.balls[0]) {
              this.damageBarrier(bar, 1, this.balls[0]);
            }
          }
        }
      } else {
        sp.omega = 0;
      }
    }

    const subDt = dt / SUBSTEPS;
    for (let stepIdx = 0; stepIdx < SUBSTEPS; stepIdx++) {
      this.stepFlippers(subDt);
      for (const g of this.m.gears) {
        g.angle = (g.angle || 0) + g.omega * subDt;
      }
      this.stepCaptiveBalls(subDt);
      for (const ball of this.balls) {
        this.stepBall(ball, subDt);
      }
      if (this.balls.length > 1) {
        this.collideBalls();
      }
    }

    // Trails, tier transitions & drain check once per frame
    const drained = [];
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      b.trail.push({ x: b.x, y: b.y, y3d: b.y3d, z: b.z });
      if (b.trail.length > 22) b.trail.shift();

      const newTier = yToTier(b.y);
      if (b.secretWarpFlight > 0) {
        b.secretWarpFlight = Math.max(0, b.secretWarpFlight - dt);
      }
      if (newTier !== b.tier) {
        const up = newTier > b.tier;
        b.tier = newTier;
        if (newTier > b.peakTier) b.peakTier = newTier;
        this.litTiers.add(newTier);
        if (newTier >= 2) {
          const saver = this.saverByTier.get(newTier);
          if (saver) {
            saver.timer = 9.0;
            saver.active = true;
          }
        }
        if (newTier === 10 && !this.summitActive && !this.summitCompleted) {
          this.startSummitClimax();
        }
        this.cb.onTierChange && this.cb.onTierChange(newTier, up, b);
      }

      if (b.y > this.m.drainY && b.x < this.m.plunger.laneXMin) {
        drained.push(i);
      }
    }

    for (const idx of drained) {
      const [removed] = this.balls.splice(idx, 1);
      this.cb.onBallDrained && this.cb.onBallDrained(removed);
    }
  }

  stepCaptiveBalls(subDt) {
    for (const cb of this.m.captiveBalls) {
      if (cb.s > 24.5) {
        cb.vs -= 480 * subDt;
      }
      cb.vs *= Math.exp(-1.6 * subDt);
      cb.s += cb.vs * subDt;

      const maxS = cb.length - cb.r;
      if (cb.s >= maxS) {
        cb.s = maxS;
        if (cb.vs > 35) {
          cb.vs = -cb.vs * 0.58;
          cb.flash = 1.0;
          const bar = this.barrierByTier.get(cb.tier);
          if (bar && !bar.broken) {
            this.damageBarrier(bar, cb.damageBarrier || 1, this.balls[0] || { x: cb.x2, y: cb.y2 });
          }
          this.cb.onCaptiveTarget && this.cb.onCaptiveTarget(cb);
        } else {
          cb.vs = 0;
        }
      } else if (cb.s < 24) {
        cb.s = 24;
        if (cb.vs < 0) cb.vs = -cb.vs * 0.35;
      }
    }
  }

  stepFlippers(subDt) {
    for (const f of this.m.flippers) {
      const active = f.side === 'left' ? this.leftActive : this.rightActive;
      f.targetAngle = active ? f.activeAngle : f.restAngle;
      const diff = f.targetAngle - f.angle;
      const rate = active ? 31 : 17;
      const maxDelta = rate * subDt;
      if (Math.abs(diff) <= maxDelta) {
        f.omega = diff / subDt;
        f.angle = f.targetAngle;
      } else {
        const step = Math.sign(diff) * maxDelta;
        f.omega = step / subDt;
        f.angle += step;
      }
    }
  }

  enterWireform(ball, wfId) {
    const wf = this.wireformById.get(wfId);
    if (!wf) {
      ball.z = 0;
      ball.y3d = 12;
      ball.inVerticalLoop = false;
      ball.rampCooldown = 0.45;
      return;
    }
    ball.wireformState = {
      wf,
      s: 0,
      speed: wf.isVerticalLoop ? 640 : 780,
      elapsed: 0,
      loopStarted: false,
    };
    ball.z = wf.startsHigh ? 1 : 0;
    ball.inVerticalLoop = false;
    if (wf.isVerticalLoop) {
      const pose = evalVerticalLoopPose(wf, 0);
      ball.y3d = pose.y3d;
      ball.wireformState.loopStarted = true;
      this.cb.onLoopRide && this.cb.onLoopRide(wf, ball);
    } else {
      ball.y3d = evalWireformElevY(wf, 0) + 4;
    }
    ball.vx = 0;
    ball.vy = 0;
    this.cb.onWireformEnter && this.cb.onWireformEnter(wf, ball);
  }

  stepBall(ball, subDt) {
    if (ball.rampCooldown > 0) ball.rampCooldown = Math.max(0, ball.rampCooldown - subDt);
    if (ball.tunnelCooldown > 0) ball.tunnelCooldown = Math.max(0, ball.tunnelCooldown - subDt);
    if (ball.pipeCooldown > 0) ball.pipeCooldown = Math.max(0, ball.pipeCooldown - subDt);
    if (ball.saucerCooldown > 0) ball.saucerCooldown = Math.max(0, ball.saucerCooldown - subDt);
    if (ball.ascentFlapCooldown > 0) ball.ascentFlapCooldown = Math.max(0, ball.ascentFlapCooldown - subDt);

    // 0a. Traveling Inside Green Warp Pipe (Homage #1)
    if (ball.pipeState) {
      const ps = ball.pipeState;
      const pipe = ps.pipe;
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;
      ball.inVerticalLoop = false;

      if (ps.phase === 'drop') {
        ps.timer -= subDt;
        ball.x += (pipe.entry.x - ball.x) * Math.min(1, subDt * 18);
        ball.y += (pipe.entry.y - ball.y) * Math.min(1, subDt * 18);
        ball.y3d = 30 * (ps.timer / 0.22);
        ball.z = clamp(ball.y3d / 32, -0.8, 1);
        if (ps.timer <= 0) {
          ps.phase = 'travel';
          ps.s = 0;
          ball.y3d = -16;
          ball.z = -0.9;
        }
      } else if (ps.phase === 'travel') {
        ps.s += 740 * subDt;
        const pos = evalSplineAtS(pipe.spline, ps.s);
        ball.vx = (pos.x - ball.x) / subDt;
        ball.vy = (pos.y - ball.y) / subDt;
        ball.x = pos.x;
        ball.y = pos.y;
        ball.y3d = -16;
        ball.z = -0.9;
        if (ps.s >= pipe.spline.length) {
          ps.phase = 'eject';
          ps.timer = pipe.holdTime || 0.24;
          ball.x = pipe.exit.x;
          ball.y = pipe.exit.y;
          ball.vx = 0;
          ball.vy = 0;
        }
      } else if (ps.phase === 'eject') {
        ps.timer -= subDt;
        const hold = pipe.holdTime || 0.24;
        ball.x = pipe.exit.x;
        ball.y = pipe.exit.y;
        ball.y3d = -12 + 44 * (1 - ps.timer / hold);
        ball.z = clamp(ball.y3d / 32, -0.5, 1.1);
        if (ps.timer <= 0) {
          ball.pipeState = null;
          ball.y3d = 12;
          ball.z = 0;
          ball.vx = pipe.ejectVx;
          ball.vy = pipe.ejectVy;
          ball.pipeCooldown = 0.75;
          ball.saucerCooldown = 0.45;
          this.cb.onWarpPipeExit && this.cb.onWarpPipeExit(pipe, ball);
        }
      }
      return;
    }

    // 0. Traveling Below Playfield Inside Subterranean Tunnel
    if (ball.tunnelState) {
      const ts = ball.tunnelState;
      const tun = ts.tunnel;
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;
      ball.inVerticalLoop = false;

      if (ts.phase === 'drop') {
        ts.timer -= subDt;
        ball.x += (tun.entry.x - ball.x) * Math.min(1, subDt * 18);
        ball.y += (tun.entry.y - ball.y) * Math.min(1, subDt * 18);
        ball.z = clamp(-(1 - ts.timer / 0.22), -1, 0);
        ball.y3d = 12 + ball.z * 32;
        if (ts.timer <= 0) {
          ts.phase = 'travel';
          ts.s = 0;
          ball.z = -1;
          ball.y3d = -20;
        }
      } else if (ts.phase === 'travel') {
        ts.s += ts.speed * subDt;
        const pos = evalSplineAtS(tun.spline, ts.s);
        ball.vx = (pos.x - ball.x) / subDt;
        ball.vy = (pos.y - ball.y) / subDt;
        ball.x = pos.x;
        ball.y = pos.y;
        ball.z = -1;
        ball.y3d = -20;
        if (ts.s >= tun.spline.length) {
          ts.phase = 'eject';
          ts.timer = tun.holdTime || 0.24;
          ball.x = tun.exit.x;
          ball.y = tun.exit.y;
          ball.vx = 0;
          ball.vy = 0;
        }
      } else if (ts.phase === 'eject') {
        ts.timer -= subDt;
        const hold = tun.holdTime || 0.24;
        ball.x = tun.exit.x;
        ball.y = tun.exit.y;
        ball.z = clamp(-(ts.timer / hold), -1, 0);
        ball.y3d = 12 + ball.z * 32;
        if (ts.timer <= 0) {
          const tunBar = this.barrierByTier.get(tun.tier);
          const openBoost = tunBar && tunBar.broken ? 1.22 : 1.0;
          ball.tunnelState = null;
          ball.z = 0;
          ball.y3d = 12;
          ball.vx = tun.ejectVx;
          ball.vy = tun.ejectVy * openBoost;
          ball.tunnelCooldown = 0.7;
          ball.saucerCooldown = 0.45;
          this.cb.onTunnelExit && this.cb.onTunnelExit(tun, ball);
        }
      }
      return;
    }

    // 1. Inside Elevated Acrylic Ramp or Emerald Warp Tube (+ Golden Ring Run detection)
    if (ball.rampState) {
      const st = ball.rampState;
      st.s += st.speed * subDt;
      const pos = evalSplineAtS(st.spline, st.s);
      ball.vx = (pos.x - ball.x) / subDt;
      ball.vy = (pos.y - ball.y) / subDt;
      ball.x = pos.x;
      ball.y = pos.y;
      const rampU = clamp(st.s / Math.max(1, st.spline.length), 0, 1);
      ball.y3d = evalRampBallY(st.ramp, rampU);
      ball.z = clamp((ball.y3d - 12) / 44, 0.05, 1.8);
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;

      const rr = st.ringRun;
      if (rr) {
        for (const rg of rr.rings) {
          if (!rg.collected && st.s >= rg.s) {
            rg.collected = true;
            rg.flash = 1.0;
            rr.collectedCount++;
            this.cb.onRingCollect && this.cb.onRingCollect(rr, rg, ball);
          }
        }
        if (!rr.completedThisRun && rr.collectedCount === rr.rings.length) {
          rr.completedThisRun = true;
          this.cb.onRingRunComplete && this.cb.onRingRunComplete(rr, ball);
        }
      }

      if (st.s >= st.spline.length) {
        const ramp = st.ramp;
        ball.rampState = null;

        const reqBar = ramp.requiresBarrier ? this.barrierByTier.get(ramp.requiresBarrier) : null;
        if (reqBar && !reqBar.broken && ramp.crackOnSealed > 0) {
          this.damageBarrier(reqBar, ramp.crackOnSealed, ball);
        }
        const canAscend = !reqBar || reqBar.broken;

        let useSuper = false;
        if (st.diverter) {
          useSuper = st.diverter.state === 1 && !!ramp.superWireformId;
          st.diverter.state = 1 - st.diverter.state;
          this.cb.onDiverterToggle && this.cb.onDiverterToggle(st.diverter);
        }

        this.cb.onRampComplete && this.cb.onRampComplete(ramp, ball, canAscend);

        if (canAscend) {
          const targetWfId = (useSuper && ramp.superWireformId) ? ramp.superWireformId : ramp.ascendWireformId;
          if (targetWfId && this.wireformById.has(targetWfId)) {
            this.enterWireform(ball, targetWfId);
          } else {
            ball.z = 0;
            ball.y3d = 12;
            ball.vx = ramp.exitVxOpen;
            ball.vy = ramp.exitVyOpen;
            ball.rampCooldown = 0.45;
          }
        } else {
          ball.z = 0;
          ball.y3d = 12;
          ball.vx = ramp.sealedExitVx ?? (ball.x < PLAYFIELD_CX ? 250 : -250);
          ball.vy = ramp.sealedExitVy ?? -210;
          ball.rampCooldown = 0.45;
        }
      }
      return;
    }

    // 2. Gliding on Upward Elevated Brass Wireform / 360-Deg Vertical Loop / VUK Elevator
    if (ball.wireformState) {
      const ws = ball.wireformState;
      const wf = ws.wf;
      ws.elapsed = (ws.elapsed || 0) + subDt;
      const spd = wf.isVerticalLoop ? Math.max(580, ws.speed) : ws.speed;
      ws.s += spd * subDt;
      const frac = clamp(ws.s / Math.max(1, wf.spline.length), 0, 1);

      if (wf.isVerticalLoop) {
        const pose = evalVerticalLoopPose(wf, frac);
        ball.vx = (pose.x - ball.x) / subDt;
        ball.vy = (pose.y - ball.y) / subDt;
        ball.x = pose.x;
        ball.y = pose.y;
        ball.y3d = pose.y3d;
        ball.z = clamp((ball.y3d - 12) / 44, 0.2, 3.0);
        ball.inVerticalLoop = pose.inLoop;
      } else {
        const pos = evalSplineAtS(wf.spline, ws.s);
        ball.vx = (pos.x - ball.x) / subDt;
        ball.vy = (pos.y - ball.y) / subDt;
        ball.x = pos.x;
        ball.y = pos.y;
        ball.y3d = evalWireformElevY(wf, frac) + 4;
        ball.z = clamp((ball.y3d - 12) / 44, 0, 2.0);
        ball.inVerticalLoop = false;
      }

      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;

      if (ws.s >= wf.spline.length || ws.elapsed > 4.0) {
        const endPt = wf.spline.points[wf.spline.points.length - 1];
        if (wf.isVerticalLoop || Number.isNaN(ball.x) || Number.isNaN(ball.y)) {
          ball.x = endPt.x;
          ball.y = endPt.y;
        }
        ball.wireformState = null;
        ball.z = 0;
        ball.y3d = 12;
        ball.inVerticalLoop = false;
        ball.vx = wf.exitVx;
        ball.vy = wf.exitVy;
        ball.rampCooldown = 0.45;
        ball.saucerCooldown = 0.45;
        if (wf.isVerticalLoop) {
          this.cb.onLoopComplete && this.cb.onLoopComplete(wf, ball);
        }
        this.cb.onWireformExit && this.cb.onWireformExit(wf, ball);
      }
      return;
    }

    // 3. Inside Sunken VUK Scoop or Secret Warp Medallion
    if (ball.saucerState) {
      const sc = ball.saucerState;
      const saucer = sc.saucer;
      sc.timer -= subDt;
      ball.x += (saucer.x - ball.x) * Math.min(1, subDt * 18);
      ball.y += (saucer.y - ball.y) * Math.min(1, subDt * 18);
      ball.vx = 0;
      ball.vy = 0;
      ball.z = 0;
      ball.y3d = sc.isSecretWarp ? 10 : 5;
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;
      if (sc.timer <= 0) {
        ball.saucerState = null;
        ball.saucerCooldown = 0.65;
        if (sc.isSecretWarp) {
          saucer.cooldown = 4.5;
          const targetT = saucer.targetTier || 3;
          for (let t = 1; t < targetT; t++) {
            const bar = this.barrierByTier.get(t);
            if (bar && !bar.broken) {
              bar.hp = 0;
              bar.broken = true;
            }
          }
          for (let lt = 1; lt <= targetT; lt++) this.litTiers.add(lt);
          ball.x = PLAYFIELD_CX;
          ball.y = tierTopY(targetT) + 460;
          ball.y3d = 12;
          ball.vx = 48;
          ball.vy = -460;
          ball.launchCharge = 0;
          ball.secretWarpFlight = 0.85;
          ball.rampCooldown = 0.45;
          ball.tunnelCooldown = 0.45;
          const saver = this.saverByTier.get(targetT);
          if (saver) {
            saver.timer = 9.0;
            saver.active = true;
          }
          this.cb.onSecretWarp && this.cb.onSecretWarp(saucer, ball, targetT);
        } else {
          saucer.cooldown = 0.85;
          this.cb.onSaucerEject && this.cb.onSaucerEject(saucer, ball);
          if (saucer.wireformId) {
            this.enterWireform(ball, saucer.wireformId);
          } else {
            ball.x = saucer.x + Math.sign(saucer.ejectVx) * 6;
            ball.y = saucer.y - 10;
            ball.y3d = 12;
            ball.vx = saucer.ejectVx;
            ball.vy = saucer.ejectVy;
          }
        }
      }
      return;
    }

    // 4. Resting on Plunger Spring
    if (ball.inPlunger) {
      const restTargetY = this.m.plunger.restY + this.plungerCharge * 22;
      ball.x = this.m.plunger.x;
      ball.vx = 0;
      ball.y = restTargetY;
      ball.vy = 0;
      ball.z = 0;
      ball.y3d = 12;
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;
      return;
    }

    ball.y3d = 12;
    ball.inVerticalLoop = false;

    const nearTier = yToTier(ball.y);
    const minT = Math.max(1, nearTier - 1);
    const maxT = Math.min(10, nearTier + 1);

    // 5. Gravity & Celestial Orbital Gravity Wells
    ball.vy += GRAVITY * subDt;
    for (const mw of this.m.magWells) {
      if (mw.tier < minT || mw.tier > maxT) continue;
      const dx = mw.x - ball.x;
      const dy = mw.y - ball.y;
      const d = Math.hypot(dx, dy);
      if (d > 26 && d < mw.r) {
        const pull = mw.strength / (d * d + 650);
        const nx = dx / d;
        const ny = dy / d;
        ball.vx += (nx * pull + -ny * pull * 0.32) * subDt;
        ball.vy += (ny * pull + nx * pull * 0.32) * subDt;
      }
    }

    // 6. Upward Cathedral Draft (Moth 71475e2 wide responsive vortex)
    if (nearTier < 10) {
      const b = this.barrierByTier.get(nearTier);
      const top = (10 - nearTier) * TIER_H;
      if (b && b.broken && Math.abs(ball.x - PLAYFIELD_CX) < 105 && ball.y > top - 200 && ball.y < top + 100 && ball.vy < -55) {
        ball.vx += (PLAYFIELD_CX - ball.x) * 6.5 * subDt;
        ball.vy -= 1850 * subDt;
      }
    }
    if (nearTier >= 2) {
      const prevTier = nearTier - 1;
      const bPrev = this.barrierByTier.get(prevTier);
      const seamY = (10 - prevTier) * TIER_H;
      if (bPrev && bPrev.broken && Math.abs(ball.x - PLAYFIELD_CX) < 105 && ball.y > seamY - 200 && ball.y < seamY + 95 && ball.vy < -55) {
        ball.vx += (PLAYFIELD_CX - ball.x) * 6.5 * subDt;
        ball.vy -= 1850 * subDt;
      }
    }

    ball.vx *= 0.99985;
    ball.vy *= 0.99985;
    const spd = Math.hypot(ball.vx, ball.vy);
    if (spd > MAX_SPEED) {
      const sc = MAX_SPEED / spd;
      ball.vx *= sc;
      ball.vy *= sc;
    }

    ball.x += ball.vx * subDt;
    ball.y += ball.vy * subDt;

    if (ball.x > this.m.plunger.laneXMin + 2 && ball.y >= this.m.plunger.restY - 2 && ball.vy >= -40) {
      ball.y = this.m.plunger.restY;
      ball.vy = 0;
      ball.vx = 0;
      ball.x = this.m.plunger.x;
      ball.inPlunger = true;
      ball.launchCharge = 0;
      return;
    }

    // Clear initial full-strength plunge window once ball drops downward into main Tier 1 playfield
    if (ball.launchCharge > 0 && ball.x < this.m.plunger.laneXMin && ball.vy > 0 && ball.y > tierTopY(1) + 275) {
      ball.launchCharge = 0;
    }

    // 7. Structural Walls
    for (const w of this.m.walls) {
      if (w.tier < minT || w.tier > maxT) continue;
      this.collideSegment(ball, w.x1, w.y1, w.x2, w.y2, 1.5, w.restitution);
    }

    // 8. One-Way Plunger Exit Gate
    for (const g of this.m.oneWayGates) {
      if (g.tier < minT || g.tier > maxT) continue;
      const c = closestPointOnSeg(ball.x, ball.y, g.x1, g.y1, g.x2, g.y2);
      const dist = Math.hypot(ball.x - c.x, ball.y - c.y);
      if (dist < ball.r + 2) {
        const vnPass = ball.vx * g.nx + ball.vy * g.ny;
        if (vnPass < 0) {
          this.collideSegment(ball, g.x1, g.y1, g.x2, g.y2, 2, 0.45);
        }
      }
    }

    // 9. Breakable Crystal Barriers
    for (const bar of this.m.barriers) {
      if (bar.broken || bar.tier < minT || bar.tier > maxT) continue;
      const halfH = bar.h * 0.5;
      const c = closestPointOnSeg(ball.x, ball.y, bar.x1, bar.y, bar.x2, bar.y);
      const dx = ball.x - c.x;
      const dy = ball.y - c.y;
      const dist = Math.hypot(dx, dy);
      const minD = ball.r + halfH;
      if (dist < minD) {
        let nx = dist > 1e-5 ? dx / dist : 0;
        let ny = dist > 1e-5 ? dy / dist : 1;
        const vn = ball.vx * nx + ball.vy * ny;
        if (bar.hitCooldown <= 0 && ball.y > bar.y && vn < -45) {
          const brokenNow = this.damageBarrier(bar, 1, ball);
          if (brokenNow) {
            if (ball.y > bar.y && ball.vy < 0) {
              ball.vy = Math.min(ball.vy, -720);
            }
            continue;
          }
        }
        if (ball.y < bar.y && Math.abs(nx) < 0.25) {
          nx = (ball.x >= (bar.x1 + bar.x2) * 0.5 ? 0.26 : -0.26);
          const l = Math.hypot(nx, ny);
          nx /= l; ny /= l;
        }
        ball.x = c.x + nx * minD;
        ball.y = c.y + ny * minD;
        if (vn < 0) {
          ball.vx -= 1.65 * vn * nx;
          ball.vy -= 1.65 * vn * ny;
        }
      }
    }

    // 10. Rubber Star Posts & Active Center Brass Saver Posts
    for (const p of this.m.posts) {
      if (p.tier < minT || p.tier > maxT) continue;
      this.collideCircle(ball, p.x, p.y, p.r, 0.84, 0);
    }
    for (const sp of this.m.saverPosts) {
      if (!sp.active || sp.tier < minT || sp.tier > maxT) continue;
      if (this.collideCircle(ball, sp.x, sp.y, sp.r, 0.9, 180)) {
        this.cb.onSaverPostHit && this.cb.onSaverPostHit(sp, ball);
      }
    }

    // 11. Slingshots
    for (const s of this.m.slingshots) {
      if (s.tier < minT || s.tier > maxT) continue;
      if (this.collideSegment(ball, s.ax, s.ay, s.cx, s.cy, 2.5, 0.85, s.kick)) {
        s.flash = 1.0;
        ball.launchCharge = 0;
        this.cb.onSling && this.cb.onSling(s, ball);
      }
      this.collideSegment(ball, s.ax, s.ay, s.bx, s.by, 2.5, 0.55);
      this.collideSegment(ball, s.bx, s.by, s.cx, s.cy, 2.5, 0.55);
    }

    // 12. Dynamic Flippers + Upward Trapdoor
    for (const f of this.m.flippers) {
      if (f.tier < minT || f.tier > maxT) continue;
      if (
        f.role === 'bottom' &&
        f.tier >= 2 &&
        ball.vy < -80 &&
        ball.y >= f.py - 18 &&
        ball.y <= f.py + 60 &&
        Math.abs(ball.x - PLAYFIELD_CX) < 76
      ) {
        if (ball.ascentFlapCooldown <= 0) {
          ball.ascentFlapCooldown = 0.35;
          this.cb.onAscentFlap && this.cb.onAscentFlap(f, ball);
        }
        continue;
      }
      this.collideFlipper(ball, f);
    }

    // 13. Pop Bumpers & Spring Bumpers
    for (const bmp of this.m.bumpers) {
      if (bmp.tier < minT || bmp.tier > maxT) continue;
      const dx = ball.x - bmp.x;
      const dy = ball.y - bmp.y;
      const dist = Math.hypot(dx, dy);
      const minD = ball.r + bmp.r;
      if (dist < minD) {
        const nx = dist > 1e-5 ? dx / dist : 0;
        const ny = dist > 1e-5 ? dy / dist : -1;
        ball.x = bmp.x + nx * (minD + 1.5);
        ball.y = bmp.y + ny * (minD + 1.5);
        ball.launchCharge = 0;
        const fireHit = !(bmp.hitCooldown > 0);
        if (bmp.isSpring) {
          if (ny > 0.25) {
            // Underside impact: kick cleanly out & sideways so ball never tunnels back into spring body
            const side = Math.abs(nx) > 0.15 ? Math.sign(nx) : (ball.x >= bmp.x ? 1 : -1);
            ball.vx = side * bmp.kick * 0.92;
            ball.vy = ny * bmp.kick * 0.85;
          } else {
            ball.vx = nx * bmp.kick + (Math.random() - 0.5) * 45;
            ball.vy = Math.min(ny * bmp.kick + (bmp.upBoost || -260), -720);
          }
          if (fireHit) {
            bmp.hitCooldown = 0.09;
            bmp.hit = 1.0;
            bmp.springCompress = 1.0;
            bmp.springPhase = 0;
            this.cb.onSpringBumper && this.cb.onSpringBumper(bmp, ball);
          }
        } else {
          ball.vx = nx * bmp.kick + (Math.random() - 0.5) * 40;
          ball.vy = ny * bmp.kick - 55;
          if (fireHit) {
            bmp.hitCooldown = 0.08;
            bmp.hit = 1.0;
            this.cb.onBumperHit && this.cb.onBumperHit(bmp, ball);
          }
        }
      }
    }

    // 14. Centerpiece 3D Bash Toys (including Rotating Floating Stained-Glass Cube)
    for (const toy of this.m.bashToys) {
      if (toy.tier < minT || toy.tier > maxT) continue;
      if (this.collideCircle(ball, toy.x, toy.y, toy.r, 0.85, 290)) {
        if (toy.hitCooldown > 0) continue;
        toy.hitCooldown = 0.12;
        toy.recoil = 1.0;
        if (toy.swingAngle !== undefined) {
          toy.swingAngle = (ball.vx >= 0 ? 1 : -1) * 0.42;
        }
        if (toy.kind === 'glassCube' || toy.kind === 'questionCube') {
          toy.spinBoost = 7.5;
        }
        toy.hits++;
        if (toy.damageBarrier) {
          const bar = this.barrierByTier.get(toy.tier);
          const every = (toy.kind === 'glassCube' || toy.kind === 'questionCube')
            ? 1
            : Math.max(1, Math.floor(toy.hitsNeeded / 2));
          if (bar && !bar.broken && (toy.hits % every) === 0) {
            this.damageBarrier(bar, 1, ball);
          }
        }
        if ((toy.kind === 'glassCube' || toy.kind === 'questionCube') && this.cb.onCubeHit) {
          this.cb.onCubeHit(toy, ball);
        } else {
          this.cb.onBashToy && this.cb.onBashToy(toy, ball);
        }
      }
    }

    // 15. Physical Drop-Target Banks
    for (const bank of this.m.dropTargetBanks) {
      if (bank.tier < minT || bank.tier > maxT) continue;
      for (const t of bank.targets) {
        if (t.down) continue;
        if (this.collideSegment(ball, t.x1, t.y1, t.x2, t.y2, 3, 0.72, 160)) {
          t.down = true;
          t.flash = 1.0;
          this.cb.onDropTarget && this.cb.onDropTarget(t, bank, ball);
          if (bank.targets.every((x) => x.down)) {
            bank.resetTimer = 1.65;
            bank.completedCount++;
            if (bank.relightKickback) this.relightKickbacks();
            if (bank.damageBarrier) {
              const bar = this.barrierByTier.get(bank.tier);
              if (bar && !bar.broken) this.damageBarrier(bar, bank.damageBarrier, ball);
            }
            this.cb.onDropBankComplete && this.cb.onDropBankComplete(bank, ball);
          }
        }
      }
    }

    // 16. Rotating Clockwork Gears
    for (const g of this.m.gears) {
      if (g.tier < minT || g.tier > maxT) continue;
      const dx = ball.x - g.x;
      const dy = ball.y - g.y;
      const dist = Math.hypot(dx, dy);
      const minD = ball.r + g.r;
      if (dist < minD) {
        const nx = dist > 1e-5 ? dx / dist : 0;
        const ny = dist > 1e-5 ? dy / dist : -1;
        ball.x = g.x + nx * minD;
        ball.y = g.y + ny * minD;
        const tx = -ny;
        const ty = nx;
        const surfSpeed = g.omega * g.r * 1.45;
        const vn = ball.vx * nx + ball.vy * ny;
        if (vn < 0) {
          ball.vx -= 1.65 * vn * nx;
          ball.vy -= 1.65 * vn * ny;
        }
        ball.vx += nx * 160 + tx * surfSpeed;
        ball.vy += ny * 160 + ty * surfSpeed;
        this.cb.onGearHit && this.cb.onGearHit(g, ball);
      }
    }

    // 17. Captive Ball Housing & Newton's Cradle Collision
    for (const cb of this.m.captiveBalls) {
      if (cb.tier < minT || cb.tier > maxT) continue;
      this.collideSegment(ball, cb.x1 - 15, cb.y1, cb.x2 - 15, cb.y2, 2, 0.55);
      this.collideSegment(ball, cb.x1 + 15, cb.y1, cb.x2 + 15, cb.y2, 2, 0.55);
      this.collideSegment(ball, cb.x2 - 15, cb.y2, cb.x2 + 15, cb.y2, 2, 0.55);

      const capX = cb.x1 + cb.ax * cb.s;
      const capY = cb.y1 + cb.ay * cb.s;
      const dx = capX - ball.x;
      const dy = capY - ball.y;
      const dist = Math.hypot(dx, dy);
      const minD = ball.r + cb.r;
      if (dist < minD && dist > 1e-5) {
        const nx = dx / dist;
        const ny = dy / dist;
        ball.x = capX - nx * minD;
        ball.y = capY - ny * minD;
        const capVx = cb.ax * cb.vs;
        const capVy = cb.ay * cb.vs;
        const rvx = ball.vx - capVx;
        const rvy = ball.vy - capVy;
        const relAlongNormal = rvx * nx + rvy * ny;
        if (relAlongNormal > 0) {
          const transfer = relAlongNormal * 1.15;
          const axisProj = transfer * (nx * cb.ax + ny * cb.ay);
          cb.vs += Math.max(axisProj, 540);
          ball.vx -= transfer * nx * 0.85;
          ball.vy -= transfer * ny * 0.85;
          this.cb.onCaptiveImpact && this.cb.onCaptiveImpact(cb, ball);
        }
      }
    }

    // 18. Standup Targets & Lever
    for (const tgt of this.m.targets) {
      if (tgt.tier < minT || tgt.tier > maxT) continue;
      if (tgt.cooldown > 0) {
        tgt.cooldown = Math.max(0, tgt.cooldown - subDt);
        continue;
      }
      if (this.collideCircle(ball, tgt.x, tgt.y, tgt.r, 0.82, 120)) {
        tgt.lit = !tgt.lit;
        tgt.cooldown = 0.25;
        if (tgt.damageBarrier) {
          const bar = this.barrierByTier.get(tgt.tier);
          if (bar && !bar.broken) {
            this.damageBarrier(bar, tgt.damageBarrier, ball, tgt.isAxe);
          }
        }
        this.cb.onTargetHit && this.cb.onTargetHit(tgt, ball);
      }
    }

    // 18b. Playable Organ Pipe Banks (Signature T2 & T7)
    if (this.m.organBanks) {
      for (const ob of this.m.organBanks) {
        if (ob.tier < minT || ob.tier > maxT) continue;
        for (const pipe of ob.pipes) {
          if (pipe.cooldown > 0) continue;
          if (this.collideCircle(ball, pipe.x, pipe.y, pipe.r, 0.88, 220)) {
            pipe.flash = 1.0;
            pipe.cooldown = 0.18;
            this.cb.onOrganPipeHit && this.cb.onOrganPipeHit(pipe, ball);
          }
        }
      }
    }

    // 18c. Flaring Candle Rows (Signature T5 & T8)
    if (this.m.candleRows) {
      for (const cr of this.m.candleRows) {
        if (cr.tier < minT || cr.tier > maxT) continue;
        for (const c of cr.candles) {
          if (c.cooldown > 0) continue;
          if (Math.hypot(ball.x - c.x, ball.y - c.y) < c.r + ball.r + 10) {
            c.flare = 1.0;
            c.cooldown = 0.5;
            this.cb.onCandleFlare && this.cb.onCandleFlare(c, ball);
          }
        }
      }
    }

    // 18d. Tier 10 Summit Climax Seals (all 3 seals unlock Crown Multiball!)
    if (this.m.summitSeals && this.summitActive && !this.summitCompleted && nearTier === 10) {
      for (const sl of this.m.summitSeals) {
        if (sl.sealed || sl.cooldown > 0) continue;
        if (this.collideCircle(ball, sl.x, sl.y, sl.r, 0.9, 260)) {
          sl.sealed = true;
          sl.flash = 1.0;
          sl.cooldown = 0.35;
          this.summitTimer = Math.min(45, this.summitTimer + 6.0);
          this.cb.onSummitSealHit && this.cb.onSummitSealHit(sl, ball);
          if (this.m.summitSeals.every((s) => s.sealed)) {
            this.summitCompleted = true;
            this.summitActive = false;
            this.cb.onSummitComplete && this.cb.onSummitComplete(ball);
          }
        }
      }
    }

    // 19. High-Speed Orbit Spinners & Rose-Window Spinner (T6)
    for (const sp of this.m.spinners) {
      if (sp.tier < minT || sp.tier > maxT || sp.hitCooldown > 0) continue;
      const c = closestPointOnSeg(ball.x, ball.y, sp.x1, sp.y1, sp.x2, sp.y2);
      if (Math.hypot(ball.x - c.x, ball.y - c.y) < ball.r + 3) {
        const spMag = Math.hypot(ball.vx, ball.vy);
        if (spMag > 90) {
          sp.omega += clamp(spMag * 0.095, 14, 72) * (ball.vy <= 0 ? 1 : -1);
          sp.hitCooldown = 0.14;
          if (sp.isRoseSpinner && this.cb.onRoseSpinner) {
            this.cb.onRoseSpinner(sp, ball);
          }
          if (ball.vy < -60) {
            ball.vy = Math.min(ball.vy, -680);
          }
        }
      }
    }

    // 20. Rollovers + Skill Shot
    for (const r of this.m.rollovers) {
      if (r.tier < minT || r.tier > maxT) continue;
      if (r.cooldown > 0) {
        r.cooldown = Math.max(0, r.cooldown - subDt);
        continue;
      }
      if (Math.hypot(ball.x - r.x, ball.y - r.y) < r.r + ball.r * 0.45) {
        r.lit = true;
        r.cooldown = 0.55;
        if (r.isSkillShot && this.skillShotTimer > 0) {
          this.skillShotTimer = 0;
          this.cb.onSkillShot && this.cb.onSkillShot(ball);
        }
        this.cb.onRollover && this.cb.onRollover(r, ball);
      }
    }

    // 21. Tier 1 Left Outlane Kickback Solenoid
    for (const kb of this.m.kickbacks) {
      if (!kb.lit || kb.tier < minT || kb.tier > maxT) continue;
      if (Math.hypot(ball.x - kb.x, ball.y - kb.y) < kb.r + 4) {
        kb.lit = false;
        kb.flash = 1.0;
        ball.x = kb.x;
        ball.y = kb.y - 6;
        ball.vx = kb.fireVx;
        ball.vy = kb.fireVy;
        ball.anchorX = ball.x;
        ball.anchorY = ball.y;
        ball.anchorTime = 0;
        this.cb.onKickback && this.cb.onKickback(kb, ball);
      }
    }

    // 22a. Mario Green Warp Pipes (Homage #1)
    if (this.m.warpPipes) {
      for (const pipe of this.m.warpPipes) {
        if (pipe.tier < minT || pipe.tier > maxT || ball.pipeCooldown > 0 || ball.z > 0.22) continue;
        if (Math.hypot(ball.x - pipe.entry.x, ball.y - pipe.entry.y) < pipe.entry.r + 5) {
          ball.pipeState = { pipe, phase: 'drop', timer: 0.22, s: 0 };
          ball.vx = 0;
          ball.vy = 0;
          this.cb.onWarpPipeEnter && this.cb.onWarpPipeEnter(pipe, ball);
          return;
        }
      }
    }

    // 22. Subterranean Tunnels, Secret Warp & Sunken VUK Kickout Scoops
    for (const tun of this.m.tunnels) {
      if (tun.tier < minT || tun.tier > maxT || ball.tunnelCooldown > 0 || ball.z > 0.15) continue;
      if (Math.hypot(ball.x - tun.entry.x, ball.y - tun.entry.y) < tun.entry.r + 3) {
        ball.tunnelState = { tunnel: tun, phase: 'drop', timer: 0.22, s: 0, speed: 680 };
        ball.vx = 0;
        ball.vy = 0;
        this.cb.onTunnelEnter && this.cb.onTunnelEnter(tun, ball);
        return;
      }
    }

    for (const s of this.m.saucers) {
      if (s.tier < minT || s.tier > maxT || s.cooldown > 0 || ball.saucerCooldown > 0) continue;
      if (s.isSecretWarp) {
        const eligible = this.skillShotTimer > 0 && ball.launchCharge >= 0.94;
        if (!eligible) continue;
        if (Math.hypot(ball.x - s.x, ball.y - s.y) < s.r + 7) {
          this.skillShotTimer = 0;
          s.captureFlash = 1.0;
          ball.saucerState = { saucer: s, timer: s.holdTime, isSecretWarp: true };
          ball.vx = 0;
          ball.vy = 0;
          this.cb.onSecretWarpStart && this.cb.onSecretWarpStart(s, ball);
          return;
        }
        continue;
      }
      if (Math.hypot(ball.x - s.x, ball.y - s.y) < s.r + 3) {
        ball.saucerState = { saucer: s, timer: s.holdTime, isSecretWarp: false };
        ball.vx = 0;
        ball.vy = 0;
        this.cb.onSaucerCapture && this.cb.onSaucerCapture(s, ball);
        return;
      }
    }

    // 23. Pneumatic Upward Acrylic Ramps, Emerald Warp Tubes & Ring Runs
    for (const ramp of this.m.ramps) {
      if (ramp.tier < minT || ramp.tier > maxT || ball.rampCooldown > 0) continue;
      const d = Math.hypot(ball.x - ramp.entry.x, ball.y - ramp.entry.y);
      if (d < ramp.entry.r + 18) {
        const forward = ball.vx * ramp.dirX + ball.vy * ramp.dirY;
        if (forward < 85) continue;

        const reqBar = ramp.requiresBarrier ? this.barrierByTier.get(ramp.requiresBarrier) : null;
        const div = ramp.diverterId ? this.diverterById.get(ramp.diverterId) : null;
        const willOpen = !reqBar || reqBar.broken || reqBar.hp <= (ramp.crackOnSealed || 0);

        if (ramp.tier === 1 && this.skillShotTimer > 0) {
          this.skillShotTimer = 0;
          this.cb.onSkillShot && this.cb.onSkillShot(ball);
        }

        const rr = this.ringRunByRampId.get(ramp.id) || null;
        if (rr) {
          rr.resetCooldown = 0;
          rr.collectedCount = 0;
          rr.completedThisRun = false;
          for (const rg of rr.rings) {
            rg.collected = false;
            rg.flash = 0;
          }
        }

        ball.rampState = {
          ramp,
          spline: ramp.spline,
          s: 0,
          speed: Math.max(willOpen ? 1060 : 940, forward * 1.05),
          diverter: div,
          ringRun: rr,
        };
        ball.vx = 0;
        ball.vy = 0;
        if (ramp.isNaveAisle) {
          this.cb.onNaveAisleRide && this.cb.onNaveAisleRide(ramp, ball, willOpen);
        } else if (ramp.isWarpTube) {
          this.cb.onWarpTube && this.cb.onWarpTube(ramp, ball);
        }
        this.cb.onRampEnter && this.cb.onRampEnter(ramp, ball, willOpen);
        return;
      }
    }

    // 24. Displacement-Window Anti-Stuck Watchdog
    if (Math.hypot(ball.x - ball.anchorX, ball.y - ball.anchorY) > 20) {
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;
    } else {
      ball.anchorTime += subDt;
      if (ball.anchorTime > 1.35 && Math.abs(ball.y - this.m.plunger.restY) > 35) {
        ball.anchorTime = 0;
        ball.vx = (ball.x < PLAYFIELD_CX ? 1 : -1) * 210;
        ball.vy = -420;
        this.cb.onUnstick && this.cb.onUnstick(ball);
      }
    }

    // Outer Safety Bounds
    if (ball.x < 28 + ball.r) {
      ball.x = 28 + ball.r;
      if (ball.vx < 0) ball.vx = -ball.vx * 0.6;
    } else if (ball.x > 578 - ball.r) {
      ball.x = 578 - ball.r;
      if (ball.vx > 0) ball.vx = -ball.vx * 0.6;
    }
    if (ball.y < 20 + ball.r) {
      ball.y = 20 + ball.r;
      if (ball.vy < 0) ball.vy = -ball.vy * 0.6;
    }
  }

  damageBarrier(bar, amount, ball, fromAxe = false) {
    bar.hp = Math.max(0, bar.hp - amount);
    bar.flash = 1.0;
    bar.hitCooldown = 0.24;
    if (bar.hp <= 0 && !bar.broken) {
      bar.broken = true;
      this.hitstop = 0.032;
      this.cb.onBarrierShatter && this.cb.onBarrierShatter(bar, ball, fromAxe);
      return true;
    }
    this.hitstop = Math.max(this.hitstop, 0.02);
    this.cb.onBarrierCrack && this.cb.onBarrierCrack(bar, ball);
    return false;
  }

  collideCircle(ball, cx, cy, cr, restitution, extraKick = 0) {
    const dx = ball.x - cx;
    const dy = ball.y - cy;
    const dist = Math.hypot(dx, dy);
    const minD = ball.r + cr;
    if (dist < minD) {
      const nx = dist > 1e-5 ? dx / dist : 0;
      const ny = dist > 1e-5 ? dy / dist : -1;
      ball.x = cx + nx * minD;
      ball.y = cy + ny * minD;
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        ball.vx -= (1 + restitution) * vn * nx;
        ball.vy -= (1 + restitution) * vn * ny;
        if (extraKick > 0) {
          ball.vx += nx * extraKick;
          ball.vy += ny * extraKick;
        }
        return true;
      }
    }
    return false;
  }

  collideSegment(ball, x1, y1, x2, y2, thickness, restitution, extraKick = 0) {
    const c = closestPointOnSeg(ball.x, ball.y, x1, y1, x2, y2);
    const dx = ball.x - c.x;
    const dy = ball.y - c.y;
    const dist = Math.hypot(dx, dy);
    const minD = ball.r + thickness;
    if (dist < minD) {
      const nx = dist > 1e-5 ? dx / dist : 0;
      const ny = dist > 1e-5 ? dy / dist : -1;
      ball.x = c.x + nx * minD;
      ball.y = c.y + ny * minD;
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        ball.vx -= (1 + restitution) * vn * nx;
        ball.vy -= (1 + restitution) * vn * ny;
        if (extraKick > 0) {
          ball.vx += nx * extraKick;
          ball.vy += ny * extraKick;
        }
        return true;
      }
    }
    return false;
  }

  collideFlipper(ball, f) {
    const tx = f.px + Math.cos(f.angle) * f.len;
    const ty = f.py + Math.sin(f.angle) * f.len;
    const c = closestPointOnSeg(ball.x, ball.y, f.px, f.py, tx, ty);
    const fr = f.rBase + (f.rTip - f.rBase) * c.u;
    const dx = ball.x - c.x;
    const dy = ball.y - c.y;
    const dist = Math.hypot(dx, dy);
    const minD = ball.r + fr;
    if (dist < minD) {
      const nx = dist > 1e-5 ? dx / dist : 0;
      const ny = dist > 1e-5 ? dy / dist : -1;
      ball.x = c.x + nx * minD;
      ball.y = c.y + ny * minD;

      const rad = c.u * f.len;
      const sx = -Math.sin(f.angle) * f.omega * rad;
      const sy = Math.cos(f.angle) * f.omega * rad;

      const rvx = ball.vx - sx;
      const rvy = ball.vy - sy;
      const rvn = rvx * nx + rvy * ny;
      if (rvn < 0) {
        const swinging = Math.abs(f.omega) > 1.5;
        const rest = swinging ? 0.68 : 0.38;
        ball.vx -= (1 + rest) * rvn * nx;
        ball.vy -= (1 + rest) * rvn * ny;
        if (swinging) {
          const upSign = (f.side === 'left' && f.omega < 0) || (f.side === 'right' && f.omega > 0);
          if (upSign) {
            const kickBoost = 255 + c.u * 375;
            ball.vx += nx * kickBoost * 0.55;
            ball.vy += ny * kickBoost;
          }
        }
      }
    }
  }

  collideBalls() {
    for (let i = 0; i < this.balls.length; i++) {
      const a = this.balls[i];
      if (Math.abs(a.z) > 0.25 || a.saucerState || a.inPlunger) continue;
      for (let j = i + 1; j < this.balls.length; j++) {
        const b = this.balls[j];
        if (Math.abs(b.z) > 0.25 || b.saucerState || b.inPlunger) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minD = a.r + b.r;
        if (dist < minD && dist > 1e-5) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minD - dist) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const vn = rvx * nx + rvy * ny;
          if (vn < 0) {
            const imp = -0.92 * vn;
            a.vx -= imp * nx;
            a.vy -= imp * ny;
            b.vx += imp * nx;
            b.vy += imp * ny;
          }
        }
      }
    }
  }
}
