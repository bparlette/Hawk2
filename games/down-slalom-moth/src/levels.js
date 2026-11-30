// DOWN SLALOM — course definition.
// World: 600 px wide, y increases DOWNHILL. Start at the summit lodge,
// finish at the village banner arch. Sections are the "tiers" of the
// descent engine: each has its own gravity, grip, gate rhythm and dressing.

export const WORLD_W = 600;
export const EDGE_L = 30, EDGE_R = 570;

// Seeded RNG so the course is identical every run (fair timing).
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const SECTIONS = [
  { name: 'SUMMIT LODGE', len: 1500, grav: 1.00, grip: 1.00, gateEvery: 330, halfW: 96, trees: 10, rocks: 2, tint: '#dbe7ff' },
  { name: 'PINE FOREST',   len: 1750, grav: 1.05, grip: 1.00, gateEvery: 300, halfW: 88, trees: 46, rocks: 4, tint: '#cfdcf7' },
  { name: 'THE SCHUSS',    len: 1300, grav: 1.60, grip: 0.95, gateEvery: 520, halfW: 106, trees: 8,  rocks: 2, tint: '#e3ecff' },
  { name: 'FROZEN LAKE',   len: 1500, grav: 1.02, grip: 0.42, gateEvery: 310, halfW: 92, trees: 4,  rocks: 3, tint: '#d9f2ff' },
  { name: 'ROCK GARDEN',   len: 1650, grav: 1.08, grip: 1.00, gateEvery: 285, halfW: 78, trees: 16, rocks: 30, tint: '#d5d9ef' },
  { name: 'VILLAGE RUN',   len: 1400, grav: 1.00, grip: 1.00, gateEvery: 320, halfW: 86, trees: 12, rocks: 2, tint: '#e8e2f7' },
];

export const CRASH_SPEED = 985;         // arriving at a section ledge hotter than this = crash
export const MISS_PENALTY = 3.0;        // seconds per missed gate
export const CRASH_PENALTY = 5.0;       // seconds per crash
export const STREAK_BONUS_EACH = 0.25;  // seconds off per clean gate at streak >= 3
export const NEARMISS_BONUS = 0.15;     // seconds off per near-miss

// Grade thresholds on adjusted time (seconds) for the full course.
export const GRADES = [
  { max: 95,  label: 'GOLD' },
  { max: 120, label: 'SILVER' },
  { max: 155, label: 'BRONZE' },
  { max: Infinity, label: 'CARTWHEEL' },
];

export function buildCourse({ night = false, short = false } = {}) {
  const rand = rng(night ? 90210 : 4242);
  const sections = [];
  let y = 260; // summit flat: lodge + start gate
  const defs = short ? [SECTIONS[0], SECTIONS[5]] : SECTIONS;
  defs.forEach((d, i) => {
    const s = {
      ...d, idx: i, y0: y, y1: y + d.len,
      halfW: Math.round(d.halfW * (night ? 0.85 : 1)),
      grav: d.grav * (night ? 1.06 : 1),
      gates: [], trees: [], rocks: [],
    };
    // Slalom gates: alternating red/blue pairs wandering down the slope.
    let gy = y + 300, phase = rand() * Math.PI * 2;
    let k = 0;
    while (gy < s.y1 - 190) {
      const cx = 300 + Math.sin(phase + gy * 0.0016) * 130 + (rand() - 0.5) * 90;
      s.gates.push({
        y: Math.round(gy),
        cx: Math.max(120, Math.min(480, Math.round(cx))),
        halfW: s.halfW,
        color: (k % 2 === 0) ? 'red' : 'blue',
        state: 'pending', // pending | clean | missed
      });
      gy += d.gateEvery * (0.9 + rand() * 0.25);
      k++;
    }
    // Dressing: trees & rocks scattered, kept clear of gate mouths.
    const scatter = (arr, n, rMin, rMax) => {
      let guard = 0;
      while (arr.length < n && guard++ < n * 30) {
        const ox = 55 + rand() * (WORLD_W - 110);
        const oy = y + 80 + rand() * (d.len - 160);
        if (s.gates.some(g => Math.abs(oy - g.y) < 95 && Math.abs(ox - g.cx) < g.halfW + 55)) continue;
        if (arr.some(o => Math.hypot(o.x - ox, o.y - oy) < 70)) continue;
        arr.push({ x: Math.round(ox), y: Math.round(oy), r: rMin + rand() * (rMax - rMin), nearMissed: false, seed: rand() });
      }
    };
    scatter(s.trees, d.trees, 13, 19);
    scatter(s.rocks, d.rocks, 12, 20);
    sections.push(s);
    y = s.y1;
  });
  const villageY = y;
  const finishY = villageY + 560; // banner arch, deep in the village plaza
  return {
    night, short, sections,
    startY: 150,
    villageY, finishY,
    totalLen: finishY,
    allGates: sections.flatMap(s => s.gates),
  };
}

export function sectionAt(course, y) {
  for (const s of course.sections) if (y < s.y1) return s;
  return course.sections[course.sections.length - 1];
}
