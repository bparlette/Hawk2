// APEX VERTICAL GP — 3D Night/Twilight Stunt Track Renderer (Asphalt Kerbs, Stunt Loop Express, Ghost Rivals, Podium)

import * as THREE from '../vendor/three.module.min.js';
import { WORLD_W, TIER_H, TOTAL_H, TIER_THEMES, PLAYFIELD_CX, tierTopY, yToTier, evalRampElevY } from './levels.js';
import { CinematicCameraDirector } from './camera.js';

const FOV_DEG = 44;
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function to3X(x) { return x - WORLD_W * 0.5; }

function mergeStaticGeoms(geoms) {
  if (!geoms || !geoms.length) return null;
  if (geoms.length === 1) return geoms[0];
  const nonIdx = []; let totalVerts = 0;
  for (let g of geoms) {
    if (g.index) { const ni = g.toNonIndexed(); g.dispose(); g = ni; }
    if (!g.attributes.normal) g.computeVertexNormals();
    totalVerts += g.attributes.position.count; nonIdx.push(g);
  }
  const posArr = new Float32Array(totalVerts * 3), normArr = new Float32Array(totalVerts * 3), uvArr = new Float32Array(totalVerts * 2);
  let off3 = 0, off2 = 0;
  for (const g of nonIdx) {
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    const c3 = p.count * 3, c2 = p.count * 2;
    posArr.set(p.array.length === c3 ? p.array : p.array.subarray(0, c3), off3);
    if (n) normArr.set(n.array.length === c3 ? n.array : n.array.subarray(0, c3), off3);
    if (u) uvArr.set(u.array.length === c2 ? u.array : u.array.subarray(0, c2), off2);
    off3 += c3; off2 += c2; g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  return merged;
}

function createRacerBallTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e11d48'; ctx.fillRect(0, 0, 128, 64);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 22, 128, 8); ctx.fillRect(0, 34, 128, 8);
  ctx.fillStyle = '#22d3ee'; ctx.fillRect(0, 30, 128, 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function createTrackDeckTexture(tier) {
  const W = 512, H = 896;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1e2433'; ctx.fillRect(0, 0, W, H);
  // Subtle asphalt banding & aggregate texture
  for (let y = 0; y < H; y += 64) {
    ctx.fillStyle = (Math.round(y / 64) & 1) === 0 ? '#232b3e' : '#1b2232';
    ctx.fillRect(28, y, W - 56, 64);
  }
  // Red & white apex kerbs along shoulders
  for (let y = 0; y < H; y += 32) {
    const col = ((y / 32) & 1) === 0 ? '#ef4444' : '#f8fafc';
    ctx.fillStyle = col;
    ctx.fillRect(8, y, 22, 32);
    ctx.fillRect(W - 30, y, 22, 32);
  }
  // Center racing stripes & overtake chevrons
  ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
  for (let y = 20; y < H; y += 64) ctx.fillRect(W * 0.5 - 4, y, 8, 34);
  ctx.fillStyle = 'rgba(34, 211, 238, 0.35)';
  ctx.fillRect(84, 0, 4, H); ctx.fillRect(W - 88, 0, 4, H);

  if (tier === 1) {
    // Grid Start Slots
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 4;
    for (let s = 0; s < 4; s++) ctx.strokeRect(s % 2 === 0 ? 120 : 292, 620 - s * 42, 92, 28);
  } else if (tier === 10) {
    // Checkered Finish Line Banner
    for (let r = 0; r < 6; r++) for (let col = 0; col < 16; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#ffffff' : '#0f172a';
      ctx.fillRect(32 + col * 28, 36 + r * 28, 28, 28);
    }
  } else {
    ctx.font = '900 44px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.textAlign = 'center';
    ctx.fillText(`SECTOR ${tier}`, W * 0.5, 470);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

export class Renderer {
  constructor(canvas, machine, physics) {
    this.canvas = canvas;
    this.fxCanvas = document.getElementById('fx-canvas');
    this.fxCtx = this.fxCanvas ? this.fxCanvas.getContext('2d') : null;
    this.edgeEl = document.getElementById('edge-flash');

    this.m = machine; this.phys = physics;
    this.director = new CinematicCameraDirector();
    this.camY = tierTopY(1) - 60; this.actionBlend = 0; this.shake = 0; this.fovKick = 0;
    this.edgeGlow = 0; this.edgeColor = '#22d3ee'; this.viewWorldH = 1040; this.litTiers = new Set([1]);
    this.particles = []; this.rings = []; this.popups = []; this._projVec = new THREE.Vector3();

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.24;
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.setClearColor(0x060912, 1);

    this.scene = new THREE.Scene(); this.scene.fog = new THREE.FogExp2(0x0a1020, 0.00014);
    this.camera = new THREE.PerspectiveCamera(FOV_DEG, 600 / 920, 40, 6200);
    this.scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.3));
    this.sunLight = new THREE.DirectionalLight(0xffffff, 2.0); this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(512, 512);
    this.sunLight.shadow.camera.left = -360; this.sunLight.shadow.camera.right = 360;
    this.sunLight.shadow.camera.top = 640; this.sunLight.shadow.camera.bottom = -640;
    this.scene.add(this.sunLight, this.sunLight.target);

    this.racerTex = createRacerBallTexture();
    this.mats = {
      guardrail: new THREE.MeshLambertMaterial({ color: 0x334155 }),
      kerbRed: new THREE.MeshLambertMaterial({ color: 0xe11d48, emissive: 0x881337, emissiveIntensity: 0.4 }),
      whitePad: new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
      cyanNeon: new THREE.MeshLambertMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.65 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.16 }),
      racerBall: new THREE.MeshLambertMaterial({ color: 0xffffff, map: this.racerTex }),
      tireBlack: new THREE.MeshLambertMaterial({ color: 0x0f172a }),
    };

    this.tierGroups = new Array(11).fill(null);
    for (let t = 1; t <= 10; t++) { const g = new THREE.Group(); this.scene.add(g); this.tierGroups[t] = g; }
    this._staticBatches = Array.from({ length: 11 }, () => new Map()); this._batchObj = new THREE.Object3D();
    this.tierLighting = {}; this.dyn = { flippers: [], bumpers: [], barriers: [], summitSeals: [], railChasers: [], saverPosts: [], ghostRivals: [] };

    this._buildCircuit(); this._flushStaticBatches(); this._buildVfxPools();
    this.setLitTiers(this.litTiers); this.resize();
  }

  _queueStatic(tier, mat, geom, matrix = null) {
    const t = clamp(tier, 1, 10); if (matrix) geom.applyMatrix4(matrix);
    let list = this._staticBatches[t].get(mat); if (!list) { list = []; this._staticBatches[t].set(mat, list); }
    list.push(geom);
  }
  _flushStaticBatches() {
    for (let t = 1; t <= 10; t++) {
      for (const [mat, geoms] of this._staticBatches[t]) { const m = mergeStaticGeoms(geoms); if (m) this.tierGroups[t].add(new THREE.Mesh(m, mat)); }
      this._staticBatches[t].clear();
    }
  }

  setCinematicEnabled(on) { return this.director.setEnabled(on); }
  getCameraTelemetry() { return this.director.getTelemetry(); }
  addShake(a) { this.shake = Math.min(18, this.shake + a); }
  fovPunch(a = 4) { this.fovKick = Math.min(10, Math.max(this.fovKick, a)); }
  pulseEdge(c) { this.edgeColor = c; this.edgeGlow = 1; }
  triggerShatterCam(x, y, k = 'gate') { this.director.triggerImpact(x, y, k); }
  setLitTiers(s) {
    this.litTiers = s instanceof Set ? s : new Set(s || [1]);
    for (let t = 1; t <= 10; t++) { const tl = this.tierLighting[t]; if (tl?.deckMat) tl.deckMat.emissiveIntensity = this.litTiers.has(t) ? 0.32 : 0.14; }
  }
  spawnSparks(x, y, c, n = 14, sp = 220) { for (let i = 0; i < n && this.particles.length < 150; i++) { const a = Math.random() * Math.PI * 2, s = (0.3 + Math.random() * 0.7) * sp; this.particles.push({ x, y, zElev: 16, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 60 + Math.random() * 100, life: 1, decay: 2, color: c }); } }
  spawnConfetti(x, y, cols, n = 24) { for (let i = 0; i < n && this.particles.length < 150; i++) { const a = Math.random() * Math.PI * 2; this.particles.push({ x, y, zElev: 22, vx: Math.cos(a) * (100 + Math.random() * 200), vy: Math.sin(a) * (100 + Math.random() * 200), vz: 140 + Math.random() * 120, life: 1.15, decay: 1.1, color: cols[i % cols.length] }); } }
  spawnRing(x, y, maxR, color = '#22d3ee', speed = 2.8) { if (this.rings.length < 22) this.rings.push({ x, y, r: 10, maxR, color, life: 1, speed }); }
  spawnPopup(x, y, text, color = '#22d3ee', big = false) { if (this.popups.length > 14) this.popups.shift(); this.popups.push({ x, y, text, color, life: 1, big }); }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(300, Math.round(rect.width)), h = Math.max(400, Math.round(rect.height));
    this.cssW = w; this.cssH = h; this.dpr = dpr; this.viewWorldH = h / (w / WORLD_W);
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    if (this.fxCanvas) { this.fxCanvas.width = w * dpr; this.fxCanvas.height = h * dpr; }
  }

  _buildCircuit() {
    const bObj = this._batchObj;
    const wG = new THREE.BoxGeometry(24, 64, TOTAL_H + 340);
    const lW = new THREE.Mesh(wG, this.mats.guardrail); lW.position.set(to3X(10), 26, TOTAL_H * 0.5);
    const rW = new THREE.Mesh(wG, this.mats.guardrail); rW.position.set(to3X(584), 26, TOTAL_H * 0.5);
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(26, 6, TOTAL_H + 340), this.mats.kerbRed); trimL.position.set(to3X(10), 60, TOTAL_H * 0.5);
    const trimR = new THREE.Mesh(new THREE.BoxGeometry(26, 6, TOTAL_H + 340), this.mats.cyanNeon); trimR.position.set(to3X(584), 60, TOTAL_H * 0.5);
    const pDiv = new THREE.Mesh(new THREE.BoxGeometry(10, 40, 760), this.mats.kerbRed); pDiv.position.set(to3X(540), 20, tierTopY(1) + TIER_H - 380);
    this.scene.add(lW, rW, trimL, trimR, pDiv);

    const deckGeom = new THREE.PlaneGeometry(564, TIER_H);
    const apron = new THREE.Mesh(new THREE.BoxGeometry(580, 26, 200), this.mats.guardrail); apron.position.set(0, 12, TOTAL_H + 92); this.scene.add(apron);

    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t), tex = createTrackDeckTexture(t);
      const deckMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: tex, emissive: 0x0f172a, emissiveMap: tex, emissiveIntensity: 0.32 });
      const deck = new THREE.Mesh(deckGeom, deckMat); deck.rotation.x = -Math.PI * 0.5; deck.position.set(0, 0, top + TIER_H * 0.5); deck.receiveShadow = true;
      this.tierGroups[t].add(deck); this.tierLighting[t] = { deckMat };
      // Gantry floodlight pylons
      for (const sx of [38, 524]) {
        bObj.position.set(to3X(sx), 36, top + 75); bObj.rotation.set(0, 0, 0); bObj.scale.set(1, 1, 1); bObj.updateMatrix();
        this._queueStatic(t, this.mats.guardrail, new THREE.CylinderGeometry(4, 5, 72, 6), bObj.matrix);
        bObj.position.set(to3X(sx), 74, top + 75); bObj.updateMatrix();
        this._queueStatic(t, this.mats.cyanNeon, new THREE.BoxGeometry(16, 7, 7), bObj.matrix);
      }
    }

    // Tier 10 Grand Prix Podium Steps (1st, 2nd, 3rd) + Trophy Stand
    const top10 = tierTopY(10);
    for (const [ox, h, col] of [[-58, 22, 0xe2e8f0], [0, 34, 0xfacc15], [58, 16, 0xd97706]]) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(52, h, 42), new THREE.MeshLambertMaterial({ color: col }));
      step.position.set(to3X(PLAYFIELD_CX) + ox, h * 0.5, top10 + 58);
      this.tierGroups[10].add(step);
    }

    for (const seg of this.m.segments) {
      if (seg.tag === 'outer' || seg.tag === 'plunger') continue;
      const t = clamp(yToTier((seg.ay + seg.by) * 0.5), 1, 10), dx = seg.bx - seg.ax, dy = seg.by - seg.ay, len = Math.hypot(dx, dy);
      if (len < 2) continue;
      bObj.position.set(to3X((seg.ax + seg.bx) * 0.5), 16, (seg.ay + seg.by) * 0.5); bObj.rotation.set(0, -Math.atan2(dy, dx), 0); bObj.scale.set(1, 1, 1); bObj.updateMatrix();
      this._queueStatic(t, seg.tag === 'arch' ? this.mats.kerbRed : this.mats.guardrail, new THREE.BoxGeometry(len, 26, 8), bObj.matrix);
    }

    for (const fl of this.m.flippers) {
      const pivot = new THREE.Group(); pivot.position.set(to3X(fl.px), 12, fl.py);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(fl.len, 14, 12), this.mats.kerbRed); blade.position.x = fl.len * 0.5; blade.castShadow = true;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(16, 15, 13), this.mats.whitePad); tip.position.x = fl.len - 8;
      pivot.add(blade, tip); this.tierGroups[fl.tier].add(pivot); this.dyn.flippers.push({ f: fl, pivot });
    }

    for (const b of this.m.bumpers) {
      const grp = new THREE.Group(); grp.position.set(to3X(b.x), 0, b.y);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.9, b.r, 20, 14), new THREE.MeshLambertMaterial({ color: new THREE.Color(b.color), emissive: new THREE.Color(b.color), emissiveIntensity: 0.4 }));
      cap.position.y = 14; cap.castShadow = true; grp.add(cap);
      this.tierGroups[b.tier].add(grp); this.dyn.bumpers.push({ b, grp });
    }

    // Checkpoint timing gantry barriers
    for (const bar of this.m.barriers) {
      const grp = new THREE.Group();
      const gantry = new THREE.Mesh(new THREE.BoxGeometry(bar.x2 - bar.x1, 12, 14), this.mats.cyanNeon);
      gantry.position.set(to3X((bar.x1 + bar.x2) * 0.5), 40, bar.y);
      const shield = new THREE.Mesh(new THREE.BoxGeometry(bar.x2 - bar.x1, 28, 10), this.mats.kerbRed);
      shield.position.set(to3X((bar.x1 + bar.x2) * 0.5), 18, bar.y);
      grp.add(gantry, shield); this.tierGroups[bar.tier].add(grp); this.dyn.barriers.push({ bar, grp });
    }

    // Elevated Stunt Loop Express lanes
    const chGeom = new THREE.SphereGeometry(3.4, 8, 8);
    for (const r of this.m.ramps) {
      const t = r.tier;
      const pts3 = r.spline.points.filter((_, i) => i % 2 === 0 || i === r.spline.points.length - 1).map((p, i, arr) => new THREE.Vector3(to3X(p.x), evalRampElevY(r, i / Math.max(1, arr.length - 1)), p.y));
      const curve = new THREE.CatmullRomCurve3(pts3);
      const bed = new THREE.TubeGeometry(curve, 28, r.halfWidth * 0.85, 6, false); bed.scale(1, 0.25, 1);
      this.tierGroups[t].add(new THREE.Mesh(bed, new THREE.MeshLambertMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.45, transparent: true, opacity: 0.48 })));
      for (const sgn of [-1, 1]) {
        const rp = pts3.map((p) => new THREE.Vector3(p.x + r.halfWidth * sgn, p.y + 8, p.z));
        this._queueStatic(t, this.mats.kerbRed, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), 24, 2.0, 5, false));
      }
      for (let c = 0; c < 3; c++) {
        const cm = new THREE.Mesh(chGeom, new THREE.MeshBasicMaterial({ color: 0xa5f3fc }));
        this.tierGroups[t].add(cm); this.dyn.railChasers.push({ mesh: cm, curve, offset: c / 3, speed: 0.56 });
      }
    }

    // Ghost Rival Formula Cars climbing across tiers!
    const bodyG = new THREE.BoxGeometry(20, 10, 40), wingG = new THREE.BoxGeometry(26, 4, 8), whG = new THREE.CylinderGeometry(5, 5, 5, 8);
    for (const rv of this.m.ghostRivals) {
      const grp = new THREE.Group();
      const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(rv.color), emissive: new THREE.Color(rv.color), emissiveIntensity: 0.55, transparent: true, opacity: 0.78 });
      const body = new THREE.Mesh(bodyG, mat); body.position.y = 8;
      const rearWing = new THREE.Mesh(wingG, this.mats.whitePad); rearWing.position.set(0, 14, 16);
      grp.add(body, rearWing);
      for (const [wx, wz] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) {
        const w = new THREE.Mesh(whG, this.mats.tireBlack); w.rotation.z = Math.PI * 0.5; w.position.set(wx, 5, wz); grp.add(w);
      }
      this.scene.add(grp); this.dyn.ghostRivals.push({ rv, grp, mat });
    }

    for (const sl of this.m.summitSeals) {
      const flag = new THREE.Mesh(new THREE.BoxGeometry(22, 34, 14), new THREE.MeshLambertMaterial({ color: new THREE.Color(sl.color), emissive: new THREE.Color(sl.color), emissiveIntensity: 0.6 }));
      flag.position.set(to3X(sl.x), 20, sl.y); this.tierGroups[10].add(flag); this.dyn.summitSeals.push({ sl, flag });
    }
    for (const sp of this.m.saverPosts) {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 20, 12), this.mats.cyanNeon);
      mesh.position.set(to3X(sp.x), 10, sp.y); this.tierGroups[sp.tier].add(mesh); this.dyn.saverPosts.push({ sp, mesh });
    }
  }

  _buildVfxPools() {
    this.ballPool = [];
    const fg = new THREE.SphereGeometry(12, 16, 14);
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(fg, this.mats.racerBall); mesh.castShadow = true; mesh.visible = false;
      this.scene.add(mesh); this.ballPool.push(mesh);
    }
    this.particlePool = []; const pG = new THREE.OctahedronGeometry(3.4, 0);
    for (let i = 0; i < 150; i++) { const mat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 1 }); const m = new THREE.Mesh(pG, mat); m.visible = false; this.scene.add(m); this.particlePool.push({ mesh: m, mat }); }
    this.ringPool = []; const rG = new THREE.RingGeometry(0.84, 1, 20); rG.rotateX(-Math.PI * 0.5);
    for (let i = 0; i < 22; i++) { const mat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }); const m = new THREE.Mesh(rG, mat); m.visible = false; this.scene.add(m); this.ringPool.push({ mesh: m, mat }); }
  }

  updateCamera(dt, mode, attractTime, focusTier = null, stepDirector = true) {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);
    if (stepDirector) this.director.step(dt, this.phys, mode, attractTime, focusTier, this.viewWorldH);
    this.camY = this.director.camY; this.actionBlend = this.director.blend;
  }

  updateEffects(dt) {
    if (this.fovKick > 0.02) this.fovKick *= Math.exp(-5.2 * dt); else this.fovKick = 0;
    if (this.edgeGlow > 0 && this.edgeEl) { this.edgeGlow = Math.max(0, this.edgeGlow - dt * 1.4); this.edgeEl.style.opacity = (this.edgeGlow * 0.55).toFixed(3); this.edgeEl.style.boxShadow = `inset 0 0 90px 10px ${this.edgeColor}`; }
    for (let i = this.rings.length - 1; i >= 0; i--) { const r = this.rings[i]; r.life -= dt * 2.4; r.r = lerp(8, r.maxR, 1 - r.life); if (r.life <= 0) this.rings.splice(i, 1); }
    for (let i = this.particles.length - 1; i >= 0; i--) { const p = this.particles[i]; p.life -= dt * p.decay; p.x += p.vx * dt; p.y += p.vy * dt; p.zElev = Math.max(2, p.zElev + p.vz * dt); p.vz -= 220 * dt; if (p.life <= 0) this.particles.splice(i, 1); }
    for (let i = this.popups.length - 1; i >= 0; i--) { const pp = this.popups[i]; pp.y -= 36 * dt; pp.life -= dt * 1.05; if (pp.life <= 0) this.popups.splice(i, 1); }
  }

  _syncDynamicObjects(t, dt = 0.016) {
    for (const i of this.dyn.flippers) i.pivot.rotation.y = -i.f.angle;
    for (const i of this.dyn.bumpers) { const sc = 1 + (i.b.hit || 0) * 0.16; i.grp.scale.set(sc, 1, sc); }
    for (const i of this.dyn.barriers) i.grp.visible = !i.bar.broken;
    for (const i of this.dyn.summitSeals) i.flag.scale.setScalar(i.sl.sealed ? 0.35 : 1);
    for (const i of this.dyn.railChasers) { const p = i.curve.getPoint((t * i.speed + i.offset) % 1); i.mesh.position.set(p.x, p.y + 8, p.z); }
    for (const i of this.dyn.saverPosts) i.mesh.position.y = i.sp.active ? 10 : -18;
    for (const i of this.dyn.ghostRivals) {
      i.grp.position.set(to3X(i.rv.x), 8, i.rv.y);
      i.mat.opacity = i.rv.overtaken ? 0.32 : 0.82;
    }
    const bs = this.phys.balls;
    for (let i = 0; i < this.ballPool.length; i++) {
      const m = this.ballPool[i];
      if (i < bs.length) {
        const b = bs[i]; m.visible = true; m.position.set(to3X(b.x), b.y3d ?? 12, b.y);
        m.rotation.x -= (b.vy || -200) * dt * 0.04; m.rotation.z -= (b.vx || 0) * dt * 0.04;
      } else m.visible = false;
    }
    for (let i = 0; i < this.particlePool.length; i++) {
      const s = this.particlePool[i];
      if (i < this.particles.length) { const p = this.particles[i]; s.mesh.visible = true; s.mesh.position.set(to3X(p.x), p.zElev, p.y); s.mesh.scale.setScalar(Math.max(0.2, p.life)); s.mat.color.set(p.color); } else s.mesh.visible = false;
    }
    for (let i = 0; i < this.ringPool.length; i++) {
      const s = this.ringPool[i];
      if (i < this.rings.length) { const r = this.rings[i]; s.mesh.visible = true; s.mesh.position.set(to3X(r.x), 3, r.y); s.mesh.scale.set(r.r, 1, r.r); s.mat.color.set(r.color); } else s.mesh.visible = false;
    }
  }

  _renderPopupsOverlay() {
    if (!this.fxCtx) return;
    const ctx = this.fxCtx; ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); ctx.clearRect(0, 0, this.cssW, this.cssH);
    const proj = this._projVec;
    for (const pp of this.popups) {
      proj.set(to3X(pp.x), 34, pp.y).project(this.camera); if (proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * this.cssW, sy = (-proj.y * 0.5 + 0.5) * this.cssH;
      ctx.save(); ctx.globalAlpha = clamp(pp.life, 0, 1); ctx.font = pp.big ? '800 17px "JetBrains Mono", monospace' : '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(6, 9, 18, 0.9)'; ctx.strokeText(pp.text, sx, sy); ctx.fillStyle = pp.color; ctx.fillText(pp.text, sx, sy); ctx.restore();
    }
  }

  render(dt = 0.016) {
    this.director.applyToCamera(this.camera, this.cssW, this.cssH, this.viewWorldH, this.fovKick, this.shake);
    const lookZ = this.director.lookZ;
    this.sunLight.position.set(170, 820, lookZ - 260); this.sunLight.target.position.set(0, 0, lookZ);
    const visMin = clamp(yToTier(lookZ + 560), 1, 10), visMax = clamp(yToTier(Math.max(0, lookZ - 860)), 1, 10);
    for (let k = 1; k <= 10; k++) this.tierGroups[k].visible = k >= visMin && k <= visMax;
    this._syncDynamicObjects(this.phys.time, dt);
    this.renderer.render(this.scene, this.camera);
    this._renderPopupsOverlay();
  }
}
