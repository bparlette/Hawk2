// SOLARIS RINK — 3D Ice Arena Renderer (Black Cylinder Puck, Moving Goalies, Goal Nets, Raining Hats)

import * as THREE from '../vendor/three.module.min.js';
import { WORLD_W, TIER_H, TOTAL_H, TIER_THEMES, PLAYFIELD_CX, tierTopY, yToTier, evalRampElevY, evalWireformElevY } from './levels.js';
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

function createRinkDeckTexture(tier) {
  const W = 512, H = 896;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  // Glossy crisp ice surface
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0, '#bae6fd'); g.addColorStop(0.5, '#f0f9ff'); g.addColorStop(1, '#bae6fd');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // Subtle Zamboni ice buff bands
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  for (let x = 20; x < W - 20; x += 64) ctx.fillRect(x, 0, 28, H);

  // Red center line & two Blue Lines
  ctx.fillStyle = 'rgba(225, 29, 72, 0.72)'; ctx.fillRect(20, 440, W - 40, 10);
  ctx.fillStyle = 'rgba(37, 99, 235, 0.68)';
  ctx.fillRect(20, 270, W - 40, 9); ctx.fillRect(20, 610, W - 40, 9);

  // Center faceoff circle
  ctx.strokeStyle = 'rgba(225, 29, 72, 0.75)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(W * 0.485, 445, 76, 0, Math.PI * 2); ctx.stroke();

  // Blue Goal Crease semi-circle near top goal net
  ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.beginPath(); ctx.arc(W * 0.485, 132, 54, 0, Math.PI, false); ctx.fill();
  ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 3; ctx.stroke();

  // Breakaway arrows
  ctx.fillStyle = 'rgba(14, 165, 233, 0.25)';
  for (let cy = 540; cy >= 210; cy -= 110) {
    ctx.beginPath(); ctx.moveTo(248, cy - 12); ctx.lineTo(268, cy + 8); ctx.lineTo(256, cy + 8); ctx.lineTo(248, cy); ctx.lineTo(240, cy + 8); ctx.lineTo(228, cy + 8); ctx.closePath(); ctx.fill();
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

    this.m = machine; this.phys = physics;
    this.director = new CinematicCameraDirector();
    this.camY = tierTopY(1) - 60; this.actionBlend = 0; this.shake = 0; this.fovKick = 0;
    this.edgeGlow = 0; this.edgeColor = '#f43f5e'; this.viewWorldH = 1040;
    this.litTiers = new Set([1]); this.hatRainActive = false;

    this.particles = []; this.rings = []; this.popups = []; this.hats = [];
    this._projVec = new THREE.Vector3();

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.setClearColor(0x041020, 1);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x071a30, 0.00014);
    this.camera = new THREE.PerspectiveCamera(FOV_DEG, 600 / 920, 40, 6200);

    this.scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x0c4a6e, 1.35));
    this.sunLight = new THREE.DirectionalLight(0xffffff, 1.85);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(512, 512);
    this.sunLight.shadow.camera.left = -360; this.sunLight.shadow.camera.right = 360;
    this.sunLight.shadow.camera.top = 640; this.sunLight.shadow.camera.bottom = -640;
    this.scene.add(this.sunLight, this.sunLight.target);

    this.mats = {
      boards: new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
      redLine: new THREE.MeshLambertMaterial({ color: 0xe11d48, emissive: 0x9f1239, emissiveIntensity: 0.4 }),
      blueLine: new THREE.MeshLambertMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.3 }),
      stickTape: new THREE.MeshLambertMaterial({ color: 0xfef9c3 }),
      puckBlack: new THREE.MeshLambertMaterial({ color: 0x0f172a, emissive: 0x1e293b, emissiveIntensity: 0.2 }),
      puckRim: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xfde047, metalness: 0.85, roughness: 0.18 }),
      silver: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.14 }),
    };

    this.tierGroups = new Array(11).fill(null);
    for (let t = 1; t <= 10; t++) { const g = new THREE.Group(); this.scene.add(g); this.tierGroups[t] = g; }

    this._staticBatches = Array.from({ length: 11 }, () => new Map());
    this._batchObj = new THREE.Object3D();
    this.tierLighting = {};
    this.dyn = { flippers: [], bumpers: [], barriers: [], bashToys: [], summitSeals: [], railChasers: [], saverPosts: [] };

    this._buildArenaWorld();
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
  setHatRain(on) { this.hatRainActive = !!on; if (on) this.spawnHats(18); }
  addShake(a) { this.shake = Math.min(18, this.shake + a); }
  beamSurge() {}
  fovPunch(a = 4) { this.fovKick = Math.min(10, Math.max(this.fovKick, a)); }
  pulseEdge(c) { this.edgeColor = c; this.edgeGlow = 1.0; }
  triggerShatterCam(x, y, kind = 'gate') { this.director.triggerImpact(x, y, kind); }

  setLitTiers(litSet) {
    this.litTiers = litSet instanceof Set ? litSet : new Set(litSet || [1]);
    for (let t = 1; t <= 10; t++) {
      const tl = this.tierLighting[t];
      if (tl?.deckMat) tl.deckMat.emissiveIntensity = this.litTiers.has(t) ? 0.35 : 0.14;
    }
  }

  spawnHats(count = 16) {
    const yBase = this.camY + 420;
    const cols = ['#e11d48', '#2563eb', '#fde047', '#0f172a', '#22c55e'];
    for (let i = 0; i < count && this.hats.length < 32; i++) {
      this.hats.push({
        x: 70 + Math.random() * 440,
        y: yBase + (Math.random() - 0.5) * 420,
        y3d: 260 + Math.random() * 200,
        vy3d: -120 - Math.random() * 80,
        rot: Math.random() * 6, vrot: (Math.random() - 0.5) * 8,
        life: 3.4, color: cols[i % cols.length],
      });
    }
  }

  spawnSparks(x, y, color, count = 14, speed = 220) {
    for (let i = 0; i < count && this.particles.length < 150; i++) {
      const a = Math.random() * Math.PI * 2, spd = (0.3 + Math.random() * 0.7) * speed;
      this.particles.push({ x, y, zElev: 14, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, vz: 60 + Math.random() * 100, life: 1, decay: 2.0, color });
    }
  }
  spawnConfetti(x, y, colors, count = 24) {
    for (let i = 0; i < count && this.particles.length < 150; i++) {
      const a = Math.random() * Math.PI * 2;
      this.particles.push({ x, y, zElev: 22, vx: Math.cos(a) * (100 + Math.random() * 200), vy: Math.sin(a) * (100 + Math.random() * 200), vz: 140 + Math.random() * 120, life: 1.15, decay: 1.1, color: colors[i % colors.length] });
    }
  }
  spawnRing(x, y, maxR, color = '#f43f5e', speed = 2.8) {
    if (this.rings.length < 22) this.rings.push({ x, y, r: 10, maxR, color, life: 1.0, speed });
  }
  spawnPopup(x, y, text, color = '#fde047', big = false) {
    if (this.popups.length > 14) this.popups.shift();
    this.popups.push({ x, y, text, color, life: 1.0, big });
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(300, Math.round(rect.width)), h = Math.max(400, Math.round(rect.height));
    this.cssW = w; this.cssH = h; this.dpr = dpr; this.viewWorldH = h / (w / WORLD_W);
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    if (this.fxCanvas) { this.fxCanvas.width = w * dpr; this.fxCanvas.height = h * dpr; }
  }

  _buildArenaWorld() {
    const bObj = this._batchObj;
    const wallG = new THREE.BoxGeometry(24, 68, TOTAL_H + 340);
    const lWall = new THREE.Mesh(wallG, this.mats.boards); lWall.position.set(to3X(10), 26, TOTAL_H * 0.5);
    const rWall = new THREE.Mesh(wallG, this.mats.boards); rWall.position.set(to3X(584), 26, TOTAL_H * 0.5);
    const redRail = new THREE.Mesh(new THREE.BoxGeometry(26, 6, TOTAL_H + 340), this.mats.redLine); redRail.position.set(to3X(10), 62, TOTAL_H * 0.5);
    const redRailR = new THREE.Mesh(new THREE.BoxGeometry(26, 6, TOTAL_H + 340), this.mats.redLine); redRailR.position.set(to3X(584), 62, TOTAL_H * 0.5);
    const pDiv = new THREE.Mesh(new THREE.BoxGeometry(10, 40, 760), this.mats.blueLine); pDiv.position.set(to3X(540), 20, tierTopY(1) + TIER_H - 380);
    this.scene.add(lWall, rWall, redRail, redRailR, pDiv);

    const deckGeom = new THREE.PlaneGeometry(564, TIER_H);
    const apron = new THREE.Mesh(new THREE.BoxGeometry(580, 26, 200), this.mats.boards);
    apron.position.set(0, 12, TOTAL_H + 92);
    this.scene.add(apron);

    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t);
      const tex = createRinkDeckTexture(t);
      const deckMat = new THREE.MeshLambertMaterial({ color: 0xffffff, map: tex, emissive: 0x0c4a6e, emissiveMap: tex, emissiveIntensity: 0.35 });
      const deck = new THREE.Mesh(deckGeom, deckMat);
      deck.rotation.x = -Math.PI * 0.5; deck.position.set(0, 0, top + TIER_H * 0.5);
      deck.receiveShadow = true;
      this.tierGroups[t].add(deck);
      this.tierLighting[t] = { deckMat };
    }

    for (const seg of this.m.segments) {
      if (seg.tag === 'outer' || seg.tag === 'plunger') continue;
      const t = clamp(yToTier((seg.ay + seg.by) * 0.5), 1, 10);
      const dx = seg.bx - seg.ax, dy = seg.by - seg.ay, len = Math.hypot(dx, dy);
      if (len < 2) continue;
      bObj.position.set(to3X((seg.ax + seg.bx) * 0.5), 16, (seg.ay + seg.by) * 0.5);
      bObj.rotation.set(0, -Math.atan2(dy, dx), 0); bObj.scale.set(1, 1, 1); bObj.updateMatrix();
      this._queueStatic(t, seg.tag === 'arch' ? this.mats.redLine : this.mats.boards, new THREE.BoxGeometry(len, 26, 8), bObj.matrix);
    }

    for (const fl of this.m.flippers) {
      const t = clamp(fl.tier, 1, 10);
      const pivot = new THREE.Group(); pivot.position.set(to3X(fl.px), 12, fl.py);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(fl.len, 14, 10), this.mats.stickTape);
      blade.position.x = fl.len * 0.5; blade.castShadow = true;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(16, 14, 12), this.mats.redLine);
      tip.position.x = fl.len - 6;
      pivot.add(blade, tip);
      this.tierGroups[t].add(pivot);
      this.dyn.flippers.push({ f: fl, pivot });
    }

    for (const b of this.m.bumpers) {
      const t = clamp(b.tier, 1, 10);
      const grp = new THREE.Group(); grp.position.set(to3X(b.x), 0, b.y);
      const capMat = new THREE.MeshLambertMaterial({ color: new THREE.Color(b.color), emissive: new THREE.Color(b.color), emissiveIntensity: 0.4 });
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.9, b.r, 18, 14), capMat);
      cap.position.y = 14; cap.castShadow = true;
      grp.add(cap);
      this.tierGroups[t].add(grp);
      this.dyn.bumpers.push({ b, grp, capMat });
    }

    for (const bar of this.m.barriers) {
      const t = clamp(bar.tier, 1, 10);
      const grp = new THREE.Group();
      const mat = new THREE.MeshLambertMaterial({ color: 0xe11d48, emissive: 0xbe123c, emissiveIntensity: 0.7, transparent: true, opacity: 0.85 });
      const wall = new THREE.Mesh(new THREE.BoxGeometry(bar.x2 - bar.x1, 30, 12), mat);
      wall.position.set(to3X((bar.x1 + bar.x2) * 0.5), 18, bar.y);
      grp.add(wall);
      this.tierGroups[t].add(grp);
      this.dyn.barriers.push({ bar, grp });
    }

    const chaserGeom = new THREE.SphereGeometry(3.4, 8, 8);
    for (const r of this.m.ramps) {
      const t = clamp(r.tier, 1, 10);
      const pts3 = r.spline.points.filter((_, i) => i % 2 === 0 || i === r.spline.points.length - 1).map((p, i, arr) =>
        new THREE.Vector3(to3X(p.x), evalRampElevY(r, i / Math.max(1, arr.length - 1)), p.y));
      const curve = new THREE.CatmullRomCurve3(pts3);
      const bedMat = new THREE.MeshLambertMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45, transparent: true, opacity: 0.45 });
      const tg = new THREE.TubeGeometry(curve, 24, r.halfWidth * 0.85, 6, false); tg.scale(1, 0.25, 1);
      this.tierGroups[t].add(new THREE.Mesh(tg, bedMat));
      for (const sgn of [-1, 1]) {
        const rp = pts3.map((p) => new THREE.Vector3(p.x + r.halfWidth * sgn, p.y + 8, p.z));
        this._queueStatic(t, this.mats.silver, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), 20, 2.0, 5, false));
      }
      for (let i = 2; i < pts3.length - 1; i += 3) {
        bObj.position.set(pts3[i].x, pts3[i].y + 14, pts3[i].z); bObj.rotation.set(0, 0, 0); bObj.scale.set(1, 1, 1); bObj.updateMatrix();
        this._queueStatic(t, this.mats.redLine, new THREE.TorusGeometry(r.halfWidth + 2, 2.2, 6, 14, Math.PI), bObj.matrix);
      }
      for (let c = 0; c < 3; c++) {
        const cm = new THREE.Mesh(chaserGeom, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        this.tierGroups[t].add(cm);
        this.dyn.railChasers.push({ mesh: cm, curve, offset: c / 3, speed: 0.55 });
      }
    }

    for (const wf of this.m.wireforms) {
      const t = clamp(wf.tier, 1, 10);
      const pts3 = wf.spline.points.filter((_, i) => i % 2 === 0).map((p, i, arr) =>
        new THREE.Vector3(to3X(p.x), evalWireformElevY(wf, i / Math.max(1, arr.length - 1)), p.y));
      for (const sgn of [-1, 1]) {
        const rp = pts3.map((p) => new THREE.Vector3(p.x + 8 * sgn, p.y, p.z));
        this._queueStatic(t, this.mats.blueLine, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), 16, 1.8, 5, false));
      }
    }

    // Goal Nets + Scoops
    for (const sc of this.m.saucers) {
      const t = clamp(sc.tier, 1, 10);
      const gx = to3X(sc.x);
      const crossbar = new THREE.Mesh(new THREE.BoxGeometry(66, 5, 5), this.mats.redLine);
      crossbar.position.set(gx, 36, sc.y + 8);
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 36, 8), this.mats.redLine);
      postL.position.set(gx - 32, 18, sc.y + 8);
      const postR = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 36, 8), this.mats.redLine);
      postR.position.set(gx + 32, 18, sc.y + 8);
      const net = new THREE.Mesh(new THREE.BoxGeometry(62, 32, 22), new THREE.MeshLambertMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.42 }));
      net.position.set(gx, 16, sc.y - 6);
      this.tierGroups[t].add(crossbar, postL, postR, net);
    }

    // Moving Goalie & Championship Cup Bash Toys
    for (const toy of this.m.bashToys) {
      const t = clamp(toy.tier, 1, 10);
      const grp = new THREE.Group(); grp.position.set(to3X(toy.x), 0, toy.y);
      if (toy.kind === 'goalie') {
        const pads = new THREE.Mesh(new THREE.BoxGeometry(44, 24, 14), this.mats.boards);
        pads.position.y = 12; pads.castShadow = true;
        const jersey = new THREE.Mesh(new THREE.BoxGeometry(36, 18, 12), this.mats.redLine);
        jersey.position.y = 30;
        const mask = new THREE.Mesh(new THREE.SphereGeometry(10, 10, 10), this.mats.silver);
        mask.position.y = 44;
        grp.add(pads, jersey, mask);
      } else {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(20, 26, 20, 14), this.mats.boards);
        base.position.y = 10;
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(22, 10, 32, 14), this.mats.silver);
        bowl.position.y = 36; bowl.castShadow = true;
        grp.add(base, bowl);
      }
      this.tierGroups[t].add(grp);
      this.dyn.bashToys.push({ bt: toy, grp });
    }

    for (const sl of this.m.summitSeals) {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(sl.r * 0.65, 0), new THREE.MeshLambertMaterial({ color: new THREE.Color(sl.color), emissive: new THREE.Color(sl.color), emissiveIntensity: 0.7 }));
      gem.position.set(to3X(sl.x), 24, sl.y);
      this.tierGroups[10].add(gem);
      this.dyn.summitSeals.push({ sl, gem });
    }

    for (const sp of this.m.saverPosts) {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 20, 12), this.mats.blueLine);
      mesh.position.set(to3X(sp.x), 10, sp.y);
      this.tierGroups[sp.tier].add(mesh);
      this.dyn.saverPosts.push({ sp, mesh });
    }
  }

  _buildVfxPools() {
    this.puckPool = [];
    const puckGeom = new THREE.CylinderGeometry(12.5, 12.5, 8.5, 18);
    const rimGeom = new THREE.TorusGeometry(10.5, 1.4, 6, 16);
    rimGeom.rotateX(Math.PI * 0.5);
    for (let i = 0; i < 6; i++) {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(puckGeom, this.mats.puckBlack);
      body.castShadow = true;
      const rim = new THREE.Mesh(rimGeom, this.mats.puckRim);
      rim.position.y = 4.6;
      grp.add(body, rim);
      grp.visible = false;
      this.scene.add(grp);
      this.puckPool.push(grp);
    }

    // 3D Hockey Hats Pool for Hat Trick Multiball Rain!
    this.hatPool = [];
    const crownG = new THREE.CylinderGeometry(7, 8.5, 9, 10);
    const brimG = new THREE.CylinderGeometry(11.5, 11.5, 1.8, 12);
    for (let i = 0; i < 32; i++) {
      const grp = new THREE.Group();
      const mat = new THREE.MeshLambertMaterial({ color: 0xe11d48 });
      const c = new THREE.Mesh(crownG, mat); c.position.y = 4;
      const b = new THREE.Mesh(brimG, this.mats.silver);
      grp.add(c, b); grp.visible = false;
      this.scene.add(grp);
      this.hatPool.push({ grp, mat });
    }

    this.particlePool = [];
    const pGeom = new THREE.OctahedronGeometry(3.4, 0);
    for (let i = 0; i < 150; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(pGeom, mat); mesh.visible = false;
      this.scene.add(mesh); this.particlePool.push({ mesh, mat });
    }
    this.ringPool = [];
    const rGeom = new THREE.RingGeometry(0.84, 1.0, 20); rGeom.rotateX(-Math.PI * 0.5);
    for (let i = 0; i < 22; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
      const mesh = new THREE.Mesh(rGeom, mat); mesh.visible = false;
      this.scene.add(mesh); this.ringPool.push({ mesh, mat });
    }
  }

  updateCamera(dt, mode, attractTime, focusTier = null, stepDirector = true) {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);
    if (stepDirector) this.director.step(dt, this.phys, mode, attractTime, focusTier, this.viewWorldH);
    this.camY = this.director.camY; this.actionBlend = this.director.blend;
  }

  updateEffects(dt) {
    if (this.fovKick > 0.02) this.fovKick *= Math.exp(-5.2 * dt); else this.fovKick = 0;
    if (this.edgeGlow > 0 && this.edgeEl) {
      this.edgeGlow = Math.max(0, this.edgeGlow - dt * 1.4);
      this.edgeEl.style.opacity = (this.edgeGlow * 0.55).toFixed(3);
      this.edgeEl.style.boxShadow = `inset 0 0 90px 10px ${this.edgeColor}`;
    }
    for (let i = this.hats.length - 1; i >= 0; i--) {
      const h = this.hats[i];
      h.life -= dt; h.y3d = Math.max(6, h.y3d + h.vy3d * dt); h.rot += h.vrot * dt;
      if (h.life <= 0) this.hats.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const rg = this.rings[i]; rg.life -= dt * 2.4; rg.r = lerp(8, rg.maxR, 1 - rg.life);
      if (rg.life <= 0) this.rings.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]; p.life -= dt * p.decay;
      p.x += p.vx * dt; p.y += p.vy * dt; p.zElev = Math.max(2, p.zElev + p.vz * dt); p.vz -= 220 * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pp = this.popups[i]; pp.y -= 36 * dt; pp.life -= dt * 1.05;
      if (pp.life <= 0) this.popups.splice(i, 1);
    }
  }

  _syncDynamicObjects(t) {
    for (const item of this.dyn.flippers) item.pivot.rotation.y = -item.f.angle;
    for (const item of this.dyn.bumpers) {
      const sc = 1 + (item.b.hit || 0) * 0.16; item.grp.scale.set(sc, 1, sc);
    }
    for (const item of this.dyn.barriers) item.grp.visible = !item.bar.broken;
    for (const item of this.dyn.bashToys) {
      if (item.bt.kind === 'goalie') {
        item.grp.position.x = to3X(item.bt.x);
      } else {
        item.grp.rotation.y = t * 1.3;
      }
    }
    for (const item of this.dyn.summitSeals) {
      item.gem.rotation.y = t * 2 + item.sl.idx;
      item.gem.scale.setScalar(item.sl.sealed ? 0.35 : 1 + Math.sin(t * 4) * 0.08);
    }
    for (const item of this.dyn.railChasers) {
      const p = item.curve.getPoint((t * item.speed + item.offset) % 1);
      item.mesh.position.set(p.x, p.y + 8, p.z);
    }
    for (const item of this.dyn.saverPosts) item.mesh.position.y = item.sp.active ? 10 : -18;

    const pucks = this.phys.balls;
    for (let i = 0; i < this.puckPool.length; i++) {
      const mesh = this.puckPool[i];
      if (i < pucks.length) {
        mesh.visible = true;
        mesh.position.set(to3X(pucks[i].x), (pucks[i].y3d ?? 8), pucks[i].y);
        mesh.rotation.y = t * 3.2;
      } else mesh.visible = false;
    }
    for (let i = 0; i < this.hatPool.length; i++) {
      const slot = this.hatPool[i];
      if (i < this.hats.length) {
        const h = this.hats[i];
        slot.grp.visible = true;
        slot.grp.position.set(to3X(h.x), h.y3d, h.y);
        slot.grp.rotation.set(h.rot * 0.4, h.rot, h.rot * 0.2);
        slot.mat.color.set(h.color);
      } else slot.grp.visible = false;
    }
    for (let i = 0; i < this.particlePool.length; i++) {
      const sl = this.particlePool[i];
      if (i < this.particles.length) {
        const p = this.particles[i];
        sl.mesh.visible = true; sl.mesh.position.set(to3X(p.x), p.zElev, p.y);
        sl.mesh.scale.setScalar(Math.max(0.2, p.life)); sl.mat.color.set(p.color);
      } else sl.mesh.visible = false;
    }
    for (let i = 0; i < this.ringPool.length; i++) {
      const sl = this.ringPool[i];
      if (i < this.rings.length) {
        const rg = this.rings[i];
        sl.mesh.visible = true; sl.mesh.position.set(to3X(rg.x), 3, rg.y);
        sl.mesh.scale.set(rg.r, 1, rg.r); sl.mat.color.set(rg.color);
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
      const sx = (proj.x * 0.5 + 0.5) * this.cssW, sy = (-proj.y * 0.5 + 0.5) * this.cssH;
      ctx.save();
      ctx.globalAlpha = clamp(pp.life, 0, 1);
      ctx.font = pp.big ? '800 17px "JetBrains Mono", monospace' : '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(4, 13, 26, 0.9)';
      ctx.strokeText(pp.text, sx, sy); ctx.fillStyle = pp.color; ctx.fillText(pp.text, sx, sy);
      ctx.restore();
    }
  }

  render(dt = 0.016) {
    const t = this.phys.time;
    this.director.applyToCamera(this.camera, this.cssW, this.cssH, this.viewWorldH, this.fovKick, this.shake);
    const lookZ = this.director.lookZ;
    this.sunLight.position.set(170, 820, lookZ - 260);
    this.sunLight.target.position.set(0, 0, lookZ);
    const visMin = clamp(yToTier(lookZ + 560), 1, 10), visMax = clamp(yToTier(Math.max(0, lookZ - 860)), 1, 10);
    for (let k = 1; k <= 10; k++) this.tierGroups[k].visible = k >= visMin && k <= visMax;
    this._syncDynamicObjects(t);
    this.renderer.render(this.scene, this.camera);
    this._renderPopupsOverlay();
  }
}
