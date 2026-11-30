// DUSK SLALOM — Inverted Top->Bottom Alpine Slopes (Tier 1 top -> Tier 10 Alpine Village bottom)

export const WORLD_W = 590;
export const TIER_H = 920;
export const NUM_TIERS = 10;
export const TOTAL_H = TIER_H * NUM_TIERS;
export const WALL_LEFT = 22;
export const WALL_RIGHT = 568;
export const PLAYFIELD_CX = 295;
export const BALL_R = 12;

export const TIER_THEMES = [
  { id: 1, name: 'Summit Start Gate', homage: 'Red/Blue Pole Gates & Brake Flippers', badge: 'RUN 1', safeSpeed: 840, palette: { primary: '#38bdf8', rim: '#f43f5e' } },
  { id: 2, name: 'Powder Bowl · 1800m', homage: 'Wide Carve Streaks', badge: 'RUN 2', safeSpeed: 830, palette: { primary: '#60a5fa', rim: '#fb7185' } },
  { id: 3, name: 'Pine Glade · 1600m', homage: 'Timberline Tree Chutes', badge: 'RUN 3', safeSpeed: 820, palette: { primary: '#34d399', rim: '#f43f5e' } },
  { id: 4, name: 'Blue Ice Pitch · 1400m', homage: 'Check Speed Before Drop', badge: 'RUN 4', safeSpeed: 810, palette: { primary: '#38bdf8', rim: '#facc15' } },
  { id: 5, name: 'Dusk Ridge · 1200m', homage: 'Twin Slalom S-Curves', badge: 'RUN 5', safeSpeed: 800, palette: { primary: '#818cf8', rim: '#f43f5e' } },
  { id: 6, name: 'Mogul Field · 1000m', homage: 'Snow Bump Rebonds', badge: 'RUN 6', safeSpeed: 790, palette: { primary: '#a78bfa', rim: '#38bdf8' } },
  { id: 7, name: 'Glacier Ledge · 800m', homage: 'Over-the-Edge Ledge Drop', badge: 'RUN 7', safeSpeed: 780, palette: { primary: '#22d3ee', rim: '#f43f5e' } },
  { id: 8, name: 'Sunset Pine · 500m', homage: 'Twilight Floodlights', badge: 'RUN 8', safeSpeed: 770, palette: { primary: '#fb923c', rim: '#38bdf8' } },
  { id: 9, name: 'Final Schuss · 200m', homage: 'Brake Clean Into Village', badge: 'RUN 9', safeSpeed: 760, palette: { primary: '#f43f5e', rim: '#fde047' } },
  { id: 10, name: 'ALPINE VILLAGE FINISH', homage: 'Warm Lodge Lights & Finish Banner', badge: 'VILLAGE', safeSpeed: 999, palette: { primary: '#fde047', rim: '#f43f5e' } },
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
  const segments = [], bumpers = [], flippers = [], dropGates = [], slalomGates = [], ramps = [], pineProps = [], finishSeals = [];
  const addSeg = (ax, ay, bx, by, rest = 0.65, tag = 'wall') => segments.push({ ax, ay, bx, by, rest, tag });

  for (let t = 1; t <= 10; t++) {
    const top = tierTopY(t), yBot = top + TIER_H, th = TIER_THEMES[t - 1];
    addSeg(WALL_LEFT, top, WALL_LEFT, yBot, 0.72, 'outer');
    addSeg(WALL_RIGHT, top, WALL_RIGHT, yBot, 0.72, 'outer');

    // Decorative side pine clusters & rocks
    for (const py of [top + 180, top + 430, top + 640]) {
      pineProps.push({ tier: t, x: 46, y: py, side: 'L' }, { tier: t, x: 544, y: py + 40, side: 'R' });
    }

    // Brake / Line-Steer Flippers positioned just above bottom funnel
    flippers.push({ id: `fl_${t}_L`, tier: t, side: 'L', px: 132, py: yBot - 165, len: 102, restAngle: 0.55, activeAngle: -0.35, angle: 0.55, prevAngle: 0.55, omega: 0 });
    flippers.push({ id: `fl_${t}_R`, tier: t, side: 'R', px: 458, py: yBot - 165, len: 102, restAngle: Math.PI - 0.55, activeAngle: Math.PI + 0.35, angle: Math.PI - 0.55, prevAngle: Math.PI - 0.55, omega: 0 });

    if (t < 10) {
      // Lower snowbank funnel shelves channeling into bottom drop gate [205..385]
      addSeg(WALL_LEFT, yBot - 155, 205, yBot - 22, 0.60, 'funnel');
      addSeg(WALL_RIGHT, yBot - 155, 385, yBot - 22, 0.60, 'funnel');
      dropGates.push({ id: `drop_${t}`, tier: t, y: yBot - 16, x1: 205, x2: 385, safeSpeed: th.safeSpeed, passed: false, flash: 0 });

      // Alternating Red/Blue Slalom Flag Gates to carve between downward!
      const lx = 215, rx = 375;
      slalomGates.push(
        { id: `sg_${t}_A`, tier: t, x: lx, y: top + 275, halfW: 62, kind: 'red', color: '#f43f5e', passed: false, flash: 0 },
        { id: `sg_${t}_B`, tier: t, x: rx, y: top + 495, halfW: 62, kind: 'blue', color: '#38bdf8', passed: false, flash: 0 }
      );

      // Mogul bumpers off to shoulders so center carve stays clean unless greedy
      bumpers.push(
        { id: `bmp_${t}_L`, tier: t, x: 112, y: top + 380, r: 19, color: '#38bdf8', ring: '#ffffff', score: 300, hit: 0 },
        { id: `bmp_${t}_R`, tier: t, x: 478, y: top + 380, r: 19, color: '#f43f5e', ring: '#ffffff', score: 300, hit: 0 }
      );

      // Downhill Carve Express Chute sweeping cleanly across tier (offset past gate A so straight drop stays in wide view!)
      ramps.push({
        id: `chute_${t}`, tier: t, toTier: t, label: 'CARVE CHUTE', color: '#38bdf8', halfWidth: 22, speed: 690,
        spline: makeSpline([[lx, top + 280], [rx, top + 500], [PLAYFIELD_CX, yBot - 245]]),
        entry: { x: lx, y: top + 280, r: 28 }, exit: { x: PLAYFIELD_CX, y: yBot - 245 },
        exitVx: 0, exitVy: 320,
      });
    } else {
      // Tier 10 Alpine Village Finish Bowl
      addSeg(WALL_LEFT, yBot - 110, WALL_RIGHT, yBot - 110, 0.45, 'finishFloor');
      finishSeals.push(
        { idx: 0, tier: 10, x: 195, y: yBot - 220, r: 30, hit: false, color: '#fde047' },
        { idx: 1, tier: 10, x: PLAYFIELD_CX, y: yBot - 200, r: 34, hit: false, color: '#f43f5e' },
        { idx: 2, tier: 10, x: 395, y: yBot - 220, r: 30, hit: false, color: '#38bdf8' }
      );
    }
  }
  return { segments, bumpers, flippers, dropGates, slalomGates, ramps, pineProps, finishSeals };
}
