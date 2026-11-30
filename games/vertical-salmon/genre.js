// SALMON RUN — leap the falls (Opus, Vertical Slate #10). Built to be clipped.
// Engine: ../vertical-engine. You are the salmon (a scaled ball with a flicking tail). Each tier is a river reach
// with a downstream current, rapids rocks, bug hatches and two bears on the banks; the gate is the rock ledge of a waterfall.
// Signature mechanism: THE LEAP — feed (bumpers/bugs/ramps) to fill STAMINA; that lights the LEAP POOL below the falls.
// The pool catches you; hold SPACE / HOLD LAUNCH to coil and release in the sweet spot. Clean leap = clear the falls
// (slow-mo ride up the chute to the next reach); too weak = fall back; too strong = smack the ledge. Bears swipe stamina away.
// Summit: the SPAWNING POOL — a whole run of salmon leaps around you.
import { resetBall, mainBall, onRide, openGate, beep, noiseHit, deckPainter, canvasBallMaterial, pips, tierTopY, TIER_H, PLAYFIELD_CX } from '../vertical-engine/src/kit.js';

const POOL_Y = 652, POOL_R = 44, SWEET = [0.62, 0.95], CURRENT = 55;
const REACH = ['Estuary', 'Lower Rapids', 'Cedar Bend', 'Otter Run', 'Bear Falls', 'Granite Steps', 'Mist Chute', 'Eagle Gorge', 'Glacier Stair', 'THE SPAWNING POOL'];
const S = {};
function reset() {
  Object.assign(S, { reach: 1, stamina: 0, lives: 3, state: 'idle', timer: 0, held: false, charging: false, charge: 0, holdT: 0, spawned: false, endT: 0,
    log: { leaps: 0, clean: 0, short: 0, smack: 0, swipes: 0, feeds: 0, reaches: 0, bestCharge: 0 } });
}
reset();
const ready = () => S.stamina >= 100;

function feed(game, n, x, y) {
  if (S.state !== 'swim' || S.stamina >= 100) return;
  S.stamina = Math.min(100, S.stamina + n); S.log.feeds++;
  if (S.stamina >= 100) { game.showCallout('STAMINA FULL — HIT THE LEAP POOL'); beep(game, [67, 74, 79], { type: 'triangle', step: 0.07, dur: 0.14, vol: 0.08 }); }
  game.refreshHUD();
}
function leap(game, c) {
  const b = mainBall(game);
  const top = tierTopY(S.reach);
  S.held = false; S.log.leaps++; S.log.bestCharge = Math.max(S.log.bestCharge, +c.toFixed(2));
  game.renderer.spawnSparks(PLAYFIELD_CX, top + POOL_Y, '#e0f2fe', 26, 320);
  noiseHit(game, { dur: 0.5, vol: 0.25, freq: 1400, q: 0.5 }); // splash
  if (c >= SWEET[0] && c <= SWEET[1]) {
    S.log.clean++;
    game.showCallout(c > 0.85 ? 'PERFECT LEAP!' : 'CLEAN LEAP!');
    openGate(game, S.reach);
    S.stamina = 0;
    resetBall(game, b, PLAYFIELD_CX, top + POOL_Y - 30, 0, -1500);
    b.rampCooldown = 0;
    S.state = 'leaping'; S.timer = 4;
    game.addScore(Math.round(30000 * S.reach * game.multiplier * (c > 0.85 ? 1.5 : 1)));
  } else if (c < SWEET[0]) {
    S.log.short++;
    game.showCallout('TOO SHORT — SWEPT BACK');
    S.stamina = Math.max(0, S.stamina - 40);
    resetBall(game, b, PLAYFIELD_CX + (Math.random() - 0.5) * 80, top + 420, (Math.random() - 0.5) * 200, 260);
    S.state = 'swim';
  } else {
    S.log.smack++;
    game.showCallout('SMACKED THE LEDGE!');
    game.renderer.addShake(7);
    S.stamina = Math.max(0, S.stamina - 40);
    resetBall(game, b, PLAYFIELD_CX + (Math.random() < 0.5 ? -90 : 90), top + 180, (Math.random() - 0.5) * 500, 420);
    S.state = 'swim';
  }
  game.refreshHUD();
}
function startReach(game) {
  const b = mainBall(game);
  resetBall(game, b, PLAYFIELD_CX + (Math.random() - 0.5) * 60, tierTopY(S.reach) + 540, 0, 140);
  S.state = S.reach === 10 ? 'spawn' : 'swim';
  S.stamina = 0;
  if (S.reach === 10) { S.spawned = true; game.showCallout('THE SPAWNING POOL!'); game.triggerCrownMultiball(); }
  else game.showCallout(`${REACH[S.reach - 1].toUpperCase()}`);
  game.refreshHUD();
}

const genre = {
  homage: false, cathedralDressing: false, noEngineSummit: true, quietGates: true,
  barrierLabel: () => (S.reach === 10 ? 'HOME WATERS' : S.held ? 'LEAP! HOLD & RELEASE' : ready() ? 'LEAP POOL OPEN' : `STAMINA ${S.stamina}/100`),
  copy: {
    title: 'SALMON RUN — leap the falls', heading: 'SALMON RUN', tag: 'TEN WATERFALLS TO HOME', eyebrow: '10-TIER VERTICAL RIVER', brandHtml: 'SALMON<br/>RUN',
    desc: 'You are the salmon. Feed on the rapids to fill your stamina, dodge the bears, then drop into the leap pool under the falls. Hold SPACE (or HOLD LAUNCH) to coil and let go in the sweet spot — clear the ledge and ride the falls up to the next reach. Ten waterfalls to the spawning pool.',
    play: 'SWIM UPSTREAM', endHeading: 'THE RUN IS OVER', accent: '#38bdf8',
  },
  themes: REACH.map((n, i) => ({ name: n, homage: 'River', barrierName: 'Falls Ledge', palette: { primary: i === 9 ? '#f472b6' : '#38bdf8' } })),
  aisle: { label: 'THE FALLS', color: '#e0f2fe', glow: '#bae6fd', minSpeed: 1400 },
  rewrite(msg) { if (/LAUNCHED INTO|BALL SAVER|HOLD SPACE|ORBS IN PLAY|DROPPED TO TIER|SKILL SHOT|SHATTERED|SEAL|GATE|^TIER \d+: |COMBO|MULTIBALL/.test(msg)) return null; return msg; },
  paintDeck(g, t, W, H) {
    const P = deckPainter(W, H);
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, t === 10 ? '#0e7490' : '#0c4a6e'); gr.addColorStop(1, t === 10 ? '#155e75' : '#075985');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // banks
    P.poly(g, [[0, 0], [60, 0], [40, 300], [70, 600], [45, 920], [0, 920]], '#3f6212');
    P.poly(g, [[600, 0], [520, 0], [545, 320], [515, 640], [540, 920], [600, 920]], '#3f6212');
    P.poly(g, [[0, 0], [40, 0], [25, 300], [50, 600], [30, 920], [0, 920]], '#57534e');
    // current streaks
    let s = t * 77; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 120; i++) { const x = 70 + r() * 450, y = r() * 900; P.line(g, x, y, x + (r() - 0.5) * 8, y + 30 + r() * 40, `rgba(224,242,254,${0.08 + r() * 0.18})`, 1 + r() * 2); }
    // rapids rocks
    for (let i = 0; i < 9; i++) P.circle(g, 90 + r() * 400, 250 + r() * 380, 10 + r() * 14, '#64748b', '#334155', 2);
    // waterfall foam at the ledge + the leap pool
    P.rect(g, 60, 40, 460, 70, 'rgba(255,255,255,0.55)');
    for (let x = 64; x < 520; x += 9) P.line(g, x, 40, x + 2, 120 + r() * 30, 'rgba(255,255,255,0.7)', 2);
    P.circle(g, PLAYFIELD_CX, POOL_Y, POOL_R + 14, 'rgba(14,116,144,0.9)', '#bae6fd', 3);
    P.circle(g, PLAYFIELD_CX, POOL_Y, POOL_R - 10, null, 'rgba(186,230,253,0.6)', 2);
    P.text(g, t === 10 ? 'HOME' : 'LEAP', PLAYFIELD_CX, POOL_Y, 18, '#e0f2fe');
    P.text(g, REACH[t - 1].toUpperCase(), PLAYFIELD_CX, 160, 22, 'rgba(255,255,255,0.35)');
    if (t === 10) for (let i = 0; i < 40; i++) P.circle(g, 100 + r() * 400, 200 + r() * 500, 3 + r() * 4, 'rgba(251,146,60,0.6)'); // eggs
    P.vignette(g, 0.35);
    return true;
  },
  patchMachine(m, H) {
    for (let t = 1; t <= 9; t++) {
      const top = H.tierTopY(t);
      // two bears on the banks: physics bash toys that lunge inward to swipe
      for (const side of [-1, 1]) m.bashToys.push({ id: `bear_${t}_${side}`, tier: t, kind: 'bear', noMesh: true, side, baseX: side < 0 ? 96 : 476, x: side < 0 ? 96 : 476, y: top + 430 + side * 40, r: 26, hits: 0, hitsNeeded: 999, recoil: 0, score: 100, color: '#78350f', ring: '#fde68a', label: 'SWIPE' });
    }
    for (const bar of m.barriers) bar.hp = bar.maxHp = 9999;
    m.saverPosts.length = 0;
  },
  ballMaterial(THREE) {
    return canvasBallMaterial(THREE, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#94a3b8'); gr.addColorStop(0.45, '#e2e8f0'); gr.addColorStop(0.55, '#fb7185'); gr.addColorStop(1, '#f1f5f9');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(71,85,105,0.35)'; g.lineWidth = 1;
      for (let y = 6; y < h; y += 9) for (let x = (y / 9) % 2 ? 0 : 6; x < w; x += 12) { g.beginPath(); g.arc(x, y, 6, 0, Math.PI); g.stroke(); }
      g.fillStyle = '#0f172a'; for (let i = 0; i < 30; i++) g.fillRect(Math.random() * w, Math.random() * h * 0.4, 2, 2);
    }, { metal: 0.45, rough: 0.25 });
  },
  decorate(r, THREE, m, H) {
    const st = this._st = { bears: [], falls: [] };
    // salmon tail + dorsal fin riding on the ball
    const fishM = new THREE.MeshStandardMaterial({ color: 0xfb7185, metalness: 0.4, roughness: 0.3, side: THREE.DoubleSide });
    const tail = new THREE.Group();
    const fin = new THREE.Mesh(new THREE.ConeGeometry(9, 18, 4), fishM); fin.rotation.z = Math.PI / 2; fin.scale.set(1, 1, 0.25); fin.position.x = -18;
    const dorsal = new THREE.Mesh(new THREE.ConeGeometry(4, 9, 4), fishM); dorsal.position.set(0, 12, 0); dorsal.scale.set(1, 1, 0.3);
    tail.add(fin, dorsal);
    r.scene.add(tail);
    st.tail = tail; st.fin = fin;
    // bears
    const fur = new THREE.MeshStandardMaterial({ color: 0x5b3a1e, roughness: 0.95 });
    const snout = new THREE.MeshStandardMaterial({ color: 0xc8a27a });
    for (const toy of m.bashToys.filter((b) => b.kind === 'bear')) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.SphereGeometry(18, 12, 10), fur); body.scale.set(1, 1.2, 0.9); body.position.y = 22;
      const head = new THREE.Mesh(new THREE.SphereGeometry(11, 12, 10), fur); head.position.set(0, 46, 6);
      const mz = new THREE.Mesh(new THREE.SphereGeometry(5, 8, 6), snout); mz.position.set(0, 44, 16);
      for (const sx of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 6), fur); ear.position.set(sx * 8, 55, 4); g.add(ear); }
      const arm = new THREE.Group(); arm.position.set(-toy.side * 14, 34, 4);
      const armM = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5.5, 26, 8), fur); armM.position.y = -10; arm.add(armM);
      const paw = new THREE.Mesh(new THREE.SphereGeometry(6, 8, 6), fur); paw.position.y = -24; arm.add(paw);
      g.add(body, head, mz, arm);
      g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(22, 0), new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.9 })); rock.scale.set(1.3, 0.5, 1.1); rock.position.y = 2;
      g.add(rock);
      r.tierGroups[toy.tier].add(g);
      st.bears.push({ g, arm, toy });
    }
    // waterfall curtain at every ledge (animated texture), pines on the banks
    const c = document.createElement('canvas'); c.width = 64; c.height = 128;
    const gg = c.getContext('2d'); gg.fillStyle = 'rgba(186,230,253,0.5)'; gg.fillRect(0, 0, 64, 128);
    for (let i = 0; i < 60; i++) { gg.fillStyle = `rgba(255,255,255,${0.3 + Math.random() * 0.6})`; gg.fillRect(Math.random() * 64, Math.random() * 128, 1 + Math.random() * 2, 10 + Math.random() * 30); }
    const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(5, 1);
    const fallM = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide });
    st.fallTex = tex;
    const pine = new THREE.ConeGeometry(14, 46, 7);
    const pineM = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.9 });
    const dummy = new THREE.Object3D();
    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t);
      const fall = new THREE.Mesh(new THREE.PlaneGeometry(440, 64), fallM);
      fall.position.set(0, 32, top + 70); fall.rotation.x = -0.5;
      r.tierGroups[t].add(fall);
      const pines = new THREE.InstancedMesh(pine, pineM, 24);
      for (let k = 0; k < 24; k++) { const side = k % 2 ? 1 : -1; dummy.position.set(side * (300 + (k % 3) * 10), 23, top + 30 + (k >> 1) * 76); dummy.scale.setScalar(0.8 + ((k * 37) % 10) / 20); dummy.updateMatrix(); pines.setMatrixAt(k, dummy.matrix); }
      r.tierGroups[t].add(pines);
    }
    // spawning pool school: 40 jumping salmon (only animated at the summit)
    const school = new THREE.InstancedMesh(new THREE.SphereGeometry(5, 8, 6), new THREE.MeshStandardMaterial({ color: 0xfb7185, metalness: 0.4, roughness: 0.3, emissive: 0x7f1d1d }), 40);
    school.visible = false; r.tierGroups[10].add(school);
    st.school = school; st.dummy = dummy;
  },
  update(r, t) {
    const st = this._st; if (!st) return;
    const b = r.phys.balls[0];
    if (b) {
      const sp = Math.hypot(b.vx, b.vy) || 1;
      const elev = 12 + Math.max(0, b.z) * 44 + (b.loopLift || 0);
      st.tail.position.set(b.x - 300, elev, b.y);
      st.tail.rotation.y = Math.atan2(-b.vy / sp, b.vx / sp) + Math.PI;
      st.fin.rotation.y = Math.sin(t * 14) * 0.5;
    }
    st.fallTex.offset.y = -t * 1.4;
    for (const be of st.bears) {
      be.g.position.set(be.toy.x - 300, 0, be.toy.y);
      be.g.rotation.y = -be.toy.side * 0.6;
      be.arm.rotation.z = be.toy.side * (be.toy.swipe || 0) * 1.6;
    }
    if (S.spawned) {
      st.school.visible = true;
      const top = tierTopY(10);
      for (let k = 0; k < 40; k++) {
        const ph = (t * 1.3 + k * 0.37) % 1;
        st.dummy.position.set(-220 + (k * 53) % 440, 10 + Math.sin(ph * Math.PI) * 60, top + 160 + (k * 97) % 560);
        st.dummy.scale.set(2.2, 1, 1); st.dummy.rotation.set(0, k, ph * 2 - 1);
        st.dummy.updateMatrix(); st.school.setMatrixAt(k, st.dummy.matrix);
      }
      st.school.instanceMatrix.needsUpdate = true;
    }
  },
  onStart(game) { reset(); startReach(game); },
  tick(game, dt) {
    const b = mainBall(game);
    if (!b || S.state === 'idle' || S.state === 'done') return;
    if (S.state === 'spawn') { S.endT += dt; if (S.endT > 9 && game.mode === 'playing') { S.state = 'done'; game.endGame(); } return; }
    const top = tierTopY(S.reach);
    const ph = game.physics;
    // bears lunge toward the ball when it swims close, then retreat
    for (const toy of game.machine.bashToys) {
      if (toy.kind !== 'bear' || toy.tier !== S.reach) continue;
      const near = Math.abs(b.y - toy.y) < 120 && Math.abs(b.x - toy.baseX) < 200;
      toy.swipe = Math.max(0, (toy.swipe || 0) + (near ? dt * 3 : -dt * 2));
      toy.swipe = Math.min(1, toy.swipe);
      toy.x = toy.baseX - toy.side * toy.swipe * 70;
    }
    if (S.state === 'leaping') {
      S.timer -= dt;
      if (b.tier > S.reach && !onRide(b) && b.y < top - 120) { S.reach++; S.log.reaches++; startReach(game); return; }
      if (S.timer <= 0 && !onRide(b)) { S.reach++; S.log.reaches++; startReach(game); }
      return;
    }
    // leap pool: catches a stamina-full salmon; hold & release the plunger to leap
    const inPool = Math.hypot(b.x - PLAYFIELD_CX, b.y - (top + POOL_Y)) < POOL_R && !onRide(b);
    if (!S.held && ready() && inPool && S.state === 'swim') { S.held = true; S.holdT = 0; S.charge = 0; game.showCallout('HOLD SPACE — RELEASE IN THE SWEET SPOT'); beep(game, [79], { type: 'triangle', dur: 0.1, vol: 0.08 }); }
    if (S.held) {
      S.holdT += dt;
      resetBall(game, b, PLAYFIELD_CX + Math.sin(ph.time * 9) * 3, top + POOL_Y, 0, 0);
      if (ph.plungerCharging) { S.charging = true; S.charge = ph.plungerCharge; }
      else if (S.charging) { S.charging = false; leap(game, S.charge); return; }
      if (S.holdT > 7 && !S.charging) { S.held = false; game.showCallout('THE CURRENT TOOK YOU'); resetBall(game, b, PLAYFIELD_CX, top + 700, 0, 200); }
      if ((S.holdT * 10 | 0) !== S._c) { S._c = S.holdT * 10 | 0; game.refreshHUD(); }
      return;
    }
    // downstream current (not on rides)
    if (!onRide(b) && !b.inPlunger) b.vy += CURRENT * dt;
    // fighting upstream builds stamina too
    if (S.state === 'swim' && b.vy < -260 && !onRide(b) && S.stamina < 100) { S.stamina = Math.min(100, S.stamina + 14 * dt); if (S.stamina >= 100) feed(game, 0); }
    // swept off the bottom of the reach: back into the reach (no life lost on reach 1; later reaches cost a life)
    if (b.y > top + 890 && !onRide(b)) {
      if (S.reach > 1) { S.lives--; if (S.lives <= 0) { S.state = 'done'; game.showCallout(`THE RIVER WON AT ${REACH[S.reach - 1].toUpperCase()}`); setTimeout(() => game.endGame(), 1300); return; } game.showCallout(`SWEPT DOWNSTREAM · ${S.lives} LEFT`); }
      resetBall(game, b, PLAYFIELD_CX, top + 560, 0, 120);
    }
  },
  events: {
    onBumperHit(game, bmp) { feed(game, 18); },
    onTargetHit(game, tg) { feed(game, 25); },
    onRollover(game) { feed(game, 20); },
    onSpinnerTick(game) { feed(game, 2); },
    onRampComplete(game, ramp) { if (!ramp.naveAisle) feed(game, 40); },
    onDropTarget(game) { feed(game, 20); },
    onBashToy(game, toy, ball) {
      if (toy.kind !== 'bear') return;
      S.log.swipes++;
      S.stamina = Math.max(0, S.stamina - 25);
      game.renderer.spawnPopup(toy.x, toy.y - 40, 'SWIPED! −25', '#fbbf24', true);
      noiseHit(game, { dur: 0.25, vol: 0.3, freq: 220, q: 1 });
      game.refreshHUD();
    },
  },
  hud() {
    const bar = '▰'.repeat(Math.round(S.stamina / 10)) + '▱'.repeat(10 - Math.round(S.stamina / 10));
    const ch = S.held ? `<br/>LEAP ${'█'.repeat(Math.round(S.charge * 10))}${'░'.repeat(10 - Math.round(S.charge * 10))} ${S.charge >= SWEET[0] && S.charge <= SWEET[1] ? '<b>NOW!</b>' : ''}` : '';
    return `<b>${REACH[S.reach - 1].toUpperCase()}</b> · FALLS ${S.reach}/10 · ♥ ${pips(S.lives, 3)}<br/>STAMINA ${bar}${ch}`;
  },
  endDesc() { return S.spawned ? 'Home. You made it to the spawning pool.' : `Swept away at ${REACH[S.reach - 1]}.`; },
  endSummary() { return `LEAPS: <strong>${S.log.leaps}</strong> · CLEAN: <strong>${S.log.clean}</strong> · BEAR SWIPES: <strong>${S.log.swipes}</strong>`; },
  qa() { return JSON.parse(JSON.stringify(S)); },
  proof: { S, leap, startReach, feed },
};
export default genre;
