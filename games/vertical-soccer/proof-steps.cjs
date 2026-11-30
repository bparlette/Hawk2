const bot = `const g = __game, P = __pinball; const b = g.physics.balls[0]; let L = false, R = false;
  if (b) for (const F of g.physics.m.flippers) { if (Math.abs(F.py - b.y) < 46 && Math.abs(F.px - b.x) < 92 && b.vy > -50 && !b.rampState && !b.wireformState) { if (F.px < 286) L = true; else R = true; } }
  P.setFlippers(L, R);`;
module.exports = [
  { name: 'kickoff_wide', code: `(() => { __pinball.stepFrames(30); return __genre.proof.S.state; })()`, shot: true },
  { name: 'counter_attack_goal', code: `(() => { const P = __pinball, S = __genre.proof.S; const k = __game.machine.bashToys.find(b => b.id === 'keeper_' + S.round); k.x = 250; const g0 = S.log.goals; const t0 = (10 - S.round) * 920;
      P.placeBall(286, t0 + 640, 0, -1000); __game.physics.balls[0].rampCooldown = 0; let f = 0; for (; f < 160; f++) { P.simFrames(1); if (S.log.goals > g0) break; } for (let i = 0; i < 6; i++) P.stepFrames(1);
      return { frames: f, goals: S.log.goals - g0, counters: S.log.counters, score: S.gf + '-' + S.ga }; })()`, shot: true },
  { name: 'keeper_save', code: `(() => { const P = __pinball, S = __genre.proof.S; const t0 = (10 - S.round) * 920; __genre.proof.kickoff(__game); P.simFrames(2); const k = __game.machine.bashToys.find(b => b.id === 'keeper_' + S.round); k.x = 286; const s0 = S.log.saves;
      P.placeBall(286, t0 + 330, 0, -900); let f = 0; for (; f < 60; f++) { P.simFrames(1); if (S.log.saves > s0) break; } for (let i = 0; i < 4; i++) P.stepFrames(1); return { frames: f, saves: S.log.saves - s0, dive: S.dive }; })()`, shot: true },
  { name: 'bot_full_match', code: `(() => { const P = __pinball, S = __genre.proof.S; const r0 = S.round; __genre.proof.startRound(__game); let f = 0;
      while (f < 60 * 70 && S.round === r0 && S.state !== 'done') { ${bot} P.simFrames(1); f++; } P.setFlippers(false, false);
      return { simSec: +(f / 60).toFixed(1), round: S.round, log: S.log, lives: S.lives }; })()` },
  { name: 'round_won_advance', code: `(() => { const P = __pinball, S = __genre.proof.S; const r0 = S.round; S.gf = 2; S.ga = 0; __genre.proof.endRound(__game); let f = 0; for (; f < 200; f++) { P.simFrames(1); if (S.round > r0) break; } for (let i = 0; i < 30; i++) P.stepFrames(1); return { from: r0, to: S.round, frames: f, state: S.state }; })()`, shot: true },
  { name: 'cup_final_champions', code: `(() => { const P = __pinball, S = __genre.proof.S; S.round = 10; __genre.proof.startRound(__game); P.simFrames(30); S.gf = 1; S.ga = 0; __genre.proof.endRound(__game); for (let i = 0; i < 40; i++) P.stepFrames(1); return { champion: S.champion, balls: P.getState().activeBalls }; })()`, shot: true },
];
