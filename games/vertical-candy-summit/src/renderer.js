// SUGAR PEAK — 3D Candy Mountain Renderer (Peppermint Rails, Chocolate Doors, Gummy Springs, Lollipop Spinners, Ice-Cream Crown)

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

function createPeppermintTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 64, 256);
  ctx.fillStyle = '#ec4899';
  for (let y = -64; y < 320; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(64, y + 24); ctx.lineTo(64, y + 40); ctx.lineTo(0, y + 16); ctx.closePath(); ctx.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 8);
  return t;
}

function createCandyDeckTexture(tier) {
  const W = 512, H = 896;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const bgPairs = [
    ['#4c1d3d', '#341129'], ['#521d38', '#391326'], ['#3f1a47', '#2b1033'],
    ['#1e3a44', '#14272e'], ['#4c1d4b', '#331232'], ['#1b433b', '#122e28'],
    ['#591c34', '#3b1021'], ['#3b1d54', '#261238'], ['#6b2145', '#42122b'],
    ['#fde68a', '#f9a8d4'],
  ];
  const [c1, c2] = bgPairs[tier - 1] || bgPairs[0];
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // Diagonal wafer/sprinkle pattern
  const sprinkleCols = ['#f472b6', '#5eead4', '#fde047', '#ffffff', '#c084fc'];
  for (let i = 0; i < 48; i++) {
    ctx.fillStyle = sprinkleCols[(i + tier) % sprinkleCols.length];
    ctx.fillRect((i * 89 + tier * 23) % (W - 48) + 24, (i * 137 + tier * 31) % (H - 48) + 24, 14, 5);
  }
  if (tier === 10) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'; ctx.fillRect(28, 28, W - 56, 175);
    ctx.font = '900 36px sans-serif'; ctx.fillStyle = '#9d174d'; ctx.textAlign = 'center';
    ctx.fillText('SUNDAE CROWN', W * 0.5, 130);
  } else {
    ctx.font = '900 44px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.textAlign = 'center';
    ctx.fillText(TIER_THEMES[tier - 1].badge, W * 0.5, 470);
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
    this.edgeGlow = 0; this.edgeColor = '#f472b6'; this.viewWorldH = 1040; this.litTiers = new Set([1]);
    this.particles = []; this.rings = []; this.popups = []; this._projVec = new THREE.Vector3();

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.24;
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.setClearColor(0x180713, 1);

    this.scene = new THREE.Scene(); this.scene.fog = new THREE.FogExp2(0x240a1b, 0.00014);
    this.camera = new THREE.PerspectiveCamera(FOV_DEG, 600 / 920, 40, 6200);
    this.scene.add(new THREE.HemisphereLight(0xfdf2f8, 0x4c1d3d, 1.38));
    this.sunLight = new THREE.DirectionalLight(0xfff1f2, 2.0); this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(512, 512);
    this.sunLight.shadow.camera.left = -360; this.sunLight.shadow.camera.right = 360;
    this.sunLight.shadow.camera.top = 640; this.sunLight.shadow.camera.bottom = -640;
    this.scene.add(this.sunLight, this.sunLight.target);

    this.peppermintTex = createPeppermintTexture();
    this.mats = {
      peppermint: new THREE.MeshLambertMaterial({ color: 0xffffff, map: this.peppermintTex }),
      waferBrown: new THREE.MeshLambertMaterial({ color: 0x78350f }),
      chocoBar: new THREE.MeshLambertMaterial({ color: 0x451a03, emissive: 0x270e02, emissiveIntensity: 0.3 }),
      strawberryPink: new THREE.MeshLambertMaterial({ color: 0xf472b6, emissive: 0x9d174d, emissiveIntensity: 0.4 }),
      mintFrost: new THREE.MeshLambertMaterial({ color: 0x5eead4, emissive: 0x0f766e, emissiveIntensity: 0.45 }),
      caramelGold: new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.65, roughness: 0.2 }),
      jawbreakerOrb: new THREE.MeshStandardMaterial({ color: 0xfdf2f8, emissive: 0xf472b6, emissiveIntensity: 0.25, metalness: 0.35, roughness: 0.14 }),
    };

    this.tierGroups = new Array(11).fill(null);
    for (let t = 1; t <= 10; t++) { const g = new THREE.Group(); this.scene.add(g); this.tierGroups[t] = g; }
    this._staticBatches = Array.from({ length: 11 }, () => new Map()); this._batchObj = new THREE.Object3D();
    this.tierLighting = {}; this.dyn = { flippers: [], bumpers: [], barriers: [], spinners: [], summitSeals: [], railChasers: [], saverPosts: [] };

    this._buildCandyMountain(); this._flushStaticBatches(); this._buildVfxPools();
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
    for (let t = 1; t <= 10; t++) { const tl = this.tierLighting[t]; if (tl?.deckMat) tl.deckMat.emissiveIntensity = this.litTiers.has(t) ? 0.34 : 0.14; }
  }
  spawnSparks(x, y, c, n = 14, sp = 220) { for (let i = 0; i < n && this.particles.length < 150; i++) { const a = Math.random() * Math.PI * 2, s = (0.3 + Math.random() * 0.7) * sp; this.particles.push({ x, y, zElev: 16, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 60 + Math.random() * 100, life: 1, decay: 2, color: c }); } }
  spawnConfetti(x, y, cols, n = 24) { for (let i = 0; i < n && this.particles.length < 150; i++) { const a = Math.random() * Math.PI * 2; this.particles.push({ x, y, zElev: 22, vx: Math.cos(a) * (100 + Math.random() * 200), vy: Math.sin(a) * (100 + Math.random() * 200), vz: 140 + Math.random() * 120, life: 1.15, decay: 1.1, color: cols[i % cols.length] }); } }
  spawnRing(x, y, maxR, color = '#f472b6', speed = 2.8) { if (this.rings.length < 22) this.rings.push({ x, y, r: 10, maxR, color, life: 1, speed }); }
  spawnPopup(x, y, text, color = '#fde047', big = false) { if (this.popups.length > 14) this.popups.shift(); this.popups.push({ x, y, text, color, life: 1, big }); }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(300, Math.round(rect.width)), h = Math.max(400, Math.round(rect.height));
    this.cssW = w; this.cssH = h; this.dpr = dpr; this.viewWorldH = h / (w / WORLD_W);
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    if (this.fxCanvas) { this.fxCanvas.width = w * dpr; this.fxCanvas.height = h * dpr; }
  }

  _buildCandyMountain() {
    const bObj = this._batchObj;
    const wG = new THREE.BoxGeometry(24, 64, TOTAL_H + 340);
    const lW = new THREE.Mesh(wG, this.mats.peppermint); lW.position.set(to3X(10), 26, TOTAL_H * 0.5);
    const rW = new THREE.Mesh(wG, this.mats.peppermint); rW.position.set(to3X(584), 26, TOTAL_H * 0.5);
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(26, 6, TOTAL_H + 340), this.mats.strawberryPink); trimL.position.set(to3X(10), 60, TOTAL_H * 0.5);
    const trimR = new THREE.Mesh(new THREE.BoxGeometry(26, 6, TOTAL_H + 340), this.mats.mintFrost); trimR.position.set(to3X(584), 60, TOTAL_H * 0.5);
    const pDiv = new THREE.Mesh(new THREE.BoxGeometry(10, 40, 760), this.mats.peppermint); pDiv.position.set(to3X(540), 20, tierTopY(1) + TIER_H - 380);
    this.scene.add(lW, rW, trimL, trimR, pDiv);

    const deckGeom = new THREE.PlaneGeometry(564, TIER_H);
    const apron = new THREE.Mesh(new THREE.BoxGeometry(580, 26, 200), this.mats.waferBrown); apron.position.set(0, 12, TOTAL_H + 92); this.scene.add(apron);

    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t), tex = createCandyDeckTexture(t);
      const deckMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: tex, emissive: 0x3b0724, emissiveMap: tex, emissiveIntensity: 0.34 });
      const deck = new THREE.Mesh(deckGeom, deckMat); deck.rotation.x = -Math.PI * 0.5; deck.position.set(0, 0, top + TIER_H * 0.5); deck.receiveShadow = true;
      this.tierGroups[t].add(deck); this.tierLighting[t] = { deckMat };
      // Candy Cane Pylons
      for (const sx of [38, 524]) {
        bObj.position.set(to3X(sx), 36, top + 75); bObj.rotation.set(0, 0, 0); bObj.scale.set(1, 1, 1); bObj.updateMatrix();
        this._queueStatic(t, this.mats.peppermint, new THREE.CylinderGeometry(5, 5, 72, 8), bObj.matrix);
        bObj.position.set(to3X(sx), 74, top + 75); bObj.updateMatrix();
        this._queueStatic(t, this.mats.strawberryPink, new THREE.SphereGeometry(8, 8, 6), bObj.matrix);
      }
    }

    for (const seg of this.m.segments) {
      if (seg.tag === 'outer' || seg.tag === 'plunger') continue;
      const t = clamp(yToTier((seg.ay + seg.by) * 0.5), 1, 10), dx = seg.bx - seg.ax, dy = seg.by - seg.ay, len = Math.hypot(dx, dy);
      if (len < 2) continue;
      bObj.position.set(to3X((seg.ax + seg.bx) * 0.5), 16, (seg.ay + seg.by) * 0.5); bObj.rotation.set(0, -Math.atan2(dy, dx), 0); bObj.scale.set(1, 1, 1); bObj.updateMatrix();
      this._queueStatic(t, seg.tag === 'arch' ? this.mats.peppermint : this.mats.waferBrown, new THREE.BoxGeometry(len, 26, 8), bObj.matrix);
    }

    for (const fl of this.m.flippers) {
      const pivot = new THREE.Group(); pivot.position.set(to3X(fl.px), 12, fl.py);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(fl.len, 14, 12), this.mats.strawberryPink); blade.position.x = fl.len * 0.5; blade.castShadow = true;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(18, 15, 13), this.mats.mintFrost); tip.position.x = fl.len - 9;
      pivot.add(blade, tip); this.tierGroups[fl.tier].add(pivot); this.dyn.flippers.push({ f: fl, pivot });
    }

    // High-Bounce Gummy Spring Bumpers!
    for (const b of this.m.bumpers) {
      const grp = new THREE.Group(); grp.position.set(to3X(b.x), 0, b.y);
      const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(b.color), emissive: new THREE.Color(b.color), emissiveIntensity: 0.45, transparent: true, opacity: 0.9 });
      const dome = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.86, b.r * 1.05, 22, 16), mat);
      dome.position.y = 14; dome.castShadow = true; grp.add(dome);
      const coil = new THREE.Mesh(new THREE.TorusGeometry(b.r * 0.72, 3.2, 8, 16), this.mats.caramelGold);
      coil.rotation.x = Math.PI * 0.5; coil.position.y = 24; grp.add(coil);
      this.tierGroups[b.tier].add(grp); this.dyn.bumpers.push({ b, grp });
    }

    // Spinning Lollipop Spinners!
    for (const spn of this.m.spinners) {
      const grp = new THREE.Group(); grp.position.set(to3X(spn.x), 22, spn.y);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 28, 6), this.mats.mintFrost); post.rotation.z = Math.PI * 0.5;
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(spn.r, spn.r, 5, 14), this.mats.peppermint);
      grp.add(post, disc); this.tierGroups[spn.tier].add(grp); this.dyn.spinners.push({ spn, disc });
    }

    // Chocolate Door Barriers (scored chocolate blocks!)
    for (const bar of this.m.barriers) {
      const grp = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const px = bar.x1 + (bar.x2 - bar.x1) * ((i + 0.5) / 4);
        const sq = new THREE.Mesh(new THREE.BoxGeometry(30, 26, 14), this.mats.chocoBar);
        sq.position.set(to3X(px), 15, bar.y);
        const rim = new THREE.Mesh(new THREE.BoxGeometry(28, 5, 16), this.mats.caramelGold);
        rim.position.set(to3X(px), 29, bar.y);
        grp.add(sq, rim);
      }
      this.tierGroups[bar.tier].add(grp); this.dyn.barriers.push({ bar, grp });
    }

    const chGeom = new THREE.SphereGeometry(3.4, 8, 8);
    for (const r of this.m.ramps) {
      const t = r.tier;
      const pts3 = r.spline.points.filter((_, i) => i % 2 === 0 || i === r.spline.points.length - 1).map((p, i, arr) => new THREE.Vector3(to3X(p.x), evalRampElevY(r, i / Math.max(1, arr.length - 1)), p.y));
      const curve = new THREE.CatmullRomCurve3(pts3);
      const bed = new THREE.TubeGeometry(curve, 24, r.halfWidth * 0.85, 6, false); bed.scale(1, 0.25, 1);
      this.tierGroups[t].add(new THREE.Mesh(bed, new THREE.MeshLambertMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.45, transparent: true, opacity: 0.5 })));
      for (const sgn of [-1, 1]) {
        const rp = pts3.map((p) => new THREE.Vector3(p.x + r.halfWidth * sgn, p.y + 8, p.z));
        this._queueStatic(t, this.mats.peppermint, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), 20, 2.2, 5, false));
      }
      for (let c = 0; c < 3; c++) {
        const cm = new THREE.Mesh(chGeom, new THREE.MeshBasicMaterial({ color: 0xfde047 }));
        this.tierGroups[t].add(cm); this.dyn.railChasers.push({ mesh: cm, curve, offset: c / 3, speed: 0.56 });
      }
    }

    // Ice-Cream Crown Scoop Seals & Waffle Sundae Bowl at Tier 10!
    for (const sl of this.m.summitSeals) {
      const scoop = new THREE.Mesh(new THREE.SphereGeometry(20, 14, 12), new THREE.MeshLambertMaterial({ color: new THREE.Color(sl.color), emissive: new THREE.Color(sl.color), emissiveIntensity: 0.4 }));
      scoop.position.set(to3X(sl.x), 20, sl.y); this.tierGroups[10].add(scoop); this.dyn.summitSeals.push({ sl, scoop });
    }
    for (const sp of this.m.saverPosts) {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 20, 12), this.mats.mintFrost);
      mesh.position.set(to3X(sp.x), 10, sp.y); this.tierGroups[sp.tier].add(mesh); this.dyn.saverPosts.push({ sp, mesh });
    }
  }

  _buildVfxPools() {
    this.ballPool = [];
    const fg = new THREE.SphereGeometry(12, 16, 14);
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(fg, this.mats.jawbreakerOrb); mesh.castShadow = true; mesh.visible = false;
      this.scene.add(mesh); this.ballPool.push(mesh);
    }
    this.particlePool = []; const pG = new THREE.OctahedronGeometry(3.4, 0);
    for (let i = 0; i < 150; i++) { const mat = new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 1 }); const m = new THREE.Mesh(pG, mat); m.visible = false; this.scene.add(m); this.particlePool.push({ mesh: m, mat }); }
    this.ringPool = []; const rG = new THREE.RingGeometry(0.84, 1, 20); rG.rotateX(-Math.PI * 0.5);
    for (let i = 0; i < 22; i++) { const mat = new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }); const m = new THREE.Mesh(rG, mat); m.visible = false; this.scene.add(m); this.ringPool.push({ mesh: m, mat }); }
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
    for (const i of this.dyn.bumpers) { const h = i.b.hit || 0; i.grp.scale.set(1 + h * 0.32, Math.max(0.7, 1 - h * 0.25), 1 + h * 0.32); }
    for (const i of this.dyn.spinners) i.disc.rotation.x = i.spn.angle;
    for (const i of this.dyn.barriers) i.grp.visible = !i.bar.broken;
    for (const i of this.dyn.summitSeals) i.scoop.scale.setScalar(i.sl.sealed ? 0.38 : 1 + Math.sin(t * 3 + i.sl.idx) * 0.08);
    for (const i of this.dyn.railChasers) { const p = i.curve.getPoint((t * i.speed + i.offset) % 1); i.mesh.position.set(p.x, p.y + 8, p.z); }
    for (const i of this.dyn.saverPosts) i.mesh.position.y = i.sp.active ? 10 : -18;
    const bs = this.phys.balls;
    for (let i = 0; i < this.ballPool.length; i++) {
      const m = this.ballPool[i];
      if (i < bs.length) { const b = bs[i]; m.visible = true; m.position.set(to3X(b.x), b.y3d ?? 12, b.y); } else m.visible = false;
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
      ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(24, 7, 19, 0.9)'; ctx.strokeText(pp.text, sx, sy); ctx.fillStyle = pp.color; ctx.fillText(pp.text, sx, sy); ctx.restore();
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
