// 480 Hz Sub-Stepped Continuous Pinball Physics Engine for Abyssal Citadel
// Handles 40 dynamic flippers, swept capsules, spline tubes, magnetic saucers, rotating gears,
// breakable tier barriers, one-way throat trapdoors, geysers, orbital wells, and multiball.

import { yToTier, TIER_H, TOTAL_H } from './levels.js';

const GRAVITY = 780;
const MAX_SPEED = 1580;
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
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      };
    }
  }
  return { x: pts[0].x, y: pts[0].y };
}

export class PhysicsWorld {
  constructor(machine, callbacks = {}) {
    this.m = machine;
    this.cb = callbacks;
    this.balls = [];
    this.barrierByTier = new Map();
    for (const b of machine.barriers) this.barrierByTier.set(b.tier, b);

    this.leftActive = false;
    this.rightActive = false;
    this.plungerCharge = 0;
    this.plungerCharging = false;
    this.nudgeCooldown = 0;
    this.time = 0;
    this.hitstop = 0;
  }

  spawnBallOnPlunger(extraGlow = false) {
    const p = this.m.plunger;
    const b = {
      id: Math.random().toString(36).slice(2, 8),
      x: p.x,
      y: p.restY,
      vx: 0,
      vy: 0,
      r: this.m.ballR,
      tier: 1,
      peakTier: 1,
      inPlunger: true,
      tubeState: null,
      tubeCooldown: 0,
      saucerState: null,
      saucerCooldown: 0,
      geyserCooldown: 0,
      stuckTimer: 0,
      ascentFlapCooldown: 0,
      trail: [],
      glowColor: extraGlow ? '#fde047' : '#67e8f9',
      isBonus: extraGlow,
    };
    this.balls.push(b);
    return b;
  }

  spawnBonusBall(x, y, vx, vy) {
    const b = {
      id: Math.random().toString(36).slice(2, 8),
      x, y, vx, vy,
      r: this.m.ballR,
      tier: yToTier(y),
      peakTier: 10,
      inPlunger: false,
      tubeState: null,
      tubeCooldown: 0.4,
      saucerState: null,
      saucerCooldown: 0.4,
      geyserCooldown: 0.2,
      stuckTimer: 0,
      ascentFlapCooldown: 0,
      trail: [],
      glowColor: '#fde047',
      isBonus: true,
    };
    this.balls.push(b);
    return b;
  }

  setInputs({ left, right }) {
    if (left !== this.leftActive) {
      this.leftActive = left;
      this.cb.onFlipper && this.cb.onFlipper('left', left);
    }
    if (right !== this.rightActive) {
      this.rightActive = right;
      this.cb.onFlipper && this.cb.onFlipper('right', right);
    }
  }

  startPlunger() {
    this.plungerCharging = true;
  }

  releasePlunger() {
    if (!this.plungerCharging) return;
    this.plungerCharging = false;
    const charge = Math.max(0.22, this.plungerCharge);
    this.plungerCharge = 0;

    for (const ball of this.balls) {
      if (ball.inPlunger || (ball.x > this.m.plunger.laneXMin && ball.y > this.m.plunger.restY - 40)) {
        ball.vy = -(1020 + charge * 400);
        ball.vx = -6;
        ball.inPlunger = false;
        this.cb.onLaunch && this.cb.onLaunch(charge, ball);
      }
    }
  }

  nudge(dirX = 0) {
    if (this.nudgeCooldown > 0) return false;
    this.nudgeCooldown = 0.75;
    for (const b of this.balls) {
      if (b.tubeState || b.saucerState || b.inPlunger) continue;
      b.vx += dirX * 140 + (Math.random() - 0.5) * 70;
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

    if (this.plungerCharging) {
      this.plungerCharge = clamp(this.plungerCharge + dt * 1.45, 0, 1);
    }

    // Update fixture timers
    for (const bmp of this.m.bumpers) {
      if (bmp.hit > 0) bmp.hit = Math.max(0, bmp.hit - dt * 5.2);
    }
    for (const bar of this.m.barriers) {
      if (bar.flash > 0) bar.flash = Math.max(0, bar.flash - dt * 4.5);
      if (bar.hitCooldown > 0) bar.hitCooldown = Math.max(0, bar.hitCooldown - dt);
    }
    for (const s of this.m.saucers) {
      if (s.cooldown > 0) s.cooldown = Math.max(0, s.cooldown - dt);
    }

    const subDt = dt / SUBSTEPS;
    for (let stepIdx = 0; stepIdx < SUBSTEPS; stepIdx++) {
      this.stepFlippers(subDt);
      for (const g of this.m.gears) {
        g.angle = (g.angle || 0) + g.omega * subDt;
      }
      for (const ball of this.balls) {
        this.stepBall(ball, subDt);
      }
      if (this.balls.length > 1) {
        this.collideBalls();
      }
    }

    // Trail & tier checks once per frame
    const drained = [];
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 22) b.trail.shift();

      const newTier = yToTier(b.y);
      if (newTier !== b.tier) {
        const up = newTier > b.tier;
        b.tier = newTier;
        if (newTier > b.peakTier) b.peakTier = newTier;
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

  stepFlippers(subDt) {
    for (const f of this.m.flippers) {
      const active = f.side === 'left' ? this.leftActive : this.rightActive;
      f.targetAngle = active ? f.activeAngle : f.restAngle;
      const diff = f.targetAngle - f.angle;
      const rate = active ? 26 : 16;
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

  stepBall(ball, subDt) {
    if (ball.tubeCooldown > 0) ball.tubeCooldown = Math.max(0, ball.tubeCooldown - subDt);
    if (ball.saucerCooldown > 0) ball.saucerCooldown = Math.max(0, ball.saucerCooldown - subDt);
    if (ball.geyserCooldown > 0) ball.geyserCooldown = Math.max(0, ball.geyserCooldown - subDt);
    if (ball.ascentFlapCooldown > 0) ball.ascentFlapCooldown = Math.max(0, ball.ascentFlapCooldown - subDt);

    // 1. Inside Spline Glass Tube
    if (ball.tubeState) {
      const st = ball.tubeState;
      st.s += st.speed * subDt;
      const pos = evalSplineAtS(st.spline, st.s);
      ball.vx = (pos.x - ball.x) / subDt;
      ball.vy = (pos.y - ball.y) / subDt;
      ball.x = pos.x;
      ball.y = pos.y;
      if (st.s >= st.spline.length) {
        ball.x = pos.x;
        ball.y = pos.y;
        ball.vx = st.exitVx;
        ball.vy = st.exitVy;
        ball.tubeState = null;
        ball.tubeCooldown = 0.45;
        this.cb.onTubeExit && this.cb.onTubeExit(st.tube, ball, st.open);
      }
      return;
    }

    // 2. Inside Magnetic Saucer
    if (ball.saucerState) {
      const sc = ball.saucerState;
      sc.timer -= subDt;
      ball.x += (sc.saucer.x - ball.x) * Math.min(1, subDt * 18);
      ball.y += (sc.saucer.y - ball.y) * Math.min(1, subDt * 18);
      ball.vx = 0;
      ball.vy = 0;
      if (sc.timer <= 0) {
        ball.x = sc.saucer.x + Math.sign(sc.saucer.ejectVx) * 6;
        ball.y = sc.saucer.y - 10;
        ball.vx = sc.saucer.ejectVx;
        ball.vy = sc.saucer.ejectVy;
        sc.saucer.cooldown = 0.85;
        ball.saucerState = null;
        ball.saucerCooldown = 0.65;
        this.cb.onSaucerEject && this.cb.onSaucerEject(sc.saucer, ball);
      }
      return;
    }

    // 3. On Plunger Spring Rest
    if (ball.inPlunger) {
      const restTargetY = this.m.plunger.restY + this.plungerCharge * 22;
      ball.x = this.m.plunger.x;
      ball.vx = 0;
      ball.y = restTargetY;
      ball.vy = 0;
      return;
    }

    const nearTier = yToTier(ball.y);
    const minT = Math.max(1, nearTier - 1);
    const maxT = Math.min(10, nearTier + 1);

    // 4. Gravity & Magnetic Orbital Wells (Tier 9 etc.)
    ball.vy += GRAVITY * subDt;
    for (const mw of this.m.magWells) {
      if (mw.tier < minT || mw.tier > maxT) continue;
      const dx = mw.x - ball.x;
      const dy = mw.y - ball.y;
      const d = Math.hypot(dx, dy);
      if (d > 26 && d < mw.r) {
        const pull = mw.strength / (d * d + 650);
        // Gentle orbital swirl (centripetal + slight tangent)
        const nx = dx / d;
        const ny = dy / d;
        ball.vx += (nx * pull + -ny * pull * 0.32) * subDt;
        ball.vy += (ny * pull + nx * pull * 0.32) * subDt;
      }
    }

    // 5. Upward Hydro-Throat Draft once Barrier is shattered
    if (nearTier < 10) {
      const b = this.barrierByTier.get(nearTier);
      const top = (10 - nearTier) * TIER_H;
      if (b && b.broken && Math.abs(ball.x - 300) < 62 && ball.y > top - 150 && ball.y < top + 70 && ball.vy < -140) {
        ball.vx += (300 - ball.x) * 5.2 * subDt;
        ball.vy -= 1450 * subDt;
        if (ball.vy > -880) ball.vy = Math.max(-920, ball.vy - 950 * subDt);
      }
    }
    // Check lower boundary seam too when exiting upward from tier-1
    if (nearTier >= 2) {
      const prevTier = nearTier - 1;
      const bPrev = this.barrierByTier.get(prevTier);
      const seamY = (10 - prevTier) * TIER_H;
      if (bPrev && bPrev.broken && Math.abs(ball.x - 300) < 62 && ball.y > seamY - 155 && ball.y < seamY + 50 && ball.vy < -140) {
        ball.vx += (300 - ball.x) * 5.2 * subDt;
        ball.vy -= 1450 * subDt;
      }
    }

    // Clamp max velocity + mild drag
    ball.vx *= 0.99985;
    ball.vy *= 0.99985;
    const spd = Math.hypot(ball.vx, ball.vy);
    if (spd > MAX_SPEED) {
      const sc = MAX_SPEED / spd;
      ball.vx *= sc;
      ball.vy *= sc;
    }

    // Advance position
    ball.x += ball.vx * subDt;
    ball.y += ball.vy * subDt;

    // If ball fell back into plunger lane bottom cleanly from start misfire
    if (ball.x > this.m.plunger.laneXMin + 2 && ball.y >= this.m.plunger.restY - 1 && ball.vy >= -40) {
      ball.y = this.m.plunger.restY;
      ball.vy = 0;
      ball.vx = 0;
      ball.x = this.m.plunger.x;
      ball.inPlunger = true;
      return;
    }

    // 6. Collide with Walls
    for (const w of this.m.walls) {
      if (w.tier < minT || w.tier > maxT) continue;
      this.collideSegment(ball, w.x1, w.y1, w.x2, w.y2, 1.5, w.restitution);
    }

    // 7. One-Way Plunger Gate
    for (const g of this.m.oneWayGates) {
      if (g.tier < minT || g.tier > maxT) continue;
      const c = closestPointOnSeg(ball.x, ball.y, g.x1, g.y1, g.x2, g.y2);
      const dx = ball.x - c.x;
      const dy = ball.y - c.y;
      const dist = Math.hypot(dx, dy);
      if (dist < ball.r + 2) {
        // Block only if ball moves OPPOSITE the pass normal (trying to re-enter plunger)
        const vnPass = ball.vx * g.nx + ball.vy * g.ny;
        if (vnPass < 0) {
          this.collideSegment(ball, g.x1, g.y1, g.x2, g.y2, 2, 0.45);
        }
      }
    }

    // 8. Breakable Barriers
    for (const bar of this.m.barriers) {
      if (bar.broken || bar.tier < minT || bar.tier > maxT) continue;
      const halfH = bar.h * 0.5;
      const c = closestPointOnSeg(ball.x, ball.y, bar.x1, bar.y, bar.x2, bar.y);
      const dx = ball.x - c.x;
      const dy = ball.y - c.y;
      const dist = Math.hypot(dx, dy);
      const minD = ball.r + halfH;
      if (dist < minD) {
        const nx = dist > 1e-5 ? dx / dist : 0;
        const ny = dist > 1e-5 ? dy / dist : 1;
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
        ball.x = c.x + nx * minD;
        ball.y = c.y + ny * minD;
        if (vn < 0) {
          ball.vx -= 1.65 * vn * nx;
          ball.vy -= 1.65 * vn * ny;
        }
      }
    }

    // 9. Slingshots
    for (const s of this.m.slingshots) {
      if (s.tier < minT || s.tier > maxT) continue;
      // Check active outer diagonal hypotenuse (ax,ay)-(cx,cy) and passive walls (ax,ay)-(bx,by), (bx,by)-(cx,cy)
      if (this.collideSegment(ball, s.ax, s.ay, s.cx, s.cy, 2, 0.85, s.kick)) {
        this.cb.onSling && this.cb.onSling(s, ball);
      }
      this.collideSegment(ball, s.ax, s.ay, s.bx, s.by, 2, 0.52);
      this.collideSegment(ball, s.bx, s.by, s.cx, s.cy, 2, 0.52);
    }

    // 10. Dynamic Flippers (with one-way upward trapdoor on bottom flippers for Tiers >= 2)
    for (const f of this.m.flippers) {
      if (f.tier < minT || f.tier > maxT) continue;
      // Trapdoor permissive upward ascent on bottom flippers of Tiers 2..10
      if (
        f.role === 'bottom' &&
        f.tier >= 2 &&
        ball.vy < -80 &&
        ball.y >= f.py - 18 &&
        ball.y <= f.py + 60 &&
        Math.abs(ball.x - 300) < 76
      ) {
        if (ball.ascentFlapCooldown <= 0) {
          ball.ascentFlapCooldown = 0.35;
          this.cb.onAscentFlap && this.cb.onAscentFlap(f, ball);
        }
        continue;
      }
      this.collideFlipper(ball, f);
    }

    // 11. Pop Bumpers & Grand Pearl Core
    for (const bmp of this.m.bumpers) {
      if (bmp.tier < minT || bmp.tier > maxT) continue;
      const dx = ball.x - bmp.x;
      const dy = ball.y - bmp.y;
      const dist = Math.hypot(dx, dy);
      const minD = ball.r + bmp.r;
      if (dist < minD) {
        const nx = dist > 1e-5 ? dx / dist : 0;
        const ny = dist > 1e-5 ? dy / dist : -1;
        ball.x = bmp.x + nx * minD;
        ball.y = bmp.y + ny * minD;
        ball.vx = nx * bmp.kick + (Math.random() - 0.5) * 45;
        ball.vy = ny * bmp.kick - 35;
        bmp.hit = 1.0;
        this.cb.onBumperHit && this.cb.onBumperHit(bmp, ball);
      }
    }

    // 12. Rotating Clockwork Gears (Tier 5)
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
        // Tangential velocity from gear spin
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

    // 13. Targets & Bridge Axe Switch
    for (const tgt of this.m.targets) {
      if (tgt.tier < minT || tgt.tier > maxT) continue;
      if (tgt.cooldown > 0) {
        tgt.cooldown = Math.max(0, tgt.cooldown - subDt);
        continue;
      }
      const dx = ball.x - tgt.x;
      const dy = ball.y - tgt.y;
      const dist = Math.hypot(dx, dy);
      const minD = ball.r + tgt.r;
      if (dist < minD) {
        const nx = dist > 1e-5 ? dx / dist : 0;
        const ny = dist > 1e-5 ? dy / dist : 1;
        ball.x = tgt.x + nx * minD;
        ball.y = tgt.y + ny * minD;
        const vn = ball.vx * nx + ball.vy * ny;
        if (vn < 0) {
          ball.vx -= 1.75 * vn * nx;
          ball.vy -= 1.75 * vn * ny;
        }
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

    // 14. Rollover Lanes (Triggers on Pass-Over)
    for (const r of this.m.rollovers) {
      if (r.tier < minT || r.tier > maxT) continue;
      if (r.cooldown > 0) {
        r.cooldown = Math.max(0, r.cooldown - subDt);
        continue;
      }
      const d = Math.hypot(ball.x - r.x, ball.y - r.y);
      if (d < r.r + ball.r * 0.45) {
        r.lit = true;
        r.cooldown = 0.55;
        this.cb.onRollover && this.cb.onRollover(r, ball);
      }
    }

    // 15. Periodic Bubble Vent Geysers
    for (const gy of this.m.geysers) {
      if (gy.tier < minT || gy.tier > maxT) continue;
      const phase = ((this.time + gy.phase) % gy.period) / gy.period;
      gy.activePhase = phase;
      if (ball.geyserCooldown <= 0 && phase < 0.28) {
        const d = Math.hypot(ball.x - gy.x, ball.y - gy.y);
        if (d < gy.r + ball.r * 0.5) {
          ball.vy = Math.min(ball.vy, gy.vyBoost);
          ball.vx += (Math.random() - 0.5) * 90;
          ball.geyserCooldown = 0.45;
          this.cb.onGeyser && this.cb.onGeyser(gy, ball);
        }
      }
    }

    // 16. Magnetic Ejector Saucers
    for (const s of this.m.saucers) {
      if (s.tier < minT || s.tier > maxT || s.cooldown > 0 || ball.saucerCooldown > 0) continue;
      const d = Math.hypot(ball.x - s.x, ball.y - s.y);
      if (d < s.r + 3) {
        ball.saucerState = { saucer: s, timer: s.holdTime };
        ball.vx = 0;
        ball.vy = 0;
        this.cb.onSaucerCapture && this.cb.onSaucerCapture(s, ball);
        return;
      }
    }

    // 17. Glass Booster Tubes
    for (const tube of this.m.tubes) {
      if (tube.tier < minT || tube.tier > maxT || ball.tubeCooldown > 0) continue;
      const d = Math.hypot(ball.x - tube.entry.x, ball.y - tube.entry.y);
      if (d < tube.entry.r + 4) {
        const reqBar = tube.requiresBarrier ? this.barrierByTier.get(tube.requiresBarrier) : null;
        const isOpen = !reqBar || reqBar.broken;
        ball.tubeState = {
          tube,
          spline: isOpen ? tube.exitSplineOpen : tube.spline,
          s: 0,
          speed: isOpen ? 920 : 840,
          exitVx: isOpen ? tube.exitVxOpen : tube.exitVxSealed,
          exitVy: isOpen ? tube.exitVyOpen : tube.exitVySealed,
          open: isOpen,
        };
        ball.vx = 0;
        ball.vy = 0;
        this.cb.onTubeEnter && this.cb.onTubeEnter(tube, ball, isOpen);
        return;
      }
    }

    // 18. Anti-Stuck Watchdog
    if (Math.hypot(ball.vx, ball.vy) < 28 && Math.abs(ball.y - this.m.plunger.restY) > 35) {
      ball.stuckTimer += subDt;
      if (ball.stuckTimer > 1.35) {
        ball.stuckTimer = 0;
        ball.vx += (ball.x < 300 ? 1 : -1) * 190;
        ball.vy -= 360;
      }
    } else {
      ball.stuckTimer = 0;
    }

    // Safety floor clamp for bottom walls on Tier 1 sides
    if (ball.x < 34 + ball.r) {
      ball.x = 34 + ball.r;
      if (ball.vx < 0) ball.vx = -ball.vx * 0.6;
    } else if (ball.x > 574 - ball.r) {
      ball.x = 574 - ball.r;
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
    this.cb.onBarrierCrack && this.cb.onBarrierCrack(bar, ball);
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
      // Tangent vector of flipper swing at radius rad
      const sx = -Math.sin(f.angle) * f.omega * rad;
      const sy = Math.cos(f.angle) * f.omega * rad;

      const rvx = ball.vx - sx;
      const rvy = ball.vy - sy;
      const rvn = rvx * nx + rvy * ny;
      if (rvn < 0) {
        const swinging = Math.abs(f.omega) > 1.5;
        const rest = swinging ? 0.62 : 0.36;
        ball.vx -= (1 + rest) * rvn * nx;
        ball.vy -= (1 + rest) * rvn * ny;
        if (swinging) {
          const upSign = (f.side === 'left' && f.omega < 0) || (f.side === 'right' && f.omega > 0);
          if (upSign) {
            const kickBoost = 190 + c.u * 290;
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
      if (a.tubeState || a.saucerState || a.inPlunger) continue;
      for (let j = i + 1; j < this.balls.length; j++) {
        const b = this.balls[j];
        if (b.tubeState || b.saucerState || b.inPlunger) continue;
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
