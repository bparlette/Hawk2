#!/usr/bin/env node
/**
 * Headless Chrome CDP verification & screenshot capture for all 7 Squad Arcade games + Hub.
 * Asserts 0 console/page errors on every page.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STILLS_DIR = path.join(__dirname, 'stills');
fs.mkdirSync(STILLS_DIR, { recursive: true });
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.png': 'image/png' };

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const fp = path.join(__dirname, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
        fs.createReadStream(fp).pipe(res);
      } else { res.writeHead(404); res.end('Not found'); }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

async function waitForChrome(port) {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Chrome CDP timeout');
}

function connectCDP(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 1;
    const pending = new Map();
    const errors = [];
    ws.addEventListener('open', () => resolve({
      send(method, params = {}) {
        const mid = id++;
        ws.send(JSON.stringify({ id: mid, method, params }));
        return new Promise((res, rej) => pending.set(mid, { res, rej }));
      },
      errors,
      close() { ws.close(); },
    }));
    ws.addEventListener('error', reject);
    ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) {
        const { res, rej } = pending.get(m.id); pending.delete(m.id);
        m.error ? rej(new Error(m.error.message)) : res(m.result);
      } else if (m.method === 'Runtime.exceptionThrown') {
        errors.push('Exception: ' + JSON.stringify(m.params.exceptionDetails));
      } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
        errors.push('Console error: ' + m.params.entry.text);
      }
    });
  });
}

async function run() {
  const { srv, port } = await startServer();
  const cdpPort = 9300 + Math.floor(Math.random() * 400);
  const userDataDir = `/tmp/squad-arcade-chrome-${process.pid}`;
  const chrome = spawn(CHROME, [
    '--headless=new', `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${userDataDir}`,
    '--no-first-run', '--no-default-browser-check', '--disable-gpu-sandbox',
    `http://127.0.0.1:${port}/index.html`,
  ], { stdio: 'ignore' });

  const pages = [
    ['index.html', '00-hub.png', 780, 620],
    ['01-squad-stack.html', '01-squad-stack.png', 640, 420],
    ['02-recoil-brawler.html', '02-recoil-brawler.png', 640, 420],
    ['03-roofline-holdout.html', '03-roofline-holdout.png', 390, 640],
    ['04-kaiju-rush.html', '04-kaiju-rush.png', 390, 640],
    ['05-lane-pusher.html', '05-lane-pusher.png', 640, 400],
    ['06-crossfire-tactics.html', '06-crossfire-tactics.png', 640, 420],
    ['07-rhythm-squad.html', '07-rhythm-squad.png', 640, 440],
  ];

  try {
    const wsUrl = await waitForChrome(cdpPort);
    const cdp = await connectCDP(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');

    for (const [file, outPng, w, h] of pages) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/${file}` });
      await new Promise((r) => setTimeout(r, 450));
      for (let i = 0; i < 30; i++) {
        const r = await cdp.send('Runtime.evaluate', { expression: 'window.SquadRig && window.SquadRig.isReady()', returnByValue: true });
        if (r.result && r.result.value) break;
        await new Promise((r) => setTimeout(r, 80));
      }
      await cdp.send('Runtime.evaluate', { expression: 'window.__GAME_DEBUG && window.__GAME_DEBUG.demoSnap && window.__GAME_DEBUG.demoSnap()' });
      await new Promise((r) => setTimeout(r, 120));
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(STILLS_DIR, outPng), Buffer.from(data, 'base64'));
      console.log('Verified & captured', outPng);
      if (file === '04-kaiju-rush.html') {
        for (let b = 0; b < 5; b++) {
          await cdp.send('Runtime.evaluate', { expression: `window.__GAME_DEBUG.setBoss(${b}); window.__GAME_DEBUG.demoSnap();` });
          await new Promise((r) => setTimeout(r, 110));
          const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(STILLS_DIR, `megaboss-${b + 1}.png`), Buffer.from(shot.data, 'base64'));
          console.log('Captured megaboss-' + (b + 1) + '.png');
        }
        // Capture 5-stage BREAK APART! destruction sequence on Iron Goliath
        await cdp.send('Runtime.evaluate', { expression: 'window.__GAME_DEBUG.setBoss(0);' });
        for (let st = 1; st <= 5; st++) {
          await cdp.send('Runtime.evaluate', { expression: `window.__GAME_DEBUG.setDamageStage(${st});` });
          await new Promise((r) => setTimeout(r, 90));
          const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
          fs.writeFileSync(path.join(STILLS_DIR, `break-stage-${st}.png`), Buffer.from(shot.data, 'base64'));
          console.log('Captured break-stage-' + st + '.png');
        }
      }
    }

    if (cdp.errors.length > 0) {
      console.error('ERRORS:', cdp.errors);
      process.exitCode = 1;
    } else {
      console.log('ALL 8 PAGES VERIFIED: 0 console/page errors!');
    }
    cdp.close();
  } finally {
    chrome.kill('SIGTERM');
    srv.close();
    await new Promise((r) => setTimeout(r, 250));
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

run().catch((e) => { console.error(e); process.exit(1); });
