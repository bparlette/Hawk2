// FAST BREAK — Vertical Basketball (Opus, Vertical Slate #6)
// Engine: ../vertical-engine. Tiers = stages of the game up the court; a hoop + backboard crowns every tier.
// Signature mechanism: THE SLAM — the centre aisle is the fast-break lane; at the rim a defender jumps on a rhythm.
// Time it while he's down for a DUNK (slow-mo slam, rim shake); arrive while he's up and he BLOCKS it.
// Jump shot through the rim = 2, left ramp = LAYUP 2, the long right/back ramp = THREE. 24 s shot clock;
// reach the tier's points quota to open the fast break to the next tier. Tier 10 = the BUZZER-BEATER.
import { resetBall, mainBall, onRide, openGate, beep, noiseHit, deckPainter, canvasBallMaterial, figure, pips, buildCrowd, tierTopY, PLAYFIELD_CX } from '../vertical-engine/src/kit.js';

const STAGES = ['Tip-Off', '1st Quarter', '2nd Quarter', 'Halftime Run', '3rd Quarter', 'Fourth Quarter', 'Crunch Time', 'Overtime', 'Double Overtime', 'BUZZER-BEATER'];
const RIM_Y = 150, RIM_R = 22, DEF_Y = 214, INBOUND_Y = 470, OUT_LINE = 872, SHOT_CLOCK = 24, BUZZER = 12;
const quota = (t) => 4 + t * 2;

const S = {};
function reset() {
  Object.assign(S, { tier: 1, pts: 0, tierPts: 0, clock: SHOT_CLOCK, lives: 3, state: 'idle', timer: 0, defPhase: 0, champion: false, endT: 0, lastRimT: -9,
    log: { jumpers: 0, layups: 0, threes: 0, dunks: 0, blocks: 0, turnovers: 0, violations: 0, tiersCleared: 0 } });
}
reset();
const defUp = () => (S.defPhase % 2.4) < 0.9; // defender in the air 0.9 s of every 2.4 s

function inbound(game, msg) {
  const b = mainBall(game);
  if (!b) return;
  resetBall(game, b, PLAYFIELD_CX + (Math.random() - 0.5) * 60, tierTopY(S.tier) + INBOUND_Y, (Math.random() - 0.5) * 140, 240);
  S.state = 'play';
  if (msg) game.showCallout(msg);
  game.refreshHUD();
}
function score(game, n, label, kind) {
  const top = tierTopY(S.tier);
  S.pts += n; S.tierPts += n; S.log[kind]++;
  S.clock = S.tier === 10 ? S.clock : SHOT_CLOCK;
  game.addScore(Math.round(n * 4000 * S.tier * game.multiplier));
  game.renderer.spawnPopup(PLAYFIELD_CX, top + RIM_Y + 50, `${label} +${n}`, n === 3 ? '#60a5fa' : '#fb923c', true);
  game.renderer.spawnRing(PLAYFIELD_CX, top + RIM_Y, 60, '#fb923c', 3);
  noiseHit(game, { dur: 1.3, vol: 0.14, freq: 520, q: 0.4 });
  beep(game, n === 3 ? [76, 79, 84] : [72, 76], { type: 'square', step: 0.08, dur: 0.12, vol: 0.06 });
  S.lastRimT = game.physics.time;
  game.showCallout(`${label}! ${S.tierPts}/${quota(S.tier)}`);
  if (S.tier === 10) { S.champion = true; S.state = 'trophy'; game.showCallout('BUZZER-BEATER! CHAMPIONS!'); game.triggerCrownMultiball(); game.renderer.spawnConfetti(PLAYFIELD_CX, top + 300, ['#fb923c', '#ffffff', '#1d4ed8'], 40); return; }
  if (S.tierPts >= quota(S.tier)) return fastBreak(game);
  S.state = 'made'; S.timer = 0.8;
  game.refreshHUD();
}
function fastBreak(game) {
  S.log.tiersCleared++;
  openGate(game, S.tier);
  const b = mainBall(game);
  resetBall(game, b, PLAYFIELD_CX, tierTopY(S.tier) + 200, 0, -950);
  game.showCallout(`FAST BREAK → ${STAGES[S.tier].toUpperCase()}`);
  S.state = 'advance'; S.timer = 0.7;
}
function turnover(game, why) {
  S.log.turnovers++;
  if (why === 'SHOT CLOCK VIOLATION') {
    S.log.violations++; S.lives--;
    if (S.lives <= 0) { S.state = 'done'; game.showCallout('GAME OVER — OUT OF POSSESSIONS'); setTimeout(() => game.endGame(), 1200); return; }
    S.clock = SHOT_CLOCK;
  }
  game.renderer.spawnPopup(PLAYFIELD_CX, tierTopY(S.tier) + 760, why, '#f87171', true);
  beep(game, [50, 45], { type: 'sawtooth', step: 0.15, dur: 0.2, vol: 0.06 });
  inbound(game, why);
}

const genre = {
  homage: false,
  cathedralDressing: false,
  noEngineSummit: true,
  quietGates: true,
  barrierLabel: () => S.tier === 10 ? `BUZZER ${Math.max(0, S.clock).toFixed(1)}s` : `NEED ${Math.max(0, quota(S.tier) - S.tierPts)} PTS · SHOT ${Math.max(0, Math.ceil(S.clock))}`,
  copy: {
    title: 'FAST BREAK — Vertical Basketball', heading: 'FAST BREAK', tag: 'TEN STAGES UP THE COURT', eyebrow: '10-TIER VERTICAL ARENA', brandHtml: 'FAST<br/>BREAK',
    desc: 'A hoop crowns every tier. Jumpers through the rim are 2, the left ramp is a LAYUP, the long back ramp is a THREE. The centre aisle is the fast-break lane — time it while the defender is down for a SLAM DUNK. Beat the 24-second shot clock, make the quota, break up-court. Win it at the buzzer.',
    play: 'TIP OFF', endHeading: 'FINAL BUZZER', accent: '#fb923c',
  },
  themes: STAGES.map((n, i) => ({ name: n, homage: 'Arena', barrierName: 'Half-Court', palette: { primary: i === 9 ? '#fb923c' : '#f59e0b' } })),
  aisle: { label: 'FAST-BREAK LANE', color: '#fdba74', glow: '#ffffff', sealedExitVx: 0, sealedExitVy: -420 },
  rewrite(msg) { if (/LAUNCHED INTO|BALL SAVER|HOLD SPACE|ORBS IN PLAY|DROPPED TO TIER|SKILL SHOT|SHATTERED|SEAL|GATE|^TIER \d+: /.test(msg)) return null; return msg; },
  paintDeck(g, t, W, H) {
    const P = deckPainter(W, H);
    // hardwood planks
    for (let x = 0; x < 600; x += 20) for (let y = 0; y < 920; y += 120) P.rect(g, x, y + ((x / 20) % 3) * 40 - 40, 20, 120, ['#c98b4a', '#d39553', '#bf8243', '#cf9050'][(x / 20 + y / 120) % 4 | 0]);
    for (let x = 0; x < 600; x += 20) P.line(g, x, 0, x, 920, 'rgba(90,50,20,0.35)', 1);
    const L = '#fff7ed', paint = t === 10 ? '#1d4ed8' : '#b91c1c';
    P.rect(g, PLAYFIELD_CX - 70, 60, 140, 200, paint);                       // the key
    g.strokeStyle = L; g.lineWidth = 3 * P.sx; g.strokeRect(P.X(PLAYFIELD_CX - 70), P.Y(60), P.X(140), P.Y(200));
    P.circle(g, PLAYFIELD_CX, 260, 55, null, L, 3);                          // free-throw circle
    g.beginPath(); g.arc(P.X(PLAYFIELD_CX), P.Y(RIM_Y), P.X(215), 0.12, Math.PI - 0.12); g.stroke(); // three-point arc
    P.line(g, PLAYFIELD_CX - 215, 60, PLAYFIELD_CX - 213, RIM_Y + 26, L, 3); P.line(g, PLAYFIELD_CX + 215, 60, PLAYFIELD_CX + 213, RIM_Y + 26, L, 3);
    P.line(g, 30, 560, 545, 560, L, 3);                                       // half-court
    P.circle(g, PLAYFIELD_CX, 560, 60, paint, L, 3);
    P.text(g, t === 10 ? 'FINALS' : 'FB', PLAYFIELD_CX, 560, 34, '#fff7ed');
    P.rect(g, 0, 0, 600, 60, '#7c2d12');
    P.text(g, STAGES[t - 1].toUpperCase(), PLAYFIELD_CX, 34, 22, '#fde68a');
    P.noise(g, 0.04); P.vignette(g, 0.3);
    return true;
  },
  patchMachine(m, H) {
    for (let t = 1; t <= 10; t++) {
      const top = H.tierTopY(t);
      // rim posts (physics) so misses clang off the iron
      m.posts.push({ x: PLAYFIELD_CX - RIM_R - 4, y: top + RIM_Y, r: 4, tier: t, color: '#f97316', ring: '#f97316' });
      m.posts.push({ x: PLAYFIELD_CX + RIM_R + 4, y: top + RIM_Y, r: 4, tier: t, color: '#f97316', ring: '#f97316' });
      // the rim defender: physics only while he is in the air
      m.bashToys.push({ id: `def_${t}`, tier: t, kind: 'defender', noMesh: true, x: PLAYFIELD_CX, y: top + DEF_Y, r: 22, hits: 0, hitsNeeded: 999, recoil: 0, score: 200, color: '#1d4ed8', ring: '#ffffff', label: 'BLOCK', off: true });
    }
    for (const bar of m.barriers) bar.hp = bar.maxHp = 999;
    m.saverPosts.length = 0;
  },
  ballMaterial(THREE) {
    return canvasBallMaterial(THREE, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f97316'); gr.addColorStop(1, '#c2410c');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#1c1917'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
      for (const x of [w * 0.25, w * 0.75]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, h / 2 + Math.sin((x / w) * Math.PI * 2) * h * 0.38); g.stroke();
      for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
    }, { rough: 0.75 });
  },
  decorate(r, THREE, m, H) {
    const st = this._st = { defs: [], nets: [] };
    const glass = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide });
    const orange = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0x7c2d12, emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.3 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x6b7280, metalness: 0.8, roughness: 0.35 });
    const netM = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.7 });
    for (let t = 1; t <= 10; t++) {
      const top = tierTopY(t);
      const hoop = new THREE.Group();
      hoop.position.set(0, 0, top + RIM_Y);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(4, 5, 70, 8), steel); pole.position.set(0, 35, -40);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(6, 6, 32), steel); arm.position.set(0, 68, -24);
      const board = new THREE.Mesh(new THREE.BoxGeometry(80, 48, 2), glass); board.position.set(0, 72, -8);
      const square = new THREE.Mesh(new THREE.EdgesGeometry(new THREE.BoxGeometry(30, 22, 2)), new THREE.LineBasicMaterial({ color: 0xffffff })); square.position.set(0, 64, -7);
      const frame = new THREE.Mesh(new THREE.EdgesGeometry(new THREE.BoxGeometry(80, 48, 2)), new THREE.LineBasicMaterial({ color: 0xf97316 })); frame.position.set(0, 72, -8);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(RIM_R, 1.8, 8, 28), orange); rim.rotation.x = Math.PI / 2; rim.position.set(0, 50, 14);
      const net = new THREE.Mesh(new THREE.CylinderGeometry(RIM_R, RIM_R * 0.6, 22, 12, 3, true), netM); net.position.set(0, 39, 14);
      hoop.add(pole, arm, board, square, frame, rim, net);
      r.tierGroups[t].add(hoop);
      st.nets[t] = { net, rim };
      const d = figure(THREE, { body: t === 10 ? 0x7c3aed : 0x1d4ed8, h: 44 });
      for (const sx of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 20, 6), new THREE.MeshStandardMaterial({ color: 0xf1c27d })); a.position.set(sx * 9, 38, 0); a.rotation.z = sx * 0.2; d.add(a); }
      d.position.set(0, 0, top + DEF_Y);
      r.tierGroups[t].add(d);
      st.defs[t] = d;
    }
    buildCrowd(r, THREE, { colors: ['#fb923c', '#1d4ed8', '#f8fafc', '#facc15', '#b91c1c'] });
    // arena jumbotron above the final hoop
    const jt = new THREE.Mesh(new THREE.BoxGeometry(150, 60, 50), new THREE.MeshStandardMaterial({ color: 0x111827, emissive: 0x1d4ed8, emissiveIntensity: 0.6 }));
    jt.position.set(0, 150, tierTopY(10) - 40); // hung above the far baseline, clear of the final hoop
    r.tierGroups[10].add(jt);
  },
  update(r, t) {
    const st = this._st; if (!st) return;
    for (let k = 1; k <= 10; k++) {
      const d = st.defs[k]; if (!d) continue;
      const up = k === S.tier && defUp();
      const ph = (S.defPhase % 2.4) / 0.9;
      d.position.y = up ? Math.sin(Math.min(1, ph) * Math.PI) * 34 : 0;
      d.rotation.y = Math.sin(t * 2 + k) * 0.3;
      const n = st.nets[k];
      const sw = Math.max(0, 1 - (r.phys.time - S.lastRimT) * 1.5) * (k === S.tier ? 1 : 0);
      n.net.scale.set(1 - sw * 0.25, 1 + sw * 0.5, 1 - sw * 0.25);
      n.rim.rotation.z = sw * Math.sin(t * 40) * 0.08;
    }
  },
  onStart(game) { reset(); inbound(game, 'TIP-OFF!'); },
  tick(game, dt) {
    const b = mainBall(game);
    if (!b || S.state === 'idle' || S.state === 'done') return;
    if (S.state === 'trophy') { S.endT += dt; if (S.endT > 9 && game.mode === 'playing') { S.state = 'done'; game.endGame(); } return; }
    const top = tierTopY(S.tier);
    S.defPhase += dt;
    const def = game.machine.bashToys.find((x) => x.id === `def_${S.tier}`);
    if (def) def.off = !defUp();
    if (S.state === 'advance') { S.timer -= dt; if (S.timer <= 0) { S.tier++; S.tierPts = 0; S.clock = S.tier === 10 ? BUZZER : SHOT_CLOCK; inbound(game, S.tier === 10 ? `BUZZER-BEATER · ${BUZZER} SECONDS` : STAGES[S.tier - 1].toUpperCase()); } return; }
    if (S.state === 'made') { S.timer -= dt; if (S.timer <= 0) inbound(game); return; }
    S.clock -= dt;
    if (S.clock <= 0) {
      if (S.tier === 10) { S.state = 'done'; game.showCallout('BUZZER — NO GOOD'); setTimeout(() => game.endGame(), 1500); return; }
      return turnover(game, 'SHOT CLOCK VIOLATION');
    }
    // jump shot: ball rises through the rim
    if (!onRide(b) && b.vy < -120 && Math.abs(b.x - PLAYFIELD_CX) < RIM_R - 4 && b.y < top + RIM_Y + 6 && b.y > top + RIM_Y - 14 && b.tier === S.tier) {
      resetBall(game, b, PLAYFIELD_CX, top + RIM_Y + 20, 0, 160);
      return score(game, 2, 'JUMPER', 'jumpers');
    }
    if (b.y < top + 70 && !onRide(b)) resetBall(game, b, b.x, top + 100, -b.vx * 0.4, 240); // off the backboard
    if (b.y > top + OUT_LINE && !onRide(b)) return turnover(game, 'TURNOVER');
    if (Math.floor(S.clock * 2) !== S._h) { S._h = Math.floor(S.clock * 2); game.refreshHUD(); }
  },
  events: {
    onRampComplete(game, ramp, ball) {
      if (S.state !== 'play') return;
      if (ramp.naveAisle) {
        if (defUp()) {
          S.log.blocks++;
          const top = tierTopY(S.tier);
          game.renderer.spawnPopup(PLAYFIELD_CX, top + DEF_Y - 30, 'BLOCKED!', '#93c5fd', true);
          noiseHit(game, { dur: 0.15, vol: 0.4, freq: 300, q: 1 });
          resetBall(game, ball, PLAYFIELD_CX + (Math.random() < 0.5 ? -60 : 60), top + DEF_Y + 30, (Math.random() - 0.5) * 500, 520);
          return;
        }
        game.slowmoT = 0.6;
        game.pushIn(PLAYFIELD_CX, tierTopY(S.tier) + RIM_Y, 1.0);
        game.renderer.addShake(9);
        resetBall(game, ball, PLAYFIELD_CX, tierTopY(S.tier) + RIM_Y + 24, 0, 120);
        return score(game, 2, 'SLAM DUNK', 'dunks');
      }
      if (ramp.entry.x < PLAYFIELD_CX) score(game, 2, 'LAYUP', 'layups');
      else score(game, 3, 'THREE!', 'threes');
    },
    onBashToy(game, toy) { if (toy.kind === 'defender') S.log.blocks++; },
  },
  hud() {
    const label = S.tier === 10 ? `<b>BUZZER</b> ${Math.max(0, S.clock).toFixed(1)}s` : `<b>SHOT</b> ${Math.max(0, Math.ceil(S.clock))}`;
    return `<b>${STAGES[S.tier - 1].toUpperCase()}</b> · ${label}<br/>PTS ${S.pts} · TIER ${S.tierPts}/${quota(S.tier)} · ♥ ${pips(S.lives, 3)}${defUp() ? ' · <b>D UP</b>' : ''}`;
  },
  endDesc() { return S.champion ? 'Buzzer-beater — champions!' : `Reached ${STAGES[S.tier - 1]} with ${S.pts} points.`; },
  endSummary() { return `PTS: <strong>${S.pts}</strong> · DUNKS: <strong>${S.log.dunks}</strong> · THREES: <strong>${S.log.threes}</strong> · BLOCKED: <strong>${S.log.blocks}</strong>`; },
  qa() { return JSON.parse(JSON.stringify({ ...S, defUp: defUp() })); },
  proof: { S, inbound, score, fastBreak, turnover, defUp },
};
export default genre;
