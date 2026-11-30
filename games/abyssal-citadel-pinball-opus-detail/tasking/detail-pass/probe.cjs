// Homage-pass perf + climb probe. Usage: node probe.cjs <label> [outJson]
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(process.argv[4] || path.resolve(__dirname, '../..'));
const MIME = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.json':'application/json','.glb':'model/gltf-binary','.jpg':'image/jpeg' };
const srv = http.createServer((q, r) => { let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
(async () => {
  await new Promise(res => srv.listen(8765 + Math.floor(Math.random() * 20), res)); const PORT = srv.address().port;
  const label = process.argv[2] || 'run';
  const out = {};
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--enable-unsafe-swiftshader'] });
  for (const vp of [{ name: 'mobile', width: 390, height: 844 }, { name: 'desktop', width: 1280, height: 800 }]) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`http://localhost:${PORT}/index.html`); await page.waitForFunction(() => window.__pinball, null, { timeout: 30000 });
    await page.waitForTimeout(1500);
    // real input: start via keyboard (Enter / Space), plunge with Space hold
    await page.keyboard.press('Enter'); await page.waitForTimeout(400);
    await page.keyboard.down('Space'); await page.waitForTimeout(700); await page.keyboard.up('Space');
    // rAF frame ms over 5 s with flipper presses
    const raf = await page.evaluate(() => new Promise(res => { const ts = []; let last = performance.now(); const t0 = last;
      const f = (t) => { ts.push(t - last); last = t; if (t - t0 < 5000) requestAnimationFrame(f); else { ts.sort((a,b)=>a-b); res({ n: ts.length, mean: ts.reduce((a,b)=>a+b,0)/ts.length, p95: ts[Math.floor(ts.length*0.95)] }); } };
      requestAnimationFrame(f); }));
    // CPU cost of sim+fx+render per frame via stepFrames
    const cpu = await page.evaluate(() => { const P = window.__pinball; P.stepFrames(10); let t = performance.now(); P.stepFrames(240); const sim = (performance.now() - t) / 240; t = performance.now(); for (let i = 0; i < 30; i++) P.stepFrames(1); return { sim, full: (performance.now() - t) / 30 }; });
    const poses = await page.evaluate(() => { const P = __pinball; const out = {};
      const time = (k, n = 12) => { P.stepFrames(1); const t0 = performance.now(); for (let i = 0; i < n; i++) P.stepFrames(1); out[k] = +((performance.now() - t0) / n).toFixed(1); };
      P.placeBall(300, 9 * 920 + 700, 0, 0); P.stepFrames(30); time('wideT1');
      P.placeBall(300, 4 * 920 + 700, 0, 0); P.stepFrames(30); time('wideT6');
      P.placeBall(86 + 7.5, 4 * 920 + 544, -225, -873); P.stepFrames(16); time('rideT6', 8);
      const ri = P.renderInfo ? P.renderInfo() : null; out.renderInfo = ri; return out; });
    // climb spot checks: ramp entry with strong shot, gate broken, frames until tier up
    const climbs = await page.evaluate(() => { const P = window.__pinball; const r = {};
      const C = [['ramp_1_warp', 1, 136, 530, -0.35, -0.94], ['ramp_3_cloister', 3, 86, 520, -0.25, -0.97], ['ramp_5_L', 5, 86, 515, -0.25, -0.97], ['ramp_6_rotunda', 6, 86, 515, -0.25, -0.97]];
      for (const [id, t, x, y, dx, dy] of C) { P.breakBarrier(t); const top = (10 - t) * 920; P.placeBall(x - dx * 30, top + y - dy * 30, dx * 900, dy * 900);
        let f = 0; let s; for (; f < 600; f += 5) { s = P.stepFrames(5); if (s.ball0 && s.ball0.tier > t) break; } r[id] = { frames: f, sec: +(f / 60).toFixed(2), reached: s.ball0 && s.ball0.tier }; }
      return r; });
    out[vp.name] = { poses, raf, simMsPerFrame: +cpu.sim.toFixed(3), simPlusRenderMs: +cpu.full.toFixed(1), climbs, errors };
    if (process.env.SHOT) await page.screenshot({ path: `/tmp/probe_${label}_${vp.name}.png` });
    await page.close();
  }
  await browser.close(); srv.close();
  console.log(JSON.stringify({ label, ...out }, null, 1));
  if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify({ label, ...out }, null, 1));
})();
