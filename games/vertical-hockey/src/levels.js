// SOLARIS RINK — Vertical Pinball Hockey Layout (Moving Goalies, Breakaway Express, Goal Net Scoops, Hat Trick Summit)

export const WORLD_W = 590;
export const TIER_H = 920;
export const NUM_TIERS = 10;
export const TOTAL_H = TIER_H * NUM_TIERS;

export const WALL_LEFT = 22;
export const WALL_RIGHT = 532;
export const PLUNGER_WALL_X = 540;
export const PLUNGER_X = 562;
export const PLAYFIELD_CX = 286;
export const BALL_R = 13;

export const TIER_THEMES = [
  { id: 1, name: 'Rookie Ice · Rink 1', homage: 'Slap-Shot Faceoff & Goalie', period: 1, palette: { primary: '#38bdf8', rim: '#f43f5e' }, gateName: 'Goalie Crease 1' },
  { id: 2, name: 'Blue Line Rush · Rink 2', homage: 'Breakaway Lane & One-Timer', period: 1, palette: { primary: '#0ea5e9', rim: '#fb7185' }, gateName: 'Goalie Crease 2' },
  { id: 3, name: 'Power Play Zone · Rink 3', homage: 'Hat Trick Watch & Board Banks', period: 1, palette: { primary: '#60a5fa', rim: '#fde047' }, gateName: 'Period 1 Buzzer' },
  { id: 4, name: 'All-Star Arena · Rink 4', homage: 'Fast Ice & Crossbar Clanger', period: 2, palette: { primary: '#818cf8', rim: '#38bdf8' }, gateName: 'Goalie Crease 4' },
  { id: 5, name: 'Frozen Derby · Rink 5', homage: 'Breakaway Pass & Pipe Shot', period: 2, palette: { primary: '#22d3ee', rim: '#f43f5e' }, gateName: 'Goalie Crease 5' },
  { id: 6, name: 'Shorthanded Kill · Rink 6', homage: 'Dual Deflection Shields', period: 2, palette: { primary: '#2dd4bf', rim: '#fde047' }, gateName: 'Period 2 Buzzer' },
  { id: 7, name: 'Semifinal Glass · Rink 7', homage: 'Top-Shelf Top Corner', period: 3, palette: { primary: '#38bdf8', rim: '#fb923c' }, gateName: 'Goalie Crease 7' },
  { id: 8, name: 'Overtime Sudden · Rink 8', homage: 'High-Speed Breakaway Lane', period: 3, palette: { primary: '#a855f7', rim: '#fde047' }, gateName: 'Goalie Crease 8' },
  { id: 9, name: 'Final Four Center · Rink 9', homage: 'Championship Gate Defense', period: 3, palette: { primary: '#f43f5e', rim: '#38bdf8' }, gateName: 'Finals Ice Gate' },
  { id: 10, name: 'Championship Trophy Ice', homage: 'Stanley Cup Final & Hats', period: 3, palette: { primary: '#fde047', rim: '#f43f5e' }, gateName: 'Championship Cup' },
];

export function tierTopY(tier) { return (NUM_TIERS - tier) * TIER_H; }
export function yToTier(y) { return Math.max(1, Math.min(10, NUM_TIERS - Math.floor(y / TIER_H))); }

function makeSpline(pts) {
  const out = [];
  const sub = 14;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < sub; j++) {
      const t = j / sub, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push({ x, y, s: 0 });
    }
  }
  const last = pts[pts.length - 1];
  out.push({ x: last[0], y: last[1], s: 0 });
  let s = 0;
  for (let i = 1; i < out.length; i++) { s += Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y); out[i].s = s; }
  return { points: out, length: Math.max(1, s) };
}

export function evalSplineAtS(spline, s) {
  const pts = spline.points;
  if (s <= 0) return pts[0];
  if (s >= spline.length) return pts[pts.length - 1];
  for (let i = 0; i < pts.length - 1; i++) {
    if (pts[i + 1].s >= s) {
      const u = (s - pts[i].s) / Math.max(1e-5, pts[i + 1].s - pts[i].s);
      return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * u, y: pts[i].y + (pts[i + 1].y - pts[i].y) * u };
    }
  }
  return pts[pts.length - 1];
}

export function evalRampElevY(r, f) {
  const peak = r.peakY3d ?? 54;
  if (f < 0.14) return 14 + (peak - 14) * (f / 0.14);
  if (f > 0.88) return peak - (peak - 16) * ((f - 0.88) / 0.12);
  return peak;
}
export function evalWireformElevY(wf, f) { return 16 + Math.sin(f * Math.PI) * 32; }

export function buildMachine() {
  const segments = [], bumpers = [], slingshots = [], flippers = [], barriers = [];
  const saucers = [], ramps = [], wireforms = [], kickbacks = [], saverPosts = [];
  const bashToys = [], goalies = [], summitSeals = [];

  const addSeg = (ax, ay, bx, by, rest = 0.84, tag = 'wall') =>
    segments.push({ ax, ay, bx, by, rest, tag });

  const bot1 = tierTopY(1) + TIER_H;
  const top1 = tierTopY(1);
  addSeg(PLUNGER_WALL_X, top1 + 175, PLUNGER_WALL_X, bot1, 0.72, 'plunger');
  addSeg(584, top1 + 90, 584, bot1, 0.72, 'plunger');
  addSeg(584, top1 + 90, 502, top1 + 22, 0.86, 'arch');

  for (let t = 1; t <= 10; t++) {
    const top = tierTopY(t), yBot = top + TIER_H;
    const theme = TIER_THEMES[t - 1];
    addSeg(WALL_LEFT, top, WALL_LEFT, yBot, 0.84, 'outer');
    addSeg(WALL_RIGHT, t === 1 ? top + 175 : top, WALL_RIGHT, yBot, 0.84, 'outer');
    addSeg(WALL_LEFT, yBot - 148, 148, yBot - 48, 0.75, 'apron');
    addSeg(WALL_RIGHT, yBot - 148, 424, yBot - 48, 0.75, 'apron');

    // Hockey-Stick Flippers
    flippers.push({ id: `fl_${t}_L`, tier: t, side: 'L', px: 158, py: yBot - 52, len: 102, restAngle: 0.44, activeAngle: -0.58, angle: 0.44, prevAngle: 0.44, omega: 0 });
    flippers.push({ id: `fl_${t}_R`, tier: t, side: 'R', px: 414, py: yBot - 52, len: 102, restAngle: Math.PI - 0.44, activeAngle: Math.PI + 0.58, angle: Math.PI - 0.44, prevAngle: Math.PI - 0.44, omega: 0 });

    slingshots.push({ id: `sl_${t}_L`, tier: t, side: 'L', verts: [[74, yBot - 220], [134, yBot - 135], [74, yBot - 135]], color: theme.palette.primary, flash: 0 });
    slingshots.push({ id: `sl_${t}_R`, tier: t, side: 'R', verts: [[498, yBot - 220], [438, yBot - 135], [498, yBot - 135]], color: theme.palette.rim, flash: 0 });

    if (t === 1) kickbacks.push({ id: 'kb_1', tier: 1, x: 40, y: yBot - 165, r: 16, lit: true, flash: 0, fireVx: 260, fireVy: -820 });
    if (t > 1) saverPosts.push({ id: `sav_${t}`, tier: t, x: PLAYFIELD_CX, y: yBot - 26, r: 16, active: false, timer: 0 });

    if (t < 10) {
      addSeg(WALL_LEFT, top + 20, 214, top, 0.84, 'arch');
      addSeg(WALL_RIGHT, top + 20, 358, top, 0.84, 'arch');
      barriers.push({ id: `bar_${t}`, tier: t, y: top + 6, x1: 214, x2: 358, hp: t <= 3 ? 1 : 2, maxHp: t <= 3 ? 1 : 2, broken: false, flash: 0, name: theme.gateName, color: theme.palette.rim });

      // Goal Net Scoop centered atop crease
      saucers.push({
        id: `goal_${t}`, tier: t, hole: t, isGoalNet: true, targetTier: t + 1,
        x: PLAYFIELD_CX, y: top + 126, r: 26, holdTime: 0.42, cooldown: 0,
        color: '#f43f5e', score: 3000, label: 'GOAL NET',
      });

      // Moving Goalie Bash Toy patrolling in front of Goal Crease!
      const goalie = {
        id: `goalie_${t}`, tier: t, kind: 'goalie',
        cx: PLAYFIELD_CX, x: PLAYFIELD_CX, y: top + 208, r: 24, amp: 74, speed: 1.9 + t * 0.16,
        phase: t * 0.9, hits: 0, recoil: 0, score: 900, color: '#f43f5e', label: 'GOALIE SAVE',
      };
      goalies.push(goalie);
      bashToys.push(goalie);

      // Breakaway Express Lane ('nave_' prefix) + Side Wing Pass Rail
      const nextTop = tierTopY(t + 1);
      ramps.push({
        id: `nave_${t}`, tier: t, toTier: t + 1, label: 'BREAKAWAY EXPRESS',
        color: '#38bdf8', glow: '#f43f5e', halfWidth: 26, peakY3d: 54, speed: 880,
        spline: makeSpline([[PLAYFIELD_CX, top + 530], [PLAYFIELD_CX, top + 340], [PLAYFIELD_CX, top + 165], [PLAYFIELD_CX, top - 10], [PLAYFIELD_CX, nextTop + 605]]),
        entry: { x: PLAYFIELD_CX, y: top + 530, r: 28 }, exit: { x: PLAYFIELD_CX, y: nextTop + 605 },
        requiresBarrier: t, crackOnSealed: 1, sealedExitY: top + 240, sealedExitVx: 110, sealedExitVy: -540, exitVx: 0, exitVy: -320,
      });

      const sx = t % 2 === 0 ? 114 : 458;
      wireforms.push({
        id: `wf_${t}_pass`, tier: t, color: '#38bdf8',
        spline: makeSpline([[sx, top + 520], [sx + (sx < 286 ? 42 : -42), top + 360], [PLAYFIELD_CX + (sx < 286 ? -54 : 54), top + 215]]),
        entry: { x: sx, y: top + 520, r: 20 }, exitVx: (PLAYFIELD_CX - sx) * 0.65, exitVy: -440, speed: 780,
      });

      bumpers.push(
        { id: `bmp_${t}_L`, tier: t, x: 142, y: top + 310, r: 22, color: theme.palette.primary, ring: '#f43f5e', score: 350, hit: 0 },
        { id: `bmp_${t}_R`, tier: t, x: 430, y: top + 310, r: 22, color: theme.palette.rim, ring: '#38bdf8', score: 350, hit: 0 }
      );
    } else {
      addSeg(WALL_LEFT, top + 120, PLAYFIELD_CX - 120, top + 28, 0.85, 'arch');
      addSeg(PLAYFIELD_CX - 120, top + 28, PLAYFIELD_CX + 120, top + 28, 0.85, 'arch');
      addSeg(PLAYFIELD_CX + 120, top + 28, WALL_RIGHT, top + 120, 0.85, 'arch');

      bashToys.push({
        id: 'stanley_cup', tier: 10, kind: 'cup', x: PLAYFIELD_CX, y: top + 320, r: 30,
        hits: 0, hitsNeeded: 3, recoil: 0, score: 5000, color: '#fde047', label: 'CHAMPIONSHIP CUP', triggersCrownMultiball: true,
      });
      bumpers.push(
        { id: 'bmp_10_L', tier: 10, x: 165, y: top + 435, r: 24, color: '#fde047', ring: '#38bdf8', score: 900, hit: 0 },
        { id: 'bmp_10_R', tier: 10, x: 407, y: top + 435, r: 24, color: '#f43f5e', ring: '#fde047', score: 900, hit: 0 }
      );
      summitSeals.push(
        { idx: 0, tier: 10, x: 152, y: top + 195, r: 26, sealed: false, hit: false, flash: 0, color: '#38bdf8' },
        { idx: 1, tier: 10, x: PLAYFIELD_CX, y: top + 165, r: 28, sealed: false, hit: false, flash: 0, color: '#fde047' },
        { idx: 2, tier: 10, x: 420, y: top + 195, r: 26, sealed: false, hit: false, flash: 0, color: '#f43f5e' }
      );
    }
  }

  return { segments, bumpers, slingshots, flippers, barriers, saucers, ramps, wireforms, kickbacks, saverPosts, bashToys, goalies, summitSeals };
}
