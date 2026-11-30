// SHADOW VAULT — 3D Torchlit Dungeon Descent Renderer (Stone Flagstones, Iron Portcullis Gates, Flickering Torches & Coiled Sleeping Dragon Hoard)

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

function createDungeonDeckTexture(tier) {
  const W = 512, H = 896;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (tier < 10) {
    g.addColorStop(0, tier <= 4 ? '#1e293b' : '#292524');
    g.addColorStop(1, tier <= 4 ? '#0f172a' : '#1c1917');
  } else {
    g.addColorStop(0, '#292524');
    g.addColorStop(1, '#451a03');
  }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // Staggered stone flagstone grid + torchlight floor vignette
  const bw = 64, bh = 56;
  for (let row = 0; row < H / bh; row++) {
    const shift = (row % 2) * (bw * 0.5);
    for (let col = -1; col < W / bw + 1; col++) {
      const shade = ((row * 7 + col * 13) & 3) * 5;
      ctx.fillStyle = `rgba(${28 + shade}, ${25 + shade}, ${32 + shade}, 0.42)`;
      ctx.fillRect(col * bw + shift + 2, row * bh + 2, bw - 4, bh - 4);
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)'; ctx.lineWidth = 2;
      ctx.strokeRect(col * bw + shift + 1, row * bh + 1, bw - 2, bh - 2);
    }
  }

  // Warm torchlight pools along side walls
  for (const ty of [205, 500]) {
    for (const tx of [38, W - 38]) {
      const rg = ctx.createRadialGradient(tx, ty, 6, tx, ty, 128);
      rg.addColorStop(0, 'rgba(251, 146, 60, 0.36)');
      rg.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = rg; ctx.fillRect(0, ty - 128, W, 256);
    }
  }

  if (tier === 10) {
    const hg = ctx.createRadialGradient(W * 0.5, 650, 24, W * 0.5, 650, 200);
    hg.addColorStop(0, 'rgba(253, 224, 71, 0.38)');
    hg.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = hg; ctx.fillRect(0, 420, W, 450);
    ctx.font = '900 32px sans-serif'; ctx.fillStyle = '#fde047'; ctx.textAlign = 'center';
    ctx.fillText('DRAGON HOARD VAULT', W * 0.5, 515);
  } else {
    // Portcullis floor grate slot + stealth danger hash marks
    ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
    for (let x = 182; x < 332; x += 24) ctx.fillRect(x, H - 34, 12, 20);
    ctx.font = '900 42px sans-serif'; ctx.fillStyle = 'rgba(251, 146, 60, 0.20)'; ctx.textAlign = 'center';
    ctx.fillText(TIER_THEMES[tier - 1].badge, W * 0.5, 452);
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
    this.camY = 0; this.actionBlend = 0; this.shake = 0; this.fovKick = 0;
    this.edgeGlow = 0; this.edgeColor = '#34d399'; this.viewWorldH = 1040; this.litTiers = new Set([1]);
    this.particles = []; this.rings = []; this.popups = []; this._projVec = new THREE.Vector3();

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.28;
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.setClearColor(0x0c0a09, 1);

    this.scene = new THREE.Scene(); this.scene.fog = new THREE.FogExp2(0x110e0c, 0.00018);
    this.camera = new THREE.PerspectiveCamera(FOV_DEG, 600 / 920, 40, 6200);
    this.scene.add(new THREE.HemisphereLight(0xfdba74, 0x1c1917, 1.32));
    this.sunLight = new THREE.DirectionalLight(0xffedd5, 1.85); this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(512, 512);
    this.sunLight.shadow.camera.left = -360; this.sunLight.shadow.camera.right = 360;
    this.sunLight.shadow.camera.top = 640; this.sunLight.shadow.camera.bottom = -640;
    this.scene.add(this.sunLight, this.sunLight.target);

    this.mats = {
      stoneDark: new THREE.MeshLambertMaterial({ color: 0x292524 }),
      stoneTrim: new THREE.MeshLambertMaterial({ color: 0x57534e }),
      ironDark: new THREE.MeshLambertMaterial({ color: 0x334155 }),
      oakWood: new THREE.MeshLambertMaterial({ color: 0x78350f }),
      stealthEmerald: new THREE.MeshLambertMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.45 }),
      torchAmber: new THREE.MeshLambertMaterial({ color: 0xfb923c, emissive: 0xea580c, emissiveIntensity: 0.95 }),
      torchFlame: new THREE.MeshBasicMaterial({ color: 0xfde047 }),
      goldHoard: new THREE.MeshLambertMaterial({ color: 0xfde047, emissive: 0xb45309, emissiveIntensity: 0.65 }),
      rubyGem: new THREE.MeshLambertMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.6 }),
      dragonScale: new THREE.MeshLambertMaterial({ color: 0x7f1d1d, emissive: 0x450a0a, emissiveIntensity: 0.35 }),
      dragonWing: new THREE.MeshLambertMaterial({ color: 0x991b1b, emissive: 0x450a0a, emissiveIntensity: 0.25 }),
      dragonEyeMat: new THREE.MeshLambertMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.7 }),
      thiefOrb: new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.35, metalness: 0.45, roughness: 0.16 }),
    };

    this.tierGroups = new Array(11).fill(null);
    for (let t = 1; t <= 10; t++) { const g = new THREE.Group(); this.scene.add(g); this.tierGroups[t] = g; }
    this._staticBatches = Array.from({ length: 11 }, () => new Map()); this._batchObj = new THREE.Object3D();
    this.tierLighting = {}; this.dyn = { flippers: [], bumpers: [], dropGates: [], railChasers: [], torches: [], dragonHead: null };

    this._buildVault(); this._flushStaticBatches(); this._buildVfxPools();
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
  triggerShatterCam(x, y, k = 'drop') { this.director.triggerImpact(x, y, k); }
  setLitTiers(s) {
    this.litTiers = s instanceof Set ? s : new Set(s || [1]);
    for (let t = 1; t <= 10; t++) { const tl = this.tierLighting[t]; if (tl?.deckMat) tl.deckMat.emissiveIntensity = this.litTiers.has(t) ? 0.34 : 0.14; }
  }
  spawnSparks(x, y, c, n = 14, sp = 220) { for (let i = 0; i < n && this.particles.length < 150; i++) { const a = Math.random() * Math.PI * 2, s = (0.3 + Math.random() * 0.7) * sp; this.particles.push({ x, y, zElev: 16, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 60 + Math.random() * 100, life: 1, decay: 2, color: c }); } }
  spawnConfetti(x, y, cols, n = 24) { for (let i = 0; i < n && this.particles.length < 150; i++) { const a = Math.random() * Math.PI * 2; this.particles.push({ x, y, zElev: 22, vx: Math.cos(a) * (100 + Math.random() * 200), vy: Math.sin(a) * (100 + Math.random() * 200), vz: 140 + Math.random() * 120, life: 1.15, decay: 1.1, color: cols[i % cols.length] }); } }
  spawnRing(x, y, maxR, color = '#34d399', speed = 2.8) { if (this.rings.length < 22) this.rings.push({ x, y, r: 10, maxR, color, life: 1, speed }); }
  spawnPopup(x, y, text, color = '#fde047', big = false) { if (this.popups.length > 14) this.popups.shift(); this.popups.push({ x, y, text, color, life: 1, big }); }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(300, Math.round(rect.width)), h = Math.max(400, Math.round(rect.height));
    this.cssW = w; this.cssH = h; this.dpr = dpr; this.viewWorldH = h / (w / WORLD_W);
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    if (this.fxCanvas) { this.fxCanvas.width = w * dpr; this.fxCanvas.height = h * dpr; }
  }

  _buildVault() {
    const bObj = this._batchObj;
    const wG = new THREE.BoxGeometry(26, 66, TOTAL_H + 300);
    const lW = new THREE.Mesh(wG, this.mats.stoneDark); lW.position.set(to3X(10), 28, TOTAL_H * 0.5);
    const rW = new THREE.Mesh(wG, this.mats.stoneDark); rW.position.set(to3X(580), 28, TOTAL_H * 0.5);
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(28, 7, TOTAL_H + 300), this.mats.stoneTrim); trimL.position.set(to3X(10), 63, TOTAL_H * 0.5);
    const trimR = new THREE.Mesh(new THREE.BoxGeometry(28, 7, TOTAL_H + 300), this.mats.stoneTrim); trimR.position.set(to3X(580), 63, TOTAL_H * 0.5);
    this.scene.add(lW, rW, trimL, trimR);

    const deckGeom = new THREE.PlaneGeometry(564, TIER_H);
    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t), tex = createDungeonDeckTexture(t);
      const deckMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: tex, emissive: 0x1c1917, emissiveMap: tex, emissiveIntensity: 0.32 });
      const deck = new THREE.Mesh(deckGeom, deckMat); deck.rotation.x = -Math.PI * 0.5; deck.position.set(0, 0, top + TIER_H * 0.5); deck.receiveShadow = true;
      this.tierGroups[t].add(deck); this.tierLighting[t] = { deckMat };
    }

    // Batched Wall Torches + Sconces + Animated Flames
    for (let idx = 0; idx < this.m.torches.length; idx++) {
      const tc = this.m.torches[idx];
      bObj.position.set(to3X(tc.x), 24, tc.y); bObj.rotation.set(0, 0, 0); bObj.scale.set(1, 1, 1); bObj.updateMatrix();
      this._queueStatic(tc.tier, this.mats.ironDark, new THREE.CylinderGeometry(3.5, 2.2, 26, 6), bObj.matrix);
      const ember = new THREE.Mesh(new THREE.ConeGeometry(7.5, 16, 6), this.mats.torchAmber);
      ember.position.set(to3X(tc.x), 41, tc.y);
      const inner = new THREE.Mesh(new THREE.ConeGeometry(4.2, 11, 5), this.mats.torchFlame);
      inner.position.set(0, 2, 0); ember.add(inner);
      this.tierGroups[tc.tier].add(ember);
      this.dyn.torches.push({ mesh: ember, phase: idx * 1.1 });
    }

    for (const seg of this.m.segments) {
      if (seg.tag === 'outer') continue;
      const t = clamp(yToTier((seg.ay + seg.by) * 0.5), 1, 10), dx = seg.bx - seg.ax, dy = seg.by - seg.ay, len = Math.hypot(dx, dy);
      if (len < 2) continue;
      bObj.position.set(to3X((seg.ax + seg.bx) * 0.5), 18, (seg.ay + seg.by) * 0.5); bObj.rotation.set(0, -Math.atan2(dy, dx), 0); bObj.scale.set(1, 1, 1); bObj.updateMatrix();
      this._queueStatic(t, seg.tag === 'funnel' ? this.mats.stoneTrim : this.mats.ironDark, new THREE.BoxGeometry(len, 28, 12), bObj.matrix);
    }

    // Rope-Brake Flippers (Oak + Emerald Stealth Wrap)
    for (const fl of this.m.flippers) {
      const pivot = new THREE.Group(); pivot.position.set(to3X(fl.px), 12, fl.py);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(fl.len, 14, 12), this.mats.oakWood); blade.position.x = fl.len * 0.5; blade.castShadow = true;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(22, 15, 13), this.mats.stealthEmerald); tip.position.x = fl.len - 11;
      pivot.add(blade, tip); this.tierGroups[fl.tier].add(pivot); this.dyn.flippers.push({ f: fl, pivot });
    }

    // Iron Shield Guard Bumpers
    for (const b of this.m.bumpers) {
      const grp = new THREE.Group(); grp.position.set(to3X(b.x), 0, b.y);
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(b.r, b.r * 1.1, 18, 10), this.mats.ironDark);
      shield.position.y = 9;
      const boss = new THREE.Mesh(new THREE.SphereGeometry(b.r * 0.58, 10, 8), this.mats.torchAmber);
      boss.position.y = 18;
      grp.add(shield, boss); this.tierGroups[b.tier].add(grp); this.dyn.bumpers.push({ b, grp });
    }

    // Iron Portcullis Drop Gates (Overhead Stone Arch + Sliding Spiked Bars)
    for (const dg of this.m.dropGates) {
      const w = dg.x2 - dg.x1, cx = to3X((dg.x1 + dg.x2) * 0.5);
      const arch = new THREE.Mesh(new THREE.BoxGeometry(w + 18, 10, 14), this.mats.stoneTrim);
      arch.position.set(cx, 54, dg.y);
      this.tierGroups[dg.tier].add(arch);

      const gateGrp = new THREE.Group();
      gateGrp.position.set(cx, 0, dg.y);
      const cross = new THREE.Mesh(new THREE.BoxGeometry(w, 6, 8), this.mats.ironDark);
      cross.position.y = 32;
      gateGrp.add(cross);
      for (let i = -3; i <= 3; i++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.4, 34, 6), this.mats.ironDark);
        bar.position.set((i / 3.5) * (w * 0.46), 19, 0);
        gateGrp.add(bar);
      }
      const glow = new THREE.Mesh(new THREE.BoxGeometry(w - 6, 4, 10), this.mats.stealthEmerald);
      glow.position.y = 3;
      gateGrp.add(glow);
      this.tierGroups[dg.tier].add(gateGrp);
      this.dyn.dropGates.push({ dg, gateGrp });
    }

    // Shadow Rope Chutes
    const chGeom = new THREE.SphereGeometry(3.2, 8, 8);
    for (const r of this.m.ramps) {
      const t = r.tier;
      const pts3 = r.spline.points.filter((_, i) => i % 2 === 0 || i === r.spline.points.length - 1).map((p, i, arr) => new THREE.Vector3(to3X(p.x), evalRampElevY(r, i / Math.max(1, arr.length - 1)), p.y));
      const curve = new THREE.CatmullRomCurve3(pts3);
      const bed = new THREE.TubeGeometry(curve, 24, r.halfWidth * 0.78, 6, false); bed.scale(1, 0.25, 1);
      this.tierGroups[t].add(new THREE.Mesh(bed, new THREE.MeshLambertMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.4, transparent: true, opacity: 0.45 })));
      for (let c = 0; c < 3; c++) {
        const cm = new THREE.Mesh(chGeom, new THREE.MeshBasicMaterial({ color: 0xa7f3d0 }));
        this.tierGroups[t].add(cm); this.dyn.railChasers.push({ mesh: cm, curve, offset: c / 3, speed: 0.56 });
      }
    }

    // Tier 10 Coiled Sleeping Dragon + Shining Gold Hoard Mound + Gems!
    const bot10 = tierTopY(10) + TIER_H, hz = bot10 - 165;
    for (const [mx, mz, mr, mh] of [[0, hz, 84, 34], [-95, hz + 20, 48, 22], [95, hz + 18, 52, 24]]) {
      const pile = new THREE.Mesh(new THREE.SphereGeometry(mr, 14, 10), this.mats.goldHoard);
      pile.scale.set(1.2, mh / mr, 0.9); pile.position.set(mx, mh * 0.35, mz);
      this.tierGroups[10].add(pile);
    }
    for (const [gx, gz] of [[-55, hz - 12], [58, hz - 8], [0, hz + 28], [-115, hz + 10], [118, hz + 12]]) {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(11, 0), gx === 0 ? this.mats.stealthEmerald : this.mats.rubyGem);
      gem.position.set(gx, 26, gz); this.tierGroups[10].add(gem);
    }
    // Coiled crimson dragon wrapped behind/around hoard mound
    for (let i = 0; i < 8; i++) {
      const a = -0.35 + (i / 7) * Math.PI * 1.15;
      const seg = new THREE.Mesh(new THREE.SphereGeometry(22 - i * 1.2, 10, 8), this.mats.dragonScale);
      seg.position.set(Math.cos(a) * 115, 22 + Math.sin(i * 0.7) * 8, hz - 32 - Math.sin(a) * 44);
      this.tierGroups[10].add(seg);
    }
    for (const sgn of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(74, 8, 38), this.mats.dragonWing);
      wing.position.set(sgn * 92, 46, hz - 52); wing.rotation.set(-0.28, sgn * 0.35, sgn * 0.25);
      this.tierGroups[10].add(wing);
    }
    const dragonHead = new THREE.Group();
    dragonHead.position.set(-42, 24, hz - 8);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(36, 22, 44), this.mats.dragonScale);
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(5, 22, 5), this.mats.goldHoard); hornL.position.set(-12, 18, -14); hornL.rotation.x = -0.5;
    const hornR = new THREE.Mesh(new THREE.ConeGeometry(5, 22, 5), this.mats.goldHoard); hornR.position.set(12, 18, -14); hornR.rotation.x = -0.5;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 8), this.mats.dragonEyeMat); eyeL.position.set(-14, 7, 10);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 8), this.mats.dragonEyeMat); eyeR.position.set(14, 7, 10);
    dragonHead.add(snout, hornL, hornR, eyeL, eyeR);
    this.tierGroups[10].add(dragonHead);
    this.dyn.dragonHead = dragonHead;
  }

  _buildVfxPools() {
    this.ballPool = [];
    const fg = new THREE.SphereGeometry(12, 16, 14);
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(fg, this.mats.thiefOrb); mesh.castShadow = true; mesh.visible = false;
      this.scene.add(mesh); this.ballPool.push(mesh);
    }
    this.particlePool = []; const pG = new THREE.OctahedronGeometry(3.4, 0);
    for (let i = 0; i < 150; i++) { const mat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 1 }); const m = new THREE.Mesh(pG, mat); m.visible = false; this.scene.add(m); this.particlePool.push({ mesh: m, mat }); }
    this.ringPool = []; const rG = new THREE.RingGeometry(0.84, 1, 20); rG.rotateX(-Math.PI * 0.5);
    for (let i = 0; i < 22; i++) { const mat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }); const m = new THREE.Mesh(rG, mat); m.visible = false; this.scene.add(m); this.ringPool.push({ mesh: m, mat }); }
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
    for (let i = this.popups.length - 1; i >= 0; i--) { const pp = this.popups[i]; pp.y += 36 * dt; pp.life -= dt * 1.05; if (pp.life <= 0) this.popups.splice(i, 1); }
  }

  _syncDynamicObjects(t) {
    for (const i of this.dyn.flippers) i.pivot.rotation.y = -i.f.angle;
    for (const i of this.dyn.bumpers) { const sc = 1 + (i.b.hit || 0) * 0.16; i.grp.scale.set(sc, 1, sc); }
    for (const i of this.dyn.dropGates) {
      const targetY = i.dg.passed ? 34 : 0;
      i.gateGrp.position.y += (targetY - i.gateGrp.position.y) * 0.35;
    }
    for (const tc of this.dyn.torches) {
      const fl = 0.88 + 0.18 * Math.sin(t * 9.5 + tc.phase);
      tc.mesh.scale.set(fl, 0.9 + 0.22 * Math.cos(t * 11 + tc.phase), fl);
    }
    if (this.dyn.dragonHead) {
      const woke = !!this.phys.dragonWoke;
      this.dyn.dragonHead.position.y = woke ? 58 + Math.sin(t * 8) * 5 : 24 + Math.sin(t * 1.6) * 2.2;
      this.dyn.dragonHead.rotation.x = woke ? -0.35 : 0.08;
      this.mats.dragonEyeMat.emissive.setHex(woke ? 0xef4444 : 0xd97706);
      this.mats.dragonEyeMat.emissiveIntensity = woke ? 1.8 : 0.6;
    }
    for (const i of this.dyn.railChasers) { const p = i.curve.getPoint((t * i.speed + i.offset) % 1); i.mesh.position.set(p.x, p.y + 8, p.z); }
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
      ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)'; ctx.strokeText(pp.text, sx, sy); ctx.fillStyle = pp.color; ctx.fillText(pp.text, sx, sy); ctx.restore();
    }
  }

  render(dt = 0.016) {
    this.director.applyToCamera(this.camera, this.cssW, this.cssH, this.viewWorldH, this.fovKick, this.shake);
    const lookZ = this.director.lookZ;
    this.sunLight.position.set(170, 820, lookZ + 260); this.sunLight.target.position.set(0, 0, lookZ);
    const visMin = clamp(yToTier(Math.max(0, lookZ - 860)), 1, 10), visMax = clamp(yToTier(lookZ + 860), 1, 10);
    for (let k = 1; k <= 10; k++) this.tierGroups[k].visible = k >= visMin && k <= visMax;
    this._syncDynamicObjects(this.phys.time);
    this.renderer.render(this.scene, this.camera);
    this._renderPopupsOverlay();
  }
}
