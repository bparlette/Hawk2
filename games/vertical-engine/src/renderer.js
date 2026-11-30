// True 3D WebGL Renderer (Three.js r160) — SOLARIS CATHEDRAL
// Renders the 10-tier vertical mahogany & stained-glass pinball monolith in real-time 3D perspective:
// - Tilted player's-eye PerspectiveCamera with dynamic tier tracking & responsive mobile framing
// - Procedural stained-glass PMREM environment reflections + PCFSoftShadowMap following sun light
// - Bespoke baked Tier 01..10 mahogany/stained-glass deck slabs with per-tier visibility culling
// - Extruded 3D bronze/brass walls, carved walnut apron, arched Tier 10 Rose Window cathedral apse
// - Elevated transparent 3D open U-channel ramps & illuminated glass tubes on chrome stanchions
// - Parallel dual-rail chrome/gold wireforms with cross-ties & recessed glowing subterranean tunnels
// - Physical sliding drop-target banks, spinning spinners, Newton's cradle captive balls, 3D bash toys
// - 40 ivory-brass flippers, sculpted bumpers, faceted crystal barriers, retractable saver posts & balls
// - 3D volumetric sunbeams, sparks, shards, shockwave rings & crisp projected #fx-canvas score popups

import * as THREE from '../vendor/three.module.min.js';
import { WORLD_W, TIER_H, TOTAL_H, TIER_THEMES, PLAYFIELD_CX, tierTopY, yToTier } from './levels.js';
import { buildDetail } from './detail.js';
import { G } from './genre-host.js';
const ENGINE_BASE = new URL('../', import.meta.url).href;

// Homage pass helpers
const RAINBOW = ['#f87171', '#fb923c', '#fde047', '#4ade80', '#38bdf8', '#818cf8', '#e879f9'];
function splineAtFrac(spline, f) {
  const pts = spline.points;
  const target = clamp(f, 0, 1) * spline.length;
  for (let i = 1; i < pts.length; i++) {
    if (pts[i].s >= target) {
      const a = pts[i - 1], b = pts[i];
      const k = (target - a.s) / Math.max(1e-6, b.s - a.s);
      const len = Math.max(1e-6, Math.hypot(b.x - a.x, b.y - a.y));
      return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), dx: (b.x - a.x) / len, dy: (b.y - a.y) / len };
    }
  }
  const l = pts[pts.length - 1];
  return { x: l.x, y: l.y, dx: 0, dy: -1 };
}
function makeCheckerBorderTexture() {
  // Gold/amber checkerboard stained-glass border with leaded cames; transparent centre.
  const W = 512, H = 784, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const sq = 28, band = 2;
  const cols = ['rgba(251,191,36,0.78)', 'rgba(180,83,9,0.72)'];
  for (let y = 0; y < H; y += sq) {
    for (let x = 0; x < W; x += sq) {
      const ix = x / sq, iy = y / sq;
      const nx = Math.floor(W / sq), ny = Math.floor(H / sq);
      const inBand = ix < band || iy < band || ix >= nx - band || iy >= ny - band;
      if (!inBand) continue;
      g.fillStyle = cols[(ix + iy) & 1];
      g.fillRect(x, y, sq, sq);
      g.strokeStyle = 'rgba(40,22,8,0.9)';
      g.lineWidth = 2.2;
      g.strokeRect(x + 1, y + 1, sq - 2, sq - 2);
      // glass highlight
      g.fillStyle = 'rgba(255,248,220,0.18)';
      g.fillRect(x + 4, y + 4, sq * 0.35, sq * 0.2);
    }
  }
  // inner brass came line
  g.strokeStyle = 'rgba(253,224,71,0.85)';
  g.lineWidth = 3;
  g.strokeRect(sq * band + 2, sq * band + 2, W - sq * band * 2 - 4 - (W % sq), H - sq * band * 2 - 4 - (H % sq));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const FOV_DEG = 42;
const TILT_RAD = THREE.MathUtils.degToRad(22);
const BALL_ELEV_SCALE = 44; // Y lift when ball.z === 1 (ramps & wireforms sit ~56u high)

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function to3X(x) {
  return x - WORLD_W * 0.5;
}

function createEnvTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 128);
  bg.addColorStop(0.0, '#fff7dc');
  bg.addColorStop(0.28, '#f59e0b');
  bg.addColorStop(0.5, '#4c1d0b');
  bg.addColorStop(0.75, '#1e0b05');
  bg.addColorStop(1.0, '#0a0402');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 128);

  // Stained glass cathedral window light panels for lively metallic reflections
  const panels = [
    { x: 18, y: 16, w: 38, h: 38, col: 'rgba(253, 224, 71, 0.70)' },
    { x: 74, y: 14, w: 30, h: 42, col: 'rgba(56, 189, 248, 0.58)' },
    { x: 122, y: 12, w: 46, h: 44, col: 'rgba(245, 158, 11, 0.78)' },
    { x: 186, y: 16, w: 34, h: 40, col: 'rgba(52, 211, 153, 0.60)' },
    { x: 228, y: 18, w: 22, h: 36, col: 'rgba(251, 113, 133, 0.64)' },
  ];
  for (const p of panels) {
    ctx.fillStyle = p.col;
    ctx.fillRect(p.x, p.y, p.w, p.h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStainedGlassRoseTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const cx = 256;
  const cy = 256;

  const rad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 248);
  rad.addColorStop(0.0, '#fffbeb');
  rad.addColorStop(0.22, '#fde047');
  rad.addColorStop(0.45, '#f59e0b');
  rad.addColorStop(0.68, '#0ea5e9');
  rad.addColorStop(0.86, '#be123c');
  rad.addColorStop(1.0, '#2a0e06');
  ctx.fillStyle = rad;
  ctx.beginPath();
  ctx.arc(cx, cy, 248, 0, Math.PI * 2);
  ctx.fill();

  const colors = ['#fbbf24', '#38bdf8', '#34d399', '#fb7185', '#f59e0b', '#a855f7'];
  for (let i = 0; i < 12; i++) {
    const a0 = (i / 12) * Math.PI * 2;
    const a1 = ((i + 0.85) / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a0) * 72, cy + Math.sin(a0) * 72);
    ctx.arc(cx, cy, 224, a0, a1);
    ctx.lineTo(cx + Math.cos(a1) * 72, cy + Math.sin(a1) * 72);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.55;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1f0c05';
    ctx.stroke();
  }

  for (const r of [64, 130, 200, 242]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#1c0a04';
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildFlipperGeometry(len, rBase, rTip, height) {
  // Local +X points from pivot (0,0) to tip (len,0); extruded into Y=[0..height].
  const shape = new THREE.Shape();
  shape.moveTo(0, -rBase);
  shape.absarc(0, 0, rBase, -Math.PI * 0.5, -Math.PI * 1.5, true);
  shape.lineTo(len, rTip);
  shape.absarc(len, 0, rTip, Math.PI * 0.5, -Math.PI * 0.5, true);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 2.2,
    bevelSize: 1.8,
    bevelSegments: 2,
    curveSegments: 16,
  });
  geom.rotateX(Math.PI * 0.5);
  geom.translate(0, height, 0);
  return geom;
}

function buildGearGeometry(r, teeth, thickness) {
  const shape = new THREE.Shape();
  const inner = r * 0.84;
  const outer = r;
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.25;
    const a2 = a0 + step * 0.45;
    const a3 = a0 + step * 0.72;
    const p0x = Math.cos(a0) * inner;
    const p0y = Math.sin(a0) * inner;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
    shape.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
    shape.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
  }
  shape.closePath();

  // Inner hub hole + spokes cutaway for authentic clockwork silhouette
  const hole = new THREE.Path();
  hole.absarc(0, 0, r * 0.22, 0, Math.PI * 2, false);
  shape.holes.push(hole);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 1.2,
    bevelSize: 1.0,
    bevelSegments: 1,
  });
  geom.rotateX(Math.PI * 0.5);
  geom.translate(0, thickness, 0);
  return geom;
}

function buildSplineSamples(pts2D, minStepPx = 18) {
  const out = [];
  if (!pts2D || pts2D.length === 0) return out;
  out.push(pts2D[0]);
  let last = pts2D[0];
  for (let i = 1; i < pts2D.length - 1; i++) {
    const p = pts2D[i];
    if (Math.hypot(p.x - last.x, p.y - last.y) >= minStepPx) {
      out.push(p);
      last = p;
    }
  }
  out.push(pts2D[pts2D.length - 1]);
  return out;
}

function sampleTangentsAndNormals(pts3D) {
  const n = pts3D.length;
  const rights = [];
  for (let i = 0; i < n; i++) {
    const prev = pts3D[Math.max(0, i - 1)];
    const next = pts3D[Math.min(n - 1, i + 1)];
    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.max(1e-4, Math.hypot(dx, dz));
    // Strictly horizontal right vector so rails never suffer Frenet inversion
    rights.push(new THREE.Vector3(-dz / len, 0, dx / len));
  }
  return rights;
}

// ---- OPUS DETAIL: ornate rail helpers (build-time only) ----
const _UP = new THREE.Vector3(0, 1, 0);
function braidedRailMeshes(railPts, mat, { strands = 2, radius = 2.2, thick = 1.15, pitch = 26, core = 1.1 } = {}) {
  const curve = new THREE.CatmullRomCurve3(railPts);
  const len = curve.getLength();
  const N = Math.max(24, Math.floor(len / 4.6));
  const out = [];
  if (core > 0) out.push(new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(16, Math.floor(N / 3)), core, 5, false), mat));
  const T = new THREE.Vector3(), R = new THREE.Vector3(), U = new THREE.Vector3();
  for (let k = 0; k < strands; k++) {
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const p = curve.getPointAt(u);
      curve.getTangentAt(u, T);
      R.crossVectors(T, _UP);
      if (R.lengthSq() < 1e-6) R.set(1, 0, 0);
      R.normalize();
      U.crossVectors(R, T).normalize();
      const ph = (u * len / pitch) * Math.PI * 2 + (k / strands) * Math.PI * 2;
      p.addScaledVector(R, Math.cos(ph) * radius).addScaledVector(U, Math.sin(ph) * radius);
      pts.push(p);
    }
    out.push(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N, thick, 3, false), mat));
  }
  // merge core + strands into ONE mesh (one draw call per rail)
  const merged = new THREE.Mesh(mergeIndexedGeometries(out.map((m) => m.geometry)), mat);
  merged.castShadow = core > 0;
  for (const m of out) m.geometry.dispose();
  return [merged];
}
function mergeIndexedGeometries(geoms) {
  let nv = 0, ni = 0;
  for (const g of geoms) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0;
  for (const g of geoms) {
    const c = g.attributes.position.count;
    pos.set(g.attributes.position.array, vo * 3);
    nor.set(g.attributes.normal.array, vo * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, vo * 2);
    if (g.index) { const a = g.index.array; for (let i = 0; i < a.length; i++) idx[io++] = a[i] + vo; }
    else for (let i = 0; i < c; i++) idx[io++] = vo + i;
    vo += c;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere();
  return out;
}
function turnedColumnGeometry() {
  // unit-height turned baluster / carved support: plinth, torus rings, swelling shaft, capital
  const P = [[0, 0], [5.2, 0], [5.2, 0.05], [3.0, 0.1], [2.9, 0.3], [2.1, 0.55], [2.6, 0.75], [3.8, 0.82], [2.6, 0.9], [4.6, 0.96], [4.6, 1], [0, 1]];
  return new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r * 0.62, y)), 6);
}
function starShapeGeometry(R = 1, r = 0.45) {
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
    const rr = i % 2 ? r : R;
    if (i === 0) sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  sh.closePath();
  return new THREE.ShapeGeometry(sh);
}
function questionBlockTexture() {
  const S = 128, c = document.createElement('canvas');
  c.width = S; c.height = S;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, S, S);
  grd.addColorStop(0, '#ffd84a'); grd.addColorStop(1, '#e09a00');
  g.fillStyle = grd; g.fillRect(0, 0, S, S);
  g.strokeStyle = '#7a3e00'; g.lineWidth = 8; g.strokeRect(4, 4, S - 8, S - 8);
  g.fillStyle = '#7a3e00';
  for (const [x, y] of [[16, 16], [S - 16, 16], [16, S - 16], [S - 16, S - 16]]) { g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill(); }
  g.font = 'bold 92px Arial Black, Arial, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#7a3e00'; g.fillText('?', S / 2 + 5, S / 2 + 9);
  g.fillStyle = '#fff8e1'; g.fillText('?', S / 2, S / 2 + 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildOpenRampBedGeometry(pts3D, rights, halfWidth) {
  const n = pts3D.length;
  const pos = [];
  const idx = [];
  // Four vertices per station: outerLeftTop, innerLeftBed, innerRightBed, outerRightTop
  const wallH = 19;
  for (let i = 0; i < n; i++) {
    const p = pts3D[i];
    const r = rights[i];
    const hw = halfWidth;
    pos.push(
      p.x - r.x * hw, p.y + wallH, p.z - r.z * hw, // 0: left top
      p.x - r.x * hw, p.y,         p.z - r.z * hw, // 1: left bottom
      p.x + r.x * hw, p.y,         p.z + r.z * hw, // 2: right bottom
      p.x + r.x * hw, p.y + wallH, p.z + r.z * hw  // 3: right top
    );
  }
  for (let i = 0; i < n - 1; i++) {
    const a = i * 4;
    const b = (i + 1) * 4;
    // Left wall (0-1)
    idx.push(a + 0, a + 1, b + 0, a + 1, b + 1, b + 0);
    // Floor bed (1-2)
    idx.push(a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
    // Right wall (2-3)
    idx.push(a + 2, a + 3, b + 2, a + 3, b + 3, b + 2);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geom.setIndex(idx);
  geom.computeVertexNormals();
  return geom;
}

export class Renderer {
  constructor(canvas, machine, physics) {
    this.canvas = canvas;
    this.fxCanvas = document.getElementById('fx-canvas');
    this.fxCtx = this.fxCanvas ? this.fxCanvas.getContext('2d') : null;
    this.m = machine;
    this.phys = physics;

    this.camY = TOTAL_H - 920;
    this.shake = 0;
    this.viewWorldH = 920;
    this.cssW = 600;
    this.cssH = 920;
    this.dpr = 1;
    this.lookZ = TOTAL_H - 460;

    this.edgeEl = document.getElementById('edge-glow');
    this.edgeGlow = 0;
    this.edgeColor = '#fde047';
    this.beamBoost = 0;
    this.fovKick = 0;
    this.sweepT = 0;
    this.sweepDur = 1.35;
    this.sweepMesh = null;

    // Effect state (preserved API)
    this.particles = [];
    this._pFree = [];
    this._rainbowIdx = 0;
    this.rings = [];
    this.popups = [];
    this.dustMotes = [];
    for (let i = 0; i < 260; i++) {
      this.dustMotes.push({
        x: 34 + Math.random() * 510,
        y: Math.random() * TOTAL_H,
        yAlt: 22 + Math.random() * 68,
        vy: -(10 + Math.random() * 18),
        wobble: Math.random() * Math.PI * 2,
      });
    }

    // Initialize WebGL Three.js scene
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.37;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x090402, 1);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x1a0b04, 0.00019);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = createEnvTexture();
    this.scene.environment = pmrem.fromEquirectangular(envTex).texture;
    envTex.dispose();
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(FOV_DEG, 600 / 920, 40, 6200);

    // Lighting rig
    this.hemiLight = new THREE.HemisphereLight(0xfff3da, 0x40200e, 1.05);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffdf9e, 2.3);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -360;
    this.sunLight.shadow.camera.right = 360;
    this.sunLight.shadow.camera.top = 780;
    this.sunLight.shadow.camera.bottom = -780;
    this.sunLight.shadow.camera.near = 120;
    this.sunLight.shadow.camera.far = 1750;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 1.2;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(0xfef08a, 0.9);
    this.scene.add(this.rimLight);

    this.tierGlowLight = new THREE.PointLight(0xf59e0b, 1.9, 980, 0.75);
    this.scene.add(this.tierGlowLight);

    this.ballLights = [];
    for (let i = 0; i < 3; i++) {
      const pl = new THREE.PointLight(0xffeedd, 2.0, 230, 0.85);
      pl.visible = false;
      this.scene.add(pl);
      this.ballLights.push(pl);
    }

    // Shared materials
    this.mats = {
      brass: new THREE.MeshStandardMaterial({
        color: 0xd9a84e,
        metalness: 0.88,
        roughness: 0.24,
        envMapIntensity: 1.4,
      }),
      darkBronze: new THREE.MeshStandardMaterial({
        color: 0x6b4423,
        metalness: 0.76,
        roughness: 0.36,
        envMapIntensity: 1.1,
      }),
      chrome: new THREE.MeshStandardMaterial({
        color: 0xf4f4f6,
        metalness: 0.96,
        roughness: 0.12,
        envMapIntensity: 1.65,
      }),
      walnut: new THREE.MeshStandardMaterial({
        color: 0x3b1a0c,
        metalness: 0.08,
        roughness: 0.56,
      }),
      mahoganyRail: new THREE.MeshStandardMaterial({
        color: 0x4b2110,
        metalness: 0.14,
        roughness: 0.44,
      }),
      ivoryRubber: new THREE.MeshStandardMaterial({
        color: 0xfff8e7,
        metalness: 0.05,
        roughness: 0.42,
      }),
      darkRubber: new THREE.MeshStandardMaterial({
        color: 0x261209,
        metalness: 0.05,
        roughness: 0.65,
      }),
      ballChrome: new THREE.MeshStandardMaterial({
        color: 0xfafafa,
        metalness: 1.0,
        roughness: 0.06,
        envMapIntensity: 1.85,
      }),
    };

    // Per-tier scene groups for culling + dynamic updaters
    this.tierGroups = new Array(11).fill(null);
    for (let t = 1; t <= 10; t++) {
      const g = new THREE.Group();
      this.scene.add(g);
      this.tierGroups[t] = g;
    }

    this.starShimmer = false;
    this.detailStats = { drawCalls: 0, instances: 0 };
    this.cineBlend = 0; this.cinePush = 0; this.cineDirX = 0; this.cineDirZ = -1;
    this.cineRideBall = null; this.cineEnabled = true; this.cinePushT = 0; this.summitGlow = 0;
    this.ringRuns = {};
    this.loopRigs = [];
    this.dyn = {
      flippers: [],
      bumpers: [],
      slingshots: [],
      barriers: [],
      dropTargets: [],
      spinners: [],
      captiveBalls: [],
      bashToys: [],
      targets: [],
      gears: [],
      magWells: [],
      rollovers: [],
      kickbacks: [],
      saverPosts: [],
      diverters: [],
      saucers: [],
      tunnels: [],
      ramps: [],
      inserts: [],
      oneWayGates: [],
      sunbeams: [],
    };

    this.labelTexCache = new Map();
    this._buildCabinetAndDecks();
    this._buildTierMechanisms();
    this._buildVfxPools();

    this.resize();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(400, Math.round(rect.height));
    this.cssW = w;
    this.cssH = h;
    this.dpr = dpr;
    this.viewWorldH = h / (w / WORLD_W);

    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    if (this.fxCanvas) {
      this.fxCanvas.width = w * dpr;
      this.fxCanvas.height = h * dpr;
    }
  }

  addShake(amount) {
    this.shake = Math.min(18, Math.max(this.shake, amount));
  }

  spawnRing(x, y, maxR, color, lineW = 3) {
    this.rings.push({ x, y, r: 8, maxR, color, lineW, life: 1.0 });
  }

  spawnSparks(x, y, color, count = 14, speed = 260) {
    if (this.particles.length > 230) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.85) * speed;
      this.particles.push({
        kind: 'spark',
        x, y,
        zElev: 18 + Math.random() * 24,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        vz: 80 + Math.random() * 140,
        size: 2.0 + Math.random() * 2.6,
        color,
        life: 1.0,
        decay: 1.7 + Math.random() * 1.3,
      });
    }
  }

  spawnShards(x, y, color, count = 26) {
    if (this.particles.length > 230) return;
    for (let i = 0; i < count; i++) {
      const a = (Math.random() - 0.5) * Math.PI * 1.8 - Math.PI * 0.5;
      const sp = 140 + Math.random() * 340;
      this.particles.push({
        kind: 'shard',
        x: x + (Math.random() - 0.5) * 90,
        y: y + (Math.random() - 0.5) * 14,
        zElev: 28 + Math.random() * 36,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        vz: 120 + Math.random() * 220,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        size: 5 + Math.random() * 7,
        color,
        life: 1.0,
        decay: 0.9 + Math.random() * 0.6,
      });
    }
  }

  spawnConfetti(x, y, colors, count = 26) {
    if (this.particles.length > 230) return;
    for (let i = 0; i < count; i++) {
      const a = (Math.random() - 0.5) * Math.PI * 1.9 - Math.PI * 0.5;
      const sp = 150 + Math.random() * 360;
      this.particles.push({
        kind: 'shard',
        x: x + (Math.random() - 0.5) * 110,
        y: y + (Math.random() - 0.5) * 16,
        zElev: 30 + Math.random() * 40,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        vz: 130 + Math.random() * 240,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 16,
        size: 4.5 + Math.random() * 6.5,
        color: colors[i % colors.length],
        life: 1.0,
        decay: 0.85 + Math.random() * 0.55,
      });
    }
  }

  spawnRisingStream(x, y, color, count = 16) {
    if (this.particles.length > 230) return;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        kind: 'rise',
        x: x + (Math.random() - 0.5) * 56,
        y: y + (Math.random() - 0.5) * 30,
        zElev: 14 + Math.random() * 26,
        vx: (Math.random() - 0.5) * 36,
        vy: -(130 + Math.random() * 190),
        vz: 26 + Math.random() * 30,
        size: 2.2 + Math.random() * 2.4,
        color,
        life: 1.0,
        decay: 0.75 + Math.random() * 0.5,
      });
    }
  }

  flashGate(tier) {
    for (const item of this.dyn.barriers) {
      if (item.bar.tier === tier) item.flashT = 1.0;
    }
  }

  pulseEdge(color) {
    this.edgeColor = color || '#fde047';
    this.edgeGlow = 1.0;
  }

  beamSurge(strength = 1.0) {
    this.beamBoost = Math.min(1.25, this.beamBoost + strength);
  }

  fovPunch(amount = 4) {
    this.fovKick = Math.min(9, this.fovKick + amount);
  }

  startSweep() {
    this.sweepT = this.sweepDur;
    this.beamSurge(0.5);
  }

  spawnPopup(x, y, text, color = '#fde047', big = false) {
    this.popups.push({ x, y, text, color, life: 1.0, big });
  }

  _getLabelTexture(label, accentHex) {
    const key = `${label}|${accentHex}`;
    if (this.labelTexCache.has(key)) return this.labelTexCache.get(key);

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 96);

    ctx.fillStyle = 'rgba(20, 9, 4, 0.72)';
    ctx.beginPath();
    ctx.roundRect(12, 16, 232, 64, 16);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = accentHex;
    ctx.stroke();

    ctx.font = label.length > 8 ? '700 26px "JetBrains Mono", monospace' : '800 32px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fffbeb';
    ctx.fillText(label, 128, 49);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.labelTexCache.set(key, tex);
    return tex;
  }

  _buildCabinetAndDecks() {
    const texLoader = new THREE.TextureLoader();

    // Long side cabinet walls spanning full monolith height
    const sideWallGeom = new THREE.BoxGeometry(26, 78, TOTAL_H + 340);
    const leftRail = new THREE.Mesh(sideWallGeom, this.mats.mahoganyRail);
    leftRail.position.set(-313, 34, TOTAL_H * 0.5 - 40);
    leftRail.receiveShadow = true;
    this.scene.add(leftRail);

    const rightRail = new THREE.Mesh(sideWallGeom, this.mats.mahoganyRail);
    rightRail.position.set(313, 34, TOTAL_H * 0.5 - 40);
    rightRail.receiveShadow = true;
    this.scene.add(rightRail);

    // Top brushed brass siderail trim bands
    const brassTrimGeom = new THREE.BoxGeometry(10, 6, TOTAL_H + 340);
    for (const sx of [-302, 302]) {
      const trim = new THREE.Mesh(brassTrimGeom, this.mats.brass);
      trim.position.set(sx, 74, TOTAL_H * 0.5 - 40);
      this.scene.add(trim);
    }

    // Continuous shooter lane floor & brass chute rail on right side
    const laneFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, TOTAL_H),
      new THREE.MeshStandardMaterial({ color: 0x261107, roughness: 0.35, metalness: 0.25 })
    );
    laneFloor.rotation.x = -Math.PI * 0.5;
    laneFloor.position.set(to3X(561), 0.3, TOTAL_H * 0.5);
    laneFloor.receiveShadow = true;
    this.scene.add(laneFloor);

    // Tier 1..10 mahogany & stained glass playfield deck plates
    const deckGeom = new THREE.PlaneGeometry(WORLD_W, TIER_H);
    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t);
      const num = String(t).padStart(2, '0');
      const tex = texLoader.load(`${ENGINE_BASE}assets/tier_${num}.webp`);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;

      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: tex,
        emissive: new THREE.Color(0x522e14),
        emissiveMap: tex,
        emissiveIntensity: 0.52,
        roughness: 0.42,
        metalness: 0.08,
      });
      this.deckMats = this.deckMats || [];
      this.deckMats[t] = mat;
      const deck = new THREE.Mesh(deckGeom, mat);
      deck.rotation.x = -Math.PI * 0.5;
      deck.position.set(0, 0, top + TIER_H * 0.5);
      deck.receiveShadow = true;
      this.tierGroups[t].add(deck);
      if (t === 3) {
        // Checkered glass tier: amber/gold checker border overlay above the deck art
        const chk = new THREE.Mesh(
          deckGeom,
          new THREE.MeshStandardMaterial({
            map: makeCheckerBorderTexture(), transparent: true, depthWrite: false,
            emissive: new THREE.Color(0x92400e), emissiveIntensity: 0.55, roughness: 0.18, metalness: 0.25,
          })
        );
        chk.rotation.x = -Math.PI * 0.5;
        chk.position.set(0, 0.45, top + TIER_H * 0.5);
        chk.receiveShadow = true;
        this.tierGroups[t].add(chk);
        this.checkerDeck = chk;
      }

      // Gothic side pilaster columns & glowing bronze tier-threshold strip
      const theme = TIER_THEMES[t - 1];
      const accentCol = new THREE.Color(theme ? theme.palette.primary : '#fbbf24');
      const pilasterGeom = new THREE.BoxGeometry(16, 86, 30);
      for (const sx of [-294, 294]) {
        const pil = new THREE.Mesh(pilasterGeom, this.mats.darkBronze);
        pil.position.set(sx, 43, top + 60);
        pil.castShadow = true;
        this.tierGroups[t].add(pil);

        const lantern = new THREE.Mesh(
          new THREE.OctahedronGeometry(8, 0),
          new THREE.MeshStandardMaterial({
            color: accentCol,
            emissive: accentCol,
            emissiveIntensity: 1.5,
            roughness: 0.2,
          })
        );
        lantern.position.set(sx * 0.96, 88, top + 60);
        this.tierGroups[t].add(lantern);
      }

      // Soft brass threshold inlay between tiers
      if (t < 10) {
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(518, 2, 4),
          new THREE.MeshStandardMaterial({
            color: accentCol,
            emissive: accentCol,
            emissiveIntensity: 0.7,
            roughness: 0.25,
          })
        );
        strip.position.set(-14, 0.6, top);
        this.tierGroups[t].add(strip);
      }

      // Subtle diagonal volumetric sunbeam shafts for sunlit cathedral warmth
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.062,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(170, 820), beamMat);
      beam.rotation.x = -Math.PI * 0.38;
      beam.rotation.z = -0.34;
      beam.position.set(-30, 120, top + 460);
      this.tierGroups[t].add(beam);
      this.dyn.sunbeams.push({ mesh: beam, mat: beamMat, phase: t * 0.9 });
    }

    // Tier 10 Rose Window Cathedral Apse crowning the summit
    const roseTex = createStainedGlassRoseTexture();
    const roseMat = new THREE.MeshBasicMaterial({
      map: roseTex,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    });
    const rose = new THREE.Mesh(new THREE.CircleGeometry(210, 48), roseMat);
    rose.position.set(to3X(PLAYFIELD_CX), 150, -35);
    rose.rotation.x = Math.PI * 0.14;
    this.tierGroups[10].add(rose);

    const roseFrame = new THREE.Mesh(new THREE.TorusGeometry(212, 10, 12, 48), this.mats.brass);
    roseFrame.position.copy(rose.position);
    roseFrame.rotation.copy(rose.rotation);
    this.tierGroups[10].add(roseFrame);

    // Tier 1 Lower Carved Walnut Apron flanking outlanes without blocking inlane chutes
    const makeApronWing = (pts) => {
      const shape = new THREE.Shape();
      pts.forEach(([x, y], i) => {
        if (i === 0) shape.moveTo(to3X(x), y);
        else shape.lineTo(to3X(x), y);
      });
      shape.closePath();
      const geom = new THREE.ExtrudeGeometry(shape, {
        depth: 18,
        bevelEnabled: true,
        bevelThickness: 2,
        bevelSize: 2,
        bevelSegments: 2,
      });
      geom.rotateX(Math.PI * 0.5);
      geom.translate(0, 18, 0);
      const wing = new THREE.Mesh(geom, this.mats.walnut);
      wing.castShadow = true;
      wing.receiveShadow = true;
      return wing;
    };
    const bot = TOTAL_H;
    this.tierGroups[1].add(makeApronWing([[12, bot - 115], [164, bot - 10], [164, bot + 14], [12, bot + 14]]));
    this.tierGroups[1].add(makeApronWing([[408, bot - 10], [540, bot - 115], [540, bot + 14], [408, bot + 14]]));

    // Lower Lockbar & Drain Apron Apron Base so mobile portrait framing never shows black void below playfield
    const lowerLockDeck = new THREE.Mesh(
      new THREE.BoxGeometry(WORLD_W, 14, 240),
      this.mats.walnut
    );
    lowerLockDeck.position.set(0, -6, bot + 120);
    lowerLockDeck.receiveShadow = true;
    this.tierGroups[1].add(lowerLockDeck);

    const lockBarTrim = new THREE.Mesh(
      new THREE.BoxGeometry(WORLD_W + 4, 10, 14),
      this.mats.brass
    );
    lockBarTrim.position.set(0, 8, bot + 52);
    this.tierGroups[1].add(lockBarTrim);

    // Plunger rod + coiled compression spring in shooter lane (x=561, restY=9128)
    const pGroup = new THREE.Group();
    const springRings = [];
    for (let i = 0; i < 6; i++) {
      const tor = new THREE.Mesh(new THREE.TorusGeometry(8, 1.8, 8, 16), this.mats.chrome);
      tor.position.set(0, 13, 18 + i * 7);
      pGroup.add(tor);
      springRings.push(tor);
    }
    const tipMesh = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 10, 16), this.mats.brass);
    tipMesh.rotation.x = Math.PI * 0.5;
    tipMesh.position.set(0, 13, 8);
    tipMesh.castShadow = true;
    pGroup.add(tipMesh);

    const knobMesh = new THREE.Mesh(new THREE.CylinderGeometry(12, 9, 18, 16), this.mats.darkRubber);
    knobMesh.rotation.x = Math.PI * 0.5;
    knobMesh.position.set(0, 13, 66);
    pGroup.add(knobMesh);

    pGroup.position.set(to3X(this.m.plunger.x), 0, this.m.plunger.restY);
    this.tierGroups[1].add(pGroup);
    this.plungerRig = { group: pGroup, baseZ: this.m.plunger.restY, springRings };
  }

  _buildTierMechanisms() {
    const m = this.m;

    // 1. Walls
    for (const w of m.walls) {
      if (w.hidden) continue;
      const t = clamp(w.tier || yToTier((w.y1 + w.y2) * 0.5), 1, 10);
      const dx = w.x2 - w.x1;
      const dy = w.y2 - w.y1;
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;
      const angle = Math.atan2(dy, dx);
      const h = w.brass ? 32 : 25;
      const thick = w.brass ? 6.5 : 5.0;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(len, h, thick),
        w.brass ? this.mats.brass : this.mats.walnut
      );
      body.position.set(to3X((w.x1 + w.x2) * 0.5), h * 0.5, (w.y1 + w.y2) * 0.5);
      body.rotation.y = -angle;
      body.castShadow = true;
      body.receiveShadow = true;
      this.tierGroups[t].add(body);

      // Luminous amber/stained trim strip atop every wall
      const neonCol = new THREE.Color(w.neon || '#fbbf24');
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(len, 3.2, thick + 1.2),
        new THREE.MeshStandardMaterial({
          color: neonCol,
          emissive: neonCol,
          emissiveIntensity: 0.72,
          roughness: 0.25,
        })
      );
      cap.position.set(body.position.x, h + 1.2, body.position.z);
      cap.rotation.y = -angle;
      this.tierGroups[t].add(cap);
    }

    // 2. One-Way Gates
    for (const g of m.oneWayGates) {
      const t = clamp(g.tier || yToTier(g.y1), 1, 10);
      const dx = g.x2 - g.x1;
      const dy = g.y2 - g.y1;
      const len = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, len, 10), this.mats.chrome);
      wire.rotation.z = Math.PI * 0.5;
      const holder = new THREE.Group();
      holder.position.set(to3X((g.x1 + g.x2) * 0.5), 20, (g.y1 + g.y2) * 0.5);
      holder.rotation.y = -angle;
      holder.add(wire);
      this.tierGroups[t].add(holder);
      this.dyn.oneWayGates.push({ gate: g, mesh: holder });
    }

    // 3. Flippers (40 across 10 tiers)
    for (const f of m.flippers) {
      const t = clamp(f.tier, 1, 10);
      const geom = buildFlipperGeometry(f.len, f.rBase, f.rTip, 20);
      const pivot = new THREE.Group();
      pivot.position.set(to3X(f.px), 2, f.py);
      pivot.rotation.y = -f.angle;

      const bat = new THREE.Mesh(geom, this.mats.ivoryRubber);
      bat.castShadow = true;
      bat.receiveShadow = true;
      pivot.add(bat);

      const capGeom = buildFlipperGeometry(f.len - 2, f.rBase * 0.65, f.rTip * 0.65, 3);
      const cap = new THREE.Mesh(capGeom, this.mats.brass);
      cap.position.y = 19.5;
      pivot.add(cap);

      const pin = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 26, 12), this.mats.chrome);
      pin.position.y = 13;
      pivot.add(pin);

      this.tierGroups[t].add(pivot);
      this.dyn.flippers.push({ f, pivot });
    }

    // 4. Bumpers
    for (const b of m.bumpers) {
      const t = clamp(b.tier, 1, 10);
      const col = new THREE.Color(b.color);
      const ringCol = new THREE.Color(b.ring || '#fde047');
      const grp = new THREE.Group();
      grp.position.set(to3X(b.x), 0, b.y);

      const skirtMat = new THREE.MeshStandardMaterial({
        color: ringCol,
        emissive: ringCol,
        emissiveIntensity: 0.45,
        metalness: 0.4,
        roughness: 0.25,
      });
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.94, b.r * 0.88, 12, 24), skirtMat);
      skirt.position.y = 7;
      skirt.castShadow = true;
      grp.add(skirt);

      let springMesh = null;
      const top = new THREE.Group();
      grp.add(top);
      if (b.spring) {
        // Brass coil spring post (compress-and-boing)
        const hel = [];
        for (let k = 0; k <= 96; k++) {
          const a = k / 96 * Math.PI * 2 * 6;
          hel.push(new THREE.Vector3(Math.cos(a) * b.r * 0.5, (k / 96) * 22, Math.sin(a) * b.r * 0.5));
        }
        // classic red coil spring, chunky
        springMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hel), 192, 3.6, 8, false), new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.5, metalness: 0.35, roughness: 0.3 }));
        springMesh.position.y = 11;
        springMesh.castShadow = true;
        grp.add(springMesh);
      } else {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.42, b.r * 0.56, 22, 16), this.mats.brass);
        stem.position.y = 22;
        stem.castShadow = true;
        grp.add(stem);
      }

      const capMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.55,
        metalness: 0.22,
        roughness: 0.16,
      });
      const cap = b.spring
        ? new THREE.Mesh(new THREE.BoxGeometry(b.r * 2.3, 10, b.r * 2.3), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.2 }))
        : new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.85, b.r * 1.02, 10, 24), capMat);
      cap.position.y = 36;
      cap.castShadow = true;
      top.add(cap);

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(b.r * 0.62, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
        this.mats.brass
      );
      dome.position.y = 39;
      if (!b.spring) top.add(dome);
      if (b.spring) {
        // red base plate under the coil
        const base = new THREE.Mesh(new THREE.BoxGeometry(b.r * 2.3, 8, b.r * 2.3), new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.4, roughness: 0.35, metalness: 0.2 }));
        base.position.y = 8;
        grp.add(base);
        skirt.visible = false;
      }

      this.tierGroups[t].add(grp);
      this.dyn.bumpers.push({ b, grp, capMat, skirtMat, springMesh, top });
    }

    // 5. Slingshots
    for (const s of m.slingshots) {
      const t = clamp(s.tier, 1, 10);
      const col = new THREE.Color(s.color);
      const shape = new THREE.Shape();
      shape.moveTo(to3X(s.ax), s.ay);
      shape.lineTo(to3X(s.bx), s.by);
      shape.lineTo(to3X(s.cx), s.cy);
      shape.closePath();

      const bodyGeom = new THREE.ExtrudeGeometry(shape, {
        depth: 22,
        bevelEnabled: true,
        bevelThickness: 2.2,
        bevelSize: 2.0,
        bevelSegments: 2,
      });
      bodyGeom.rotateX(Math.PI * 0.5);
      bodyGeom.translate(0, 22, 0);

      const sMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.28,
        roughness: 0.3,
        metalness: 0.25,
      });
      const mesh = new THREE.Mesh(bodyGeom, sMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.tierGroups[t].add(mesh);

      const topGeom = new THREE.ExtrudeGeometry(shape, { depth: 3.5, bevelEnabled: false });
      topGeom.rotateX(Math.PI * 0.5);
      topGeom.translate(0, 26.0, 0);
      const topPlate = new THREE.Mesh(topGeom, this.mats.walnut);
      topPlate.receiveShadow = true;
      this.tierGroups[t].add(topPlate);

      const cxS = (s.ax + s.bx + s.cx) / 3;
      const cyS = (s.ay + s.by + s.cy) / 3;
      const jewel = new THREE.Mesh(
        new THREE.OctahedronGeometry(6.5, 0),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9, roughness: 0.2 })
      );
      jewel.scale.set(1, 0.45, 1);
      jewel.position.set(to3X(cxS), 27.5, cyS);
      this.tierGroups[t].add(jewel);

      for (const [px, py] of [[s.ax, s.ay], [s.bx, s.by], [s.cx, s.cy]]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 30, 12), this.mats.chrome);
        post.position.set(to3X(px), 15, py);
        post.castShadow = true;
        this.tierGroups[t].add(post);
      }
      this.dyn.slingshots.push({ s, sMat, mesh });
    }

    // 6. Posts
    for (const p of m.posts) {
      const t = clamp(p.tier, 1, 10);
      const col = new THREE.Color(p.color);
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(p.r, p.r * 1.05, 24, 16),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.35 })
      );
      sleeve.position.set(to3X(p.x), 12, p.y);
      sleeve.castShadow = true;
      this.tierGroups[t].add(sleeve);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.65, p.r * 0.8, 5, 16), this.mats.brass);
      cap.position.set(to3X(p.x), 26, p.y);
      this.tierGroups[t].add(cap);
    }

    // 7. Faceted Crystal Cathedral Barriers (3 obelisks + stained lintel bar)
    for (const bar of m.barriers) {
      const t = clamp(bar.tier, 1, 10);
      const col = new THREE.Color(bar.color);
      const grp = new THREE.Group();
      const span = bar.x2 - bar.x1;

      const plinthMat = this.mats.darkBronze;
      for (let i = 0; i < 3; i++) {
        const px = bar.x1 + span * ((i + 0.5) / 3);
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(16, 20, 8, 6), plinthMat);
        plinth.position.set(to3X(px), 4, bar.y);
        plinth.receiveShadow = true;
        this.tierGroups[t].add(plinth);
      }

      const shardMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.18,
        roughness: 0.1,
        metalness: 0.22,
        envMapIntensity: 1.6,
        flatShading: true,
        transparent: true,
        opacity: 0.92,
      });

      for (let i = 0; i < 3; i++) {
        const px = bar.x1 + span * ((i + 0.5) / 3);
        const crystal = new THREE.Mesh(new THREE.CylinderGeometry(7, 17, 52, 6), shardMat);
        crystal.position.set(to3X(px), 30, bar.y);
        crystal.rotation.y = i * 0.6;
        crystal.castShadow = true;
        grp.add(crystal);

        const spire = new THREE.Mesh(new THREE.ConeGeometry(7, 14, 6), shardMat);
        spire.position.set(to3X(px), 63, bar.y);
        spire.rotation.y = i * 0.6;
        grp.add(spire);

        const finial = new THREE.Mesh(new THREE.SphereGeometry(4.4, 10, 10), this.mats.brass);
        finial.position.set(to3X(px), 73, bar.y);
        grp.add(finial);
      }

      const lintel = new THREE.Mesh(new THREE.BoxGeometry(span, 6, 8), shardMat);
      lintel.position.set(to3X((bar.x1 + bar.x2) * 0.5), 42, bar.y);
      grp.add(lintel);

      this.tierGroups[t].add(grp);
      this.dyn.barriers.push({ bar, grp, shardMat, flashT: 0 });
    }

    // 8. Elevated Ramps & Pneumatic Glass Tubes on Chrome Stanchions
    this._orn = this._orn || { hoops: [], supports: [], leaves: [] };
    for (const r of m.ramps) {
      const t = clamp(r.tier, 1, 10);
      if (r.naveAisle) { this._buildNaveAisle(r, t); continue; }
      const col = new THREE.Color(r.warpTube ? '#16a34a' : r.color);
      const pts2 = buildSplineSamples(r.spline.points, 20);
      const pts3 = pts2.map((p, i) => {
        const u = i / Math.max(1, pts2.length - 1);
        let elevY;
        if (u < 0.16) {
          const k = u / 0.16;
          elevY = lerp(r.isGlassTube ? 13 : 1, 52, k * k * (3 - 2 * k));
        } else if (!r.wireformId && u > 0.84) {
          const k = (u - 0.84) / 0.16;
          elevY = lerp(52, 4, k * k * (3 - 2 * k));
        } else {
          elevY = 52 + Math.sin(u * Math.PI) * 7;
        }
        return new THREE.Vector3(to3X(p.x), elevY, p.y);
      });

      const curve = new THREE.CatmullRomCurve3(pts3);
      const rights = sampleTangentsAndNormals(pts3);

      // Build ramp tube or open U-channel bed
      let bodyMat;
      if (r.isGlassTube) {
        bodyMat = new THREE.MeshPhysicalMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.34,
          transparent: true,
          opacity: 0.42,
          roughness: 0.1,
          metalness: 0.1,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(curve, Math.max(24, pts3.length * 2), r.halfWidth * 0.94, 14, false),
          bodyMat
        );
        this.tierGroups[t].add(tube);

        // Metallic brass flange collars along glass tube
        for (let i = 2; i < pts3.length - 1; i += 5) {
          const p = pts3[i];
          const prev = pts3[i - 1];
          const next = pts3[i + 1];
          const tan = new THREE.Vector3().subVectors(next, prev).normalize();
          const collar = new THREE.Mesh(
            new THREE.TorusGeometry(r.halfWidth * 0.98, 2.2, 8, 18),
            this.mats.brass
          );
          collar.position.copy(p);
          collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
          this.tierGroups[t].add(collar);
        }
        if (r.warpTube) {
          // Emerald warp pipe mouth: heavy brass ring collar + inner emerald glow lip
          const p0 = pts3[0], p1 = pts3[Math.min(2, pts3.length - 1)];
          const tan = new THREE.Vector3().subVectors(p1, p0).normalize();
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan);
          const mouth = new THREE.Mesh(new THREE.TorusGeometry(r.halfWidth * 1.28, 5.2, 12, 28), this.mats.pipeGreen || (this.mats.pipeGreen = new THREE.MeshPhysicalMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.55, roughness: 0.16, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08 })));
          mouth.position.copy(p0).addScaledVector(tan, 4);
          mouth.quaternion.copy(q);
          mouth.castShadow = true;
          this.tierGroups[t].add(mouth);
          const lipMat = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.6, roughness: 0.2 });
          const lip = new THREE.Mesh(new THREE.TorusGeometry(r.halfWidth * 1.02, 2.2, 8, 28), lipMat);
          lip.position.copy(p0).addScaledVector(tan, 9);
          lip.quaternion.copy(q);
          this.tierGroups[t].add(lip);
          this.dyn.warpLips = this.dyn.warpLips || [];
          this.dyn.warpLips.push(lipMat);
        }
        // vine scroll spiralling round every glass channel (arch-and-vine forms)
        {
          const vc = new THREE.CatmullRomCurve3(pts3);
          const vl = vc.getLength();
          const vine = [];
          for (let i = 0; i <= 90; i++) {
            const u = i / 90;
            const p = vc.getPointAt(u);
            const tn = vc.getTangentAt(u);
            const rr = new THREE.Vector3().crossVectors(tn, _UP).normalize();
            const uu = new THREE.Vector3().crossVectors(rr, tn).normalize();
            const ph = (u * vl / 46) * Math.PI * 2;
            const q = p.clone().addScaledVector(rr, Math.cos(ph) * (r.halfWidth + 2.5)).addScaledVector(uu, Math.sin(ph) * (r.halfWidth + 2.5));
            vine.push(q);
            if (i % 4 === 2) this._orn.leaves.push({ t, p: q.clone(), a: ph });
          }
          const vm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vine), 140, 0.9, 4, false), this.mats.vine || (this.mats.vine = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.6, metalness: 0.2 })));
          this.tierGroups[t].add(vm);
        }
      } else {
        bodyMat = new THREE.MeshPhysicalMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.22,
          transparent: true,
          opacity: 0.46,
          roughness: 0.14,
          metalness: 0.12,
          side: THREE.DoubleSide,
        });
        const bedGeom = buildOpenRampBedGeometry(pts3, rights, r.halfWidth);
        const bedMesh = new THREE.Mesh(bedGeom, bodyMat);
        this.tierGroups[t].add(bedMesh);

        // Twin gleaming brass top rails along the open U-channel rim
        for (const sideSign of [-1, 1]) {
          const railPts = pts3.map((p, idx) =>
            new THREE.Vector3(
              p.x + rights[idx].x * r.halfWidth * sideSign,
              p.y + 19,
              p.z + rights[idx].z * r.halfWidth * sideSign
            )
          );
          for (const mm of braidedRailMeshes(railPts, this.mats.brass, { strands: 3, radius: 1.9, thick: 1.0, pitch: 18, core: 1.0 })) this.tierGroups[t].add(mm);
        }
      }

      // Chrome stanchion legs supporting elevated ramp from playfield deck
      for (let i = 3; i < pts3.length - 1; i += 5) {
        const p = pts3[i];
        if (p.y < 14) continue;
        const legH = r.isGlassTube ? p.y - r.halfWidth * 0.85 : p.y;
        this._orn.supports.push({ t, x: p.x, z: p.z, h: legH });
      }

      // Glowing Entrance Arch Portal
      const entCol = new THREE.Color(r.warpTube ? '#34d399' : (r.glow || r.color));
      const entMat = new THREE.MeshStandardMaterial({
        color: entCol,
        emissive: entCol,
        emissiveIntensity: 1.25,
        roughness: 0.2,
      });
      const entAngle = Math.atan2(r.dirY, r.dirX);
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(r.halfWidth + 2, 3.4, 10, 18, Math.PI),
        entMat
      );
      arch.position.set(to3X(r.entry.x), 8, r.entry.y);
      arch.rotation.y = -entAngle + Math.PI * 0.5;
      this.tierGroups[t].add(arch);

      this.dyn.ramps.push({ r, entMat, bodyMat });
      if (!r.isGlassTube && !r.ringRun) { // ring-run ramps keep ONLY the gold rings (no look-alike hoops)
        const rc = new THREE.CatmullRomCurve3(pts3);
        const n = Math.max(2, Math.floor(rc.getLength() / 80));
        for (let h = 1; h < n; h++) {
          const u = h / n;
          this._orn.hoops.push({ t, p: rc.getPointAt(u).add(new THREE.Vector3(0, 10, 0)), tan: rc.getTangentAt(u), col: r.color, r: r.halfWidth + 8 });
        }
      }
    }

    // 9. Dual-Rail Wireforms (Chrome/Gold twin rails + U-ties + stanchions)
    for (const wf of m.wireforms) {
      const t = clamp(wf.tier, 1, 10);
      const pts2 = buildSplineSamples(wf.spline.points, 20);
      const pts3 = pts2.map((p, i) => {
        const u = i / Math.max(1, pts2.length - 1);
        // Smooth descent from upper ramp elevation (54) down to flipper feed height (15)
        const elevY = lerp(54, 15, u * u * (3 - 2 * u));
        return new THREE.Vector3(to3X(p.x), elevY, p.y);
      });
      const rights = sampleTangentsAndNormals(pts3);
      const wireMat = wf.tier >= 7 ? this.mats.brass : this.mats.chrome;

      // OPUS DETAIL: braided twisted dual rails (two strands round a slim core) — no plain tubes
      for (const sgn of [-1, 1]) {
        const rPts = pts3.map((p, i) =>
          new THREE.Vector3(p.x + rights[i].x * 11 * sgn, p.y + 3, p.z + rights[i].z * 11 * sgn)
        );
        for (const m of braidedRailMeshes(rPts, wireMat, { strands: 2, radius: 2.0, thick: 1.15, pitch: 22, core: 0.9 })) this.tierGroups[t].add(m);
      }
      // rails pass through stained-glass hoops every ~70u; a vine scroll curls along the outer rail
      this._orn = this._orn || { hoops: [], supports: [], leaves: [] };
      {
        const wcurve = new THREE.CatmullRomCurve3(pts3);
        const wl = wcurve.getLength();
        const nH = Math.max(2, Math.floor(wl / 70));
        const theme = TIER_THEMES[t - 1];
        for (let h = 1; h < nH; h++) {
          const u = h / nH;
          const p = wcurve.getPointAt(u);
          const tan = wcurve.getTangentAt(u);
          this._orn.hoops.push({ t, p: p.add(new THREE.Vector3(0, 3, 0)), tan, col: theme.palette.primary, r: 17 });
        }
        const vine = [];
        for (let i = 0; i <= 60; i++) {
          const u = i / 60;
          const p = wcurve.getPointAt(u);
          const tn = wcurve.getTangentAt(u);
          const rr = new THREE.Vector3(-tn.z, 0, tn.x).normalize();
          const ph = u * wl / 30 * Math.PI * 2;
          vine.push(p.clone().addScaledVector(rr, -15 + Math.cos(ph) * 3).add(new THREE.Vector3(0, 2 + Math.sin(ph) * 3, 0)));
          if (i % 3 === 1) this._orn.leaves.push({ t, p: vine[vine.length - 1].clone(), a: ph });
        }
        const vm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vine), 90, 0.8, 4, false), this.mats.vine || (this.mats.vine = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.6, metalness: 0.2 })));
        this.tierGroups[t].add(vm);
      }

      // Cross-ties & tall chrome stanchions anchoring rails to playfield
      for (let i = 1; i < pts3.length - 1; i += 4) {
        const p = pts3[i];
        const r = rights[i];
        const tie = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 22, 6), wireMat);
        tie.position.set(p.x, p.y - 3, p.z);
        tie.rotation.z = Math.PI * 0.5;
        tie.rotation.y = -Math.atan2(r.z, r.x);
        this.tierGroups[t].add(tie);

        if (i % 8 === 1 && p.y > 16) {
          this._orn.supports.push({ t, x: p.x, z: p.z, h: p.y - 3 });
        }
      }
    }

    this._finalizeOrnaments();

    // 10. Subterranean Tunnels (Entry Vault Hood + Stained-Glass Floor Tracer + Exit Hatch)
    for (const tun of m.tunnels) {
      const t = clamp(tun.tier, 1, 10);
      const col = new THREE.Color(tun.color);
      const hoodMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.75,
        roughness: 0.25,
      });

      // Entry recessed portal + open-mouthed gothic vault hood
      const pit = new THREE.Mesh(
        new THREE.CircleGeometry(tun.entry.r + 3, 24),
        new THREE.MeshBasicMaterial({ color: 0x050201 })
      );
      pit.rotation.x = -Math.PI * 0.5;
      pit.position.set(to3X(tun.entry.x), 0.7, tun.entry.y);
      this.tierGroups[t].add(pit);

      const hoodShellMat = this.mats.darkBronze.clone();
      hoodShellMat.side = THREE.DoubleSide;
      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(tun.entry.r + 6, 16, 12, Math.PI, Math.PI, 0, Math.PI * 0.54),
        hoodShellMat
      );
      hood.position.set(to3X(tun.entry.x), 1, tun.entry.y);
      hood.castShadow = true;
      this.tierGroups[t].add(hood);

      const frontArch = new THREE.Mesh(
        new THREE.TorusGeometry(tun.entry.r + 5.5, 2.8, 8, 18, Math.PI),
        this.mats.brass
      );
      frontArch.position.set(to3X(tun.entry.x), 1, tun.entry.y);
      this.tierGroups[t].add(frontArch);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(tun.entry.r + 3.5, 2.4, 8, 24), hoodMat);
      rim.rotation.x = Math.PI * 0.5;
      rim.position.set(to3X(tun.entry.x), 1.8, tun.entry.y);
      this.tierGroups[t].add(rim);

      // Sight-glass flush subway channel tracing underground route to higher exit tier
      const pts2 = buildSplineSamples(tun.spline.points, 24);
      const pts3 = pts2.map((p) => new THREE.Vector3(to3X(p.x), 1.6, p.y));
      const tracerMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.65,
        transparent: true,
        opacity: 0.45,
        roughness: 0.2,
      });
      const tracer = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts3), 24, 5.5, 8, false),
        tracerMat
      );
      this.tierGroups[t].add(tracer);

      // Exit kick-out hatch in target tier
      const exitTier = clamp(yToTier(tun.exit.y), 1, 10);
      const exitBezel = new THREE.Mesh(new THREE.CylinderGeometry(tun.exit.r + 4, tun.exit.r + 6, 6, 20), this.mats.brass);
      exitBezel.position.set(to3X(tun.exit.x), 3, tun.exit.y);
      this.tierGroups[exitTier].add(exitBezel);

      const exitGlow = new THREE.Mesh(new THREE.CircleGeometry(tun.exit.r, 20), hoodMat);
      exitGlow.rotation.x = -Math.PI * 0.5;
      exitGlow.position.set(to3X(tun.exit.x), 6.2, tun.exit.y);
      this.tierGroups[exitTier].add(exitGlow);

      if (tun.greenPipe) {
        // GREEN PIPE: glossy saturated green, flared rim, standing proud of the deck (entry + exit)
        const pg = this.mats.pipeGreen || (this.mats.pipeGreen = new THREE.MeshPhysicalMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.55, roughness: 0.18, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08 }));
        const hi = new THREE.MeshBasicMaterial({ color: 0xbbf7d0, transparent: true, opacity: 0.55 });
        for (const [mp, rad, tierOf] of [[tun.entry, tun.entry.r + 4, t], [tun.exit, tun.exit.r + 4, exitTier]]) {
          const g2 = new THREE.Group();
          g2.position.set(to3X(mp.x), 0, mp.y);
          const H = 44;
          const body = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, H, 28, 1, true), pg);
          body.position.y = H / 2;
          const lip = new THREE.Mesh(new THREE.CylinderGeometry(rad + 6, rad + 6, 12, 28, 1, true), pg);
          lip.position.y = H + 4;
          const lipTop = new THREE.Mesh(new THREE.RingGeometry(rad - 1, rad + 6, 28), pg);
          lipTop.rotation.x = -Math.PI / 2; lipTop.position.y = H + 10.1;
          const lipBot = new THREE.Mesh(new THREE.RingGeometry(rad, rad + 6, 28), pg);
          lipBot.rotation.x = Math.PI / 2; lipBot.position.y = H - 2;
          const hole = new THREE.Mesh(new THREE.CircleGeometry(rad - 0.5, 24), new THREE.MeshBasicMaterial({ color: 0x021a0a }));
          hole.rotation.x = -Math.PI / 2; hole.position.y = H + 6;
          const shine = new THREE.Mesh(new THREE.PlaneGeometry(4, H - 6), hi);
          shine.position.set(-rad * 0.5, H / 2, rad * 0.87);
          const shine2 = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 10), hi);
          shine2.position.set(-(rad + 6) * 0.5, H + 4, (rad + 6) * 0.87);
          g2.add(lipBot);
          g2.add(body, lip, lipTop, hole, shine, shine2);
          body.castShadow = true; lip.castShadow = true;
          this.tierGroups[tierOf].add(g2);
        }
        hood.visible = false; frontArch.visible = false; exitBezel.visible = false;
      }
      this.dyn.tunnels.push({ tun, rimMat: hoodMat, tracerMat });
    }

    // 11. Drop-In VUK Saucers (every tier)
    for (const s of m.saucers) {
      const t = clamp(s.tier, 1, 10);
      const col = new THREE.Color(s.color);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(s.r + 4, s.r + 7, 6, 24), this.mats.brass);
      cup.position.set(to3X(s.x), 2.5, s.y);
      this.tierGroups[t].add(cup);

      const hole = new THREE.Mesh(
        new THREE.CircleGeometry(s.r * 0.86, 20),
        new THREE.MeshBasicMaterial({ color: 0x060201 })
      );
      hole.rotation.x = -Math.PI * 0.5;
      hole.position.set(to3X(s.x), 5.8, s.y);
      this.tierGroups[t].add(hole);

      const glowMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.0,
        roughness: 0.2,
      });
      const halo = new THREE.Mesh(new THREE.TorusGeometry(s.r * 0.94, 2.2, 8, 24), glowMat);
      halo.rotation.x = Math.PI * 0.5;
      halo.position.set(to3X(s.x), 6.2, s.y);
      this.tierGroups[t].add(halo);
      this.dyn.saucers.push({ s, glowMat, halo });
    }

    // 12. Drop Target Banks
    for (const bank of m.dropTargetBanks) {
      const t = clamp(bank.tier, 1, 10);
      const col = new THREE.Color(bank.color);
      for (const dtObj of bank.targets) {
        const dx = dtObj.x2 - dtObj.x1;
        const dy = dtObj.y2 - dtObj.y1;
        const len = Math.max(18, Math.hypot(dx, dy));
        const angle = Math.atan2(dy, dx);

        // Flush slot bezel in deck
        const slot = new THREE.Mesh(new THREE.BoxGeometry(len + 6, 2, 10), this.mats.darkBronze);
        slot.position.set(to3X(dtObj.cx), 1, dtObj.cy);
        slot.rotation.y = -angle;
        this.tierGroups[t].add(slot);

        const bladeMat = new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.85,
          roughness: 0.22,
        });
        const blade = new THREE.Mesh(new THREE.BoxGeometry(len * 0.88, 28, 6.5), bladeMat);
        blade.position.set(to3X(dtObj.cx), 14, dtObj.cy);
        blade.rotation.y = -angle;
        blade.castShadow = true;
        this.tierGroups[t].add(blade);
        this.dyn.dropTargets.push({ dtObj, blade, bladeMat, bank });
      }
    }

    // 13. Spinners
    for (const sp of m.spinners) {
      const t = clamp(sp.tier, 1, 10);
      const col = new THREE.Color(sp.color);
      const dx = sp.x2 - sp.x1;
      const dy = sp.y2 - sp.y1;
      const len = Math.max(24, Math.hypot(dx, dy));
      const angle = Math.atan2(dy, dx);

      const grp = new THREE.Group();
      grp.position.set(to3X(sp.cx), 0, sp.cy);
      grp.rotation.y = -angle;

      // Chrome arch frame spanning the lane
      const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 42, 8), this.mats.chrome);
      leftPost.position.set(-len * 0.5, 21, 0);
      grp.add(leftPost);
      const rightPost = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 42, 8), this.mats.chrome);
      rightPost.position.set(len * 0.5, 21, 0);
      grp.add(rightPost);
      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, len, 8), this.mats.chrome);
      topBar.rotation.z = Math.PI * 0.5;
      topBar.position.set(0, 32, 0);
      grp.add(topBar);

      // Rotating spinner vane hanging around X axle
      const plateMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.75,
        metalness: 0.75,
        roughness: 0.2,
      });
      const plate = new THREE.Mesh(new THREE.BoxGeometry(len * 0.72, 24, 3), plateMat);
      plate.position.set(0, 32, 0);
      plate.castShadow = true;
      grp.add(plate);
      if (sp.roseWindow) {
        // ROSE-WINDOW SPINNER: a stained-glass rose that turns with the vane
        plate.visible = false;
        const c = document.createElement('canvas'); c.width = 128; c.height = 128;
        const g = c.getContext('2d');
        const cols = ['#dc2626', '#2563eb', '#facc15', '#16a34a', '#9333ea', '#f97316'];
        for (let ring = 2; ring >= 0; ring--) for (let i = 0; i < 8 + ring * 4; i++) {
          const n = 8 + ring * 4; g.fillStyle = cols[(i + ring) % cols.length];
          g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 22 + ring * 20, (i / n) * Math.PI * 2 + 0.04, ((i + 1) / n) * Math.PI * 2 - 0.04); g.closePath(); g.fill();
        }
        g.strokeStyle = '#2a1a0c'; g.lineWidth = 3; for (let rr = 22; rr <= 62; rr += 20) { g.beginPath(); g.arc(64, 64, rr, 0, 6.29); g.stroke(); }
        const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
        const rose = new THREE.Mesh(new THREE.CircleGeometry(len * 0.4, 32), new THREE.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: 0.8, side: THREE.DoubleSide }));
        const ring = new THREE.Mesh(new THREE.TorusGeometry(len * 0.4, 1.8, 6, 32), this.mats.brass);
        plate.add(rose, ring);
        rose.visible = true;
        plate.visible = true;
        plate.material = plate.material.clone(); plate.material.visible = false;
      }

      this.tierGroups[t].add(grp);
      this.dyn.spinners.push({ sp, plate });
    }

    // 14. Captive Balls (Newton's Cradle)
    for (const cb of m.captiveBalls) {
      const t = clamp(cb.tier, 1, 10);
      const dx = cb.x2 - cb.x1;
      const dy = cb.y2 - cb.y1;
      const angle = Math.atan2(dy, dx);
      const perpX = (-dy / cb.length) * 14;
      const perpY = (dx / cb.length) * 14;

      for (const sgn of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, cb.length, 8), this.mats.chrome);
        rail.rotation.z = Math.PI * 0.5;
        rail.rotation.y = -angle;
        rail.position.set(
          to3X((cb.x1 + cb.x2) * 0.5 + perpX * sgn),
          14,
          (cb.y1 + cb.y2) * 0.5 + perpY * sgn
        );
        this.tierGroups[t].add(rail);
      }

      const stopMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(cb.targetColor),
        emissive: new THREE.Color(cb.targetColor),
        emissiveIntensity: 0.85,
        roughness: 0.25,
      });
      const stopBlock = new THREE.Mesh(new THREE.BoxGeometry(10, 24, 26), stopMat);
      stopBlock.position.set(to3X(cb.x2), 12, cb.y2);
      stopBlock.rotation.y = -angle;
      stopBlock.castShadow = true;
      this.tierGroups[t].add(stopBlock);

      const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(cb.r, 18, 18), this.mats.ballChrome);
      ballMesh.castShadow = true;
      this.tierGroups[t].add(ballMesh);
      this.dyn.captiveBalls.push({ cb, ballMesh, stopMat });
    }

    // 14b. Golden ring run (rings hung along the ride path of ramps flagged ringRun)
    const ringGeom = new THREE.TorusGeometry(21, 6.2, 12, 32);
    for (const r of m.ramps) {
      if (!r.ringRun) continue;
      const t = clamp(r.tier, 1, 10);
      const list = [];
      for (let i = 0; i < r.ringRun.length; i++) {
        const f = r.ringRun[i];
        const p = splineAtFrac(r.exitSplineOpen, f);
        const mat = new THREE.MeshStandardMaterial({ color: 0xffe14d, emissive: 0xffc400, emissiveIntensity: 1.5, metalness: 0.35, roughness: 0.25 });
        const mesh = new THREE.Mesh(ringGeom, mat);
        const zz = clamp((f * r.exitSplineOpen.length) / 85, 0.05, 1);
        mesh.position.set(to3X(p.x), 18 + zz * BALL_ELEV_SCALE, p.y);
        mesh.rotation.order = 'YXZ';
        mesh.castShadow = true;
        this.tierGroups[t].add(mesh);
        list.push({ mesh, mat, collected: 0, baseY: mesh.position.y, phase: i * 0.7 });
      }
      this.ringRuns[r.id] = list;
    }

    // 14c. Loop-the-loop on wireforms flagged loop (twin brass rails, guided path in physics)
    for (const wf of m.wireforms) {
      if (!wf.loop) continue;
      const t = clamp(wf.tier, 1, 10);
      const lp = wf.loop;
      const p = splineAtFrac(wf.spline, lp.at);
      const rig = new THREE.Group();
      rig.position.set(to3X(p.x), 12 + BALL_ELEV_SCALE, p.y);
      // local X = travel direction, Y = up, Z = side
      rig.rotation.y = Math.atan2(-p.dy, p.dx);
      const R = lp.R;
      const bank = lp.bank || 0;
      const railMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.45, roughness: 0.4, metalness: 0.15 });
      for (const side of [-1, 1]) {
        const pts = [];
        for (let k = 0; k <= 64; k++) {
          const th = k / 64 * Math.PI * 2;
          const u = k / 64;
          const rise = R * (1 - Math.cos(th));
          pts.push(new THREE.Vector3(Math.sin(th) * R, rise * Math.cos(bank) - 4, side * 9 + u * 9 + rise * Math.sin(bank)));
        }
        const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 3.2, 8, false), railMat);
        rail.castShadow = true;
        rig.add(rail);
      }
      // stained-glass loop disc (amber) + brass ties
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(R * 0.82, 28),
        new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x166534, emissiveIntensity: 0.4, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
      );
      disc.position.set(0, R * Math.cos(bank) - 4, 4.5 + R * Math.sin(bank));
      disc.rotation.x = bank;
      rig.add(disc);
      const legGeom = new THREE.CylinderGeometry(2, 2, 12 + BALL_ELEV_SCALE, 8);
      for (const lx of [-R * 0.5, R * 0.5]) {
        const leg = new THREE.Mesh(legGeom, this.mats.chrome);
        leg.position.set(lx, -(12 + BALL_ELEV_SCALE) * 0.5, 4.5);
        rig.add(leg);
      }
      // checkerboard-earth plinth under the loop (brown/tan blocks, grass cap)
      {
        const c = document.createElement('canvas'); c.width = 64; c.height = 64;
        const g = c.getContext('2d');
        for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) & 1 ? '#a0522d' : '#d9a066'; g.fillRect(x * 16, y * 16, 16, 16); }
        const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.magFilter = THREE.NearestFilter;
        tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(3, 1);
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(R * 2.4, 18, 34), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8 }));
        plinth.position.set(0, -(12 + BALL_ELEV_SCALE) + 9, 4.5);
        rig.add(plinth);
        const grass = new THREE.Mesh(new THREE.BoxGeometry(R * 2.5, 4, 36), new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d, emissiveIntensity: 0.4, roughness: 0.6 }));
        grass.position.set(0, -(12 + BALL_ELEV_SCALE) + 19, 4.5);
        rig.add(grass);
      }
      this.tierGroups[t].add(rig);
      this.loopRigs.push(rig);
    }

    // 15. Sculpted 3D Bash Toys
    for (const bt of m.bashToys) {
      const t = clamp(bt.tier, 1, 10);
      const col = new THREE.Color(bt.color);
      const grp = new THREE.Group();
      grp.position.set(to3X(bt.x), 0, bt.y);

      const coreMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.9,
        metalness: 0.45,
        roughness: 0.18,
      });

      const base = new THREE.Mesh(new THREE.CylinderGeometry(bt.r * 0.88, bt.r * 1.04, 10, 20), this.mats.darkBronze);
      base.position.y = 5;
      base.castShadow = true;
      grp.add(base);

      let mover = new THREE.Group();
      mover.position.y = 10;
      grp.add(mover);

      if (bt.kind === 'bell') {
        const yoke = new THREE.Mesh(new THREE.TorusGeometry(bt.r * 0.85, 3, 8, 20, Math.PI), this.mats.brass);
        yoke.position.y = 26;
        grp.add(yoke);
        const bell = new THREE.Mesh(new THREE.ConeGeometry(bt.r * 0.68, 36, 20), coreMat);
        bell.position.y = 22;
        bell.castShadow = true;
        mover.add(bell);
      } else if (bt.cube) {
        // Floating stained-glass cube: six jewel panes in a brass frame, a lit gem at its heart
        // golden "?" block: glowing ? on every face, rivets, pulses and bobs
        const s3 = bt.r * 2.1;
        const qTex = questionBlockTexture();
        const qMat = new THREE.MeshStandardMaterial({ map: qTex, emissive: 0xffb000, emissiveMap: qTex, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.25 });
        const cube = new THREE.Mesh(new THREE.BoxGeometry(s3, s3, s3), qMat);
        cube.castShadow = true;
        mover.add(cube);
        mover.userData.qMat = qMat;
        mover.position.y = 10 + s3 * 0.5 + 16;
        mover.userData.cubeBaseY = mover.position.y;
        // shadow-catching brass plinth glow ring
        const pr = new THREE.Mesh(new THREE.TorusGeometry(bt.r * 0.8, 1.6, 6, 24), coreMat);
        pr.rotation.x = Math.PI * 0.5;
        pr.position.y = 11;
        grp.add(pr);
      } else if (bt.kind === 'vault') {
        const chest = new THREE.Mesh(new THREE.BoxGeometry(bt.r * 1.45, 32, bt.r * 1.15), this.mats.brass);
        chest.position.y = 18;
        chest.castShadow = true;
        mover.add(chest);
        const lock = new THREE.Mesh(new THREE.TorusGeometry(bt.r * 0.42, 3, 8, 16), coreMat);
        lock.position.set(0, 20, bt.r * 0.6);
        mover.add(lock);
      } else if (bt.kind === 'crown') {
        for (let k = 0; k < 3; k++) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(bt.r * (0.58 + k * 0.2), 2.5, 8, 24), this.mats.brass);
          ring.position.y = 32;
          ring.rotation.x = k * 0.9;
          ring.rotation.z = k * 0.6;
          mover.add(ring);
        }
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(bt.r * 0.45, 0), coreMat);
        gem.position.y = 32;
        gem.castShadow = true;
        mover.add(gem);
      } else if (bt.kind === 'shield') {
        const emblem = new THREE.Mesh(new THREE.CylinderGeometry(bt.r * 0.78, bt.r * 0.35, 34, 6), coreMat);
        emblem.position.y = 22;
        emblem.castShadow = true;
        mover.add(emblem);
      } else {
        const sunOrb = new THREE.Mesh(new THREE.OctahedronGeometry(bt.r * 0.65, 1), coreMat);
        sunOrb.position.y = 26;
        sunOrb.castShadow = true;
        mover.add(sunOrb);
      }

      this.tierGroups[t].add(grp);
      this.dyn.bashToys.push({ bt, grp, mover, coreMat });
    }

    // 16. Targets (Standup Jewels + Spinning Tier-8 Golden Battle Axe)
    for (const tg of m.targets) {
      const t = clamp(tg.tier, 1, 10);
      const col = new THREE.Color(tg.color);
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.7,
        roughness: 0.2,
      });
      if (tg.isAxe) {
        const axeGrp = new THREE.Group();
        axeGrp.position.set(to3X(tg.x), 24, tg.y);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(tg.r * 1.9, 6, 12), mat);
        blade.castShadow = true;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 26, 8), this.mats.brass);
        axeGrp.add(blade, shaft);
        this.tierGroups[t].add(axeGrp);
        this.dyn.targets.push({ tg, mesh: axeGrp, mat, isAxe: true });
      } else if (tg.organ !== undefined) {
        // ORGAN PIPE: tin pipe with a gilded mouth; glows & lifts when struck
        const g2 = new THREE.Group();
        g2.position.set(to3X(tg.x), 0, tg.y);
        const h = 46 + tg.organ * 9;
        const tin = new THREE.MeshStandardMaterial({ color: 0xd8dde3, metalness: 0.9, roughness: 0.22, emissive: 0xfde68a, emissiveIntensity: 0.05 });
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(tg.r * 0.8, tg.r * 0.8, h, 14), tin);
        pipe.position.y = h / 2 + 8;
        const foot = new THREE.Mesh(new THREE.ConeGeometry(tg.r * 0.8, 10, 14), tin);
        foot.rotation.x = Math.PI; foot.position.y = 5;
        const mouthM = new THREE.Mesh(new THREE.BoxGeometry(tg.r * 0.9, 4, 2), this.mats.brass);
        mouthM.position.set(0, 16, tg.r * 0.78);
        const cap = new THREE.Mesh(new THREE.TorusGeometry(tg.r * 0.8, 1.1, 6, 14), this.mats.brass);
        cap.rotation.x = Math.PI / 2; cap.position.y = h + 8;
        g2.add(pipe, foot, mouthM, cap);
        pipe.castShadow = true;
        this.tierGroups[t].add(g2);
        this.dyn.targets.push({ tg, mesh: g2, mat: tin, isAxe: false, organ: true });
      } else {
        const jewel = new THREE.Mesh(new THREE.CylinderGeometry(tg.r * 0.75, tg.r * 0.9, 22, 8), mat);
        jewel.position.set(to3X(tg.x), 11, tg.y);
        jewel.castShadow = true;
        this.tierGroups[t].add(jewel);
        this.dyn.targets.push({ tg, mesh: jewel, mat, isAxe: false });
      }
    }

    // 17. Clockwork Brass Gears
    for (const g of m.gears) {
      const t = clamp(g.tier, 1, 10);
      const geom = buildGearGeometry(g.r, g.teeth || 12, 8);
      const gearMesh = new THREE.Mesh(geom, this.mats.brass);
      gearMesh.position.set(to3X(g.x), 2, g.y);
      gearMesh.castShadow = true;
      gearMesh.receiveShadow = true;

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(g.r * 0.22, g.r * 0.22, 14, 14),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(g.color),
          emissive: new THREE.Color(g.color),
          emissiveIntensity: 0.85,
          roughness: 0.2,
        })
      );
      hub.position.y = 7;
      gearMesh.add(hub);
      this.tierGroups[t].add(gearMesh);
      this.dyn.gears.push({ g, mesh: gearMesh });
    }

    // 18. MagWells
    for (const mw of m.magWells) {
      const t = clamp(mw.tier, 1, 10);
      const col = new THREE.Color(mw.color);
      const mwMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.0,
        transparent: true,
        opacity: 0.65,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(mw.r * 0.65, 2.2, 8, 28), mwMat);
      ring.rotation.x = Math.PI * 0.5;
      ring.position.set(to3X(mw.x), 1.4, mw.y);
      this.tierGroups[t].add(ring);
      this.dyn.magWells.push({ mw, ring, mwMat });
    }

    // 19. Rollovers
    for (const ro of m.rollovers) {
      const t = clamp(ro.tier, 1, 10);
      const col = new THREE.Color(ro.color);
      const roMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.5,
        roughness: 0.2,
      });
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(ro.r, ro.r, 2, 16), roMat);
      disc.position.set(to3X(ro.x), 1, ro.y);
      this.tierGroups[t].add(disc);
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, ro.r * 1.15, 8), this.mats.chrome);
      wire.rotation.x = Math.PI * 0.5;
      wire.position.set(to3X(ro.x), 2.8, ro.y);
      this.tierGroups[t].add(wire);
      let flame = null;
      if (ro.candle) {
        // CANDLE ROW: altar candle standing beside the rollover; flame flares as the ball passes
        const wax = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.4, 24, 10), new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffc27a, emissiveIntensity: 0.3 }));
        wax.position.set(to3X(ro.x), 12, ro.y - ro.r - 6);
        flame = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 8), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
        flame.position.set(to3X(ro.x), 29, ro.y - ro.r - 6);
        this.tierGroups[t].add(wax, flame);
      }
      this.dyn.rollovers.push({ ro, roMat, flame });
    }

    // 20. Kickback (Tier 1 Left Outlane Solenoid)
    for (const kb of m.kickbacks) {
      const t = clamp(kb.tier, 1, 10);
      const col = new THREE.Color('#38bdf8');
      const plungerMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.2,
        roughness: 0.2,
      });
      const head = new THREE.Mesh(new THREE.CylinderGeometry(8, 10, 18, 12), plungerMat);
      head.position.set(to3X(kb.x), 9, kb.y);
      head.castShadow = true;
      this.tierGroups[t].add(head);
      this.dyn.kickbacks.push({ kb, head, baseZ: kb.y, plungerMat });
    }

    // 21. Retractable Center Saver Posts
    for (const sp of m.saverPosts) {
      const t = clamp(sp.tier, 1, 10);
      const col = new THREE.Color(sp.color);
      const spMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.4,
        metalness: 0.4,
        roughness: 0.18,
      });
      const post = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 0.85, sp.r, 24, 16), spMat);
      post.position.set(to3X(sp.x), -24, sp.y);
      post.castShadow = true;
      this.tierGroups[t].add(post);
      this.dyn.saverPosts.push({ sp, post, spMat });
    }

    // 22. Diverters
    for (const dv of m.diverters) {
      const t = clamp(dv.tier, 1, 10);
      const pivot = new THREE.Group();
      pivot.position.set(to3X(dv.x), 0, dv.y);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(28, 24, 5), this.mats.brass);
      arm.position.set(12, 12, 0);
      arm.castShadow = true;
      pivot.add(arm);
      this.tierGroups[t].add(pivot);
      this.dyn.diverters.push({ dv, pivot });
    }

    // 23. Backlit Stained-Glass LED Playfield Inserts (Arrows, Diamonds, Circles, Shields)
    for (const ins of m.inserts) {
      const t = clamp(ins.tier, 1, 10);
      const col = new THREE.Color(ins.color);
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.9,
        roughness: 0.25,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
      });
      let lensGeom;
      if (ins.kind === 'arrow') {
        const s = new THREE.Shape();
        s.moveTo(18, 0);
        s.lineTo(-12, -11);
        s.lineTo(-6, 0);
        s.lineTo(-12, 11);
        s.closePath();
        lensGeom = new THREE.ShapeGeometry(s);
        lensGeom.rotateX(-Math.PI * 0.5);
      } else if (ins.kind === 'diamond') {
        const s = new THREE.Shape();
        s.moveTo(0, -14);
        s.lineTo(14, 0);
        s.lineTo(0, 14);
        s.lineTo(-14, 0);
        s.closePath();
        lensGeom = new THREE.ShapeGeometry(s);
        lensGeom.rotateX(-Math.PI * 0.5);
      } else if (ins.kind === 'shield') {
        const s = new THREE.Shape();
        s.moveTo(-14, 14);
        s.lineTo(14, 14);
        s.lineTo(14, -2);
        s.lineTo(0, -18);
        s.lineTo(-14, -2);
        s.closePath();
        lensGeom = new THREE.ShapeGeometry(s);
        lensGeom.rotateX(-Math.PI * 0.5);
      } else {
        lensGeom = new THREE.CircleGeometry(11, 18);
        lensGeom.rotateX(-Math.PI * 0.5);
      }
      const mesh = new THREE.Mesh(lensGeom, mat);
      mesh.position.set(to3X(ins.x), 0.9, ins.y);
      if (ins.kind === 'arrow' && ins.angle !== undefined) {
        mesh.rotation.y = -ins.angle;
      }
      this.tierGroups[t].add(mesh);

      if (ins.label) {
        const lTex = this._getLabelTexture(ins.label, ins.color);
        const labelPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(58, 22),
          new THREE.MeshBasicMaterial({ map: lTex, transparent: true, opacity: 0.92, depthWrite: false })
        );
        labelPlane.rotation.x = -Math.PI * 0.5;
        labelPlane.position.set(to3X(ins.x), 1.3, ins.y + (ins.kind === 'arrow' ? 22 : 20));
        this.tierGroups[t].add(labelPlane);
      }
      this.dyn.inserts.push({ ins, mat });
    }
  }

  _buildVfxPools() {
    // Up to 6 simultaneous active pinballs + trail spheres
    this.ballPool = [];
    const sphereGeom = new THREE.SphereGeometry(12, 24, 24);
    for (let i = 0; i < 6; i++) {
      const mat = this.mats.ballChrome.clone();
      const mesh = new THREE.Mesh(sphereGeom, mat);
      mesh.castShadow = true;
      mesh.visible = false;
      this.scene.add(mesh);

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(13, 19, 24),
        new THREE.MeshBasicMaterial({
          color: 0xfde047,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      halo.rotation.x = -Math.PI * 0.5;
      halo.visible = false;
      this.scene.add(halo);
      this.ballPool.push({ mesh, mat, halo });
    }

    // Particle pool (sparks + crystal shards)
    this.particlePool = [];
    const pGeom = new THREE.OctahedronGeometry(3.2, 0);
    for (let i = 0; i < 120; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(pGeom, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particlePool.push({ mesh, mat });
    }

    // Five-pointed STAR sparkle pool (camera-facing billboards) for Star Shimmer multiball
    this.starPool = [];
    const sGeom = starShapeGeometry(12, 5);
    for (let i = 0; i < 48; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: false });
      const mesh = new THREE.Mesh(sGeom, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.starPool.push({ mesh, mat });
    }

    // Ring pulse pool
    this.ringPool = [];
    const rGeom = new THREE.RingGeometry(0.84, 1.0, 28);
    rGeom.rotateX(-Math.PI * 0.5);
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(rGeom, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.ringPool.push({ mesh, mat });
    }

    // Sunbeam sweep plane for the game-start beauty beat
    {
      const sweepMat = new THREE.MeshBasicMaterial({
        color: 0xffedb5,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const sweep = new THREE.Mesh(new THREE.PlaneGeometry(760, 340), sweepMat);
      sweep.rotation.x = -Math.PI * 0.38;
      sweep.rotation.z = -0.3;
      sweep.visible = false;
      this.scene.add(sweep);
      this.sweepMesh = sweep;
    }

    // Floating sunlit dust motes (single Points buffer)
    const motePos = new Float32Array(this.dustMotes.length * 3);
    this.moteGeom = new THREE.BufferGeometry();
    this.moteGeom.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const motePoints = new THREE.Points(
      this.moteGeom,
      new THREE.PointsMaterial({
        color: 0xfef08a,
        size: 5,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    this.scene.add(motePoints);

    // OPUS DETAIL: cathedral dressing layer
    this.detailLayer = buildDetail(this, this.m);
    if (G.lights) {
      const L = G.lights;
      if (L.hemi) { this.hemiLight.color.set(L.hemi[0]); this.hemiLight.groundColor.set(L.hemi[1]); this.hemiLight.intensity = L.hemi[2]; }
      if (L.sun) { this.sunLight.color.set(L.sun[0]); this._sunBase = L.sun[1]; }
      if (L.rim) { this.rimLight.color.set(L.rim[0]); this.rimLight.intensity = L.rim[1]; }
      if (L.clear) this.renderer.setClearColor(L.clear, 1);
      if (L.fog) this.scene.fog.color.set(L.fog);
    }
    if (G.decorate) G.decorate(this, THREE, this.m, { to3X, tierTopY, TIER_H, TOTAL_H, WORLD_W, BALL_ELEV_SCALE, braidedRailMeshes });
    if (G.ballMaterial) for (const slot of this.ballPool) { const m = G.ballMaterial(THREE, slot.mat); if (m) { slot.mesh.material = m; slot.mat = m; } }
    this.detailStats.drawCalls += this.detailLayer.stats.drawCalls;
    this.detailStats.instances += this.detailLayer.stats.instances;
    this.setTowerLit(1);
  }

  updateCamera(dt, mode, attractTime, focusTier = null) {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);

    let targetCamY = this.camY;
    if (focusTier !== null) {
      const top = tierTopY(focusTier);
      targetCamY = top + TIER_H * 0.5 - this.viewWorldH * 0.5;
    } else if (mode === 'attract') {
      const span = TOTAL_H - this.viewWorldH;
      const s = 0.5 - 0.5 * Math.cos(attractTime * 0.22);
      targetCamY = s * span;
    } else if (this.phys.balls.length > 0) {
      let lead = this.phys.balls[0];
      for (const b of this.phys.balls) {
        if (b.y < lead.y) lead = b;
      }
      const lookAhead = Math.max(-135, Math.min(95, lead.vy * 0.14));
      targetCamY = lead.y + lookAhead - this.viewWorldH * 0.54;
    }

    const extraBot = (this.cssH / Math.max(1, this.cssW)) > 1.68 ? 128 : 0;
    targetCamY = Math.max(0, Math.min(TOTAL_H + extraBot - this.viewWorldH, targetCamY));
    const lerpRate = Math.min(1, dt * (focusTier !== null ? 24 : 7.5));
    this.camY = lerp(this.camY, targetCamY, lerpRate);

    // --- Cinematic director: eased blends (real time, not world time) ---
    const ride = this.cineEnabled && this.cineRideBall && focusTier === null;
    // ~0.7 s in, ~0.8 s out (exponential approach reaching ~95% in those times)
    this.cineBlend += ((ride ? 1 : 0) - this.cineBlend) * Math.min(1, dt * (ride ? 4.3 : 3.7));
    const push = this.cineEnabled && this.cinePushT > 0 && focusTier === null && !ride;
    this.cinePush += ((push ? 1 : 0) - this.cinePush) * Math.min(1, dt * (push ? 6 : 3.2));
    if (ride) {
      const b = this.cineRideBall;
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > 40) {
        const k = Math.min(1, dt * 5);
        this.cineDirX += (b.vx / sp - this.cineDirX) * k;
        this.cineDirZ += (b.vy / sp - this.cineDirZ) * k;
        const n = Math.hypot(this.cineDirX, this.cineDirZ) || 1;
        this.cineDirX /= n; this.cineDirZ /= n;
      }
      this.cineBX = to3X(b.x);
      this.cineBY = 12 + Math.max(0, b.z) * BALL_ELEV_SCALE + (b.loopLift || 0);
      this.cineBZ = b.y;
    }
  }

  updateEffects(dt) {
    if (this.beamBoost > 0) this.beamBoost = Math.max(0, this.beamBoost - dt * 0.65);
    if (this.fovKick > 0.02) this.fovKick *= Math.exp(-5.2 * dt);
    else this.fovKick = 0;
    if (this.sweepT > 0) this.sweepT = Math.max(0, this.sweepT - dt);
    if (this.edgeGlow > 0) {
      this.edgeGlow = Math.max(0, this.edgeGlow - dt * 1.35);
      if (this.edgeEl) {
        this.edgeEl.style.opacity = (this.edgeGlow * 0.6).toFixed(3);
        this.edgeEl.style.boxShadow = `inset 0 0 110px 12px ${this.edgeColor}`;
      }
    }
    for (const item of this.dyn.barriers) {
      if (item.flashT > 0) item.flashT = Math.max(0, item.flashT - dt * 2.6);
    }
    for (const m of this.dustMotes) {
      m.y += m.vy * dt;
      m.wobble += dt * 1.1;
      if (m.y < 10) m.y = TOTAL_H - 15;
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const rg = this.rings[i];
      rg.life -= dt * 2.4;
      rg.r = lerp(8, rg.maxR, 1 - rg.life);
      if (rg.life <= 0) this.rings.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt * p.decay;
      if (p.kind === 'shard') {
        p.vy += 650 * dt;
        p.vz -= 420 * dt;
        p.rot += p.vrot * dt;
      } else if (p.kind === 'rise') {
        p.vx *= 0.985;
        p.vy *= 0.995;
        p.vz *= 0.96;
      } else {
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.vz *= 0.94;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.zElev = Math.max(2, p.zElev + p.vz * dt);
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        if (this._pFree.length < 256) this._pFree.push(p);
      }
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pp = this.popups[i];
      pp.y -= 36 * dt;
      pp.life -= dt * 1.05;
      if (pp.life <= 0) this.popups.splice(i, 1);
    }
  }

  _buildNaveAisle(r, t) {
    // The Nave Aisle: a ceremonial staircase up the middle — marble treads with a crimson runner,
    // turned balusters, braided brass handrails, and stained-glass arches the ball rides through.
    const theme = TIER_THEMES[t - 1];
    const sp = r.spline;
    const L = sp.length;
    const pts = sp.points;
    const at = (s) => {
      for (let i = 1; i < pts.length; i++) if (pts[i].s >= s) { const a = pts[i - 1], b = pts[i]; const k = (s - a.s) / Math.max(1e-6, b.s - a.s); return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k]; }
      return [pts[pts.length - 1].x, pts[pts.length - 1].y];
    };
    const elev = (s) => 12 + 44 * Math.min(1, Math.max(0.05, (s / L) * 1.05)) - 9; // matches physics nave z profile (ball bottom)
    const STEP = 13;
    this._nave = this._nave || { treads: [], runners: [], arches: [] };
    for (let s = 0; s < L; s += STEP) {
      const [x, y] = at(s + STEP * 0.5);
      this._nave.treads.push({ t, x: to3X(x), z: y, h: Math.max(1.5, elev(s + STEP)), alt: Math.floor(s / STEP) % 2, col: theme.palette.primary });
    }
    const railL = [], railR = [];
    for (let s = 0; s <= L; s += 10) {
      const [x, y] = at(s);
      railL.push(new THREE.Vector3(to3X(x) - 22, elev(s) + 16, y));
      railR.push(new THREE.Vector3(to3X(x) + 22, elev(s) + 16, y));
      if (Math.round(s) % 30 === 0) {
        this._orn.supports.push({ t, x: to3X(x) - 22, z: y, h: elev(s) + 15, baluster: true });
        this._orn.supports.push({ t, x: to3X(x) + 22, z: y, h: elev(s) + 15, baluster: true });
      }
    }
    for (const rp of [railL, railR]) for (const mm of braidedRailMeshes(rp, this.mats.brass, { strands: 2, radius: 1.6, thick: 0.95, pitch: 16, core: 1.2 })) this.tierGroups[t].add(mm);
    for (let s = 70; s < L - 20; s += 95) {
      const [x, y] = at(s);
      this._nave.arches.push({ t, x: to3X(x), z: y, y0: elev(s), col: theme.palette.primary });
    }
    const entMat = new THREE.MeshStandardMaterial({ color: 0xfff7d6, emissive: 0xfde68a, emissiveIntensity: 1.1, roughness: 0.3 });
    const portal = new THREE.Mesh(new THREE.TorusGeometry(26, 3.2, 8, 22, Math.PI), entMat);
    portal.position.set(to3X(r.entry.x), 3, r.entry.y + 4);
    this.tierGroups[t].add(portal);
    this.dyn.ramps.push({ r, entMat, bodyMat: entMat });
  }

  _finalizeOrnaments() {
    // Per-tier InstancedMeshes (added to tier groups) so tier culling also culls ornaments.
    const dummy = new THREE.Object3D();
    const Z = new THREE.Vector3(0, 0, 1);
    const c = new THREE.Color();
    const perTier = (items, make) => {
      const by = new Map();
      for (const it of items) { if (!by.has(it.t)) by.set(it.t, []); by.get(it.t).push(it); }
      for (const [t, list] of by) {
        const meshes = make(list);
        for (const m of meshes) { this.tierGroups[t].add(m); this.detailStats.drawCalls++; this.detailStats.instances += list.length; }
      }
    };
    const o = this._orn || { hoops: [], supports: [], leaves: [] };
    const hoopGeom = new THREE.TorusGeometry(1, 0.1, 3, 14);
    const glassGeom = new THREE.RingGeometry(0.74, 0.92, 14);
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.55, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false });
    perTier(o.hoops, (list) => {
      const hoop = new THREE.InstancedMesh(hoopGeom, this.mats.brass, list.length);
      const glass = new THREE.InstancedMesh(glassGeom, glassMat, list.length);
      list.forEach((h, i) => {
        dummy.position.copy(h.p);
        dummy.quaternion.setFromUnitVectors(Z, h.tan.clone().normalize());
        dummy.scale.set(h.r, h.r, h.r * 1.6);
        dummy.updateMatrix();
        hoop.setMatrixAt(i, dummy.matrix);
        glass.setMatrixAt(i, dummy.matrix);
        glass.setColorAt(i, c.set(h.col));
      });
      return [hoop, glass];
    });
    const colGeom = turnedColumnGeometry();
    perTier(o.supports, (list) => {
      const col = new THREE.InstancedMesh(colGeom, this.mats.brass, list.length);
      list.forEach((sp, i) => {
        dummy.position.set(sp.x, 0, sp.z);
        dummy.quaternion.identity();
        const w = sp.baluster ? 0.55 : 1;
        dummy.scale.set(w, Math.max(4, sp.h), w);
        dummy.updateMatrix();
        col.setMatrixAt(i, dummy.matrix);
      });
      return [col];
    });
    const leafGeom = new THREE.SphereGeometry(1, 5, 3);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, emissive: 0x1a2e05, roughness: 0.5 });
    perTier(o.leaves, (list) => {
      const leaf = new THREE.InstancedMesh(leafGeom, leafMat, list.length);
      list.forEach((lf, i) => {
        dummy.position.copy(lf.p);
        dummy.rotation.set(lf.a, lf.a * 0.7, 0);
        dummy.scale.set(3.2, 0.8, 1.6);
        dummy.updateMatrix();
        leaf.setMatrixAt(i, dummy.matrix);
      });
      return [leaf];
    });
    const nv = this._nave;
    if (nv) {
      const box = new THREE.BoxGeometry(40, 1, 12.6);
      box.translate(0, 0.5, 0);
      const treadMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.1 });
      const runGeom = new THREE.BoxGeometry(18, 0.8, 12.8);
      const runMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, emissive: 0x3b0a0a, emissiveIntensity: 0.4 });
      perTier(nv.treads, (list) => {
        const treads = new THREE.InstancedMesh(box, treadMat, list.length);
        const runner = new THREE.InstancedMesh(runGeom, runMat, list.length);
        list.forEach((tr, i) => {
          dummy.position.set(tr.x, 0, tr.z);
          dummy.quaternion.identity();
          dummy.scale.set(1, tr.h, 1);
          dummy.updateMatrix();
          treads.setMatrixAt(i, dummy.matrix);
          const AS = G.aisleStyle || {};
          treads.setColorAt(i, tr.alt ? c.set(AS.tread ? AS.tread[0] : 0xf5ecd9) : c.set(AS.tread ? AS.tread[1] : 0xe7d3a8));
          dummy.position.set(tr.x, tr.h + 0.4, tr.z);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          runner.setMatrixAt(i, dummy.matrix);
          runner.setColorAt(i, c.set(AS.runner ? AS.runner[i % 2] : (i % 2 ? 0xa3122a : 0xb91c1c)));
        });
        treads.receiveShadow = true;
        return [treads, runner];
      });
      const archGeom = new THREE.TorusGeometry(27, 2.4, 4, 14, Math.PI);
      const archGlassGeom = new THREE.TorusGeometry(23.5, 2.6, 3, 14, Math.PI);
      const archGlassMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.7, transparent: true, opacity: 0.75 });
      perTier(nv.arches, (list) => {
        const arch = new THREE.InstancedMesh(archGeom, this.mats.brass, list.length);
        const archGlass = new THREE.InstancedMesh(archGlassGeom, archGlassMat, list.length);
        list.forEach((a, i) => {
          dummy.position.set(a.x, a.y0, a.z);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1.35, 1);
          dummy.updateMatrix();
          arch.setMatrixAt(i, dummy.matrix);
          archGlass.setMatrixAt(i, dummy.matrix);
          archGlass.setColorAt(i, c.set((G.aisleStyle && G.aisleStyle.arch) || a.col));
        });
        return [arch, archGlass];
      });
    }
  }

  setTowerLit(peak) {
    // The tower lights up: reached tiers glow warm and bright; tiers above stay dim until you climb.
    this.towerPeak = peak;
    if (!this.deckMats) return;
    for (let t = 1; t <= 10; t++) {
      const m = this.deckMats[t];
      if (!m) continue;
      const lit = t <= peak;
      // genres that paint their own decks get neutral light (G.deckLight overrides): no cathedral-brown cast
      const DL = G.deckLight || (G.paintDeck ? { lit: [0xffffff, 0x5a5a5a, 0.6], unlit: [0xa3a3a3, 0x1f1f1f, 0.25] } : null);
      if (DL) {
        const v = lit ? DL.lit : DL.unlit;
        m.color.setHex(v[0]); m.emissive.setHex(v[1]); m.emissiveIntensity = v[2];
        // painted genre decks: matte, low environment reflection (the warm cathedral env otherwise hazes dark decks)
        m.envMapIntensity = G.deckEnv ?? 0.25; m.roughness = G.deckRough ?? 0.75; m.metalness = 0;
        continue;
      }
      m.color.setHex(lit ? 0xffffff : 0x8d7f73);
      m.emissiveIntensity = lit ? 0.66 : 0.14;
      m.emissive.setHex(lit ? 0x6a3c18 : 0x2a1a10);
    }
  }

  _takeParticle() {
    return this._pFree.length ? this._pFree.pop() : { kind: 'spark', x: 0, y: 0, zElev: 0, vx: 0, vy: 0, vz: 0, size: 3, color: '#fff', life: 1, decay: 1, rot: 0, vrot: 0 };
  }

  resetRings(rampId) {
    const list = this.ringRuns[rampId];
    if (!list) return;
    for (const rg of list) rg.collected = 0;
  }

  collectRing(rampId, idx) {
    const list = this.ringRuns[rampId];
    if (list && list[idx]) {
      list[idx].collected = 1;
      this.spawnSparks(list[idx].mesh.position.x + WORLD_W * 0.5, list[idx].mesh.position.z, '#fde047', 6, 140);
    }
  }

  warpShimmer(x, y) {
    this.spawnRing(x, y, 140, '#34d399', 5);
    this.spawnRing(x, y, 90, '#a7f3d0', 3.5);
    this.spawnConfetti(x, y, ['#34d399', '#a7f3d0', '#fde047', '#38bdf8'], 22);
    this.pulseEdge && this.pulseEdge('#34d399');
  }

  _syncDynamicObjects(t) {
    // Flippers
    for (const item of this.dyn.flippers) {
      item.pivot.rotation.y = -item.f.angle;
    }

    // Bumpers
    for (const item of this.dyn.bumpers) {
      const h = item.b.hit || 0;
      // genre-driven moving / hidden bumpers (zombie waves, defenders …)
      item.grp.visible = !item.b.off && !item.b.noMesh;
      item.grp.position.x = to3X(item.b.x); item.grp.position.z = item.b.y;
      if (item.springMesh) {
        // damped compress -> overshoot boing
        const bo = item.b.boing || 0;
        const k = bo * Math.cos((1 - bo) * 24);
        const sy = clamp(1 - k * 0.75, 0.3, 1.8);
        item.springMesh.scale.y = sy;
        item.top.position.y = (sy - 1) * 22;
        item.grp.scale.set(1 + h * 0.08, 1, 1 + h * 0.08);
        item.capMat.emissiveIntensity = 0.55 + h * 2.2;
        item.skirtMat.emissiveIntensity = 0.45 + h * 2.5;
        continue;
      }
      const sc = 1 + h * 0.14;
      item.grp.scale.set(sc, 1 - h * 0.08, sc);
      item.capMat.emissiveIntensity = 0.55 + h * 2.2;
      item.skirtMat.emissiveIntensity = 0.45 + h * 2.5;
    }

    // Slingshots
    for (const item of this.dyn.slingshots) {
      const fl = item.s.flash || 0;
      item.sMat.emissiveIntensity = 0.28 + fl * 1.8;
    }

    // Faceted Crystal Barriers
    for (const item of this.dyn.barriers) {
      item.grp.visible = !item.bar.broken;
      if (!item.bar.broken) {
        const hpRatio = item.bar.hp / Math.max(1, item.bar.maxHp);
        item.shardMat.emissiveIntensity = 1.08 + item.bar.flash * 2.4 + (1 - hpRatio) * 0.45 + (item.flashT || 0) * 2.4;
        item.shardMat.opacity = 0.72 + hpRatio * 0.22;
      }
    }

    // Drop Targets
    for (const item of this.dyn.dropTargets) {
      const targetY = item.dtObj.down ? -14 : 14;
      item.blade.position.y = lerp(item.blade.position.y, targetY, 0.28);
      item.bladeMat.emissiveIntensity = item.dtObj.down ? 0.15 : 0.85 + (item.dtObj.flash || 0) * 1.8;
    }

    // Spinners
    for (const item of this.dyn.spinners) {
      item.plate.rotation.x = item.sp.angle;
    }

    // Captive Balls
    for (const item of this.dyn.captiveBalls) {
      const cb = item.cb;
      const u = cb.s / cb.length;
      item.ballMesh.position.set(to3X(lerp(cb.x1, cb.x2, u)), 12, lerp(cb.y1, cb.y2, u));
      item.stopMat.emissiveIntensity = 0.75 + (cb.flash || 0) * 2.2;
    }

    // Bash Toys
    for (const item of this.dyn.bashToys) {
      const bt = item.bt;
      item.grp.visible = !bt.off && !bt.noMesh;
      item.grp.position.x = to3X(bt.x); item.grp.position.z = bt.y;
      const rec = bt.recoil || 0;
      const sc = 1 + rec * 0.18;
      item.mover.scale.set(sc, sc, sc);
      item.coreMat.emissiveIntensity = 0.85 + rec * 2.2;
      if (bt.cube) {
        // faces the camera (slight sway) so the ? always reads; pulses gold
        item.mover.rotation.y = Math.sin(t * 0.8) * 0.35;
        item.mover.rotation.x = -0.35;
        item.mover.rotation.z = 0;
        if (item.mover.userData.qMat) item.mover.userData.qMat.emissiveIntensity = 0.45 + 0.35 * (0.5 + 0.5 * Math.sin(t * 4)) + rec * 1.5;
        item.mover.position.y = item.mover.userData.cubeBaseY + Math.sin(t * 1.6) * 4 + rec * 10;
      } else if (bt.kind === 'bell') {
        item.mover.rotation.z = bt.swingAngle || Math.sin(t * 2.2) * 0.08;
      } else if (bt.kind === 'crown') {
        item.mover.rotation.y = t * 0.9;
      } else if (bt.kind === 'pedestal') {
        item.mover.rotation.y = t * 1.1;
      }
    }

    // Targets + Tier 8 Axe
    for (const item of this.dyn.targets) {
      if (item.isAxe) {
        item.mesh.rotation.y = t * 2.4;
      }
      if (item.organ) {
        const k = Math.max(0, 1 - (t - (item.tg.ringT ?? -9)) * 1.6);
        item.mat.emissiveIntensity = 0.05 + k * 1.4;
        item.mesh.position.y = k * 4;
        continue;
      }
      item.mat.emissiveIntensity = item.tg.lit ? 1.8 : 0.48;
    }

    // Ring run rings: spin, bob; collected rings shrink up and away, then re-arm
    for (const id in this.ringRuns) {
      const list = this.ringRuns[id];
      for (let i = 0; i < list.length; i++) {
        const rg = list[i];
        if (rg.collected > 0) {
          rg.collected = Math.max(0, rg.collected - 0.016);
          const k = rg.collected;
          rg.mesh.scale.setScalar(Math.max(0.01, 0.2 + k * 1.2));
          rg.mesh.rotation.y += 0.5;
          rg.mesh.position.y = rg.baseY + (1 - k) * 30;
          rg.mat.emissiveIntensity = 3.0 * k + 0.2;
        } else {
          rg.mesh.scale.setScalar(1);
          // spin-wobble in place, plane tipped toward the overhead camera so the gold ring always reads
          rg.mesh.rotation.x = -1.05;
          rg.mesh.rotation.y = Math.sin(t * 3.4 + rg.phase) * 0.9;
          rg.mesh.position.y = rg.baseY + Math.sin(t * 2.4 + rg.phase) * 1.6;
          rg.mat.emissiveIntensity = 1.0 + Math.sin(t * 5 + rg.phase) * 0.25;
        }
      }
    }
    if (this.dyn.warpLips) {
      for (const lm of this.dyn.warpLips) lm.emissiveIntensity = 1.4 + Math.sin(t * 3.2) * 0.5;
    }

    // Gears
    for (const item of this.dyn.gears) {
      item.mesh.rotation.y = t * (item.g.omega || 0.6);
    }

    // MagWells
    for (const item of this.dyn.magWells) {
      const pulse = 0.85 + 0.35 * Math.sin(t * 4.2 + item.mw.tier);
      item.ring.scale.set(pulse, pulse, pulse);
      item.mwMat.emissiveIntensity = 0.7 + 0.5 * Math.sin(t * 5);
    }

    // Rollovers
    for (const item of this.dyn.rollovers) {
      item.roMat.emissiveIntensity = item.ro.lit ? 1.85 : 0.25;
      if (item.flame) {
        const k = Math.max(0, 1 - (t - (item.ro.flareT ?? -9)) * 0.9);
        const f = 0.85 + 0.15 * Math.sin(t * 17 + item.ro.x) + k * 1.6;
        item.flame.scale.set(1 + k * 0.6, f, 1 + k * 0.6);
        item.flame.material.color.setHex(k > 0.05 ? 0xfff1a8 : 0xffb347);
      }
    }

    // Kickbacks
    for (const item of this.dyn.kickbacks) {
      const kb = item.kb;
      item.head.position.z = item.baseZ - (kb.flash || 0) * 26;
      item.plungerMat.emissiveIntensity = kb.lit ? 1.65 : 0.25;
    }

    // Retractable Center Saver Posts
    for (const item of this.dyn.saverPosts) {
      const sp = item.sp;
      const targetY = sp.active ? 11 : -24;
      item.post.position.y = lerp(item.post.position.y, targetY, 0.24);
      const warnBlink = sp.active && sp.timer > 0 && sp.timer < 3.5 && Math.sin(t * 16) > 0;
      item.spMat.emissiveIntensity = sp.active ? (warnBlink ? 2.6 : 1.45) : 0.1;
    }

    // Diverters
    for (const item of this.dyn.diverters) {
      const targetRot = item.dv.state ? 0.58 : -0.22;
      item.pivot.rotation.y = lerp(item.pivot.rotation.y, targetRot, 0.25);
    }

    // VUK Saucers
    for (const item of this.dyn.saucers) {
      const cool = item.s.cooldown > 0;
      item.glowMat.emissiveIntensity = cool ? 2.2 : 0.8 + 0.35 * Math.sin(t * 4.2 + item.s.tier);
    }

    // Ramps (highlight emerald when barrier unlocked)
    for (const item of this.dyn.ramps) {
      const r = item.r;
      const bar = r.requiresBarrier ? this.phys.barrierByTier[r.tier] : null;
      const sealed = bar && !bar.broken;
      item.entMat.emissiveIntensity = sealed ? 0.55 + 0.25 * Math.sin(t * 4) : 1.55;
      item.bodyMat.emissiveIntensity = sealed ? 0.18 : 0.38;
    }

    // Tunnels
    for (const item of this.dyn.tunnels) {
      const p = 0.65 + 0.35 * Math.sin(t * 3.5);
      item.rimMat.emissiveIntensity = 0.8 + p * 0.6;
      item.tracerMat.emissiveIntensity = 0.5 + p * 0.4;
    }

    // Inserts
    const ballSaveOn = Boolean(window.__SOLARIS_BALL_SAVE__);
    for (const item of this.dyn.inserts) {
      const ins = item.ins;
      let bright = 0.42;
      if (ins.refKickback) {
        bright = ins.refKickback.lit ? 1.55 + 0.4 * Math.sin(t * 6) : 0.18;
      } else if (ins.refBarrier) {
        bright = ins.refBarrier.broken ? 1.5 : 0.45 + 0.25 * Math.sin(t * 3);
      } else if (ins.refSaverTier) {
        const sp = this.phys.saverByTier[ins.refSaverTier];
        bright = sp && sp.active ? 1.65 : 0.18;
      } else if (ins.isBallSave) {
        bright = ballSaveOn ? 1.85 * (0.65 + 0.35 * Math.sin(t * 10)) : 0.14;
      } else {
        bright = 0.55 + 0.3 * Math.sin(t * 3 + ins.y * 0.01);
      }
      item.mat.emissiveIntensity = bright;
    }

    // Plunger Compression
    if (this.plungerRig) {
      const c = this.phys.plungerCharge || 0;
      this.plungerRig.group.position.z = this.plungerRig.baseZ + c * 34;
      for (let i = 0; i < this.plungerRig.springRings.length; i++) {
        this.plungerRig.springRings[i].position.z = 18 + i * (7 - c * 4.2);
      }
    }

    // Active Pinballs + Dynamic PointLights
    const balls = this.phys.balls;
    for (let i = 0; i < this.ballPool.length; i++) {
      const slot = this.ballPool[i];
      if (i < balls.length) {
        const b = balls[i];
        slot.mesh.visible = true;
        let elevY;
        if (b.tunnelState || b.z < -0.4) {
          elevY = 3.2;
          slot.mat.emissive.setHex(0xf59e0b);
          slot.mat.emissiveIntensity = 0.55;
        } else if (b.saucerState) {
          elevY = 5.5;
          slot.mat.emissive.setHex(0x34d399);
          slot.mat.emissiveIntensity = 0.45;
        } else {
          elevY = 12 + Math.max(0, b.z) * BALL_ELEV_SCALE + (b.loopLift || 0);
          if (this.starShimmer) {
            slot.mat.emissive.setHSL((t * 1.4 + i * 0.33) % 1, 1, 0.55);
            slot.mat.emissiveIntensity = 0.7;
          } else {
            slot.mat.emissive.setHex(b.isBonus ? 0xf59e0b : 0x000000);
            slot.mat.emissiveIntensity = b.isBonus ? 0.25 : 0;
          }
        }
        slot.mesh.position.set(to3X(b.x), elevY, b.y);
        slot.mesh.rotation.x += b.vy * 0.002;
        slot.mesh.rotation.z -= b.vx * 0.002;

        // Star shimmer: rainbow trail on every ball during Crown Multiball (recycled particle objects)
        if (this.starShimmer && !b.tunnelState && this.particles.length < 205) {
          const p = this._takeParticle();
          p.kind = (this._rainbowIdx % 3) ? 'star' : 'spark'; p.x = b.x; p.y = b.y; p.zElev = elevY + 4;
          p.vx = -b.vx * 0.03 + (Math.random() - 0.5) * 40; p.vy = -b.vy * 0.03 + (Math.random() - 0.5) * 40; p.vz = 10;
          p.size = p.kind === 'star' ? 1.0 : 3.8; p.color = RAINBOW[(this._rainbowIdx = (this._rainbowIdx + 1) % RAINBOW.length)];
          p.rot = Math.random() * 6.28; p.vrot = 4;
          p.life = 1.0; p.decay = 1.9;
          this.particles.push(p);
        }
        // Golden comet trail while the ball is moving fast on the deck
        const spd = Math.hypot(b.vx, b.vy);
        if (spd > 640 && !b.tunnelState && !b.saucerState && this.particles.length < 205 && Math.random() < 0.6) {
          this.particles.push({
            kind: 'spark',
            x: b.x, y: b.y,
            zElev: 13,
            vx: -b.vx * 0.05,
            vy: -b.vy * 0.05,
            vz: 4,
            size: 3.4,
            color: b.isBonus ? '#fbbf24' : '#fde68a',
            life: 0.85,
            decay: 4.4,
          });
        }

        // Subtle sunlit ground ring for rapid high-altitude height readability
        slot.halo.visible = !b.tunnelState && !b.saucerState;
        slot.halo.position.set(to3X(b.x), 1.4, b.y);
        slot.halo.material.color.setHex(b.z > 0.35 ? 0x38bdf8 : 0xfde047);
        slot.halo.material.opacity = b.z > 0.35 ? 0.55 : 0.35;
      } else {
        slot.mesh.visible = false;
        slot.halo.visible = false;
      }
    }

    for (let i = 0; i < this.ballLights.length; i++) {
      const pl = this.ballLights[i];
      if (i < balls.length) {
        const b = balls[i];
        pl.visible = true;
        pl.position.set(to3X(b.x), 36 + Math.max(0, b.z) * BALL_ELEV_SCALE, b.y);
      } else {
        pl.visible = false;
      }
    }

    // 3D Particles (stars go to the star billboard pool; everything else to the octahedron pool)
    let pi = 0, si = 0;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.kind === 'star') {
        if (si >= this.starPool.length) continue;
        const slot = this.starPool[si++];
        slot.mesh.visible = true;
        slot.mesh.position.set(to3X(p.x), p.zElev || 20, p.y);
        slot.mesh.quaternion.copy(this.camera.quaternion);
        slot.mesh.rotateZ(p.rot + (1 - p.life) * p.vrot);
        const s = 0.6 + 0.9 * Math.max(0.15, p.life);
        slot.mesh.scale.set(s, s, s);
        slot.mat.color.set(p.color);
        slot.mat.opacity = clamp(p.life * 1.2, 0, 1);
        continue;
      }
      if (pi >= this.particlePool.length) continue;
      const slot = this.particlePool[pi++];
      slot.mesh.visible = true;
      slot.mesh.position.set(to3X(p.x), p.zElev || 20, p.y);
      const s = (p.size / 3.2) * Math.max(0.15, p.life);
      slot.mesh.scale.set(s, s, s);
      if (p.kind === 'shard') slot.mesh.rotation.set(p.rot, p.rot * 0.7, 0);
      slot.mat.color.set(p.color);
      slot.mat.opacity = clamp(p.life, 0, 1);
    }
    for (; pi < this.particlePool.length; pi++) this.particlePool[pi].mesh.visible = false;
    for (; si < this.starPool.length; si++) this.starPool[si].mesh.visible = false;

    // 3D Shockwave Rings
    for (let i = 0; i < this.ringPool.length; i++) {
      const slot = this.ringPool[i];
      if (i < this.rings.length) {
        const rg = this.rings[i];
        slot.mesh.visible = true;
        slot.mesh.position.set(to3X(rg.x), 3, rg.y);
        slot.mesh.scale.set(rg.r, 1, rg.r);
        slot.mat.color.set(rg.color);
        slot.mat.opacity = clamp(rg.life * 0.9, 0, 1);
      } else {
        slot.mesh.visible = false;
      }
    }

    // Floating sunlit cathedral dust motes
    const attr = this.moteGeom.attributes.position;
    for (let i = 0; i < this.dustMotes.length; i++) {
      const m = this.dustMotes[i];
      attr.setXYZ(i, to3X(m.x + Math.sin(m.wobble) * 14), m.yAlt, m.y);
    }
    attr.needsUpdate = true;
  }

  _renderPopupsOverlay() {
    if (!this.fxCtx) return;
    const ctx = this.fxCtx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.cssW, this.cssH);
    if (this.popups.length === 0) return;

    const proj = new THREE.Vector3();
    for (const pp of this.popups) {
      proj.set(to3X(pp.x), 28, pp.y).project(this.camera);
      if (proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * this.cssW;
      const sy = (-proj.y * 0.5 + 0.5) * this.cssH;
      if (sx < -60 || sx > this.cssW + 60 || sy < -40 || sy > this.cssH + 40) continue;

      ctx.save();
      ctx.globalAlpha = clamp(pp.life, 0, 1);
      ctx.font = pp.big ? '800 18px "JetBrains Mono", monospace' : '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(18, 8, 3, 0.9)';
      ctx.strokeText(pp.text, sx, sy);
      ctx.fillStyle = pp.color || '#fde047';
      ctx.fillText(pp.text, sx, sy);
      ctx.restore();
    }
  }

  render() {
    const t = this.phys.time;
    const aspect = this.cssW / Math.max(1, this.cssH);

    // Responsive 3D distance ensuring full playfield width [-314..+314] stays visible at bottom edge
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(FOV_DEG * 0.5));
    const denomBot = Math.cos(TILT_RAD) + tanHalf * Math.sin(TILT_RAD);
    const distForWidth = (314 * denomBot) / (Math.cos(TILT_RAD) * tanHalf * aspect);
    const camDist = Math.max(distForWidth, 1280);

    this.lookZ = this.camY + this.viewWorldH * 0.54;
    const shakeX = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const shakeZ = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;

    // Wide shot (the resting state) …
    let px = shakeX, py = camDist * Math.cos(TILT_RAD), pz = this.lookZ + camDist * Math.sin(TILT_RAD) + shakeZ;
    let lx = shakeX * 0.4, ly = 0, lz = this.lookZ + shakeZ * 0.4;
    let fov = FOV_DEG;
    // … impact push-in: slide ~55% of the way toward the event, look straight at it
    const pe = this.cinePush * this.cinePush * (3 - 2 * this.cinePush);
    if (pe > 0.001) {
      const tx = to3X(this.cinePushX), tz = this.cinePushY;
      px = lerp(px, tx * 0.6, pe * 0.55); py = lerp(py, 260, pe * 0.55); pz = lerp(pz, tz + 330, pe * 0.55);
      lx = lerp(lx, tx, pe); lz = lerp(lz, tz, pe);
    }
    // … over-the-shoulder ride shot: behind & above the ball, looking down the rail ahead
    const e = this.cineBlend * this.cineBlend * (3 - 2 * this.cineBlend);
    if (e > 0.001 && this.cineBX !== undefined) {
      const dx = this.cineDirX, dz = this.cineDirZ;
      const sx = -dz, sz = dx; // shoulder offset to the side
      const cx = clamp(this.cineBX - dx * 120 + sx * 26, -330, 330);
      const cy = Math.max(60, this.cineBY + 74);
      const cz = this.cineBZ - dz * 120 + sz * 26;
      px = lerp(px, cx, e); py = lerp(py, cy, e); pz = lerp(pz, cz, e);
      lx = lerp(lx, this.cineBX + dx * 190, e); ly = lerp(ly, this.cineBY - 6, e); lz = lerp(lz, this.cineBZ + dz * 190, e);
      fov = lerp(FOV_DEG, 64, e);
      // keep the lights & tier culling centred on what the ride camera sees
      this.lookZ = lerp(this.lookZ, this.cineBZ + dz * 260, e);
    }
    this.camera.position.set(px, py, pz);
    this.camera.lookAt(lx, ly, lz);

    // FOV punch on climbs & shatters
    const targetFov = fov + this.fovKick;
    if (Math.abs(targetFov - this.camera.fov) > 0.01) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }

    // Sunbeam surge + gentle breathing on big events
    const beamOp = 0.062 + this.beamBoost * 0.085;
    for (const sb of this.dyn.sunbeams) {
      if (G.sunbeams === false) { sb.mesh.visible = false; continue; }
      if (G.sunbeamColor && !sb._tinted) { sb.mat.color.set(G.sunbeamColor); sb._tinted = true; }
      sb.mat.opacity = beamOp + 0.010 * Math.sin(t * 0.8 + sb.phase);
    }
    this.sunLight.intensity = (this._sunBase ?? 2.3) + this.beamBoost * 0.55;
    this.tierGlowLight.intensity = 1.9 + this.beamBoost * 2.4;

    // Game-start sunbeam sweep travelling up the tower
    if (this.sweepMesh) {
      if (this.sweepT > 0) {
        const prog = 1 - this.sweepT / this.sweepDur;
        this.sweepMesh.visible = true;
        this.sweepMesh.position.set(-20, 130, this.lookZ - 620 + prog * 2100);
        this.sweepMesh.material.opacity = Math.sin(prog * Math.PI) * 0.15;
      } else {
        this.sweepMesh.visible = false;
      }
    }

    // candle flame flicker on the tiers in view (instanced, no allocations)
    if (this.detailLayer) {
      const vz = this.lookZ;
      this.detailLayer.flicker(t, clamp(yToTier(vz + 700), 1, 10), clamp(yToTier(Math.max(0, vz - 700)), 1, 10));
    }
    // summit climax: tier 10 deck breathes gold while the timer runs
    if (this.deckMats && this.deckMats[10] && this.towerPeak >= 10) {
      this.deckMats[10].emissiveIntensity = 0.66 + (this.summitGlow ? 0.35 * (0.5 + 0.5 * Math.sin(t * 6)) : 0);
    }

    // Track directional sun + rim + tier light to current camera slice
    this.sunLight.position.set(160, 820, this.lookZ - 260);
    this.sunLight.target.position.set(0, 0, this.lookZ);
    this.rimLight.position.set(-220, 420, this.lookZ + 320);

    const centerTier = clamp(yToTier(this.lookZ), 1, 10);
    const theme = TIER_THEMES[centerTier - 1];
    this.tierGlowLight.color.set(theme ? theme.palette.primary : '#f59e0b');
    this.tierGlowLight.position.set(0, 210, this.lookZ - 120);

    // Visibility-cull off-screen tiers so only ~3 tiers submit draw calls
    const visMin = clamp(yToTier(this.lookZ + 900) - 1, 1, 10);
    const visMax = clamp(yToTier(Math.max(0, this.lookZ - 950)) + 1, 1, 10);
    for (let k = 1; k <= 10; k++) {
      this.tierGroups[k].visible = k >= visMin && k <= visMax;
    }

    this._syncDynamicObjects(t);
    if (G.update) G.update(this, t, THREE);
    this.renderer.render(this.scene, this.camera);
    this._renderPopupsOverlay();
  }
}
