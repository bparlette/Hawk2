const bot = `const g = __game, P = __pinball; const b = g.physics.balls[0]; let L = false, R = false;
  if (b) for (const F of g.physics.m.flippers) { if (Math.abs(F.py - b.y) < 46 && Math.abs(F.px - b.x) < 92 && b.vy > -50 && !b.rampState && !b.wireformState) { if (F.px < 286) L = true; else R = true; } }
  P.setFlippers(L, R);`;
const leapAt = (target) => `(() => { const P = __pinball, S = __genre.proof.S, g = __game; S.state = 'swim'; S.held = false; S.stamina = 100; const t0 = (10 - S.reach) * 920;
   P.placeBall(286, t0 + 652, 0, 0); P.simFrames(2); const held = S.held; g.physics.plungerCharging = true; g.physics.plungerCharge = 0; let f = 0;
   while (g.physics.plungerCharge < ${target} && f < 200) { P.simFrames(1); f++; } g.physics.releasePlunger(); const r0 = S.reach; P.simFrames(2);
   const out = { held, charge: +S.log.bestCharge, clean: S.log.clean, short: S.log.short, smack: S.log.smack };
   let k = 0; for (; k < 420; k++) { P.simFrames(1); if (S.reach > r0) break; } for (let i = 0; i < 4; i++) P.stepFrames(1); out.reachFrom = r0; out.reachTo = S.reach; return out; })()`;
module.exports = [
  { name: 'river_wide', code: `(() => { __pinball.stepFrames(40); return __genre.proof.S.state; })()`, shot: true },
  { name: 'bear_swipe', code: `(() => { const P = __pinball, S = __genre.proof.S; S.stamina = 60; const t0 = (10 - S.reach) * 920; const bear = __game.machine.bashToys.find(b => b.id === 'bear_' + S.reach + '_-1'); P.placeBall(bear.baseX + 70, bear.y + 6, -400, 0); let f = 0; for (; f < 60; f++) { P.simFrames(1); if (S.log.swipes) break; } for (let i = 0; i < 4; i++) P.stepFrames(1); return { frames: f, swipes: S.log.swipes, stamina: S.stamina }; })()`, shot: true },
  { name: 'bot_feeding_60s', code: `(() => { const P = __pinball, S = __genre.proof.S; S.stamina = 0; let f = 0; while (f < 3600 && S.stamina < 100 && S.state === 'swim') { ${bot} P.simFrames(1); f++; } P.setFlippers(false, false); return { simSecToFullStamina: +(f / 60).toFixed(1), stamina: S.stamina, feeds: S.log.feeds, swipes: S.log.swipes }; })()` },
  { name: 'leap_too_short', code: leapAt(0.4) },
  { name: 'leap_smack_ledge', code: leapAt(0.99) },
  { name: 'leap_clean_next_reach', code: leapAt(0.8), shot: true },
  { name: 'spawning_pool', code: `(() => { const P = __pinball, S = __genre.proof.S; S.reach = 10; __genre.proof.startReach(__game); for (let i = 0; i < 40; i++) P.stepFrames(1); return { reach: S.reach, spawned: S.spawned, balls: P.getState().activeBalls }; })()`, shot: true },
];
