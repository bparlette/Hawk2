// OPUS DETAIL PASS — cathedral dressing (10x detail that never touches the ball's line).
// Everything here is decoration: no physics. Repeated pieces are InstancedMesh (one draw call per kind);
// per-frame work is limited to flame flicker on the tiers in view, reusing one scratch Object3D.
import * as THREE from '../vendor/three.module.min.js';
import { WORLD_W, TIER_H, TOTAL_H, TIER_THEMES, tierTopY } from './levels.js';
import { G } from './genre-host.js';

const to3X = (x) => x - WORLD_W * 0.5;
const rnd = (() => { let s = 1234567; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();

// ---------- canvas textures ----------
function mosaicTexture(tier, theme, W = 384, H = 588) {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const pal = [theme.palette.primary, theme.palette.brass, theme.palette.rim, '#fff7ed', theme.palette.primary];
  const sx = W / 600, sy = H / 920;
  const tile = Math.max(9, Math.round(9 * W / 384));
  const tess = (x, y, col, a) => {
    g.globalAlpha = a;
    g.fillStyle = col;
    g.fillRect(x + 0.8, y + 0.8, tile - 1.6, tile - 1.6);
  };
  // border band of tesserae (3 tiles deep) with a darker grout line
  for (let y = 0; y < H; y += tile) {
    for (let x = 0; x < W; x += tile) {
      const d = Math.min(x, y, W - x - tile, H - y - tile) / tile;
      if (d > 2.2) continue;
      const k = Math.floor(rnd() * pal.length);
      tess(x, y, d < 1 ? theme.palette.brass : pal[k], 0.55 + rnd() * 0.25);
    }
  }
  // inner leading line
  g.globalAlpha = 0.9;
  g.strokeStyle = 'rgba(30,14,6,0.9)';
  g.lineWidth = 2.5;
  g.strokeRect(tile * 3 + 1, tile * 3 + 1, W - tile * 6 - 2, H - tile * 6 - 2);
  g.strokeStyle = theme.palette.brass;
  g.lineWidth = 1.2;
  g.strokeRect(tile * 3 + 4, tile * 3 + 4, W - tile * 6 - 8, H - tile * 6 - 8);
  // corner medallions: radial tesserae rosettes
  const ks = W / 384;
  for (const [cx, cy] of [[48 * ks, 78 * ks], [W - 48 * ks, 78 * ks], [48 * ks, H - 60 * ks], [W - 48 * ks, H - 60 * ks]]) {
    for (let ring = 0; ring < 4; ring++) {
      const rr = (6 + ring * 7) * ks, n = 8 + ring * 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        tess(cx + Math.cos(a) * rr - tile / 2, cy + Math.sin(a) * rr - tile / 2, pal[(ring + i) % pal.length], 0.7);
      }
    }
  }
  // THE EXPRESS LINE: a bright mosaic runner with up-chevrons along the nave aisle (x=286, y 172..700)
  const ax = 286 * sx;
  for (let y = 172 * sy; y < 700 * sy; y += tile) {
    for (let dx = -2; dx <= 1; dx++) tess(ax + dx * tile, y, dx === -2 || dx === 1 ? theme.palette.brass : '#fff7d6', 0.5);
  }
  g.globalAlpha = 0.85;
  g.strokeStyle = '#fff7d6';
  g.lineWidth = 3 * ks;
  for (let y = 230 * sy; y < 690 * sy; y += 46 * ks) {
    g.beginPath();
    g.moveTo(ax - 16 * ks, y + 10 * ks); g.lineTo(ax, y - 4 * ks); g.lineTo(ax + 16 * ks, y + 10 * ks);
    g.stroke();
  }
  g.globalAlpha = 1;
  return c;
}

function greenHillTexture(W = 384, H = 588) {
  // Checkerboard-earth postcard: brown/tan checker blocks topped with scalloped bright grass.
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const sx = W / 600, sy = H / 920;
  const ks = W / 384;
  const sq = Math.round(16 * ks);
  const block = (x0, y0, x1, y1) => {
    for (let y = y0; y < y1; y += sq) {
      for (let x = x0; x < x1; x += sq) {
        const k = (Math.floor(x / sq) + Math.floor(y / sq)) & 1;
        g.fillStyle = k ? '#a0522d' : '#d9a066';
        g.fillRect(x, y, sq, sq);
        g.fillStyle = 'rgba(0,0,0,0.12)';
        g.fillRect(x, y + sq - 2, sq, 2);
      }
    }
    // grass cap with scallops + darker underline
    g.fillStyle = '#16a34a';
    g.fillRect(x0 - 2, y0 - 12 * ks, x1 - x0 + 4, 14 * ks);
    g.fillStyle = '#22c55e';
    for (let x = x0; x < x1; x += 12 * ks) { g.beginPath(); g.arc(x + 6 * ks, y0 - 12 * ks, 7 * ks, Math.PI, 0); g.fill(); }
    g.fillStyle = '#065f46';
    g.fillRect(x0 - 2, y0 + 1, x1 - x0 + 4, 3 * ks);
  };
  // left section under the loop and the rail, a right-hand ledge, and a bottom strip
  block(Math.round(30 * sx), Math.round(250 * sy), Math.round(140 * sx), Math.round(640 * sy));
  block(Math.round(470 * sx), Math.round(560 * sy), Math.round(545 * sx), Math.round(700 * sy));
  block(Math.round(30 * sx), Math.round(870 * sy), Math.round(545 * sx), H);
  // green trim frame
  g.strokeStyle = '#22c55e'; g.lineWidth = 6 * ks; g.strokeRect(5 * ks, 5 * ks, W - 10 * ks, H - 10 * ks);
  g.strokeStyle = '#facc15'; g.lineWidth = 2 * ks; g.strokeRect(10 * ks, 10 * ks, W - 20 * ks, H - 20 * ks);
  return c;
}

function roseTexture(theme) {
  const S = 256, c = document.createElement('canvas');
  c.width = S; c.height = S;
  const g = c.getContext('2d');
  const cx = S / 2, cy = S / 2;
  const cols = [theme.palette.primary, '#2563eb', '#dc2626', '#facc15', '#7c3aed', theme.palette.rim];
  g.fillStyle = '#1c0f07'; g.beginPath(); g.arc(cx, cy, 126, 0, Math.PI * 2); g.fill();
  for (let ring = 3; ring >= 0; ring--) {
    const n = 6 + ring * 6;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      g.fillStyle = cols[(i + ring) % cols.length];
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 30 + ring * 24, a0 + 0.03, a1 - 0.03); g.closePath(); g.fill();
    }
  }
  // lead cames + petals
  g.strokeStyle = '#2a1a0c'; g.lineWidth = 3;
  for (let r = 30; r <= 126; r += 24) { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 126, cy + Math.sin(a) * 126); g.stroke();
    g.beginPath(); g.arc(cx + Math.cos(a) * 92, cy + Math.sin(a) * 92, 15, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = '#fde68a'; g.beginPath(); g.arc(cx, cy, 14, 0, Math.PI * 2); g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------- builder ----------
export function buildDetail(r, machine) {
  const scene = r.scene;
  const mats = r.mats;
  const dummy = new THREE.Object3D();
  const stats = { instances: 0, drawCalls: 0, meshes: 0 };
  // Per-tier instancing: one InstancedMesh per (kind, tier) inside that tier's group, so the renderer's
  // tier culling skips dressing on tiers out of view. items[i].t is the tier.
  const instT = (geom, mat, items, fn, colorFn) => {
    const byTier = new Map();
    items.forEach((it, i) => { const t = it.t; if (!byTier.has(t)) byTier.set(t, []); byTier.get(t).push(i); });
    const out = new Map();
    for (const [t, idxs] of byTier) {
      const im = new THREE.InstancedMesh(geom, mat, idxs.length);
      idxs.forEach((gi, k) => {
        fn(items[gi], dummy, gi);
        dummy.updateMatrix();
        im.setMatrixAt(k, dummy.matrix);
        if (colorFn) im.setColorAt(k, colorFn(items[gi], gi));
      });
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      r.tierGroups[t].add(im);
      out.set(t, { im, idxs });
      stats.instances += idxs.length; stats.drawCalls++;
    }
    return out;
  };
  const tierOfZ = (z) => Math.max(1, Math.min(10, 10 - Math.floor(z / TIER_H)));
  const inst = (geom, mat, n, fn, colorFn) => {
    const im = new THREE.InstancedMesh(geom, mat, n);
    for (let i = 0; i < n; i++) {
      fn(i, dummy);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      if (colorFn) im.setColorAt(i, colorFn(i));
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = false;
    im.receiveShadow = false;
    scene.add(im);
    stats.instances += n; stats.drawCalls++;
    return im;
  };
  const stone = new THREE.MeshStandardMaterial({ color: 0x8c7a66, roughness: 0.82, metalness: 0.05 });
  const darkStone = new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: 0.9, metalness: 0.05 });

  const CATH = G.cathedralDressing !== false;
  const flameSetsHolder = { sets: new Map() };
  if (CATH) {
  // 1. Gothic side arcades running the full height of the tower (both outer walls)
  const PITCH = 46;
  const perSide = Math.floor(TOTAL_H / PITCH);
  const sides = [6, 594];
  const nCols = perSide * 2;
  const colAt = (i) => ({ x: sides[i % 2], z: Math.floor(i / 2) * PITCH + PITCH * 0.5 });
  const cols = []; for (let i = 0; i < nCols; i++) { const p = colAt(i); cols.push({ ...p, t: tierOfZ(p.z), i }); }
  const colGeom = new THREE.CylinderGeometry(3.2, 3.8, 70, 6);
  instT(colGeom, stone, cols, (p, d) => { d.position.set(to3X(p.x), 35, p.z); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); });
  const capGeom = new THREE.BoxGeometry(11, 5, 11);
  instT(capGeom, mats.brass, cols, (p, d) => { d.position.set(to3X(p.x), 72, p.z); });
  const archGeom = new THREE.TorusGeometry(PITCH * 0.5, 2.4, 4, 10, Math.PI);
  instT(archGeom, stone, cols, (p, d) => {
    d.position.set(to3X(p.x), 74, p.z + PITCH * 0.5);
    d.rotation.set(0, Math.PI * 0.5, 0);
    d.scale.set(1, 1.25, 1); // stretched = pointed-ish gothic arch
  });
  const foilGeom = new THREE.TorusGeometry(6, 1.3, 3, 8);
  instT(foilGeom, mats.brass, cols, (p, d) => {
    d.position.set(to3X(p.x), 92, p.z + PITCH * 0.5);
    d.rotation.set(0, Math.PI * 0.5, 0);
    d.scale.set(1, 1, 1);
  });
  // tier-coloured stained-glass lancets inside every arch
  const lancetGeom = new THREE.PlaneGeometry(PITCH * 0.62, 46);
  const lancetMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.32, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false });
  const tierColor = (z) => new THREE.Color(TIER_THEMES[Math.max(0, Math.min(9, 9 - Math.floor(z / TIER_H)))].palette.primary);
  instT(lancetGeom, lancetMat, cols, (p, d) => {
    d.position.set(to3X(p.x) + (p.x < 300 ? -2 : 2), 50, p.z + PITCH * 0.5);
    d.rotation.set(0, Math.PI * 0.5, 0);
  }, (p) => { const c = tierColor(p.z); return (p.i >> 1) % 3 === 1 ? c.lerp(new THREE.Color(0xfde68a), 0.5) : c; });
  // hanging banners (tier colour story) on every other bay
  const bannerGeom = new THREE.PlaneGeometry(12, 34);
  const bannerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, side: THREE.DoubleSide });
  const bans = cols.filter((p) => p.i % 4 === ((p.i >> 2) % 2));
  instT(bannerGeom, bannerMat, bans, (p, d) => {
    d.position.set(to3X(p.x) + (p.x < 300 ? 10 : -10), 52, p.z + PITCH * 0.5);
    d.rotation.set(0, Math.PI * 0.5, 0.04);
  }, (p) => tierColor(p.z).multiplyScalar(0.85));

  // 2. Candle clusters on the arcade ledges (5 candles each, 8 clusters per tier)
  const candles = [];
  for (let t = 1; t <= 10; t++) {
    const top = tierTopY(t);
    for (let k = 0; k < 8; k++) {
      const side = k % 2 ? 586 : 14;
      const cz = top + 110 + Math.floor(k / 2) * 205;
      for (let j = 0; j < 5; j++) {
        candles.push({ t, x: side + (rnd() - 0.5) * 10, z: cz + (j - 2) * 6 + (rnd() - 0.5) * 3, h: 9 + rnd() * 14, ph: rnd() * 6.28, j });
      }
    }
  }
  const candleGeom = new THREE.CylinderGeometry(1.7, 1.9, 1, 6);
  candleGeom.translate(0, 0.5, 0);
  const waxMat = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffc27a, emissiveIntensity: 0.25, roughness: 0.6 });
  instT(candleGeom, waxMat, candles, (c, d) => { d.position.set(to3X(c.x), 6, c.z); d.rotation.set(0, 0, 0); d.scale.set(1, c.h, 1); });
  const plinthGeom = new THREE.BoxGeometry(18, 6, 36);
  instT(plinthGeom, mats.darkBronze || darkStone, candles.filter((c) => c.j === 2), (c, d) => { d.position.set(to3X(c.x), 3, c.z); d.scale.set(1, 1, 1); });
  const flameGeom = new THREE.ConeGeometry(1.6, 6, 5);
  flameGeom.translate(0, 3, 0);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  const flameSets = instT(flameGeom, flameMat, candles, (c, d) => { d.position.set(to3X(c.x), 6 + c.h, c.z); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); });
  const haloGeom = new THREE.SphereGeometry(4.5, 6, 4);
  const haloMat = new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false });
  instT(haloGeom, haloMat, candles, (c, d) => { d.position.set(to3X(c.x), 9 + c.h, c.z); d.scale.set(1, 1.3, 1); });

  // 3. Gargoyles crouched on the tier-top pilasters (instanced parts)
  const garg = [];
  for (let t = 1; t <= 10; t++) for (const sx of [-294, 294]) garg.push({ x: sx, z: tierTopY(t) + 60, s: sx < 0 ? 1 : -1, t });
  const garg2 = []; garg.forEach((g) => { garg2.push({ ...g, sgn: -1 }); garg2.push({ ...g, sgn: 1 }); });
  const gStone = new THREE.MeshStandardMaterial({ color: 0x5b5048, roughness: 0.85, metalness: 0.1 });
  const body = new THREE.SphereGeometry(7, 8, 6);
  instT(body, gStone, garg, (g, d) => { d.position.set(g.x, 94, g.z); d.rotation.set(0.5, 0, 0); d.scale.set(1, 1.15, 1.4); });
  const head = new THREE.SphereGeometry(4.6, 8, 6);
  instT(head, gStone, garg, (g, d) => { d.position.set(g.x + g.s * 2, 101, g.z + 9); d.rotation.set(0, 0, 0); d.scale.set(1, 0.9, 1.2); });
  const horn = new THREE.ConeGeometry(1.2, 5, 4);
  instT(horn, gStone, garg2, (g, d) => { d.position.set(g.x + g.sgn * 3, 106, g.z + 8); d.rotation.set(-0.3, 0, g.sgn * 0.5); d.scale.set(1, 1, 1); });
  const wing = new THREE.ConeGeometry(6, 16, 4);
  instT(wing, gStone, garg2, (g, d) => { d.position.set(g.x + g.sgn * 8, 99, g.z - 3); d.rotation.set(-0.6, 0, g.sgn * 1.1); d.scale.set(1, 1, 0.25); });
  const eye = new THREE.SphereGeometry(0.9, 4, 3);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
  instT(eye, eyeMat, garg2, (g, d) => { d.position.set(g.x + g.s * 2 + g.sgn * 1.8, 102, g.z + 13.6); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); });

  // 4. Rose windows on both outer walls, mid-tier, facing inward (one texture per tier colour story)
  const roseGeom = new THREE.CircleGeometry(38, 24);
  const roseFrame = new THREE.TorusGeometry(39, 3.2, 4, 24);
  for (let t = 1; t <= 10; t++) {
    const theme = TIER_THEMES[t - 1];
    const tex = roseTexture(theme);
    const m = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.75, side: THREE.DoubleSide, transparent: true });
    for (const sx of [-1, 1]) {
      const g = new THREE.Group();
      g.position.set(sx * 302, 66, tierTopY(t) + 470);
      g.rotation.y = sx * Math.PI * 0.5 * -1;
      const disc = new THREE.Mesh(roseGeom, m);
      const fr = new THREE.Mesh(roseFrame, mats.brass);
      g.add(disc, fr);
      r.tierGroups[t].add(g);
      stats.meshes += 2;
    }
  }

  flameSetsHolder.sets = flameSets;
  flameSetsHolder.candles = candles;
  }
  // 5. Mosaic inlay on every deck (Tier 6 = checkerboard-earth postcard; Tier 3 also keeps its checker glass).
  //    Baked INTO each deck texture once its image has loaded: zero extra planes, zero extra fill cost.
  stats.baked = 0;
  const bake = (t) => {
    const m = r.deckMats && r.deckMats[t];
    const img = m && m.map && m.map.image;
    if (!img || !(img.width > 0)) { setTimeout(() => bake(t), 150); return; }
    const W = Math.min(1024, img.width), H = Math.round(W * (img.height / img.width));
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0, W, H);
    // genre deck painter: paints the whole tier (pitch, court, floor plan…) and may skip the mosaic
    const painted = G.paintDeck ? G.paintDeck(g, t, W, H, TIER_THEMES[t - 1], img) : false;
    if (!painted) {
      const over = t === machine.greenHillTier ? greenHillTexture(W, H) : mosaicTexture(t, TIER_THEMES[t - 1], W, H);
      g.drawImage(over, 0, 0, W, H);
    }
    if (t === 3 && r.checkerDeck && r.checkerDeck.material.map && r.checkerDeck.material.map.image) {
      g.drawImage(r.checkerDeck.material.map.image, 0, 0, W, H);
      r.checkerDeck.visible = false;
      r.checkerDeck.parent && r.checkerDeck.parent.remove(r.checkerDeck);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    m.map = tex; m.emissiveMap = tex; m.needsUpdate = true;
    stats.baked++;
  };
  for (let t = 1; t <= 10; t++) bake(t);

  // 6. Engraved brass rope moulding on every tier threshold
  for (let t = 1; t <= (CATH ? 10 : 0); t++) {
    for (let k = 0; k < 2; k++) {
      const pts = [];
      for (let i = 0; i <= 120; i++) {
        const x = 30 + (i / 120) * 515;
        const ph = (i / 120) * 515 / 9 * Math.PI * 2 + k * Math.PI;
        pts.push(new THREE.Vector3(to3X(x), 2.4 + Math.sin(ph) * 1.3, tierTopY(t) + TIER_H - 4 + Math.cos(ph) * 1.3));
      }
      r.tierGroups[t].add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.95, 4, false), mats.brass));
      stats.meshes++;
    }
  }

  // 7. Green Hill postcard props on the homage tier: palms and sunflowers drawn in code (instanced parts)
  if (machine.greenHillTier) {
    const gt = machine.greenHillTier;
    const top = tierTopY(gt);
    const trunkM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
    const leafM = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d, emissiveIntensity: 0.35, side: THREE.DoubleSide, roughness: 0.6 });
    const segs = [], leaves = [];
    for (const [x, y, h, lean] of [[40, 680, 64, 0.08], [534, 640, 58, -0.1], [42, 880, 50, 0.12]]) {
      for (let i = 0; i < 7; i++) segs.push({ t: gt, x: to3X(x) + Math.sin(lean) * (i + 0.5) * (h / 7) + Math.sin(i * 0.3) * 1.5, y: Math.cos(lean) * (i + 0.5) * (h / 7), z: top + y, h: h / 7, s: 1 - i * 0.055, k: i % 2, lean });
      for (let k = 0; k < 7; k++) leaves.push({ t: gt, x: to3X(x) + Math.sin(lean) * h, y: Math.cos(lean) * h + 1, z: top + y, a: (k / 7) * Math.PI * 2 });
    }
    const segGeom = new THREE.CylinderGeometry(3.4, 3.8, 1, 7);
    instT(segGeom, trunkM, segs, (sg, d) => { d.position.set(sg.x, sg.y, sg.z); d.rotation.set(0, 0, -sg.lean); d.scale.set(sg.s, sg.h, sg.s); }, (sg) => new THREE.Color(sg.k ? 0x8b5a2b : 0x6b3f1d));
    const leafGeom = new THREE.PlaneGeometry(30, 7);
    leafGeom.translate(15, 0, 0);
    instT(leafGeom, leafM, leaves, (lf, d) => { d.position.set(lf.x, lf.y, lf.z); d.rotation.set(0, lf.a, -0.45, 'YXZ'); d.scale.set(1, 1, 1); });
    const flowers = [[62, 445, 24], [124, 612, 20], [505, 600, 22], [528, 690, 26], [300, 896, 18], [250, 900, 22]].map(([x, y, h]) => ({ t: gt, x: to3X(x), z: top + y, h }));
    const stemGeom = new THREE.CylinderGeometry(1.1, 1.3, 1, 5);
    stemGeom.translate(0, 0.5, 0);
    instT(stemGeom, new THREE.MeshStandardMaterial({ color: 0x15803d }), flowers, (f, d) => { d.position.set(f.x, 0, f.z); d.rotation.set(0, 0, 0); d.scale.set(1, f.h, 1); });
    const discGeom = new THREE.CircleGeometry(4.2, 12);
    instT(discGeom, new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9, side: THREE.DoubleSide }), flowers, (f, d) => { d.position.set(f.x, f.h, f.z + 2.2); d.rotation.set(-0.6, 0, 0); d.scale.set(1, 1, 1); });
    const petals = [];
    for (const f of flowers) for (let k = 0; k < 12; k++) petals.push({ ...f, a: (k / 12) * Math.PI * 2 });
    const petalGeom = new THREE.CircleGeometry(2.4, 6);
    const petalM = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.5, side: THREE.DoubleSide });
    const tilt = new THREE.Euler(-0.6, 0, 0);
    const v = new THREE.Vector3();
    instT(petalGeom, petalM, petals, (pt, d) => {
      v.set(Math.cos(pt.a) * 6.4, Math.sin(pt.a) * 6.4, 0.1).applyEuler(tilt);
      d.position.set(pt.x + v.x, pt.h + v.y, pt.z + 2 + v.z);
      d.rotation.set(-0.6, 0, pt.a);
      d.scale.set(1, 0.55, 1);
    });
  }

  stats.drawCalls += stats.meshes;
  const flicker = (t, visMin, visMax) => {
    for (let tier = visMin; tier <= visMax; tier++) {
      const set = flameSetsHolder.sets.get(tier);
      if (!set) continue;
      const flames = set.im;
      for (let k = 0; k < set.idxs.length; k++) {
        const c = flameSetsHolder.candles[set.idxs[k]];
        const f = 0.8 + 0.22 * Math.sin(t * 13 + c.ph) + 0.12 * Math.sin(t * 29 + c.ph * 3);
        dummy.position.set(to3X(c.x) + Math.sin(t * 7 + c.ph) * 0.3, 6 + c.h, c.z);
        dummy.rotation.set(Math.sin(t * 5 + c.ph) * 0.12, 0, 0);
        dummy.scale.set(1, f, 1);
        dummy.updateMatrix();
        flames.setMatrixAt(k, dummy.matrix);
      }
      flames.instanceMatrix.needsUpdate = true;
    }
  };
  return { stats, flicker };
}
