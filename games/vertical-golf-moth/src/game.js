// PINBALL GOLF — Game Controller: 9 holes, strokes, scorecard, hazards, the Cup.
// Built on the Abyssal Citadel pinball engine (physics + Three.js renderer + ASMR audio).

import { buildMachine, TIER_THEMES, HOLES, tierTopY, PLAYFIELD_CX } from './levels.js';
import { PhysicsWorld } from './physics.js';
import { Renderer } from './renderer.js';
import { SoundEngine } from './audio.js';

const MAX_STROKES = 8;

class Game {
  constructor() {
    this.canvas = document.getElementById('pinball-canvas');
    this.machine = buildMachine();
    this.audio = new SoundEngine();

    this.mode = 'attract'; // attract | playing | paused | roundover
    this.hole = 1;         // 1..9
    this.round = 1;        // 1 = front 9 (golden hour), 2+ = back 9 (dusk, pars -1)
    this.strokes = 0;
    this.card = [];        // [{hole, par, strokes, diff}] for the current round
    this.phase = 'tee';    // tee | play | card | final
    this.phaseTimer = 0;
    this.activeTier = 1;
    this.focusTierOverride = null;
    this.attractTime = 0;
    this.calloutTimer = 0;
    this.slowmoT = 0;
    this.lipOuts = 0;
    this.sinks = 0;
    this.lastHoleResult = null;
    this._lastBuzz = 0;

    this.keys = { left: false, right: false };
    this.touch = { left: false, right: false };

    this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);

    this.bindUI();
    this.buildHoleRail();
    this.refreshHUD();

    this.lastTs = performance.now();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  parFor(hole) {
    const base = HOLES[hole - 1].par;
    return this.round >= 2 ? Math.max(2, base - 1) : base;
  }

  totalVsPar() {
    return this.card.reduce((sum, r) => sum + r.diff, 0);
  }

  fmtVs(n) {
    if (n === 0) return 'E';
    return n > 0 ? `+${n}` : `${n}`;
  }

  buzz(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (_) { /* optional tactile layer */ }
  }

  buzzTiny() {
    const now = performance.now();
    if (now - this._lastBuzz < 90) return;
    this._lastBuzz = now;
    this.buzz(6);
  }

  createCallbacks() {
    return {
      onFlipper: (side, up) => {
        if (this.mode === 'playing') this.audio.playFlipper(up);
      },
      onFlipperStrike: (ball, flipper) => {
        if (this.mode !== 'playing' || this.phase !== 'play') return;
        if (flipper.tier !== this.hole) return;
        this.addStroke('shot');
      },
      onLaunch: (charge, ball) => {
        this.audio.playLaunch(charge);
        this.renderer.spawnSparks(ball.x, ball.y + 8, '#fef3c7', 14, 200);
        if (this.mode === 'playing' && this.phase === 'tee') {
          this.phase = 'play';
          this.strokes++;
          this.showCallout(this.strokes === 1 ? 'TEE SHOT AWAY!' : 'RE-TEE — PLAY ON');
          this.refreshHUD();
        }
      },
      onBumperHit: (b, ball) => {
        // Tree bumpers in the rough: a soft turf thud, not a cathedral bell
        this.audio.playTurfThud(0.9);
        this.buzzTiny();
        this.renderer.spawnRing(b.x, b.y, b.r + 40, b.ring, 3);
        this.renderer.spawnSparks(ball.x, ball.y, '#a7d489', 8, 170);
        this.renderer.spawnPopup(b.x, b.y - 16, 'IN THE TREES', '#a7d489');
      },
      onSling: (s, ball) => {
        this.audio.playSling();
        this.renderer.spawnSparks(ball.x, ball.y, '#d9a84e', 7, 160);
      },
      onRampEnter: (ramp, ball) => {
        this.audio.playTubeRide(0.8);
        this.renderer.spawnRing(ramp.entry.x, ramp.entry.y, 54, ramp.glow, 3);
        this.renderer.spawnPopup(ramp.entry.x, ramp.entry.y - 22, 'ON THE FAIRWAY', '#fef08a');
        this.renderer.fovPunch(2.5);
      },
      onRampComplete: (ramp, ball) => {
        this.renderer.spawnRing(ball.x, ball.y, 56, ramp.glow, 3);
        this.renderer.spawnSparks(ball.x, ball.y, '#bbf7d0', 12, 220);
      },
      onRampReject: (ramp, ball) => {
        this.renderer.spawnPopup(ball.x, ball.y - 14, 'NOT ENOUGH — ROLLS BACK', '#fda4af');
      },
      onCupCapture: (cup, ball) => {
        // The ball is dropping — cinematic push-in + slow motion for the sink
        this.audio.playCupSink();
        this.slowmoT = 1.15;
        this.renderer.focusCup(cup.x, cup.y, 1.7);
        this.renderer.fovPunch(3);
        this.renderer.spawnRing(cup.x, cup.y, 60, '#ffffff', 3.5);
        this.buzz([20, 40, 20]);
      },
      onCupSink: (cup, ball) => {
        this.sinks++;
        this.completeHole(false);
      },
      onCupLipOut: (cup, ball, speed) => {
        this.lipOuts++;
        this.audio.playCupLipOut();
        this.renderer.addShake(3.5);
        this.renderer.spawnRing(cup.x, cup.y, 46, '#fda4af', 3);
        this.renderer.spawnPopup(cup.x, cup.y - 26, 'LIPPED OUT!', '#fda4af', true);
        this.showCallout('SO CLOSE — IT LIPPED OUT!');
        this.buzz(14);
      },
      onWaterHazard: (hz, ball) => {
        this.audio.playSplash();
        this.renderer.spawnSparks(hz.x, hz.y, '#7dd3fc', 18, 240);
        this.renderer.spawnRing(hz.x, hz.y, 52, '#7dd3fc', 3);
        if (this.mode === 'playing' && (this.phase === 'play' || this.phase === 'tee')) {
          this.addStroke('penalty');
          this.renderer.spawnPopup(hz.dropX, hz.dropY - 18, 'WATER +1 — DROPPED', '#7dd3fc', true);
          this.showCallout('IN THE WATER — PENALTY STROKE');
        }
      },
      onSandEnter: (hz, ball) => {
        this.audio.playSand();
        this.renderer.spawnSparks(ball.x, ball.y, '#ecd7a4', 8, 120);
        this.renderer.spawnPopup(ball.x, ball.y - 14, 'IN THE SAND', '#ecd7a4');
      },
      onUnstick: (ball) => {
        this.renderer.spawnSparks(ball.x, ball.y, '#fef08a', 10, 180);
        this.renderer.spawnPopup(ball.x, ball.y - 14, 'BALL NUDGED LOOSE', '#fef08a');
      },
      onTierChange: (newTier) => {
        this.activeTier = newTier;
        this.audio.setTier(newTier);
      },
      onBallDrained: () => {
        if (this.mode !== 'playing') return;
        if (this.phase !== 'play' && this.phase !== 'tee') return;
        // Lost ball: +1 penalty and re-tee (or the hole is picked up at the cap)
        this.audio.playTurfThud(0.7);
        this.addStroke('penalty');
        if (this.phase === 'play' || this.phase === 'tee') {
          if (this.strokes >= MAX_STROKES) {
            this.completeHole(true);
          } else {
            this.showCallout('LOST BALL +1 — BACK TO THE TEE');
            this.spawnAtTee();
          }
        }
        this.refreshHUD();
      },
    };
  }

  addStroke(kind) {
    this.strokes++;
    this.refreshHUD();
    if (this.strokes >= MAX_STROKES && this.phase === 'play') {
      this.showCallout('STROKE LIMIT — PICKING UP');
      // The hole ends as soon as the ball next stops being live; end it now for pace.
      this.physics.balls.length = 0;
      this.completeHole(true);
    }
  }

  spawnAtTee() {
    const meta = this.machine.holes[this.hole - 1];
    this.physics.balls.length = 0;
    const b = this.physics.spawnBallAtTee(meta.tee.x, meta.tee.y, this.hole);
    b.tier = this.hole;
    this.activeTier = this.hole;
    this.audio.setTier(this.hole);
    this.phase = 'tee';
    return b;
  }

  startHole(hole) {
    this.hole = hole;
    this.strokes = 0;
    this.focusTierOverride = hole;
    this.spawnAtTee();
    this.focusTierOverride = null;
    const H = HOLES[hole - 1];
    this.showCallout(`HOLE ${hole} · ${H.name.toUpperCase()} · PAR ${this.parFor(hole)}`);
    this.refreshHUD();
  }

  resultWord(strokes, par) {
    if (strokes === 1) return 'HOLE IN ONE!';
    const d = strokes - par;
    if (d <= -3) return 'ALBATROSS!';
    if (d === -2) return 'EAGLE!';
    if (d === -1) return 'BIRDIE!';
    if (d === 0) return 'PAR';
    if (d === 1) return 'BOGEY';
    if (d === 2) return 'DOUBLE BOGEY';
    return `+${d}`;
  }

  completeHole(pickedUp) {
    const par = this.parFor(this.hole);
    const strokes = pickedUp ? MAX_STROKES : this.strokes;
    const diff = strokes - par;
    const rec = { hole: this.hole, par, strokes, diff, pickedUp: !!pickedUp };
    // Replace any prior record for this hole (replays don't happen, but stay safe)
    this.card = this.card.filter((r) => r.hole !== this.hole);
    this.card.push(rec);
    this.card.sort((a, b) => a.hole - b.hole);
    this.lastHoleResult = rec;

    const H = HOLES[this.hole - 1];
    if (!pickedUp) {
      this.audio.playJackpotFanfare();
      this.renderer.spawnConfetti(H.cupX ?? PLAYFIELD_CX, (this.machine.holes[this.hole - 1]).cup.y, ['#facc15', '#7ec850', '#ffffff', '#ef4444'], 26);
      this.showCallout(pickedUp ? 'PICKED UP' : `${this.resultWord(strokes, par)} — HOLE ${this.hole} COMPLETE`);
    } else {
      this.showCallout(`PICKED UP +${MAX_STROKES} — HOLE ${this.hole}`);
    }

    this.phase = this.hole >= 9 ? 'final' : 'card';
    this.phaseTimer = this.hole >= 9 ? 9999 : 5.2;
    this.renderScorecard();
    document.getElementById('scorecard').classList.add('visible');
    if (this.phase === 'final') {
      this.focusTierOverride = 10; // drift up to the Clubhouse for the trophy moment
      this.renderer.beamSurge(1.0);
      const top10 = tierTopY(10);
      this.renderer.spawnConfetti(PLAYFIELD_CX, top10 + 330, ['#facc15', '#fde68a', '#ffffff'], 34);
    }
    this.refreshHUD();
  }

  advanceFromCard() {
    document.getElementById('scorecard').classList.remove('visible');
    if (this.phase === 'final') {
      // Back 9: same course at dusk, pars tighten by one
      this.round++;
      this.card = [];
      this.renderer.setDusk(true);
      this.startHole(1);
      this.showCallout(`BACK 9 · ROUND ${this.round} — DUSK GOLF, PARS −1`);
    } else {
      this.startHole(this.hole + 1);
    }
  }

  renderScorecard() {
    const body = document.getElementById('card-body');
    const title = document.getElementById('card-title');
    const foot = document.getElementById('card-foot');
    if (!body) return;
    const isFinal = this.phase === 'final';
    title.textContent = isFinal
      ? (this.round >= 2 ? `🏆 BACK 9 COMPLETE — ROUND ${this.round}` : '🏆 ROUND COMPLETE')
      : this.lastHoleResult.pickedUp
        ? `HOLE ${this.hole} — PICKED UP (+${MAX_STROKES})`
        : `HOLE ${this.hole} — ${this.resultWord(this.lastHoleResult.strokes, this.lastHoleResult.par)}`;
    let rows = '';
    for (let h = 1; h <= 9; h++) {
      const rec = this.card.find((r) => r.hole === h);
      const par = this.round >= 2 && !rec ? this.parFor(h) : HOLES[h - 1].par;
      rows += `<tr class="${rec ? 'done' : ''} ${h === this.hole ? 'cur' : ''}">
        <td>${h}</td><td class="cname">${HOLES[h - 1].name}</td><td>${rec ? rec.par : par}</td>
        <td>${rec ? rec.strokes : '—'}</td><td>${rec ? this.fmtVs(rec.diff) : ''}</td></tr>`;
    }
    body.innerHTML = rows;
    const tot = this.totalVsPar();
    foot.innerHTML = isFinal
      ? `TOTAL: <strong>${this.fmtVs(tot)}</strong> vs par · SUNK ${this.sinks} · LIP-OUTS ${this.lipOuts}<br/>Tap or press Space for the BACK 9 — dusk, pars −1`
      : `TOTAL SO FAR: <strong>${this.fmtVs(tot)}</strong> · Next: Hole ${this.hole + 1} — ${HOLES[this.hole].name} · tap to continue`;
  }

  startGame() {
    this.machine = buildMachine();
    this.physics = new PhysicsWorld(this.machine, this.createCallbacks());
    this.renderer = new Renderer(this.canvas, this.machine, this.physics);
    this.renderer.setDusk(false);

    this.mode = 'playing';
    this.round = 1;
    this.card = [];
    this.strokes = 0;
    this.lipOuts = 0;
    this.sinks = 0;
    this.slowmoT = 0;
    this.focusTierOverride = null;

    document.getElementById('overlay').classList.remove('visible');
    document.getElementById('scorecard').classList.remove('visible');
    this.renderer.startSweep();
    this.startHole(1);
    this.showCallout('HOLE 1 — HOLD LAUNCH TO TEE OFF');
  }

  togglePause() {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.showCallout('PAUSED');
    } else if (this.mode === 'paused') {
      this.mode = 'playing';
      this.showCallout('RESUMED');
    }
  }

  showCallout(msg) {
    const el = document.getElementById('callout');
    el.textContent = msg;
    el.classList.add('show');
    this.calloutTimer = 2.1;
  }

  bindUI() {
    window.addEventListener('resize', () => this.renderer.resize());

    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      this.audio.init();

      if (this.mode !== 'playing') {
        if (e.code === 'Space' || e.code === 'Enter') this.startGame();
        return;
      }
      if ((this.phase === 'card' || this.phase === 'final') && (e.code === 'Space' || e.code === 'Enter')) {
        this.advanceFromCard();
        return;
      }

      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyZ') this.keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Slash') this.keys.right = true;
      if (e.code === 'Space' || e.code === 'ArrowDown') this.physics.startPlunger();
      if (e.code === 'ArrowUp' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        const dir = this.keys.left ? -1 : this.keys.right ? 1 : 0;
        this.physics.nudge(dir);
      }
      if (e.code === 'KeyP') this.togglePause();
      if (e.code === 'KeyR') this.startGame();
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyZ') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'Slash') this.keys.right = false;
      if (e.code === 'Space' || e.code === 'ArrowDown') this.physics.releasePlunger();
    });

    const tLeft = document.getElementById('touch-left');
    const tRight = document.getElementById('touch-right');
    const tLaunch = document.getElementById('touch-launch');

    const bindHold = (el, onDown, onUp) => {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this.audio.init();
        el.classList.add('active');
        onDown();
      });
      const release = () => {
        el.classList.remove('active');
        onUp();
      };
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('pointerleave', release);
    };

    bindHold(tLeft, () => { this.touch.left = true; }, () => { this.touch.left = false; });
    bindHold(tRight, () => { this.touch.right = true; }, () => { this.touch.right = false; });
    bindHold(tLaunch, () => {
      if (this.phase === 'card' || this.phase === 'final') { this.advanceFromCard(); return; }
      this.physics.startPlunger();
    }, () => { this.physics.releasePlunger(); });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.init();
      if (this.mode !== 'playing') return;
      if (this.phase === 'card' || this.phase === 'final') { this.advanceFromCard(); return; }
      const rect = this.canvas.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      if (relX < 0.5) this.touch.left = true;
      else this.touch.right = true;
    });
    window.addEventListener('pointerup', () => {
      this.touch.left = false;
      this.touch.right = false;
      if (this.physics.plungerCharging) this.physics.releasePlunger();
    });

    document.getElementById('scorecard').addEventListener('pointerdown', () => {
      if (this.phase === 'card' || this.phase === 'final') this.advanceFromCard();
    });
    document.getElementById('btn-play').addEventListener('click', () => {
      this.audio.init();
      this.startGame();
    });
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.audio.init();
      this.startGame();
    });

    const toggleMute = () => {
      this.audio.init();
      this.audio.setMuted(!this.audio.muted);
      const label = this.audio.muted ? '🔇 MUTED' : '🔊 AUDIO ON';
      document.getElementById('btn-mute').textContent = label;
      document.getElementById('btn-mute-mobile').textContent = this.audio.muted ? '🔇' : '🔊';
    };
    document.getElementById('btn-mute').addEventListener('click', toggleMute);
    document.getElementById('btn-mute-mobile').addEventListener('click', toggleMute);
  }

  buildHoleRail() {
    const rail = document.getElementById('tier-rail');
    rail.innerHTML = '';
    for (let h = 9; h >= 1; h--) {
      const H = HOLES[h - 1];
      const node = document.createElement('div');
      node.className = 'rail-node';
      node.dataset.tier = String(h);
      node.innerHTML = `
        <div class="rail-num">${h}</div>
        <div class="rail-info">
          <div class="rail-title">${H.name}</div>
          <div class="rail-sub">Par ${H.par} · ${H.yards} yd</div>
        </div>
        <div class="rail-gate open" title="The Cup"></div>
      `;
      rail.appendChild(node);
    }
  }

  refreshHUD() {
    const H = HOLES[this.hole - 1];
    const par = this.parFor(this.hole);
    const tot = this.fmtVs(this.totalVsPar());
    const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    set('ui-score', tot);
    set('hud-score', tot);
    set('ui-peak', `${this.hole} / 9`);
    set('ui-mult', `ROUND ${this.round}${this.round >= 2 ? ' · DUSK' : ''}`);
    set('hud-balls', `${this.strokes}`);
    set('hud-tier-badge', `HOLE ${this.hole}`);
    set('hud-tier-name', `${H.name} · ${H.yards} yd`);
    set('hud-barrier-state', this.phase === 'tee'
      ? `PAR ${par} · ON THE TEE`
      : (this.phase === 'card' || this.phase === 'final')
        ? `HOLE COMPLETE · TOTAL ${tot}`
        : `PAR ${par} · STROKE ${this.strokes + 1} · ${tot}`);

    const uiBalls = document.getElementById('ui-balls');
    if (uiBalls) {
      uiBalls.innerHTML = '';
      for (let i = 0; i < MAX_STROKES; i++) {
        const pip = document.createElement('span');
        pip.className = 'ball-pip' + (i < this.strokes ? '' : ' spent');
        uiBalls.appendChild(pip);
      }
    }
    const nodes = document.querySelectorAll('#tier-rail .rail-node');
    for (const node of nodes) {
      const n = Number(node.dataset.tier);
      node.classList.toggle('active', n === this.hole);
      node.classList.toggle('reached', this.card.some((r) => r.hole === n));
    }
  }

  loop(ts) {
    const dt = Math.min(0.033, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;

    if (this.calloutTimer > 0) {
      this.calloutTimer -= dt;
      if (this.calloutTimer <= 0) document.getElementById('callout').classList.remove('show');
    }

    if (this.mode === 'playing') {
      if (this.phase === 'card' && this.phaseTimer > 0) {
        this.phaseTimer -= dt;
        if (this.phaseTimer <= 0) this.advanceFromCard();
      }
      this.physics.setInputs({
        left: this.keys.left || this.touch.left,
        right: this.keys.right || this.touch.right,
      });
      if (this.slowmoT > 0) this.slowmoT = Math.max(0, this.slowmoT - dt);
      this.physics.step(dt * (this.slowmoT > 0 ? 0.3 : 1));
      let rollSpeed = 0;
      for (const b of this.physics.balls) {
        if (!b.rampState && !b.tee && !b.cupState) {
          rollSpeed = Math.max(rollSpeed, Math.hypot(b.vx, b.vy));
        }
      }
      this.audio.updateRoll(rollSpeed);
    } else if (this.mode === 'attract') {
      this.attractTime += dt;
      this.physics.time += dt;
    }

    this.renderer.updateCamera(dt, this.mode, this.attractTime, this.focusTierOverride);
    this.renderer.updateEffects(dt);
    this.renderer.render();

    requestAnimationFrame(this.loop);
  }

  getQA() {
    const b0 = this.physics.balls[0] || null;
    return {
      mode: this.mode,
      hole: this.hole,
      round: this.round,
      par: this.parFor(this.hole),
      strokes: this.strokes,
      phase: this.phase,
      card: this.card.map((r) => ({ ...r })),
      totalVsPar: this.totalVsPar(),
      lipOuts: this.lipOuts,
      sinks: this.sinks,
      activeBalls: this.physics.balls.length,
      activeTier: this.activeTier,
      camY: +this.renderer.camY.toFixed(1),
      ball0: b0 ? {
        x: +b0.x.toFixed(1), y: +b0.y.toFixed(1), z: +b0.z.toFixed(2),
        vx: +b0.vx.toFixed(1), vy: +b0.vy.toFixed(1),
        speed: +Math.hypot(b0.vx, b0.vy).toFixed(1),
        tier: b0.tier, onTee: !!b0.tee, onRamp: !!b0.rampState, inSand: !!b0.inSand,
      } : null,
      cup: (() => {
        const c = this.machine.cups[this.hole - 1];
        return c ? { x: c.x, y: c.y, r: c.r, lipSpeed: c.lipSpeed, wobble: +c.wobble.toFixed(2) } : null;
      })(),
      audioStats: this.audio.stats ? { ...this.audio.stats } : null,
    };
  }
}

const game = new Game();
const debugHandle = {
  start: () => game.startGame(),
  firePlunger: (charge = 0.85) => {
    game.physics.plungerCharging = true;
    game.physics.plungerCharge = charge;
    game.physics.releasePlunger();
  },
  placeBall: (x, y, vx = 0, vy = 0) => {
    let b = game.physics.balls[0];
    if (!b) b = game.physics.spawnBallAtTee(x, y, game.hole);
    b.tee = null;
    b.inPlunger = false;
    b.rampState = null;
    b.wireformState = null;
    b.tunnelState = null;
    b.saucerState = null;
    b.cupState = null;
    b.removeMe = false;
    b.tunnelCooldown = 0;
    b.z = 0;
    b.x = x; b.y = y; b.vx = vx; b.vy = vy;
    b.anchorX = x; b.anchorY = y; b.anchorTime = 0;
    b.trail = [];
    b.tier = Math.max(1, Math.min(10, 10 - Math.floor(y / 920)));
    if (game.phase === 'tee') game.phase = 'play';
    game.refreshHUD();
    return b;
  },
  setFlippers: (l, r) => {
    game.keys.left = l;
    game.keys.right = r;
  },
  focusTier: (tier) => {
    game.focusTierOverride = tier;
    if (tier) {
      game.renderer.updateCamera(0.016, game.mode, game.attractTime, tier);
      game.refreshHUD();
    }
  },
  nextHole: () => {
    if (game.phase === 'card' || game.phase === 'final') game.advanceFromCard();
  },
  stepFrames: (n = 30, dt = 1 / 60) => {
    for (let i = 0; i < n; i++) {
      game.physics.setInputs({ left: game.keys.left, right: game.keys.right });
      game.physics.step(dt);
      game.renderer.updateCamera(dt, game.mode, game.attractTime, game.focusTierOverride);
      game.renderer.updateEffects(dt);
    }
    game.renderer.render();
    game.refreshHUD();
    return game.getQA();
  },
  stepPhysics: (n = 30, dt = 1 / 60) => {
    // Physics + camera only, no render — for fast deterministic bot play in headless QA
    for (let i = 0; i < n; i++) {
      game.physics.setInputs({ left: game.keys.left, right: game.keys.right });
      game.physics.step(dt);
      game.renderer.updateCamera(dt, game.mode, game.attractTime, game.focusTierOverride);
      game.renderer.updateEffects(dt);
    }
    game.refreshHUD();
    return game.getQA();
  },
  renderOnce: () => {
    game.renderer.render();
    return game.getQA();
  },
  getState: () => game.getQA(),
};
window.__pinball = debugHandle;
window.__golf = debugHandle;
window.__SOLARIS_DEBUG__ = debugHandle;
