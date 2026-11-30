// SKYDIVER RINGS — 10 Sunlit Cloud Layers (15,000 FT Top -> Target Bullseye Bottom), Floating Gold Sky-Rings & Parachute Brake Flippers

export const WORLD_W = 590;
export const TIER_H = 920;
export const NUM_TIERS = 10;
export const TOTAL_H = TIER_H * NUM_TIERS;
export const WALL_LEFT = 22;
export const WALL_RIGHT = 568;
export const PLAYFIELD_CX = 295;
export const BALL_R = 12;

export const TIER_THEMES = [
  { id: 1, name: 'Stratosphere Exit', homage: 'Gold Ring Chain & Slipstream', badge: '15K FT', safeSpeed: 850, palette: { primary: '#fde047', rim: '#38bdf8' } },
  { id: 2, name: 'Cirrus Veil · 13K FT', homage: 'High-Altitude Ring Arc', badge: '13K FT', safeSpeed: 840, palette: { primary: '#38bdf8', rim: '#fde047' } },
  { id: 3, name: 'Jetstream Gap · 11K FT', homage: 'Crosswind Cloud Bumpers', badge: '11K FT', safeSpeed: 830, palette: { primary: '#60a5fa', rim: '#f97316' } },
  { id: 4, name: 'Cumulus Shelf · 9.5K', homage: 'Flare Brakes Check Speed', badge: '9.5K', safeSpeed: 820, palette: { primary: '#fde047', rim: '#fb923c' } },
  { id: 5, name: 'Sunbeam Break · 8K', homage: 'Golden Horizon Drop', badge: '8K FT', safeSpeed: 810, palette: { primary: '#fbbf24', rim: '#38bdf8' } },
  { id: 6, name: 'Cloud Canyon · 6.5K', homage: 'Thread 4 Gold Rings', badge: '6.5K', safeSpeed: 800, palette: { primary: '#38bdf8', rim: '#fde047' } },
  { id: 7, name: 'Thermal Wall · 5K', homage: 'Parachute Wing Trim', badge: '5K FT', safeSpeed: 790, palette: { primary: '#fb923c', rim: '#fde047' } },
  { id: 8, name: 'Amber Haze · 3K', homage: 'Dropzone Sighted Below', badge: '3K FT', safeSpeed: 780, palette: { primary: '#f97316', rim: '#fde047' } },
  { id: 9, name: 'Final Flare · 1.2K', homage: 'Line Up For Bullseye!', badge: '1.2K', safeSpeed: 770, palette: { primary: '#fde047', rim: '#ef4444' } },
  { id: 10, name: 'DROP ZONE BULLSEYE', homage: 'Dead-Center Target Landing', badge: 'TARGET', safeSpeed: 999, palette: { primary: '#fde047', rim: '#ef4444' } },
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
  const segments = [], bumpers = [], flippers = [], dropGates = [], skyRings = [], cloudProps = [], ramps = [];
  const addSeg = (ax, ay, bx, by, rest = 0.65, tag = 'wall') => segments.push({ ax, ay, bx, by, rest, tag });

  for (let t = 1; t <= 10; t++) {
    const top = tierTopY(t), yBot = top + TIER_H, th = TIER_THEMES[t - 1];
    addSeg(WALL_LEFT, top, WALL_LEFT, yBot, 0.72, 'outer');
    addSeg(WALL_RIGHT, top, WALL_RIGHT, yBot, 0.72, 'outer');

    // Decorative side volumetric clouds
    for (const cy of [top + 190, top + 470, top + 670]) {
      cloudProps.push({ tier: t, x: 52, y: cy, side: 'L' }, { tier: t, x: 538, y: cy + 32, side: 'R' });
    }

    // Parachute-Brake Flippers above each lower cloud gate
    flippers.push({ id: `fl_${t}_L`, tier: t, side: 'L', px: 132, py: yBot - 165, len: 102, restAngle: 0.55, activeAngle: -0.35, angle: 0.55, prevAngle: 0.55, omega: 0 });
    flippers.push({ id: `fl_${t}_R`, tier: t, side: 'R', px: 458, py: yBot - 165, len: 102, restAngle: Math.PI - 0.55, activeAngle: Math.PI + 0.35, angle: Math.PI - 0.55, prevAngle: Math.PI - 0.55, omega: 0 });

    if (t < 10) {
      addSeg(WALL_LEFT, yBot - 155, 205, yBot - 22, 0.60, 'funnel');
      addSeg(WALL_RIGHT, yBot - 155, 385, yBot - 22, 0.60, 'funnel');
      dropGates.push({ id: `drop_${t}`, tier: t, y: yBot - 16, x1: 205, x2: 385, safeSpeed: th.safeSpeed, passed: false, flash: 0 });

      // Chain of 4 floating 3D Gold Sky-Rings curving down each cloud band
      const xs = t % 2 === 1 ? [225, 325, 385, 295] : [365, 265, 205, 295];
      const ys = [top + 225, top + 345, top + 465, top + 585];
      for (let i = 0; i < 4; i++) {
        skyRings.push({ id: `sr_${t}_${i}`, tier: t, idx: i, x: xs[i], y: ys[i], r: 28, passed: false, spin: i * 0.8 });
      }

      bumpers.push(
        { id: `bmp_${t}_L`, tier: t, x: 112, y: top + 390, r: 20, color: '#f8fafc', ring: '#38bdf8', score: 350, hit: 0 },
        { id: `bmp_${t}_R`, tier: t, x: 478, y: top + 390, r: 20, color: '#f8fafc', ring: '#fde047', score: 350, hit: 0 }
      );

      ramps.push({
        id: `slip_${t}`, tier: t, toTier: t, label: 'SLIPSTREAM TUBE', color: '#fde047', halfWidth: 22, speed: 690,
        spline: makeSpline([[185, top + 280], [405, top + 505], [PLAYFIELD_CX, yBot - 245]]),
        entry: { x: 185, y: top + 280, r: 28 }, exit: { x: PLAYFIELD_CX, y: yBot - 245 },
        exitVx: 0, exitVy: 310,
      });
    } else {
      addSeg(WALL_LEFT, yBot - 110, WALL_RIGHT, yBot - 110, 0.45, 'finishFloor');
    }
  }
  return { segments, bumpers, flippers, dropGates, skyRings, cloudProps, ramps };
}
