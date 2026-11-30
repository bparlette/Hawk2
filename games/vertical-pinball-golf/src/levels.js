// SOLARIS LINKS — 9-Hole Vertical Pinball Golf + 19th Clubhouse Pavilion Summit
// Pure original championship links layout: fairway express, cup scoops, bunkers, water ponds.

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

export const HOLE_PARS = [3, 4, 3, 5, 4, 3, 4, 5, 4, 3];

export const TIER_THEMES = [
  { id: 1, name: 'Pine Valley · Par 3', homage: 'Fairway Express & Green Cup', par: 3, yds: 175,
    palette: { primary: '#4ade80', dark: '#0d3b1e', rim: '#fde047', wall: '#22c55e', glass: '#bbf7d0' },
    gateName: '1st Hole Cup Gate' },
  { id: 2, name: 'Sandstone Dogleg · Par 4', homage: 'Twin Bunkers & Bridged Creek', par: 4, yds: 410,
    palette: { primary: '#86efac', dark: '#144526', rim: '#fbbf24', wall: '#4ade80', glass: '#fef08a' },
    gateName: '2nd Hole Cup Gate' },
  { id: 3, name: 'Azalea Carry · Par 3', homage: 'Pond Crossing & Pin Challenge', par: 3, yds: 192,
    palette: { primary: '#f472b6', dark: '#164e32', rim: '#f9a8d4', wall: '#ec4899', glass: '#fbcfe8' },
    gateName: '3rd Hole Cup Gate' },
  { id: 4, name: 'Amber Ridge Long · Par 5', homage: 'Long Fairway Climb & Windmill', par: 5, yds: 545,
    palette: { primary: '#facc15', dark: '#1c4d28', rim: '#fde047', wall: '#eab308', glass: '#fef9c3' },
    gateName: '4th Hole Cup Gate' },
  { id: 5, name: 'Sapphire Lagoon · Par 4', homage: 'Coastal Water & Sand Traps', par: 4, yds: 428,
    palette: { primary: '#38bdf8', dark: '#0f4734', rim: '#7dd3fc', wall: '#0ea5e9', glass: '#bae6fd' },
    gateName: '5th Hole Cup Gate' },
  { id: 6, name: 'Birch Hollow · Par 3', homage: 'Tight Corridor & Cup Scoop', par: 3, yds: 164,
    palette: { primary: '#a3e635', dark: '#1b471e', rim: '#d9f99d', wall: '#84cc16', glass: '#ecfccb' },
    gateName: '6th Hole Cup Gate' },
  { id: 7, name: 'Cypress Bend · Par 4', homage: 'Dogleg Green & Chip Ramp', par: 4, yds: 446,
    palette: { primary: '#2dd4bf', dark: '#0d4034', rim: '#5eead4', wall: '#14b8a6', glass: '#ccfbf1' },
    gateName: '7th Hole Cup Gate' },
  { id: 8, name: 'Golden Dunes · Par 5', homage: 'Twin Bunkers & Eagle Express', par: 5, yds: 572,
    palette: { primary: '#fb923c', dark: '#2d3f19', rim: '#fdba74', wall: '#f97316', glass: '#ffedd5' },
    gateName: '8th Hole Cup Gate' },
  { id: 9, name: 'Champion Island · Par 4', homage: 'Island Green & Final Approach', par: 4, yds: 438,
    palette: { primary: '#f87171', dark: '#0e3c28', rim: '#fde047', wall: '#ef4444', glass: '#fecaca' },
    gateName: 'Clubhouse Approach' },
  { id: 10, name: '19th Clubhouse Pavilion', homage: 'Claret Trophy & Champion Putt', par: 3, yds: 120,
    palette: { primary: '#fde047', dark: '#123821', rim: '#ffffff', wall: '#eab308', glass: '#fef9c3' },
    gateName: 'Clubhouse Claret Cup' },
];

export function tierTopY(tier) {
  return (NUM_TIERS - tier) * TIER_H;
}

export function yToTier(y) {
  const t = Math.floor(y / TIER_H);
  return Math.max(1, Math.min(10, NUM_TIERS - t));
}

function makeSpline(pts) {
  const out = [];
  const sub = 14;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < sub; j++) {
      const t = j / sub;
      const t2 = t * t;
      const t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t +
        (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
        (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t +
        (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
        (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push({ x, y, s: 0 });
    }
  }
  const last = pts[pts.length - 1];
  out.push({ x: last[0], y: last[1], s: 0 });
  let s = 0;
  for (let i = 1; i < out.length; i++) {
    s += Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y);
    out[i].s = s;
  }
  return { points: out, length: Math.max(1, s) };
}

export function evalSplineAtS(spline, s) {
  const pts = spline.points;
  if (s <= 0) return pts[0];
  if (s >= spline.length) return pts[pts.length - 1];
  for (let i = 0; i < pts.length - 1; i++) {
    if (pts[i + 1].s >= s) {
      const d = Math.max(1e-5, pts[i + 1].s - pts[i].s);
      const u = (s - pts[i].s) / d;
      return {
        x: pts[i].x + (pts[i + 1].x - pts[i].x) * u,
        y: pts[i].y + (pts[i + 1].y - pts[i].y) * u,
      };
    }
  }
  return pts[pts.length - 1];
}

export function evalRampElevY(ramp, frac) {
  const peak = ramp.peakY3d ?? 60;
  if (frac < 0.14) return 14 + (peak - 14) * (frac / 0.14);
  if (frac > 0.88) return peak - (peak - 16) * ((frac - 0.88) / 0.12);
  return peak;
}

export function evalWireformElevY(wf, frac) {
  return 16 + Math.sin(frac * Math.PI) * 34;
}

export function buildMachine() {
  const segments = [];
  const bumpers = [];
  const slingshots = [];
  const flippers = [];
  const barriers = [];
  const saucers = [];
  const ramps = [];
  const wireforms = [];
  const kickbacks = [];
  const saverPosts = [];
  const bashToys = [];
  const rollovers = [];
  const targets = [];
  const bunkers = [];
  const waters = [];
  const cupFlags = [];
  const summitSeals = [];
  const labels = [];

  const addSeg = (ax, ay, bx, by, rest = 0.72, tag = 'wall') =>
    segments.push({ ax, ay, bx, by, rest, tag });

  const makeDeckDividers = (t, nextLeftX, nextRightX) => {
    const top = tierTopY(t);
    const colWall = WALL_RIGHT;
    addSeg(WALL_LEFT, top, WALL_LEFT, top + TIER_H, 0.7, 'outer');
    addSeg(colWall, t === 1 ? top + 175 : top, colWall, top + TIER_H, 0.7, 'outer');

    // Bottom drainage hopper with center drop & club flipper aprons
    const yBot = top + TIER_H;
    const fLx = 148, fRx = 424;
    addSeg(WALL_LEFT, yBot - 150, fLx, yBot - 48, 0.65, 'apron');
    addSeg(colWall, yBot - 150, fRx, yBot - 48, 0.65, 'apron');

    // Dual flippers per hole (52px playable center gap)
    flippers.push({
      id: `fl_${t}_L`, tier: t, side: 'L',
      px: 158, py: yBot - 52, len: 102,
      restAngle: 0.44, activeAngle: -0.58, angle: 0.44, prevAngle: 0.44, omega: 0,
    });
    flippers.push({
      id: `fl_${t}_R`, tier: t, side: 'R',
      px: 414, py: yBot - 52, len: 102,
      restAngle: Math.PI - 0.44, activeAngle: Math.PI + 0.58, angle: Math.PI - 0.44, prevAngle: Math.PI - 0.44, omega: 0,
    });

    // Side slingshot triangle wedges near lower fairway
    slingshots.push({
      id: `sl_${t}_L`, tier: t, side: 'L',
      verts: [[76, yBot - 220], [134, yBot - 135], [76, yBot - 135]],
      color: TIER_THEMES[t - 1].palette.primary, flash: 0,
    });
    slingshots.push({
      id: `sl_${t}_R`, tier: t, side: 'R',
      verts: [[496, yBot - 220], [438, yBot - 135], [496, yBot - 135]],
      color: TIER_THEMES[t - 1].palette.rim, flash: 0,
    });

    // Outlane guides (bottom Tier 1 has plunger exit opening cleanly)
    const yOutTop = yBot - 235;
    addSeg(56, yOutTop, 56, yBot - 125, 0.65, 'inlane');
    addSeg(516, yOutTop, 516, yBot - 125, 0.65, 'inlane');

    if (t < 10) {
      // Funnel guides up to central green & hole gate [216..356]
      addSeg(WALL_LEFT, top + 20, nextLeftX, top, 0.72, 'arch');
      addSeg(colWall, top + 20, nextRightX, top, 0.72, 'arch');
      barriers.push({
        id: `bar_${t}`,
        tier: t,
        y: top + 6,
        x1: nextLeftX,
        x2: nextRightX,
        hp: t <= 3 ? 1 : 2,
        maxHp: t <= 3 ? 1 : 2,
        broken: false,
        flash: 0,
        name: TIER_THEMES[t - 1].gateName,
        color: TIER_THEMES[t - 1].palette.primary,
      });
    } else {
      // Summit dome roof
      addSeg(WALL_LEFT, top + 120, PLAYFIELD_CX - 120, top + 28, 0.8, 'arch');
      addSeg(PLAYFIELD_CX - 120, top + 28, PLAYFIELD_CX + 120, top + 28, 0.8, 'arch');
      addSeg(PLAYFIELD_CX + 120, top + 28, colWall, top + 120, 0.8, 'arch');
    }
  };

  // Plunger launch lane (Tier 1 right side -> smooth upper-left arc into Hole 1 Putting Green & Gate)
  const top1 = tierTopY(1);
  const bot1 = top1 + TIER_H;
  addSeg(PLUNGER_WALL_X, top1 + 175, PLUNGER_WALL_X, bot1, 0.65, 'plunger');
  addSeg(584, top1 + 90, 584, bot1, 0.65, 'plunger');
  addSeg(584, top1 + 90, 502, top1 + 22, 0.78, 'arch');

  for (let t = 1; t <= 10; t++) {
    const top = tierTopY(t);
    const theme = TIER_THEMES[t - 1];
    const nextLX = 216;
    const nextRX = 356;

    makeDeckDividers(t, nextLX, nextRX);

    if (t === 1) {
      kickbacks.push({
        id: 'kb_1', tier: 1, x: 40, y: bot1 - 165, r: 16,
        lit: true, flash: 0, fireVx: 240, fireVy: -760,
      });
    }
    if (t > 1) {
      saverPosts.push({
        id: `sav_${t}`, tier: t, x: PLAYFIELD_CX, y: top + TIER_H - 26, r: 16,
        active: false, timer: 0,
      });
    }

    if (t < 10) {
      // Putting Cup Scoop atop each hole green
      const cupX = t % 2 === 1 ? PLAYFIELD_CX : (t % 4 === 0 ? 186 : 386);
      const cupY = top + 132;
      saucers.push({
        id: `cup_${t}`,
        tier: t,
        hole: t,
        isCupScoop: true,
        targetTier: t + 1,
        x: cupX,
        y: cupY,
        r: 25,
        holdTime: 0.45,
        cooldown: 0,
        color: '#fde047',
        score: 2500,
        label: `HOLE ${t} CUP`,
      });
      cupFlags.push({ tier: t, hole: t, x: cupX, y: cupY, sunk: false });
      labels.push({ x: cupX, y: cupY + 34, text: `CUP H${t}`, color: '#fde047', tier: t });

      // Central Fairway Express ramp ('nave_' prefix keeps slow-mo follow cam engaged!)
      const nextTop = tierTopY(t + 1);
      const fairwaySpline = makeSpline([
        [PLAYFIELD_CX, top + 530],
        [PLAYFIELD_CX, top + 340],
        [PLAYFIELD_CX, top + 170],
        [PLAYFIELD_CX, top - 10],
        [PLAYFIELD_CX, nextTop + 605],
      ]);
      ramps.push({
        id: `nave_${t}`,
        tier: t,
        toTier: t + 1,
        label: `FAIRWAY EXPRESS`,
        color: '#4ade80',
        glow: '#fde047',
        halfWidth: 26,
        peakY3d: 58,
        speed: 820,
        spline: fairwaySpline,
        entry: { x: PLAYFIELD_CX, y: top + 530, r: 28 },
        exit: { x: PLAYFIELD_CX, y: nextTop + 605 },
        dirX: 0,
        dirY: -1,
        isFairwayExpress: true,
        requiresBarrier: t,
        crackOnSealed: 1,
        sealedExitY: top + 195,
        sealedExitVx: (cupX - PLAYFIELD_CX) * 1.4,
        sealedExitVy: -520,
        exitVx: 0,
        exitVy: -280,
      });
      labels.push({ x: PLAYFIELD_CX, y: top + 562, text: 'FAIRWAY', color: '#86efac', tier: t });

      // Side Cart-Path Elevated Wireform (keeps side wing action lively)
      const sideX = t % 2 === 0 ? 112 : 458;
      const wfSpline = makeSpline([
        [sideX, top + 520],
        [sideX + (sideX < 286 ? 40 : -40), top + 360],
        [PLAYFIELD_CX + (sideX < 286 ? -70 : 70), top + 200],
      ]);
      wireforms.push({
        id: `wf_${t}_cart`,
        tier: t,
        toTier: t,
        color: '#fde047',
        spline: wfSpline,
        entry: { x: sideX, y: top + 520, r: 20 },
        exitVx: (cupX - PLAYFIELD_CX) * 0.8,
        exitVy: -420,
        speed: 740,
      });

      // Side Hazards: Sand Bunkers (slow trap) + Water Ponds (+1 penalty + drop zone)
      const bx = t % 2 === 1 ? 116 : 450;
      const wx = t % 2 === 1 ? 452 : 114;
      bunkers.push({
        id: `bunk_${t}`, tier: t, x: bx, y: top + 345, rx: 46, ry: 34,
      });
      labels.push({ x: bx, y: top + 388, text: 'BUNKER', color: '#fde68a', tier: t });

      waters.push({
        id: `water_${t}`, tier: t, x: wx, y: top + 325, rx: 46, ry: 38,
      });
      labels.push({ x: wx, y: top + 372, text: 'WATER +1', color: '#38bdf8', tier: t });

      // Yardage Marker Pop Bumpers flanking upper apron (keeps central corridor clear)
      bumpers.push(
        { id: `bmp_${t}_L`, tier: t, x: 146, y: top + 265, r: 22, color: theme.palette.primary, ring: '#fde047', score: 300, hit: 0 },
        { id: `bmp_${t}_R`, tier: t, x: 426, y: top + 265, r: 22, color: theme.palette.rim, ring: '#86efac', score: 300, hit: 0 }
      );

      // Stand-up Approach Target near Green
      targets.push({
        id: `tgt_${t}`, tier: t, x: t % 2 === 0 ? 415 : 158, y: top + 185, r: 16,
        color: '#fde047', score: 500, lit: false,
      });

      // Windmill / Pin Toy on Par 5 holes
      if (theme.par === 5) {
        bashToys.push({
          id: `mill_${t}`, tier: t, kind: 'windmill', x: t === 4 ? 156 : 416, y: top + 430, r: 26,
          hits: 0, hitsNeeded: 3, recoil: 0, score: 1500, color: '#fde047', ring: '#22c55e',
          label: 'WINDMILL',
        });
      }
    } else {
      // Tier 10: 19th Clubhouse Pavilion Summit!
      bashToys.push({
        id: 'crown', tier: 10, kind: 'trophy', x: PLAYFIELD_CX, y: top + 320, r: 30,
        hits: 0, hitsNeeded: 3, recoil: 0, score: 5000, color: '#fde047', ring: '#ffffff',
        label: 'CLARET TROPHY', triggersCrownMultiball: true,
      });
      bumpers.push(
        { id: 'bmp_10_L', tier: 10, x: 165, y: top + 440, r: 24, color: '#fde047', ring: '#4ade80', score: 800, hit: 0 },
        { id: 'bmp_10_R', tier: 10, x: 407, y: top + 440, r: 24, color: '#4ade80', ring: '#fde047', score: 800, hit: 0 }
      );
      summitSeals.push(
        { idx: 0, tier: 10, x: 152, y: top + 200, r: 26, sealed: false, hit: false, flash: 0, color: '#fde047' },
        { idx: 1, tier: 10, x: PLAYFIELD_CX, y: top + 168, r: 28, sealed: false, hit: false, flash: 0, color: '#4ade80' },
        { idx: 2, tier: 10, x: 420, y: top + 200, r: 26, sealed: false, hit: false, flash: 0, color: '#38bdf8' }
      );
      cupFlags.push({ tier: 10, hole: 10, x: PLAYFIELD_CX, y: top + 168, sunk: false });
      labels.push({ x: PLAYFIELD_CX, y: top + 208, text: 'CHAMPION CUP', color: '#fde047', tier: 10 });
    }
  }

  return {
    segments, bumpers, slingshots, flippers, barriers, saucers,
    ramps, wireforms, kickbacks, saverPosts, bashToys, rollovers,
    targets, bunkers, waters, cupFlags, summitSeals, labels,
  };
}
