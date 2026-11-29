// [CHAR=capy|paws|chonk|ranger] node capture.cjs [OUTDIR=stills/<CHAR>]  — serves this folder, drives the demo with REAL mouse/keyboard input in headless Chromium at 390x844,
// saves a screenshot per reference pose (idle, aim level, aim up, aim down, run) + extras, and prints the demo's own state per pose.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = __dirname, CHAR = process.env.CHAR || '', OUT = path.resolve(process.argv[2] || path.join(ROOT, 'stills', CHAR)); fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.png': 'image/png', '.json': 'application/json', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html'); const ff = fs.existsSync(f) && fs.statSync(f).isDirectory() ? path.join(f, 'index.html') : f;
  if (!ff.startsWith(ROOT) || !fs.existsSync(ff)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': MIME[path.extname(ff)] || 'application/octet-stream' }); fs.createReadStream(ff).pipe(r); });
(async () => { await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push('' + e)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`http://localhost:${srv.address().port}/index.html${CHAR ? '?c=' + CHAR : ''}`);
  for (let i = 0; i < 50; i++) { if (await p.evaluate(() => window.__demo && __demo.state().loaded)) break; await p.waitForTimeout(100); }
  const clip = async () => { const r = await p.evaluate(() => { const c = document.getElementById('c').getBoundingClientRect(); return { x: c.left, y: c.top, width: c.width, height: c.height }; }); return r; };
  const shot = async (name, label) => { await p.waitForTimeout(250); await p.screenshot({ path: path.join(OUT, name + '.png'), clip: await clip() }); const s = await p.evaluate(() => { const o = __demo.state(); delete o.tail; return o; }); console.log(name.padEnd(22), JSON.stringify(s)); };
  const aimAt = async deg => { const pt = await p.evaluate(d => __demo.screenForAim(d), deg); await p.mouse.move(pt.x, pt.y, { steps: 6 }); await p.waitForTimeout(500); };
  // face right first (real pointer to the right of the shoulder), then leave the pointer alone
  { const r = await p.evaluate(() => { const c = document.getElementById('c').getBoundingClientRect(); return { x: c.left + c.width * .85, y: c.top + c.height * .55 }; }); await p.mouse.move(r.x, r.y, { steps: 3 }); await p.waitForTimeout(300); }
  // 1 idle: no pointer for >2.5 s -> aim drifts to ~ -14 (the original's relaxed carry), breathing running
  await p.waitForTimeout(3600); await shot('idle', 'idle');
  await aimAt(0); await shot('aim-level');
  await aimAt(50); await shot('aim-up');
  await aimAt(88); await shot('aim-straight-up');
  await aimAt(-38); await shot('aim-down');
  await aimAt(12);
  // fire (real click): capture mid-recoil + muzzle flash
  const pt = await p.evaluate(() => __demo.screenForAim(30)); await p.mouse.move(pt.x, pt.y, { steps: 4 }); await p.waitForTimeout(300);
  await p.mouse.down(); await p.waitForTimeout(60); await shot('fire-recoil'); await p.mouse.up();
  // run (real key): hold D ~0.7 s while aiming up-forward
  await aimAt(25); await p.keyboard.down('d'); await p.waitForTimeout(700); await shot('run'); await p.waitForTimeout(160); await shot('run-b'); await p.keyboard.up('d');
  // jump (real key): grab near the apex
  await p.keyboard.down('Space'); await p.waitForTimeout(210); await shot('jump'); await p.keyboard.up('Space'); await p.waitForTimeout(900);
  // face left: pointer on the left of the shoulder (mirrored sprites)
  const sh = await p.evaluate(() => { const r = document.getElementById('c').getBoundingClientRect(); return { x: r.left, y: r.top }; });
  await p.mouse.move(sh.x + 8, sh.y + 150, { steps: 8 }); await p.waitForTimeout(500); await shot('aim-left');
  // 8-way toggle + skeleton view
  await p.keyboard.press('n'); await aimAt(33); await shot('snap8-aim-45'); await p.keyboard.press('n');
  await p.keyboard.press('b'); await aimAt(40); await shot('skeleton'); await p.keyboard.press('b');
  console.log('page errors:', errs.length, errs.slice(0, 3).join(' | ')); console.log('demo errCount:', await p.evaluate(() => __demo.errCount));
  await b.close(); srv.close(); process.exit(errs.length ? 1 : 0); })();
