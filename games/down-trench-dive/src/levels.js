// HADAL TRENCH — Inverted Sunlight->Hadal Ocean Descent, Hull Pressure Locks, Patrolling Anglerfish Hazards & Hydrothermal Vent Garden

export const WORLD_W = 590;
export const TIER_H = 920;
export const NUM_TIERS = 10;
export const TOTAL_H = TIER_H * NUM_TIERS;
export const WALL_LEFT = 22;
export const WALL_RIGHT = 568;
export const PLAYFIELD_CX = 295;
export const BALL_R = 12;

export const TIER_THEMES = [
  { id: 1, name: 'Sunlit Surface · 0m', homage: 'Buoyant Dive Entry', depth: '0M', safeSpeed: 840, zoneName: 'SUNLIGHT', palette: { primary: '#38bdf8', rim: '#facc15' } },
  { id: 2, name: 'Epipelagic Reef · 200m', homage: 'Coral Current Brakes', depth: '200M', safeSpeed: 830, zoneName: 'SUNLIGHT', palette: { primary: '#0ea5e9', rim: '#2dd4bf' } },
  { id: 3, name: 'Twilight Zone · 800m', homage: 'Dimming Blue Rays', depth: '800M', safeSpeed: 820, zoneName: 'TWILIGHT', palette: { primary: '#0284c7', rim: '#facc15' } },
  { id: 4, name: 'Upper Dark · 1500m', homage: 'First Biolume Anglerfish', depth: '1500M', safeSpeed: 810, zoneName: 'TWILIGHT', palette: { primary: '#3b82f6', rim: '#f43f5e' } },
  { id: 5, name: 'Midnight Zone · 2800m', homage: 'Pressure Locks Engaging', depth: '2800M', safeSpeed: 800, zoneName: 'MIDNIGHT', palette: { primary: '#4f46e5', rim: '#22d3ee' } },
  { id: 6, name: 'Bathypelagic · 4200m', homage: 'Crushing Barometric Drop', depth: '4200M', safeSpeed: 790, zoneName: 'MIDNIGHT', palette: { primary: '#6366f1', rim: '#f43f5e' } },
  { id: 7, name: 'Abyssal Shelf · 6000m', homage: 'Angler Lure Patrols', depth: '6000M', safeSpeed: 780, zoneName: 'ABYSSAL', palette: { primary: '#7c3aed', rim: '#facc15' } },
  { id: 8, name: 'Trench Throat · 8200m', homage: 'Precision Hydro Braking', depth: '8200M', safeSpeed: 770, zoneName: 'HADAL', palette: { primary: '#312e81', rim: '#22d3ee' } },
  { id: 9, name: 'Hadal Drop · 9800m', homage: 'Final Pressure Lock', depth: '9800M', safeSpeed: 760, zoneName: 'HADAL', palette: { primary: '#1e1b4b', rim: '#fb923c' } },
  { id: 10, name: 'HYDROTHERMAL VENTS', homage: 'Bioluminescent Trench Floor Garden', depth: '10.9KM', safeSpeed: 999, zoneName: 'VENT FLOOR', palette: { primary: '#22d3ee', rim: '#fb923c' } },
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
  const segments = [], bumpers = [], flippers = [], dropGates = [], anglers = [], ramps = [], ventGarden = [];
  const addSeg = (ax, ay, bx, by, rest = 0.65, tag = 'wall') => segments.push({ ax, ay, bx, by, rest, tag });

  for (let t = 1; t <= 10; t++) {
    const top = tierTopY(t), yBot = top + TIER_H, th = TIER_THEMES[t - 1];
    addSeg(WALL_LEFT, top, WALL_LEFT, yBot, 0.72, 'outer');
    addSeg(WALL_RIGHT, top, WALL_RIGHT, yBot, 0.72, 'outer');

    flippers.push({ id: `fl_${t}_L`, tier: t, side: 'L', px: 132, py: yBot - 165, len: 102, restAngle: 0.55, activeAngle: -0.35, angle: 0.55, prevAngle: 0.55, omega: 0 });
    flippers.push({ id: `fl_${t}_R`, tier: t, side: 'R', px: 458, py: yBot - 165, len: 102, restAngle: Math.PI - 0.55, activeAngle: Math.PI + 0.35, angle: Math.PI - 0.55, prevAngle: Math.PI - 0.55, omega: 0 });

    if (t < 10) {
      addSeg(WALL_LEFT, yBot - 155, 205, yBot - 22, 0.60, 'funnel');
      addSeg(WALL_RIGHT, yBot - 155, 385, yBot - 22, 0.60, 'funnel');
      dropGates.push({ id: `drop_${t}`, tier: t, y: yBot - 16, x1: 205, x2: 385, safeSpeed: th.safeSpeed, passed: false, flash: 0 });

      // Glowing Patrolling Anglerfish Hazards in dark tiers (and gentle preview lure on tier 1 flank)
      if (t >= 4 || t === 1) {
        anglers.push({
          id: `ang_${t}`, tier: t, baseX: PLAYFIELD_CX, x: PLAYFIELD_CX + (t === 1 ? 130 : 0), y: top + 370,
          amp: t === 1 ? 48 : 132, speed: 1.35, phase: t * 0.8, r: 24, hit: 0,
        });
      }

      bumpers.push(
        { id: `bmp_${t}_L`, tier: t, x: 112, y: top + 275, r: 19, color: '#22d3ee', ring: '#facc15', score: 350, hit: 0 },
        { id: `bmp_${t}_R`, tier: t, x: 478, y: top + 275, r: 19, color: '#2dd4bf', ring: '#facc15', score: 350, hit: 0 }
      );

      ramps.push({
        id: `current_${t}`, tier: t, toTier: t, label: 'THERMOCLINE CHUTE', color: '#22d3ee', halfWidth: 22, speed: 690,
        spline: makeSpline([[190, top + 280], [385, top + 500], [PLAYFIELD_CX, yBot - 245]]),
        entry: { x: 190, y: top + 280, r: 28 }, exit: { x: PLAYFIELD_CX, y: yBot - 245 },
        exitVx: 0, exitVy: 310,
      });
    } else {
      addSeg(WALL_LEFT, yBot - 110, WALL_RIGHT, yBot - 110, 0.45, 'finishFloor');
      for (const vx of [115, 235, 355, 475]) {
        ventGarden.push({ tier: 10, x: vx, y: yBot - 165, h: 52 + (vx % 3) * 14, color: vx % 2 === 0 ? '#22d3ee' : '#fb923c' });
      }
    }
  }
  return { segments, bumpers, flippers, dropGates, anglers, ramps, ventGarden };
}
