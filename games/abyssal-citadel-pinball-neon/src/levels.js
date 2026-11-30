// SOLARIS CATHEDRAL — Unified 10-Tier Vertical Pinball Machine Blueprint
// Continuous world: W = 600, TIER_H = 920, TOTAL_H = 9200 (Tier 1 at bottom, Tier 10 at summit).
// Center playfield axis: cx = 286 (walls x = 28..544; Tier 1 shooter lane x = 544..578).
// Upward-only architecture: every ramp, tube, VUK rail, 360-degree vertical loop, and tunnel carries the ball UPWARD.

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

export function sampleSplineAtFrac(spline, frac) {
  const pts = spline.points;
  const u = frac < 0 ? 0 : frac > 1 ? 1 : frac;
  const targetS = u * spline.length;
  for (let i = 1; i < pts.length; i++) {
    if (pts[i].s >= targetS || i === pts.length - 1) {
      const a = pts[i - 1];
      const b = pts[i];
      const span = Math.max(1e-5, b.s - a.s);
      const t = Math.max(0, Math.min(1, (targetS - a.s) / span));
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const l = Math.max(1e-5, Math.hypot(dx, dy));
      return {
        x: a.x + dx * t,
        y: a.y + dy * t,
        dx: dx / l,
        dy: dy / l,
        s: targetS,
      };
    }
  }
  return { x: pts[0].x, y: pts[0].y, dx: 0, dy: -1, s: 0 };
}

function smoothstep(t) {
  const x = t < 0 ? 0 : t > 1 ? 1 : t;
  return x * x * (3 - 2 * x);
}

export function evalRampElevY(ramp, u) {
  const t = u < 0 ? 0 : u > 1 ? 1 : u;
  const entryY = ramp.isGlassTube ? 13 : 1;
  const topY = ramp.highY || (ramp.isHelix ? 84 : 56);
  if (ramp.isHelix) {
    if (t < 0.22) {
      return entryY + (44 - entryY) * smoothstep(t / 0.22);
    }
    if (t < 0.78) {
      const k = (t - 0.22) / 0.56;
      return 44 + (topY - 44) * smoothstep(k) + Math.sin(k * Math.PI) * 8;
    }
    return topY;
  }
  if (t < 0.16) {
    return entryY + (topY - entryY) * smoothstep(t / 0.16);
  }
  return topY + Math.sin(((t - 0.16) / 0.84) * Math.PI) * 6;
}

export function evalRampBallY(ramp, u) {
  const base = evalRampElevY(ramp, u);
  return ramp.isGlassTube ? base : base + 12;
}

export function evalWireformElevY(wf, u) {
  const t = u < 0 ? 0 : u > 1 ? 1 : u;
  const startY = wf.startY ?? (wf.startsHigh ? 82 : 16);
  const peakY = wf.peakY ?? (wf.startsHigh ? 92 : 56);
  const endY = wf.endY ?? (wf.startsHigh ? (wf.isAscentBridge ? 16 : 22) : 16);
  if (wf.startsHigh) {
    if (t < 0.72) {
      const k = t / 0.72;
      return startY + (peakY - startY) * Math.sin(k * Math.PI);
    }
    return startY + (endY - startY) * smoothstep((t - 0.72) / 0.28);
  }
  if (t < 0.18) {
    return 16 + (peakY - 16) * smoothstep(t / 0.18);
  }
  if (t < 0.82) {
    const k = (t - 0.18) / 0.64;
    return peakY + Math.sin(k * Math.PI) * 6;
  }
  return peakY + (endY - peakY) * smoothstep((t - 0.82) / 0.18);
}

/**
 * Evaluates a continuous 3D pose along a wireform that contains a full 360-degree vertical loop.
 * Coordinates map smoothly from spline entry -> 360-deg overhead vertical circle -> Tier N+1 descent bridge.
 */
export function evalVerticalLoopPose(wf, frac) {
  const f = frac < 0 ? 0 : frac > 1 ? 1 : frac;
  const f0 = wf.loopStartFrac ?? 0.18;
  const f1 = wf.loopEndFrac ?? 0.74;
  const R = wf.loopRadius ?? 42;
  const baseY = wf.loopBaseY3d ?? 54;
  const spread = wf.loopLateralSpread ?? 42;
  const anchor = sampleSplineAtFrac(wf.spline, (f0 + f1) * 0.5);

  if (f < f0) {
    const u = f / Math.max(1e-4, f0);
    const entryPt = {
      x: anchor.x - spread * 0.5,
      y: anchor.y,
    };
    const pStart = wf.spline.points[0];
    const pMid = sampleSplineAtFrac(wf.spline, f0 * 0.5);
    // Quadratic Bezier for C1 smooth lead into vertical loop bottom
    const omt = 1 - u;
    return {
      x: omt * omt * pStart.x + 2 * omt * u * pMid.x + u * u * entryPt.x,
      y: omt * omt * pStart.y + 2 * omt * u * pMid.y + u * u * entryPt.y,
      y3d: (wf.startY ?? 58) + (baseY - (wf.startY ?? 58)) * smoothstep(u),
      inLoop: false,
      loopU: 0,
    };
  }

  if (f <= f1) {
    const u = (f - f0) / Math.max(1e-4, f1 - f0);
    const theta = u * Math.PI * 2;
    return {
      x: anchor.x + (u - 0.5) * spread,
      y: anchor.y - Math.sin(theta) * R,
      y3d: baseY + (1 - Math.cos(theta)) * R,
      inLoop: true,
      loopU: u,
    };
  }

  const u = (f - f1) / Math.max(1e-4, 1 - f1);
  const exitPt = {
    x: anchor.x + spread * 0.5,
    y: anchor.y,
  };
  const pEnd = wf.spline.points[wf.spline.points.length - 1];
  const pMidOut = { x: (exitPt.x + pEnd.x) * 0.5 + 14, y: (exitPt.y + pEnd.y) * 0.5 };
  const omt = 1 - u;
  return {
    x: omt * omt * exitPt.x + 2 * omt * u * pMidOut.x + u * u * pEnd.x,
    y: omt * omt * exitPt.y + 2 * omt * u * pMidOut.y + u * u * pEnd.y,
    y3d: baseY + ((wf.endY ?? 18) - baseY) * smoothstep(u),
    inLoop: false,
    loopU: 1,
  };
}

export const TIER_THEMES = [
  {
    tier: 1,
    name: 'Emerald Pipe Crypt',
    homage: 'Submerged Masonry, Spring Coil & Warp Alcove',
    palette: {
      bgTop: '#3e1e12', bgBot: '#190b06', primary: '#10b981', brass: '#f59e0b',
      rim: '#fde68a', glow: 'rgba(16, 185, 129, 0.34)', shaft: 'rgba(253, 224, 130, 0.12)',
    },
    barrierName: 'Emerald Prism Seal',
    barrierHp: 1,
  },
  {
    tier: 2,
    name: 'Golden Sanctuary Nave',
    homage: 'Prism Cube Altar & Emerald Glass Warp Conduit',
    palette: {
      bgTop: '#331b13', bgBot: '#130805', primary: '#38bdf8', brass: '#fbbf24',
      rim: '#fef08a', glow: 'rgba(56, 189, 248, 0.34)', shaft: 'rgba(254, 240, 138, 0.13)',
    },
    barrierName: 'Sanctuary Glass Gate',
    barrierHp: 2,
  },
  {
    tier: 3,
    name: 'Green Hill Cloister',
    homage: 'Checkerboard Earth, 360-Deg Loop, Palms & Sunflowers',
    isGreenHill: true,
    palette: {
      bgTop: '#264618', bgBot: '#13210b', primary: '#22c55e', brass: '#facc15',
      rim: '#bbf7d0', glow: 'rgba(34, 197, 94, 0.36)', shaft: 'rgba(254, 240, 138, 0.14)',
    },
    barrierName: 'Emerald Loop Seal',
    barrierHp: 2,
  },
  {
    tier: 4,
    name: 'Clockwork Belfry',
    homage: 'Grandfather Dial, Under-Deck Gears & Belfry Bell',
    palette: {
      bgTop: '#2c1117', bgBot: '#110508', primary: '#fb7185', brass: '#eab308',
      rim: '#fecdd3', glow: 'rgba(244, 63, 94, 0.38)', shaft: 'rgba(253, 224, 71, 0.14)',
    },
    barrierName: 'Rose-Window Portcullis',
    barrierHp: 2,
  },
  {
    tier: 5,
    name: 'Crystalline Prism Hall',
    homage: 'Golden Ring Run & Double-Decker Wireform Crossing',
    palette: {
      bgTop: '#2e1e14', bgBot: '#130a06', primary: '#22d3ee', brass: '#f59e0b',
      rim: '#a5f3fc', glow: 'rgba(34, 211, 238, 0.38)', shaft: 'rgba(254, 240, 138, 0.15)',
    },
    barrierName: 'Diamond Prism Barrier',
    barrierHp: 2,
  },
  {
    tier: 6,
    name: 'Sunlit Royal Rotunda',
    homage: 'Gilded Cupolas, 360-Deg Vertical Loop & Lock Vault',
    palette: {
      bgTop: '#432514', bgBot: '#1a0d06', primary: '#fbbf24', brass: '#3b82f6',
      rim: '#fef3c7', glow: 'rgba(251, 191, 36, 0.40)', shaft: 'rgba(254, 249, 195, 0.18)',
    },
    barrierName: 'Rotunda Gold Seal',
    barrierHp: 2,
  },
  {
    tier: 7,
    name: 'Alchemical Brass Dynamo',
    homage: 'Copper Conduits, Spectral Lamp & Prism Chasm',
    palette: {
      bgTop: '#2c1826', bgBot: '#10070e', primary: '#e879f9', brass: '#14b8a6',
      rim: '#f5d0fe', glow: 'rgba(232, 121, 249, 0.38)', shaft: 'rgba(253, 224, 130, 0.14)',
    },
    barrierName: 'Alchemical Flux Gate',
    barrierHp: 2,
  },
  {
    tier: 8,
    name: 'Obsidian Drawbridge Keep',
    homage: 'Molten Moat, Iron Shield & Drawbridge Lever',
    palette: {
      bgTop: '#281412', bgBot: '#0d0605', primary: '#f97316', brass: '#dc2626',
      rim: '#fed7aa', glow: 'rgba(249, 115, 22, 0.42)', shaft: 'rgba(253, 186, 116, 0.16)',
    },
    barrierName: 'Obsidian Drawbridge',
    barrierHp: 2,
  },
  {
    tier: 9,
    name: 'Celestial Brass Orrery',
    homage: 'Starlight Zodiac & Orbital Gravity Wells',
    palette: {
      bgTop: '#241b2c', bgBot: '#0c0b18', primary: '#818cf8', brass: '#fde047',
      rim: '#e0e7ff', glow: 'rgba(129, 140, 248, 0.42)', shaft: 'rgba(254, 240, 138, 0.18)',
    },
    barrierName: 'Orrery Horizon Lock',
    barrierHp: 2,
  },
  {
    tier: 10,
    name: 'The Solstice Crown Spire',
    homage: 'Rose Apse, Twin Spires & Star Shimmer Multiball',
    palette: {
      bgTop: '#4c2914', bgBot: '#1d0e06', primary: '#facc15', brass: '#10b981',
      rim: '#fef9c3', glow: 'rgba(250, 204, 21, 0.46)', shaft: 'rgba(254, 249, 195, 0.28)',
    },
    barrierName: null,
    barrierHp: 0,
  },
];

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
  const underWindows = [];
  const ringRuns = [];
  const warpPipes = [];
  const organBanks = [];
  const candleRows = [];
  const summitSeals = [];

  function addPolyWalls(pts, opts = {}) {
    for (let i = 0; i < pts.length - 1; i++) {
      walls.push({
        x1: pts[i][0], y1: pts[i][1],
        x2: pts[i + 1][0], y2: pts[i + 1][1],
        tier: opts.tier || 1,
        restitution: opts.restitution ?? 0.54,
        hidden: !!opts.hidden,
        neon: opts.neon || '#fbbf24',
        brass: opts.brass ?? true,
      });
    }
  }

  function addDropBank(bankId, tier, pts, labels, color, damageBarrier = 1, relightKickback = false) {
    const bank = {
      id: bankId,
      tier,
      color,
      damageBarrier,
      relightKickback,
      resetTimer: 0,
      completedCount: 0,
      targets: [],
    };
    const n = labels.length;
    const ax = pts[0][0], ay = pts[0][1];
    const bx = pts[1][0], by = pts[1][1];
    const dx = bx - ax, dy = by - ay;
    const L = Math.hypot(dx, dy);
    let nx = -dy / L, ny = dx / L;
    const midX = (ax + bx) * 0.5;
    if ((286 - midX) * nx < 0) {
      nx = -nx; ny = -ny;
    }
    for (let i = 0; i < n; i++) {
      const f0 = i / n + 0.03;
      const f1 = (i + 1) / n - 0.03;
      bank.targets.push({
        id: `${bankId}_${i}`,
        label: labels[i],
        x1: ax + dx * f0, y1: ay + dy * f0,
        x2: ax + dx * f1, y2: ay + dy * f1,
        cx: ax + dx * ((f0 + f1) * 0.5),
        cy: ay + dy * ((f0 + f1) * 0.5),
        nx, ny,
        down: false,
        flash: 0,
      });
    }
    dropTargetBanks.push(bank);
  }

  for (let tier = 1; tier <= NUM_TIERS; tier++) {
    const th = TIER_THEMES[tier - 1];
    const top = tierTopY(tier);
    const bot = top + TIER_H;
    const isBottom = tier === 1;
    const isTop = tier === NUM_TIERS;

    // 1. OUTER CABINET ARCHES & INTER-TIER THROAT [226..346] (Centered on cx=286)
    if (isBottom) {
      addPolyWalls([
        [28, bot - 130],
        [28, top + 195],
        [44, top + 96],
        [108, top + 34],
        [226, top],
      ], { tier, neon: th.palette.rim });

      addPolyWalls([
        [544, bot - 130],
        [544, top + 205],
      ], { tier, neon: th.palette.brass });

      addPolyWalls([
        [544, bot - 28],
        [578, bot - 28],
        [578, top + 188],
        [556, top + 96],
        [484, top + 34],
        [346, top],
      ], { tier, neon: th.palette.rim });

      oneWayGates.push({
        x1: 544, y1: top + 205, x2: 576, y2: top + 162,
        nx: -0.78, ny: -0.62,
        tier, color: th.palette.brass,
      });

      // Apron & Inlane/Outlane Dividers
      addPolyWalls([[28, bot - 130], [206, bot - 14]], { tier, neon: th.palette.rim, restitution: 0.38 });
      addPolyWalls([[544, bot - 130], [366, bot - 14]], { tier, neon: th.palette.rim, restitution: 0.38 });
      addPolyWalls([[70, bot - 260], [70, bot - 164], [178, bot - 96]], { tier, neon: th.palette.primary });
      addPolyWalls([[502, bot - 260], [502, bot - 164], [394, bot - 96]], { tier, neon: th.palette.primary });

      posts.push(
        { x: 70, y: bot - 260, r: 7.5, tier, color: '#fbbf24', ring: '#fb7185' },
        { x: 502, y: bot - 260, r: 7.5, tier, color: '#fbbf24', ring: '#fb7185' },
      );

      kickbacks.push({
        id: 'kb_1', tier: 1, x: 49, y: bot - 165, r: 17,
        lit: true, flash: 0, fireVy: -1080, fireVx: 48, label: 'KICKBACK',
      });

      rollovers.push(
        { x: 49, y: bot - 210, r: 13, tier, group: 'sola', idx: 0, lit: false, label: 'S', color: '#fbbf24', score: 350 },
        { x: 92, y: bot - 210, r: 13, tier, group: 'sola', idx: 1, lit: false, label: 'O', color: '#fbbf24', score: 350 },
        { x: 480, y: bot - 210, r: 13, tier, group: 'sola', idx: 2, lit: false, label: 'L', color: '#fbbf24', score: 350 },
        { x: 523, y: bot - 210, r: 13, tier, group: 'sola', idx: 3, lit: false, label: 'A', color: '#fbbf24', score: 350 },
      );

      rollovers.push(
        { x: 205, y: top + 108, r: 15, tier, group: 'skill', idx: 0, isSkillShot: true, lit: false, label: '★', color: '#fef08a', score: 2500 },
        { x: 368, y: top + 108, r: 15, tier, group: 'top1', idx: 0, lit: false, label: 'I', color: '#10b981', score: 500 },
      );

      inserts.push(
        { x: 49, y: bot - 186, kind: 'arrow', angle: -Math.PI / 2, color: '#10b981', label: '', tier, refKickback: 'kb_1' },
        { x: 286, y: bot - 54, kind: 'shield', angle: 0, color: '#fbbf24', label: 'SAVE', tier, isBallSave: true },
      );
    } else if (isTop) {
      addPolyWalls([
        [226, bot],
        [152, bot - 54],
        [28, bot - 182],
        [28, top + 190],
        [58, top + 84],
        [154, top + 30],
        [286, top + 20],
        [418, top + 30],
        [514, top + 84],
        [544, top + 190],
        [544, bot - 182],
        [420, bot - 54],
        [346, bot],
      ], { tier, neon: th.palette.rim });
    } else {
      addPolyWalls([
        [226, bot],
        [146, bot - 54],
        [28, bot - 182],
        [28, top + 195],
        [44, top + 96],
        [108, top + 34],
        [226, top],
      ], { tier, neon: th.palette.rim });

      addPolyWalls([
        [346, bot],
        [426, bot - 54],
        [544, bot - 182],
        [544, top + 195],
        [528, top + 96],
        [464, top + 34],
        [346, top],
      ], { tier, neon: th.palette.rim });
    }

    const bY = bot - 96;
    if (!isBottom) {
      addPolyWalls([[28, bot - 182], [178, bY]], { tier, neon: th.palette.primary });
      addPolyWalls([[544, bot - 182], [394, bY]], { tier, neon: th.palette.primary });

      saverPosts.push({
        id: `saver_${tier}`, tier, x: PLAYFIELD_CX, y: bot - 54, r: 10.5,
        timer: 0, active: false, color: '#fbbf24',
      });
      inserts.push({
        x: PLAYFIELD_CX, y: bot - 54, kind: 'shield', angle: 0, color: th.palette.brass,
        label: '', tier, refSaverTier: tier,
      });
    }

    // Symmetric Stained-Glass Slingshots + 3 Bolted Brass Star Posts
    const slAxL = 114, slAyL = bot - 266, slBxL = 114, slByL = bot - 184, slCxL = 166, slCyL = bot - 152;
    const slAxR = 458, slAyR = bot - 266, slBxR = 458, slByR = bot - 184, slCxR = 406, slCyR = bot - 152;
    slingshots.push(
      { ax: slAxL, ay: slAyL, bx: slBxL, by: slByL, cx: slCxL, cy: slCyL, tier, color: th.palette.primary, brass: th.palette.brass, kick: 640, flash: 0 },
      { ax: slAxR, ay: slAyR, bx: slBxR, by: slByR, cx: slCxR, cy: slCyR, tier, color: th.palette.primary, brass: th.palette.brass, kick: 640, flash: 0 },
    );
    posts.push(
      { x: slAxL, y: slAyL, r: 6.5, tier, color: th.palette.brass, ring: th.palette.primary },
      { x: slBxL, y: slByL, r: 6.5, tier, color: th.palette.brass, ring: th.palette.primary },
      { x: slCxL, y: slCyL, r: 6.5, tier, color: th.palette.brass, ring: th.palette.primary },
      { x: slAxR, y: slAyR, r: 6.5, tier, color: th.palette.brass, ring: th.palette.primary },
      { x: slBxR, y: slByR, r: 6.5, tier, color: th.palette.brass, ring: th.palette.primary },
      { x: slCxR, y: slCyR, r: 6.5, tier, color: th.palette.brass, ring: th.palette.primary },
    );

    // 2. BOTTOM FLIPPER PAIR
    flippers.push(
      {
        id: `t${tier}_bl`, tier, side: 'left', role: 'bottom',
        px: 178, py: bY, len: 74, rBase: 10.5, rTip: 6.5,
        restAngle: 0.46, activeAngle: -0.58,
        angle: 0.46, omega: 0, targetAngle: 0.46,
      },
      {
        id: `t${tier}_br`, tier, side: 'right', role: 'bottom',
        px: 394, py: bY, len: 74, rBase: 10.5, rTip: 6.5,
        restAngle: Math.PI - 0.46, activeAngle: Math.PI + 0.58,
        angle: Math.PI - 0.46, omega: 0, targetAngle: Math.PI - 0.46,
      },
    );

    // 3. UPPER FLIPPER PAIR + ORBIT-SAFE UPPER FUNNEL WINGS
    const uY = top + 258;
    addPolyWalls([[78, top + 206], [152, uY]], { tier, neon: th.palette.brass });
    addPolyWalls([[494, top + 206], [420, uY]], { tier, neon: th.palette.brass });
    posts.push(
      { x: 78, y: top + 206, r: 7, tier, color: '#fde047', ring: th.palette.primary },
      { x: 494, y: top + 206, r: 7, tier, color: '#fde047', ring: th.palette.primary },
    );

    flippers.push(
      {
        id: `t${tier}_ul`, tier, side: 'left', role: 'upper',
        px: 152, py: uY, len: 66, rBase: 9.5, rTip: 6.0,
        restAngle: 0.48, activeAngle: -0.60,
        angle: 0.48, omega: 0, targetAngle: 0.48,
      },
      {
        id: `t${tier}_ur`, tier, side: 'right', role: 'upper',
        px: 420, py: uY, len: 66, rBase: 9.5, rTip: 6.0,
        restAngle: Math.PI - 0.48, activeAngle: Math.PI + 0.60,
        angle: Math.PI - 0.48, omega: 0, targetAngle: Math.PI - 0.48,
      },
    );

    // 4. FACETED CRYSTAL PRISM BARRIER (TIERS 1..9) + NAVE AISLE CENTRAL EXPRESS RAMP
    if (tier < NUM_TIERS) {
      barriers.push({
        id: `bar_${tier}`,
        tier,
        name: th.barrierName,
        x1: 226, x2: 346, y: top + 56, h: 18,
        hp: th.barrierHp,
        maxHp: th.barrierHp,
        broken: false,
        flash: 0,
        hitCooldown: 0,
        color: th.palette.primary,
        brass: th.palette.brass,
        rim: th.palette.rim,
      });

      const naveWfId = `wf_nave_${tier}`;
      wireforms.push({
        id: naveWfId,
        tier,
        toTier: tier + 1,
        startsHigh: true,
        isAscentBridge: true,
        isNaveAisle: true,
        layer: 2,
        startY: 56,
        peakY: 72,
        endY: 16,
        spline: sampleSpline([
          { x: 286, y: top + 125 },
          { x: 286, y: top + 10 },
          { x: 286, y: top - 165 },
        ]),
        exitVx: 0,
        exitVy: -790,
        color: '#fbbf24',
        label: 'NAVE EXPRESS',
      });

      ramps.push({
        id: `nave_${tier}`,
        tier,
        toTier: tier + 1,
        requiresBarrier: tier,
        isGlassTube: false,
        isNaveAisle: true,
        layer: 1,
        highY: 56,
        entry: { x: 286, y: top + 430, r: 19 },
        dirX: 0,
        dirY: -1,
        minSpeed: 235,
        halfWidth: 20,
        ascendWireformId: naveWfId,
        crackOnSealed: 1,
        spline: sampleSpline([
          { x: 286, y: top + 430 },
          { x: 286, y: top + 280 },
          { x: 286, y: top + 125 },
        ], 32),
        exitSplineOpen: sampleSpline([
          { x: 286, y: top + 430 },
          { x: 286, y: top + 150 },
          { x: 286, y: top - 165 },
        ]),
        sealedExitVx: 0,
        sealedExitVy: 240,
        exitVxOpen: 0,
        exitVyOpen: -790,
        color: th.palette.brass,
        glow: th.palette.rim,
        label: 'NAVE AISLE',
      });

      inserts.push({
        x: 286, y: top + 128, kind: 'arrow', angle: -Math.PI / 2,
        color: '#fef08a', label: 'GATE', tier, refBarrier: tier,
      });
      inserts.push({
        x: 286, y: top + 478, kind: 'arrow', angle: -Math.PI / 2,
        color: '#fde047', label: 'NAVE', tier,
      });
    }

    // 5. UNIQUE PER-TIER PINBALL MECHANISMS & CLEAR CENTRAL CLIMB CORRIDOR
    switch (tier) {
      case 1: {
        // TIER 1: EMERALD PIPE CRYPT — Mario Green Warp Pipe, Sonic Red/Yellow Spring (wing), Clear Center Climb!
        bumpers.push(
          { x: 142, y: top + 345, r: 23, tier, color: '#10b981', ring: '#fde047', brass: '#f59e0b', score: 350, hit: 0, kick: 580 },
          {
            x: 156, y: top + 448, r: 25, tier, isSonicSpring: true, isSpring: true,
            springCompress: 0, springPhase: 0,
            color: '#ef4444', ring: '#facc15', brass: '#facc15', score: 750, hit: 0, kick: 820, upBoost: -320,
          },
        );

        // Homage #1: Classic Saturated Green Flared Warp Pipe (drop in at left -> pop out upper right!)
        warpPipes.push({
          id: 'pipe_1_mario',
          tier: 1,
          isMarioPipe: true,
          entry: { x: 102, y: top + 565, r: 22 },
          exit: { x: 448, y: top + 225, r: 22 },
          spline: sampleSpline([
            { x: 102, y: top + 565 },
            { x: 185, y: top + 425 },
            { x: 350, y: top + 315 },
            { x: 448, y: top + 225 },
          ]),
          ejectVx: -270,
          ejectVy: -700,
          holdTime: 0.24,
          color: '#22c55e',
          label: 'GREEN PIPE',
        });

        addDropBank('db_1', 1, [[398, top + 340], [452, top + 440]], ['G', 'E', 'M'], '#34d399', 1, true);

        spinners.push({
          id: 'sp_1', tier: 1, x1: 42, y1: top + 360, x2: 96, y2: top + 360,
          cx: 69, cy: top + 360, angle: 0, omega: 0, totalRevs: 0,
          crackEvery: 10, color: '#fde047', score: 180, label: 'ORBIT SPIN',
        });

        wireforms.push({
          id: 'wf_1_ascend', tier: 1, toTier: 2, startsHigh: true, isAscentBridge: true,
          layer: 2, startY: 84, peakY: 94, endY: 16,
          spline: sampleSpline([
            { x: 162, y: top + 96 },
            { x: 210, y: top + 15 },
            { x: 286, y: top - 165 },
          ]),
          exitVx: 20, exitVy: -760, color: '#10b981', label: 'ASCENT RAIL',
        });

        ramps.push({
          id: 'ramp_1_warp', tier: 1, toTier: 2, requiresBarrier: 1, isGlassTube: true, isWarpTube: true,
          isHelix: true, layer: 2, highY: 84,
          entry: { x: 86, y: top + 415, r: 21 }, dirX: -0.35, dirY: -0.94, minSpeed: 90, halfWidth: 16,
          ascendWireformId: 'wf_1_ascend', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 86, y: top + 415 },
            { x: 56, y: top + 335 },
            { x: 108, y: top + 275 },
            { x: 64, y: top + 225 },
            { x: 58, y: top + 170 },
            { x: 162, y: top + 96 },
          ], 52),
          exitSplineOpen: sampleSpline([
            { x: 86, y: top + 415 },
            { x: 52, y: top + 275 },
            { x: 92, y: top + 92 },
            { x: 286, y: top - 165 },
          ]),
          sealedExitVx: 250, sealedExitVy: -210,
          exitVxOpen: 20, exitVyOpen: -760, color: '#10b981', glow: '#34d399', label: 'GLASS HELIX',
        });

        wireforms.push({
          id: 'wf_1_vuk_up', tier: 1, toTier: 1, startsHigh: false, isAscentBridge: false,
          layer: 1, startY: 16, peakY: 54, endY: 16,
          spline: sampleSpline([
            { x: 468, y: top + 515 },
            { x: 375, y: top + 360 },
            { x: 195, y: top + 235 },
            { x: 108, y: top + 172 },
          ]),
          exitVx: 190, exitVy: -240, color: '#f59e0b', label: 'UPWARD RAIL',
        });
        underWindows.push(
          { id: 'uw_1_pipes', tier: 1, shape: 'circle', x: 286, y: top + 640, r: 44, kind: 'pipes', color: '#10b981' },
          { id: 'uw_1_conduit', tier: 1, shape: 'circle', x: 286, y: top + 240, r: 34, kind: 'pipes', color: '#10b981' },
        );
        saucers.push(
          {
            id: 'saucer_1', tier: 1, x: 468, y: top + 515, r: 21,
            wireformId: 'wf_1_vuk_up', ejectVx: -340, ejectVy: -680,
            holdTime: 0.42, cooldown: 0, color: '#10b981', score: 850, label: 'CRYPT VUK',
          },
          {
            id: 'saucer_1_warp', tier: 1, x: 70, y: top + 92, r: 24,
            isSecretWarp: true, targetTier: 3,
            holdTime: 0.40, cooldown: 0, color: '#10b981', score: 10000, label: '',
          },
        );
        tunnels.push({
          id: 'tun_1_crypt', tier: 1,
          entry: { x: 466, y: top + 355, r: 21 },
          exit: { x: 122, y: top + 162, r: 19 },
          spline: sampleSpline([
            { x: 466, y: top + 355 },
            { x: 355, y: top + 275 },
            { x: 210, y: top + 205 },
            { x: 122, y: top + 162 },
          ]),
          ejectVx: 290, ejectVy: -520, holdTime: 0.24,
          color: '#10b981', label: 'CRYPT TUNNEL',
        });

        targets.push(
          { x: 174, y: top + 162, r: 14, tier, lit: false, damageBarrier: 1, color: '#34d399', score: 500 },
          { x: 398, y: top + 162, r: 14, tier, lit: false, damageBarrier: 1, color: '#34d399', score: 500 },
        );
        inserts.push(
          { x: 104, y: top + 608, kind: 'arrow', angle: -Math.PI / 2, color: '#22c55e', label: 'PIPE', tier },
          { x: 96, y: top + 455, kind: 'arrow', angle: -1.8, color: '#10b981', label: 'HELIX', tier },
          { x: 392, y: top + 405, kind: 'arrow', angle: -0.45, color: '#fde047', label: 'DROP', tier },
          { x: 454, y: top + 555, kind: 'circle', angle: 0, color: '#10b981', label: 'VUK', tier },
          { x: 466, y: top + 392, kind: 'arrow', angle: -Math.PI / 2, color: '#10b981', label: 'TUNNEL', tier },
        );
        break;
      }

      case 2: {
        // TIER 2: GOLDEN SANCTUARY NAVE — Mario Gold Floating "?" Cube (right wing) + Playable Organ Pipes (left wing)!
        bumpers.push(
          { x: 162, y: top + 355, r: 22, tier, color: '#38bdf8', ring: '#fef08a', brass: '#fbbf24', score: 420, hit: 0, kick: 610 },
          { x: 426, y: top + 345, r: 22, tier, color: '#10b981', ring: '#fde68a', brass: '#f59e0b', score: 450, hit: 0, kick: 620 },
        );

        // Homage #5: Classic Warm-Gold Mario Floating "?" Cube Bash Toy (off center climb line!)
        bashToys.push({
          id: 'bash_2_cube', tier: 2, kind: 'questionCube',
          x: 396, y: top + 448, r: 28, hits: 0, hitsNeeded: 3, damageBarrier: 1,
          recoil: 0, spinBoost: 0, score: 1800, color: '#fbbf24', ring: '#fef08a', label: '? CUBE',
        });

        // Signature T2: Playable Left-Wing Brass Organ Pipe Bank (4 pipes = 4 pitches)
        organBanks.push({
          id: 'organ_2', tier: 2, x1: 112, y1: top + 520, x2: 158, y2: top + 410,
          pipes: [0, 1, 2, 3].map((pi) => {
            const f = pi / 3;
            return {
              id: `org2_${pi}`,
              idx: pi,
              tier: 2,
              x: 114 + f * 44,
              y: top + 515 - f * 96,
              r: 14,
              flash: 0,
              noteIdx: pi,
            };
          }),
        });

        spinners.push({
          id: 'sp_2', tier: 2, x1: 472, y1: top + 365, x2: 526, y2: top + 365,
          cx: 499, cy: top + 365, angle: 0, omega: 0, totalRevs: 0,
          crackEvery: 10, color: '#10b981', score: 220, label: 'SANCTUARY SPIN',
        });

        wireforms.push({
          id: 'wf_2_ascend', tier: 2, toTier: 3, startsHigh: true, isAscentBridge: true,
          layer: 2, startY: 82, peakY: 92, endY: 16,
          spline: sampleSpline([
            { x: 405, y: top + 96 },
            { x: 355, y: top + 15 },
            { x: 286, y: top - 165 },
          ]),
          exitVx: -20, exitVy: -780, color: '#10b981', label: 'ASCENT RAIL',
        });
        ramps.push({
          id: 'ramp_2_sky', tier: 2, toTier: 3, requiresBarrier: 2,
          isGlassTube: true, isWarpTube: true,
          layer: 2, highY: 82,
          entry: { x: 458, y: top + 530, r: 22 }, dirX: 0.35, dirY: -0.94, minSpeed: 85, halfWidth: 16,
          ascendWireformId: 'wf_2_ascend', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 458, y: top + 530 },
            { x: 522, y: top + 370 },
            { x: 515, y: top + 145 },
            { x: 405, y: top + 96 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 458, y: top + 530 },
            { x: 522, y: top + 350 },
            { x: 485, y: top + 90 },
            { x: 286, y: top - 165 },
          ]),
          sealedExitVx: -250, sealedExitVy: -210,
          exitVxOpen: -20, exitVyOpen: -780, color: '#10b981', glow: '#34d399', label: 'EMERALD ARCH',
        });

        wireforms.push({
          id: 'wf_2_vuk_up', tier: 2, toTier: 2, startsHigh: false, isAscentBridge: false,
          layer: 1, startY: 16, peakY: 54, endY: 16,
          spline: sampleSpline([
            { x: 102, y: top + 575 },
            { x: 185, y: top + 390 },
            { x: 385, y: top + 245 },
            { x: 462, y: top + 172 },
          ]),
          exitVx: -190, exitVy: -240, color: '#fde047', label: 'UPWARD RAIL',
        });
        underWindows.push(
          { id: 'uw_2_prism', tier: 2, shape: 'circle', x: 286, y: top + 665, r: 44, kind: 'prism', color: '#10b981' },
        );
        saucers.push({
          id: 'saucer_2', tier: 2, x: 102, y: top + 575, r: 21,
          wireformId: 'wf_2_vuk_up', ejectVx: 440, ejectVy: -820,
          holdTime: 0.44, cooldown: 0, color: '#10b981', score: 900, label: 'SANCTUARY VUK',
        });
        rollovers.push(
          { x: 225, y: top + 215, r: 14, tier, group: 'tim', idx: 0, lit: false, label: 'T', color: '#fde047', score: 350 },
          { x: 286, y: top + 202, r: 14, tier, group: 'tim', idx: 1, lit: false, label: 'I', color: '#fde047', score: 350 },
          { x: 347, y: top + 215, r: 14, tier, group: 'tim', idx: 2, lit: false, label: 'M', color: '#fde047', score: 350 },
        );
        inserts.push(
          { x: 454, y: top + 572, kind: 'arrow', angle: -1.25, color: '#10b981', label: 'ARCH', tier },
          { x: 396, y: top + 492, kind: 'circle', angle: 0, color: '#fbbf24', label: '? CUBE', tier },
        );
        break;
      }

      case 3: {
        // TIER 3: GREEN HILL CLOISTER — Homage #7 Checkered Earth + Palms + Sunflowers + Homage #3 360-Deg Loop + Homage #4 Red/Yellow Spring!
        bumpers.push(
          {
            x: 152, y: top + 468, r: 25, tier, isSonicSpring: true, isSpring: true,
            springCompress: 0, springPhase: 0,
            color: '#ef4444', ring: '#facc15', brass: '#facc15', score: 850, hit: 0, kick: 840, upBoost: -340,
          },
          { x: 422, y: top + 395, r: 23, tier, color: '#22c55e', ring: '#fde047', brass: '#facc15', score: 520, hit: 0, kick: 640 },
        );

        captiveBalls.push({
          id: 'cap_3', tier: 3,
          x1: 112, y1: top + 550, x2: 112, y2: top + 415,
          ax: 0, ay: -1, length: 135, s: 24, vs: 0, r: 12,
          color: '#facc15', targetColor: '#22c55e', damageBarrier: 1, score: 1400, flash: 0, label: 'LOOP ORB',
        });

        addDropBank('db_3', 3, [[415, top + 460], [468, top + 555]], ['H', 'I', 'L'], '#22c55e', 1, false);

        // Homage #3: Full 360-Deg Green Hill Vertical Loop-the-Loop ascending to Tier 4!
        wireforms.push({
          id: 'wf_3_loop', tier: 3, toTier: 4, startsHigh: true, isAscentBridge: true,
          isVerticalLoop: true, isGreenHillLoop: true,
          loopStartFrac: 0.16,
          loopEndFrac: 0.72,
          loopRadius: 44,
          loopBaseY3d: 58,
          loopLateralSpread: 46,
          layer: 2, startY: 56, peakY: 146, endY: 16,
          spline: sampleSpline([
            { x: 112, y: top + 255 },
            { x: 165, y: top + 170 },
            { x: 222, y: top + 84 },
            { x: 286, y: top - 165 },
          ], 64),
          exitVx: 20, exitVy: -820, color: '#22c55e', label: 'GREEN HILL LOOP',
        });
        ramps.push({
          id: 'ramp_3_loop', tier: 3, toTier: 4, requiresBarrier: 3, isGlassTube: false,
          isGreenHillRamp: true, layer: 2, highY: 56,
          entry: { x: 86, y: top + 515, r: 23 }, dirX: -0.25, dirY: -0.97, minSpeed: 85, halfWidth: 16,
          ascendWireformId: 'wf_3_loop', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 86, y: top + 515 },
            { x: 52, y: top + 390 },
            { x: 76, y: top + 305 },
            { x: 112, y: top + 255 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 86, y: top + 515 },
            { x: 52, y: top + 310 },
            { x: 112, y: top + 255 },
            { x: 286, y: top - 165 },
          ]),
          sealedExitVx: 250, sealedExitVy: -210,
          exitVxOpen: 20, exitVyOpen: -820, color: '#22c55e', glow: '#bbf7d0', label: 'LOOP ENTRY',
        });

        targets.push(
          { x: 186, y: top + 132, r: 14, tier, lit: false, damageBarrier: 1, color: '#4ade80', score: 600 },
          { x: 386, y: top + 132, r: 14, tier, lit: false, damageBarrier: 1, color: '#facc15', score: 600 },
        );
        wireforms.push({
          id: 'wf_3_vuk_up', tier: 3, toTier: 3, startsHigh: false, isAscentBridge: false,
          layer: 1, startY: 16, peakY: 54, endY: 16,
          spline: sampleSpline([
            { x: 452, y: top + 565 },
            { x: 380, y: top + 390 },
            { x: 200, y: top + 255 },
            { x: 122, y: top + 172 },
          ]),
          exitVx: 210, exitVy: -260, color: '#facc15', label: 'UPWARD RAIL',
        });
        underWindows.push(
          { id: 'uw_3_catacomb', tier: 3, shape: 'circle', x: 196, y: top + 645, r: 34, kind: 'catacomb', color: '#38bdf8' },
        );
        saucers.push({
          id: 'saucer_3', tier: 3, x: 452, y: top + 565, r: 21,
          wireformId: 'wf_3_vuk_up', ejectVx: -260, ejectVy: -820, holdTime: 0.4, cooldown: 0, color: '#22c55e', score: 1000, label: 'HILL VUK',
        });
        tunnels.push({
          id: 'tun_3_catacomb', tier: 3,
          entry: { x: 458, y: top + 355, r: 21 },
          exit: { x: 126, y: top + 168, r: 19 },
          spline: sampleSpline([
            { x: 458, y: top + 355 },
            { x: 320, y: top + 280 },
            { x: 190, y: top + 220 },
            { x: 126, y: top + 168 },
          ]),
          ejectVx: 260, ejectVy: -540, holdTime: 0.24,
          color: '#22c55e', label: 'HILL TUNNEL',
        });
        inserts.push(
          { x: 88, y: top + 560, kind: 'diamond', angle: -1.8, color: '#4ade80', label: 'LOOP!', tier },
          { x: 458, y: top + 395, kind: 'arrow', angle: -Math.PI / 2, color: '#facc15', label: 'TUNNEL', tier },
        );
        break;
      }

      case 4: {
        // TIER 4: CLOCKWORK BELFRY — Off-axis Swinging Belfry Bell + Wing Clockwork Gears (clear Nave Aisle!)
        gears.push(
          { x: 148, y: top + 515, r: 44, omega: 1.75, teeth: 12, tier, color: '#eab308', rim: '#fb7185', kick: 320 },
          { x: 424, y: top + 515, r: 44, omega: -1.75, teeth: 12, tier, color: '#eab308', rim: '#fb7185', kick: 320 },
        );
        bumpers.push(
          { x: 416, y: top + 345, r: 22, tier, color: '#a855f7', ring: '#fecdd3', brass: '#eab308', score: 560, hit: 0, kick: 620 },
        );
        bashToys.push({
          id: 'bash_4_bell', tier: 4, kind: 'bell',
          x: 154, y: top + 395, r: 27, hits: 0, hitsNeeded: 3, damageBarrier: 1,
          recoil: 0, swingAngle: 0, score: 1600, color: '#fde047', ring: '#fb7185', label: 'CATHEDRAL BELL',
        });

        diverters.push({ id: 'div_4', tier: 4, x: 470, y: top + 165, state: 0, color: '#fbbf24' });
        wireforms.push(
          {
            id: 'wf_4_ascend', tier: 4, toTier: 5, startsHigh: true, isAscentBridge: true,
            layer: 2, startY: 82, peakY: 92, endY: 16,
            spline: sampleSpline([
              { x: 405, y: top + 98 },
              { x: 352, y: top + 15 },
              { x: 286, y: top - 165 },
            ]),
            exitVx: -20, exitVy: -820, color: '#fb7185', label: 'ASCENT RAIL',
          },
          {
            id: 'wf_4_super', tier: 4, toTier: 5, startsHigh: true, isAscentBridge: true,
            layer: 2, startY: 82, peakY: 96, endY: 16,
            spline: sampleSpline([
              { x: 405, y: top + 98 },
              { x: 365, y: top - 35 },
              { x: 286, y: top - 255 },
            ]),
            exitVx: 0, exitVy: -940, color: '#fde047', label: 'SUPER ASCENT',
          }
        );
        ramps.push({
          id: 'ramp_4_belfry', tier: 4, toTier: 5, requiresBarrier: 4, isGlassTube: true,
          layer: 2, highY: 82,
          entry: { x: 492, y: top + 520, r: 22 }, dirX: 0.25, dirY: -0.97, minSpeed: 90, halfWidth: 16,
          ascendWireformId: 'wf_4_ascend', superWireformId: 'wf_4_super', diverterId: 'div_4', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 492, y: top + 520 },
            { x: 526, y: top + 340 },
            { x: 492, y: top + 135 },
            { x: 405, y: top + 98 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 492, y: top + 520 },
            { x: 526, y: top + 310 },
            { x: 480, y: top + 90 },
            { x: 286, y: top - 165 },
          ]),
          sealedExitVx: -250, sealedExitVy: -220,
          exitVxOpen: -20, exitVyOpen: -820, color: '#fb7185', glow: '#fecdd3', label: 'BELFRY TUBE',
        });
        underWindows.push(
          { id: 'uw_4_gears', tier: 4, shape: 'circle', x: 286, y: top + 625, r: 46, kind: 'clockwork', color: '#eab308' },
        );

        spinners.push({
          id: 'sp_4', tier: 4, x1: 42, y1: top + 365, x2: 96, y2: top + 365,
          cx: 69, cy: top + 365, angle: 0, omega: 0, totalRevs: 0,
          crackEvery: 10, color: '#fb7185', score: 260, label: 'TOLL SPIN',
        });
        saucers.push({
          id: 'saucer_4', tier: 4, x: 112, y: top + 585, r: 21,
          ejectVx: 280, ejectVy: -820, holdTime: 0.4, cooldown: 0, color: '#a855f7', score: 1100, label: 'BELFRY VUK',
        });
        tunnels.push({
          id: 'tun_4_subway', tier: 4,
          entry: { x: 462, y: top + 590, r: 21 },
          exit: { x: 126, y: top + 178, r: 19 },
          spline: sampleSpline([
            { x: 462, y: top + 590 },
            { x: 295, y: top + 520 },
            { x: 185, y: top + 300 },
            { x: 126, y: top + 178 },
          ]),
          ejectVx: 270, ejectVy: -560, holdTime: 0.24,
          color: '#fb7185', label: 'BELFRY SUBWAY',
        });
        inserts.push(
          { x: 154, y: top + 448, kind: 'circle', angle: 0, color: '#fde047', label: 'BELL', tier },
          { x: 486, y: top + 560, kind: 'arrow', angle: -1.3, color: '#fb7185', label: 'SPIRE', tier },
          { x: 462, y: top + 622, kind: 'arrow', angle: -Math.PI / 2, color: '#fb7185', label: 'TUNNEL', tier },
        );
        break;
      }

      case 5: {
        // TIER 5: CRYSTALLINE PRISM HALL — Homage #2 Sonic 7-Ring Golden Ring Run (left) + Flaring Candle Row (right)!
        bumpers.push(
          { x: 162, y: top + 365, r: 22, tier, color: '#22d3ee', ring: '#ecfeff', brass: '#f59e0b', score: 650, hit: 0, kick: 660 },
          { x: 412, y: top + 365, r: 22, tier, color: '#10b981', ring: '#d1fae5', brass: '#f59e0b', score: 650, hit: 0, kick: 660 },
        );

        addDropBank('db_5', 5, [[145, top + 510], [198, top + 585]], ['C', 'R', 'Y'], '#22d3ee', 1, false);

        // Signature T5: Flaring Candle Row along the right passage
        candleRows.push({
          id: 'cr_5', tier: 5,
          candles: [0, 1, 2, 3].map((ci) => ({
            id: `cr5_${ci}`,
            x: 446,
            y: top + 465 - ci * 56,
            r: 18,
            flare: 0,
            cooldown: 0,
          })),
        });

        wireforms.push(
          {
            id: 'wf_5_ascendL', tier: 5, toTier: 6, startsHigh: true, isAscentBridge: true,
            layer: 1, startY: 54, peakY: 66, endY: 16,
            spline: sampleSpline([
              { x: 162, y: top + 96 },
              { x: 215, y: top + 15 },
              { x: 286, y: top - 165 },
            ]),
            exitVx: 25, exitVy: -810, color: '#22d3ee', label: 'ASCENT L',
          },
          {
            id: 'wf_5_ascendR', tier: 5, toTier: 6, startsHigh: true, isAscentBridge: true,
            layer: 2, startY: 86, peakY: 98, endY: 16,
            spline: sampleSpline([
              { x: 410, y: top + 96 },
              { x: 357, y: top + 15 },
              { x: 286, y: top - 165 },
            ]),
            exitVx: -25, exitVy: -810, color: '#fbbf24', label: 'ASCENT R',
          },
        );
        const ramp5L = {
          id: 'ramp_5_L', tier: 5, toTier: 6, requiresBarrier: 5, isGlassTube: false,
          layer: 1, highY: 54, ringRunId: 'ring_run_5',
          entry: { x: 86, y: top + 515, r: 24 }, dirX: -0.25, dirY: -0.97, minSpeed: 85, halfWidth: 16,
          ascendWireformId: 'wf_5_ascendL', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 86, y: top + 515 },
            { x: 52, y: top + 340 },
            { x: 88, y: top + 140 },
            { x: 162, y: top + 96 },
          ], 48),
          exitSplineOpen: sampleSpline([
            { x: 86, y: top + 515 },
            { x: 52, y: top + 310 },
            { x: 96, y: top + 90 },
            { x: 286, y: top - 165 },
          ]),
          sealedExitVx: 250, sealedExitVy: -210,
          exitVxOpen: 25, exitVyOpen: -810, color: '#22d3ee', glow: '#ffd700', label: 'RING RUN',
        };
        const ringFracs = [0.12, 0.24, 0.36, 0.48, 0.60, 0.72, 0.85];
        ringRuns.push({
          id: 'ring_run_5',
          tier: 5,
          rampId: 'ramp_5_L',
          collectedCount: 0,
          completedThisRun: false,
          resetCooldown: 0,
          rings: ringFracs.map((f, idx) => {
            const pt = sampleSplineAtFrac(ramp5L.spline, f);
            return {
              idx,
              frac: f,
              s: pt.s,
              x: pt.x,
              y: pt.y,
              dx: pt.dx,
              dy: pt.dy,
              y3d: evalRampBallY(ramp5L, f) + 4,
              collected: false,
              flash: 0,
            };
          }),
        });
        ramps.push(
          ramp5L,
          {
            id: 'ramp_5_R', tier: 5, toTier: 6, requiresBarrier: 5, isGlassTube: false,
            layer: 2, highY: 86,
            entry: { x: 486, y: top + 515, r: 21 }, dirX: 0.25, dirY: -0.97, minSpeed: 90, halfWidth: 16,
            ascendWireformId: 'wf_5_ascendR', crackOnSealed: 1,
            spline: sampleSpline([
              { x: 486, y: top + 515 },
              { x: 522, y: top + 340 },
              { x: 484, y: top + 140 },
              { x: 410, y: top + 96 },
            ]),
            exitSplineOpen: sampleSpline([
              { x: 486, y: top + 515 },
              { x: 522, y: top + 310 },
              { x: 478, y: top + 90 },
              { x: 286, y: top - 165 },
            ]),
            sealedExitVx: -250, sealedExitVy: -210,
            exitVxOpen: -25, exitVyOpen: -810, color: '#f59e0b', glow: '#fef08a', label: 'PRISM R',
          },
        );
        underWindows.push(
          { id: 'uw_5_geode', tier: 5, shape: 'circle', x: 286, y: top + 645, r: 44, kind: 'crystal', color: '#22d3ee' },
        );
        saucers.push({
          id: 'saucer_5', tier: 5, x: 418, y: top + 575, r: 21,
          ejectVx: -340, ejectVy: -860, holdTime: 0.38, cooldown: 0, color: '#22d3ee', score: 1100, label: 'PRISM SCOOP',
        });
        inserts.push(
          { x: 88, y: top + 558, kind: 'arrow', angle: -1.8, color: '#ffd700', label: 'RING RUN', tier },
          { x: 484, y: top + 558, kind: 'arrow', angle: -1.35, color: '#f59e0b', label: 'CROSS R', tier },
        );
        break;
      }

      case 6: {
        // TIER 6: SUNLIT ROYAL ROTUNDA — Rose-Window Spinner (signature) + Wing Vault + Ornate Braided Skybridge!
        bumpers.push(
          { x: 162, y: top + 385, r: 22, tier, color: '#fbbf24', ring: '#ffffff', brass: '#eab308', score: 750, hit: 0, kick: 670 },
        );
        bashToys.push({
          id: 'bash_6_vault', tier: 6, kind: 'vault',
          x: 408, y: top + 465, r: 26, hits: 0, hitsNeeded: 3, triggersHiveMultiball: true, damageBarrier: 1,
          recoil: 0, score: 2000, color: '#fbbf24', ring: '#60a5fa', label: 'LOCK VAULT',
        });

        // Signature T6: Stained-Glass Rose-Window Spinner on right orbit
        spinners.push({
          id: 'sp_6_rose', tier: 6, isRoseSpinner: true,
          x1: 458, y1: top + 345, x2: 522, y2: top + 345,
          cx: 490, cy: top + 345, angle: 0, omega: 0, totalRevs: 0,
          crackEvery: 8, color: '#fbbf24', score: 350, label: 'ROSE SPINNER',
        });

        addDropBank('db_6', 6, [[398, top + 320], [450, top + 410]], ['S', 'U', 'N'], '#fbbf24', 1, false);

        wireforms.push({
          id: 'wf_6_ascend', tier: 6, toTier: 7, startsHigh: true, isAscentBridge: true,
          layer: 2, startY: 78, peakY: 94, endY: 16,
          spline: sampleSpline([
            { x: 162, y: top + 96 },
            { x: 215, y: top + 15 },
            { x: 286, y: top - 165 },
          ]),
          exitVx: 20, exitVy: -820, color: '#fbbf24', label: 'ROTUNDA SKYBRIDGE',
        });
        ramps.push({
          id: 'ramp_6_rotunda', tier: 6, toTier: 7, requiresBarrier: 6, isGlassTube: true,
          layer: 2, highY: 78,
          entry: { x: 86, y: top + 515, r: 23 }, dirX: -0.25, dirY: -0.97, minSpeed: 85, halfWidth: 16,
          ascendWireformId: 'wf_6_ascend', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 86, y: top + 515 },
            { x: 52, y: top + 360 },
            { x: 88, y: top + 155 },
            { x: 162, y: top + 96 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 86, y: top + 515 },
            { x: 52, y: top + 310 },
            { x: 96, y: top + 90 },
            { x: 286, y: top - 165 },
          ]),
          sealedExitVx: 250, sealedExitVy: -210,
          exitVxOpen: 20, exitVyOpen: -820, color: '#fbbf24', glow: '#fef9c3', label: 'ROYAL ARCH',
        });

        rollovers.push(
          { x: 225, y: top + 215, r: 14, tier, group: 'sun6', idx: 0, lit: false, label: 'S', color: '#fde047', score: 650 },
          { x: 286, y: top + 202, r: 14, tier, group: 'sun6', idx: 1, lit: false, label: 'U', color: '#fde047', score: 650 },
          { x: 347, y: top + 215, r: 14, tier, group: 'sun6', idx: 2, lit: false, label: 'N', color: '#fde047', score: 650 },
        );
        wireforms.push({
          id: 'wf_6_vuk_up', tier: 6, toTier: 6, startsHigh: false, isAscentBridge: false,
          layer: 1, startY: 16, peakY: 54, endY: 16,
          spline: sampleSpline([
            { x: 468, y: top + 535 },
            { x: 390, y: top + 370 },
            { x: 195, y: top + 235 },
            { x: 114, y: top + 172 },
          ]),
          exitVx: 200, exitVy: -260, color: '#60a5fa', label: 'UPWARD RAIL',
        });
        underWindows.push(
          { id: 'uw_6_vault', tier: 6, shape: 'circle', x: 286, y: top + 645, r: 44, kind: 'vault', color: '#fbbf24' },
        );
        saucers.push({
          id: 'saucer_6', tier: 6, x: 468, y: top + 535, r: 21,
          wireformId: 'wf_6_vuk_up', ejectVx: -460, ejectVy: -850,
          holdTime: 0.4, cooldown: 0, color: '#3b82f6', score: 1300, label: 'DOME EJECT',
        });
        inserts.push(
          { x: 86, y: top + 558, kind: 'arrow', angle: -1.8, color: '#fbbf24', label: 'SKYBRIDGE', tier },
          { x: 408, y: top + 510, kind: 'circle', angle: 0, color: '#fbbf24', label: 'LOCK 3X', tier },
        );
        break;
      }

      case 7: {
        // TIER 7: ALCHEMICAL BRASS DYNAMO — 5-Pipe Playable Organ Bank + Copper Helix!
        bumpers.push(
          { x: 162, y: top + 355, r: 22, tier, color: '#e879f9', ring: '#f5d0fe', brass: '#14b8a6', score: 820, hit: 0, kick: 690 },
          { x: 412, y: top + 355, r: 22, tier, color: '#14b8a6', ring: '#ccfbf1', brass: '#eab308', score: 820, hit: 0, kick: 690 },
        );
        organBanks.push({
          id: 'organ_7', tier: 7, x1: 108, y1: top + 545, x2: 158, y2: top + 405,
          pipes: [0, 1, 2, 3, 4].map((pi) => {
            const f = pi / 4;
            return {
              id: `org7_${pi}`,
              idx: pi,
              tier: 7,
              x: 110 + f * 48,
              y: top + 540 - f * 124,
              r: 13,
              flash: 0,
              noteIdx: pi + 2,
            };
          }),
        });
        addDropBank('db_7b', 7, [[390, top + 520], [450, top + 440]], ['A', 'L', 'C'], '#14b8a6', 1, false);

        spinners.push({
          id: 'sp_7', tier: 7, x1: 42, y1: top + 370, x2: 96, y2: top + 370,
          cx: 69, cy: top + 370, angle: 0, omega: 0, totalRevs: 0,
          crackEvery: 10, color: '#e879f9', score: 340, label: 'DYNAMO SPIN',
        });

        wireforms.push({
          id: 'wf_7_ascend', tier: 7, toTier: 8, startsHigh: true, isAscentBridge: true,
          layer: 2, startY: 84, peakY: 94, endY: 16,
          spline: sampleSpline([
            { x: 408, y: top + 98 },
            { x: 354, y: top + 15 },
            { x: 286, y: top - 165 },
          ]),
          exitVx: -20, exitVy: -830, color: '#e879f9', label: 'ASCENT RAIL',
        });
        ramps.push({
          id: 'ramp_7_dynamo', tier: 7, toTier: 8, requiresBarrier: 7, isGlassTube: true,
          isHelix: true, layer: 2, highY: 84,
          entry: { x: 486, y: top + 515, r: 22 }, dirX: 0.25, dirY: -0.97, minSpeed: 90, halfWidth: 16,
          ascendWireformId: 'wf_7_ascend', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 486, y: top + 515 },
            { x: 520, y: top + 390 },
            { x: 458, y: top + 315 },
            { x: 488, y: top + 255 },
            { x: 522, y: top + 305 },
            { x: 496, y: top + 165 },
            { x: 408, y: top + 98 },
          ], 56),
          exitSplineOpen: sampleSpline([
            { x: 486, y: top + 515 },
            { x: 522, y: top + 310 },
            { x: 480, y: top + 90 },
            { x: 286, y: top - 165 },
          ]),
          sealedExitVx: -250, sealedExitVy: -220,
          exitVxOpen: -20, exitVyOpen: -830, color: '#d946ef', glow: '#f5d0fe', label: 'SPECTRAL HELIX',
        });
        underWindows.push(
          { id: 'uw_7_crypt', tier: 7, shape: 'circle', x: 286, y: top + 625, r: 44, kind: 'spectral', color: '#e879f9' },
        );
        saucers.push({
          id: 'saucer_7', tier: 7, x: 432, y: top + 585, r: 21,
          ejectVx: -240, ejectVy: -860, holdTime: 0.4, cooldown: 0, color: '#e879f9', score: 1350, label: 'ALCHEMIST VUK',
        });
        tunnels.push({
          id: 'tun_7_vault', tier: 7,
          entry: { x: 104, y: top + 585, r: 21 },
          exit: { x: 456, y: top + 170, r: 19 },
          spline: sampleSpline([
            { x: 104, y: top + 585 },
            { x: 240, y: top + 390 },
            { x: 375, y: top + 240 },
            { x: 456, y: top + 170 },
          ]),
          ejectVx: -270, ejectVy: -560, holdTime: 0.24,
          color: '#14b8a6', label: 'VAULT TUNNEL',
        });
        inserts.push(
          { x: 484, y: top + 558, kind: 'arrow', angle: -1.3, color: '#e879f9', label: 'RAMP', tier },
          { x: 104, y: top + 622, kind: 'arrow', angle: -Math.PI / 2, color: '#14b8a6', label: 'TUNNEL', tier },
        );
        break;
      }

      case 8: {
        // TIER 8: OBSIDIAN DRAWBRIDGE KEEP — Wing Iron Shield + Flaring Brazier Row!
        bumpers.push(
          { x: 418, y: top + 395, r: 23, tier, color: '#dc2626', ring: '#fed7aa', brass: '#fbbf24', score: 950, hit: 0, kick: 700 },
        );
        bashToys.push({
          id: 'bash_8_shield', tier: 8, kind: 'shield',
          x: 158, y: top + 415, r: 26, hits: 0, hitsNeeded: 3, damageBarrier: 2,
          recoil: 0, score: 1800, color: '#fb923c', ring: '#fef08a', label: 'KEEP SHIELD',
        });

        targets.push(
          { x: 392, y: top + 128, r: 17, tier, lit: false, damageBarrier: 4, isAxe: true, color: '#fde047', score: 3500 },
        );
        addDropBank('db_8', 8, [[145, top + 505], [190, top + 575]], ['K', 'E', 'E', 'P'], '#f97316', 1, false);

        candleRows.push({
          id: 'cr_8', tier: 8,
          candles: [0, 1, 2, 3].map((ci) => ({
            id: `cr8_${ci}`,
            x: 454,
            y: top + 485 - ci * 58,
            r: 18,
            flare: 0,
            cooldown: 0,
          })),
        });

        wireforms.push({
          id: 'wf_8_vuk_up', tier: 8, toTier: 8, startsHigh: false, isAscentBridge: false,
          layer: 1, startY: 16, peakY: 54, endY: 16,
          spline: sampleSpline([
            { x: 468, y: top + 550 },
            { x: 476, y: top + 350 },
            { x: 458, y: top + 176 },
          ]),
          exitVx: -200, exitVy: -320, color: '#fb923c', label: 'UPWARD RAIL',
        });
        saucers.push({
          id: 'saucer_8', tier: 8, x: 468, y: top + 550, r: 21,
          wireformId: 'wf_8_vuk_up', ejectVx: -460, ejectVy: -920,
          holdTime: 0.38, cooldown: 0, color: '#fb923c', score: 1500, label: 'FORGE VUK',
        });

        wireforms.push({
          id: 'wf_8_ascend', tier: 8, toTier: 9, startsHigh: true, isAscentBridge: true,
          layer: 2, startY: 82, peakY: 94, endY: 16,
          spline: sampleSpline([
            { x: 162, y: top + 96 },
            { x: 215, y: top + 15 },
            { x: 286, y: top - 165 },
          ]),
          exitVx: 20, exitVy: -850, color: '#f97316', label: 'ASCENT RAIL',
        });
        ramps.push({
          id: 'ramp_8_bridge', tier: 8, toTier: 9, requiresBarrier: 8, isGlassTube: true,
          layer: 2, highY: 82,
          entry: { x: 86, y: top + 515, r: 22 }, dirX: -0.25, dirY: -0.97, minSpeed: 90, halfWidth: 16,
          ascendWireformId: 'wf_8_ascend', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 86, y: top + 515 },
            { x: 52, y: top + 340 },
            { x: 96, y: top + 145 },
            { x: 162, y: top + 96 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 86, y: top + 515 },
            { x: 52, y: top + 310 },
            { x: 98, y: top + 90 },
            { x: 286, y: top - 165 },
          ]),
          sealedExitVx: 250, sealedExitVy: -220,
          exitVxOpen: 20, exitVyOpen: -850, color: '#f97316', glow: '#fed7aa', label: 'VENT TUBE',
        });
        underWindows.push(
          { id: 'uw_8_lavaC', tier: 8, shape: 'circle', x: 286, y: top + 645, r: 44, kind: 'lava', color: '#f97316' },
          { id: 'uw_8_lavaN', tier: 8, shape: 'circle', x: 286, y: top + 210, r: 38, kind: 'lava', color: '#dc2626' },
          { id: 'uw_8_lavaL', tier: 8, shape: 'circle', x: 132, y: top + 295, r: 26, kind: 'lava', color: '#f97316' },
          { id: 'uw_8_lavaR', tier: 8, shape: 'circle', x: 440, y: top + 295, r: 26, kind: 'lava', color: '#f97316' },
        );
        tunnels.push({
          id: 'tun_8_moat', tier: 8,
          entry: { x: 106, y: top + 345, r: 21 },
          exit: { x: 392, y: top + 188, r: 19 },
          spline: sampleSpline([
            { x: 106, y: top + 345 },
            { x: 220, y: top + 275 },
            { x: 330, y: top + 220 },
            { x: 392, y: top + 188 },
          ]),
          ejectVx: 0, ejectVy: -760, holdTime: 0.24,
          color: '#f97316', label: 'MOAT TUNNEL',
        });
        inserts.push(
          { x: 392, y: top + 165, kind: 'arrow', angle: -Math.PI / 2, color: '#fde047', label: 'LEVER', tier },
          { x: 88, y: top + 560, kind: 'arrow', angle: -1.8, color: '#fb923c', label: 'VENT', tier },
          { x: 106, y: top + 382, kind: 'arrow', angle: -Math.PI / 2, color: '#f97316', label: 'VAULT', tier },
        );
        break;
      }

      case 9: {
        // TIER 9: CELESTIAL BRASS ORRERY — Wing Gravity Wells (clear Nave Aisle!) + Spinning Astrolabe
        magWells.push(
          { x: 162, y: top + 420, r: 88, strength: 132000, tier, color: '#818cf8' },
          { x: 410, y: top + 420, r: 88, strength: 132000, tier, color: '#fde047' },
        );
        bumpers.push(
          { x: 166, y: top + 335, r: 23, tier, color: '#818cf8', ring: '#fef08a', brass: '#eab308', score: 1100, hit: 0, kick: 700 },
        );
        captiveBalls.push({
          id: 'cap_9', tier: 9,
          x1: 454, y1: top + 535, x2: 454, y2: top + 400,
          ax: 0, ay: -1, length: 135, s: 24, vs: 0, r: 12,
          color: '#fde047', targetColor: '#818cf8', damageBarrier: 2, score: 2200, flash: 0, label: 'ORRERY ORB',
        });
        spinners.push({
          id: 'sp_9', tier: 9, x1: 42, y1: top + 365, x2: 96, y2: top + 365,
          cx: 69, cy: top + 365, angle: 0, omega: 0, totalRevs: 0,
          crackEvery: 10, color: '#818cf8', score: 420, label: 'ZODIAC SPIN',
        });
        saucers.push({
          id: 'saucer_9', tier: 9, x: 112, y: top + 560, r: 21,
          ejectVx: 360, ejectVy: -900, holdTime: 0.42, cooldown: 0, color: '#818cf8', score: 1800, label: 'ZODIAC VUK',
        });

        diverters.push({ id: 'div_9', tier: 9, x: 468, y: top + 165, state: 0, color: '#fde047' });
        wireforms.push(
          {
            id: 'wf_9_ascend', tier: 9, toTier: 10, startsHigh: true, isAscentBridge: true,
            layer: 2, startY: 84, peakY: 96, endY: 16,
            spline: sampleSpline([
              { x: 405, y: top + 98 },
              { x: 352, y: top + 15 },
              { x: 286, y: top - 165 },
            ]),
            exitVx: -20, exitVy: -860, color: '#818cf8', label: 'ASCENT RAIL',
          },
          {
            id: 'wf_9_super', tier: 9, toTier: 10, startsHigh: true, isAscentBridge: true,
            layer: 2, startY: 84, peakY: 100, endY: 16,
            spline: sampleSpline([
              { x: 405, y: top + 98 },
              { x: 365, y: top - 40 },
              { x: 286, y: top - 275 },
            ]),
            exitVx: 0, exitVy: -940, color: '#fde047', label: 'SUMMIT BOOST',
          }
        );
        ramps.push({
          id: 'ramp_9_orrery', tier: 9, toTier: 10, requiresBarrier: 9, isGlassTube: true,
          isHelix: true, layer: 2, highY: 84,
          entry: { x: 492, y: top + 520, r: 22 }, dirX: 0.25, dirY: -0.97, minSpeed: 90, halfWidth: 16,
          ascendWireformId: 'wf_9_ascend', superWireformId: 'wf_9_super', diverterId: 'div_9', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 492, y: top + 520 },
            { x: 522, y: top + 390 },
            { x: 462, y: top + 315 },
            { x: 494, y: top + 255 },
            { x: 524, y: top + 305 },
            { x: 496, y: top + 165 },
            { x: 405, y: top + 98 },
          ], 56),
          exitSplineOpen: sampleSpline([
            { x: 492, y: top + 520 },
            { x: 526, y: top + 305 },
            { x: 480, y: top + 90 },
            { x: 286, y: top - 165 },
          ]),
          sealedExitVx: -250, sealedExitVy: -220,
          exitVxOpen: -20, exitVyOpen: -860, color: '#818cf8', glow: '#fef08a', label: 'ORRERY HELIX',
        });
        underWindows.push(
          { id: 'uw_9_cosmos', tier: 9, shape: 'circle', x: 286, y: top + 650, r: 48, kind: 'cosmos', color: '#818cf8' },
        );
        inserts.push(
          { x: 454, y: top + 572, kind: 'arrow', angle: -Math.PI / 2, color: '#fde047', label: 'ORRERY', tier },
          { x: 492, y: top + 560, kind: 'arrow', angle: -1.3, color: '#818cf8', label: 'SUMMIT', tier },
        );
        break;
      }

      case 10: {
        // TIER 10: SOLSTICE CROWN SPIRE — Direction 8 Timed 3-Seal Summit Climax + Homage #6 Star Shimmer Multiball!
        bumpers.push(
          { x: 162, y: top + 405, r: 23, tier, color: '#facc15', ring: '#ffffff', brass: '#eab308', score: 1500, hit: 0, kick: 720 },
          { x: 410, y: top + 405, r: 23, tier, color: '#10b981', ring: '#fef08a', brass: '#eab308', score: 1500, hit: 0, kick: 720 },
        );
        bashToys.push({
          id: 'bash_10_crown', tier: 10, kind: 'crown',
          x: 286, y: top + 325, r: 30, hits: 0, hitsNeeded: 3, triggersCrownMultiball: true,
          recoil: 0, score: 4500, color: '#facc15', ring: '#ffffff', label: 'SOLSTICE CORE',
        });

        summitSeals.push(
          { id: 'seal_10_L', tier: 10, idx: 0, x: 146, y: top + 215, r: 22, sealed: false, color: '#fde047', label: 'DAWN SEAL' },
          { id: 'seal_10_C', tier: 10, idx: 1, x: 286, y: top + 182, r: 24, sealed: false, color: '#38bdf8', label: 'ZENITH SEAL' },
          { id: 'seal_10_R', tier: 10, idx: 2, x: 426, y: top + 215, r: 22, sealed: false, color: '#fb7185', label: 'SOLAR SEAL' },
        );

        rollovers.push(
          { x: 196, y: top + 125, r: 15, tier, group: 'apex', idx: 0, lit: false, label: 'S', color: '#fde047', score: 1200 },
          { x: 256, y: top + 100, r: 15, tier, group: 'apex', idx: 1, lit: false, label: 'U', color: '#fde047', score: 1200 },
          { x: 316, y: top + 100, r: 15, tier, group: 'apex', idx: 2, lit: false, label: 'N', color: '#fde047', score: 1200 },
          { x: 376, y: top + 125, r: 15, tier, group: 'apex', idx: 3, lit: false, label: '!', color: '#fde047', score: 1200 },
        );
        spinners.push({
          id: 'sp_10', tier: 10, x1: 42, y1: top + 360, x2: 96, y2: top + 360,
          cx: 69, cy: top + 360, angle: 0, omega: 0, totalRevs: 0,
          crackEvery: 0, color: '#fde047', score: 650, label: 'SOLAR SPIN',
        });
        saucers.push({
          id: 'saucer_10', tier: 10, x: 104, y: top + 540, r: 22,
          ejectVx: 440, ejectVy: -940, holdTime: 0.44, cooldown: 0, color: '#facc15', score: 3000, label: 'CROWN VUK',
        });
        wireforms.push({
          id: 'wf_10_halo', tier: 10, toTier: 10, startsHigh: true, isAscentBridge: false,
          layer: 2, startY: 84, peakY: 96, endY: 22,
          spline: sampleSpline([
            { x: 286, y: top + 78 },
            { x: 186, y: top + 96 },
            { x: 120, y: top + 168 },
          ]),
          exitVx: 230, exitVy: -120, color: '#facc15', label: 'CROWN HALO',
        });
        ramps.push({
          id: 'ramp_10_halo', tier: 10, toTier: 10, requiresBarrier: null, isGlassTube: true,
          isHelix: true, layer: 2, highY: 84,
          entry: { x: 486, y: top + 515, r: 22 }, dirX: 0.25, dirY: -0.97, minSpeed: 90, halfWidth: 16,
          ascendWireformId: 'wf_10_halo', crackOnSealed: 0,
          spline: sampleSpline([
            { x: 486, y: top + 515 },
            { x: 518, y: top + 380 },
            { x: 462, y: top + 305 },
            { x: 494, y: top + 245 },
            { x: 522, y: top + 290 },
            { x: 440, y: top + 115 },
            { x: 286, y: top + 78 },
          ], 56),
          exitSplineOpen: sampleSpline([
            { x: 486, y: top + 515 },
            { x: 520, y: top + 290 },
            { x: 440, y: top + 115 },
            { x: 286, y: top + 78 },
          ]),
          exitVxOpen: 230, exitVyOpen: -120, color: '#facc15', glow: '#fef9c3', label: 'CROWN HELIX',
        });
        underWindows.push(
          { id: 'uw_10_solar', tier: 10, shape: 'circle', x: 286, y: top + 560, r: 46, kind: 'solar', color: '#facc15' },
        );
        inserts.push(
          { x: 286, y: top + 408, kind: 'circle', angle: 0, color: '#fde047', label: 'SUMMIT SEALS', tier },
          { x: 486, y: top + 558, kind: 'arrow', angle: -1.3, color: '#facc15', label: 'HALO', tier },
        );
        break;
      }
    }
  }

  return {
    width: WORLD_W,
    tierH: TIER_H,
    totalH: TOTAL_H,
    numTiers: NUM_TIERS,
    ballR: BALL_R,
    cx: PLAYFIELD_CX,
    plunger: { x: 561, restY: TOTAL_H - 72, laneXMin: 544, laneXMax: 578 },
    drainY: TOTAL_H - 12,
    themes: TIER_THEMES,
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
    underWindows,
    ringRuns,
    warpPipes,
    organBanks,
    candleRows,
    summitSeals,
  };
}
