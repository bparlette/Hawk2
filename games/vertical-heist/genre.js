// SKYSCRAPER HEIST — up the tower at night (Opus, Vertical Slate #14)
// Engine: ../vertical-engine. Tiers = floors; the gate is each floor's security door, unlocked by 3 KEYCARDS.
// Signature mechanism: LASER GRIDS — timed red beams pulse across every floor on staggered rhythms. Live beams
// block the ball (it bounces back) and spike the ALARM; dark beams let you slip through. Full alarm = LOCKDOWN
// (life lost, keycards reset). The centre aisle is the elevator shaft once the door is open.
// Summit: THE VAULT — crack it for a LOOT multiball, then the parachute-drop getaway.
import { resetBall, mainBall, onRide, openGate, beep, noiseHit, deckPainter, canvasBallMaterial, pips, tierTopY, PLAYFIELD_CX } from '../vertical-engine/src/kit.js';

const FLOORS = ['Lobby', 'Mail Room', 'Server Farm', 'Trading Floor', 'R&D Lab', 'Archives', 'Art Gallery', 'Executive Suite', 'Penthouse', 'THE VAULT'];
const SPOTS = [[110, 262], [470, 262], [118, 560], [458, 560]];
const BEAMS = [{ y: 330, on: 1.4, off: 1.1, ph: 0 }, { y: 470, on: 1.2, off: 1.3, ph: 0.9 }, { y: 640, on: 1.0, off: 1.6, ph: 1.7 }];
const S = {};
function reset() {
  Object.assign(S, { floor: 1, cards: 0, lives: 3, alarm: 0, state: 'idle', timer: 0, laserT: 0, loot: false, chute: false, endT: 0, keys: [],
    log: { cards: 0, laserHits: 0, slipThroughs: 0, lockdowns: 0, floors: 0 } });
}
reset();
const beamOn = (bm) => ((S.laserT + bm.ph) % (bm.on + bm.off)) < bm.on;
const beamsFor = (f) => (f >= 10 ? BEAMS : BEAMS.slice(0, Math.min(3, 1 + Math.floor((f + 1) / 3))));

function placeCards() {
  const pick = SPOTS.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  S.keys = pick.map(([x, y]) => ({ x, y, on: true }));
}
function startFloor(game) {
  const b = mainBall(game);
  resetBall(game, b, PLAYFIELD_CX + (Math.random() - 0.5) * 60, tierTopY(S.floor) + 700, 0, 120);
  S.cards = 0; S.alarm = 0;
  if (S.floor < 10) placeCards(); else S.keys = [];
  S.state = S.floor === 10 ? 'vault' : 'sneak';
  game.showCallout(S.floor === 10 ? 'THE VAULT — CRACK IT' : `${FLOORS[S.floor - 1].toUpperCase()} · 3 KEYCARDS`);
  game.refreshHUD();
}
function lockdown(game) {
  S.log.lockdowns++; S.lives--;
  noiseHit(game, { dur: 0.8, vol: 0.2, freq: 900, q: 6 });
  if (S.lives <= 0) { S.state = 'done'; game.showCallout(`BUSTED ON ${FLOORS[S.floor - 1].toUpperCase()}`); setTimeout(() => game.endGame(), 1300); return; }
  game.showCallout(`LOCKDOWN! ${S.lives} ${S.lives > 1 ? 'LIVES' : 'LIFE'} LEFT`);
  startFloor(game);
}

const genre = {
  homage: false, cathedralDressing: false, noEngineSummit: true, quietGates: true, sunbeams: false,
  lights: { hemi: ['#bfdbfe', '#020617', 0.55], sun: ['#e0e7ff', 1.6], rim: ['#38bdf8', 0.7], clear: '#020617', fog: '#020617' },
  aisleStyle: { tread: [0x1f2937, 0x111827], runner: [0x0ea5e9, 0x0284c7], arch: '#38bdf8' },
  barrierLabel: () => (S.floor === 10 ? (S.loot ? 'LOOT RUN!' : 'VAULT DOOR · HIT IT') : S.cards >= 3 ? 'DOOR UNLOCKED' : `SECURITY DOOR · CARDS ${S.cards}/3`),
  copy: {
    title: 'SKYSCRAPER HEIST — up the tower at night', heading: 'SKYSCRAPER HEIST', tag: 'TEN FLOORS · ONE VAULT', eyebrow: '10-FLOOR VERTICAL HEIST', brandHtml: 'SKY<br/>HEIST',
    desc: 'Every floor is locked behind a security door. Grab three keycards, slip through the laser grids while they blink off — touch a live beam and the alarm climbs. Max alarm means lockdown. Ride the elevator shaft up to the vault, crack it, grab the loot and leap off the roof.',
    play: 'START THE JOB', endHeading: 'THE JOB IS OVER', accent: '#ef4444',
  },
  themes: FLOORS.map((n, i) => ({ name: n, homage: 'Tower', barrierName: 'Security Door', palette: { primary: i === 9 ? '#facc15' : '#0ea5e9' } })),
  aisle: { label: 'ELEVATOR SHAFT', color: '#38bdf8', glow: '#7dd3fc' },
  rewrite(msg) { if (/LAUNCHED INTO|BALL SAVER|HOLD SPACE|ORBS IN PLAY|DROPPED TO TIER|SKILL SHOT|SHATTERED|SEAL|GATE|^TIER \d+: |COMBO|SOLSTICE/.test(msg)) return null; return msg; },
  paintDeck(g, t, W, H) {
    const P = deckPainter(W, H);
    // polished night floor with reflections, grid seams, neon trim
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, t === 10 ? '#1c1917' : '#0f172a'); gr.addColorStop(1, t === 10 ? '#292524' : '#1e293b');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let x = 0; x < 600; x += 60) P.line(g, x, 0, x, 920, 'rgba(148,163,184,0.12)', 1);
    for (let y = 0; y < 920; y += 60) P.line(g, 0, y, 600, y, 'rgba(148,163,184,0.12)', 1);
    for (let i = 0; i < 9; i++) P.rect(g, 80 + i * 50, 0, 18, 920, 'rgba(56,189,248,0.03)');
    if (t === 10) {
      P.circle(g, PLAYFIELD_CX, 325, 120, '#57534e', '#facc15', 8);
      for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; P.circle(g, PLAYFIELD_CX + Math.cos(a) * 100, 325 + Math.sin(a) * 100, 8, '#a8a29e'); }
      P.text(g, 'VAULT', PLAYFIELD_CX, 520, 34, '#facc15');
    } else {
      for (const bm of BEAMS) { P.rect(g, 40, bm.y - 4, 8, 8, '#7f1d1d'); P.rect(g, 528, bm.y - 4, 8, 8, '#7f1d1d'); }
      for (const [x, y] of SPOTS) P.circle(g, x, y, 18, null, 'rgba(250,204,21,0.35)', 2);
      P.text(g, FLOORS[t - 1].toUpperCase(), PLAYFIELD_CX, 200, 22, 'rgba(125,211,252,0.35)');
      P.text(g, `${t}F`, 70, 70, 26, '#38bdf8');
    }
    P.rect(g, 0, 0, 600, 46, '#020617');
    P.vignette(g, 0.45);
    return true;
  },
  patchMachine(m) {
    for (const bar of m.barriers) bar.hp = bar.maxHp = 9999;
    m.saverPosts.length = 0;
    const crown = m.bashToys.find((b) => b.triggersCrownMultiball);
    if (crown) { crown.noMesh = true; crown.r = 40; }
  },
  ballMaterial(THREE) {
    return canvasBallMaterial(THREE, (g, w, h) => {
      g.fillStyle = '#0b0f19'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#22d3ee'; g.fillRect(0, h * 0.46, w, h * 0.08);
      g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(0, h * 0.2, w, 4);
    }, { metal: 0.8, rough: 0.2, emissive: 0x062b3a });
  },
  decorate(r, THREE, m, H) {
    const st = this._st = { beams: [], cards: [], cams: [] };
    const beamM = new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const glowM = new THREE.MeshBasicMaterial({ color: 0xff4d4d, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false });
    const emitM = new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.8, roughness: 0.3 });
    const beamG = new THREE.CylinderGeometry(2.6, 2.6, 488, 6); beamG.rotateZ(Math.PI / 2);
    const glowG = new THREE.CylinderGeometry(11, 11, 488, 8); glowG.rotateZ(Math.PI / 2);
    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t);
      st.beams[t] = beamsFor(t).map((bm) => {
        const g = new THREE.Group(); g.position.set(H.to3X(288), 14, top + bm.y);
        const core = new THREE.Mesh(beamG, beamM); const glow = new THREE.Mesh(glowG, glowM);
        g.add(core, glow);
        for (const sx of [-1, 1]) { const em = new THREE.Mesh(new THREE.BoxGeometry(10, 22, 12), emitM); em.position.set(sx * 248, 0, 0); g.add(em); }
        r.tierGroups[t].add(g);
        return { g, core, glow, bm };
      });
      // security cameras on both walls
      for (const sx of [-1, 1]) {
        const cam = new THREE.Group(); cam.position.set(sx * 285, 60, top + 380);
        const body = new THREE.Mesh(new THREE.BoxGeometry(18, 9, 9), new THREE.MeshStandardMaterial({ color: 0xe5e7eb, metalness: 0.5 })); body.position.x = -sx * 9;
        const led = new THREE.Mesh(new THREE.SphereGeometry(1.8, 6, 4), new THREE.MeshBasicMaterial({ color: 0xef4444 })); led.position.set(-sx * 18, 0, 0);
        cam.add(body, led); r.tierGroups[t].add(cam); st.cams.push({ cam, led, sx, t });
      }
      // neon edge strips + city lights through the windows
      for (const sx of [-1, 1]) { const strip = new THREE.Mesh(new THREE.BoxGeometry(2, 3, 900), new THREE.MeshBasicMaterial({ color: t === 10 ? 0xfacc15 : 0x0ea5e9 })); strip.position.set(sx * 262, 3, top + 460); r.tierGroups[t].add(strip); }
    }
    // keycards (pooled: 3)
    const cardM = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.8, metalness: 0.4 });
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(16, 2, 22), cardM); r.scene.add(c); st.cards.push(c); }
    // the vault door + loot + parachute
    const top10 = tierTopY(10);
    const crown = m.bashToys.find((b) => b.triggersCrownMultiball);
    const vault = new THREE.Group(); vault.position.set(crown ? crown.x - 300 : 0, 0, crown ? crown.y : top10 + 325);
    const steel = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.9, roughness: 0.25 });
    const door = new THREE.Mesh(new THREE.CylinderGeometry(42, 42, 14, 32), steel); door.rotation.x = Math.PI / 2 - 0.4; door.position.y = 44;
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(16, 2.6, 8, 20), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2 })); wheel.position.set(0, 47, 8); wheel.rotation.x = -0.4;
    for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(34, 2.2, 2.2), wheel.material); sp.rotation.z = (k * Math.PI) / 3; wheel.add(sp); }
    vault.add(door, wheel);
    r.tierGroups[10].add(vault); st.wheel = wheel; st.door = door;
    const chute = new THREE.Group();
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xef4444, side: THREE.DoubleSide, roughness: 0.6 }));
    canopy.scale.y = 0.5; canopy.position.y = 70;
    for (let k = 0; k < 6; k++) { const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 62, 3), new THREE.MeshBasicMaterial({ color: 0xffffff })); const a = (k / 6) * Math.PI * 2; ln.position.set(Math.cos(a) * 18, 40, Math.sin(a) * 18); ln.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); chute.add(ln); }
    chute.add(canopy); chute.visible = false; r.scene.add(chute); st.chute = chute;
  },
  update(r, t) {
    const st = this._st; if (!st) return;
    for (let k = 1; k <= 10; k++) for (const bmo of st.beams[k] || []) {
      const on = k === S.floor ? beamOn(bmo.bm) : true;
      bmo.core.visible = on; bmo.glow.visible = on;
      bmo.glow.material.opacity = 0.28 + 0.1 * Math.sin(t * 20);
    }
    for (const c of st.cams) { c.cam.rotation.y = Math.sin(t * 0.8 + c.t) * 0.6; c.led.visible = Math.sin(t * 6 + c.t) > 0 || S.alarm > 60; }
    const top = tierTopY(S.floor);
    for (let k = 0; k < 3; k++) {
      const key = S.keys[k], c = st.cards[k];
      c.visible = !!(key && key.on && S.state === 'sneak');
      if (c.visible) { c.position.set(key.x - 300, 18 + Math.sin(t * 3 + k) * 4, top + key.y); c.rotation.set(0.5, t * 2 + k, 0); }
    }
    if (st.wheel) st.wheel.rotation.z = S.loot ? t * 6 : Math.sin(t) * 0.2;
    if (st.door) st.door.rotation.y = S.loot ? Math.min(1.6, (st.door.rotation.y || 0) + 0.02) : 0;
    const b = r.phys.balls[0];
    st.chute.visible = S.chute && !!b;
    if (st.chute.visible) { st.chute.position.set(b.x - 300, 12 + Math.max(0, b.z) * 44, b.y); st.chute.rotation.z = Math.sin(t * 2) * 0.15; }
  },
  onStart(game) { reset(); startFloor(game); },
  tick(game, dt) {
    const b = mainBall(game);
    if (!b || S.state === 'idle' || S.state === 'done') return;
    if (S.loot) {
      S.endT += dt;
      if (S.endT > 6 && !S.chute) { S.chute = true; game.showCallout('OFF THE ROOF — PARACHUTE GETAWAY!'); beep(game, [72, 79, 84, 91], { type: 'triangle', step: 0.12, dur: 0.3, vol: 0.08 }); }
      if (S.chute) b.vy = Math.min(b.vy, 60); // drifting down under the canopy
      if (S.endT > 11 && game.mode === 'playing') { S.state = 'done'; game.endGame(); }
      return;
    }
    const top = tierTopY(S.floor);
    S.laserT += dt;
    if (S.state === 'elevator') {
      S.timer -= dt;
      if ((b.tier > S.floor && !onRide(b)) || (S.timer <= 0 && !onRide(b))) { S.floor++; S.log.floors++; startFloor(game); }
      return;
    }
    // laser grid: live beams block & alarm, dark beams let you through
    if (!onRide(b)) {
      for (const bm of beamsFor(S.floor)) {
        const by = top + bm.y;
        const prevY = b.y - b.vy * dt;
        const crossed = (prevY - by) * (b.y - by) <= 0 && Math.abs(b.y - by) < 30 && b.x > 44 && b.x < 532;
        if (!crossed) continue;
        if (beamOn(bm)) {
          b.y = by + Math.sign(prevY - by || 1) * 12; b.vy = -b.vy * 0.7;
          S.alarm = Math.min(100, S.alarm + 22); S.log.laserHits++;
          game.renderer.spawnSparks(b.x, by, '#ef4444', 12, 200);
          noiseHit(game, { dur: 0.15, vol: 0.2, freq: 2200, q: 8 });
          if (S.alarm >= 100) return lockdown(game);
        } else { S.log.slipThroughs++; }
      }
    }
    S.alarm = Math.max(0, S.alarm - dt * 4);
    // keycards
    if (S.state === 'sneak') for (const key of S.keys) {
      if (key.on && Math.hypot(b.x - key.x, b.y - (top + key.y)) < 26) {
        key.on = false; S.cards++; S.log.cards++;
        game.addScore(Math.round(15000 * S.floor * game.multiplier));
        game.renderer.spawnPopup(key.x, top + key.y - 20, `KEYCARD ${S.cards}/3`, '#facc15', true);
        beep(game, [84, 88, 91], { type: 'square', step: 0.05, dur: 0.08, vol: 0.06 });
        if (S.cards >= 3) {
          openGate(game, S.floor);
          game.showCallout('DOOR UNLOCKED — ELEVATOR SHAFT OPEN');
          S.state = 'open';
        }
        game.refreshHUD();
      }
    }
    if (S.state === 'open' && b.rampState && b.rampState.ramp.naveAisle) { S.state = 'elevator'; S.timer = 4; }
    if (S.state === 'open' && b.tier > S.floor && !onRide(b)) { S.state = 'elevator'; S.timer = 0; }
    if (b.y > top + 890 && !onRide(b)) resetBall(game, b, PLAYFIELD_CX, top + 700, 0, 100);
    if ((S.laserT * 5 | 0) !== S._q) { S._q = S.laserT * 5 | 0; game.refreshHUD(); }
  },
  events: {
    onBashToy(game, toy) {
      if (S.floor !== 10 || !toy.triggersCrownMultiball || S.loot) return;
      S.loot = true;
      game.showCallout('VAULT CRACKED — GRAB THE LOOT!');
      game.triggerCrownMultiball();
      game.renderer.spawnConfetti(toy.x, toy.y, ['#facc15', '#22c55e', '#ffffff'], 46);
      noiseHit(game, { dur: 1.5, vol: 0.2, freq: 300, q: 0.4 });
    },
  },
  hud() {
    const al = '▮'.repeat(Math.round(S.alarm / 10)) + '▯'.repeat(10 - Math.round(S.alarm / 10));
    return `<b>${FLOORS[S.floor - 1].toUpperCase()}</b> · ${S.floor}F · ♥ ${pips(S.lives, 3)}<br/>🗝 ${S.cards}/3 · ALARM <b>${al}</b>`;
  },
  endDesc() { return S.chute ? 'Vault cracked, loot grabbed, parachuted off the roof. Clean getaway.' : `Busted on the ${FLOORS[S.floor - 1]}.`; },
  endSummary() { return `KEYCARDS: <strong>${S.log.cards}</strong> · LASER HITS: <strong>${S.log.laserHits}</strong> · SLIPPED THROUGH: <strong>${S.log.slipThroughs}</strong>`; },
  qa() { return JSON.parse(JSON.stringify({ ...S, beamsOn: beamsFor(S.floor).map(beamOn) })); },
  proof: { S, startFloor, lockdown, beamOn, beamsFor, BEAMS },
};
export default genre;
