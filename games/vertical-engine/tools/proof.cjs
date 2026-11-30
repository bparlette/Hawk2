// Vertical-slate proof harness. Usage: node proof.cjs <slug> [outDir] [vp=both|mobile]
// Serves games/, loads /vertical-<slug>/, plays with real input (PLAY click, Space plunge/flip keys),
// runs the game's proof-steps.cjs (in-page snippets), screenshots, and records page errors.
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const slug = process.argv[2];
const GAMES = path.resolve(__dirname, '..', '..');
const gameDir = path.join(GAMES, `vertical-${slug}`);
const OUT = path.resolve(process.argv[3] || path.join(gameDir, 'proof'));
const VPS = (process.argv[4] || 'both') === 'mobile' ? [{ name: 'mobile', width: 390, height: 844 }] : [{ name: 'mobile', width: 390, height: 844 }, { name: 'desktop', width: 1280, height: 800 }];
const steps = require(path.join(gameDir, 'proof-steps.cjs'));
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { let p = path.join(GAMES, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
(async () => {
  await new Promise((res) => srv.listen(0, res));
  const port = srv.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const all = {};
  for (const vp of VPS) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.stack || e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('requestfailed', (q) => errors.push('requestfailed ' + q.url()));
    await page.goto(`http://localhost:${port}/vertical-${slug}/index.html`);
    await page.waitForFunction(() => window.__pinball && window.__game, null, { timeout: 60000 });
    await page.waitForTimeout(1500);
    // real input
    await page.click('#btn-play');
    await page.waitForTimeout(400);
    await page.keyboard.down('Space'); await page.waitForTimeout(500); await page.keyboard.up('Space');
    for (let i = 0; i < 4; i++) { const k = i % 2 ? 'ArrowLeft' : 'ArrowRight'; await page.keyboard.down(k); await page.waitForTimeout(110); await page.keyboard.up(k); await page.waitForTimeout(150); }
    const R = {};
    for (const st of steps) {
      if (st.mobileOnly && vp.name !== 'mobile') continue;
      if (st.code) {
        try { R[st.name] = await page.evaluate(st.code); } catch (e) { R[st.name] = 'ERR ' + String(e).slice(0, 300); }
      }
      if (st.shot) { await page.waitForTimeout(200); await page.screenshot({ path: path.join(OUT, `${vp.name}_${st.name}.png`), timeout: 240000 }); }
    }
    R.genre = await page.evaluate(() => window.__pinball.getState().genre);
    R.errors = errors;
    all[vp.name] = R;
    console.error(vp.name, JSON.stringify(R).slice(0, 1500));
    await page.close();
  }
  await browser.close(); srv.close();
  fs.writeFileSync(path.join(OUT, 'proof.json'), JSON.stringify(all, null, 1));
})();
