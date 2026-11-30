// Homage-pass proofs + screenshots. Usage: node proof.cjs <outDir>
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '../..'); const OUT = process.argv[2] || path.join(__dirname);
const MIME = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png' };
const srv = http.createServer((q, r) => { let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
(async () => {
  await new Promise(res => srv.listen(8766, res));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const results = {};
  for (const vp of [{ name: 'mobile', width: 390, height: 844 }, { name: 'desktop', width: 1280, height: 800 }]) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
    const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('http://localhost:8766/index.html'); await page.waitForFunction(() => window.__pinball); await page.waitForTimeout(1200);
    const R = {};
    // real input: click PLAY, hold Space to plunge, flip with arrows
    await page.click('#btn-play'); await page.waitForTimeout(300);
    await page.keyboard.down('Space'); await page.waitForTimeout(800); await page.keyboard.up('Space');
    await page.waitForTimeout(1500);
    for (let i = 0; i < 6; i++) { await page.keyboard.down(i % 2 ? 'ArrowLeft' : 'ArrowRight'); await page.waitForTimeout(120); await page.keyboard.up(i % 2 ? 'ArrowLeft' : 'ArrowRight'); await page.waitForTimeout(200); }
    const ev = (f, a) => page.evaluate(f, a);
    const shot = async (n) => { if (vp.name === 'mobile' || n === 'cube' || n === 'loop') await page.screenshot({ path: path.join(OUT, `${vp.name}_${n}.png`), timeout: 120000 }); };
    // 1. warp tube ride (sealed => tube ride + wireform return, still a tube ride)
    R.warp = await ev(() => { const P = __pinball; P.placeBall(136 + 0.35 * 30, 9 * 920 + 530 + 0.94 * 30, -0.35 * 900, -0.94 * 900); P.stepFrames(4); return P.getState().homage.warpRides; });
    await ev(() => { __pinball.focusTier(1); __pinball.stepFrames(1); }); await page.waitForTimeout(250); await shot('emerald_tube');
    await ev(() => __pinball.stepFrames(200));
    // 2. ring run on Tier 5 left prism ramp (gate broken => full climb)
    R.ring = await ev(async () => { const P = __pinball; P.breakBarrier(5); const top = 5 * 920; P.placeBall(86 + 0.25 * 30, top + 515 + 0.97 * 30, -0.25 * 900, -0.97 * 900); P.focusTier(5); P.stepFrames(9); return P.getState().homage; });
    await page.waitForTimeout(250); await shot('ring_run');
    R.ringAfter = await ev(() => { const P = __pinball; P.stepFrames(40); return P.getState().homage; });
    // 3. loop ride: sealed Tier 6 ramp -> wf_6_L wireform w/ loop (fresh run so gate 6 is sealed)
    await page.keyboard.press('KeyR'); await page.waitForTimeout(200);
    R.loop = await ev(() => { const P = __pinball; const top = 4 * 920; P.placeBall(86 + 0.25 * 30, top + 515 + 0.97 * 30, -0.25 * 900, -0.97 * 900); P.focusTier(6);
      let maxLift = 0, f = 0; for (; f < 300; f++) { const s = P.simFrames(1); maxLift = Math.max(maxLift, s.homage.ballLoopLift); if (s.homage.ballLoopLift > 0 && s.homage.ballLoopLift >= maxLift * 0.999 && maxLift > 45) break; } P.stepFrames(1); return { maxLift, f, st: P.getState().homage }; });
    await page.waitForTimeout(200); await shot('loop');
    R.loopDone = await ev(() => { const P = __pinball; let f = 0; for (; f < 400; f++) { const s = P.simFrames(1); if (s.homage.loops > 0 && !s.ball0.onWireform) break; } const s = P.getState(); return { f, loops: s.homage.loops, onWireform: s.ball0.onWireform, ball: s.ball0 }; });
    // 4. checkered tier shot
    await ev(() => { __pinball.placeBall(286, 7 * 920 + 700, 0, 0); __pinball.focusTier(3); __pinball.stepFrames(30); }); await page.waitForTimeout(300); await shot('checkered_tier3');
    // 5. cube hits (Tier 6 cube at 286, top+490)
    R.cube = await ev(() => { const P = __pinball; const top = 4 * 920; const out = [];
      for (let k = 0; k < 3; k++) { P.placeBall(286, top + 600, 0, -700); P.stepFrames(14); out.push(P.getState().homage.cubeHits); } P.focusTier(6); P.stepFrames(1); return out; });
    await page.waitForTimeout(200); await shot('cube');
    // 6. spring bumpers on tier 2 (190, top+385)
    R.spring = await ev(() => { const P = __pinball; const top = 8 * 920; const p0 = P.getState().homage.springPops; P.placeBall(190, top + 300, 0, 500); let minVy = 0; for (let i = 0; i < 20; i++) { const s = P.simFrames(1); minVy = Math.min(minVy, s.ball0.vy); } return { pops: P.getState().homage.springPops - p0, minVy }; });
    // 7. sound modes: fire one bumper event in each mode via real HUD clicks
    const modeBtn = vp.name === 'mobile' ? '#btn-sound-mode-mobile' : '#btn-sound-mode';
    R.modes = {};
    for (let m = 0; m < 3; m++) {
      const st = await ev(() => { const P = __pinball; const top = 9 * 920; P.placeBall(220, top + 470, 0, -600); P.stepFrames(10); return { mode: P.getState().soundMode, ms: P.getState().modeStats }; });
      R.modes[st.mode] = st.ms;
      if (await page.isVisible(modeBtn)) await page.click(modeBtn); else await ev(() => document.getElementById('btn-sound-mode').click());
    }
    R.persisted = await ev(() => localStorage.getItem('abyssal.soundMode'));
    // 8. star shimmer multiball
    R.star = await ev(() => { const P = __pinball; P.triggerMultiball(); P.stepFrames(30); const s = P.getState(); return { star: s.homage.starShimmer, balls: s.activeBalls, starSfx: s.modeStats.star }; });
    await ev(() => __pinball.focusTier(10)); await page.waitForTimeout(250); await shot('star_shimmer');
    // 9. secret warp: real full-strength plunge (charge 1.0) then capture in saucer_1
    await page.keyboard.press('KeyR'); await page.waitForTimeout(300);
    R.secret = await ev(() => { const P = __pinball; P.firePlunger(1.0); P.stepFrames(20); P.placeBall(468, 9 * 920 + 500 + 30, 0, -120); let f = 0; for (; f < 120; f++) { const s = P.simFrames(1); if (s.homage.secretWarps) break; } const s = P.getState(); return { f, warps: s.homage.secretWarps, tier: s.ball0.tier, barriers: s.barriers[1].broken && s.barriers[2].broken }; });
    await ev(() => __pinball.focusTier(3)); await page.waitForTimeout(250); await shot('secret_warp');
    R.errors = errors; console.error(vp.name, JSON.stringify(R));
    results[vp.name] = R;
    await page.close();
  }
  await browser.close(); srv.close();
  fs.writeFileSync(path.join(OUT, 'proof.json'), JSON.stringify(results, null, 1));
  console.log(JSON.stringify(results, null, 1));
})();
