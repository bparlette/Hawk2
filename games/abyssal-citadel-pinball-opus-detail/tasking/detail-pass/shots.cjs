// Detail-pass captures. Usage: node shots.cjs <gameFolder> <outDir> <label> [full=1]
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(process.argv[2]); const OUT = path.resolve(process.argv[3]); const LABEL = process.argv[4] || 'x'; const FULL = process.argv[5] !== '0';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png' };
const PORT = 8800 + Math.floor(Math.random() * 90);
const srv = http.createServer((q, r) => { let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
(async () => {
  await new Promise(res => srv.listen(PORT, res));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--enable-unsafe-swiftshader'] });
  const result = {};
  const vps = FULL ? [{ name: 'mobile', width: 390, height: 844 }, { name: 'desktop', width: 1280, height: 800 }] : [{ name: 'mobile', width: 390, height: 844 }];
  for (const vp of vps) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`http://localhost:${PORT}/index.html`); await page.waitForFunction(() => window.__pinball); await page.waitForTimeout(1500);
    const ev = (f, a) => page.evaluate(f, a);
    const T0 = Date.now(); const shot = async (n) => { const a = Date.now(); await page.screenshot({ path: path.join(OUT, `${LABEL}_${vp.name}_${n}.png`), timeout: 240000 }); console.error(n, "shot ms", Date.now() - a, "t", Date.now() - T0); };
    const R = {};
    // real input: click PLAY, hold Space to plunge, flip
    await page.click('#btn-play'); await page.waitForTimeout(300);
    await page.keyboard.down('Space'); await page.waitForTimeout(700); await page.keyboard.up('Space');
    await page.waitForTimeout(1200);
    for (let i = 0; i < 4; i++) { const k = i % 2 ? 'ArrowLeft' : 'ArrowRight'; await page.keyboard.down(k); await page.waitForTimeout(120); await page.keyboard.up(k); await page.waitForTimeout(150); }
    const hasDetail = await ev(() => !!__pinball.getState().detail);
    if (hasDetail) await ev(() => __pinball.setDebugTimeScale(true));
    // (1) Tier 1 wide (matched framing: ball parked low on tier 1, camera follow)
    await ev(() => { const P = __pinball; P.placeBall(300, 9 * 920 + 700, 0, 0); P.stepFrames(40); });
    await shot('t1_wide');
    // (2) upper tier wide (tier 7)
    await ev(() => { const P = __pinball; P.placeBall(300, 3 * 920 + 700, 0, 0); P.stepFrames(40); });
    await shot('t7_wide');
    // (3) Green Hill / homage tier 6 wide
    await ev(() => { const P = __pinball; P.placeBall(300, 4 * 920 + 700, 0, 0); P.stepFrames(40); });
    await shot('t6_wide');
    // (4) ride: sealed Tier 6 ramp -> wireform with loop; capture mid-ride
    await page.keyboard.press('KeyR'); await page.waitForTimeout(200);
    R.ride = await ev(() => { const P = __pinball; P.placeBall(86 + 0.25 * 30, 4 * 920 + 515 + 0.97 * 30, -0.25 * 900, -0.97 * 900);
      const st = []; for (let f = 0; f < 26; f++) { const s = P.stepFrames(1); st.push([s.ball0.onRamp || s.ball0.onWireform, s.detail ? s.detail.cineBlend : 0, s.detail ? s.detail.timeScale : 1]); } return st.slice(-3); });
    await shot('ride_mid');
    R.rideLater = await ev(() => { const P = __pinball; let s; for (let f = 0; f < 40; f++) { s = P.stepFrames(1); if (s.homage && s.homage.ballLoopLift > 30) break; } return s.detail ? { blend: s.detail.cineBlend, ts: s.detail.timeScale, lift: s.homage.ballLoopLift } : null; });
    await shot('ride_loop');
    R.back = await ev(() => { const P = __pinball; let s; for (let f = 0; f < 200; f++) { s = P.stepFrames(1); if (!s.ball0.onWireform && !s.ball0.onRamp && (!s.detail || s.detail.cineBlend < 0.03)) break; } return s.detail ? { blend: s.detail.cineBlend, ts: s.detail.timeScale, onRide: s.ball0.onWireform } : null; });
    await shot('ride_back_wide');
    // (5) gate-break push-in (tier 2 gate)
    R.push = await ev(() => { const P = __pinball; P.placeBall(300, 8 * 920 + 600, 0, 0); P.stepFrames(30); P.breakBarrier(2); const s = P.stepFrames(14); return s.detail ? { pushIns: s.detail.pushIns, ts: s.detail.timeScale } : null; });
    await shot('gate_pushin');
    // (6) nave aisle ride close-up (tier 1 aisle, gate open)
    R.nave = await ev(() => { const P = __pinball; P.breakBarrier(1); P.placeBall(286, 9 * 920 + 640, 0, -900); let s; for (let f = 0; f < 18; f++) s = P.stepFrames(1); return s.detail ? { naveRides: s.detail.naveRides, express: s.detail.naveExpress, onRamp: s.ball0.onRamp } : null; });
    await shot('nave_ride');
    if (hasDetail) {
      // homage elements, close & phone-size
      await ev(() => { const P = __pinball; P.setCine(false); P.placeBall(300, 9 * 920 + 760, 0, 0); P.focusTier(1); P.stepFrames(10); });
      await shot('h_pipe');
      await ev(() => { const P = __pinball; P.setCine(false); P.placeBall(470, 5 * 920 + 780, 0, 0); P.focusTier(5); P.stepFrames(10); });
      await shot('h_rings_wide');
      R.ring = await ev(() => { const P = __pinball; P.focusTier(null); P.setCine(true); P.breakBarrier(5); P.placeBall(86 + 0.25 * 30, 5 * 920 + 515 + 0.97 * 30, -0.25 * 900, -0.97 * 900); let s; for (let f = 0; f < 60; f++) { s = P.simFrames(1); if (s.homage.ringsPassed >= 3) break; } P.stepFrames(1); return s.homage.ringsPassed; });
      await shot('h_rings');
      await ev(() => { const P = __pinball; P.setCine(false); P.placeBall(470, 4 * 920 + 780, 0, 0); P.focusTier(6); P.stepFrames(10); });
      await shot('h_greenhill_loop_cube');
      await ev(() => { const P = __pinball; P.placeBall(190, 8 * 920 + 300, 0, 500); P.focusTier(2); P.stepFrames(7); });
      await shot('h_spring');
      R.star = await ev(() => { const P = __pinball; P.focusTier(null); P.setCine(true); P.triggerMultiball(); P.stepFrames(40); const s = P.getState(); return { star: s.homage.starShimmer, balls: s.activeBalls }; });
      await ev(() => { const P = __pinball; P.setCine(false); for (let i = 0; i < 24; i++) P.stepFrames(1); });
      await shot('h_stars');
      await ev(() => __pinball.setCine(true));
      // summit + organ + candles quick functional checks
      R.summit = await ev(() => { const P = __pinball; P.start(); P.startSummit(); const top = 0; const out = { start: P.getState().detail.summit };
        for (const [x, y] of [[196, 135], [256, 106], [316, 106], [376, 135]]) { P.placeBall(x, top + y + 30, 0, -260); P.simFrames(14); }
        out.afterSeals = P.getState().detail.summit;
        P.placeBall(286, top + 325 + 70, 0, -700); let s; for (let f = 0; f < 30; f++) { s = P.simFrames(1); if (s.detail.summitWins) break; }
        out.wins = s.detail.summitWins; out.balls = s.activeBalls; out.star = s.homage.starShimmer; return out; });
      R.organ = await ev(() => { const P = __pinball; const top = 7 * 920; const before = P.getState().detail.organNotes; P.placeBall(352, top + 300 + 40, 0, -400); P.simFrames(20); return P.getState().detail.organNotes - before; });
      R.candle = await ev(() => { const P = __pinball; const top = 1 * 920; const before = P.getState().detail.candleFlares; P.placeBall(150, top + 640 + 30, 0, -300); P.simFrames(45); return P.getState().detail.candleFlares - before; });
      R.pipe = await ev(() => { const P = __pinball; const top = 9 * 920; const before = P.getState().detail.pipeSlides; P.placeBall(466, top + 345 + 40, 0, -300); P.simFrames(20); return P.getState().detail.pipeSlides - before; });
      R.toggle = await ev(() => { document.getElementById(innerWidth < 760 ? 'btn-cine-mobile' : 'btn-cine') && 0; return true; });
      const btn = vp.name === 'mobile' ? '#btn-cine-mobile' : '#btn-cine';
      await page.click(btn); R.cineAfterClick = await ev(() => __pinball.getState().detail.cineOn); await page.click(btn);
      R.final = await ev(() => { const s = __pinball.getState(); return { ...s.detail, flow: undefined }; });
    }
    R.errors = errors;
    result[vp.name] = R;
    console.error(vp.name, JSON.stringify(R));
    await page.close();
  }
  await browser.close(); srv.close();
  fs.writeFileSync(path.join(OUT, `${LABEL}_shots.json`), JSON.stringify(result, null, 1));
})();
