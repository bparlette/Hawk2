// SUGAR PEAK — Candy Mountain Decks, Peppermint Rails, Chocolate Doors, Gummy Spring Bumpers, Lollipop Spinners & Ice-Cream Crown Multiball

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
  { id: 1, name: 'Peppermint Plaza', homage: 'Gummy Springs & Lollipop Spinners', badge: 'WAFER 1', palette: { primary: '#f472b6', rim: '#5eead4' }, gateName: 'Milk Choco Door 1' },
  { id: 2, name: 'Caramel Cascade', homage: 'Peppermint Wire Rails', badge: 'TIER 2', palette: { primary: '#fb923c', rim: '#f472b6' }, gateName: 'Dark Choco Door 2' },
  { id: 3, name: 'Gummy Meadow', homage: 'High-Bounce Bear Springs', badge: 'TIER 3', palette: { primary: '#5eead4', rim: '#fde047' }, gateName: 'Fudge Wafer Door 3' },
  { id: 4, name: 'Lollipop Loop', homage: 'Twin Candy Spinners', badge: 'TIER 4', palette: { primary: '#a78bfa', rim: '#f472b6' }, gateName: 'Choco Door 4' },
  { id: 5, name: 'Frosting Bridge', homage: 'Mid-Peak Sugar Rush', badge: 'TIER 5', palette: { primary: '#f472b6', rim: '#2dd4bf' }, gateName: 'Truffle Gate 5' },
  { id: 6, name: 'Mint Glaze Ridge', homage: 'Sprinkle Swirl Ramp', badge: 'TIER 6', palette: { primary: '#34d399', rim: '#f472b6' }, gateName: 'Choco Door 6' },
  { id: 7, name: 'Taffy Cliffside', homage: 'Elastic Gummy Rebonds', badge: 'TIER 7', palette: { primary: '#fb7185', rim: '#fde047' }, gateName: 'Choco Door 7' },
  { id: 8, name: 'Wafer Tower', homage: 'Cotton Candy Clouds', badge: 'TIER 8', palette: { primary: '#c084fc', rim: '#5eead4' }, gateName: 'Choco Door 8' },
  { id: 9, name: 'Sundae Approach', homage: 'Cherry Top Gate', badge: 'TIER 9', palette: { primary: '#f472b6', rim: '#fde047' }, gateName: 'Final Choco Gate' },
  { id: 10, name: 'ICE-CREAM CROWN', homage: '3-Ball Sundae Crown Finale', badge: 'CROWN', palette: { primary: '#fde047', rim: '#f472b6' }, gateName: 'Scoop Crown Seals' },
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
  const saucers = [], ramps = [], spinners = [], kickbacks = [], saverPosts = [], bashToys = [], summitSeals = [];
  const addSeg = (ax, ay, bx, by, rest = 0.8, tag = 'wall') => segments.push({ ax, ay, bx, by, rest, tag });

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

    if (t === 1) kickbacks.push({ id: 'kb_1', tier: 1, x: 40, y: yBot - 165, r: 16, lit: true, flash: 0, fireVx: 270, fireVy: -830 });
    if (t > 1) saverPosts.push({ id: `sav_${t}`, tier: t, x: PLAYFIELD_CX, y: yBot - 26, r: 16, active: false, timer: 0 });

    // Twin Lollipop Spinners on flanks!
    spinners.push(
      { id: `spn_${t}_L`, tier: t, x: 102, y: top + 390, r: 22, angle: 0, spinVel: 0, cooldown: 0, color: '#f472b6' },
      { id: `spn_${t}_R`, tier: t, x: 470, y: top + 390, r: 22, angle: 0, spinVel: 0, cooldown: 0, color: '#5eead4' }
    );

    if (t < 10) {
      addSeg(WALL_LEFT, top + 20, 212, top, 0.78, 'arch');
      addSeg(WALL_RIGHT, top + 20, 360, top, 0.78, 'arch');
      // Chocolate Door Gates
      barriers.push({ id: `bar_${t}`, tier: t, y: top + 12, x1: 212, x2: 360, hp: t <= 4 ? 1 : 2, maxHp: t <= 4 ? 1 : 2, broken: false, flash: 0, name: theme.gateName, color: '#78350f' });

      const nextTop = tierTopY(t + 1);
      ramps.push({
        id: `nave_${t}`, tier: t, toTier: t + 1, label: 'CARAMEL EXPRESS', color: '#f59e0b', halfWidth: 26, speed: 850,
        spline: makeSpline([[PLAYFIELD_CX, top + 530], [PLAYFIELD_CX, top + 330], [PLAYFIELD_CX, top + 150], [PLAYFIELD_CX, top - 10], [PLAYFIELD_CX, nextTop + 605]]),
        entry: { x: PLAYFIELD_CX, y: top + 530, r: 28 }, exit: { x: PLAYFIELD_CX, y: nextTop + 605 },
        requiresBarrier: t, crackOnSealed: 1, sealedExitY: top + 195, sealedExitVx: 0, sealedExitVy: -520, exitVx: 0, exitVy: -350,
      });

      // High-bounce Gummy Spring Bumpers!
      bumpers.push(
        { id: `bmp_${t}_L`, tier: t, gummy: true, x: 146, y: top + 275, r: 24, color: '#ec4899', ring: '#5eead4', score: 650, hit: 0 },
        { id: `bmp_${t}_R`, tier: t, gummy: true, x: 426, y: top + 275, r: 24, color: '#2dd4bf', ring: '#fde047', score: 650, hit: 0 }
      );
    } else {
      addSeg(WALL_LEFT, top + 120, PLAYFIELD_CX - 120, top + 28, 0.85, 'arch');
      addSeg(PLAYFIELD_CX - 120, top + 28, PLAYFIELD_CX + 120, top + 28, 0.85, 'arch');
      addSeg(PLAYFIELD_CX + 120, top + 28, WALL_RIGHT, top + 120, 0.85, 'arch');
      bashToys.push({ id: 'sundae_crown', tier: 10, kind: 'crown', x: PLAYFIELD_CX, y: top + 315, r: 30, hits: 0, hitsNeeded: 3, recoil: 0, score: 5000, label: 'ICE-CREAM CROWN', triggersCrownMultiball: true });
      bumpers.push(
        { id: 'bmp_10_L', tier: 10, gummy: true, x: 165, y: top + 430, r: 24, color: '#fde047', ring: '#f472b6', score: 900, hit: 0 },
        { id: 'bmp_10_R', tier: 10, gummy: true, x: 407, y: top + 430, r: 24, color: '#5eead4', ring: '#fde047', score: 900, hit: 0 }
      );
      summitSeals.push(
        { idx: 0, tier: 10, x: 152, y: top + 195, r: 26, sealed: false, hit: false, flash: 0, color: '#f472b6' },
        { idx: 1, tier: 10, x: PLAYFIELD_CX, y: top + 165, r: 28, sealed: false, hit: false, flash: 0, color: '#fde047' },
        { idx: 2, tier: 10, x: 420, y: top + 195, r: 26, sealed: false, hit: false, flash: 0, color: '#5eead4' }
      );
    }
  }
  return { segments, bumpers, slingshots, flippers, barriers, saucers, ramps, spinners, wireforms: [], kickbacks, saverPosts, bashToys, summitSeals };
}
