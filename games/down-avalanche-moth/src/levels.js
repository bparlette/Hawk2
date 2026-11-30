// AVALANCHE — World Blueprint (descent inversion of the Solaris Cathedral engine)
// Continuous world: W = 600, SECTION_H = 920, TOTAL_H = 5520.
// y increases DOWNWARD. Section 1 is the summit (y=0), Section 6 is the valley.
// The fall line (x ~ 286) stays readable; all dressing lives on the sides.

export const WORLD_W = 600;
export const SECTION_H = 920;
export const NUM_SECTIONS = 6;
export const TOTAL_H = SECTION_H * NUM_SECTIONS; // 5520
export const BOARDER_R = 13;
export const PLAYFIELD_CX = 286;
export const FINISH_Y = TOTAL_H - 210; // valley safe zone line

export function sectionTopY(section) {
  return (section - 1) * SECTION_H;
}

export function yToSection(y) {
  const idx = Math.floor(Math.max(0, Math.min(TOTAL_H - 1, y)) / SECTION_H);
  return idx + 1;
}

export const SECTION_THEMES = [
  {
    section: 1,
    name: 'Summit Drop',
    sub: 'Open powder · first tracks',
    palette: { snow: '#eef4fb', shade: '#c9d9ee', sky: '#aebfe0', accent: '#38bdf8', warm: '#fbbf24' },
  },
  {
    section: 2,
    name: 'Chalet Row',
    sub: 'Warm windows · timber & smoke',
    palette: { snow: '#e9f0fa', shade: '#bfd2ea', sky: '#a3b8dc', accent: '#f59e0b', warm: '#fde68a' },
  },
  {
    section: 3,
    name: 'Church Pass',
    sub: 'Thread the arch · hear the bell',
    palette: { snow: '#e6eef8', shade: '#b7cbe8', sky: '#99aed6', accent: '#818cf8', warm: '#fef08a' },
  },
  {
    section: 4,
    name: 'Fence Lines',
    sub: 'Split-rail slalom · grazing fields',
    palette: { snow: '#e3ecf7', shade: '#aec4e4', sky: '#8fa5d0', accent: '#34d399', warm: '#fde68a' },
  },
  {
    section: 5,
    name: 'Market Square',
    sub: 'Frozen stalls · lantern crowds',
    palette: { snow: '#dfe9f6', shade: '#a5bde0', sky: '#869cc8', accent: '#fb7185', warm: '#fcd34d' },
  },
  {
    section: 6,
    name: 'Valley Run',
    sub: 'The wall stops it · sun breaks out',
    palette: { snow: '#fdf6e3', shade: '#e8d9ae', sky: '#f6c453', accent: '#f59e0b', warm: '#fff7cc' },
  },
];

// Gates sit at each section boundary. The wall spans the full width except a gap.
// Missing the gap means colliding and sliding along the wall to it = the slow detour.
export const GATES = [
  { afterSection: 1, y: SECTION_H * 1, gapCx: 300, gapW: 118, name: 'THE BRIDGE', kind: 'bridge' },
  { afterSection: 2, y: SECTION_H * 2, gapCx: 196, gapW: 108, name: 'CHURCH ARCH', kind: 'church' },
  { afterSection: 3, y: SECTION_H * 3, gapCx: 402, gapW: 112, name: 'FENCE GAP', kind: 'fence' },
  { afterSection: 4, y: SECTION_H * 4, gapCx: 250, gapW: 104, name: 'MARKET GATE', kind: 'market' },
  { afterSection: 5, y: SECTION_H * 5, gapCx: 330, gapW: 122, name: 'VALLEY GATE', kind: 'valley' },
];

export function buildWorld() {
  const walls = [];      // segments {x1,y1,x2,y2,section,kind}
  const obstacles = [];  // circles {x,y,r,kind,section,label}
  const dressing = [];   // renderer-only props {x,y,kind,section,side}

  function seg(x1, y1, x2, y2, section, kind = 'rock') {
    walls.push({ x1, y1, x2, y2, section, kind });
  }

  // Outer bounds (snowbanks) the whole way down
  for (let s = 1; s <= NUM_SECTIONS; s++) {
    const top = sectionTopY(s);
    seg(28, top, 28, top + SECTION_H, s, 'bank');
    seg(572, top, 572, top + SECTION_H, s, 'bank');
  }

  // Gate walls (full width minus gap), with a thickness for collision in physics
  for (const g of GATES) {
    const gl = g.gapCx - g.gapW / 2;
    const gr = g.gapCx + g.gapW / 2;
    if (gl > 28) seg(28, g.y, gl, g.y, g.afterSection, 'gate');
    if (gr < 572) seg(gr, g.y, 572, g.y, g.afterSection, 'gate');
  }

  // Valley wall: the avalanche stops here. A low wall across the finish apron sides.
  seg(28, FINISH_Y + 120, 210, FINISH_Y + 120, 6, 'valleywall');
  seg(390, FINISH_Y + 120, 572, FINISH_Y + 120, 6, 'valleywall');

  // ---- Section dressing & obstacles (sides only; fall line stays open) ----
  // Section 1 — Summit Drop: scattered pines
  const s1 = sectionTopY(1);
  obstacles.push(
    { x: 96, y: s1 + 300, r: 17, kind: 'pine', section: 1 },
    { x: 500, y: s1 + 360, r: 17, kind: 'pine', section: 1 },
    { x: 150, y: s1 + 560, r: 15, kind: 'pine', section: 1 },
    { x: 452, y: s1 + 640, r: 19, kind: 'pine', section: 1 },
    { x: 84, y: s1 + 780, r: 15, kind: 'rock', section: 1 },
    { x: 516, y: s1 + 120, r: 16, kind: 'rock', section: 1 },
  );

  // Section 2 — Chalet Row: chalets hug both edges, pines between
  const s2 = sectionTopY(2);
  obstacles.push(
    { x: 82, y: s2 + 210, r: 34, kind: 'chalet', section: 2, label: 'CHALET' },
    { x: 512, y: s2 + 300, r: 34, kind: 'chalet', section: 2, label: 'CHALET' },
    { x: 92, y: s2 + 520, r: 30, kind: 'chalet', section: 2, label: 'CHALET' },
    { x: 500, y: s2 + 610, r: 30, kind: 'chalet', section: 2, label: 'CHALET' },
    { x: 168, y: s2 + 400, r: 15, kind: 'pine', section: 2 },
    { x: 420, y: s2 + 470, r: 15, kind: 'pine', section: 2 },
    { x: 250, y: s2 + 760, r: 16, kind: 'pine', section: 2 },
  );

  // Section 3 — Church Pass: the church sits left of the arch line, bell tower prop
  const s3 = sectionTopY(3);
  obstacles.push(
    { x: 96, y: s3 + 330, r: 38, kind: 'church', section: 3, label: 'CHURCH' },
    { x: 508, y: s3 + 240, r: 30, kind: 'chalet', section: 3, label: 'CHALET' },
    { x: 486, y: s3 + 560, r: 16, kind: 'pine', section: 3 },
    { x: 176, y: s3 + 620, r: 15, kind: 'pine', section: 3 },
    { x: 330, y: s3 + 180, r: 14, kind: 'pine', section: 3 },
    { x: 420, y: s3 + 800, r: 17, kind: 'rock', section: 3 },
  );

  // Section 4 — Fence Lines: split-rail fence segments angle across the sides
  const s4 = sectionTopY(4);
  seg(60, s4 + 250, 215, s4 + 330, 4, 'fence');
  seg(540, s4 + 420, 385, s4 + 500, 4, 'fence');
  seg(60, s4 + 620, 200, s4 + 690, 4, 'fence');
  obstacles.push(
    { x: 500, y: s4 + 180, r: 16, kind: 'pine', section: 4 },
    { x: 120, y: s4 + 480, r: 15, kind: 'pine', section: 4 },
    { x: 300, y: s4 + 560, r: 14, kind: 'rock', section: 4 },
    { x: 452, y: s4 + 760, r: 16, kind: 'pine', section: 4 },
  );

  // Section 5 — Market Square: stalls crowd both sides, lantern posts mid-side
  const s5 = sectionTopY(5);
  obstacles.push(
    { x: 88, y: s5 + 200, r: 26, kind: 'stall', section: 5, label: 'STALL' },
    { x: 505, y: s5 + 260, r: 26, kind: 'stall', section: 5, label: 'STALL' },
    { x: 96, y: s5 + 470, r: 26, kind: 'stall', section: 5, label: 'STALL' },
    { x: 498, y: s5 + 540, r: 26, kind: 'stall', section: 5, label: 'STALL' },
    { x: 170, y: s5 + 350, r: 10, kind: 'lantern', section: 5 },
    { x: 428, y: s5 + 430, r: 10, kind: 'lantern', section: 5 },
    { x: 286, y: s5 + 700, r: 15, kind: 'pine', section: 5 },
  );

  // Section 6 — Valley Run: opens up, a few pines, then the safe zone
  const s6 = sectionTopY(6);
  obstacles.push(
    { x: 110, y: s6 + 200, r: 16, kind: 'pine', section: 6 },
    { x: 486, y: s6 + 300, r: 16, kind: 'pine', section: 6 },
    { x: 180, y: s6 + 430, r: 14, kind: 'rock', section: 6 },
  );

  // Renderer dressing: extra non-colliding props sprinkled on the far sides
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let s = 1; s <= NUM_SECTIONS; s++) {
    const top = sectionTopY(s);
    for (let i = 0; i < 9; i++) {
      const side = i % 2 === 0 ? 'L' : 'R';
      dressing.push({
        x: side === 'L' ? 40 + rnd() * 70 : 490 + rnd() * 70,
        y: top + 60 + rnd() * (SECTION_H - 120),
        kind: rnd() > 0.42 ? 'pine' : 'drift',
        section: s,
        side,
        scale: 0.7 + rnd() * 0.9,
      });
    }
  }

  return {
    width: WORLD_W,
    sectionH: SECTION_H,
    totalH: TOTAL_H,
    numSections: NUM_SECTIONS,
    boarderR: BOARDER_R,
    cx: PLAYFIELD_CX,
    finishY: FINISH_Y,
    start: { x: PLAYFIELD_CX, y: 120 },
    themes: SECTION_THEMES,
    gates: GATES,
    walls,
    obstacles,
    dressing,
  };
}
