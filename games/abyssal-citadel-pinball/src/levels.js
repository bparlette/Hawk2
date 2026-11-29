// ABYSSAL CITADEL — Unified 10-Tier Vertical Pinball Machine Blueprint
// Continuous world: W = 600, TIER_H = 920, TOTAL_H = 9200 (Tier 1 at bottom, Tier 10 at summit).

export const WORLD_W = 600;
export const TIER_H = 920;
export const NUM_TIERS = 10;
export const TOTAL_H = TIER_H * NUM_TIERS; // 9200
export const BALL_R = 13;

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

export function sampleSpline(pts, samples = 36) {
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
  // Compute cumulative arc length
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
    name: 'Sunken Pipe Crypt',
    homage: 'Submerged Masonry & Emerald Warp Conduit',
    palette: {
      bgTop: '#082038', bgBot: '#040b18', caustic: '#34d399', accent: '#10b981',
      rim: '#6ee7b7', glow: 'rgba(16, 185, 129, 0.32)', shaft: 'rgba(110, 231, 183, 0.08)',
      motif: 'pipes',
    },
    barrierName: 'Emerald Brick Seal',
    barrierHp: 3,
  },
  {
    tier: 2,
    name: 'Dire Sunken Dock',
    homage: 'Abyssal Harbor & Sonar Sub Bay',
    palette: {
      bgTop: '#0a2b4e', bgBot: '#06152c', caustic: '#38bdf8', accent: '#0ea5e9',
      rim: '#7dd3fc', glow: 'rgba(56, 189, 248, 0.34)', shaft: 'rgba(125, 211, 252, 0.10)',
      motif: 'sonar',
    },
    barrierName: 'Tidal Sluice Gate',
    barrierHp: 2,
  },
  {
    tier: 3,
    name: 'Marble Labyrinth',
    homage: 'Flooded Fluted Columns & Anemone Ruin',
    palette: {
      bgTop: '#0e3748', bgBot: '#081b2a', caustic: '#a78bfa', accent: '#8b5cf6',
      rim: '#c4b5fd', glow: 'rgba(167, 139, 250, 0.34)', shaft: 'rgba(196, 181, 253, 0.11)',
      motif: 'marble',
    },
    barrierName: 'Aqua Prism Seal',
    barrierHp: 3,
  },
  {
    tier: 4,
    name: 'Mirror Water Temple',
    homage: 'Azure Diamond Sanctuary & Aqueducts',
    palette: {
      bgTop: '#0c3f63', bgBot: '#071f3b', caustic: '#22d3ee', accent: '#06b6d4',
      rim: '#a5f3fc', glow: 'rgba(34, 211, 238, 0.36)', shaft: 'rgba(165, 243, 252, 0.12)',
      motif: 'diamond',
    },
    barrierName: 'Diamond Sanctuary Lock',
    barrierHp: 3,
  },
  {
    tier: 5,
    name: 'Inverted Clocktower',
    homage: 'Crimson Moonlight Spire & Clockwork Gears',
    palette: {
      bgTop: '#1f163c', bgBot: '#0e0b22', caustic: '#fb7185', accent: '#f43f5e',
      rim: '#fda4af', glow: 'rgba(251, 113, 133, 0.36)', shaft: 'rgba(244, 114, 182, 0.12)',
      motif: 'clockwork',
    },
    barrierName: 'Rose-Glass Portcullis',
    barrierHp: 4,
  },
  {
    tier: 6,
    name: 'Biolume Hive Core',
    homage: 'Organic Coral Carapace & Medusa Swarm',
    palette: {
      bgTop: '#093d3f', bgBot: '#041b24', caustic: '#2dd4bf', accent: '#14b8a6',
      rim: '#99f6e4', glow: 'rgba(45, 212, 191, 0.38)', shaft: 'rgba(153, 246, 228, 0.12)',
      motif: 'hive',
    },
    barrierName: 'Chitin Coral Membrane',
    barrierHp: 3,
  },
  {
    tier: 7,
    name: 'Hydro-Chemical Spire',
    homage: 'Neon Glass Conduit & Vacuum Boosters',
    palette: {
      bgTop: '#162952', bgBot: '#09112b', caustic: '#e879f9', accent: '#d946ef',
      rim: '#f5d0fe', glow: 'rgba(232, 121, 249, 0.38)', shaft: 'rgba(56, 189, 248, 0.14)',
      motif: 'conduit',
    },
    barrierName: 'Plasma Sluice Grid',
    barrierHp: 3,
  },
  {
    tier: 8,
    name: 'Thermal Obsidian Keep',
    homage: 'Hydrothermal Bridge & Axe Trigger',
    palette: {
      bgTop: '#261724', bgBot: '#0e0a16', caustic: '#fb923c', accent: '#f97316',
      rim: '#fed7aa', glow: 'rgba(251, 146, 60, 0.40)', shaft: 'rgba(253, 186, 116, 0.15)',
      motif: 'obsidian',
    },
    barrierName: 'Obsidian Drawbridge',
    barrierHp: 4,
  },
  {
    tier: 9,
    name: 'Astral Moon Ramparts',
    homage: 'Starlight Orbital Sanctuary & Rainbow Caustics',
    palette: {
      bgTop: '#16456b', bgBot: '#0b2244', caustic: '#67e8f9', accent: '#818cf8',
      rim: '#e0e7ff', glow: 'rgba(129, 140, 248, 0.42)', shaft: 'rgba(186, 230, 253, 0.18)',
      motif: 'astral',
    },
    barrierName: 'Aurora Crown Seal',
    barrierHp: 4,
  },
  {
    tier: 10,
    name: 'Sunlit Crown Spire',
    homage: 'Ocean-Surface Citadel & Grand Pearl Core',
    palette: {
      bgTop: '#156c88', bgBot: '#0d3d5c', caustic: '#fde68a', accent: '#f59e0b',
      rim: '#fef3c7', glow: 'rgba(253, 224, 71, 0.44)', shaft: 'rgba(254, 243, 199, 0.24)',
      motif: 'crown',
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
  const barriers = [];
  const tubes = [];
  const saucers = [];
  const gears = [];
  const targets = [];
  const rollovers = [];
  const magWells = [];
  const geysers = [];
  const oneWayGates = [];

  function addPolyWalls(pts, opts = {}) {
    for (let i = 0; i < pts.length - 1; i++) {
      walls.push({
        x1: pts[i][0], y1: pts[i][1],
        x2: pts[i + 1][0], y2: pts[i + 1][1],
        tier: opts.tier || 1,
        restitution: opts.restitution ?? 0.52,
        oneWayNormal: opts.oneWayNormal || null,
        hidden: !!opts.hidden,
        neon: opts.neon || null,
      });
    }
  }

  for (let tier = 1; tier <= NUM_TIERS; tier++) {
    const theme = TIER_THEMES[tier - 1];
    const top = tierTopY(tier);
    const bot = top + TIER_H;
    const isBottom = tier === 1;
    const isTop = tier === NUM_TIERS;
    const rightBound = isBottom ? 536 : 566;

    // 1. OUTER CABINET & TIER TRANSITION WALLS
    if (isBottom) {
      // Left outer wall rises straight then domes toward central throat [244, 356]
      addPolyWalls([
        [34, bot - 80],
        [34, top + 195],
        [46, top + 100],
        [114, top + 34],
        [244, top],
      ], { tier, neon: theme.palette.rim });

      // Plunger outer lane & top curve feeding smoothly out to Tier 1 upper orbit
      addPolyWalls([
        [536, bot - 40],
        [536, top + 205],
      ], { tier, neon: theme.palette.accent });

      // Outer right wall curves all the way around plunger launch top into upper arch
      addPolyWalls([
        [536, bot - 28],
        [574, bot - 28],
        [574, top + 190],
        [554, top + 96],
        [486, top + 34],
        [356, top],
      ], { tier, neon: theme.palette.rim });

      // One-way plunger exit gate preventing balls falling back into plunger lane
      oneWayGates.push({
        x1: 536, y1: top + 205, x2: 572, y2: top + 160,
        nx: -0.78, ny: -0.62, // allows balls going left/up out of lane; blocks down/right
        tier, color: theme.palette.accent,
      });
    } else if (isTop) {
      // Left wall climbs from throat [244, 356] around sunlit apex arch back to right
      addPolyWalls([
        [244, bot],
        [152, bot - 58],
        [34, bot - 165],
        [34, top + 190],
        [64, top + 86],
        [164, top + 32],
        [300, top + 20],
        [436, top + 32],
        [536, top + 86],
        [566, top + 190],
        [566, bot - 165],
        [448, bot - 58],
        [356, bot],
      ], { tier, neon: theme.palette.rim });
    } else {
      // Mid tiers (2..9): smooth funnels at bottom leading to [244, 356], upper arch leading to [244, 356]
      addPolyWalls([
        [244, bot],
        [150, bot - 56],
        [34, bot - 162],
        [34, top + 195],
        [48, top + 100],
        [114, top + 34],
        [244, top],
      ], { tier, neon: theme.palette.rim });

      addPolyWalls([
        [356, bot],
        [450, bot - 56],
        [566, bot - 162],
        [566, top + 195],
        [552, top + 100],
        [486, top + 34],
        [356, top],
      ], { tier, neon: theme.palette.rim });
    }

    // 2. BOTTOM APRON GUIDE RAILS, INLANES & SLINGSHOTS
    const bY = bot - 102;
    if (isBottom) {
      // Generous inlane/outlane apron on Tier 1
      addPolyWalls([[34, bot - 172], [194, bY]], { tier, neon: theme.palette.rim });
      addPolyWalls([[76, bot - 252], [76, bot - 164], [194, bY]], { tier, neon: theme.palette.caustic });

      addPolyWalls([[536, bot - 172], [406, bY]], { tier, neon: theme.palette.rim });
      addPolyWalls([[494, bot - 252], [494, bot - 164], [406, bY]], { tier, neon: theme.palette.caustic });

      // Slingshots
      slingshots.push({
        ax: 112, ay: bot - 254, bx: 112, by: bot - 172, cx: 174, cy: bot - 142,
        tier, color: theme.palette.accent, kick: 660,
      });
      slingshots.push({
        ax: 458, ay: bot - 254, bx: 458, by: bot - 172, cx: 420, cy: bot - 142,
        tier, color: theme.palette.accent, kick: 660,
      });
    } else {
      // Tiers 2..10 have steep funneled inlane rails guiding ball onto Bottom Flippers, plus open outer return
      addPolyWalls([[74, bot - 235], [74, bot - 156], [194, bY]], { tier, neon: theme.palette.caustic });
      addPolyWalls([[526, bot - 235], [526, bot - 156], [406, bY]], { tier, neon: theme.palette.caustic });

      slingshots.push({
        ax: 114, ay: bot - 238, bx: 114, by: bot - 166, cx: 172, cy: bot - 134,
        tier, color: theme.palette.accent, kick: 640,
      });
      slingshots.push({
        ax: 486, ay: bot - 235, bx: 486, by: bot - 166, cx: 428, cy: bot - 134,
        tier, color: theme.palette.accent, kick: 640,
      });
    }

    // 3. BOTTOM FLIPPER PAIR (EVERY TIER)
    flippers.push({
      id: `t${tier}_bl`, tier, side: 'left', role: 'bottom',
      px: 194, py: bY, len: 76, rBase: 11, rTip: 7,
      restAngle: 0.46, activeAngle: -0.58,
      angle: 0.46, omega: 0, targetAngle: 0.46,
    });
    flippers.push({
      id: `t${tier}_br`, tier, side: 'right', role: 'bottom',
      px: 406, py: bY, len: 76, rBase: 11, rTip: 7,
      restAngle: Math.PI - 0.46, activeAngle: Math.PI + 0.58,
      angle: Math.PI - 0.46, omega: 0, targetAngle: Math.PI - 0.46,
    });

    // 4. UPPER FLIPPER PAIR + UPPER FUNNEL WINGS (EVERY TIER)
    const uY = top + 245;
    addPolyWalls([[78, top + 194], [166, uY]], { tier, neon: theme.palette.caustic });
    addPolyWalls([[isBottom ? 492 : 522, top + 194], [434, uY]], { tier, neon: theme.palette.caustic });

    flippers.push({
      id: `t${tier}_ul`, tier, side: 'left', role: 'upper',
      px: 166, py: uY, len: 68, rBase: 10, rTip: 6.5,
      restAngle: 0.48, activeAngle: -0.60,
      angle: 0.48, omega: 0, targetAngle: 0.48,
    });
    flippers.push({
      id: `t${tier}_ur`, tier, side: 'right', role: 'upper',
      px: 434, py: uY, len: 68, rBase: 10, rTip: 6.5,
      restAngle: Math.PI - 0.48, activeAngle: Math.PI + 0.60,
      angle: Math.PI - 0.48, omega: 0, targetAngle: Math.PI - 0.48,
    });

    // 5. BREAKABLE TIER BARRIER (TIERS 1..9)
    if (tier < NUM_TIERS) {
      barriers.push({
        id: `bar_${tier}`,
        tier,
        name: theme.barrierName,
        x1: 244, x2: 356, y: top + 58, h: 16,
        hp: theme.barrierHp,
        maxHp: theme.barrierHp,
        broken: false,
        flash: 0,
        hitCooldown: 0,
        color: theme.palette.caustic,
        rim: theme.palette.rim,
      });
    }

    // 6. UNIQUE PER-TIER CLASSIC CASTLE MECHANISMS
    switch (tier) {
      case 1: {
        // TIER 1: SUNKEN PIPE CRYPT (Submerged Brick & Warp-Pipe Homage)
        bumpers.push(
          { x: 215, y: top + 440, r: 24, tier, color: '#34d399', ring: '#fcd34d', score: 250, hit: 0, kick: 580 },
          { x: 355, y: top + 435, r: 24, tier, color: '#34d399', ring: '#fcd34d', score: 250, hit: 0, kick: 580 },
          { x: 285, y: top + 530, r: 26, tier, color: '#10b981', ring: '#a7f3d0', score: 350, hit: 0, kick: 620 },
        );
        // Coin rollover lanes
        rollovers.push(
          { x: 210, y: top + 345, r: 15, tier, lit: false, label: 'C', color: '#fcd34d', score: 200 },
          { x: 285, y: top + 340, r: 15, tier, lit: false, label: 'O', color: '#fcd34d', score: 200 },
          { x: 360, y: top + 345, r: 15, tier, lit: false, label: 'I', color: '#fcd34d', score: 200 },
        );
        // Warp Pipe Glass Booster Tube on left wall -> shoots to barrier/next tier once barrier breaks!
        tubes.push({
          id: 'tube_1_warp', tier, toTier: 2, requiresBarrier: 1,
          entry: { x: 64, y: top + 520, r: 22 },
          spline: sampleSpline([
            { x: 64, y: top + 520 },
            { x: 54, y: top + 340 },
            { x: 62, y: top + 140 },
            { x: 148, y: top + 62 },
          ]),
          // When sealed: ejects rightward straight into Emerald Brick Seal; when broken: launches straight up!
          exitSplineOpen: sampleSpline([
            { x: 64, y: top + 520 },
            { x: 54, y: top + 300 },
            { x: 95, y: top + 75 },
            { x: 292, y: top - 165 },
          ]),
          exitVxSealed: 640, exitVySealed: -85,
          exitVxOpen: 40, exitVyOpen: -760,
          color: '#10b981', glow: '#6ee7b7', label: 'WARP PIPE',
        });
        // Brick drop targets flanking the seal
        targets.push(
          { x: 204, y: top + 135, r: 14, tier, lit: false, damageBarrier: 1, color: '#34d399', score: 400 },
          { x: 396, y: top + 135, r: 14, tier, lit: false, damageBarrier: 1, color: '#34d399', score: 400 },
        );
        break;
      }

      case 2: {
        // TIER 2: DIRE SUNKEN DOCK (Sonar & Submarine Hatch Bay)
        bumpers.push(
          { x: 195, y: top + 425, r: 25, tier, color: '#38bdf8', ring: '#bae6fd', score: 350, hit: 0, kick: 610 },
          { x: 405, y: top + 425, r: 25, tier, color: '#38bdf8', ring: '#bae6fd', score: 350, hit: 0, kick: 610 },
          { x: 300, y: top + 505, r: 26, tier, color: '#0ea5e9', ring: '#e0f2fe', score: 450, hit: 0, kick: 650 },
        );
        // Submarine Hatch Magnetic Ejector Saucer -> launches diagonally toward barrier / upper flippers
        saucers.push({
          id: 'saucer_2', tier, x: 112, y: top + 390, r: 22,
          ejectVx: 480, ejectVy: -820, holdTime: 0.44, cooldown: 0, color: '#38bdf8', score: 650, label: 'SUB HATCH',
        });
        // Right Hydro-Jet Tube
        tubes.push({
          id: 'tube_2_jet', tier, toTier: 3, requiresBarrier: 2,
          entry: { x: 520, y: top + 490, r: 22 },
          spline: sampleSpline([
            { x: 520, y: top + 490 },
            { x: 540, y: top + 310 },
            { x: 510, y: top + 130 },
            { x: 446, y: top + 64 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 520, y: top + 490 },
            { x: 542, y: top + 280 },
            { x: 492, y: top + 74 },
            { x: 308, y: top - 170 },
          ]),
          exitVxSealed: -640, exitVySealed: -85,
          exitVxOpen: -40, exitVyOpen: -780,
          color: '#0ea5e9', glow: '#7dd3fc', label: 'HYDRO JET',
        });
        rollovers.push(
          { x: 240, y: top + 335, r: 15, tier, lit: false, label: 'S', color: '#38bdf8', score: 300 },
          { x: 360, y: top + 335, r: 15, tier, lit: false, label: 'U', color: '#38bdf8', score: 300 },
        );
        break;
      }

      case 3: {
        // TIER 3: MARBLE LABYRINTH (Greco Ruin Columns, Anemone Bumpers & Bubble Geysers)
        bumpers.push(
          { x: 215, y: top + 410, r: 24, tier, color: '#a78bfa', ring: '#e9d5ff', score: 420, hit: 0, kick: 630 },
          { x: 385, y: top + 410, r: 24, tier, color: '#a78bfa', ring: '#e9d5ff', score: 420, hit: 0, kick: 630 },
          { x: 300, y: top + 510, r: 26, tier, color: '#22d3ee', ring: '#cffafe', score: 500, hit: 0, kick: 660 },
        );
        // Periodic Bubble Geysers shooting upward bursts
        geysers.push(
          { x: 145, y: top + 625, r: 24, tier, period: 3.2, phase: 0.2, vyBoost: -920, color: '#22d3ee' },
          { x: 455, y: top + 625, r: 24, tier, period: 3.2, phase: 1.8, vyBoost: -920, color: '#a78bfa' },
        );
        // Amethyst ruin drop targets flanking barrier
        targets.push(
          { x: 192, y: top + 145, r: 14, tier, lit: false, damageBarrier: 1, color: '#c4b5fd', score: 500 },
          { x: 408, y: top + 145, r: 14, tier, lit: false, damageBarrier: 1, color: '#c4b5fd', score: 500 },
        );
        tubes.push({
          id: 'tube_3_wave', tier, toTier: 4, requiresBarrier: 3,
          entry: { x: 64, y: top + 480, r: 22 },
          spline: sampleSpline([
            { x: 64, y: top + 480 },
            { x: 56, y: top + 295 },
            { x: 96, y: top + 125 },
            { x: 175, y: top + 68 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 64, y: top + 480 },
            { x: 56, y: top + 280 },
            { x: 105, y: top + 72 },
            { x: 294, y: top - 170 },
          ]),
          exitVxSealed: 620, exitVySealed: -85,
          exitVxOpen: 30, exitVyOpen: -790,
          color: '#8b5cf6', glow: '#ddd6fe', label: 'WAVE TUBE',
        });
        break;
      }

      case 4: {
        // TIER 4: MIRROR WATER TEMPLE (Diamond Sanctuary & Twin Aqueduct Tubes)
        bumpers.push(
          { x: 210, y: top + 420, r: 23, tier, color: '#22d3ee', ring: '#ecfeff', score: 500, hit: 0, kick: 640 },
          { x: 390, y: top + 420, r: 23, tier, color: '#22d3ee', ring: '#ecfeff', score: 500, hit: 0, kick: 640 },
          { x: 300, y: top + 345, r: 25, tier, color: '#06b6d4', ring: '#fef08a', score: 600, hit: 0, kick: 670 },
          { x: 300, y: top + 530, r: 22, tier, color: '#38bdf8', ring: '#e0f2fe', score: 450, hit: 0, kick: 620 },
        );
        // Twin Flanking Aqueducts
        tubes.push({
          id: 'tube_4_aqL', tier, toTier: 5, requiresBarrier: 4,
          entry: { x: 64, y: top + 495, r: 21 },
          spline: sampleSpline([
            { x: 64, y: top + 495 },
            { x: 52, y: top + 305 },
            { x: 96, y: top + 125 },
            { x: 172, y: top + 64 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 64, y: top + 495 },
            { x: 52, y: top + 280 },
            { x: 108, y: top + 72 },
            { x: 294, y: top - 165 },
          ]),
          exitVxSealed: 640, exitVySealed: -85,
          exitVxOpen: 25, exitVyOpen: -790,
          color: '#06b6d4', glow: '#a5f3fc', label: 'AQUEDUCT L',
        });
        tubes.push({
          id: 'tube_4_aqR', tier, toTier: 5, requiresBarrier: 4,
          entry: { x: 536, y: top + 495, r: 21 },
          spline: sampleSpline([
            { x: 536, y: top + 495 },
            { x: 548, y: top + 305 },
            { x: 504, y: top + 125 },
            { x: 428, y: top + 64 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 536, y: top + 495 },
            { x: 548, y: top + 280 },
            { x: 492, y: top + 72 },
            { x: 306, y: top - 165 },
          ]),
          exitVxSealed: -640, exitVySealed: -85,
          exitVxOpen: -25, exitVyOpen: -790,
          color: '#06b6d4', glow: '#a5f3fc', label: 'AQUEDUCT R',
        });
        targets.push(
          { x: 300, y: top + 150, r: 15, tier, lit: false, damageBarrier: 1, color: '#67e8f9', score: 600 },
        );
        break;
      }

      case 5: {
        // TIER 5: INVERTED CLOCKTOWER (Crimson Moonlight Spire & Rotating Brass-Obsidian Gears!)
        gears.push(
          { x: 196, y: top + 480, r: 52, omega: 1.65, teeth: 10, tier, color: '#fbbf24', rim: '#f43f5e', kick: 340 },
          { x: 404, y: top + 480, r: 52, omega: -1.65, teeth: 10, tier, color: '#fbbf24', rim: '#f43f5e', kick: 340 },
        );
        bumpers.push(
          { x: 300, y: top + 365, r: 26, tier, color: '#fb7185', ring: '#fde68a', score: 650, hit: 0, kick: 690 },
          { x: 132, y: top + 340, r: 21, tier, color: '#f43f5e', ring: '#fda4af', score: 500, hit: 0, kick: 630 },
          { x: 468, y: top + 340, r: 21, tier, color: '#f43f5e', ring: '#fda4af', score: 500, hit: 0, kick: 630 },
        );
        saucers.push({
          id: 'saucer_5', tier, x: 486, y: top + 600, r: 22,
          ejectVx: -520, ejectVy: -880, holdTime: 0.42, cooldown: 0, color: '#fb7185', score: 850, label: 'BELFRY LIFT',
        });
        targets.push(
          { x: 205, y: top + 135, r: 14, tier, lit: false, damageBarrier: 1, color: '#fda4af', score: 650 },
          { x: 395, y: top + 135, r: 14, tier, lit: false, damageBarrier: 1, color: '#fda4af', score: 650 },
        );
        tubes.push({
          id: 'tube_5_chime', tier, toTier: 6, requiresBarrier: 5,
          entry: { x: 64, y: top + 585, r: 22 },
          spline: sampleSpline([
            { x: 64, y: top + 585 },
            { x: 52, y: top + 350 },
            { x: 96, y: top + 125 },
            { x: 175, y: top + 64 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 64, y: top + 585 },
            { x: 52, y: top + 300 },
            { x: 106, y: top + 74 },
            { x: 294, y: top - 165 },
          ]),
          exitVxSealed: 650, exitVySealed: -85,
          exitVxOpen: 35, exitVyOpen: -800,
          color: '#f43f5e', glow: '#fda4af', label: 'SPIRE PIPE',
        });
        break;
      }

      case 6: {
        // TIER 6: BIOLUME HIVE CORE (4-Bumper Medusa Swarm & Twin Morph Tubes)
        bumpers.push(
          { x: 215, y: top + 405, r: 23, tier, color: '#2dd4bf', ring: '#99f6e4', score: 600, hit: 0, kick: 680 },
          { x: 385, y: top + 405, r: 23, tier, color: '#2dd4bf', ring: '#99f6e4', score: 600, hit: 0, kick: 680 },
          { x: 240, y: top + 515, r: 23, tier, color: '#34d399', ring: '#f0abfc', score: 650, hit: 0, kick: 690 },
          { x: 360, y: top + 515, r: 23, tier, color: '#34d399', ring: '#f0abfc', score: 650, hit: 0, kick: 690 },
        );
        tubes.push({
          id: 'tube_6_morphL', tier, toTier: 7, requiresBarrier: 6,
          entry: { x: 64, y: top + 490, r: 22 },
          spline: sampleSpline([
            { x: 64, y: top + 490 },
            { x: 54, y: top + 295 },
            { x: 96, y: top + 120 },
            { x: 175, y: top + 64 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 64, y: top + 490 },
            { x: 54, y: top + 280 },
            { x: 106, y: top + 72 },
            { x: 294, y: top - 165 },
          ]),
          exitVxSealed: 660, exitVySealed: -85,
          exitVxOpen: 30, exitVyOpen: -800,
          color: '#14b8a6', glow: '#99f6e4', label: 'MORPH TUBE',
        });
        tubes.push({
          id: 'tube_6_morphR', tier, toTier: 7, requiresBarrier: 6,
          entry: { x: 536, y: top + 490, r: 22 },
          spline: sampleSpline([
            { x: 536, y: top + 490 },
            { x: 546, y: top + 295 },
            { x: 504, y: top + 120 },
            { x: 425, y: top + 64 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 536, y: top + 490 },
            { x: 546, y: top + 280 },
            { x: 494, y: top + 72 },
            { x: 306, y: top - 165 },
          ]),
          exitVxSealed: -660, exitVySealed: -85,
          exitVxOpen: -30, exitVyOpen: -800,
          color: '#14b8a6', glow: '#99f6e4', label: 'MORPH TUBE',
        });
        rollovers.push(
          { x: 245, y: top + 318, r: 15, tier, lit: false, label: 'H', color: '#5eead4', score: 450 },
          { x: 300, y: top + 305, r: 15, tier, lit: false, label: 'I', color: '#5eead4', score: 450 },
          { x: 355, y: top + 318, r: 15, tier, lit: false, label: 'V', color: '#5eead4', score: 450 },
        );
        break;
      }

      case 7: {
        // TIER 7: HYDRO-CHEMICAL SPIRE (Electric Neon Tubes & Chemical Switch Bank)
        bumpers.push(
          { x: 195, y: top + 430, r: 24, tier, color: '#e879f9', ring: '#67e8f9', score: 750, hit: 0, kick: 710 },
          { x: 405, y: top + 430, r: 24, tier, color: '#38bdf8', ring: '#f0abfc', score: 750, hit: 0, kick: 710 },
          { x: 300, y: top + 345, r: 25, tier, color: '#d946ef', ring: '#fef08a', score: 850, hit: 0, kick: 730 },
        );
        targets.push(
          { x: 190, y: top + 560, r: 14, tier, lit: false, damageBarrier: 1, color: '#f0abfc', score: 700 },
          { x: 300, y: top + 545, r: 14, tier, lit: false, damageBarrier: 1, color: '#67e8f9', score: 700 },
          { x: 410, y: top + 560, r: 14, tier, lit: false, damageBarrier: 1, color: '#f0abfc', score: 700 },
        );
        tubes.push({
          id: 'tube_7_chem', tier, toTier: 8, requiresBarrier: 7,
          entry: { x: 534, y: top + 490, r: 22 },
          spline: sampleSpline([
            { x: 534, y: top + 490 },
            { x: 548, y: top + 295 },
            { x: 500, y: top + 115 },
            { x: 422, y: top + 64 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 534, y: top + 490 },
            { x: 548, y: top + 280 },
            { x: 492, y: top + 72 },
            { x: 306, y: top - 165 },
          ]),
          exitVxSealed: -680, exitVySealed: -85,
          exitVxOpen: -35, exitVyOpen: -820,
          color: '#d946ef', glow: '#f5d0fe', label: 'CHEM BOOST',
        });
        break;
      }

      case 8: {
        // TIER 8: THERMAL OBSIDIAN KEEP (Hydrothermal Lava-Bridge, Geyser & Bridge AXE Target!)
        bumpers.push(
          { x: 190, y: top + 440, r: 25, tier, color: '#fb923c', ring: '#fef08a', score: 900, hit: 0, kick: 700 },
          { x: 410, y: top + 440, r: 25, tier, color: '#fb923c', ring: '#fef08a', score: 900, hit: 0, kick: 700 },
          { x: 300, y: top + 530, r: 26, tier, color: '#ef4444', ring: '#fdba74', score: 1000, hit: 0, kick: 720 },
        );
        saucers.push({
          id: 'saucer_8', tier, x: 112, y: top + 565, r: 23,
          ejectVx: 480, ejectVy: -940, holdTime: 0.40, cooldown: 0, color: '#fb923c', score: 1200, label: 'THERMAL VENT',
        });
        // Iconic Bridge Axe Switch beside the Obsidian Drawbridge -> shatters bridge instantly!
        targets.push(
          { x: 415, y: top + 126, r: 17, tier, lit: false, damageBarrier: 4, isAxe: true, color: '#fde047', score: 2000 },
        );
        tubes.push({
          id: 'tube_8_vent', tier, toTier: 9, requiresBarrier: 8,
          entry: { x: 64, y: top + 425, r: 22 },
          spline: sampleSpline([
            { x: 64, y: top + 425 },
            { x: 54, y: top + 260 },
            { x: 98, y: top + 115 },
            { x: 178, y: top + 64 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 64, y: top + 425 },
            { x: 54, y: top + 250 },
            { x: 108, y: top + 72 },
            { x: 294, y: top - 165 },
          ]),
          exitVxSealed: 680, exitVySealed: -85,
          exitVxOpen: 35, exitVyOpen: -830,
          color: '#f97316', glow: '#fed7aa', label: 'VENT TUBE',
        });
        break;
      }

      case 9: {
        // TIER 9: ASTRAL MOON RAMPARTS (Magnetic Starlight Orbital Wells & Nautilus Curve)
        magWells.push(
          { x: 200, y: top + 430, r: 105, strength: 165000, tier, color: '#818cf8' },
          { x: 400, y: top + 430, r: 105, strength: 165000, tier, color: '#38bdf8' },
        );
        bumpers.push(
          { x: 300, y: top + 350, r: 25, tier, color: '#a5b4fc', ring: '#67e8f9', score: 1100, hit: 0, kick: 720 },
          { x: 300, y: top + 530, r: 25, tier, color: '#67e8f9', ring: '#e0e7ff', score: 1100, hit: 0, kick: 720 },
        );
        geysers.push(
          { x: 145, y: top + 620, r: 24, tier, period: 2.8, phase: 0.0, vyBoost: -960, color: '#818cf8' },
        );
        tubes.push({
          id: 'tube_9_star', tier, toTier: 10, requiresBarrier: 9,
          entry: { x: 534, y: top + 510, r: 22 },
          spline: sampleSpline([
            { x: 534, y: top + 510 },
            { x: 548, y: top + 300 },
            { x: 500, y: top + 115 },
            { x: 422, y: top + 64 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 534, y: top + 510 },
            { x: 548, y: top + 280 },
            { x: 492, y: top + 72 },
            { x: 304, y: top - 165 },
          ]),
          exitVxSealed: -680, exitVySealed: -85,
          exitVxOpen: -25, exitVyOpen: -850,
          color: '#818cf8', glow: '#e0e7ff', label: 'ASTRAL ARC',
        });
        break;
      }

      case 10: {
        // TIER 10: SUNLIT CROWN SPIRE (Golden Ocean Surface & Grand Pearl Jackpot Core -> Multiball!)
        bumpers.push(
          { x: 185, y: top + 380, r: 25, tier, color: '#fcd34d', ring: '#ffffff', score: 1500, hit: 0, kick: 740 },
          { x: 415, y: top + 380, r: 25, tier, color: '#fcd34d', ring: '#ffffff', score: 1500, hit: 0, kick: 740 },
          // Grand Pearl Core at the center apex!
          { x: 300, y: top + 320, r: 34, tier, isPearlCore: true, color: '#fef08a', ring: '#67e8f9', score: 3500, hit: 0, kick: 780 },
        );
        rollovers.push(
          { x: 215, y: top + 135, r: 16, tier, lit: false, label: 'S', color: '#fde047', score: 1000 },
          { x: 300, y: top + 112, r: 16, tier, lit: false, label: 'U', color: '#fde047', score: 1000 },
          { x: 385, y: top + 135, r: 16, tier, lit: false, label: 'N', color: '#fde047', score: 1000 },
        );
        saucers.push({
          id: 'saucer_10', tier, x: 112, y: top + 545, r: 23,
          ejectVx: 480, ejectVy: -940, holdTime: 0.45, cooldown: 0, color: '#fcd34d', score: 2500, label: 'CROWN RING',
        });
        tubes.push({
          id: 'tube_10_halo', tier, toTier: 10, requiresBarrier: null,
          entry: { x: 534, y: top + 520, r: 22 },
          spline: sampleSpline([
            { x: 534, y: top + 520 },
            { x: 544, y: top + 280 },
            { x: 455, y: top + 110 },
            { x: 300, y: top + 85 },
          ]),
          exitSplineOpen: sampleSpline([
            { x: 534, y: top + 520 },
            { x: 544, y: top + 280 },
            { x: 455, y: top + 110 },
            { x: 300, y: top + 85 },
          ]),
          exitVxSealed: -420, exitVySealed: 220,
          exitVxOpen: -420, exitVyOpen: 220,
          color: '#f59e0b', glow: '#fef3c7', label: 'SOLAR LOOP',
        });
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
    plunger: { x: 555, restY: TOTAL_H - 72, laneXMin: 536, laneXMax: 574 },
    drainY: TOTAL_H - 12,
    themes: TIER_THEMES,
    walls,
    flippers,
    bumpers,
    slingshots,
    barriers,
    tubes,
    saucers,
    gears,
    targets,
    rollovers,
    magWells,
    geysers,
    oneWayGates,
  };
}
