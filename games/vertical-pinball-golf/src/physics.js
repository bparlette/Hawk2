// 2D Championship Pinball-Golf Physics Engine (Fixed-Substep RK/Euler + Hazards + Cup Hole-Outs)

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

const GRAVITY = 560;
const SUBSTEPS = 4;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function closestPointOnSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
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
    this.rampById = new Map();
    for (const r of machine.ramps) this.rampById.set(r.id, r);
    this.wfById = new Map();
    for (const w of machine.wireforms) this.wfById.set(w.id, w);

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

  startPlunger() {
    this.plungerCharging = true;
  }

  releasePlunger() {
    if (!this.plungerCharging) return;
    const ch = Math.max(0.45, Math.min(1.0, this.plungerCharge || 0.85));
    this.plungerCharging = false;
    for (const b of this.balls) {
      if (b.inPlunger) {
        b.inPlunger = false;
        b.launchCharge = ch;
        b.vx = 0;
        b.vy = -(1380 + ch * 420);
        b.y3d = 12;
        this.cb.onLaunch && this.cb.onLaunch(ch, b);
      }
    }
    this.plungerCharge = 0;
  }

  nudge(dirX = 0) {
    if (this.nudgeCooldown > 0) return;
    this.nudgeCooldown = 0.65;
    for (const b of this.balls) {
      if (b.inPlunger || b.rampState || b.wireformState || b.saucerState) continue;
      b.vx += dirX * 150;
      b.vy -= 140;
    }
    this.cb.onNudge && this.cb.onNudge(dirX);
  }

  spawnBallOnPlunger(inPlunger = true) {
    const bot1 = TOTAL_H - 108;
    const ball = {
      id: Math.random().toString(36).slice(2, 7),
      x: inPlunger ? PLUNGER_X : PLAYFIELD_CX,
      y: inPlunger ? bot1 : TOTAL_H - 180,
      vx: 0,
      vy: inPlunger ? 0 : -280,
      z: 0,
      y3d: 12,
      tier: 1,
      inPlunger,
      launchCharge: 0,
      isBonus: false,
      rampState: null,
      wireformState: null,
      saucerState: null,
      tunnelState: null,
      pipeState: null,
      cupState: null,
      rampCooldown: 0,
      saucerCooldown: 0,
      strokeCooldown: 0,
      waterCooldown: 0,
      bunkerTime: 0,
      anchorX: PLAYFIELD_CX,
      anchorY: bot1,
      anchorTime: 0,
      trail: [],
    };
    this.balls.push(ball);
    return ball;
  }

  spawnBonusBall(x, y, vx, vy) {
    const b = {
      id: Math.random().toString(36).slice(2, 7),
      x, y, vx, vy, z: 0, y3d: 12,
      tier: yToTier(y),
      inPlunger: false,
      launchCharge: 0,
      isBonus: true,
      rampState: null,
      wireformState: null,
      saucerState: null,
      tunnelState: null,
      pipeState: null,
      cupState: null,
      rampCooldown: 0,
      saucerCooldown: 0,
      strokeCooldown: 0.4,
      waterCooldown: 0.5,
      bunkerTime: 0,
      anchorX: x,
      anchorY: y,
      anchorTime: 0,
      trail: [],
    };
    this.balls.push(b);
    return b;
  }

  advanceToHole(targetHole, ball) {
    const clampedHole = clamp(targetHole, 2, 10);
    for (let t = 1; t < clampedHole; t++) {
      const bar = this.barrierByTier.get(t);
      if (bar) { bar.hp = 0; bar.broken = true; }
      this.litTiers.add(t);
    }
    this.litTiers.add(clampedHole);
    const saver = this.saverByTier.get(clampedHole);
    if (saver) { saver.active = true; saver.timer = 10.0; }
    if (ball) {
      ball.rampState = null;
      ball.wireformState = null;
      ball.saucerState = null;
      ball.cupState = null;
      ball.z = 0;
      ball.y3d = 12;
      ball.x = PLAYFIELD_CX;
      ball.y = tierTopY(clampedHole) + 735;
      ball.vx = 0;
      ball.vy = -340;
      ball.saucerCooldown = 0.7;
      ball.rampCooldown = 0.4;
      ball.strokeCooldown = 0.5;
      const prevT = ball.tier;
      ball.tier = clampedHole;
      if (ball.tier !== prevT) {
        this.cb.onTierChange && this.cb.onTierChange(ball.tier, ball.tier > prevT);
      }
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
      const saver = this.saverByTier.get(bar.tier + 1);
      if (saver) { saver.active = true; saver.timer = 10.0; }
      this.cb.onBarrierShatter && this.cb.onBarrierShatter(bar, ball, false);
    } else {
      this.cb.onBarrierCrack && this.cb.onBarrierCrack(bar, ball);
    }
  }

  step(dt) {
    const safeDt = Math.min(0.033, Math.max(0.0005, dt));
    this.time += safeDt;
    if (this.nudgeCooldown > 0) this.nudgeCooldown = Math.max(0, this.nudgeCooldown - safeDt);
    if (this.plungerCharging) {
      this.plungerCharge = Math.min(1.0, this.plungerCharge + safeDt * 1.15);
    }

    // Decay transient visual flash states
    for (const b of this.m.bumpers) if (b.hit > 0) b.hit = Math.max(0, b.hit - safeDt * 4.5);
    for (const s of this.m.slingshots) if (s.flash > 0) s.flash = Math.max(0, s.flash - safeDt * 4.5);
    for (const bar of this.m.barriers) if (bar.flash > 0) bar.flash = Math.max(0, bar.flash - safeDt * 4.0);
    for (const sc of this.m.saucers) if (sc.cooldown > 0) sc.cooldown = Math.max(0, sc.cooldown - safeDt);
    for (const kb of this.m.kickbacks) if (kb.flash > 0) kb.flash = Math.max(0, kb.flash - safeDt * 3.5);
    for (const toy of this.m.bashToys) if (toy.recoil > 0) toy.recoil = Math.max(0, toy.recoil - safeDt * 3.5);
    for (const sp of this.m.saverPosts) {
      if (sp.active) {
        sp.timer -= safeDt;
        if (sp.timer <= 0) sp.active = false;
      }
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
      // Update flippers once per substep
      for (const fl of this.m.flippers) {
        fl.prevAngle = fl.angle;
        const down = fl.side === 'L' ? this.leftDown : this.rightDown;
        const target = down ? fl.activeAngle : fl.restAngle;
        const diff = target - fl.angle;
        const rate = down ? 26 : 16;
        const maxStep = rate * subDt;
        fl.angle += Math.abs(diff) <= maxStep ? diff : Math.sign(diff) * maxStep;
        fl.omega = (fl.angle - fl.prevAngle) / subDt;
      }

      for (let i = this.balls.length - 1; i >= 0; i--) {
        const b = this.balls[i];
        this._stepBallSub(b, subDt);
      }
    }

    // Drain cleanup
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      if (!b.inPlunger && b.y > TOTAL_H + 34) {
        this.balls.splice(i, 1);
        this.cb.onBallDrained && this.cb.onBallDrained(b);
      }
    }
  }

  _stepBallSub(ball, subDt) {
    if (ball.rampCooldown > 0) ball.rampCooldown = Math.max(0, ball.rampCooldown - subDt);
    if (ball.saucerCooldown > 0) ball.saucerCooldown = Math.max(0, ball.saucerCooldown - subDt);
    if (ball.strokeCooldown > 0) ball.strokeCooldown = Math.max(0, ball.strokeCooldown - subDt);
    if (ball.waterCooldown > 0) ball.waterCooldown = Math.max(0, ball.waterCooldown - subDt);

    if (ball.inPlunger) {
      ball.x = PLUNGER_X;
      ball.y = TOTAL_H - 108 + this.plungerCharge * 32;
      ball.vx = 0;
      ball.vy = 0;
      ball.y3d = 12;
      return;
    }

    // 1. Fairway Express Ride
    if (ball.rampState) {
      const rs = ball.rampState;
      const ramp = rs.ramp;
      rs.s += ramp.speed * subDt;
      const frac = clamp(rs.s / ramp.spline.length, 0, 1);
      const pos = evalSplineAtS(ramp.spline, rs.s);
      ball.vx = (pos.x - ball.x) / subDt;
      ball.vy = (pos.y - ball.y) / subDt;
      ball.x = pos.x;
      ball.y = pos.y;
      ball.y3d = evalRampElevY(ramp, frac);
      ball.z = clamp((ball.y3d - 12) / 48, 0, 1.5);
      ball.tier = yToTier(ball.y);
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;

      const bar = ramp.requiresBarrier ? this.barrierByTier.get(ramp.requiresBarrier) : null;
      const open = !bar || bar.broken;
      if (!open && bar && ball.y <= bar.y + 34) {
        ball.rampState = null;
        ball.z = 0;
        ball.y3d = 12;
        this.damageBarrier(bar, ramp.crackOnSealed || 1, ball);
        ball.y = ramp.sealedExitY ?? (tierTopY(ramp.tier) + 195);
        ball.vx = ramp.sealedExitVx ?? 0;
        ball.vy = ramp.sealedExitVy ?? -480;
        ball.rampCooldown = 0.45;
        return;
      }

      if (rs.s >= ramp.spline.length) {
        ball.rampState = null;
        ball.z = 0;
        ball.y3d = 12;
        ball.vx = ramp.exitVx;
        ball.vy = ramp.exitVy;
        ball.rampCooldown = 0.45;
        const newT = yToTier(ball.y);
        if (newT !== ball.tier) {
          const prev = ball.tier;
          ball.tier = newT;
          this.litTiers.add(newT);
          this.cb.onTierChange && this.cb.onTierChange(newT, newT > prev);
        }
        this.cb.onRampComplete && this.cb.onRampComplete(ramp, ball, open);
      }
      return;
    }

    // 2. Cart-path wireform ride
    if (ball.wireformState) {
      const ws = ball.wireformState;
      const wf = ws.wf;
      ws.s += wf.speed * subDt;
      const frac = clamp(ws.s / wf.spline.length, 0, 1);
      const pos = evalSplineAtS(wf.spline, ws.s);
      ball.vx = (pos.x - ball.x) / subDt;
      ball.vy = (pos.y - ball.y) / subDt;
      ball.x = pos.x;
      ball.y = pos.y;
      ball.y3d = evalWireformElevY(wf, frac);
      ball.z = clamp((ball.y3d - 12) / 48, 0, 1.5);
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;
      if (ws.s >= wf.spline.length) {
        ball.wireformState = null;
        ball.z = 0;
        ball.y3d = 12;
        ball.vx = wf.exitVx;
        ball.vy = wf.exitVy;
        ball.rampCooldown = 0.4;
      }
      return;
    }

    // 3. Cup Scoop hole-out hold
    if (ball.cupState) {
      const cs = ball.cupState;
      const sc = cs.saucer;
      cs.timer -= subDt;
      ball.x += (sc.x - ball.x) * Math.min(1, subDt * 18);
      ball.y += (sc.y - ball.y) * Math.min(1, subDt * 18);
      ball.vx = 0;
      ball.vy = 0;
      ball.y3d = 4;
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;
      if (cs.timer <= 0) {
        ball.cupState = null;
        sc.cooldown = 1.4;
        const flag = this.m.cupFlags.find((f) => f.hole === sc.hole);
        if (flag) flag.sunk = true;
        const targetH = sc.targetTier || Math.min(10, sc.hole + 1);
        this.advanceToHole(targetH, ball);
        this.cb.onHoleOut && this.cb.onHoleOut(sc.hole, sc, ball);
      }
      return;
    }

    // Standard gravity & gentle links grass roll resistance
    const inRough = Math.abs(ball.x - PLAYFIELD_CX) > 168 && ball.y < TOTAL_H - 220;
    const drag = inRough ? Math.pow(0.86, subDt) : Math.pow(0.97, subDt);
    ball.vy += GRAVITY * subDt;
    ball.vx *= drag;
    ball.vy *= drag;

    // Clamp top speed for crisp simulation stability
    const spd = Math.hypot(ball.vx, ball.vy);
    if (spd > 1550) {
      const s = 1550 / spd;
      ball.vx *= s;
      ball.vy *= s;
    }

    ball.x += ball.vx * subDt;
    ball.y += ball.vy * subDt;

    // Tier transition check
    const curT = clamp(yToTier(ball.y), 1, 10);
    if (curT !== ball.tier) {
      const prevT = ball.tier;
      ball.tier = curT;
      if (curT > prevT) this.litTiers.add(curT);
      this.cb.onTierChange && this.cb.onTierChange(curT, curT > prevT);
    }

    // Bunker damping & gentle escape
    let inBunk = false;
    for (const bk of this.m.bunkers) {
      if (bk.tier !== curT) continue;
      const nx = (ball.x - bk.x) / bk.rx;
      const ny = (ball.y - bk.y) / bk.ry;
      if (nx * nx + ny * ny <= 1.0) {
        inBunk = true;
        ball.vx *= Math.pow(0.18, subDt);
        ball.vy *= Math.pow(0.18, subDt);
        if (ball.bunkerTime === 0) {
          this.cb.onBunkerHit && this.cb.onBunkerHit(bk, ball);
        }
        ball.bunkerTime += subDt;
        if (ball.bunkerTime > 0.36) {
          ball.bunkerTime = 0;
          ball.vx = (PLAYFIELD_CX - ball.x) * 2.2;
          ball.vy = -440;
          this.cb.onBunkerSave && this.cb.onBunkerSave(bk, ball);
        }
        break;
      }
    }
    if (!inBunk) ball.bunkerTime = 0;

    // Water pond penalty (+1 stroke, fair drop zone)
    if (ball.waterCooldown <= 0) {
      for (const w of this.m.waters) {
        if (w.tier !== curT) continue;
        const nx = (ball.x - w.x) / w.rx;
        const ny = (ball.y - w.y) / w.ry;
        if (nx * nx + ny * ny <= 1.0) {
          ball.waterCooldown = 1.4;
          ball.x = PLAYFIELD_CX;
          ball.y = tierTopY(curT) + 605;
          ball.vx = 0;
          ball.vy = -340;
          this.cb.onWaterPenalty && this.cb.onWaterPenalty(w, ball);
          break;
        }
      }
    }

    // Outer bounds clamp
    if (ball.x < 34 && ball.y < TOTAL_H - 40) { ball.x = 34; ball.vx = Math.abs(ball.vx) * 0.72; }
    if (ball.x > WORLD_W - 22) { ball.x = WORLD_W - 22; ball.vx = -Math.abs(ball.vx) * 0.72; }
    if (ball.y < 36) { ball.y = 36; ball.vy = Math.abs(ball.vy) * 0.68; }

    const minT = Math.max(1, curT - 1);
    const maxT = Math.min(10, curT + 1);

    // Wall segments (only skip plunger divider on Tier 1 upper arch exit)
    for (const seg of this.m.segments) {
      if (seg.tag === 'plunger' && ball.x < PLUNGER_WALL_X && ball.y < tierTopY(1) + 210) continue;
      const cp = closestPointOnSeg(ball.x, ball.y, seg.ax, seg.ay, seg.bx, seg.by);
      const dx = ball.x - cp.x;
      const dy = ball.y - cp.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.001 && dist < BALL_R) {
        const nx = dx / dist;
        const ny = dy / dist;
        ball.x = cp.x + nx * BALL_R;
        ball.y = cp.y + ny * BALL_R;
        const vn = ball.vx * nx + ball.vy * ny;
        if (vn < 0) {
          ball.vx -= (1 + seg.rest) * vn * nx;
          ball.vy -= (1 + seg.rest) * vn * ny;
        }
      }
    }

    // Barriers
    for (const bar of this.m.barriers) {
      if (bar.broken || bar.tier < minT || bar.tier > maxT) continue;
      const cp = closestPointOnSeg(ball.x, ball.y, bar.x1, bar.y, bar.x2, bar.y);
      const dx = ball.x - cp.x;
      const dy = ball.y - cp.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.001 && dist < BALL_R + 7) {
        const nx = dx / dist;
        const ny = dy / dist;
        ball.x = cp.x + nx * (BALL_R + 7);
        ball.y = cp.y + ny * (BALL_R + 7);
        const vn = ball.vx * nx + ball.vy * ny;
        if (vn < 0) {
          ball.vx -= 1.65 * vn * nx;
          ball.vy -= 1.65 * vn * ny;
        }
        this.damageBarrier(bar, 1, ball);
      }
    }

    // Flippers
    for (const fl of this.m.flippers) {
      if (fl.tier < minT || fl.tier > maxT) continue;
      const ex = fl.px + Math.cos(fl.angle) * fl.len;
      const ey = fl.py + Math.sin(fl.angle) * fl.len;
      const cp = closestPointOnSeg(ball.x, ball.y, fl.px, fl.py, ex, ey);
      const dx = ball.x - cp.x;
      const dy = ball.y - cp.y;
      const dist = Math.hypot(dx, dy);
      const rad = BALL_R + 7;
      if (dist > 0.001 && dist < rad) {
        const nx = dx / dist;
        const ny = dy / dist;
        ball.x = cp.x + nx * rad;
        ball.y = cp.y + ny * rad;
        const rx = cp.x - fl.px;
        const ry = cp.y - fl.py;
        const fvx = -fl.omega * ry;
        const fvy = fl.omega * rx;
        const rvx = ball.vx - fvx;
        const rvy = ball.vy - fvy;
        const rvn = rvx * nx + rvy * ny;
        if (rvn < 0) {
          const boost = Math.abs(fl.omega) > 2 ? 1.72 : 0.72;
          ball.vx = fvx + (rvx - (1 + boost) * rvn * nx);
          ball.vy = fvy + (rvy - (1 + boost) * rvn * ny);
          if (Math.abs(fl.omega) > 2) {
            ball.vy = Math.min(ball.vy, -820);
            if (ball.strokeCooldown <= 0) {
              ball.strokeCooldown = 0.38;
              this.cb.onStroke && this.cb.onStroke(fl.tier, ball);
            }
          }
        }
      }
    }

    // Slingshots
    for (const sl of this.m.slingshots) {
      if (sl.tier < minT || sl.tier > maxT) continue;
      const v = sl.verts;
      for (let e = 0; e < 3; e++) {
        const a = v[e], b = v[(e + 1) % 3];
        const cp = closestPointOnSeg(ball.x, ball.y, a[0], a[1], b[0], b[1]);
        const dx = ball.x - cp.x;
        const dy = ball.y - cp.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.001 && dist < BALL_R + 3) {
          const nx = dx / dist;
          const ny = dy / dist;
          ball.x = cp.x + nx * (BALL_R + 3);
          ball.y = cp.y + ny * (BALL_R + 3);
          const vn = ball.vx * nx + ball.vy * ny;
          if (vn < 0) {
            ball.vx -= 1.85 * vn * nx;
            ball.vy -= 1.85 * vn * ny;
            if (e === 0) {
              ball.vx += nx * 320;
              ball.vy += ny * 320 - 120;
              sl.flash = 1.0;
              this.cb.onSling && this.cb.onSling(sl, ball);
            }
          }
        }
      }
    }

    // Yardage bumpers
    for (const b of this.m.bumpers) {
      if (b.tier < minT || b.tier > maxT) continue;
      const dx = ball.x - b.x;
      const dy = ball.y - b.y;
      const dist = Math.hypot(dx, dy);
      const rad = b.r + BALL_R;
      if (dist > 0.001 && dist < rad) {
        const nx = dx / dist;
        const ny = dy / dist;
        ball.x = b.x + nx * rad;
        ball.y = b.y + ny * rad;
        ball.vx = nx * 490;
        ball.vy = ny * 490 - 70;
        b.hit = 1.0;
        this.cb.onBumperHit && this.cb.onBumperHit(b, ball);
      }
    }

    // Bash toys (Windmill + Claret Trophy)
    for (const toy of this.m.bashToys) {
      if (toy.tier < minT || toy.tier > maxT) continue;
      const dx = ball.x - toy.x;
      const dy = ball.y - toy.y;
      const dist = Math.hypot(dx, dy);
      const rad = toy.r + BALL_R;
      if (dist > 0.001 && dist < rad) {
        const nx = dx / dist;
        const ny = dy / dist;
        ball.x = toy.x + nx * rad;
        ball.y = toy.y + ny * rad;
        ball.vx = nx * 460;
        ball.vy = ny * 460 - 80;
        toy.hits++;
        toy.recoil = 1.0;
        this.cb.onBashToy && this.cb.onBashToy(toy, ball);
      }
    }

    // Targets & Summit Seals
    for (const tg of this.m.targets) {
      if (tg.tier < minT || tg.tier > maxT) continue;
      if (Math.hypot(ball.x - tg.x, ball.y - tg.y) < tg.r + BALL_R) {
        tg.lit = !tg.lit;
        ball.vx = -ball.vx * 0.8 + (PLAYFIELD_CX - ball.x) * 0.6;
        ball.vy = -Math.max(220, Math.abs(ball.vy) * 0.7);
        this.cb.onTargetHit && this.cb.onTargetHit(tg, ball);
      }
    }
    if (this.summitActive && !this.summitCompleted && curT >= 9) {
      for (const sl of this.m.summitSeals) {
        if (sl.hit) continue;
        if (Math.hypot(ball.x - sl.x, ball.y - sl.y) < sl.r + BALL_R + 4) {
          sl.hit = true;
          sl.sealed = true;
          sl.flash = 1.0;
          const hitsDone = this.m.summitSeals.filter((x) => x.hit).length;
          this.cb.onSummitSealHit && this.cb.onSummitSealHit(sl, hitsDone, this.m.summitSeals.length);
          if (hitsDone >= this.m.summitSeals.length) {
            this.summitActive = false;
            this.summitCompleted = true;
            this.cb.onSummitComplete && this.cb.onSummitComplete();
          }
        }
      }
    }

    // Kickback & Saver Posts
    for (const kb of this.m.kickbacks) {
      if (!kb.lit || kb.tier < minT || kb.tier > maxT) continue;
      if (Math.hypot(ball.x - kb.x, ball.y - kb.y) < kb.r + 6) {
        kb.lit = false;
        kb.flash = 1.0;
        ball.vx = kb.fireVx;
        ball.vy = kb.fireVy;
        this.cb.onKickback && this.cb.onKickback(kb, ball);
      }
    }
    for (const sp of this.m.saverPosts) {
      if (!sp.active || sp.tier < minT || sp.tier > maxT) continue;
      if (Math.hypot(ball.x - sp.x, ball.y - sp.y) < sp.r + BALL_R) {
        ball.vy = -560;
        ball.vx = (PLAYFIELD_CX - ball.x) * 1.4;
        this.cb.onSaverPostHit && this.cb.onSaverPostHit(sp, ball);
      }
    }

    // Cup Scoops (Hole-Out!)
    if (ball.saucerCooldown <= 0) {
      for (const sc of this.m.saucers) {
        if (sc.cooldown > 0 || sc.tier < minT || sc.tier > maxT) continue;
        if (Math.hypot(ball.x - sc.x, ball.y - sc.y) < sc.r + 5) {
          ball.cupState = { saucer: sc, timer: sc.holdTime };
          ball.vx = 0;
          ball.vy = 0;
          this.cb.onSaucerCapture && this.cb.onSaucerCapture(sc, ball);
          return;
        }
      }
    }

    // Fairway Express Ramps & Side Wireforms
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
          this.cb.onWireformEnter && this.cb.onWireformEnter(wf, ball);
          return;
        }
      }
    }

    // Anti-stall safeguard
    if (Math.hypot(ball.x - ball.anchorX, ball.y - ball.anchorY) < 6) {
      ball.anchorTime += subDt;
      if (ball.anchorTime > 2.2) {
        ball.anchorTime = 0;
        ball.vx = (PLAYFIELD_CX - ball.x) * 1.8 + (Math.random() - 0.5) * 140;
        ball.vy = -440;
        this.cb.onUnstick && this.cb.onUnstick(ball);
      }
    } else {
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;
    }

    // Trail history
    if (Math.random() < 0.5) {
      ball.trail.push({ x: ball.x, y: ball.y, y3d: ball.y3d });
      if (ball.trail.length > 10) ball.trail.shift();
    }
  }
}
