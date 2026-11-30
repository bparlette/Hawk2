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
    // BARREL FALLS: cinematic drop-shot state (game drives dropZoomTarget)
    this.dropZoom = 0;
    this.dropZoomTarget = 0;
    this.fallsRibbons = [];

    // Effect state (preserved API)
    this.particles = [];
    this.rings = [];
    this.popups = [];
    this.dustMotes = [];
    for (let i = 0; i < 85; i++) {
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
    this.renderer.setClearColor(0x06222e, 1);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x0a2e3a, 0.00019);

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

  _deckTexture(t) {
    // BARREL FALLS: fully procedural river deck art — current streaks running
    // downstream, plunge-pool foam at the top (below the last falls), churn at
    // the lip (bottom), rocky banks. Seeded per tier. Canvas top = tier top.
    let seed = 987123 + t * 104729;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const WATER = {
      1: ['#c97b2d', '#8a4b12'], 2: ['#12809e', '#0a4a63'], 3: ['#1d4ed8', '#0a1e4a'],
      4: ['#5b7d99', '#22384c'], 5: ['#2563eb', '#172554'], 6: ['#4d7c0f', '#243a06'],
      7: ['#3d6a8f', '#1d3448'], 8: ['#0f766e', '#063f3a'], 9: ['#1577a8', '#083a5c'],
      10: ['#1d9e6a', '#0b3d2c'],
    };
    const c = document.createElement('canvas');
    c.width = 600; c.height = 920;
    const g = c.getContext('2d');
    const [wTop, wBot] = WATER[t] || WATER[9];
    const grad = g.createLinearGradient(0, 0, 0, 920);
    grad.addColorStop(0, wTop);
    grad.addColorStop(1, wBot);
    g.fillStyle = grad;
    g.fillRect(0, 0, 600, 920);

    // Deep patches
    for (let i = 0; i < 24; i++) {
      g.fillStyle = `rgba(4, 16, 22, ${0.08 + rnd() * 0.12})`;
      g.beginPath();
      g.ellipse(rnd() * 600, rnd() * 920, 30 + rnd() * 85, 18 + rnd() * 48, rnd() * 3, 0, Math.PI * 2);
      g.fill();
    }
    // Current streaks flowing DOWN (toward the falls at the bottom)
    const streaks = t === 1 ? 46 : 130;
    for (let i = 0; i < streaks; i++) {
      const x = 30 + rnd() * 540;
      const y0 = rnd() * 920;
      const len = 60 + rnd() * 260;
      g.strokeStyle = `rgba(200, 240, 250, ${0.05 + rnd() * 0.10})`;
      g.lineWidth = 1 + rnd() * 2.6;
      g.beginPath();
      g.moveTo(x, y0);
      g.quadraticCurveTo(x + (rnd() - 0.5) * 20, y0 + len * 0.5, x + (rnd() - 0.5) * 10, y0 + len);
      g.stroke();
    }
    // Rocky / sandy banks along both edges (dressing, out of the channel)
    for (const side of [0, 1]) {
      for (let i = 0; i < 40; i++) {
        const cxp = side === 0 ? rnd() * 76 - 12 : 536 + rnd() * 76;
        const cyp = rnd() * 920;
        const r = 11 + rnd() * 30;
        g.fillStyle = '#2c3438';
        g.beginPath(); g.arc(cxp, cyp, r, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(150, 165, 160, 0.32)';
        g.beginPath(); g.arc(cxp - r * 0.3, cyp - r * 0.35, r * 0.55, 0, Math.PI * 2); g.fill();
      }
      // Grass tufts on the banks
      for (let i = 0; i < 26; i++) {
        const gx = side === 0 ? 6 + rnd() * 52 : 542 + rnd() * 52;
        const gy = rnd() * 920;
        g.strokeStyle = `rgba(${70 + rnd() * 40}, ${140 + rnd() * 50}, 60, 0.6)`;
        g.lineWidth = 2;
        for (let b = -1; b <= 1; b++) {
          g.beginPath();
          g.moveTo(gx, gy);
          g.quadraticCurveTo(gx + b * 5, gy - 9, gx + b * 9, gy - 13 - rnd() * 7);
          g.stroke();
        }
      }
    }
    // Mid-stream boulders on the shoulders of the channel
    for (let i = 0; i < 10; i++) {
      const cxp = (rnd() < 0.5 ? 92 + rnd() * 84 : 396 + rnd() * 84);
      const cyp = 110 + rnd() * 700;
      const r = 9 + rnd() * 19;
      g.fillStyle = '#31393e';
      g.beginPath(); g.arc(cxp, cyp, r, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(160, 175, 180, 0.3)';
      g.beginPath(); g.arc(cxp - r * 0.3, cyp - r * 0.35, r * 0.5, 0, Math.PI * 2); g.fill();
    }
    // Plunge-pool foam at the TOP (the pool below the previous falls, jam at y≈56)
    const foamTop = g.createLinearGradient(0, 0, 0, 150);
    foamTop.addColorStop(0, 'rgba(255,255,255,0.30)');
    foamTop.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = foamTop;
    g.fillRect(150, 0, 300, 150);
    for (let i = 0; i < 240; i++) {
      const fx = 190 + rnd() * 220;
      const fy = 6 + Math.pow(rnd(), 1.5) * 130;
      g.fillStyle = `rgba(255, 255, 255, ${0.12 + rnd() * 0.30})`;
      g.beginPath();
      g.ellipse(fx, fy, 2 + rnd() * 8, 1.2 + rnd() * 3.6, 0, 0, Math.PI * 2);
      g.fill();
    }
    // Churn at the LIP (bottom edge — the next falls is right below)
    if (t > 1) {
      const foamBot = g.createLinearGradient(0, 760, 0, 920);
      foamBot.addColorStop(0, 'rgba(255,255,255,0)');
      foamBot.addColorStop(1, 'rgba(255,255,255,0.34)');
      g.fillStyle = foamBot;
      g.fillRect(120, 760, 360, 160);
      for (let i = 0; i < 200; i++) {
        const fx = 170 + rnd() * 260;
        const fy = 920 - Math.pow(rnd(), 1.7) * 130;
        g.fillStyle = `rgba(255, 255, 255, ${0.10 + rnd() * 0.30})`;
        g.beginPath();
        g.ellipse(fx, fy, 2 + rnd() * 7, 1.2 + rnd() * 3.2, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
    // Rainbow in the mist (tier 5) and a faint dawn arc over the lake (tier 1)
    if (t === 5 || t === 1) {
      const bands = ['255,90,90', '255,170,60', '255,235,120', '110,230,140', '90,170,255'];
      bands.forEach((rgb, i) => {
        g.strokeStyle = `rgba(${rgb}, ${t === 1 ? 0.10 : 0.14})`;
        g.lineWidth = 11;
        g.beginPath();
        g.arc(286, t === 1 ? 120 : 210, 120 + i * 12, Math.PI * 1.08, Math.PI * 1.92);
        g.stroke();
      });
    }
    // Dawn Lake dressing: lily pads + sun glints, calm water
    if (t === 1) {
      for (let i = 0; i < 12; i++) {
        g.fillStyle = 'rgba(64, 128, 46, 0.85)';
        g.beginPath();
        g.ellipse(70 + rnd() * 460, 90 + rnd() * 740, 12 + rnd() * 13, 8 + rnd() * 7, rnd() * 3, 0, Math.PI * 2);
        g.fill();
      }
      for (let i = 0; i < 90; i++) {
        g.fillStyle = `rgba(255, 226, 150, ${0.20 + rnd() * 0.4})`;
        g.beginPath();
        g.arc(rnd() * 600, rnd() * 920, 1 + rnd() * 1.9, 0, Math.PI * 2);
        g.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  _fallsTexture() {
    // Streaky falling-water ribbon texture (transparent, animated by offset)
    const c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 128, 256);
    let seed = 424243;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 46; i++) {
      const x = rnd() * 128;
      const w = 1.5 + rnd() * 4;
      const grad = g.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, `rgba(230, 248, 255, ${0.10 + rnd() * 0.22})`);
      grad.addColorStop(1, `rgba(230, 248, 255, ${0.25 + rnd() * 0.3})`);
      g.fillStyle = grad;
      g.fillRect(x, 0, w, 256);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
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
      const tex = this._deckTexture(t);

      const mat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: tex,
        emissive: new THREE.Color(0x522e14),
        emissiveMap: tex,
        emissiveIntensity: 0.52,
        roughness: 0.42,
        metalness: 0.08,
      });
      const deck = new THREE.Mesh(deckGeom, mat);
      deck.rotation.x = -Math.PI * 0.5;
      deck.position.set(0, 0, top + TIER_H * 0.5);
      deck.receiveShadow = true;
      this.tierGroups[t].add(deck);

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

      // BARREL FALLS: the waterfall ribbon pouring into this tier's plunge
      // pool (every tier except the Headwaters has a falls at its head)
      if (t < 10) {
        const fTex = this._fallsTexture();
        const fMat = new THREE.MeshBasicMaterial({
          map: fTex, transparent: true, opacity: 0.62,
          depthWrite: false, side: THREE.DoubleSide,
        });
        const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(116, 168), fMat);
        ribbon.rotation.x = -Math.PI * 0.30;
        ribbon.position.set(to3X(PLAYFIELD_CX), 44, top + 18);
        this.tierGroups[t].add(ribbon);
        this.fallsRibbons.push({ tex: fTex, mat: fMat, phase: t * 1.7 });

        const foam = new THREE.Mesh(
          new THREE.CircleGeometry(64, 24),
          new THREE.MeshBasicMaterial({ color: 0xeaf7ff, transparent: true, opacity: 0.30, depthWrite: false })
        );
        foam.rotation.x = -Math.PI * 0.5;
        foam.scale.set(1, 0.55, 1);
        foam.position.set(to3X(PLAYFIELD_CX), 1.6, top + 128);
        this.tierGroups[t].add(foam);
        this.fallsRibbons.push({ tex: null, mat: foam.material, phase: t * 2.3, foam: true });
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

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.42, b.r * 0.56, 22, 16), this.mats.brass);
      stem.position.y = 22;
      stem.castShadow = true;
      grp.add(stem);

      const capMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.55,
        metalness: 0.22,
        roughness: 0.16,
      });
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.85, b.r * 1.02, 10, 24), capMat);
      cap.position.y = 36;
      cap.castShadow = true;
      grp.add(cap);

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(b.r * 0.62, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
        this.mats.brass
      );
      dome.position.y = 39;
      grp.add(dome);

      this.tierGroups[t].add(grp);
      this.dyn.bumpers.push({ b, grp, capMat, skirtMat });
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
    for (const r of m.ramps) {
      const t = clamp(r.tier, 1, 10);
      const col = new THREE.Color(r.color);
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
          const railTube = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 28, 2.1, 8, false),
            this.mats.brass
          );
          railTube.castShadow = true;
          this.tierGroups[t].add(railTube);
        }
      }

      // Chrome stanchion legs supporting elevated ramp from playfield deck
      for (let i = 3; i < pts3.length - 1; i += 5) {
        const p = pts3[i];
        if (p.y < 14) continue;
        const legH = r.isGlassTube ? p.y - r.halfWidth * 0.85 : p.y;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, legH, 8), this.mats.chrome);
        leg.position.set(p.x, legH * 0.5, p.z);
        leg.castShadow = true;
        this.tierGroups[t].add(leg);

        const foot = new THREE.Mesh(new THREE.CylinderGeometry(5, 6, 3, 10), this.mats.darkRubber);
        foot.position.set(p.x, 1.5, p.z);
        this.tierGroups[t].add(foot);
      }

      // Glowing Entrance Arch Portal
      const entCol = new THREE.Color(r.glow || r.color);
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

      for (const sgn of [-1, 1]) {
        const rPts = pts3.map((p, i) =>
          new THREE.Vector3(p.x + rights[i].x * 11 * sgn, p.y + 3, p.z + rights[i].z * 11 * sgn)
        );
        const rail = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rPts), Math.max(24, rPts.length * 2), 2.3, 8, false),
          wireMat
        );
        rail.castShadow = true;
        this.tierGroups[t].add(rail);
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
          const post = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, p.y - 3, 8), this.mats.chrome);
          post.position.set(p.x, (p.y - 3) * 0.5, p.z);
          post.castShadow = true;
          this.tierGroups[t].add(post);
        }
      }
    }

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
      this.dyn.rollovers.push({ ro, roMat });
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
    // BARREL FALLS: the "ball" is a wooden barrel with a daredevil rider.
    this.ballPool = [];
    // Procedural barrel wood: vertical staves + two dark iron bands
    const woodC = document.createElement('canvas');
    woodC.width = 256; woodC.height = 128;
    const wg = woodC.getContext('2d');
    wg.fillStyle = '#8a5a28';
    wg.fillRect(0, 0, 256, 128);
    for (let sIdx = 0; sIdx < 8; sIdx++) {
      wg.fillStyle = sIdx % 2 ? '#96652f' : '#7d5023';
      wg.fillRect(sIdx * 32, 0, 32, 128);
      wg.fillStyle = 'rgba(40, 20, 6, 0.55)';
      wg.fillRect(sIdx * 32, 0, 2, 128);
      wg.fillStyle = 'rgba(255, 220, 160, 0.10)';
      wg.fillRect(sIdx * 32 + 5, 0, 7, 128);
    }
    wg.fillStyle = '#2b2f33';
    wg.fillRect(0, 14, 256, 11);
    wg.fillRect(0, 103, 256, 11);
    wg.fillStyle = 'rgba(200, 210, 220, 0.35)';
    wg.fillRect(0, 14, 256, 3);
    wg.fillRect(0, 103, 256, 3);
    const woodTex = new THREE.CanvasTexture(woodC);
    woodTex.colorSpace = THREE.SRGBColorSpace;
    woodTex.wrapS = THREE.RepeatWrapping;

    const barrelGeom = new THREE.CylinderGeometry(13.5, 13.5, 22, 16);
    barrelGeom.rotateZ(Math.PI * 0.5); // axle along X so rotation.x rolls it downstream
    const headGeom = new THREE.SphereGeometry(7.6, 14, 12);
    const capGeom = new THREE.SphereGeometry(8.1, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.52);
    const armGeom = new THREE.BoxGeometry(3.2, 11, 3.2);
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf2c29b, roughness: 0.65 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0xd7263d, roughness: 0.5 });
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x2456c8, roughness: 0.6 });

    for (let i = 0; i < 6; i++) {
      const mat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72, metalness: 0.05 });
      const mesh = new THREE.Group();
      const barrel = new THREE.Mesh(barrelGeom, mat);
      barrel.castShadow = true;
      mesh.add(barrel);
      const rider = new THREE.Group();
      const head = new THREE.Mesh(headGeom, skinMat);
      head.position.y = 4.5;
      head.castShadow = true;
      rider.add(head);
      const cap = new THREE.Mesh(capGeom, capMat);
      cap.position.y = 5.6;
      rider.add(cap);
      for (const sx of [-1, 1]) {
        const arm = new THREE.Mesh(armGeom, suitMat);
        arm.position.set(sx * 8.6, -1.5, 0);
        arm.rotation.z = sx * 0.85;
        rider.add(arm);
      }
      rider.position.y = 13.5;
      mesh.add(rider);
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
      this.ballPool.push({ mesh, mat, halo, rider });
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
    for (const r of this.fallsRibbons) {
      if (r.tex) r.tex.offset.y -= dt * 1.55;
      if (r.foam) r.mat.opacity = 0.22 + 0.10 * Math.sin(this.phys.time * 2.2 + r.phase);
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
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pp = this.popups[i];
      pp.y -= 36 * dt;
      pp.life -= dt * 1.05;
      if (pp.life <= 0) this.popups.splice(i, 1);
    }
  }

  _syncDynamicObjects(t) {
    // Flippers
    for (const item of this.dyn.flippers) {
      item.pivot.rotation.y = -item.f.angle;
    }

    // Bumpers
    for (const item of this.dyn.bumpers) {
      const h = item.b.hit || 0;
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
      const rec = bt.recoil || 0;
      const sc = 1 + rec * 0.18;
      item.mover.scale.set(sc, sc, sc);
      item.coreMat.emissiveIntensity = 0.85 + rec * 2.2;
      if (bt.kind === 'bell') {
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
      item.mat.emissiveIntensity = item.tg.lit ? 1.8 : 0.48;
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
          elevY = 12 + Math.max(0, b.z) * BALL_ELEV_SCALE;
          slot.mat.emissive.setHex(b.isBonus ? 0xf59e0b : 0x000000);
          slot.mat.emissiveIntensity = b.isBonus ? 0.25 : 0;
        }
        slot.mesh.position.set(to3X(b.x), elevY, b.y);
        // Barrel roll: spins downstream with vy; a rock BONK (b.spinT) whirls it
        slot.mesh.rotation.x += b.spinT > 0 ? 0.55 : b.vy * 0.0022;
        slot.mesh.rotation.z = THREE.MathUtils.clamp(-b.vx * 0.0007, -0.3, 0.3);
        if (slot.rider) {
          slot.rider.position.y = 13.5 + Math.sin(t * 7 + i * 2.1) * (b.spinT > 0 ? 2.6 : 0.8);
          slot.rider.rotation.z = b.spinT > 0 ? Math.sin(t * 31 + i) * 0.45 : Math.sin(t * 3.1 + i) * 0.06;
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

    // 3D Particles
    for (let i = 0; i < this.particlePool.length; i++) {
      const slot = this.particlePool[i];
      if (i < this.particles.length) {
        const p = this.particles[i];
        slot.mesh.visible = true;
        slot.mesh.position.set(to3X(p.x), p.zElev || 20, p.y);
        const s = (p.size / 3.2) * Math.max(0.15, p.life);
        slot.mesh.scale.set(s, s, s);
        if (p.kind === 'shard') slot.mesh.rotation.set(p.rot, p.rot * 0.7, 0);
        slot.mat.color.set(p.color);
        slot.mat.opacity = clamp(p.life, 0, 1);
      } else {
        slot.mesh.visible = false;
      }
    }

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
    const camDistWide = Math.max(distForWidth, 1280);

    // BARREL FALLS drop shot: ease toward an over-the-shoulder plunge view —
    // closer, flatter angle, look locked onto the barrel with the pool below.
    this.dropZoom = lerp(this.dropZoom || 0, this.dropZoomTarget || 0, 0.075);
    const dz = this.dropZoom;
    const camDist = camDistWide * (1 - 0.36 * dz);
    const tilt = TILT_RAD * (1 - 0.40 * dz);

    this.lookZ = this.camY + this.viewWorldH * 0.54;
    if (dz > 0.01 && this.phys.balls.length > 0) {
      const b = this.phys.balls[0];
      this.lookZ = lerp(this.lookZ, b.y + 130, dz);
    }
    const shakeX = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;
    const shakeZ = this.shake > 0 ? (Math.random() - 0.5) * this.shake : 0;

    this.camera.position.set(
      shakeX,
      camDist * Math.cos(tilt),
      this.lookZ + camDist * Math.sin(tilt) + shakeZ
    );
    this.camera.lookAt(shakeX * 0.4, 0, this.lookZ + shakeZ * 0.4);

    // FOV punch on climbs & shatters
    const targetFov = FOV_DEG + this.fovKick;
    if (Math.abs(targetFov - this.camera.fov) > 0.01) {
      this.camera.fov = targetFov;
      this.camera.updateProjectionMatrix();
    }

    // Sunbeam surge + gentle breathing on big events
    const beamOp = 0.062 + this.beamBoost * 0.085;
    for (const sb of this.dyn.sunbeams) {
      sb.mat.opacity = beamOp + 0.010 * Math.sin(t * 0.8 + sb.phase);
    }
    this.sunLight.intensity = 2.3 + this.beamBoost * 0.55;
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
    this.renderer.render(this.scene, this.camera);
    this._renderPopupsOverlay();
  }
}
