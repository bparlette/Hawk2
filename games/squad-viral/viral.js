/* Squad Viral Pack — shared helper. Builds on ../squad-arcade/engine (SquadRig: 10 procedural 9-piece fighters, IK legs, verlet tails).
   Gives each game: fixed-step loop, virtual low-res canvas, pointer/keys, HUD, overlay, particles, seeded RNG, aim helper. */
(function () {
  'use strict';
  const SR = window.SquadRig, DEG = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function mulberry(a) { return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function dailySeed() { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  const css = document.createElement('style');
  css.textContent = `#ov{position:fixed;inset:0;display:none;align-items:center;justify-content:center;z-index:2000;background:rgba(6,9,18,.72)}
  #ov.show{display:flex}#ov .card{background:#10182c;border:2px solid rgba(114,214,232,.5);border-radius:12px;padding:16px 18px;max-width:86vw;text-align:center;box-shadow:0 10px 40px #000a}
  #ov h2{margin:0 0 6px;font-size:18px;color:#f8b434;letter-spacing:.06em}#ov p{margin:4px 0 10px;font-size:12px;color:#cfe0f0;line-height:1.45}
  #ov .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.vbtn{border:2px solid #5ce0f6;background:#16233d;color:#eef6fc;border-radius:8px;padding:9px 13px;font:700 13px ui-monospace,Menlo,monospace}
  .vbtn.hot{background:#3b2a12;border-color:#f8b434;color:#ffe28a}.vbtn:active{transform:translateY(1px)}`;
  document.head.appendChild(css);

  function init(o) {
    o = o || {};
    const stage = document.getElementById('stage'), sctx = stage.getContext('2d', { alpha: false });
    const vc = document.createElement('canvas'), ctx = vc.getContext('2d', { alpha: false });
    const V = { ctx, VW: 260, VH: 150, GY: 118, sc: 3, time: 0, ptr: { x: -99, y: -99, down: false, moved: 0, tap: 0 }, keys: {}, parts: [], shake: 0, timeScale: 1, SR, clamp, mulberry, dailySeed };
    // HUD
    const hud = document.createElement('div');
    hud.innerHTML = `<div class="hud-top"><div class="bar"><a class="btn" href="./index.html">◀ HUB</a><span class="badge">${o.badge || ''}</span><span class="score-text" id="hud-info"></span><span class="score-text" id="hud-score"></span></div><div class="bar"><button class="btn" id="btn-restart">↻</button></div></div><div class="banner" id="banner"></div><div id="ov"><div class="card" id="ovc"></div></div>`;
    document.body.appendChild(hud);
    V.setInfo = t => { document.getElementById('hud-info').textContent = t; }; V.setScore = t => { document.getElementById('hud-score').textContent = t; };
    let bt = 0; V.banner = (m, t) => { const el = document.getElementById('banner'); el.textContent = m; el.classList.add('show'); bt = t || 1.4; };
    V.overlay = (title, body, buttons) => {
      const c = document.getElementById('ovc'); c.innerHTML = `<h2>${title}</h2><p>${body}</p><div class="row"></div>`;
      const row = c.querySelector('.row'); (buttons || []).forEach(b => { const e = document.createElement('button'); e.className = 'vbtn' + (b.hot ? ' hot' : ''); e.textContent = b.label; e.onclick = () => { V.hideOverlay(); b.fn && b.fn(); }; row.appendChild(e); });
      document.getElementById('ov').classList.add('show'); V.overlayOn = true;
    };
    V.hideOverlay = () => { document.getElementById('ov').classList.remove('show'); V.overlayOn = false; };
    V.onRestart = null; document.getElementById('btn-restart').onclick = () => V.onRestart && V.onRestart();

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), cw = innerWidth, ch = innerHeight; V.cw = cw; V.ch = ch;
      stage.width = Math.max(1, Math.floor(cw * dpr)); stage.height = Math.max(1, Math.floor(ch * dpr));
      const port = ch > cw * 1.1;
      V.sc = o.scale ? (typeof o.scale === 'function' ? o.scale(port, cw, ch) : o.scale) : (port ? Math.max(2, Math.floor(cw / 160)) : Math.max(3, Math.floor(ch / 150)));
      V.VW = Math.max(120, Math.ceil(cw / V.sc)); V.VH = Math.max(120, Math.ceil(ch / V.sc)); vc.width = V.VW; vc.height = V.VH;
      ctx.imageSmoothingEnabled = false; sctx.imageSmoothingEnabled = false; V.port = port;
      V.GY = Math.round(V.VH * (o.groundFrac || (port ? .7 : .78))); V.onResize && V.onResize();
    }
    addEventListener('resize', resize); resize();

    const P = V.ptr;
    function setPtr(e) { P.x = e.clientX / V.cw * V.VW; P.y = e.clientY / V.ch * V.VH; P.moved = V.time; }
    stage.addEventListener('pointerdown', e => { setPtr(e); P.down = true; P.tap = V.time; V.onDown && V.onDown(P.x, P.y); try { stage.setPointerCapture(e.pointerId); } catch (_) {} });
    stage.addEventListener('pointermove', e => { setPtr(e); V.onMove && V.onMove(P.x, P.y); });
    stage.addEventListener('pointerup', e => { setPtr(e); P.down = false; V.onUp && V.onUp(P.x, P.y); });
    stage.addEventListener('pointercancel', () => { P.down = false; });
    addEventListener('keydown', e => { V.keys[e.key.toLowerCase()] = true; V.onKey && V.onKey(e.key.toLowerCase()); if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault(); });
    addEventListener('keyup', e => { V.keys[e.key.toLowerCase()] = false; });

    // particles
    V.burst = (x, y, col, n, spd) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = (spd || 50) * (.3 + Math.random()); V.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 12, col, life: .25 + Math.random() * .35, sz: i < 3 ? 2 : 1 }); } };
    V.pop = (x, y, text, col) => { V.parts.push({ x, y, vx: 0, vy: -14, text, col: col || '#ffe28a', life: .9 }); };
    V.stepParts = dt => { for (let i = V.parts.length - 1; i >= 0; i--) { const p = V.parts[i]; p.life -= dt; if (p.life <= 0) { V.parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (!p.text) p.vy += 90 * dt; } };
    V.drawParts = () => { for (const p of V.parts) { if (p.text) { ctx.font = '8px ui-monospace,monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#10182c'; ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1); ctx.fillStyle = p.col; ctx.fillText(p.text, Math.round(p.x), Math.round(p.y)); } else { ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.sz, p.sz); } } };

    // aim an actor's gun at a point: faces it, tilts the 9-piece rig through its aim bands
    V.aim = (a, tx, ty, k) => {
      const sx = a.x - 4 * a.facing, sy = a.y - 24, dx = tx - sx;
      if (Math.abs(dx) > 2) a.facing = dx >= 0 ? 1 : -1;
      const want = clamp(Math.atan2(-(ty - sy), Math.max(1, Math.abs(tx - (a.x - 4 * a.facing)))) / DEG, -90, 90);
      a.aimDeg += (want - a.aimDeg) * (k || .3);
    };
    V.fireBullet = (a, spdMul) => {
      const cfg = SR.ROSTER[a.id], m = SR.getMuzzle(a, V.time);
      a.recoil = cfg.recoil * .9; SR.sfx.shoot(a.id);
      return { x: m.x, y: m.y, vx: m.vx * cfg.spd * (spdMul || 1), vy: m.vy * cfg.spd * (spdMul || 1), col: cfg.color, core: cfg.core, dmg: cfg.dmg, life: 1.2, id: a.id };
    };
    V.drawBullet = b => { const ctx_ = ctx; ctx_.fillStyle = b.col; ctx_.fillRect(Math.round(b.x) - 2, Math.round(b.y) - 1, 4, 3); ctx_.fillStyle = b.core; ctx_.fillRect(Math.round(b.x) - 1, Math.round(b.y), 2, 1); };

    V.start = (update, render) => {
      let last = 0, acc = 0;
      V.update = update; V.render = render;
      function frame(ts) {
        const dt0 = Math.min(.1, (ts - last) / 1000 || .016); last = ts; acc += dt0;
        while (acc >= 1 / 60) { acc -= 1 / 60; const dt = 1 / 60 * V.timeScale; V.time += dt; if (bt > 0) { bt -= dt; if (bt <= 0) document.getElementById('banner').classList.remove('show'); } if (!V.overlayOn || V.runUnderOverlay) update(dt); }
        ctx.save(); const sh = V.shake > 0 ? 1 : 0; if (sh) ctx.translate(Math.round((Math.random() - .5) * V.shake), Math.round((Math.random() - .5) * V.shake)); V.shake = Math.max(0, V.shake - .6);
        render(ctx); ctx.restore();
        sctx.drawImage(vc, 0, 0, stage.width, stage.height); requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    };
    V.ready = SR.loadSprites();
    return V;
  }
  window.Viral = { init, mulberry, dailySeed, clamp };
})();
