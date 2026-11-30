// 5-Layer Real-Time 3D WebGL Renderer (Three.js r160) — SOLARIS CATHEDRAL
// Deeply stratified vertical 10-tier cathedral pinball monolith:
// - Layer -1 (Y=-36..0): Recessed underground chasms viewed through punched deck windows
// - Layer  0 (Y=0..30): Procedural mahogany & leaded stained-glass decks, Checkered Tier 3 border, plastics, GI
// - Layer +1 (Y=44..64): Elevated VUK upward elevators & crossover channel ramps on chrome stanchions
// - Layer +2 (Y=78..138): Emerald glass warp tubes + brass collars, Golden Ring Run, 360-deg Vertical Loop, skybridges
// - Layer +3 (Y=75..210): Gothic lancet stained-glass walls, battlements, torches, overhead vaulted arches
// - Unified FX: Moth 71475e2 beauty/FX (warm exposure, confetti, rising streams, gate flash, FOV punch, sunbeam sweep)
//   + Slow-Mo Action Chase Cam + Star Shimmer Rainbow Trails + Floating Stained-Glass Cube + Crimson-Brass Spring Bumpers.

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
  evalVerticalLoopPose,
} from './levels.js';
import { CinematicCameraDirector } from './camera.js';

const FOV_DEG = 44;
const TILT_BASE_RAD = THREE.MathUtils.degToRad(34);
const TILT_ACTION_RAD = THREE.MathUtils.degToRad(48);

const RAINBOW_SPARK_HEX = [
  '#fb7185', '#fbbf24', '#fde047', '#34d399', '#38bdf8', '#818cf8', '#e879f9',
];

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function to3X(x) {
  return x - WORLD_W * 0.5;
}

function mergeStaticGeoms(geoms) {
  if (!geoms || geoms.length === 0) return null;
  if (geoms.length === 1) return geoms[0];
  const nonIdx = [];
  let totalVerts = 0;
  for (let i = 0; i < geoms.length; i++) {
    let g = geoms[i];
    if (g.index) {
      const ni = g.toNonIndexed();
      g.dispose();
      g = ni;
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    totalVerts += g.attributes.position.count;
    nonIdx.push(g);
  }
  const posArr = new Float32Array(totalVerts * 3);
  const normArr = new Float32Array(totalVerts * 3);
  const uvArr = new Float32Array(totalVerts * 2);
  let off3 = 0;
  let off2 = 0;
  for (const g of nonIdx) {
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const u = g.attributes.uv;
    const c3 = p.count * 3;
    const c2 = p.count * 2;
    posArr.set(p.array.length === c3 ? p.array : p.array.subarray(0, c3), off3);
    if (n) normArr.set(n.array.length === c3 ? n.array : n.array.subarray(0, c3), off3);
    if (u) uvArr.set(u.array.length === c2 ? u.array : u.array.subarray(0, c2), off2);
    off3 += c3;
    off2 += c2;
    g.dispose();
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  return merged;
}

function createEnvTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 128);
  bg.addColorStop(0.0, '#fff7dc');
  bg.addColorStop(0.26, '#f59e0b');
  bg.addColorStop(0.52, '#4c1d0b');
  bg.addColorStop(0.78, '#1e0b05');
  bg.addColorStop(1.0, '#090302');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 128);

  const panels = [
    { x: 18, y: 16, w: 38, h: 38, col: 'rgba(253, 224, 71, 0.72)' },
    { x: 74, y: 14, w: 30, h: 42, col: 'rgba(56, 189, 248, 0.60)' },
    { x: 122, y: 12, w: 46, h: 44, col: 'rgba(245, 158, 11, 0.80)' },
    { x: 186, y: 16, w: 34, h: 40, col: 'rgba(52, 211, 153, 0.62)' },
    { x: 228, y: 18, w: 22, h: 36, col: 'rgba(251, 113, 133, 0.66)' },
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

function createWoodBumpTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#707070';
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = '#404040';
    ctx.fillRect(x, 0, 2, 256);
    ctx.fillStyle = '#909090';
    ctx.fillRect(x + 2, 0, 2, 256);
  }
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(x, y, 1.5, 18 + Math.random() * 44);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  return tex;
}

function createBrushedMetalTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) {
    const v = 112 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 128, 1.2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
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
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2;
    const a1 = ((i + 0.85) / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a0) * 64, cy + Math.sin(a0) * 64);
    ctx.arc(cx, cy, 224, a0, a1);
    ctx.lineTo(cx + Math.cos(a1) * 64, cy + Math.sin(a1) * 64);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.58;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#1c0a04';
    ctx.stroke();
  }

  for (const r of [56, 122, 192, 242]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = 6.5;
    ctx.strokeStyle = '#1c0a04';
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


function createLancetWindowTexture(primaryHex, rimHex) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#fffbeb');
  g.addColorStop(0.32, rimHex);
  g.addColorStop(0.75, primaryHex);
  g.addColorStop(1, '#261006');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);

  ctx.strokeStyle = '#1a0a04';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 120, 248);
  for (let y = 44; y < 250; y += 44) {
    ctx.beginPath();
    ctx.moveTo(4, y);
    ctx.lineTo(124, y);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(64, 4);
  ctx.lineTo(64, 252);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


function createClockDialTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#240f08';
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(128, 128, 86, 0, Math.PI * 2);
  ctx.stroke();

  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
    ctx.fillText(numerals[i], 128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


function createLavaTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 160);
  g.addColorStop(0, '#fef08a');
  g.addColorStop(0.35, '#f97316');
  g.addColorStop(0.75, '#dc2626');
  g.addColorStop(1, '#3b0a05');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(254, 240, 138, 0.55)' : 'rgba(28, 6, 4, 0.55)';
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 6 + Math.random() * 22, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCosmosTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 140);
  g.addColorStop(0, '#4f46e5');
  g.addColorStop(0.45, '#1e1b4b');
  g.addColorStop(1, '#05040f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = i % 5 === 0 ? '#fde047' : i % 3 === 0 ? '#38bdf8' : '#ffffff';
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, 0.8 + Math.random() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


// Backlit leaded diamond stained-glass tile texture for the Floating Prism Cube bash toy (pure cathedral materials)
function createStainedGlassCubeTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');

  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 84);
  g.addColorStop(0.0, '#fef9c3');
  g.addColorStop(0.32, '#fbbf24');
  g.addColorStop(0.68, '#d97706');
  g.addColorStop(1.0, '#78350f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  // Corner sapphire-amber panes
  ctx.fillStyle = 'rgba(16, 185, 129, 0.55)';
  ctx.beginPath();
  ctx.moveTo(64, 18);
  ctx.lineTo(110, 64);
  ctx.lineTo(64, 110);
  ctx.lineTo(18, 64);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.moveTo(64, 36);
  ctx.lineTo(92, 64);
  ctx.lineTo(64, 92);
  ctx.lineTo(36, 64);
  ctx.closePath();
  ctx.fill();

  // Bronze lead cames + corner rivets
  ctx.strokeStyle = '#291206';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 122, 122);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(64, 18);
  ctx.lineTo(110, 64);
  ctx.lineTo(64, 110);
  ctx.lineTo(18, 64);
  ctx.closePath();
  ctx.moveTo(0, 0); ctx.lineTo(36, 36);
  ctx.moveTo(128, 0); ctx.lineTo(92, 36);
  ctx.moveTo(128, 128); ctx.lineTo(92, 92);
  ctx.moveTo(0, 128); ctx.lineTo(36, 92);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}


function createApronCrestTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 192);
  g.addColorStop(0, '#2a1108');
  g.addColorStop(0.5, '#3b190c');
  g.addColorStop(1, '#240e06');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = '#d9a84e';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 488, 168);
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 468, 148);

  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fde68a';
  ctx.fillText('SOLARIS CATHEDRAL', 256, 82);
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillStyle = '#f59e0b';
  ctx.fillText('TEN-TIER ROYAL ASCENT EDITION', 256, 122);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Homage #5: Classic warm Mario gold "?" cube face texture with corner rivets & bold shadowed white "?"
function createQuestionCubeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 256, 256);
  g.addColorStop(0.0, '#fef08a');
  g.addColorStop(0.28, '#fbbf24');
  g.addColorStop(0.76, '#f59e0b');
  g.addColorStop(1.0, '#d97706');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Inner embossed gold plate + crisp dark brown rim
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 242, 242);
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 220, 220);

  // 4 corner bolts
  for (const [bx, by] of [[34, 34], [222, 34], [34, 222], [222, 222]]) {
    ctx.fillStyle = '#451a03';
    ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath(); ctx.arc(bx - 2, by - 2, 5, 0, Math.PI * 2); ctx.fill();
  }

  // Iconic bold white "?" with heavy drop shadow
  ctx.font = '900 172px "Trebuchet MS", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#78350f';
  ctx.fillText('?', 138, 144);
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#92400e';
  ctx.strokeText('?', 128, 134);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('?', 128, 134);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Homage #1: Classic Glossy Saturated Green Warp Pipe wrap texture
function createGreenPipeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0.0, '#14532d');
  g.addColorStop(0.16, '#16a34a');
  g.addColorStop(0.32, '#4ade80');
  g.addColorStop(0.42, '#bbf7d0');
  g.addColorStop(0.50, '#4ade80');
  g.addColorStop(0.75, '#16a34a');
  g.addColorStop(0.92, '#15803d');
  g.addColorStop(1.0, '#14532d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Homage #4: Classic Bright Yellow Spring Pad with Crimson Red 5-Point Star Decal
function createSpringTopTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  g.addColorStop(0, '#fef08a');
  g.addColorStop(0.7, '#facc15');
  g.addColorStop(1, '#eab308');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp crimson star in center
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 74 : 32;
    const a = (i / 10) * Math.PI * 2 - Math.PI * 0.5;
    const x = 128 + Math.cos(a) * r;
    const y = 128 + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Homage #3 & #7: Sonic-style Green Hill Checkerboard Earth Texture (used for both Tier 3 deck & 360 loop ribbon)
function createCheckerEarthTexture(cols = 8, rows = 8) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const w = 256 / cols;
  const h = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      ctx.fillStyle = (r + col) % 2 === 0 ? '#92400e' : '#d97706';
      ctx.fillRect(col * w, r * h, w + 0.5, h + 0.5);
    }
  }
  // Top bright grass stripe for edge contrast
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, 0, 256, 26);
  ctx.fillStyle = '#86efac';
  ctx.fillRect(0, 0, 256, 8);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildFlipperGeometry(len, rBase, rTip, height) {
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

function buildStarGeometry(points, outerR, innerR, depth) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI * 0.5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 1.6,
    bevelSize: 1.4,
    bevelSegments: 2,
  });
  geom.translate(0, 0, -depth * 0.5);
  return geom;
}

function buildSpringHelixGeometry(radius, height, turns = 3.5) {
  const pts = [];
  const segs = 48;
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const a = u * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, u * height, Math.sin(a) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 44, 2.5, 8, false);
}

function buildSplineSamples(pts2D, minStepPx = 14) {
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
    rights.push(new THREE.Vector3(-dz / len, 0, dx / len));
  }
  return rights;
}

function buildOpenRampBedGeometry(pts3D, rights, halfWidth) {
  const n = pts3D.length;
  const pos = [];
  const idx = [];
  const wallH = 20;
  for (let i = 0; i < n; i++) {
    const p = pts3D[i];
    const r = rights[i];
    const hw = halfWidth;
    pos.push(
      p.x - r.x * hw, p.y + wallH, p.z - r.z * hw,
      p.x - r.x * hw, p.y,         p.z - r.z * hw,
      p.x + r.x * hw, p.y,         p.z + r.z * hw,
      p.x + r.x * hw, p.y + wallH, p.z + r.z * hw
    );
  }
  for (let i = 0; i < n - 1; i++) {
    const a = i * 4;
    const b = (i + 1) * 4;
    idx.push(a + 0, a + 1, b + 0, a + 1, b + 1, b + 0);
    idx.push(a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
    idx.push(a + 2, a + 3, b + 2, a + 3, b + 3, b + 2);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geom.setIndex(idx);
  geom.computeVertexNormals();
  return geom;
}

function paintCheckeredGlassBorder(ctx) {
  const sq = 22;
  const bands = [
    { x0: 26, y0: 44, cols: 2, rows: 36 },
    { x0: 504, y0: 44, cols: 2, rows: 36 },
    { x0: 70, y0: 36, cols: 7, rows: 1 },
    { x0: 350, y0: 36, cols: 7, rows: 1 },
  ];
  ctx.save();
  for (const band of bands) {
    for (let r = 0; r < band.rows; r++) {
      for (let c = 0; c < band.cols; c++) {
        const px = band.x0 + c * sq;
        const py = band.y0 + r * sq;
        const gold = ((r + c) % 2) === 0;
        const g = ctx.createRadialGradient(px + sq * 0.5, py + sq * 0.5, 1, px + sq * 0.5, py + sq * 0.5, sq * 0.72);
        if (gold) {
          g.addColorStop(0, '#fef9c3');
          g.addColorStop(0.55, '#fbbf24');
          g.addColorStop(1, '#b45309');
        } else {
          g.addColorStop(0, '#b45309');
          g.addColorStop(0.65, '#78350f');
          g.addColorStop(1, '#3b1506');
        }
        ctx.fillStyle = g;
        ctx.fillRect(px, py, sq, sq);
        ctx.strokeStyle = '#1c0a04';
        ctx.lineWidth = 2;
        ctx.strokeRect(px, py, sq, sq);
      }
    }
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2;
    ctx.strokeRect(band.x0 - 1, band.y0 - 1, band.cols * sq + 2, band.rows * sq + 2);
  }
  ctx.restore();
}

// Homage #7: Classic Green Hill Earth Deck (brown/tan checkerboard earth + scalloped green grass trim + sunny Nave path!)
function paintGreenHillDeck(ctx) {
  const sq = 32;
  ctx.save();
  ctx.globalAlpha = 0.88;
  for (let y = 0; y < 920; y += sq) {
    for (let x = 24; x < 552; x += sq) {
      const dark = ((x / sq + y / sq) & 1) === 0;
      ctx.fillStyle = dark ? '#7c3f12' : '#cf8a3c';
      ctx.fillRect(x, y, sq, sq);
    }
  }
  ctx.globalAlpha = 1.0;

  // Bright grass-green scalloped cliff rims lining left and right boundaries
  for (const [edgeX, dir] of [[24, 1], [548, -1]]) {
    ctx.fillStyle = '#15803d';
    ctx.fillRect(dir > 0 ? edgeX : edgeX - 36, 0, 36, 920);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(dir > 0 ? edgeX : edgeX - 28, 0, 28, 920);
    ctx.fillStyle = '#4ade80';
    for (let y = 16; y < 920; y += 36) {
      ctx.beginPath();
      ctx.arc(dir > 0 ? edgeX + 26 : edgeX - 26, y, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Top & bottom grass bands
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(24, 24, 524, 22);
  ctx.fillRect(24, 876, 524, 22);

  // Sunny sandstone-gold center express strip
  ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
  ctx.fillRect(256, 36, 60, 820);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.strokeRect(256, 36, 60, 820);
  ctx.restore();
}

// Direction 2 & 4: Cathedral mosaic border inlay, carved rose-window tracery, and Ceremonial Nave Aisle Carpet!
function paintCathedralDressing(ctx, accentHex, hasNave = true, isGreenHill = false) {
  ctx.save();
  // Engraved mosaic border tiles along left & right ledges
  if (!isGreenHill) {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 34, 508, 852);
    for (let y = 52; y < 868; y += 28) {
      for (const sx of [36, 524]) {
        ctx.fillStyle = ((y / 28) & 1) === 0 ? accentHex : '#fbbf24';
        ctx.fillRect(sx, y, 12, 20);
        ctx.strokeStyle = '#1f0d05';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx, y, 12, 20);
      }
    }

    // Subtle stone rose-window tracery medallions inlaid into mid-field woodwork
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(286, 635, 68, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(286 + Math.cos(a) * 28, 635 + Math.sin(a) * 28);
      ctx.lineTo(286 + Math.cos(a) * 68, 635 + Math.sin(a) * 68);
      ctx.stroke();
    }
  }

  // Ceremonial Central Nave Aisle Runner with glowing upward chevrons
  if (hasNave) {
    const cg = ctx.createLinearGradient(258, 70, 314, 70);
    cg.addColorStop(0, '#b45309');
    cg.addColorStop(0.14, isGreenHill ? '#166534' : '#7f1d1d');
    cg.addColorStop(0.5, isGreenHill ? '#22c55e' : '#991b1b');
    cg.addColorStop(0.86, isGreenHill ? '#166534' : '#7f1d1d');
    cg.addColorStop(1, '#b45309');
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = cg;
    ctx.fillRect(262, 62, 48, 390);
    ctx.globalAlpha = 1.0;

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(262, 62, 48, 390);

    // Upward gold chevrons directing shots cleanly up the center line
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 3;
    for (let cy = 420; cy >= 95; cy -= 46) {
      ctx.beginPath();
      ctx.moveTo(271, cy + 12);
      ctx.lineTo(286, cy);
      ctx.lineTo(301, cy + 12);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function buildDeckCanvasTexture(img, topY, tierWindows, opts = {}) {
  const c = document.createElement('canvas');
  c.width = 600;
  c.height = 920;
  const ctx = c.getContext('2d');
  if (img) {
    ctx.drawImage(img, 0, 0, 600, 920);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, 920);
    g.addColorStop(0, '#442010');
    g.addColorStop(1, '#261006');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 600, 920);
  }

  if (opts.isGreenHill) {
    paintGreenHillDeck(ctx);
  } else if (opts.hasCheckeredBorder) {
    paintCheckeredGlassBorder(ctx);
  }
  paintCathedralDressing(ctx, opts.accentHex || '#f59e0b', opts.hasNave !== false, !!opts.isGreenHill);

  // Punch cutout portals for 3D underground chasms
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';
  for (const w of tierWindows) {
    const wy = w.y - topY;
    ctx.beginPath();
    if (w.shape === 'pill') {
      ctx.save();
      ctx.translate(w.x, wy);
      ctx.rotate(w.angle || 0);
      ctx.roundRect(-w.w * 0.5, -w.h * 0.5, w.w, w.h, w.h * 0.48);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.arc(w.x, wy, w.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  return c;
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

    // Moth 71475e2 FX & Beauty state
    this.edgeEl = document.getElementById('edge-glow');
    this.edgeGlow = 0;
    this.edgeColor = '#fde047';
    this.beamBoost = 0;
    this.fovKick = 0;
    this.sweepT = 0;
    this.sweepDur = 1.35;
    this.sweepMesh = null;

    // Star Shimmer Multiball + Lit Towers + Unified Cinematic Camera Director
    this.starShimmerActive = false;
    this.litTiers = new Set([1]);
    this.tierLighting = {};
    this.director = new CinematicCameraDirector();

    // Pre-allocated scratch math objects (ZERO per-frame heap allocations!)
    this._projVec = new THREE.Vector3();
    this._tmpColor = new THREE.Color();

    // Effect pools (capped at <= 230 for zero allocation churn)
    this.particles = [];
    this.rings = [];
    this.popups = [];
    this.dustMotes = [];
    for (let i = 0; i < 85; i++) {
      this.dustMotes.push({
        x: 34 + Math.random() * 510,
        y: Math.random() * TOTAL_H,
        yAlt: 24 + Math.random() * 76,
        vy: -(10 + Math.random() * 18),
        wobble: Math.random() * Math.PI * 2,
      });
    }

    const isMobileViewport = window.innerWidth <= 500;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.37;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.setClearColor(0x090402, 1);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x1a0b04, 0.00018);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = createEnvTexture();
    this.scene.environment = pmrem.fromEquirectangular(envTex).texture;
    envTex.dispose();
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(FOV_DEG, 600 / 920, 40, 6200);

    // <= 7 Light Rig (matching safe mobile GPU budget)
    this.hemiLight = new THREE.HemisphereLight(0xfff3da, 0x40200e, 1.05);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffdf9e, 2.3);
    this.sunLight.castShadow = true;
    const smSize = isMobileViewport ? 512 : 768;
    this.sunLight.shadow.mapSize.set(smSize, smSize);
    this.sunLight.shadow.camera.left = -360;
    this.sunLight.shadow.camera.right = 360;
    this.sunLight.shadow.camera.top = 640;
    this.sunLight.shadow.camera.bottom = -640;
    this.sunLight.shadow.camera.near = 120;
    this.sunLight.shadow.camera.far = 1900;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 1.2;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.rimLight = new THREE.DirectionalLight(0xfef08a, 0.9);
    this.scene.add(this.rimLight);

    this.tierGlowLight = new THREE.PointLight(0xf59e0b, 1.9, 1020, 0.72);
    this.scene.add(this.tierGlowLight);

    this.ballLights = [];
    for (let i = 0; i < 3; i++) {
      const pl = new THREE.PointLight(0xffeedd, 2.1, 230, 0.85);
      pl.visible = false;
      this.scene.add(pl);
      this.ballLights.push(pl);
    }

    // Shared procedural textures & PBR materials
    this.woodBump = createWoodBumpTexture();
    this.brassBump = createBrushedMetalTexture();
    this.lavaTex = createLavaTexture();
    this.cosmosTex = createCosmosTexture();
    this.clockTex = createClockDialTexture();
    this.glassCubeTex = createStainedGlassCubeTexture();
    this.questionCubeTex = createQuestionCubeTexture();
    this.greenPipeTex = createGreenPipeTexture();
    this.springTopTex = createSpringTopTexture();
    this.checkerEarthTex = createCheckerEarthTexture(6, 4);
    this.apronCrestTex = createApronCrestTexture();

    this.mats = {
      brass: new THREE.MeshStandardMaterial({
        color: 0xd9a84e,
        bumpMap: this.brassBump,
        bumpScale: 0.6,
        metalness: 0.9,
        roughness: 0.24,
        envMapIntensity: 1.45,
      }),
      brightBrass: new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        metalness: 0.92,
        roughness: 0.18,
        envMapIntensity: 1.6,
      }),
      darkBronze: new THREE.MeshStandardMaterial({
        color: 0x6b4423,
        bumpMap: this.brassBump,
        bumpScale: 0.5,
        metalness: 0.78,
        roughness: 0.34,
        envMapIntensity: 1.15,
      }),
      chrome: new THREE.MeshStandardMaterial({
        color: 0xf4f4f6,
        metalness: 0.96,
        roughness: 0.11,
        envMapIntensity: 1.7,
      }),
      walnut: new THREE.MeshLambertMaterial({
        color: 0x451f0f,
      }),
      mahoganyRail: new THREE.MeshLambertMaterial({
        color: 0x572613,
      }),
      marble: new THREE.MeshLambertMaterial({
        color: 0xfef3c7,
      }),
      crimsonEnamel: new THREE.MeshLambertMaterial({
        color: 0xe11d48,
      }),
      royalAzure: new THREE.MeshStandardMaterial({
        color: 0x2563eb,
        roughness: 0.24,
        metalness: 0.32,
      }),
      obsidian: new THREE.MeshLambertMaterial({
        color: 0x1c1414,
      }),
      emeraldTubeGlass: new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.62,
        transparent: true,
        opacity: 0.46,
        roughness: 0.08,
        metalness: 0.16,
        envMapIntensity: 1.5,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      emeraldCollar: new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x047857,
        emissiveIntensity: 0.5,
        roughness: 0.18,
        metalness: 0.25,
      }),
      goldRing: new THREE.MeshStandardMaterial({
        color: 0xfde047,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.85,
        metalness: 0.85,
        roughness: 0.16,
        envMapIntensity: 1.65,
      }),
      ivoryRubber: new THREE.MeshLambertMaterial({
        color: 0xfff8e7,
      }),
      darkRubber: new THREE.MeshLambertMaterial({
        color: 0x261209,
      }),
      ballChrome: new THREE.MeshStandardMaterial({
        color: 0xfcfcfc,
        metalness: 1.0,
        roughness: 0.05,
        envMapIntensity: 1.9,
      }),
      marioGreenPipe: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: this.greenPipeTex,
        emissive: 0x15803d,
        emissiveIntensity: 0.25,
        roughness: 0.16,
        metalness: 0.12,
      }),
      marioGreenRim: new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        emissive: 0x16a34a,
        emissiveIntensity: 0.35,
        roughness: 0.15,
        metalness: 0.15,
      }),
      sonicRed: new THREE.MeshLambertMaterial({
        color: 0xef4444,
        emissive: 0xb91c1c,
        emissiveIntensity: 0.42,
      }),
      sonicYellowPad: new THREE.MeshLambertMaterial({
        color: 0xffffff,
        map: this.springTopTex,
        emissive: 0xeab308,
        emissiveIntensity: 0.25,
      }),
      sonicGold: new THREE.MeshStandardMaterial({
        color: 0xffd700,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.85,
        metalness: 0.88,
        roughness: 0.14,
        envMapIntensity: 1.8,
      }),
      gargoyleStone: new THREE.MeshLambertMaterial({
        color: 0x57534e,
      }),
      ghEarthTrack: new THREE.MeshLambertMaterial({
        color: 0xffffff,
        map: this.checkerEarthTex,
        side: THREE.DoubleSide,
      }),
      ghGrass: new THREE.MeshLambertMaterial({
        color: 0x22c55e,
        emissive: 0x15803d,
        emissiveIntensity: 0.35,
      }),
      sunflowerPetal: new THREE.MeshLambertMaterial({
        color: 0xfacc15,
        emissive: 0xca8a04,
        emissiveIntensity: 0.55,
      }),
    };

    this.tierGroups = new Array(11).fill(null);
    for (let t = 1; t <= 10; t++) {
      const g = new THREE.Group();
      this.scene.add(g);
      this.tierGroups[t] = g;
    }

    this.dyn = {
      flippers: [],
      bumpers: [],
      springBumpers: [],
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
      wireforms: [],
      inserts: [],
      oneWayGates: [],
      sunbeams: [],
      railChasers: [],
      torches: [],
      spinningProps: [],
      rings: [],
      warpPipes: [],
      organPipes: [],
      candleRows: [],
      summitSeals: [],
      roseSpinners: [],
      clockHands: null,
      brazierBars: [],
      chandelier: null,
    };

    this.boltPositionsByTier = Array.from({ length: 11 }, () => []);
    this._staticBatches = Array.from({ length: 11 }, () => new Map());
    this._batchObj = new THREE.Object3D();
    this.labelTexCache = new Map();

    this._buildCabinetAndDecks();
    this._buildUndergroundChasms();
    this._buildTierMechanisms();
    this._buildWarpPipes();
    this._buildOrganBanks();
    this._buildCandleRows();
    this._buildSummitSeals();
    this._buildGreenHillDressing();
    this._buildRingRuns();
    this._buildArchitecturalGalleries();
    this._buildInstancedHardwareStuds();
    this._flushStaticBatches();
    this._buildVfxPools();

    this.setLitTiers(this.litTiers);
    this.resize();
  }

  setCinematicEnabled(on) {
    return this.director.setEnabled(on);
  }

  getCameraTelemetry() {
    return this.director.getTelemetry();
  }

  setLitTiers(litSet) {
    this.litTiers = litSet instanceof Set ? litSet : new Set(litSet || [1]);
    for (let t = 1; t <= 10; t++) {
      const lit = this.litTiers.has(t);
      const tl = this.tierLighting[t];
      if (!tl) continue;
      if (tl.deckMat) tl.deckMat.emissiveIntensity = lit ? 0.56 : 0.18;
      if (tl.stripMat) tl.stripMat.emissiveIntensity = lit ? 1.15 : 0.16;
      if (tl.lancetMat) tl.lancetMat.opacity = lit ? 0.96 : 0.34;
      if (tl.archMat) tl.archMat.emissiveIntensity = lit ? 0.42 : 0.08;
      if (tl.lanternMat) tl.lanternMat.emissiveIntensity = lit ? 1.65 : 0.25;
      if (tl.candleFlameMat) tl.candleFlameMat.emissiveIntensity = lit ? 1.85 : 0.3;
    }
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

  setStarShimmer(active) {
    this.starShimmerActive = !!active;
  }

  triggerShatterCam(x, y, kind = 'gate') {
    this.director.triggerImpact(x, y, kind);
  }

  addShake(amount) {
    this.shake = Math.min(18, Math.max(this.shake, amount));
  }

  spawnRing(x, y, maxR, color, lineW = 3) {
    if (this.rings.length > 22) return;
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
        zElev: 20 + Math.random() * 28,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        vz: 80 + Math.random() * 145,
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
        zElev: 30 + Math.random() * 38,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        vz: 130 + Math.random() * 220,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        size: 5 + Math.random() * 7,
        color,
        life: 1.0,
        decay: 0.9 + Math.random() * 0.6,
      });
    }
  }

  spawnConfetti(x, y, colors, count = 24) {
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
        zElev: 16 + Math.random() * 28,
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
    let py = y;
    for (let k = 0; k < 4; k++) {
      const clash = this.popups.some((p) => Math.abs(p.x - x) < 110 && Math.abs(p.y - py) < 24);
      if (!clash) break;
      py -= 24;
    }
    this.popups.push({ x, y: py, text, color, life: 1.0, big });
  }

  _getLabelTexture(label, accentHex) {
    const key = `${label}|${accentHex}`;
    if (this.labelTexCache.has(key)) return this.labelTexCache.get(key);

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 256, 96);

    ctx.fillStyle = 'rgba(20, 9, 4, 0.76)';
    ctx.beginPath();
    ctx.roundRect(12, 16, 232, 64, 16);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = accentHex;
    ctx.stroke();

    ctx.font = label.length > 8 ? '700 25px "JetBrains Mono", monospace' : '800 31px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fffbeb';
    ctx.fillText(label, 128, 49);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.labelTexCache.set(key, tex);
    return tex;
  }

  _addBolt(tier, x, y3d, z) {
    const t = clamp(tier, 1, 10);
    this.boltPositionsByTier[t].push(to3X(x), y3d, z);
  }

  _queueStatic(tier, mat, geom, matrix = null) {
    const t = clamp(tier, 1, 10);
    if (matrix) geom.applyMatrix4(matrix);
    let list = this._staticBatches[t].get(mat);
    if (!list) {
      list = [];
      this._staticBatches[t].set(mat, list);
    }
    list.push(geom);
  }

  _flushStaticBatches() {
    for (let t = 1; t <= 10; t++) {
      for (const [mat, geoms] of this._staticBatches[t]) {
        const merged = mergeStaticGeoms(geoms);
        if (merged) {
          this.tierGroups[t].add(new THREE.Mesh(merged, mat));
        }
      }
      this._staticBatches[t].clear();
    }
  }

  _buildCabinetAndDecks() {
    const sideWallGeom = new THREE.BoxGeometry(26, 96, TOTAL_H + 380);
    const leftRail = new THREE.Mesh(sideWallGeom, this.mats.mahoganyRail);
    leftRail.position.set(-313, 42, TOTAL_H * 0.5 - 40);
    leftRail.receiveShadow = true;
    this.scene.add(leftRail);

    const rightRail = new THREE.Mesh(sideWallGeom, this.mats.mahoganyRail);
    rightRail.position.set(313, 42, TOTAL_H * 0.5 - 40);
    rightRail.receiveShadow = true;
    this.scene.add(rightRail);

    const brassTrimGeom = new THREE.BoxGeometry(10, 6, TOTAL_H + 380);
    for (const sx of [-302, 302]) {
      const trim = new THREE.Mesh(brassTrimGeom, this.mats.brass);
      trim.position.set(sx, 90, TOTAL_H * 0.5 - 40);
      this.scene.add(trim);
    }

    const laneFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(36, TOTAL_H),
      new THREE.MeshStandardMaterial({ color: 0x261107, roughness: 0.35, metalness: 0.25 })
    );
    laneFloor.rotation.x = -Math.PI * 0.5;
    laneFloor.position.set(to3X(561), 0.3, TOTAL_H * 0.5);
    laneFloor.receiveShadow = true;
    this.scene.add(laneFloor);

    const deckGeom = new THREE.PlaneGeometry(WORLD_W, TIER_H);
    const windowsByTier = Array.from({ length: 11 }, () => []);
    for (const w of (this.m.underWindows || [])) {
      windowsByTier[clamp(w.tier, 1, 10)].push(w);
    }

    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t);
      const tWin = windowsByTier[t];
      const theme = TIER_THEMES[t - 1];
      const deckOpts = {
        isGreenHill: !!theme?.isGreenHill,
        hasCheckeredBorder: !!theme?.hasCheckeredBorder,
        accentHex: theme?.palette?.primary || '#fbbf24',
        hasNave: t < 10,
      };
      const fallbackCanvas = buildDeckCanvasTexture(null, top, tWin, deckOpts);
      const tex = new THREE.CanvasTexture(fallbackCanvas);
      tex.colorSpace = THREE.SRGBColorSpace;

      const mat = new THREE.MeshLambertMaterial({
        color: 0xffffff,
        map: tex,
        emissive: new THREE.Color(deckOpts.isGreenHill ? 0x263814 : 0x522e14),
        emissiveMap: tex,
        emissiveIntensity: 0.52,
        ...(tWin.length > 0 ? { alphaTest: 0.45 } : {}),
      });

      const img = new Image();
      const num = String(t).padStart(2, '0');
      img.onload = () => {
        const punched = buildDeckCanvasTexture(img, top, tWin, deckOpts);
        tex.image = punched;
        tex.needsUpdate = true;
      };
      img.src = `assets/tier_${num}.webp`;

      const deck = new THREE.Mesh(deckGeom, mat);
      deck.rotation.x = -Math.PI * 0.5;
      deck.position.set(0, 0, top + TIER_H * 0.5);
      deck.receiveShadow = true;
      this.tierGroups[t].add(deck);

      this.tierLighting[t] = this.tierLighting[t] || {};
      this.tierLighting[t].deckMat = mat;

      const accentCol = new THREE.Color(theme ? theme.palette.primary : '#fbbf24');
      if (t < 10) {
        const stripMat = new THREE.MeshStandardMaterial({
          color: accentCol,
          emissive: accentCol,
          emissiveIntensity: 0.85,
          roughness: 0.22,
        });
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(518, 2.5, 5),
          stripMat
        );
        strip.position.set(-14, 0.8, top);
        this.tierGroups[t].add(strip);
        this.tierLighting[t].stripMat = stripMat;
      }

      // Warm diagonal volumetric god-rays per tier (primary beam animatable via beamBoost)
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xfde68a,
        transparent: true,
        opacity: 0.06,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(175, 840), beamMat);
      beam.rotation.x = -Math.PI * 0.38;
      beam.rotation.z = -0.34;
      beam.position.set(-34, 130, top + 460);
      this.tierGroups[t].add(beam);
      this.dyn.sunbeams.push({ mesh: beam, mat: beamMat, phase: t * 0.9 });
    }

    // Tier 1 Lower Carved Walnut Apron & Crest Plaque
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

    const apronTrimMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0x92400e,
      emissiveIntensity: 0.35,
      metalness: 0.85,
      roughness: 0.28,
    });
    for (const [bx, bz, rot] of [[84, bot - 54, -0.60], [468, bot - 54, 0.60]]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(108, 3, 10), apronTrimMat);
      strip.position.set(to3X(bx), 20, bz);
      strip.rotation.y = rot;
      this.tierGroups[1].add(strip);
      this._addBolt(1, bx - 36, 22, bz + (rot < 0 ? -24 : 24));
      this._addBolt(1, bx + 36, 22, bz + (rot < 0 ? 24 : -24));
    }

    const lowerLockDeck = new THREE.Mesh(new THREE.BoxGeometry(WORLD_W, 14, 240), this.mats.walnut);
    lowerLockDeck.position.set(0, -6, bot + 120);
    lowerLockDeck.receiveShadow = true;
    this.tierGroups[1].add(lowerLockDeck);

    const crestPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(420, 148),
      new THREE.MeshBasicMaterial({ map: this.apronCrestTex })
    );
    crestPlaque.rotation.x = -Math.PI * 0.5;
    crestPlaque.position.set(0, 1.5, bot + 132);
    this.tierGroups[1].add(crestPlaque);

    const lockBarTrim = new THREE.Mesh(new THREE.BoxGeometry(WORLD_W + 4, 10, 14), this.mats.brass);
    lockBarTrim.position.set(0, 8, bot + 48);
    this.tierGroups[1].add(lockBarTrim);

    // Plunger rod + coiled spring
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
    pGroup.add(tipMesh);

    const knobMesh = new THREE.Mesh(new THREE.CylinderGeometry(12, 9, 18, 16), this.mats.darkRubber);
    knobMesh.rotation.x = Math.PI * 0.5;
    knobMesh.position.set(0, 13, 66);
    pGroup.add(knobMesh);

    pGroup.position.set(to3X(this.m.plunger.x), 0, this.m.plunger.restY);
    this.tierGroups[1].add(pGroup);
    this.plungerRig = { group: pGroup, baseZ: this.m.plunger.restY, springRings };
  }

  _buildUndergroundChasms() {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x1a0e09, roughness: 0.85, metalness: 0.1 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16,
      roughness: 0.06,
      metalness: 0.12,
      depthWrite: false,
    });

    for (const w of (this.m.underWindows || [])) {
      const t = clamp(w.tier, 1, 10);
      const col = new THREE.Color(w.color || '#fbbf24');
      const wx = to3X(w.x);
      const wz = w.y;
      const rad = w.r || 42;

      const bezel = new THREE.Mesh(new THREE.TorusGeometry(rad + 2, 3.2, 8, 28), this.mats.brass);
      bezel.rotation.x = Math.PI * 0.5;
      bezel.position.set(wx, 1.0, wz);
      this.tierGroups[t].add(bezel);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.4;
        this._addBolt(t, w.x + Math.cos(a) * (rad + 2), 3.6, w.y + Math.sin(a) * (rad + 2));
      }

      const glassDisc = new THREE.Mesh(new THREE.CircleGeometry(rad, 24), glassMat);
      glassDisc.rotation.x = -Math.PI * 0.5;
      glassDisc.position.set(wx, 0.25, wz);
      this.tierGroups[t].add(glassDisc);

      const wallCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(rad, rad, 34, 20, 1, true),
        new THREE.MeshStandardMaterial({ color: 0x29150d, roughness: 0.8, side: THREE.BackSide })
      );
      wallCyl.position.set(wx, -17, wz);
      this.tierGroups[t].add(wallCyl);

      if (w.kind === 'lava') {
        const lavaFloor = new THREE.Mesh(
          new THREE.CircleGeometry(rad + 1, 20),
          new THREE.MeshBasicMaterial({ map: this.lavaTex })
        );
        lavaFloor.rotation.x = -Math.PI * 0.5;
        lavaFloor.position.set(wx, -30, wz);
        this.tierGroups[t].add(lavaFloor);

        for (let bx = -rad * 0.6; bx <= rad * 0.6; bx += rad * 0.4) {
          const barLen = Math.sqrt(Math.max(4, rad * rad - bx * bx)) * 1.9;
          const rod = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, barLen, 6), this.mats.obsidian);
          rod.rotation.x = Math.PI * 0.5;
          rod.position.set(wx + bx, -3.5, wz);
          this.tierGroups[t].add(rod);
        }
      } else if (w.kind === 'cosmos') {
        const cosFloor = new THREE.Mesh(
          new THREE.CircleGeometry(rad + 1, 24),
          new THREE.MeshBasicMaterial({ map: this.cosmosTex })
        );
        cosFloor.rotation.x = -Math.PI * 0.5;
        cosFloor.position.set(wx, -33, wz);
        this.tierGroups[t].add(cosFloor);

        const planet = new THREE.Mesh(
          new THREE.SphereGeometry(11, 14, 14),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x312e81, emissiveIntensity: 0.9, roughness: 0.3 })
        );
        planet.position.set(wx, -18, wz);
        const orreryRing = new THREE.Mesh(
          new THREE.TorusGeometry(19, 1.8, 6, 20),
          new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.7 })
        );
        orreryRing.rotation.x = 1.1;
        planet.add(orreryRing);
        this.tierGroups[t].add(planet);
        this.dyn.spinningProps.push({ mesh: planet, ry: 0.85, bob: 2.2, baseY: -18 });
      } else if (w.kind === 'clockwork') {
        const pitFloor = new THREE.Mesh(new THREE.CircleGeometry(rad + 1, 20), stoneMat);
        pitFloor.rotation.x = -Math.PI * 0.5;
        pitFloor.position.set(wx, -34, wz);
        this.tierGroups[t].add(pitFloor);

        for (const [ox, oz, gr, spd] of [[-18, -10, 26, 1.6], [18, 12, 22, -1.9]]) {
          const uGear = new THREE.Mesh(buildGearGeometry(gr, 10, 6), this.mats.brass);
          uGear.position.set(wx + ox, -22, wz + oz);
          this.tierGroups[t].add(uGear);
          this.dyn.spinningProps.push({ mesh: uGear, ry: spd });
        }
      } else if (w.kind === 'pipes') {
        const pitFloor = new THREE.Mesh(new THREE.CircleGeometry(rad + 1, 20), stoneMat);
        pitFloor.rotation.x = -Math.PI * 0.5;
        pitFloor.position.set(wx, -34, wz);
        this.tierGroups[t].add(pitFloor);

        for (const [rotY, py] of [[0.45, -18], [-0.55, -24]]) {
          const pipe = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, rad * 1.9, 12), this.mats.emeraldCollar);
          pipe.rotation.z = Math.PI * 0.5;
          pipe.rotation.y = rotY;
          pipe.position.set(wx, py, wz);
          this.tierGroups[t].add(pipe);
        }
      } else if (w.kind === 'prism') {
        const pool = new THREE.Mesh(
          new THREE.CircleGeometry(rad + 1, 20),
          new THREE.MeshBasicMaterial({ color: 0x064e3b })
        );
        pool.rotation.x = -Math.PI * 0.5;
        pool.position.set(wx, -32, wz);
        this.tierGroups[t].add(pool);

        const sunkenStar = new THREE.Group();
        sunkenStar.position.set(wx, -16, wz);
        const prismCore = new THREE.Mesh(
          new THREE.OctahedronGeometry(14, 0),
          new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x34d399, emissiveIntensity: 1.2 })
        );
        const brassHalo = new THREE.Mesh(new THREE.TorusGeometry(22, 2.2, 6, 20), this.mats.brass);
        brassHalo.rotation.x = Math.PI * 0.5;
        sunkenStar.add(prismCore, brassHalo);
        this.tierGroups[t].add(sunkenStar);
        this.dyn.spinningProps.push({ mesh: sunkenStar, ry: 0.9 });
      } else {
        const deepFloor = new THREE.Mesh(
          new THREE.CircleGeometry(rad + 1, 20),
          new THREE.MeshBasicMaterial({ color: 0x0c0503 })
        );
        deepFloor.rotation.x = -Math.PI * 0.5;
        deepFloor.position.set(wx, -34, wz);
        this.tierGroups[t].add(deepFloor);

        const glowRing = new THREE.Mesh(
          new THREE.TorusGeometry(rad * 0.65, 2, 6, 24),
          new THREE.MeshBasicMaterial({ color: col })
        );
        glowRing.rotation.x = Math.PI * 0.5;
        glowRing.position.set(wx, -28, wz);
        this.tierGroups[t].add(glowRing);

        if (w.kind === 'vault') {
          for (let bx = -rad * 0.55; bx <= rad * 0.55; bx += rad * 0.36) {
            const barLen = Math.sqrt(Math.max(4, rad * rad - bx * bx)) * 1.9;
            const rod = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, barLen, 6), this.mats.chrome);
            rod.rotation.x = Math.PI * 0.5;
            rod.position.set(wx + bx, -3.5, wz);
            this.tierGroups[t].add(rod);
          }
          for (const [gx, gy, gz] of [[-12, -26, 6], [12, -26, 6], [0, -18, -8]]) {
            const ingot = new THREE.Mesh(new THREE.BoxGeometry(18, 9, 10), this.mats.brass);
            ingot.position.set(wx + gx, gy, wz + gz);
            this.tierGroups[t].add(ingot);
          }
        } else {
          for (let k = 0; k < 4; k++) {
            const a = (k / 4) * Math.PI * 2 + 0.3;
            const crystal = new THREE.Mesh(
              new THREE.ConeGeometry(7.5, 24, 6),
              new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.25, flatShading: true })
            );
            crystal.position.set(wx + Math.cos(a) * rad * 0.38, -20, wz + Math.sin(a) * rad * 0.38);
            this.tierGroups[t].add(crystal);
          }
          const core = new THREE.Mesh(
            new THREE.OctahedronGeometry(10, 0),
            new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.4 })
          );
          core.position.set(wx, -16, wz);
          this.tierGroups[t].add(core);
          this.dyn.spinningProps.push({ mesh: core, ry: 1.4 });
        }
      }
    }
  }

  _buildTierMechanisms() {
    const m = this.m;

    // 1. Structural Walls + Studs
    for (const w of m.walls) {
      if (w.hidden) continue;
      const t = clamp(w.tier || yToTier((w.y1 + w.y2) * 0.5), 1, 10);
      const dx = w.x2 - w.x1;
      const dy = w.y2 - w.y1;
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;
      const angle = Math.atan2(dy, dx);
      const h = w.brass ? 34 : 26;
      const thick = w.brass ? 6.8 : 5.2;

      const body = new THREE.Mesh(
        new THREE.BoxGeometry(len, h, thick),
        w.brass ? this.mats.brass : this.mats.walnut
      );
      body.position.set(to3X((w.x1 + w.x2) * 0.5), h * 0.5, (w.y1 + w.y2) * 0.5);
      body.rotation.y = -angle;
      body.castShadow = true;
      body.receiveShadow = true;
      this.tierGroups[t].add(body);

      const neonCol = new THREE.Color(w.neon || '#fbbf24');
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(len, 3.4, thick + 1.4),
        new THREE.MeshStandardMaterial({
          color: neonCol,
          emissive: neonCol,
          emissiveIntensity: 0.78,
          roughness: 0.22,
        })
      );
      cap.position.set(body.position.x, h + 1.3, body.position.z);
      cap.rotation.y = -angle;
      this.tierGroups[t].add(cap);

      if (len > 36) {
        this._addBolt(t, w.x1, h + 3.2, w.y1);
      }
    }

    // 2. One-Way Gates
    for (const g of m.oneWayGates) {
      const t = clamp(g.tier || yToTier(g.y1), 1, 10);
      const dx = g.x2 - g.x1;
      const dy = g.y2 - g.y1;
      const len = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, len, 8), this.mats.chrome);
      wire.rotation.z = Math.PI * 0.5;
      const holder = new THREE.Group();
      holder.position.set(to3X((g.x1 + g.x2) * 0.5), 21, (g.y1 + g.y2) * 0.5);
      holder.rotation.y = -angle;
      holder.add(wire);
      this.tierGroups[t].add(holder);
      this.dyn.oneWayGates.push({ gate: g, mesh: holder });
    }

    // 3. Multi-Part Heirloom Flippers
    for (const f of m.flippers) {
      const t = clamp(f.tier, 1, 10);
      const pivot = new THREE.Group();
      pivot.position.set(to3X(f.px), 2, f.py);
      pivot.rotation.y = -f.angle;

      const bat = new THREE.Mesh(buildFlipperGeometry(f.len, f.rBase, f.rTip, 20), this.mats.ivoryRubber);
      bat.castShadow = true;
      bat.receiveShadow = true;
      pivot.add(bat);

      const cap = new THREE.Mesh(buildFlipperGeometry(f.len - 2, f.rBase * 0.65, f.rTip * 0.65, 3.2), this.mats.brass);
      cap.position.y = 19.5;
      pivot.add(cap);

      const inlay = new THREE.Mesh(
        new THREE.BoxGeometry(f.len * 0.72, 1.6, 3.6),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.45 })
      );
      inlay.position.set(f.len * 0.45, 23.2, 0);
      pivot.add(inlay);

      const pin = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 27, 10), this.mats.chrome);
      pin.position.y = 13.5;
      pivot.add(pin);

      this.tierGroups[t].add(pivot);
      this.dyn.flippers.push({ f, pivot });
    }

    // 4. 7-Part Pop Bumpers + Brass-and-Crimson Coiled Spring Bumpers (`b.isSpring`)
    const springHelixGeom = buildSpringHelixGeometry(13.5, 24, 3.5);
    const jewelColors = [0x10b981, 0xe11d48, 0x38bdf8];
    const bmpIndexByTier = {};
    for (const b of m.bumpers) {
      const t = clamp(b.tier, 1, 10);
      bmpIndexByTier[t] = (bmpIndexByTier[t] || 0) + 1;
      const idxInTier = bmpIndexByTier[t] - 1;
      const grp = new THREE.Group();
      grp.position.set(to3X(b.x), 0, b.y);

      if (b.isSpring || b.isSonicSpring) {
        // Homage #4: Classic Chunky Scarlet-Red & Bright-Yellow Star-Pad Spring Bumper!
        const baseHalo = new THREE.Mesh(
          new THREE.RingGeometry(b.r * 0.95, b.r * 1.4, 24),
          new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.65, side: THREE.DoubleSide })
        );
        baseHalo.rotation.x = -Math.PI * 0.5;
        baseHalo.position.y = 1.0;
        grp.add(baseHalo);

        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.96, b.r * 1.08, 12, 18), this.mats.sonicRed);
        plinth.position.y = 6;
        grp.add(plinth);

        const redTrim = new THREE.Mesh(new THREE.TorusGeometry(b.r * 0.98, 2.4, 8, 20), this.mats.sonicRed);
        redTrim.rotation.x = Math.PI * 0.5;
        redTrim.position.y = 11.5;
        grp.add(redTrim);

        const coilMesh = new THREE.Mesh(springHelixGeom, this.mats.chrome);
        coilMesh.position.y = 9;
        grp.add(coilMesh);

        const capGroup = new THREE.Group();
        capGroup.position.y = 33;

        const padRimMat = new THREE.MeshStandardMaterial({
          color: 0xef4444,
          emissive: 0xdc2626,
          emissiveIntensity: 0.55,
          roughness: 0.2,
          metalness: 0.15,
        });
        const redSide = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 1.04, b.r * 1.04, 8, 20), padRimMat);
        redSide.position.y = 4;
        capGroup.add(redSide);

        const yellowTop = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 1.02, b.r * 1.02, 4.5, 22), this.mats.sonicYellowPad);
        yellowTop.position.y = 9.5;
        yellowTop.rotation.y = Math.PI * 0.5;
        capGroup.add(yellowTop);

        grp.add(capGroup);
        this.tierGroups[t].add(grp);
        this.dyn.springBumpers.push({ b, coilMesh, capGroup, capMat: padRimMat });
        continue;
      }

      const col = new THREE.Color(b.color);
      const ringCol = new THREE.Color(b.ring || '#fde047');

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(b.r * 0.9, b.r * 1.25, 22),
        new THREE.MeshBasicMaterial({ color: ringCol, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
      );
      halo.rotation.x = -Math.PI * 0.5;
      halo.position.y = 1.0;
      grp.add(halo);

      const skirtMat = new THREE.MeshStandardMaterial({
        color: ringCol,
        emissive: ringCol,
        emissiveIntensity: 0.5,
        metalness: 0.42,
        roughness: 0.24,
      });
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.94, b.r * 0.88, 12, 20), skirtMat);
      skirt.position.y = 7;
      grp.add(skirt);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.42, b.r * 0.56, 22, 14), this.mats.brass);
      stem.position.y = 22;
      grp.add(stem);

      const capMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.6,
        metalness: 0.22,
        roughness: 0.14,
      });
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(b.r * 0.86, b.r * 1.04, 10, 16), capMat);
      cap.position.y = 36;
      cap.castShadow = true;
      grp.add(cap);

      const crown = new THREE.Mesh(new THREE.TorusGeometry(b.r * 0.82, 1.8, 6, 20), this.mats.brass);
      crown.rotation.x = Math.PI * 0.5;
      crown.position.y = 41.2;
      grp.add(crown);

      const jewelColor = t === 2 ? jewelColors[idxInTier % 3] : 0xd9a84e;
      const dome = new THREE.Mesh(
        t === 2 ? new THREE.OctahedronGeometry(b.r * 0.48, 0) : new THREE.SphereGeometry(b.r * 0.58, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
        t === 2
          ? new THREE.MeshStandardMaterial({ color: jewelColor, emissive: jewelColor, emissiveIntensity: 0.9, roughness: 0.12 })
          : this.mats.brass
      );
      dome.position.y = t === 2 ? 43 : 40;
      grp.add(dome);

      this.tierGroups[t].add(grp);
      this.dyn.bumpers.push({ b, grp, capMat, skirtMat });
    }

    // 5. Slingshots with Elevated Acrylic Plastics on Chrome Standoffs + Glowing Jewels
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
        emissiveIntensity: 0.34,
        roughness: 0.28,
        metalness: 0.22,
      });
      const mesh = new THREE.Mesh(bodyGeom, sMat);
      mesh.receiveShadow = true;
      this.tierGroups[t].add(mesh);

      const topGeom = new THREE.ExtrudeGeometry(shape, { depth: 3.5, bevelEnabled: false });
      topGeom.rotateX(Math.PI * 0.5);
      topGeom.translate(0, 26.2, 0);
      const topPlate = new THREE.Mesh(topGeom, this.mats.walnut);
      topPlate.receiveShadow = true;
      this.tierGroups[t].add(topPlate);

      const plasticGeom = new THREE.ExtrudeGeometry(shape, { depth: 2, bevelEnabled: false });
      plasticGeom.rotateX(Math.PI * 0.5);
      plasticGeom.translate(0, 30.5, 0);
      const plastic = new THREE.Mesh(
        plasticGeom,
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.35,
          transparent: true,
          opacity: 0.62,
          roughness: 0.12,
          metalness: 0.14,
          depthWrite: false,
        })
      );
      this.tierGroups[t].add(plastic);

      const cxS = (s.ax + s.bx + s.cx) / 3;
      const cyS = (s.ay + s.by + s.cy) / 3;
      const jewel = new THREE.Mesh(
        new THREE.OctahedronGeometry(7, 0),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.0, roughness: 0.18 })
      );
      jewel.scale.set(1, 0.45, 1);
      jewel.position.set(to3X(cxS), 31.5, cyS);
      this.tierGroups[t].add(jewel);

      for (const [px, py] of [[s.ax, s.ay], [s.bx, s.by], [s.cx, s.cy]]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 32, 10), this.mats.chrome);
        post.position.set(to3X(px), 16, py);
        this.tierGroups[t].add(post);
        this._addBolt(t, px, 32.5, py);
      }
      this.dyn.slingshots.push({ s, sMat, mesh });
    }

    // 6. Posts
    for (const p of m.posts) {
      const t = clamp(p.tier, 1, 10);
      const col = new THREE.Color(p.color);
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(p.r, p.r * 1.05, 25, 14),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.4, roughness: 0.32 })
      );
      sleeve.position.set(to3X(p.x), 12.5, p.y);
      this.tierGroups[t].add(sleeve);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.65, p.r * 0.8, 5, 14), this.mats.brass);
      cap.position.set(to3X(p.x), 26.5, p.y);
      this.tierGroups[t].add(cap);
    }

    // 7. Faceted Crystal Cathedral Barriers + Brass Jewelled Finials
    for (const bar of m.barriers) {
      const t = clamp(bar.tier, 1, 10);
      const col = new THREE.Color(bar.color);
      const grp = new THREE.Group();
      const span = bar.x2 - bar.x1;

      for (let i = 0; i < 3; i++) {
        const px = bar.x1 + span * ((i + 0.5) / 3);
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(16, 20, 9, 6), this.mats.darkBronze);
        plinth.position.set(to3X(px), 4.5, bar.y);
        plinth.receiveShadow = true;
        this.tierGroups[t].add(plinth);
      }

      const shardMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.15,
        roughness: 0.1,
        metalness: 0.22,
        envMapIntensity: 1.5,
        flatShading: true,
        transparent: true,
        opacity: 0.92,
      });

      for (let i = 0; i < 3; i++) {
        const px = bar.x1 + span * ((i + 0.5) / 3);
        const crystal = new THREE.Mesh(new THREE.CylinderGeometry(7, 17, 54, 6), shardMat);
        crystal.position.set(to3X(px), 31, bar.y);
        crystal.rotation.y = i * 0.6;
        grp.add(crystal);

        const spire = new THREE.Mesh(new THREE.ConeGeometry(7, 16, 6), shardMat);
        spire.position.set(to3X(px), 65, bar.y);
        spire.rotation.y = i * 0.6;
        grp.add(spire);

        const finial = new THREE.Mesh(new THREE.SphereGeometry(4.4, 8, 8), this.mats.brass);
        finial.position.set(to3X(px), 74, bar.y);
        grp.add(finial);
      }

      const lintel = new THREE.Mesh(new THREE.BoxGeometry(span, 6.5, 8.5), shardMat);
      lintel.position.set(to3X((bar.x1 + bar.x2) * 0.5), 44, bar.y);
      grp.add(lintel);

      this.tierGroups[t].add(grp);
      this.dyn.barriers.push({ bar, grp, shardMat, flashT: 0 });
    }

    // 8. Layer +1/+2 Elevated Acrylic Ramps, Emerald Warp Tubes with Brass Collars & Chaser LEDs
    const chaserSphereGeom = new THREE.SphereGeometry(3.4, 8, 8);
    for (const r of m.ramps) {
      const t = clamp(r.tier, 1, 10);
      const col = new THREE.Color(r.color);
      const pts2 = buildSplineSamples(r.spline.points, r.isHelix ? 10 : 18);
      const pts3 = pts2.map((p, i) => {
        const u = i / Math.max(1, pts2.length - 1);
        return new THREE.Vector3(to3X(p.x), evalRampElevY(r, u), p.y);
      });

      const curve = new THREE.CatmullRomCurve3(pts3);
      const rights = sampleTangentsAndNormals(pts3);

      let bodyMat;
      if (r.isGlassTube) {
        bodyMat = r.isWarpTube
          ? this.mats.emeraldTubeGlass.clone()
          : new THREE.MeshStandardMaterial({
              color: col,
              emissive: col,
              emissiveIntensity: 0.36,
              transparent: true,
              opacity: 0.44,
              roughness: 0.08,
              metalness: 0.15,
              envMapIntensity: 1.4,
              depthWrite: false,
              side: THREE.DoubleSide,
            });
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(curve, Math.max(28, pts3.length * 2), r.halfWidth * 0.94, 12, false),
          bodyMat
        );
        this.tierGroups[t].add(tube);

        const stepCollar = r.isHelix ? 4 : 5;
        const collarMat = this.mats.brass;
        const unitZ = new THREE.Vector3(0, 0, 1);
        const unitY = new THREE.Vector3(0, 1, 0);
        const batchObj = this._batchObj;
        for (let i = 2; i < pts3.length - 1; i += stepCollar) {
          const p = pts3[i];
          const prev = pts3[i - 1];
          const next = pts3[i + 1];
          const tan = new THREE.Vector3().subVectors(next, prev).normalize();
          const cg = new THREE.TorusGeometry(r.halfWidth * 0.98, 2.3, 6, 14);
          batchObj.position.copy(p);
          batchObj.rotation.set(0, 0, 0);
          batchObj.quaternion.setFromUnitVectors(unitZ, tan);
          batchObj.scale.set(1, 1, 1);
          batchObj.updateMatrix();
          this._queueStatic(t, collarMat, cg, batchObj.matrix);
        }

        // Prominent antique brass mouth collar & exit collar on Emerald Warp Tubes (Tier 2 & Tier 1)
        if (r.isWarpTube) {
          for (const endIdx of [0, pts3.length - 1]) {
            const ep = pts3[endIdx];
            const other = pts3[endIdx === 0 ? 1 : pts3.length - 2];
            const tan = new THREE.Vector3().subVectors(other, ep).normalize();
            const mGeom = new THREE.TorusGeometry(r.halfWidth * 1.15, 4.2, 8, 18);
            batchObj.position.copy(ep);
            batchObj.rotation.set(0, 0, 0);
            batchObj.quaternion.setFromUnitVectors(unitZ, tan);
            batchObj.scale.set(1, 1, 1);
            batchObj.updateMatrix();
            this._queueStatic(t, this.mats.brightBrass, mGeom, batchObj.matrix);

            const cuffGeom = new THREE.CylinderGeometry(r.halfWidth * 1.12, r.halfWidth * 1.12, 10, 16, 1, true);
            batchObj.quaternion.setFromUnitVectors(unitY, tan);
            batchObj.updateMatrix();
            this._queueStatic(t, this.mats.brass, cuffGeom, batchObj.matrix);
          }
        }
      } else {
        bodyMat = r.isGreenHillRamp
          ? this.mats.ghEarthTrack.clone()
          : new THREE.MeshLambertMaterial({
              color: r.isNaveAisle ? 0xfbbf24 : col,
              emissive: r.isNaveAisle ? 0xb45309 : col,
              emissiveIntensity: r.isNaveAisle ? 0.46 : 0.28,
              transparent: true,
              opacity: r.isNaveAisle ? 0.62 : 0.48,
              side: THREE.DoubleSide,
            });
        const bedGeom = buildOpenRampBedGeometry(pts3, rights, r.halfWidth);
        this.tierGroups[t].add(new THREE.Mesh(bedGeom, bodyMat));

        const batchObj = this._batchObj;
        const tubeSegs = Math.max(16, pts3.length);
        // Direction 3: Braided/twisted dual-strand brass side rails (merged per tier material!)
        for (const sideSign of [-1, 1]) {
          for (const strand of [-1, 1]) {
            const braidPts = pts3.map((p, idx) => {
              const ang = idx * 0.9 + (strand > 0 ? 0 : Math.PI);
              return new THREE.Vector3(
                p.x + rights[idx].x * (r.halfWidth * sideSign + Math.cos(ang) * 2.1),
                p.y + 20 + Math.sin(ang) * 2.1,
                p.z + rights[idx].z * (r.halfWidth * sideSign + Math.cos(ang) * 2.1)
              );
            });
            const braidGeom = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(braidPts), tubeSegs, 1.5, 5, false);
            this._queueStatic(t, strand > 0 ? this.mats.brightBrass : this.mats.brass, braidGeom);
          }
        }

        // Ceremonial golden steps + luminous stained-glass Gothic hoops spanning over ramp/Nave Aisle
        const hoopStride = r.isNaveAisle ? 3 : 5;
        const hoopProto = new THREE.TorusGeometry(r.halfWidth + 4, 2.3, 6, 14, Math.PI * 1.1);
        const riserProto = r.isNaveAisle ? new THREE.BoxGeometry(r.halfWidth * 1.85, 2.2, 6) : null;
        for (let i = 2; i < pts3.length - 1; i += hoopStride) {
          const p = pts3[i];
          const prev = pts3[Math.max(0, i - 1)];
          const next = pts3[Math.min(pts3.length - 1, i + 1)];
          const tan = new THREE.Vector3().subVectors(next, prev).normalize();
          batchObj.position.set(p.x, p.y + 18, p.z);
          batchObj.rotation.set(0, -Math.atan2(tan.z, tan.x) + Math.PI * 0.5, 0);
          batchObj.scale.set(1, 1, 1);
          batchObj.updateMatrix();
          this._queueStatic(t, r.isNaveAisle ? this.mats.brightBrass : this.mats.brass, hoopProto.clone(), batchObj.matrix);

          if (riserProto) {
            batchObj.position.set(p.x, p.y + 1.5, p.z);
            batchObj.rotation.set(0, 0, 0);
            batchObj.updateMatrix();
            this._queueStatic(t, this.mats.goldRing, riserProto.clone(), batchObj.matrix);
          }
        }
        hoopProto.dispose();
        if (riserProto) riserProto.dispose();
      }

      // Direction 3: Carved Gothic Flying-Buttress Supports (merged per tier material!)
      const batchObj2 = this._batchObj;
      const legStride = r.isHelix ? 6 : 5;
      const plinthProto = new THREE.BoxGeometry(10, 4, 10);
      const corbelProto = new THREE.CylinderGeometry(6.2, 3.2, 6, 8);
      for (let i = 3; i < pts3.length - 1; i += legStride) {
        const p = pts3[i];
        if (p.y < 18) continue;
        const legH = r.isGlassTube ? p.y - r.halfWidth * 0.85 : p.y;
        batchObj2.rotation.set(0, 0, 0);
        batchObj2.scale.set(1, 1, 1);

        batchObj2.position.set(p.x, 2, p.z);
        batchObj2.updateMatrix();
        this._queueStatic(t, this.mats.darkBronze, plinthProto.clone(), batchObj2.matrix);

        batchObj2.position.set(p.x, legH * 0.5, p.z);
        batchObj2.updateMatrix();
        this._queueStatic(t, this.mats.marble, new THREE.CylinderGeometry(3.0, 3.8, legH, 7), batchObj2.matrix);

        batchObj2.position.set(p.x, Math.max(4, legH - 3), p.z);
        batchObj2.updateMatrix();
        this._queueStatic(t, this.mats.brass, corbelProto.clone(), batchObj2.matrix);
      }
      plinthProto.dispose();
      corbelProto.dispose();

      const entCol = new THREE.Color(r.glow || r.color);
      const entMat = new THREE.MeshStandardMaterial({
        color: entCol,
        emissive: entCol,
        emissiveIntensity: 1.35,
        roughness: 0.18,
      });
      const entAngle = Math.atan2(r.dirY, r.dirX);
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(r.halfWidth + 2.5, r.isWarpTube ? 4.8 : 3.4, 8, 16, Math.PI),
        r.isWarpTube ? this.mats.emeraldCollar : entMat
      );
      arch.position.set(to3X(r.entry.x), r.isWarpTube ? 11 : 8, r.entry.y);
      arch.rotation.y = -entAngle + Math.PI * 0.5;
      this.tierGroups[t].add(arch);

      const chaserCol = new THREE.Color(r.glow || r.color);
      const chMat = new THREE.MeshBasicMaterial({ color: chaserCol });
      for (let cIdx = 0; cIdx < 3; cIdx++) {
        const chMesh = new THREE.Mesh(chaserSphereGeom, chMat);
        this.tierGroups[t].add(chMesh);
        this.dyn.railChasers.push({ mesh: chMesh, curve, offset: cIdx / 3, speed: 0.42, yOff: r.isGlassTube ? 0 : 12 });
      }

      this.dyn.ramps.push({ r, entMat, bodyMat });
    }

    // 9. Upward Dual-Rail Wireforms & Tier 6 Full 360-Deg Vertical Loop-the-Loop
    for (const wf of m.wireforms) {
      const t = clamp(wf.tier, 1, 10);
      const wfCol = new THREE.Color(wf.color || '#fbbf24');
      const wireMat = wf.isAscentBridge
        ? new THREE.MeshStandardMaterial({
            color: wf.tier >= 7 || wf.isVerticalLoop ? 0xfbbf24 : 0xf4f4f6,
            emissive: wfCol,
            emissiveIntensity: wf.isVerticalLoop ? 0.35 : 0.22,
            metalness: 0.92,
            roughness: 0.14,
            envMapIntensity: 1.55,
          })
        : (wf.tier >= 7 ? this.mats.brass : this.mats.chrome);

      if (wf.isVerticalLoop) {
        // Homage #3: Classic 360-Deg Green Hill Checkerboard & Grass Loop-the-Loop!
        const steps = 68;
        const leftRailPts = [];
        const rightRailPts = [];
        const centerPts = [];
        for (let i = 0; i <= steps; i++) {
          const pose = evalVerticalLoopPose(wf, i / steps);
          const cx = to3X(pose.x);
          centerPts.push(new THREE.Vector3(cx, pose.y3d, pose.y));
          leftRailPts.push(new THREE.Vector3(cx - 12, pose.y3d, pose.y));
          rightRailPts.push(new THREE.Vector3(cx + 12, pose.y3d, pose.y));
        }
        const curve = new THREE.CatmullRomCurve3(centerPts);
        const loopCoreMat = wf.isGreenHillLoop ? this.mats.ghGrass : wireMat;
        for (const rPts of [leftRailPts, rightRailPts]) {
          const rail = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rPts), 72, 3.2, 8, false),
            loopCoreMat
          );
          this.tierGroups[t].add(rail);
        }

        // Bold checkerboard earth outer loop backing plates around the 360-deg ring (batched!)
        const batchObjL = this._batchObj;
        const slatProto = new THREE.BoxGeometry(26, 2.8, 12);
        for (let i = 6; i < centerPts.length - 6; i += 2) {
          const cp = centerPts[i];
          const nx = centerPts[i + 1];
          batchObjL.position.copy(cp);
          batchObjL.rotation.set(0, 0, 0);
          batchObjL.scale.set(1, 1, 1);
          batchObjL.lookAt(nx.x, nx.y, nx.z);
          batchObjL.updateMatrix();
          this._queueStatic(t, (i & 2) === 0 ? this.mats.ghEarthTrack : this.mats.ghGrass, slatProto.clone(), batchObjL.matrix);
        }
        slatProto.dispose();

        const colRingProto = new THREE.TorusGeometry(16, 2.6, 7, 16);
        for (const apexFrac of [0.30, 0.44, 0.58]) {
          const pose = evalVerticalLoopPose(wf, apexFrac);
          batchObjL.position.set(to3X(pose.x), pose.y3d, pose.y);
          batchObjL.rotation.set(0, Math.PI * 0.5, 0);
          batchObjL.scale.set(1, 1, 1);
          batchObjL.updateMatrix();
          this._queueStatic(t, this.mats.goldRing, colRingProto.clone(), batchObjL.matrix);
        }
        colRingProto.dispose();

        for (const endFrac of [wf.loopStartFrac, wf.loopEndFrac]) {
          const pose = evalVerticalLoopPose(wf, endFrac);
          const colH = pose.y3d - 2;
          batchObjL.position.set(to3X(pose.x), colH * 0.5, pose.y);
          batchObjL.rotation.set(0, 0, 0);
          batchObjL.scale.set(1, 1, 1);
          batchObjL.updateMatrix();
          this._queueStatic(t, this.mats.ghGrass, new THREE.CylinderGeometry(3.4, 4.8, colH, 8), batchObjL.matrix);
        }

        this.dyn.wireforms.push({ wf, wfMat: loopCoreMat });
        const chMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
        for (let cIdx = 0; cIdx < 3; cIdx++) {
          const chMesh = new THREE.Mesh(chaserSphereGeom, chMat);
          this.tierGroups[t].add(chMesh);
          this.dyn.railChasers.push({ mesh: chMesh, curve, offset: cIdx / 3, speed: 0.55, yOff: 0 });
        }
        continue;
      }

      const pts2 = buildSplineSamples(wf.spline.points, 18);
      const pts3 = pts2.map((p, i) => {
        const u = i / Math.max(1, pts2.length - 1);
        return new THREE.Vector3(to3X(p.x), evalWireformElevY(wf, u), p.y);
      });
      const curve = new THREE.CatmullRomCurve3(pts3);
      const rights = sampleTangentsAndNormals(pts3);

      // Direction 3: Ornate twisted braided dual-strand rails (batched static brass + light tube segs!)
      const batchObjW = this._batchObj;
      const wSegs = Math.max(16, pts3.length);
      for (const sgn of [-1, 1]) {
        for (const strand of [-1, 1]) {
          const rPts = pts3.map((p, i) => {
            const ang = i * 1.05 + (strand > 0 ? 0 : Math.PI);
            return new THREE.Vector3(
              p.x + rights[i].x * (11 * sgn + Math.cos(ang) * 1.9),
              p.y + 3 + Math.sin(ang) * 1.9,
              p.z + rights[i].z * (11 * sgn + Math.cos(ang) * 1.9)
            );
          });
          const railGeom = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rPts), wSegs, 1.75, 5, false);
          if (strand > 0) {
            this.tierGroups[t].add(new THREE.Mesh(railGeom, wireMat));
          } else {
            this._queueStatic(t, this.mats.brass, railGeom);
          }
        }
      }

      // Carved Gothic arched cross-ribs & flying buttresses under wireforms (batched!)
      const ribProto = new THREE.TorusGeometry(11.5, 1.8, 6, 12, Math.PI);
      const wPlinthProto = new THREE.BoxGeometry(8, 3, 8);
      for (let i = 1; i < pts3.length - 1; i += 4) {
        const p = pts3[i];
        const r = rights[i];
        batchObjW.position.set(p.x, p.y - 2, p.z);
        batchObjW.rotation.set(Math.PI, -Math.atan2(r.z, r.x), 0);
        batchObjW.scale.set(1, 1, 1);
        batchObjW.updateMatrix();
        this._queueStatic(t, this.mats.brass, ribProto.clone(), batchObjW.matrix);

        if (i % 8 === 1 && p.y > 18) {
          batchObjW.rotation.set(0, 0, 0);
          batchObjW.position.set(p.x, 1.5, p.z);
          batchObjW.updateMatrix();
          this._queueStatic(t, this.mats.darkBronze, wPlinthProto.clone(), batchObjW.matrix);

          batchObjW.position.set(p.x, (p.y - 3) * 0.5, p.z);
          batchObjW.updateMatrix();
          this._queueStatic(t, this.mats.marble, new THREE.CylinderGeometry(2.2, 3.0, p.y - 3, 7), batchObjW.matrix);
        }
      }
      ribProto.dispose();
      wPlinthProto.dispose();

      if (wf.isAscentBridge) {
        this.dyn.wireforms.push({ wf, wfMat: wireMat });
        const chMat = new THREE.MeshBasicMaterial({ color: wfCol });
        for (let cIdx = 0; cIdx < 2; cIdx++) {
          const chMesh = new THREE.Mesh(chaserSphereGeom, chMat);
          this.tierGroups[t].add(chMesh);
          this.dyn.railChasers.push({ mesh: chMesh, curve, offset: cIdx / 2, speed: 0.65, yOff: 3 });
        }
      }
    }

    // 10. Subterranean Tunnels
    for (const tun of m.tunnels) {
      const t = clamp(tun.tier, 1, 10);
      const col = new THREE.Color(tun.color);
      const hoodMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.85,
        roughness: 0.22,
      });

      const pit = new THREE.Mesh(
        new THREE.CircleGeometry(tun.entry.r + 3, 20),
        new THREE.MeshBasicMaterial({ color: 0x050201 })
      );
      pit.rotation.x = -Math.PI * 0.5;
      pit.position.set(to3X(tun.entry.x), 0.7, tun.entry.y);
      this.tierGroups[t].add(pit);

      const hoodShellMat = this.mats.darkBronze.clone();
      hoodShellMat.side = THREE.DoubleSide;
      const hood = new THREE.Mesh(
        new THREE.SphereGeometry(tun.entry.r + 6, 14, 10, Math.PI, Math.PI, 0, Math.PI * 0.54),
        hoodShellMat
      );
      hood.position.set(to3X(tun.entry.x), 1, tun.entry.y);
      this.tierGroups[t].add(hood);

      const frontArch = new THREE.Mesh(
        new THREE.TorusGeometry(tun.entry.r + 5.5, 2.8, 8, 16, Math.PI),
        this.mats.brass
      );
      frontArch.position.set(to3X(tun.entry.x), 1, tun.entry.y);
      this.tierGroups[t].add(frontArch);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(tun.entry.r + 3.5, 2.4, 8, 20), hoodMat);
      rim.rotation.x = Math.PI * 0.5;
      rim.position.set(to3X(tun.entry.x), 1.8, tun.entry.y);
      this.tierGroups[t].add(rim);

      const pts2 = buildSplineSamples(tun.spline.points, 22);
      const pts3Deep = pts2.map((p) => new THREE.Vector3(to3X(p.x), -18, p.y));
      const deepTracer = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts3Deep), 20, 6.5, 8, false),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9, roughness: 0.2 })
      );
      this.tierGroups[t].add(deepTracer);

      const pts3Top = pts2.map((p) => new THREE.Vector3(to3X(p.x), 1.3, p.y));
      const tracerMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.35,
        roughness: 0.2,
      });
      this.tierGroups[t].add(new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts3Top), 20, 3.6, 8, false),
        tracerMat
      ));

      const exitTier = clamp(yToTier(tun.exit.y), 1, 10);
      const exitBezel = new THREE.Mesh(new THREE.CylinderGeometry(tun.exit.r + 4, tun.exit.r + 6, 6, 18), this.mats.brass);
      exitBezel.position.set(to3X(tun.exit.x), 3, tun.exit.y);
      this.tierGroups[exitTier].add(exitBezel);

      const exitGlow = new THREE.Mesh(new THREE.CircleGeometry(tun.exit.r, 18), hoodMat);
      exitGlow.rotation.x = -Math.PI * 0.5;
      exitGlow.position.set(to3X(tun.exit.x), 6.2, tun.exit.y);
      this.tierGroups[exitTier].add(exitGlow);

      this.dyn.tunnels.push({ tun, rimMat: hoodMat, tracerMat });
    }

    // 11. Sunken VUK Saucers + Emerald Warp Cups (Tiers 1 & 2) + Tier 1 Secret Warp Medallion
    for (const s of m.saucers) {
      const t = clamp(s.tier, 1, 10);
      const col = new THREE.Color(s.color);
      if (s.isSecretWarp) {
        const med = new THREE.Mesh(new THREE.TorusGeometry(s.r * 0.85, 2.2, 8, 22), this.mats.emeraldCollar);
        med.rotation.x = Math.PI * 0.5;
        med.position.set(to3X(s.x), 1.1, s.y);
        this.tierGroups[t].add(med);

        const coreGlowMat = new THREE.MeshBasicMaterial({
          color: 0x34d399,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
        });
        const disc = new THREE.Mesh(new THREE.CircleGeometry(s.r * 0.78, 20), coreGlowMat);
        disc.rotation.x = -Math.PI * 0.5;
        disc.position.set(to3X(s.x), 0.9, s.y);
        this.tierGroups[t].add(disc);
        this.dyn.saucers.push({ s, glowMat: coreGlowMat, halo: disc });
        continue;
      }

      const isEmeraldPipe = t === 1 || t === 2;
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(s.r + (isEmeraldPipe ? 7 : 4), s.r + (isEmeraldPipe ? 5 : 7), isEmeraldPipe ? 14 : 6, 20),
        isEmeraldPipe ? this.mats.emeraldCollar : this.mats.brass
      );
      cup.position.set(to3X(s.x), isEmeraldPipe ? 7 : 2.5, s.y);
      this.tierGroups[t].add(cup);

      if (t === 2) {
        const brassRim = new THREE.Mesh(new THREE.TorusGeometry(s.r + 6.5, 2.6, 8, 20), this.mats.brightBrass);
        brassRim.rotation.x = Math.PI * 0.5;
        brassRim.position.set(to3X(s.x), 14.2, s.y);
        this.tierGroups[t].add(brassRim);
      }

      const hole = new THREE.Mesh(
        new THREE.CircleGeometry(s.r * 0.86, 18),
        new THREE.MeshBasicMaterial({ color: 0x050201 })
      );
      hole.rotation.x = -Math.PI * 0.5;
      hole.position.set(to3X(s.x), isEmeraldPipe ? 14.3 : 5.8, s.y);
      this.tierGroups[t].add(hole);

      const glowMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.0,
        roughness: 0.2,
      });
      const halo = new THREE.Mesh(new THREE.TorusGeometry(s.r * 0.94, 2.2, 8, 20), glowMat);
      halo.rotation.x = Math.PI * 0.5;
      halo.position.set(to3X(s.x), isEmeraldPipe ? 14.6 : 6.2, s.y);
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
        const blade = new THREE.Mesh(new THREE.BoxGeometry(len * 0.88, 28, 7.5), bladeMat);
        blade.position.set(to3X(dtObj.cx), 14, dtObj.cy);
        blade.rotation.y = -angle;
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

      const plate = sp.isRoseSpinner
        ? new THREE.Mesh(
            new THREE.CircleGeometry(len * 0.42, 18),
            new THREE.MeshBasicMaterial({ map: createStainedGlassRoseTexture(), side: THREE.DoubleSide })
          )
        : new THREE.Mesh(
            new THREE.BoxGeometry(len * 0.72, 24, 3),
            new THREE.MeshStandardMaterial({
              color: col,
              emissive: col,
              emissiveIntensity: 0.75,
              metalness: 0.75,
              roughness: 0.2,
            })
          );
      plate.position.set(0, 32, 0);
      grp.add(plate);

      this.tierGroups[t].add(grp);
      this.dyn.spinners.push({ sp, plate });
    }

    // 14. Captive Balls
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
      this.tierGroups[t].add(stopBlock);

      const ballMesh = new THREE.Mesh(new THREE.SphereGeometry(cb.r, 16, 16), this.mats.ballChrome);
      this.tierGroups[t].add(ballMesh);
      this.dyn.captiveBalls.push({ cb, ballMesh, stopMat });
    }

    // 15. Centerpiece 3D Cathedral Bash Toys (Floating Stained-Glass Cube, Bell, Vault, Escutcheon Shield, Solstice Crown)
    const crownStarGeom = buildStarGeometry(6, 20, 9, 8);
    const keyStarGeom = buildStarGeometry(5, 13, 6, 4);
    for (const bt of m.bashToys) {
      const t = clamp(bt.tier, 1, 10);
      const col = new THREE.Color(bt.color);
      const grp = new THREE.Group();
      grp.position.set(to3X(bt.x), 0, bt.y);

      const coreMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.95,
        metalness: 0.45,
        roughness: 0.16,
      });

      const base = new THREE.Mesh(new THREE.CylinderGeometry(bt.r * 0.88, bt.r * 1.06, 10, 18), this.mats.darkBronze);
      base.position.y = 5;
      grp.add(base);

      const mover = new THREE.Group();
      mover.position.y = 11;
      grp.add(mover);

      if (bt.kind === 'glassCube' || bt.kind === 'questionCube') {
        // Homage #5: Unmistakable Warm-Gold Mario Floating "?" Cube!
        const isQ = bt.kind === 'questionCube';
        const plinthHalo = new THREE.Mesh(
          new THREE.TorusGeometry(bt.r * 0.88, 2.4, 8, 22),
          new THREE.MeshBasicMaterial({ color: 0xfde047 })
        );
        plinthHalo.rotation.x = Math.PI * 0.5;
        plinthHalo.position.y = 10.2;
        grp.add(plinthHalo);

        mover.position.y = 44;
        const cubeSize = isQ ? 40 : 36;
        const cubeGeom = new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize);
        const cubeTex = isQ ? this.questionCubeTex : this.glassCubeTex;
        const cubeMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: cubeTex,
          emissive: isQ ? 0xd97706 : 0xf59e0b,
          emissiveMap: cubeTex,
          emissiveIntensity: isQ ? 0.65 : 0.92,
          transparent: !isQ,
          opacity: isQ ? 1.0 : 0.88,
          roughness: 0.16,
          metalness: 0.25,
          envMapIntensity: 1.5,
        });
        const cubeMesh = new THREE.Mesh(cubeGeom, cubeMat);
        cubeMesh.castShadow = true;
        mover.add(cubeMesh);

        if (!isQ) {
          const emeraldCore = new THREE.Mesh(
            new THREE.OctahedronGeometry(11.5, 0),
            new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 1.55 })
          );
          mover.add(emeraldCore);
          this.tierGroups[t].add(grp);
          this.dyn.bashToys.push({ bt, grp, mover, coreMat: cubeMat, emeraldCore });
        } else {
          this.tierGroups[t].add(grp);
          this.dyn.bashToys.push({ bt, grp, mover, coreMat: cubeMat });
        }
        continue;
      } else if (bt.kind === 'bell') {
        const yoke = new THREE.Mesh(new THREE.TorusGeometry(bt.r * 0.92, 3.2, 8, 18, Math.PI), this.mats.brass);
        yoke.position.y = 32;
        grp.add(yoke);
        const bell = new THREE.Mesh(new THREE.ConeGeometry(bt.r * 0.68, 36, 18), coreMat);
        bell.position.y = 22;
        bell.castShadow = true;
        mover.add(bell);
      } else if (bt.kind === 'vault') {
        const chest = new THREE.Mesh(new THREE.BoxGeometry(bt.r * 1.45, 28, bt.r * 1.15), this.mats.brass);
        chest.position.y = 14;
        chest.castShadow = true;
        mover.add(chest);
        const starKey = new THREE.Mesh(keyStarGeom, coreMat);
        starKey.position.y = 42;
        mover.add(starKey);
      } else if (bt.kind === 'shield') {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(bt.r * 0.82, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), this.mats.obsidian);
        dome.position.y = 8;
        dome.castShadow = true;
        mover.add(dome);
        const rimRing = new THREE.Mesh(new THREE.TorusGeometry(bt.r * 0.82, 2.5, 8, 20), this.mats.brass);
        rimRing.rotation.x = Math.PI * 0.5;
        rimRing.position.y = 9;
        mover.add(rimRing);
        for (const [sx, sy, sz] of [[0, 30, 0], [-13, 21, 7], [13, 21, 7], [0, 21, -13]]) {
          const gem = new THREE.Mesh(new THREE.OctahedronGeometry(4.5, 0), coreMat);
          gem.position.set(sx, sy, sz);
          mover.add(gem);
        }
      } else if (bt.kind === 'crown') {
        for (let k = 0; k < 3; k++) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(bt.r * (0.64 + k * 0.2), 2.5, 8, 20), this.mats.brass);
          ring.position.y = 36;
          ring.rotation.x = k * 0.9;
          ring.rotation.z = k * 0.6;
          mover.add(ring);
        }
        const grandStar = new THREE.Mesh(crownStarGeom, coreMat);
        grandStar.position.y = 36;
        grandStar.castShadow = true;
        mover.add(grandStar);
      }

      this.tierGroups[t].add(grp);
      this.dyn.bashToys.push({ bt, grp, mover, coreMat });
    }

    // 16. Targets & Drawbridge Release Lever
    for (const tg of m.targets) {
      const t = clamp(tg.tier, 1, 10);
      const col = new THREE.Color(tg.color);
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.78,
        roughness: 0.18,
      });
      if (tg.isAxe) {
        const leverGrp = new THREE.Group();
        leverGrp.position.set(to3X(tg.x), 26, tg.y);
        const blade = new THREE.Mesh(new THREE.BoxGeometry(tg.r * 2.2, 8, 16), mat);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 30, 8), this.mats.brass);
        leverGrp.add(blade, shaft);
        this.tierGroups[t].add(leverGrp);
        this.dyn.targets.push({ tg, mesh: leverGrp, mat, isAxe: true });
      } else {
        const jewel = new THREE.Mesh(new THREE.CylinderGeometry(tg.r * 0.75, tg.r * 0.9, 24, 8), mat);
        jewel.position.set(to3X(tg.x), 12, tg.y);
        this.tierGroups[t].add(jewel);
        this.dyn.targets.push({ tg, mesh: jewel, mat, isAxe: false });
      }
    }

    // 17. Clockwork Gears
    for (const g of m.gears) {
      const t = clamp(g.tier, 1, 10);
      const gearMesh = new THREE.Mesh(buildGearGeometry(g.r, g.teeth || 12, 9), this.mats.brass);
      gearMesh.position.set(to3X(g.x), 2.5, g.y);
      gearMesh.receiveShadow = true;

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(g.r * 0.22, g.r * 0.22, 16, 12),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(g.color),
          emissive: new THREE.Color(g.color),
          emissiveIntensity: 0.85,
          roughness: 0.2,
        })
      );
      hub.position.y = 8;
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
      const ring = new THREE.Mesh(new THREE.TorusGeometry(mw.r * 0.65, 2.2, 8, 24), mwMat);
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
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(ro.r, ro.r, 2, 14), roMat);
      disc.position.set(to3X(ro.x), 1, ro.y);
      this.tierGroups[t].add(disc);
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, ro.r * 1.15, 8), this.mats.chrome);
      wire.rotation.x = Math.PI * 0.5;
      wire.position.set(to3X(ro.x), 2.8, ro.y);
      this.tierGroups[t].add(wire);
      this.dyn.rollovers.push({ ro, roMat });
    }

    // 20. Kickback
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
      const post = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 0.85, sp.r, 24, 14), spMat);
      post.position.set(to3X(sp.x), -24, sp.y);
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
      pivot.add(arm);
      this.tierGroups[t].add(pivot);
      this.dyn.diverters.push({ dv, pivot });
    }

    // 23. Backlit Stained-Glass Playfield Inserts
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
        lensGeom = new THREE.CircleGeometry(11, 16);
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

  _buildWarpPipes() {
    if (!this.m.warpPipes || this.m.warpPipes.length === 0) return;
    const throatMat = new THREE.MeshBasicMaterial({ color: 0x030a04 });
    for (const pipe of this.m.warpPipes) {
      const t = clamp(pipe.tier, 1, 10);
      for (const [endPt, isEntry] of [[pipe.entry, true], [pipe.exit, false]]) {
        const grp = new THREE.Group();
        grp.position.set(to3X(endPt.x), 0, endPt.y);

        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(endPt.r * 1.05, endPt.r * 1.08, 30, 18, 1, false),
          this.mats.marioGreenPipe
        );
        body.position.y = 15;
        body.castShadow = true;

        const lip = new THREE.Mesh(
          new THREE.CylinderGeometry(endPt.r * 1.28, endPt.r * 1.24, 12, 18),
          this.mats.marioGreenPipe
        );
        lip.position.y = 33;
        lip.rotation.y = Math.PI * 0.35;

        const collarRim = new THREE.Mesh(
          new THREE.TorusGeometry(endPt.r * 1.26, 2.2, 8, 22),
          this.mats.marioGreenRim
        );
        collarRim.rotation.x = Math.PI * 0.5;
        collarRim.position.y = 39;

        const throat = new THREE.Mesh(new THREE.CircleGeometry(endPt.r * 0.92, 20), throatMat);
        throat.rotation.x = -Math.PI * 0.5;
        throat.position.y = 39.2;

        const floorRing = new THREE.Mesh(
          new THREE.RingGeometry(endPt.r * 1.15, endPt.r * 1.45, 22),
          new THREE.MeshBasicMaterial({ color: isEntry ? 0x4ade80 : 0xfacc15, side: THREE.DoubleSide })
        );
        floorRing.rotation.x = -Math.PI * 0.5;
        floorRing.position.y = 0.8;

        grp.add(body, lip, collarRim, throat, floorRing);
        this.tierGroups[t].add(grp);
        this.dyn.warpPipes.push({ pipe, grp, isEntry });
      }
    }
  }

  _buildOrganBanks() {
    if (!this.m.organBanks || this.m.organBanks.length === 0) return;
    for (const ob of this.m.organBanks) {
      const t = clamp(ob.tier, 1, 10);
      for (const p of ob.pipes) {
        const pipeH = 26 + p.idx * 9;
        const pMat = this.mats.brightBrass.clone();
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 5.5, pipeH, 12), pMat);
        cyl.position.set(to3X(p.x), pipeH * 0.5 + 2, p.y);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 6.5, 4, 12), this.mats.darkBronze);
        cap.position.set(to3X(p.x), pipeH + 3, p.y);
        this.tierGroups[t].add(cyl, cap);
        this.dyn.organPipes.push({ p, mat: pMat, mesh: cyl, baseY: pipeH * 0.5 + 2 });
      }
    }
  }

  _buildCandleRows() {
    if (!this.m.candleRows || this.m.candleRows.length === 0) return;
    const waxMat = new THREE.MeshLambertMaterial({ color: 0xfffbeb });
    for (const cr of this.m.candleRows) {
      const t = clamp(cr.tier, 1, 10);
      for (const c of cr.candles) {
        const cx = to3X(c.x);
        const cz = c.y;
        const dishGeom = new THREE.CylinderGeometry(9, 10, 3, 12);
        dishGeom.translate(cx, 1.5, cz);
        this._queueStatic(t, this.mats.brass, dishGeom);

        const taperGeom = new THREE.CylinderGeometry(3.8, 4.2, 22, 10);
        taperGeom.translate(cx, 13, cz);
        this._queueStatic(t, waxMat, taperGeom);

        const fMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
        const flame = new THREE.Mesh(new THREE.ConeGeometry(4.5, 13, 8), fMat);
        flame.position.set(cx, 30, cz);
        this.tierGroups[t].add(flame);
        this.dyn.candleRows.push({ c, flame, fMat });
      }
    }
  }

  _buildSummitSeals() {
    if (!this.m.summitSeals || this.m.summitSeals.length === 0) return;
    for (const sl of this.m.summitSeals) {
      const t = clamp(sl.tier, 1, 10);
      const col = new THREE.Color(sl.color);
      const grp = new THREE.Group();
      grp.position.set(to3X(sl.x), 0, sl.y);

      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(sl.r * 0.9, sl.r * 1.1, 8, 12), this.mats.brass);
      plinth.position.y = 4;
      const sealMat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.0,
        roughness: 0.14,
        metalness: 0.35,
      });
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(sl.r * 0.72, 0), sealMat);
      crystal.position.y = 26;
      grp.add(plinth, crystal);
      this.tierGroups[t].add(grp);
      this.dyn.summitSeals.push({ sl, crystal, sealMat });
    }
  }

  // Homage #7: Code-drawn 3D Palm Trees & Bright Yellow Sunflowers lining Tier 3 (Green Hill Cloister)!
  _buildGreenHillDressing() {
    const top3 = tierTopY(3);
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x92400e });
    const centerMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
    const frondGeom = new THREE.BoxGeometry(22, 2.2, 8);
    const petalGeom = new THREE.BoxGeometry(9, 2.5, 4.5);
    const bObj = this._batchObj;

    const palms = [
      { x: 52, z: top3 + 125, h: 68 },
      { x: 522, z: top3 + 135, h: 68 },
      { x: 50, z: top3 + 640, h: 74 },
      { x: 524, z: top3 + 640, h: 74 },
    ];
    for (const pm of palms) {
      const px = to3X(pm.x);
      for (let s = 0; s < 5; s++) {
        bObj.position.set(
          px + (pm.x < 286 ? 1 : -1) * Math.sin(s * 0.4) * 4,
          4 + s * (pm.h * 0.19) + 6,
          pm.z
        );
        bObj.rotation.set(0, 0, 0);
        bObj.scale.set(1, 1, 1);
        bObj.updateMatrix();
        this._queueStatic(3, trunkMat, new THREE.CylinderGeometry(4.5 - s * 0.45, 5.5 - s * 0.45, pm.h * 0.22, 8), bObj.matrix);
      }
      const crownY = 4 + pm.h + 2;
      for (let f = 0; f < 6; f++) {
        const ang = (f / 6) * Math.PI * 2;
        bObj.position.set(px + Math.cos(ang) * 14, crownY - 2, pm.z + Math.sin(ang) * 14);
        bObj.rotation.set(0, -ang, -0.34);
        bObj.scale.set(1, 1, 1);
        bObj.updateMatrix();
        this._queueStatic(3, this.mats.ghGrass, frondGeom.clone(), bObj.matrix);
      }
    }
    frondGeom.dispose();

    const flowers = [
      [54, top3 + 290], [54, top3 + 475], [520, top3 + 280], [520, top3 + 470],
    ];
    for (const [fx, fz] of flowers) {
      const fg = new THREE.Group();
      fg.position.set(to3X(fx), 4, fz);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.5, 24, 6), this.mats.ghGrass);
      stem.position.y = 12;
      fg.add(stem);
      const head = new THREE.Group();
      head.position.set(0, 26, 0);
      head.rotation.x = Math.PI * 0.22;
      const core = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 3, 12), centerMat);
      head.add(core);
      for (let p = 0; p < 8; p++) {
        const ang = (p / 8) * Math.PI * 2;
        const pet = new THREE.Mesh(petalGeom, this.mats.sunflowerPetal);
        pet.position.set(Math.cos(ang) * 9, 0.5, Math.sin(ang) * 9);
        pet.rotation.y = -ang;
        head.add(pet);
      }
      fg.add(head);
      this.tierGroups[3].add(fg);
      this.dyn.spinningProps.push({ mesh: head, ry: 1.2 });
    }
  }

  _buildRingRuns() {
    if (!this.m.ringRuns || this.m.ringRuns.length === 0) return;
    // Homage #2: Bold chunky Sonic-gold spinning beveled rings!
    const outerGeom = new THREE.TorusGeometry(15.5, 4.8, 12, 24);
    const innerHaloGeom = new THREE.TorusGeometry(15.5, 1.6, 6, 20);
    const innerMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    for (const rr of this.m.ringRuns) {
      const t = clamp(rr.tier, 1, 10);
      for (const rg of rr.rings) {
        const holder = new THREE.Group();
        holder.position.set(to3X(rg.x), rg.y3d + 4, rg.y);
        const torus = new THREE.Mesh(outerGeom, this.mats.sonicGold);
        const inner = new THREE.Mesh(innerHaloGeom, innerMat);
        holder.add(torus, inner);
        this.tierGroups[t].add(holder);
        this.dyn.rings.push({ rg, holder, baseScale: 1.0 });
      }
    }
  }

  _buildArchitecturalGalleries() {
    const lancetGeom = new THREE.PlaneGeometry(24, 62);
    const frameBoxGeom = new THREE.BoxGeometry(4, 68, 28);
    const merlonGeom = new THREE.BoxGeometry(16, 12, 22);
    const torchSconceGeom = new THREE.CylinderGeometry(3.5, 1.8, 12, 8);
    const flameGeom = new THREE.ConeGeometry(4.5, 11, 6);
    const finialStarGeom = buildStarGeometry(6, 17, 7.5, 6);
    const smallStarGeom = buildStarGeometry(6, 9, 4, 4);
    const instDummy = new THREE.Object3D();

    for (let t = 1; t <= 10; t++) {
      const th = TIER_THEMES[t - 1];
      const top = tierTopY(t);
      const col = new THREE.Color(th.palette.primary);
      const rim = new THREE.Color(th.palette.rim);

      const winTex = createLancetWindowTexture(th.palette.primary, th.palette.rim);
      const winMat = new THREE.MeshBasicMaterial({ map: winTex, transparent: true, opacity: 0.95, side: THREE.DoubleSide });
      this.tierLighting[t] = this.tierLighting[t] || {};
      this.tierLighting[t].lancetMat = winMat;
      const winInst = new THREE.InstancedMesh(lancetGeom, winMat, 6);
      const frmInst = new THREE.InstancedMesh(frameBoxGeom, this.mats.darkBronze, 6);
      let wi = 0;
      for (const offsetY of [210, 460, 710]) {
        for (const sx of [-297, 297]) {
          instDummy.position.set(sx, 50, top + offsetY);
          instDummy.rotation.set(0, sx < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0);
          instDummy.scale.set(1, 1, 1);
          instDummy.updateMatrix();
          winInst.setMatrixAt(wi, instDummy.matrix);

          instDummy.position.set(sx < 0 ? sx - 1.5 : sx + 1.5, 50, top + offsetY);
          instDummy.rotation.set(0, 0, 0);
          instDummy.updateMatrix();
          frmInst.setMatrixAt(wi, instDummy.matrix);
          wi++;
        }
      }
      winInst.instanceMatrix.needsUpdate = true;
      frmInst.instanceMatrix.needsUpdate = true;
      this.tierGroups[t].add(winInst, frmInst);

      const merlonYs = [];
      for (let my = 80; my < TIER_H - 40; my += 48) merlonYs.push(my);
      const merlonInst = new THREE.InstancedMesh(merlonGeom, this.mats.mahoganyRail, merlonYs.length * 2);
      let mi = 0;
      instDummy.rotation.set(0, 0, 0);
      for (const my of merlonYs) {
        for (const sx of [-311, 311]) {
          instDummy.position.set(sx, 96, top + my);
          instDummy.updateMatrix();
          merlonInst.setMatrixAt(mi++, instDummy.matrix);
        }
      }
      merlonInst.instanceMatrix.needsUpdate = true;
      this.tierGroups[t].add(merlonInst);

      const tierFlameMat = new THREE.MeshBasicMaterial({ color: t === 7 ? 0x2dd4bf : 0xfbbf24 });
      this.tierLighting[t].candleFlameMat = tierFlameMat;
      const sconceInst = new THREE.InstancedMesh(torchSconceGeom, this.mats.brass, 4);
      let si = 0;
      for (const offsetY of [140, 580]) {
        for (const sx of [-292, 292]) {
          instDummy.position.set(sx, 48, top + offsetY);
          instDummy.updateMatrix();
          sconceInst.setMatrixAt(si++, instDummy.matrix);

          const flame = new THREE.Mesh(flameGeom, tierFlameMat);
          flame.position.set(sx, 59, top + offsetY);
          this.tierGroups[t].add(flame);
          this.dyn.torches.push({ mesh: flame, phase: t * 1.3 + offsetY + sx });
        }
      }
      sconceInst.instanceMatrix.needsUpdate = true;
      this.tierGroups[t].add(sconceInst);

      // Direction 2: Instanced Gallery Candle Clusters + Carved Gothic Overhead Arches w/ Tracery + Perched Stone Gargoyles!
      const waxGeom = new THREE.CylinderGeometry(2.2, 2.5, 14, 6);
      const waxInst = new THREE.InstancedMesh(waxGeom, this.mats.ivoryRubber, 12);
      const cFlameInst = new THREE.InstancedMesh(flameGeom, tierFlameMat, 12);
      let ci = 0;
      for (const gy of [280, 760]) {
        for (const sx of [-292, 292]) {
          for (const dz of [-10, 0, 10]) {
            instDummy.position.set(sx, 98, top + gy + dz);
            instDummy.scale.set(1, 0.8 + (ci % 3) * 0.25, 1);
            instDummy.updateMatrix();
            waxInst.setMatrixAt(ci, instDummy.matrix);
            instDummy.position.set(sx, 108 + (ci % 3) * 2, top + gy + dz);
            instDummy.scale.set(0.65, 0.65, 0.65);
            instDummy.updateMatrix();
            cFlameInst.setMatrixAt(ci, instDummy.matrix);
            ci++;
          }
        }
      }
      waxInst.instanceMatrix.needsUpdate = true;
      cFlameInst.instanceMatrix.needsUpdate = true;
      this.tierGroups[t].add(waxInst, cFlameInst);

      // Sculpted Perched Stone Gargoyles on tier pier capitals (batched!)
      const gargObj = this._batchObj;
      for (const sx of [-284, 284]) {
        gargObj.position.set(sx, 96, top + 60);
        gargObj.rotation.set(0, 0, 0);
        gargObj.scale.set(1, 1, 1);
        gargObj.updateMatrix();
        this._queueStatic(t, this.mats.gargoyleStone, new THREE.BoxGeometry(10, 12, 16), gargObj.matrix);

        gargObj.position.set(sx - 7, 101, top + 58);
        gargObj.rotation.set(0, 0, 0.45);
        gargObj.updateMatrix();
        this._queueStatic(t, this.mats.gargoyleStone, new THREE.BoxGeometry(12, 2, 12), gargObj.matrix);

        gargObj.position.set(sx + 7, 101, top + 58);
        gargObj.rotation.set(0, 0, -0.45);
        gargObj.updateMatrix();
        this._queueStatic(t, this.mats.gargoyleStone, new THREE.BoxGeometry(12, 2, 12), gargObj.matrix);
      }

      // Carved Overhead Gothic Pointed Arch + Rose Tracery Medallion (high above piers, clears Tier 6 vertical loop)
      if (t !== 6) {
        const archMat = new THREE.MeshStandardMaterial({
          color: 0x3b1f0e,
          emissive: col,
          emissiveIntensity: 0.3,
          metalness: 0.45,
          roughness: 0.35,
        });
        this.tierLighting[t].archMat = archMat;
        const rib = new THREE.Mesh(new THREE.TorusGeometry(298, 6.5, 8, 24, Math.PI), archMat);
        rib.scale.set(1, 0.22, 1);
        rib.position.set(0, 122, top + 14);
        this.tierGroups[t].add(rib);

        gargObj.position.set(0, 174, top + 14);
        gargObj.rotation.set(0, 0, 0);
        gargObj.scale.set(1, 1, 1);
        gargObj.updateMatrix();
        this._queueStatic(t, this.mats.brass, new THREE.TorusGeometry(20, 2.2, 6, 16), gargObj.matrix);
      }

      const pilasterGeom = new THREE.BoxGeometry(18, 92, 30);
      for (const sx of [-294, 294]) {
        gargObj.position.set(sx, 46, top + 60);
        gargObj.rotation.set(0, 0, 0);
        gargObj.scale.set(1, 1, 1);
        gargObj.updateMatrix();
        this._queueStatic(t, this.mats.darkBronze, pilasterGeom.clone(), gargObj.matrix);
      }
      pilasterGeom.dispose();

      if (t === 1) {
        const coinMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.75, metalness: 0.9, roughness: 0.15 });
        for (const sx of [-294, 294]) {
          const pipeCap = new THREE.Mesh(new THREE.CylinderGeometry(16, 13, 18, 14), this.mats.emeraldCollar);
          pipeCap.position.set(sx, 98, top + 60);
          this.tierGroups[t].add(pipeCap);

          const coin = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 3, 14), coinMat);
          coin.rotation.x = Math.PI * 0.5;
          coin.position.set(sx * 0.86, 62, top + 125);
          this.tierGroups[t].add(coin);
          this.dyn.spinningProps.push({ mesh: coin, ry: 2.2 });
        }
      } else if (t === 2) {
        // Tier 2: Emerald Warp Conduit Sleeves with Brass Ring Collars framing upper portal + Sanctuary Spire!
        for (const sx of [-294, 294]) {
          const turretRoof = new THREE.Mesh(new THREE.ConeGeometry(19, 34, 8), this.mats.royalAzure);
          turretRoof.position.set(sx, 108, top + 60);
          this.tierGroups[t].add(turretRoof);

          const vPipe = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 28, 14), this.mats.emeraldCollar);
          vPipe.position.set(sx * 0.78, 22, top + 92);
          const vCollar = new THREE.Mesh(new THREE.TorusGeometry(17, 3.2, 8, 18), this.mats.brightBrass);
          vCollar.rotation.x = Math.PI * 0.5;
          vCollar.position.set(sx * 0.78, 36, top + 92);
          this.tierGroups[t].add(vPipe, vCollar);
        }
        const altarBase = new THREE.Mesh(new THREE.BoxGeometry(36, 22, 18), this.mats.marble);
        altarBase.position.set(to3X(286), 11, top + 14);
        const crestSpire = new THREE.Mesh(
          new THREE.ConeGeometry(10, 44, 6),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0xfbbf24, emissiveIntensity: 0.45, metalness: 0.7 })
        );
        crestSpire.position.set(to3X(286), 44, top + 14);
        this.tierGroups[t].add(altarBase, crestSpire);
      } else if (t === 3) {
        for (const sx of [-294, 294]) {
          const tower = new THREE.Mesh(new THREE.CylinderGeometry(14, 16, 48, 10), this.mats.marble);
          tower.position.set(sx, 110, top + 60);
          const cone = new THREE.Mesh(new THREE.ConeGeometry(18, 36, 10), this.mats.crimsonEnamel);
          cone.position.set(sx, 150, top + 60);
          this.tierGroups[t].add(tower, cone);
        }
        const sunburst = new THREE.Mesh(
          finialStarGeom,
          new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 1.0, metalness: 0.7 })
        );
        sunburst.position.set(to3X(286), 80, top + 400);
        this.tierGroups[t].add(sunburst);
        this.dyn.spinningProps.push({ mesh: sunburst, ry: 1.5, bob: 2.0, baseY: 80 });
      } else if (t === 4) {
        const dial = new THREE.Mesh(
          new THREE.CircleGeometry(72, 28),
          new THREE.MeshBasicMaterial({ map: this.clockTex })
        );
        dial.rotation.x = -Math.PI * 0.5;
        dial.position.set(to3X(286), 1.5, top + 435);
        this.tierGroups[t].add(dial);

        const handsGrp = new THREE.Group();
        handsGrp.position.set(to3X(286), 2.2, top + 435);
        const minuteHand = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2, 54), this.mats.brass);
        minuteHand.position.z = -24;
        const hourHand = new THREE.Mesh(new THREE.BoxGeometry(5, 2, 36), this.mats.brass);
        hourHand.position.z = -16;
        handsGrp.add(minuteHand, hourHand);
        this.tierGroups[t].add(handsGrp);
        this.dyn.clockHands = { minuteHand, hourHand };

        for (const sx of [-294, 294]) {
          const belfry = new THREE.Mesh(new THREE.ConeGeometry(17, 36, 4), this.mats.crimsonEnamel);
          belfry.position.set(sx, 108, top + 60);
          this.tierGroups[t].add(belfry);
        }
      } else if (t === 5) {
        for (const sx of [-294, 294]) {
          const crystalCap = new THREE.Mesh(new THREE.OctahedronGeometry(16, 0), new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.9 }));
          crystalCap.position.set(sx, 108, top + 60);
          this.tierGroups[t].add(crystalCap);
        }
        const scepter = new THREE.Group();
        scepter.position.set(to3X(286), 72, top + 12);
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.5, 34, 8), this.mats.crimsonEnamel);
        const tip = new THREE.Mesh(finialStarGeom, new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.1 }));
        tip.position.y = 20;
        scepter.add(rod, tip);
        this.tierGroups[t].add(scepter);
        this.dyn.spinningProps.push({ mesh: scepter, ry: 1.8 });
      } else if (t === 6) {
        for (const sx of [-294, 294]) {
          const dome = new THREE.Mesh(new THREE.SphereGeometry(18, 14, 10), this.mats.crimsonEnamel);
          dome.position.set(sx, 102, top + 60);
          const spire = new THREE.Mesh(new THREE.ConeGeometry(4, 26, 8), this.mats.brass);
          spire.position.set(sx, 128, top + 60);
          this.tierGroups[t].add(dome, spire);
        }
      } else if (t === 7) {
        const chand = new THREE.Group();
        chand.position.set(to3X(286), 124, top + 185);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(28, 2.5, 8, 20), this.mats.brass);
        ring.rotation.x = Math.PI * 0.5;
        chand.add(ring);
        const chain = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 36, 6), this.mats.brass);
        chain.position.y = 18;
        chand.add(chain);
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const candle = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 9, 6), this.mats.ivoryRubber);
          candle.position.set(Math.cos(a) * 28, 4.5, Math.sin(a) * 28);
          const fl = new THREE.Mesh(flameGeom, new THREE.MeshBasicMaterial({ color: 0x2dd4bf }));
          fl.position.set(Math.cos(a) * 28, 13, Math.sin(a) * 28);
          chand.add(candle, fl);
        }
        this.tierGroups[t].add(chand);
        this.dyn.chandelier = chand;

        for (const sx of [-285, 285]) {
          const portrait = new THREE.Mesh(new THREE.BoxGeometry(3, 44, 34), this.mats.brass);
          portrait.position.set(sx, 54, top + 340);
          this.tierGroups[t].add(portrait);
        }
      } else if (t === 8) {
        for (const sx of [-294, 294]) {
          const horn = new THREE.Mesh(new THREE.ConeGeometry(13, 38, 8), this.mats.obsidian);
          horn.position.set(sx, 110, top + 60);
          horn.rotation.z = sx < 0 ? 0.32 : -0.32;
          this.tierGroups[t].add(horn);

          const brazierBar = new THREE.Group();
          brazierBar.position.set(sx * 0.88, 86, top + 580);
          const fbMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
          for (let fIdx = 0; fIdx < 4; fIdx++) {
            const fb = new THREE.Mesh(new THREE.SphereGeometry(5.5, 8, 8), fbMat);
            fb.position.x = (fIdx + 1) * 14 * (sx < 0 ? 1 : -1);
            brazierBar.add(fb);
          }
          this.tierGroups[t].add(brazierBar);
          this.dyn.brazierBars.push({ grp: brazierBar, speed: sx < 0 ? 1.8 : -1.8 });
        }
      } else if (t === 9) {
        const glassDomeMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x312e81,
          emissiveIntensity: 0.45,
          transparent: true,
          opacity: 0.56,
          roughness: 0.08,
        });
        for (const sx of [-294, 294]) {
          const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 14, 10), glassDomeMat);
          dome.position.set(sx, 104, top + 60);
          const meridian = new THREE.Mesh(new THREE.TorusGeometry(21, 2.2, 6, 18), this.mats.brass);
          meridian.position.set(sx, 104, top + 60);
          this.tierGroups[t].add(dome, meridian);
        }
        const astrolabe = new THREE.Mesh(
          finialStarGeom,
          new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.25 })
        );
        astrolabe.scale.set(1.35, 1.35, 1.35);
        astrolabe.position.set(to3X(405), 102, top + 115);
        this.tierGroups[t].add(astrolabe);
        this.dyn.spinningProps.push({ mesh: astrolabe, rz: 1.8 });
      } else if (t === 10) {
        const rose = new THREE.Mesh(
          new THREE.CircleGeometry(188, 36),
          new THREE.MeshBasicMaterial({ map: createStainedGlassRoseTexture(), transparent: true, opacity: 0.94, side: THREE.DoubleSide })
        );
        rose.position.set(to3X(PLAYFIELD_CX), 132, 14);
        rose.rotation.x = Math.PI * 0.14;
        this.tierGroups[10].add(rose);

        const roseFrame = new THREE.Mesh(new THREE.TorusGeometry(190, 10, 10, 36), this.mats.brass);
        roseFrame.position.copy(rose.position);
        roseFrame.rotation.copy(rose.rotation);
        this.tierGroups[10].add(roseFrame);

        for (const [spX, spZ, spH, rMat] of [
          [-292, 60, 118, this.mats.crimsonEnamel],
          [292, 60, 118, this.mats.royalAzure],
          [-248, 22, 140, this.mats.royalAzure],
          [248, 22, 140, this.mats.crimsonEnamel],
        ]) {
          const tower = new THREE.Mesh(new THREE.CylinderGeometry(16, 20, spH, 10), this.mats.marble);
          tower.position.set(spX, spH * 0.5, spZ);
          const roof = new THREE.Mesh(new THREE.ConeGeometry(22, 46, 10), rMat);
          roof.position.set(spX, spH + 22, spZ);
          const starTop = new THREE.Mesh(smallStarGeom, new THREE.MeshBasicMaterial({ color: 0xfde047 }));
          starTop.position.set(spX, spH + 50, spZ);
          this.tierGroups[10].add(tower, roof, starTop);
          this.dyn.spinningProps.push({ mesh: starTop, ry: 2.0 });
        }
      }

    const lanternMat = new THREE.MeshStandardMaterial({ color: rim, emissive: col, emissiveIntensity: 1.4 });
    this.tierLighting[t].lanternMat = lanternMat;
    const lantern = new THREE.Mesh(
      new THREE.OctahedronGeometry(7, 0),
      lanternMat
    );
      lantern.position.set(0, 94, top + 60);
      this.tierGroups[t].add(lantern);
    }
  }

  _buildInstancedHardwareStuds() {
    const nutGeom = new THREE.CylinderGeometry(2.4, 2.4, 2.2, 6);
    const dummy = new THREE.Object3D();
    for (let t = 1; t <= 10; t++) {
      const coords = this.boltPositionsByTier[t];
      const count = coords.length / 3;
      if (count === 0) continue;
      const inst = new THREE.InstancedMesh(nutGeom, this.mats.brass, count);
      for (let i = 0; i < count; i++) {
        dummy.position.set(coords[i * 3], coords[i * 3 + 1], coords[i * 3 + 2]);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
      this.tierGroups[t].add(inst);
    }
  }

  _buildVfxPools() {
    this.ballPool = [];
    const sphereGeom = new THREE.SphereGeometry(12, 20, 20);
    const trailSphereGeom = new THREE.SphereGeometry(5.5, 8, 8);
    for (let i = 0; i < 6; i++) {
      const mat = this.mats.ballChrome.clone();
      const mesh = new THREE.Mesh(sphereGeom, mat);
      mesh.castShadow = true;
      mesh.visible = false;
      this.scene.add(mesh);

      const halo = new THREE.Mesh(
        new THREE.RingGeometry(13, 19, 20),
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

      const trailMeshes = [];
      if (i < 4) {
        for (let k = 0; k < 12; k++) {
          const tMat = new THREE.MeshBasicMaterial({
            color: 0xfde047,
            transparent: true,
            opacity: 0.45,
            depthWrite: false,
          });
          const tm = new THREE.Mesh(trailSphereGeom, tMat);
          tm.visible = false;
          this.scene.add(tm);
          trailMeshes.push({ mesh: tm, mat: tMat });
        }
      }
      this.ballPool.push({ mesh, mat, halo, trailMeshes });
    }

    this.particlePool = [];
    const pGeom = new THREE.OctahedronGeometry(3.2, 0);
    for (let i = 0; i < 160; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(pGeom, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particlePool.push({ mesh, mat });
    }

    this.ringPool = [];
    const rGeom = new THREE.RingGeometry(0.84, 1.0, 24);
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

    // Homage #6: Pooled 3D 5-Pointed Star Meshes for Crown Multiball Rainbow Star Shimmer!
    this.starPool = [];
    const sparkStarGeom = buildStarGeometry(5, 8.8, 3.8, 2.2);
    for (let i = 0; i < 32; i++) {
      const sMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95 });
      const sMesh = new THREE.Mesh(sparkStarGeom, sMat);
      sMesh.visible = false;
      this.scene.add(sMesh);
      this.starPool.push({ mesh: sMesh, mat: sMat });
    }

    const motePos = new Float32Array(this.dustMotes.length * 3);
    this.moteGeom = new THREE.BufferGeometry();
    this.moteGeom.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    this.scene.add(
      new THREE.Points(
        this.moteGeom,
        new THREE.PointsMaterial({
          color: 0xfef08a,
          size: 6.5,
          transparent: true,
          opacity: 0.58,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    );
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

  _syncDynamicObjects(t, dt = 0.016) {
    this.lavaTex.offset.x = (t * 0.04) % 1;
    this.lavaTex.offset.y = Math.sin(t * 0.5) * 0.05;
    if (this.dyn.clockHands) {
      this.dyn.clockHands.minuteHand.rotation.y = -t * 0.55;
      this.dyn.clockHands.hourHand.rotation.y = -t * 0.14;
    }
    if (this.dyn.chandelier) {
      this.dyn.chandelier.rotation.z = Math.sin(t * 1.4) * 0.06;
    }
    for (const fb of this.dyn.brazierBars) {
      fb.grp.rotation.y = t * fb.speed;
    }
    for (const sp of this.dyn.spinningProps) {
      if (sp.ry) sp.mesh.rotation.y = t * sp.ry;
      if (sp.rz) sp.mesh.rotation.z = t * sp.rz;
      if (sp.bob) sp.mesh.position.y = sp.baseY + Math.sin(t * sp.bob) * 5;
    }
    for (const tc of this.dyn.torches) {
      const flk = 0.85 + Math.sin(t * 11 + tc.phase) * 0.22;
      tc.mesh.scale.set(flk, 0.9 + Math.cos(t * 14 + tc.phase) * 0.25, flk);
    }
    for (const ch of this.dyn.railChasers) {
      const u = (t * ch.speed + ch.offset) % 1;
      const pos = ch.curve.getPoint(u);
      ch.mesh.position.set(pos.x, pos.y + ch.yOff, pos.z);
    }

    // Golden Ring Run animation (spin when active, shrink when collected)
    for (const item of this.dyn.rings) {
      const rg = item.rg;
      const targetSc = rg.collected ? 0.001 : 1.0;
      item.baseScale = lerp(item.baseScale, targetSc, 0.28);
      item.holder.visible = item.baseScale > 0.02;
      if (item.holder.visible) {
        item.holder.scale.setScalar(item.baseScale);
        item.holder.rotation.y = t * 2.8 + rg.idx * 0.45;
        item.holder.position.y = rg.y3d + Math.sin(t * 3.5 + rg.idx) * 2.0;
      }
    }

    // Flippers
    for (const item of this.dyn.flippers) {
      item.pivot.rotation.y = -item.f.angle;
    }

    // Standard Bumpers
    for (const item of this.dyn.bumpers) {
      const h = item.b.hit || 0;
      const sc = 1 + h * 0.14;
      item.grp.scale.set(sc, 1 - h * 0.08, sc);
      item.capMat.emissiveIntensity = 0.6 + h * 2.2;
      item.skirtMat.emissiveIntensity = 0.5 + h * 2.5;
    }

    // Feature 5: Coiled Brass & Crimson Spring Bumpers (compress-and-boing animation!)
    for (const item of this.dyn.springBumpers) {
      const b = item.b;
      const h = b.hit || 0;
      const sq = b.springCompress > 0 ? Math.cos(b.springPhase) * b.springCompress : 0;
      const scaleY = Math.max(0.45, 1 - 0.42 * sq);
      item.coilMesh.scale.y = scaleY;
      item.capGroup.position.y = 5 + 24 * scaleY;
      item.capMat.emissiveIntensity = 0.72 + h * 2.1 + b.springCompress * 1.4;
    }

    // Slingshots
    for (const item of this.dyn.slingshots) {
      item.sMat.emissiveIntensity = 0.34 + (item.s.flash || 0) * 1.8;
    }

    // Crystal Barriers
    for (const item of this.dyn.barriers) {
      item.grp.visible = !item.bar.broken;
      if (!item.bar.broken) {
        const hpRatio = item.bar.hp / Math.max(1, item.bar.maxHp);
        item.shardMat.emissiveIntensity = 1.08 + item.bar.flash * 2.4 + (1 - hpRatio) * 0.45 + (item.flashT || 0) * 2.4;
        item.shardMat.opacity = 0.74 + hpRatio * 0.22;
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

    // Bash Toys (+ Homage #5 Mario Gold "?" Cube bob, tilt & bounce)
    for (const item of this.dyn.bashToys) {
      const bt = item.bt;
      const rec = bt.recoil || 0;
      const sc = 1 + rec * 0.20;
      item.mover.scale.set(sc, sc, sc);
      item.coreMat.emissiveIntensity = (bt.kind === 'questionCube' || bt.kind === 'glassCube' ? 0.68 : 0.9) + rec * 2.2;
      if (bt.kind === 'questionCube' || bt.kind === 'glassCube') {
        item.mover.position.y = 46 + Math.sin(t * 2.4) * 5.2 + rec * 8.5;
        item.mover.rotation.y += (0.95 + (bt.spinBoost || 0)) * dt;
        item.mover.rotation.x = 0.42 + Math.sin(t * 1.4) * 0.18;
        if (item.emeraldCore) {
          item.emeraldCore.rotation.y = -t * 2.1;
          item.emeraldCore.rotation.x = t * 1.3;
        }
      } else if (bt.kind === 'bell') {
        item.mover.rotation.z = bt.swingAngle || Math.sin(t * 2.2) * 0.08;
      } else if (bt.kind === 'crown' || bt.kind === 'vault') {
        item.mover.rotation.y = t * 1.05;
      }
    }

    // Playable Organ Pipe Banks (flash gold & bob on strike)
    for (const item of this.dyn.organPipes) {
      const fl = item.p.flash || 0;
      item.mat.emissiveIntensity = 0.25 + fl * 2.2;
      item.mesh.position.y = item.baseY + fl * 4.5;
    }

    // Interactive Flaring Candle Rows (flare brightly as ball passes)
    for (const item of this.dyn.candleRows) {
      const fl = item.c.flare || 0;
      const sc = 1 + fl * 1.6 + Math.sin(t * 12 + item.c.y) * 0.14;
      item.flame.scale.set(sc * 0.85, sc * 1.35, sc * 0.85);
      item.fMat.color.setHex(fl > 0.2 ? 0xffffff : 0xfde047);
    }

    // Tier 10 Summit Climax Seals
    for (const item of this.dyn.summitSeals) {
      const sl = item.sl;
      item.crystal.rotation.y = t * 1.8 + sl.idx;
      if (sl.sealed) {
        item.crystal.scale.setScalar(0.35);
        item.sealMat.emissiveIntensity = 2.4;
      } else {
        item.crystal.scale.setScalar(1.0 + Math.sin(t * 4 + sl.idx) * 0.08);
        item.sealMat.emissiveIntensity = 0.9 + (sl.flash || 0) * 1.5;
      }
    }

    // Targets & Lever
    for (const item of this.dyn.targets) {
      if (item.isAxe) item.mesh.rotation.y = t * 2.6;
      item.mat.emissiveIntensity = item.tg.lit ? 1.85 : 0.55;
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

    // Saver Posts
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

    // Saucers + Secret Warp Medallion pulse
    for (const item of this.dyn.saucers) {
      if (item.s.isSecretWarp) {
        const ch = this.phys.plungerCharge || 0;
        item.glowMat.opacity = 0.24 + (item.s.captureFlash || 0) * 0.7 + ch * 0.35;
      } else {
        item.glowMat.emissiveIntensity = item.s.cooldown > 0 ? 2.2 : 0.8 + 0.35 * Math.sin(t * 4.2 + item.s.tier);
      }
    }

    // Ramps
    for (const item of this.dyn.ramps) {
      const r = item.r;
      const bar = r.requiresBarrier ? this.phys.barrierByTier.get(r.requiresBarrier) : null;
      const sealed = bar && !bar.broken;
      item.entMat.emissiveIntensity = sealed ? 0.55 + 0.25 * Math.sin(t * 4) : 1.65;
      item.bodyMat.emissiveIntensity = sealed ? (r.isWarpTube ? 0.45 : 0.18) : (r.isWarpTube ? 0.72 : 0.42);
    }

    // Upward Wireforms
    for (const item of this.dyn.wireforms) {
      const bar = this.phys.barrierByTier.get(item.wf.tier);
      const open = !bar || bar.broken;
      item.wfMat.emissiveIntensity = open ? 0.72 + 0.32 * Math.sin(t * 5 + item.wf.tier) : 0.22;
    }

    // Tunnels
    for (const item of this.dyn.tunnels) {
      const p = 0.65 + 0.35 * Math.sin(t * 3.5);
      item.rimMat.emissiveIntensity = 0.85 + p * 0.6;
      item.tracerMat.emissiveIntensity = 0.5 + p * 0.4;
    }

    // Inserts
    const ballSaveOn = Boolean(window.__SOLARIS_BALL_SAVE__);
    for (const item of this.dyn.inserts) {
      const ins = item.ins;
      let bright = 0.42;
      if (ins.refKickback) {
        const kb = typeof ins.refKickback === 'string'
          ? this.m.kickbacks.find((k) => k.id === ins.refKickback)
          : ins.refKickback;
        bright = kb && kb.lit ? 1.55 + 0.4 * Math.sin(t * 6) : 0.18;
      } else if (ins.refBarrier) {
        const bar = typeof ins.refBarrier === 'number'
          ? this.phys.barrierByTier.get(ins.refBarrier)
          : ins.refBarrier;
        bright = bar && bar.broken ? 1.5 : 0.45 + 0.25 * Math.sin(t * 3);
      } else if (ins.refSaverTier) {
        const sp = this.phys.saverByTier.get(ins.refSaverTier);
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

    // Active Pinballs + Comet Sparks + Star Shimmer Prismatic Rainbow Trails (Feature 6)
    const balls = this.phys.balls;
    for (let i = 0; i < this.ballPool.length; i++) {
      const slot = this.ballPool[i];
      if (i < balls.length) {
        const b = balls[i];
        slot.mesh.visible = true;
        const elevY = b.y3d ?? (b.tunnelState ? -20 : 12 + Math.max(0, b.z) * 44);
        if (this.starShimmerActive) {
          this._tmpColor.setHSL((t * 1.1 + i * 0.33) % 1, 0.95, 0.62);
          slot.mat.emissive.copy(this._tmpColor);
          slot.mat.emissiveIntensity = 0.55;
        } else if (b.tunnelState || b.z < -0.25) {
          slot.mat.emissive.setHex(0xf59e0b);
          slot.mat.emissiveIntensity = 0.65;
        } else if (b.rampState || b.wireformState) {
          slot.mat.emissive.setHex(0x38bdf8);
          slot.mat.emissiveIntensity = 0.35;
        } else {
          slot.mat.emissive.setHex(b.isBonus ? 0xf59e0b : 0x000000);
          slot.mat.emissiveIntensity = b.isBonus ? 0.25 : 0;
        }
        slot.mesh.position.set(to3X(b.x), elevY, b.y);
        slot.mesh.rotation.x += b.vy * 0.002;
        slot.mesh.rotation.z -= b.vx * 0.002;

        // Moth 71475e2 ball comet sparks (+ rainbow shimmer during Crown Multiball!)
        const spd = Math.hypot(b.vx, b.vy);
        if ((spd > 620 || this.starShimmerActive) && !b.tunnelState && !b.saucerState && this.particles.length < 210 && Math.random() < (this.starShimmerActive ? 0.72 : 0.55)) {
          const sparkCol = this.starShimmerActive
            ? RAINBOW_SPARK_HEX[(Math.floor(t * 24) + i * 2) % RAINBOW_SPARK_HEX.length]
            : (b.isBonus ? '#fbbf24' : '#fde68a');
          this.particles.push({
            kind: 'spark',
            x: b.x, y: b.y,
            zElev: elevY + 2,
            vx: -b.vx * 0.05 + (Math.random() - 0.5) * 30,
            vy: -b.vy * 0.05 + (Math.random() - 0.5) * 30,
            vz: 10 + Math.random() * 20,
            size: this.starShimmerActive ? 4.2 : 3.4,
            color: sparkCol,
            life: 0.9,
            decay: this.starShimmerActive ? 3.2 : 4.4,
          });
        }

        slot.halo.visible = !b.tunnelState && !b.saucerState;
        slot.halo.position.set(to3X(b.x), 1.4, b.y);
        if (this.starShimmerActive) {
          slot.halo.material.color.setHSL((t * 1.1 + i * 0.33) % 1, 0.95, 0.62);
          slot.halo.material.opacity = 0.65;
        } else {
          slot.halo.material.color.setHex(elevY > 28 ? 0x38bdf8 : 0xfde047);
          slot.halo.material.opacity = elevY > 28 ? 0.55 : 0.32;
        }

        if (slot.trailMeshes.length > 0 && b.trail) {
          const tr = b.trail;
          const trLen = tr.length;
          for (let k = 0; k < slot.trailMeshes.length; k++) {
            const tm = slot.trailMeshes[k];
            const srcIdx = trLen - 1 - k * 2;
            if (srcIdx >= 0) {
              const pt = tr[srcIdx];
              const fade = 1 - k / slot.trailMeshes.length;
              tm.mesh.visible = true;
              const tY = pt.y3d ?? (pt.z < -0.2 ? -18 : 12 + Math.max(0, pt.z) * 44);
              tm.mesh.position.set(to3X(pt.x), tY, pt.y);
              tm.mesh.scale.setScalar((this.starShimmerActive ? 0.52 : 0.35) + fade * 0.95);
              if (this.starShimmerActive) {
                tm.mat.color.setHSL(((t * 1.2 + k * 0.08 + i * 0.33) % 1), 0.96, 0.64);
                tm.mat.opacity = fade * 0.78;
              } else {
                tm.mat.color.setHex(pt.z > 0.4 ? 0x38bdf8 : 0xfde047);
                tm.mat.opacity = fade * 0.45;
              }
            } else {
              tm.mesh.visible = false;
            }
          }
        }
      } else {
        slot.mesh.visible = false;
        slot.halo.visible = false;
        for (const tm of slot.trailMeshes) tm.mesh.visible = false;
      }
    }

    for (let i = 0; i < this.ballLights.length; i++) {
      const pl = this.ballLights[i];
      if (i < balls.length) {
        const b = balls[i];
        pl.visible = true;
        pl.position.set(to3X(b.x), (b.y3d ?? 12) + 26, b.y);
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

    // Homage #6: Pooled 3D 5-Pointed Star Meshes swirling & trailing multiball orbs during Star Shimmer!
    if (this.starPool && this.starPool.length > 0) {
      if (this.starShimmerActive && balls.length > 0) {
        const starsPerBall = Math.floor(this.starPool.length / Math.max(1, balls.length));
        for (let si = 0; si < this.starPool.length; si++) {
          const sp = this.starPool[si];
          const bi = Math.min(balls.length - 1, Math.floor(si / Math.max(1, starsPerBall)));
          const b = balls[bi];
          const tr = b.trail;
          const slotK = si % Math.max(1, starsPerBall);
          sp.mesh.visible = true;
          const trIdx = tr && tr.length > 0 ? Math.max(0, tr.length - 1 - slotK * 2) : -1;
          const bx = trIdx >= 0 ? tr[trIdx].x : b.x;
          const by = trIdx >= 0 ? tr[trIdx].y : b.y;
          const by3d = trIdx >= 0 ? (tr[trIdx].y3d ?? 18) : (b.y3d ?? 18);
          const orbitAng = t * 5.2 + si * 1.35;
          const rad = 11 + slotK * 2.4;
          sp.mesh.position.set(
            to3X(bx) + Math.cos(orbitAng) * rad,
            by3d + 10 + Math.sin(orbitAng * 1.3) * 7,
            by + Math.sin(orbitAng) * rad
          );
          sp.mesh.rotation.set(t * 3 + si, t * 4.5 + si, 0);
          const sc = (0.72 + 0.35 * Math.sin(t * 9 + si)) * (1 - slotK / (starsPerBall + 1));
          sp.mesh.scale.setScalar(Math.max(0.38, sc));
          sp.mat.color.setHSL(((t * 1.5 + si * 0.14) % 1), 0.98, 0.65);
        }
      } else {
        for (let si = 0; si < this.starPool.length; si++) {
          this.starPool[si].mesh.visible = false;
        }
      }
    }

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

    const camBlend = this.director.blend;
    if (camBlend > 0.04) {
      const barH = 16 * smoothstep(camBlend);
      ctx.fillStyle = `rgba(10, 4, 2, ${(0.82 * camBlend).toFixed(2)})`;
      ctx.fillRect(0, 0, this.cssW, barH);
      ctx.fillRect(0, this.cssH - barH, this.cssW, barH);
      ctx.strokeStyle = `rgba(253, 224, 71, ${(0.35 * camBlend).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, barH);
      ctx.lineTo(this.cssW, barH);
      ctx.moveTo(0, this.cssH - barH);
      ctx.lineTo(this.cssW, this.cssH - barH);
      ctx.stroke();
    }

    if (this.popups.length === 0) return;

    const proj = this._projVec;
    for (const pp of this.popups) {
      proj.set(to3X(pp.x), 34, pp.y).project(this.camera);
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

  render(dt = 0.016) {
    const t = this.phys.time;
    this.director.applyToCamera(this.camera, this.cssW, this.cssH, this.viewWorldH, this.fovKick, this.shake);
    const lookZ = this.director.lookZ;
    this.lookZ = lookZ;

    // Sunbeam surge + sweep (Moth 71475e2)
    const beamOp = 0.062 + this.beamBoost * 0.085;
    for (const sb of this.dyn.sunbeams) {
      sb.mat.opacity = beamOp + 0.010 * Math.sin(t * 0.8 + sb.phase);
    }
    this.sunLight.intensity = 2.3 + this.beamBoost * 0.55;
    this.tierGlowLight.intensity = 1.9 + this.beamBoost * 2.4;

    if (this.sweepMesh) {
      if (this.sweepT > 0) {
        const prog = 1 - this.sweepT / this.sweepDur;
        this.sweepMesh.visible = true;
        this.sweepMesh.position.set(-20, 130, lookZ - 620 + prog * 2100);
        this.sweepMesh.material.opacity = Math.sin(prog * Math.PI) * 0.15;
      } else {
        this.sweepMesh.visible = false;
      }
    }

    this.sunLight.position.set(170, 860, lookZ - 280);
    this.sunLight.target.position.set(0, 0, lookZ);
    this.rimLight.position.set(-220, 450, lookZ + 340);

    const centerTier = clamp(yToTier(lookZ), 1, 10);
    const theme = TIER_THEMES[centerTier - 1];
    this.tierGlowLight.color.set(theme ? theme.palette.primary : '#f59e0b');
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
