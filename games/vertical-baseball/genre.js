// PITCH & BAT — Vertical Baseball (Opus, Vertical Slate #2)
// Engine: ../vertical-engine (Abyssal Citadel pinball engine: physics, ramps, aisle, cinematic cam).
// Signature mechanism: THE PITCH — the machine winds up on the mound and pitches (fastball / curve /
// changeup) at your bat-flippers; contact speed grades the swing; where the ball goes decides the hit.
// Tiers = innings 1–9, three outs (ball past the bat) close the inning and open the next tier;
// Tier 10 = the WALK-OFF at-bat: strike the crown for a walk-off home run (Crown Multiball fireworks).
import { resetBall, mainBall, onRide, openGate, beep, noiseHit, deckPainter, canvasBallMaterial, figure, pips, tierTopY, PLAYFIELD_CX } from '../vertical-engine/src/kit.js';

const MOUND_Y = 595;           // relative to tier top
const OUT_LINE = 872;          // ball past the bat-flippers
const BASES = [[440, 650], [286, 470], [132, 650]]; // 1B, 2B, 3B (world x, tier-relative y)
const HOME = [286, 806];
const PITCHES = [
  { name: 'FASTBALL', vy: 760, curve: 0, col: '#f87171' },
  { name: 'CURVEBALL', vy: 520, curve: 1, col: '#60a5fa' },
  { name: 'CHANGEUP', vy: 400, curve: 0, col: '#fde047' },
  { name: 'SLIDER', vy: 600, curve: 0.6, col: '#c084fc' },
];

const S = {};
function reset() {
  Object.assign(S, { inning: 1, outs: 0, runs: 0, hits: 0, hrs: 0, bases: [0, 0, 0], state: 'idle', timer: 0, liveT: 0,
    pitch: null, aimX: 230, curveAx: 0, contact: 0, contacts: [], pitches: 0, walkoff: false, endT: 0,
    log: { singles: 0, doubles: 0, triples: 0, homers: 0, outs: 0, pitches: 0, crushed: 0, solid: 0, weak: 0 } });
}
reset();

const tierOf = () => Math.min(10, S.inning);
function toMound(game) {
  const b = mainBall(game);
  if (!b) return;
  resetBall(game, b, PLAYFIELD_CX, tierTopY(tierOf()) + MOUND_Y, 0, 0);
  S.state = 'windup';
  S.timer = 0.9;
  S.contact = 0;
  S.pitch = PITCHES[Math.floor(Math.random() * PITCHES.length)];
  game.refreshHUD();
}
function throwPitch(game) {
  const b = mainBall(game);
  const top = tierTopY(tierOf());
  // aim at one bat (flipper tip side) so the batter must pick the right swing
  S.aimX = Math.random() < 0.5 ? 228 : 344;
  const p = S.pitch;
  const t = (OUT_LINE - 60 - MOUND_Y) / p.vy;
  const dir = S.aimX > PLAYFIELD_CX ? 1 : -1;
  if (p.curve) {
    // start wide, break back toward the target
    S.curveAx = -dir * 520 * p.curve;
    b.vx = (S.aimX - PLAYFIELD_CX) / t - 0.5 * S.curveAx * t;
  } else {
    S.curveAx = 0;
    b.vx = (S.aimX - PLAYFIELD_CX) / t;
  }
  b.vy = p.vy;
  b.y = top + MOUND_Y + 4;
  S.state = 'live';
  S.liveT = 0;
  S.pitches++; S.log.pitches++;
  beep(game, [74, 62], { type: 'triangle', step: 0.05, dur: 0.08, vol: 0.09 });
  game.renderer.spawnPopup(PLAYFIELD_CX, top + MOUND_Y - 30, p.name, p.col);
}
function advance(game, n, label) {
  const top = tierTopY(tierOf());
  let runs = 0;
  const nb = [0, 0, 0];
  for (let i = 2; i >= 0; i--) if (S.bases[i]) { const to = i + n; if (to >= 3) runs++; else nb[to] = 1; }
  if (n >= 4) runs++; else nb[n - 1] = 1;
  S.bases = nb;
  S.runs += runs;
  S.hits++;
  const key = ['singles', 'doubles', 'triples', 'homers'][Math.min(4, n) - 1];
  S.log[key]++;
  if (n >= 4) S.hrs++;
  game.addScore(Math.round((n * 1500 + runs * 5000) * game.multiplier));
  game.renderer.spawnPopup(PLAYFIELD_CX, top + 420, `${label}${runs ? `  +${runs} RUN${runs > 1 ? 'S' : ''}` : ''}`, n >= 4 ? '#fde047' : '#ffffff', true);
  game.showCallout(label);
  noiseHit(game, { dur: 1.2, vol: 0.12 + runs * 0.05, freq: 500, q: 0.4 }); // crowd roar
  if (n >= 4) { beep(game, [72, 76, 79, 84], { type: 'square', step: 0.09, dur: 0.2, vol: 0.08 }); game.renderer.spawnConfetti(PLAYFIELD_CX, top + 120, ['#ef4444', '#ffffff', '#3b82f6', '#fde047'], 26); game.renderer.beamSurge(0.8); }
  S.state = 'hit';
  S.timer = 1.0;
  game.refreshHUD();
}
function out(game, why = 'OUT!') {
  S.outs++; S.log.outs++;
  const top = tierTopY(tierOf());
  game.renderer.spawnPopup(PLAYFIELD_CX, top + 760, why, '#f87171', true);
  beep(game, [55, 50], { type: 'sawtooth', step: 0.12, dur: 0.18, vol: 0.06 });
  if (S.outs >= 3) return endInning(game);
  game.showCallout(`${why} · ${S.outs} OUT${S.outs > 1 ? 'S' : ''}`);
  toMound(game);
}
function endInning(game) {
  if (S.inning >= 10) {
    game.showCallout(`FINAL · ${S.runs} RUNS`);
    S.state = 'done';
    setTimeout(() => game.endGame(), 1200);
    return;
  }
  openGate(game, S.inning);
  S.inning++;
  S.outs = 0;
  S.bases = [0, 0, 0];
  game.showCallout(S.inning === 10 ? 'BOTTOM OF THE NINTH — WALK-OFF AT-BAT' : `INNING ${S.inning}`);
  toMound(game);
}

const genre = {
  homage: false,
  cathedralDressing: false,
  noEngineSummit: true,
  copy: {
    title: 'PITCH & BAT — Vertical Baseball',
    heading: 'PITCH & BAT',
    tag: 'NINE INNINGS UP THE TOWER',
    eyebrow: '10-TIER VERTICAL BALLPARK',
    brandHtml: 'PITCH<br/>&amp; BAT',
    desc: 'The machine pitches from the mound — fastball, curve, changeup, slider. Time your bat-flippers: ramps are singles and doubles, tunnels are triples, the centre aisle is a HOME RUN. Three outs and the next inning opens one tier up. Walk it off at the top.',
    play: 'PLAY BALL',
    endHeading: 'BALLGAME',
    accent: '#ef4444',
  },
  themes: Array.from({ length: 10 }, (_, i) => ({
    name: i < 9 ? `Inning ${i + 1}` : 'Walk-Off',
    homage: i < 9 ? 'Ballpark' : 'Bottom of the Ninth',
    barrierName: 'Outfield Wall',
    palette: { primary: ['#16a34a', '#15803d', '#22c55e', '#166534', '#4ade80', '#15803d', '#16a34a', '#22c55e', '#166534', '#facc15'][i] },
  })),
  // home runs need a CRUSHED swing: the alley only takes very fast contact
  aisle: { label: 'HOME RUN ALLEY', color: '#fde68a', glow: '#ffffff', minSpeed: 1350 },
  rewrite(msg) {
    if (/LAUNCHED INTO|BALL SAVER|HOLD SPACE|ORBS IN PLAY|DROPPED TO TIER|SKILL SHOT/.test(msg)) return null;
    if (/^TIER \d+: /.test(msg)) return null;
    return msg;
  },
  paintDeck(g, t, W, H) {
    const P = deckPainter(W, H);
    P.stripes(g, '#2f8f3a', '#2a7f34', 18);
    // warning track + outfield wall shadow
    P.rect(g, 0, 0, 600, 92, '#9a6b3f');
    P.rect(g, 0, 88, 600, 6, '#5b3a1e');
    // infield dirt diamond
    P.poly(g, [[HOME[0], HOME[1] + 30], [BASES[0][0] + 34, BASES[0][1]], [BASES[1][0], BASES[1][1] - 34], [BASES[2][0] - 34, BASES[2][1]]], '#b9784a');
    P.poly(g, [[HOME[0], HOME[1] - 40], [BASES[0][0] - 46, BASES[0][1]], [BASES[1][0], BASES[1][1] + 46], [BASES[2][0] + 46, BASES[2][1]]], '#2f8f3a');
    // chalk lines + foul lines to the corners
    P.line(g, HOME[0], HOME[1], 560, 330, '#f8fafc', 3);
    P.line(g, HOME[0], HOME[1], 12, 330, '#f8fafc', 3);
    P.circle(g, PLAYFIELD_CX, MOUND_Y, 30, '#b9784a');
    P.circle(g, PLAYFIELD_CX, MOUND_Y, 8, '#f8fafc');
    for (const [x, y] of BASES) P.poly(g, [[x, y - 11], [x + 11, y], [x, y + 11], [x - 11, y]], '#f8fafc');
    P.poly(g, [[HOME[0] - 10, HOME[1] - 8], [HOME[0] + 10, HOME[1] - 8], [HOME[0] + 10, HOME[1] + 2], [HOME[0], HOME[1] + 10], [HOME[0] - 10, HOME[1] + 2]], '#f8fafc');
    P.rect(g, HOME[0] - 52, HOME[1] - 22, 28, 44, 'rgba(255,255,255,0)');
    g.strokeStyle = '#f8fafc'; g.lineWidth = 2 * P.sx;
    g.strokeRect(P.X(HOME[0] - 50), P.Y(HOME[1] - 22), P.X(26), P.Y(44));
    g.strokeRect(P.X(HOME[0] + 24), P.Y(HOME[1] - 22), P.X(26), P.Y(44));
    P.text(g, t < 10 ? `${t}` : 'W', PLAYFIELD_CX, 245, 120, 'rgba(255,255,255,0.12)');
    P.text(g, t < 10 ? `INNING ${t}` : 'WALK-OFF', PLAYFIELD_CX, 60, 26, '#fff7d6');
    P.noise(g, 0.05);
    P.vignette(g, 0.3);
    return true;
  },
  patchMachine(m) {
    // the bat line: saver posts would eat strikes — remove; keep the centre aisle as HOME RUN ALLEY
    for (const s of m.saverPosts || []) s.disabled = true;
    m.saverPosts.length = 0;
  },
  ballMaterial(THREE) {
    return canvasBallMaterial(THREE, (g, w, h) => {
      g.fillStyle = '#f8f5ee'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#dc2626'; g.lineWidth = 3;
      for (const off of [0.28, 0.72]) {
        g.beginPath();
        for (let x = 0; x <= w; x += 4) g.lineTo(x, h * off + Math.sin((x / w) * Math.PI * 4) * h * 0.16);
        g.stroke();
        for (let x = 6; x < w; x += 12) { const y = h * off + Math.sin((x / w) * Math.PI * 4) * h * 0.16; g.beginPath(); g.moveTo(x - 3, y - 5); g.lineTo(x + 3, y + 5); g.stroke(); }
      }
    }, { rough: 0.6 });
  },
  decorate(r, THREE, m, H) {
    const st = this._st = { runners: [], bags: [] };
    const white = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    // base bags + home plate on every inning tier
    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t);
      for (const [x, y] of BASES) {
        const bag = new THREE.Mesh(new THREE.BoxGeometry(16, 4, 16), white);
        bag.position.set(H.to3X(x), 2, top + y);
        bag.rotation.y = Math.PI / 4;
        r.tierGroups[t].add(bag);
      }
    }
    // runners (moved to the live inning in update)
    for (let i = 0; i < 3; i++) {
      const f = figure(THREE, { body: 0xb91c1c, cap: 0x1e3a8a, h: 30 });
      f.visible = false;
      r.scene.add(f);
      st.runners.push(f);
    }
    // the pitching machine on the mound (barrel + arm), moved to the live tier
    const pm = new THREE.Group();
    const steel = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 });
    const red = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x450a0a, roughness: 0.35 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(16, 20, 8, 16), red); base.position.y = 4;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 26, 8), steel); post.position.y = 20;
    const arm = new THREE.Group(); arm.position.y = 34;
    const armBar = new THREE.Mesh(new THREE.BoxGeometry(6, 34, 6), steel); armBar.position.y = 14;
    const cup = new THREE.Mesh(new THREE.SphereGeometry(6, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), red); cup.position.y = 31; cup.rotation.x = Math.PI;
    arm.add(armBar, cup);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(4, 10, 8), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    lamp.position.set(0, 12, 18);
    pm.add(base, post, arm, lamp);
    pm.position.set(0, 0, 0);
    r.scene.add(pm);
    st.pm = pm; st.arm = arm; st.lamp = lamp;
    // stadium: crowd stands on both outer flanks (instanced, per tier), light towers, foul poles
    const seatGeom = new THREE.BoxGeometry(7, 7, 9);
    const crowdM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const fans = ['#ef4444', '#f8fafc', '#1d4ed8', '#facc15', '#16a34a', '#f97316', '#e5e7eb', '#7c3aed'];
    let seed = 99; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t);
      const N = 6 * 64;
      const im = new THREE.InstancedMesh(seatGeom, crowdM, N);
      let k = 0;
      for (const side of [-1, 1]) for (let row = 0; row < 3; row++) for (let j = 0; j < 64; j++) {
        const x = side * (300 + 6 + row * 9);
        dummy.position.set(x, 16 + row * 11 + rnd() * 2, top + 10 + j * 14.2);
        dummy.scale.set(1, 0.8 + rnd() * 0.5, 1);
        dummy.updateMatrix();
        im.setMatrixAt(k, dummy.matrix);
        im.setColorAt(k, col.set(fans[Math.floor(rnd() * fans.length)]));
        k++;
      }
      r.tierGroups[t].add(im);
      // light towers + foul poles
      for (const sx of [-1, 1]) {
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 3.5, 150, 6), steel);
        tower.position.set(sx * 318, 75, top + 120);
        const bank = new THREE.Mesh(new THREE.BoxGeometry(30, 16, 6), new THREE.MeshBasicMaterial({ color: 0xfffbeb }));
        bank.position.set(sx * 318, 152, top + 118);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 90, 6), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e }));
        pole.position.set(sx * 262, 45, top + 96);
        r.tierGroups[t].add(tower, bank, pole);
      }
    }
  },
  update(r, t) {
    const st = this._st;
    if (!st) return;
    const top = tierTopY(tierOf());
    st.pm.position.set(0, 0, top + MOUND_Y - 34);
    st.pm.visible = S.state !== 'idle';
    // wind-up: arm cocks back then whips forward on the pitch
    const k = S.state === 'windup' ? Math.min(1, (0.9 - S.timer) / 0.9) : 0;
    st.arm.rotation.x = S.state === 'windup' ? -k * 2.2 : (S.state === 'live' && S.liveT < 0.25 ? 0.6 : 0);
    st.lamp.material.color.setHex(S.state === 'windup' ? (k > 0.6 ? 0xef4444 : 0xfacc15) : 0x22c55e);
    for (let i = 0; i < 3; i++) {
      const f = st.runners[i];
      f.visible = !!S.bases[i] && S.state !== 'idle';
      const [x, y] = BASES[i];
      f.position.set(x - 300 + 14, 0, top + y + 10);
      f.rotation.y = Math.sin(t * 3 + i) * 0.3;
    }
  },
  onStart(game) {
    reset();
    S.state = 'windup';
    toMound(game);
    game.showCallout('PLAY BALL!');
  },
  tick(game, dt) {
    const b = mainBall(game);
    if (!b || S.state === 'idle' || S.state === 'done') return;
    if (S.walkoff) { S.endT += dt; if (S.endT > 9 && game.mode === 'playing') { S.state = 'done'; game.endGame(); } return; }
    const top = tierTopY(tierOf());
    if (S.state === 'windup') {
      resetBall(game, b, PLAYFIELD_CX, top + MOUND_Y, 0, 0);
      S.timer -= dt;
      if (S.timer <= 0) throwPitch(game);
      return;
    }
    if (S.state === 'live') {
      S.liveT += dt;
      if (S.curveAx && b.y < top + 790 && !onRide(b) && b.vy > 0) b.vx += S.curveAx * dt;
      // contact: ball leaves the bat zone moving up-field
      if (!S.contact && b.y > top + 690 && b.vy < -450 && !onRide(b)) {
        S.contact = Math.hypot(b.vx, b.vy);
        const grade = S.contact > 1500 ? 'CRUSHED' : S.contact > 1050 ? 'SOLID' : 'WEAK';
        S.log[grade.toLowerCase()]++;
        S.contacts.push(Math.round(S.contact));
        game.renderer.spawnPopup(b.x, b.y - 20, grade, grade === 'CRUSHED' ? '#fde047' : grade === 'SOLID' ? '#ffffff' : '#94a3b8');
        noiseHit(game, { dur: 0.09, vol: 0.4, freq: 2600, q: 1.2 }); // bat crack
        game.renderer.addShake(grade === 'CRUSHED' ? 6 : 3);
      }
      if (b.tier > tierOf() && !onRide(b)) return advance(game, 4, 'OVER THE WALL — HOME RUN!');
      if (b.y > top + OUT_LINE && !onRide(b)) return out(game, S.contact ? 'GROUNDED OUT' : 'STRIKE — OUT');
      if (S.liveT > 9 && !onRide(b)) { game.showCallout('DEAD BALL — RE-PITCH'); return toMound(game); }
      return;
    }
    if (S.state === 'hit') {
      if (onRide(b)) return;
      S.timer -= dt;
      if (S.timer <= 0) toMound(game);
    }
  },
  events: {
    onRampEnter(game, ramp) {
      if (S.state !== 'live') return;
      if (ramp.naveAisle) return advance(game, 4, 'HOME RUN!');
      advance(game, ramp.entry.x < PLAYFIELD_CX ? 1 : 2, ramp.entry.x < PLAYFIELD_CX ? 'SINGLE!' : 'DOUBLE!');
    },
    onTunnelEnter(game) { if (S.state === 'live') advance(game, 3, 'TRIPLE!'); },
    onSaucerCapture(game) { if (S.state === 'live') advance(game, 3, 'TRIPLE!'); },
    onBashToy(game, toy) {
      if (S.state === 'live' && S.inning >= 10 && toy.triggersCrownMultiball) {
        advance(game, 4, 'WALK-OFF HOME RUN!');
        S.walkoff = true;
        game.triggerCrownMultiball();
        game.showCallout('WALK-OFF! BALLGAME!');
      }
    },
    onBallDrained(game) { if (S.walkoff) return; },
  },
  hud() {
    const d = S.bases.map((o, i) => `${i + 1}B${o ? '◆' : '◇'}`).join(' ');
    const p = S.state === 'windup' && S.pitch ? ` · <b>${S.pitch.name}</b>` : '';
    return `<b>${S.inning < 10 ? 'INN ' + S.inning + '/9' : 'WALK-OFF'}</b> · OUT ${pips(S.outs, 3)} · <b>R</b> ${S.runs} · H ${S.hits}<br/>${d}${p}`;
  },
  endDesc(game) { return `${S.runs} runs on ${S.hits} hits (${S.hrs} home runs) through ${Math.min(9, S.inning)} innings.${S.walkoff ? ' Walked it off!' : ''}`; },
  endSummary() { return `RUNS: <strong>${S.runs}</strong> · HITS: <strong>${S.hits}</strong> · HR: <strong>${S.hrs}</strong>`; },
  qa() { return JSON.parse(JSON.stringify({ ...S, pitch: S.pitch && S.pitch.name })); },
  // in-page proof hooks for the headless harness
  proof: { S, toMound, throwPitch, advance, out },
};
export default genre;
