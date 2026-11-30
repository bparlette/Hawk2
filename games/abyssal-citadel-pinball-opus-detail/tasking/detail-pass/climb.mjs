// Standard autoplay climb measure (physics-only, seeded). Usage: node climb.mjs <gameFolder> [seeds=24] [simSec=120]
const root = (process.argv[2] || '.').replace(/\/$/, '');
const SEEDS = +(process.argv[3] || 24), SIM = +(process.argv[4] || 120);
let seed = 1; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
Math.random = rnd;
const { buildMachine } = await import(root + '/src/levels.js');
const { PhysicsWorld } = await import(root + '/src/physics.js');
const res = [];
for (let s = 0; s < SEEDS; s++) {
  seed = 1000 + s * 7919;
  const m = buildMachine();
  let gate1Hits = 0, tReach = {}, drains = 0; const via = globalThis.__via || (globalThis.__via = { naveOpen: 0, naveSealed: 0, otherOpen: 0, gateCrack: 0 });
  const ph = new PhysicsWorld(m, {
    onRampComplete: (r, b, open) => { if (r.naveAisle) via[open ? 'naveOpen' : 'naveSealed']++; else if (open) via.otherOpen++; }, onBarrierHit: () => {}, onBarrierCrack: (bar) => { via.gateCrack++; if (bar.tier === 1) gate1Hits++; }, onBarrierShatter: (bar) => { if (bar.tier === 1) gate1Hits++; },
    onBallDrained: () => { drains++; ph.spawnBallOnPlunger(false); ph.plungerCharging = true; ph.plungerCharge = 0.55 + rnd() * 0.4; ph.releasePlunger(); },
  });
  ph.spawnBallOnPlunger(true); ph.plungerCharging = true; ph.plungerCharge = 0.55 + rnd() * 0.4; ph.releasePlunger();
  const hold = {};
  for (let f = 0; f < SIM * 60; f++) {
    let L = false, R = false;
    for (const b of ph.balls) {
      for (const F of ph.m.flippers) {
        if (Math.abs(F.py - b.y) < 46 && Math.abs(F.px - b.x) < 92 && b.vy > -50 && !b.rampState && !b.wireformState) {
          if (F.px < 286) L = true; else R = true;
        }
      }
      const t = b.tier || 1; if (!(t in tReach)) tReach[t] = +(f / 60).toFixed(2);
    }
    // human-ish: hold flips ~0.12-0.2 s once triggered
    if (L) hold.L = 7 + Math.floor(rnd() * 5); if (R) hold.R = 7 + Math.floor(rnd() * 5);
    ph.setInputs({ left: (hold.L = Math.max(0, (hold.L || 0) - 1)) > 0, right: (hold.R = Math.max(0, (hold.R || 0) - 1)) > 0 });
    ph.step(1 / 60);
  }
  const bar1 = ph.barrierByTier.get(1);
  res.push({ t5: tReach[5] ?? null, t10: tReach[10] ?? null, t2: tReach[2] ?? null, peak: Math.max(...Object.keys(tReach).map(Number)), gate1Hits, gate1Broken: !!(bar1 && bar1.broken), drains });
}
const t2 = res.map(r => r.t2).filter(v => v !== null).sort((a, b) => a - b);
const med = t2.length ? t2[Math.floor(t2.length / 2)] : null;
const medOf = (k) => { const v = res.map(r => r[k]).filter(x => x !== null).sort((a, b) => a - b); return v.length ? `${v[Math.floor(v.length / 2)]}s (${v.length}/${SEEDS})` : 'none'; };
const summary = { medianT5: medOf('t5'), medianT10: medOf('t10'), root: root.split('/').pop(), seeds: SEEDS, simSec: SIM, reachedT2: `${t2.length}/${SEEDS}`, medianT2sec: med, meanT2sec: t2.length ? +(t2.reduce((a, b) => a + b, 0) / t2.length).toFixed(1) : null,
  meanPeak: +(res.reduce((a, r) => a + r.peak, 0) / SEEDS).toFixed(2), gate1HitsToBreak: +(res.filter(r => r.gate1Broken).reduce((a, r) => a + r.gate1Hits, 0) / Math.max(1, res.filter(r => r.gate1Broken).length)).toFixed(2) };
summary.via = globalThis.__via; console.log(JSON.stringify(summary));
