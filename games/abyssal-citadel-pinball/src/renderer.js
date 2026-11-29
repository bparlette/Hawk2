// 2.5D Dynamic-Lit Canvas Renderer for Abyssal Citadel
// Renders continuous 10-tier abyssal-to-sunlit playfield, classic castle fresco inlays,
// animated water caustics & sunbeams, cast drop shadows, glowing translucent glass tubes,
// jellyfish pop bumpers, clockwork gears, chrome balls with real-time light halos, and particles.

import { WORLD_W, TIER_H, TOTAL_H, TIER_THEMES, tierTopY, yToTier } from './levels.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export class Renderer {
  constructor(canvas, machine, physics) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.m = machine;
    this.phys = physics;

    this.camY = TOTAL_H - 920;
    this.shake = 0;
    this.viewWorldH = 920;
    this.scale = 1;
    this.cssW = 600;
    this.cssH = 920;

    this.particles = [];
    this.rings = [];
    this.popups = [];
    this.ambientBubbles = [];
    for (let i = 0; i < 95; i++) {
      this.ambientBubbles.push({
        x: 42 + Math.random() * 516,
        y: Math.random() * TOTAL_H,
        r: 1 + Math.random() * 2.6,
        vy: -(12 + Math.random() * 22),
        wobble: Math.random() * Math.PI * 2,
        alpha: 0.14 + Math.random() * 0.34,
      });
    }

    this.resize();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(400, Math.round(rect.height));
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
    this.cssW = w;
    this.cssH = h;
    this.dpr = dpr;
    this.scale = w / WORLD_W;
    this.viewWorldH = h / this.scale;
  }

  addShake(amount) {
    this.shake = Math.min(18, Math.max(this.shake, amount));
  }

  spawnRing(x, y, maxR, color, lineW = 3) {
    this.rings.push({ x, y, r: 8, maxR, color, lineW, life: 1.0 });
  }

  spawnSparks(x, y, color, count = 14, speed = 260) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.35 + Math.random() * 0.85) * speed;
      this.particles.push({
        kind: 'spark',
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 1.8 + Math.random() * 2.4,
        color,
        life: 1.0,
        decay: 1.6 + Math.random() * 1.4,
      });
    }
  }

  spawnShards(x, y, color, count = 24) {
    for (let i = 0; i < count; i++) {
      const a = (Math.random() - 0.5) * Math.PI * 1.8 - Math.PI * 0.5;
      const sp = 140 + Math.random() * 340;
      this.particles.push({
        kind: 'shard',
        x: x + (Math.random() - 0.5) * 80,
        y: y + (Math.random() - 0.5) * 14,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        size: 5 + Math.random() * 7,
        color,
        life: 1.0,
        decay: 0.9 + Math.random() * 0.6,
      });
    }
  }

  spawnPopup(x, y, text, color = '#67e8f9', big = false) {
    this.popups.push({ x, y, text, color, life: 1.0, big });
  }

  updateCamera(dt, mode, attractTime, focusTier = null) {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);

    let targetCamY = this.camY;
    if (focusTier !== null) {
      const top = tierTopY(focusTier);
      targetCamY = top + TIER_H * 0.5 - this.viewWorldH * 0.5;
    } else if (mode === 'attract') {
      // Gentle hypnotic elevator pan through all 10 tiers on title screen
      const span = TOTAL_H - this.viewWorldH;
      const s = 0.5 - 0.5 * Math.cos(attractTime * 0.22);
      targetCamY = s * span;
    } else if (this.phys.balls.length > 0) {
      // Track highest active ball with velocity look-ahead
      let lead = this.phys.balls[0];
      for (const b of this.phys.balls) {
        if (b.y < lead.y) lead = b;
      }
      const lookAhead = Math.max(-135, Math.min(95, lead.vy * 0.14));
      targetCamY = lead.y + lookAhead - this.viewWorldH * 0.54;
    }

    const extraBot = (this.cssH / Math.max(1, this.cssW)) > 1.68 ? 115 : 0;
    targetCamY = Math.max(0, Math.min(TOTAL_H + extraBot - this.viewWorldH, targetCamY));
    const lerpRate = Math.min(1, dt * (focusTier !== null ? 24 : 7.2));
    this.camY = lerp(this.camY, targetCamY, lerpRate);
  }

  updateEffects(dt) {
    for (const b of this.ambientBubbles) {
      b.y += b.vy * dt;
      b.wobble += dt * 1.4;
      if (b.y < 10) b.y = TOTAL_H - 15;
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const rg = this.rings[i];
      rg.life -= dt * 2.4;
      rg.r = lerp(8, rg.maxR, 1 - rg.life);
      if (rg.life <= 0) this.rings.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt * p.decay;
      if (p.kind === 'shard') {
        p.vy += 650 * dt;
        p.rot += p.vrot * dt;
      } else {
        p.vx *= 0.96;
        p.vy *= 0.96;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pp = this.popups[i];
      pp.y -= 36 * dt;
      pp.life -= dt * 1.05;
      if (pp.life <= 0) this.popups.splice(i, 1);
    }
  }

  render() {
    const ctx = this.ctx;
    const t = this.phys.time;
    const camTop = this.camY;
    const camBot = this.camY + this.viewWorldH;
    const sx = (Math.random() - 0.5) * this.shake;
    const sy = (Math.random() - 0.5) * this.shake;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.cssW, this.cssH);

    // Transform into continuous world coordinates (0..600 x 0..9200)
    ctx.scale(this.scale, this.scale);
    ctx.translate(sx, -this.camY + sy);

    const minTier = Math.max(1, yToTier(camBot) - 1);
    const maxTier = Math.min(10, yToTier(camTop) + 1);

    // 1. Background Tier Decks, Castle Architectural Frescoes, Caustics & Sunbeams
    for (let tier = minTier; tier <= maxTier; tier++) {
      this.drawTierBackdrop(ctx, tier, t);
    }

    // 2. Outer Cabinet Gutter Frame
    ctx.fillStyle = 'rgba(2, 6, 14, 0.85)';
    ctx.fillRect(0, camTop - 10, 34, this.viewWorldH + 20);
    ctx.fillRect(566, camTop - 10, 34, this.viewWorldH + 20);
    if (minTier === 1) {
      // Plunger right side trim clear
      ctx.clearRect(566, TOTAL_H - TIER_H, 8, TIER_H);
      ctx.fillStyle = 'rgba(2, 6, 14, 0.88)';
      ctx.fillRect(574, TOTAL_H - TIER_H, 26, TIER_H);
    }

    // 3. Upward Trapdoor Current Chevrons & Plunger Lane UI
    this.drawFloorGuides(ctx, minTier, maxTier, t);
    if (minTier === 1) this.drawPlungerLane(ctx, t);

    // 4. Magnetic Wells & Bubble Geysers
    this.drawWellsAndGeysers(ctx, minTier, maxTier, t);

    // 5. Rollovers & Targets
    this.drawRolloversAndTargets(ctx, minTier, maxTier, t);

    // 6. Real-Time Dynamic Point Light from Balls BEFORE foreground shadows
    this.drawBallLightCast(ctx);

    // 7. Saucers & Rotating Clockwork Gears (with Drop Shadows)
    this.drawSaucers(ctx, minTier, maxTier, t);
    this.drawGears(ctx, minTier, maxTier);

    // 8. Glass Vortex Tubes (Back Shadow + Translucent Pipe + Pulse Flow + Specular Rims)
    this.drawTubes(ctx, minTier, maxTier, t);

    // 9. Breakable Tier Barriers
    this.drawBarriers(ctx, minTier, maxTier, t);

    // 10. Walls, One-Way Gates & Slingshots
    this.drawWallsAndSlings(ctx, minTier, maxTier);

    // 11. Luminous Jellyfish Pop Bumpers & Grand Pearl Core
    this.drawBumpers(ctx, minTier, maxTier, t);

    // 12. 40 Chrome & Coral Flippers with Drop Shadows
    this.drawFlippers(ctx, minTier, maxTier);

    // 13. Expanding Shockwave Rings & Plankton/Bubbles
    this.drawAtmosphereAndRings(ctx, camTop, camBot, t);

    // 14. Chrome Pinballs & Comet Trails
    this.drawBalls(ctx);

    // 15. Foreground Particles & Score Popups
    this.drawParticlesAndPopups(ctx);

    ctx.restore();

    // Subtle Glass Cabinet Edge Vignette in screen space
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const vig = ctx.createRadialGradient(
      this.cssW * 0.5, this.cssH * 0.48, this.cssW * 0.32,
      this.cssW * 0.5, this.cssH * 0.5, this.cssH * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(1, 5, 14, 0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.cssW, this.cssH);
    ctx.restore();
  }

  drawTierBackdrop(ctx, tier, t) {
    const theme = TIER_THEMES[tier - 1];
    const p = theme.palette;
    const top = tierTopY(tier);

    // Base ocean depth gradient per tier
    const grad = ctx.createLinearGradient(0, top, 0, top + TIER_H);
    grad.addColorStop(0, p.bgTop);
    grad.addColorStop(1, p.bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(28, top - 1, 548, TIER_H + 2);

    // Subtle classic castle / level architectural deck pattern inside each tier
    ctx.save();
    ctx.beginPath();
    ctx.rect(34, top, 536, TIER_H);
    ctx.clip();

    this.drawTierMotif(ctx, p.motif, top, p, t, tier);

    // Animated underwater caustic ribbons
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = p.caustic;
    ctx.globalAlpha = 0.065 + tier * 0.008;
    for (let row = 0; row < 5; row++) {
      const baseY = top + 120 + row * 175;
      ctx.beginPath();
      for (let x = 34; x <= 570; x += 26) {
        const wy = baseY
          + Math.sin(x * 0.02 + t * 1.15 + row * 1.4 + tier) * 20
          + Math.cos(x * 0.036 - t * 0.8 + row) * 10;
        if (x === 34) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Volumetric diagonal sunbeam light shafts (stronger higher up!)
    ctx.fillStyle = p.shaft;
    ctx.globalAlpha = 1;
    for (let s = 0; s < 3; s++) {
      const bx = 90 + s * 175 + Math.sin(t * 0.35 + s + tier) * 18;
      ctx.beginPath();
      ctx.moveTo(bx, top - 20);
      ctx.lineTo(bx + 75, top - 20);
      ctx.lineTo(bx + 205, top + TIER_H + 20);
      ctx.lineTo(bx + 90, top + TIER_H + 20);
      ctx.closePath();
      ctx.fill();
    }

    // Sunlit surface water shimmer at apex of Tier 10
    if (tier === 10) {
      const topGlow = ctx.createLinearGradient(0, top, 0, top + 210);
      topGlow.addColorStop(0, 'rgba(254, 249, 195, 0.36)');
      topGlow.addColorStop(0.5, 'rgba(103, 232, 249, 0.14)');
      topGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = topGlow;
      ctx.fillRect(34, top, 536, 210);
    }

    // Subtle engraved tier label watermark on center deck
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = p.rim;
    ctx.globalAlpha = 0.12;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`TIER ${String(tier).padStart(2, '0')} · ${theme.name.toUpperCase()}`, 300, top + 642);

    ctx.restore();
  }

  drawTierMotif(ctx, motif, top, p, t, tier) {
    ctx.save();
    ctx.strokeStyle = p.rim;
    ctx.fillStyle = p.accent;

    if (motif === 'pipes') {
      // Submerged brick courses & emerald pipe collar arches
      ctx.globalAlpha = 0.08;
      ctx.lineWidth = 1.5;
      for (let by = top + 90; by < top + 840; by += 46) {
        ctx.beginPath();
        ctx.moveTo(40, by);
        ctx.lineTo(532, by);
        ctx.stroke();
        const offset = ((by / 46) | 0) % 2 === 0 ? 0 : 34;
        for (let bx = 56 + offset; bx < 520; bx += 68) {
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx, by + 46);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 0.11;
      ctx.beginPath();
      ctx.arc(300, top + 470, 128, 0, Math.PI * 2);
      ctx.stroke();
    } else if (motif === 'sonar') {
      // Concentric submarine radar rings + sweep line
      ctx.globalAlpha = 0.11;
      ctx.lineWidth = 1.5;
      for (let r = 55; r <= 230; r += 58) {
        ctx.beginPath();
        ctx.arc(300, top + 455, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      const ang = t * 0.9;
      ctx.beginPath();
      ctx.moveTo(300, top + 455);
      ctx.lineTo(300 + Math.cos(ang) * 230, top + 455 + Math.sin(ang) * 230);
      ctx.stroke();
    } else if (motif === 'marble') {
      // Flooded Greco fluted column silhouettes
      ctx.globalAlpha = 0.09;
      for (const cx of [125, 475]) {
        ctx.fillRect(cx - 18, top + 270, 36, 360);
        ctx.fillRect(cx - 26, top + 260, 52, 14);
        ctx.fillRect(cx - 26, top + 626, 52, 14);
      }
    } else if (motif === 'diamond') {
      // Sunken Water Temple nested diamonds
      ctx.globalAlpha = 0.11;
      ctx.lineWidth = 2;
      for (const rad of [95, 165, 235]) {
        ctx.beginPath();
        ctx.moveTo(300, top + 455 - rad);
        ctx.lineTo(300 + rad * 0.85, top + 455);
        ctx.lineTo(300, top + 455 + rad);
        ctx.lineTo(300 - rad * 0.85, top + 455);
        ctx.closePath();
        ctx.stroke();
      }
    } else if (motif === 'clockwork') {
      // Gothic cathedral stained-glass rose window
      ctx.globalAlpha = 0.12;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(300, top + 455, 185, 0, Math.PI * 2);
      ctx.stroke();
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + t * 0.06;
        ctx.beginPath();
        ctx.moveTo(300, top + 455);
        ctx.lineTo(300 + Math.cos(a) * 185, top + 455 + Math.sin(a) * 185);
        ctx.stroke();
      }
    } else if (motif === 'hive') {
      // Hexagonal organic bio-hive cells
      ctx.globalAlpha = 0.09;
      ctx.lineWidth = 1.6;
      const r = 42;
      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 5; col++) {
          const hx = 140 + col * 80 + (row % 2 ? 40 : 0);
          const hy = top + 280 + row * 68;
          ctx.beginPath();
          for (let s = 0; s < 6; s++) {
            const a = (s * Math.PI) / 3;
            const px = hx + Math.cos(a) * r;
            const py = hy + Math.sin(a) * r;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }
    } else if (motif === 'conduit') {
      // Twin chemical power bus traces along deck
      ctx.globalAlpha = 0.13;
      ctx.lineWidth = 3;
      for (const ox of [150, 210, 390, 450]) {
        ctx.beginPath();
        ctx.moveTo(ox, top + 220);
        ctx.lineTo(ox, top + 660);
        ctx.stroke();
      }
    } else if (motif === 'obsidian') {
      // Glowing hydrothermal magma cracks vs stone tiles
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 2.4;
      const cracks = [
        [[110, top + 300], [210, top + 410], [175, top + 520], [250, top + 620]],
        [[490, top + 310], [395, top + 425], [435, top + 545], [350, top + 635]],
      ];
      for (const c of cracks) {
        ctx.beginPath();
        c.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1])));
        ctx.stroke();
      }
    } else if (motif === 'astral') {
      // Constellation stars & rainbow-cyan moon halo
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(300, top + 435, 190, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 14; i++) {
        const sx = 90 + ((i * 97 + tier * 31) % 420);
        const sy = top + 140 + ((i * 151) % 600);
        ctx.beginPath();
        ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (motif === 'crown') {
      // Golden sunlit surface battlements & crown mandala
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(300, top + 320, 155, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(300, top + 320, 215, Math.PI * 0.9, Math.PI * 2.1);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawFloorGuides(ctx, minTier, maxTier, t) {
    for (let tier = minTier; tier <= maxTier; tier++) {
      const top = tierTopY(tier);
      const bot = top + TIER_H;
      const p = TIER_THEMES[tier - 1].palette;

      // Bottom trapdoor upward draft chevrons for Tiers 2..10
      if (tier >= 2) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 3; k++) {
          const pulse = (t * 2.2 + k * 0.33) % 1;
          const cy = bot - 14 - k * 24 - pulse * 8;
          ctx.strokeStyle = p.caustic;
          ctx.globalAlpha = 0.14 + (1 - pulse) * 0.18;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(272, cy + 10);
          ctx.lineTo(300, cy);
          ctx.lineTo(328, cy + 10);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Central Drain Abyss warning glow on Tier 1 only
      if (tier === 1) {
        const drainGrad = ctx.createRadialGradient(300, bot - 4, 8, 300, bot - 4, 96);
        drainGrad.addColorStop(0, 'rgba(244, 63, 94, 0.35)');
        drainGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = drainGrad;
        ctx.fillRect(200, bot - 90, 200, 90);
      }
    }
  }

  drawPlungerLane(ctx, t) {
    const p = this.m.plunger;
    const baseBot = TOTAL_H - 30;
    const compress = this.phys.plungerCharge * 24;
    const headY = p.restY + this.m.ballR + compress;

    // Lane housing recessed glow
    ctx.fillStyle = 'rgba(4, 18, 34, 0.72)';
    ctx.fillRect(p.laneXMin + 1, TOTAL_H - 715, 36, 686);

    // Coiled bronze/coral spring
    ctx.save();
    ctx.strokeStyle = this.phys.plungerCharging ? '#fb7185' : '#67e8f9';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    const coils = 8;
    for (let i = 0; i <= coils; i++) {
      const f = i / coils;
      const y = lerp(headY + 6, baseBot - 4, f);
      const x = p.x + (i % 2 === 0 ? -9 : 9);
      if (i === 0) ctx.moveTo(p.x, headY);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Glowing plunger head tip
    ctx.fillStyle = this.phys.plungerCharging ? '#fda4af' : '#a5f3fc';
    ctx.beginPath();
    ctx.roundRect(p.x - 13, headY, 26, 9, 4);
    ctx.fill();

    // Gentle "HOLD SPACE / LAUNCH" subtle up arrow inside plunger lane when resting ball sits on plunger
    const hasWaitingBall = this.phys.balls.some(b => b.inPlunger);
    if (hasWaitingBall) {
      const bob = Math.sin(t * 4) * 5;
      ctx.strokeStyle = '#6ee7b7';
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 4);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(p.x - 7, p.restY - 48 + bob);
      ctx.lineTo(p.x, p.restY - 58 + bob);
      ctx.lineTo(p.x + 7, p.restY - 48 + bob);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawWellsAndGeysers(ctx, minTier, maxTier, t) {
    ctx.save();
    for (const mw of this.m.magWells) {
      if (mw.tier < minTier || mw.tier > maxTier) continue;
      const gr = ctx.createRadialGradient(mw.x, mw.y, 6, mw.x, mw.y, mw.r);
      gr.addColorStop(0, 'rgba(129, 140, 248, 0.35)');
      gr.addColorStop(0.55, 'rgba(56, 189, 248, 0.12)');
      gr.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(mw.x, mw.y, mw.r, 0, Math.PI * 2);
      ctx.fill();

      // Rotating dashed orbital ring
      ctx.save();
      ctx.translate(mw.x, mw.y);
      ctx.rotate(t * 0.9);
      ctx.strokeStyle = mw.color;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, mw.r * 0.56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const gy of this.m.geysers) {
      if (gy.tier < minTier || gy.tier > maxTier) continue;
      const phase = ((t + gy.phase) % gy.period) / gy.period;
      const active = phase < 0.28;
      ctx.globalAlpha = active ? 0.85 : 0.32;
      ctx.strokeStyle = gy.color;
      ctx.lineWidth = active ? 3.5 : 2;
      ctx.beginPath();
      ctx.arc(gy.x, gy.y, gy.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = active ? gy.color : 'rgba(15, 23, 42, 0.7)';
      ctx.beginPath();
      ctx.arc(gy.x, gy.y, gy.r * (active ? 0.68 : 0.42), 0, Math.PI * 2);
      ctx.fill();

      if (active) {
        ctx.globalCompositeOperation = 'lighter';
        for (let b = 0; b < 3; b++) {
          ctx.beginPath();
          ctx.arc(gy.x + Math.sin(t * 15 + b * 2) * 8, gy.y - b * 14 - (phase * 70), 3.5 - b * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = '#e0f2fe';
          ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    ctx.restore();
  }

  drawRolloversAndTargets(ctx, minTier, maxTier, t) {
    ctx.save();
    for (const r of this.m.rollovers) {
      if (r.tier < minTier || r.tier > maxTier) continue;
      ctx.fillStyle = r.lit ? r.color : 'rgba(8, 25, 44, 0.75)';
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = r.lit ? '#03131f' : r.color;
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(r.label, r.x, r.y + 0.5);
    }

    for (const tg of this.m.targets) {
      if (tg.tier < minTier || tg.tier > maxTier) continue;
      // Drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.arc(tg.x + 4, tg.y + 6, tg.r, 0, Math.PI * 2);
      ctx.fill();

      if (tg.isAxe) {
        // Thermal Keep Axe Trigger
        const pulse = 0.75 + 0.25 * Math.sin(t * 6);
        ctx.fillStyle = tg.lit ? '#64748b' : `rgba(253, 224, 71, ${pulse})`;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(tg.x, tg.y, tg.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1e1b4b';
        ctx.font = '800 11px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('AXE', tg.x, tg.y + 0.5);
      } else {
        ctx.fillStyle = tg.lit ? tg.color : 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = tg.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(tg.x, tg.y, tg.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawBallLightCast(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const ball of this.phys.balls) {
      const light = ctx.createRadialGradient(ball.x, ball.y, 4, ball.x, ball.y, 138);
      light.addColorStop(0, ball.isBonus ? 'rgba(253, 224, 71, 0.28)' : 'rgba(103, 232, 249, 0.26)');
      light.addColorStop(0.45, 'rgba(56, 189, 248, 0.08)');
      light.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, 138, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawSaucers(ctx, minTier, maxTier, t) {
    ctx.save();
    for (const s of this.m.saucers) {
      if (s.tier < minTier || s.tier > maxTier) continue;
      // Outer drop shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.arc(s.x + 5, s.y + 7, s.r + 3, 0, Math.PI * 2);
      ctx.fill();

      // Glowing magnetic pocket
      const glow = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.r + 12);
      glow.addColorStop(0, '#020617');
      glow.addColorStop(0.65, s.color);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r + 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating inner charge arc
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(t * 2.4);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, s.r * 0.65, 0, Math.PI * 1.1);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  drawGears(ctx, minTier, maxTier) {
    ctx.save();
    for (const g of this.m.gears) {
      if (g.tier < minTier || g.tier > maxTier) continue;
      // Drop shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
      ctx.beginPath();
      ctx.arc(g.x + 7, g.y + 10, g.r + 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.angle || 0);

      // Sculpted clockwork teeth
      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = g.color;
      ctx.lineWidth = 3;
      const n = g.teeth;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * Math.PI * 2;
        const a1 = ((i + 0.35) / n) * Math.PI * 2;
        const a2 = ((i + 0.65) / n) * Math.PI * 2;
        const rIn = g.r - 7;
        const rOut = g.r + 2;
        if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
        ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
        ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
        ctx.lineTo(Math.cos(((i + 1) / n) * Math.PI * 2) * rIn, Math.sin(((i + 1) / n) * Math.PI * 2) * rIn);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner spokes & crimson jewel core
      ctx.strokeStyle = g.rim;
      ctx.lineWidth = 2.5;
      for (let k = 0; k < 4; k++) {
        const sa = (k * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(sa) * (g.r - 11), Math.sin(sa) * (g.r - 11));
        ctx.stroke();
      }
      ctx.fillStyle = g.color;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawTubes(ctx, minTier, maxTier, t) {
    ctx.save();
    for (const tube of this.m.tubes) {
      if (tube.tier < minTier - 1 || tube.tier > maxTier + 1) continue;
      const reqBar = tube.requiresBarrier ? this.phys.barrierByTier.get(tube.requiresBarrier) : null;
      const isOpen = !reqBar || reqBar.broken;
      const pts = (isOpen ? tube.exitSplineOpen : tube.spline).points;

      // 1. Cast shadow under glass pipe
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.lineWidth = 34;
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x + 8, p.y + 11) : ctx.lineTo(p.x + 8, p.y + 11)));
      ctx.stroke();

      // 2. Translucent frosted glass pipe fill
      ctx.strokeStyle = isOpen ? 'rgba(94, 234, 212, 0.22)' : 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 28;
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();

      // 3. Animated glowing energy pulses traveling along pipe interior
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = isOpen ? tube.glow : tube.color;
      ctx.lineWidth = 4;
      ctx.setLineDash([16, 30]);
      ctx.lineDashOffset = -(t * 140);
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalCompositeOperation = 'source-over';

      // 4. Crisp outer specular glass rim highlight
      ctx.strokeStyle = isOpen ? '#a7f3d0' : tube.glow;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.globalAlpha = 1;

      // 5. Swirling entry ring & directional label hint
      ctx.fillStyle = 'rgba(2, 10, 22, 0.85)';
      ctx.strokeStyle = isOpen ? '#5eead4' : tube.glow;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tube.entry.x, tube.entry.y, tube.entry.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(tube.entry.x, tube.entry.y, tube.entry.r * 0.58, t * 3, t * 3 + Math.PI * 1.3);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  drawBarriers(ctx, minTier, maxTier, t) {
    ctx.save();
    for (const bar of this.m.barriers) {
      if (bar.tier < minTier || bar.tier > maxTier) continue;
      if (bar.broken) {
        // Broken crystal pylon sockets flanking open gate
        ctx.fillStyle = '#5eead4';
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(bar.x1, bar.y, 6, 0, Math.PI * 2);
        ctx.arc(bar.x2, bar.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        continue;
      }

      const w = bar.x2 - bar.x1;
      const cy = bar.y;

      // Drop shadow beneath crystal barrier
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.beginPath();
      ctx.roundRect(bar.x1 + 5, cy - bar.h * 0.5 + 8, w, bar.h, 6);
      ctx.fill();

      // Outer radiant aura
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = bar.flash > 0 ? 'rgba(255, 255, 255, 0.45)' : 'rgba(251, 113, 133, 0.25)';
      ctx.beginPath();
      ctx.roundRect(bar.x1 - 4, cy - bar.h * 0.5 - 4, w + 8, bar.h + 8, 9);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      // Crystal gate body
      const g = ctx.createLinearGradient(bar.x1, cy - 8, bar.x2, cy + 8);
      g.addColorStop(0, bar.flash > 0.2 ? '#ffffff' : bar.color);
      g.addColorStop(0.5, '#f0f9ff');
      g.addColorStop(1, bar.flash > 0.2 ? '#ffffff' : bar.rim);
      ctx.fillStyle = g;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bar.x1, cy - bar.h * 0.5, w, bar.h, 6);
      ctx.fill();
      ctx.stroke();

      // Fracture cracks proportional to damage taken
      const dmg = bar.maxHp - bar.hp;
      if (dmg > 0) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        for (let k = 0; k < dmg; k++) {
          const cx = bar.x1 + ((k + 1) / (bar.maxHp + 0.2)) * w;
          ctx.beginPath();
          ctx.moveTo(cx - 5, cy - 7);
          ctx.lineTo(cx + 3, cy);
          ctx.lineTo(cx - 4, cy + 7);
          ctx.stroke();
        }
      }

      // HP gem pips directly above crystal gate
      const pipGap = 13;
      const pxStart = 300 - ((bar.maxHp - 1) * pipGap) / 2;
      for (let i = 0; i < bar.maxHp; i++) {
        ctx.fillStyle = i < bar.hp ? '#fb7185' : 'rgba(15, 23, 42, 0.65)';
        ctx.beginPath();
        ctx.arc(pxStart + i * pipGap, cy - 16, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawWallsAndSlings(ctx, minTier, maxTier) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Wall cast drop-shadows first
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    for (const w of this.m.walls) {
      if (w.tier < minTier || w.tier > maxTier || w.hidden) continue;
      ctx.moveTo(w.x1 + 5, w.y1 + 7);
      ctx.lineTo(w.x2 + 5, w.y2 + 7);
    }
    ctx.stroke();

    // Brushed obsidian-metal structural rail body
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    for (const w of this.m.walls) {
      if (w.tier < minTier || w.tier > maxTier || w.hidden) continue;
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
    }
    ctx.stroke();

    // Glowing neon rim highlight
    for (const w of this.m.walls) {
      if (w.tier < minTier || w.tier > maxTier || w.hidden) continue;
      ctx.strokeStyle = w.neon || '#7dd3fc';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(w.x1, w.y1);
      ctx.lineTo(w.x2, w.y2);
      ctx.stroke();
    }

    // One-way plunger gate
    for (const g of this.m.oneWayGates) {
      if (g.tier < minTier || g.tier > maxTier) continue;
      ctx.strokeStyle = g.color;
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(g.x1, g.y1);
      ctx.lineTo(g.x2, g.y2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Slingshots with cast shadow & coral rim cushion
    for (const s of this.m.slingshots) {
      if (s.tier < minTier || s.tier > maxTier) continue;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.moveTo(s.ax + 5, s.ay + 8);
      ctx.lineTo(s.bx + 5, s.by + 8);
      ctx.lineTo(s.cx + 5, s.cy + 8);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(s.ax, s.ay);
      ctx.lineTo(s.bx, s.by);
      ctx.lineTo(s.cx, s.cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Active bounce string glow
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(s.ax, s.ay);
      ctx.lineTo(s.cx, s.cy);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawBumpers(ctx, minTier, maxTier, t) {
    ctx.save();
    for (const b of this.m.bumpers) {
      if (b.tier < minTier || b.tier > maxTier) continue;
      const scale = 1 + b.hit * 0.18;
      const rad = b.r * scale;

      // Deep velvet shadow below jellyfish cap
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.beginPath();
      ctx.arc(b.x + 6, b.y + 9, rad + 2, 0, Math.PI * 2);
      ctx.fill();

      // Biolume bloom aura
      ctx.globalCompositeOperation = 'lighter';
      const aura = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, rad * 1.9);
      aura.addColorStop(0, b.hit > 0.1 ? 'rgba(255,255,255,0.55)' : 'rgba(94,234,212,0.22)');
      aura.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(b.x, b.y, rad * 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      // Translucent jellyfish / pearl bell gradient
      const dome = ctx.createRadialGradient(b.x - rad * 0.28, b.y - rad * 0.28, 3, b.x, b.y, rad);
      dome.addColorStop(0, '#ffffff');
      dome.addColorStop(0.32, b.ring);
      dome.addColorStop(0.75, b.color);
      dome.addColorStop(1, 'rgba(7, 17, 36, 0.92)');
      ctx.fillStyle = dome;
      ctx.beginPath();
      ctx.arc(b.x, b.y, rad, 0, Math.PI * 2);
      ctx.fill();

      // Crisp specular dome rim
      ctx.strokeStyle = b.hit > 0.2 ? '#ffffff' : b.ring;
      ctx.lineWidth = b.isPearlCore ? 3.5 : 2.4;
      ctx.stroke();

      // Inner swirling bell pattern / Pearl Crown emblem
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 1.6;
      const petals = b.isPearlCore ? 8 : 5;
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2 + t * (b.isPearlCore ? 1.4 : 0.7);
        ctx.beginPath();
        ctx.moveTo(b.x + Math.cos(a) * (rad * 0.2), b.y + Math.sin(a) * (rad * 0.2));
        ctx.lineTo(b.x + Math.cos(a) * (rad * 0.62), b.y + Math.sin(a) * (rad * 0.62));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawFlippers(ctx, minTier, maxTier) {
    ctx.save();
    for (const f of this.m.flippers) {
      if (f.tier < minTier || f.tier > maxTier) continue;
      const tx = f.px + Math.cos(f.angle) * f.len;
      const ty = f.py + Math.sin(f.angle) * f.len;

      // Cast drop shadow under flipper
      this.drawFlipperShape(ctx, f.px + 5, f.py + 8, tx + 5, ty + 8, f.rBase + 1, f.rTip + 1, 'rgba(0,0,0,0.52)');

      // Coral rubber outer trim
      this.drawFlipperShape(
        ctx, f.px, f.py, tx, ty, f.rBase + 2, f.rTip + 2,
        Math.abs(f.omega) > 2 ? '#fda4af' : '#fb7185'
      );

      // Brushed liquid-chrome flipper core
      const grad = ctx.createLinearGradient(f.px, f.py, tx, ty);
      grad.addColorStop(0, '#f8fafc');
      grad.addColorStop(0.5, '#cbd5e1');
      grad.addColorStop(1, '#e0f2fe');
      this.drawFlipperShape(ctx, f.px, f.py, tx, ty, f.rBase - 1.5, f.rTip - 1.5, grad);

      // Glowing pivot rivet
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(f.px, f.py, f.rBase * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawFlipperShape(ctx, x1, y1, x2, y2, r1, r2, fill) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const ang = Math.atan2(dy, dx);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x1, y1, r1, ang + Math.PI * 0.5, ang + Math.PI * 1.5);
    ctx.arc(x2, y2, r2, ang - Math.PI * 0.5, ang + Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();
  }

  drawAtmosphereAndRings(ctx, camTop, camBot, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of this.ambientBubbles) {
      if (b.y < camTop - 10 || b.y > camBot + 10) continue;
      const wx = b.x + Math.sin(b.wobble) * 5;
      ctx.fillStyle = `rgba(165, 243, 252, ${b.alpha})`;
      ctx.beginPath();
      ctx.arc(wx, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const rg of this.rings) {
      ctx.strokeStyle = rg.color;
      ctx.globalAlpha = Math.max(0, rg.life * 0.85);
      ctx.lineWidth = rg.lineW * rg.life;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawBalls(ctx) {
    ctx.save();
    for (const ball of this.phys.balls) {
      // 1. Silky bioluminescent wake / comet trail
      if (ball.trail.length > 2) {
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 1; i < ball.trail.length; i++) {
          const f = i / ball.trail.length;
          const a = ball.trail[i - 1];
          const b = ball.trail[i];
          ctx.strokeStyle = ball.isBonus ? `rgba(253, 224, 71, ${f * 0.5})` : `rgba(94, 234, 212, ${f * 0.48})`;
          ctx.lineWidth = f * ball.r * 1.35;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      // 2. Cast shadow beneath chrome sphere
      ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
      ctx.beginPath();
      ctx.arc(ball.x + 5, ball.y + 8, ball.r + 1, 0, Math.PI * 2);
      ctx.fill();

      // 3. Liquid-chrome / Golden-crown metallic sphere
      const sphere = ctx.createRadialGradient(
        ball.x - ball.r * 0.36, ball.y - ball.r * 0.38, 1.5,
        ball.x, ball.y, ball.r
      );
      if (ball.isBonus) {
        sphere.addColorStop(0, '#ffffff');
        sphere.addColorStop(0.35, '#fef08a');
        sphere.addColorStop(0.75, '#f59e0b');
        sphere.addColorStop(1, '#451a03');
      } else {
        sphere.addColorStop(0, '#ffffff');
        sphere.addColorStop(0.28, '#e0f2fe');
        sphere.addColorStop(0.68, '#38bdf8');
        sphere.addColorStop(1, '#082f49');
      }
      ctx.fillStyle = sphere;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();

      // Specular pin-point gleam
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath();
      ctx.arc(ball.x - ball.r * 0.36, ball.y - ball.r * 0.36, ball.r * 0.24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawParticlesAndPopups(ctx) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      if (p.kind === 'shard') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.65, p.size * 0.5);
        ctx.lineTo(-p.size * 0.7, p.size * 0.7);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }
    }

    ctx.textAlign = 'center';
    for (const pp of this.popups) {
      ctx.globalAlpha = Math.max(0, Math.min(1, pp.life * 1.4));
      ctx.font = pp.big ? '800 18px "Cinzel", serif' : '700 13px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
      ctx.fillText(pp.text, pp.x + 1.5, pp.y + 1.5);
      ctx.fillStyle = pp.color;
      ctx.fillText(pp.text, pp.x, pp.y);
    }
    ctx.restore();
  }
}
