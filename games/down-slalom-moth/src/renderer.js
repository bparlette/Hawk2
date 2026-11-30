// DOWN SLALOM — Three.js renderer.
// The Solaris Cathedral renderer's tilted follow-camera, inverted: the
// camera sits UP-slope and looks DOWN, so the next section is always in
// view. World (x, y-downhill) maps to scene (x-300, 0, y).

import * as THREE from '../vendor/three.module.min.js';
import { WORLD_W } from './levels.js';

const sx = x => x - WORLD_W / 2;

function snowTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#eef3ff'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.5)' : 'rgba(178,196,235,0.35)';
    g.fillRect(Math.random() * 256, Math.random() * 256, 1.6, 1.6);
  }
  g.fillStyle = 'rgba(190,205,240,0.20)';
  for (let x = 0; x < 256; x += 16) g.fillRect(x, 0, 2, 256); // corduroy
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 90);
  return t;
}

function windowTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#5d4a68'; g.fillRect(0, 0, 128, 128);
  for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
    g.fillStyle = Math.random() < 0.75 ? '#ffd98a' : '#3c3244';
    g.fillRect(14 + col * 38, 14 + r * 28, 20, 16);
  }
  return new THREE.CanvasTexture(c);
}

function bannerTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = '#b3352c'; g.fillRect(0, 0, 512, 96);
  g.fillStyle = '#fff';
  for (let i = 0; i < 16; i++) { g.fillRect(i * 32, 0, 16, 16); g.fillRect(i * 32 + 16, 80, 16, 16); }
  g.font = 'bold 52px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('F I N I S H', 256, 50);
  return new THREE.CanvasTexture(c);
}

function glowTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255,214,140,0.9)');
  grad.addColorStop(1, 'rgba(255,214,140,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export class SlalomRenderer {
  constructor(canvas, course) {
    this.course = course;
    const night = course.night;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(night ? 0x131c3a : 0x8d7fb8);
    this.scene.fog = new THREE.Fog(night ? 0x1a2447 : 0xa793c4, 700, 2600);
    this.camera = new THREE.PerspectiveCamera(58, 1, 1, 6000);

    const hemi = new THREE.HemisphereLight(night ? 0x8fa8ff : 0xd8dcff, night ? 0x1c2440 : 0x5a5f8a, night ? 0.55 : 0.95);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight(night ? 0xaFC4ff : 0xffd9a8, night ? 0.5 : 1.15);
    sun.position.set(-400, 700, -600);
    this.scene.add(sun); this.sun = sun;
    if (night) { // moonlight + a warm lamp light that follows the skier
      this.lampLight = new THREE.PointLight(0xffc37a, 1.2, 700);
      this.scene.add(this.lampLight);
    }

    this.buildCourse();
    this.buildSkier();
    this.buildSpray();
    this.fireworks = [];
    this.time = 0;
    this.resize();
  }

  buildCourse() {
    const course = this.course, night = course.night;
    const len = course.finishY + 900;
    // main slope
    const slope = new THREE.Mesh(
      new THREE.PlaneGeometry(WORLD_W + 60, len),
      new THREE.MeshLambertMaterial({ map: snowTexture() })
    );
    slope.rotation.x = -Math.PI / 2;
    slope.position.set(0, 0, len / 2 - 300);
    this.scene.add(slope);
    // side aprons (forest floor)
    const apronMat = new THREE.MeshLambertMaterial({ color: night ? 0x27355e : 0x7e86b8 });
    for (const side of [-1, 1]) {
      const a = new THREE.Mesh(new THREE.PlaneGeometry(1500, len), apronMat);
      a.rotation.x = -Math.PI / 2;
      a.position.set(side * (WORLD_W / 2 + 780), -2, len / 2 - 300);
      this.scene.add(a);
    }
    // section tint bands + frozen-lake sheen
    for (const s of course.sections) {
      const band = new THREE.Mesh(
        new THREE.PlaneGeometry(WORLD_W + 60, s.y1 - s.y0),
        new THREE.MeshLambertMaterial({ color: new THREE.Color(s.tint), transparent: true, opacity: s.name === 'FROZEN LAKE' ? 0.5 : 0.22 })
      );
      band.rotation.x = -Math.PI / 2;
      band.position.set(0, 0.4, (s.y0 + s.y1) / 2);
      this.scene.add(band);
    }
    // distant peaks
    const peakMat = new THREE.MeshLambertMaterial({ color: night ? 0x232f55 : 0x6d6fa8 });
    for (let i = 0; i < 14; i++) {
      const p = new THREE.Mesh(new THREE.ConeGeometry(420 + Math.random() * 300, 700 + Math.random() * 500, 5), peakMat);
      const side = i % 2 ? 1 : -1;
      p.position.set(side * (1050 + Math.random() * 500), 180, -600 + i * (len / 13));
      this.scene.add(p);
    }
    // trees (instanced cones + trunks)
    const allTrees = course.sections.flatMap(s => s.trees);
    const fol = new THREE.InstancedMesh(new THREE.ConeGeometry(20, 58, 7), new THREE.MeshLambertMaterial({ color: night ? 0x1e4638 : 0x2c5f43 }), allTrees.length);
    const fol2 = new THREE.InstancedMesh(new THREE.ConeGeometry(14, 40, 7), new THREE.MeshLambertMaterial({ color: night ? 0x2a5a45 : 0x3a7a58 }), allTrees.length);
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(3.4, 4.4, 16, 5), new THREE.MeshLambertMaterial({ color: 0x5a4230 }), allTrees.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pv = new THREE.Vector3();
    allTrees.forEach((t, i) => {
      const s = 0.8 + t.seed * 0.7;
      pv.set(sx(t.x), 26 * s, t.y); sc.set(s, s, s); m4.compose(pv, q, sc); fol.setMatrixAt(i, m4);
      pv.set(sx(t.x), 52 * s, t.y); m4.compose(pv, q, sc); fol2.setMatrixAt(i, m4);
      pv.set(sx(t.x), 8, t.y); sc.set(1, 1, 1); m4.compose(pv, q, sc); trunk.setMatrixAt(i, m4);
      t._folIdx = i;
    });
    this.scene.add(fol, fol2, trunk);
    this.treeMeshes = [fol, fol2];
    // rocks (instanced)
    const allRocks = course.sections.flatMap(s => s.rocks);
    const rocks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(15), new THREE.MeshLambertMaterial({ color: 0x8b93a8 }), allRocks.length);
    allRocks.forEach((r, i) => {
      pv.set(sx(r.x), 6, r.y); sc.setScalar(r.r / 15); m4.compose(pv, q, sc); rocks.setMatrixAt(i, m4);
    });
    this.scene.add(rocks);
    // gate poles (instanced, per-instance colour red/blue) + flags
    const gates = course.allGates;
    this.poleMesh = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(2.6, 2.6, 44, 6),
      new THREE.MeshLambertMaterial({ color: 0xffffff }), gates.length * 2);
    const col = new THREE.Color();
    gates.forEach((g, i) => {
      col.set(g.color === 'red' ? 0xe2483a : 0x2f6fe4);
      [g.cx - g.halfW, g.cx + g.halfW].forEach((px, j) => {
        pv.set(sx(px), 22, g.y); sc.set(1, 1, 1); m4.compose(pv, q, sc);
        this.poleMesh.setMatrixAt(i * 2 + j, m4);
        this.poleMesh.setColorAt(i * 2 + j, col);
      });
    });
    this.scene.add(this.poleMesh);
    // next-gate highlight: translucent sheet between the poles
    this.gateGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 30),
      new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.30, side: THREE.DoubleSide, depthWrite: false })
    );
    this.gateGlow.rotation.x = -Math.PI / 2 + 0.35;
    this.scene.add(this.gateGlow);
    // section boundary safety netting
    const netMat = new THREE.MeshBasicMaterial({ color: 0xff7a2f, transparent: true, opacity: 0.4, side: THREE.DoubleSide });
    this.nets = [];
    course.sections.slice(0, -1).forEach(s => {
      const net = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_W, 26), netMat);
      net.position.set(0, 13, s.y1);
      this.scene.add(net); this.nets.push(net);
    });
    // start lodge: a chalet + START banner posts at the summit
    this.addHouse(120, course.startY - 60, 1.3, true);
    this.addHouse(492, course.startY - 40, 1.1, true);
    // village: houses along the plaza, lamps, finish arch
    const vRand = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1;
      this.addHouse(300 + side * vRand(215, 265), course.villageY + 40 + i * 62, vRand(0.8, 1.25), false);
    }
    const glowTex = glowTexture();
    this.lampGlows = [];
    for (let y = course.villageY - 60; y < course.finishY + 260; y += 150) {
      for (const side of [-1, 1]) {
        const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: night ? 0.95 : 0.55, depthWrite: false }));
        spr.scale.setScalar(120);
        spr.position.set(side * 268, 46, y);
        this.scene.add(spr); this.lampGlows.push(spr);
      }
    }
    // finish arch
    const archMat = new THREE.MeshLambertMaterial({ color: 0x374151 });
    for (const px of [110, 490]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 120, 8), archMat);
      post.position.set(sx(px), 60, course.finishY);
      this.scene.add(post);
    }
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(392, 74), new THREE.MeshBasicMaterial({ map: bannerTexture(), side: THREE.DoubleSide }));
    banner.rotation.y = Math.PI; // face up-slope, toward the arriving skier (else the text mirrors)
    banner.position.set(0, 112, course.finishY);
    this.scene.add(banner);
    this.banner = banner;
  }

  addHouse(x, y, s, chalet) {
    const grp = new THREE.Group();
    const walls = new THREE.Mesh(new THREE.BoxGeometry(86, 52, 70),
      new THREE.MeshLambertMaterial({ map: chalet ? undefined : windowTexture(), color: chalet ? 0x8a6a4e : 0xffffff }));
    walls.position.y = 26;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(70, 36, 4), new THREE.MeshLambertMaterial({ color: 0xe8efff }));
    roof.position.y = 70; roof.rotation.y = Math.PI / 4;
    grp.add(walls, roof);
    grp.position.set(sx(x), 0, y);
    grp.scale.setScalar(s);
    this.scene.add(grp);
    return grp;
  }

  buildSkier() {
    const g = this.skier = new THREE.Group();
    const suit = new THREE.MeshLambertMaterial({ color: 0xe2483a });
    const dark = new THREE.MeshLambertMaterial({ color: 0x27324a });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(9, 16, 3, 8), suit);
    body.position.y = 26; body.rotation.x = 0.5;
    const head = new THREE.Mesh(new THREE.SphereGeometry(7.5, 10, 8), new THREE.MeshLambertMaterial({ color: 0xf2c49b }));
    head.position.set(0, 44, 5);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(8.2, 10, 6, 0, Math.PI * 2, 0, 1.5), new THREE.MeshLambertMaterial({ color: 0xf5f7ff }));
    helmet.position.copy(head.position);
    const legL = new THREE.Mesh(new THREE.CapsuleGeometry(3.6, 13, 2, 6), dark);
    legL.position.set(-5, 13, 2); legL.rotation.x = -0.35;
    const legR = legL.clone(); legR.position.x = 5;
    g.add(body, head, helmet, legL, legR);
    this.skis = [];
    for (const side of [-1, 1]) {
      const ski = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.6, 46), new THREE.MeshLambertMaterial({ color: 0xffd23e }));
      ski.position.set(side * 5.5, 1.2, 4);
      g.add(ski); this.skis.push(ski);
    }
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(15, 14),
      new THREE.MeshBasicMaterial({ color: 0x2c3555, transparent: true, opacity: 0.3 }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.5;
    g.add(shadow);
    this.scene.add(g);
  }

  buildSpray() {
    const N = this.sprayN = 260;
    this.sprayPos = new Float32Array(N * 3);
    this.sprayVel = new Float32Array(N * 3);
    this.sprayLife = new Float32Array(N);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.sprayPos, 3));
    this.sprayPts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 5.5, transparent: true, opacity: 0.85, sizeAttenuation: true }));
    this.sprayPts.frustumCulled = false;
    this.scene.add(this.sprayPts);
    this.sprayIdx = 0;
  }

  emitSpray(x, y, n, power) {
    for (let k = 0; k < n; k++) {
      const i = this.sprayIdx = (this.sprayIdx + 1) % this.sprayN;
      this.sprayPos[i * 3] = sx(x) + (Math.random() - 0.5) * 14;
      this.sprayPos[i * 3 + 1] = 4 + Math.random() * 6;
      this.sprayPos[i * 3 + 2] = y + (Math.random() - 0.5) * 10;
      this.sprayVel[i * 3] = (Math.random() - 0.5) * 60 * power;
      this.sprayVel[i * 3 + 1] = (40 + Math.random() * 90) * power;
      this.sprayVel[i * 3 + 2] = (-60 - Math.random() * 120) * power; // thrown back up-slope
      this.sprayLife[i] = 0.55 + Math.random() * 0.4;
    }
  }

  celebrate(x, y) {
    for (let b = 0; b < 6; b++) {
      const N = 70;
      const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3);
      const cx = sx(x) + (Math.random() - 0.5) * 320, cy = 190 + Math.random() * 130, cz = y + (Math.random() - 0.5) * 160;
      for (let i = 0; i < N; i++) {
        pos[i * 3] = cx; pos[i * 3 + 1] = cy; pos[i * 3 + 2] = cz;
        const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI, sp = 90 + Math.random() * 160;
        vel[i * 3] = Math.sin(ph) * Math.cos(th) * sp; vel[i * 3 + 1] = Math.cos(ph) * sp; vel[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * sp;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({
        color: [0xffd23e, 0xff5d8f, 0x5dd4ff, 0x9dff57][b % 4], size: 7, transparent: true, opacity: 1 }));
      pts.frustumCulled = false;
      this.scene.add(pts);
      this.fireworks.push({ pts, vel, life: 1.6 + b * 0.22 });
    }
  }

  update(dt, skier, input, nextGate, opts = {}) {
    this.time += dt;
    // skier placement: face downhill (+Z), lean into the carve
    const g = this.skier;
    g.position.set(sx(skier.x), 0, skier.y);
    const heading = Math.atan2(skier.vx, Math.max(40, skier.vy));
    g.rotation.y = heading;
    g.rotation.z = -skier.carve * 0.42;
    g.rotation.x = clampNum(skier.speed / 2600, 0, 0.34); // tuck at speed
    const bob = skier.speed > 30 ? Math.sin(this.time * 22) * 0.7 : 0;
    g.position.y = bob;
    for (const ski of this.skis) ski.rotation.y = -skier.carve * 0.3;

    // spray emission + sim
    if (skier.spray > 0.06 && skier.speed > 60) {
      this.emitSpray(skier.x, skier.y, Math.ceil(skier.spray * 4), 0.7 + skier.spray * 0.7);
    }
    for (let i = 0; i < this.sprayN; i++) {
      if (this.sprayLife[i] <= 0) { this.sprayPos[i * 3 + 1] = -50; continue; }
      this.sprayLife[i] -= dt;
      this.sprayVel[i * 3 + 1] -= 300 * dt;
      this.sprayPos[i * 3] += this.sprayVel[i * 3] * dt;
      this.sprayPos[i * 3 + 1] = Math.max(1, this.sprayPos[i * 3 + 1] + this.sprayVel[i * 3 + 1] * dt);
      this.sprayPos[i * 3 + 2] += this.sprayVel[i * 3 + 2] * dt;
    }
    this.sprayPts.geometry.attributes.position.needsUpdate = true;

    // next-gate highlight
    if (nextGate) {
      this.gateGlow.visible = true;
      this.gateGlow.scale.x = nextGate.halfW * 2;
      this.gateGlow.position.set(sx(nextGate.cx), 2.5 + Math.sin(this.time * 5) * 0.8, nextGate.y);
      this.gateGlow.material.opacity = 0.22 + Math.sin(this.time * 5) * 0.08;
    } else this.gateGlow.visible = false;

    // fireworks
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const f = this.fireworks[i];
      f.life -= dt;
      const pos = f.pts.geometry.attributes.position.array;
      for (let j = 0; j < pos.length; j += 3) {
        f.vel[j + 1] -= 130 * dt;
        pos[j] += f.vel[j] * dt; pos[j + 1] += f.vel[j + 1] * dt; pos[j + 2] += f.vel[j + 2] * dt;
      }
      f.pts.geometry.attributes.position.needsUpdate = true;
      f.pts.material.opacity = Math.max(0, f.life / 1.6);
      if (f.life <= 0) { this.scene.remove(f.pts); this.fireworks.splice(i, 1); }
    }

    // --- cinematic camera: up-slope, looking down; lowers on the schuss
    const inSchuss = opts.sectionName === 'THE SCHUSS';
    const lowCam = inSchuss || opts.finishing ? 1 : 0;
    this._lowCam = (this._lowCam || 0) + (lowCam - (this._lowCam || 0)) * Math.min(1, dt * 1.6);
    const lc = this._lowCam;
    const camX = sx(skier.x) * 0.62;
    const camY = 315 - lc * 120;
    const camZ = skier.y - (465 - lc * 150);
    this.camera.position.set(camX, camY, camZ);
    this.camera.lookAt(sx(skier.x) * 0.78, 6, skier.y + 300 - lc * 60);
    this.camera.fov = 58 + clampNum(skier.speed / 1240, 0, 1) * 9;
    this.camera.updateProjectionMatrix();
    if (this.lampLight) this.lampLight.position.set(sx(skier.x), 130, skier.y + 60);
    this.sun.position.set(sx(skier.x) - 400, 700, skier.y - 600);

    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }
}

function clampNum(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
