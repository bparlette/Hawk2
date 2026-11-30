// SHADOW VAULT — 10 Stone Dungeon Floors, Iron Portcullis Drop Gates, Noise/Stealth dB & Sleeping Dragon Hoard Bottom

export const WORLD_W = 590;
export const TIER_H = 920;
export const NUM_TIERS = 10;
export const TOTAL_H = TIER_H * NUM_TIERS;
export const WALL_LEFT = 22;
export const WALL_RIGHT = 568;
export const PLAYFIELD_CX = 295;
export const BALL_R = 12;

export const TIER_THEMES = [
  { id: 1, name: 'Outer Keep Gate', homage: 'Torchlit Stairs & Iron Portcullis', badge: 'FLR 1', safeSpeed: 840, palette: { primary: '#fb923c', rim: '#fde047' } },
  { id: 2, name: 'Guard Barracks · B2', homage: 'Tread Softly Under Arches', badge: 'FLR 2', safeSpeed: 830, palette: { primary: '#f59e0b', rim: '#ef4444' } },
  { id: 3, name: 'Torture Gallery · B3', homage: 'Hanging Iron Lanterns', badge: 'FLR 3', safeSpeed: 820, palette: { primary: '#fbbf24', rim: '#fb923c' } },
  { id: 4, name: 'Gargoyle Crypt · B4', homage: 'Stone Pillar Shadows', badge: 'FLR 4', safeSpeed: 810, palette: { primary: '#d97706', rim: '#34d399' } },
  { id: 5, name: 'Mid-Vault Cistern · B5', homage: 'Echoing Stealth Check', badge: 'FLR 5', safeSpeed: 800, palette: { primary: '#fb923c', rim: '#fde047' } },
  { id: 6, name: 'Armory Shaft · B6', homage: 'Silent Rope Braking', badge: 'FLR 6', safeSpeed: 790, palette: { primary: '#f59e0b', rim: '#34d399' } },
  { id: 7, name: 'Treasure Stair · B7', homage: 'Clinking Gold Coins Alert', badge: 'FLR 7', safeSpeed: 780, palette: { primary: '#fbbf24', rim: '#ef4444' } },
  { id: 8, name: 'Brimstone Antechamber · B8', homage: 'Warm Dragon Breath', badge: 'FLR 8', safeSpeed: 770, palette: { primary: '#ea580c', rim: '#fde047' } },
  { id: 9, name: 'Dragon Threshold · B9', homage: 'Quiet Final Ledge Drop!', badge: 'FLR 9', safeSpeed: 760, palette: { primary: '#ef4444', rim: '#fde047' } },
  { id: 10, name: 'SLEEPING DRAGON HOARD', homage: 'Stealth Heist vs Dragon Wakes Finale', badge: 'HOARD', safeSpeed: 999, palette: { primary: '#fde047', rim: '#34d399' } },
];

export function tierTopY(tier) { return (tier - 1) * TIER_H; }
export function yToTier(y) { return Math.max(1, Math.min(10, Math.floor(y / TIER_H) + 1)); }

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
export function evalRampElevY(r, f) { return f < 0.14 ? 14 + 34 * (f / 0.14) : f > 0.88 ? 48 - 32 * ((f - 0.88) / 0.12) : 48; }

export function buildMachine() {
  const segments = [], bumpers = [], flippers = [], dropGates = [], torches = [], ramps = [];
  const addSeg = (ax, ay, bx, by, rest = 0.65, tag = 'wall') => segments.push({ ax, ay, bx, by, rest, tag });

  for (let t = 1; t <= 10; t++) {
    const top = tierTopY(t), yBot = top + TIER_H, th = TIER_THEMES[t - 1];
    addSeg(WALL_LEFT, top, WALL_LEFT, yBot, 0.72, 'outer');
    addSeg(WALL_RIGHT, top, WALL_RIGHT, yBot, 0.72, 'outer');

    for (const ty of [top + 210, top + 510]) torches.push({ tier: t, x: 42, y: ty }, { tier: t, x: 548, y: ty });

    flippers.push({ id: `fl_${t}_L`, tier: t, side: 'L', px: 132, py: yBot - 165, len: 102, restAngle: 0.55, activeAngle: -0.35, angle: 0.55, prevAngle: 0.55, omega: 0 });
    flippers.push({ id: `fl_${t}_R`, tier: t, side: 'R', px: 458, py: yBot - 165, len: 102, restAngle: Math.PI - 0.55, activeAngle: Math.PI + 0.35, angle: Math.PI - 0.55, prevAngle: Math.PI - 0.55, omega: 0 });

    if (t < 10) {
      addSeg(WALL_LEFT, yBot - 155, 205, yBot - 22, 0.60, 'funnel');
      addSeg(WALL_RIGHT, yBot - 155, 385, yBot - 22, 0.60, 'funnel');
      dropGates.push({ id: `drop_${t}`, tier: t, y: yBot - 16, x1: 205, x2: 385, safeSpeed: th.safeSpeed, passed: false, flash: 0 });

      bumpers.push(
        { id: `bmp_${t}_L`, tier: t, x: 112, y: top + 340, r: 20, color: '#fb923c', ring: '#fde047', score: 350, hit: 0 },
        { id: `bmp_${t}_R`, tier: t, x: 478, y: top + 340, r: 20, color: '#fde047', ring: '#fb923c', score: 350, hit: 0 }
      );

      ramps.push({
        id: `rope_${t}`, tier: t, toTier: t, label: 'SHADOW ROPE CHUTE', color: '#34d399', halfWidth: 22, speed: 680,
        spline: makeSpline([[195, top + 280], [385, top + 500], [PLAYFIELD_CX, yBot - 245]]),
        entry: { x: 195, y: top + 280, r: 28 }, exit: { x: PLAYFIELD_CX, y: yBot - 245 },
        exitVx: 0, exitVy: 300,
      });
    } else {
      addSeg(WALL_LEFT, yBot - 110, WALL_RIGHT, yBot - 110, 0.45, 'finishFloor');
    }
  }
  return { segments, bumpers, flippers, dropGates, torches, ramps };
}
