// PINBALL GOLF — 9-Hole Vertical Golf Machine Blueprint (Abyssal Citadel engine)
// Continuous world: W = 600, TIER_H = 920, TOTAL_H = 9200. Tier t (1..9) = Hole t.
// Tier 10 = The Clubhouse (trophy terrace, camera backdrop for the final card).
// Each hole: tee box low, one fairway ramp up a side, tree bumpers in the rough,
// sand/water hazard zones, and THE CUP on the green under the dome.

export const WORLD_W = 600;
export const TIER_H = 920;
export const NUM_TIERS = 10;
export const TOTAL_H = TIER_H * NUM_TIERS; // 9200
export const BALL_R = 12;
export const PLAYFIELD_CX = 286;

export function tierTopY(tier) {
  return (NUM_TIERS - tier) * TIER_H;
}

export function yToTier(y) {
  const idx = Math.floor(Math.max(0, Math.min(TOTAL_H - 1, y)) / TIER_H);
  return NUM_TIERS - idx;
}

function catmullPoint(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
  };
}

export function sampleSpline(pts, samples = 40) {
  const out = [];
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n - 1, i + 2)];
    const steps = Math.max(4, Math.round(samples / (n - 1)));
    for (let s = 0; s < steps; s++) {
      out.push(catmullPoint(p0, p1, p2, p3, s / steps));
    }
  }
  out.push({ ...pts[n - 1] });
  let totalLen = 0;
  out[0].s = 0;
  for (let i = 1; i < out.length; i++) {
    totalLen += Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y);
    out[i].s = totalLen;
  }
  return { points: out, length: totalLen };
}

// Per-hole design table. Coordinates are hole-local (dy measured down from hole top).
// hazards: {kind:'sand'|'water', x, y, rx, ry, dropX?, dropY?} — hole-local.
export const HOLES = [
  { hole: 1, name: 'Dawn Hollow',    par: 3, yards: 342, teeX: 215, cupX: 360, cupY: 148, rampSide: 'L',
    hazards: [ { kind: 'sand', x: 452, y: 215, rx: 52, ry: 24 } ],
    bumpers: [[110, 430], [462, 440], [150, 300]] },
  { hole: 2, name: 'Foxglove Bend',  par: 4, yards: 418, teeX: 355, cupX: 212, cupY: 138, rampSide: 'R',
    hazards: [ { kind: 'sand', x: 128, y: 208, rx: 50, ry: 23 }, { kind: 'sand', x: 452, y: 520, rx: 54, ry: 25 } ],
    bumpers: [[470, 330], [96, 470], [452, 300]] },
  { hole: 3, name: 'Mirrorwater',    par: 4, yards: 436, teeX: 220, cupX: 300, cupY: 132, rampSide: 'L',
    hazards: [ { kind: 'water', x: 286, y: 612, rx: 100, ry: 26, dropX: 286, dropY: 706 }, { kind: 'sand', x: 408, y: 205, rx: 50, ry: 23 } ],
    bumpers: [[112, 420], [464, 428], [180, 318]] },
  { hole: 4, name: 'The Long Pines', par: 5, yards: 552, teeX: 350, cupX: 182, cupY: 150, rampSide: 'R',
    hazards: [ { kind: 'sand', x: 96, y: 214, rx: 48, ry: 22 }, { kind: 'sand', x: 470, y: 560, rx: 56, ry: 26 } ],
    bumpers: [[104, 400], [150, 520], [452, 360], [330, 300]] },
  { hole: 5, name: 'Kestrel Point',  par: 3, yards: 358, teeX: 225, cupX: 402, cupY: 158, rampSide: 'L',
    hazards: [ { kind: 'water', x: 438, y: 478, rx: 64, ry: 30, dropX: 438, dropY: 566 }, { kind: 'sand', x: 120, y: 220, rx: 48, ry: 22 } ],
    bumpers: [[110, 452], [250, 352], [470, 300]] },
  { hole: 6, name: 'Ember Creek',    par: 4, yards: 447, teeX: 350, cupX: 248, cupY: 128, rampSide: 'R',
    hazards: [ { kind: 'water', x: 240, y: 596, rx: 88, ry: 25, dropX: 240, dropY: 690 }, { kind: 'sand', x: 420, y: 200, rx: 50, ry: 23 } ],
    bumpers: [[462, 420], [118, 436], [330, 330]] },
  { hole: 7, name: 'Amberfall',      par: 5, yards: 568, teeX: 215, cupX: 332, cupY: 142, rampSide: 'L',
    hazards: [ { kind: 'water', x: 196, y: 646, rx: 80, ry: 24, dropX: 196, dropY: 730 }, { kind: 'sand', x: 452, y: 214, rx: 52, ry: 24 }, { kind: 'sand', x: 120, y: 540, rx: 50, ry: 23 } ],
    bumpers: [[458, 404], [140, 330], [300, 286], [470, 540]] },
  { hole: 8, name: 'The Island',     par: 3, yards: 371, teeX: 345, cupX: 206, cupY: 152, rampSide: 'R',
    hazards: [ { kind: 'sand', x: 110, y: 206, rx: 46, ry: 21 }, { kind: 'sand', x: 330, y: 196, rx: 46, ry: 21 } ],
    bumpers: [[466, 452], [120, 470], [286, 392]] },
  { hole: 9, name: 'Solstice Green', par: 4, yards: 465, teeX: 286, cupX: 286, cupY: 124, rampSide: 'L',
    hazards: [ { kind: 'water', x: 286, y: 618, rx: 110, ry: 27, dropX: 286, dropY: 712 }, { kind: 'sand', x: 140, y: 196, rx: 48, ry: 22 }, { kind: 'sand', x: 432, y: 196, rx: 48, ry: 22 } ],
    bumpers: [[108, 420], [464, 420], [180, 330], [392, 330]] },
];

const HOLE_ACCENTS = ['#7ec850', '#6ab04c', '#57b8c9', '#5da244', '#79c25f', '#e08a4c', '#d9a441', '#c9714a', '#e0b34e'];

export const TIER_THEMES = HOLES.map((h, i) => ({
  tier: i + 1,
  name: `Hole ${h.hole} · ${h.name}`,
  homage: `Par ${h.par} · ${h.yards} yd`,
  palette: {
    bgTop: '#274d1e', bgBot: '#12240d', primary: HOLE_ACCENTS[i], brass: '#d9a84e',
    rim: '#fef3c7', glow: 'rgba(126, 200, 80, 0.30)', shaft: 'rgba(254, 240, 138, 0.13)',
  },
  barrierName: null,
  barrierHp: 0,
}));
TIER_THEMES.push({
  tier: 10,
  name: 'The Clubhouse',
  homage: 'Trophy Terrace',
  palette: {
    bgTop: '#3a2a12', bgBot: '#170f05', primary: '#facc15', brass: '#d9a84e',
    rim: '#fef9c3', glow: 'rgba(250, 204, 21, 0.40)', shaft: 'rgba(254, 249, 195, 0.22)',
  },
  barrierName: null,
  barrierHp: 0,
});

export function buildMachine() {
  const walls = [];
  const flippers = [];
  const bumpers = [];
  const slingshots = [];
  const posts = [];
  const inserts = [];
  const barriers = [];
  const ramps = [];
  const wireforms = [];
  const tunnels = [];
  const dropTargetBanks = [];
  const spinners = [];
  const captiveBalls = [];
  const bashToys = [];
  const diverters = [];
  const saucers = [];
  const gears = [];
  const targets = [];
  const rollovers = [];
  const magWells = [];
  const oneWayGates = [];
  const kickbacks = [];
  const saverPosts = [];
  const cups = [];
  const hazards = [];
  const holesMeta = [];

  function addPolyWalls(pts, opts = {}) {
    for (let i = 0; i < pts.length - 1; i++) {
      walls.push({
        x1: pts[i][0], y1: pts[i][1],
        x2: pts[i + 1][0], y2: pts[i + 1][1],
        tier: opts.tier || 1,
        restitution: opts.restitution ?? 0.54,
        hidden: !!opts.hidden,
        neon: opts.neon || '#d9a84e',
        brass: opts.brass ?? true,
      });
    }
  }

  for (let tier = 1; tier <= 9; tier++) {
    const H = HOLES[tier - 1];
    const th = TIER_THEMES[tier - 1];
    const top = tierTopY(tier);
    const bot = top + TIER_H;
    const L = (x, dy) => [x, top + dy]; // hole-local point helper

    holesMeta.push({
      hole: tier, par: H.par, yards: H.yards, name: H.name,
      tee: { x: H.teeX, y: top + 795 },
      cup: { x: H.cupX, y: top + H.cupY },
      rampSide: H.rampSide,
      top, bot,
    });

    // --- Closed dome over the green (the ball leaves the hole only through the cup) ---
    addPolyWalls([
      L(28, 205), L(34, 112), L(96, 50), L(205, 18), L(300, 10), L(395, 18), L(504, 50), L(538, 112), L(544, 205),
    ], { tier, neon: th.palette.rim });

    // --- Side walls down to the flipper guides ---
    addPolyWalls([L(28, 205), L(28, 742)], { tier, neon: th.palette.rim });
    addPolyWalls([L(544, 205), L(544, 742)], { tier, neon: th.palette.rim });

    // --- Funnel guides onto the flippers ---
    const bY = bot - 96;
    addPolyWalls([L(28, 742), [178, bY]], { tier, neon: th.palette.primary });
    addPolyWalls([L(544, 742), [394, bY]], { tier, neon: th.palette.primary });

    // --- Slingshots (rough-edge kickers) + their posts — proven cathedral geometry ---
    const slAxL = 114, slAyL = bot - 266, slBxL = 114, slByL = bot - 184, slCxL = 166, slCyL = bot - 152;
    const slAxR = 458, slAyR = bot - 266, slBxR = 458, slByR = bot - 184, slCxR = 406, slCyR = bot - 152;
    slingshots.push(
      { ax: slAxL, ay: slAyL, bx: slBxL, by: slByL, cx: slCxL, cy: slCyL, tier, color: th.palette.primary, brass: th.palette.brass, kick: 620, flash: 0 },
      { ax: slAxR, ay: slAyR, bx: slBxR, by: slByR, cx: slCxR, cy: slCyR, tier, color: th.palette.primary, brass: th.palette.brass, kick: 620, flash: 0 },
    );
    posts.push(
      { x: slAxL, y: slAyL, r: 6.5, tier, color: th.palette.brass, ring: th.palette.primary },
      { x: slBxL, y: slByL, r: 6.5, tier, color: th.palette.brass, ring: th.palette.primary },
      { x: slCxL, y: slCyL, r: 6.5, tier, color: th.palette.brass, ring: th.palette.primary },
      { x: slAxR, y: slAyR, r: 6.5, tier, color: th.palette.brass, ring: th.palette.primary },
      { x: slBxR, y: slByR, r: 6.5, tier, color: th.palette.brass, ring: th.palette.primary },
      { x: slCxR, y: slCyR, r: 6.5, tier, color: th.palette.brass, ring: th.palette.primary },
    );

    // --- The club pair (one pair of flippers per hole) ---
    flippers.push(
      {
        id: `h${tier}_bl`, tier, side: 'left', role: 'bottom',
        px: 178, py: bY, len: 74, rBase: 10.5, rTip: 6.5,
        restAngle: 0.46, activeAngle: -0.58,
        angle: 0.46, omega: 0, targetAngle: 0.46,
      },
      {
        id: `h${tier}_br`, tier, side: 'right', role: 'bottom',
        px: 394, py: bY, len: 74, rBase: 10.5, rTip: 6.5,
        restAngle: Math.PI - 0.46, activeAngle: Math.PI + 0.58,
        angle: Math.PI - 0.46, omega: 0, targetAngle: Math.PI - 0.46,
      },
    );

    // --- Green bowl: gentle funnel guides below the cup so a soft ball settles toward it ---
    const cx = H.cupX, cy = top + H.cupY;
    addPolyWalls([[cx - 104, cy + 56], [cx - 36, cy + 70]], { tier, neon: '#fef3c7', restitution: 0.32 });
    addPolyWalls([[cx + 104, cy + 56], [cx + 36, cy + 70]], { tier, neon: '#fef3c7', restitution: 0.32 });

    // --- THE CUP (signature mechanism — capture / lip-out live in physics.js) ---
    cups.push({
      id: `cup_${tier}`, hole: tier, tier, x: cx, y: cy, r: 15,
      lipSpeed: 330, cooldown: 0, wobble: 0,
      flagColor: tier === 9 ? '#facc15' : '#ef4444',
    });

    // --- Fairway ramp: the express line up one side, exits onto the green approach ---
    const left = H.rampSide === 'L';
    const entryX = left ? 138 : 434;
    const exitX = cx + (cx <= PLAYFIELD_CX ? 118 : -118);
    const splinePts = left
      ? [ { x: 138, y: top + 548 }, { x: 88, y: top + 425 }, { x: 94, y: top + 305 }, { x: 168, y: top + 238 }, { x: exitX, y: top + 224 } ]
      : [ { x: 434, y: top + 548 }, { x: 484, y: top + 425 }, { x: 478, y: top + 305 }, { x: 404, y: top + 238 }, { x: exitX, y: top + 224 } ];
    const dir = left ? { x: -0.36, y: -0.93 } : { x: 0.36, y: -0.93 };
    ramps.push({
      id: `ramp_${tier}_fairway`, tier, toTier: tier, requiresBarrier: null, isGlassTube: false,
      entry: { x: entryX, y: top + 548, r: 22 }, dirX: dir.x, dirY: dir.y, minSpeed: 215, halfWidth: 16,
      wireformId: null, crackOnSealed: 0,
      spline: sampleSpline(splinePts),
      exitSplineOpen: sampleSpline(splinePts),
      exitVxOpen: cx <= PLAYFIELD_CX ? -130 : 130, exitVyOpen: 165,
      color: th.palette.primary, glow: '#fef08a', label: 'FAIRWAY',
    });

    // --- Tree bumpers in the rough (never on the express line) ---
    for (const [bx, by] of H.bumpers) {
      bumpers.push({
        x: bx, y: top + by, r: 24, tier,
        color: '#2f6b2f', ring: '#a7d489', brass: '#8a5a2b',
        score: 100, hit: 0, kick: 545,
      });
    }

    // --- Hazard zones (sand slows the ball; water costs a stroke and re-drops tee-side) ---
    for (const hz of H.hazards) {
      hazards.push({
        kind: hz.kind, tier, hole: tier,
        x: hz.x, y: top + hz.y, rx: hz.rx, ry: hz.ry,
        dropX: hz.dropX ?? null, dropY: hz.dropY != null ? top + hz.dropY : null,
      });
    }

    // --- Labels ---
    inserts.push(
      { x: H.teeX, y: top + 838, kind: 'circle', angle: 0, color: '#fef3c7', label: 'TEE', tier },
      { x: cx, y: cy - 54, kind: 'circle', angle: 0, color: th.palette.primary, label: `PAR ${H.par}`, tier },
    );
  }

  // Tier 10: The Clubhouse — a quiet trophy terrace the camera visits on the final card.
  {
    const tier = 10;
    const th = TIER_THEMES[9];
    const top = tierTopY(10);
    const bot = top + TIER_H;
    addPolyWalls([
      [28, bot - 130], [28, top + 195], [44, top + 96], [108, top + 34], [226, top],
    ], { tier, neon: th.palette.rim });
    addPolyWalls([
      [544, bot - 130], [544, top + 195], [528, top + 96], [464, top + 34], [346, top],
    ], { tier, neon: th.palette.rim });
    addPolyWalls([[28, bot - 130], [206, bot - 14]], { tier, neon: th.palette.rim, restitution: 0.38 });
    addPolyWalls([[544, bot - 130], [366, bot - 14]], { tier, neon: th.palette.rim, restitution: 0.38 });
    const bY = bot - 96;
    flippers.push(
      { id: 'h10_bl', tier, side: 'left', role: 'bottom', px: 178, py: bY, len: 74, rBase: 10.5, rTip: 6.5, restAngle: 0.46, activeAngle: -0.58, angle: 0.46, omega: 0, targetAngle: 0.46 },
      { id: 'h10_br', tier, side: 'right', role: 'bottom', px: 394, py: bY, len: 74, rBase: 10.5, rTip: 6.5, restAngle: Math.PI - 0.46, activeAngle: Math.PI + 0.58, angle: Math.PI - 0.46, omega: 0, targetAngle: Math.PI - 0.46 },
    );
    inserts.push({ x: PLAYFIELD_CX, y: top + 300, kind: 'circle', angle: 0, color: '#facc15', label: 'CLUBHOUSE', tier });
  }

  const h1 = HOLES[0];
  return {
    width: WORLD_W,
    tierH: TIER_H,
    totalH: TOTAL_H,
    numTiers: NUM_TIERS,
    ballR: BALL_R,
    cx: PLAYFIELD_CX,
    plunger: { x: h1.teeX, restY: tierTopY(1) + 795, laneXMin: 544, laneXMax: 578 },
    drainY: TOTAL_H - 12,
    themes: TIER_THEMES,
    holes: holesMeta,
    cups,
    hazards,
    walls,
    flippers,
    bumpers,
    slingshots,
    posts,
    inserts,
    barriers,
    ramps,
    wireforms,
    tunnels,
    dropTargetBanks,
    spinners,
    captiveBalls,
    bashToys,
    diverters,
    saucers,
    gears,
    targets,
    rollovers,
    magWells,
    oneWayGates,
    kickbacks,
    saverPosts,
  };
}
