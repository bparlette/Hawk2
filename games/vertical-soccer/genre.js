// CUP CLIMB — Vertical Soccer (Opus, Vertical Slate #4)
// Engine: ../vertical-engine. Tiers = tournament rounds; flippers = your strikers.
// Signature mechanism: THE KEEPER-GUARDED GOAL — a goal mouth at the top of every tier with a keeper who
// tracks the ball, closes the angle and DIVES; beat him to win the round. The centre aisle is the
// COUNTER-ATTACK: it carries the ball the length of the pitch and fires it at goal.
// 45 s match clock (90'), lose the ball past your strikers = conceded; win → next round opens,
// draw → golden-goal extra time, loss → replay the round (lose a life). Tier 10 = the Cup Final under floodlights.
import { resetBall, mainBall, onRide, openGate, beep, noiseHit, deckPainter, canvasBallMaterial, figure, pips, buildCrowd, tierTopY, PLAYFIELD_CX } from '../vertical-engine/src/kit.js';

const ROUNDS = ['Group Stage I', 'Group Stage II', 'Group Stage III', 'Round of 32', 'Round of 16', 'Quarter-Final', 'Semi-Final', 'Extra-Time Epic', 'Final Eliminator', 'THE CUP FINAL'];
const OPP = ['Harbour Town', 'Red Valley', 'North Albion', 'Porto Azul', 'Steel City', 'Lakeside', 'Sun Coast', 'Iron Bridge', 'Royal Park', 'Atlético Mar'];
const GOAL_Y = 132;      // goal line (tier-relative)
const GOAL_HALF = 46;    // half width of the mouth
const KEEPER_Y = 182;
const KICKOFF_Y = 470;
const OUT_LINE = 872;
const MATCH_SECONDS = 45;

const S = {};
function reset() {
  Object.assign(S, { round: 1, gf: 0, ga: 0, clock: 0, extra: false, lives: 3, state: 'idle', timer: 0, champion: false, endT: 0,
    keeperX: PLAYFIELD_CX, dive: 0, diveDir: 0,
    log: { goals: 0, conceded: 0, saves: 0, counters: 0, counterGoals: 0, roundsWon: 0, roundsLost: 0, extraTimes: 0 } });
}
reset();

function keeperToy(game) { return game.machine.bashToys.find((b) => b.id === `keeper_${S.round}`); }
function kickoff(game, msg) {
  const b = mainBall(game);
  if (!b) return;
  resetBall(game, b, PLAYFIELD_CX + (Math.random() - 0.5) * 40, tierTopY(S.round) + KICKOFF_Y, (Math.random() - 0.5) * 120, 220);
  S.state = 'play';
  if (msg) game.showCallout(msg);
  beep(game, [84, 84, 88], { type: 'square', step: 0.12, dur: 0.1, vol: 0.06 }); // whistle-ish
  game.refreshHUD();
}
function goalFor(game, how) {
  S.gf++; S.log.goals++;
  if (how === 'counter') S.log.counterGoals++;
  const top = tierTopY(S.round);
  game.addScore(Math.round(25000 * S.round * game.multiplier));
  game.renderer.spawnConfetti(PLAYFIELD_CX, top + GOAL_Y, ['#ffffff', '#22c55e', '#facc15', '#3b82f6'], 30);
  game.renderer.spawnPopup(PLAYFIELD_CX, top + GOAL_Y + 60, how === 'counter' ? 'COUNTER-ATTACK GOAL!' : 'GOAL!', '#fde047', true);
  game.renderer.addShake(8); game.renderer.beamSurge(0.9);
  game.pushIn(PLAYFIELD_CX, top + GOAL_Y, 1.0);
  noiseHit(game, { dur: 2.2, vol: 0.22, freq: 450, q: 0.35 });
  beep(game, [72, 76, 79, 84, 79, 84], { type: 'square', step: 0.1, dur: 0.16, vol: 0.07 });
  game.showCallout(`GOAL! ${S.gf}–${S.ga}`);
  if (S.extra) return endRound(game); // golden goal
  S.state = 'celebrate'; S.timer = 1.4;
  game.refreshHUD();
}
function conceded(game) {
  S.ga++; S.log.conceded++;
  game.renderer.spawnPopup(PLAYFIELD_CX, tierTopY(S.round) + 760, `${OPP[S.round - 1].toUpperCase()} SCORE`, '#f87171', true);
  beep(game, [52, 47], { type: 'sawtooth', step: 0.16, dur: 0.22, vol: 0.06 });
  if (S.extra) return endRound(game);
  kickoff(game, `CONCEDED · ${S.gf}–${S.ga}`);
}
function endRound(game) {
  const top = tierTopY(S.round);
  if (S.gf > S.ga) {
    S.log.roundsWon++;
    game.addScore(Math.round(50000 * S.round * game.multiplier));
    if (S.round >= 10) {
      S.champion = true; S.state = 'trophy';
      game.showCallout('CHAMPIONS! THE CUP IS YOURS');
      game.triggerCrownMultiball();
      game.renderer.spawnConfetti(PLAYFIELD_CX, top + 300, ['#facc15', '#ffffff', '#22c55e'], 40);
      return;
    }
    game.showCallout(`FULL TIME ${S.gf}–${S.ga} · THROUGH TO ${ROUNDS[S.round].toUpperCase()}`);
    openGate(game, S.round);
    const b = mainBall(game);
    resetBall(game, b, PLAYFIELD_CX, top + 200, 0, -950);
    S.state = 'advance'; S.timer = 0.7;
    return;
  }
  if (S.gf === S.ga && !S.extra) {
    S.extra = true; S.log.extraTimes++; S.clock = MATCH_SECONDS - 15; // 15 s golden goal
    return kickoff(game, 'EXTRA TIME — GOLDEN GOAL!');
  }
  // lost (or extra time ended level) → replay the round with a life lost
  S.log.roundsLost++;
  S.lives--;
  if (S.lives <= 0) { S.state = 'done'; game.showCallout(`KNOCKED OUT IN THE ${ROUNDS[S.round - 1].toUpperCase()}`); setTimeout(() => game.endGame(), 1200); return; }
  startRound(game, `REPLAY · ${S.lives} ${S.lives > 1 ? 'LIVES' : 'LIFE'} LEFT`);
}
function startRound(game, msg) {
  S.gf = 0; S.ga = 0; S.clock = 0; S.extra = false;
  kickoff(game, msg || `${ROUNDS[S.round - 1].toUpperCase()} vs ${OPP[S.round - 1].toUpperCase()}`);
}

const genre = {
  homage: false,
  cathedralDressing: false,
  noEngineSummit: true,
  quietGates: true,
  barrierLabel: () => `${S.gf}–${S.ga} vs ${OPP[S.round - 1].toUpperCase()}`,
  copy: {
    title: 'CUP CLIMB — Vertical Soccer',
    heading: 'CUP CLIMB',
    tag: 'TEN ROUNDS TO THE FINAL',
    eyebrow: '10-TIER VERTICAL STADIUM',
    brandHtml: 'CUP<br/>CLIMB',
    desc: 'Every tier is a knockout round. Your flippers are the strikers; the goal is at the far end with a keeper who reads your shot and dives. Hit the centre aisle for a COUNTER-ATTACK that carries the ball the length of the pitch. Win at full time to climb — the Cup Final waits under the floodlights.',
    play: 'KICK OFF',
    endHeading: 'FULL TIME',
    accent: '#22c55e',
  },
  themes: ROUNDS.map((r, i) => ({ name: r, homage: `vs ${OPP[i]}`, barrierName: 'Next Round', palette: { primary: i === 9 ? '#facc15' : '#22c55e' } })),
  aisle: { label: 'COUNTER-ATTACK', color: '#e2e8f0', glow: '#ffffff', sealedExitVx: 0, sealedExitVy: -760 },
  rewrite(msg) {
    if (/LAUNCHED INTO|BALL SAVER|HOLD SPACE|ORBS IN PLAY|DROPPED TO TIER|SKILL SHOT|SHATTERED|SEAL|GATE/.test(msg)) return null;
    if (/^TIER \d+: /.test(msg)) return null;
    return msg;
  },
  paintDeck(g, t, W, H) {
    const P = deckPainter(W, H);
    P.stripes(g, t === 10 ? '#2a8a3c' : '#2f9a43', t === 10 ? '#247a33' : '#2a8a3c', 14);
    const L = '#f8fafc';
    g.strokeStyle = L; g.lineWidth = 3 * P.sx;
    g.strokeRect(P.X(30), P.Y(70), P.X(515), P.Y(830));             // touchlines
    P.line(g, 30, KICKOFF_Y, 545, KICKOFF_Y, L, 3);                   // halfway
    P.circle(g, PLAYFIELD_CX, KICKOFF_Y, 70, null, L, 3);              // centre circle
    P.circle(g, PLAYFIELD_CX, KICKOFF_Y, 5, L);
    g.strokeRect(P.X(PLAYFIELD_CX - 120), P.Y(70), P.X(240), P.Y(150)); // penalty box (attacking end)
    g.strokeRect(P.X(PLAYFIELD_CX - 60), P.Y(70), P.X(120), P.Y(62));   // six-yard box
    g.beginPath(); g.arc(P.X(PLAYFIELD_CX), P.Y(220), P.X(50), 0, Math.PI); g.stroke(); // D
    P.circle(g, PLAYFIELD_CX, 180, 4, L);                              // penalty spot
    g.strokeRect(P.X(PLAYFIELD_CX - 120), P.Y(760), P.X(240), P.Y(140)); // own box
    P.text(g, ROUNDS[t - 1].toUpperCase(), PLAYFIELD_CX, 300, t === 10 ? 34 : 26, 'rgba(255,255,255,0.20)');
    P.text(g, `vs ${OPP[t - 1].toUpperCase()}`, PLAYFIELD_CX, 335, 18, 'rgba(255,255,255,0.16)');
    P.noise(g, 0.04);
    P.vignette(g, t === 10 ? 0.5 : 0.28);
    return true;
  },
  patchMachine(m, H) {
    for (let t = 1; t <= 10; t++) {
      const top = H.tierTopY(t);
      // goal posts (physics) + keeper (physics bash toy, custom figure)
      m.posts.push({ x: PLAYFIELD_CX - GOAL_HALF - 4, y: top + GOAL_Y, r: 6, tier: t, color: '#ffffff', ring: '#ffffff' });
      m.posts.push({ x: PLAYFIELD_CX + GOAL_HALF + 4, y: top + GOAL_Y, r: 6, tier: t, color: '#ffffff', ring: '#ffffff' });
      m.bashToys.push({ id: `keeper_${t}`, tier: t, kind: 'keeper', noMesh: true, x: PLAYFIELD_CX, y: top + KEEPER_Y, r: 20, hits: 0, hitsNeeded: 999, recoil: 0, score: 500, color: '#22c55e', ring: '#ffffff', label: 'SAVE!' });
    }
    // gates only open by winning a round
    for (const bar of m.barriers) { bar.hp = bar.maxHp = 999; }
    for (const s of m.saverPosts || []) s.disabled = true;
    m.saverPosts.length = 0;
  },
  ballMaterial(THREE) {
    return canvasBallMaterial(THREE, (g, w, h) => {
      g.fillStyle = '#f8fafc'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#111827';
      const pent = (cx, cy, r) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i / 5) * Math.PI * 2; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill(); };
      for (let i = 0; i < 6; i++) { pent((i + 0.5) * (w / 6), h * 0.3, 13); pent((i + 1) * (w / 6), h * 0.72, 13); }
      g.strokeStyle = '#9ca3af'; g.lineWidth = 1.5;
      for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo((i * w) / 12, 0); g.lineTo((i * w) / 12 + 10, h); g.stroke(); }
    }, { rough: 0.5 });
  },
  decorate(r, THREE, m, H) {
    const st = this._st = { keepers: [] };
    const white = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.2 });
    const netM = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, side: THREE.DoubleSide, wireframe: true });
    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t);
      const grp = new THREE.Group();
      grp.position.set(0, 0, top + GOAL_Y);
      const w = GOAL_HALF * 2 + 8;
      for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 44, 10), white); p.position.set(H.to3X(PLAYFIELD_CX) + sx * (GOAL_HALF + 4), 22, 0); grp.add(p); }
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, w, 10), white); bar.rotation.z = Math.PI / 2; bar.position.set(H.to3X(PLAYFIELD_CX), 44, 0); grp.add(bar);
      const net = new THREE.Mesh(new THREE.BoxGeometry(w, 44, 36, 10, 6, 5), netM); net.position.set(H.to3X(PLAYFIELD_CX), 22, -18); grp.add(net);
      r.tierGroups[t].add(grp);
      // keeper figure
      const k = figure(THREE, { body: t === 10 ? 0xf97316 : 0x16a34a, cap: null, h: 40 });
      const gloves = new THREE.MeshStandardMaterial({ color: 0xfacc15 });
      for (const sx of [-1, 1]) { const gl = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 6), gloves); gl.position.set(sx * 12, 26, 3); k.add(gl); }
      r.tierGroups[t].add(k);
      st.keepers[t] = k;
      // corner flags
      for (const [fx, fy] of [[32, 72], [542, 72], [32, 898], [542, 898]]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 30, 5), white); pole.position.set(H.to3X(fx), 15, top + fy);
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })); flag.position.set(H.to3X(fx) + 6, 26, top + fy);
        r.tierGroups[t].add(pole, flag);
      }
    }
    buildCrowd(r, THREE, { colors: ['#22c55e', '#f8fafc', '#facc15', '#ef4444', '#1d4ed8', '#16a34a'] });
    // Cup Final floodlights: four towers with glowing banks and light beams
    const top10 = tierTopY(10);
    const steel = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.8, roughness: 0.3 });
    const beamM = new THREE.MeshBasicMaterial({ color: 0xfffbeb, transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending });
    for (const [sx, z] of [[-1, 140], [1, 140], [-1, 760], [1, 760]]) {
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(3, 4.5, 220, 6), steel); tower.position.set(sx * 330, 110, top10 + z);
      const bank = new THREE.Mesh(new THREE.BoxGeometry(44, 26, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); bank.position.set(sx * 330, 224, top10 + z); bank.rotation.y = sx * 0.5;
      const beam = new THREE.Mesh(new THREE.ConeGeometry(160, 280, 20, 1, true), beamM); beam.position.set(sx * 240, 110, top10 + z + (z < 400 ? 120 : -120)); beam.rotation.z = sx * -0.7;
      r.tierGroups[10].add(tower, bank, beam);
    }
    // the trophy on a plinth beside the final's goal
    const gold = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.9, roughness: 0.2, emissive: 0x854d0e, emissiveIntensity: 0.4 });
    const cup = new THREE.Group();
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(12, 5, 20, 16, 1, true), gold); bowl.position.y = 52;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(3, 5, 18, 10), gold); stem.position.y = 34;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(18, 24, 18), new THREE.MeshStandardMaterial({ color: 0x111827 })); plinth.position.y = 12;
    for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(5, 1.4, 6, 12), gold); h.position.set(sx * 13, 54, 0); cup.add(h); }
    cup.add(bowl, stem, plinth);
    cup.position.set(H.to3X(450), 0, top10 + 110);
    r.tierGroups[10].add(cup);
    st.cup = cup;
  },
  update(r, t) {
    const st = this._st;
    if (!st) return;
    for (let k = 1; k <= 10; k++) {
      const fig = st.keepers[k];
      const toy = r.m.bashToys.find((b) => b.id === `keeper_${k}`);
      if (!fig || !toy) continue;
      fig.position.set(toy.x - 300, 0, toy.y);
      const d = k === S.round ? S.dive : 0;
      fig.rotation.z = -S.diveDir * d * 1.2;
      fig.position.y = d * 6;
    }
    if (st.cup) st.cup.rotation.y = t * (S.champion ? 3 : 0.6);
  },
  onStart(game) {
    reset();
    startRound(game);
  },
  tick(game, dt) {
    const b = mainBall(game);
    if (!b || S.state === 'idle' || S.state === 'done') return;
    if (S.state === 'trophy') { S.endT += dt; if (S.endT > 9 && game.mode === 'playing') { S.state = 'done'; game.endGame(); } return; }
    const top = tierTopY(S.round);
    // keeper AI: tracks the ball's x (faster each round), dives when a shot comes in close
    const kp = keeperToy(game);
    if (kp) {
      const speed = 150 + S.round * 22;
      const target = b.y < top + 520 && !onRide(b) ? b.x + b.vx * 0.12 : PLAYFIELD_CX;
      const clamped = Math.max(PLAYFIELD_CX - GOAL_HALF + 8, Math.min(PLAYFIELD_CX + GOAL_HALF - 8, target));
      const dx = clamped - kp.x;
      kp.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
      if (b.vy < -300 && b.y < top + KEEPER_Y + 110 && b.y > top + KEEPER_Y && Math.abs(b.x - kp.x) < 60 && S.dive <= 0) { S.dive = 1; S.diveDir = Math.sign(b.x - kp.x) || 1; }
      if (S.dive > 0) { S.dive = Math.max(0, S.dive - dt * 2.2); kp.x += S.diveDir * 90 * dt * S.dive; }
    }
    if (S.state === 'advance') {
      // the ball sails through the open gate; after a beat the next round kicks off one tier up
      S.timer -= dt;
      if (S.timer <= 0 || (b.tier > S.round && b.y < top - 140)) { S.round++; startRound(game, `${ROUNDS[S.round - 1].toUpperCase()} vs ${OPP[S.round - 1].toUpperCase()}`); }
      return;
    }
    if (S.state === 'celebrate') { S.timer -= dt; if (S.timer <= 0) kickoff(game, `KICK-OFF · ${S.gf}–${S.ga}`); return; }
    // match clock
    S.clock += dt;
    if (S.clock >= MATCH_SECONDS) { S.clock = MATCH_SECONDS; return endRound(game); }
    // goal: ball crosses the goal line inside the mouth
    if (b.y < top + GOAL_Y - 4 && Math.abs(b.x - PLAYFIELD_CX) < GOAL_HALF && b.tier === S.round) return goalFor(game, S.counter ? 'counter' : 'shot');
    if (b.y < top + GOAL_Y - 4 && !onRide(b)) { resetBall(game, b, b.x, top + GOAL_Y + 30, -b.vx * 0.5, 260); } // goal kick off the byline
    if (!onRide(b) && b.y > top + 400) S.counter = false;
    if (b.y > top + OUT_LINE && !onRide(b)) return conceded(game);
    if (Math.floor(S.clock * 2) !== S._lastHalfSec) { S._lastHalfSec = Math.floor(S.clock * 2); game.refreshHUD(); }
  },
  events: {
    onRampEnter(game, ramp) { if (ramp.naveAisle && S.state === 'play') { S.counter = true; S.log.counters++; game.showCallout('COUNTER-ATTACK!'); } },
    onBashToy(game, toy) {
      if (toy.kind === 'keeper') { S.log.saves++; game.renderer.spawnPopup(toy.x, toy.y - 30, 'SAVE!', '#f8fafc', true); noiseHit(game, { dur: 0.6, vol: 0.12, freq: 600, q: 0.5 }); }
    },
  },
  hud() {
    const min = Math.min(90 + (S.extra ? 30 : 0), Math.floor((S.clock / MATCH_SECONDS) * 90));
    return `<b>${ROUNDS[S.round - 1].toUpperCase()}</b> · ${min}'${S.extra ? ' ET' : ''}<br/>YOU <b>${S.gf}</b> – ${S.ga} ${OPP[S.round - 1]} · ♥ ${pips(S.lives, 3)}`;
  },
  endDesc() { return S.champion ? 'Champions! You lifted the Cup under the floodlights.' : `Knocked out in the ${ROUNDS[S.round - 1]} — ${S.log.roundsWon} rounds won.`; },
  endSummary() { return `GOALS: <strong>${S.log.goals}</strong> · SAVES FACED: <strong>${S.log.saves}</strong> · ROUNDS WON: <strong>${S.log.roundsWon}</strong>`; },
  qa() { return JSON.parse(JSON.stringify(S)); },
  proof: { S, kickoff, goalFor, conceded, endRound, startRound },
};
export default genre;
