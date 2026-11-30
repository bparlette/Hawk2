// DRAGON'S HOARD ESCAPE — climb out before it wakes (Opus, Vertical Slate #18)
// Engine: ../vertical-engine. You stole the hoard. Tiers = the dungeon levels between the dragon's lair and daylight.
// Grab LOOT (bumpers are treasure chests, targets are gem sconces, drop banks are coin stacks); the loot quota lifts
// each tier's portcullis (the gate) and the centre aisle becomes the escape stair.
// Signature mechanism: THE WAKING DRAGON — its fire line rises from below like lava. GREED feeds its wrath: every coin
// you grab speeds it up. It also breathes FIRE JETS up a lane: the floor glows (telegraph), then a pillar of flame —
// get caught and you drop loot. If the fire line reaches you, you lose a life.
// Summit: DAYLIGHT — out into the sun with the hoard (gold multiball).
import { resetBall, mainBall, onRide, openGate, beep, noiseHit, deckPainter, canvasBallMaterial, pips, tierTopY, TIER_H, PLAYFIELD_CX } from '../vertical-engine/src/kit.js';

const LEVELS = ["The Dragon's Lair", 'Bone Pit', 'Molten Forge', 'Crypt Hall', 'Guardroom', 'Flooded Cistern', 'Great Stair', 'Armoury', 'Gatehouse', 'DAYLIGHT'];
const quota = (t) => 900 + t * 300;
const S = {};
function reset() {
  Object.assign(S, { level: 1, loot: 0, levelLoot: 0, lives: 3, wrath: 0, fire: 0, state: 'idle', timer: 0, levelT: 0, jet: null, jetT: 6, free: false, endT: 0,
    log: { grabs: 0, scorched: 0, burns: 0, levels: 0, jets: 0, dodged: 0 } });
}
reset();

function startLevel(game) {
  const b = mainBall(game);
  resetBall(game, b, PLAYFIELD_CX + (Math.random() - 0.5) * 60, tierTopY(S.level) + 600, 0, 140);
  S.levelLoot = 0; S.fire = 0; S.levelT = 0; S.jet = null; S.jetT = 5;
  S.state = S.level === 10 ? 'daylight' : 'loot';
  if (S.level === 10) { S.free = true; game.showCallout('DAYLIGHT! FREE WITH THE HOARD'); game.triggerCrownMultiball(); game.renderer.spawnConfetti(PLAYFIELD_CX, tierTopY(10) + 400, ['#facc15', '#fde68a', '#ffffff'], 50); game.renderer.beamSurge(1); }
  else game.showCallout(`${LEVELS[S.level - 1].toUpperCase()} · GRAB ${quota(S.level)} GOLD`);
  game.refreshHUD();
}
function grab(game, n, x, y) {
  if (S.state !== 'loot') return;
  S.loot += n; S.levelLoot += n; S.log.grabs++;
  S.wrath = Math.min(100, S.wrath + n / 90); // greed wakes the dragon
  game.addScore(Math.round(n * 10 * game.multiplier));
  if (x !== undefined) game.renderer.spawnSparks(x, y, '#facc15', 8, 200);
  beep(game, [88 + (S.log.grabs % 4)], { type: 'square', dur: 0.05, vol: 0.04 });
  if (S.levelLoot >= quota(S.level)) {
    S.log.levels++;
    openGate(game, S.level);
    S.state = 'escape';
    game.showCallout('PORTCULLIS UP — TAKE THE STAIR!');
    beep(game, [55, 62, 67], { type: 'sawtooth', step: 0.12, dur: 0.25, vol: 0.06 });
  }
  game.refreshHUD();
}
function burn(game) {
  S.log.burns++; S.lives--;
  game.renderer.addShake(10);
  noiseHit(game, { dur: 1.2, vol: 0.3, freq: 160, q: 0.6 });
  if (S.lives <= 0) { S.state = 'done'; game.showCallout(`THE DRAGON TOOK YOU IN ${LEVELS[S.level - 1].toUpperCase()}`); setTimeout(() => game.endGame(), 1300); return; }
  S.fire = 0; S.levelLoot = Math.max(0, S.levelLoot - 300);
  const b = mainBall(game);
  resetBall(game, b, PLAYFIELD_CX, tierTopY(S.level) + 520, 0, 120);
  game.showCallout(`BURNED! −300 GOLD · ${S.lives} LEFT`);
}

const genre = {
  homage: false, cathedralDressing: false, noEngineSummit: true, quietGates: true, sunbeams: false,
  lights: { hemi: ['#fed7aa', '#1c0a02', 0.7], sun: ['#fdba74', 1.8], rim: ['#f97316', 0.8], clear: '#0c0402', fog: '#0c0402' },
  deckLight: { lit: [0xffffff, 0x3a2414, 0.55], unlit: [0x8a8079, 0x140c08, 0.25] },
  aisleStyle: { tread: [0x57534e, 0x44403c], runner: [0x7f1d1d, 0x991b1b], arch: '#f97316' },
  barrierLabel: () => (S.level === 10 ? 'DAYLIGHT' : S.state === 'escape' ? 'PORTCULLIS UP' : `PORTCULLIS · ${Math.min(S.levelLoot, quota(S.level))}/${quota(S.level)} GOLD`),
  copy: {
    title: "DRAGON'S HOARD ESCAPE", heading: "DRAGON'S HOARD", tag: 'NINE LEVELS TO DAYLIGHT', eyebrow: '10-LEVEL VERTICAL DUNGEON', brandHtml: "DRAGON'S<br/>HOARD",
    desc: 'You stole the treasure. Grab enough gold on each level to lift the portcullis and run the stair — but greed wakes the dragon. Its fire rises beneath you faster with every coin, and it breathes jets of flame up the lanes. Get out into the daylight with the hoard.',
    play: 'GRAB THE GOLD', endHeading: 'THE ESCAPE ENDS', accent: '#f97316',
  },
  themes: LEVELS.map((n, i) => ({ name: n, homage: 'Dungeon', barrierName: 'Portcullis', palette: { primary: i === 9 ? '#fde047' : '#f97316' } })),
  aisle: { label: 'ESCAPE STAIR', color: '#fdba74', glow: '#fed7aa' },
  rewrite(msg) { if (/LAUNCHED INTO|BALL SAVER|HOLD SPACE|ORBS IN PLAY|DROPPED TO TIER|SKILL SHOT|SHATTERED|SEAL|GATE|^TIER \d+: |COMBO|SOLSTICE|MULTIBALL/.test(msg)) return null; return msg; },
  paintDeck(g, t, W, H) {
    const P = deckPainter(W, H);
    if (t === 10) {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7dd3fc'); gr.addColorStop(0.5, '#bbf7d0'); gr.addColorStop(1, '#4d7c0f');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      P.circle(g, 470, 120, 60, '#fde047');
      for (let i = 0; i < 30; i++) P.circle(g, (i * 97) % 600, 700 + (i * 53) % 220, 6, '#facc15');
      P.text(g, 'DAYLIGHT', PLAYFIELD_CX, 420, 40, '#ffffff');
      P.vignette(g, 0.15);
      return true;
    }
    // flagstones with mortar, scorch marks, scattered coins
    P.rect(g, 0, 0, 600, 920, '#2a2420');
    for (let y = 0; y < 920; y += 40) for (let x = (y / 40) % 2 ? -30 : 0; x < 600; x += 60) { P.rect(g, x + 2, y + 2, 56, 36, ['#3b332d', '#352d28', '#40372f', '#2f2823'][((x + y) / 20) % 4 | 0]); }
    let s = t * 211; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 16; i++) P.circle(g, r() * 600, 200 + r() * 700, 18 + r() * 40, `rgba(0,0,0,${0.2 + r() * 0.25})`);
    for (let i = 0; i < 40; i++) P.circle(g, 60 + r() * 480, 100 + r() * 760, 3 + r() * 3, `rgba(250,204,21,${0.5 + r() * 0.5})`);
    // lava glow from below
    const lg = g.createLinearGradient(0, H * 0.82, 0, H); lg.addColorStop(0, 'rgba(249,115,22,0)'); lg.addColorStop(1, `rgba(249,115,22,${0.15 + (10 - t) * 0.03})`);
    g.fillStyle = lg; g.fillRect(0, H * 0.82, W, H * 0.18);
    P.text(g, LEVELS[t - 1].toUpperCase(), PLAYFIELD_CX, 200, 22, 'rgba(253,186,116,0.4)');
    P.vignette(g, 0.55);
    return true;
  },
  patchMachine(m) {
    for (const bar of m.barriers) bar.hp = bar.maxHp = 9999;
    m.saverPosts.length = 0;
    for (const bm of m.bumpers) { bm.chest = true; bm.noMesh = true; }
  },
  ballMaterial(THREE) {
    return canvasBallMaterial(THREE, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fde68a'); gr.addColorStop(0.5, '#f59e0b'); gr.addColorStop(1, '#92400e');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(120,53,15,0.6)'; g.lineWidth = 2; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 8, h); g.stroke(); }
    }, { metal: 0.95, rough: 0.2, emissive: 0x3b1d00 });
  },
  decorate(r, THREE, m, H) {
    const st = this._st = { chests: [], dummy: new THREE.Object3D() };
    const wood = new THREE.MeshStandardMaterial({ color: 0x6b3f1d, roughness: 0.8 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.25, emissive: 0x854d0e, emissiveIntensity: 0.5 });
    for (const bm of m.bumpers.filter((b) => b.chest)) {
      const g = new THREE.Group();
      const box = new THREE.Mesh(new THREE.BoxGeometry(34, 18, 24), wood); box.position.y = 9;
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 34, 10, 1, false, 0, Math.PI), wood); lid.rotation.z = Math.PI / 2; lid.position.y = 18;
      const band = new THREE.Mesh(new THREE.BoxGeometry(36, 3, 26), gold); band.position.y = 12;
      const pile = new THREE.Mesh(new THREE.SphereGeometry(10, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), gold); pile.position.y = 22; pile.scale.set(1.3, 0.6, 1);
      g.add(box, lid, band, pile);
      g.position.set(bm.x - 300, 0, bm.y);
      r.tierGroups[bm.tier].add(g);
      st.chests.push({ g, lid, bm });
    }
    // portcullis bars at every gate (lift when open)
    const iron = new THREE.MeshStandardMaterial({ color: 0x3f3f46, metalness: 0.8, roughness: 0.5 });
    st.gates = [];
    for (let t = 1; t <= 9; t++) {
      const pg = new THREE.Group(); pg.position.set(0, 0, tierTopY(t) + 56);
      for (let k = -6; k <= 6; k++) { const bar = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 70, 6), iron); bar.position.set(k * 20, 35, 0); pg.add(bar); }
      for (const y of [12, 40, 66]) { const cb = new THREE.Mesh(new THREE.BoxGeometry(260, 3, 3), iron); cb.position.set(0, y, 0); pg.add(cb); }
      r.tierGroups[t].add(pg); st.gates[t] = pg;
    }
    // torches along the walls
    const flameM = new THREE.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    st.torches = [];
    for (let t = 1; t <= 9; t++) for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(5, 16, 6), flameM); f.position.set(sx * 292, 60, tierTopY(t) + 200 + k * 260);
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 20, 5), wood); stick.position.set(sx * 292, 44, tierTopY(t) + 200 + k * 260);
      r.tierGroups[t].add(f, stick); st.torches.push(f);
    }
    // the fire line (rising), its flame crest, and the dragon's head beneath
    const fire = new THREE.Group();
    const mass = new THREE.Mesh(new THREE.PlaneGeometry(600, 900), new THREE.MeshBasicMaterial({ color: 0xc2410c, transparent: true, opacity: 0.88 }));
    mass.rotation.x = -Math.PI / 2; mass.position.set(0, 8, 450);
    const crest = new THREE.InstancedMesh(new THREE.ConeGeometry(9, 28, 6), flameM, 50);
    fire.add(mass, crest); r.scene.add(fire); st.fire = fire; st.crest = crest;
    const scale = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.5, metalness: 0.3, emissive: 0x052e16 });
    const head = new THREE.Group();
    const skull = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 12), scale); skull.scale.set(1.2, 0.8, 1.6);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(60, 14, 70), scale); jaw.position.set(0, -24, 30);
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(7, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfde047 })); eye.position.set(sx * 22, 14, 44); head.add(eye);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(7, 40, 8), new THREE.MeshStandardMaterial({ color: 0xe7e5e4 })); horn.position.set(sx * 28, 32, -10); horn.rotation.set(-0.8, 0, sx * -0.4); head.add(horn);
    }
    head.add(skull, jaw);
    head.rotation.x = -0.5;
    fire.add(head); head.position.set(0, -10, 90); st.head = head;
    // fire jet pillar + telegraph strip (one, reused)
    st.jetStrip = new THREE.Mesh(new THREE.PlaneGeometry(70, 900), new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.25, depthWrite: false, blending: THREE.AdditiveBlending }));
    st.jetStrip.rotation.x = -Math.PI / 2; r.scene.add(st.jetStrip);
    st.jetPillar = new THREE.Mesh(new THREE.CylinderGeometry(30, 40, 900, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffa94d, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    st.jetPillar.rotation.x = Math.PI / 2; r.scene.add(st.jetPillar);
  },
  update(r, t) {
    const st = this._st; if (!st) return;
    for (const c of st.chests) { c.g.position.set(c.bm.x - 300, 0, c.bm.y); c.lid.rotation.x = (c.bm.hit || 0) * -1.2; }
    for (let k = 1; k <= 9; k++) { const open = k < S.level || (k === S.level && S.state === 'escape'); st.gates[k].position.y += ((open ? 80 : 0) - st.gates[k].position.y) * 0.08; }
    for (let i = 0; i < st.torches.length; i++) st.torches[i].scale.set(1, 0.8 + 0.25 * Math.sin(t * 13 + i), 1);
    const top = tierTopY(S.level);
    st.fire.visible = S.state === 'loot' || S.state === 'escape';
    st.fire.position.set(0, 0, top + TIER_H + S.fire);
    for (let k = 0; k < 50; k++) { st.dummy.position.set(-295 + k * 12, 14 + Math.abs(Math.sin(t * 7 + k * 1.7)) * 10, 2); st.dummy.scale.set(1, 0.7 + Math.abs(Math.sin(t * 9 + k)) * 0.8, 1); st.dummy.updateMatrix(); st.crest.setMatrixAt(k, st.dummy.matrix); }
    st.crest.instanceMatrix.needsUpdate = true;
    st.head.rotation.y = Math.sin(t * 0.7) * 0.4;
    st.head.position.y = -10 + S.wrath * 0.3;
    const j = S.jet;
    st.jetStrip.visible = !!(j && j.phase === 'warn');
    st.jetPillar.visible = !!(j && j.phase === 'fire');
    if (j) { st.jetStrip.position.set(j.x - 300, 1.5, top + 450); st.jetStrip.material.opacity = 0.15 + 0.2 * Math.abs(Math.sin(t * 12)); st.jetPillar.position.set(j.x - 300, 40, top + 450); st.jetPillar.scale.set(1 + Math.sin(t * 30) * 0.08, 1, 1); }
  },
  onStart(game) { reset(); startLevel(game); },
  tick(game, dt) {
    const b = mainBall(game);
    if (!b || S.state === 'idle' || S.state === 'done') return;
    if (S.free) { S.endT += dt; if (S.endT > 9 && game.mode === 'playing') { S.state = 'done'; game.endGame(); } return; }
    const top = tierTopY(S.level);
    S.levelT += dt;
    if (S.state === 'escape' && b.tier > S.level && !onRide(b)) { S.level++; startLevel(game); return; }
    // the fire line: wrath (greed) + time drive it up
    S.wrath = Math.min(100, S.wrath + dt * 0.4);
    S.fire -= (1.2 + S.wrath * 0.035 + S.levelT * 0.03) * dt;
    const fy = top + TIER_H + S.fire;
    if (fy < top + 800 && b.y > fy && !onRide(b)) return burn(game);
    // fire jets: telegraph then pillar up a lane
    S.jetT -= dt;
    if (!S.jet && S.jetT <= 0) { S.jet = { x: 90 + Math.random() * 400, phase: 'warn', t: 1.2 }; S.log.jets++; noiseHit(game, { dur: 1.2, vol: 0.08, freq: 120, q: 0.5 }); }
    if (S.jet) {
      S.jet.t -= dt;
      if (S.jet.phase === 'warn' && S.jet.t <= 0) { S.jet.phase = 'fire'; S.jet.t = 0.8; S.jet.hit = false; noiseHit(game, { dur: 0.8, vol: 0.3, freq: 260, q: 0.4 }); }
      else if (S.jet.phase === 'fire') {
        if (!S.jet.hit && Math.abs(b.x - S.jet.x) < 36 && !onRide(b)) {
          S.jet.hit = true; S.log.scorched++;
          const lost = Math.min(S.levelLoot, 150); S.levelLoot -= lost; S.loot -= lost;
          b.vx += (b.x < S.jet.x ? -1 : 1) * 600; b.vy -= 200;
          game.renderer.spawnPopup(b.x, b.y - 20, `SCORCHED −${lost}`, '#f97316', true);
          game.renderer.spawnSparks(b.x, b.y, '#f97316', 20, 280);
        }
        if (S.jet.t <= 0) { if (!S.jet.hit) S.log.dodged++; S.jet = null; S.jetT = Math.max(2.5, 7 - S.wrath * 0.04); }
      }
    }
    if (b.y > top + 890 && !onRide(b)) resetBall(game, b, PLAYFIELD_CX, top + 560, 0, 100);
    if ((S.levelT * 4 | 0) !== S._q) { S._q = S.levelT * 4 | 0; game.refreshHUD(); }
  },
  events: {
    onBumperHit(game, bmp) { if (bmp.chest) grab(game, 60, bmp.x, bmp.y); },
    onTargetHit(game, tg) { grab(game, 120, tg.x, tg.y); },
    onDropTarget(game, t) { grab(game, 90); },
    onBashToy(game, toy) { grab(game, 200, toy.x, toy.y); },
    onSpinnerTick(game) { grab(game, 8); },
    onRampComplete(game, ramp) { if (!ramp.naveAisle) grab(game, 150); },
    onRollover(game, ro) { grab(game, 40, ro.x, ro.y); },
  },
  hud() {
    const w = '▮'.repeat(Math.round(S.wrath / 10)) + '▯'.repeat(10 - Math.round(S.wrath / 10));
    return `<b>${LEVELS[S.level - 1].toUpperCase()}</b> · ♥ ${pips(S.lives, 3)}<br/>🪙 ${S.loot} · LEVEL ${Math.min(S.levelLoot, quota(S.level))}/${quota(S.level)} · WRATH <b>${w}</b>`;
  },
  endDesc() { return S.free ? `Out into the daylight with ${S.loot} gold.` : `Burned in ${LEVELS[S.level - 1]} with ${S.loot} gold.`; },
  endSummary() { return `GOLD: <strong>${S.loot}</strong> · JETS DODGED: <strong>${S.log.dodged}</strong> · SCORCHED: <strong>${S.log.scorched}</strong>`; },
  qa() { return JSON.parse(JSON.stringify(S)); },
  proof: { S, grab, burn, startLevel },
};
export default genre;
