const bot = `const g = __game, P = __pinball; const b = g.physics.balls[0]; let L = false, R = false;
  if (b) for (const F of g.physics.m.flippers) { if (Math.abs(F.py - b.y) < 46 && Math.abs(F.px - b.x) < 92 && b.vy > -50 && !b.rampState && !b.wireformState) { if (F.px < 286) L = true; else R = true; } }
  P.setFlippers(L, R);`;
const aisle = (wantUp) => `(() => { const P = __pinball, S = __genre.proof.S; const pr = __genre.proof; pr.inbound(__game); P.simFrames(2);
   let k = 0; while (pr.defUp() !== ${wantUp} && k < 400) { P.simFrames(1); k++; }
   const t0 = (10 - S.tier) * 920; const d0 = S.log.dunks, b0 = S.log.blocks; P.placeBall(286, t0 + 640, 0, -1300); __game.physics.balls[0].rampCooldown = 0;
   let f = 0; for (; f < 120; f++) { P.simFrames(1); if (S.log.dunks > d0 || S.log.blocks > b0) break; } for (let i = 0; i < 8; i++) P.stepFrames(1);
   return { frames: f, dunks: S.log.dunks - d0, blocks: S.log.blocks - b0, pts: S.pts }; })()`;
module.exports = [
  { name: 'tipoff_wide', code: `(() => { __pinball.stepFrames(30); return __genre.proof.S.state; })()`, shot: true },
  { name: 'slam_dunk_defender_down', code: aisle(false), shot: true },
  { name: 'blocked_defender_up', code: aisle(true) },
  { name: 'jumper_through_rim', code: `(() => { const P = __pinball, S = __genre.proof.S; __genre.proof.inbound(__game); P.simFrames(2); const t0 = (10 - S.tier) * 920; const j0 = S.log.jumpers; P.placeBall(286, t0 + 200, 0, -500); let f = 0; for (; f < 40; f++) { P.simFrames(1); if (S.log.jumpers > j0) break; } for (let i = 0; i < 6; i++) P.stepFrames(1); return { frames: f, jumpers: S.log.jumpers - j0, pts: S.pts }; })()`, shot: true },
  { name: 'bot_possessions_60s', code: `(() => { const P = __pinball, S = __genre.proof.S; let f = 0; const l0 = JSON.stringify(S.log); while (f < 3600 && S.state !== 'done') { ${bot} P.simFrames(1); f++; } P.setFlippers(false, false); return { simSec: f / 60, tier: S.tier, pts: S.pts, lives: S.lives, log: S.log }; })()` },
  { name: 'quota_fast_break', code: `(() => { const P = __pinball, S = __genre.proof.S; const t0 = S.tier; S.lives = 3; S.state = 'play'; S.tierPts = 99; __genre.proof.fastBreak(__game); let f = 0; for (; f < 120; f++) { P.simFrames(1); if (S.tier > t0) break; } for (let i = 0; i < 30; i++) P.stepFrames(1); return { from: t0, to: S.tier, frames: f }; })()`, shot: true },
  { name: 'buzzer_beater', code: `(() => { const P = __pinball, S = __genre.proof.S; S.tier = 9; S.state = 'play'; S.tierPts = 99; __genre.proof.fastBreak(__game); P.simFrames(60); const clk = S.clock; P.placeBall(286, 200, 0, -500); let f = 0; for (; f < 60; f++) { P.simFrames(1); if (S.champion) break; } for (let i = 0; i < 30; i++) P.stepFrames(1); return { tier: S.tier, buzzerClockAtStart: +clk.toFixed(1), champion: S.champion, balls: P.getState().activeBalls }; })()`, shot: true },
];
