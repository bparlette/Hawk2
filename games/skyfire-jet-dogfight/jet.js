// ================================================================
// SKYFIRE JET — player jet rebuilt to the water's realism class.
// Modelled from real F/A-18F / F-16 reference photos (see build
// notes): twin canted tails, LERX chines, tandem bubble canopy,
// twin dark nozzles, tactical two-tone greys with panel-to-panel
// tonal variation, panel lines + rivets (procedural canvas
// textures), tinted reflective canopy with iridescence, and
// MeshStandardMaterial PBR lit by the scene's sky environment
// (PMREM from ocean.js createSkySystem) + the per-look sun and
// the under-hull ocean bounce light — so it re-lights correctly
// in all four looks. Nose is -Z, matching the game's convention.
// ================================================================
import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

// ---- shared paint kit: panel lines, rivets, tonal patches, grime ----
function paintPanels(g, W, H, rnd, { lineAlpha = 0.16, patchN = 90 } = {}) {
  g.lineWidth = 1.4;
  for (let x = 0; x < W; x += 46 + rnd() * 30) {           // station seams
    g.strokeStyle = `rgba(18,22,28,${lineAlpha})`;
    g.beginPath(); g.moveTo(x + (rnd() - 0.5) * 4, 0); g.lineTo(x + (rnd() - 0.5) * 4, H); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.05)';              // seam highlight edge
    g.beginPath(); g.moveTo(x + 1.6, 0); g.lineTo(x + 1.6, H); g.stroke();
  }
  for (let y = 0; y < H; y += 58 + rnd() * 36) {           // longitudinal seams
    g.strokeStyle = `rgba(18,22,28,${lineAlpha * 0.85})`;
    g.beginPath(); g.moveTo(0, y + (rnd() - 0.5) * 4); g.lineTo(W, y + (rnd() - 0.5) * 4); g.stroke();
  }
  g.fillStyle = 'rgba(15,18,24,0.30)';                     // rivet rows
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * W, y = (rnd() * H) | 0;
    g.fillRect(x, y - (y % 7), 1.3, 1.3);
  }
  for (let i = 0; i < patchN; i++) {                       // panel-to-panel tonal variation
    const w = 40 + rnd() * 150, h = 30 + rnd() * 110, x = rnd() * (W - w), y = rnd() * (H - h);
    const v = rnd();
    g.fillStyle = v < 0.5 ? `rgba(255,255,255,${0.03 + rnd() * 0.05})` : `rgba(8,12,20,${0.03 + rnd() * 0.06})`;
    g.fillRect(x, y, w, h);
  }
}

// Fuselage unwrap: canvas x = around the body (0/1024 = spine, 256 = right
// flank, 512 = belly, 768 = left flank), canvas y = nose (0) -> tail (1024).
function fuselageTexture() {
  const W = 1024, H = 1024, c = cnv(W, H), g = c.getContext('2d'), rnd = mulberry32(7101);
  const grad = g.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0.00, '#646e79');   // spine: darker blue-grey (photos: tops darkest)
  grad.addColorStop(0.16, '#727c87');
  grad.addColorStop(0.30, '#828c96');   // flank
  grad.addColorStop(0.50, '#99a3ad');   // belly: pale grey
  grad.addColorStop(0.70, '#828c96');
  grad.addColorStop(0.84, '#727c87');
  grad.addColorStop(1.00, '#646e79');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // radome: distinctly darker dielectric nose (canvas top = nose, flipY off)
  const rg = g.createLinearGradient(0, 0, 0, 190);
  rg.addColorStop(0, 'rgba(38,42,48,0.88)'); rg.addColorStop(1, 'rgba(38,42,48,0)');
  g.fillStyle = rg; g.fillRect(0, 0, W, 190);
  // spine walkway (dark anti-glare/walk strip behind the canopy)
  g.fillStyle = 'rgba(30,34,40,0.20)'; g.fillRect(0, 300, 30, 430); g.fillRect(W - 30, 300, 30, 430);
  paintPanels(g, W, H, rnd, {});
  // grime streaks running aft around the tail + nozzle soot
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W, y = 760 + rnd() * 200, l = 40 + rnd() * 110;
    g.fillStyle = `rgba(20,16,12,${0.04 + rnd() * 0.07})`;
    g.fillRect(x, y, 2.5 + rnd() * 3, l);
  }
  // formation ("slime") lights: pale strips on both flanks
  g.fillStyle = 'rgba(190,205,170,0.5)';
  g.fillRect(246, 420, 20, 90); g.fillRect(758, 420, 20, 90);
  const t = tex(c); t.flipY = false;
  return t;
}

// Generic planform panel texture for wings / fins / stabs / LERX.
function planformTexture() {
  const W = 1024, H = 1024, c = cnv(W, H), g = c.getContext('2d'), rnd = mulberry32(3307);
  g.fillStyle = '#727c87'; g.fillRect(0, 0, W, H);
  paintPanels(g, W, H, rnd, { lineAlpha: 0.19, patchN: 110 });
  // low-viz US star insignia (drawn muted, as on tactical jets)
  const star = (cx, cy, r) => {
    g.save(); g.translate(cx, cy);
    g.fillStyle = 'rgba(52,60,72,0.55)';
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.fillRect(-r * 2.1, -r * 0.42, r * 4.2, r * 0.84);
    g.fillStyle = 'rgba(196,204,214,0.75)';
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * (Math.PI * 4 / 5);
      const x = Math.cos(a) * r * 0.78, y = Math.sin(a) * r * 0.78;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.closePath(); g.fill(); g.restore();
  };
  star(770, 300, 34); star(250, 700, 34);
  const t = tex(c);
  return t;
}

function roughnessTexture() {
  const W = 512, H = 512, c = cnv(W, H), g = c.getContext('2d'), rnd = mulberry32(9182);
  g.fillStyle = '#a8a8a8'; g.fillRect(0, 0, W, H);          // ~0.66 roughness base
  for (let i = 0; i < 240; i++) {
    const v = 110 + (rnd() * 90) | 0;
    g.fillStyle = `rgba(${v},${v},${v},${0.16 + rnd() * 0.2})`;
    g.fillRect(rnd() * W, rnd() * H, 20 + rnd() * 90, 14 + rnd() * 60);
  }
  return tex(c, false);
}

// ---- lofted fuselage: superellipse stations, nose -Z ----
function buildFuselage(mat) {
  const ST = [ // [z, halfW, halfH, yOff]
    [-7.8, 0.03, 0.03, 0.06], [-7.2, 0.15, 0.13, 0.05], [-6.2, 0.31, 0.26, 0.04],
    [-5.0, 0.47, 0.39, 0.05], [-3.8, 0.61, 0.51, 0.10], [-2.6, 0.75, 0.63, 0.16],
    [-1.2, 0.89, 0.75, 0.14], [0.2, 1.01, 0.83, 0.08], [1.6, 1.07, 0.87, 0.04],
    [3.0, 1.05, 0.87, 0.02], [4.4, 0.99, 0.85, 0.02], [5.8, 0.93, 0.83, 0.04],
    [7.0, 0.89, 0.81, 0.06], [7.8, 0.85, 0.77, 0.08],
  ];
  const N = 16, pos = [], uv = [], idx = [];
  const shp = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.72); // boxier section, flatter belly
  for (let s = 0; s < ST.length; s++) {
    const [z, hw, hh, yo] = ST[s];
    for (let i = 0; i <= N; i++) {
      const th = (i / N) * Math.PI * 2;              // 0 = top, clockwise
      const cx = Math.sin(th), cy = Math.cos(th);
      pos.push(shp(cx) * hw, yo + shp(cy) * hh, z);
      uv.push(i / N, (z + 7.8) / 15.6);
    }
  }
  for (let s = 0; s < ST.length - 1; s++) for (let i = 0; i < N; i++) {
    const a = s * (N + 1) + i, b = a + N + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

// Flat planform part (wing / LERX / stab): shape in (x lateral, y = z aft),
// extruded to `thick`, UVs normalised to 0..1 over 17 units.
function planform(points, thick, mat) {
  const sh = new THREE.Shape();
  points.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.05, bevelSegments: 1 });
  geo.rotateX(Math.PI / 2); // shape y -> world z; extrusion -> world -y..0
  const u = geo.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 17 + 0.5, u.getY(i) / 17 + 0.5);
  const m = new THREE.Mesh(geo, mat);
  m.position.y = thick / 2;
  return m;
}

export function buildJet() {
  const fusTex = fuselageTexture(), planTex = planformTexture(), roughTex = roughnessTexture();
  const airframe = new THREE.MeshStandardMaterial({ map: fusTex, roughnessMap: roughTex, roughness: 1.0, metalness: 0.27, envMapIntensity: 0.65 });
  const planMat = new THREE.MeshStandardMaterial({ map: planTex, roughnessMap: roughTex, roughness: 1.0, metalness: 0.27, envMapIntensity: 0.65, side: THREE.DoubleSide });
  const finMat = new THREE.MeshStandardMaterial({ map: planTex, roughnessMap: roughTex, roughness: 1.0, metalness: 0.27, envMapIntensity: 0.65, color: 0xb9c0c9, side: THREE.DoubleSide });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x37312b, metalness: 0.88, roughness: 0.46, envMapIntensity: 1.0 });
  const nozzleInner = new THREE.MeshStandardMaterial({ color: 0x17110d, metalness: 0.6, roughness: 0.6, emissive: 0x1c0a02, emissiveIntensity: 0.7 });
  const intakeMat = new THREE.MeshStandardMaterial({ color: 0x0a0b0d, metalness: 0.25, roughness: 0.85 });
  const canopyMat = new THREE.MeshPhysicalMaterial({ color: 0x131d29, metalness: 0, roughness: 0.06, transparent: true, opacity: 0.94,
    envMapIntensity: 1.8, clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.32, iridescenceIOR: 1.28 });
  const tubMat = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.92 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0xd6dbe0, roughness: 0.35, metalness: 0.1 });

  const jet = new THREE.Group();
  jet.add(buildFuselage(airframe));

  // tandem bubble canopy + visible cockpit (photos: crew silhouettes under the glass)
  const tub = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.34, 3.1), tubMat);
  tub.position.set(0, 0.52, -2.35); jet.add(tub);
  for (const hz of [-2.95, -1.75]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.5, 0.22), tubMat);
    seat.position.set(0, 0.66, hz + 0.28); seat.rotation.x = -0.22; jet.add(seat);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 10), helmetMat);
    helmet.position.set(0, 0.82, hz); jet.add(helmet);
  }
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), canopyMat);
  canopy.scale.set(0.56, 0.52, 1.78);
  canopy.position.set(0, 0.66, -2.35);
  jet.add(canopy);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.1, 3.5), airframe);
  sill.position.set(0, 0.44, -2.35); jet.add(sill);

  // LERX chines sweeping from the cockpit into the wing roots
  for (const sgn of [1, -1]) {
    const lerx = planform([[0.30 * sgn, -3.6], [1.52 * sgn, -1.3], [1.86 * sgn, 0.9], [1.30 * sgn, 2.4], [0.86 * sgn, 1.4], [0.62 * sgn, -1.6]], 0.07, planMat);
    lerx.position.y = 0.34;
    jet.add(lerx);
  }

  // main wings (trapezoid, dogtooth, slight dihedral) + wingtip Sidewinders
  for (const sgn of [1, -1]) {
    const wing = planform([[0.75 * sgn, 0.3], [3.35 * sgn, 1.72], [3.52 * sgn, 2.02], [5.95 * sgn, 3.05], [6.18 * sgn, 3.85], [6.02 * sgn, 4.62], [0.95 * sgn, 5.05]], 0.13, planMat);
    wing.position.y = -0.12;
    wing.rotation.z = sgn * -0.028;
    jet.add(wing);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.13, 1.7), darkMetal);
    rail.position.set(6.12 * sgn, -0.28, 3.8); jet.add(rail);
    const mis = new THREE.Group();
    const mbody = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.9, 10), new THREE.MeshStandardMaterial({ color: 0xc9ced4, roughness: 0.4, metalness: 0.3 }));
    mbody.rotation.x = Math.PI / 2; mis.add(mbody);
    const mnose = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.34, 10), darkMetal);
    mnose.rotation.x = -Math.PI / 2; mnose.position.z = -1.1; mis.add(mnose);
    for (let f = 0; f < 4; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, 0.3), darkMetal);
      fin.position.z = 0.78; fin.rotation.z = f * Math.PI / 2;
      fin.position.x = Math.sin(f * Math.PI / 2) * 0.14; fin.position.y = Math.cos(f * Math.PI / 2) * 0.14;
      mis.add(fin);
    }
    mis.position.set(6.12 * sgn, -0.42, 3.8);
    jet.add(mis);
  }

  // twin canted vertical tails (18 deg, as the Hornet wears them)
  for (const sgn of [1, -1]) {
    const sh = new THREE.Shape(); // authored in (x = -z aft, y = height)
    sh.moveTo(-3.15, 0); sh.lineTo(-4.05, 2.45); sh.lineTo(-5.35, 2.58); sh.lineTo(-6.35, 0.12); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.03, bevelSegments: 1 });
    geo.rotateY(Math.PI / 2); // local x -> world -z... gives (w -> x, h -> y, -u -> z): authored -z so z lands aft
    const u = geo.attributes.uv;
    for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 7 + 0.5, u.getY(i) / 3 + 0.06);
    const fin = new THREE.Mesh(geo, finMat);
    fin.position.set(1.52 * sgn, 0.55, 0);
    fin.rotation.z = sgn * -0.31;
    jet.add(fin);
  }

  // stabilators
  for (const sgn of [1, -1]) {
    const stab = planform([[0.95 * sgn, 5.15], [4.35 * sgn, 6.55], [4.5 * sgn, 7.5], [1.05 * sgn, 7.35]], 0.1, planMat);
    stab.position.y = 0.02;
    stab.rotation.z = sgn * 0.05;
    jet.add(stab);
  }

  // intakes: shoulder boxes under the LERX with near-black faces + fan discs
  for (const sgn of [1, -1]) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.8, 3.0), airframe);
    box.position.set(1.22 * sgn, -0.34, 1.35); jet.add(box);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.68), intakeMat);
    face.position.set(1.22 * sgn, -0.34, -0.16); face.rotation.y = Math.PI; jet.add(face);
    const fan = new THREE.Mesh(new THREE.CircleGeometry(0.24, 16), darkMetal);
    fan.position.set(1.22 * sgn, -0.34, -0.13); fan.rotation.y = Math.PI; jet.add(fan);
  }

  // twin exhaust nozzles: dark heat-tinted metal, petal ring, glowing-dark core
  for (const sgn of [1, -1]) {
    const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.40, 1.15, 18, 1, true), darkMetal);
    noz.rotation.x = Math.PI / 2;
    noz.position.set(0.46 * sgn, 0.10, 8.15); noz.material.side = THREE.DoubleSide;
    jet.add(noz);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.065, 8, 18), darkMetal);
    ring.position.set(0.46 * sgn, 0.10, 8.68); jet.add(ring);
    const core = new THREE.Mesh(new THREE.CircleGeometry(0.38, 18), nozzleInner);
    core.position.set(0.46 * sgn, 0.10, 8.30); jet.add(core);
  }

  // centerline drop tank (the over-ocean photos almost all wear one)
  const tank = new THREE.Group();
  const tc = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 2.7, 14), planMat);
  tc.rotation.x = Math.PI / 2; tank.add(tc);
  for (const e of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), planMat);
    cap.scale.z = 1.5; cap.position.z = e * 1.35; tank.add(cap);
  }
  tank.position.set(0, -1.02, 0.9);
  jet.add(tank);

  return jet;
}
