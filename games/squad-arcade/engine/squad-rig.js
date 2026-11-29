// Shared 10-fighter 9-piece procedural animation + IK + Verlet + 16-bit SFX engine
// Used across all 7 games in Squad Arcade (Neon + Sonnet combined roster).
(function () {
  'use strict';

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const DEG2RAD = Math.PI / 180;
  const LDX = (len, deg) => Math.cos(deg * DEG2RAD) * len;
  const LDY = (len, deg) => -Math.sin(deg * DEG2RAD) * len;

  function wave(from, to, dur, phase, tSec) {
    const half = (to - from) * 0.5;
    return from + half + Math.sin(((tSec + dur * phase) / dur) * Math.PI * 2) * half;
  }

  function solveTwoBoneIK(hx, hy, fx, fy, l1, l2, bendDir) {
    let dx = fx - hx, dy = fy - hy;
    let dist = Math.hypot(dx, dy);
    const maxReach = l1 + l2 - 0.15;
    const minReach = Math.abs(l1 - l2) + 0.15;
    if (dist > maxReach) { dx = (dx / dist) * maxReach; dy = (dy / dist) * maxReach; dist = maxReach; }
    else if (dist < minReach) dist = minReach;
    const baseAngle = Math.atan2(dy, dx);
    const cosA = clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1);
    const kneeAngle = baseAngle - bendDir * Math.acos(cosA);
    return {
      kx: hx + Math.cos(kneeAngle) * l1,
      ky: hy + Math.sin(kneeAngle) * l1,
      fx: hx + dx, fy: hy + dy,
    };
  }

  const ROSTER = {
    ranger: {
      id: 'ranger', name: 'RANGER', short: 'RNG', color: '#5ce0f6', core: '#ffffff',
      trait: 'RAIL BOLT', cd: 0.24, recoil: 4.4, dmg: 2, spd: 270, cost: 25,
      tailAnchor: 'head', tailStyle: 'ponytail', tailW: [2.1, 3.2, 3.6, 3.1, 2.2, 1.0],
      legs: { back: '#252630', front: '#353845', hi: '#4e5668', boot: '#232230', toe: '#58c4be' },
      freq: 520,
    },
    capy: {
      id: 'capy', name: 'CAPY-BLAST', short: 'CPY', color: '#ffcc44', core: '#fff8d6',
      trait: 'RAPID MG', cd: 0.11, recoil: 3.0, dmg: 1, spd: 250, cost: 30,
      tailAnchor: 'head', tailStyle: 'bandana', tailW: [1.4, 1.7, 1.6, 1.3, 1.0, 0.5],
      legs: { back: '#6e4529', front: '#9c663d', hi: '#c98b58', boot: '#2b221c', toe: '#d99a36' },
      freq: 310,
    },
    paws: {
      id: 'paws', name: 'MECHA-PAWS', short: 'PWS', color: '#ff9428', core: '#fff2cc',
      trait: 'GATLING', cd: 0.09, recoil: 2.6, dmg: 1, spd: 260, cost: 40,
      tailAnchor: 'back', tailStyle: 'cable', tailW: [1.2, 1.3, 1.3, 1.2, 1.2, 1.5],
      legs: { back: '#383d4a', front: '#5a6375', hi: '#94a4b8', boot: '#2b2f3a', toe: '#fa8a20' },
      freq: 380,
    },
    chonk: {
      id: 'chonk', name: 'CHONK-1', short: 'CHK', color: '#48f078', core: '#ffe28a',
      trait: 'ROCKET RPG', cd: 0.42, recoil: 6.2, dmg: 4, spd: 185, cost: 50,
      tailAnchor: 'hip', tailStyle: 'raccoon', tailW: [2.2, 3.0, 3.2, 2.8, 2.1, 1.1],
      legs: { back: '#3a3d47', front: '#5c606e', hi: '#989ea8', boot: '#1e1f28', toe: '#40f67e' },
      freq: 180,
    },
    bones: {
      id: 'bones', name: 'CYBER-OSTEON', short: 'BNS', color: '#5ce0f6', core: '#ff8ce0',
      trait: 'CYAN PLASMA', cd: 0.22, recoil: 4.0, dmg: 2.5, spd: 285, cost: 45,
      tailAnchor: 'head', tailStyle: 'neon', tailW: [1.6, 2.1, 2.1, 1.7, 1.2, 0.5],
      legs: { back: '#8a92a4', front: '#dce2ec', hi: '#ffffff', boot: '#221c2e', toe: '#f844b2' },
      freq: 660,
    },
    roo: {
      id: 'roo', name: 'PUNK-ROO', short: 'ROO', color: '#f844b2', core: '#ffe6f8',
      trait: 'PINK BLASTER', cd: 0.14, recoil: 3.4, dmg: 1.3, spd: 255, cost: 35,
      tailAnchor: 'hip', tailStyle: 'roo', tailW: [2.3, 2.7, 2.4, 1.9, 1.3, 0.6],
      legs: { back: '#7a4c2a', front: '#ae7242', hi: '#d69c66', boot: '#1e1c24', toe: '#f844b2' },
      freq: 460,
    },
    glitch: {
      id: 'glitch', name: 'GLITCH-BOT', short: 'GLT', color: '#44f2ff', core: '#ffffff',
      trait: 'PIERCE BEAM', cd: 0.34, recoil: 4.8, dmg: 2.5, spd: 340, cost: 45,
      tailAnchor: 'hip', tailStyle: 'cable', tailW: [1.1, 1.2, 1.2, 1.1, 1.0, 1.3],
      legs: { back: '#3a4452', front: '#627084', hi: '#9eb0c4', boot: '#1e242e', toe: '#44f2ff' },
      freq: 760,
    },
    zero: {
      id: 'zero', name: 'PATIENT-ZERO', short: 'ZRO', color: '#88ff32', core: '#e6ffb8',
      trait: 'ACID PUDDLE', cd: 0.28, recoil: 3.6, dmg: 1.8, spd: 205, cost: 40,
      tailAnchor: 'hip', tailStyle: 'acid', tailW: [2.0, 2.4, 2.1, 1.6, 1.1, 0.6],
      legs: { back: '#3e6e22', front: '#64b82e', hi: '#9ef24c', boot: '#242230', toe: '#88ff32' },
      freq: 250,
    },
    fox: {
      id: 'fox', name: 'RONIN-FOX', short: 'FOX', color: '#ff6633', core: '#b8ffff',
      trait: 'PRECISION', cd: 0.18, recoil: 3.8, dmg: 2.2, spd: 310, cost: 35,
      tailAnchor: 'hip', tailStyle: 'fox', tailW: [2.3, 3.2, 3.4, 2.9, 2.0, 0.9],
      legs: { back: '#8a3a1a', front: '#d86624', hi: '#ff9644', boot: '#221e28', toe: '#ff6633' },
      freq: 580,
    },
    shark: {
      id: 'shark', name: 'SHARK-JAW', short: 'SHK', color: '#ff3b48', core: '#ffd480',
      trait: 'HEAVY FLAK', cd: 0.32, recoil: 5.4, dmg: 1.5, spd: 225, cost: 55,
      tailAnchor: 'hip', tailStyle: 'shark', tailW: [2.1, 2.6, 2.3, 1.8, 1.3, 0.7],
      legs: { back: '#384654', front: '#5a6f82', hi: '#8aa4ba', boot: '#1a1d24', toe: '#ff3b48' },
      freq: 210,
    },
  };

  const ROSTER_IDS = Object.keys(ROSTER);
  const spritesByFighter = {};
  let ready = false;
  let loadPromise = null;

  function loadSprites() {
    if (loadPromise) return loadPromise;
    const allData = window.SQUAD_SPRITES_DATA || {};
    const ps = [];
    for (const fid of Object.keys(allData)) {
      spritesByFighter[fid] = {};
      for (const [key, uri] of Object.entries(allData[fid])) {
        ps.push(new Promise((res) => {
          const img = new Image();
          img.onload = () => { spritesByFighter[fid][key] = img; res(); };
          img.onerror = () => res();
          img.src = uri;
        }));
      }
    }
    loadPromise = Promise.all(ps).then(() => { ready = true; return true; });
    return loadPromise;
  }

  // Additive (Viral pack): register a runtime fighter built from other fighters' sprite URIs + a roster config (used by Frankenfighter mashups)
  function registerFighter(id, uriMap, cfg) {
    if (spritesByFighter[id]) return Promise.resolve(true);
    spritesByFighter[id] = {}; ROSTER[id] = Object.assign({}, cfg, { id: id });
    return Promise.all(Object.entries(uriMap).map(([key, uri]) => new Promise((res) => {
      const img = new Image(); img.onload = () => { spritesByFighter[id][key] = img; res(); }; img.onerror = () => res(); img.src = uri;
    }))).then(() => true);
  }

  function createActor(fighterId, x, y) {
    const cfg = ROSTER[fighterId] || ROSTER.ranger;
    const hair = [];
    for (let i = 0; i < 6; i++) hair.push({ x: x - 6 - i * 2, y: y - 24, ox: x - 6 - i * 2, oy: y - 24 });
    return {
      id: cfg.id,
      x, y, vx: 0, vy: 0, facing: 1,
      onGround: true,
      aimDeg: 0,
      recoil: 0,
      fireCd: 0,
      landSquash: 0,
      pelvisBob: 0,
      activeStepLeg: -1,
      blinkTimer: 1.5 + Math.random() * 2.5,
      blinking: false,
      flash: 0,
      hp: 5, maxHp: 5,
      alive: true,
      feet: [
        { x: x - 5.2, y, sx: x - 5.2, sy: y, tx: x - 5.2, ty: y, t: 1, stepping: false, homeOff: -5.2 },
        { x: x + 5.2, y, sx: x + 5.2, sy: y, tx: x + 5.2, ty: y, t: 1, stepping: false, homeOff: 5.2 },
      ],
      hair,
    };
  }

  function getTailAnchor(a, time) {
    const cfg = ROSTER[a.id] || ROSTER.ranger;
    const yl = a.y - Math.floor(a.landSquash) + 1 + Math.round(a.pelvisBob);
    if (cfg.tailAnchor === 'hip') return { x: a.x - 4.5 * a.facing, y: yl - 12 };
    if (cfg.tailAnchor === 'back') return { x: a.x - 9.5 * a.facing, y: yl - 21 };
    const bw = Math.round(wave(-1, 0, 4, 0.92, time));
    const yOff = a.aimDeg > 0 ? a.aimDeg / 37 : a.aimDeg / 137;
    const xx = a.aimDeg > 0 ? a.aimDeg / 10 : a.aimDeg / 50;
    return { x: Math.round(a.x - 1 * a.facing - xx * a.facing) - 6 * a.facing, y: Math.round(yl - 25 + yOff + bw) - 7 };
  }

  function stepActor(a, dt, groundY, time) {
    a.recoil = Math.max(0, a.recoil - dt * 26);
    a.fireCd = Math.max(0, a.fireCd - dt);
    a.landSquash = lerp(a.landSquash, 0, Math.min(1, dt * 16));
    a.flash = Math.max(0, a.flash - dt);

    a.blinkTimer -= dt;
    if (a.blinkTimer <= 0) {
      a.blinking = !a.blinking;
      a.blinkTimer = a.blinking ? 0.1 : (2.4 + Math.random() * 2.4);
    }

    // Procedural stepping IK legs
    const speed = Math.abs(a.vx);
    const moving = speed > 6;
    if (!a.onGround) {
      const tuck = clamp(a.vy * 0.04, -4, 3);
      a.feet[0].x = lerp(a.feet[0].x, a.x - a.facing * 4.5, Math.min(1, dt * 16));
      a.feet[0].y = lerp(a.feet[0].y, a.y - 3 + tuck, Math.min(1, dt * 16));
      a.feet[1].x = lerp(a.feet[1].x, a.x + a.facing * 4.5, Math.min(1, dt * 16));
      a.feet[1].y = lerp(a.feet[1].y, a.y - 5 + tuck * 0.7, Math.min(1, dt * 16));
      a.feet[0].stepping = false; a.feet[1].stepping = false;
      a.activeStepLeg = -1;
      a.pelvisBob = lerp(a.pelvisBob, -1, Math.min(1, dt * 10));
    } else {
      const lead = clamp(a.vx * 0.14, -10.5, 10.5);
      const strideThresh = moving ? 6.0 : 3.2;
      const stepDur = moving ? 0.14 : 0.13;
      const stepArc = moving ? 5.8 : 2.2;
      const gy = groundY !== undefined ? groundY : a.y;

      for (let i = 0; i < 2; i++) {
        const f = a.feet[i];
        const homeX = a.x + f.homeOff * a.facing;
        const desiredX = moving ? a.x + lead + (i === 0 ? -2.2 : 2.2) * a.facing : homeX;
        if (f.stepping) {
          f.t += dt / stepDur;
          if (f.t >= 1) { f.t = 1; f.x = f.tx; f.y = gy; f.stepping = false; a.activeStepLeg = -1; }
          else {
            f.tx = lerp(f.tx, desiredX, Math.min(1, dt * 12));
            const ease = f.t * f.t * (3 - 2 * f.t);
            f.x = lerp(f.sx, f.tx, ease);
            f.y = gy - Math.sin(f.t * Math.PI) * stepArc;
          }
        } else {
          f.y = gy;
          if (Math.abs(f.x - a.x) > 18) f.x = homeX;
        }
      }
      if (a.activeStepLeg === -1) {
        let bestIdx = -1, bestErr = strideThresh;
        for (let i = 0; i < 2; i++) {
          const err = Math.abs(a.feet[i].x - (a.x + a.feet[i].homeOff * a.facing));
          if (err > bestErr) { bestErr = err; bestIdx = i; }
        }
        if (bestIdx !== -1) {
          const f = a.feet[bestIdx];
          f.stepping = true; f.t = 0; f.sx = f.x; f.sy = f.y;
          f.tx = a.x + lead + (moving ? (bestIdx === 0 ? -1.8 : 1.8) : f.homeOff) * a.facing;
          f.ty = gy; a.activeStepLeg = bestIdx;
        }
      }
      if (a.activeStepLeg !== -1) {
        a.pelvisBob = lerp(a.pelvisBob, -Math.sin(a.feet[a.activeStepLeg].t * Math.PI) * (moving ? 1.9 : 0.6), Math.min(1, dt * 22));
      } else {
        a.pelvisBob = lerp(a.pelvisBob, 0, Math.min(1, dt * 16));
      }
    }

    // Verlet tail / ponytail
    const anc = getTailAnchor(a, time);
    const pts = a.hair;
    pts[0].x = anc.x; pts[0].y = anc.y; pts[0].ox = anc.x; pts[0].oy = anc.y;
    const segLen = 2.1;
    for (let i = 1; i < pts.length; i++) {
      const n = pts[i];
      const vx = (n.x - n.ox) * 0.82, vy = (n.y - n.oy) * 0.82;
      n.ox = n.x; n.oy = n.y;
      const rx = anc.x - a.facing * i * 2.0;
      const ry = anc.y - Math.sin((i / 5) * Math.PI) * 1.4 + i * 0.45;
      n.x += vx + (rx - n.x) * 0.24 - a.vx * dt * 0.08;
      n.y += vy + (ry - n.y) * 0.24 + 40 * dt * dt;
    }
    for (let iter = 0; iter < 3; iter++) {
      pts[0].x = anc.x; pts[0].y = anc.y;
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i - 1], c = pts[i];
        const dx = c.x - p.x, dy = c.y - p.y;
        const d = Math.hypot(dx, dy) || 0.001;
        const diff = (d - segLen) / d;
        c.x -= dx * diff; c.y -= dy * diff;
      }
    }
  }

  function drawPixelSeg(ctx, x0, y0, x1, y1, thickness, col) {
    x0 = Math.round(x0); y0 = Math.round(y0);
    x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    ctx.fillStyle = col;
    const r = Math.floor(thickness / 2);
    while (true) {
      ctx.fillRect(x0 - r, y0 - r, thickness, thickness);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  function drawTailFast(ctx, a, cfg) {
    const pts = a.hair;
    const ws = cfg.tailW;
    // Fast smooth 2-pass tapered silhouette (outline pass then fill pass — 60fps for 10+ actors!)
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i], p1 = pts[i + 1];
        const w = Math.max(1, Math.round((ws[i] + ws[i + 1]) * 0.5));
        const thick = pass === 0 ? w + 2 : w;
        let col = '#120e16';
        if (pass === 1) {
          const u = i / (pts.length - 1);
          if (cfg.tailStyle === 'ponytail') col = i < 2 ? '#5c2420' : '#421a1a';
          else if (cfg.tailStyle === 'bandana') col = '#ec3038';
          else if (cfg.tailStyle === 'cable') col = u > 0.72 ? '#fa8a20' : '#5a6375';
          else if (cfg.tailStyle === 'raccoon') col = i % 2 === 1 ? '#262834' : '#9ca2ae';
          else if (cfg.tailStyle === 'neon') col = i < 2 ? '#5ce0f6' : '#f844b2';
          else if (cfg.tailStyle === 'roo') col = '#ae7242';
          else if (cfg.tailStyle === 'acid') col = '#7ef23c';
          else if (cfg.tailStyle === 'fox') col = u > 0.65 ? '#f4f0e8' : '#e06824';
          else if (cfg.tailStyle === 'shark') col = '#5c7288';
        }
        drawPixelSeg(ctx, p0.x, p0.y, p1.x, p1.y, thick, col);
      }
    }
  }

  function drawPart(ctx, fSprites, pivots, name, dx, dy, facing, angleDeg) {
    const img = fSprites && fSprites[name];
    if (!img) return;
    const piv = pivots[name] || [0, 0];
    ctx.save();
    ctx.translate(Math.round(dx), Math.round(dy));
    if (facing < 0) ctx.scale(-1, 1);
    if (angleDeg !== 0) ctx.rotate(-angleDeg * DEG2RAD);
    ctx.drawImage(img, -piv[0], -piv[1]);
    ctx.restore();
  }

  function drawActor(ctx, a, time, opts) {
    if (!ready) return;
    const cfg = ROSTER[a.id] || ROSTER.ranger;
    const fSprites = spritesByFighter[a.id];
    const pivots = window.SQUAD_PIVOTS || {};
    if (!fSprites) return;

    const scale = (opts && opts.scale) || 1;
    ctx.save();
    if (opts && opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
    if (scale !== 1) {
      ctx.translate(Math.round(a.x), Math.round(a.y));
      ctx.scale(scale, scale);
      ctx.translate(-Math.round(a.x), -Math.round(a.y));
    }

    const f = a.facing;
    const aim = a.aimDeg;
    const aidir = Math.trunc(aim / 2) * 2;
    const yl = Math.round(a.y - Math.floor(a.landSquash) + 1 + a.pelvisBob);
    const yOff = aim > 0 ? aim / 37 : aim / 137;
    const rxFull = LDX(a.recoil, aim) * f;
    const ryFull = LDY(a.recoil, aim);

    if (a.onGround && !(opts && opts.noShadow)) {
      ctx.fillStyle = 'rgba(8, 10, 18, 0.36)';
      ctx.fillRect(Math.round(a.x - 8), Math.round(a.y), 16, 2);
    }

    if (cfg.tailAnchor === 'hip' || cfg.tailAnchor === 'back') drawTailFast(ctx, a, cfg);

    // 1. Far arm
    const bwFar = Math.round(wave(-1, 0, 4, 0.89, time));
    drawPart(ctx, fSprites, pivots, aim > 20 ? 'far_arm_1' : 'far_arm_0', a.x - 4 * f - rxFull * 0.6, yl - 24 + bwFar + yOff - ryFull * 0.6, f, aim);

    // 2. Coat back
    const bwBack = Math.round(wave(-1, 0, 4, 0.87, time));
    const xxBack = aim > 0 ? aim / 25 : -aim / 80;
    drawPart(ctx, fSprites, pivots, 'coat_back', a.x + 1 * f - xxBack * f, yl - 8 + yOff * 0.4 + bwBack, f, 0);

    // 3. Procedural 2-bone IK legs
    const hipY = a.y - 12 + Math.round(a.pelvisBob);
    for (const idx of [0, 1]) {
      const ft = a.feet[idx];
      const hx = a.x + (idx === 0 ? -1.8 : 1.8) * f;
      const ik = solveTwoBoneIK(hx, hipY, ft.x, ft.y - 1, 6.8, 6.8, f);
      const isBack = idx === 0;
      drawPixelSeg(ctx, hx, hipY, ik.kx, ik.ky, 5, '#120e16');
      drawPixelSeg(ctx, ik.kx, ik.ky, ik.fx, ik.fy, 4, '#120e16');
      drawPixelSeg(ctx, hx, hipY, ik.kx, ik.ky, 3, isBack ? cfg.legs.back : cfg.legs.front);
      drawPixelSeg(ctx, ik.kx, ik.ky, ik.fx, ik.fy, 2, isBack ? cfg.legs.back : cfg.legs.front);
      const bx = Math.round(ik.fx), by = Math.round(ik.fy);
      ctx.fillStyle = '#120e16'; ctx.fillRect(bx - (f > 0 ? 2 : 4), by - 2, 7, 4);
      ctx.fillStyle = isBack ? '#1a1924' : cfg.legs.boot; ctx.fillRect(bx - (f > 0 ? 1 : 3), by - 1, 5, 2);
      ctx.fillStyle = cfg.legs.toe; ctx.fillRect(bx + (f > 0 ? 2 : -3), by, 2, 1);
    }

    // 4. Torso (14 aim-indexed frames)
    const bwBody = Math.round(wave(-1, 0, 4, 0.88, time));
    const bodyIdx = aim >= 0 ? clamp(Math.floor((aim / 90) * 13.9), 0, 13) : 0;
    const exBody = aim < -30 ? (-aim / 80) * f : 0;
    drawPart(ctx, fSprites, pivots, `body_${String(bodyIdx).padStart(2, '0')}`, a.x + exBody, yl - 10 + yOff * 0.5 + bwBody, f, 0);

    // 5. Hood
    const xxHood = aim > 0 ? aim / 40 : aim / 80;
    drawPart(ctx, fSprites, pivots, 'hood', a.x - 8 * f - xxHood * 1.5 * f, yl - 22 + yOff * 1.4 + bwBody, f, 0);

    // 6. Coat front
    drawPart(ctx, fSprites, pivots, 'coat_front', a.x + 1 * f - xxHood * f, yl - 8 + yOff + bwBody, f, 0);

    // 7. Head-anchored tail
    if (cfg.tailAnchor === 'head') drawTailFast(ctx, a, cfg);

    // 8. Head + Eyes
    const bwHead = Math.round(wave(-1, 0, 4, 0.92, time));
    const xxHead = aim > 0 ? aim / 10 : aim / 50;
    const headX = Math.round(a.x - 1 * f - xxHead * f);
    const headY = Math.round(yl - 25 + yOff + bwHead);
    const band = aim > -40 ? (aim < 25 ? 1 : (aim < 55 ? 2 : 3)) : 0;
    drawPart(ctx, fSprites, pivots, `head_${band}`, headX, headY, f, 0);
    drawPart(ctx, fSprites, pivots, a.blinking ? `eyes_${band}_blink` : `eyes_${band}`, headX, headY, f, 0);

    // 9. Weapon
    drawPart(ctx, fSprites, pivots, 'gun', a.x - 4 * f - rxFull, yl - 24 + bwBody + yOff - ryFull, f, aim);

    // 10. Near arm (3 staggered copies)
    const bwNear = Math.round(wave(-1, 0, 4, 0.90, time));
    const rxN = rxFull * 0.9, ryN = ryFull * 0.9;
    drawPart(ctx, fSprites, pivots, 'near_arm_2', a.x - 5 * f - rxN * 0.8, yl - 24 + bwNear + yOff - ryN * 0.8, f, aidir);
    drawPart(ctx, fSprites, pivots, 'near_arm_1', a.x - 5 * f - (aim / 40) * f - rxN * 0.6, yl - 24 + bwNear + yOff - ryN * 0.6, f, aidir);
    drawPart(ctx, fSprites, pivots, 'near_arm_0', a.x - 5 * f - (aim / 30) * f - rxN * 0.25, yl - 23 + bwNear + yOff - ryN * 0.25, f, aidir * 1.2);

    // Hit flash tint
    if (a.flash > 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fillRect(Math.round(a.x - 10), Math.round(a.y - 34), 20, 34);
    }

    // Optional active highlight ring / label
    if (opts && opts.active) {
      ctx.fillStyle = cfg.color;
      ctx.fillRect(Math.round(a.x - 3), Math.round(a.y - 40), 6, 2);
      ctx.fillRect(Math.round(a.x - 1), Math.round(a.y - 38), 2, 2);
    }
    ctx.restore();
  }

  function getMuzzle(a, time) {
    const bw = Math.round(wave(-1, 0, 4, 0.88, time));
    const yOff = a.aimDeg > 0 ? a.aimDeg / 37 : a.aimDeg / 137;
    const gx = a.x - 4 * a.facing;
    const gy = a.y - 24 + bw + yOff;
    return {
      x: gx + LDX(32, a.aimDeg) * a.facing,
      y: gy + LDY(32, a.aimDeg),
      vx: LDX(1, a.aimDeg) * a.facing,
      vy: LDY(1, a.aimDeg),
    };
  }

  function drawPalm(ctx, bx, by, h, flip) {
    // Detailed 3-tone 16-bit tropical palm frond cluster framing foreground
    const f = flip ? -1 : 1;
    // Trunk
    for (let i = 0; i < h; i++) {
      const tx = bx + Math.round(Math.sin(i * 0.08) * 3 * f);
      ctx.fillStyle = '#121814'; ctx.fillRect(tx - 2, by - i, 5, 1);
      ctx.fillStyle = i % 3 === 0 ? '#4e3b2a' : '#36281c'; ctx.fillRect(tx - 1, by - i, 3, 1);
    }
    const cx = bx + Math.round(Math.sin(h * 0.08) * 3 * f);
    const cy = by - h;
    // 5 lush arching palm fronds
    const fronds = [
      [-18, -6, -24, 4], [-12, -14, -18, -6], [0, -16, 4, -10],
      [14, -12, 22, -2], [18, -4, 24, 8],
    ];
    for (const [dx1, dy1, dx2, dy2] of fronds) {
      for (let s = 0; s <= 10; s++) {
        const t = s / 10;
        const x = Math.round(cx + (dx1 * (1 - t) + dx2 * t) * t * f);
        const y = Math.round(cy + dy1 * t + (dy2 - dy1) * t * t);
        const w = s < 8 ? 3 : 2;
        ctx.fillStyle = '#0e1a14'; ctx.fillRect(x - 1, y - 1, w + 2, 4);
        ctx.fillStyle = s < 5 ? '#3e783c' : '#28522c'; ctx.fillRect(x, y, w, 2);
        if (s < 6) { ctx.fillStyle = '#68a64c'; ctx.fillRect(x, y, w, 1); }
      }
    }
  }

  function drawBackdrop(ctx, vw, vh, groundY, theme, scrollX, time) {
    scrollX = scrollX || 0;
    const isJungle = theme === 'jungle';
    const isBoss = theme === 'boss';
    const bands = isJungle
      ? ['#0d1c22', '#142a2e', '#1d3c3a', '#2b5244', '#4b6c4c', '#7c8a56']
      : isBoss
      ? ['#0d0e20', '#161730', '#221f3f', '#35264c', '#563154', '#864252', '#bd6450']
      : ['#0c1124', '#131b36', '#1c284d', '#293963', '#444b72', '#785a72', '#b87662'];

    const bh = Math.ceil(groundY / bands.length);
    for (let i = 0; i < bands.length; i++) {
      ctx.fillStyle = bands[i];
      ctx.fillRect(0, i * bh, vw, bh + 1);
    }

    // Crisp twinkling night stars in upper sky
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 67 + 19) % vw);
      const sy = ((i * 29 + 7) % Math.max(24, Math.floor(groundY * 0.44)));
      const tw = Math.sin((time || 0) * 3 + i * 1.7) > 0.35;
      ctx.fillStyle = tw ? '#fff4d4' : '#7a8eb8';
      ctx.fillRect(sx, sy, 1, 1);
    }

    // Sunset / Moon disc with scanline cloud cuts
    const sx = Math.round(vw * 0.72), sy = Math.round(groundY * 0.30);
    ctx.fillStyle = isBoss ? '#ff6848' : '#f8a846';
    ctx.fillRect(sx - 10, sy - 12, 20, 24);
    ctx.fillRect(sx - 12, sy - 10, 24, 20);
    ctx.fillStyle = isBoss ? '#ffd27a' : '#ffe694';
    ctx.fillRect(sx - 7, sy - 9, 14, 18);
    ctx.fillRect(sx - 9, sy - 7, 18, 14);
    ctx.fillStyle = bands[2];
    ctx.fillRect(sx - 13, sy + 3, 26, 2);
    ctx.fillRect(sx - 11, sy + 7, 22, 1);

    // Far hazy mountain / megastructure silhouette layer
    const farOff = ((scrollX * 0.12) % 280 + 280) % 280;
    for (let rep = -1; rep <= Math.ceil(vw / 280) + 1; rep++) {
      const base = rep * 280 - farOff;
      for (let i = 0; i < 10; i++) {
        const tx = Math.round(base + i * 28);
        const th = 52 + ((i * 23 + 11) % 56);
        const tw = 24;
        if (tx + tw < 0 || tx > vw) continue;
        ctx.fillStyle = isBoss ? '#221a34' : '#1b223d';
        ctx.fillRect(tx, groundY - th, tw, th);
        // Rooftop spire / antenna
        if (i % 2 === 0) {
          ctx.fillRect(tx + 10, groundY - th - 12, 2, 12);
          ctx.fillStyle = '#ff4252';
          ctx.fillRect(tx + 10, groundY - th - 13, 2, 2);
        }
      }
    }

    // Mid-ground detailed cyberpunk/ruin city skyline with lit window grids
    const parallax = ((scrollX * 0.25) % 260 + 260) % 260;
    for (let rep = -1; rep <= Math.ceil(vw / 260) + 1; rep++) {
      const base = rep * 260 - parallax;
      for (let i = 0; i < 9; i++) {
        const tx = Math.round(base + i * 29);
        const th = 32 + ((i * 19 + 7) % 54);
        const tw = 22 + (i % 3) * 4;
        if (tx + tw < 0 || tx > vw) continue;
        ctx.fillStyle = isJungle ? '#14241e' : (isBoss ? '#161124' : '#12182b');
        ctx.fillRect(tx, groundY - th, tw, th);
        ctx.fillStyle = isJungle ? '#1f362a' : (isBoss ? '#261c3a' : '#1e2844');
        ctx.fillRect(tx, groundY - th, 2, th);
        ctx.fillRect(tx, groundY - th, tw, 2);
        if (!isJungle) {
          for (let wy = groundY - th + 6; wy < groundY - 10; wy += 5) {
            for (let wx = tx + 4; wx < tx + tw - 4; wx += 4) {
              if (((wx * 7 + wy * 3 + i) % 5) < 2) {
                ctx.fillStyle = ((wx + wy) % 7 === 0) ? '#54c8d8' : '#e6a84c';
                ctx.fillRect(wx, wy, 2, 2);
              }
            }
          }
        }
      }
    }

    // Lush foreground jungle palm fronds framing lower edges (like the concept shot!)
    if (vw >= 220) {
      drawPalm(ctx, 10, groundY + 4, 34, false);
      drawPalm(ctx, vw - 12, groundY + 4, 30, true);
      // Low tropical fern bushes along horizon
      for (let fx = 6; fx < vw; fx += 34) {
        const fy = groundY - 2;
        ctx.fillStyle = '#0e1a14'; ctx.fillRect(fx - 1, fy - 7, 16, 8);
        ctx.fillStyle = '#244a2a'; ctx.fillRect(fx, fy - 6, 14, 6);
        ctx.fillStyle = '#48823c'; ctx.fillRect(fx + 2, fy - 6, 10, 2);
      }
    }

    // Ground catwalk / jungle floor
    if (groundY < vh) {
      ctx.fillStyle = isJungle ? '#14201a' : '#0c101c';
      ctx.fillRect(0, groundY, vw, vh - groundY);
      ctx.fillStyle = isJungle ? '#3a5232' : '#243044';
      ctx.fillRect(0, groundY, vw, 8);
      ctx.fillStyle = isJungle ? '#6c8c42' : '#587296';
      ctx.fillRect(0, groundY, vw, 2);
      const tileOff = ((scrollX) % 12 + 12) % 12;
      for (let x = -tileOff; x < vw + 12; x += 12) {
        ctx.fillStyle = isJungle ? '#263824' : '#161e2e';
        ctx.fillRect(Math.round(x), groundY + 3, 6, 3);
        ctx.fillStyle = isBoss ? '#ff5848' : (isJungle ? '#88b04b' : '#5ce0f6');
        ctx.fillRect(Math.round(x + 2), groundY + 7, 2, 1);
      }
    }
  }

  // Retro WebAudio synth SFX (zero external files)
  let actx = null;
  function getAudio() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) actx = new AC();
    }
    if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
    return actx;
  }

  function tone(freq, endFreq, dur, type, vol) {
    const c = getAudio();
    if (!c) return;
    try {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freq, c.currentTime);
      o.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), c.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.06, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.connect(g); g.connect(c.destination);
      o.start(); o.stop(c.currentTime + dur);
    } catch {}
  }

  const sfx = {
    shoot(fid) {
      const cfg = ROSTER[fid] || ROSTER.ranger;
      tone(cfg.freq, cfg.freq * 0.35, 0.075, fid === 'chonk' || fid === 'shark' ? 'sawtooth' : 'square', 0.045);
    },
    explode(big) { tone(big ? 140 : 220, 38, big ? 0.24 : 0.11, 'sawtooth', big ? 0.08 : 0.045); },
    jump() { tone(240, 540, 0.09, 'square', 0.04); },
    hit() { tone(180, 90, 0.08, 'triangle', 0.06); },
    rescue() { tone(440, 880, 0.16, 'square', 0.055); },
    beat(lane) {
      const notes = [196, 246.9, 293.7, 349.2, 440, 523.3];
      const f = notes[lane % notes.length];
      tone(f, f * 0.6, 0.09, 'square', 0.055);
    },
  };

  window.SquadRig = {
    ROSTER, ROSTER_IDS, loadSprites, registerFighter, createActor, stepActor, drawActor,
    getMuzzle, drawBackdrop, sfx, clamp, lerp, LDX, LDY,
    isReady: () => ready,
  };
})();
