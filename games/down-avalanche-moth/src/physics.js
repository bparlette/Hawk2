// AVALANCHE — Descent Physics + THE CHASE LINE
// Inverted from the Solaris Cathedral engine: gravity is the engine, the skill is
// braking and line choice. Sub-stepped circle/segment collision, carve steering,
// snowplow braking, gate walls with threadable gaps, and the avalanche front —
// a roiling snow line whose pace is a function of YOUR pace.

import { yToSection, SECTION_H, GATES } from './levels.js';

const GRAVITY = 800;          // pulls the boarder DOWN-slope (+y)
const MAX_SPEED = 1280;
const SUBSTEPS = 6;
const FRONT_START = -360;     // front begins above the summit start
const FRONT_MAX_GAP = 860;    // rubber-band: the front never falls further behind
const CLOSE_CALL_DIST = 36;   // pass this close to an obstacle edge = threading it
const CLOSE_CALL_MIN_SPEED = 330;
const CLOSE_CALL_FRONT_MAX = 430; // the front must be near for it to count as style

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

function closestPointOnSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-8) return { x: x1, y: y1, u: 0 };
  const u = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
  return { x: x1 + u * dx, y: y1 + u * dy, u };
}

export class DescentWorld {
  constructor(world, callbacks = {}) {
    this.w = world;
    this.cb = callbacks;
    this.time = 0;
    this.reset();
  }

  reset(whiteout = false) {
    const s = this.w.start;
    this.boarder = {
      x: s.x, y: s.y, vx: 0, vy: 0, r: this.w.boarderR,
      section: 1, lean: 0, crashed: 0, trail: [],
      anchorX: s.x, anchorY: s.y, anchorTime: 0,
    };
    this.whiteout = !!whiteout;
    this.frontY = FRONT_START;
    this.frontSpeed = 0;
    this.stallTime = 0;
    this.runTime = 0;
    this.finished = false;
    this.finishTime = 0;
    this.closeCalls = 0;
    this.chain = 0;
    this.chainTimer = 0;
    this.bestChain = 0;
    this.wipeouts = 0;
    this.gatesPassed = new Set();
    this.bellRung = false;
    this.obstacleState = new Map(); // obstacle idx -> {passed:boolean, wasNear}
    this.input = { left: false, right: false, brake: false };
  }

  setInputs(inp) { this.input = { ...this.input, ...inp }; }

  get gap() { return this.boarder.y - this.frontY; }

  sectionStartY(section) { return (section - 1) * SECTION_H + 110; }

  wipeout() {
    const b = this.boarder;
    this.wipeouts++;
    this.chain = 0;
    this.chainTimer = 0;
    const sec = b.section;
    b.x = this.w.cx;
    b.y = this.sectionStartY(sec);
    b.vx = 0; b.vy = 0;
    b.trail = [];
    this.frontY = b.y - 360;
    this.stallTime = 0;
    this.cb.onWipeout && this.cb.onWipeout(sec, this.wipeouts);
  }

  step(frameDt) {
    const dt = Math.min(frameDt, 1 / 30);
    this.time += dt;
    if (!this.finished) this.runTime += dt;
    if (this.chainTimer > 0) {
      this.chainTimer -= dt;
      if (this.chainTimer <= 0) this.chain = 0;
    }

    const subDt = dt / SUBSTEPS;
    for (let i = 0; i < SUBSTEPS; i++) this.stepBoarder(subDt);
    this.stepFront(dt);

    const b = this.boarder;
    b.trail.push({ x: b.x, y: b.y });
    if (b.trail.length > 26) b.trail.shift();

    const newSection = yToSection(b.y);
    if (newSection !== b.section) {
      const prev = b.section;
      b.section = newSection;
      this.cb.onSectionChange && this.cb.onSectionChange(newSection, prev);
    }

    // Church bell: passing the church (section 3, near its y) rings it once per run
    if (!this.bellRung && b.section === 3 && b.y > (3 - 1) * SECTION_H + 300) {
      this.bellRung = true;
      this.cb.onBell && this.cb.onBell(b);
    }

    // Finish: cross into the valley safe zone
    if (!this.finished && b.y >= this.w.finishY) {
      this.finished = true;
      this.finishTime = this.runTime;
      this.cb.onFinish && this.cb.onFinish({
        time: this.runTime, closeCalls: this.closeCalls,
        bestChain: this.bestChain, wipeouts: this.wipeouts, whiteout: this.whiteout,
      });
    }

    // THE CHASE LINE touches you = wiped out
    if (!this.finished && this.frontY >= b.y - 8) {
      this.wipeout();
    }
  }

  // The front's pace is set by your pace:
  //  - carving fast: it tracks only ~84% of your downward speed -> the gap GROWS
  //  - stalling: a catch-up term ramps in -> the gap SHRINKS until it takes you
  //  - rubber band: beyond FRONT_MAX_GAP it surges to hold the cap
  stepFront(dt) {
    if (this.finished) { this.frontSpeed = 0; return; }
    const b = this.boarder;
    const speed = Math.hypot(b.vx, b.vy);
    const downSpeed = Math.max(0, b.vy);
    if (speed < 130) this.stallTime += dt; else this.stallTime = Math.max(0, this.stallTime - dt * 2.2);

    const base = downSpeed * 0.84 + 14;
    const stallCatch = this.stallTime > 0.35
      ? Math.min(300, (this.stallTime - 0.35) * 130)
      : 0;
    let v = Math.max(base, 46 + stallCatch);
    const gap = this.gap;
    if (gap > FRONT_MAX_GAP) v = Math.max(v, downSpeed + (gap - FRONT_MAX_GAP) * 0.6);
    if (this.whiteout) v *= 1.35;
    this.frontSpeed = v;
    this.frontY += v * dt;
  }

  stepBoarder(subDt) {
    const b = this.boarder;
    const inp = this.input;

    // Gravity: the engine
    b.vy += GRAVITY * subDt;

    // Carve steering: lateral push + a bite of extra downhill drive on the edge
    const carve = 660;
    if (inp.left) { b.vx -= carve * subDt; b.vy += 130 * subDt; }
    if (inp.right) { b.vx += carve * subDt; b.vy += 130 * subDt; }
    b.lean += (((inp.left ? -1 : 0) + (inp.right ? 1 : 0)) * 0.55 - b.lean) * Math.min(1, subDt * 10);

    // Snowplow brake: strong drag both axes
    if (inp.brake) {
      const damp = Math.exp(-2.6 * subDt);
      b.vx *= damp; b.vy *= damp;
    }

    // Snow drag
    b.vx *= Math.exp(-0.32 * subDt);
    b.vy *= Math.exp(-0.06 * subDt);

    const spd = Math.hypot(b.vx, b.vy);
    if (spd > MAX_SPEED) { const s = MAX_SPEED / spd; b.vx *= s; b.vy *= s; }

    b.x += b.vx * subDt;
    b.y += b.vy * subDt;

    // Hard world bounds (safety)
    if (b.x < 28 + b.r) { b.x = 28 + b.r; if (b.vx < 0) b.vx = -b.vx * 0.5; }
    if (b.x > 572 - b.r) { b.x = 572 - b.r; if (b.vx > 0) b.vx = -b.vx * 0.5; }
    if (b.y < 40) { b.y = 40; if (b.vy < 0) b.vy = 0; }

    // Segment walls (banks, fences, gate walls, valley wall)
    for (const wseg of this.w.walls) {
      if (Math.abs(wseg.y1 - b.y) > 300 && Math.abs(wseg.y2 - b.y) > 300) continue;
      const hit = this.collideSegment(b, wseg.x1, wseg.y1, wseg.x2, wseg.y2, 3, 0.42);
      if (hit && wseg.kind === 'gate') {
        // grinding along a gate wall = the slow detour; bleed speed
        b.vy *= Math.exp(-1.4 * subDt);
      }
    }

    // Gate pass detection: crossing a gate line inside its gap
    for (const g of GATES) {
      if (this.gatesPassed.has(g.afterSection)) continue;
      if (b.y - b.r <= g.y && b.y + b.r >= g.y &&
          Math.abs(b.x - g.gapCx) < g.gapW / 2) {
        // require actual crossing this frame vicinity
        if (Math.abs(b.y - g.y) < 26) {
          this.gatesPassed.add(g.afterSection);
          this.cb.onGatePass && this.cb.onGatePass(g, b);
        }
      }
    }

    // Obstacles: collide + near-miss (close call) tracking
    const gapNow = this.gap;
    this.w.obstacles.forEach((o, idx) => {
      const dx = b.x - o.x, dy = b.y - o.y;
      const dist = Math.hypot(dx, dy);
      const minD = b.r + o.r;
      if (dist < minD) {
        const nx = dist > 1e-5 ? dx / dist : 0;
        const ny = dist > 1e-5 ? dy / dist : -1;
        b.x = o.x + nx * minD;
        b.y = o.y + ny * minD;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          b.vx -= 1.45 * vn * nx;
          b.vy -= 1.45 * vn * ny;
        }
        // a hit costs speed — crashes feed the avalanche
        b.vx *= 0.72; b.vy *= 0.72;
        b.crashed++;
        const st = this.obstacleState.get(idx) || {};
        st.wasHit = true;
        this.obstacleState.set(idx, st);
        this.cb.onCrash && this.cb.onCrash(o, b);
        return;
      }
      // Near miss: edge distance inside the threading band, fast, front near,
      // and the boarder is passing the obstacle's y (once per obstacle per pass)
      const edge = dist - minD;
      const st = this.obstacleState.get(idx) || {};
      if (!st.counted && edge < CLOSE_CALL_DIST && edge > 0 &&
          Math.abs(dy) < o.r + 26 && spd > CLOSE_CALL_MIN_SPEED && gapNow < CLOSE_CALL_FRONT_MAX) {
        st.counted = true;
        this.obstacleState.set(idx, st);
        this.chain = this.chainTimer > 0 ? this.chain + 1 : 1;
        this.chainTimer = 4.0;
        this.bestChain = Math.max(this.bestChain, this.chain);
        this.closeCalls++;
        this.cb.onCloseCall && this.cb.onCloseCall(o, b, this.chain);
      } else if (Math.abs(dy) > 160 && st.counted) {
        // far past it: re-arm for a possible later pass
        st.counted = false;
        this.obstacleState.set(idx, st);
      }
    });
  }

  collideSegment(b, x1, y1, x2, y2, thickness, restitution) {
    const c = closestPointOnSeg(b.x, b.y, x1, y1, x2, y2);
    const dx = b.x - c.x, dy = b.y - c.y;
    const dist = Math.hypot(dx, dy);
    const minD = b.r + thickness;
    if (dist < minD) {
      const nx = dist > 1e-5 ? dx / dist : 0;
      const ny = dist > 1e-5 ? dy / dist : -1;
      b.x = c.x + nx * minD;
      b.y = c.y + ny * minD;
      const vn = b.vx * nx + b.vy * ny;
      if (vn < 0) {
        b.vx -= (1 + restitution) * vn * nx;
        b.vy -= (1 + restitution) * vn * ny;
        return true;
      }
    }
    return false;
  }

  getState() {
    const b = this.boarder;
    return {
      x: +b.x.toFixed(1), y: +b.y.toFixed(1),
      vx: +b.vx.toFixed(1), vy: +b.vy.toFixed(1),
      speed: +Math.hypot(b.vx, b.vy).toFixed(1),
      section: b.section,
      frontY: +this.frontY.toFixed(1),
      frontSpeed: +this.frontSpeed.toFixed(1),
      gap: +this.gap.toFixed(1),
      stallTime: +this.stallTime.toFixed(2),
      runTime: +this.runTime.toFixed(2),
      closeCalls: this.closeCalls,
      chain: this.chain,
      bestChain: this.bestChain,
      wipeouts: this.wipeouts,
      gatesPassed: [...this.gatesPassed],
      bellRung: this.bellRung,
      finished: this.finished,
      finishTime: +this.finishTime.toFixed(2),
      whiteout: this.whiteout,
    };
  }
}
