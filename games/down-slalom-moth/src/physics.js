// DOWN SLALOM — descent physics.
// The pinball engine inverted: gravity is the engine (+y, downhill),
// the flippers became edges — carve left/right to turn and bleed speed,
// hold both for a hockey-stop brake. Segment/circle collision style and
// fixed-substep integration follow the Abyssal Citadel physics module.

import { WORLD_W, EDGE_L, EDGE_R, CRASH_SPEED, MISS_PENALTY, CRASH_PENALTY, sectionAt } from './levels.js';

const GRAV = 1180;          // px/s^2 down the fall line
const MAX_SPEED = 1240;     // soft terminal velocity
const CARVE_ACCEL = 1750;   // lateral edge bite
const CARVE_DRAG = 0.85;    // extra drag while carving (bleeds speed)
const BASE_DRAG = 0.32;
const BRAKE_DRAG = 3.4;     // hockey stop
const SKIER_R = 13;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export class Descent {
  constructor(course, cb = {}) {
    this.course = course;
    this.cb = cb;
    this.reset();
  }

  reset() {
    this.x = WORLD_W / 2; this.y = this.course.startY;
    this.vx = 0; this.vy = 0;
    this.carve = 0;            // -1 left, 0 none, +1 right (smoothed)
    this.braking = false;
    this.moving = false;       // timer starts on first motion
    this.crashed = false;
    this.finished = false;
    this.sectionIdx = 0;
    this.speed = 0;
    this.spray = 0;            // 0..1 spray intensity for renderer/audio
  }

  get section() { return sectionAt(this.course, this.y); }

  step(dt, input) {
    if (this.crashed || this.finished) { this.spray = Math.max(0, this.spray - dt * 2); return; }
    const sec = this.section;
    const prevY = this.y, prevX = this.x;

    // --- steering: carve target from input
    let carveTarget = 0;
    if (input.left && !input.right) carveTarget = -1;
    if (input.right && !input.left) carveTarget = 1;
    this.braking = !!(input.left && input.right);
    this.carve += (carveTarget - this.carve) * Math.min(1, dt * 10);

    // --- forces
    this.vy += GRAV * sec.grav * dt;
    if (carveTarget !== 0) {
      this.vx += carveTarget * CARVE_ACCEL * sec.grip * dt;
      // a carve also pulls some downhill speed into the turn (bleed)
      this.vy -= Math.abs(this.vx) * 0.12 * dt * 8 * sec.grip;
    }
    // drag: base + carve scrub (scaled by grip — ice scrubs less) + brake
    let drag = BASE_DRAG + Math.abs(this.carve) * CARVE_DRAG * sec.grip;
    if (this.braking) drag = BRAKE_DRAG;
    const d = Math.exp(-drag * dt);
    this.vx *= d; this.vy *= Math.exp(-(this.braking ? BRAKE_DRAG : BASE_DRAG + Math.abs(this.carve) * CARVE_DRAG * sec.grip * 0.55) * dt);

    // integrate (substeps for fast descents)
    const steps = Math.max(1, Math.ceil((Math.hypot(this.vx, this.vy) * dt) / 9));
    const sdt = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.x += this.vx * sdt;
      this.y += this.vy * sdt;
      this.collide();
    }
    // terminal velocity (soft)
    const sp = Math.hypot(this.vx, this.vy);
    if (sp > MAX_SPEED) { const k = MAX_SPEED / sp; this.vx *= k; this.vy *= k; }
    this.speed = Math.hypot(this.vx, this.vy);
    if (!this.moving && this.y > this.course.startY + 26) { this.moving = true; this.cb.onStart && this.cb.onStart(); }

    // spray intensity: carving hard or fast = rooster tail
    const target = clamp(Math.abs(this.carve) * clamp(this.speed / 620, 0, 1) + (this.braking ? 0.7 : 0), 0, 1);
    this.spray += (target - this.spray) * Math.min(1, dt * 8);

    // --- gates: crossed the gate line this step?
    for (const g of this.course.allGates) {
      if (g.state !== 'pending') continue;
      if (prevY < g.y && this.y >= g.y) {
        const t = (g.y - prevY) / Math.max(1e-6, this.y - prevY);
        const crossX = prevX + (this.x - prevX) * t;
        if (Math.abs(crossX - g.cx) <= g.halfW) {
          g.state = 'clean';
          this.cb.onGateClean && this.cb.onGateClean(g, this);
        } else {
          g.state = 'missed';
          this.cb.onGateMiss && this.cb.onGateMiss(g, this);
        }
      }
    }

    // --- near misses on trees/rocks
    for (const s of this.course.sections) {
      if (Math.abs(s.y0 - this.y) > 2400 && Math.abs(s.y1 - this.y) > 2400) continue;
      for (const arr of [s.trees, s.rocks]) for (const o of arr) {
        if (o.nearMissed) continue;
        const dist = Math.hypot(o.x - this.x, o.y - this.y);
        if (dist < o.r + SKIER_R + 30 && dist > o.r + SKIER_R + 2 && this.speed > 420) {
          o.nearMissed = true;
          this.cb.onNearMiss && this.cb.onNearMiss(o, this);
        }
      }
    }

    // --- section boundaries: arrive hot = crash into the netting
    const secNow = this.section;
    if (secNow.idx !== this.sectionIdx) {
      const crossed = this.course.sections[this.sectionIdx];
      if (this.speed > CRASH_SPEED && crossed) {
        this.crashed = true;
        this.crashSection = secNow; // the section we were entering too hot
        this.cb.onCrash && this.cb.onCrash(crossed, this);
        return;
      }
      this.sectionIdx = secNow.idx;
      this.cb.onSection && this.cb.onSection(secNow);
    }

    // --- finish
    if (this.y >= this.course.finishY) {
      this.finished = true;
      this.cb.onFinish && this.cb.onFinish(this);
    }
  }

  collide() {
    // snowbank edges
    if (this.x < EDGE_L + SKIER_R) { this.x = EDGE_L + SKIER_R; this.vx = Math.abs(this.vx) * 0.35; this.vy *= 0.92; }
    if (this.x > EDGE_R - SKIER_R) { this.x = EDGE_R - SKIER_R; this.vx = -Math.abs(this.vx) * 0.35; this.vy *= 0.92; }
    // trees & rocks (circles)
    const sec = this.section;
    for (const arr of [sec.trees, sec.rocks]) for (const o of arr) {
      const dx = this.x - o.x, dy = this.y - o.y;
      const rr = o.r + SKIER_R;
      const d2 = dx * dx + dy * dy;
      if (d2 < rr * rr && d2 > 0.01) {
        const dist = Math.sqrt(d2), nx = dx / dist, ny = dy / dist;
        this.x = o.x + nx * rr; this.y = o.y + ny * rr;
        const vn = this.vx * nx + this.vy * ny;
        if (vn < 0) { this.vx -= 1.55 * vn * nx; this.vy -= 1.55 * vn * ny; }
        this.vx *= 0.62; this.vy *= 0.62;
        this.cb.onObstacleHit && this.cb.onObstacleHit(o, this);
      }
    }
    // gate poles (small circles at each end of a pending/crossed gate)
    for (const g of this.course.allGates) {
      if (Math.abs(g.y - this.y) > 40) continue;
      for (const px of [g.cx - g.halfW, g.cx + g.halfW]) {
        const dx = this.x - px, dy = this.y - g.y;
        const rr = 6 + SKIER_R, d2 = dx * dx + dy * dy;
        if (d2 < rr * rr && d2 > 0.01) {
          const dist = Math.sqrt(d2), nx = dx / dist, ny = dy / dist;
          this.x = px + nx * rr; this.y = g.y + ny * rr;
          const vn = this.vx * nx + this.vy * ny;
          if (vn < 0) { this.vx -= 1.4 * vn * nx; this.vy -= 1.4 * vn * ny; }
          this.vx *= 0.7; this.vy *= 0.7;
        }
      }
    }
  }

  // After a crash pause: back to the start ledge of the section you
  // were entering when you hit the netting.
  resetToSectionStart() {
    const s = this.crashSection || this.section;
    this.x = WORLD_W / 2; this.y = s.y0 + 30;
    this.vx = 0; this.vy = 60;
    this.sectionIdx = s.idx;
    this.crashed = false;
    this.carve = 0;
  }
}

export { MISS_PENALTY, CRASH_PENALTY };
