// In-page proof snippets for the vertical-engine harness (tools/proof.cjs)
const top = (t) => (10 - t) * 920;
module.exports = [
  { name: 'windup_wide', code: `(() => { const P = __pinball; P.stepFrames(30); return __genre.proof.S.state; })()`, shot: true },
  { name: 'strikeout_no_swing', code: `(() => { const P = __pinball, S = __genre.proof.S; P.setFlippers(false, false); const o0 = S.outs; let f = 0; for (; f < 600; f++) { P.simFrames(1); if (S.outs > o0) break; } return { frames: f, outs: S.outs, pitches: S.pitches }; })()` },
  { name: 'auto_bat_12_pitches', code: `(() => { const P = __pinball, S = __genre.proof.S; const g = __game; let f = 0; const p0 = S.pitches;
      while (S.pitches - p0 < 12 && f < 12000 && S.inning < 4) { const b = g.physics.balls[0]; const t0 = ${'(10 - Math.min(10, S.inning)) * 920'};
        let L = false, R = false; if (b && S.state === 'live' && b.vy > 0 && b.y > t0 + 740 && b.y < t0 + 830) { if (b.x < 286) L = true; else R = true; }
        P.setFlippers(L, R); P.simFrames(1); f++; }
      P.setFlippers(false, false); return { frames: f, pitches: S.pitches - p0, log: S.log, contacts: S.contacts.slice(0, 12), runs: S.runs, inning: S.inning, outs: S.outs }; })()` },
  { name: 'home_run', code: `(() => { const P = __pinball, S = __genre.proof.S; const pr = __genre.proof; pr.toMound(__game); S.timer = 0; P.simFrames(2);
      const t0 = (10 - Math.min(10, S.inning)) * 920; const h0 = S.log.homers; P.placeBall(286, t0 + 640, 0, -1700); __game.physics.balls[0].rampCooldown = 0; S.state = 'live'; S.contact = 1500;
      for (let i = 0; i < 14; i++) P.stepFrames(1); return { homers: S.log.homers - h0, runs: S.runs, state: S.state }; })()`, shot: true },
  { name: 'three_outs_next_inning', code: `(() => { const P = __pinball, S = __genre.proof.S; const i0 = S.inning; while (S.inning === i0) __genre.proof.out(__game); for (let i = 0; i < 40; i++) P.stepFrames(1); return { from: i0, to: S.inning, outs: S.outs, peakTier: P.getState().peakTier }; })()`, shot: true },
  { name: 'walkoff_summit', code: `(() => { const P = __pinball, S = __genre.proof.S; S.inning = 9; S.outs = 2; __genre.proof.out(__game); P.simFrames(70);
      const t0 = 0; S.state = 'live'; P.placeBall(286, t0 + 325 + 70, 0, -800); let f = 0; for (; f < 40; f++) { P.simFrames(1); if (S.walkoff) break; } for (let i = 0; i < 20; i++) P.stepFrames(1);
      return { inning: S.inning, walkoff: S.walkoff, balls: P.getState().activeBalls, runs: S.runs }; })()`, shot: true },
];
