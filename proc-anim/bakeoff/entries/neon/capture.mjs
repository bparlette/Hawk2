#!/usr/bin/env node
/**
 * Headless Chrome CDP capture script for Neon's Procedural 2D Animation Bake-Off entry.
 * Uses Node built-in WebSocket + http (zero external npm dependencies).
 * Captures all required poses for Ranger + Capy-Blast + Mecha-Paws + Chonk-1,
 * plus a 390x844 phone UI still, and asserts 0 console/page errors.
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
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.css': 'text/css',
};

function startServer() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const filePath = path.join(__dirname, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, port: srv.address().port }));
  });
}

async function waitForChromePort(port, timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await r.json();
      const page = list.find((t) => t.type === 'page');
      if (page && page.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Timed out waiting for Chrome DevTools');
}

function createCDP(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();
    const errors = [];

    ws.addEventListener('open', () => resolve({
      send(method, params = {}) {
        const id = nextId++;
        ws.send(JSON.stringify({ id, method, params }));
        return new Promise((res, rej) => pending.set(id, { res, rej }));
      },
      errors,
      close() { ws.close(); },
    }));
    ws.addEventListener('error', reject);
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        errors.push('Exception: ' + JSON.stringify(msg.params.exceptionDetails));
      } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
        errors.push('Console error: ' + msg.params.entry.text);
      }
    });
  });
}

async function run() {
  const { srv, port } = await startServer();
  const cdpPort = 9222 + Math.floor(Math.random() * 500);
  const userDataDir = `/tmp/neon-bakeoff-chrome-${process.pid}`;
  const chrome = spawn(CHROME, [
    '--headless=new',
    `--remote-debugging-port=${cdpPort}`,
    `--user-data-dir=${userDataDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu-sandbox',
    '--window-size=560,560',
    `http://127.0.0.1:${port}/index.html`,
  ], { stdio: 'ignore' });

  try {
    const wsUrl = await waitForChromePort(cdpPort);
    const cdp = await createCDP(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');

    const evalJS = async (expr) => {
      const r = await cdp.send('Runtime.evaluate', { expression: expr, returnByValue: true });
      if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
      return r.result.value;
    };

    // Wait for spritesReady
    for (let i = 0; i < 40; i++) {
      const ready = await evalJS('window.__DEBUG && window.__DEBUG.isReady()');
      if (ready) break;
      await new Promise((r) => setTimeout(r, 100));
    }

    const snap = async (relPath) => {
      await new Promise((r) => setTimeout(r, 60));
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const outPath = path.join(STILLS_DIR, relPath);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
      console.log('Saved', relPath);
    };

    // 1. Square 560x560 clean stills (HUD hidden for crisp framing)
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 560, height: 560, deviceScaleFactor: 1, mobile: false });
    await evalJS('window.__DEBUG.setHudVisible(false)');

    // Ranger required 5 poses + straight-up + parts explosion (classic moss stage for bake-off parity)
    await evalJS('window.__DEBUG.setStage("moss"); window.__DEBUG.setFighter("ranger")');
    for (const [pose, file] of [
      ['idle', 'idle.png'],
      ['level', 'aim-level.png'],
      ['up', 'aim-up.png'],
      ['straight-up', 'aim-straight-up.png'],
      ['down', 'aim-down.png'],
      ['run', 'run.png'],
      ['parts', 'parts-explosion.png'],
    ]) {
      await evalJS(`window.__DEBUG.setPose("${pose}")`);
      await snap(file);
    }

    // All 6 fighters in 16-bit ARCADE DUSK stage!
    await evalJS('window.__DEBUG.setStage("arcade")');
    for (const fid of ['ranger', 'capy', 'paws', 'chonk', 'bones', 'roo']) {
      await evalJS(`window.__DEBUG.setFighter("${fid}")`);
      for (const [pose, file] of [
        ['idle', `${fid}/idle.png`],
        ['level', `${fid}/aim-level.png`],
        ['up', `${fid}/aim-up.png`],
        ['down', `${fid}/aim-down.png`],
        ['run', `${fid}/run.png`],
      ]) {
        await evalJS(`window.__DEBUG.setPose("${pose}")`);
        await snap(file);
      }
      await evalJS('window.__DEBUG.setPose("level"); window.__DEBUG.fire();');
      await snap(`${fid}/fire.png`);
    }

    // Phone 390x844 full 16-bit Arcade UI shot with Chonk-1 firing!
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await evalJS('window.__DEBUG.setHudVisible(true); window.__DEBUG.setStage("arcade"); window.__DEBUG.setFighter("chonk"); window.__DEBUG.setPose("level"); window.__DEBUG.fire();');
    await snap('phone-ui-chonk.png');

    if (cdp.errors.length > 0) {
      console.error('Runtime/Console errors detected:', cdp.errors);
      process.exitCode = 1;
    } else {
      console.log('Verified 0 console/page errors.');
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
