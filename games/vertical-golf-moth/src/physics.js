// 480 Hz Sub-Stepped 2.5D Continuous Pinball Physics Engine — Solaris Cathedral
// Handles two elevation layers (z = 0 playfield deck, z = 1 elevated ramps & brass wireforms),
// 40 dynamic flippers, swept capsules, physical drop-target banks, high-speed spinners,
// Newton's cradle captive balls, bash toys, diverters, VUK scoops, kickback, saver posts,
// lane-change rollovers, breakable crystal barriers, and displacement-window anti-stuck watchdog.

import { yToTier, TIER_H, PLAYFIELD_CX } from './levels.js';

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
      const pos = {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      };
      const tx = b.x - a.x;
      const ty = b.y - a.y;
      const tl = Math.max(1e-5, Math.hypot(tx, ty));
      return { x: pos.x, y: pos.y, dx: tx / tl, dy: ty / tl };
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

    for (const b of machine.barriers) this.barrierByTier.set(b.tier, b);
    for (const wf of machine.wireforms) this.wireformById.set(wf.id, wf);
    for (const dv of machine.diverters) this.diverterById.set(dv.id, dv);
    for (const sp of machine.saverPosts) this.saverByTier.set(sp.tier, sp);

    this.leftActive = false;
    this.rightActive = false;
    this.plungerCharge = 0;
    this.plungerCharging = false;
    this.nudgeCooldown = 0;
    this.skillShotTimer = 0;
    this.time = 0;
    this.hitstop = 0;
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
      r: this.m.ballR,
      tier: 1,
      peakTier: 1,
      inPlunger: true,
      rampState: null,
      wireformState: null,
      tunnelState: null,
      rampCooldown: 0,
      tunnelCooldown: 0,
      saucerState: null,
      saucerCooldown: 0,
      ascentFlapCooldown: 0,
      tee: null,
      cupState: null,
      cupCooldown: 0,
      hazardCooldown: 0,
      inSand: false,
      removeMe: false,
      lastStrikeKey: '',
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

  spawnBallAtTee(x, y, tier) {
    const b = {
      id: Math.random().toString(36).slice(2, 8),
      x, y, vx: 0, vy: 0,
      z: 0,
      r: this.m.ballR,
      tier,
      peakTier: tier,
      inPlunger: false,
      rampState: null,
      wireformState: null,
      tunnelState: null,
      rampCooldown: 0,
      tunnelCooldown: 0,
      saucerState: null,
      saucerCooldown: 0,
      ascentFlapCooldown: 0,
      tee: { x, y },
      cupState: null,
      cupCooldown: 0,
      hazardCooldown: 0,
      inSand: false,
      removeMe: false,
      lastStrikeKey: '',
      anchorX: x,
      anchorY: y,
      anchorTime: 0,
      trail: [],
      glowColor: '#ffffff',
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
      r: this.m.ballR,
      tier: yToTier(y),
      peakTier: 10,
      inPlunger: false,
      rampState: null,
      wireformState: null,
      tunnelState: null,
      rampCooldown: 0.45,
      tunnelCooldown: 0.45,
      saucerState: null,
      saucerCooldown: 0.45,
      ascentFlapCooldown: 0,
      tee: null,
      cupState: null,
      cupCooldown: 0,
      hazardCooldown: 0,
      inSand: false,
      removeMe: false,
      lastStrikeKey: '',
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
      if (ball.tee) {
        ball.vy = -(1000 + charge * 430);
        ball.vx = (PLAYFIELD_CX - ball.x) * 0.30;
        ball.tee = null;
        ball.anchorX = ball.x;
        ball.anchorY = ball.y;
        ball.anchorTime = 0;
        launched = true;
        this.cb.onLaunch && this.cb.onLaunch(charge, ball);
        continue;
      }
      if (ball.inPlunger || (ball.x > this.m.plunger.laneXMin && ball.y > this.m.plunger.restY - 40)) {
        ball.vy = -(1040 + charge * 400);
        ball.vx = -6;
        ball.inPlunger = false;
        ball.anchorX = ball.x;
        ball.anchorY = ball.y;
        ball.anchorTime = 0;
        launched = true;
        this.cb.onLaunch && this.cb.onLaunch(charge, ball);
      }
    }
    if (launched) {
      this.skillShotTimer = 3.6;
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
    }
    for (const cup of this.m.cups || []) {
      if (cup.cooldown > 0) cup.cooldown = Math.max(0, cup.cooldown - dt);
      if (cup.wobble > 0) cup.wobble = Math.max(0, cup.wobble - dt * 2.6);
    }
    for (const kb of this.m.kickbacks) {
      if (kb.flash > 0) kb.flash = Math.max(0, kb.flash - dt * 4);
    }
    for (const toy of this.m.bashToys) {
      if (toy.recoil > 0) toy.recoil = Math.max(0, toy.recoil - dt * 4.5);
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
      b.trail.push({ x: b.x, y: b.y, z: b.z });
      if (b.trail.length > 22) b.trail.shift();

      const newTier = yToTier(b.y);
      if (newTier !== b.tier) {
        const up = newTier > b.tier;
        b.tier = newTier;
        if (newTier > b.peakTier) b.peakTier = newTier;
        // Activate 6s Center Brass Saver Post on Tiers 2..10 when entering a tier
        if (newTier >= 2) {
          const saver = this.saverByTier.get(newTier);
          if (saver) {
            saver.timer = 9.0;
            saver.active = true;
          }
        }
        this.cb.onTierChange && this.cb.onTierChange(newTier, up, b);
      }

      if (b.removeMe) {
        this.balls.splice(i, 1);
        continue;
      }
      // Golf drain: the ball fell through this hole's drain gap (bottom strip of its own tier)
      const holeTopY = (10 - b.tier) * TIER_H;
      if (!b.tee && !b.inPlunger && b.y > holeTopY + TIER_H - 8) {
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
      // Gravity pulls captive orb gently down toward s=24 rest bumper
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
      if (active && !f.wasActive) f.swingSeq = (f.swingSeq || 0) + 1;
      f.wasActive = active;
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
      ball.rampCooldown = 0.45;
      return;
    }
    ball.wireformState = { wf, s: 0, speed: 590 };
    ball.z = 1;
    ball.vx = 0;
    ball.vy = 0;
    this.cb.onWireformEnter && this.cb.onWireformEnter(wf, ball);
  }

  stepBall(ball, subDt) {
    if (ball.rampCooldown > 0) ball.rampCooldown = Math.max(0, ball.rampCooldown - subDt);
    if (ball.tunnelCooldown > 0) ball.tunnelCooldown = Math.max(0, ball.tunnelCooldown - subDt);
    if (ball.saucerCooldown > 0) ball.saucerCooldown = Math.max(0, ball.saucerCooldown - subDt);
    if (ball.ascentFlapCooldown > 0) ball.ascentFlapCooldown = Math.max(0, ball.ascentFlapCooldown - subDt);
    if (ball.cupCooldown > 0) ball.cupCooldown = Math.max(0, ball.cupCooldown - subDt);
    if (ball.hazardCooldown > 0) ball.hazardCooldown = Math.max(0, ball.hazardCooldown - subDt);

    // G0. Sinking into THE CUP — ball spirals down, then the hole is complete
    if (ball.cupState) {
      const cs = ball.cupState;
      cs.timer -= subDt;
      ball.x += (cs.cup.x - ball.x) * Math.min(1, subDt * 13);
      ball.y += (cs.cup.y - ball.y) * Math.min(1, subDt * 13);
      ball.vx = 0;
      ball.vy = 0;
      ball.z = -0.45 * (1 - Math.max(0, cs.timer) / 0.8);
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;
      if (cs.timer <= 0) {
        const cup = cs.cup;
        ball.cupState = null;
        ball.removeMe = true;
        this.cb.onCupSink && this.cb.onCupSink(cup, ball);
      }
      return;
    }

    // G0b. Resting on the tee — pinned until the player launches the tee shot
    if (ball.tee) {
      ball.x = ball.tee.x;
      ball.y = ball.tee.y + this.plungerCharge * 12;
      ball.vx = 0;
      ball.vy = 0;
      ball.z = 0;
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;
      return;
    }

    // 0. Traveling Below Playfield Inside Subterranean Tunnel
    if (ball.tunnelState) {
      const ts = ball.tunnelState;
      const tun = ts.tunnel;
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;

      if (ts.phase === 'drop') {
        ts.timer -= subDt;
        ball.x += (tun.entry.x - ball.x) * Math.min(1, subDt * 18);
        ball.y += (tun.entry.y - ball.y) * Math.min(1, subDt * 18);
        ball.z = clamp(-(1 - ts.timer / 0.22), -1, 0);
        if (ts.timer <= 0) {
          ts.phase = 'travel';
          ts.s = 0;
          ball.z = -1;
        }
      } else if (ts.phase === 'travel') {
        ts.s += ts.speed * subDt;
        const pos = evalSplineAtS(tun.spline, ts.s);
        ball.vx = (pos.x - ball.x) / subDt;
        ball.vy = (pos.y - ball.y) / subDt;
        ball.x = pos.x;
        ball.y = pos.y;
        ball.z = -1;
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
        if (ts.timer <= 0) {
          ball.tunnelState = null;
          ball.z = 0;
          ball.vx = tun.ejectVx;
          ball.vy = tun.ejectVy;
          ball.tunnelCooldown = 0.7;
          ball.saucerCooldown = 0.45;
          this.cb.onTunnelExit && this.cb.onTunnelExit(tun, ball);
        }
      }
      return;
    }

    // 1. Inside Elevated Acrylic Ramp or Glass Pneumatic Tube
    if (ball.rampState) {
      const st = ball.rampState;
      if (st.rejecting) {
        st.vs -= 860 * subDt;
        st.s += st.vs * subDt;
        const pos = evalSplineAtS(st.spline, Math.max(0, st.s));
        ball.vx = pos.dx * st.vs;
        ball.vy = pos.dy * st.vs;
        ball.x = pos.x;
        ball.y = pos.y;
        ball.z = clamp(st.s / 95, 0, 0.85);
        if (st.s <= 0) {
          ball.rampState = null;
          ball.z = 0;
          ball.vx = -st.ramp.dirX * 260;
          ball.vy = Math.max(240, -st.ramp.dirY * 260);
          ball.rampCooldown = 0.55;
          this.cb.onRampReject && this.cb.onRampReject(st.ramp, ball);
        }
        return;
      }

      st.s += st.speed * subDt;
      const pos = evalSplineAtS(st.spline, st.s);
      ball.vx = (pos.x - ball.x) / subDt;
      ball.vy = (pos.y - ball.y) / subDt;
      ball.x = pos.x;
      ball.y = pos.y;
      ball.z = clamp(st.s / 85, 0.05, 1.0);
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;

      if (st.s >= st.spline.length) {
        const ramp = st.ramp;
        ball.rampState = null;
        if (st.diverter) {
          st.diverter.state = 1 - st.diverter.state;
          this.cb.onDiverterToggle && this.cb.onDiverterToggle(st.diverter);
        }

        if (st.open && ramp.toTier > ramp.tier) {
          // Launched upward into next tier!
          ball.z = 0;
          ball.vx = ramp.exitVxOpen;
          ball.vy = ramp.exitVyOpen;
          ball.rampCooldown = 0.45;
          this.cb.onRampComplete && this.cb.onRampComplete(ramp, ball, true);
        } else {
          // Sealed barrier crack +/or return via elevated Brass Wireform Habitrail!
          if (!st.open && ramp.requiresBarrier && ramp.crackOnSealed > 0) {
            const reqBar = this.barrierByTier.get(ramp.requiresBarrier);
            if (reqBar && !reqBar.broken) {
              this.damageBarrier(reqBar, ramp.crackOnSealed, ball);
            }
          }
          this.cb.onRampComplete && this.cb.onRampComplete(ramp, ball, st.open);
          if (ramp.wireformId) {
            this.enterWireform(ball, ramp.wireformId);
          } else {
            ball.z = 0;
            ball.vx = ramp.exitVxOpen ?? -340;
            ball.vy = ramp.exitVyOpen ?? 200;
            ball.rampCooldown = 0.45;
          }
        }
      }
      return;
    }

    // 2. Gliding on Elevated Dual-Rail Brass Wireform Habitrail
    if (ball.wireformState) {
      const ws = ball.wireformState;
      ws.s += ws.speed * subDt;
      const pos = evalSplineAtS(ws.wf.spline, ws.s);
      ball.vx = (pos.x - ball.x) / subDt;
      ball.vy = (pos.y - ball.y) / subDt;
      ball.x = pos.x;
      ball.y = pos.y;
      const frac = ws.s / Math.max(1, ws.wf.spline.length);
      ball.z = frac < 0.88 ? 1.0 : clamp((1 - frac) / 0.12, 0, 1);
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;

      if (ws.s >= ws.wf.spline.length) {
        ball.wireformState = null;
        ball.z = 0;
        ball.vx = ws.wf.exitVx;
        ball.vy = ws.wf.exitVy;
        ball.rampCooldown = 0.4;
        this.cb.onWireformExit && this.cb.onWireformExit(ws.wf, ball);
      }
      return;
    }

    // 3. Inside Sunken VUK Scoop
    if (ball.saucerState) {
      const sc = ball.saucerState;
      sc.timer -= subDt;
      ball.x += (sc.saucer.x - ball.x) * Math.min(1, subDt * 18);
      ball.y += (sc.saucer.y - ball.y) * Math.min(1, subDt * 18);
      ball.vx = 0;
      ball.vy = 0;
      ball.z = 0;
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;
      if (sc.timer <= 0) {
        const saucer = sc.saucer;
        saucer.cooldown = 0.85;
        ball.saucerState = null;
        ball.saucerCooldown = 0.65;
        this.cb.onSaucerEject && this.cb.onSaucerEject(saucer, ball);
        if (saucer.wireformId) {
          this.enterWireform(ball, saucer.wireformId);
        } else {
          ball.x = saucer.x + Math.sign(saucer.ejectVx) * 6;
          ball.y = saucer.y - 10;
          ball.vx = saucer.ejectVx;
          ball.vy = saucer.ejectVy;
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
      ball.anchorX = ball.x;
      ball.anchorY = ball.y;
      ball.anchorTime = 0;
      return;
    }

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

    // 6. Upward Cathedral Draft once Crystal Barrier is Shattered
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

    // Return to plunger rest if weak launch falls straight back in lane
    if (ball.x > this.m.plunger.laneXMin + 2 && ball.y >= this.m.plunger.restY - 2 && ball.vy >= -40) {
      ball.y = this.m.plunger.restY;
      ball.vy = 0;
      ball.vx = 0;
      ball.x = this.m.plunger.x;
      ball.inPlunger = true;
      return;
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
        // Faceted prism roof gently sheds balls off the top ridge so zero flat-ledge stalls occur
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
        this.cb.onSling && this.cb.onSling(s, ball);
      }
      this.collideSegment(ball, s.ax, s.ay, s.bx, s.by, 2.5, 0.55);
      this.collideSegment(ball, s.bx, s.by, s.cx, s.cy, 2.5, 0.55);
    }

    // 12. Dynamic Flippers + Upward Trapdoor (Tiers 2..10 bottom flippers pass rising balls cleanly)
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

    // 13. Pop Bumpers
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
        ball.vx = nx * bmp.kick + (Math.random() - 0.5) * 40;
        ball.vy = ny * bmp.kick - 30;
        bmp.hit = 1.0;
        this.cb.onBumperHit && this.cb.onBumperHit(bmp, ball);
      }
    }

    // 14. Centerpiece 3D Bash Toys
    for (const toy of this.m.bashToys) {
      if (toy.tier < minT || toy.tier > maxT) continue;
      if (this.collideCircle(ball, toy.x, toy.y, toy.r, 0.85, 290)) {
        toy.recoil = 1.0;
        if (toy.swingAngle !== undefined) {
          toy.swingAngle = (ball.vx >= 0 ? 1 : -1) * 0.42;
        }
        toy.hits++;
        if (toy.damageBarrier) {
          const bar = this.barrierByTier.get(toy.tier);
          if (bar && !bar.broken && toy.hits % Math.max(1, Math.floor(toy.hitsNeeded / 2)) === 0) {
            this.damageBarrier(bar, 1, ball);
          }
        }
        this.cb.onBashToy && this.cb.onBashToy(toy, ball);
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
      // Side guide rails keeping free ball cleanly in front approach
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
        // Separate free ball back away from captive ball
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

    // 18. Standup Targets & Bridge Axe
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

    // 19. High-Speed Orbit Spinners (Pass-Through)
    for (const sp of this.m.spinners) {
      if (sp.tier < minT || sp.tier > maxT || sp.hitCooldown > 0) continue;
      const c = closestPointOnSeg(ball.x, ball.y, sp.x1, sp.y1, sp.x2, sp.y2);
      if (Math.hypot(ball.x - c.x, ball.y - c.y) < ball.r + 3) {
        const spMag = Math.hypot(ball.vx, ball.vy);
        if (spMag > 90) {
          sp.omega += clamp(spMag * 0.095, 14, 72) * (ball.vy <= 0 ? 1 : -1);
          sp.hitCooldown = 0.14;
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

    // 22. Subterranean Tunnels & Sunken VUK Kickout Scoops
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
      if (Math.hypot(ball.x - s.x, ball.y - s.y) < s.r + 3) {
        ball.saucerState = { saucer: s, timer: s.holdTime };
        ball.vx = 0;
        ball.vy = 0;
        this.cb.onSaucerCapture && this.cb.onSaucerCapture(s, ball);
        return;
      }
    }

    // G1. THE CUP — soft arrivals drop; hot arrivals LIP OUT off the rim
    for (const cup of this.m.cups || []) {
      if (cup.tier < minT || cup.tier > maxT || Math.abs(ball.z) > 0.2) continue;
      const dx = ball.x - cup.x;
      const dy = ball.y - cup.y;
      const dist = Math.hypot(dx, dy);
      const spd = Math.hypot(ball.vx, ball.vy);
      const captureR = cup.r + ball.r + 35;
      if (dist < captureR && dist > 1e-4 && spd < cup.lipSpeed * 1.9) {
        // The cup's gentle gravity well: a dying ball gets drawn in
        const pull = 900 * (1 - dist / captureR);
        ball.vx += (-dx / dist) * pull * subDt;
        ball.vy += (-dy / dist) * pull * subDt;
      }
      if (dist < cup.r + 4 && ball.cupCooldown <= 0) {
        if (spd <= cup.lipSpeed) {
          ball.cupState = { cup, timer: 0.8 };
          ball.cupCooldown = 1.2;
          ball.vx = 0;
          ball.vy = 0;
          cup.wobble = 0.7;
          this.cb.onCupCapture && this.cb.onCupCapture(cup, ball);
          return;
        }
        // LIP OUT — rim bounce + tangential swirl so it visibly rims around the edge
        this.collideCircle(ball, cup.x, cup.y, cup.r * 0.42, 0.72, 40);
        const nx = dist > 1e-4 ? dx / dist : 0;
        const ny = dist > 1e-4 ? dy / dist : -1;
        ball.vx += -ny * 130;
        ball.vy += nx * 130;
        ball.cupCooldown = 0.55;
        cup.wobble = 1.0;
        this.cb.onCupLipOut && this.cb.onCupLipOut(cup, ball, spd);
      }
    }

    // G2. Hazards — water re-drops tee-side with a penalty (game counts it); sand strangles speed
    let inSandNow = false;
    for (const hz of this.m.hazards || []) {
      if (hz.tier < minT || hz.tier > maxT || Math.abs(ball.z) > 0.2) continue;
      const ex = (ball.x - hz.x) / hz.rx;
      const ey = (ball.y - hz.y) / hz.ry;
      if (ex * ex + ey * ey >= 1) continue;
      if (hz.kind === 'water') {
        // A ball carrying over the pond at speed flies free; only a dying ball drops in
        if (ball.hazardCooldown <= 0 && Math.hypot(ball.vx, ball.vy) <= 620) {
          ball.x = hz.dropX;
          ball.y = hz.dropY;
          ball.vx = 0;
          ball.vy = 70;
          ball.hazardCooldown = 1.4;
          ball.anchorX = ball.x;
          ball.anchorY = ball.y;
          ball.anchorTime = 0;
          this.cb.onWaterHazard && this.cb.onWaterHazard(hz, ball);
        }
      } else if (hz.kind === 'sand') {
        inSandNow = true;
        const damp = Math.exp(-2.4 * subDt);
        ball.vx *= damp;
        ball.vy *= damp;
        if (!ball.inSand) this.cb.onSandEnter && this.cb.onSandEnter(hz, ball);
      }
    }
    ball.inSand = inSandNow;

    // 23. Velocity-Gated Elevated Acrylic Ramps & Pneumatic Glass Tubes
    for (const ramp of this.m.ramps) {
      if (ramp.tier < minT || ramp.tier > maxT || ball.rampCooldown > 0) continue;
      const d = Math.hypot(ball.x - ramp.entry.x, ball.y - ramp.entry.y);
      if (d < ramp.entry.r + 18) {
        const forward = ball.vx * ramp.dirX + ball.vy * ramp.dirY;
        if (forward < 105) continue;

        const reqBar = ramp.requiresBarrier ? this.barrierByTier.get(ramp.requiresBarrier) : null;
        const div = ramp.diverterId ? this.diverterById.get(ramp.diverterId) : null;
        const isOpen = (!reqBar || reqBar.broken) && (!div || div.state === 0);

        if (ramp.tier === 1 && this.skillShotTimer > 0) {
          this.skillShotTimer = 0;
          this.cb.onSkillShot && this.cb.onSkillShot(ball);
        }

        if (forward < ramp.minSpeed) {
          // Weak shot gravity rollback
          ball.rampState = {
            ramp,
            spline: ramp.spline,
            s: 2,
            vs: Math.max(240, forward * 0.9),
            rejecting: true,
          };
          ball.vx = 0;
          ball.vy = 0;
          return;
        }

        ball.rampState = {
          ramp,
          spline: isOpen ? ramp.exitSplineOpen : ramp.spline,
          s: 0,
          speed: Math.max(isOpen ? 1100 : 980, forward * 1.0),
          open: isOpen,
          diverter: div,
          rejecting: false,
        };
        ball.vx = 0;
        ball.vy = 0;
        this.cb.onRampEnter && this.cb.onRampEnter(ramp, ball, isOpen);
        return;
      }
    }

    // 24. Displacement-Window Anti-Stuck Watchdog (catches both stopped & vibrating trapped balls)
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
        if (swinging) {
          const upSignHit = (f.side === 'left' && f.omega < 0) || (f.side === 'right' && f.omega > 0);
          if (upSignHit) {
            const key = `${f.id}:${f.swingSeq || 0}`;
            if (ball.lastStrikeKey !== key) {
              ball.lastStrikeKey = key;
              this.cb.onFlipperStrike && this.cb.onFlipperStrike(ball, f);
            }
          }
        }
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
