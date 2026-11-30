// 1 vs 1000 — Vertical Zombie Escape (Opus, Vertical Slate #8)
// Engine: ../vertical-engine. Tiers = floors of a dark office tower; the stairwell gate opens when the floor's
// kill quota is met. The horde pours DOWN each floor in waves (a pool of moving zombie "bumpers"); the ball
// smashes them and the flippers are BARRICADE STRIKES that flatten anything near the tips.
// Signature mechanism: THE HORDE TIDE — a rising mass of the dead climbs up from below; it creeps faster the longer
// you stall, kills shove it back, breaches surge it up, and if it overruns the ball you lose a life.
// Kill counter runs to 1000 across nine floors + the roof. Summit: the rooftop helicopter EXTRACTION.
import { resetBall, mainBall, onRide, openGate, beep, noiseHit, deckPainter, canvasBallMaterial, pips, tierTopY, TIER_H, PLAYFIELD_CX } from '../vertical-engine/src/kit.js';

const POOL = 28;
const QUOTA = [0, 60, 80, 90, 100, 110, 120, 130, 140, 150, 20]; // index = floor; sums to 1000
const BARRICADE_Y = 770;
const S = {};
function reset() {
  Object.assign(S, { floor: 1, kills: 0, floorKills: 0, lives: 3, state: 'idle', timer: 0, spawnT: 0, floorT: 0, tide: 0, breaches: 0, escaped: false, endT: 0,
    log: { ballKills: 0, strikeKills: 0, breaches: 0, overruns: 0, floorsCleared: 0, maxWave: 0, tideMinGap: 9999 } });
}
reset();

let Z = [];
function zombiesOf(game) { if (!Z.length) Z = game.machine.bumpers.filter((b) => b.zombie); return Z; }

function spawn(game, z) {
  const top = tierTopY(S.floor);
  z.tier = S.floor;
  z.x = 70 + Math.random() * 430;
  z.y = top + 110 + Math.random() * 60;
  z.vy = 26 + S.floor * 5 + Math.random() * 18;
  z.wob = Math.random() * 6.28;
  z.off = false;
  z.hp = 1;
}
function kill(game, z, how) {
  if (z.off) return;
  z.off = true;
  S.kills++; S.floorKills++;
  if (how === 'ball') S.log.ballKills++; else S.log.strikeKills++;
  S.tide = Math.min(S.tide + 12, 0); // shove the tide back
  game.addScore(Math.round(250 * game.multiplier * (1 + S.floor * 0.2)));
  game.renderer.spawnSparks(z.x, z.y, '#84cc16', 10, 220);
  game.renderer.spawnRing(z.x, z.y, 30, '#a3e635', 2);
  noiseHit(game, { dur: 0.12, vol: 0.18, freq: 180 + Math.random() * 120, q: 1.5 });
  if (S.kills % 100 === 0) { game.showCallout(`${S.kills} DOWN`); beep(game, [60, 67, 72], { type: 'square', step: 0.08, dur: 0.12, vol: 0.07 }); }
  if (S.floor < 10 && S.floorKills >= QUOTA[S.floor] && S.state === 'fight') stairwell(game);
  if (S.floor === 10 && S.floorKills >= QUOTA[10] && S.state === 'fight') { S.state = 'heli'; game.showCallout('THE HELICOPTER IS DOWN — GET TO IT!'); }
  game.refreshHUD();
}
function stairwell(game) {
  S.log.floorsCleared++;
  openGate(game, S.floor);
  const b = mainBall(game);
  resetBall(game, b, PLAYFIELD_CX, tierTopY(S.floor) + 200, 0, -950);
  game.showCallout(`FLOOR ${S.floor} CLEARED — STAIRWELL!`);
  for (const z of Z) z.off = true;
  S.state = 'climb'; S.timer = 0.7;
}
function startFloor(game) {
  S.floorKills = 0; S.floorT = 0; S.tide = 0; S.spawnT = 0;
  const b = mainBall(game);
  resetBall(game, b, PLAYFIELD_CX, tierTopY(S.floor) + 560, (Math.random() - 0.5) * 200, 200);
  S.state = 'fight';
  game.showCallout(S.floor === 10 ? 'ROOFTOP — CLEAR THE PAD' : `FLOOR ${S.floor} · ${QUOTA[S.floor]} TO CLEAR`);
  game.refreshHUD();
}
function overrun(game) {
  S.log.overruns++; S.lives--;
  game.renderer.addShake(10);
  beep(game, [45, 40, 36], { type: 'sawtooth', step: 0.15, dur: 0.3, vol: 0.08 });
  if (S.lives <= 0) { S.state = 'done'; game.showCallout(`OVERRUN ON FLOOR ${S.floor} · ${S.kills} KILLS`); setTimeout(() => game.endGame(), 1400); return; }
  S.tide = 0;
  const b = mainBall(game);
  resetBall(game, b, PLAYFIELD_CX, tierTopY(S.floor) + 520, 0, 160);
  game.showCallout(`OVERRUN! ${S.lives} ${S.lives > 1 ? 'LIVES' : 'LIFE'} LEFT`);
}

const genre = {
  homage: false, cathedralDressing: false, noEngineSummit: true, quietGates: true, sunbeams: false,
  lights: { hemi: ['#d9f99d', '#0a0f05', 0.55], sun: ['#ecfccb', 1.5], rim: ['#84cc16', 0.5], clear: '#050805', fog: '#050805' },
  barrierLabel: () => (S.floor === 10 ? (S.state === 'heli' ? 'HELICOPTER WAITING' : `ROOF · ${Math.max(0, QUOTA[10] - S.floorKills)} TO CLEAR`) : `STAIRWELL · ${Math.max(0, QUOTA[S.floor] - S.floorKills)} TO CLEAR`),
  copy: {
    title: '1 vs 1000 — Vertical Zombie Escape', heading: '1 vs 1000', tag: 'NINE FLOORS · ONE ROOF · A THOUSAND DEAD', eyebrow: '10-FLOOR VERTICAL ESCAPE', brandHtml: '1 vs<br/>1000',
    desc: 'The horde pours down every floor. Smash them with the ball, flatten the ones at the barricade with flipper strikes, and hit the kill quota to open the stairwell. Stall and the tide of the dead rises beneath you. A thousand kills gets you to the roof — and the last helicopter out.',
    play: 'BREAK OUT', endHeading: 'THE END?', accent: '#84cc16',
  },
  themes: Array.from({ length: 10 }, (_, i) => ({ name: i < 9 ? `Floor ${i + 1}` : 'The Roof', homage: 'Escape', barrierName: 'Stairwell', palette: { primary: i === 9 ? '#f97316' : '#84cc16' } })),
  aisle: { label: 'STAIRWELL SPRINT', color: '#e5e7eb', glow: '#a3e635' },
  rewrite(msg) { if (/LAUNCHED INTO|BALL SAVER|HOLD SPACE|ORBS IN PLAY|DROPPED TO TIER|SKILL SHOT|SHATTERED|SEAL|GATE|^TIER \d+: |COMBO/.test(msg)) return null; return msg; },
  paintDeck(g, t, W, H) {
    const P = deckPainter(W, H);
    if (t === 10) {
      P.rect(g, 0, 0, 600, 920, '#3f3f46');
      for (let i = 0; i < 40; i++) P.rect(g, (i * 37) % 600, (i * 91) % 920, 60, 2, 'rgba(0,0,0,0.25)');
      P.circle(g, PLAYFIELD_CX, 330, 120, '#52525b', '#facc15', 6);
      P.text(g, 'H', PLAYFIELD_CX, 330, 150, '#facc15');
      P.text(g, 'ROOF · EXTRACTION', PLAYFIELD_CX, 560, 26, '#f97316');
    } else {
      // office floor: carpet tiles, cubicle outlines, desks, emergency signage
      for (let y = 0; y < 920; y += 46) for (let x = 0; x < 600; x += 46) P.rect(g, x, y, 45, 45, ((x + y) / 46) % 2 ? '#3a3f45' : '#353a40');
      for (const [x, y, w, h] of [[50, 230, 120, 80], [400, 230, 120, 80], [60, 420, 90, 110], [430, 420, 90, 110], [60, 610, 110, 70], [410, 610, 110, 70]]) {
        g.strokeStyle = 'rgba(148,163,184,0.5)'; g.lineWidth = 3 * P.sx; g.strokeRect(P.X(x), P.Y(y), P.X(w), P.Y(h));
        P.rect(g, x + 10, y + 10, w * 0.45, h * 0.35, '#5b4636');
      }
      // hazard stripes at the barricade line
      for (let x = 30; x < 545; x += 26) P.poly(g, [[x, BARRICADE_Y], [x + 13, BARRICADE_Y], [x + 23, BARRICADE_Y + 14], [x + 10, BARRICADE_Y + 14]], '#facc15');
      P.rect(g, 0, 0, 600, 80, '#1c1917');
      P.text(g, `FLOOR ${t}`, PLAYFIELD_CX, 40, 30, '#a3e635');
      P.text(g, 'EXIT ▲', PLAYFIELD_CX, 118, 18, '#22c55e');
      // grime + scuffs (no gore)
      for (let i = 0; i < 26; i++) P.circle(g, (i * 113) % 560 + 20, (i * 197) % 880 + 20, 10 + (i % 5) * 6, 'rgba(20,30,10,0.25)');
    }
    P.noise(g, 0.06);
    P.vignette(g, 0.45);
    return true;
  },
  patchMachine(m, H) {
    // the horde pool: moving zombie bumpers (physics), drawn as shambling figures in update()
    for (let i = 0; i < POOL; i++) m.bumpers.push({ zombie: true, noMesh: true, off: true, x: 100, y: 100, r: 15, tier: 1, color: '#65a30d', ring: '#a3e635', brass: '#3f6212', score: 100, hit: 0, kick: 520 });
    for (const bar of m.barriers) bar.hp = bar.maxHp = 9999;
    m.saverPosts.length = 0;
    // the helicopter on the roof is the crown bash toy, moved onto the pad
    const crown = m.bashToys.find((b) => b.triggersCrownMultiball);
    if (crown) { crown.noMesh = true; crown.y = H.tierTopY(10) + 330; crown.r = 34; crown.heli = true; }
  },
  ballMaterial(THREE) {
    return canvasBallMaterial(THREE, (g, w, h) => {
      g.fillStyle = '#d4d4d8'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ef4444'; g.fillRect(0, h * 0.42, w, h * 0.16);
      g.fillStyle = '#18181b'; for (let i = 0; i < 8; i++) g.fillRect(i * 32 + 4, h * 0.2, 6, h * 0.6);
    }, { metal: 0.7, rough: 0.3 });
  },
  decorate(r, THREE, m, H) {
    const st = this._st = { figs: [], tide: null, rotor: null };
    const skin = new THREE.MeshStandardMaterial({ color: 0x84a96a, roughness: 0.8 });
    const shirts = [0x57534e, 0x1e3a8a, 0x7f1d1d, 0x3f3f46, 0x065f46].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }));
    const eye = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const torsoG = new THREE.CylinderGeometry(5, 6.5, 16, 6), headG = new THREE.SphereGeometry(5, 8, 6), armG = new THREE.CylinderGeometry(1.6, 1.6, 14, 5), legG = new THREE.CylinderGeometry(2.2, 2, 12, 5), eyeG = new THREE.SphereGeometry(0.9, 4, 3);
    for (let i = 0; i < POOL; i++) {
      const g = new THREE.Group();
      const torso = new THREE.Mesh(torsoG, shirts[i % shirts.length]); torso.position.y = 18;
      const head = new THREE.Mesh(headG, skin); head.position.set(0, 30, 2); head.rotation.z = 0.3;
      const l1 = new THREE.Mesh(legG, shirts[(i + 2) % shirts.length]); l1.position.set(-3, 6, 0);
      const l2 = new THREE.Mesh(legG, shirts[(i + 2) % shirts.length]); l2.position.set(3, 6, 0);
      const a1 = new THREE.Mesh(armG, skin); a1.position.set(-6, 24, 7); a1.rotation.x = Math.PI / 2.3;
      const a2 = new THREE.Mesh(armG, skin); a2.position.set(6, 24, 7); a2.rotation.x = Math.PI / 2.1;
      const e1 = new THREE.Mesh(eyeG, eye); e1.position.set(-1.8, 31, 6.4);
      const e2 = new THREE.Mesh(eyeG, eye); e2.position.set(1.8, 31, 6.4);
      g.add(torso, head, l1, l2, a1, a2, e1, e2);
      g.visible = false;
      g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      r.scene.add(g);
      st.figs.push({ g, l1, l2, a1, a2 });
    }
    // the horde tide: dark mass + instanced heads, follows S.tide
    const tide = new THREE.Group();
    const mass = new THREE.Mesh(new THREE.PlaneGeometry(600, 900), new THREE.MeshStandardMaterial({ color: 0x1a2e05, emissive: 0x3f6212, emissiveIntensity: 0.25, transparent: true, opacity: 0.92 }));
    mass.rotation.x = -Math.PI / 2; mass.position.set(0, 9, 450);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(600, 30), new THREE.MeshBasicMaterial({ color: 0xbef264, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.set(0, 10, 4);
    const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(6, 7, 5), skin, 60);
    tide.add(mass, glow, heads);
    r.scene.add(tide);
    st.tide = tide; st.heads = heads; st.dummy = new THREE.Object3D();
    // night windows along both outer walls (lit panes flicker)
    const pane = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const lit = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    for (let t = 1; t <= 10; t++) for (const sx of [-1, 1]) for (let k = 0; k < 7; k++) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1, 40), (k + t) % 3 ? pane : lit);
      w.scale.x = 60; w.position.set(sx * 303, 40, tierTopY(t) + 80 + k * 120); w.rotation.y = sx * Math.PI / 2;
      r.tierGroups[t].add(w);
    }
    // barricades (visual only) behind the flippers on every floor
    const wood = new THREE.MeshStandardMaterial({ color: 0x7c4a1e, roughness: 0.9 });
    for (let t = 1; t <= 9; t++) for (const [x, rot] of [[110, 0.2], [460, -0.2]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(70, 8, 6), wood); p.position.set(H.to3X(x), 10, tierTopY(t) + BARRICADE_Y + 8); p.rotation.y = rot; r.tierGroups[t].add(p); }
    // rooftop helicopter on the pad (the crown bash toy is its hitbox)
    const heli = new THREE.Group();
    const bodyM = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 });
    const cab = new THREE.Mesh(new THREE.SphereGeometry(26, 16, 12), bodyM); cab.scale.set(1, 0.75, 1.4); cab.position.y = 30;
    const glass = new THREE.Mesh(new THREE.SphereGeometry(18, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.6 })); glass.position.set(0, 36, 18); glass.rotation.x = -0.5;
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(3, 6, 70, 8), bodyM); tail.rotation.x = Math.PI / 2; tail.position.set(0, 34, -60);
    const skids = new THREE.Mesh(new THREE.BoxGeometry(50, 3, 60), new THREE.MeshStandardMaterial({ color: 0x0f172a })); skids.position.y = 6;
    const rotor = new THREE.Group(); rotor.position.y = 56;
    for (let k = 0; k < 2; k++) { const blade = new THREE.Mesh(new THREE.BoxGeometry(150, 1.5, 6), new THREE.MeshStandardMaterial({ color: 0x111827 })); blade.rotation.y = k * Math.PI / 2; rotor.add(blade); }
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(3, 8, 6), new THREE.MeshBasicMaterial({ color: 0xef4444 })); beacon.position.set(0, 50, -20);
    heli.add(cab, glass, tail, skids, rotor, beacon);
    heli.position.set(0, 0, tierTopY(10) + 330);
    r.tierGroups[10].add(heli);
    st.rotor = rotor; st.heli = heli; st.beacon = beacon;
  },
  update(r, t) {
    const st = this._st; if (!st) return;
    const zl = Z.length ? Z : r.m.bumpers.filter((b) => b.zombie);
    for (let i = 0; i < st.figs.length; i++) {
      const f = st.figs[i], z = zl[i];
      if (!z || z.off) { f.g.visible = false; continue; }
      f.g.visible = true;
      f.g.position.set(z.x - 300, 0, z.y);
      f.g.rotation.y = Math.PI + Math.sin(t * 2 + z.wob) * 0.4;
      const s = Math.sin(t * 6 + z.wob);
      f.l1.rotation.x = s * 0.5; f.l2.rotation.x = -s * 0.5;
      f.a1.rotation.z = 0.2 + s * 0.15; f.a2.rotation.z = -0.2 - s * 0.15;
    }
    // tide line position (world y = floor bottom + S.tide; S.tide <= 0 rises up the floor)
    const ty = tierTopY(S.floor) + TIER_H + S.tide;
    st.tide.visible = S.state === 'fight' && S.floor < 10;
    st.tide.position.set(0, 0, ty);
    for (let k = 0; k < 60; k++) {
      st.dummy.position.set(-290 + k * 9.8, 10 + Math.abs(Math.sin(t * 5 + k)) * 6, 2 + (k % 3) * 6);
      st.dummy.updateMatrix();
      st.heads.setMatrixAt(k, st.dummy.matrix);
    }
    st.heads.instanceMatrix.needsUpdate = true;
    st.rotor.rotation.y = t * (S.state === 'heli' || S.escaped ? 30 : 2);
    st.beacon.visible = Math.sin(t * 8) > 0;
    if (S.escaped) st.heli.position.y = Math.min(400, st.heli.position.y + 1.2);
  },
  onStart(game) { reset(); Z = game.machine.bumpers.filter((b) => b.zombie); for (const z of Z) z.off = true; startFloor(game); },
  tick(game, dt) {
    const b = mainBall(game);
    if (!b || S.state === 'idle' || S.state === 'done') return;
    if (S.escaped) { S.endT += dt; if (S.endT > 8 && game.mode === 'playing') { S.state = 'done'; game.endGame(); } return; }
    if (S.state === 'climb') { S.timer -= dt; if (S.timer <= 0) { S.floor++; startFloor(game); } return; }
    const top = tierTopY(S.floor);
    S.floorT += dt;
    // spawn waves: faster on higher floors and the longer you take
    S.spawnT -= dt;
    const live = Z.reduce((n, z) => n + (z.off ? 0 : 1), 0);
    S.log.maxWave = Math.max(S.log.maxWave, live);
    if (S.spawnT <= 0 && S.state === 'fight') {
      const n = Math.min(POOL - live, 2 + Math.floor(S.floor / 2));
      let k = 0;
      for (const z of Z) { if (k >= n) break; if (z.off) { spawn(game, z); k++; } }
      S.spawnT = Math.max(0.8, 2.6 - S.floor * 0.15 - S.floorT * 0.01);
    }
    // shamble down; breach at the barricade
    for (const z of Z) {
      if (z.off) continue;
      z.y += z.vy * dt;
      z.x += Math.sin(game.physics.time * 1.7 + z.wob) * 12 * dt;
      if (z.y > top + BARRICADE_Y) { z.off = true; S.breaches++; S.log.breaches++; S.tide -= 6; game.renderer.spawnPopup(z.x, top + BARRICADE_Y - 10, 'BREACH!', '#f87171'); noiseHit(game, { dur: 0.3, vol: 0.12, freq: 120, q: 0.8 }); }
    }
    // horde tide rises from below (faster the longer you stall on a floor)
    if (S.floor < 10) {
      S.tide -= (1.0 + S.floorT * 0.05) * dt; // ~40 s of pure stalling reaches the flippers
      const tideY = top + TIER_H + S.tide;
      if (!onRide(b)) S.log.tideMinGap = Math.min(S.log.tideMinGap, Math.round(tideY - b.y));
      // only a risen tide (above the flipper line) can overrun you; a plain drain just costs time
      if (tideY < top + 800 && b.y > tideY && !onRide(b)) return overrun(game);
    }
    // ball fell off the bottom of the floor: back to the stairwell landing (costs nothing but time)
    if (b.y > top + 890 && !onRide(b)) resetBall(game, b, PLAYFIELD_CX, top + 540, 0, 100);
    if (S.state === 'heli' && b.tier === 10 && Math.hypot(b.x - PLAYFIELD_CX, b.y - (top + 330)) < 60) genre.events.onBashToy(game, { heli: true });
    if ((S.floorT * 4 | 0) !== S._q) { S._q = S.floorT * 4 | 0; game.refreshHUD(); }
  },
  events: {
    onBumperHit(game, bmp) { if (bmp.zombie) kill(game, bmp, 'ball'); },
    onFlipper(game, side, up) {
      if (!up || S.state !== 'fight') return;
      // barricade strike: flatten zombies near the flipper tips on this floor
      const top = tierTopY(S.floor);
      const fx = side === 'left' || side === 0 ? 230 : 342;
      let hits = 0;
      for (const z of Z) if (!z.off && z.y > top + 560 && Math.abs(z.x - fx) < 120) { kill(game, z, 'strike'); hits++; }
      if (hits) game.renderer.spawnPopup(fx, top + 720, `STRIKE ×${hits}`, '#fde047');
    },
    onBashToy(game, toy) {
      if (!(toy.heli || toy.triggersCrownMultiball) || S.escaped) return;
      if (S.state !== 'heli') { game.showCallout(`CLEAR THE PAD FIRST · ${Math.max(0, QUOTA[10] - S.floorKills)} LEFT`); return; }
      S.escaped = true;
      for (const z of Z) z.off = true;
      game.showCallout(`EXTRACTION! ${S.kills} KILLS`);
      game.triggerCrownMultiball();
      game.renderer.spawnConfetti(PLAYFIELD_CX, tierTopY(10) + 330, ['#f97316', '#facc15', '#ffffff'], 40);
    },
  },
  hud() { return `<b>☠ ${S.kills} / 1000</b> · ${S.floor < 10 ? 'FLOOR ' + S.floor : 'ROOF'}<br/>CLEAR ${S.floorKills}/${QUOTA[S.floor]} · ♥ ${pips(S.lives, 3)} · TIDE ${Math.round(-S.tide)}`; },
  endDesc() { return S.escaped ? `Extracted from the roof with ${S.kills} kills.` : `Overrun on floor ${S.floor} after ${S.kills} kills.`; },
  endSummary() { return `KILLS: <strong>${S.kills}</strong> · FLOORS: <strong>${S.log.floorsCleared}</strong> · BREACHES: <strong>${S.log.breaches}</strong>`; },
  qa() { return JSON.parse(JSON.stringify({ ...S, live: Z.filter((z) => !z.off).length })); },
  proof: { S, kill, stairwell, startFloor, overrun, Z: () => Z },
};
export default genre;
