// SOLARIS LINKS — Real-Time 3D Golf Links Renderer (Three.js r160)
// Striped Augusta-style fairways, bunkers, water ponds, batched pine trees, braided rails,
// dimpled golf ball, animated windmills & flagsticks, Clubhouse Trophy Pavilion, CinematicCameraDirector.

import * as THREE from '../vendor/three.module.min.js';
import {
  WORLD_W,
  TIER_H,
  TOTAL_H,
  TIER_THEMES,
  PLAYFIELD_CX,
  tierTopY,
  yToTier,
  evalRampElevY,
  evalWireformElevY,
} from './levels.js';
import { CinematicCameraDirector } from './camera.js';

const FOV_DEG = 44;
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function smoothstep(t) { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); }
function to3X(x) { return x - WORLD_W * 0.5; }

function mergeStaticGeoms(geoms) {
  if (!geoms || geoms.length === 0) return null;
  if (geoms.length === 1) return geoms[0];
  const nonIdx = [];
  let totalVerts = 0;
  for (let i = 0; i < geoms.length; i++) {
    let g = geoms[i];
    if (g.index) { const ni = g.toNonIndexed(); g.dispose(); g = ni; }
    if (!g.attributes.normal) g.computeVertexNormals();
    totalVerts += g.attributes.position.count;
    nonIdx.push(g);
  }
  const posArr = new Float32Array(totalVerts * 3);
  const normArr = new Float32Array(totalVerts * 3);
  const uvArr = new Float32Array(totalVerts * 2);
  let off3 = 0, off2 = 0;
  for (const g of nonIdx) {
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const u = g.attributes.uv;
    const c3 = p.count * 3, c2 = p.count * 2;
    posArr.set(p.array.length === c3 ? p.array : p.array.subarray(0, c3), off3);
    if (n) normArr.set(n.array.length === c3 ? n.array : n.array.subarray(0, c3), off3);
    if (u) uvArr.set(u.array.length === c2 ? u.array : u.array.subarray(0, c2), off2);
    off3 += c3; off2 += c2;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  return merged;
}

function createGolfBallTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 128, 64);
  ctx.fillStyle = '#d1d5db';
  for (let y = 6; y < 64; y += 9) {
    for (let x = ((y / 9) & 1) * 4 + 4; x < 128; x += 9) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHoleDeckTexture(tier, m) {
  const W = 512, H = 896;
  const sx = W / WORLD_W;
  const sy = H / TIER_H;
  const top = tierTopY(tier);

  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');

  // Deep pine rough outer carpet
  ctx.fillStyle = '#14532d';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#166534';
  for (let y = 0; y < H; y += 36) {
    if ((Math.floor(y / 36) & 1) === 0) ctx.fillRect(0, y, W, 36);
  }

  // Fairway wide hourglass mowed stripes
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(120 * sx, 70 * sy, 330 * sx, 760 * sy, 85 * sx);
  ctx.clip();
  for (let y = 0; y < H; y += 28) {
    ctx.fillStyle = (Math.floor(y / 28) & 1) === 0 ? '#22c55e' : '#16a34a';
    ctx.fillRect(0, y, W, 28);
  }
  // Center Fairway Express brighter stripe
  ctx.fillStyle = 'rgba(134, 239, 172, 0.28)';
  ctx.fillRect(235 * sx, 20 * sy, 102 * sx, 840 * sy);
  ctx.restore();

  if (tier < 10) {
    // Putting green apron at top of hole
    const flag = m.cupFlags.find((f) => f.tier === tier);
    const gx = (flag ? flag.x : PLAYFIELD_CX) * sx;
    const gy = (flag ? (flag.y - top) : 150) * sy;
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(gx, gy + 16, 125 * sx, 85 * sy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Sand Bunkers
    for (const bk of m.bunkers) {
      if (bk.tier !== tier) continue;
      const bx = bk.x * sx, by = (bk.y - top) * sy;
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(bx, by, bk.rx * sx, bk.ry * sy, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Water Hazards
    for (const w of m.waters) {
      if (w.tier !== tier) continue;
      const wx = w.x * sx, wy = (w.y - top) * sy;
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.ellipse(wx, wy, w.rx * sx, w.ry * sy, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  } else {
    // 19th Clubhouse Stone Plaza + Putting Green
    ctx.fillStyle = '#86efac';
    ctx.beginPath();
    ctx.arc(PLAYFIELD_CX * sx, 250 * sy, 175 * sx, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 5;
    ctx.stroke();
  }

  // Painted fairways chevrons
  ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
  for (let cy = 620; cy >= 240; cy -= 110) {
    const px = PLAYFIELD_CX * sx, py = cy * sy;
    ctx.beginPath();
    ctx.moveTo(px, py - 14);
    ctx.lineTo(px + 20, py + 8);
    ctx.lineTo(px + 8, py + 8);
    ctx.lineTo(px, py);
    ctx.lineTo(px - 8, py + 8);
    ctx.lineTo(px - 20, py + 8);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class Renderer {
  constructor(canvas, machine, physics) {
    this.canvas = canvas;
    this.fxCanvas = document.getElementById('fx-canvas');
    this.fxCtx = this.fxCanvas ? this.fxCanvas.getContext('2d') : null;
    this.edgeEl = document.getElementById('edge-flash');

    this.m = machine;
    this.phys = physics;
    this.director = new CinematicCameraDirector();
    this.camY = tierTopY(1) - 60;
    this.actionBlend = 0;
    this.shake = 0;
    this.fovKick = 0;
    this.beamBoost = 0;
    this.sweepT = 0;
    this.sweepDur = 1.6;
    this.edgeGlow = 0;
    this.edgeColor = '#fde047';
    this.viewWorldH = 1040;
    this.litTiers = new Set([1]);
    this.starShimmerActive = false;

    this.particles = [];
    this.rings = [];
    this.popups = [];
    this._projVec = new THREE.Vector3();
    this._tmpColor = new THREE.Color();

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.28;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.setClearColor(0x0b2214, 1);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x11361f, 0.00016);
    this.camera = new THREE.PerspectiveCamera(FOV_DEG, 600 / 920, 40, 6200);

    this.hemiLight = new THREE.HemisphereLight(0xfef9c3, 0x14532d, 1.25);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 2.1);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(512, 512);
    this.sunLight.shadow.camera.left = -360;
    this.sunLight.shadow.camera.right = 360;
    this.sunLight.shadow.camera.top = 640;
    this.sunLight.shadow.camera.bottom = -640;
    this.sunLight.shadow.camera.near = 120;
    this.sunLight.shadow.camera.far = 1800;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.tierGlowLight = new THREE.PointLight(0xfde047, 1.4, 960, 0.72);
    this.scene.add(this.tierGlowLight);

    this.golfTex = createGolfBallTexture();
    this.mats = {
      timber: new THREE.MeshLambertMaterial({ color: 0x5c3419 }),
      pineLeaf: new THREE.MeshLambertMaterial({ color: 0x15803d, emissive: 0x052e16, emissiveIntensity: 0.25 }),
      pineDark: new THREE.MeshLambertMaterial({ color: 0x14532d }),
      brass: new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.22 }),
      brightBrass: new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xca8a04, emissiveIntensity: 0.2, metalness: 0.88, roughness: 0.16 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.9, roughness: 0.14 }),
      whiteClub: new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
      darkRubber: new THREE.MeshLambertMaterial({ color: 0x1f2937 }),
      flagRed: new THREE.MeshLambertMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.35 }),
      flagGold: new THREE.MeshLambertMaterial({ color: 0xfde047, emissive: 0xca8a04, emissiveIntensity: 0.5 }),
      golfBall: new THREE.MeshLambertMaterial({ color: 0xffffff, map: this.golfTex }),
    };

    this.tierGroups = new Array(11).fill(null);
    for (let t = 1; t <= 10; t++) {
      const g = new THREE.Group();
      this.scene.add(g);
      this.tierGroups[t] = g;
    }

    this._staticBatches = Array.from({ length: 11 }, () => new Map());
    this._batchObj = new THREE.Object3D();
    this.tierLighting = {};
    this.dyn = {
      flippers: [], bumpers: [], slingshots: [], barriers: [],
      saucers: [], targets: [], bashToys: [], cupFlags: [],
      summitSeals: [], railChasers: [], kickbacks: [], saverPosts: [],
    };

    this._buildLinksWorld();
    this._flushStaticBatches();
    this._buildVfxPools();
    this.setLitTiers(this.litTiers);
    this.resize();
  }

  _queueStatic(tier, mat, geom, matrix = null) {
    const t = clamp(tier, 1, 10);
    if (matrix) geom.applyMatrix4(matrix);
    let list = this._staticBatches[t].get(mat);
    if (!list) { list = []; this._staticBatches[t].set(mat, list); }
    list.push(geom);
  }

  _flushStaticBatches() {
    for (let t = 1; t <= 10; t++) {
      for (const [mat, geoms] of this._staticBatches[t]) {
        const merged = mergeStaticGeoms(geoms);
        if (merged) this.tierGroups[t].add(new THREE.Mesh(merged, mat));
      }
      this._staticBatches[t].clear();
    }
  }

  setCinematicEnabled(on) { return this.director.setEnabled(on); }
  getCameraTelemetry() { return this.director.getTelemetry(); }
  setStarShimmer(on) { this.starShimmerActive = !!on; }
  addShake(a) { this.shake = Math.min(18, this.shake + a); }
  beamSurge(a = 0.7) { this.beamBoost = Math.min(1.5, Math.max(this.beamBoost, a)); }
  fovPunch(a = 4) { this.fovKick = Math.min(10, Math.max(this.fovKick, a)); }
  pulseEdge(c) { this.edgeColor = c; this.edgeGlow = 1.0; }
  startSweep() { this.sweepT = this.sweepDur; }
  flashGate(tier) {
    const b = this.dyn.barriers.find((x) => x.bar.tier === tier);
    if (b) b.flashT = 1.0;
  }

  setLitTiers(litSet) {
    this.litTiers = litSet instanceof Set ? litSet : new Set(litSet || [1]);
    for (let t = 1; t <= 10; t++) {
      const lit = this.litTiers.has(t);
      const tl = this.tierLighting[t];
      if (tl?.deckMat) tl.deckMat.emissiveIntensity = lit ? 0.42 : 0.16;
    }
  }

  triggerShatterCam(x, y, kind = 'gate') {
    this.director.triggerImpact(x, y, kind);
  }

  spawnSparks(x, y, color, count = 14, speed = 220) {
    for (let i = 0; i < count && this.particles.length < 150; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      this.particles.push({
        x, y, zElev: 18, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, vz: 60 + Math.random() * 110,
        size: 3.5 + Math.random() * 2.5, life: 1.0, decay: 1.9, color, kind: 'spark', rot: 0, vrot: 4,
      });
    }
  }

  spawnConfetti(x, y, colors, count = 24) {
    for (let i = 0; i < count && this.particles.length < 150; i++) {
      const a = Math.random() * Math.PI * 2;
      this.particles.push({
        x, y, zElev: 26, vx: Math.cos(a) * (100 + Math.random() * 200), vy: Math.sin(a) * (100 + Math.random() * 200),
        vz: 140 + Math.random() * 140, size: 5.0, life: 1.15, decay: 1.1,
        color: colors[i % colors.length], kind: 'shard', rot: Math.random() * 3, vrot: 6,
      });
    }
  }

  spawnRisingStream(x, y, color, count = 12) {
    for (let i = 0; i < count && this.particles.length < 150; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 24, y, zElev: 12,
        vx: (Math.random() - 0.5) * 40, vy: -(180 + Math.random() * 180), vz: 45,
        size: 4.0, life: 0.9, decay: 1.4, color, kind: 'rise', rot: 0, vrot: 0,
      });
    }
  }

  spawnShards(x, y, color, count = 24) { this.spawnConfetti(x, y, [color, '#fde047', '#ffffff'], count); }

  spawnRing(x, y, maxR, color = '#fde047', speed = 2.8) {
    if (this.rings.length < 22) {
      this.rings.push({ x, y, r: 10, maxR, color, life: 1.0, speed });
    }
  }

  spawnPopup(x, y, text, color = '#fde047', big = false) {
    if (this.popups.length > 14) this.popups.shift();
    this.popups.push({ x, y, text, color, life: 1.0, big });
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(400, Math.round(rect.height));
    this.cssW = w; this.cssH = h; this.dpr = dpr;
    this.viewWorldH = h / (w / WORLD_W);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.fxCanvas) { this.fxCanvas.width = w * dpr; this.fxCanvas.height = h * dpr; }
  }

  _buildLinksWorld() {
    const bObj = this._batchObj;

    // Outer wooden timber park rails
    const sideWallGeom = new THREE.BoxGeometry(24, 68, TOTAL_H + 340);
    const lRail = new THREE.Mesh(sideWallGeom, this.mats.timber);
    lRail.position.set(to3X(10), 26, TOTAL_H * 0.5);
    const rRail = new THREE.Mesh(sideWallGeom, this.mats.timber);
    rRail.position.set(to3X(584), 26, TOTAL_H * 0.5);
    const divGeom = new THREE.BoxGeometry(10, 42, 760);
    const pDiv = new THREE.Mesh(divGeom, this.mats.timber);
    pDiv.position.set(to3X(540), 21, tierTopY(1) + TIER_H - 380);
    this.scene.add(lRail, rRail, pDiv);

    // Tier decks + Pine Tree Lining + Tee Apron
    const deckGeom = new THREE.PlaneGeometry(564, TIER_H);
    const apronMat = new THREE.MeshLambertMaterial({ color: 0x0d3b1e });
    const apron = new THREE.Mesh(new THREE.BoxGeometry(580, 26, 200), apronMat);
    apron.position.set(0, 12, TOTAL_H + 92);
    this.scene.add(apron);

    const trunkProto = new THREE.CylinderGeometry(4, 5.5, 22, 6);
    const cone1Proto = new THREE.ConeGeometry(19, 32, 7);
    const cone2Proto = new THREE.ConeGeometry(14, 24, 7);

    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t);
      const tex = createHoleDeckTexture(t, this.m);
      const deckMat = new THREE.MeshLambertMaterial({
        color: 0xffffff,
        map: tex,
        emissive: new THREE.Color(0x0d3b1e),
        emissiveMap: tex,
        emissiveIntensity: 0.4,
      });
      const deck = new THREE.Mesh(deckGeom, deckMat);
      deck.rotation.x = -Math.PI * 0.5;
      deck.position.set(0, 0, top + TIER_H * 0.5);
      deck.receiveShadow = true;
      this.tierGroups[t].add(deck);
      this.tierLighting[t] = { deckMat };

      // Scenic Batched Pine Trees outside active central climb line
      for (const sx of [42, 524]) {
        for (const dz of [120, 310, 520, 710]) {
          if (t === 1 && sx > 500 && dz > 200) continue;
          const px = to3X(sx), pz = top + dz;
          bObj.rotation.set(0, 0, 0); bObj.scale.set(1, 1, 1);
          bObj.position.set(px, 11, pz); bObj.updateMatrix();
          this._queueStatic(t, this.mats.timber, trunkProto.clone(), bObj.matrix);
          bObj.position.set(px, 34, pz); bObj.updateMatrix();
          this._queueStatic(t, this.mats.pineLeaf, cone1Proto.clone(), bObj.matrix);
          bObj.position.set(px, 48, pz); bObj.updateMatrix();
          this._queueStatic(t, this.mats.pineDark, cone2Proto.clone(), bObj.matrix);
        }
      }
    }
    trunkProto.dispose(); cone1Proto.dispose(); cone2Proto.dispose();

    // Inner walls
    for (const seg of this.m.segments) {
      if (seg.tag === 'outer' || seg.tag === 'plunger') continue;
      const t = clamp(yToTier((seg.ay + seg.by) * 0.5), 1, 10);
      const dx = seg.bx - seg.ax, dy = seg.by - seg.ay;
      const len = Math.hypot(dx, dy);
      if (len < 2) continue;
      bObj.position.set(to3X((seg.ax + seg.bx) * 0.5), 16, (seg.ay + seg.by) * 0.5);
      bObj.rotation.set(0, -Math.atan2(dy, dx), 0);
      bObj.scale.set(1, 1, 1);
      bObj.updateMatrix();
      this._queueStatic(t, seg.tag === 'arch' ? this.mats.brightBrass : this.mats.timber, new THREE.BoxGeometry(len, 28, 8), bObj.matrix);
    }

    // Golf Club Flippers
    for (const fl of this.m.flippers) {
      const t = clamp(fl.tier, 1, 10);
      const pivot = new THREE.Group();
      pivot.position.set(to3X(fl.px), 13, fl.py);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(fl.len, 14, 13), this.mats.whiteClub);
      blade.position.x = fl.len * 0.5;
      blade.castShadow = true;
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 15, 10), this.mats.brass);
      tip.position.x = fl.len;
      pivot.add(blade, tip);
      this.tierGroups[t].add(pivot);
      this.dyn.flippers.push({ f: fl, pivot });
    }

    // Yardage Bumpers
    for (const b of this.m.bumpers) {
      const t = clamp(b.tier, 1, 10);
      const grp = new THREE.Group();
      grp.position.set(to3X(b.x), 0, b.y);
      const capMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(b.color), emissive: new THREE.Color(b.color), emissiveIntensity: 0.35 });
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.92, b.r * 1.02, 16, 14), capMat);
      cap.position.y = 14;
      cap.castShadow = true;
      const pinTop = new THREE.Mesh(new THREE.SphereGeometry(8, 10, 10), this.mats.brightBrass);
      pinTop.position.y = 26;
      grp.add(cap, pinTop);
      this.tierGroups[t].add(grp);
      this.dyn.bumpers.push({ b, grp, capMat });
    }

    // Slingshots
    for (const s of this.m.slingshots) {
      const t = clamp(s.tier, 1, 10);
      const a = s.verts[0], bPt = s.verts[1];
      const len = Math.hypot(bPt[0] - a[0], bPt[1] - a[1]);
      const sMat = new THREE.MeshLambertMaterial({ color: 0x22c55e, emissive: 0x15803d, emissiveIntensity: 0.35 });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, 16, 8), sMat);
      mesh.position.set(to3X((a[0] + bPt[0]) * 0.5), 11, (a[1] + bPt[1]) * 0.5);
      mesh.rotation.y = -Math.atan2(bPt[1] - a[1], bPt[0] - a[0]);
      this.tierGroups[t].add(mesh);
      this.dyn.slingshots.push({ s, sMat });
    }

    // Hedge Barriers
    for (const bar of this.m.barriers) {
      const t = clamp(bar.tier, 1, 10);
      const grp = new THREE.Group();
      const span = bar.x2 - bar.x1;
      const shardMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(bar.color), emissive: 0x166534, emissiveIntensity: 0.65, transparent: true, opacity: 0.9 });
      const wall = new THREE.Mesh(new THREE.BoxGeometry(span, 34, 14), shardMat);
      wall.position.set(to3X((bar.x1 + bar.x2) * 0.5), 22, bar.y);
      grp.add(wall);
      this.tierGroups[t].add(grp);
      this.dyn.barriers.push({ bar, grp, shardMat, flashT: 0 });
    }

    // Fairway Express Ramps (ornate braided brass guides + timber risers)
    const chaserGeom = new THREE.SphereGeometry(3.4, 8, 8);
    for (const r of this.m.ramps) {
      const t = clamp(r.tier, 1, 10);
      const pts = r.spline.points.filter((_, i) => i % 2 === 0 || i === r.spline.points.length - 1);
      const pts3 = pts.map((p, i) => new THREE.Vector3(to3X(p.x), evalRampElevY(r, i / Math.max(1, pts.length - 1)), p.y));
      const curve = new THREE.CatmullRomCurve3(pts3);
      const bedMat = new THREE.MeshLambertMaterial({ color: 0x4ade80, emissive: 0x166534, emissiveIntensity: 0.4, transparent: true, opacity: 0.45 });
      const tubeGeom = new THREE.TubeGeometry(curve, 24, r.halfWidth * 0.85, 6, false);
      tubeGeom.scale(1, 0.25, 1);
      this.tierGroups[t].add(new THREE.Mesh(tubeGeom, bedMat));

      for (const sgn of [-1, 1]) {
        const railPts = pts3.map((p) => new THREE.Vector3(p.x + r.halfWidth * sgn, p.y + 8, p.z));
        this._queueStatic(t, this.mats.brightBrass, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 20, 2.0, 5, false));
      }
      for (let i = 2; i < pts3.length - 1; i += 3) {
        const p = pts3[i];
        bObj.position.set(p.x, p.y + 14, p.z); bObj.rotation.set(0, 0, 0); bObj.scale.set(1, 1, 1); bObj.updateMatrix();
        this._queueStatic(t, this.mats.brass, new THREE.TorusGeometry(r.halfWidth + 2, 2.2, 6, 14, Math.PI), bObj.matrix);
      }
      for (let c = 0; c < 3; c++) {
        const cm = new THREE.Mesh(chaserGeom, new THREE.MeshBasicMaterial({ color: 0xfde047 }));
        this.tierGroups[t].add(cm);
        this.dyn.railChasers.push({ mesh: cm, curve, offset: c / 3, speed: 0.48 });
      }
    }

    // Cart-Path Wireforms
    for (const wf of this.m.wireforms) {
      const t = clamp(wf.tier, 1, 10);
      const pts3 = wf.spline.points.filter((_, i) => i % 2 === 0).map((p, i, arr) =>
        new THREE.Vector3(to3X(p.x), evalWireformElevY(wf, i / Math.max(1, arr.length - 1)), p.y));
      for (const sgn of [-1, 1]) {
        const rp = pts3.map((p) => new THREE.Vector3(p.x + 8 * sgn, p.y, p.z));
        this._queueStatic(t, this.mats.brass, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), 16, 1.8, 5, false));
      }
    }

    // Putting Cup Scoops + Animated Flagsticks
    for (const sc of this.m.saucers) {
      const t = clamp(sc.tier, 1, 10);
      const cx = to3X(sc.x);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(sc.r, sc.r, 4, 20), this.mats.brass);
      ring.position.set(cx, 2, sc.y);
      const hole = new THREE.Mesh(new THREE.CircleGeometry(sc.r * 0.72, 18), new THREE.MeshBasicMaterial({ color: 0x050505 }));
      hole.rotation.x = -Math.PI * 0.5;
      hole.position.set(cx, 4.3, sc.y);
      this.tierGroups[t].add(ring, hole);

      const poleGrp = new THREE.Group();
      poleGrp.position.set(cx, 4, sc.y);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 78, 8), this.mats.whiteClub);
      pole.position.y = 39;
      const flag = new THREE.Mesh(new THREE.BoxGeometry(24, 15, 2), this.mats.flagRed);
      flag.position.set(12, 68, 0);
      poleGrp.add(pole, flag);
      this.tierGroups[t].add(poleGrp);
      const cf = this.m.cupFlags.find((f) => f.hole === sc.hole);
      this.dyn.cupFlags.push({ cf, poleGrp, flag });
    }

    // Bash Toys (Par-5 Windmills & Tier 10 Claret Jug Trophy)
    for (const toy of this.m.bashToys) {
      const t = clamp(toy.tier, 1, 10);
      const grp = new THREE.Group();
      grp.position.set(to3X(toy.x), 0, toy.y);
      const mover = new THREE.Group();
      if (toy.kind === 'windmill') {
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(10, 16, 48, 8), this.mats.whiteClub);
        tower.position.y = 24;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(13, 18, 8), this.mats.flagRed);
        roof.position.y = 55;
        grp.add(tower, roof);
        mover.position.set(0, 40, 14);
        for (let b = 0; b < 4; b++) {
          const blade = new THREE.Mesh(new THREE.BoxGeometry(8, 28, 2), this.mats.brightBrass);
          blade.rotation.z = b * (Math.PI * 0.5);
          blade.position.set(Math.cos(blade.rotation.z + Math.PI * 0.5) * 14, Math.sin(blade.rotation.z + Math.PI * 0.5) * 14, 0);
          mover.add(blade);
        }
      } else {
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(20, 24, 14, 14), this.mats.timber);
        plinth.position.y = 7;
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(16, 8, 34, 14), this.mats.brightBrass);
        cup.position.y = 34;
        const finial = new THREE.Mesh(new THREE.SphereGeometry(9, 10, 10), this.mats.chrome);
        finial.position.y = 54;
        grp.add(plinth);
        mover.add(cup, finial);
      }
      grp.add(mover);
      this.tierGroups[t].add(grp);
      this.dyn.bashToys.push({ bt: toy, grp, mover });
    }

    // Tier 10 Champion Putt Summit Seals
    for (const sl of this.m.summitSeals) {
      const sealMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(sl.color), emissive: new THREE.Color(sl.color), emissiveIntensity: 0.7 });
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(sl.r * 0.65, 0), sealMat);
      gem.position.set(to3X(sl.x), 24, sl.y);
      this.tierGroups[10].add(gem);
      this.dyn.summitSeals.push({ sl, gem, sealMat });
    }

    // Kickbacks & Savers
    for (const kb of this.m.kickbacks) {
      const mat = new THREE.MeshLambertMaterial({ color: 0xfde047, emissive: 0xca8a04, emissiveIntensity: 0.8 });
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 14, 10), mat);
      mesh.position.set(to3X(kb.x), 9, kb.y);
      this.tierGroups[kb.tier].add(mesh);
      this.dyn.kickbacks.push({ kb, mat });
    }
    for (const sp of this.m.saverPosts) {
      const mat = new THREE.MeshLambertMaterial({ color: 0x4ade80, emissive: 0x16a34a, emissiveIntensity: 0.7 });
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 20, 12), mat);
      mesh.position.set(to3X(sp.x), 10, sp.y);
      this.tierGroups[sp.tier].add(mesh);
      this.dyn.saverPosts.push({ sp, mesh, mat });
    }
  }

  _buildVfxPools() {
    this.ballPool = [];
    const sphereGeom = new THREE.SphereGeometry(12, 18, 16);
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(sphereGeom, this.mats.golfBall);
      mesh.castShadow = true;
      mesh.visible = false;
      this.scene.add(mesh);
      this.ballPool.push({ mesh });
    }
    this.particlePool = [];
    const pGeom = new THREE.OctahedronGeometry(3.5, 0);
    for (let i = 0; i < 150; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(pGeom, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particlePool.push({ mesh, mat });
    }
    this.ringPool = [];
    const rGeom = new THREE.RingGeometry(0.84, 1.0, 22);
    rGeom.rotateX(-Math.PI * 0.5);
    for (let i = 0; i < 24; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
      const mesh = new THREE.Mesh(rGeom, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.ringPool.push({ mesh, mat });
    }
  }

  updateCamera(dt, mode, attractTime, focusTier = null, stepDirector = true) {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);
    if (stepDirector) {
      this.director.step(dt, this.phys, mode, attractTime, focusTier, this.viewWorldH);
    }
    this.camY = this.director.camY;
    this.actionBlend = this.director.blend;
  }

  updateEffects(dt) {
    if (this.beamBoost > 0) this.beamBoost = Math.max(0, this.beamBoost - dt * 0.65);
    if (this.fovKick > 0.02) this.fovKick *= Math.exp(-5.2 * dt); else this.fovKick = 0;
    if (this.sweepT > 0) this.sweepT = Math.max(0, this.sweepT - dt);
    if (this.edgeGlow > 0 && this.edgeEl) {
      this.edgeGlow = Math.max(0, this.edgeGlow - dt * 1.4);
      this.edgeEl.style.opacity = (this.edgeGlow * 0.55).toFixed(3);
      this.edgeEl.style.boxShadow = `inset 0 0 90px 10px ${this.edgeColor}`;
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
      p.x += p.vx * dt; p.y += p.vy * dt; p.zElev = Math.max(2, p.zElev + p.vz * dt);
      p.vz -= 220 * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pp = this.popups[i];
      pp.y -= 36 * dt; pp.life -= dt * 1.05;
      if (pp.life <= 0) this.popups.splice(i, 1);
    }
  }

  _syncDynamicObjects(t, dt = 0.016) {
    for (const item of this.dyn.flippers) item.pivot.rotation.y = -item.f.angle;
    for (const item of this.dyn.bumpers) {
      const sc = 1 + (item.b.hit || 0) * 0.16;
      item.grp.scale.set(sc, 1, sc);
      item.capMat.emissiveIntensity = 0.35 + (item.b.hit || 0) * 1.4;
    }
    for (const item of this.dyn.barriers) item.grp.visible = !item.bar.broken;
    for (const item of this.dyn.cupFlags) {
      if (item.cf?.sunk) {
        item.poleGrp.position.y = 26;
        item.flag.material = this.mats.flagGold;
      } else {
        item.poleGrp.position.y = 4;
        item.flag.rotation.y = Math.sin(t * 3 + item.cf.hole) * 0.22;
      }
    }
    for (const item of this.dyn.bashToys) {
      if (item.bt.kind === 'windmill') item.mover.rotation.z = t * 2.1;
      else item.mover.rotation.y = t * 1.3;
    }
    for (const item of this.dyn.summitSeals) {
      item.gem.rotation.y = t * 2.0 + item.sl.idx;
      item.gem.scale.setScalar(item.sl.sealed ? 0.35 : 1 + Math.sin(t * 4) * 0.08);
    }
    for (const item of this.dyn.railChasers) {
      const u = (t * item.speed + item.offset) % 1;
      const p = item.curve.getPoint(u);
      item.mesh.position.set(p.x, p.y + 8, p.z);
    }
    for (const item of this.dyn.saverPosts) {
      item.mesh.position.y = item.sp.active ? 10 : -18;
    }
    const balls = this.phys.balls;
    for (let i = 0; i < this.ballPool.length; i++) {
      const slot = this.ballPool[i];
      if (i < balls.length) {
        const b = balls[i];
        slot.mesh.visible = true;
        slot.mesh.position.set(to3X(b.x), b.y3d ?? 12, b.y);
        slot.mesh.rotation.x += (b.vy || 0) * dt * 0.04;
        slot.mesh.rotation.z -= (b.vx || 0) * dt * 0.04;
      } else {
        slot.mesh.visible = false;
      }
    }
    for (let i = 0; i < this.particlePool.length; i++) {
      const sl = this.particlePool[i];
      if (i < this.particles.length) {
        const p = this.particles[i];
        sl.mesh.visible = true;
        sl.mesh.position.set(to3X(p.x), p.zElev, p.y);
        sl.mesh.scale.setScalar(Math.max(0.2, p.life) * (p.size / 3.5));
        sl.mat.color.set(p.color);
        sl.mat.opacity = clamp(p.life, 0, 1);
      } else sl.mesh.visible = false;
    }
    for (let i = 0; i < this.ringPool.length; i++) {
      const sl = this.ringPool[i];
      if (i < this.rings.length) {
        const rg = this.rings[i];
        sl.mesh.visible = true;
        sl.mesh.position.set(to3X(rg.x), 3, rg.y);
        sl.mesh.scale.set(rg.r, 1, rg.r);
        sl.mat.color.set(rg.color);
        sl.mat.opacity = clamp(rg.life, 0, 1);
      } else sl.mesh.visible = false;
    }
  }

  _renderPopupsOverlay() {
    if (!this.fxCtx) return;
    const ctx = this.fxCtx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.cssW, this.cssH);
    const proj = this._projVec;
    for (const pp of this.popups) {
      proj.set(to3X(pp.x), 34, pp.y).project(this.camera);
      if (proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * this.cssW;
      const sy = (-proj.y * 0.5 + 0.5) * this.cssH;
      ctx.save();
      ctx.globalAlpha = clamp(pp.life, 0, 1);
      ctx.font = pp.big ? '800 17px "JetBrains Mono", monospace' : '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(4, 18, 10, 0.9)';
      ctx.strokeText(pp.text, sx, sy);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, sx, sy);
      ctx.restore();
    }
  }

  render(dt = 0.016) {
    const t = this.phys.time;
    this.director.applyToCamera(this.camera, this.cssW, this.cssH, this.viewWorldH, this.fovKick, this.shake);
    const lookZ = this.director.lookZ;
    this.sunLight.position.set(170, 820, lookZ - 260);
    this.sunLight.target.position.set(0, 0, lookZ);
    this.tierGlowLight.position.set(0, 220, lookZ - 120);

    const visMin = clamp(yToTier(lookZ + 560), 1, 10);
    const visMax = clamp(yToTier(Math.max(0, lookZ - 860)), 1, 10);
    for (let k = 1; k <= 10; k++) {
      this.tierGroups[k].visible = k >= visMin && k <= visMax;
    }

    this._syncDynamicObjects(t, dt);
    this.renderer.render(this.scene, this.camera);
    this._renderPopupsOverlay();
  }
}
