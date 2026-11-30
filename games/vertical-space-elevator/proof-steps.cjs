const bot = `const g = __game, P = __pinball; const b = g.physics.balls[0]; let L = false, R = false;
  if (b) for (const F of g.physics.m.flippers) { if (Math.abs(F.py - b.y) < 46 && Math.abs(F.px - b.x) < 92 && b.vy > -50 && !b.rampState && !b.wireformState) { if (F.px < 286) L = true; else R = true; } }
  P.setFlippers(L, R);`;
const tether = (cells, wantAligned) => `(() => { const P = __pinball, S = __genre.proof.S, pr = __genre.proof; S.state = 'climb'; S.cells = ${cells}; let k = 0; while (pr.aligned() === ${wantAligned} && k < 600) { P.simFrames(1); k++; } while (pr.aligned() !== ${wantAligned} && k < 1200) { P.simFrames(1); k++; }
   const t0 = (10 - S.band) * 920; const d0 = S.log.docks, a0 = S.log.aborts, b0 = S.band; P.placeBall(286, t0 + 640, 0, -1300); __game.physics.balls[0].rampCooldown = 0;
   // the ride takes time: re-align the ring at completion for the aligned case
   let f = 0; for (; f < 200; f++) { if (${wantAligned}) S.ringA = 0; else S.ringA = Math.PI; P.simFrames(1); if (S.log.docks > d0 || S.log.aborts > a0) break; }
   let g2 = 0; for (; g2 < 300; g2++) { P.simFrames(1); if (S.band > b0) break; } for (let i = 0; i < 10; i++) P.stepFrames(1);
   return { docks: S.log.docks - d0, aborts: S.log.aborts - a0, bandFrom: b0, bandTo: S.band }; })()`;
module.exports = [
  { name: 'band_wide', code: `(() => { const P = __pinball; P.simFrames(200); for (let i = 0; i < 4; i++) P.stepFrames(1); return __genre.proof.debris.filter(d => d.on).length; })()`, shot: true },
  { name: 'satellite_cells', code: `(() => { const P = __pinball, S = __genre.proof.S; const sats = __game.machine.bumpers.filter(b => b.sat && b.tier === S.band); const c0 = S.cells; for (const s of sats.slice(0, 3)) { P.placeBall(s.x, s.y + s.r + 14, 0, -300); P.simFrames(6); } return { cells: S.cells, gained: S.cells - c0, sats: sats.length }; })()` },
  { name: 'dock_abort_misaligned', code: tether(3, false) },
  { name: 'dock_aligned_lift', code: tether(3, true), shot: true },
  { name: 'debris_hull', code: `(() => { const P = __pinball, S = __genre.proof.S; S.state = 'climb'; const h0 = S.hull; const t0 = (10 - S.band) * 920; const d = __genre.proof.debris[0]; Object.assign(d, { on: true, x: 200, y: t0 + 470, vx: 200, r: 10 }); P.placeBall(240, t0 + 470, 0, 0); P.simFrames(20); return { hullBefore: h0, hullAfter: S.hull, debrisHits: S.log.debrisHits }; })()` },
  { name: 'bot_60s', code: `(() => { const P = __pinball, S = __genre.proof.S; let f = 0; while (f < 3600 && S.state !== 'done') { ${bot} P.simFrames(1); f++; } P.setFlippers(false, false); return { simSec: f / 60, band: S.band, cells: S.cells, lives: S.lives, log: S.log }; })()` },
  { name: 'station_earthrise', code: `(() => { const P = __pinball, S = __genre.proof.S; P.start(); P.simFrames(3); S.band = 10; __genre.proof.startBand(__game); P.simFrames(10); S.ringA = 0; __genre.proof.dockAttempt(__game, __game.physics.balls[0]); P.simFrames(160); for (let i = 0; i < 30; i++) P.stepFrames(1); return { earth: S.earth, balls: P.getState().activeBalls }; })()`, shot: true },
];
