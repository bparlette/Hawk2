// Vertical-engine genre kit: small shared helpers every genre module uses.
// Build-time helpers allocate freely; anything called per frame does not.
import { tierTopY, TIER_H, PLAYFIELD_CX } from './levels.js';

export { tierTopY, TIER_H, PLAYFIELD_CX };

// ---------- ball control ----------
export function resetBall(game, b, x, y, vx = 0, vy = 0) {
  b.inPlunger = false;
  b.rampState = null; b.wireformState = null; b.tunnelState = null; b.saucerState = null;
  b.tunnelCooldown = 0; b.rampCooldown = 0.25; b.saucerCooldown = 0.3;
  b.z = 0; b.loopLift = 0;
  b.x = x; b.y = y; b.vx = vx; b.vy = vy;
  b.anchorX = x; b.anchorY = y; b.anchorTime = 0;
  b.trail = [];
  b.tier = Math.max(1, Math.min(10, 10 - Math.floor(y / TIER_H)));
  game.activeTier = b.tier;
  if (b.tier > game.peakTier) { game.peakTier = b.tier; game.renderer.setTowerLit(b.tier); }
  return b;
}
export const onRide = (b) => !!(b.rampState || b.wireformState || b.tunnelState || b.saucerState);
export function mainBall(game) { return game.physics.balls[0] || null; }
export function openGate(game, tier) {
  const bar = game.physics.barrierByTier.get(tier);
  if (bar && !bar.broken) game.physics.damageBarrier(bar, bar.hp, game.physics.balls[0]);
}
export function sealGate(game, tier) {
  const bar = game.physics.barrierByTier.get(tier);
  if (bar) { bar.broken = false; bar.hp = bar.maxHp; }
}

// ---------- synth one-liners (procedural, no samples) ----------
export function beep(game, notes, { type = 'square', step = 0.07, dur = 0.12, vol = 0.12 } = {}) {
  const a = game.audio;
  if (!a.ctx || a.muted) return;
  const t = a.ctx.currentTime;
  notes.forEach((m, i) => a._tone(type, 440 * Math.pow(2, (m - 69) / 12), t + i * step, dur, vol));
}
export function noiseHit(game, { dur = 0.25, vol = 0.25, freq = 900, q = 0.8 } = {}) {
  const a = game.audio;
  if (!a.ctx || a.muted || !a.noiseBuf) return;
  const ctx = a.ctx, t = ctx.currentTime;
  const src = ctx.createBufferSource(); src.buffer = a.noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f); f.connect(g); g.connect(a.master);
  src.start(t, Math.random()); src.stop(t + dur + 0.02);
}

// ---------- deck painting (2D canvas, world units mapped to W x H) ----------
export function deckPainter(W, H) {
  const sx = W / 600, sy = H / 920;
  return {
    sx, sy,
    X: (x) => x * sx, Y: (y) => y * sy,
    rect(g, x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x * sx, y * sy, w * sx, h * sy); },
    circle(g, x, y, r, fill, stroke, lw = 3) {
      g.beginPath(); g.arc(x * sx, y * sy, r * sx, 0, Math.PI * 2);
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw * sx; g.stroke(); }
    },
    poly(g, pts, fill, stroke, lw = 3) {
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * sx, y * sy) : g.moveTo(x * sx, y * sy))); g.closePath();
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw * sx; g.stroke(); }
    },
    line(g, x1, y1, x2, y2, stroke, lw = 3) { g.beginPath(); g.moveTo(x1 * sx, y1 * sy); g.lineTo(x2 * sx, y2 * sy); g.strokeStyle = stroke; g.lineWidth = lw * sx; g.stroke(); },
    text(g, s, x, y, size, fill, align = 'center', font = 'bold') {
      g.font = `${font} ${Math.round(size * sx)}px Arial Black, Arial, sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
      g.fillStyle = fill; g.fillText(s, x * sx, y * sy);
    },
    stripes(g, a, b, n, vertical = false) {
      for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; if (vertical) g.fillRect((i * W) / n, 0, W / n + 1, H); else g.fillRect(0, (i * H) / n, W, H / n + 1); }
    },
    vignette(g, a = 0.35) {
      const gr = g.createRadialGradient(W / 2, H / 2, W * 0.2, W / 2, H / 2, W * 0.85);
      gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(0,0,0,${a})`);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    },
    noise(g, alpha = 0.06, n = 2600, seed = 7) {
      let s = seed;
      const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
      for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${alpha * r()})`; g.fillRect(r() * W, r() * H, 2 * sx, 2 * sx); }
    },
  };
}

// ---------- ball skins ----------
export function canvasBallMaterial(THREE, draw, { metal = 0.1, rough = 0.45, emissive = 0x000000 } = {}) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  draw(c.getContext('2d'), 256, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: tex, metalness: metal, roughness: rough, emissive });
}

// ---------- simple low-poly figure (merged-ish group) ----------
export function figure(THREE, { body = 0xdc2626, skin = 0xf1c27d, h = 26, cap = null } = {}) {
  const g = new THREE.Group();
  const bm = new THREE.MeshStandardMaterial({ color: body, roughness: 0.6 });
  const sm = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.7 });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.17, h * 0.22, h * 0.5, 8), bm);
  torso.position.y = h * 0.45;
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.15, h * 0.12, h * 0.3, 6), new THREE.MeshStandardMaterial({ color: 0x1f2937 }));
  legs.position.y = h * 0.15;
  const head = new THREE.Mesh(new THREE.SphereGeometry(h * 0.14, 10, 8), sm);
  head.position.y = h * 0.82;
  g.add(torso, legs, head);
  if (cap !== null) {
    const c = new THREE.Mesh(new THREE.SphereGeometry(h * 0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: cap }));
    c.position.y = h * 0.86;
    g.add(c);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}

// ---------- shared HUD bits ----------
export const pips = (n, max, on = '●', off = '○') => on.repeat(Math.max(0, Math.min(max, n))) + off.repeat(Math.max(0, max - n));

// ---------- stadium crowd stands on both outer flanks (one InstancedMesh per tier) ----------
export function buildCrowd(r, THREE, { colors = ['#ef4444', '#f8fafc', '#1d4ed8', '#facc15', '#16a34a', '#f97316'], tiers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rows = 3 } = {}) {
  const seatGeom = new THREE.BoxGeometry(7, 7, 9);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  let seed = 4242; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const out = [];
  for (const t of tiers) {
    const top = tierTopY(t);
    const N = 2 * rows * 64;
    const im = new THREE.InstancedMesh(seatGeom, mat, N);
    let k = 0;
    for (const side of [-1, 1]) for (let row = 0; row < rows; row++) for (let j = 0; j < 64; j++) {
      dummy.position.set(side * (306 + row * 9), 16 + row * 11 + rnd() * 2, top + 10 + j * 14.2);
      dummy.scale.set(1, 0.8 + rnd() * 0.5, 1);
      dummy.updateMatrix();
      im.setMatrixAt(k, dummy.matrix);
      im.setColorAt(k, col.set(colors[Math.floor(rnd() * colors.length)]));
      k++;
    }
    r.tierGroups[t].add(im);
    out.push(im);
  }
  return out;
}
