const bot = `const g = __game, P = __pinball; const b = g.physics.balls[0]; let L = false, R = false;
  if (b) for (const F of g.physics.m.flippers) { if (Math.abs(F.py - b.y) < 46 && Math.abs(F.px - b.x) < 92 && b.vy > -50 && !b.rampState && !b.wireformState) { if (F.px < 286) L = true; else R = true; } }
  P.setFlippers(L, R);`;
const throughBeam = (wantOn) => `(() => { const P = __pinball, S = __genre.proof.S, pr = __genre.proof; const bm = pr.beamsFor(S.floor)[0]; let k = 0; while (pr.beamOn(bm) === ${wantOn} && k < 300) { P.simFrames(1); k++; } while (pr.beamOn(bm) !== ${wantOn} && k < 600) { P.simFrames(1); k++; } S.alarm = 0;
   const t0 = (10 - S.floor) * 920; const h0 = S.log.laserHits, s0 = S.log.slipThroughs; P.placeBall(286, t0 + bm.y + 40, 0, -500); let f = 0; for (; f < 20; f++) { P.simFrames(1); if (S.log.laserHits > h0 || S.log.slipThroughs > s0) break; }
   for (let i = 0; i < 3; i++) P.stepFrames(1); return { beamOn: ${wantOn}, laserHits: S.log.laserHits - h0, slipped: S.log.slipThroughs - s0, alarm: Math.round(S.alarm), vyAfter: Math.round(__game.physics.balls[0].vy) }; })()`;
module.exports = [
  { name: 'floor_wide', code: `(() => { __pinball.stepFrames(40); return __genre.proof.S.state; })()`, shot: true },
  { name: 'laser_live_blocks', code: throughBeam(true), shot: true },
  { name: 'laser_dark_slip', code: throughBeam(false) },
  { name: 'keycards_unlock', code: `(() => { const P = __pinball, S = __genre.proof.S; const t0 = (10 - S.floor) * 920; for (const k of S.keys) { P.placeBall(k.x, t0 + k.y + 4, 0, -20); P.simFrames(2); } return { cards: S.cards, state: S.state }; })()` },
  { name: 'elevator_next_floor', code: `(() => { const P = __pinball, S = __genre.proof.S; const f0 = S.floor; const t0 = (10 - S.floor) * 920; P.placeBall(286, t0 + 640, 0, -1300); __game.physics.balls[0].rampCooldown = 0; let f = 0; for (; f < 400; f++) { P.simFrames(1); if (S.floor > f0) break; } for (let i = 0; i < 30; i++) P.stepFrames(1); return { from: f0, to: S.floor, frames: f }; })()`, shot: true },
  { name: 'lockdown', code: `(() => { const P = __pinball, S = __genre.proof.S; const l0 = S.lives; S.alarm = 99; const bm = __genre.proof.beamsFor(S.floor)[0]; let k = 0; while (!__genre.proof.beamOn(bm) && k < 300) { P.simFrames(1); k++; } const t0 = (10 - S.floor) * 920; P.placeBall(286, t0 + bm.y + 40, 0, -500); P.simFrames(12); return { livesBefore: l0, livesAfter: S.lives, lockdowns: S.log.lockdowns }; })()` },
  { name: 'bot_60s', code: `(() => { const P = __pinball, S = __genre.proof.S; let f = 0; while (f < 3600 && S.state !== 'done') { ${bot} P.simFrames(1); f++; } P.setFlippers(false, false); return { simSec: f / 60, floor: S.floor, lives: S.lives, log: S.log }; })()` },
  { name: 'vault_loot_parachute', code: `(() => { const P = __pinball, S = __genre.proof.S; P.start(); P.simFrames(3); S.floor = 10; __genre.proof.startFloor(__game); P.simFrames(20); P.placeBall(286, 325 + 80, 0, -700); let f = 0; for (; f < 40; f++) { P.simFrames(1); if (S.loot) break; } P.simFrames(400); for (let i = 0; i < 10; i++) P.stepFrames(1); return { loot: S.loot, chute: S.chute, balls: P.getState().activeBalls }; })()`, shot: true },
];
