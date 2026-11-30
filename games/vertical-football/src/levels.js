// SOLARIS BOWL — 10-Yard Tiers, Defensive-Line Gates, Blitz Express, 2-Point Conversion Skill Shot & End Zone

export const WORLD_W = 590;
export const TIER_H = 920;
export const NUM_TIERS = 10;
export const TOTAL_H = TIER_H * NUM_TIERS;
export const WALL_LEFT = 22;
export const WALL_RIGHT = 532;
export const PLUNGER_WALL_X = 540;
export const PLUNGER_X = 562;
export const PLAYFIELD_CX = 286;
export const BALL_R = 12;

export const TIER_THEMES = [
  { id: 1, name: 'Own 10 · Kickoff', homage: '2-Pt Conversion & Blitz Lane', yardLabel: 'OWN 10', palette: { primary: '#4ade80', rim: '#ef4444' }, gateName: 'D-Line Scrimmage 1' },
  { id: 2, name: 'Own 20 · Quick Out', homage: 'Scrimmage Gate = First Down', yardLabel: 'OWN 20', palette: { primary: '#22c55e', rim: '#facc15' }, gateName: 'D-Line Scrimmage 2' },
  { id: 3, name: 'Own 30 · Play Action', homage: 'Blitz Express & Sheds', yardLabel: 'OWN 30', palette: { primary: '#4ade80', rim: '#fb923c' }, gateName: 'D-Line Scrimmage 3' },
  { id: 4, name: 'Own 40 · Slot Route', homage: 'Break Line for 4 New Downs', yardLabel: 'OWN 40', palette: { primary: '#38bdf8', rim: '#facc15' }, gateName: 'D-Line Scrimmage 4' },
  { id: 5, name: 'Midfield 50 · Halfway', homage: '50-Yard Shield Wall', yardLabel: '50 YD', palette: { primary: '#fde047', rim: '#ef4444' }, gateName: 'Midfield Linebackers' },
  { id: 6, name: 'Opp 40 · Hurry Up', homage: 'Two-Minute Tempo Climb', yardLabel: 'OPP 40', palette: { primary: '#34d399', rim: '#fde047' }, gateName: 'D-Line Scrimmage 6' },
  { id: 7, name: 'Opp 30 · Field Range', homage: 'Corner Route Express', yardLabel: 'OPP 30', palette: { primary: '#fbbf24', rim: '#ef4444' }, gateName: 'D-Line Scrimmage 7' },
  { id: 8, name: 'Red Zone 20 · Clash', homage: 'Goal-Line Blitz Protection', yardLabel: 'RED ZONE', palette: { primary: '#f97316', rim: '#fde047' }, gateName: 'Red Zone Front' },
  { id: 9, name: 'Goal Line 10 · Crunch', homage: '4th-and-Goal Surge', yardLabel: '10 YD LINE', palette: { primary: '#ef4444', rim: '#fde047' }, gateName: 'Goal Line Stand' },
  { id: 10, name: 'TOUCHDOWN END ZONE', homage: 'Goalposts & Championship Confetti', yardLabel: 'END ZONE', palette: { primary: '#fde047', rim: '#4ade80' }, gateName: 'Touchdown Pylons' },
];

export function tierTopY(tier) { return (NUM_TIERS - tier) * TIER_H; }
export function yToTier(y) { return Math.max(1, Math.min(10, NUM_TIERS - Math.floor(y / TIER_H))); }

function makeSpline(pts) {
  const out = []; const sub = 14;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < sub; j++) {
      const t = j / sub, t2 = t * t, t3 = t2 * t;
      out.push({
        x: 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        y: 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
        s: 0,
      });
    }
  }
  const last = pts[pts.length - 1]; out.push({ x: last[0], y: last[1], s: 0 });
  let s = 0;
  for (let i = 1; i < out.length; i++) { s += Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y); out[i].s = s; }
  return { points: out, length: Math.max(1, s) };
}

export function evalSplineAtS(sp, s) {
  const pts = sp.points;
  if (s <= 0) return pts[0];
  if (s >= sp.length) return pts[pts.length - 1];
  for (let i = 0; i < pts.length - 1; i++) {
    if (pts[i + 1].s >= s) {
      const u = (s - pts[i].s) / Math.max(1e-5, pts[i + 1].s - pts[i].s);
      return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * u, y: pts[i].y + (pts[i + 1].y - pts[i].y) * u };
    }
  }
  return pts[pts.length - 1];
}
export function evalRampElevY(r, f) { return f < 0.14 ? 14 + 44 * (f / 0.14) : f > 0.88 ? 58 - 42 * ((f - 0.88) / 0.12) : 58; }

export function buildMachine() {
  const segments = [], bumpers = [], slingshots = [], flippers = [], barriers = [];
  const saucers = [], ramps = [], kickbacks = [], saverPosts = [], bashToys = [], summitSeals = [];
  const addSeg = (ax, ay, bx, by, rest = 0.78, tag = 'wall') => segments.push({ ax, ay, bx, by, rest, tag });

  const top1 = tierTopY(1), bot1 = top1 + TIER_H;
  addSeg(PLUNGER_WALL_X, top1 + 175, PLUNGER_WALL_X, bot1, 0.7, 'plunger');
  addSeg(584, top1 + 90, 584, bot1, 0.7, 'plunger');
  addSeg(584, top1 + 90, 502, top1 + 22, 0.82, 'arch');

  for (let t = 1; t <= 10; t++) {
    const top = tierTopY(t), yBot = top + TIER_H, theme = TIER_THEMES[t - 1];
    addSeg(WALL_LEFT, top, WALL_LEFT, yBot, 0.78, 'outer');
    addSeg(WALL_RIGHT, t === 1 ? top + 175 : top, WALL_RIGHT, yBot, 0.78, 'outer');
    addSeg(WALL_LEFT, yBot - 148, 148, yBot - 48, 0.72, 'apron');
    addSeg(WALL_RIGHT, yBot - 148, 424, yBot - 48, 0.72, 'apron');

    flippers.push({ id: `fl_${t}_L`, tier: t, side: 'L', px: 158, py: yBot - 52, len: 102, restAngle: 0.44, activeAngle: -0.58, angle: 0.44, prevAngle: 0.44, omega: 0 });
    flippers.push({ id: `fl_${t}_R`, tier: t, side: 'R', px: 414, py: yBot - 52, len: 102, restAngle: Math.PI - 0.44, activeAngle: Math.PI + 0.58, angle: Math.PI - 0.44, prevAngle: Math.PI - 0.44, omega: 0 });
    slingshots.push({ id: `sl_${t}_L`, tier: t, side: 'L', verts: [[74, yBot - 220], [134, yBot - 135], [74, yBot - 135]], color: theme.palette.primary, flash: 0 });
    slingshots.push({ id: `sl_${t}_R`, tier: t, side: 'R', verts: [[498, yBot - 220], [438, yBot - 135], [498, yBot - 135]], color: theme.palette.rim, flash: 0 });

    if (t === 1) {
      kickbacks.push({ id: 'kb_1', tier: 1, x: 40, y: yBot - 165, r: 16, lit: true, flash: 0, fireVx: 260, fireVy: -820 });
      // Signature: Two-Point Conversion Skill Shot Pocket (Upper Left Tier 1 -> Warps to Own 30 Tier 3!)
      saucers.push({
        id: 'two_point_conversion', tier: 1, isTwoPoint: true, targetTier: 3,
        x: 78, y: top + 135, r: 25, holdTime: 0.42, cooldown: 0, color: '#facc15', score: 10000, label: '2-PT SKILL SHOT',
      });
    }
    if (t > 1) saverPosts.push({ id: `sav_${t}`, tier: t, x: PLAYFIELD_CX, y: yBot - 26, r: 16, active: false, timer: 0 });

    if (t < 10) {
      addSeg(WALL_LEFT, top + 20, 212, top, 0.78, 'arch');
      addSeg(WALL_RIGHT, top + 20, 360, top, 0.78, 'arch');
      // Defensive Line Shield Wall (break it = FIRST DOWN!)
      barriers.push({ id: `bar_${t}`, tier: t, y: top + 12, x1: 212, x2: 360, hp: t <= 3 ? 1 : 2, maxHp: t <= 3 ? 1 : 2, broken: false, flash: 0, name: theme.gateName, color: theme.palette.rim });

      const nextTop = tierTopY(t + 1);
      ramps.push({
        id: `nave_${t}`, tier: t, toTier: t + 1, label: 'BLITZ EXPRESS', color: '#facc15', halfWidth: 26, speed: 860,
        spline: makeSpline([[PLAYFIELD_CX, top + 530], [PLAYFIELD_CX, top + 330], [PLAYFIELD_CX, top + 150], [PLAYFIELD_CX, top - 10], [PLAYFIELD_CX, nextTop + 605]]),
        entry: { x: PLAYFIELD_CX, y: top + 530, r: 28 }, exit: { x: PLAYFIELD_CX, y: nextTop + 605 },
        requiresBarrier: t, crackOnSealed: 1, sealedExitY: top + 195, sealedExitVx: 0, sealedExitVy: -520, exitVx: 0, exitVy: -320,
      });

      bumpers.push(
        { id: `bmp_${t}_L`, tier: t, x: 146, y: top + 280, r: 22, color: '#ef4444', ring: '#facc15', score: 350, hit: 0 },
        { id: `bmp_${t}_R`, tier: t, x: 426, y: top + 280, r: 22, color: '#facc15', ring: '#4ade80', score: 350, hit: 0 }
      );
    } else {
      addSeg(WALL_LEFT, top + 120, PLAYFIELD_CX - 120, top + 28, 0.85, 'arch');
      addSeg(PLAYFIELD_CX - 120, top + 28, PLAYFIELD_CX + 120, top + 28, 0.85, 'arch');
      addSeg(PLAYFIELD_CX + 120, top + 28, WALL_RIGHT, top + 120, 0.85, 'arch');
      bashToys.push({ id: 'lombardi_trophy', tier: 10, kind: 'trophy', x: PLAYFIELD_CX, y: top + 315, r: 30, hits: 0, hitsNeeded: 3, recoil: 0, score: 5000, label: 'BOWL TROPHY', triggersCrownMultiball: true });
      bumpers.push(
        { id: 'bmp_10_L', tier: 10, x: 165, y: top + 430, r: 24, color: '#facc15', ring: '#ffffff', score: 900, hit: 0 },
        { id: 'bmp_10_R', tier: 10, x: 407, y: top + 430, r: 24, color: '#ef4444', ring: '#facc15', score: 900, hit: 0 }
      );
      summitSeals.push(
        { idx: 0, tier: 10, x: 152, y: top + 195, r: 26, sealed: false, hit: false, flash: 0, color: '#facc15' },
        { idx: 1, tier: 10, x: PLAYFIELD_CX, y: top + 165, r: 28, sealed: false, hit: false, flash: 0, color: '#4ade80' },
        { idx: 2, tier: 10, x: 420, y: top + 195, r: 26, sealed: false, hit: false, flash: 0, color: '#ef4444' }
      );
    }
  }
  return { segments, bumpers, slingshots, flippers, barriers, saucers, ramps, wireforms: [], kickbacks, saverPosts, bashToys, summitSeals };
}
