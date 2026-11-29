// node verify.cjs [game ...]   — serves games/ over HTTP, drives each Squad Viral game with REAL pointer/keyboard input in headless Chromium
// at 390x844, asserts 0 page errors, records live-state hooks (window.__g) and saves stills to stills/.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), STILLS = path.join(__dirname, 'stills'); fs.mkdirSync(STILLS, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const GAMES = {
  '01-frankenfighter': async (p, shot) => { await p.waitForTimeout(800); await shot('build'); await p.click('#roll'); await p.waitForTimeout(500); await p.mouse.move(300, 200, { steps: 4 }); await p.mouse.down(); await p.waitForTimeout(300); await p.mouse.up(); await shot('build-rolled');
    await p.click('#fight'); await p.waitForTimeout(2500); await p.mouse.move(250, 400); await p.mouse.down(); await p.waitForTimeout(6000); await shot('fight'); await p.mouse.up(); await p.waitForTimeout(5000); await shot('fight-2'); },
  '02-eyes-on-you': async (p, shot) => { await p.waitForTimeout(1200); await shot('start'); await p.mouse.move(195, 640); await p.mouse.down(); for (let i = 0; i < 24; i++) { await p.mouse.move(120 + (i % 8) * 20, 600 + Math.sin(i) * 60, { steps: 2 }); await p.waitForTimeout(300); if (i === 10) await shot('dodging'); } await shot('late'); await p.mouse.up(); },
  '03-conga-gun-line': async (p, shot) => { await p.waitForTimeout(1200); await shot('start'); await p.mouse.move(300, 300); await p.mouse.down(); for (let i = 0; i < 30; i++) { await p.mouse.move(100 + (i * 37) % 200, 250 + (i * 53) % 350, { steps: 3 }); await p.waitForTimeout(350); if (i === 14) await shot('line'); } await shot('late'); await p.mouse.up(); },
  '04-kickback-cannons': async (p, shot) => { await p.waitForTimeout(1200); await shot('start'); for (let k = 0; k < 6; k++) { await p.mouse.move(250 + k * 15, 300, { steps: 3 }); await p.mouse.down(); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(700); } await shot('flinging'); await p.click('#fireall').catch(() => {}); await p.waitForTimeout(900); await shot('fire-all'); },
  '05-mob-rules': async (p, shot) => { await p.waitForTimeout(1000); await shot('pick'); await p.click('.vbtn >> nth=0'); await p.waitForTimeout(2500); await shot('battle'); await p.mouse.move(195, 420); await p.mouse.down(); await p.waitForTimeout(3000); await shot('herd'); await p.mouse.up(); await p.waitForTimeout(8000); await shot('late'); },
};
(async () => { await new Promise(r => srv.listen(0, r)); const port = srv.address().port, only = process.argv.slice(2); const b = await chromium.launch(); let bad = 0;
  for (const name of Object.keys(GAMES)) { if (only.length && !only.some(o => name.includes(o))) continue;
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }); const errs = []; p.on('pageerror', e => errs.push('' + e)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(`http://localhost:${port}/squad-viral/${name}.html`); await p.waitForFunction(() => window.__g, null, { timeout: 20000 }).catch(() => errs.push('window.__g never appeared'));
    const shot = async tag => { await p.screenshot({ path: path.join(STILLS, `${name}-${tag}.png`) }); const st = await p.evaluate(() => { try { const o = {}; for (const k in window.__g) if (typeof __g[k] === 'function' && k !== 'fight') o[k] = __g[k](); return o; } catch (e) { return String(e); } }); console.log(name.padEnd(22), tag.padEnd(12), JSON.stringify(st)); };
    try { await GAMES[name](p, shot); } catch (e) { errs.push('driver: ' + e.message); }
    await p.screenshot({ path: path.join(STILLS, name + '.png') }); console.log(name, 'errors:', errs.length, errs.slice(0, 3).join(' | ')); if (errs.length) bad++; await p.close(); }
  await b.close(); srv.close(); process.exit(bad ? 1 : 0); })();
