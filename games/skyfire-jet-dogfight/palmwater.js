// ================================================================
// PALM CITY WATER — Palm City's own ocean code, lifted from
// bparlette/Hawk games/palm-city/src/render.js (+ ground.js base),
// driving a tiling CanvasTexture for Skyfire Jet's 4th look.
//
// WHAT IS LITERAL PALM CITY CODE (verbatim or near-verbatim):
//   - mulberry32 seeded RNG            (palm-city src/world.js)
//   - lerp / clamp01 / smooth helpers  (render.js)
//   - KEYS day-grade table + grade()   (render.js)
//   - gradeFor()'s ocean section: the soft-light sky-reflection
//     gradient stops (c1/c2 mixes) and the glint colour (gc mix)
//   - buildWaterStrokes(): the two seeded 256px brush-stroke
//     sheets (deep seed 41, light seed 42) that ARE Palm City's sea
//   - drawOcean()'s core: banded pattern slides (BANDS table +
//     slideBanded), soft-light sky gradient, dashed swell crests,
//     seeded glint field with shallows quieting
//   - shoreCalm() smoothstep (ground.js) + the ground painter's
//     water base colour rgb(24,96,158), its dab palette and the
//     pale-shallows lighten toward rgb(92,164,178)
//
// WHAT IS TRANSLATION (the medium forces it, stated honestly):
//   - Palm City is a top-down 2D world with ONE straight shoreline
//     (water east of shoreX(y)). The jet world is open ocean, so
//     the texture is a 380-unit tile with a virtual straight shore
//     along its west edge (shoreX = 0); the band/glint/calm math
//     keys off distance from that edge exactly as the original
//     keys off shore distance. The tile repeats over the ocean.
//   - Swell-crest wobble frequencies are nudged to whole periods
//     per tile (0.021 -> 2pi/380, 0.05 -> 3*2pi/380) and SPAN is
//     380 (= tile) instead of 440, so the texture tiles seamlessly.
//   - drawSurf() (the breathing beach) is NOT lifted: it paints
//     sand strips on a beach this world doesn't have. Island
//     shallows + surf foam are done in the shader below instead,
//     tinted with Palm City's own shallows colour.
//   - The V-wake is the jetski ocean's ribbon math (ocean.js),
//     re-implemented in this shader so a skimmed jet still foams.
//   - Palm City's frame-wide grade multiply is replaced by the
//     scene's own lights/fog; the water's soft-light grade and
//     glint colour still come from gradeFor() itself.
// ================================================================
import * as THREE from 'three';

// ---- lifted helpers (palm-city world.js / render.js) ----
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// Grade keyframes over time of day t (0 = golden hour, 1 = blue dusk) — verbatim from render.js.
const KEYS = [
  { t: 0.00, mul: [255, 246, 224], roofMul: [255, 248, 228], warm: 0.62, glow: 0.48, shadow: 0.68, shadowCol: [108, 68, 56], vigCol: [62, 34, 24], vigAlpha: 0.18, eastGlow: [248, 162, 112] },
  { t: 0.35, mul: [255, 236, 200], roofMul: [255, 240, 208], warm: 0.64, glow: 0.46, shadow: 0.66, shadowCol: [104, 62, 58], vigCol: [58, 32, 26], vigAlpha: 0.22, eastGlow: [244, 152, 116] },
  { t: 0.55, mul: [242, 186, 152], roofMul: [248, 198, 166], warm: 0.50, glow: 0.34, shadow: 0.60, shadowCol: [88, 52, 74],  vigCol: [48, 26, 42], vigAlpha: 0.32, eastGlow: [220, 128, 138] },
  { t: 0.72, mul: [162, 118, 174], roofMul: [204, 160, 208], warm: 0.24, glow: 0.14, shadow: 0.52, shadowCol: [46, 38, 108], vigCol: [24, 18, 58], vigAlpha: 0.48, eastGlow: [158, 94, 200] },
  { t: 0.86, mul: [52, 68, 148],   roofMul: [128, 132, 206], warm: 0.05, glow: 0.04, shadow: 0.44, shadowCol: [22, 26, 78],  vigCol: [10, 14, 42], vigAlpha: 0.62, eastGlow: [150, 90, 200] },
  { t: 1.00, mul: [24, 38, 108],   roofMul: [108, 120, 198], warm: 0.02, glow: 0.00, shadow: 0.42, shadowCol: [20, 25, 74],  vigCol: [8, 12, 38],  vigAlpha: 0.70, eastGlow: [150, 90, 200] },
];

// grade() — verbatim from render.js (only the ocean consumes it here).
export function grade(t) {
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[i + 1], u = clamp01((t - a.t) / (b.t - a.t));
  const mix3 = (ka, kb) => ka.map((v, k) => Math.round(lerp(v, kb[k], u)));
  return {
    mul: mix3(a.mul, b.mul),
    roofMul: mix3(a.roofMul, b.roofMul),
    shadowCol: mix3(a.shadowCol, b.shadowCol),
    vigCol: mix3(a.vigCol, b.vigCol),
    eastGlow: mix3(a.eastGlow, b.eastGlow),
    vigAlpha: lerp(a.vigAlpha, b.vigAlpha, u),
    glow: lerp(a.glow, b.glow, u),
    warm: lerp(a.warm, b.warm, u),
    shadow: lerp(a.shadow, b.shadow, u),
    windows: smooth(0.26, 0.82, t),
    lamps: smooth(0.48, 0.92, t),
    neon: 0.02 + 0.98 * smooth(0.32, 0.85, t),
    heads: smooth(0.45, 0.85, t),
  };
}

// shoreCalm — ground.js: smoothstep of offshore distance / 170 (pier term dropped:
// the tile has no pier; distance is from the virtual shore at x = 0).
function shoreCalmAt(x) {
  const t = clamp01(x / 170);
  return t * t * (3 - 2 * t);
}

function layer(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// ================================================================
// The texture painter: Palm City's ocean, rendered into one
// 1024x1024 canvas standing for a 380x380 world-unit tile.
// ================================================================
const TILE = 380;          // world units per tile (Palm City's skyGrad spans 380)
const TEX = 1024;          // canvas px
const S = TEX / TILE;      // px per world unit

class PalmOceanPainter {
  constructor() {
    this.cv = layer(TEX, TEX);
    this.g = this.cv.getContext('2d');
    this.waterStrokes = this.buildWaterStrokes();
    this.glints = this.buildGlints();
    this.base = this.buildBase();
    this.G = null; this.Gtq = -1;
  }

  // buildWaterStrokes — verbatim from render.js (patterns made on this painter's ctx).
  buildWaterStrokes() {
    const make = (seed, n, cols, wMin, wMax, lMin, lMax, aMin, aMax) => {
      const c = layer(256, 256), g = c.getContext('2d'), r = mulberry32(seed);
      g.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const x = r() * 256, y = r() * 256, a = Math.PI / 2 + (r() - 0.5) * 1.1, L = lMin + r() * (lMax - lMin), bend = (r() - 0.5) * 0.5;
        g.strokeStyle = cols[(r() * cols.length) | 0];
        g.globalAlpha = aMin + r() * (aMax - aMin);
        g.lineWidth = wMin + r() * (wMax - wMin);
        const cx = Math.cos(a) * L / 2, sy = Math.sin(a) * L / 2;
        for (const ox of [-256, 0, 256]) for (const oy of [-256, 0, 256]) {
          g.beginPath(); g.moveTo(x + ox - cx, y + oy - sy);
          g.quadraticCurveTo(x + ox - sy * bend, y + oy + cx * bend, x + ox + cx, y + oy + sy); g.stroke();
        }
      }
      return this.g.createPattern(c, 'repeat');
    };
    return {
      deep: make(41, 70, ['#2482ba', '#38a6cc', '#165a96', '#56bed6', '#124686', '#2a6cb4'], 5, 9, 16, 34, 0.45, 0.8),
      light: make(42, 38, ['#bfefff', '#7ad0dc', '#9fe2ea', '#f0c890'], 1.6, 3.4, 10, 24, 0.5, 0.9),
    };
  }

  // buildGlints — render.js, with the world rect replaced by the tile and
  // shoreX(y) = 0 (virtual shore on the west edge). Same seed, same ranges.
  buildGlints() {
    const r = mulberry32(99), g = [];
    for (let i = 0; i < 300; i++) {
      const y = r() * TILE;
      const x = 8 + r() * (TILE - 8);
      g.push({ x, y, ph: r() * 6.28, f: 0.8 + r() * 1.6, w: 5 + r() * 12 });
    }
    return g;
  }

  // The painted base — ground.js pass 1 + the water branch of pass 2:
  // base rgb(24,96,158) with fbm-style variation, pale-shallows lighten
  // toward rgb(92,164,178) by (1 - shoreCalm) * 0.38, then seeded impasto
  // dabs in the water palette, calmed near the shore exactly as ground.js
  // calms them (shorter/thinner/fainter, most skipped in the shallows).
  buildBase() {
    const c = layer(TEX, TEX), g = c.getContext('2d');
    const img = g.createImageData(TEX, TEX), d = img.data;
    // cheap value-noise stand-in for ground.js fbm/vnoise (same recipe shape:
    // low-freq swell + fine grain + a warm drift term)
    const nz = (x, y, s) => {
      const v = Math.sin(x * 0.011 * s + Math.sin(y * 0.013 * s) * 2.1) * 0.5
              + Math.sin(y * 0.017 * s + Math.sin(x * 0.009 * s) * 1.7) * 0.35
              + Math.sin((x + y) * 0.043 * s) * 0.15;
      return v;
    };
    for (let j = 0; j < TEX; j++) {
      const wy = j / S;
      for (let i = 0; i < TEX; i++) {
        const wx = i / S;
        const n1 = nz(wx, wy, 1) * 0.9, n2 = nz(wx * 6, wy * 6, 1) * 0.35, warm = nz(wx * 0.33, wy * 0.33, 1);
        let r = 24 + 18 * (n1 * 2.2 + n2) + warm * 34;
        let gg = 96 + 22 * (n1 * 2.2 + n2) + warm * 10;
        let b = 158 + 24 * (n1 * 2.2 + n2) - warm * 16;
        const sh = (1 - shoreCalmAt(wx)) * 0.38;
        r += (92 - r) * sh; gg += (164 - gg) * sh; b += (178 - b) * sh;
        const o = (j * TEX + i) * 4;
        d[o] = r; d[o + 1] = gg; d[o + 2] = b; d[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    // impasto dabs (ground.js water branch; curl angle replaced by its swell
    // base direction PI/2 + sin wobble, as in ground.js's own water case)
    const DABS = ['#2482ba', '#38a6cc', '#165a96', '#56bed6', '#124686', '#7ad0dc', '#2a6cb4', '#f0ba78'];
    g.lineCap = 'round';
    const CELL = 32;
    for (let pass = 0; pass < 2; pass++) {
      const PER = pass === 0 ? 43 : 86, seedXor = pass ? 0x9e3779b9 : 0x5bd1e995;
      for (let ky = -1; ky <= TILE / CELL + 1; ky++) for (let kx = -1; kx <= TILE / CELL + 1; kx++) {
        const cr = mulberry32((kx * 73856093) ^ (ky * 19349663) ^ seedXor);
        for (let n = 0; n < PER; n++) {
          const wx = (kx + cr()) * CELL, wy = (ky + cr()) * CELL;
          const r1 = cr(), r2 = cr(), r3 = cr(), r4 = cr(), r5 = cr(), r6 = cr();
          let len = (pass === 0 ? 24 : 15) + r2 * 20;
          let wid = (pass === 0 ? 9.0 : 5.5) + r3 * 5.2;
          let alpha = (pass === 0 ? 0.42 : 0.48) + r4 * 0.30;
          const calm = shoreCalmAt(wx);
          const dabFade = 0.16 + 0.84 * calm;
          len *= 0.45 + 0.55 * calm; wid *= 0.65 + 0.35 * calm; alpha *= dabFade;
          if (r5 > 0.22 + 0.78 * calm) continue;
          // ground.js angles its water dabs with a curl field over the swell
          // direction; this is that curl term approximated with two sine octaves
          const swirl = Math.sin(wx * 0.019 + wy * 0.012) * 0.85 + Math.sin(wx * 0.007 - wy * 0.023) * 0.65;
          const ang = Math.PI / 2 + Math.sin(wy * 0.025 + wx * 0.01) * 0.42 + swirl + (r1 - 0.5) * 0.30;
          const col = DABS[(r5 * DABS.length) | 0];
          const px = wx * S, py = wy * S;
          const cxs = Math.cos(ang) * len / 2 * S, sys = Math.sin(ang) * len / 2 * S;
          const bend = (r6 - 0.5) * 0.36;
          g.strokeStyle = col; g.globalAlpha = alpha; g.lineWidth = wid * S * 0.55;
          g.beginPath(); g.moveTo(px - cxs, py - sys);
          g.quadraticCurveTo(px - sys * bend, py + cxs * bend, px + cxs, py + sys); g.stroke();
        }
      }
    }
    g.globalAlpha = 1;
    return c;
  }

  // gradeFor()'s ocean section — verbatim math from render.js: the
  // soft-light sky gradient stops and the glint colour for phase t.
  gradeOcean(t) {
    const tq = Math.round(t * 2000) / 2000;
    if (this.G && this.Gtq === tq) return this.G;
    const g = this.g;
    const u1 = clamp01(tq / 0.6), u2 = clamp01((tq - 0.6) / 0.4);
    const mix3 = (a, b, u) => a.map((v, k) => Math.round(lerp(v, b[k], u)));
    const c1 = tq < 0.6 ? mix3([255, 190, 115], [244, 138, 148], u1) : mix3([244, 138, 148], [140, 110, 210], u2);
    const c2 = tq < 0.6 ? mix3([130, 216, 234], [255, 172, 140], u1) : mix3([255, 172, 140], [90, 130, 220], u2);
    const sky = g.createLinearGradient(0, 0, TILE, 0);
    sky.addColorStop(0, `rgba(30,70,120,0.25)`);
    sky.addColorStop(0.35, `rgba(${c1[0]},${c1[1]},${c1[2]},0.30)`);
    sky.addColorStop(1, `rgba(${c2[0]},${c2[1]},${c2[2]},0.42)`);
    const ug1 = clamp01(tq / 0.55), ug2 = clamp01((tq - 0.55) / 0.45);
    const gc = tq < 0.55 ? mix3([255, 226, 152], [255, 182, 185], ug1) : mix3([255, 182, 185], [190, 220, 255], ug2);
    this.G = { skyGrad: sky, glintStyle: `rgb(${gc[0]},${gc[1]},${gc[2]})` };
    this.Gtq = tq;
    return this.G;
  }

  // drawOcean — render.js, adapted only as documented in the header:
  // view rect = the tile, shoreX(y) = 0, crest wobbles tile-periodic.
  drawOcean(time, phase) {
    const g = this.g, G = this.gradeOcean(phase);
    const vx0 = 0, vy0 = 0, vx1 = TILE, vy1 = TILE;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.drawImage(this.base, 0, 0);
    g.setTransform(S, 0, 0, S, 0, 0);
    const wx0 = 0;
    // MOTH-SLICE banded slides, verbatim (bands anchored to the shore x at mid-view; here 0)
    const BANDS = [[-40, 0.30], [45, 0.38], [105, 0.62], [190, 0.85], [320, 1.0], [1e6, 1.0]];
    const slideBanded = (pat, ox, oy, sc, alpha) => {
      let prev = -1e6;
      for (const [edge, f] of BANDS) {
        const bx0 = Math.max(wx0, prev), bx1 = Math.min(vx1, edge);
        if (bx1 > bx0) {
          g.save();
          g.translate(ox, oy); g.scale(sc, sc);
          g.globalAlpha = alpha * f; g.fillStyle = pat;
          g.fillRect((bx0 - ox) / sc, (vy0 - oy) / sc, (bx1 - bx0) / sc, (vy1 - vy0) / sc);
          g.restore();
        }
        prev = edge;
      }
    };
    slideBanded(this.waterStrokes.deep, -time * 5.5, time * 3.2 + Math.sin(time * 0.31) * 6, 1.25, 0.36 + Math.sin(time * 0.4) * 0.05);
    slideBanded(this.waterStrokes.light, -time * 10, -time * 2.6 + Math.sin(time * 0.47 + 1) * 5, 1, 0.42 + Math.sin(time * 0.53 + 2) * 0.08);
    // sky reflection (soft-light), verbatim
    g.globalCompositeOperation = 'soft-light';
    g.fillStyle = G.skyGrad;
    g.fillRect(wx0, vy0, vx1 - wx0, vy1 - vy0);
    g.globalCompositeOperation = 'source-over';
    // swell crests, verbatim but for the two tile-periodic wobble frequencies
    g.lineCap = 'round';
    const SPAN = TILE, GAP = 76, DASH = [0, 0], NO_DASH = [];
    for (let k = 0; k < SPAN / GAP; k++) {
      const d = ((k * GAP - time * 11) % SPAN + SPAN) % SPAN;
      const a = Math.pow(Math.sin(Math.PI * Math.min(1, (d + 30) / (SPAN + 30))), 0.8) * 0.42;
      g.strokeStyle = '#d6f4fa'; g.globalAlpha = a;
      g.lineWidth = d < 70 ? 4.2 - d * 0.02 : 2.6;
      DASH[0] = 36 + k * 7; DASH[1] = 14 + k * 5; g.setLineDash(DASH); g.lineDashOffset = k * 31 + time * 3;
      g.beginPath();
      for (let y = vy0 - 30; y <= vy1 + 30; y += 22) {
        const x = d + Math.sin(y * (2 * Math.PI / TILE) + k * 1.7) * 10 + Math.sin(y * (3 * 2 * Math.PI / TILE) + time * 0.5 + k) * 4;
        if (y === vy0 - 30) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }
    g.setLineDash(NO_DASH); g.globalAlpha = 1;
    // glints, verbatim (shoreX = 0); wrap-drawn at tile edges so the field tiles
    g.fillStyle = G.glintStyle;
    for (const p of this.glints) {
      const s = Math.sin(time * p.f + p.ph);
      if (s < 0.4) continue;
      const gd = p.x;
      const gf = 0.25 + 0.75 * Math.min(1, Math.max(0, gd / 150));
      const a = Math.pow((s - 0.4) / 0.6, 2) * 0.85 * gf;
      g.globalAlpha = a;
      const ex = p.x + Math.sin(time * 0.5 + p.ph) * 3;
      const xs = [0]; if (ex < 22) xs.push(TILE); if (ex > TILE - 22) xs.push(-TILE);
      const ys = [0]; if (p.y < 22) ys.push(TILE); if (p.y > TILE - 22) ys.push(-TILE);
      for (const ox of xs) for (const oy of ys) {
        g.beginPath();
        g.ellipse(ex + ox, p.y + oy, p.w / 2, 1.3, 0, 0, 7);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
}

// ================================================================
// The 3D surface: a flat ocean plane textured by the painter.
// Island shallows/surf and the wake are shader glue (see header).
// ================================================================
const WAKE_MAX = 44;
const ISLAND_MAX = 10;

const PALM_VERT = /* glsl */ `
varying vec3 vWorldPos;
#include <fog_pars_vertex>
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

const PALM_FRAG = /* glsl */ `
uniform sampler2D uMap;
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uHorizon;
uniform vec4 uWake[${WAKE_MAX}];
uniform vec4 uIslands[${ISLAND_MAX}];
varying vec3 vWorldPos;
#include <fog_pars_fragment>

float phash(vec2 p) { p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 34.5); return fract(p.x * p.y); }
float pnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(phash(i), phash(i + vec2(1, 0)), f.x), mix(phash(i + vec2(0, 1)), phash(i + vec2(1, 1)), f.x), f.y);
}

void main() {
  vec3 V = normalize(cameraPosition - vWorldPos);
  float dist = length(cameraPosition - vWorldPos);
  vec3 col = texture2D(uMap, vWorldPos.xz / ${TILE}.0).rgb;

  // island shallows + surf (glue; tint = Palm City's shallows colour 92,164,178)
  float shallow = 0.0, surf = 0.0;
  for (int i = 0; i < ${ISLAND_MAX}; i++) {
    vec4 isl = uIslands[i];
    if (isl.w < 0.5) continue;
    float d = length(vWorldPos.xz - isl.xy) - isl.z;
    shallow = max(shallow, 1.0 - smoothstep(0.0, 34.0, d));
    if (d < 9.0 && d > -4.0) {
      float w = sin(d * 1.45 - uTime * 2.6 + pnoise(vWorldPos.xz * 0.16) * 4.0);
      surf = max(surf, smoothstep(7.5, 0.2, d) * smoothstep(0.2, 0.85, w * 0.5 + 0.5));
    }
  }
  col = mix(col, vec3(0.36, 0.64, 0.70), shallow * 0.42);

  // jet V-wake (jetski ocean.js ribbon math, re-implemented as glue)
  float wakeFoam = 0.0;
  if (dist < 170.0) {
    float fn = pnoise(vWorldPos.xz * 0.65 + vec2(uTime * 0.45, -uTime * 0.35)) * 0.6
             + pnoise(vWorldPos.xz * 0.23 - vec2(uTime * 0.2)) * 0.4;
    for (int i = 0; i < ${WAKE_MAX}; i++) {
      vec4 wk = uWake[i];
      if (wk.w <= 0.001) continue;
      float age = wk.z;
      float rad = mix(1.05, 5.8, age) * wk.w;
      float d = length(vWorldPos.xz - wk.xy);
      if (d < rad * 1.45) {
        float life = (1.0 - age) * (1.0 - age);
        float edgeDist = abs(d - rad * 0.68) / max(rad * 0.42, 0.25);
        float ribbon = exp(-edgeDist * edgeDist * 1.7) * life;
        float core = smoothstep(rad * 0.95, 0.0, d) * life;
        wakeFoam = max(wakeFoam, (ribbon * 0.92 + core * 0.72) * smoothstep(0.24, 0.76, fn + core * 0.32));
      }
    }
  }
  col = mix(col, vec3(0.97, 0.99, 1.0), clamp(max(wakeFoam, surf * 0.9), 0.0, 1.0) * 0.9);

  // grazing-angle sky sheen + a soft sun streak, so the painted sea
  // still answers the sky the way Palm City's soft-light grade does
  float fres = pow(1.0 - max(V.y, 0.0), 3.0);
  col = mix(col, uHorizon, fres * 0.38);
  vec3 R = reflect(-V, vec3(0.0, 1.0, 0.0));
  col += uSunColor * pow(max(dot(R, normalize(uSunDir)), 0.0), 60.0) * 0.35;

  gl_FragColor = vec4(col, 1.0);
  #include <fog_fragment>
}
`;

export function createPalmOcean(scene, islands = []) {
  const painter = new PalmOceanPainter();
  painter.drawOcean(0, 0.12);
  const tex = new THREE.CanvasTexture(painter.cv);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace; // Palm City paints for the screen; keep its exact colours
  tex.anisotropy = 4;

  const wakeData = Array.from({ length: WAKE_MAX }, () => new THREE.Vector4(0, 0, 1, 0));
  const islandData = Array.from({ length: ISLAND_MAX }, (_, i) => {
    const isl = islands[i];
    return isl ? new THREE.Vector4(isl.x, isl.z, isl.beachR, 1) : new THREE.Vector4(0, 0, 1, 0);
  });

  const mat = new THREE.ShaderMaterial({
    vertexShader: PALM_VERT,
    fragmentShader: PALM_FRAG,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]),
  });
  // merge() clones — assign the live values after construction
  mat.uniforms.uMap = { value: tex };
  mat.uniforms.uTime = { value: 0 };
  mat.uniforms.uSunDir = { value: new THREE.Vector3(0.3, 0.2, -0.94) };
  mat.uniforms.uSunColor = { value: new THREE.Color(0xffb257) };
  mat.uniforms.uHorizon = { value: new THREE.Color(0xffc06b) };
  mat.uniforms.uWake = { value: wakeData };
  mat.uniforms.uIslands = { value: islandData };

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1900, 1900), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.02;
  mesh.frustumCulled = false;
  mesh.visible = false;
  scene.add(mesh);

  let wakeCursor = 0, wakeTimer = 0, paintTimer = 1, lastPhase = -1;

  return {
    mesh, mat, painter,
    phase: 0.12,
    setPhase(p) { this.phase = p; },
    applyPreset(p) {
      mat.uniforms.uSunDir.value.copy(p.sunDir);
      mat.uniforms.uSunColor.value.copy(p.sunColor);
      mat.uniforms.uHorizon.value.copy(p.skyHorizon);
    },
    addWakePoint(x, z, strength = 1.0) {
      wakeData[wakeCursor].set(x, z, 0.0, strength);
      wakeCursor = (wakeCursor + 1) % WAKE_MAX;
    },
    update(t, dt, followX, followZ) {
      mat.uniforms.uTime.value = t;
      mesh.position.x = Math.round(followX / 2) * 2;
      mesh.position.z = Math.round(followZ / 2) * 2;
      for (let i = 0; i < WAKE_MAX; i++) {
        if (wakeData[i].w > 0.001) {
          wakeData[i].z += dt * 0.16;
          if (wakeData[i].z >= 1.0) { wakeData[i].z = 1.0; wakeData[i].w = 0.0; }
        }
      }
      // repaint the painted sea ~8x/s (its own slides/glints animate);
      // Palm City repaints every frame — 8 Hz is the texture-budget translation
      paintTimer += dt;
      if (paintTimer > 0.12 || Math.abs(this.phase - lastPhase) > 0.01) {
        paintTimer = 0; lastPhase = this.phase;
        painter.drawOcean(t, this.phase);
        tex.needsUpdate = true;
      }
    },
  };
}
