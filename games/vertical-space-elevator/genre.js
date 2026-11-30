// SPACE ELEVATOR — ride the tether (Opus, Vertical Slate #16)
// Engine: ../vertical-engine. Tiers = altitude bands from the ground port to geostationary orbit; the centre aisle is
// the tether climber. Satellites (the bumpers) orbit their stations and charge POWER CELLS when struck; debris
// drifts through the lanes and dents the hull.
// Signature mechanism: DOCKING RINGS — each gate is a huge rotating docking ring with an alignment notch. Ride the
// tether only when the notch is ALIGNED (green) and you carry 3 power cells: the climber docks and lifts to the next
// band. Misaligned or under-powered = DOCKING ABORT (bounced back down).
// Summit: THE STATION — dock for the EARTHRISE payoff shot (the planet rises over the deck) + multiball.
import { resetBall, mainBall, onRide, openGate, sealGate, beep, noiseHit, deckPainter, canvasBallMaterial, pips, tierTopY, PLAYFIELD_CX } from '../vertical-engine/src/kit.js';

const BANDS = ['Ground Port', 'Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere', 'Low Orbit', 'Van Allen Belt', 'Medium Orbit', 'Transfer Stage', 'GEO STATION'];
const DEBRIS = 10;
const S = {};
function reset() {
  Object.assign(S, { band: 1, cells: 0, hull: 100, lives: 3, state: 'idle', timer: 0, ringA: 0, earth: false, endT: 0,
    log: { cells: 0, debrisHits: 0, docks: 0, aborts: 0, alignedAttempts: 0 } });
}
reset();
const ringSpeed = () => 0.9 + S.band * 0.12;          // rad/s
const aligned = () => Math.cos(S.ringA) > 0.93;         // notch within ~21° of the tether
const debris = Array.from({ length: DEBRIS }, () => ({ on: false, x: 0, y: 0, vx: 0, r: 10, spin: 0 }));

function startBand(game) {
  const b = mainBall(game);
  resetBall(game, b, PLAYFIELD_CX + (Math.random() - 0.5) * 60, tierTopY(S.band) + 700, 0, 120);
  S.cells = 0; S.hull = 100;
  for (const d of debris) d.on = false;
  S.state = S.band === 10 ? 'station' : 'climb';
  game.showCallout(S.band === 10 ? 'GEO STATION — FINAL DOCK' : `${BANDS[S.band - 1].toUpperCase()} · CHARGE 3 CELLS`);
  game.refreshHUD();
}
function dockAttempt(game, ball) {
  const top = tierTopY(S.band);
  if (aligned()) S.log.alignedAttempts++;
  if (aligned() && (S.cells >= 3 || S.band === 10)) {
    S.log.docks++;
    game.showCallout(S.band === 10 ? 'DOCKED — EARTHRISE' : 'DOCKED — CLIMBER LIFTING');
    beep(game, [60, 67, 72, 79], { type: 'triangle', step: 0.1, dur: 0.3, vol: 0.08 });
    if (S.band === 10) { S.earth = true; game.triggerCrownMultiball(); game.pushIn(PLAYFIELD_CX, top + 120, 1.4); return; }
    openGate(game, S.band);
    S.state = 'lift'; S.timer = 4;
    return;
  }
  S.log.aborts++;
  game.showCallout(S.cells < 3 ? `DOCKING ABORT — ${S.cells}/3 CELLS` : 'DOCKING ABORT — RING MISALIGNED');
  noiseHit(game, { dur: 0.3, vol: 0.2, freq: 400, q: 2 });
  ball.rampState = null;
  resetBall(game, ball, PLAYFIELD_CX + (Math.random() < 0.5 ? -70 : 70), top + 300, (Math.random() - 0.5) * 300, 380);
}

const genre = {
  homage: false, cathedralDressing: false, noEngineSummit: true, quietGates: true, sunbeams: false,
  lights: { hemi: ['#c7d2fe', '#0b1020', 0.6], sun: ['#e0f2fe', 1.9], rim: ['#7dd3fc', 0.6], clear: '#02040a', fog: '#02040a' },
  deckLight: { lit: [0xffffff, 0x1e2a44, 0.55], unlit: [0x9aa3b5, 0x0b1020, 0.25] },
  aisleStyle: { tread: [0x334155, 0x1e293b], runner: [0x38bdf8, 0x7dd3fc], arch: '#a5f3fc' },
  barrierLabel: () => (S.band === 10 ? (S.earth ? 'EARTHRISE' : `STATION RING · ${aligned() ? 'ALIGNED' : 'ALIGNING'}`) : `DOCKING RING · ${aligned() ? 'ALIGNED' : '—'} · CELLS ${S.cells}/3`),
  copy: {
    title: 'SPACE ELEVATOR — ride the tether', heading: 'SPACE ELEVATOR', tag: 'GROUND TO GEOSTATIONARY', eyebrow: '10-BAND VERTICAL TETHER', brandHtml: 'SPACE<br/>ELEVATOR',
    desc: 'Climb the tether from the ground port to the geostationary station. Strike the orbiting satellites to charge three power cells, dodge the debris lanes, and ride the tether up only when the spinning docking ring lines up green. Dock at the top for the view of a lifetime.',
    play: 'BEGIN ASCENT', endHeading: 'MISSION COMPLETE', accent: '#38bdf8',
  },
  themes: BANDS.map((n, i) => ({ name: n, homage: 'Orbit', barrierName: 'Docking Ring', palette: { primary: i === 9 ? '#a5f3fc' : '#38bdf8' } })),
  aisle: { label: 'TETHER CLIMBER', color: '#7dd3fc', glow: '#e0f2fe', crackOnSealed: 0 },
  rewrite(msg) { if (/LAUNCHED INTO|BALL SAVER|HOLD SPACE|ORBS IN PLAY|DROPPED TO TIER|SKILL SHOT|SHATTERED|SEAL|GATE|^TIER \d+: |COMBO|SOLSTICE/.test(msg)) return null; return msg; },
  paintDeck(g, t, W, H) {
    const P = deckPainter(W, H);
    const k = (t - 1) / 9;
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, `rgb(${Math.round(30 * (1 - k))},${Math.round(60 * (1 - k)) + 4},${Math.round(120 * (1 - k)) + 18})`);
    gr.addColorStop(1, `rgb(${Math.round(70 * (1 - k))},${Math.round(130 * (1 - k)) + 6},${Math.round(200 * (1 - k)) + 24})`);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    let s = t * 131; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 60 + t * 25; i++) P.circle(g, r() * 600, r() * 920, 0.6 + r() * 1.6, `rgba(255,255,255,${0.2 + k * 0.7 * r()})`);
    if (t <= 3) { g.fillStyle = 'rgba(56,189,248,0.25)'; g.beginPath(); g.ellipse(P.X(300), P.Y(1250), P.X(700), P.Y(500), 0, 0, Math.PI * 2); g.fill(); }
    // the tether ribbon
    P.rect(g, PLAYFIELD_CX - 6, 0, 12, 920, 'rgba(226,232,240,0.55)');
    for (let y = 0; y < 920; y += 40) P.rect(g, PLAYFIELD_CX - 12, y, 24, 3, 'rgba(125,211,252,0.6)');
    // debris lane markers
    for (const y of [300, 470]) { for (let x = 40; x < 540; x += 24) P.rect(g, x, y, 12, 2, 'rgba(251,146,60,0.45)'); }
    P.text(g, BANDS[t - 1].toUpperCase(), PLAYFIELD_CX, 210, 22, 'rgba(186,230,253,0.45)');
    P.text(g, `${[0, 12, 50, 85, 400, 2000, 6000, 15000, 25000, 35786][t - 1].toLocaleString()} KM`, 80, 30, 16, '#7dd3fc', 'left');
    P.vignette(g, 0.4);
    return true;
  },
  patchMachine(m) {
    for (const bar of m.barriers) bar.hp = bar.maxHp = 9999;
    m.saverPosts.length = 0;
    // satellites: bumpers orbit a small circle around their station
    for (const bm of m.bumpers) { bm.sat = true; bm.noMesh = true; bm.cx = bm.x; bm.cy = bm.y; bm.orb = 18 + (bm.r % 7) * 2; bm.ph = bm.x * 0.01; }
    for (const r of m.ramps) if (r.naveAisle) r.crackOnSealed = 0;
  },
  ballMaterial(THREE) {
    return canvasBallMaterial(THREE, (g, w, h) => {
      g.fillStyle = '#e5e7eb'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#f97316'; g.fillRect(0, h * 0.44, w, h * 0.12);
      g.fillStyle = '#1e293b'; for (let i = 0; i < 6; i++) g.fillRect(i * 44 + 10, h * 0.18, 16, 10);
    }, { metal: 0.7, rough: 0.25 });
  },
  decorate(r, THREE, m, H) {
    const st = this._st = { sats: [], rings: [], dummy: new THREE.Object3D() };
    const panel = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, emissive: 0x1e40af, emissiveIntensity: 0.4, metalness: 0.6, roughness: 0.3 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.3 });
    for (const bm of m.bumpers.filter((b) => b.sat)) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(14, 14, 14), gold); body.position.y = 18;
      for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(26, 1.2, 12), panel); p.position.set(sx * 21, 18, 0); g.add(p); }
      const dish = new THREE.Mesh(new THREE.SphereGeometry(6, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe5e7eb, side: THREE.DoubleSide })); dish.position.set(0, 28, 0); dish.rotation.x = Math.PI;
      g.add(body, dish);
      r.tierGroups[bm.tier].add(g);
      st.sats.push({ g, bm });
    }
    // docking rings at every gate: a big torus with a glowing alignment notch
    const ringM = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.25 });
    for (let t = 1; t <= 10; t++) {
      const g = new THREE.Group(); g.position.set(0, 60, tierTopY(t) + 70);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(70, 7, 10, 40), ringM);
      const notchM = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const notch = new THREE.Mesh(new THREE.BoxGeometry(18, 18, 18), notchM); notch.position.set(0, -70, 0);
      const spin = new THREE.Group(); spin.add(ring, notch);
      for (let k = 0; k < 8; k++) { const light = new THREE.Mesh(new THREE.SphereGeometry(3, 6, 4), new THREE.MeshBasicMaterial({ color: 0x7dd3fc })); const a = (k / 8) * Math.PI * 2; light.position.set(Math.cos(a) * 70, Math.sin(a) * 70, 8); spin.add(light); }
      g.add(spin);
      r.tierGroups[t].add(g);
      st.rings[t] = { spin, notchM };
    }
    // debris (pooled instanced)
    st.debris = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(9, 0), new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.8, metalness: 0.3 }), DEBRIS);
    r.scene.add(st.debris);
    // tether cable through the whole tower
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 9300, 6), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0x7dd3fc, emissiveIntensity: 0.3 }));
    cable.rotation.x = Math.PI / 2; cable.position.set(H.to3X(PLAYFIELD_CX), 90, 4600); r.scene.add(cable);
    // the station + Earth for the payoff
    const top10 = tierTopY(10);
    const station = new THREE.Group(); station.position.set(0, 90, top10 + 40);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(30, 30, 40, 16), ringM); hub.rotation.x = Math.PI / 2;
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(90, 8, 10, 48), ringM);
    for (const sx of [-1, 1]) { const arr = new THREE.Mesh(new THREE.BoxGeometry(110, 2, 30), panel); arr.position.set(sx * 160, 0, 0); station.add(arr); }
    station.add(hub, wheel); r.tierGroups[10].add(station); st.station = station;
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const gg = c.getContext('2d'); gg.fillStyle = '#1d4ed8'; gg.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 26; i++) { gg.fillStyle = '#15803d'; gg.beginPath(); gg.ellipse(Math.random() * 512, 40 + Math.random() * 176, 20 + Math.random() * 50, 10 + Math.random() * 30, Math.random() * 3, 0, 7); gg.fill(); }
    for (let i = 0; i < 60; i++) { gg.fillStyle = 'rgba(255,255,255,0.7)'; gg.beginPath(); gg.ellipse(Math.random() * 512, Math.random() * 256, 10 + Math.random() * 40, 3 + Math.random() * 8, 0, 0, 7); gg.fill(); }
    const et = new THREE.CanvasTexture(c); et.colorSpace = THREE.SRGBColorSpace;
    const earth = new THREE.Mesh(new THREE.SphereGeometry(260, 40, 30), new THREE.MeshStandardMaterial({ map: et, emissive: 0x1e3a8a, emissiveIntensity: 0.35 }));
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(272, 40, 30), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, side: THREE.BackSide }));
    earth.add(atmo);
    earth.position.set(0, -420, top10 + 140);
    r.tierGroups[10].add(earth); st.earth = earth;
  },
  update(r, t) {
    const st = this._st; if (!st) return;
    for (const s of st.sats) { s.g.position.set(s.bm.x - 300, 0, s.bm.y); s.g.rotation.y = t * 0.8 + s.bm.ph; }
    for (let k = 1; k <= 10; k++) { const R = st.rings[k]; const a = k === S.band ? S.ringA : t * 0.5 + k; R.spin.rotation.z = a; R.notchM.color.setHex(k === S.band && aligned() ? 0x22c55e : 0xef4444); }
    for (let i = 0; i < DEBRIS; i++) { const d = debris[i]; st.dummy.position.set(d.on ? d.x - 300 : 0, d.on ? 14 : -600, d.y); st.dummy.rotation.set(d.spin, d.spin * 0.7, 0); st.dummy.scale.setScalar(d.r / 9); st.dummy.updateMatrix(); st.debris.setMatrixAt(i, st.dummy.matrix); }
    st.debris.instanceMatrix.needsUpdate = true;
    st.station.rotation.z = t * 0.2;
    // Earthrise: the planet climbs into frame over the summit deck
    st.earth.rotation.y = t * 0.05;
    if (S.earth) st.earth.position.y = Math.min(-120, st.earth.position.y + 2.4); // rises up through the summit deck
  },
  onStart(game) { reset(); startBand(game); },
  tick(game, dt) {
    const b = mainBall(game);
    if (!b || S.state === 'idle' || S.state === 'done') return;
    if (S.earth) { S.endT += dt; if (S.endT > 10 && game.mode === 'playing') { S.state = 'done'; game.endGame(); } return; }
    const top = tierTopY(S.band);
    S.ringA += ringSpeed() * dt;
    // satellites orbit their stations
    for (const bm of game.machine.bumpers) if (bm.sat && bm.tier === S.band) { const a = game.physics.time * 0.9 + bm.ph; bm.x = bm.cx + Math.cos(a) * bm.orb; bm.y = bm.cy + Math.sin(a) * bm.orb; }
    if (S.state === 'lift') {
      S.timer -= dt;
      if ((b.tier > S.band && !onRide(b)) || (S.timer <= 0 && !onRide(b))) { S.band++; startBand(game); }
      return;
    }
    // debris lanes
    if (S.state === 'climb') {
      if (Math.random() < dt * (0.6 + S.band * 0.12)) {
        const d = debris.find((q) => !q.on);
        if (d) { const fromL = Math.random() < 0.5; Object.assign(d, { on: true, x: fromL ? 40 : 540, y: top + (Math.random() < 0.5 ? 300 : 470) + (Math.random() - 0.5) * 30, vx: (fromL ? 1 : -1) * (90 + S.band * 14), r: 7 + Math.random() * 7 }); }
      }
      for (const d of debris) {
        if (!d.on) continue;
        d.x += d.vx * dt; d.spin += dt * 2;
        if (d.x < 20 || d.x > 560) { d.on = false; continue; }
        if (!onRide(b) && Math.hypot(d.x - b.x, d.y - b.y) < d.r + 11) {
          d.on = false; S.hull -= 25; S.log.debrisHits++;
          b.vx += d.vx * 1.2; b.vy += 120;
          game.renderer.spawnSparks(b.x, b.y, '#fb923c', 14, 260); game.renderer.addShake(5);
          noiseHit(game, { dur: 0.2, vol: 0.25, freq: 700, q: 1.5 });
          if (S.hull <= 0) {
            S.lives--;
            if (S.lives <= 0) { S.state = 'done'; game.showCallout(`HULL BREACH IN THE ${BANDS[S.band - 1].toUpperCase()}`); setTimeout(() => game.endGame(), 1300); return; }
            game.showCallout(`HULL BREACH! ${S.lives} ${S.lives > 1 ? 'PODS' : 'POD'} LEFT`);
            startBand(game); return;
          }
          game.refreshHUD();
        }
      }
    }
    if (b.y > top + 890 && !onRide(b)) resetBall(game, b, PLAYFIELD_CX, top + 700, 0, 100);
    if ((game.physics.time * 4 | 0) !== S._q) { S._q = game.physics.time * 4 | 0; game.refreshHUD(); }
  },
  events: {
    onBumperHit(game, bmp) {
      if (!bmp.sat || S.cells >= 3 || S.state !== 'climb') return;
      S.cells++; S.log.cells++;
      game.renderer.spawnPopup(bmp.x, bmp.y - 26, `POWER CELL ${S.cells}/3`, '#7dd3fc', true);
      beep(game, [72 + S.cells * 4], { type: 'triangle', dur: 0.15, vol: 0.08 });
      if (S.cells >= 3) game.showCallout('3 CELLS — RIDE THE TETHER WHEN THE RING GOES GREEN');
      game.refreshHUD();
    },
    onRampEnter(game, ramp, ball) { if (ramp.naveAisle && (S.state === 'climb' || S.state === 'station')) { S._docking = true; } },
    onRampComplete(game, ramp, ball) {
      if (!ramp.naveAisle || !S._docking) return;
      S._docking = false;
      dockAttempt(game, ball);
    },
    onBashToy(game, toy) {
      // the station can also be docked by striking the hub (crown) when aligned
      if (S.band === 10 && toy.triggersCrownMultiball && !S.earth) dockAttempt(game, mainBall(game));
    },
  },
  hud() {
    const hull = '▮'.repeat(Math.round(S.hull / 10)) + '▯'.repeat(10 - Math.round(S.hull / 10));
    return `<b>${BANDS[S.band - 1].toUpperCase()}</b> · ♥ ${pips(S.lives, 3)}<br/>⚡ ${pips(S.cells, 3, '◆', '◇')} · RING ${aligned() ? '<b>ALIGNED</b>' : '…'} · HULL ${hull}`;
  },
  endDesc() { return S.earth ? 'Docked at the geostationary station. Earthrise.' : `Lost in the ${BANDS[S.band - 1]}.`; },
  endSummary() { return `DOCKS: <strong>${S.log.docks}</strong> · ABORTS: <strong>${S.log.aborts}</strong> · DEBRIS HITS: <strong>${S.log.debrisHits}</strong>`; },
  qa() { return JSON.parse(JSON.stringify({ ...S, aligned: aligned(), liveDebris: debris.filter((d) => d.on).length })); },
  proof: { S, aligned, startBand, dockAttempt, debris },
};
export default genre;
