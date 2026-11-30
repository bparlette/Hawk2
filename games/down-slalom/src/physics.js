// DUSK SLALOM — Inverted Downhill Gravity Physics (Braking Flippers, Carve Slalom Poles, Speed-Checked Drop Gates & Hot Crash Reset)

import { WORLD_W, TIER_H, TOTAL_H, PLAYFIELD_CX, BALL_R, tierTopY, yToTier, evalSplineAtS, evalRampElevY } from './levels.js';

const GRAVITY = 365; // Positive downward! Gravity is the engine.
const SUBSTEPS = 4;
function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

function closestPointOnSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
  if (len2 < 1e-8) return { x: ax, y: ay, t: 0 };
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1);
  return { x: ax + dx * t, y: ay + dy * t, t };
}

export class PhysicsWorld {
  constructor(machine, callbacks = {}) {
    this.m = machine; this.cb = callbacks; this.time = 0; this.descentTime = 0; this.crashPenaltySec = 0;
    this.leftDown = false; this.rightDown = false; this.plungerCharging = false; this.plungerCharge = 0;
    this.dropGateByTier = new Map(); for (const g of machine.dropGates) this.dropGateByTier.set(g.tier, g);
    this.litTiers = new Set([1]);
    this.summitActive = false; this.summitCompleted = false;
    this.crashes = 0; this.cleanDrops = 0; this.gatesCarved = 0; this.streak = 0;
    this.balls = []; this.nudgeCooldown = 0;
  }

  setInputs({ left = false, right = false } = {}) {
    if (left !== this.leftDown) this.cb.onFlipper && this.cb.onFlipper('L', left);
    if (right !== this.rightDown) this.cb.onFlipper && this.cb.onFlipper('R', right);
    this.leftDown = left; this.rightDown = right;
  }
  startPlunger() { this.plungerCharging = true; }
  releasePlunger() {
    if (!this.plungerCharging) return;
    const ch = Math.max(0.45, Math.min(1.0, this.plungerCharge || 0.85));
    this.plungerCharging = false;
    for (const b of this.balls) {
      if (b.inPlunger) {
        b.inPlunger = false; b.launchCharge = ch; b.vx = 0; b.vy = 220 + ch * 240; b.y3d = 12;
        this.cb.onLaunch && this.cb.onLaunch(ch, b);
      }
    }
    this.plungerCharge = 0;
  }
  nudge(dirX = 0) {
    if (this.nudgeCooldown > 0) return;
    this.nudgeCooldown = 0.55;
    for (const b of this.balls) { if (!b.inPlunger && !b.rampState) { b.vx += dirX * 140; b.vy = Math.max(120, b.vy * 0.78); } }
    this.cb.onNudge && this.cb.onNudge(dirX);
  }

  spawnBallOnPlunger(inPlunger = true) {
    const startY = tierTopY(1) + 72;
    const b = {
      id: Math.random().toString(36).slice(2, 7),
      x: PLAYFIELD_CX, y: startY,
      vx: 0, vy: inPlunger ? 0 : 240, z: 0, y3d: 12, tier: 1, inPlunger,
      rampState: null, dropState: null, rampCooldown: 0, dropCooldown: 0,
      anchorX: PLAYFIELD_CX, anchorY: startY, anchorTime: 0, trail: [],
    };
    this.balls.push(b); return b;
  }

  advanceToSector(targetTier, ball) {
    const t = clamp(targetTier, 2, 10);
    for (let k = 1; k < t; k++) { const g = this.dropGateByTier.get(k); if (g) g.passed = true; this.litTiers.add(k); }
    this.litTiers.add(t);
    if (ball) {
      ball.inPlunger = false; ball.rampState = ball.dropState = null; ball.z = 0; ball.y3d = 12;
      ball.x = PLAYFIELD_CX; ball.y = tierTopY(t) + 72; ball.vx = 0; ball.vy = 260;
      ball.dropCooldown = 0.5; ball.rampCooldown = 0.5;
      const prev = ball.tier; ball.tier = t;
      if (t !== prev) this.cb.onTierChange && this.cb.onTierChange(t, true);
    }
  }

  step(dt) {
    const cDt = Math.min(dt, 0.033);
    this.time += cDt;
    if (this.balls.some((b) => !b.inPlunger) && !this.summitCompleted) this.descentTime += cDt;
    if (this.nudgeCooldown > 0) this.nudgeCooldown = Math.max(0, this.nudgeCooldown - cDt);
    if (this.plungerCharging) this.plungerCharge = Math.min(1, this.plungerCharge + cDt * 1.15);

    for (const b of this.m.bumpers) if (b.hit > 0) b.hit = Math.max(0, b.hit - cDt * 5);
    for (const g of this.m.slalomGates) if (g.flash > 0) g.flash = Math.max(0, g.flash - cDt * 4);
    for (const dg of this.m.dropGates) if (dg.flash > 0) dg.flash = Math.max(0, dg.flash - cDt * 4);

    const subDt = cDt / SUBSTEPS;
    for (let step = 0; step < SUBSTEPS; step++) {
      for (const fl of this.m.flippers) {
        fl.prevAngle = fl.angle;
        const down = fl.side === 'L' ? this.leftDown : this.rightDown;
        const tgt = down ? fl.activeAngle : fl.restAngle, diff = tgt - fl.angle, maxStep = (down ? 24 : 15) * subDt;
        fl.angle = Math.abs(diff) <= maxStep ? tgt : fl.angle + Math.sign(diff) * maxStep;
        fl.omega = (fl.angle - fl.prevAngle) / subDt;
      }
      for (let bi = this.balls.length - 1; bi >= 0; bi--) {
        const ball = this.balls[bi];
        this._stepBall(ball, subDt);
        if (ball.y > TOTAL_H + 56) {
          this.balls.splice(bi, 1);
          this.cb.onBallDrained && this.cb.onBallDrained(ball);
        }
      }
    }
    for (const b of this.balls) { b.trail.unshift({ x: b.x, y: b.y, z: b.y3d }); if (b.trail.length > 12) b.trail.pop(); }
  }

  _stepBall(ball, subDt) {
    if (ball.rampCooldown > 0) ball.rampCooldown -= subDt;
    if (ball.dropCooldown > 0) ball.dropCooldown -= subDt;
    if (ball.dropState) {
      ball.dropState.timer -= subDt;
      if (ball.dropState.timer <= 0) ball.dropState = null;
    }
    if (ball.inPlunger) { ball.vx = 0; ball.vy = 0; ball.x = PLAYFIELD_CX; ball.y = tierTopY(1) + 72; ball.y3d = 12; return; }

    if (ball.rampState) {
      const rs = ball.rampState, sp = rs.ramp.spline;
      rs.s += rs.ramp.speed * subDt;
      const frac = clamp(rs.s / sp.length, 0, 1);
      if (rs.s >= sp.length) {
        ball.rampState = null; ball.z = 0; ball.y3d = 12; ball.rampCooldown = 0.5;
        ball.x = rs.ramp.exit.x; ball.y = rs.ramp.exit.y; ball.vx = rs.ramp.exitVx; ball.vy = rs.ramp.exitVy;
        this.cb.onRampComplete && this.cb.onRampComplete(rs.ramp, ball);
        return;
      }
      const p = evalSplineAtS(sp, rs.s); ball.x = p.x; ball.y = p.y;
      ball.z = evalRampElevY(rs.ramp, frac); ball.y3d = ball.z + 12; ball.vx = 0; ball.vy = rs.ramp.speed;
      ball.tier = clamp(yToTier(ball.y), 1, 10); return;
    }

    // Active lateral brake/carve air damping when holding left/right brakes
    if (this.leftDown) ball.vx -= 340 * subDt;
    if (this.rightDown) ball.vx += 340 * subDt;
    if ((this.leftDown || this.rightDown) && ball.vy > 360) ball.vy -= 260 * subDt;

    ball.vy += GRAVITY * subDt;
    const drag = Math.pow(0.955, subDt); ball.vx *= drag; ball.vy *= drag;
    const spd = Math.hypot(ball.vx, ball.vy);
    if (spd > 1120) { const s = 1120 / spd; ball.vx *= s; ball.vy *= s; }
    ball.x += ball.vx * subDt; ball.y += ball.vy * subDt;

    const curT = clamp(yToTier(ball.y), 1, 10);
    if (curT !== ball.tier) {
      const prev = ball.tier; ball.tier = curT; this.litTiers.add(curT);
      if (curT === 10) this.summitActive = true;
      this.cb.onTierChange && this.cb.onTierChange(curT, curT > prev);
    }

    if (ball.x < 35) { ball.x = 35; ball.vx = Math.abs(ball.vx) * 0.72; }
    if (ball.x > WORLD_W - 35) { ball.x = WORLD_W - 35; ball.vx = -Math.abs(ball.vx) * 0.72; }
    if (ball.y < 36) { ball.y = 36; ball.vy = Math.abs(ball.vy) * 0.65; }

    const minT = Math.max(1, curT - 1), maxT = Math.min(10, curT + 1);
    for (const seg of this.m.segments) {
      const cp = closestPointOnSeg(ball.x, ball.y, seg.ax, seg.ay, seg.bx, seg.by);
      const dx = ball.x - cp.x, dy = ball.y - cp.y, d = Math.hypot(dx, dy);
      if (d > 0.001 && d < BALL_R) {
        const nx = dx / d, ny = dy / d; ball.x = cp.x + nx * BALL_R; ball.y = cp.y + ny * BALL_R;
        const vn = ball.vx * nx + ball.vy * ny; if (vn < 0) { ball.vx -= (1 + seg.rest) * vn * nx; ball.vy -= (1 + seg.rest) * vn * ny; }
      }
    }

    // Brake Flippers: catch high downward speed & steer into bottom drop gate!
    for (const fl of this.m.flippers) {
      if (fl.tier < minT || fl.tier > maxT) continue;
      const ex = fl.px + Math.cos(fl.angle) * fl.len, ey = fl.py + Math.sin(fl.angle) * fl.len;
      const cp = closestPointOnSeg(ball.x, ball.y, fl.px, fl.py, ex, ey);
      const dx = ball.x - cp.x, dy = ball.y - cp.y, d = Math.hypot(dx, dy), rad = BALL_R + 7;
      if (d > 0.001 && d < rad) {
        const nx = dx / d, ny = dy / d; ball.x = cp.x + nx * rad; ball.y = cp.y + ny * rad;
        const braking = Math.abs(fl.omega) > 2 || (fl.side === 'L' ? this.leftDown : this.rightDown);
        if (braking) {
          ball.vy = Math.max(120, Math.min(ball.vy * 0.42, 230));
          ball.vx = (fl.side === 'L' ? 1 : -1) * 190 + (PLAYFIELD_CX - ball.x) * 0.8;
          this.cb.onBrake && this.cb.onBrake(fl, ball);
        } else {
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) { ball.vx -= 1.45 * vn * nx; ball.vy -= 1.45 * vn * ny; }
        }
      }
    }

    for (const b of this.m.bumpers) {
      if (b.tier < minT || b.tier > maxT) continue;
      const dx = ball.x - b.x, dy = ball.y - b.y, d = Math.hypot(dx, dy), rad = b.r + BALL_R;
      if (d > 0.001 && d < rad) { const nx = dx / d, ny = dy / d; ball.x = b.x + nx * rad; ball.y = b.y + ny * rad; ball.vx = nx * 420; ball.vy = ny * 420 + 60; b.hit = 1; this.cb.onBumperHit && this.cb.onBumperHit(b, ball); }
    }

    // Slalom Pole Gates: passing through awards clean Style Streak!
    for (const sg of this.m.slalomGates) {
      if (sg.passed || sg.tier < minT || sg.tier > maxT) continue;
      if (Math.abs(ball.y - sg.y) < 18 && Math.abs(ball.x - sg.x) <= sg.halfW + 8) {
        sg.passed = true; sg.flash = 1; this.gatesCarved++; this.streak++;
        this.cb.onSlalomPass && this.cb.onSlalomPass(sg, this.streak, ball);
      }
    }

    // Bottom Drop Gate: checks speed when dropping over tier edge!
    if (ball.dropCooldown <= 0 && curT < 10) {
      const dg = this.dropGateByTier.get(curT);
      if (dg && ball.y >= dg.y - 16 && ball.y <= dg.y + 18) {
        const curSpd = Math.hypot(ball.vx, ball.vy);
        if (curSpd > dg.safeSpeed) {
          // HOT CRASH -> reset cleanly to current tier's start ledge!
          this.crashes++; this.crashPenaltySec += 2.0; this.streak = 0; dg.flash = 1;
          ball.x = PLAYFIELD_CX; ball.y = tierTopY(curT) + 72; ball.vx = 0; ball.vy = 180; ball.dropCooldown = 0.65;
          this.cb.onHotCrash && this.cb.onHotCrash(dg, ball, curSpd);
          return;
        } else {
          // CLEAN SLOW-MO LEDGE DROP!
          dg.passed = true; dg.flash = 1; this.cleanDrops++;
          ball.dropCooldown = 0.55;
          ball.dropState = { timer: 0.36 };
          ball.tier = curT + 1; this.litTiers.add(ball.tier);
          ball.y = dg.y + 24;
          ball.vy = Math.max(240, Math.min(ball.vy, 420));
          if (ball.tier === 10) this.summitActive = true;
          this.cb.onGateDrop && this.cb.onGateDrop(dg, ball, curSpd);
          this.cb.onTierChange && this.cb.onTierChange(ball.tier, true);
          return;
        }
      }
    }

    // Tier 10 Alpine Village Finish!
    if (curT === 10 && !this.summitCompleted && ball.y >= tierTopY(10) + 640) {
      this.summitActive = false; this.summitCompleted = true;
      for (const s of this.m.finishSeals) s.hit = true;
      this.cb.onFinish && this.cb.onFinish(ball);
    }

    if (ball.rampCooldown <= 0) {
      for (const r of this.m.ramps) {
        if (r.tier === curT && Math.hypot(ball.x - r.entry.x, ball.y - r.entry.y) < r.entry.r + 16 && ball.vy > 40) {
          ball.rampState = { ramp: r, s: 0 }; this.cb.onRampEnter && this.cb.onRampEnter(r, ball); return;
        }
      }
    }

    if (Math.hypot(ball.x - ball.anchorX, ball.y - ball.anchorY) < 6) {
      ball.anchorTime += subDt;
      if (ball.anchorTime > 1.8) { ball.anchorTime = 0; ball.vx = (PLAYFIELD_CX - ball.x) * 1.4 + (Math.random() - 0.5) * 110; ball.vy = 340; }
    } else { ball.anchorX = ball.x; ball.anchorY = ball.y; ball.anchorTime = 0; }
  }
}
