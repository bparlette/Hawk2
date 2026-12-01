// SOLARIS BUILDING — Unified 10-Tier Vertical Pinball Machine Blueprint
// Continuous world: W = 600, TIER_H = 920, TOTAL_H = 9200 (Tier 1 at bottom, Tier 10 at summit).
// Center playfield axis: cx = 286 (walls x = 28..544; Tier 1 shooter lane x = 544..578).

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

export const TIER_THEMES = [
  {
    tier: 1,
    name: 'THE LOBBY',
    homage: 'Marble, mud & a thousand footprints',
    palette: {
      bgTop: '#131a26', bgBot: '#070a12', primary: '#7ee787', brass: '#f59e0b',
      rim: '#e2e8f0', glow: 'rgba(126, 231, 135, 0.30)', shaft: 'rgba(253, 224, 130, 0.10)',
    },
    barrierName: 'BARRICADED DOOR',
    barrierHp: 2,
  },
  {
    tier: 2,
    name: 'BROKEN OFFICES',
    homage: 'Cubicles nobody left',
    palette: {
      bgTop: '#131a26', bgBot: '#070a12', primary: '#6ee7a0', brass: '#fbbf24',
      rim: '#e2e8f0', glow: 'rgba(126, 231, 135, 0.30)', shaft: 'rgba(253, 224, 130, 0.10)',
    },
    barrierName: 'BARRICADED DOOR',
    barrierHp: 2,
  },
  {
    tier: 3,
    name: 'THE CAFETERIA',
    homage: 'Dinner is cancelled forever',
    palette: {
      bgTop: '#131a26', bgBot: '#070a12', primary: '#a3e635', brass: '#f59e0b',
      rim: '#e2e8f0', glow: 'rgba(126, 231, 135, 0.30)', shaft: 'rgba(253, 224, 130, 0.10)',
    },
    barrierName: 'BARRICADED DOOR',
    barrierHp: 2,
  },
  {
    tier: 4,
    name: 'GUEST ROOMS',
    homage: 'Every door was locked from outside',
    palette: {
      bgTop: '#131a26', bgBot: '#070a12', primary: '#5eead4', brass: '#fb923c',
      rim: '#e2e8f0', glow: 'rgba(126, 231, 135, 0.30)', shaft: 'rgba(253, 224, 130, 0.10)',
    },
    barrierName: 'BARRICADED DOOR',
    barrierHp: 3,
  },
  {
    tier: 5,
    name: 'THE LIBRARY',
    homage: 'Shhh. They can hear you',
    palette: {
      bgTop: '#131a26', bgBot: '#070a12', primary: '#7dd3fc', brass: '#f59e0b',
      rim: '#e2e8f0', glow: 'rgba(126, 231, 135, 0.30)', shaft: 'rgba(253, 224, 130, 0.10)',
    },
    barrierName: 'BARRICADED DOOR',
    barrierHp: 3,
  },
  {
    tier: 6,
    name: 'SERVER FLOOR',
    homage: 'The machines still hum',
    palette: {
      bgTop: '#131a26', bgBot: '#070a12', primary: '#93c5fd', brass: '#facc15',
      rim: '#e2e8f0', glow: 'rgba(126, 231, 135, 0.30)', shaft: 'rgba(253, 224, 130, 0.10)',
    },
    barrierName: 'BARRICADED DOOR',
    barrierHp: 3,
  },
  {
    tier: 7,
    name: 'PENTHOUSE HALL',
    homage: 'Luxury, looted',
    palette: {
      bgTop: '#131a26', bgBot: '#070a12', primary: '#c4b5fd', brass: '#fb7185',
      rim: '#e2e8f0', glow: 'rgba(126, 231, 135, 0.30)', shaft: 'rgba(253, 224, 130, 0.10)',
    },
    barrierName: 'BARRICADED DOOR',
    barrierHp: 3,
  },
  {
    tier: 8,
    name: 'BROKEN SKYBRIDGE',
    homage: 'Wind through shattered glass',
    palette: {
      bgTop: '#131a26', bgBot: '#070a12', primary: '#fda4af', brass: '#f97316',
      rim: '#e2e8f0', glow: 'rgba(126, 231, 135, 0.30)', shaft: 'rgba(253, 224, 130, 0.10)',
    },
    barrierName: 'BARRICADED DOOR',
    barrierHp: 3,
  },
  {
    tier: 9,
    name: 'THE OBSERVATORY',
    homage: 'So close to the sky',
    palette: {
      bgTop: '#131a26', bgBot: '#070a12', primary: '#fcd34d', brass: '#ef4444',
      rim: '#e2e8f0', glow: 'rgba(126, 231, 135, 0.30)', shaft: 'rgba(253, 224, 130, 0.10)',
    },
    barrierName: 'BARRICADED DOOR',
    barrierHp: 3,
  },
  {
    tier: 10,
    name: 'ROOFTOP — EXTRACTION',
    homage: 'Dawn. Hold on.',
    palette: {
      bgTop: '#131a26', bgBot: '#070a12', primary: '#fde68a', brass: '#38bdf8',
      rim: '#e2e8f0', glow: 'rgba(126, 231, 135, 0.30)', shaft: 'rgba(253, 224, 130, 0.10)',
    },
    barrierName: null,
    barrierHp: 0,
  }
]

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
  const props = [];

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
    // Outward normal toward playfield center (cx = 286)
    let nx = -dy / L, ny = dx / L;
    const midX = (ax + bx) * 0.5, midY = (ay + by) * 0.5;
    if ((286 - midX) * nx + (midY - midY) * ny < 0) {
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
      // Left outer wall down to drain apron start
      addPolyWalls([
        [28, bot - 130],
        [28, top + 195],
        [44, top + 96],
        [108, top + 34],
        [226, top],
      ], { tier, neon: th.palette.rim });

      // Shooter lane inner divider wall
      addPolyWalls([
        [544, bot - 130],
        [544, top + 205],
      ], { tier, neon: th.palette.brass });

      // Outer right wall wraps shooter lane up into smooth upper arch to right throat pillar (346, top)
      addPolyWalls([
        [544, bot - 28],
        [578, bot - 28],
        [578, top + 188],
        [556, top + 96],
        [484, top + 34],
        [346, top],
      ], { tier, neon: th.palette.rim });

      // One-way shooter exit gate: lets launched ball arc left into upper playfield, blocks return
      oneWayGates.push({
        x1: 544, y1: top + 205, x2: 576, y2: top + 162,
        nx: -0.78, ny: -0.62,
        tier, color: th.palette.brass,
      });

      // --- TIER 1 ZERO-PINCH STERN APRON & OUTLANES ---
      // Apron drains cleanly from y=bot-130 down to trough y=bot-14 (61.4px vertical clear under x=70/502!)
      addPolyWalls([[28, bot - 130], [206, bot - 14]], { tier, neon: th.palette.rim, restitution: 0.38 });
      addPolyWalls([[544, bot - 130], [366, bot - 14]], { tier, neon: th.palette.rim, restitution: 0.38 });

      // Left Inlane / Outlane Divider (starts x=70 -> 42px outlane width!)
      addPolyWalls([[70, bot - 260], [70, bot - 164], [178, bot - 96]], { tier, neon: th.palette.primary });
      // Right Inlane / Outlane Divider (x=502 -> 42px outlane width!)
      addPolyWalls([[502, bot - 260], [502, bot - 164], [394, bot - 96]], { tier, neon: th.palette.primary });

      // Star Posts capping inlane dividers
      posts.push(
        { x: 70, y: bot - 260, r: 7.5, tier, color: '#fbbf24', ring: '#fb7185' },
        { x: 502, y: bot - 260, r: 7.5, tier, color: '#fbbf24', ring: '#fb7185' },
      );

      // Left Outlane Kickback Solenoid (lit at start of every ball!)
      kickbacks.push({
        id: 'kb_1', tier: 1, x: 49, y: bot - 165, r: 17,
        lit: true, flash: 0, fireVy: -1080, fireVx: 48, label: 'KICKBACK',
      });

      // S-O-L-A Flipper-Lane-Change Inlane / Outlane Rollover Switches
      rollovers.push(
        { x: 49, y: bot - 210, r: 13, tier, group: 'sola', idx: 0, lit: false, label: 'S', color: '#fbbf24', score: 350 },
        { x: 92, y: bot - 210, r: 13, tier, group: 'sola', idx: 1, lit: false, label: 'O', color: '#fbbf24', score: 350 },
        { x: 480, y: bot - 210, r: 13, tier, group: 'sola', idx: 2, lit: false, label: 'L', color: '#fbbf24', score: 350 },
        { x: 523, y: bot - 210, r: 13, tier, group: 'sola', idx: 3, lit: false, label: 'A', color: '#fbbf24', score: 350 },
      );

      // Tier 1 Skill Shot Rollover in upper arch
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
      // Mid tiers (2..9): smooth open arches top & bottom centered on [226..346]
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

    // Center Funnel Guides directly onto Bottom Flippers (Tiers 2..10, NO pocket traps!)
    const bY = bot - 96;
    if (!isBottom) {
      // Guide rails from (28, bot-182) -> (178, bY) and (544, bot-182) -> (394, bY) with >=44px slingshot aisle
      addPolyWalls([[28, bot - 182], [178, bY]], { tier, neon: th.palette.primary });
      addPolyWalls([[544, bot - 182], [394, bY]], { tier, neon: th.palette.primary });

      // Retractable Center Brass Saver Post guarding central throat for 6s upon arriving in a tier!
      saverPosts.push({
        id: `saver_${tier}`, tier, x: PLAYFIELD_CX, y: bot - 54, r: 10.5,
        timer: 0, active: false, color: '#fbbf24',
      });
      inserts.push({
        x: PLAYFIELD_CX, y: bot - 54, kind: 'shield', angle: 0, color: th.palette.brass,
        label: '', tier, refSaverTier: tier,
      });
    }

    // Symmetric Stained-Glass Slingshots + 3 Bolted Brass Star Posts (EVERY TIER)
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

    // 2. BOTTOM FLIPPER PAIR (EVERY TIER — centered at x=286)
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

    // 3. UPPER FLIPPER PAIR + ORBIT-SAFE UPPER FUNNEL WINGS (EVERY TIER)
    // Gap behind upper wings vs outer walls x=28 / x=544 is 50px (> 2.0x ball diameter!)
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

    // 4. FACETED CRYSTAL PRISM BARRIER (TIERS 1..9)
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
      inserts.push({
        x: 286, y: top + 128, kind: 'arrow', angle: -Math.PI / 2,
        color: '#fef08a', label: 'GATE', tier, refBarrier: tier,
      });
    }

    // 5. UNIQUE PER-TIER REAL PINBALL MECHANISMS & CLASSIC CASTLE HOMAGES
    switch (tier) {
      case 1: {
        // TIER 1: EMERALD PIPE CELLAR — Pneumatic Glass Warp Tube, Brass Wireform, Spinner, 3-Bank Drop Targets, SHAFT Scoop!
        bumpers.push(
          { x: 220, y: top + 390, r: 24, tier, color: '#10b981', ring: '#fde047', brass: '#f59e0b', score: 350, hit: 0, kick: 590 },
          { x: 352, y: top + 390, r: 24, tier, color: '#10b981', ring: '#fde047', brass: '#f59e0b', score: 350, hit: 0, kick: 590 },
          { x: 286, y: top + 478, r: 25, tier, color: '#059669', ring: '#fef08a', brass: '#fbbf24', score: 450, hit: 0, kick: 620 },
        );

        // Right-angled 3-Bank Drop Targets ("P-I-P") blocking an emerald jewel scoop: clearing cracks gate & relights Kickback!
        addDropBank('db_1', 1, [[395, top + 335], [448, top + 435]], ['P', 'I', 'P'], '#34d399', 1, true);

        // Left Orbit Brass Spinner
        spinners.push({
          id: 'sp_1', tier: 1, x1: 42, y1: top + 360, x2: 96, y2: top + 360,
          cx: 69, cy: top + 360, angle: 0, omega: 0, totalRevs: 0,
          crackEvery: 12, color: '#fde047', score: 180, label: 'ORBIT SPIN',
        });

        // Velocity-Gated Left Glass Pneumatic Warp Tube -> returns on Brass Wireform when sealed, rockets to T2 when broken!
        wireforms.push({
          id: 'wf_1_left', tier: 1,
          spline: sampleSpline([
            { x: 162, y: top + 96 },
            { x: 125, y: top + 205 },
            { x: 86, y: top + 410 },
            { x: 92, y: bot - 280 },
          ]),
          exitVx: 0, exitVy: 170, color: '#fbbf24', label: 'HANDRAIL',
        });

        ramps.push({
          id: 'ramp_1_warp', tier: 1, toTier: 2, requiresBarrier: 1, isGlassTube: true,
          entry: { x: 136, y: top + 530, r: 22 }, dirX: -0.35, dirY: -0.94, minSpeed: 215, halfWidth: 16,
          wireformId: 'wf_1_left', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 136, y: top + 530 },
            { x: 52, y: top + 390 },
            { x: 54, y: top + 165 },
            { x: 162, y: top + 96 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 136, y: top + 530 },
            { x: 52, y: top + 360 },
            { x: 92, y: top + 92 },
            { x: 286, y: top - 165 },
          ]),
          exitVxOpen: 20, exitVyOpen: -760, color: '#10b981', glow: '#fef08a', label: 'WARP TUBE',
        });

        // Right-Center SHAFT Crypt Scoop -> launches onto Elevated Brass Cross-Wireform back to Left Inlane!
        wireforms.push({
          id: 'wf_1_cross', tier: 1,
          spline: sampleSpline([
            { x: 455, y: top + 510 },
            { x: 325, y: top + 595 },
            { x: 185, y: top + 640 },
            { x: 92, y: bot - 280 },
          ]),
          exitVx: 0, exitVy: 165, color: '#f59e0b',
        });
        saucers.push({
          id: 'saucer_1', tier: 1, x: 468, y: top + 500, r: 21,
          wireformId: 'wf_1_cross', ejectVx: -340, ejectVy: -680,
          holdTime: 0.42, cooldown: 0, color: '#10b981', score: 850, label: 'CELLAR SHAFT',
        });
        tunnels.push({
          id: 'tun_1_crypt', tier: 1,
          entry: { x: 466, y: top + 345, r: 21 },
          exit: { x: 122, y: top + 162, r: 19 },
          spline: sampleSpline([
            { x: 466, y: top + 345 },
            { x: 320, y: top + 270 },
            { x: 185, y: top + 210 },
            { x: 122, y: top + 162 },
          ]),
          ejectVx: 290, ejectVy: -520, holdTime: 0.24,
          color: '#10b981', label: 'CELLAR TUNNEL',
        });

        // Flank Seal Targets + Backlit Shot Arrow Inserts
        targets.push(
          { x: 174, y: top + 162, r: 14, tier, lit: false, damageBarrier: 1, color: '#34d399', score: 500 },
          { x: 398, y: top + 162, r: 14, tier, lit: false, damageBarrier: 1, color: '#34d399', score: 500 },
        );
        inserts.push(
          { x: 145, y: top + 575, kind: 'arrow', angle: -1.9, color: '#10b981', label: 'WARP', tier },
          { x: 392, y: top + 405, kind: 'arrow', angle: -0.45, color: '#fde047', label: 'DROP', tier },
          { x: 454, y: top + 538, kind: 'circle', angle: 0, color: '#10b981', label: 'SHAFT', tier },
          { x: 466, y: top + 382, kind: 'arrow', angle: -Math.PI / 2, color: '#10b981', label: 'TUNNEL', tier },
        );
        break;
      }

      case 2: {
        // TIER 2: HYRULE SANCTUARY NAVE — Triforce Sanctuary Pedestal Bash Toy, Right Brass Ramp + Wireform, Sonar Spinner, SHAFT!
        bumpers.push(
          { x: 190, y: top + 385, r: 24, tier, color: '#38bdf8', ring: '#fef08a', brass: '#fbbf24', score: 400, hit: 0, kick: 610 },
          { x: 382, y: top + 385, r: 24, tier, color: '#38bdf8', ring: '#fef08a', brass: '#fbbf24', score: 400, hit: 0, kick: 610 },
          { x: 286, y: top + 540, r: 24, tier, color: '#0284c7', ring: '#fde68a', brass: '#f59e0b', score: 450, hit: 0, kick: 620 },
        );

        // 3D Sanctuary Triforce Pedestal Bash Toy in center
        bashToys.push({
          id: 'bash_2_triforce', tier: 2, kind: 'pedestal',
          x: 286, y: top + 425, r: 26, hits: 0, hitsNeeded: 3, damageBarrier: 2,
          recoil: 0, score: 1100, color: '#fde047', ring: '#38bdf8', label: 'SANCTUARY RELIC',
        });

        // Right Orbit Spinner
        spinners.push({
          id: 'sp_2', tier: 2, x1: 472, y1: top + 365, x2: 526, y2: top + 365,
          cx: 499, cy: top + 365, angle: 0, omega: 0, totalRevs: 0,
          crackEvery: 12, color: '#38bdf8', score: 220, label: 'SANCTUARY SPIN',
        });

        // Right Acrylic / Brass Ascent Ramp + Wireform Habitrail to Left Flipper
        wireforms.push({
          id: 'wf_2_right', tier: 2,
          spline: sampleSpline([
            { x: 405, y: top + 96 },
            { x: 450, y: top + 240 },
            { x: 300, y: top + 585 },
            { x: 86, y: bot - 235 },
          ]),
          exitVx: 85, exitVy: 200, color: '#fde047',
        });
        ramps.push({
          id: 'ramp_2_sky', tier: 2, toTier: 3, requiresBarrier: 2, isGlassTube: false,
          entry: { x: 446, y: top + 520, r: 22 }, dirX: 0.35, dirY: -0.94, minSpeed: 225, halfWidth: 16,
          wireformId: 'wf_2_right', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 446, y: top + 520 },
            { x: 522, y: top + 370 },
            { x: 515, y: top + 145 },
            { x: 405, y: top + 96 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 446, y: top + 520 },
            { x: 522, y: top + 350 },
            { x: 485, y: top + 90 },
            { x: 286, y: top - 165 },
          ]),
          exitVxOpen: -20, exitVyOpen: -780, color: '#38bdf8', glow: '#fef08a', label: 'TEMPLE RAMP',
        });

        saucers.push({
          id: 'saucer_2', tier: 2, x: 102, y: top + 465, r: 21,
          ejectVx: 440, ejectVy: -820, holdTime: 0.44, cooldown: 0, color: '#38bdf8', score: 900, label: 'FRONT DESK SHAFT',
        });
        rollovers.push(
          { x: 225, y: top + 318, r: 14, tier, group: 'tim', idx: 0, lit: false, label: 'T', color: '#fde047', score: 350 },
          { x: 286, y: top + 306, r: 14, tier, group: 'tim', idx: 1, lit: false, label: 'I', color: '#fde047', score: 350 },
          { x: 347, y: top + 318, r: 14, tier, group: 'tim', idx: 2, lit: false, label: 'M', color: '#fde047', score: 350 },
        );
        inserts.push(
          { x: 438, y: top + 565, kind: 'arrow', angle: -1.25, color: '#38bdf8', label: 'RAMP', tier },
          { x: 112, y: top + 505, kind: 'arrow', angle: -1.65, color: '#fef08a', label: 'FRONT DESK', tier },
        );
        break;
      }

      case 3: {
        // TIER 3: MARBLE STARLIGHT HALLWAY — Newton's Cradle Captive Ball Assembly, 3-Bank Drop Targets, Glass Ramp!
        bumpers.push(
          { x: 205, y: top + 400, r: 23, tier, color: '#f59e0b', ring: '#fed7aa', brass: '#fbbf24', score: 480, hit: 0, kick: 620 },
          { x: 367, y: top + 400, r: 23, tier, color: '#fb7185', ring: '#fecdd3', brass: '#fbbf24', score: 480, hit: 0, kick: 620 },
          { x: 286, y: top + 492, r: 24, tier, color: '#d97706', ring: '#fef08a', brass: '#fbbf24', score: 540, hit: 0, kick: 650 },
        );

        // NEWTON'S CRADLE TANK BALL LANE on center-left (shot upward pushes captive chrome ball to smash emerald crystal switch!)
        captiveBalls.push({
          id: 'cap_3', tier: 3,
          x1: 122, y1: top + 530, x2: 122, y2: top + 395,
          ax: 0, ay: -1, length: 135, s: 24, vs: 0, r: 12,
          color: '#fbbf24', targetColor: '#fb7185', damageBarrier: 1, score: 1400, flash: 0, label: 'WATER TANK',
        });

        addDropBank('db_3', 3, [[410, top + 355], [462, top + 455]], ['M', 'R', 'B'], '#f59e0b', 1, false);

        wireforms.push({
          id: 'wf_3_left', tier: 3,
          spline: sampleSpline([
            { x: 170, y: top + 96 },
            { x: 105, y: top + 250 },
            { x: 465, y: top + 550 },
            { x: 484, y: bot - 235 },
          ]),
          exitVx: -85, exitVy: 195, color: '#fbbf24',
        });
        ramps.push({
          id: 'ramp_3_cloister', tier: 3, toTier: 4, requiresBarrier: 3, isGlassTube: true,
          entry: { x: 86, y: top + 520, r: 21 }, dirX: -0.25, dirY: -0.97, minSpeed: 235, halfWidth: 16,
          wireformId: 'wf_3_left', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 86, y: top + 520 },
            { x: 52, y: top + 335 },
            { x: 96, y: top + 145 },
            { x: 170, y: top + 96 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 86, y: top + 520 },
            { x: 52, y: top + 310 },
            { x: 100, y: top + 90 },
            { x: 286, y: top - 165 },
          ]),
          exitVxOpen: 20, exitVyOpen: -790, color: '#f59e0b', glow: '#fed7aa', label: 'HALLWAY TUBE',
        });

        targets.push(
          { x: 186, y: top + 132, r: 14, tier, lit: false, damageBarrier: 1, color: '#fbbf24', score: 600 },
          { x: 386, y: top + 132, r: 14, tier, lit: false, damageBarrier: 1, color: '#fb7185', score: 600 },
        );
        saucers.push({
          id: 'saucer_3', tier: 3, x: 286, y: top + 622, r: 21,
          ejectVx: 0, ejectVy: -820, holdTime: 0.4, cooldown: 0, color: '#f59e0b', score: 1000, label: 'HALLWAY SHAFT',
        });
        tunnels.push({
          id: 'tun_3_catacomb', tier: 3,
          entry: { x: 456, y: top + 530, r: 21 },
          exit: { x: 126, y: top + 168, r: 19 },
          spline: sampleSpline([
            { x: 456, y: top + 530 },
            { x: 310, y: top + 360 },
            { x: 190, y: top + 240 },
            { x: 126, y: top + 168 },
          ]),
          ejectVx: 260, ejectVy: -540, holdTime: 0.24,
          color: '#f59e0b', label: 'BASEMENT',
        });
        inserts.push(
          { x: 122, y: top + 566, kind: 'arrow', angle: -Math.PI / 2, color: '#fb7185', label: 'TANK', tier },
          { x: 88, y: top + 560, kind: 'diamond', angle: -1.8, color: '#fbbf24', label: 'TUBE', tier },
          { x: 456, y: top + 568, kind: 'arrow', angle: -Math.PI / 2, color: '#fbbf24', label: 'TUNNEL', tier },
        );
        break;
      }

      case 4: {
        // TIER 4: CLOCKWORK STAIRWELL — Dual Meshed Clockwork Gears, 3D Cathedral Bell Bash Toy, Ramp Diverter, Wireform, Subway Tunnel & SHAFT!
        gears.push(
          { x: 182, y: top + 480, r: 48, omega: 1.75, teeth: 12, tier, color: '#eab308', rim: '#fb7185', kick: 330 },
          { x: 390, y: top + 480, r: 48, omega: -1.75, teeth: 12, tier, color: '#eab308', rim: '#fb7185', kick: 330 },
        );
        bumpers.push(
          { x: 286, y: top + 330, r: 24, tier, color: '#e11d48', ring: '#fde047', brass: '#fbbf24', score: 620, hit: 0, kick: 660 },
          { x: 132, y: top + 335, r: 20, tier, color: '#a855f7', ring: '#fecdd3', brass: '#eab308', score: 520, hit: 0, kick: 620 },
          { x: 440, y: top + 335, r: 20, tier, color: '#a855f7', ring: '#fecdd3', brass: '#eab308', score: 520, hit: 0, kick: 620 },
        );
        bashToys.push({
          id: 'bash_4_bell', tier: 4, kind: 'bell',
          x: 286, y: top + 435, r: 27, hits: 0, hitsNeeded: 3, damageBarrier: 1,
          recoil: 0, swingAngle: 0, score: 1500, color: '#fde047', ring: '#fb7185', label: 'FIRE ALARM',
        });

        diverters.push({ id: 'div_4', tier: 4, x: 470, y: top + 165, state: 0, color: '#fbbf24' });
        wireforms.push({
          id: 'wf_4_L', tier: 4,
          spline: sampleSpline([
            { x: 405, y: top + 98 },
            { x: 286, y: top + 205 },
            { x: 112, y: top + 560 },
            { x: 86, y: bot - 235 },
          ]),
          exitVx: 85, exitVy: 200, color: '#f43f5e',
        });
        ramps.push({
          id: 'ramp_4_belfry', tier: 4, toTier: 5, requiresBarrier: 4, isGlassTube: true,
          entry: { x: 492, y: top + 520, r: 22 }, dirX: 0.25, dirY: -0.97, minSpeed: 240, halfWidth: 16,
          wireformId: 'wf_4_L', diverterId: 'div_4', crackOnSealed: 1,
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
          exitVxOpen: -20, exitVyOpen: -800, color: '#fb7185', glow: '#fecdd3', label: 'STAIRWELL TUBE',
        });

        spinners.push({
          id: 'sp_4', tier: 4, x1: 42, y1: top + 365, x2: 96, y2: top + 365,
          cx: 69, cy: top + 365, angle: 0, omega: 0, totalRevs: 0,
          crackEvery: 12, color: '#fb7185', score: 260, label: 'TOLL SPIN',
        });
        saucers.push({
          id: 'saucer_4', tier: 4, x: 112, y: top + 575, r: 21,
          ejectVx: 280, ejectVy: -820, holdTime: 0.4, cooldown: 0, color: '#a855f7', score: 1100, label: 'STAIRWELL SHAFT',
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
          color: '#fb7185', label: 'STAIRWELL SUBWAY',
        });
        inserts.push(
          { x: 286, y: top + 495, kind: 'circle', angle: 0, color: '#fde047', label: 'ALARM', tier },
          { x: 486, y: top + 560, kind: 'arrow', angle: -1.3, color: '#fb7185', label: 'SPIRE', tier },
          { x: 462, y: top + 622, kind: 'arrow', angle: -Math.PI / 2, color: '#fb7185', label: 'TUNNEL', tier },
        );
        break;
      }

      case 5: {
        // TIER 5: CRYSTALLINE PRISM HALL — Twin Crossing Acrylic Ramps + Wireform Crossing + 3-Bank Drop Targets + Prism SHAFT!
        bumpers.push(
          { x: 210, y: top + 410, r: 23, tier, color: '#22d3ee', ring: '#ecfeff', brass: '#f59e0b', score: 650, hit: 0, kick: 660 },
          { x: 362, y: top + 410, r: 23, tier, color: '#10b981', ring: '#d1fae5', brass: '#f59e0b', score: 650, hit: 0, kick: 660 },
          { x: 286, y: top + 515, r: 25, tier, color: '#f59e0b', ring: '#fef08a', brass: '#fbbf24', score: 750, hit: 0, kick: 690 },
        );

        addDropBank('db_5', 5, [[145, top + 520], [198, top + 595]], ['C', 'R', 'Y'], '#22d3ee', 1, false);

        wireforms.push(
          {
            id: 'wf_5_crossL', tier: 5,
            spline: sampleSpline([
              { x: 162, y: top + 96 },
              { x: 295, y: top + 280 },
              { x: 455, y: top + 560 },
              { x: 486, y: bot - 235 },
            ]),
            exitVx: -85, exitVy: 205, color: '#22d3ee',
          },
          {
            id: 'wf_5_crossR', tier: 5,
            spline: sampleSpline([
              { x: 410, y: top + 96 },
              { x: 278, y: top + 280 },
              { x: 118, y: top + 560 },
              { x: 86, y: bot - 235 },
            ]),
            exitVx: 85, exitVy: 205, color: '#fbbf24',
          },
        );
        ramps.push(
          {
            id: 'ramp_5_L', tier: 5, toTier: 6, requiresBarrier: 5, isGlassTube: false,
            entry: { x: 86, y: top + 515, r: 21 }, dirX: -0.25, dirY: -0.97, minSpeed: 240, halfWidth: 16,
            wireformId: 'wf_5_crossL', crackOnSealed: 1,
            spline: sampleSpline([
              { x: 86, y: top + 515 },
              { x: 52, y: top + 340 },
              { x: 88, y: top + 140 },
              { x: 162, y: top + 96 },
            ]),
            exitSplineOpen: sampleSpline([
              { x: 86, y: top + 515 },
              { x: 52, y: top + 310 },
              { x: 96, y: top + 90 },
              { x: 286, y: top - 165 },
            ]),
            exitVxOpen: 20, exitVyOpen: -810, color: '#22d3ee', glow: '#a5f3fc', label: 'PRISM L',
          },
          {
            id: 'ramp_5_R', tier: 5, toTier: 6, requiresBarrier: 5, isGlassTube: false,
            entry: { x: 486, y: top + 515, r: 21 }, dirX: 0.25, dirY: -0.97, minSpeed: 240, halfWidth: 16,
            wireformId: 'wf_5_crossR', crackOnSealed: 1,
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
            exitVxOpen: -20, exitVyOpen: -810, color: '#f59e0b', glow: '#fef08a', label: 'PRISM R',
          },
        );
        saucers.push({
          id: 'saucer_5', tier: 5, x: 448, y: top + 565, r: 21,
          ejectVx: -420, ejectVy: -860, holdTime: 0.38, cooldown: 0, color: '#22d3ee', score: 1100, label: 'PRISM SCOOP',
        });
        inserts.push(
          { x: 88, y: top + 558, kind: 'arrow', angle: -1.8, color: '#22d3ee', label: 'CROSS L', tier },
          { x: 484, y: top + 558, kind: 'arrow', angle: -1.35, color: '#f59e0b', label: 'CROSS R', tier },
        );
        break;
      }

      case 6: {
        // TIER 6: SUNLIT ROYAL ROTUNDA — Rotunda Lock Vault Bash Toy (Triggers 2-Ball Belltower Multiball!), S-U-N Rollovers, Dual Ramps!
        bumpers.push(
          { x: 205, y: top + 395, r: 23, tier, color: '#fbbf24', ring: '#ffffff', brass: '#eab308', score: 750, hit: 0, kick: 670 },
          { x: 367, y: top + 395, r: 23, tier, color: '#3b82f6', ring: '#fef08a', brass: '#eab308', score: 750, hit: 0, kick: 670 },
        );
        bashToys.push({
          id: 'bash_6_vault', tier: 6, kind: 'vault',
          x: 286, y: top + 490, r: 28, hits: 0, hitsNeeded: 3, triggersHiveMultiball: true, damageBarrier: 1,
          recoil: 0, score: 2000, color: '#fbbf24', ring: '#60a5fa', label: 'LOCK VAULT',
        });

        addDropBank('db_6', 6, [[398, top + 350], [450, top + 450]], ['S', 'U', 'N'], '#fbbf24', 1, false);

        wireforms.push({
          id: 'wf_6_L', tier: 6,
          spline: sampleSpline([
            { x: 162, y: top + 96 },
            { x: 92, y: top + 320 },
            { x: 86, y: bot - 235 },
          ]),
          exitVx: 85, exitVy: 200, color: '#fbbf24',
        });
        ramps.push({
          id: 'ramp_6_rotunda', tier: 6, toTier: 7, requiresBarrier: 6, isGlassTube: true,
          entry: { x: 86, y: top + 515, r: 22 }, dirX: -0.25, dirY: -0.97, minSpeed: 245, halfWidth: 16,
          wireformId: 'wf_6_L', crackOnSealed: 1,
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
          exitVxOpen: 20, exitVyOpen: -820, color: '#fbbf24', glow: '#fef9c3', label: 'SUN ARCH',
        });

        rollovers.push(
          { x: 225, y: top + 312, r: 14, tier, group: 'sun6', idx: 0, lit: false, label: 'S', color: '#fde047', score: 650 },
          { x: 286, y: top + 300, r: 14, tier, group: 'sun6', idx: 1, lit: false, label: 'U', color: '#fde047', score: 650 },
          { x: 347, y: top + 312, r: 14, tier, group: 'sun6', idx: 2, lit: false, label: 'N', color: '#fde047', score: 650 },
        );
        saucers.push({
          id: 'saucer_6', tier: 6, x: 468, y: top + 515, r: 21,
          ejectVx: -460, ejectVy: -850, holdTime: 0.4, cooldown: 0, color: '#3b82f6', score: 1300, label: 'ATTIC EJECT',
        });
        inserts.push(
          { x: 286, y: top + 548, kind: 'circle', angle: 0, color: '#fbbf24', label: 'LOCK 3X', tier },
        );
        break;
      }

      case 7: {
        // TIER 7: ALCHEMICAL BRASS GENERATOR — Electric Conduit Spinner, 3-Bank Alchemical Drops, Pneumatic Chem Tube!
        bumpers.push(
          { x: 192, y: top + 405, r: 24, tier, color: '#e879f9', ring: '#f5d0fe', brass: '#14b8a6', score: 820, hit: 0, kick: 690 },
          { x: 380, y: top + 405, r: 24, tier, color: '#14b8a6', ring: '#ccfbf1', brass: '#eab308', score: 820, hit: 0, kick: 690 },
          { x: 286, y: top + 320, r: 24, tier, color: '#d946ef', ring: '#fef08a', brass: '#fbbf24', score: 900, hit: 0, kick: 710 },
        );
        addDropBank('db_7', 7, [[175, top + 550], [250, top + 550]], ['A', 'L', 'C'], '#e879f9', 1, false);
        addDropBank('db_7b', 7, [[322, top + 550], [397, top + 550]], ['H', 'E', 'M'], '#14b8a6', 1, false);

        spinners.push({
          id: 'sp_7', tier: 7, x1: 42, y1: top + 370, x2: 96, y2: top + 370,
          cx: 69, cy: top + 370, angle: 0, omega: 0, totalRevs: 0,
          crackEvery: 10, color: '#e879f9', score: 340, label: 'GENERATOR SPIN',
        });

        wireforms.push({
          id: 'wf_7_R', tier: 7,
          spline: sampleSpline([
            { x: 408, y: top + 98 },
            { x: 472, y: top + 310 },
            { x: 484, y: bot - 235 },
          ]),
          exitVx: -85, exitVy: 205, color: '#e879f9',
        });
        ramps.push({
          id: 'ramp_7_dynamo', tier: 7, toTier: 8, requiresBarrier: 7, isGlassTube: false,
          entry: { x: 486, y: top + 515, r: 22 }, dirX: 0.25, dirY: -0.97, minSpeed: 250, halfWidth: 16,
          wireformId: 'wf_7_R', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 486, y: top + 515 },
            { x: 522, y: top + 340 },
            { x: 484, y: top + 135 },
            { x: 408, y: top + 98 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 486, y: top + 515 },
            { x: 522, y: top + 310 },
            { x: 480, y: top + 90 },
            { x: 286, y: top - 165 },
          ]),
          exitVxOpen: -20, exitVyOpen: -830, color: '#d946ef', glow: '#f5d0fe', label: 'GENERATOR RAMP',
        });
        saucers.push({
          id: 'saucer_7', tier: 7, x: 286, y: top + 615, r: 21,
          ejectVx: 0, ejectVy: -860, holdTime: 0.4, cooldown: 0, color: '#e879f9', score: 1350, label: 'ALCHEMIST SHAFT',
        });
        tunnels.push({
          id: 'tun_7_vault', tier: 7,
          entry: { x: 104, y: top + 520, r: 21 },
          exit: { x: 456, y: top + 170, r: 19 },
          spline: sampleSpline([
            { x: 104, y: top + 520 },
            { x: 240, y: top + 370 },
            { x: 375, y: top + 240 },
            { x: 456, y: top + 170 },
          ]),
          ejectVx: -270, ejectVy: -560, holdTime: 0.24,
          color: '#14b8a6', label: 'VAULT TUNNEL',
        });
        inserts.push(
          { x: 484, y: top + 558, kind: 'arrow', angle: -1.3, color: '#e879f9', label: 'RAMP', tier },
          { x: 104, y: top + 558, kind: 'arrow', angle: -Math.PI / 2, color: '#14b8a6', label: 'TUNNEL', tier },
        );
        break;
      }

      case 8: {
        // TIER 8: OBSIDIAN DRAWBRIDGE KEEP — Spinning Golden Bridge Axe + Basalt Shield Bash Toy + Molten SHAFT + Ramp!
        bumpers.push(
          { x: 190, y: top + 400, r: 24, tier, color: '#f97316', ring: '#fef08a', brass: '#fbbf24', score: 950, hit: 0, kick: 700 },
          { x: 382, y: top + 400, r: 24, tier, color: '#dc2626', ring: '#fed7aa', brass: '#fbbf24', score: 950, hit: 0, kick: 700 },
        );
        bashToys.push({
          id: 'bash_8_shield', tier: 8, kind: 'shield',
          x: 286, y: top + 515, r: 27, hits: 0, hitsNeeded: 3, damageBarrier: 2,
          recoil: 0, score: 1800, color: '#fb923c', ring: '#fef08a', label: 'BARRICADE',
        });

        // Iconic Bridge Axe Switch beside the Obsidian Drawbridge -> shatters Drawbridge instantly!
        targets.push(
          { x: 392, y: top + 128, r: 17, tier, lit: false, damageBarrier: 4, isAxe: true, color: '#fde047', score: 3500 },
        );
        addDropBank('db_8', 8, [[145, top + 485], [190, top + 565]], ['K', 'E', 'E', 'P'], '#f97316', 1, false);

        saucers.push({
          id: 'saucer_8', tier: 8, x: 468, y: top + 540, r: 21,
          ejectVx: -460, ejectVy: -920, holdTime: 0.38, cooldown: 0, color: '#fb923c', score: 1500, label: 'BOILER SHAFT',
        });

        wireforms.push({
          id: 'wf_8_L', tier: 8,
          spline: sampleSpline([
            { x: 162, y: top + 96 },
            { x: 94, y: top + 315 },
            { x: 86, y: bot - 235 },
          ]),
          exitVx: 85, exitVy: 205, color: '#f97316',
        });
        ramps.push({
          id: 'ramp_8_bridge', tier: 8, toTier: 9, requiresBarrier: 8, isGlassTube: true,
          entry: { x: 86, y: top + 515, r: 22 }, dirX: -0.25, dirY: -0.97, minSpeed: 255, halfWidth: 16,
          wireformId: 'wf_8_L', crackOnSealed: 1,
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
          exitVxOpen: 20, exitVyOpen: -850, color: '#f97316', glow: '#fed7aa', label: 'VENT TUBE',
        });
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
          color: '#f97316', label: 'FLOOD TUNNEL',
        });
        inserts.push(
          { x: 392, y: top + 165, kind: 'arrow', angle: -Math.PI / 2, color: '#fde047', label: 'AXE!', tier },
          { x: 88, y: top + 560, kind: 'arrow', angle: -1.8, color: '#fb923c', label: 'VENT', tier },
          { x: 106, y: top + 382, kind: 'arrow', angle: -Math.PI / 2, color: '#f97316', label: 'SECRET', tier },
        );
        break;
      }

      case 9: {
        // TIER 9: CELESTIAL BRASS ORRERY — Dual Gravity Wells, Captive Star Sphere, Clockwork Ring, Diverter Ramp!
        magWells.push(
          { x: 196, y: top + 420, r: 96, strength: 148000, tier, color: '#818cf8' },
          { x: 376, y: top + 420, r: 96, strength: 148000, tier, color: '#fde047' },
        );
        bumpers.push(
          { x: 286, y: top + 335, r: 24, tier, color: '#818cf8', ring: '#fef08a', brass: '#eab308', score: 1100, hit: 0, kick: 700 },
          { x: 286, y: top + 530, r: 24, tier, color: '#38bdf8', ring: '#e0e7ff', brass: '#fbbf24', score: 1100, hit: 0, kick: 700 },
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
          ejectVx: 360, ejectVy: -900, holdTime: 0.42, cooldown: 0, color: '#818cf8', score: 1800, label: 'ZODIAC SHAFT',
        });

        diverters.push({ id: 'div_9', tier: 9, x: 468, y: top + 165, state: 0, color: '#fde047' });
        wireforms.push({
          id: 'wf_9_R', tier: 9,
          spline: sampleSpline([
            { x: 405, y: top + 98 },
            { x: 286, y: top + 200 },
            { x: 108, y: top + 560 },
            { x: 86, y: bot - 235 },
          ]),
          exitVx: 85, exitVy: 210, color: '#818cf8',
        });
        ramps.push({
          id: 'ramp_9_orrery', tier: 9, toTier: 10, requiresBarrier: 9, isGlassTube: true,
          entry: { x: 492, y: top + 520, r: 22 }, dirX: 0.25, dirY: -0.97, minSpeed: 260, halfWidth: 16,
          wireformId: 'wf_9_R', diverterId: 'div_9', crackOnSealed: 1,
          spline: sampleSpline([
            { x: 492, y: top + 520 },
            { x: 526, y: top + 335 },
            { x: 488, y: top + 135 },
            { x: 405, y: top + 98 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 492, y: top + 520 },
            { x: 526, y: top + 305 },
            { x: 480, y: top + 90 },
            { x: 286, y: top - 165 },
          ]),
          exitVxOpen: -20, exitVyOpen: -860, color: '#818cf8', glow: '#fef08a', label: 'FIRE ESCAPE',
        });
        inserts.push(
          { x: 454, y: top + 572, kind: 'arrow', angle: -Math.PI / 2, color: '#fde047', label: 'ORRERY', tier },
          { x: 492, y: top + 560, kind: 'arrow', angle: -1.3, color: '#818cf8', label: 'SUMMIT', tier },
        );
        break;
      }

      case 10: {
        // TIER 10: THE ROOFTOP ROOF SPIRE — Grand Solstice Vessel Bash Toy (3-Ball Multiball!), Twin Wireform Halo Loop, Spinner!
        bumpers.push(
          { x: 175, y: top + 395, r: 24, tier, color: '#facc15', ring: '#ffffff', brass: '#eab308', score: 1500, hit: 0, kick: 720 },
          { x: 397, y: top + 395, r: 24, tier, color: '#10b981', ring: '#fef08a', brass: '#eab308', score: 1500, hit: 0, kick: 720 },
        );
        bashToys.push({
          id: 'bash_10_crown', tier: 10, kind: 'crown',
          x: 286, y: top + 325, r: 32, hits: 0, hitsNeeded: 4, triggersCrownMultiball: true,
          recoil: 0, score: 4500, color: '#facc15', ring: '#ffffff', label: 'ROOFTOP CORE',
        });

        rollovers.push(
          { x: 196, y: top + 135, r: 15, tier, group: 'apex', idx: 0, lit: false, label: 'S', color: '#fde047', score: 1200 },
          { x: 256, y: top + 106, r: 15, tier, group: 'apex', idx: 1, lit: false, label: 'U', color: '#fde047', score: 1200 },
          { x: 316, y: top + 106, r: 15, tier, group: 'apex', idx: 2, lit: false, label: 'N', color: '#fde047', score: 1200 },
          { x: 376, y: top + 135, r: 15, tier, group: 'apex', idx: 3, lit: false, label: '!', color: '#fde047', score: 1200 },
        );
        spinners.push({
          id: 'sp_10', tier: 10, x1: 42, y1: top + 360, x2: 96, y2: top + 360,
          cx: 69, cy: top + 360, angle: 0, omega: 0, totalRevs: 0,
          crackEvery: 0, color: '#fde047', score: 650, label: 'SOLAR SPIN',
        });
        saucers.push({
          id: 'saucer_10', tier: 10, x: 104, y: top + 540, r: 22,
          ejectVx: 440, ejectVy: -940, holdTime: 0.44, cooldown: 0, color: '#facc15', score: 3000, label: 'ROOF SHAFT',
        });
        wireforms.push({
          id: 'wf_10_halo', tier: 10,
          spline: sampleSpline([
            { x: 286, y: top + 78 },
            { x: 138, y: top + 205 },
            { x: 86, y: bot - 235 },
          ]),
          exitVx: 85, exitVy: 205, color: '#facc15',
        });
        ramps.push({
          id: 'ramp_10_halo', tier: 10, toTier: 10, requiresBarrier: null, isGlassTube: true,
          entry: { x: 486, y: top + 515, r: 22 }, dirX: 0.25, dirY: -0.97, minSpeed: 235, halfWidth: 16,
          wireformId: 'wf_10_halo', crackOnSealed: 0,
          spline: sampleSpline([
            { x: 486, y: top + 515 },
            { x: 520, y: top + 290 },
            { x: 440, y: top + 115 },
            { x: 286, y: top + 78 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 486, y: top + 515 },
            { x: 520, y: top + 290 },
            { x: 440, y: top + 115 },
            { x: 286, y: top + 78 },
          ]),
          exitVxOpen: -400, exitVyOpen: 210, color: '#facc15', glow: '#fef9c3', label: 'SOLAR EXIT',
        });
        inserts.push(
          { x: 286, y: top + 408, kind: 'circle', angle: 0, color: '#fde047', label: 'SUPPLIES', tier },
          { x: 486, y: top + 558, kind: 'arrow', angle: -1.3, color: '#facc15', label: 'EXIT', tier },
        );
        break;
      }
    }
  }

  // ---- LAST-STAND PROPS (cars / fences / trailer homes) ----
  // One shared climb system: drop softly onto a roof and the ball perches —
  // safe from the floor while it bowls roof-climbers off, but the zombie pile
  // keeps climbing the sides until it reaches the top. Height = time-to-swarmed:
  // fence is a quick hop-up, car the classic last stand, trailer roof the long
  // refuge (and rare). Placement pockets are hand-checked against every
  // fixture on each tier (bumpers, saucers, tunnels, ramp entries, banks).
  const PROP_KINDS = {
    car:     { w: 124, d: 56, roofH: 26, roofZ: 0.34, pileRate: 1 / 13 },
    fence:   { w: 170, d: 18, roofH: 16, roofZ: 0.10, pileRate: 1 / 6.5 },
    trailer: { w: 200, d: 64, roofH: 38, roofZ: 0.62, pileRate: 1 / 24 },
  };
  const PROP_PLACEMENT = [
    { kind: 'car',     tier: 1, cx: 168, dy: 602, color: '#b8433a' },
    { kind: 'trailer', tier: 1, cx: 390, dy: 590, color: '#3f7fbf' },
    { kind: 'car',     tier: 2, cx: 155, dy: 595, color: '#3a6ea5' },
    { kind: 'car',     tier: 3, cx: 420, dy: 608, color: '#c9862b' },
    { kind: 'fence',   tier: 4, cx: 286, dy: 598, color: '#8a6b45' },
    { kind: 'fence',   tier: 5, cx: 300, dy: 638, color: '#8a6b45' },
    { kind: 'trailer', tier: 6, cx: 286, dy: 622, color: '#7a4fa3' },
    { kind: 'car',     tier: 7, cx: 200, dy: 470, color: '#4d7c59' },
    { kind: 'car',     tier: 8, cx: 415, dy: 618, color: '#7456a8' },
    { kind: 'fence',   tier: 9, cx: 175, dy: 605, color: '#8a6b45' },
  ];
  for (const spec of PROP_PLACEMENT) {
    const k = PROP_KINDS[spec.kind];
    const cy = tierTopY(spec.tier) + spec.dy;
    props.push({
      id: `prop_${spec.kind}_${spec.tier}`,
      kind: spec.kind,
      tier: spec.tier,
      cx: spec.cx,
      cy,
      w: k.w,
      d: k.d,
      x1: spec.cx - k.w / 2,
      x2: spec.cx + k.w / 2,
      y1: cy - k.d / 2,
      y2: cy + k.d / 2,
      roofH: k.roofH,
      roofZ: k.roofZ,
      pileRate: k.pileRate,
      color: spec.color,
      // runtime state (reset with every new machine)
      pile: 0,
      warned70: false,
      warned90: false,
    });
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
    props,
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
