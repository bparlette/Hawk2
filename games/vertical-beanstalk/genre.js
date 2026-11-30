// BEANSTALK — climb the giant's beanstalk (Opus, Vertical Slate #12)
// Engine: ../vertical-engine. Each tier is a cloud layer; the centre aisle is the beanstalk itself (green treads,
// leaf arches) and the gate is a canopy of giant leaves.
// Signature mechanism: THE GOLDEN GOOSE — a goose flaps back and forth across the top of every layer laying golden
// eggs that tumble down the clouds. Catch them with the ball before they crack at the bottom. Hit the layer's egg
// quota and the leaf canopy peels open: climb the stalk to the next layer.
// Summit: THE GIANT'S CASTLE — strike the golden harp for HARP MULTIBALL (glissando).
import { resetBall, mainBall, onRide, openGate, beep, noiseHit, deckPainter, canvasBallMaterial, pips, tierTopY, TIER_H, PLAYFIELD_CX } from '../vertical-engine/src/kit.js';

const LAYERS = ['Cottage Garden', 'Morning Mist', 'Low Cumulus', 'Lark Heights', 'Rainbow Shelf', 'Thunderhead', 'Stratus Sea', 'Moon Ledge', 'Starfield Leaves', "THE GIANT'S CASTLE"];
const EGGS = 16, GOOSE_Y = 168;
const quota = (t) => 4 + t;
const S = {};
function reset() {
  Object.assign(S, { layer: 1, eggs: 0, layerEggs: 0, lives: 3, state: 'idle', timer: 0, gooseX: 286, gooseDir: 1, layT: 1, harp: false, endT: 0,
    log: { laid: 0, caught: 0, cracked: 0, layers: 0, tumbles: 0 } });
}
reset();
const pool = Array.from({ length: EGGS }, () => ({ on: false, x: 0, y: 0, vy: 0, vx: 0, spin: 0 }));

function startLayer(game) {
  const b = mainBall(game);
  resetBall(game, b, PLAYFIELD_CX + (Math.random() - 0.5) * 80, tierTopY(S.layer) + 560, 0, 150);
  S.layerEggs = 0; S.layT = 1;
  for (const e of pool) e.on = false;
  S.state = S.layer === 10 ? 'castle' : 'climb';
  game.showCallout(S.layer === 10 ? "THE GIANT'S CASTLE — STRIKE THE HARP" : `${LAYERS[S.layer - 1].toUpperCase()} · CATCH ${quota(S.layer)} EGGS`);
  game.refreshHUD();
}
function catchEgg(game, e) {
  e.on = false;
  S.eggs++; S.layerEggs++; S.log.caught++;
  game.addScore(Math.round(4000 * S.layer * game.multiplier));
  game.renderer.spawnSparks(e.x, e.y, '#facc15', 14, 240);
  game.renderer.spawnPopup(e.x, e.y - 20, `EGG ${S.layerEggs}/${quota(S.layer)}`, '#fde047');
  beep(game, [79 + (S.layerEggs % 5) * 2, 91], { type: 'triangle', step: 0.05, dur: 0.12, vol: 0.08 });
  if (S.layerEggs >= quota(S.layer) && S.state === 'climb') openCanopy(game);
  game.refreshHUD();
}
function openCanopy(game) {
  S.log.layers++;
  openGate(game, S.layer);
  game.showCallout('THE CANOPY OPENS — CLIMB THE STALK!');
  const b = mainBall(game);
  resetBall(game, b, PLAYFIELD_CX, tierTopY(S.layer) + 640, 0, -1500);
  b.rampCooldown = 0;
  for (const e of pool) e.on = false;
  S.state = 'stalk'; S.timer = 4;
}

const genre = {
  homage: false, cathedralDressing: false, noEngineSummit: true, quietGates: true,
  aisleStyle: { tread: [0x4d7c0f, 0x3f6212], runner: [0x65a30d, 0x84cc16], arch: '#86efac' },
  barrierLabel: () => (S.layer === 10 ? (S.harp ? 'HARP MULTIBALL!' : 'STRIKE THE GOLDEN HARP') : `LEAF CANOPY · EGGS ${S.layerEggs}/${quota(S.layer)}`),
  copy: {
    title: 'BEANSTALK — climb to the giant', heading: 'BEANSTALK', tag: 'TEN CLOUD LAYERS UP', eyebrow: '10-LAYER VERTICAL BEANSTALK', brandHtml: 'BEAN<br/>STALK',
    desc: 'A golden goose flaps across every cloud layer, dropping golden eggs. Catch them before they crack, fill the layer quota, and the giant leaf canopy peels open — climb the beanstalk up the centre to the next layer. At the top: the giant\'s castle and the golden harp.',
    play: 'PLANT THE BEAN', endHeading: 'BACK DOWN THE STALK', accent: '#84cc16',
  },
  themes: LAYERS.map((n, i) => ({ name: n, homage: 'Sky', barrierName: 'Leaf Canopy', palette: { primary: i === 9 ? '#facc15' : '#84cc16' } })),
  aisle: { label: 'THE BEANSTALK', color: '#86efac', glow: '#bbf7d0', minSpeed: 1400 },
  rewrite(msg) { if (/LAUNCHED INTO|BALL SAVER|HOLD SPACE|ORBS IN PLAY|DROPPED TO TIER|SKILL SHOT|SHATTERED|SEAL|GATE|^TIER \d+: |COMBO|SOLSTICE/.test(msg)) return null; return msg; },
  paintDeck(g, t, W, H) {
    const P = deckPainter(W, H);
    const skyTop = ['#93c5fd', '#a5b4fc', '#c4b5fd', '#f9a8d4', '#fbcfe8', '#64748b', '#818cf8', '#312e81', '#1e1b4b', '#fde68a'][t - 1];
    const skyBot = ['#bfdbfe', '#c7d2fe', '#ddd6fe', '#fce7f3', '#fdf2f8', '#94a3b8', '#a5b4fc', '#4338ca', '#312e81', '#fef3c7'][t - 1];
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, skyTop); gr.addColorStop(1, skyBot);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    let s = t * 91; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    if (t >= 8) for (let i = 0; i < 90; i++) P.circle(g, r() * 600, r() * 920, 1 + r() * 2, `rgba(255,255,255,${0.4 + r() * 0.6})`);
    // cloud banks
    for (let i = 0; i < 26; i++) { const cx = r() * 600, cy = 80 + r() * 800, rr = 30 + r() * 50; for (let k = 0; k < 4; k++) P.circle(g, cx + (k - 1.5) * rr * 0.6, cy + Math.sin(k) * 10, rr * (0.6 + r() * 0.4), `rgba(255,255,255,${0.35 + r() * 0.35})`); }
    // the stalk painted under the aisle + leaves
    for (let y = 0; y < 920; y += 6) P.circle(g, PLAYFIELD_CX + Math.sin(y / 40) * 10, y, 22, '#3f6212');
    for (let y = 60; y < 900; y += 90) { const sd = (y / 90) % 2 ? 1 : -1; P.poly(g, [[PLAYFIELD_CX, y], [PLAYFIELD_CX + sd * 90, y - 30], [PLAYFIELD_CX + sd * 120, y + 10], [PLAYFIELD_CX + sd * 40, y + 30]], '#65a30d', '#3f6212', 2); }
    P.text(g, LAYERS[t - 1].toUpperCase(), PLAYFIELD_CX, 300, 22, 'rgba(255,255,255,0.55)');
    if (t === 10) { P.rect(g, 140, 60, 290, 140, '#a8a29e'); for (let x = 140; x < 430; x += 30) P.rect(g, x, 40, 18, 22, '#a8a29e'); P.rect(g, 260, 120, 50, 80, '#422006'); }
    P.vignette(g, 0.22);
    return true;
  },
  patchMachine(m) {
    for (const bar of m.barriers) bar.hp = bar.maxHp = 9999;
    m.saverPosts.length = 0;
  },
  ballMaterial(THREE) {
    return canvasBallMaterial(THREE, (g, w, h) => {
      g.fillStyle = '#4ade80'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(20,83,45,${0.2 + Math.random() * 0.4})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, h * 0.2, w, 6);
    }, { rough: 0.35, emissive: 0x052e16 });
  },
  decorate(r, THREE, m, H) {
    const st = this._st = { dummy: new THREE.Object3D() };
    // golden eggs (pooled instanced)
    const eggs = new THREE.InstancedMesh(new THREE.SphereGeometry(7, 12, 10), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.85, roughness: 0.18, emissive: 0xa16207, emissiveIntensity: 0.6 }), EGGS);
    r.scene.add(eggs); st.eggs = eggs;
    // the goose
    const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
    const orange = new THREE.MeshStandardMaterial({ color: 0xf97316 });
    const goose = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(13, 12, 10), white); body.scale.set(1.4, 0.9, 1); body.position.y = 40;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(3, 4, 18, 8), white); neck.position.set(14, 52, 0); neck.rotation.z = -0.5;
    const head = new THREE.Mesh(new THREE.SphereGeometry(6, 10, 8), white); head.position.set(20, 62, 0);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(2.5, 8, 6), orange); beak.position.set(27, 61, 0); beak.rotation.z = -Math.PI / 2;
    const w1 = new THREE.Mesh(new THREE.PlaneGeometry(26, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc, side: THREE.DoubleSide })); w1.position.set(0, 46, 10);
    const w2 = w1.clone(); w2.position.z = -10;
    goose.add(body, neck, head, beak, w1, w2);
    r.scene.add(goose); st.goose = goose; st.w1 = w1; st.w2 = w2;
    // leaf canopies over every gate + big leaves flanking the stalk + cloud puffs
    const leafM = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, emissive: 0x1a2e05, side: THREE.DoubleSide, roughness: 0.6 });
    const leafG = new THREE.CircleGeometry(40, 10); leafG.scale(1.6, 0.7, 1);
    st.canopies = [];
    const puff = new THREE.SphereGeometry(20, 10, 8);
    const puffM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0x94a3b8, emissiveIntensity: 0.2 });
    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t);
      if (t < 10) {
        const cg = new THREE.Group(); cg.position.set(0, 40, top + 60);
        const leaves = [];
        for (let k = 0; k < 6; k++) { const L = new THREE.Mesh(leafG, leafM); L.position.set(-150 + k * 60, 0, 0); L.rotation.set(-1.1, 0, (k - 2.5) * 0.25); cg.add(L); leaves.push(L); }
        r.tierGroups[t].add(cg); st.canopies[t] = leaves;
      }
      const clouds = new THREE.InstancedMesh(puff, puffM, 30);
      for (let k = 0; k < 30; k++) { const side = k % 2 ? 1 : -1; st.dummy.position.set(side * (300 + (k % 4) * 12), 10 + (k % 3) * 12, top + 20 + (k >> 1) * 60); st.dummy.scale.set(1.6, 1, 1.3); st.dummy.updateMatrix(); clouds.setMatrixAt(k, st.dummy.matrix); }
      r.tierGroups[t].add(clouds);
    }
    // the giant's castle + golden harp on the summit
    const stone = new THREE.MeshStandardMaterial({ color: 0xa8a29e, roughness: 0.85 });
    const roof = new THREE.MeshStandardMaterial({ color: 0x7c3aed });
    const top10 = tierTopY(10);
    for (const [x, h] of [[-170, 160], [170, 160], [-90, 110], [90, 110]]) {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(22, 26, h, 10), stone); tw.position.set(x, h / 2, top10 + 40);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(30, 60, 10), roof); cone.position.set(x, h + 30, top10 + 40);
      r.tierGroups[10].add(tw, cone);
    }
    const wall = new THREE.Mesh(new THREE.BoxGeometry(320, 80, 20), stone); wall.position.set(0, 40, top10 + 40); r.tierGroups[10].add(wall);
    const gold = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2, emissive: 0x854d0e, emissiveIntensity: 0.5 });
    const harp = new THREE.Group();
    const arc = new THREE.Mesh(new THREE.TorusGeometry(30, 3, 8, 24, Math.PI * 1.2), gold); arc.position.y = 50;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(3, 4, 60, 8), gold); pillar.position.set(-26, 32, 0);
    harp.add(arc, pillar);
    for (let k = 0; k < 9; k++) { const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 20 + k * 3, 4), new THREE.MeshBasicMaterial({ color: 0xfef9c3 })); s2.position.set(-20 + k * 5, 30 + k * 1.5, 0); harp.add(s2); }
    const crown = m.bashToys.find((b) => b.triggersCrownMultiball);
    harp.position.set(crown ? crown.x - 300 : 0, 20, crown ? crown.y : top10 + 325);
    r.tierGroups[10].add(harp); st.harp = harp;
  },
  update(r, t) {
    const st = this._st; if (!st) return;
    for (let i = 0; i < EGGS; i++) {
      const e = pool[i];
      st.dummy.position.set(e.on ? e.x - 300 : 0, e.on ? 14 : -500, e.y);
      st.dummy.rotation.set(0, 0, e.spin); st.dummy.scale.set(1, 1.3, 1);
      st.dummy.updateMatrix(); st.eggs.setMatrixAt(i, st.dummy.matrix);
    }
    st.eggs.instanceMatrix.needsUpdate = true;
    const top = tierTopY(S.layer);
    st.goose.visible = S.state === 'climb';
    st.goose.position.set(S.gooseX - 300, 50 + Math.sin(t * 3) * 6, top + GOOSE_Y);
    st.goose.rotation.y = S.gooseDir > 0 ? 0 : Math.PI;
    const flap = Math.sin(t * 14) * 0.8;
    st.w1.rotation.x = -Math.PI / 2 + flap; st.w2.rotation.x = Math.PI / 2 - flap;
    for (let k = 1; k < 10; k++) { const L = st.canopies[k]; if (!L) continue; const open = k < S.layer || (k === S.layer && S.state === 'stalk'); L.forEach((leaf, i) => { leaf.rotation.x += ((open ? -0.1 : -1.1) - leaf.rotation.x) * 0.1; leaf.position.y += ((open ? 40 : 0) - leaf.position.y) * 0.1; leaf.position.x += ((open ? (-150 + i * 60) * 1.8 : -150 + i * 60) - leaf.position.x) * 0.1; }); }
    if (st.harp) st.harp.rotation.y = Math.sin(t * (S.harp ? 6 : 1)) * 0.4;
  },
  onStart(game) { reset(); startLayer(game); },
  tick(game, dt) {
    const b = mainBall(game);
    if (!b || S.state === 'idle' || S.state === 'done') return;
    if (S.harp) { S.endT += dt; if (S.endT > 9 && game.mode === 'playing') { S.state = 'done'; game.endGame(); } return; }
    const top = tierTopY(S.layer);
    if (S.state === 'stalk') {
      S.timer -= dt;
      if ((b.tier > S.layer && !onRide(b)) || (S.timer <= 0 && !onRide(b))) { S.layer++; startLayer(game); }
      return;
    }
    if (S.state === 'climb') {
      // the goose patrols and lays
      S.gooseX += S.gooseDir * (90 + S.layer * 8) * dt;
      if (S.gooseX > 470) S.gooseDir = -1; if (S.gooseX < 100) S.gooseDir = 1;
      S.layT -= dt;
      if (S.layT <= 0) {
        const e = pool.find((q) => !q.on);
        if (e) { Object.assign(e, { on: true, x: S.gooseX, y: top + GOOSE_Y + 10, vy: 60 + S.layer * 6, vx: (Math.random() - 0.5) * 40, spin: 0 }); S.log.laid++; beep(game, [84], { type: 'sine', dur: 0.06, vol: 0.05 }); }
        S.layT = Math.max(0.9, 2.0 - S.layer * 0.08);
      }
      for (const e of pool) {
        if (!e.on) continue;
        e.y += e.vy * dt; e.x += e.vx * dt; e.spin += dt * 3;
        if (Math.hypot(e.x - b.x, e.y - b.y) < 24) { catchEgg(game, e); continue; }
        if (e.y > top + 860) { e.on = false; S.log.cracked++; game.renderer.spawnSparks(e.x, e.y, '#fde047', 6, 120); game.renderer.spawnPopup(e.x, e.y - 10, 'CRACK', '#f59e0b'); }
      }
    }
    if (b.y > top + 890 && !onRide(b) && S.layer > 0) {
      if (S.layer > 1) {
        S.lives--; S.log.tumbles++;
        if (S.lives <= 0) { S.state = 'done'; game.showCallout(`TUMBLED FROM ${LAYERS[S.layer - 1].toUpperCase()}`); setTimeout(() => game.endGame(), 1300); return; }
        S.layerEggs = Math.max(0, S.layerEggs - 2);
        game.showCallout(`TUMBLE! −2 EGGS · ${S.lives} LEFT`);
      }
      resetBall(game, b, PLAYFIELD_CX, top + 560, 0, 120);
      game.refreshHUD();
    }
  },
  events: {
    onBashToy(game, toy) {
      if (S.layer !== 10 || !toy.triggersCrownMultiball || S.harp) return;
      S.harp = true;
      game.showCallout('HARP MULTIBALL!');
      game.triggerCrownMultiball();
      beep(game, [60, 64, 67, 72, 76, 79, 84, 88, 91, 96], { type: 'triangle', step: 0.05, dur: 0.5, vol: 0.08 }); // glissando
      game.renderer.spawnConfetti(PLAYFIELD_CX, toy.y, ['#facc15', '#86efac', '#ffffff'], 40);
    },
  },
  hud() { return `<b>${LAYERS[S.layer - 1].toUpperCase()}</b> · LAYER ${S.layer}/10 · ♥ ${pips(S.lives, 3)}<br/>🥚 ${S.layerEggs}/${S.layer < 10 ? quota(S.layer) : '—'} · TOTAL ${S.eggs}`; },
  endDesc() { return S.harp ? 'You reached the giant\'s castle and took the golden harp!' : `Fell back down from ${LAYERS[S.layer - 1]}.`; },
  endSummary() { return `GOLDEN EGGS: <strong>${S.eggs}</strong> · CRACKED: <strong>${S.log.cracked}</strong> · LAYERS: <strong>${S.log.layers}</strong>`; },
  qa() { return JSON.parse(JSON.stringify({ ...S, liveEggs: pool.filter((e) => e.on).length })); },
  proof: { S, pool, catchEgg, openCanopy, startLayer },
};
export default genre;
