// Down-Slate Camera Director (Looks DOWN ahead of descending ball, keeps pos.z > look.z across both wide & close shots to prevent gimbal flip!)

import * as THREE from '../vendor/three.module.min.js';
import { WORLD_W, TOTAL_H, TIER_H, tierTopY } from './levels.js';

const FOV_DEG = 44;
const TILT_BASE_RAD = THREE.MathUtils.degToRad(34);
const TILT_ACTION_RAD = THREE.MathUtils.degToRad(44);
function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function smoothstep01(t) { const x = clamp(t, 0, 1); return x * x * (3 - 2 * x); }
function to3X(x) { return x - WORLD_W * 0.5; }

export class CinematicCameraDirector {
  constructor() {
    this.enabled = true;
    try {
      const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('downSlate.cinematicCam') : null;
      if (saved === 'off' || saved === 'false') this.enabled = false;
    } catch {}

    this.mode = 'wide';
    this.blend = 0;
    this.timeScale = 1.0;
    this.camY = 0;
    this.targetCamY = 0;
    this.lookZ = 520;

    this.rideActive = false;
    this.rideKind = 'none';
    this.rideTargetX = 0;
    this.rideTargetY = 24;
    this.rideTargetZ = 180;

    this.impactTimer = 0;
    this.impactDur = 1.0;
    this.impactKind = 'drop';
    this.impactWorld = new THREE.Vector3(0, 24, 520);

    this.rideCount = 0;
    this.impactCount = 0;
    this._basePos = new THREE.Vector3();
    this._baseLook = new THREE.Vector3();
    this._closePos = new THREE.Vector3();
    this._closeLook = new THREE.Vector3();
    this._finalPos = new THREE.Vector3();
    this._finalLook = new THREE.Vector3();
  }

  reset(initialTier = 1) {
    this.mode = 'wide'; this.blend = 0; this.timeScale = 1.0;
    this.rideActive = false; this.rideKind = 'none'; this.impactTimer = 0;
    this.camY = tierTopY(initialTier); this.targetCamY = this.camY;
  }

  setEnabled(on) {
    this.enabled = !!on;
    try { if (typeof localStorage !== 'undefined') localStorage.setItem('downSlate.cinematicCam', this.enabled ? 'on' : 'off'); } catch {}
    if (!this.enabled) {
      this.mode = 'wide'; this.blend = 0; this.timeScale = 1.0;
      this.rideActive = false; this.impactTimer = 0;
    }
    return this.enabled;
  }

  triggerImpact(x, y, kind = 'drop') {
    if (!this.enabled) return;
    this.impactKind = kind;
    this.impactDur = kind === 'finale' ? 1.15 : 0.98;
    this.impactTimer = this.impactDur;
    this.impactWorld.set(to3X(x), 24, y);
    this.impactCount++;
  }

  step(realDt, physics, mode, attractTime, focusTierOverride, viewWorldH) {
    const balls = physics?.balls || [];

    // Bias camera DOWNWARD ahead of ball so upcoming bottom gates & next tier are visible below!
    if (focusTierOverride) {
      this.targetCamY = tierTopY(focusTierOverride) - viewWorldH * 0.05;
      this.camY += (this.targetCamY - this.camY) * Math.min(1, realDt * 8.5);
    } else if (mode === 'attract') {
      const span = TOTAL_H - TIER_H * 1.15;
      const wave = 0.5 + 0.5 * Math.sin(attractTime * 0.22 - Math.PI * 0.5);
      this.camY = span * wave;
    } else if (balls.length > 0) {
      let lowB = balls[0];
      for (let i = 1; i < balls.length; i++) if (balls[i].y > lowB.y) lowB = balls[i];
      // Place descending ball in upper ~26% of screen so 74% below is ahead!
      const desired = clamp(lowB.y - viewWorldH * 0.26, -65, TOTAL_H - viewWorldH + 140);
      this.targetCamY = desired;
      const rate = lowB.vy > 320 ? 8.2 : 5.6;
      this.camY += (this.targetCamY - this.camY) * Math.min(1, realDt * rate);
    }

    const rideBall = (this.enabled && !focusTierOverride && mode === 'playing')
      ? balls.find((b) => b.rampState || b.dropState)
      : null;

    if (rideBall) {
      if (!this.rideActive) { this.rideActive = true; this.rideCount++; }
      this.rideKind = rideBall.dropState ? 'drop' : 'chute';
      this.rideTargetX = to3X(rideBall.x);
      this.rideTargetY = rideBall.y3d ?? 24;
      this.rideTargetZ = rideBall.y;
    } else {
      this.rideActive = false;
      this.rideKind = 'none';
    }

    if (this.impactTimer > 0) this.impactTimer = Math.max(0, this.impactTimer - realDt);

    if (!this.enabled || mode !== 'playing' || focusTierOverride) {
      this.mode = 'wide';
      this.blend = Math.max(0, this.blend - realDt / 0.3);
      this.timeScale = 1.0;
    } else if (this.rideActive) {
      this.mode = 'ride';
      this.blend = Math.min(1, this.blend + realDt / 0.52);
      this.timeScale = lerp(1.0, 0.40, smoothstep01(this.blend));
    } else if (this.impactTimer > 0) {
      this.mode = 'impact';
      const elapsed = this.impactDur - this.impactTimer;
      const inT = 0.24, holdT = 0.36;
      let targetB = 0;
      if (elapsed < inT) targetB = smoothstep01(elapsed / inT) * 0.78;
      else if (elapsed < inT + holdT) targetB = 0.78;
      else targetB = smoothstep01(this.impactTimer / Math.max(0.01, this.impactDur - inT - holdT)) * 0.78;
      this.blend = targetB;
      this.timeScale = elapsed < inT + holdT ? 0.36 : lerp(0.36, 1.0, 1 - targetB / 0.78);
    } else {
      if (this.blend > 0.002) {
        this.blend = Math.max(0, this.blend - realDt / 0.65);
        this.timeScale = lerp(1.0, 0.55, smoothstep01(this.blend));
      } else {
        this.blend = 0; this.mode = 'wide'; this.timeScale = 1.0;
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

    // CRITICAL INVARIANT: BOTH base AND close shots MUST keep pos.z > look.z so left/right NEVER mirrors!
    this.lookZ = this.camY + viewWorldH * 0.56;
    this._basePos.set(0, baseDist * Math.cos(TILT_BASE_RAD), this.lookZ + baseDist * Math.sin(TILT_BASE_RAD));
    this._baseLook.set(0, 0, this.lookZ);

    const smoothB = smoothstep01(this.blend);
    if (smoothB > 0.004) {
      if (this.mode === 'impact' && !this.rideActive) {
        const pushDist = baseDist * 0.50;
        this._closePos.set(
          clamp(this.impactWorld.x * 0.42, -165, 165),
          Math.max(160, pushDist * Math.cos(TILT_ACTION_RAD)),
          this.impactWorld.z + pushDist * Math.sin(TILT_ACTION_RAD)
        );
        this._closeLook.set(clamp(this.impactWorld.x * 0.65, -160, 160), 10, this.impactWorld.z + 75);
      } else {
        this._closePos.set(
          clamp(this.rideTargetX * 0.55, -210, 210),
          Math.max(130, this.rideTargetY + 190),
          this.rideTargetZ + 260
        );
        this._closeLook.set(
          clamp(this.rideTargetX * 0.78, -195, 195),
          Math.max(10, this.rideTargetY * 0.55 + 10),
          this.rideTargetZ + 95
        );
      }
      this._finalPos.copy(this._basePos).lerp(this._closePos, smoothB);
      this._finalLook.copy(this._baseLook).lerp(this._closeLook, smoothB);
    } else {
      this._finalPos.copy(this._basePos);
      this._finalLook.copy(this._baseLook);
    }

    const dynamicFov = FOV_DEG + (fovKick || 0) + smoothB * 4.5;
    if (Math.abs(dynamicFov - camera.fov) > 0.01) { camera.fov = dynamicFov; camera.updateProjectionMatrix(); }

    const sx = shake > 0 ? (Math.random() - 0.5) * shake : 0, sz = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    camera.position.set(this._finalPos.x + sx, this._finalPos.y, this._finalPos.z + sz);
    camera.lookAt(this._finalLook.x + sx * 0.4, this._finalLook.y, this._finalLook.z + sz * 0.4);
  }

  getTelemetry() {
    return {
      enabled: this.enabled, mode: this.mode, blend: +this.blend.toFixed(3), timeScale: +this.timeScale.toFixed(3),
      rideCount: this.rideCount, impactCount: this.impactCount, rideKind: this.rideKind, camY: +this.camY.toFixed(1),
      camPos: { x: +this._finalPos.x.toFixed(1), y: +this._finalPos.y.toFixed(1), z: +this._finalPos.z.toFixed(1) },
      camLook: { x: +this._finalLook.x.toFixed(1), y: +this._finalLook.y.toFixed(1), z: +this._finalLook.z.toFixed(1) },
    };
  }
}
