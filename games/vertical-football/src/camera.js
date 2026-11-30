// Cinematic Camera Director — Solaris Cathedral Pinball
// Implements full wide-default + over-the-shoulder slow-mo ride shots + brief gate-break/multiball impact push-ins.
// Zero per-frame heap allocations; unified timeScale controls both simulation & slow-mo effects.

import * as THREE from '../vendor/three.module.min.js';
import { WORLD_W, TOTAL_H, TIER_H, tierTopY } from './levels.js';

const FOV_DEG = 44;
const TILT_BASE_RAD = THREE.MathUtils.degToRad(33);
const TILT_ACTION_RAD = THREE.MathUtils.degToRad(48);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep01(t) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function to3X(x) {
  return x - WORLD_W * 0.5;
}

export class CinematicCameraDirector {
  constructor() {
    this.enabled = true;
    try {
      const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('abyssal.cinematicCam') : null;
      if (saved === 'off' || saved === 'false') this.enabled = false;
    } catch {
      // ignore storage errors
    }

    this.mode = 'wide'; // 'wide' | 'ride' | 'impact'
    this.blend = 0; // 0 = full wide shot, 1 = full close cinematic shot
    this.timeScale = 1.0;

    this.camY = TOTAL_H - TIER_H;
    this.targetCamY = this.camY;
    this.lookZ = this.camY + 460;

    // Transport / ride state
    this.rideActive = false;
    this.rideKind = 'none';
    this.lastDirX = 0;
    this.lastDirZ = -1; // -1 = up the tower toward tier 10
    this.rideTargetX = 0;
    this.rideTargetY = 26;
    this.rideTargetZ = TOTAL_H - 460;

    // Impact push-in state (Gate Break / Crown Multiball — ~1.05s total)
    this.impactTimer = 0;
    this.impactDur = 1.05;
    this.impactKind = 'gate';
    this.impactWorld = new THREE.Vector3(0, 28, TOTAL_H - 460);

    // Subtle slow-mo crack pulse (non-zoom beat for crystals)
    this.crackSlowTimer = 0;

    // Diagnostics & counters
    this.rideCount = 0;
    this.impactCount = 0;

    // Pre-allocated scratch math objects (zero hot-loop heap allocs)
    this._basePos = new THREE.Vector3();
    this._baseLook = new THREE.Vector3();
    this._closePos = new THREE.Vector3();
    this._closeLook = new THREE.Vector3();
    this._finalPos = new THREE.Vector3();
    this._finalLook = new THREE.Vector3();
  }

  reset(initialTier = 1) {
    this.mode = 'wide';
    this.blend = 0;
    this.timeScale = 1.0;
    this.rideActive = false;
    this.rideKind = 'none';
    this.impactTimer = 0;
    this.crackSlowTimer = 0;
    this.camY = tierTopY(initialTier);
    this.targetCamY = this.camY;
  }

  setEnabled(on) {
    this.enabled = !!on;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('abyssal.cinematicCam', this.enabled ? 'on' : 'off');
      }
    } catch {
      // ignore
    }
    if (!this.enabled) {
      this.mode = 'wide';
      this.blend = 0;
      this.timeScale = 1.0;
      this.rideActive = false;
      this.impactTimer = 0;
    }
    return this.enabled;
  }

  triggerImpact(x, y, kind = 'gate') {
    if (!this.enabled) return;
    this.impactKind = kind;
    this.impactDur = kind === 'multiball' ? 1.15 : 1.0;
    this.impactTimer = this.impactDur;
    this.impactWorld.set(to3X(x), kind === 'multiball' ? 42 : 28, y);
    this.impactCount++;
  }

  triggerCrackBeat() {
    this.crackSlowTimer = Math.max(this.crackSlowTimer, 0.08);
  }

  _inspectRideBall(physics) {
    if (!physics || !physics.balls || physics.balls.length === 0) return null;
    for (const b of physics.balls) {
      if (b.wireformState) {
        return { b, kind: b.inVerticalLoop ? 'loop' : 'wireform' };
      }
      if (b.rampState) {
        return { b, kind: b.rampState.ramp?.isNaveAisle ? 'nave' : 'ramp' };
      }
      if (b.pipeState) {
        return { b, kind: 'pipe' };
      }
      if (b.tunnelState) {
        return { b, kind: 'tunnel' };
      }
      if (b.secretWarpFlight > 0) {
        return { b, kind: 'secretWarp' };
      }
    }
    return null;
  }

  step(realDt, physics, mode, attractTime, focusTierOverride, viewWorldH) {
    const balls = physics?.balls || [];

    // 1. Update calm wide follow-camera Y target (same across ON/OFF so gameplay readability wins)
    if (focusTierOverride) {
      this.targetCamY = tierTopY(focusTierOverride) - viewWorldH * 0.07;
      this.camY += (this.targetCamY - this.camY) * Math.min(1, realDt * 8.5);
    } else if (mode === 'attract') {
      const span = TOTAL_H - TIER_H * 1.15;
      const wave = 0.5 + 0.5 * Math.sin(attractTime * 0.22 - Math.PI * 0.5);
      this.camY = span * (1 - wave);
    } else if (balls.length > 0) {
      let highB = balls[0];
      for (let i = 1; i < balls.length; i++) {
        if (balls[i].y < highB.y) highB = balls[i];
      }
      const bTier = highB.tier;
      const tierTop = tierTopY(bTier);
      const tierAnchor = tierTop - Math.max(55, (viewWorldH - TIER_H) * 0.48);
      const inUpper = (highB.y - tierTop) < 330 ? highB.y - 360 : tierAnchor;
      const desired = clamp(tierAnchor * 0.72 + inUpper * 0.28, -95, TOTAL_H - viewWorldH + 145);
      this.targetCamY = desired;
      const rate = highB.vy < -280 ? 8.2 : 5.4;
      this.camY += (this.targetCamY - this.camY) * Math.min(1, realDt * rate);
    }

    // Never zoom in during ordinary flipper play at bottom of a tier
    let inBottomFlipperZone = false;
    if (balls.length > 0) {
      const b0 = balls[0];
      const dy = b0.y - tierTopY(b0.tier);
      if (dy > 620 && !b0.rampState && !b0.wireformState && !b0.pipeState && !b0.tunnelState && !(b0.secretWarpFlight > 0)) {
        inBottomFlipperZone = true;
      }
    }

    // 2. Inspect active transport / impact / crack slow-mo state
    if (this.crackSlowTimer > 0) {
      this.crackSlowTimer = Math.max(0, this.crackSlowTimer - realDt);
    }

    const rideInfo = (this.enabled && !focusTierOverride && mode === 'playing')
      ? this._inspectRideBall(physics)
      : null;

    if (rideInfo) {
      if (!this.rideActive) {
        this.rideActive = true;
        this.rideCount++;
      }
      this.rideKind = rideInfo.kind;
      const b = rideInfo.b;
      this.rideTargetX = to3X(b.x);
      this.rideTargetY = b.y3d ?? 24;
      this.rideTargetZ = b.y;

      const spd = Math.hypot(b.vx || 0, b.vy || 0);
      if (spd > 35) {
        const dx = b.vx / spd;
        const dz = b.vy / spd;
        // Blend travel tangent smoothly toward forward climb axis
        this.lastDirX = lerp(this.lastDirX, clamp(dx, -0.75, 0.75), Math.min(1, realDt * 7.5));
        this.lastDirZ = lerp(this.lastDirZ, clamp(dz, -1, -0.25), Math.min(1, realDt * 7.5));
      } else {
        this.lastDirX = lerp(this.lastDirX, 0, Math.min(1, realDt * 4));
        this.lastDirZ = lerp(this.lastDirZ, -1, Math.min(1, realDt * 4));
      }
    } else {
      this.rideActive = false;
      this.rideKind = 'none';
    }

    if (this.impactTimer > 0) {
      this.impactTimer = Math.max(0, this.impactTimer - realDt);
      // Cancel push-in early if ball has already dropped back into active flipper zone
      if (inBottomFlipperZone && this.impactTimer < this.impactDur - 0.35) {
        this.impactTimer = 0;
      }
    }

    // 3. Determine mode, blend ease (~0.65s in, ~0.80s out), and unified world timeScale
    if (!this.enabled || mode !== 'playing' || focusTierOverride) {
      this.mode = 'wide';
      this.blend = Math.max(0, this.blend - realDt / 0.35);
      this.timeScale = this.crackSlowTimer > 0 ? 0.55 : 1.0;
    } else if (this.rideActive) {
      this.mode = 'ride';
      this.blend = Math.min(1, this.blend + realDt / 0.65);
      const rideSlow = (this.rideKind === 'loop' || this.rideKind === 'nave' || this.rideKind === 'pipe') ? 0.38 : 0.44;
      this.timeScale = lerp(1.0, rideSlow, smoothstep01(this.blend));
    } else if (this.impactTimer > 0) {
      this.mode = 'impact';
      const elapsed = this.impactDur - this.impactTimer;
      const inT = 0.28;
      const holdT = 0.34;
      let targetB = 0;
      if (elapsed < inT) {
        targetB = smoothstep01(elapsed / inT) * 0.76;
      } else if (elapsed < inT + holdT) {
        targetB = 0.76;
      } else {
        targetB = smoothstep01(this.impactTimer / Math.max(0.01, this.impactDur - inT - holdT)) * 0.76;
      }
      this.blend = targetB;
      this.timeScale = elapsed < inT + holdT ? 0.36 : lerp(0.36, 1.0, 1 - targetB / 0.76);
    } else {
      if (this.blend > 0.002) {
        this.blend = Math.max(0, this.blend - realDt / 0.80);
        this.timeScale = lerp(1.0, 0.52, smoothstep01(this.blend));
      } else {
        this.blend = 0;
        this.mode = 'wide';
        this.timeScale = this.crackSlowTimer > 0 ? 0.58 : 1.0;
      }
    }

    return this.timeScale;
  }

  applyToCamera(camera, cssW, cssH, viewWorldH, fovKick, shake) {
    const aspect = cssW / Math.max(1, cssH);
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(FOV_DEG * 0.5));
    const denomBot = Math.cos(TILT_BASE_RAD) + tanHalf * Math.sin(TILT_BASE_RAD);
    const distForWidth = (314 * denomBot) / (Math.cos(TILT_BASE_RAD) * tanHalf * aspect);
    const baseDist = Math.max(distForWidth, 1340);

    this.lookZ = this.camY + viewWorldH * 0.60;
    this._basePos.set(0, baseDist * Math.cos(TILT_BASE_RAD), this.lookZ + baseDist * Math.sin(TILT_BASE_RAD));
    this._baseLook.set(0, 0, this.lookZ);

    const smoothB = smoothstep01(this.blend);
    if (smoothB > 0.004) {
      if (this.mode === 'impact' && !this.rideActive) {
        // Brief centered push-in over shattered gate or solstice crown
        const pushDist = baseDist * 0.52;
        this._closePos.set(
          clamp(this.impactWorld.x * 0.42, -165, 165),
          Math.max(140, pushDist * Math.cos(TILT_ACTION_RAD)),
          this.impactWorld.z + pushDist * Math.sin(TILT_ACTION_RAD)
        );
        this._closeLook.set(
          clamp(this.impactWorld.x * 0.65, -160, 160),
          Math.max(8, this.impactWorld.y * 0.6),
          this.impactWorld.z - 55
        );
      } else {
        // Over-the-shoulder ride view: trailing BEHIND and ABOVE the ball along its climb tangent!
        const dirLen = Math.hypot(this.lastDirX, this.lastDirZ) || 1;
        const dx = this.lastDirX / dirLen;
        const dz = this.lastDirZ / dirLen;
        const isLoop = this.rideKind === 'loop';
        const trailBack = isLoop ? 265 : 235;
        const trailHeight = isLoop ? 155 : 142;

        // Clamp strictly inside cabinet walls and comfortably above deck/glass height so cam never clips
        const rawX = this.rideTargetX - dx * trailBack * 0.45;
        const camX = clamp(rawX, -225, 225);
        const camY = Math.max(58, this.rideTargetY + trailHeight);
        const camZ = this.rideTargetZ - dz * trailBack;

        this._closePos.set(camX, camY, camZ);
        this._closeLook.set(
          clamp(this.rideTargetX + dx * 120, -210, 210),
          Math.max(12, this.rideTargetY * 0.85 + 16),
          this.rideTargetZ + dz * 145
        );
      }

      this._finalPos.copy(this._basePos).lerp(this._closePos, smoothB);
      this._finalLook.copy(this._baseLook).lerp(this._closeLook, smoothB);
    } else {
      this._finalPos.copy(this._basePos);
      this._finalLook.copy(this._baseLook);
    }

    const dynamicFov = FOV_DEG + (fovKick || 0) + smoothB * (this.mode === 'ride' ? 5.5 : 2.5);
    if (Math.abs(dynamicFov - camera.fov) > 0.01) {
      camera.fov = dynamicFov;
      camera.updateProjectionMatrix();
    }

    const shakeX = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    const shakeZ = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    camera.position.set(this._finalPos.x + shakeX, this._finalPos.y, this._finalPos.z + shakeZ);
    camera.lookAt(this._finalLook.x + shakeX * 0.4, this._finalLook.y, this._finalLook.z + shakeZ * 0.4);
  }

  getTelemetry() {
    return {
      enabled: this.enabled,
      mode: this.mode,
      blend: +this.blend.toFixed(3),
      timeScale: +this.timeScale.toFixed(3),
      rideCount: this.rideCount,
      impactCount: this.impactCount,
      rideKind: this.rideKind,
      camY: +this.camY.toFixed(1),
      camPos: {
        x: +this._finalPos.x.toFixed(1),
        y: +this._finalPos.y.toFixed(1),
        z: +this._finalPos.z.toFixed(1),
      },
      camLook: {
        x: +this._finalLook.x.toFixed(1),
        y: +this._finalLook.y.toFixed(1),
        z: +this._finalLook.z.toFixed(1),
      },
    };
  }
}
