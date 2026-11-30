// AVALANCHE — Game Controller, HUD, Input & QA Telemetry
// Moth's Down Slate entry: outrun the mountain. Head-to-head with Neon's.

import { buildWorld, SECTION_THEMES } from './levels.js';
import { DescentWorld } from './physics.js';
import { Renderer } from './renderer.js';
import { SoundEngine } from './audio.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.fxCanvas = document.getElementById('fx-canvas');
    this.world = buildWorld();
    this.audio = new SoundEngine();
    this.mode = 'attract';
    this.keys = { left: false, right: false, brake: false };
    this.touch = { left: false, right: false, brake: false };
    this.calloutTimer = 0;
    this.slowmoT = 0;
    this.frostEl = document.getElementById('frost');

    this.physics = new DescentWorld(this.world, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.fxCanvas, this.world, this.physics);

    this.bindUI();
    this.refreshHUD();
    this.lastTs = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  createCallbacks() {
    return {
      onGatePass: (g, b) => {
        this.audio.playGate(g.name);
        this.renderer.spawnPopup(b.x, b.y - 20, g.name, '#7dd3fc', true);
        this.showCallout(`${g.name} — THREADED!`);
        this.refreshHUD();
      },
      onCloseCall: (o, b, chain) => {
        this.audio.playCloseCall(chain);
        const pts = chain * 250;
        this.renderer.spawnPopup(b.x, b.y - 26, chain > 1 ? `CLOSE CALL ×${chain} +${pts}` : `CLOSE CALL +${pts}`, '#fde047', chain >= 3);
        this.renderer.spawnSpray(b.x, b.y, 10);
        if (chain >= 5) {
          // The brief's slow-mo beat: savour the threading at ×5+
          this.slowmoT = 0.55;
          this.showCallout(`CLOSE CALL ×${chain} — IT'S ON YOUR HEELS!`);
        }
        this.refreshHUD();
      },
      onCrash: (o, b) => {
        this.audio.playCrash();
        this.renderer.addShake(5);
        this.renderer.spawnSpray(b.x, b.y, 14);
      },
      onBell: (b) => {
        this.audio.playBell();
        this.renderer.spawnPopup(b.x, b.y - 30, '🔔 THE CHURCH BELL', '#fef08a', true);
        this.showCallout('THE CHURCH BELL TOLLS BELOW YOU');
      },
      onSectionChange: (sec, prev) => {
        const th = SECTION_THEMES[sec - 1];
        this.showCallout(`SECTION ${sec} — ${th.name.toUpperCase()}`);
        this.refreshHUD();
      },
      onWipeout: (sec, n) => {
        this.audio.playWipeout();
        this.renderer.addShake(14);
        this.showCallout('WIPED OUT! THE MOUNTAIN TAKES YOU');
        this.flashFrost();
        this.refreshHUD();
      },
      onFinish: (res) => {
        this.audio.playFinish();
        this.mode = 'finished';
        this.renderer.spawnPopup(this.world.cx, this.world.finishY - 60, 'VALLEY SAFE ZONE!', '#4ade80', true);
        const sum = document.getElementById('overlay-summary');
        sum.style.display = 'block';
        sum.innerHTML =
          `TIME: <strong>${res.time.toFixed(1)}s</strong> · CLOSE CALLS: <strong>${res.closeCalls}</strong> (BEST ×${res.bestChain})<br/>` +
          `WIPEOUTS: <strong>${res.wipeouts}</strong>${res.whiteout ? ' · WHITEOUT CLEAR!' : ''}`;
        document.getElementById('overlay-title').textContent = res.whiteout ? 'WHITEOUT SURVIVED' : 'YOU OUTRAN THE MOUNTAIN';
        document.getElementById('overlay-desc').textContent =
          'The avalanche slams into the valley wall and stops. Sun breaks over the safe zone. The village below never even looked up.';
        document.getElementById('btn-play').textContent = 'RIDE AGAIN';
        document.getElementById('btn-whiteout').style.display = res.whiteout ? 'none' : 'block';
        document.getElementById('overlay').classList.add('visible');
        this.refreshHUD();
      },
    };
  }

  flashFrost() {
    this.frostEl.style.transition = 'none';
    this.frostEl.style.opacity = '0.95';
    requestAnimationFrame(() => {
      this.frostEl.style.transition = 'opacity 0.9s ease';
      this.frostEl.style.opacity = '';
    });
  }

  showCallout(msg) {
    const el = document.getElementById('callout');
    el.textContent = msg;
    el.classList.add('show');
    this.calloutTimer = 2.0;
  }

  bindUI() {
    window.addEventListener('resize', () => this.renderer.resize());
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(e.code)) e.preventDefault();
      this.audio.init();
      if (this.mode !== 'playing') {
        if (e.code === 'Space' || e.code === 'Enter') this.startGame(this.mode === 'finished' && this.physics.whiteout);
        return;
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.keys.brake = true;
      if (e.code === 'KeyP') this.togglePause();
      if (e.code === 'KeyR') this.startGame(false);
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') this.keys.brake = false;
    });

    const bindHold = (id, on, off) => {
      const el = document.getElementById(id);
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); this.audio.init(); el.classList.add('active'); on(); });
      const rel = () => { el.classList.remove('active'); off(); };
      el.addEventListener('pointerup', rel);
      el.addEventListener('pointercancel', rel);
      el.addEventListener('pointerleave', rel);
    };
    bindHold('touch-left', () => { this.touch.left = true; }, () => { this.touch.left = false; });
    bindHold('touch-right', () => { this.touch.right = true; }, () => { this.touch.right = false; });
    bindHold('touch-brake', () => { this.touch.brake = true; }, () => { this.touch.brake = false; });

    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.mode !== 'playing') return;
      this.audio.init();
      const rect = this.canvas.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      if (relX < 0.5) this.touch.left = true; else this.touch.right = true;
    });
    window.addEventListener('pointerup', () => { this.touch.left = false; this.touch.right = false; });

    document.getElementById('btn-play').addEventListener('click', () => { this.audio.init(); this.startGame(false); });
    document.getElementById('btn-whiteout').addEventListener('click', () => { this.audio.init(); this.startGame(true); });
    document.getElementById('btn-restart').addEventListener('click', () => { this.audio.init(); this.startGame(false); });
    const toggleMute = () => {
      this.audio.init();
      this.audio.setMuted(!this.audio.muted);
      document.getElementById('btn-mute').textContent = this.audio.muted ? '🔇 MUTED' : '🔊 AUDIO ON';
      document.getElementById('btn-mute-mobile').textContent = this.audio.muted ? '🔇' : '🔊';
    };
    document.getElementById('btn-mute').addEventListener('click', toggleMute);
    document.getElementById('btn-mute-mobile').addEventListener('click', toggleMute);
  }

  startGame(whiteout) {
    this.physics = new DescentWorld(this.world, this.createCallbacks());
    this.renderer.physics = this.physics;
    this.renderer.finishT = 0;
    this.renderer.whiteout = !!whiteout;
    this.mode = 'playing';
    this.slowmoT = 0;
    document.getElementById('overlay').classList.remove('visible');
    this.audio.playLaunch();
    this.showCallout(whiteout ? 'WHITEOUT — IT COMES FASTER HERE' : 'CARVE FAST. IT IS ALREADY MOVING.');
    this.refreshHUD();
  }

  togglePause() {
    if (this.mode === 'playing') { this.mode = 'paused'; this.showCallout('PAUSED'); }
    else if (this.mode === 'paused') { this.mode = 'playing'; this.showCallout('RESUMED'); }
  }

  refreshHUD() {
    const st = this.physics.getState();
    document.getElementById('hud-section').textContent = `SECTION ${st.section} / 6`;
    document.getElementById('hud-section-name').textContent = SECTION_THEMES[st.section - 1].name;
    document.getElementById('hud-chain').textContent = st.chain > 0 ? `CLOSE CALL ×${st.chain}` : `${st.closeCalls} CLOSE CALLS`;
    document.getElementById('hud-time').textContent = `${st.runTime.toFixed(1)}s`;
    document.getElementById('ui-time').textContent = `${st.runTime.toFixed(1)}s`;
    document.getElementById('ui-close').textContent = `${st.closeCalls} (best ×${st.bestChain})`;
    document.getElementById('ui-wipe').textContent = String(st.wipeouts);
    document.getElementById('ui-section').textContent = `${st.section} / 6 — ${SECTION_THEMES[st.section - 1].name}`;
  }

  loop(ts) {
    const dt = Math.min(0.033, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;

    if (this.calloutTimer > 0) {
      this.calloutTimer -= dt;
      if (this.calloutTimer <= 0) document.getElementById('callout').classList.remove('show');
    }

    if (this.mode === 'playing') {
      this.physics.setInputs({
        left: this.keys.left || this.touch.left,
        right: this.keys.right || this.touch.right,
        brake: this.keys.brake || this.touch.brake,
      });
      if (this.slowmoT > 0) this.slowmoT = Math.max(0, this.slowmoT - dt);
      this.physics.step(dt * (this.slowmoT > 0 ? 0.35 : 1));
      const st = this.physics.getState();
      this.audio.update(st.speed, this.physics.boarder.vx, st.gap);
      // Avalanche distance bar + frost warning scale with the gap
      const barPct = Math.max(0, Math.min(100, (st.gap / 860) * 100));
      const bar = document.getElementById('front-bar-fill');
      bar.style.width = `${barPct}%`;
      bar.style.background = st.gap < 200 ? '#ef4444' : st.gap < 420 ? '#f59e0b' : '#7dd3fc';
      if (this.mode === 'playing') {
        this.frostEl.style.opacity = st.gap < 300 ? String(Math.min(0.75, (300 - st.gap) / 300)) : '0';
      }
      // HUD refresh at ~10Hz is plenty and keeps DOM churn low
      this._hudAcc = (this._hudAcc || 0) + dt;
      if (this._hudAcc > 0.1) { this._hudAcc = 0; this.refreshHUD(); }
    } else if (this.mode === 'attract') {
      this.physics.time += dt;
    }

    this.renderer.updateCamera(dt, this.mode, this.mode === 'finished');
    this.renderer.updateEffects(dt, ts / 1000);
    this.renderer.render();
    requestAnimationFrame(this.loop);
  }

  getQA() {
    return {
      mode: this.mode,
      ...this.physics.getState(),
      audioStats: { ...this.audio.stats },
      slowmo: this.slowmoT > 0,
    };
  }
}

const game = new Game();
const debugHandle = {
  start: (whiteout = false) => game.startGame(whiteout),
  setInput: (inp) => { Object.assign(game.keys, inp); },
  placeBoarder: (x, y, vx = 0, vy = 0) => {
    const b = game.physics.boarder;
    b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.trail = [];
    return game.getQA();
  },
  setFront: (y) => { game.physics.frontY = y; return game.getQA(); },
  stepFrames: (n = 30, dt = 1 / 60) => {
    for (let i = 0; i < n; i++) {
      game.physics.setInputs({ ...game.keys });
      game.physics.step(dt);
      game.renderer.updateCamera(dt, game.mode, game.mode === 'finished');
      game.renderer.updateEffects(dt, performance.now() / 1000);
    }
    game.renderer.render();
    game.refreshHUD();
    return game.getQA();
  },
  getState: () => game.getQA(),
};
window.__avalanche = debugHandle;
window.__AVALANCHE_DEBUG__ = debugHandle;
