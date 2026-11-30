// AVALANCHE — Three.js Renderer (inverted Solaris camera: it looks DOWN-slope)
// World mapping: three.x = (worldX-300)/50, three.z = worldY/50, ground at y=0.
// Camera rides behind+above the boarder, aimed downhill so the next section —
// and the drop — is always in view. The avalanche front is a roiling wall of
// snow boulders with spray, advancing from the summit behind the player.

import * as THREE from '../vendor/three.module.min.js';
import { SECTION_H, NUM_SECTIONS } from './levels.js';

const S = 1 / 50;
const wx = (x) => (x - 300) * S;
const wz = (y) => y * S;

export class Renderer {
  constructor(canvas, fxCanvas, world, physics) {
    this.canvas = canvas;
    this.fx = fxCanvas.getContext('2d');
    this.fxCanvas = fxCanvas;
    this.world = world;
    this.physics = physics;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.shadowMap.enabled = false;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#93a9d4');
    this.scene.fog = new THREE.Fog('#aebfe0', 55, 150);

    this.camera = new THREE.PerspectiveCamera(55, 600 / 920, 0.1, 400);
    this.camPos = new THREE.Vector3(0, 15, -16);
    this.camTarget = new THREE.Vector3(0, 0, 10);
    this.shake = 0;
    this.finishT = 0;
    this.whiteout = false;

    const hemi = new THREE.HemisphereLight('#dfeaff', '#5d729c', 0.95);
    this.scene.add(hemi);
    this.sun = new THREE.DirectionalLight('#fff1cf', 1.5);
    this.sun.position.set(-18, 30, -8);
    this.scene.add(this.sun);

    this.popups = [];
    this.sprays = [];
    this.buildSlope();
    this.buildFront();
    this.buildBoarder();
    this.buildSnowfall();
    this.resize();
  }

  buildSlope() {
    const w = this.world;
    const snowMat = (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.94, metalness: 0.0 });

    // One ground plane per section, tinted by theme
    for (let s = 1; s <= NUM_SECTIONS; s++) {
      const th = w.themes[s - 1];
      const geo = new THREE.PlaneGeometry(34, SECTION_H * S + 0.4);
      const mesh = new THREE.Mesh(geo, snowMat(th.palette.snow));
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(0, 0, wz((s - 0.5) * SECTION_H));
      this.scene.add(mesh);
      // Centre fall-line shading strip (the groomed line reads as the fast line)
      const strip = new THREE.Mesh(
        new THREE.PlaneGeometry(4.6, SECTION_H * S),
        new THREE.MeshStandardMaterial({ color: th.palette.shade, roughness: 1, transparent: true, opacity: 0.35 })
      );
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(wx(286), 0.01, wz((s - 0.5) * SECTION_H));
      this.scene.add(strip);
    }

    // Valley floor: warm sunrise apron below the finish
    const valley = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 10),
      new THREE.MeshStandardMaterial({ color: '#f7e3ac', roughness: 0.9 })
    );
    valley.rotation.x = -Math.PI / 2;
    valley.position.set(0, -0.02, wz(w.totalH) + 4.6);
    this.scene.add(valley);

    // Gate walls: timber/ice barriers with a readable gap; name posts at the gap
    const gateMat = new THREE.MeshStandardMaterial({ color: '#7c4a21', roughness: 0.85 });
    const iceMat = new THREE.MeshStandardMaterial({ color: '#cfe6ff', roughness: 0.35, metalness: 0.1 });
    for (const g of w.gates) {
      const gl = g.gapCx - g.gapW / 2, gr = g.gapCx + g.gapW / 2;
      const mkWall = (x1, x2) => {
        if (x2 - x1 < 4) return;
        const m = new THREE.Mesh(new THREE.BoxGeometry((x2 - x1) * S, 0.85, 0.5), g.kind === 'church' ? iceMat : gateMat);
        m.position.set(wx((x1 + x2) / 2), 0.42, wz(g.y));
        this.scene.add(m);
      };
      mkWall(28, gl); mkWall(gr, 572);
      // Gap posts (red flags = slalom language: thread between them)
      for (const gx of [gl, gr]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6),
          new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.6 }));
        post.position.set(wx(gx), 0.75, wz(g.y));
        this.scene.add(post);
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.34),
          new THREE.MeshStandardMaterial({ color: '#ef4444', side: THREE.DoubleSide }));
        flag.position.set(wx(gx) + 0.3, 1.32, wz(g.y));
        this.scene.add(flag);
      }
    }

    // Obstacles
    for (const o of w.obstacles) this.addObstacle(o);
    // Dressing (non-colliding)
    for (const d of w.dressing) {
      if (d.kind === 'pine') this.addPine(d.x, d.y, d.scale);
      else {
        const drift = new THREE.Mesh(new THREE.SphereGeometry(0.55 * d.scale, 10, 8),
          new THREE.MeshStandardMaterial({ color: '#f4f8ff', roughness: 1 }));
        drift.scale.y = 0.42;
        drift.position.set(wx(d.x), 0.05, wz(d.y));
        this.scene.add(drift);
      }
    }

    // Finish banner across the valley gate
    const bannerMat = new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.6 });
    const banner = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.5, 0.18), bannerMat);
    banner.position.set(wx(300), 1.9, wz(w.finishY));
    this.scene.add(banner);
    for (const px of [80, 520]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.1, 6), gateMat);
      pole.position.set(wx(px), 1.05, wz(w.finishY));
      this.scene.add(pole);
    }
  }

  addPine(x, y, scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.7, 6),
      new THREE.MeshStandardMaterial({ color: '#5b3a1e', roughness: 0.9 }));
    trunk.position.y = 0.35;
    g.add(trunk);
    const tiers = [[1.15, 1.15, 0.95], [0.88, 1.0, 1.7], [0.58, 0.85, 2.4]];
    for (const [r, h, yy] of tiers) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8),
        new THREE.MeshStandardMaterial({ color: '#2e5d43', roughness: 0.9 }));
      cone.position.y = yy;
      g.add(cone);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.82, h * 0.5, 8),
        new THREE.MeshStandardMaterial({ color: '#eef6ff', roughness: 0.95 }));
      cap.position.y = yy + h * 0.28;
      g.add(cap);
    }
    g.scale.setScalar(scale);
    g.position.set(wx(x), 0, wz(y));
    this.scene.add(g);
  }

  addObstacle(o) {
    const g = new THREE.Group();
    if (o.kind === 'pine') { this.addPine(o.x, o.y, 1.05); return; }
    if (o.kind === 'rock') {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(o.r * S * 1.15),
        new THREE.MeshStandardMaterial({ color: '#8d99ae', roughness: 0.95, flatShading: true }));
      rock.position.set(wx(o.x), o.r * S * 0.5, wz(o.y));
      rock.rotation.set(0.6, 1.2, 0.3);
      this.scene.add(rock);
      return;
    }
    if (o.kind === 'chalet' || o.kind === 'church') {
      const big = o.kind === 'church';
      const body = new THREE.Mesh(new THREE.BoxGeometry(big ? 2.6 : 2.0, big ? 1.7 : 1.25, big ? 2.0 : 1.6),
        new THREE.MeshStandardMaterial({ color: big ? '#d8d3c8' : '#8a5a2b', roughness: 0.85 }));
      body.position.y = (big ? 1.7 : 1.25) / 2;
      g.add(body);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(big ? 2.1 : 1.65, big ? 1.1 : 0.85, 4),
        new THREE.MeshStandardMaterial({ color: big ? '#5d6b84' : '#6d3b1f', roughness: 0.8, flatShading: true }));
      roof.position.y = (big ? 1.7 : 1.25) + (big ? 0.55 : 0.42);
      roof.rotation.y = Math.PI / 4;
      g.add(roof);
      const snowCap = new THREE.Mesh(new THREE.ConeGeometry(big ? 2.0 : 1.55, big ? 0.7 : 0.5, 4),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, flatShading: true }));
      snowCap.position.y = roof.position.y + 0.22;
      snowCap.rotation.y = Math.PI / 4;
      g.add(snowCap);
      // Warm windows
      const winMat = new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 1.4 });
      for (const dx of [-0.5, 0.5]) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.4), winMat);
        win.position.set(dx, 0.62, (big ? 2.0 : 1.6) / 2 + 0.01);
        g.add(win);
      }
      if (big) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.9, 0.62),
          new THREE.MeshStandardMaterial({ color: '#cfc9bc', roughness: 0.85 }));
        tower.position.set(-1.25, 1.45, 0);
        g.add(tower);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 4),
          new THREE.MeshStandardMaterial({ color: '#47536b', roughness: 0.8, flatShading: true }));
        spire.position.set(-1.25, 3.4, 0);
        spire.rotation.y = Math.PI / 4;
        g.add(spire);
        this.churchBellPos = { x: o.x - 25, y: o.y };
      }
      g.position.set(wx(o.x), 0, wz(o.y));
      this.scene.add(g);
      return;
    }
    if (o.kind === 'stall') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.95, 1.1),
        new THREE.MeshStandardMaterial({ color: '#9a3412', roughness: 0.85 }));
      body.position.y = 0.48;
      g.add(body);
      const awning = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 1.3),
        new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.7 }));
      awning.position.y = 1.15;
      awning.rotation.x = 0.18;
      g.add(awning);
      g.position.set(wx(o.x), 0, wz(o.y));
      this.scene.add(g);
      return;
    }
    if (o.kind === 'lantern') {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 6),
        new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.7 }));
      pole.position.y = 0.85;
      g.add(pole);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8),
        new THREE.MeshStandardMaterial({ color: '#fde68a', emissive: '#f59e0b', emissiveIntensity: 2.2 }));
      lamp.position.y = 1.78;
      g.add(lamp);
      g.position.set(wx(o.x), 0, wz(o.y));
      this.scene.add(g);
      return;
    }
  }

  buildFront() {
    // THE CHASE LINE: a roiling wall of snow boulders + spray, full width.
    this.front = new THREE.Group();
    this.frontChunks = [];
    const mat = new THREE.MeshStandardMaterial({ color: '#f7fbff', roughness: 0.92 });
    const mat2 = new THREE.MeshStandardMaterial({ color: '#dbe9fa', roughness: 0.97 });
    let seed = 13;
    const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 30; i++) {
      const r = 0.75 + rnd() * 1.5;
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), rnd() > 0.5 ? mat : mat2);
      const fx = -8.6 + (i / 29) * 17.2 + (rnd() - 0.5) * 0.7;
      m.position.set(fx, r * 0.45, (rnd() - 0.5) * 1.6);
      m.userData = { baseY: m.position.y, phase: rnd() * Math.PI * 2, r };
      this.front.add(m);
      this.frontChunks.push(m);
    }
    // Translucent powder cloud behind the boulders
    const cloud = new THREE.Mesh(new THREE.BoxGeometry(19, 4.6, 3.4),
      new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.30, roughness: 1, depthWrite: false }));
    cloud.position.set(0, 2.0, -1.4);
    this.front.add(cloud);
    this.front.position.set(0, 0, wz(-360));
    this.scene.add(this.front);
  }

  buildBoarder() {
    const g = new THREE.Group();
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 1.55),
      new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.45 }));
    board.position.y = 0.1;
    g.add(board);
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.5),
      new THREE.MeshStandardMaterial({ color: '#1e3a5f', roughness: 0.8 }));
    legs.position.y = 0.42;
    g.add(legs);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.34),
      new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.75 }));
    torso.position.y = 0.95;
    torso.rotation.x = 0.24;
    g.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#f2c49b', roughness: 0.7 }));
    head.position.y = 1.42;
    g.add(head);
    const hat = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 8, 0, Math.PI * 2, 0, 1.25),
      new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.8 }));
    hat.position.y = 1.47;
    g.add(hat);
    this.boarderMesh = g;
    this.scene.add(g);
  }

  buildSnowfall() {
    const N = 320;
    const pos = new Float32Array(N * 3);
    let seed = 31;
    const rnd = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (rnd() - 0.5) * 36;
      pos[i * 3 + 1] = rnd() * 16;
      pos[i * 3 + 2] = (rnd() - 0.5) * 60;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.snowPts = new THREE.Points(geo, new THREE.PointsMaterial({
      color: '#ffffff', size: 0.14, transparent: true, opacity: 0.85, sizeAttenuation: true,
    }));
    this.scene.add(this.snowPts);
  }

  addShake(n) { this.shake = Math.min(16, this.shake + n); }

  spawnPopup(x, y, text, color = '#fef08a', big = false) {
    this.popups.push({ x, y, text, color, big, life: 1.15, t: 0 });
  }

  spawnSpray(x, y, n = 12, color = '#ffffff') {
    for (let i = 0; i < n; i++) {
      this.sprays.push({
        x, y, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 190 - 30,
        life: 0.55, t: 0, color, r: 2 + Math.random() * 3.4,
      });
    }
  }

  resize() {
    const wrap = this.canvas.parentElement;
    const w = wrap.clientWidth || 600;
    const h = wrap.clientHeight || 920;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.fxCanvas.width = w;
    this.fxCanvas.height = h;
  }

  updateCamera(dt, mode, finished) {
    const b = this.physics.boarder;
    const bz = wz(b.y);
    if (finished) this.finishT = Math.min(1, this.finishT + dt * 0.5);
    const f = this.finishT;
    // Normal: behind + above, aimed down-slope. Finish: pull high & wide (sunrise shot).
    const px = wx(b.x) * (1 - f * 0.7);
    const py = 15.5 + f * 13;
    const pz = bz - 15.5 - f * 10;
    const tx = wx(b.x) * (1 - f);
    const ty = 0 + f * 1.5;
    const tz = bz + 13 - f * 4;
    const k = Math.min(1, dt * 5.2);
    this.camPos.x += (px - this.camPos.x) * k;
    this.camPos.y += (py - this.camPos.y) * k;
    this.camPos.z += (pz - this.camPos.z) * k;
    this.camTarget.x += (tx - this.camTarget.x) * k;
    this.camTarget.y += (ty - this.camTarget.y) * k;
    this.camTarget.z += (tz - this.camTarget.z) * k;

    let sx = 0, sy = 0;
    if (this.shake > 0.1) {
      sx = (Math.random() - 0.5) * this.shake * 0.05;
      sy = (Math.random() - 0.5) * this.shake * 0.05;
      this.shake *= Math.exp(-7 * dt);
    }
    this.camera.position.set(this.camPos.x + sx, this.camPos.y + sy, this.camPos.z);
    this.camera.lookAt(this.camTarget.x, this.camTarget.y, this.camTarget.z);

    // Sun warms as the valley nears
    const warmth = THREE.MathUtils.clamp((b.y - 4200) / 1300, 0, 1);
    this.sun.color.setHSL(0.11 - warmth * 0.03, 0.75, 0.72 + warmth * 0.06);
    this.scene.fog.color.setHSL(0.6 - warmth * 0.52, 0.32, 0.76);
    if (this.whiteout) this.scene.fog.near = 30, this.scene.fog.far = 95;
  }

  updateEffects(dt, time) {
    // Front roil
    this.front.position.z = wz(this.physics.frontY);
    for (const c of this.frontChunks) {
      c.position.y = c.userData.baseY + Math.sin(time * 5.2 + c.userData.phase) * 0.22;
      c.rotation.x += dt * (1.1 + c.userData.r * 0.4);
      c.rotation.z += dt * 0.7;
    }
    // Boarder pose: carve lean + speed crouch
    const b = this.physics.boarder;
    this.boarderMesh.position.set(wx(b.x), 0, wz(b.y));
    this.boarderMesh.rotation.z = -b.lean * 0.85;
    this.boarderMesh.rotation.y = THREE.MathUtils.clamp(b.vx * 0.0006, -0.4, 0.4);
    const spd = Math.hypot(b.vx, b.vy);
    this.boarderMesh.rotation.x = THREE.MathUtils.clamp(spd * 0.00012, 0, 0.14);
    // Carve spray at speed
    if (spd > 380 && Math.random() < 0.55) {
      this.spawnSpray(b.x - Math.sign(b.vx || 1) * 8, b.y + 8, 2);
    }
    // Snowfall follows the camera
    this.snowPts.position.set(this.camPos.x, 0, this.camPos.z + 14);
    const posAttr = this.snowPts.geometry.getAttribute('position');
    for (let i = 0; i < posAttr.count; i++) {
      let y = posAttr.getY(i) - dt * (2.2 + (i % 5) * 0.5);
      if (y < 0) y = 16;
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;

    // Popups & spray aging
    for (const p of this.popups) p.t += dt;
    this.popups = this.popups.filter((p) => p.t < p.life);
    for (const s of this.sprays) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 620 * dt; }
    this.sprays = this.sprays.filter((s) => s.t < s.life);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
    // 2D FX overlay: popups + carve spray, projected from world
    const ctx = this.fx;
    const w = this.fxCanvas.width, h = this.fxCanvas.height;
    ctx.clearRect(0, 0, w, h);
    const v = new THREE.Vector3();
    const project = (x, y) => {
      v.set(wx(x), 1.1, wz(y)).project(this.camera);
      return { sx: (v.x * 0.5 + 0.5) * w, sy: (-v.y * 0.5 + 0.5) * h, behind: v.z > 1 };
    };
    for (const s of this.sprays) {
      const p = project(s.x, s.y);
      if (p.behind) continue;
      ctx.globalAlpha = Math.max(0, 1 - s.t / s.life) * 0.85;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const p of this.popups) {
      const pr = project(p.x, p.y - p.t * 42);
      if (pr.behind) continue;
      const a = Math.max(0, 1 - p.t / p.life);
      ctx.globalAlpha = a;
      ctx.font = `800 ${p.big ? 25 : 16}px 'Space Grotesk', sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(10,16,30,0.75)';
      ctx.strokeText(p.text, pr.sx, pr.sy);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, pr.sx, pr.sy);
    }
    ctx.globalAlpha = 1;
  }
}
