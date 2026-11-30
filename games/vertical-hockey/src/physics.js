// SOLARIS RINK — Low-Friction Ice Puck Physics, Moving Goalies & Goal Net Scoops

import {
  WORLD_W,
  TIER_H,
  TOTAL_H,
  PLUNGER_X,
  PLUNGER_WALL_X,
  PLAYFIELD_CX,
  BALL_R,
  tierTopY,
  yToTier,
  evalSplineAtS,
  evalRampElevY,
  evalWireformElevY,
} from './levels.js';

const GRAVITY = 515;
const SUBSTEPS = 4;

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

function closestPointOnSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  if (len2 < 1e-8) return { x: ax, y: ay, t: 0 };
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / len2, 0, 1);
  return { x: ax + dx * t, y: ay + dy * t, t };
}

export class PhysicsWorld {
  constructor(machine, callbacks = {}) {
    this.m = machine;
    this.cb = callbacks;
    this.time = 0;

    this.leftDown = false;
    this.rightDown = false;
    this.plungerCharging = false;
    this.plungerCharge = 0;

    this.barrierByTier = new Map();
    for (const bar of machine.barriers) this.barrierByTier.set(bar.tier, bar);
    this.saverByTier = new Map();
    for (const sp of machine.saverPosts) this.saverByTier.set(sp.tier, sp);

    this.litTiers = new Set([1]);
    this.summitActive = false;
    this.summitCompleted = false;
    this.summitTimer = 0;
    this.balls = [];
    this.nudgeCooldown = 0;
  }

  setInputs({ left = false, right = false } = {}) {
    if (left !== this.leftDown) this.cb.onFlipper && this.cb.onFlipper('L', left);
    if (right !== this.rightDown) this.cb.onFlipper && this.cb.onFlipper('R', right);
    this.leftDown = left;
    this.rightDown = right;
  }

  startPlunger() { this.plungerCharging = true; }

  releasePlunger() {
    if (!this.plungerCharging) return;
    const ch = Math.max(0.45, Math.min(1.0, this.plungerCharge || 0.86));
    this.plungerCharging = false;
    for (const b of this.balls) {
      if (b.inPlunger) {
        b.inPlunger = false;
        b.launchCharge = ch;
        b.vx = 0;
        b.vy = -(1460 + ch * 480);
        b.y3d = 10;
        this.cb.onLaunch && this.cb.onLaunch(ch, b);
      }
    }
    this.plungerCharge = 0;
  }

  nudge(dirX = 0) {
    if (this.nudgeCooldown > 0) return;
    this.nudgeCooldown = 0.6;
    for (const b of this.balls) {
      if (b.inPlunger || b.rampState || b.wireformState || b.saucerState) continue;
      b.vx += dirX * 160;
      b.vy -= 140;
    }
    this.cb.onNudge && this.cb.onNudge(dirX);
  }

  spawnBallOnPlunger(inPlunger = true) {
    const bot1 = TOTAL_H - 108;
    const puck = {
      id: Math.random().toString(36).slice(2, 7),
      x: inPlunger ? PLUNGER_X : PLAYFIELD_CX,
      y: inPlunger ? bot1 : TOTAL_H - 180,
      vx: 0, vy: inPlunger ? 0 : -300,
      z: 0, y3d: 8, tier: 1, inPlunger, launchCharge: 0, isBonus: false,
      rampState: null, wireformState: null, saucerState: null,
      rampCooldown: 0, saucerCooldown: 0,
      anchorX: PLAYFIELD_CX, anchorY: bot1, anchorTime: 0, trail: [],
    };
    this.balls.push(puck);
    return puck;
  }

  spawnBonusBall(x, y, vx, vy) {
    const b = {
      id: Math.random().toString(36).slice(2, 7),
      x, y, vx, vy, z: 0, y3d: 8, tier: yToTier(y), inPlunger: false, launchCharge: 0, isBonus: true,
      rampState: null, wireformState: null, saucerState: null,
      rampCooldown: 0, saucerCooldown: 0, anchorX: x, anchorY: y, anchorTime: 0, trail: [],
    };
    this.balls.push(b);
    return b;
  }

  advanceToRink(targetTier, ball) {
    const t = clamp(targetTier, 2, 10);
    for (let k = 1; k < t; k++) {
      const bar = this.barrierByTier.get(k);
      if (bar) { bar.hp = 0; bar.broken = true; }
      this.litTiers.add(k);
    }
    this.litTiers.add(t);
    const sp = this.saverByTier.get(t);
    if (sp) { sp.active = true; sp.timer = 10.0; }
    if (ball) {
      ball.rampState = ball.wireformState = ball.saucerState = null;
      ball.z = 0; ball.y3d = 8;
      ball.x = PLAYFIELD_CX; ball.y = tierTopY(t) + 730;
      ball.vx = 0; ball.vy = -340;
      ball.saucerCooldown = 0.7; ball.rampCooldown = 0.4;
      const prev = ball.tier;
      ball.tier = t;
      if (t !== prev) this.cb.onTierChange && this.cb.onTierChange(t, t > prev);
    }
  }

  startSummitClimax() {
    if (this.summitActive || this.summitCompleted) return;
    this.summitActive = true;
    this.summitTimer = 38;
    for (const s of this.m.summitSeals) { s.hit = false; s.sealed = false; s.flash = 1.0; }
    this.cb.onSummitStart && this.cb.onSummitStart();
  }

  damageBarrier(bar, dmg, ball) {
    if (!bar || bar.broken) return;
    bar.hp = Math.max(0, bar.hp - dmg);
    bar.flash = 1.0;
    if (bar.hp <= 0) {
      bar.broken = true;
      this.litTiers.add(Math.min(10, bar.tier + 1));
      const sp = this.saverByTier.get(bar.tier + 1);
      if (sp) { sp.active = true; sp.timer = 10.0; }
      this.cb.onBarrierShatter && this.cb.onBarrierShatter(bar, ball);
    } else {
      this.cb.onBarrierCrack && this.cb.onBarrierCrack(bar, ball);
    }
  }

  step(dt) {
    const safeDt = Math.min(0.033, Math.max(0.0005, dt));
    this.time += safeDt;
    if (this.nudgeCooldown > 0) this.nudgeCooldown = Math.max(0, this.nudgeCooldown - safeDt);
    if (this.plungerCharging) this.plungerCharge = Math.min(1.0, this.plungerCharge + safeDt * 1.2);

    // Slide moving goalies horizontally in front of goal net creases
    for (const g of this.m.goalies) {
      g.x = g.cx + Math.sin(this.time * g.speed + g.phase) * g.amp;
    }

    for (const b of this.m.bumpers) if (b.hit > 0) b.hit = Math.max(0, b.hit - safeDt * 4.5);
    for (const s of this.m.slingshots) if (s.flash > 0) s.flash = Math.max(0, s.flash - safeDt * 4.5);
    for (const bar of this.m.barriers) if (bar.flash > 0) bar.flash = Math.max(0, bar.flash - safeDt * 4.0);
    for (const sc of this.m.saucers) if (sc.cooldown > 0) sc.cooldown = Math.max(0, sc.cooldown - safeDt);
    for (const kb of this.m.kickbacks) if (kb.flash > 0) kb.flash = Math.max(0, kb.flash - safeDt * 3.5);
    for (const toy of this.m.bashToys) if (toy.recoil > 0) toy.recoil = Math.max(0, toy.recoil - safeDt * 3.5);
    for (const sp of this.m.saverPosts) {
      if (sp.active) { sp.timer -= safeDt; if (sp.timer <= 0) sp.active = false; }
    }

    if (this.summitActive && !this.summitCompleted) {
      this.summitTimer -= safeDt;
      if (this.summitTimer <= 0) {
        this.summitActive = false;
        this.cb.onSummitTimeout && this.cb.onSummitTimeout();
      }
    }

    const subDt = safeDt / SUBSTEPS;
    for (let s = 0; s < SUBSTEPS; s++) {
      for (const fl of this.m.flippers) {
        fl.prevAngle = fl.angle;
        const down = fl.side === 'L' ? this.leftDown : this.rightDown;
        const target = down ? fl.activeAngle : fl.restAngle;
        const diff = target - fl.angle;
        const maxStep = (down ? 27 : 17) * subDt;
        fl.angle += Math.abs(diff) <= maxStep ? diff : Math.sign(diff) * maxStep;
        fl.omega = (fl.angle - fl.prevAngle) / subDt;
      }
      for (let i = this.balls.length - 1; i >= 0; i--) {
        this._stepBallSub(this.balls[i], subDt);
      }
    }

    for (let i = this.balls.length - 1; i >= 0; i--) {
      if (!this.balls[i].inPlunger && this.balls[i].y > TOTAL_H + 34) {
        const drained = this.balls.splice(i, 1)[0];
        this.cb.onBallDrained && this.cb.onBallDrained(drained);
      }
    }
  }

  _stepBallSub(ball, subDt) {
    if (ball.rampCooldown > 0) ball.rampCooldown = Math.max(0, ball.rampCooldown - subDt);
    if (ball.saucerCooldown > 0) ball.saucerCooldown = Math.max(0, ball.saucerCooldown - subDt);

    if (ball.inPlunger) {
      ball.x = PLUNGER_X; ball.y = TOTAL_H - 108 + this.plungerCharge * 32;
      ball.vx = 0; ball.vy = 0; ball.y3d = 8;
      return;
    }

    if (ball.rampState) {
      const rs = ball.rampState, r = rs.ramp;
      rs.s += r.speed * subDt;
      const frac = clamp(rs.s / r.spline.length, 0, 1);
      const pos = evalSplineAtS(r.spline, rs.s);
      ball.vx = (pos.x - ball.x) / subDt; ball.vy = (pos.y - ball.y) / subDt;
      ball.x = pos.x; ball.y = pos.y; ball.y3d = evalRampElevY(r, frac);
      ball.z = clamp((ball.y3d - 8) / 44, 0, 1.5);
      ball.tier = yToTier(ball.y);
      ball.anchorX = ball.x; ball.anchorY = ball.y; ball.anchorTime = 0;

      const bar = r.requiresBarrier ? this.barrierByTier.get(r.requiresBarrier) : null;
      const open = !bar || bar.broken;
      if (!open && bar && ball.y <= bar.y + 34) {
        ball.rampState = null; ball.z = 0; ball.y3d = 8;
        this.damageBarrier(bar, 1, ball);
        ball.y = r.sealedExitY ?? (tierTopY(r.tier) + 230);
        ball.vx = r.sealedExitVx ?? 100; ball.vy = r.sealedExitVy ?? -520;
        ball.rampCooldown = 0.45;
        return;
      }
      if (rs.s >= r.spline.length) {
        ball.rampState = null; ball.z = 0; ball.y3d = 8;
        ball.vx = r.exitVx; ball.vy = r.exitVy; ball.rampCooldown = 0.45;
        const newT = yToTier(ball.y);
        if (newT !== ball.tier) {
          const prev = ball.tier; ball.tier = newT; this.litTiers.add(newT);
          this.cb.onTierChange && this.cb.onTierChange(newT, newT > prev);
        }
        this.cb.onRampComplete && this.cb.onRampComplete(r, ball);
      }
      return;
    }

    if (ball.wireformState) {
      const ws = ball.wireformState, wf = ws.wf;
      ws.s += wf.speed * subDt;
      const pos = evalSplineAtS(wf.spline, ws.s);
      ball.vx = (pos.x - ball.x) / subDt; ball.vy = (pos.y - ball.y) / subDt;
      ball.x = pos.x; ball.y = pos.y; ball.y3d = evalWireformElevY(wf, ws.s / wf.spline.length);
      ball.z = clamp((ball.y3d - 8) / 44, 0, 1.5);
      ball.anchorX = ball.x; ball.anchorY = ball.y; ball.anchorTime = 0;
      if (ws.s >= wf.spline.length) {
        ball.wireformState = null; ball.z = 0; ball.y3d = 8;
        ball.vx = wf.exitVx; ball.vy = wf.exitVy; ball.rampCooldown = 0.4;
      }
      return;
    }

    if (ball.saucerState) {
      const sc = ball.saucerState, goal = sc.saucer;
      sc.timer -= subDt;
      ball.x += (goal.x - ball.x) * Math.min(1, subDt * 18);
      ball.y += (goal.y - ball.y) * Math.min(1, subDt * 18);
      ball.vx = 0; ball.vy = 0; ball.y3d = 6;
      ball.anchorX = ball.x; ball.anchorY = ball.y; ball.anchorTime = 0;
      if (sc.timer <= 0) {
        ball.saucerState = null;
        goal.cooldown = 1.2;
        this.advanceToRink(goal.targetTier, ball);
        this.cb.onGoalScored && this.cb.onGoalScored(goal, ball);
      }
      return;
    }

    // Near-zero-friction ice puck gliding!
    ball.vy += GRAVITY * subDt;
    const iceDrag = Math.pow(0.996, subDt);
    ball.vx *= iceDrag;
    ball.vy *= iceDrag;
    const spd = Math.hypot(ball.vx, ball.vy);
    if (spd > 1700) { const s = 1700 / spd; ball.vx *= s; ball.vy *= s; }

    ball.x += ball.vx * subDt;
    ball.y += ball.vy * subDt;

    const curT = clamp(yToTier(ball.y), 1, 10);
    if (curT !== ball.tier) {
      const prevT = ball.tier; ball.tier = curT;
      if (curT > prevT) this.litTiers.add(curT);
      this.cb.onTierChange && this.cb.onTierChange(curT, curT > prevT);
    }

    if (ball.x < 35 && ball.y < TOTAL_H - 40) { ball.x = 35; ball.vx = Math.abs(ball.vx) * 0.82; }
    if (ball.x > WORLD_W - 22) { ball.x = WORLD_W - 22; ball.vx = -Math.abs(ball.vx) * 0.82; }
    if (ball.y < 36) { ball.y = 36; ball.vy = Math.abs(ball.vy) * 0.8; }

    const minT = Math.max(1, curT - 1), maxT = Math.min(10, curT + 1);

    for (const seg of this.m.segments) {
      if (seg.tag === 'plunger' && ball.x < PLUNGER_WALL_X && ball.y < tierTopY(1) + 210) continue;
      const cp = closestPointOnSeg(ball.x, ball.y, seg.ax, seg.ay, seg.bx, seg.by);
      const dx = ball.x - cp.x, dy = ball.y - cp.y, dist = Math.hypot(dx, dy);
      if (dist > 0.001 && dist < BALL_R) {
        const nx = dx / dist, ny = dy / dist;
        ball.x = cp.x + nx * BALL_R; ball.y = cp.y + ny * BALL_R;
        const vn = ball.vx * nx + ball.vy * ny;
        if (vn < 0) { ball.vx -= (1 + seg.rest) * vn * nx; ball.vy -= (1 + seg.rest) * vn * ny; }
      }
    }

    for (const bar of this.m.barriers) {
      if (bar.broken || bar.tier < minT || bar.tier > maxT) continue;
      const cp = closestPointOnSeg(ball.x, ball.y, bar.x1, bar.y, bar.x2, bar.y);
      const dx = ball.x - cp.x, dy = ball.y - cp.y, dist = Math.hypot(dx, dy);
      if (dist > 0.001 && dist < BALL_R + 7) {
        const nx = dx / dist, ny = dy / dist;
        ball.x = cp.x + nx * (BALL_R + 7); ball.y = cp.y + ny * (BALL_R + 7);
        const vn = ball.vx * nx + ball.vy * ny;
        if (vn < 0) { ball.vx -= 1.72 * vn * nx; ball.vy -= 1.72 * vn * ny; }
        this.damageBarrier(bar, 1, ball);
      }
    }

    for (const fl of this.m.flippers) {
      if (fl.tier < minT || fl.tier > maxT) continue;
      const ex = fl.px + Math.cos(fl.angle) * fl.len, ey = fl.py + Math.sin(fl.angle) * fl.len;
      const cp = closestPointOnSeg(ball.x, ball.y, fl.px, fl.py, ex, ey);
      const dx = ball.x - cp.x, dy = ball.y - cp.y, dist = Math.hypot(dx, dy), rad = BALL_R + 7;
      if (dist > 0.001 && dist < rad) {
        const nx = dx / dist, ny = dy / dist;
        ball.x = cp.x + nx * rad; ball.y = cp.y + ny * rad;
        const fvx = -fl.omega * (cp.y - fl.py), fvy = fl.omega * (cp.x - fl.px);
        const rvx = ball.vx - fvx, rvy = ball.vy - fvy, rvn = rvx * nx + rvy * ny;
        if (rvn < 0) {
          const boost = Math.abs(fl.omega) > 2 ? 1.76 : 0.78;
          ball.vx = fvx + (rvx - (1 + boost) * rvn * nx);
          ball.vy = fvy + (rvy - (1 + boost) * rvn * ny);
          if (Math.abs(fl.omega) > 2) ball.vy = Math.min(ball.vy, -860);
        }
      }
    }

    for (const sl of this.m.slingshots) {
      if (sl.tier < minT || sl.tier > maxT) continue;
      const v = sl.verts;
      for (let e = 0; e < 3; e++) {
        const a = v[e], b = v[(e + 1) % 3], cp = closestPointOnSeg(ball.x, ball.y, a[0], a[1], b[0], b[1]);
        const dx = ball.x - cp.x, dy = ball.y - cp.y, dist = Math.hypot(dx, dy);
        if (dist > 0.001 && dist < BALL_R + 3) {
          const nx = dx / dist, ny = dy / dist;
          ball.x = cp.x + nx * (BALL_R + 3); ball.y = cp.y + ny * (BALL_R + 3);
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            ball.vx -= 1.88 * vn * nx; ball.vy -= 1.88 * vn * ny;
            if (e === 0) { ball.vx += nx * 340; ball.vy += ny * 340 - 120; sl.flash = 1.0; this.cb.onSling && this.cb.onSling(sl, ball); }
          }
        }
      }
    }

    for (const b of this.m.bumpers) {
      if (b.tier < minT || b.tier > maxT) continue;
      const dx = ball.x - b.x, dy = ball.y - b.y, dist = Math.hypot(dx, dy), rad = b.r + BALL_R;
      if (dist > 0.001 && dist < rad) {
        const nx = dx / dist, ny = dy / dist;
        ball.x = b.x + nx * rad; ball.y = b.y + ny * rad;
        ball.vx = nx * 510; ball.vy = ny * 510 - 60; b.hit = 1.0;
        this.cb.onBumperHit && this.cb.onBumperHit(b, ball);
      }
    }

    for (const toy of this.m.bashToys) {
      if (toy.tier < minT || toy.tier > maxT) continue;
      const dx = ball.x - toy.x, dy = ball.y - toy.y, dist = Math.hypot(dx, dy), rad = toy.r + BALL_R;
      if (dist > 0.001 && dist < rad) {
        const nx = dx / dist, ny = dy / dist;
        ball.x = toy.x + nx * rad; ball.y = toy.y + ny * rad;
        ball.vx = nx * 540; ball.vy = Math.abs(ny) * 440 + 180;
        toy.hits++; toy.recoil = 1.0;
        this.cb.onBashToy && this.cb.onBashToy(toy, ball);
      }
    }

    if (this.summitActive && !this.summitCompleted && curT >= 9) {
      for (const sl of this.m.summitSeals) {
        if (sl.hit) continue;
        if (Math.hypot(ball.x - sl.x, ball.y - sl.y) < sl.r + BALL_R + 4) {
          sl.hit = true; sl.sealed = true; sl.flash = 1.0;
          const done = this.m.summitSeals.filter((x) => x.hit).length;
          this.cb.onSummitSealHit && this.cb.onSummitSealHit(sl, done, this.m.summitSeals.length);
          if (done >= this.m.summitSeals.length) {
            this.summitActive = false; this.summitCompleted = true;
            this.cb.onSummitComplete && this.cb.onSummitComplete();
          }
        }
      }
    }

    for (const kb of this.m.kickbacks) {
      if (!kb.lit || kb.tier < minT || kb.tier > maxT) continue;
      if (Math.hypot(ball.x - kb.x, ball.y - kb.y) < kb.r + 6) {
        kb.lit = false; kb.flash = 1.0; ball.vx = kb.fireVx; ball.vy = kb.fireVy;
        this.cb.onKickback && this.cb.onKickback(kb, ball);
      }
    }
    for (const sp of this.m.saverPosts) {
      if (!sp.active || sp.tier < minT || sp.tier > maxT) continue;
      if (Math.hypot(ball.x - sp.x, ball.y - sp.y) < sp.r + BALL_R) {
        ball.vy = -580; ball.vx = (PLAYFIELD_CX - ball.x) * 1.4;
      }
    }

    if (ball.saucerCooldown <= 0) {
      for (const sc of this.m.saucers) {
        if (sc.cooldown > 0 || sc.tier < minT || sc.tier > maxT) continue;
        if (Math.hypot(ball.x - sc.x, ball.y - sc.y) < sc.r + 5) {
          ball.saucerState = { saucer: sc, timer: sc.holdTime };
          ball.vx = 0; ball.vy = 0;
          this.cb.onSaucerCapture && this.cb.onSaucerCapture(sc, ball);
          return;
        }
      }
    }

    if (ball.rampCooldown <= 0) {
      for (const r of this.m.ramps) {
        if (r.tier < minT || r.tier > maxT) continue;
        if (Math.hypot(ball.x - r.entry.x, ball.y - r.entry.y) < r.entry.r + 16 && ball.vy < -65) {
          ball.rampState = { ramp: r, s: 0 };
          this.cb.onRampEnter && this.cb.onRampEnter(r, ball);
          return;
        }
      }
      for (const wf of this.m.wireforms) {
        if (wf.tier < minT || wf.tier > maxT) continue;
        if (Math.hypot(ball.x - wf.entry.x, ball.y - wf.entry.y) < wf.entry.r + 12 && ball.vy < -75) {
          ball.wireformState = { wf, s: 0 };
          return;
        }
      }
    }

    if (Math.hypot(ball.x - ball.anchorX, ball.y - ball.anchorY) < 6) {
      ball.anchorTime += subDt;
      if (ball.anchorTime > 2.1) {
        ball.anchorTime = 0; ball.vx = (PLAYFIELD_CX - ball.x) * 2.0 + (Math.random() - 0.5) * 160; ball.vy = -480;
      }
    } else {
      ball.anchorX = ball.x; ball.anchorY = ball.y; ball.anchorTime = 0;
    }
  }
}
