(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-8Y81eu/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-8Y81eu/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AUDIO_KEYS = {
    bgm: "bgm_skyward",
    shoot: "sfx_shoot",
    spreadShoot: "sfx_spread_shoot",
    hit: "sfx_hit",
    explosion: "sfx_explosion",
    bossExplosion: "sfx_boss_explosion",
    diveWarn: "sfx_dive_warn",
    powerup: "sfx_powerup",
    bossWarn: "sfx_boss_warn",
    playerHit: "sfx_player_hit"
  };
  var AudioManager = class {
    scene;
    bgm;
    muted = false;
    unlocked = false;
    lastShotSfx = 0;
    constructor(scene) {
      this.scene = scene;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      try {
        if (this.scene.sound.locked) {
          this.scene.sound.unlock();
        }
        if (!this.bgm && this.scene.cache.audio.exists(AUDIO_KEYS.bgm)) {
          this.bgm = this.scene.sound.add(AUDIO_KEYS.bgm, {
            loop: true,
            volume: 0.38
          });
        }
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          this.bgm.play();
        }
      } catch {
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      this.scene.sound.mute = this.muted;
      if (!this.muted && this.unlocked && this.bgm && !this.bgm.isPlaying) {
        this.bgm.play();
      }
      return this.muted;
    }
    playShoot(isSpread) {
      if (this.muted || !this.unlocked) return;
      const now = this.scene.time.now;
      if (now - this.lastShotSfx < 65) return;
      this.lastShotSfx = now;
      const key = isSpread ? AUDIO_KEYS.spreadShoot : AUDIO_KEYS.shoot;
      if (this.scene.cache.audio.exists(key)) {
        this.scene.sound.play(key, {
          volume: isSpread ? 0.24 : 0.2,
          rate: 0.94 + Math.random() * 0.12
        });
      }
    }
    playSfx(key, volume = 0.42, rateJitter = 0.08) {
      if (this.muted || !this.unlocked) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, {
          volume,
          rate: 1 - rateJitter * 0.5 + Math.random() * rateJitter
        });
      } catch {
      }
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = void 0;
      }
    }
  };

  // src/config.ts
  var UNIT_SPECS = {
    player_plane: {
      key: "player_plane",
      path: "assets/sprites/player_plane_4x4.png",
      frameWidth: 512,
      frameHeight: 512,
      frameCount: 12,
      targetPx: 58,
      opaquePx: 235,
      hitboxRatio: 0.42,
      hp: 1,
      score: 0,
      animFps: 14
    },
    fighter_jet: {
      key: "fighter_jet",
      path: "assets/sprites/fighter_jet_4x1.png",
      frameWidth: 512,
      frameHeight: 512,
      frameCount: 4,
      targetPx: 56,
      opaquePx: 232,
      hitboxRatio: 0.65,
      hp: 3,
      score: 200,
      animFps: 14
    },
    biplane: {
      key: "biplane",
      path: "assets/sprites/biplane_4x1.png",
      frameWidth: 256,
      frameHeight: 256,
      frameCount: 4,
      targetPx: 52,
      opaquePx: 225,
      hitboxRatio: 0.65,
      hp: 2,
      score: 120,
      animFps: 18
    },
    helicopter: {
      key: "helicopter",
      path: "assets/sprites/helicopter_4x1.png",
      frameWidth: 256,
      frameHeight: 256,
      frameCount: 4,
      targetPx: 58,
      opaquePx: 223,
      hitboxRatio: 0.62,
      hp: 4,
      score: 250,
      animFps: 20
    },
    passenger_plane: {
      key: "passenger_plane",
      path: "assets/sprites/passenger_plane_4x1.png",
      frameWidth: 256,
      frameHeight: 256,
      frameCount: 4,
      targetPx: 74,
      opaquePx: 246,
      hitboxRatio: 0.55,
      hp: 99,
      score: 500,
      isAlly: true,
      animFps: 16
    },
    hot_air_balloon: {
      key: "hot_air_balloon",
      path: "assets/sprites/hot_air_balloon_4x1.png",
      frameWidth: 512,
      frameHeight: 512,
      frameCount: 4,
      targetPx: 62,
      opaquePx: 236,
      hitboxRatio: 0.7,
      hp: 4,
      score: 180,
      animFps: 5
    },
    rocket: {
      key: "rocket",
      path: "assets/sprites/rocket_4x1.png",
      frameWidth: 256,
      frameHeight: 256,
      frameCount: 4,
      targetPx: 50,
      opaquePx: 205,
      hitboxRatio: 0.55,
      hp: 2,
      score: 220,
      animFps: 16
    },
    ufo: {
      key: "ufo",
      path: "assets/sprites/ufo_4x1.png",
      frameWidth: 256,
      frameHeight: 256,
      frameCount: 4,
      targetPx: 54,
      opaquePx: 248,
      hitboxRatio: 0.72,
      hp: 5,
      score: 350,
      animFps: 10
    },
    speedboat: {
      key: "speedboat",
      path: "assets/sprites/speedboat_4x1.png",
      frameWidth: 512,
      frameHeight: 512,
      frameCount: 4,
      targetPx: 54,
      opaquePx: 238,
      hitboxRatio: 0.65,
      hp: 3,
      score: 160,
      isSea: true,
      animFps: 8
    },
    sailboat: {
      key: "sailboat",
      path: "assets/sprites/sailboat_4x1.png",
      frameWidth: 512,
      frameHeight: 512,
      frameCount: 4,
      targetPx: 58,
      opaquePx: 240,
      hitboxRatio: 0.62,
      hp: 2,
      score: 140,
      isSea: true,
      animFps: 6
    },
    pirate_ship: {
      key: "pirate_ship",
      path: "assets/sprites/pirate_ship_4x1.png",
      frameWidth: 512,
      frameHeight: 512,
      frameCount: 4,
      targetPx: 76,
      opaquePx: 225,
      hitboxRatio: 0.68,
      hp: 8,
      score: 400,
      isSea: true,
      animFps: 6
    },
    submarine: {
      key: "submarine",
      path: "assets/sprites/submarine_4x1.png",
      frameWidth: 512,
      frameHeight: 512,
      frameCount: 4,
      targetPx: 68,
      opaquePx: 255,
      hitboxRatio: 0.65,
      hp: 6,
      score: 350,
      isSea: true,
      animFps: 6
    },
    dive_bomber: {
      key: "dive_bomber",
      path: "assets/sprites/dive_bomber_4x1.png",
      frameWidth: 256,
      frameHeight: 256,
      frameCount: 4,
      targetPx: 60,
      opaquePx: 220,
      hitboxRatio: 0.65,
      hp: 4,
      score: 300,
      animFps: 18
    },
    boss_dreadnought: {
      key: "boss_dreadnought",
      path: "assets/sprites/boss_dreadnought_4x1.png",
      frameWidth: 512,
      frameHeight: 512,
      frameCount: 4,
      targetPx: 190,
      opaquePx: 345,
      hitboxRatio: 0.72,
      hp: 110,
      score: 3e3,
      animFps: 16
    }
  };
  var MISC_ASSETS = {
    oceanTile: "assets/backgrounds/ocean_tile.png",
    coralIsland1: "assets/sprites/coral_island_1.png",
    coralIsland2: "assets/sprites/coral_island_2.png",
    explosion: {
      key: "explosion",
      path: "assets/sprites/explosion_4x2.png",
      frameWidth: 1024,
      frameHeight: 1024,
      frameCount: 8,
      fps: 15
    },
    powerupSpread: {
      key: "powerup_spread",
      path: "assets/sprites/powerup_spread_4x1.png",
      frameWidth: 512,
      frameHeight: 512,
      frameCount: 4,
      fps: 8,
      scale: 0.19
    }
  };
  var LIGHTING_PALETTES = {
    dawn: {
      name: "dawn",
      label: "DAWN",
      oceanTint: 14268640,
      islandTint: 16766397,
      gradeColor: 16747109,
      gradeAlpha: 0.14,
      sunGlowColor: 16764032,
      sunGlowAlpha: 0.18,
      waterLightBoost: 0.85
    },
    noon: {
      name: "noon",
      label: "NOON",
      oceanTint: 16777215,
      islandTint: 16777215,
      gradeColor: 3725823,
      gradeAlpha: 0.05,
      sunGlowColor: 16775393,
      sunGlowAlpha: 0.08,
      waterLightBoost: 0.65
    },
    dusk: {
      name: "dusk",
      label: "DUSK",
      oceanTint: 8156344,
      islandTint: 14585722,
      gradeColor: 12729198,
      gradeAlpha: 0.22,
      sunGlowColor: 16733986,
      sunGlowAlpha: 0.24,
      waterLightBoost: 1
    }
  };
  function getTimeOfDayForWave(wave) {
    const mod = (wave - 1) % 5 + 1;
    if (mod <= 2) return "dawn";
    if (mod <= 4) return "noon";
    return "dusk";
  }
  function getUnitScale(unit) {
    const s = UNIT_SPECS[unit];
    return s.targetPx / s.opaquePx;
  }
  function buildWaveDefinition(waveNumber) {
    const cycleIdx = (waveNumber - 1) % 5 + 1;
    const timeOfDay = getTimeOfDayForWave(waveNumber);
    if (cycleIdx === 5) {
      return {
        waveNumber,
        title: waveNumber === 5 ? "DREADNOUGHT SKY-FORTRESS" : `SKY-FORTRESS MK.${Math.floor(waveNumber / 5)}`,
        timeOfDay,
        isBossWave: true,
        spawns: [
          { delay: 0.6, unit: "passenger_plane", pattern: "allyEscort", startXNorm: 0.28, param: 1 }
        ]
      };
    }
    if (cycleIdx === 1) {
      return {
        waveNumber,
        title: "CORAL ATOLL PATROL",
        timeOfDay,
        isBossWave: false,
        spawns: [
          { delay: 0.4, unit: "biplane", pattern: "sineWeave", startXNorm: 0.25, param: 1 },
          { delay: 0.9, unit: "biplane", pattern: "sineWeave", startXNorm: 0.75, param: -1 },
          { delay: 1.5, unit: "speedboat", pattern: "seaCruise", startXNorm: 0.35, param: 1 },
          { delay: 2, unit: "sailboat", pattern: "seaCruise", startXNorm: 0.68, param: -1 },
          { delay: 2.6, unit: "biplane", pattern: "bezierArc", startXNorm: 0.15, param: 1 },
          { delay: 3.1, unit: "biplane", pattern: "bezierArc", startXNorm: 0.85, param: -1 },
          { delay: 4, unit: "hot_air_balloon", pattern: "hoverOrbit", startXNorm: 0.5, param: 1 },
          { delay: 4.8, unit: "dive_bomber", pattern: "diveBomber", startXNorm: 0.3, param: 1 },
          { delay: 5.5, unit: "passenger_plane", pattern: "allyEscort", startXNorm: 0.72, param: -1 },
          { delay: 6.4, unit: "fighter_jet", pattern: "bezierArc", startXNorm: 0.2, param: 1 },
          { delay: 7, unit: "fighter_jet", pattern: "bezierArc", startXNorm: 0.8, param: -1 }
        ]
      };
    }
    if (cycleIdx === 2) {
      return {
        waveNumber,
        title: "TIDAL CHANNEL RAID",
        timeOfDay,
        isBossWave: false,
        spawns: [
          { delay: 0.5, unit: "helicopter", pattern: "hoverOrbit", startXNorm: 0.3, param: 1 },
          { delay: 1, unit: "helicopter", pattern: "hoverOrbit", startXNorm: 0.7, param: -1 },
          { delay: 1.8, unit: "submarine", pattern: "submarineAmbush", startXNorm: 0.5, param: 1 },
          { delay: 2.5, unit: "pirate_ship", pattern: "seaCruise", startXNorm: 0.26, param: 1 },
          { delay: 3.3, unit: "dive_bomber", pattern: "diveBomber", startXNorm: 0.72, param: -1 },
          { delay: 4.2, unit: "rocket", pattern: "rocketCurve", startXNorm: 0.2, param: 1 },
          { delay: 4.7, unit: "rocket", pattern: "rocketCurve", startXNorm: 0.8, param: -1 },
          { delay: 5.5, unit: "speedboat", pattern: "seaCruise", startXNorm: 0.62, param: -1 },
          { delay: 6.3, unit: "fighter_jet", pattern: "sineWeave", startXNorm: 0.4, param: 1 },
          { delay: 6.9, unit: "fighter_jet", pattern: "sineWeave", startXNorm: 0.6, param: -1 }
        ]
      };
    }
    if (cycleIdx === 3) {
      return {
        waveNumber,
        title: "HIGH NOON INTERCEPT",
        timeOfDay,
        isBossWave: false,
        spawns: [
          { delay: 0.4, unit: "ufo", pattern: "hoverOrbit", startXNorm: 0.5, param: 1 },
          { delay: 1.1, unit: "dive_bomber", pattern: "diveBomber", startXNorm: 0.22, param: 1 },
          { delay: 1.8, unit: "dive_bomber", pattern: "diveBomber", startXNorm: 0.78, param: -1 },
          { delay: 2.5, unit: "passenger_plane", pattern: "allyEscort", startXNorm: 0.35, param: 1 },
          { delay: 3.2, unit: "pirate_ship", pattern: "seaCruise", startXNorm: 0.72, param: -1 },
          { delay: 4, unit: "submarine", pattern: "submarineAmbush", startXNorm: 0.32, param: 1 },
          { delay: 4.8, unit: "hot_air_balloon", pattern: "hoverOrbit", startXNorm: 0.68, param: -1 },
          { delay: 5.5, unit: "rocket", pattern: "rocketCurve", startXNorm: 0.28, param: 1 },
          { delay: 6.1, unit: "rocket", pattern: "rocketCurve", startXNorm: 0.72, param: -1 },
          { delay: 6.9, unit: "ufo", pattern: "bezierArc", startXNorm: 0.18, param: 1 },
          { delay: 7.5, unit: "helicopter", pattern: "hoverOrbit", startXNorm: 0.52, param: -1 }
        ]
      };
    }
    return {
      waveNumber,
      title: "ARCHIPELAGO GAUNTLET",
      timeOfDay,
      isBossWave: false,
      spawns: [
        { delay: 0.4, unit: "fighter_jet", pattern: "bezierArc", startXNorm: 0.16, param: 1 },
        { delay: 0.8, unit: "fighter_jet", pattern: "bezierArc", startXNorm: 0.84, param: -1 },
        { delay: 1.5, unit: "submarine", pattern: "submarineAmbush", startXNorm: 0.62, param: -1 },
        { delay: 2.1, unit: "pirate_ship", pattern: "seaCruise", startXNorm: 0.3, param: 1 },
        { delay: 2.8, unit: "dive_bomber", pattern: "diveBomber", startXNorm: 0.5, param: 1 },
        { delay: 3.6, unit: "ufo", pattern: "hoverOrbit", startXNorm: 0.28, param: 1 },
        { delay: 4.1, unit: "ufo", pattern: "hoverOrbit", startXNorm: 0.72, param: -1 },
        { delay: 5, unit: "rocket", pattern: "rocketCurve", startXNorm: 0.22, param: 1 },
        { delay: 5.4, unit: "rocket", pattern: "rocketCurve", startXNorm: 0.5, param: -1 },
        { delay: 5.8, unit: "rocket", pattern: "rocketCurve", startXNorm: 0.78, param: 1 },
        { delay: 6.6, unit: "helicopter", pattern: "hoverOrbit", startXNorm: 0.4, param: 1 },
        { delay: 7.2, unit: "dive_bomber", pattern: "diveBomber", startXNorm: 0.7, param: -1 },
        { delay: 7.9, unit: "sailboat", pattern: "seaCruise", startXNorm: 0.45, param: 1 }
      ]
    };
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#07192d");
      const loadText = this.add.text(width * 0.5, height * 0.5, "LOADING ARCHIPELAGO...", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "18px",
        color: "#8be9fd"
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        loadText.setText(`LOADING ARCHIPELAGO... ${Math.round(val * 100)}%`);
      });
      this.load.image("ocean_tile", MISC_ASSETS.oceanTile);
      this.load.image("coral_island_1", MISC_ASSETS.coralIsland1);
      this.load.image("coral_island_2", MISC_ASSETS.coralIsland2);
      Object.keys(UNIT_SPECS).forEach((unit) => {
        const spec = UNIT_SPECS[unit];
        this.load.spritesheet(spec.key, spec.path, {
          frameWidth: spec.frameWidth,
          frameHeight: spec.frameHeight
        });
      });
      this.load.spritesheet(MISC_ASSETS.explosion.key, MISC_ASSETS.explosion.path, {
        frameWidth: MISC_ASSETS.explosion.frameWidth,
        frameHeight: MISC_ASSETS.explosion.frameHeight
      });
      this.load.spritesheet(MISC_ASSETS.powerupSpread.key, MISC_ASSETS.powerupSpread.path, {
        frameWidth: MISC_ASSETS.powerupSpread.frameWidth,
        frameHeight: MISC_ASSETS.powerupSpread.frameHeight
      });
      this.load.audio(AUDIO_KEYS.bgm, "assets/audio/bgm_skyward.wav");
      this.load.audio(AUDIO_KEYS.shoot, "assets/audio/shoot.wav");
      this.load.audio(AUDIO_KEYS.spreadShoot, "assets/audio/spread_shoot.wav");
      this.load.audio(AUDIO_KEYS.hit, "assets/audio/hit.wav");
      this.load.audio(AUDIO_KEYS.explosion, "assets/audio/explosion.wav");
      this.load.audio(AUDIO_KEYS.bossExplosion, "assets/audio/boss_explosion.wav");
      this.load.audio(AUDIO_KEYS.diveWarn, "assets/audio/dive_warn.wav");
      this.load.audio(AUDIO_KEYS.powerup, "assets/audio/powerup.wav");
      this.load.audio(AUDIO_KEYS.bossWarn, "assets/audio/boss_warn.wav");
      this.load.audio(AUDIO_KEYS.playerHit, "assets/audio/player_hit.wav");
    }
    create() {
      this.createProceduralFxTextures();
      this.createAnimations();
      const startNext = () => {
        this.scene.start("GameScene");
      };
      if (typeof document !== "undefined" && document.fonts?.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(startNext);
      } else {
        startNext();
      }
    }
    createProceduralFxTextures() {
      if (!this.textures.exists("player_bullet")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(1981023, 1);
        g.fillRect(0, 0, 8, 20);
        g.fillStyle(16755234, 1);
        g.fillRect(1, 1, 6, 18);
        g.fillStyle(16774557, 1);
        g.fillRect(2, 2, 4, 14);
        g.fillStyle(16777215, 1);
        g.fillRect(3, 3, 2, 8);
        g.generateTexture("player_bullet", 8, 20);
        g.destroy();
      }
      if (!this.textures.exists("spread_bullet")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(805486, 1);
        g.fillRect(0, 0, 10, 18);
        g.fillStyle(2282478, 1);
        g.fillRect(1, 1, 8, 16);
        g.fillStyle(14743546, 1);
        g.fillRect(3, 2, 4, 12);
        g.generateTexture("spread_bullet", 10, 18);
        g.destroy();
      }
      if (!this.textures.exists("enemy_bullet")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(4850692, 1);
        g.fillCircle(7, 7, 7);
        g.fillStyle(16726843, 1);
        g.fillCircle(7, 7, 5);
        g.fillStyle(16769154, 1);
        g.fillCircle(6, 6, 2.5);
        g.generateTexture("enemy_bullet", 14, 14);
        g.destroy();
      }
      if (!this.textures.exists("water_light_glow")) {
        const size = 128;
        const canvasTex = this.textures.createCanvas("water_light_glow", size, size);
        if (canvasTex) {
          const ctx = canvasTex.getContext();
          const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
          grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
          grad.addColorStop(0.35, "rgba(255, 230, 160, 0.55)");
          grad.addColorStop(0.7, "rgba(255, 160, 80, 0.18)");
          grad.addColorStop(1, "rgba(255, 120, 40, 0.0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, size, size);
          canvasTex.refresh();
        }
      }
      if (!this.textures.exists("sun_haze_grad")) {
        const w = 16;
        const h = 256;
        const canvasTex = this.textures.createCanvas("sun_haze_grad", w, h);
        if (canvasTex) {
          const ctx = canvasTex.getContext();
          const grad = ctx.createLinearGradient(0, 0, 0, h);
          grad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
          grad.addColorStop(0.45, "rgba(255, 255, 255, 0.35)");
          grad.addColorStop(1, "rgba(255, 255, 255, 0.0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
          canvasTex.refresh();
        }
      }
    }
    createAnimations() {
      if (!this.anims.exists("player_level")) {
        this.anims.create({
          key: "player_level",
          frames: this.anims.generateFrameNumbers("player_plane", { start: 0, end: 3 }),
          frameRate: 14,
          repeat: -1
        });
        this.anims.create({
          key: "player_bank_left",
          frames: this.anims.generateFrameNumbers("player_plane", { start: 4, end: 7 }),
          frameRate: 14,
          repeat: -1
        });
        this.anims.create({
          key: "player_bank_right",
          frames: this.anims.generateFrameNumbers("player_plane", { start: 8, end: 11 }),
          frameRate: 14,
          repeat: -1
        });
      }
      const loopUnits = [
        "fighter_jet",
        "biplane",
        "helicopter",
        "passenger_plane",
        "hot_air_balloon",
        "rocket",
        "ufo",
        "speedboat",
        "sailboat",
        "pirate_ship",
        "dive_bomber",
        "boss_dreadnought"
      ];
      for (const unit of loopUnits) {
        const animKey = `${unit}_loop`;
        if (!this.anims.exists(animKey)) {
          const spec = UNIT_SPECS[unit];
          this.anims.create({
            key: animKey,
            frames: this.anims.generateFrameNumbers(spec.key, { start: 0, end: spec.frameCount - 1 }),
            frameRate: spec.animFps ?? 10,
            repeat: -1
          });
        }
      }
      if (!this.anims.exists("submarine_surface")) {
        this.anims.create({
          key: "submarine_surface",
          frames: this.anims.generateFrameNumbers("submarine", { frames: [0, 1, 2, 3] }),
          frameRate: 6,
          repeat: 0
        });
        this.anims.create({
          key: "submarine_submerge",
          frames: this.anims.generateFrameNumbers("submarine", { frames: [3, 2, 1, 0] }),
          frameRate: 6,
          repeat: 0
        });
      }
      if (!this.anims.exists("explosion_anim")) {
        this.anims.create({
          key: "explosion_anim",
          frames: this.anims.generateFrameNumbers(MISC_ASSETS.explosion.key, { start: 0, end: 7 }),
          frameRate: MISC_ASSETS.explosion.fps,
          repeat: 0
        });
      }
      if (!this.anims.exists("powerup_spread_anim")) {
        this.anims.create({
          key: "powerup_spread_anim",
          frames: this.anims.generateFrameNumbers(MISC_ASSETS.powerupSpread.key, { start: 0, end: 3 }),
          frameRate: MISC_ASSETS.powerupSpread.fps,
          repeat: -1
        });
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var HIGH_SCORE_KEY = "skyward_archipelago_hi_v1";
  async function loadHighScore() {
    try {
      if (window.pillowfort?.storage?.getItem) {
        const val = await Promise.race([
          Promise.resolve(window.pillowfort.storage.getItem(HIGH_SCORE_KEY)),
          new Promise((resolve) => setTimeout(() => resolve(null), 350))
        ]);
        if (val != null) {
          const parsed = parseInt(val, 10);
          if (!Number.isNaN(parsed) && parsed > 0) return parsed;
        }
      }
    } catch {
    }
    try {
      const raw = window.localStorage.getItem(HIGH_SCORE_KEY);
      if (raw) {
        const parsed = parseInt(raw, 10);
        if (!Number.isNaN(parsed) && parsed > 0) return parsed;
      }
    } catch {
    }
    const mem = memoryStore.get(HIGH_SCORE_KEY);
    return mem ? parseInt(mem, 10) || 0 : 0;
  }
  function saveHighScore(score) {
    const str = String(Math.max(0, Math.floor(score)));
    memoryStore.set(HIGH_SCORE_KEY, str);
    try {
      if (window.pillowfort?.storage?.setItem) {
        void Promise.resolve(window.pillowfort.storage.setItem(HIGH_SCORE_KEY, str));
        return;
      }
    } catch {
    }
    try {
      window.localStorage.setItem(HIGH_SCORE_KEY, str);
    } catch {
    }
  }
  function pollHardwareGamepad() {
    const out = { moveX: 0, moveY: 0, fire: false, start: false };
    if (typeof navigator === "undefined" || !navigator.getGamepads) return out;
    try {
      const pads = navigator.getGamepads();
      for (let i = 0; i < pads.length; i++) {
        const pad = pads[i];
        if (!pad || !pad.connected) continue;
        const dead = 0.22;
        const ax0 = Math.abs(pad.axes[0] ?? 0) > dead ? pad.axes[0] ?? 0 : 0;
        const ax1 = Math.abs(pad.axes[1] ?? 0) > dead ? pad.axes[1] ?? 0 : 0;
        let dx = ax0;
        let dy = ax1;
        if (pad.buttons[14]?.pressed) dx -= 1;
        if (pad.buttons[15]?.pressed) dx += 1;
        if (pad.buttons[12]?.pressed) dy -= 1;
        if (pad.buttons[13]?.pressed) dy += 1;
        out.moveX = Math.max(-1, Math.min(1, dx));
        out.moveY = Math.max(-1, Math.min(1, dy));
        out.fire = Boolean(pad.buttons[0]?.pressed || pad.buttons[2]?.pressed || pad.buttons[7]?.pressed);
        out.start = Boolean(pad.buttons[9]?.pressed || pad.buttons[0]?.pressed);
        break;
      }
    } catch {
    }
    return out;
  }

  // src/systems/EnemyMovement.ts
  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }
  function easeInQuad(t) {
    return t * t;
  }
  function stepEnemyMovement(e, dt, worldW, worldH, playerX, playerY) {
    e.age += dt;
    const t = e.age;
    let x = e.sprite.x;
    let y = e.sprite.y;
    let triggerDiveWarn = false;
    let despawn = false;
    switch (e.pattern) {
      case "sineWeave": {
        const progress = t * 0.22;
        const ySpeedMod = 1 + 0.35 * Math.sin(t * 2.4);
        y = e.sprite.y + 115 * ySpeedMod * dt;
        const amp = Math.min(worldW * 0.24, 155) * e.param;
        x = e.startX + Math.sin(progress * Math.PI * 2.2) * amp;
        x = Math.max(44, Math.min(worldW - 44, x));
        if (y > worldH + 90) despawn = true;
        break;
      }
      case "bezierArc": {
        const duration = 5.4;
        const u = Math.min(1, t / duration);
        const eu = easeInOutSine(u);
        const p0x = e.startX;
        const p0y = -60;
        const p1x = e.startX + e.param * worldW * 0.55;
        const p1y = worldH * 0.32;
        const p2x = worldW - e.startX - e.param * worldW * 0.2;
        const p2y = worldH * 0.65;
        const p3x = worldW * (e.param > 0 ? 0.85 : 0.15);
        const p3y = worldH + 110;
        const inv = 1 - eu;
        x = inv * inv * inv * p0x + 3 * inv * inv * eu * p1x + 3 * inv * eu * eu * p2x + eu * eu * eu * p3x;
        y = inv * inv * inv * p0y + 3 * inv * inv * eu * p1y + 3 * inv * eu * eu * p2y + eu * eu * eu * p3y;
        if (u >= 1) despawn = true;
        break;
      }
      case "hoverOrbit": {
        const enterDur = 1.6;
        const stayDur = 7.5;
        const targetY = worldH * 0.26 + (e.param > 0 ? 0 : 48);
        if (t < enterDur) {
          const u = easeOutCubic(t / enterDur);
          y = -60 + (targetY + 60) * u;
          x = e.startX + Math.sin(u * Math.PI) * 55 * e.param;
        } else if (t < enterDur + stayDur) {
          const st = t - enterDur;
          const ampX = Math.min(worldW * 0.22, 130);
          x = e.startX + Math.sin(st * 1.35 * e.param) * ampX;
          y = targetY + Math.sin(st * 2.7) * 34;
        } else {
          const exitT = (t - enterDur - stayDur) / 2.2;
          const u = easeInQuad(Math.min(1, exitT));
          x = e.sprite.x + e.param * 95 * u * dt;
          y = e.sprite.y + 240 * u * dt;
          if (y > worldH + 90 || x < -90 || x > worldW + 90) despawn = true;
        }
        x = Math.max(48, Math.min(worldW - 48, x));
        break;
      }
      case "diveBomber": {
        if (!e.diveState) {
          e.diveState = "approach";
          e.diveTimer = 0;
        }
        e.diveTimer = (e.diveTimer ?? 0) + dt;
        if (e.diveState === "approach") {
          const dur = 1.45;
          const u = Math.min(1, e.diveTimer / dur);
          const eu = easeOutCubic(u);
          const perchY = worldH * 0.22;
          x = e.startX + Math.sin(eu * Math.PI * 0.85) * 70 * e.param;
          y = -60 + (perchY + 60) * eu;
          if (u >= 1) {
            e.diveState = "telegraph";
            e.diveTimer = 0;
            e.diveStartX = x;
            e.diveStartY = y;
            e.diveTargetX = playerX;
            e.diveTargetY = Math.min(worldH + 140, Math.max(playerY + 140, worldH * 0.85));
            triggerDiveWarn = true;
          }
        } else if (e.diveState === "telegraph") {
          const teleDur = 1.05;
          const u = Math.min(1, e.diveTimer / teleDur);
          if (u < 0.6) {
            e.diveTargetX = (e.diveTargetX ?? playerX) + (playerX - (e.diveTargetX ?? playerX)) * Math.min(1, dt * 5);
          }
          x = (e.diveStartX ?? e.startX) + Math.sin(e.diveTimer * 28) * 3;
          y = (e.diveStartY ?? worldH * 0.22) - Math.sin(u * Math.PI) * 14;
          if (u >= 1) {
            e.diveState = "diving";
            e.diveTimer = 0;
            e.diveStartX = x;
            e.diveStartY = y;
          }
        } else {
          const diveDur = 1.15;
          const u = Math.min(1.35, e.diveTimer / diveDur);
          const eu = easeInQuad(u);
          const sx = e.diveStartX ?? e.startX;
          const sy = e.diveStartY ?? worldH * 0.22;
          const tx = e.diveTargetX ?? sx;
          const ty = e.diveTargetY ?? worldH + 140;
          x = sx + (tx - sx) * eu + Math.sin(u * Math.PI) * 18 * e.param;
          y = sy + (ty - sy) * eu;
          if (y > worldH + 100 || x < -100 || x > worldW + 100) despawn = true;
        }
        break;
      }
      case "seaCruise": {
        const baseSpeed = e.unit === "speedboat" ? 92 : e.unit === "pirate_ship" ? 54 : 66;
        const swell = 1 + 0.22 * Math.sin(t * 1.9);
        y = e.sprite.y + baseSpeed * swell * dt;
        const amp = Math.min(worldW * 0.16, 105) * e.param;
        x = e.startX + Math.sin(t * 0.9) * amp;
        x = Math.max(76, Math.min(worldW - 76, x));
        if (y > worldH + 100) despawn = true;
        break;
      }
      case "submarineAmbush": {
        if (!e.subState) {
          e.subState = "submerged";
          e.subTimer = 0;
        }
        e.subTimer = (e.subTimer ?? 0) + dt;
        const driftY = e.subState === "surfaced" ? 28 : 68;
        y = e.sprite.y + driftY * dt;
        x = e.startX + Math.sin(t * 0.85) * 65 * e.param;
        x = Math.max(85, Math.min(worldW - 85, x));
        if (e.subState === "submerged" && y > worldH * 0.22) {
          e.subState = "surfacing";
          e.subTimer = 0;
          e.sprite.play("submarine_surface", true);
        } else if (e.subState === "surfacing" && e.subTimer >= 0.7) {
          e.subState = "surfaced";
          e.subTimer = 0;
          e.sprite.setFrame(3);
        } else if (e.subState === "surfaced" && e.subTimer >= 3.2) {
          e.subState = "submerging";
          e.subTimer = 0;
          e.sprite.play("submarine_submerge", true);
        } else if (e.subState === "submerging" && e.subTimer >= 0.7) {
          e.subState = "submerged";
          e.subTimer = 0;
          e.sprite.setFrame(0);
        }
        if (y > worldH + 110) despawn = true;
        break;
      }
      case "rocketCurve": {
        const accel = 1 + easeInQuad(Math.min(1, t / 2.2)) * 2.2;
        y = e.sprite.y + 125 * accel * dt;
        const sway = Math.cos(t * 2.6) * 140 * e.param;
        x = e.sprite.x + sway * dt;
        x = Math.max(36, Math.min(worldW - 36, x));
        if (y > worldH + 90) despawn = true;
        break;
      }
      case "allyEscort": {
        const speedMod = 1 + 0.2 * Math.sin(t * 1.5);
        y = e.sprite.y - 98 * speedMod * dt;
        x = e.startX + Math.sin(t * 1.1) * 75 * e.param;
        x = Math.max(70, Math.min(worldW - 70, x));
        if (y < -110) despawn = true;
        break;
      }
    }
    let rotation = e.sprite.rotation;
    const vx = x - e.prevX;
    const vy = y - e.prevY;
    if (e.unit === "hot_air_balloon" || e.unit === "ufo") {
      rotation = Math.sin(t * 2.5) * 0.1;
    } else if (e.pattern === "diveBomber" && e.diveState === "telegraph") {
      const dx = (e.diveTargetX ?? playerX) - x;
      const dy = (e.diveTargetY ?? playerY) - y;
      rotation = Math.atan2(dy, dx) + Math.PI * 0.5;
    } else if (e.unit === "helicopter") {
      const dx = playerX - x;
      const dy = playerY - y;
      const targetRot = Math.atan2(dy, dx) + Math.PI * 0.5;
      rotation = targetRot;
    } else if (vx * vx + vy * vy > 0.04) {
      rotation = Math.atan2(vy, vx) + Math.PI * 0.5;
    }
    e.prevX = x;
    e.prevY = y;
    return { x, y, rotation, triggerDiveWarn, despawn };
  }

  // src/systems/OceanLighting.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  function lerpColor(a, b, t) {
    const ar = a >> 16 & 255;
    const ag = a >> 8 & 255;
    const ab = a & 255;
    const br = b >> 16 & 255;
    const bg = b >> 8 & 255;
    const bb = b & 255;
    const r = Math.round(ar + (br - ar) * t);
    const g = Math.round(ag + (bg - ag) * t);
    const bl = Math.round(ab + (bb - ab) * t);
    return r << 16 | g << 8 | bl;
  }
  var OceanLightingSystem = class {
    scene;
    ocean;
    currentGfx;
    gradeRect;
    sunGlowImg;
    islands = [];
    currents = [];
    waterLights = [];
    width;
    height;
    scrollSpeed = 88;
    islandSpawnDist = 0;
    currentSpawnDist = 0;
    targetTime = "dawn";
    blendOceanTint = LIGHTING_PALETTES.dawn.oceanTint;
    blendIslandTint = LIGHTING_PALETTES.dawn.islandTint;
    blendGradeColor = LIGHTING_PALETTES.dawn.gradeColor;
    blendGradeAlpha = LIGHTING_PALETTES.dawn.gradeAlpha;
    blendSunColor = LIGHTING_PALETTES.dawn.sunGlowColor;
    blendSunAlpha = LIGHTING_PALETTES.dawn.sunGlowAlpha;
    blendLightBoost = LIGHTING_PALETTES.dawn.waterLightBoost;
    constructor(scene, width, height) {
      this.scene = scene;
      this.width = width;
      this.height = height;
      this.ocean = scene.add.tileSprite(0, 0, width, height, "ocean_tile").setOrigin(0, 0).setDepth(0).setTileScale(0.5, 0.5).setTint(this.blendOceanTint);
      this.currentGfx = scene.add.graphics().setDepth(2);
      this.gradeRect = scene.add.rectangle(width * 0.5, height * 0.5, width, height, this.blendGradeColor, this.blendGradeAlpha).setDepth(48).setBlendMode(import_phaser2.default.BlendModes.SCREEN);
      this.sunGlowImg = scene.add.image(width * 0.5, 0, "sun_haze_grad").setOrigin(0.5, 0).setDisplaySize(width, height * 0.52).setTint(this.blendSunColor).setAlpha(this.blendSunAlpha).setDepth(49).setBlendMode(import_phaser2.default.BlendModes.ADD);
      this.seedInitialArchipelago();
    }
    seedInitialArchipelago() {
      const positions = [
        { xNorm: 0.12, y: this.height * 0.22, key: "coral_island_1", scale: 0.44 },
        { xNorm: 0.88, y: this.height * 0.52, key: "coral_island_2", scale: 0.46 },
        { xNorm: 0.15, y: this.height * 0.82, key: "coral_island_2", scale: 0.42 }
      ];
      for (const p of positions) {
        this.spawnIslandAt(this.width * p.xNorm, p.y, p.key, p.scale);
      }
      this.spawnTidalCurrent(this.height * 0.36, 1);
    }
    setTimeOfDay(time) {
      this.targetTime = time;
    }
    resize(width, height) {
      this.width = width;
      this.height = height;
      this.ocean.setSize(width, height);
      this.gradeRect.setPosition(width * 0.5, height * 0.5).setSize(width, height);
      this.sunGlowImg.setPosition(width * 0.5, 0).setDisplaySize(width, height * 0.52);
    }
    spawnIslandAt(x, y, key, scale) {
      const sprite = this.scene.add.image(x, y, key).setDepth(3).setScale(scale).setAngle(import_phaser2.default.Math.Between(-25, 25)).setTint(this.blendIslandTint);
      this.islands.push({
        sprite,
        x,
        y,
        radius: 170 * scale
      });
    }
    spawnTidalCurrent(y, dir) {
      const direction = dir ?? (Math.random() < 0.5 ? -1 : 1);
      const channelWidth = Math.min(this.width * 0.72, 540);
      const channelCenterX = this.width * (0.35 + Math.random() * 0.3);
      this.currents.push({
        y,
        height: 120,
        direction,
        strength: 58,
        channelCenterX,
        channelWidth,
        phase: Math.random() * 100
      });
    }
    /**
     * Briefly illuminates the nearby ocean water underneath muzzle flashes and explosions.
     */
    flashWaterLight(x, y, radius = 70, color = 16755268, durationMs = 180) {
      if (this.waterLights.length > 28) {
        const oldest = this.waterLights.shift();
        oldest?.sprite.destroy();
      }
      const baseScale = radius / 64;
      const sprite = this.scene.add.image(x, y, "water_light_glow").setDepth(4).setTint(color).setBlendMode(import_phaser2.default.BlendModes.ADD).setScale(baseScale * 0.65).setAlpha(0.75 * this.blendLightBoost);
      this.waterLights.push({
        sprite,
        age: 0,
        duration: durationMs / 1e3,
        startScale: baseScale * 0.65,
        endScale: baseScale * 1.45,
        baseAlpha: 0.75 * this.blendLightBoost
      });
    }
    /**
     * Returns sideways tidal current push (px/sec) at player's position.
     */
    getTidalPushX(px, py) {
      let push = 0;
      for (const c of this.currents) {
        const dy = Math.abs(py - c.y);
        if (dy < c.height * 0.5) {
          const dx = Math.abs(px - c.channelCenterX);
          if (dx < c.channelWidth * 0.55) {
            const falloff = 1 - dy / (c.height * 0.5);
            push += c.direction * c.strength * (0.45 + 0.55 * falloff);
          }
        }
      }
      return push;
    }
    getIslands() {
      return this.islands;
    }
    update(dt) {
      const dy = this.scrollSpeed * dt;
      this.ocean.tilePositionY -= dy;
      const target = LIGHTING_PALETTES[this.targetTime];
      const lerpT = Math.min(1, dt * 1.6);
      this.blendOceanTint = lerpColor(this.blendOceanTint, target.oceanTint, lerpT);
      this.blendIslandTint = lerpColor(this.blendIslandTint, target.islandTint, lerpT);
      this.blendGradeColor = lerpColor(this.blendGradeColor, target.gradeColor, lerpT);
      this.blendGradeAlpha += (target.gradeAlpha - this.blendGradeAlpha) * lerpT;
      this.blendSunColor = lerpColor(this.blendSunColor, target.sunGlowColor, lerpT);
      this.blendSunAlpha += (target.sunGlowAlpha - this.blendSunAlpha) * lerpT;
      this.blendLightBoost += (target.waterLightBoost - this.blendLightBoost) * lerpT;
      this.ocean.setTint(this.blendOceanTint);
      this.gradeRect.setFillStyle(this.blendGradeColor, this.blendGradeAlpha);
      this.sunGlowImg.setTint(this.blendSunColor).setAlpha(this.blendSunAlpha);
      this.islandSpawnDist += dy;
      if (this.islandSpawnDist >= 260) {
        this.islandSpawnDist = 0;
        const side = Math.random() < 0.5 ? "left" : "right";
        const x = side === "left" ? this.width * (0.06 + Math.random() * 0.14) : this.width * (0.8 + Math.random() * 0.14);
        const key = Math.random() < 0.55 ? "coral_island_1" : "coral_island_2";
        const scale = 0.36 + Math.random() * 0.16;
        this.spawnIslandAt(x, -160, key, scale);
        if (Math.random() < 0.42) {
          const oppX = side === "left" ? this.width * (0.82 + Math.random() * 0.12) : this.width * (0.06 + Math.random() * 0.12);
          this.spawnIslandAt(oppX, -210, "coral_island_2", 0.34 + Math.random() * 0.1);
        }
      }
      for (let i = this.islands.length - 1; i >= 0; i--) {
        const isl = this.islands[i];
        isl.y += dy;
        isl.sprite.setPosition(isl.x, isl.y).setTint(this.blendIslandTint);
        if (isl.y > this.height + 220) {
          isl.sprite.destroy();
          this.islands.splice(i, 1);
        }
      }
      this.currentSpawnDist += dy;
      if (this.currentSpawnDist >= 460) {
        this.currentSpawnDist = 0;
        this.spawnTidalCurrent(-90);
      }
      this.currentGfx.clear();
      for (let i = this.currents.length - 1; i >= 0; i--) {
        const c = this.currents[i];
        c.y += dy;
        c.phase += dt * 115 * c.direction;
        if (c.y > this.height + 160) {
          this.currents.splice(i, 1);
          continue;
        }
        const left = Math.max(0, c.channelCenterX - c.channelWidth * 0.5);
        const right = Math.min(this.width, c.channelCenterX + c.channelWidth * 0.5);
        const w = right - left;
        const top = c.y - c.height * 0.5;
        this.currentGfx.fillStyle(2286544, 0.2);
        this.currentGfx.fillRoundedRect(left, top, w, c.height, 28);
        this.currentGfx.fillStyle(6619119, 0.14);
        this.currentGfx.fillRoundedRect(left + 14, top + 14, Math.max(20, w - 28), c.height - 28, 20);
        this.currentGfx.lineStyle(2, 13172735, 0.45);
        const spacing = 56;
        const offset = (c.phase % spacing + spacing) % spacing;
        for (let row = 0; row < 3; row++) {
          const sy = top + 24 + row * 36;
          for (let sx = left + offset; sx < right - 24; sx += spacing) {
            this.currentGfx.beginPath();
            this.currentGfx.moveTo(sx, sy);
            this.currentGfx.lineTo(sx + 22 * c.direction, sy);
            this.currentGfx.lineTo(sx + 15 * c.direction, sy - 5);
            this.currentGfx.moveTo(sx + 22 * c.direction, sy);
            this.currentGfx.lineTo(sx + 15 * c.direction, sy + 5);
            this.currentGfx.strokePath();
          }
        }
      }
      for (let i = this.waterLights.length - 1; i >= 0; i--) {
        const wl = this.waterLights[i];
        wl.age += dt;
        const t = wl.age / wl.duration;
        if (t >= 1) {
          wl.sprite.destroy();
          this.waterLights.splice(i, 1);
        } else {
          const easeOut = 1 - (1 - t) * (1 - t);
          wl.sprite.setScale(wl.startScale + (wl.endScale - wl.startScale) * easeOut);
          wl.sprite.setAlpha(wl.baseAlpha * (1 - t));
        }
      }
    }
    destroy() {
      for (const isl of this.islands) isl.sprite.destroy();
      for (const wl of this.waterLights) wl.sprite.destroy();
      this.islands = [];
      this.currents = [];
      this.waterLights = [];
    }
  };

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser3.default.Scene {
    // Core systems
    ocean;
    audio;
    telegraphGfx;
    muzzleGfx;
    // Game state
    screen = "title";
    score = 0;
    highScore = 0;
    lives = 3;
    wave = 1;
    timeOfDay = "dawn";
    spreadLevel = 1;
    // 1 = Twin Vulcan, 2 = 3-way Spread, 3 = 5-way Spread, 4 = 7-way Spread
    autoFire = true;
    paused = false;
    // Player state
    player;
    playerVx = 0;
    playerVy = 0;
    playerBank = "level";
    fireCooldown = 0;
    invulnTimer = 0;
    muzzleFlashTimer = 0;
    tidalPushX = 0;
    // Entities
    nextEnemyId = 1;
    enemies = [];
    bullets = [];
    powerUps = [];
    boss = null;
    // Wave scheduler
    currentWaveDef = null;
    waveTimer = 0;
    pendingSpawns = [];
    waveClearDelay = 0;
    bossWarnTimer = 0;
    // Input
    cursors;
    keys;
    pointerDown = false;
    pointerTargetX = 0;
    pointerTargetY = 0;
    lastGamepadStart = false;
    // HUD & overlays (all in-canvas, scrollFactor 0)
    hudContainer;
    scoreText;
    hiText;
    livesText;
    spreadText;
    waveText;
    timeBadgeText;
    autoFireBtn;
    muteBtn;
    tidalIndicator;
    // Boss HP bar
    bossBarBg;
    bossBarFill;
    bossBarLabel;
    // Banner & overlays
    bannerText;
    bannerSubText;
    bannerTimer = 0;
    titleOverlay;
    gameOverOverlay;
    gameOverStatsText;
    // Resize handler reference for clean teardown
    boundResizeHandler;
    constructor() {
      super({ key: "GameScene" });
    }
    init() {
      this.screen = "title";
      this.score = 0;
      this.lives = 3;
      this.wave = 1;
      this.timeOfDay = "dawn";
      this.spreadLevel = 1;
      this.autoFire = true;
      this.paused = false;
      this.playerVx = 0;
      this.playerVy = 0;
      this.playerBank = "level";
      this.fireCooldown = 0;
      this.invulnTimer = 0;
      this.muzzleFlashTimer = 0;
      this.tidalPushX = 0;
      this.enemies = [];
      this.bullets = [];
      this.powerUps = [];
      this.boss = null;
      this.currentWaveDef = null;
      this.pendingSpawns = [];
      this.waveTimer = 0;
      this.waveClearDelay = 0;
      this.bossWarnTimer = 0;
      this.bannerTimer = 0;
      this.pointerDown = false;
    }
    create() {
      const { width, height } = this.scale;
      this.ocean = new OceanLightingSystem(this, width, height);
      this.audio = new AudioManager(this);
      this.telegraphGfx = this.add.graphics().setDepth(28);
      this.muzzleGfx = this.add.graphics().setDepth(32);
      const pScale = getUnitScale("player_plane");
      this.player = this.add.sprite(width * 0.5, height * 0.78, "player_plane", 0).setScale(pScale).setDepth(30).play("player_level");
      this.setupInput();
      this.createHud();
      this.createTitleOverlay();
      this.createGameOverOverlay();
      this.layoutUI(width, height);
      loadHighScore().then((hi) => {
        if (hi > this.highScore) {
          this.highScore = hi;
          this.refreshHudText();
        }
      });
      this.boundResizeHandler = (gameSize) => {
        this.handleResize(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResizeHandler);
      this.events.once(import_phaser3.default.Scenes.Events.SHUTDOWN, () => {
        if (this.boundResizeHandler) {
          this.scale.off("resize", this.boundResizeHandler);
          this.boundResizeHandler = void 0;
        }
        this.ocean.destroy();
        this.audio.destroy();
      });
      this.registerWindowHandle();
    }
    setupInput() {
      const kb = this.input.keyboard;
      if (kb) {
        this.cursors = kb.createCursorKeys();
        this.keys = {
          W: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.W),
          A: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.A),
          S: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.S),
          D: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.D),
          SPACE: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.SPACE),
          Z: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.Z),
          J: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.J),
          F: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.F),
          ENTER: kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.ENTER)
        };
        kb.on("keydown-F", () => {
          if (this.screen === "playing") {
            this.toggleAutoFire();
          }
        });
        kb.on("keydown-M", () => {
          this.toggleMute();
        });
        kb.on("keydown-SPACE", () => {
          if (this.screen === "title" || this.screen === "gameover") {
            this.startNewGame();
          }
        });
        kb.on("keydown-ENTER", () => {
          if (this.screen === "title" || this.screen === "gameover") {
            this.startNewGame();
          }
        });
      }
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlockAndStartBgm();
        if (this.screen === "playing" && pointer.y > 68) {
          this.pointerDown = true;
          this.pointerTargetX = pointer.x;
          this.pointerTargetY = pointer.y - 36;
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.pointerDown && this.screen === "playing") {
          this.pointerTargetX = pointer.x;
          this.pointerTargetY = pointer.y - 36;
        }
      });
      this.input.on("pointerup", () => {
        this.pointerDown = false;
      });
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(60);
      const plateStyle = {
        fontFamily: "Silkscreen, monospace",
        fontSize: "15px",
        color: "#f8fafc",
        backgroundColor: "#07192dcc",
        padding: { x: 8, y: 4 },
        stroke: "#020617",
        strokeThickness: 3
      };
      this.scoreText = this.add.text(16, 14, "SCORE 000000", plateStyle).setOrigin(0, 0);
      this.hiText = this.add.text(16, 40, "HI 000000", { ...plateStyle, fontSize: "12px", color: "#fde047" }).setOrigin(0, 0);
      this.livesText = this.add.text(16, 66, "LIVES \u2665\u2665\u2665", { ...plateStyle, fontSize: "14px", color: "#fb7185" }).setOrigin(0, 0);
      this.spreadText = this.add.text(16, 92, "SPREAD LV.1", { ...plateStyle, fontSize: "12px", color: "#7dd3fc" }).setOrigin(0, 0);
      this.waveText = this.add.text(0, 14, "WAVE 1", { ...plateStyle, fontSize: "16px", color: "#ffffff" }).setOrigin(0.5, 0);
      this.timeBadgeText = this.add.text(0, 42, "DAWN", { ...plateStyle, fontSize: "11px", color: "#fdba74" }).setOrigin(0.5, 0);
      this.tidalIndicator = this.add.text(0, 66, "", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        color: "#5eead4",
        backgroundColor: "#042f2ecc",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5, 0).setVisible(false);
      this.autoFireBtn = this.add.text(0, 14, "AUTO: ON [F]", {
        ...plateStyle,
        fontSize: "12px",
        color: "#86efac"
      }).setOrigin(1, 0).setInteractive({ useHandCursor: true }).on("pointerdown", (_p, _x, _y, ev) => {
        ev.stopPropagation();
        this.toggleAutoFire();
      });
      this.muteBtn = this.add.text(0, 42, "SFX: ON [M]", {
        ...plateStyle,
        fontSize: "12px",
        color: "#cbd5e1"
      }).setOrigin(1, 0).setInteractive({ useHandCursor: true }).on("pointerdown", (_p, _x, _y, ev) => {
        ev.stopPropagation();
        this.toggleMute();
      });
      this.bossBarBg = this.add.rectangle(0, 74, 280, 16, 1968660, 0.9).setStrokeStyle(2, 16007006).setVisible(false);
      this.bossBarFill = this.add.rectangle(0, 74, 274, 10, 16007006, 1).setOrigin(0, 0.5).setVisible(false);
      this.bossBarLabel = this.add.text(0, 90, "SKY-DREADNOUGHT", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "11px",
        color: "#fda4af",
        stroke: "#020617",
        strokeThickness: 3
      }).setOrigin(0.5, 0).setVisible(false);
      this.bannerText = this.add.text(0, 0, "", {
        fontFamily: "PressStart2P, Silkscreen, monospace",
        fontSize: "24px",
        color: "#fef08a",
        stroke: "#07192d",
        strokeThickness: 6,
        align: "center"
      }).setOrigin(0.5).setVisible(false);
      this.bannerSubText = this.add.text(0, 0, "", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "14px",
        color: "#e0f2fe",
        backgroundColor: "#07192dcc",
        padding: { x: 10, y: 4 },
        align: "center"
      }).setOrigin(0.5).setVisible(false);
      this.hudContainer.add([
        this.scoreText,
        this.hiText,
        this.livesText,
        this.spreadText,
        this.waveText,
        this.timeBadgeText,
        this.tidalIndicator,
        this.autoFireBtn,
        this.muteBtn,
        this.bossBarBg,
        this.bossBarFill,
        this.bossBarLabel,
        this.bannerText,
        this.bannerSubText
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.hudContainer.setVisible(false);
    }
    createTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(70);
      const backing = this.add.rectangle(0, 0, 560, 320, 398633, 0.78).setStrokeStyle(3, 3718648);
      const titleMain = this.add.text(0, -104, "SKYWARD\nARCHIPELAGO", {
        fontFamily: "PressStart2P, Silkscreen, monospace",
        fontSize: "30px",
        color: "#fef08a",
        stroke: "#0c2444",
        strokeThickness: 6,
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5);
      const subtitle = this.add.text(0, -26, "CORAL ATOLL VERTICAL SHOOT-'EM-UP", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "13px",
        color: "#7dd3fc",
        align: "center"
      }).setOrigin(0.5);
      const btnBg = this.add.rectangle(0, 38, 250, 52, 15357964, 1).setStrokeStyle(3, 16707722).setInteractive({ useHandCursor: true });
      const btnLabel = this.add.text(0, 38, "LAUNCH SORTIE", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "18px",
        color: "#ffffff",
        stroke: "#431407",
        strokeThickness: 4
      }).setOrigin(0.5);
      btnBg.on("pointerover", () => btnBg.setFillStyle(16347926, 1));
      btnBg.on("pointerout", () => btnBg.setFillStyle(15357964, 1));
      btnBg.on("pointerdown", () => {
        this.startNewGame();
      });
      const controls = this.add.text(
        0,
        108,
        "MOVE: WASD / ARROWS  \u2022  FIRE: SPACE / Z / J  \u2022  AUTO-FIRE: F\nCOLLECT [S] FOR SPREAD SHOT  \u2022  BOSS EVERY 5 WAVES",
        {
          fontFamily: "Silkscreen, monospace",
          fontSize: "11px",
          color: "#cbd5e1",
          align: "center",
          lineSpacing: 6
        }
      ).setOrigin(0.5);
      this.titleOverlay.add([backing, titleMain, subtitle, btnBg, btnLabel, controls]);
      this.titleOverlay.setScrollFactor(0, 0, true);
    }
    createGameOverOverlay() {
      this.gameOverOverlay = this.add.container(0, 0).setDepth(75).setVisible(false);
      const backing = this.add.rectangle(0, 0, 440, 270, 1444119, 0.88).setStrokeStyle(3, 16007006);
      const heading = this.add.text(0, -88, "MISSION FAILED", {
        fontFamily: "PressStart2P, Silkscreen, monospace",
        fontSize: "24px",
        color: "#fb7185",
        stroke: "#2e0814",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.gameOverStatsText = this.add.text(0, -18, "SCORE: 0\nWAVE REACHED: 1\nHIGH SCORE: 0", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "15px",
        color: "#f8fafc",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5);
      const retryBg = this.add.rectangle(0, 74, 230, 48, 165063, 1).setStrokeStyle(3, 8246268).setInteractive({ useHandCursor: true });
      const retryLabel = this.add.text(0, 74, "FLY AGAIN", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "18px",
        color: "#ffffff",
        stroke: "#082f49",
        strokeThickness: 4
      }).setOrigin(0.5);
      retryBg.on("pointerover", () => retryBg.setFillStyle(959977, 1));
      retryBg.on("pointerout", () => retryBg.setFillStyle(165063, 1));
      retryBg.on("pointerdown", () => {
        this.startNewGame();
      });
      this.gameOverOverlay.add([backing, heading, this.gameOverStatsText, retryBg, retryLabel]);
      this.gameOverOverlay.setScrollFactor(0, 0, true);
    }
    layoutUI(width, height) {
      const pad = 16;
      const compact = width < 640;
      this.scoreText.setPosition(pad, 12).setFontSize(compact ? "13px" : "15px");
      this.hiText.setPosition(pad, compact ? 36 : 38);
      this.livesText.setPosition(pad, compact ? 58 : 62);
      this.spreadText.setPosition(pad, compact ? 82 : 88);
      this.waveText.setPosition(width * 0.5, 12).setFontSize(compact ? "14px" : "16px");
      this.timeBadgeText.setPosition(width * 0.5, 38);
      this.tidalIndicator.setPosition(width * 0.5, 62);
      this.autoFireBtn.setPosition(width - pad, 12);
      this.muteBtn.setPosition(width - pad, 38);
      const barW = Math.min(280, width - 220);
      this.bossBarBg.setPosition(width * 0.5, 72).setSize(barW, 16);
      this.bossBarFill.setPosition(width * 0.5 - barW * 0.5 + 3, 72);
      this.bossBarLabel.setPosition(width * 0.5, 86);
      this.bannerText.setPosition(width * 0.5, height * 0.36);
      this.bannerSubText.setPosition(width * 0.5, height * 0.36 + 38);
      const titleScale = Math.min(1, (width - 32) / 580);
      this.titleOverlay.setPosition(width * 0.5, height * 0.44).setScale(titleScale);
      this.gameOverOverlay.setPosition(width * 0.5, height * 0.48).setScale(Math.min(1, (width - 32) / 460));
    }
    handleResize(width, height) {
      this.ocean.resize(width, height);
      this.layoutUI(width, height);
      if (this.player) {
        this.player.x = import_phaser3.default.Math.Clamp(this.player.x, 36, width - 36);
        this.player.y = import_phaser3.default.Math.Clamp(this.player.y, 80, height - 42);
      }
    }
    startNewGame() {
      this.audio.unlockAndStartBgm();
      this.clearAllCombatEntities();
      this.screen = "playing";
      this.score = 0;
      this.lives = 3;
      this.wave = 1;
      this.spreadLevel = 1;
      this.invulnTimer = 1.6;
      this.fireCooldown = 0;
      this.playerVx = 0;
      this.playerVy = 0;
      this.playerBank = "level";
      const { width, height } = this.scale;
      this.player.setPosition(width * 0.5, height * 0.8).setVisible(true).setAlpha(1).clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY).play("player_level", true);
      this.titleOverlay.setVisible(false);
      this.gameOverOverlay.setVisible(false);
      this.hudContainer.setVisible(true);
      this.beginWave(1);
      this.refreshHudText();
    }
    clearAllCombatEntities() {
      for (const e of this.enemies) e.sprite.destroy();
      for (const b of this.bullets) b.sprite.destroy();
      for (const p of this.powerUps) p.sprite.destroy();
      if (this.boss) {
        this.boss.sprite.destroy();
        this.boss = null;
      }
      this.enemies = [];
      this.bullets = [];
      this.powerUps = [];
      this.telegraphGfx.clear();
      this.muzzleGfx.clear();
      this.setBossBarVisible(false);
    }
    beginWave(waveNum) {
      this.wave = waveNum;
      const def = buildWaveDefinition(waveNum);
      this.currentWaveDef = def;
      this.pendingSpawns = def.spawns.map((s) => ({ ...s }));
      this.waveTimer = 0;
      this.waveClearDelay = 0;
      this.timeOfDay = getTimeOfDayForWave(waveNum);
      this.ocean.setTimeOfDay(this.timeOfDay);
      if (def.isBossWave) {
        this.bossWarnTimer = 2;
        this.showBanner("WARNING: BOSS APPROACHING", def.title, 2.4, "#fb7185");
        this.audio.playSfx(AUDIO_KEYS.bossWarn, 0.55, 0.02);
      } else {
        const todLabel = LIGHTING_PALETTES[this.timeOfDay].label;
        this.showBanner(`WAVE ${waveNum}`, `${def.title}  \u2022  ${todLabel}`, 2.1, "#fef08a");
      }
      this.refreshHudText();
    }
    showBanner(title, subtitle, duration, color = "#fef08a") {
      this.bannerText.setText(title).setColor(color).setVisible(true);
      this.bannerSubText.setText(subtitle).setVisible(Boolean(subtitle));
      this.bannerTimer = duration;
    }
    setBossBarVisible(visible) {
      this.bossBarBg.setVisible(visible);
      this.bossBarFill.setVisible(visible);
      this.bossBarLabel.setVisible(visible);
    }
    toggleAutoFire() {
      this.autoFire = !this.autoFire;
      this.refreshHudText();
    }
    toggleMute() {
      this.audio.toggleMute();
      this.refreshHudText();
    }
    refreshHudText() {
      this.scoreText.setText(`SCORE ${String(this.score).padStart(6, "0")}`);
      this.hiText.setText(`HI ${String(this.highScore).padStart(6, "0")}`);
      const hearts = "\u2665".repeat(Math.max(0, this.lives));
      this.livesText.setText(`LIVES ${hearts || "---"}`);
      this.spreadText.setText(
        this.spreadLevel >= 4 ? "SPREAD MAX" : `SPREAD LV.${this.spreadLevel}`
      );
      this.waveText.setText(`WAVE ${this.wave}`);
      const pal = LIGHTING_PALETTES[this.timeOfDay];
      this.timeBadgeText.setText(pal.label);
      this.autoFireBtn.setText(this.autoFire ? "AUTO: ON [F]" : "AUTO: OFF [F]").setColor(this.autoFire ? "#86efac" : "#f87171");
      this.muteBtn.setText(this.audio.muted ? "SFX: OFF [M]" : "SFX: ON [M]").setColor(this.audio.muted ? "#f87171" : "#cbd5e1");
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      const { width, height } = this.scale;
      this.ocean.update(dt);
      const gp = pollHardwareGamepad();
      if (gp.start && !this.lastGamepadStart && (this.screen === "title" || this.screen === "gameover")) {
        this.startNewGame();
      }
      this.lastGamepadStart = gp.start;
      if (this.screen === "title") {
        const t = this.time.now * 1e-3;
        this.player.x = width * 0.5 + Math.sin(t * 1.1) * 70;
        this.player.y = height * 0.78 + Math.cos(t * 1.6) * 12;
        const vx = Math.cos(t * 1.1) * 70;
        this.applyPlayerBanking(vx, dt);
        return;
      }
      if (this.screen !== "playing") {
        return;
      }
      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) {
          this.bannerText.setVisible(false);
          this.bannerSubText.setVisible(false);
        }
      }
      this.updatePlayer(dt, width, height, gp);
      this.updateWaveSpawner(dt, width);
      this.updateEnemies(dt, width, height);
      this.updateBoss(dt, width, height);
      this.updateBullets(dt, width, height);
      this.updatePowerUps(dt, height);
    }
    updatePlayer(dt, width, height, gp) {
      let moveX = gp.moveX;
      let moveY = gp.moveY;
      if (this.cursors?.left.isDown || this.keys?.A.isDown) moveX -= 1;
      if (this.cursors?.right.isDown || this.keys?.D.isDown) moveX += 1;
      if (this.cursors?.up.isDown || this.keys?.W.isDown) moveY -= 1;
      if (this.cursors?.down.isDown || this.keys?.S.isDown) moveY += 1;
      if (this.pointerDown) {
        const dx = this.pointerTargetX - this.player.x;
        const dy = this.pointerTargetY - this.player.y;
        if (Math.hypot(dx, dy) > 8) {
          moveX = import_phaser3.default.Math.Clamp(dx / 38, -1, 1);
          moveY = import_phaser3.default.Math.Clamp(dy / 38, -1, 1);
        }
      }
      const len = Math.hypot(moveX, moveY);
      if (len > 1) {
        moveX /= len;
        moveY /= len;
      }
      const speed = 330;
      const targetVx = moveX * speed;
      const targetVy = moveY * speed;
      const accel = Math.min(1, dt * 16);
      this.playerVx += (targetVx - this.playerVx) * accel;
      this.playerVy += (targetVy - this.playerVy) * accel;
      this.tidalPushX = this.ocean.getTidalPushX(this.player.x, this.player.y);
      if (Math.abs(this.tidalPushX) > 12) {
        const arrow = this.tidalPushX > 0 ? "TIDAL CURRENT >>>" : "<<< TIDAL CURRENT";
        this.tidalIndicator.setText(arrow).setVisible(true);
      } else {
        this.tidalIndicator.setVisible(false);
      }
      this.player.x = import_phaser3.default.Math.Clamp(
        this.player.x + (this.playerVx + this.tidalPushX) * dt,
        34,
        width - 34
      );
      this.player.y = import_phaser3.default.Math.Clamp(
        this.player.y + this.playerVy * dt,
        74,
        height - 38
      );
      this.applyPlayerBanking(this.playerVx, dt);
      if (this.invulnTimer > 0) {
        this.invulnTimer -= dt;
        this.player.setAlpha(Math.floor(this.invulnTimer * 18) % 2 === 0 ? 0.35 : 1);
        if (this.invulnTimer <= 0) {
          this.player.setAlpha(1);
        }
      }
      this.muzzleGfx.clear();
      if (this.muzzleFlashTimer > 0) {
        this.muzzleFlashTimer -= dt;
        const a = Math.max(0, this.muzzleFlashTimer / 0.065);
        this.muzzleGfx.fillStyle(16774557, a * 0.9);
        this.muzzleGfx.fillCircle(this.player.x - 10, this.player.y - 26, 7 * a);
        this.muzzleGfx.fillCircle(this.player.x + 10, this.player.y - 26, 7 * a);
        this.muzzleGfx.fillStyle(16777215, a);
        this.muzzleGfx.fillCircle(this.player.x, this.player.y - 30, 5 * a);
      }
      this.fireCooldown = Math.max(0, this.fireCooldown - dt);
      const manualFire = this.keys?.SPACE.isDown || this.keys?.Z.isDown || this.keys?.J.isDown || gp.fire || this.pointerDown;
      if ((this.autoFire || manualFire) && this.fireCooldown <= 0) {
        this.firePlayerWeapon();
      }
    }
    applyPlayerBanking(vx, dt) {
      const baseScale = getUnitScale("player_plane");
      let nextBank = "level";
      if (vx < -55) nextBank = "left";
      else if (vx > 55) nextBank = "right";
      if (nextBank !== this.playerBank) {
        this.playerBank = nextBank;
        const anim = nextBank === "left" ? "player_bank_left" : nextBank === "right" ? "player_bank_right" : "player_level";
        this.player.play(anim, true);
      }
      const bankRatio = import_phaser3.default.Math.Clamp(vx / 330, -1, 1);
      const targetScaleX = baseScale * (1 - Math.abs(bankRatio) * 0.18);
      const targetAngle = bankRatio * 10;
      this.player.scaleX += (targetScaleX - this.player.scaleX) * Math.min(1, dt * 14);
      this.player.scaleY = baseScale;
      this.player.angle += (targetAngle - this.player.angle) * Math.min(1, dt * 14);
    }
    firePlayerWeapon() {
      const isSpread = this.spreadLevel > 1;
      this.fireCooldown = this.spreadLevel >= 4 ? 0.145 : 0.16;
      this.muzzleFlashTimer = 0.065;
      const px = this.player.x;
      const py = this.player.y - 24;
      const speed = 640;
      if (this.spreadLevel === 1) {
        this.spawnBullet(px - 10, py, 0, -speed, 1, true, "player_bullet");
        this.spawnBullet(px + 10, py, 0, -speed, 1, true, "player_bullet");
      } else if (this.spreadLevel === 2) {
        const angles = [-0.22, 0, 0.22];
        for (const a of angles) {
          this.spawnBullet(
            px + Math.sin(a) * 14,
            py,
            Math.sin(a) * speed,
            -Math.cos(a) * speed,
            1,
            true,
            "spread_bullet"
          );
        }
      } else if (this.spreadLevel === 3) {
        const angles = [-0.36, -0.18, 0, 0.18, 0.36];
        for (const a of angles) {
          this.spawnBullet(
            px + Math.sin(a) * 14,
            py,
            Math.sin(a) * speed,
            -Math.cos(a) * speed,
            1,
            true,
            "spread_bullet"
          );
        }
      } else {
        const angles = [-0.46, -0.3, -0.15, 0, 0.15, 0.3, 0.46];
        for (const a of angles) {
          this.spawnBullet(
            px + Math.sin(a) * 14,
            py,
            Math.sin(a) * speed,
            -Math.cos(a) * speed,
            1.15,
            true,
            "spread_bullet"
          );
        }
      }
      this.ocean.flashWaterLight(
        px,
        py - 6,
        isSpread ? 82 : 64,
        isSpread ? 6809849 : 16764006,
        110
      );
      this.audio.playShoot(isSpread);
    }
    spawnBullet(x, y, vx, vy, damage, fromPlayer, texture) {
      const sprite = this.add.image(x, y, texture).setDepth(fromPlayer ? 26 : 34);
      if (fromPlayer) {
        sprite.rotation = Math.atan2(vy, vx) + Math.PI * 0.5;
      }
      this.bullets.push({ sprite, vx, vy, damage, fromPlayer });
    }
    updateWaveSpawner(dt, width) {
      if (!this.currentWaveDef) return;
      this.waveTimer += dt;
      while (this.pendingSpawns.length > 0 && this.waveTimer >= this.pendingSpawns[0].delay) {
        const entry = this.pendingSpawns.shift();
        this.spawnEnemy(entry, width);
      }
      if (this.currentWaveDef.isBossWave && !this.boss && this.bossWarnTimer > 0) {
        this.bossWarnTimer -= dt;
        if (this.bossWarnTimer <= 0) {
          this.spawnBoss(width);
        }
      }
      const hostilesRemaining = this.enemies.filter((e) => !e.isAlly).length;
      const waveFinished = this.pendingSpawns.length === 0 && hostilesRemaining === 0 && !this.boss && this.bossWarnTimer <= 0;
      if (waveFinished) {
        this.waveClearDelay += dt;
        if (this.waveClearDelay >= 1.35) {
          this.beginWave(this.wave + 1);
        }
      }
    }
    spawnEnemy(entry, width) {
      const spec = UNIT_SPECS[entry.unit];
      const startX = import_phaser3.default.Math.Clamp(width * entry.startXNorm, 54, width - 54);
      const startY = entry.pattern === "allyEscort" ? this.scale.height + 70 : -65;
      const depth = spec.isSea ? 10 : spec.isAlly ? 24 : 20;
      const sprite = this.add.sprite(startX, startY, spec.key, 0).setScale(getUnitScale(entry.unit)).setDepth(depth);
      if (entry.unit === "submarine") {
        sprite.setFrame(0);
      } else {
        sprite.play(`${entry.unit}_loop`);
      }
      const hpScale = 1 + Math.floor((this.wave - 1) / 5) * 0.45;
      const hp = Math.max(1, Math.round(spec.hp * hpScale));
      const initialFireTimer = this.wave === 1 ? 1.65 + Math.random() * 1.25 : this.wave === 2 ? 1.4 + Math.random() * 1.15 : 0.9 + Math.random() * 1.1;
      this.enemies.push({
        id: this.nextEnemyId++,
        unit: entry.unit,
        pattern: entry.pattern,
        sprite,
        hp,
        maxHp: hp,
        age: 0,
        startX,
        startY,
        param: entry.param ?? 1,
        prevX: startX,
        prevY: startY,
        fireTimer: initialFireTimer,
        isSea: Boolean(spec.isSea),
        isAlly: Boolean(spec.isAlly),
        hitFlashTimer: 0
      });
    }
    spawnBoss(width) {
      const spec = UNIT_SPECS.boss_dreadnought;
      const bossTier = Math.max(1, Math.floor(this.wave / 5));
      const maxHp = Math.round(spec.hp * (1 + (bossTier - 1) * 0.55));
      const sprite = this.add.sprite(width * 0.5, -130, spec.key, 0).setScale(getUnitScale("boss_dreadnought")).setDepth(22).setAngle(180).play("boss_dreadnought_loop");
      this.boss = {
        sprite,
        hp: maxHp,
        maxHp,
        age: 0,
        fireTimer: 1.2,
        patternIndex: 0,
        hitFlashTimer: 0,
        entering: true
      };
      this.bossBarLabel.setText(
        bossTier > 1 ? `SKY-DREADNOUGHT MK.${bossTier}` : "SKY-DREADNOUGHT"
      );
      this.setBossBarVisible(true);
      this.updateBossBar();
    }
    updateBossBar() {
      if (!this.boss) return;
      const ratio = import_phaser3.default.Math.Clamp(this.boss.hp / this.boss.maxHp, 0, 1);
      const maxW = this.bossBarBg.width - 6;
      this.bossBarFill.setSize(Math.max(0, maxW * ratio), 10);
    }
    updateEnemies(dt, width, height) {
      this.telegraphGfx.clear();
      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        const res = stepEnemyMovement(e, dt, width, height, this.player.x, this.player.y);
        e.sprite.setPosition(res.x, res.y).setRotation(res.rotation);
        if (res.triggerDiveWarn) {
          this.audio.playSfx(AUDIO_KEYS.diveWarn, 0.45, 0.04);
        }
        if (e.pattern === "diveBomber" && e.diveState === "telegraph") {
          const tx = e.diveTargetX ?? this.player.x;
          const ty = e.diveTargetY ?? height;
          const pulse = 0.55 + 0.45 * Math.sin((e.diveTimer ?? 0) * 28);
          this.telegraphGfx.lineStyle(4, 16722507, pulse * 0.38);
          this.telegraphGfx.beginPath();
          this.telegraphGfx.moveTo(res.x, res.y);
          this.telegraphGfx.lineTo(tx, ty);
          this.telegraphGfx.strokePath();
          this.telegraphGfx.lineStyle(2, 16707722, pulse * 0.9);
          this.telegraphGfx.beginPath();
          this.telegraphGfx.moveTo(res.x, res.y);
          this.telegraphGfx.lineTo(tx, ty);
          this.telegraphGfx.strokePath();
          this.telegraphGfx.lineStyle(2, 16726876, pulse);
          this.telegraphGfx.strokeCircle(tx, Math.min(height - 30, this.player.y), 18);
        }
        if (e.isAlly && !e.escortDropped && res.y < height * 0.52) {
          e.escortDropped = true;
          this.spawnPowerUp(res.x, res.y);
          this.addScore(UNIT_SPECS.passenger_plane.score);
          this.showBanner("ALLY ESCORT DROP!", "SPREAD SHOT SUPPLY", 1.4, "#38bdf8");
        }
        if (e.hitFlashTimer > 0) {
          e.hitFlashTimer -= dt;
          if (e.hitFlashTimer <= 0) {
            e.sprite.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
          }
        }
        if (res.despawn) {
          e.sprite.destroy();
          this.enemies.splice(i, 1);
          continue;
        }
        if (!e.isAlly && res.y > 24 && res.y < height * 0.72) {
          const canFire = e.unit !== "hot_air_balloon" && e.unit !== "rocket" && e.unit !== "sailboat" && (e.unit !== "submarine" || e.subState === "surfaced") && (this.wave > 2 || e.unit !== "dive_bomber" || e.diveState === "approach");
          if (canFire) {
            e.fireTimer -= dt;
            if (e.fireTimer <= 0) {
              const enemyBulletCap = this.wave === 1 ? 5 : this.wave === 2 ? 7 : Infinity;
              const activeEnemyBullets = enemyBulletCap < Infinity ? this.countEnemyBullets() : 0;
              if (activeEnemyBullets < enemyBulletCap) {
                this.fireEnemyWeapon(e);
              }
              const baseCooldown = e.unit === "pirate_ship" || e.unit === "ufo" ? 1.55 : 2.1;
              const waveCooldownMult = this.wave === 1 ? 1.45 : this.wave === 2 ? 1.32 : 1;
              e.fireTimer = baseCooldown * waveCooldownMult;
            }
          }
        }
        if (!e.isAlly && !e.isSea && this.invulnTimer <= 0) {
          const spec = UNIT_SPECS[e.unit];
          const hitDist = spec.targetPx * spec.hitboxRatio * 0.5 + 16;
          if (import_phaser3.default.Math.Distance.Between(this.player.x, this.player.y, res.x, res.y) < hitDist) {
            this.damagePlayer();
            this.destroyEnemy(i, false);
          }
        }
      }
    }
    countEnemyBullets() {
      let count = 0;
      for (const b of this.bullets) {
        if (!b.fromPlayer) count++;
      }
      return count;
    }
    fireEnemyWeapon(e) {
      const dx = this.player.x - e.sprite.x;
      const dy = this.player.y - e.sprite.y;
      const angle = Math.atan2(dy, dx);
      const spd = this.wave === 1 ? 180 : this.wave === 2 ? 195 : 215 + Math.min(90, this.wave * 8);
      if (e.unit === "pirate_ship" || e.unit === "submarine") {
        const offsets = this.wave <= 2 ? e.unit === "pirate_ship" ? [-0.2, 0.2] : [0] : [-0.28, 0, 0.28];
        for (const offset of offsets) {
          const a = angle + offset;
          this.spawnBullet(e.sprite.x, e.sprite.y, Math.cos(a) * spd, Math.sin(a) * spd, 1, false, "enemy_bullet");
        }
      } else if (e.unit === "ufo") {
        for (let k = 0; k < 4; k++) {
          const a = angle + k * Math.PI / 2;
          this.spawnBullet(e.sprite.x, e.sprite.y, Math.cos(a) * (spd * 0.85), Math.sin(a) * (spd * 0.85), 1, false, "enemy_bullet");
        }
      } else {
        this.spawnBullet(e.sprite.x, e.sprite.y, Math.cos(angle) * spd, Math.sin(angle) * spd, 1, false, "enemy_bullet");
      }
      this.ocean.flashWaterLight(e.sprite.x, e.sprite.y, 46, 16732754, 120);
    }
    updateBoss(dt, width, height) {
      if (!this.boss) return;
      const b = this.boss;
      b.age += dt;
      if (b.entering) {
        const targetY = Math.max(210, Math.min(240, height * 0.31));
        b.sprite.y += (targetY - b.sprite.y) * Math.min(1, dt * 2.6);
        if (Math.abs(b.sprite.y - targetY) < 4) {
          b.entering = false;
        }
      } else {
        const ampX = Math.max(70, Math.min(width * 0.32, 220));
        const baseY = Math.max(210, Math.min(240, height * 0.31));
        b.sprite.x = width * 0.5 + Math.sin(b.age * 0.95) * ampX;
        b.sprite.y = baseY + Math.sin(b.age * 1.9) * 24;
        b.sprite.angle = 180 + Math.cos(b.age * 0.95) * 8;
        b.fireTimer -= dt;
        if (b.fireTimer <= 0) {
          this.fireBossPattern(b);
          b.patternIndex = (b.patternIndex + 1) % 3;
          b.fireTimer = 1.25;
        }
      }
      if (b.hitFlashTimer > 0) {
        b.hitFlashTimer -= dt;
        if (b.hitFlashTimer <= 0) {
          b.sprite.clearTint().setTintMode(import_phaser3.default.TintModes.MULTIPLY);
        }
      }
      if (this.invulnTimer <= 0) {
        if (import_phaser3.default.Math.Distance.Between(this.player.x, this.player.y, b.sprite.x, b.sprite.y) < 76) {
          this.damagePlayer();
        }
      }
    }
    fireBossPattern(b) {
      const bx = b.sprite.x;
      const by = b.sprite.y + 34;
      const spd = 230 + Math.min(80, this.wave * 6);
      if (b.patternIndex === 0) {
        for (const tx of [bx - 56, bx + 56]) {
          const ang = Math.atan2(this.player.y - by, this.player.x - tx);
          for (const off of [-0.18, 0, 0.18]) {
            this.spawnBullet(tx, by, Math.cos(ang + off) * spd, Math.sin(ang + off) * spd, 1, false, "enemy_bullet");
          }
          this.ocean.flashWaterLight(tx, by, 72, 16740419, 150);
        }
      } else if (b.patternIndex === 1) {
        for (let k = -4; k <= 4; k++) {
          const ang = Math.PI * 0.5 + k * 0.19;
          this.spawnBullet(bx, by, Math.cos(ang) * (spd * 0.9), Math.sin(ang) * (spd * 0.9), 1, false, "enemy_bullet");
        }
        this.ocean.flashWaterLight(bx, by, 105, 16732754, 180);
      } else {
        this.spawnEnemy(
          { delay: 0, unit: "rocket", pattern: "rocketCurve", startXNorm: import_phaser3.default.Math.Clamp((bx - 60) / this.scale.width, 0.15, 0.85), param: -1 },
          this.scale.width
        );
        this.spawnEnemy(
          { delay: 0, unit: "rocket", pattern: "rocketCurve", startXNorm: import_phaser3.default.Math.Clamp((bx + 60) / this.scale.width, 0.15, 0.85), param: 1 },
          this.scale.width
        );
      }
    }
    updateBullets(dt, width, height) {
      for (let i = this.bullets.length - 1; i >= 0; i--) {
        const b = this.bullets[i];
        b.sprite.x += b.vx * dt;
        b.sprite.y += b.vy * dt;
        if (b.sprite.x < -40 || b.sprite.x > width + 40 || b.sprite.y < -40 || b.sprite.y > height + 40) {
          b.sprite.destroy();
          this.bullets.splice(i, 1);
          continue;
        }
        if (b.fromPlayer) {
          let hit = false;
          for (let j = this.enemies.length - 1; j >= 0; j--) {
            const e = this.enemies[j];
            if (e.isAlly) continue;
            if (e.unit === "submarine" && e.subState === "submerged") continue;
            const spec = UNIT_SPECS[e.unit];
            const hitR = spec.targetPx * spec.hitboxRatio * 0.55 + 8;
            if (import_phaser3.default.Math.Distance.Between(b.sprite.x, b.sprite.y, e.sprite.x, e.sprite.y) < hitR) {
              e.hp -= b.damage;
              e.hitFlashTimer = 0.08;
              e.sprite.setTint(16777215).setTintMode(import_phaser3.default.TintModes.FILL);
              hit = true;
              if (e.hp <= 0) {
                this.destroyEnemy(j, true);
              } else {
                this.audio.playSfx(AUDIO_KEYS.hit, 0.25, 0.15);
              }
              break;
            }
          }
          if (!hit && this.boss) {
            const boss = this.boss;
            if (Math.abs(b.sprite.x - boss.sprite.x) < 82 && Math.abs(b.sprite.y - boss.sprite.y) < 62) {
              boss.hp -= b.damage;
              boss.hitFlashTimer = 0.07;
              boss.sprite.setTint(16777215).setTintMode(import_phaser3.default.TintModes.FILL);
              this.updateBossBar();
              hit = true;
              if (boss.hp <= 0) {
                this.destroyBoss();
              } else {
                this.audio.playSfx(AUDIO_KEYS.hit, 0.24, 0.12);
              }
            }
          }
          if (hit) {
            b.sprite.destroy();
            this.bullets.splice(i, 1);
          }
        } else {
          if (this.invulnTimer <= 0 && import_phaser3.default.Math.Distance.Between(b.sprite.x, b.sprite.y, this.player.x, this.player.y) < 16) {
            b.sprite.destroy();
            this.bullets.splice(i, 1);
            this.damagePlayer();
          }
        }
      }
    }
    destroyEnemy(index, grantScore) {
      const e = this.enemies[index];
      const ex = e.sprite.x;
      const ey = e.sprite.y;
      const spec = UNIT_SPECS[e.unit];
      this.spawnExplosion(ex, ey, spec.targetPx >= 70 ? 0.14 : 0.1);
      this.audio.playSfx(AUDIO_KEYS.explosion, 0.44, 0.14);
      if (grantScore) {
        this.addScore(spec.score);
        const dropChance = e.unit === "hot_air_balloon" || e.unit === "pirate_ship" ? 0.85 : 0.16;
        if (Math.random() < dropChance) {
          this.spawnPowerUp(ex, ey);
        }
      }
      e.sprite.destroy();
      this.enemies.splice(index, 1);
    }
    destroyBoss() {
      if (!this.boss) return;
      const bx = this.boss.sprite.x;
      const by = this.boss.sprite.y;
      this.addScore(UNIT_SPECS.boss_dreadnought.score);
      this.audio.playSfx(AUDIO_KEYS.bossExplosion, 0.65, 0.04);
      this.cameras.main.shake(420, 0.012);
      for (let k = 0; k < 6; k++) {
        const ox = import_phaser3.default.Math.Between(-65, 65);
        const oy = import_phaser3.default.Math.Between(-50, 50);
        this.time.delayedCall(k * 90, () => {
          this.spawnExplosion(bx + ox, by + oy, 0.18);
        });
      }
      this.spawnPowerUp(bx, by);
      this.boss.sprite.destroy();
      this.boss = null;
      this.setBossBarVisible(false);
      this.showBanner("DREADNOUGHT DESTROYED!", "+3000 BONUS", 2.2, "#86efac");
    }
    spawnExplosion(x, y, scale = 0.1) {
      const exp = this.add.sprite(x, y, MISC_ASSETS.explosion.key, 0).setScale(scale).setDepth(36).play("explosion_anim");
      exp.once(import_phaser3.default.Animations.Events.ANIMATION_COMPLETE, () => {
        exp.destroy();
      });
      this.ocean.flashWaterLight(x, y, scale * 1100, 16747051, 280);
    }
    spawnPowerUp(x, y) {
      const sprite = this.add.sprite(x, y, MISC_ASSETS.powerupSpread.key, 0).setScale(MISC_ASSETS.powerupSpread.scale).setDepth(27).play("powerup_spread_anim");
      this.powerUps.push({ sprite, vy: 82, age: 0 });
    }
    updatePowerUps(dt, height) {
      for (let i = this.powerUps.length - 1; i >= 0; i--) {
        const p = this.powerUps[i];
        p.age += dt;
        p.sprite.y += p.vy * dt;
        p.sprite.x += Math.sin(p.age * 4) * 32 * dt;
        if (p.sprite.y > height + 50) {
          p.sprite.destroy();
          this.powerUps.splice(i, 1);
          continue;
        }
        if (import_phaser3.default.Math.Distance.Between(p.sprite.x, p.sprite.y, this.player.x, this.player.y) < 36) {
          if (this.spreadLevel < 4) {
            this.spreadLevel++;
            this.showBanner(`SPREAD SHOT LV.${this.spreadLevel}!`, "WIDER FAN FIREPOWER", 1.3, "#38bdf8");
          } else {
            this.addScore(500);
            this.showBanner("MAX SPREAD +500", "", 1, "#fde047");
          }
          this.ocean.flashWaterLight(p.sprite.x, p.sprite.y, 90, 3718648, 220);
          this.audio.playSfx(AUDIO_KEYS.powerup, 0.52, 0.04);
          this.refreshHudText();
          p.sprite.destroy();
          this.powerUps.splice(i, 1);
        }
      }
    }
    damagePlayer() {
      this.lives -= 1;
      this.spreadLevel = Math.max(1, this.spreadLevel - 1);
      this.invulnTimer = 2;
      this.spawnExplosion(this.player.x, this.player.y, 0.13);
      this.audio.playSfx(AUDIO_KEYS.playerHit, 0.55, 0.06);
      this.cameras.main.shake(260, 0.01);
      this.refreshHudText();
      if (this.lives <= 0) {
        this.triggerGameOver();
      }
    }
    triggerGameOver() {
      this.screen = "gameover";
      this.player.setVisible(false);
      if (this.score > this.highScore) {
        this.highScore = this.score;
        saveHighScore(this.highScore);
      }
      this.gameOverStatsText.setText(
        `SCORE: ${this.score}
WAVE REACHED: ${this.wave}
HIGH SCORE: ${this.highScore}`
      );
      this.gameOverOverlay.setVisible(true);
      this.refreshHudText();
    }
    addScore(points) {
      this.score += points;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        saveHighScore(this.highScore);
      }
      this.refreshHudText();
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        lives: this.lives,
        wave: this.wave,
        timeOfDay: this.timeOfDay,
        spreadLevel: this.spreadLevel,
        autoFire: this.autoFire,
        bossActive: Boolean(this.boss),
        bossHp: this.boss?.hp ?? 0,
        bossMaxHp: this.boss?.maxHp ?? 0,
        enemiesActive: this.enemies.length,
        tidalPushX: Math.round(this.tidalPushX),
        player: {
          x: Math.round(this.player?.x ?? 0),
          y: Math.round(this.player?.y ?? 0),
          bank: this.playerBank,
          invulnerable: this.invulnTimer > 0
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startGame() {
          self.startNewGame();
        },
        skipToBoss() {
          if (self.screen !== "playing") self.startNewGame();
          self.clearAllCombatEntities();
          self.beginWave(5);
        }
      };
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#07192d",
    pixelArt: true,
    roundPixels: true,
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.CENTER_BOTH
    },
    scene: [BootScene, GameScene],
    callbacks: {
      postBoot: (game) => {
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener(
            "webglcontextlost",
            (event) => {
              event.preventDefault();
            },
            false
          );
        }
      }
    }
  };
  new import_phaser4.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLThZODFldS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvY29uZmlnLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc3lzdGVtcy9FbmVteU1vdmVtZW50LnRzIiwgIi4uL3NyYy9zeXN0ZW1zL09jZWFuTGlnaHRpbmcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzA3MTkyZCcsXG4gIHBpeGVsQXJ0OiB0cnVlLFxuICByb3VuZFBpeGVsczogdHJ1ZSxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5DRU5URVJfQk9USCxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIEdhbWVTY2VuZV0sXG4gIGNhbGxiYWNrczoge1xuICAgIHBvc3RCb290OiAoZ2FtZSkgPT4ge1xuICAgICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKFxuICAgICAgICAgICd3ZWJnbGNvbnRleHRsb3N0JyxcbiAgICAgICAgICAoZXZlbnQpID0+IHtcbiAgICAgICAgICAgIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSxcbiAgICAgICAgICBmYWxzZVxuICAgICAgICApO1xuICAgICAgfVxuICAgIH0sXG4gIH0sXG59O1xuXG5uZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBVURJT19LRVlTIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgTUlTQ19BU1NFVFMsIFVOSVRfU1BFQ1MgfSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHsgVW5pdFR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMDcxOTJkJyk7XG5cbiAgICBjb25zdCBsb2FkVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41LCAnTE9BRElORyBBUkNISVBFTEFHTy4uLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnIzhiZTlmZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgbG9hZFRleHQuc2V0VGV4dChgTE9BRElORyBBUkNISVBFTEFHTy4uLiAke01hdGgucm91bmQodmFsICogMTAwKX0lYCk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kICYgaXNsYW5kc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb2NlYW5fdGlsZScsIE1JU0NfQVNTRVRTLm9jZWFuVGlsZSk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb3JhbF9pc2xhbmRfMScsIE1JU0NfQVNTRVRTLmNvcmFsSXNsYW5kMSk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb3JhbF9pc2xhbmRfMicsIE1JU0NfQVNTRVRTLmNvcmFsSXNsYW5kMik7XG5cbiAgICAvLyBFdmVyeSB1bml0IGlzIGl0cyBvd24gc2VwYXJhdGUgc3ByaXRlc2hlZXQgUE5HIHBvaW50aW5nIFVQXG4gICAgKE9iamVjdC5rZXlzKFVOSVRfU1BFQ1MpIGFzIFVuaXRUeXBlW10pLmZvckVhY2goKHVuaXQpID0+IHtcbiAgICAgIGNvbnN0IHNwZWMgPSBVTklUX1NQRUNTW3VuaXRdO1xuICAgICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KHNwZWMua2V5LCBzcGVjLnBhdGgsIHtcbiAgICAgICAgZnJhbWVXaWR0aDogc3BlYy5mcmFtZVdpZHRoLFxuICAgICAgICBmcmFtZUhlaWdodDogc3BlYy5mcmFtZUhlaWdodCxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gTXVsdGktZnJhbWUgcGl4ZWwtYXJ0IGV4cGxvc2lvbiAmIHNwcmVhZCBwb3dlcnVwXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KE1JU0NfQVNTRVRTLmV4cGxvc2lvbi5rZXksIE1JU0NfQVNTRVRTLmV4cGxvc2lvbi5wYXRoLCB7XG4gICAgICBmcmFtZVdpZHRoOiBNSVNDX0FTU0VUUy5leHBsb3Npb24uZnJhbWVXaWR0aCxcbiAgICAgIGZyYW1lSGVpZ2h0OiBNSVNDX0FTU0VUUy5leHBsb3Npb24uZnJhbWVIZWlnaHQsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KE1JU0NfQVNTRVRTLnBvd2VydXBTcHJlYWQua2V5LCBNSVNDX0FTU0VUUy5wb3dlcnVwU3ByZWFkLnBhdGgsIHtcbiAgICAgIGZyYW1lV2lkdGg6IE1JU0NfQVNTRVRTLnBvd2VydXBTcHJlYWQuZnJhbWVXaWR0aCxcbiAgICAgIGZyYW1lSGVpZ2h0OiBNSVNDX0FTU0VUUy5wb3dlcnVwU3ByZWFkLmZyYW1lSGVpZ2h0LFxuICAgIH0pO1xuXG4gICAgLy8gQXVkaW86IEJHTSArIDkgcmV0cm8gU0ZYXG4gICAgdGhpcy5sb2FkLmF1ZGlvKEFVRElPX0tFWVMuYmdtLCAnYXNzZXRzL2F1ZGlvL2JnbV9za3l3YXJkLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbyhBVURJT19LRVlTLnNob290LCAnYXNzZXRzL2F1ZGlvL3Nob290LndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbyhBVURJT19LRVlTLnNwcmVhZFNob290LCAnYXNzZXRzL2F1ZGlvL3NwcmVhZF9zaG9vdC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oQVVESU9fS0VZUy5oaXQsICdhc3NldHMvYXVkaW8vaGl0LndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbyhBVURJT19LRVlTLmV4cGxvc2lvbiwgJ2Fzc2V0cy9hdWRpby9leHBsb3Npb24ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKEFVRElPX0tFWVMuYm9zc0V4cGxvc2lvbiwgJ2Fzc2V0cy9hdWRpby9ib3NzX2V4cGxvc2lvbi53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oQVVESU9fS0VZUy5kaXZlV2FybiwgJ2Fzc2V0cy9hdWRpby9kaXZlX3dhcm4ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKEFVRElPX0tFWVMucG93ZXJ1cCwgJ2Fzc2V0cy9hdWRpby9wb3dlcnVwLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbyhBVURJT19LRVlTLmJvc3NXYXJuLCAnYXNzZXRzL2F1ZGlvL2Jvc3Nfd2Fybi53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oQVVESU9fS0VZUy5wbGF5ZXJIaXQsICdhc3NldHMvYXVkaW8vcGxheWVyX2hpdC53YXYnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdGVQcm9jZWR1cmFsRnhUZXh0dXJlcygpO1xuICAgIHRoaXMuY3JlYXRlQW5pbWF0aW9ucygpO1xuXG4gICAgLy8gRW5zdXJlIGN1c3RvbSBwaXhlbCBmb250cyBhcmUgcmVhZHkgYmVmb3JlIGxhdW5jaGluZyBHYW1lU2NlbmVcbiAgICBjb25zdCBzdGFydE5leHQgPSAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnKTtcbiAgICB9O1xuICAgIGlmICh0eXBlb2YgZG9jdW1lbnQgIT09ICd1bmRlZmluZWQnICYmIGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgICAgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSkudGhlbihzdGFydE5leHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGFydE5leHQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVByb2NlZHVyYWxGeFRleHR1cmVzKCk6IHZvaWQge1xuICAgIC8vIDEuIFBsYXllciB0d2luL3NwcmVhZCBsYXNlciBib2x0XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygncGxheWVyX2J1bGxldCcpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MWUzYTVmLCAxKTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgMCwgOCwgMjApO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmFhMjIsIDEpO1xuICAgICAgZy5maWxsUmVjdCgxLCAxLCA2LCAxOCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZjU5ZCwgMSk7XG4gICAgICBnLmZpbGxSZWN0KDIsIDIsIDQsIDE0KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbFJlY3QoMywgMywgMiwgOCk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgncGxheWVyX2J1bGxldCcsIDgsIDIwKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIC8vIDIuIFNwcmVhZC1zaG90IGdsb3dpbmcgY3lhbi1nb2xkIGJvbHRcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzcHJlYWRfYnVsbGV0JykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5maWxsU3R5bGUoMHgwYzRhNmUsIDEpO1xuICAgICAgZy5maWxsUmVjdCgwLCAwLCAxMCwgMTgpO1xuICAgICAgZy5maWxsU3R5bGUoMHgyMmQzZWUsIDEpO1xuICAgICAgZy5maWxsUmVjdCgxLCAxLCA4LCAxNik7XG4gICAgICBnLmZpbGxTdHlsZSgweGUwZjdmYSwgMSk7XG4gICAgICBnLmZpbGxSZWN0KDMsIDIsIDQsIDEyKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzcHJlYWRfYnVsbGV0JywgMTAsIDE4KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIC8vIDMuIEVuZW15IGVuZXJneSBvcmIgYnVsbGV0XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZW5lbXlfYnVsbGV0JykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5maWxsU3R5bGUoMHg0YTA0MDQsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDcsIDcsIDcpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZjNiM2IsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDcsIDcsIDUpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmUwODIsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDYsIDYsIDIuNSk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgnZW5lbXlfYnVsbGV0JywgMTQsIDE0KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIC8vIDQuIFJhZGlhbCBzb2Z0IGxpZ2h0IHBvb2wgZm9yIGR5bmFtaWMgd2F0ZXIgaWxsdW1pbmF0aW9uIHVuZGVyIG11enpsZSBmbGFzaGVzICYgZXhwbG9zaW9uc1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3dhdGVyX2xpZ2h0X2dsb3cnKSkge1xuICAgICAgY29uc3Qgc2l6ZSA9IDEyODtcbiAgICAgIGNvbnN0IGNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCd3YXRlcl9saWdodF9nbG93Jywgc2l6ZSwgc2l6ZSk7XG4gICAgICBpZiAoY2FudmFzVGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IGNhbnZhc1RleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc2l6ZSAvIDIsIHNpemUgLyAyLCA0LCBzaXplIC8gMiwgc2l6ZSAvIDIsIHNpemUgLyAyKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC45NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgJ3JnYmEoMjU1LCAyMzAsIDE2MCwgMC41NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC43LCAncmdiYSgyNTUsIDE2MCwgODAsIDAuMTgpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMTIwLCA0MCwgMC4wKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHNpemUsIHNpemUpO1xuICAgICAgICBjYW52YXNUZXgucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFNtb290aCB2ZXJ0aWNhbCBhdG1vc3BoZXJpYyBzdW4taGF6ZSBncmFkaWVudCAobm8gaGFyZCBib3R0b20gZWRnZSlcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzdW5faGF6ZV9ncmFkJykpIHtcbiAgICAgIGNvbnN0IHcgPSAxNjtcbiAgICAgIGNvbnN0IGggPSAyNTY7XG4gICAgICBjb25zdCBjYW52YXNUZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnc3VuX2hhemVfZ3JhZCcsIHcsIGgpO1xuICAgICAgaWYgKGNhbnZhc1RleCkge1xuICAgICAgICBjb25zdCBjdHggPSBjYW52YXNUZXguZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIDAsIDAsIGgpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjg1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjQ1LCAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjM1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgICAgIGNhbnZhc1RleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVBbmltYXRpb25zKCk6IHZvaWQge1xuICAgIC8vIFBsYXllciAzeDQgYmFua2luZyBhbmltYXRpb25zIChSb3cgMCA9IGxldmVsLCBSb3cgMSA9IGJhbmsgbGVmdCwgUm93IDIgPSBiYW5rIHJpZ2h0KVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ3BsYXllcl9sZXZlbCcpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ3BsYXllcl9sZXZlbCcsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygncGxheWVyX3BsYW5lJywgeyBzdGFydDogMCwgZW5kOiAzIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDE0LFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ3BsYXllcl9iYW5rX2xlZnQnLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ3BsYXllcl9wbGFuZScsIHsgc3RhcnQ6IDQsIGVuZDogNyB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxNCxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdwbGF5ZXJfYmFua19yaWdodCcsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygncGxheWVyX3BsYW5lJywgeyBzdGFydDogOCwgZW5kOiAxMSB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxNCxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFN0YW5kYXJkIDQtZnJhbWUgbG9vcGluZyBhbmltYXRpb25zIGZvciBhbGwgdW5pdHMgKHByb3BlbGxlcnMsIHJvdG9ycywgZmxpY2tlcmluZyBmbGFtZXMsIGJvYmJpbmcgYm9hdHMpXG4gICAgY29uc3QgbG9vcFVuaXRzOiBVbml0VHlwZVtdID0gW1xuICAgICAgJ2ZpZ2h0ZXJfamV0JyxcbiAgICAgICdiaXBsYW5lJyxcbiAgICAgICdoZWxpY29wdGVyJyxcbiAgICAgICdwYXNzZW5nZXJfcGxhbmUnLFxuICAgICAgJ2hvdF9haXJfYmFsbG9vbicsXG4gICAgICAncm9ja2V0JyxcbiAgICAgICd1Zm8nLFxuICAgICAgJ3NwZWVkYm9hdCcsXG4gICAgICAnc2FpbGJvYXQnLFxuICAgICAgJ3BpcmF0ZV9zaGlwJyxcbiAgICAgICdkaXZlX2JvbWJlcicsXG4gICAgICAnYm9zc19kcmVhZG5vdWdodCcsXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IHVuaXQgb2YgbG9vcFVuaXRzKSB7XG4gICAgICBjb25zdCBhbmltS2V5ID0gYCR7dW5pdH1fbG9vcGA7XG4gICAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKGFuaW1LZXkpKSB7XG4gICAgICAgIGNvbnN0IHNwZWMgPSBVTklUX1NQRUNTW3VuaXRdO1xuICAgICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgICAga2V5OiBhbmltS2V5LFxuICAgICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycyhzcGVjLmtleSwgeyBzdGFydDogMCwgZW5kOiBzcGVjLmZyYW1lQ291bnQgLSAxIH0pLFxuICAgICAgICAgIGZyYW1lUmF0ZTogc3BlYy5hbmltRnBzID8/IDEwLFxuICAgICAgICAgIHJlcGVhdDogLTEsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1Ym1hcmluZSBzdXJmYWNpbmcgJiBzdWJtZXJnaW5nIDQtZnJhbWUgc2VxdWVuY2VzXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnc3VibWFyaW5lX3N1cmZhY2UnKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdzdWJtYXJpbmVfc3VyZmFjZScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnc3VibWFyaW5lJywgeyBmcmFtZXM6IFswLCAxLCAyLCAzXSB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiA2LFxuICAgICAgICByZXBlYXQ6IDAsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnc3VibWFyaW5lX3N1Ym1lcmdlJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdzdWJtYXJpbmUnLCB7IGZyYW1lczogWzMsIDIsIDEsIDBdIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDYsXG4gICAgICAgIHJlcGVhdDogMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIE11bHRpLWZyYW1lIDgtZnJhbWUgcGl4ZWwtYXJ0IGV4cGxvc2lvbiBhbmltYXRpb25cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdleHBsb3Npb25fYW5pbScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2V4cGxvc2lvbl9hbmltJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKE1JU0NfQVNTRVRTLmV4cGxvc2lvbi5rZXksIHsgc3RhcnQ6IDAsIGVuZDogNyB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiBNSVNDX0FTU0VUUy5leHBsb3Npb24uZnBzLFxuICAgICAgICByZXBlYXQ6IDAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTcHJlYWQgU2hvdCBwb3dlci11cCBzaGltbWVyXG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygncG93ZXJ1cF9zcHJlYWRfYW5pbScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ3Bvd2VydXBfc3ByZWFkX2FuaW0nLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoTUlTQ19BU1NFVFMucG93ZXJ1cFNwcmVhZC5rZXksIHsgc3RhcnQ6IDAsIGVuZDogMyB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiBNSVNDX0FTU0VUUy5wb3dlcnVwU3ByZWFkLmZwcyxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IGNvbnN0IEFVRElPX0tFWVMgPSB7XG4gIGJnbTogJ2JnbV9za3l3YXJkJyxcbiAgc2hvb3Q6ICdzZnhfc2hvb3QnLFxuICBzcHJlYWRTaG9vdDogJ3NmeF9zcHJlYWRfc2hvb3QnLFxuICBoaXQ6ICdzZnhfaGl0JyxcbiAgZXhwbG9zaW9uOiAnc2Z4X2V4cGxvc2lvbicsXG4gIGJvc3NFeHBsb3Npb246ICdzZnhfYm9zc19leHBsb3Npb24nLFxuICBkaXZlV2FybjogJ3NmeF9kaXZlX3dhcm4nLFxuICBwb3dlcnVwOiAnc2Z4X3Bvd2VydXAnLFxuICBib3NzV2FybjogJ3NmeF9ib3NzX3dhcm4nLFxuICBwbGF5ZXJIaXQ6ICdzZnhfcGxheWVyX2hpdCcsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lO1xuICBwcml2YXRlIGJnbT86IFBoYXNlci5Tb3VuZC5CYXNlU291bmQ7XG4gIHB1YmxpYyBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFNob3RTZnggPSAwO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGlmICh0aGlzLnNjZW5lLnNvdW5kLmxvY2tlZCkge1xuICAgICAgICB0aGlzLnNjZW5lLnNvdW5kLnVubG9jaygpO1xuICAgICAgfVxuICAgICAgaWYgKCF0aGlzLmJnbSAmJiB0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhBVURJT19LRVlTLmJnbSkpIHtcbiAgICAgICAgdGhpcy5iZ20gPSB0aGlzLnNjZW5lLnNvdW5kLmFkZChBVURJT19LRVlTLmJnbSwge1xuICAgICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgICAgdm9sdW1lOiAwLjM4LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdXRvcGxheSBlcnJvcnMgaW4gaGVhZGxlc3MgY29udGV4dHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgdGhpcy5zY2VuZS5zb3VuZC5tdXRlID0gdGhpcy5tdXRlZDtcbiAgICBpZiAoIXRoaXMubXV0ZWQgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHBsYXlTaG9vdChpc1NwcmVhZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5zY2VuZS50aW1lLm5vdztcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0U2hvdFNmeCA8IDY1KSByZXR1cm47XG4gICAgdGhpcy5sYXN0U2hvdFNmeCA9IG5vdztcbiAgICBjb25zdCBrZXkgPSBpc1NwcmVhZCA/IEFVRElPX0tFWVMuc3ByZWFkU2hvb3QgOiBBVURJT19LRVlTLnNob290O1xuICAgIGlmICh0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSB7XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7XG4gICAgICAgIHZvbHVtZTogaXNTcHJlYWQgPyAwLjI0IDogMC4yLFxuICAgICAgICByYXRlOiAwLjk0ICsgTWF0aC5yYW5kb20oKSAqIDAuMTIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChcbiAgICBrZXk6ICh0eXBlb2YgQVVESU9fS0VZUylba2V5b2YgdHlwZW9mIEFVRElPX0tFWVNdLFxuICAgIHZvbHVtZSA9IDAuNDIsXG4gICAgcmF0ZUppdHRlciA9IDAuMDhcbiAgKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KGtleSwge1xuICAgICAgICB2b2x1bWUsXG4gICAgICAgIHJhdGU6IDEgLSByYXRlSml0dGVyICogMC41ICsgTWF0aC5yYW5kb20oKSAqIHJhdGVKaXR0ZXIsXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBzb3VuZCBwbGF5IGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20uc3RvcCgpO1xuICAgICAgdGhpcy5iZ20uZGVzdHJveSgpO1xuICAgICAgdGhpcy5iZ20gPSB1bmRlZmluZWQ7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgTGlnaHRpbmdQYWxldHRlLCBTcHJpdGVTcGVjLCBUaW1lT2ZEYXksIFVuaXRUeXBlLCBXYXZlRGVmaW5pdGlvbiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVU5JVF9TUEVDUzogUmVjb3JkPFVuaXRUeXBlLCBTcHJpdGVTcGVjPiA9IHtcbiAgcGxheWVyX3BsYW5lOiB7XG4gICAga2V5OiAncGxheWVyX3BsYW5lJyxcbiAgICBwYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcGxheWVyX3BsYW5lXzR4NC5wbmcnLFxuICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIGZyYW1lQ291bnQ6IDEyLFxuICAgIHRhcmdldFB4OiA1OCxcbiAgICBvcGFxdWVQeDogMjM1LFxuICAgIGhpdGJveFJhdGlvOiAwLjQyLFxuICAgIGhwOiAxLFxuICAgIHNjb3JlOiAwLFxuICAgIGFuaW1GcHM6IDE0LFxuICB9LFxuICBmaWdodGVyX2pldDoge1xuICAgIGtleTogJ2ZpZ2h0ZXJfamV0JyxcbiAgICBwYXRoOiAnYXNzZXRzL3Nwcml0ZXMvZmlnaHRlcl9qZXRfNHgxLnBuZycsXG4gICAgZnJhbWVXaWR0aDogNTEyLFxuICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgZnJhbWVDb3VudDogNCxcbiAgICB0YXJnZXRQeDogNTYsXG4gICAgb3BhcXVlUHg6IDIzMixcbiAgICBoaXRib3hSYXRpbzogMC42NSxcbiAgICBocDogMyxcbiAgICBzY29yZTogMjAwLFxuICAgIGFuaW1GcHM6IDE0LFxuICB9LFxuICBiaXBsYW5lOiB7XG4gICAga2V5OiAnYmlwbGFuZScsXG4gICAgcGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2JpcGxhbmVfNHgxLnBuZycsXG4gICAgZnJhbWVXaWR0aDogMjU2LFxuICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgZnJhbWVDb3VudDogNCxcbiAgICB0YXJnZXRQeDogNTIsXG4gICAgb3BhcXVlUHg6IDIyNSxcbiAgICBoaXRib3hSYXRpbzogMC42NSxcbiAgICBocDogMixcbiAgICBzY29yZTogMTIwLFxuICAgIGFuaW1GcHM6IDE4LFxuICB9LFxuICBoZWxpY29wdGVyOiB7XG4gICAga2V5OiAnaGVsaWNvcHRlcicsXG4gICAgcGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2hlbGljb3B0ZXJfNHgxLnBuZycsXG4gICAgZnJhbWVXaWR0aDogMjU2LFxuICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgZnJhbWVDb3VudDogNCxcbiAgICB0YXJnZXRQeDogNTgsXG4gICAgb3BhcXVlUHg6IDIyMyxcbiAgICBoaXRib3hSYXRpbzogMC42MixcbiAgICBocDogNCxcbiAgICBzY29yZTogMjUwLFxuICAgIGFuaW1GcHM6IDIwLFxuICB9LFxuICBwYXNzZW5nZXJfcGxhbmU6IHtcbiAgICBrZXk6ICdwYXNzZW5nZXJfcGxhbmUnLFxuICAgIHBhdGg6ICdhc3NldHMvc3ByaXRlcy9wYXNzZW5nZXJfcGxhbmVfNHgxLnBuZycsXG4gICAgZnJhbWVXaWR0aDogMjU2LFxuICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgZnJhbWVDb3VudDogNCxcbiAgICB0YXJnZXRQeDogNzQsXG4gICAgb3BhcXVlUHg6IDI0NixcbiAgICBoaXRib3hSYXRpbzogMC41NSxcbiAgICBocDogOTksXG4gICAgc2NvcmU6IDUwMCxcbiAgICBpc0FsbHk6IHRydWUsXG4gICAgYW5pbUZwczogMTYsXG4gIH0sXG4gIGhvdF9haXJfYmFsbG9vbjoge1xuICAgIGtleTogJ2hvdF9haXJfYmFsbG9vbicsXG4gICAgcGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2hvdF9haXJfYmFsbG9vbl80eDEucG5nJyxcbiAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICBmcmFtZUNvdW50OiA0LFxuICAgIHRhcmdldFB4OiA2MixcbiAgICBvcGFxdWVQeDogMjM2LFxuICAgIGhpdGJveFJhdGlvOiAwLjcsXG4gICAgaHA6IDQsXG4gICAgc2NvcmU6IDE4MCxcbiAgICBhbmltRnBzOiA1LFxuICB9LFxuICByb2NrZXQ6IHtcbiAgICBrZXk6ICdyb2NrZXQnLFxuICAgIHBhdGg6ICdhc3NldHMvc3ByaXRlcy9yb2NrZXRfNHgxLnBuZycsXG4gICAgZnJhbWVXaWR0aDogMjU2LFxuICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgZnJhbWVDb3VudDogNCxcbiAgICB0YXJnZXRQeDogNTAsXG4gICAgb3BhcXVlUHg6IDIwNSxcbiAgICBoaXRib3hSYXRpbzogMC41NSxcbiAgICBocDogMixcbiAgICBzY29yZTogMjIwLFxuICAgIGFuaW1GcHM6IDE2LFxuICB9LFxuICB1Zm86IHtcbiAgICBrZXk6ICd1Zm8nLFxuICAgIHBhdGg6ICdhc3NldHMvc3ByaXRlcy91Zm9fNHgxLnBuZycsXG4gICAgZnJhbWVXaWR0aDogMjU2LFxuICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgZnJhbWVDb3VudDogNCxcbiAgICB0YXJnZXRQeDogNTQsXG4gICAgb3BhcXVlUHg6IDI0OCxcbiAgICBoaXRib3hSYXRpbzogMC43MixcbiAgICBocDogNSxcbiAgICBzY29yZTogMzUwLFxuICAgIGFuaW1GcHM6IDEwLFxuICB9LFxuICBzcGVlZGJvYXQ6IHtcbiAgICBrZXk6ICdzcGVlZGJvYXQnLFxuICAgIHBhdGg6ICdhc3NldHMvc3ByaXRlcy9zcGVlZGJvYXRfNHgxLnBuZycsXG4gICAgZnJhbWVXaWR0aDogNTEyLFxuICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgZnJhbWVDb3VudDogNCxcbiAgICB0YXJnZXRQeDogNTQsXG4gICAgb3BhcXVlUHg6IDIzOCxcbiAgICBoaXRib3hSYXRpbzogMC42NSxcbiAgICBocDogMyxcbiAgICBzY29yZTogMTYwLFxuICAgIGlzU2VhOiB0cnVlLFxuICAgIGFuaW1GcHM6IDgsXG4gIH0sXG4gIHNhaWxib2F0OiB7XG4gICAga2V5OiAnc2FpbGJvYXQnLFxuICAgIHBhdGg6ICdhc3NldHMvc3ByaXRlcy9zYWlsYm9hdF80eDEucG5nJyxcbiAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICBmcmFtZUNvdW50OiA0LFxuICAgIHRhcmdldFB4OiA1OCxcbiAgICBvcGFxdWVQeDogMjQwLFxuICAgIGhpdGJveFJhdGlvOiAwLjYyLFxuICAgIGhwOiAyLFxuICAgIHNjb3JlOiAxNDAsXG4gICAgaXNTZWE6IHRydWUsXG4gICAgYW5pbUZwczogNixcbiAgfSxcbiAgcGlyYXRlX3NoaXA6IHtcbiAgICBrZXk6ICdwaXJhdGVfc2hpcCcsXG4gICAgcGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3BpcmF0ZV9zaGlwXzR4MS5wbmcnLFxuICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIGZyYW1lQ291bnQ6IDQsXG4gICAgdGFyZ2V0UHg6IDc2LFxuICAgIG9wYXF1ZVB4OiAyMjUsXG4gICAgaGl0Ym94UmF0aW86IDAuNjgsXG4gICAgaHA6IDgsXG4gICAgc2NvcmU6IDQwMCxcbiAgICBpc1NlYTogdHJ1ZSxcbiAgICBhbmltRnBzOiA2LFxuICB9LFxuICBzdWJtYXJpbmU6IHtcbiAgICBrZXk6ICdzdWJtYXJpbmUnLFxuICAgIHBhdGg6ICdhc3NldHMvc3ByaXRlcy9zdWJtYXJpbmVfNHgxLnBuZycsXG4gICAgZnJhbWVXaWR0aDogNTEyLFxuICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgZnJhbWVDb3VudDogNCxcbiAgICB0YXJnZXRQeDogNjgsXG4gICAgb3BhcXVlUHg6IDI1NSxcbiAgICBoaXRib3hSYXRpbzogMC42NSxcbiAgICBocDogNixcbiAgICBzY29yZTogMzUwLFxuICAgIGlzU2VhOiB0cnVlLFxuICAgIGFuaW1GcHM6IDYsXG4gIH0sXG4gIGRpdmVfYm9tYmVyOiB7XG4gICAga2V5OiAnZGl2ZV9ib21iZXInLFxuICAgIHBhdGg6ICdhc3NldHMvc3ByaXRlcy9kaXZlX2JvbWJlcl80eDEucG5nJyxcbiAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICBmcmFtZUNvdW50OiA0LFxuICAgIHRhcmdldFB4OiA2MCxcbiAgICBvcGFxdWVQeDogMjIwLFxuICAgIGhpdGJveFJhdGlvOiAwLjY1LFxuICAgIGhwOiA0LFxuICAgIHNjb3JlOiAzMDAsXG4gICAgYW5pbUZwczogMTgsXG4gIH0sXG4gIGJvc3NfZHJlYWRub3VnaHQ6IHtcbiAgICBrZXk6ICdib3NzX2RyZWFkbm91Z2h0JyxcbiAgICBwYXRoOiAnYXNzZXRzL3Nwcml0ZXMvYm9zc19kcmVhZG5vdWdodF80eDEucG5nJyxcbiAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICBmcmFtZUNvdW50OiA0LFxuICAgIHRhcmdldFB4OiAxOTAsXG4gICAgb3BhcXVlUHg6IDM0NSxcbiAgICBoaXRib3hSYXRpbzogMC43MixcbiAgICBocDogMTEwLFxuICAgIHNjb3JlOiAzMDAwLFxuICAgIGFuaW1GcHM6IDE2LFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IE1JU0NfQVNTRVRTID0ge1xuICBvY2VhblRpbGU6ICdhc3NldHMvYmFja2dyb3VuZHMvb2NlYW5fdGlsZS5wbmcnLFxuICBjb3JhbElzbGFuZDE6ICdhc3NldHMvc3ByaXRlcy9jb3JhbF9pc2xhbmRfMS5wbmcnLFxuICBjb3JhbElzbGFuZDI6ICdhc3NldHMvc3ByaXRlcy9jb3JhbF9pc2xhbmRfMi5wbmcnLFxuICBleHBsb3Npb246IHtcbiAgICBrZXk6ICdleHBsb3Npb24nLFxuICAgIHBhdGg6ICdhc3NldHMvc3ByaXRlcy9leHBsb3Npb25fNHgyLnBuZycsXG4gICAgZnJhbWVXaWR0aDogMTAyNCxcbiAgICBmcmFtZUhlaWdodDogMTAyNCxcbiAgICBmcmFtZUNvdW50OiA4LFxuICAgIGZwczogMTUsXG4gIH0sXG4gIHBvd2VydXBTcHJlYWQ6IHtcbiAgICBrZXk6ICdwb3dlcnVwX3NwcmVhZCcsXG4gICAgcGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3Bvd2VydXBfc3ByZWFkXzR4MS5wbmcnLFxuICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIGZyYW1lQ291bnQ6IDQsXG4gICAgZnBzOiA4LFxuICAgIHNjYWxlOiAwLjE5LFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IExJR0hUSU5HX1BBTEVUVEVTOiBSZWNvcmQ8VGltZU9mRGF5LCBMaWdodGluZ1BhbGV0dGU+ID0ge1xuICBkYXduOiB7XG4gICAgbmFtZTogJ2Rhd24nLFxuICAgIGxhYmVsOiAnREFXTicsXG4gICAgb2NlYW5UaW50OiAweGQ5YjhlMCxcbiAgICBpc2xhbmRUaW50OiAweGZmZDViZCxcbiAgICBncmFkZUNvbG9yOiAweGZmOGE2NSxcbiAgICBncmFkZUFscGhhOiAwLjE0LFxuICAgIHN1bkdsb3dDb2xvcjogMHhmZmNjODAsXG4gICAgc3VuR2xvd0FscGhhOiAwLjE4LFxuICAgIHdhdGVyTGlnaHRCb29zdDogMC44NSxcbiAgfSxcbiAgbm9vbjoge1xuICAgIG5hbWU6ICdub29uJyxcbiAgICBsYWJlbDogJ05PT04nLFxuICAgIG9jZWFuVGludDogMHhmZmZmZmYsXG4gICAgaXNsYW5kVGludDogMHhmZmZmZmYsXG4gICAgZ3JhZGVDb2xvcjogMHgzOGQ5ZmYsXG4gICAgZ3JhZGVBbHBoYTogMC4wNSxcbiAgICBzdW5HbG93Q29sb3I6IDB4ZmZmOGUxLFxuICAgIHN1bkdsb3dBbHBoYTogMC4wOCxcbiAgICB3YXRlckxpZ2h0Qm9vc3Q6IDAuNjUsXG4gIH0sXG4gIGR1c2s6IHtcbiAgICBuYW1lOiAnZHVzaycsXG4gICAgbGFiZWw6ICdEVVNLJyxcbiAgICBvY2VhblRpbnQ6IDB4N2M3NGI4LFxuICAgIGlzbGFuZFRpbnQ6IDB4ZGU4ZjdhLFxuICAgIGdyYWRlQ29sb3I6IDB4YzIzYjZlLFxuICAgIGdyYWRlQWxwaGE6IDAuMjIsXG4gICAgc3VuR2xvd0NvbG9yOiAweGZmNTcyMixcbiAgICBzdW5HbG93QWxwaGE6IDAuMjQsXG4gICAgd2F0ZXJMaWdodEJvb3N0OiAxLjAsXG4gIH0sXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VGltZU9mRGF5Rm9yV2F2ZSh3YXZlOiBudW1iZXIpOiBUaW1lT2ZEYXkge1xuICBjb25zdCBtb2QgPSAoKHdhdmUgLSAxKSAlIDUpICsgMTtcbiAgaWYgKG1vZCA8PSAyKSByZXR1cm4gJ2Rhd24nO1xuICBpZiAobW9kIDw9IDQpIHJldHVybiAnbm9vbic7XG4gIHJldHVybiAnZHVzayc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRVbml0U2NhbGUodW5pdDogVW5pdFR5cGUpOiBudW1iZXIge1xuICBjb25zdCBzID0gVU5JVF9TUEVDU1t1bml0XTtcbiAgcmV0dXJuIHMudGFyZ2V0UHggLyBzLm9wYXF1ZVB4O1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyB3YXZlIGRlZmluaXRpb25zIHdpdGggYSBCb3NzIGV2ZXJ5IDUgd2F2ZXMgKFdhdmUgNSwgMTAsIDE1Li4uKS5cbiAqIFNob3djYXNlcyBhbGwgMTQgdW5pdHMgYWNyb3NzIHRoZSA1LXdhdmUgY3ljbGUgd2l0aCBjdXJ2ZWQgcGF0aHMgYW5kIGRpdmUtYm9tYmVycy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkV2F2ZURlZmluaXRpb24od2F2ZU51bWJlcjogbnVtYmVyKTogV2F2ZURlZmluaXRpb24ge1xuICBjb25zdCBjeWNsZUlkeCA9ICgod2F2ZU51bWJlciAtIDEpICUgNSkgKyAxO1xuICBjb25zdCB0aW1lT2ZEYXkgPSBnZXRUaW1lT2ZEYXlGb3JXYXZlKHdhdmVOdW1iZXIpO1xuXG4gIGlmIChjeWNsZUlkeCA9PT0gNSkge1xuICAgIHJldHVybiB7XG4gICAgICB3YXZlTnVtYmVyLFxuICAgICAgdGl0bGU6IHdhdmVOdW1iZXIgPT09IDUgPyAnRFJFQUROT1VHSFQgU0tZLUZPUlRSRVNTJyA6IGBTS1ktRk9SVFJFU1MgTUsuJHtNYXRoLmZsb29yKHdhdmVOdW1iZXIgLyA1KX1gLFxuICAgICAgdGltZU9mRGF5LFxuICAgICAgaXNCb3NzV2F2ZTogdHJ1ZSxcbiAgICAgIHNwYXduczogW1xuICAgICAgICB7IGRlbGF5OiAwLjYsIHVuaXQ6ICdwYXNzZW5nZXJfcGxhbmUnLCBwYXR0ZXJuOiAnYWxseUVzY29ydCcsIHN0YXJ0WE5vcm06IDAuMjgsIHBhcmFtOiAxIH0sXG4gICAgICBdLFxuICAgIH07XG4gIH1cblxuICBpZiAoY3ljbGVJZHggPT09IDEpIHtcbiAgICByZXR1cm4ge1xuICAgICAgd2F2ZU51bWJlcixcbiAgICAgIHRpdGxlOiAnQ09SQUwgQVRPTEwgUEFUUk9MJyxcbiAgICAgIHRpbWVPZkRheSxcbiAgICAgIGlzQm9zc1dhdmU6IGZhbHNlLFxuICAgICAgc3Bhd25zOiBbXG4gICAgICAgIHsgZGVsYXk6IDAuNCwgdW5pdDogJ2JpcGxhbmUnLCBwYXR0ZXJuOiAnc2luZVdlYXZlJywgc3RhcnRYTm9ybTogMC4yNSwgcGFyYW06IDEgfSxcbiAgICAgICAgeyBkZWxheTogMC45LCB1bml0OiAnYmlwbGFuZScsIHBhdHRlcm46ICdzaW5lV2VhdmUnLCBzdGFydFhOb3JtOiAwLjc1LCBwYXJhbTogLTEgfSxcbiAgICAgICAgeyBkZWxheTogMS41LCB1bml0OiAnc3BlZWRib2F0JywgcGF0dGVybjogJ3NlYUNydWlzZScsIHN0YXJ0WE5vcm06IDAuMzUsIHBhcmFtOiAxIH0sXG4gICAgICAgIHsgZGVsYXk6IDIuMCwgdW5pdDogJ3NhaWxib2F0JywgcGF0dGVybjogJ3NlYUNydWlzZScsIHN0YXJ0WE5vcm06IDAuNjgsIHBhcmFtOiAtMSB9LFxuICAgICAgICB7IGRlbGF5OiAyLjYsIHVuaXQ6ICdiaXBsYW5lJywgcGF0dGVybjogJ2JlemllckFyYycsIHN0YXJ0WE5vcm06IDAuMTUsIHBhcmFtOiAxIH0sXG4gICAgICAgIHsgZGVsYXk6IDMuMSwgdW5pdDogJ2JpcGxhbmUnLCBwYXR0ZXJuOiAnYmV6aWVyQXJjJywgc3RhcnRYTm9ybTogMC44NSwgcGFyYW06IC0xIH0sXG4gICAgICAgIHsgZGVsYXk6IDQuMCwgdW5pdDogJ2hvdF9haXJfYmFsbG9vbicsIHBhdHRlcm46ICdob3Zlck9yYml0Jywgc3RhcnRYTm9ybTogMC41LCBwYXJhbTogMSB9LFxuICAgICAgICB7IGRlbGF5OiA0LjgsIHVuaXQ6ICdkaXZlX2JvbWJlcicsIHBhdHRlcm46ICdkaXZlQm9tYmVyJywgc3RhcnRYTm9ybTogMC4zLCBwYXJhbTogMSB9LFxuICAgICAgICB7IGRlbGF5OiA1LjUsIHVuaXQ6ICdwYXNzZW5nZXJfcGxhbmUnLCBwYXR0ZXJuOiAnYWxseUVzY29ydCcsIHN0YXJ0WE5vcm06IDAuNzIsIHBhcmFtOiAtMSB9LFxuICAgICAgICB7IGRlbGF5OiA2LjQsIHVuaXQ6ICdmaWdodGVyX2pldCcsIHBhdHRlcm46ICdiZXppZXJBcmMnLCBzdGFydFhOb3JtOiAwLjIsIHBhcmFtOiAxIH0sXG4gICAgICAgIHsgZGVsYXk6IDcuMCwgdW5pdDogJ2ZpZ2h0ZXJfamV0JywgcGF0dGVybjogJ2JlemllckFyYycsIHN0YXJ0WE5vcm06IDAuOCwgcGFyYW06IC0xIH0sXG4gICAgICBdLFxuICAgIH07XG4gIH1cblxuICBpZiAoY3ljbGVJZHggPT09IDIpIHtcbiAgICByZXR1cm4ge1xuICAgICAgd2F2ZU51bWJlcixcbiAgICAgIHRpdGxlOiAnVElEQUwgQ0hBTk5FTCBSQUlEJyxcbiAgICAgIHRpbWVPZkRheSxcbiAgICAgIGlzQm9zc1dhdmU6IGZhbHNlLFxuICAgICAgc3Bhd25zOiBbXG4gICAgICAgIHsgZGVsYXk6IDAuNSwgdW5pdDogJ2hlbGljb3B0ZXInLCBwYXR0ZXJuOiAnaG92ZXJPcmJpdCcsIHN0YXJ0WE5vcm06IDAuMywgcGFyYW06IDEgfSxcbiAgICAgICAgeyBkZWxheTogMS4wLCB1bml0OiAnaGVsaWNvcHRlcicsIHBhdHRlcm46ICdob3Zlck9yYml0Jywgc3RhcnRYTm9ybTogMC43LCBwYXJhbTogLTEgfSxcbiAgICAgICAgeyBkZWxheTogMS44LCB1bml0OiAnc3VibWFyaW5lJywgcGF0dGVybjogJ3N1Ym1hcmluZUFtYnVzaCcsIHN0YXJ0WE5vcm06IDAuNSwgcGFyYW06IDEgfSxcbiAgICAgICAgeyBkZWxheTogMi41LCB1bml0OiAncGlyYXRlX3NoaXAnLCBwYXR0ZXJuOiAnc2VhQ3J1aXNlJywgc3RhcnRYTm9ybTogMC4yNiwgcGFyYW06IDEgfSxcbiAgICAgICAgeyBkZWxheTogMy4zLCB1bml0OiAnZGl2ZV9ib21iZXInLCBwYXR0ZXJuOiAnZGl2ZUJvbWJlcicsIHN0YXJ0WE5vcm06IDAuNzIsIHBhcmFtOiAtMSB9LFxuICAgICAgICB7IGRlbGF5OiA0LjIsIHVuaXQ6ICdyb2NrZXQnLCBwYXR0ZXJuOiAncm9ja2V0Q3VydmUnLCBzdGFydFhOb3JtOiAwLjIsIHBhcmFtOiAxIH0sXG4gICAgICAgIHsgZGVsYXk6IDQuNywgdW5pdDogJ3JvY2tldCcsIHBhdHRlcm46ICdyb2NrZXRDdXJ2ZScsIHN0YXJ0WE5vcm06IDAuOCwgcGFyYW06IC0xIH0sXG4gICAgICAgIHsgZGVsYXk6IDUuNSwgdW5pdDogJ3NwZWVkYm9hdCcsIHBhdHRlcm46ICdzZWFDcnVpc2UnLCBzdGFydFhOb3JtOiAwLjYyLCBwYXJhbTogLTEgfSxcbiAgICAgICAgeyBkZWxheTogNi4zLCB1bml0OiAnZmlnaHRlcl9qZXQnLCBwYXR0ZXJuOiAnc2luZVdlYXZlJywgc3RhcnRYTm9ybTogMC40LCBwYXJhbTogMSB9LFxuICAgICAgICB7IGRlbGF5OiA2LjksIHVuaXQ6ICdmaWdodGVyX2pldCcsIHBhdHRlcm46ICdzaW5lV2VhdmUnLCBzdGFydFhOb3JtOiAwLjYsIHBhcmFtOiAtMSB9LFxuICAgICAgXSxcbiAgICB9O1xuICB9XG5cbiAgaWYgKGN5Y2xlSWR4ID09PSAzKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHdhdmVOdW1iZXIsXG4gICAgICB0aXRsZTogJ0hJR0ggTk9PTiBJTlRFUkNFUFQnLFxuICAgICAgdGltZU9mRGF5LFxuICAgICAgaXNCb3NzV2F2ZTogZmFsc2UsXG4gICAgICBzcGF3bnM6IFtcbiAgICAgICAgeyBkZWxheTogMC40LCB1bml0OiAndWZvJywgcGF0dGVybjogJ2hvdmVyT3JiaXQnLCBzdGFydFhOb3JtOiAwLjUsIHBhcmFtOiAxIH0sXG4gICAgICAgIHsgZGVsYXk6IDEuMSwgdW5pdDogJ2RpdmVfYm9tYmVyJywgcGF0dGVybjogJ2RpdmVCb21iZXInLCBzdGFydFhOb3JtOiAwLjIyLCBwYXJhbTogMSB9LFxuICAgICAgICB7IGRlbGF5OiAxLjgsIHVuaXQ6ICdkaXZlX2JvbWJlcicsIHBhdHRlcm46ICdkaXZlQm9tYmVyJywgc3RhcnRYTm9ybTogMC43OCwgcGFyYW06IC0xIH0sXG4gICAgICAgIHsgZGVsYXk6IDIuNSwgdW5pdDogJ3Bhc3Nlbmdlcl9wbGFuZScsIHBhdHRlcm46ICdhbGx5RXNjb3J0Jywgc3RhcnRYTm9ybTogMC4zNSwgcGFyYW06IDEgfSxcbiAgICAgICAgeyBkZWxheTogMy4yLCB1bml0OiAncGlyYXRlX3NoaXAnLCBwYXR0ZXJuOiAnc2VhQ3J1aXNlJywgc3RhcnRYTm9ybTogMC43MiwgcGFyYW06IC0xIH0sXG4gICAgICAgIHsgZGVsYXk6IDQuMCwgdW5pdDogJ3N1Ym1hcmluZScsIHBhdHRlcm46ICdzdWJtYXJpbmVBbWJ1c2gnLCBzdGFydFhOb3JtOiAwLjMyLCBwYXJhbTogMSB9LFxuICAgICAgICB7IGRlbGF5OiA0LjgsIHVuaXQ6ICdob3RfYWlyX2JhbGxvb24nLCBwYXR0ZXJuOiAnaG92ZXJPcmJpdCcsIHN0YXJ0WE5vcm06IDAuNjgsIHBhcmFtOiAtMSB9LFxuICAgICAgICB7IGRlbGF5OiA1LjUsIHVuaXQ6ICdyb2NrZXQnLCBwYXR0ZXJuOiAncm9ja2V0Q3VydmUnLCBzdGFydFhOb3JtOiAwLjI4LCBwYXJhbTogMSB9LFxuICAgICAgICB7IGRlbGF5OiA2LjEsIHVuaXQ6ICdyb2NrZXQnLCBwYXR0ZXJuOiAncm9ja2V0Q3VydmUnLCBzdGFydFhOb3JtOiAwLjcyLCBwYXJhbTogLTEgfSxcbiAgICAgICAgeyBkZWxheTogNi45LCB1bml0OiAndWZvJywgcGF0dGVybjogJ2JlemllckFyYycsIHN0YXJ0WE5vcm06IDAuMTgsIHBhcmFtOiAxIH0sXG4gICAgICAgIHsgZGVsYXk6IDcuNSwgdW5pdDogJ2hlbGljb3B0ZXInLCBwYXR0ZXJuOiAnaG92ZXJPcmJpdCcsIHN0YXJ0WE5vcm06IDAuNTIsIHBhcmFtOiAtMSB9LFxuICAgICAgXSxcbiAgICB9O1xuICB9XG5cbiAgLy8gY3ljbGVJZHggPT09IDRcbiAgcmV0dXJuIHtcbiAgICB3YXZlTnVtYmVyLFxuICAgIHRpdGxlOiAnQVJDSElQRUxBR08gR0FVTlRMRVQnLFxuICAgIHRpbWVPZkRheSxcbiAgICBpc0Jvc3NXYXZlOiBmYWxzZSxcbiAgICBzcGF3bnM6IFtcbiAgICAgIHsgZGVsYXk6IDAuNCwgdW5pdDogJ2ZpZ2h0ZXJfamV0JywgcGF0dGVybjogJ2JlemllckFyYycsIHN0YXJ0WE5vcm06IDAuMTYsIHBhcmFtOiAxIH0sXG4gICAgICB7IGRlbGF5OiAwLjgsIHVuaXQ6ICdmaWdodGVyX2pldCcsIHBhdHRlcm46ICdiZXppZXJBcmMnLCBzdGFydFhOb3JtOiAwLjg0LCBwYXJhbTogLTEgfSxcbiAgICAgIHsgZGVsYXk6IDEuNSwgdW5pdDogJ3N1Ym1hcmluZScsIHBhdHRlcm46ICdzdWJtYXJpbmVBbWJ1c2gnLCBzdGFydFhOb3JtOiAwLjYyLCBwYXJhbTogLTEgfSxcbiAgICAgIHsgZGVsYXk6IDIuMSwgdW5pdDogJ3BpcmF0ZV9zaGlwJywgcGF0dGVybjogJ3NlYUNydWlzZScsIHN0YXJ0WE5vcm06IDAuMywgcGFyYW06IDEgfSxcbiAgICAgIHsgZGVsYXk6IDIuOCwgdW5pdDogJ2RpdmVfYm9tYmVyJywgcGF0dGVybjogJ2RpdmVCb21iZXInLCBzdGFydFhOb3JtOiAwLjUsIHBhcmFtOiAxIH0sXG4gICAgICB7IGRlbGF5OiAzLjYsIHVuaXQ6ICd1Zm8nLCBwYXR0ZXJuOiAnaG92ZXJPcmJpdCcsIHN0YXJ0WE5vcm06IDAuMjgsIHBhcmFtOiAxIH0sXG4gICAgICB7IGRlbGF5OiA0LjEsIHVuaXQ6ICd1Zm8nLCBwYXR0ZXJuOiAnaG92ZXJPcmJpdCcsIHN0YXJ0WE5vcm06IDAuNzIsIHBhcmFtOiAtMSB9LFxuICAgICAgeyBkZWxheTogNS4wLCB1bml0OiAncm9ja2V0JywgcGF0dGVybjogJ3JvY2tldEN1cnZlJywgc3RhcnRYTm9ybTogMC4yMiwgcGFyYW06IDEgfSxcbiAgICAgIHsgZGVsYXk6IDUuNCwgdW5pdDogJ3JvY2tldCcsIHBhdHRlcm46ICdyb2NrZXRDdXJ2ZScsIHN0YXJ0WE5vcm06IDAuNSwgcGFyYW06IC0xIH0sXG4gICAgICB7IGRlbGF5OiA1LjgsIHVuaXQ6ICdyb2NrZXQnLCBwYXR0ZXJuOiAncm9ja2V0Q3VydmUnLCBzdGFydFhOb3JtOiAwLjc4LCBwYXJhbTogMSB9LFxuICAgICAgeyBkZWxheTogNi42LCB1bml0OiAnaGVsaWNvcHRlcicsIHBhdHRlcm46ICdob3Zlck9yYml0Jywgc3RhcnRYTm9ybTogMC40LCBwYXJhbTogMSB9LFxuICAgICAgeyBkZWxheTogNy4yLCB1bml0OiAnZGl2ZV9ib21iZXInLCBwYXR0ZXJuOiAnZGl2ZUJvbWJlcicsIHN0YXJ0WE5vcm06IDAuNywgcGFyYW06IC0xIH0sXG4gICAgICB7IGRlbGF5OiA3LjksIHVuaXQ6ICdzYWlsYm9hdCcsIHBhdHRlcm46ICdzZWFDcnVpc2UnLCBzdGFydFhOb3JtOiAwLjQ1LCBwYXJhbTogMSB9LFxuICAgIF0sXG4gIH07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQVVESU9fS0VZUywgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgYnVpbGRXYXZlRGVmaW5pdGlvbixcbiAgZ2V0VGltZU9mRGF5Rm9yV2F2ZSxcbiAgZ2V0VW5pdFNjYWxlLFxuICBMSUdIVElOR19QQUxFVFRFUyxcbiAgTUlTQ19BU1NFVFMsXG4gIFVOSVRfU1BFQ1MsXG59IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgeyBsb2FkSGlnaFNjb3JlLCBwb2xsSGFyZHdhcmVHYW1lcGFkLCBzYXZlSGlnaFNjb3JlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgQWN0aXZlRW5lbXksIHN0ZXBFbmVteU1vdmVtZW50IH0gZnJvbSAnLi4vc3lzdGVtcy9FbmVteU1vdmVtZW50JztcbmltcG9ydCB7IE9jZWFuTGlnaHRpbmdTeXN0ZW0gfSBmcm9tICcuLi9zeXN0ZW1zL09jZWFuTGlnaHRpbmcnO1xuaW1wb3J0IHtcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFRpbWVPZkRheSxcbiAgV2F2ZURlZmluaXRpb24sXG4gIFdhdmVTcGF3bkVudHJ5LFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBCdWxsZXQge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgZGFtYWdlOiBudW1iZXI7XG4gIGZyb21QbGF5ZXI6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBQb3dlclVwIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICB2eTogbnVtYmVyO1xuICBhZ2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEJvc3NFbnRpdHkge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGhwOiBudW1iZXI7XG4gIG1heEhwOiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBmaXJlVGltZXI6IG51bWJlcjtcbiAgcGF0dGVybkluZGV4OiBudW1iZXI7XG4gIGhpdEZsYXNoVGltZXI6IG51bWJlcjtcbiAgZW50ZXJpbmc6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBDb3JlIHN5c3RlbXNcbiAgcHJpdmF0ZSBvY2VhbiE6IE9jZWFuTGlnaHRpbmdTeXN0ZW07XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgdGVsZWdyYXBoR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11enpsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgd2F2ZSA9IDE7XG4gIHByaXZhdGUgdGltZU9mRGF5OiBUaW1lT2ZEYXkgPSAnZGF3bic7XG4gIHByaXZhdGUgc3ByZWFkTGV2ZWwgPSAxOyAvLyAxID0gVHdpbiBWdWxjYW4sIDIgPSAzLXdheSBTcHJlYWQsIDMgPSA1LXdheSBTcHJlYWQsIDQgPSA3LXdheSBTcHJlYWRcbiAgcHJpdmF0ZSBhdXRvRmlyZSA9IHRydWU7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gUGxheWVyIHN0YXRlXG4gIHByaXZhdGUgcGxheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBwbGF5ZXJWeCA9IDA7XG4gIHByaXZhdGUgcGxheWVyVnkgPSAwO1xuICBwcml2YXRlIHBsYXllckJhbms6ICdsZWZ0JyB8ICdsZXZlbCcgfCAncmlnaHQnID0gJ2xldmVsJztcbiAgcHJpdmF0ZSBmaXJlQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGludnVsblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBtdXp6bGVGbGFzaFRpbWVyID0gMDtcbiAgcHJpdmF0ZSB0aWRhbFB1c2hYID0gMDtcblxuICAvLyBFbnRpdGllc1xuICBwcml2YXRlIG5leHRFbmVteUlkID0gMTtcbiAgcHJpdmF0ZSBlbmVtaWVzOiBBY3RpdmVFbmVteVtdID0gW107XG4gIHByaXZhdGUgYnVsbGV0czogQnVsbGV0W10gPSBbXTtcbiAgcHJpdmF0ZSBwb3dlclVwczogUG93ZXJVcFtdID0gW107XG4gIHByaXZhdGUgYm9zczogQm9zc0VudGl0eSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIFdhdmUgc2NoZWR1bGVyXG4gIHByaXZhdGUgY3VycmVudFdhdmVEZWY6IFdhdmVEZWZpbml0aW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgd2F2ZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwZW5kaW5nU3Bhd25zOiBXYXZlU3Bhd25FbnRyeVtdID0gW107XG4gIHByaXZhdGUgd2F2ZUNsZWFyRGVsYXkgPSAwO1xuICBwcml2YXRlIGJvc3NXYXJuVGltZXIgPSAwO1xuXG4gIC8vIElucHV0XG4gIHByaXZhdGUgY3Vyc29ycyE6IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleXMhOiB7XG4gICAgVzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBBOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgRDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTUEFDRTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBaOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEo6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgRjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBFTlRFUjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcbiAgcHJpdmF0ZSBwb2ludGVyRG93biA9IGZhbHNlO1xuICBwcml2YXRlIHBvaW50ZXJUYXJnZXRYID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyVGFyZ2V0WSA9IDA7XG4gIHByaXZhdGUgbGFzdEdhbWVwYWRTdGFydCA9IGZhbHNlO1xuXG4gIC8vIEhVRCAmIG92ZXJsYXlzIChhbGwgaW4tY2FudmFzLCBzY3JvbGxGYWN0b3IgMClcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhpVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxpdmVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNwcmVhZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB3YXZlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpbWVCYWRnZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhdXRvRmlyZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aWRhbEluZGljYXRvciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEJvc3MgSFAgYmFyXG4gIHByaXZhdGUgYm9zc0JhckJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBib3NzQmFyRmlsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgYm9zc0JhckxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQmFubmVyICYgb3ZlcmxheXNcbiAgcHJpdmF0ZSBiYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmFubmVyU3ViVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJhbm5lclRpbWVyID0gMDtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZ2FtZU92ZXJPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnYW1lT3ZlclN0YXRzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFJlc2l6ZSBoYW5kbGVyIHJlZmVyZW5jZSBmb3IgY2xlYW4gdGVhcmRvd25cbiAgcHJpdmF0ZSBib3VuZFJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBmbGFncyAoUGhhc2VyIHJldXNlcyBzaW5nbGV0b24gU2NlbmUgaW5zdGFuY2VzIGFjcm9zcyByZXN0YXJ0cylcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy53YXZlID0gMTtcbiAgICB0aGlzLnRpbWVPZkRheSA9ICdkYXduJztcbiAgICB0aGlzLnNwcmVhZExldmVsID0gMTtcbiAgICB0aGlzLmF1dG9GaXJlID0gdHJ1ZTtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMucGxheWVyVnggPSAwO1xuICAgIHRoaXMucGxheWVyVnkgPSAwO1xuICAgIHRoaXMucGxheWVyQmFuayA9ICdsZXZlbCc7XG4gICAgdGhpcy5maXJlQ29vbGRvd24gPSAwO1xuICAgIHRoaXMuaW52dWxuVGltZXIgPSAwO1xuICAgIHRoaXMubXV6emxlRmxhc2hUaW1lciA9IDA7XG4gICAgdGhpcy50aWRhbFB1c2hYID0gMDtcbiAgICB0aGlzLmVuZW1pZXMgPSBbXTtcbiAgICB0aGlzLmJ1bGxldHMgPSBbXTtcbiAgICB0aGlzLnBvd2VyVXBzID0gW107XG4gICAgdGhpcy5ib3NzID0gbnVsbDtcbiAgICB0aGlzLmN1cnJlbnRXYXZlRGVmID0gbnVsbDtcbiAgICB0aGlzLnBlbmRpbmdTcGF3bnMgPSBbXTtcbiAgICB0aGlzLndhdmVUaW1lciA9IDA7XG4gICAgdGhpcy53YXZlQ2xlYXJEZWxheSA9IDA7XG4gICAgdGhpcy5ib3NzV2FyblRpbWVyID0gMDtcbiAgICB0aGlzLmJhbm5lclRpbWVyID0gMDtcbiAgICB0aGlzLnBvaW50ZXJEb3duID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIC8vIDEuIE9jZWFuLCBjb3JhbCBhdG9sbHMsIHRpZGFsIGN1cnJlbnRzLCBEYXduLT5Ob29uLT5EdXNrIGxpZ2h0aW5nXG4gICAgdGhpcy5vY2VhbiA9IG5ldyBPY2VhbkxpZ2h0aW5nU3lzdGVtKHRoaXMsIHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKHRoaXMpO1xuXG4gICAgLy8gMi4gRGl2ZS1ib21iZXIgdGVsZWdyYXBoIHdhcm5pbmcgbGluZXMgJiBtdXp6bGUgZmxhc2hlc1xuICAgIHRoaXMudGVsZWdyYXBoR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyOCk7XG4gICAgdGhpcy5tdXp6bGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMyKTtcblxuICAgIC8vIDMuIFBsYXllciBmaWdodGVyIHBsYW5lIChwb2ludGluZyBVUCwgM3g0IGJhbmtpbmcgKyBmbGFtZSBmbGlja2VyKVxuICAgIGNvbnN0IHBTY2FsZSA9IGdldFVuaXRTY2FsZSgncGxheWVyX3BsYW5lJyk7XG4gICAgdGhpcy5wbGF5ZXIgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSh3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC43OCwgJ3BsYXllcl9wbGFuZScsIDApXG4gICAgICAuc2V0U2NhbGUocFNjYWxlKVxuICAgICAgLnNldERlcHRoKDMwKVxuICAgICAgLnBsYXkoJ3BsYXllcl9sZXZlbCcpO1xuXG4gICAgLy8gNC4gSW5wdXQgc2V0dXBcbiAgICB0aGlzLnNldHVwSW5wdXQoKTtcblxuICAgIC8vIDUuIEluLWNhbnZhcyBIVUQsIEJvc3MgQmFyLCBUaXRsZSBPdmVybGF5LCBHYW1lIE92ZXIgT3ZlcmxheVxuICAgIHRoaXMuY3JlYXRlSHVkKCk7XG4gICAgdGhpcy5jcmVhdGVUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmNyZWF0ZUdhbWVPdmVyT3ZlcmxheSgpO1xuICAgIHRoaXMubGF5b3V0VUkod2lkdGgsIGhlaWdodCk7XG5cbiAgICAvLyA2LiBIeWRyYXRlIGhpZ2ggc2NvcmUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgbG9hZEhpZ2hTY29yZSgpLnRoZW4oKGhpKSA9PiB7XG4gICAgICBpZiAoaGkgPiB0aGlzLmhpZ2hTY29yZSkge1xuICAgICAgICB0aGlzLmhpZ2hTY29yZSA9IGhpO1xuICAgICAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyA3LiBSZXNpemUgbGlzdGVuZXIgKGNsZWFuZWQgdXAgb24gc2h1dGRvd24pXG4gICAgdGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlUmVzaXplKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZShQaGFzZXIuU2NlbmVzLkV2ZW50cy5TSFVURE9XTiwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYm91bmRSZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgdGhpcy5vY2Vhbi5kZXN0cm95KCk7XG4gICAgICB0aGlzLmF1ZGlvLmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIC8vIDguIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dCgpOiB2b2lkIHtcbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ7XG4gICAgaWYgKGtiKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSBrYi5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLmtleXMgPSB7XG4gICAgICAgIFc6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIEE6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIFM6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIEQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIFNQQUNFOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgICAgWjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5aKSxcbiAgICAgICAgSjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5KKSxcbiAgICAgICAgRjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5GKSxcbiAgICAgICAgRU5URVI6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLFxuICAgICAgfTtcblxuICAgICAga2Iub24oJ2tleWRvd24tRicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLnRvZ2dsZUF1dG9GaXJlKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICBrYi5vbigna2V5ZG93bi1NJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnRvZ2dsZU11dGUoKTtcbiAgICAgIH0pO1xuXG4gICAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgICAgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIGtiLm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBUb3VjaCAvIG1vdXNlIGRyYWcgZmxpZ2h0IHN1cHBvcnRcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgcG9pbnRlci55ID4gNjgpIHtcbiAgICAgICAgdGhpcy5wb2ludGVyRG93biA9IHRydWU7XG4gICAgICAgIHRoaXMucG9pbnRlclRhcmdldFggPSBwb2ludGVyLng7XG4gICAgICAgIHRoaXMucG9pbnRlclRhcmdldFkgPSBwb2ludGVyLnkgLSAzNjtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMucG9pbnRlckRvd24gJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnBvaW50ZXJUYXJnZXRYID0gcG9pbnRlci54O1xuICAgICAgICB0aGlzLnBvaW50ZXJUYXJnZXRZID0gcG9pbnRlci55IC0gMzY7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyRG93biA9IGZhbHNlO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjApO1xuXG4gICAgY29uc3QgcGxhdGVTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDcxOTJkY2MnLFxuICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICBzdHJva2U6ICcjMDIwNjE3JyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9O1xuXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZC50ZXh0KDE2LCAxNCwgJ1NDT1JFIDAwMDAwMCcsIHBsYXRlU3R5bGUpLnNldE9yaWdpbigwLCAwKTtcbiAgICB0aGlzLmhpVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxNiwgNDAsICdISSAwMDAwMDAnLCB7IC4uLnBsYXRlU3R5bGUsIGZvbnRTaXplOiAnMTJweCcsIGNvbG9yOiAnI2ZkZTA0NycgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICB0aGlzLmxpdmVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxNiwgNjYsICdMSVZFUyBcdTI2NjVcdTI2NjVcdTI2NjUnLCB7IC4uLnBsYXRlU3R5bGUsIGZvbnRTaXplOiAnMTRweCcsIGNvbG9yOiAnI2ZiNzE4NScgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICB0aGlzLnNwcmVhZFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMTYsIDkyLCAnU1BSRUFEIExWLjEnLCB7IC4uLnBsYXRlU3R5bGUsIGZvbnRTaXplOiAnMTJweCcsIGNvbG9yOiAnIzdkZDNmYycgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICAvLyBUb3AtY2VudGVyIHdhdmUgJiBsaWdodGluZyBiYWRnZVxuICAgIHRoaXMud2F2ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTQsICdXQVZFIDEnLCB7IC4uLnBsYXRlU3R5bGUsIGZvbnRTaXplOiAnMTZweCcsIGNvbG9yOiAnI2ZmZmZmZicgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKTtcblxuICAgIHRoaXMudGltZUJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA0MiwgJ0RBV04nLCB7IC4uLnBsYXRlU3R5bGUsIGZvbnRTaXplOiAnMTFweCcsIGNvbG9yOiAnI2ZkYmE3NCcgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKTtcblxuICAgIC8vIFRpZGFsIGN1cnJlbnQgaW5kaWNhdG9yIChiZWxvdyB3YXZlIGJhZGdlLCBvbmx5IHZpc2libGUgd2hlbiBwdXNoaW5nIHBsYXllcilcbiAgICB0aGlzLnRpZGFsSW5kaWNhdG9yID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDY2LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjNWVlYWQ0JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA0MmYyZWNjJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiAzIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBUb3AtcmlnaHQgaW50ZXJhY3RpdmUgY29udHJvbHNcbiAgICB0aGlzLmF1dG9GaXJlQnRuID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDE0LCAnQVVUTzogT04gW0ZdJywge1xuICAgICAgICAuLi5wbGF0ZVN0eWxlLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyM4NmVmYWMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgIC5vbigncG9pbnRlcmRvd24nLCAoX3A6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfeDogbnVtYmVyLCBfeTogbnVtYmVyLCBldjogUGhhc2VyLlR5cGVzLklucHV0LkV2ZW50RGF0YSkgPT4ge1xuICAgICAgICBldi5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgdGhpcy50b2dnbGVBdXRvRmlyZSgpO1xuICAgICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNDIsICdTRlg6IE9OIFtNXScsIHtcbiAgICAgICAgLi4ucGxhdGVTdHlsZSxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjY2JkNWUxJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAub24oJ3BvaW50ZXJkb3duJywgKF9wOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX3g6IG51bWJlciwgX3k6IG51bWJlciwgZXY6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEpID0+IHtcbiAgICAgICAgZXYuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMudG9nZ2xlTXV0ZSgpO1xuICAgICAgfSk7XG5cbiAgICAvLyBCb3NzIEhQIGJhciAodG9wIGNlbnRlciBiZWxvdyB3YXZlIGJhZGdlKVxuICAgIHRoaXMuYm9zc0JhckJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgNzQsIDI4MCwgMTYsIDB4MWUwYTE0LCAwLjkpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmNDNmNWUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5ib3NzQmFyRmlsbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDc0LCAyNzQsIDEwLCAweGY0M2Y1ZSwgMSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuYm9zc0JhckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDkwLCAnU0tZLURSRUFETk9VR0hUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmRhNGFmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzAyMDYxNycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFRyYW5zaWVudCBjZW50ZXIgd2F2ZS93YXJuaW5nIGJhbm5lclxuICAgIHRoaXMuYmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnUHJlc3NTdGFydDJQLCBTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgICBzdHJva2U6ICcjMDcxOTJkJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmJhbm5lclN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2UwZjJmZScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzE5MmRjYycsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTAsIHk6IDQgfSxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuc2NvcmVUZXh0LFxuICAgICAgdGhpcy5oaVRleHQsXG4gICAgICB0aGlzLmxpdmVzVGV4dCxcbiAgICAgIHRoaXMuc3ByZWFkVGV4dCxcbiAgICAgIHRoaXMud2F2ZVRleHQsXG4gICAgICB0aGlzLnRpbWVCYWRnZVRleHQsXG4gICAgICB0aGlzLnRpZGFsSW5kaWNhdG9yLFxuICAgICAgdGhpcy5hdXRvRmlyZUJ0bixcbiAgICAgIHRoaXMubXV0ZUJ0bixcbiAgICAgIHRoaXMuYm9zc0JhckJnLFxuICAgICAgdGhpcy5ib3NzQmFyRmlsbCxcbiAgICAgIHRoaXMuYm9zc0JhckxhYmVsLFxuICAgICAgdGhpcy5iYW5uZXJUZXh0LFxuICAgICAgdGhpcy5iYW5uZXJTdWJUZXh0LFxuICAgIF0pO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDcwKTtcblxuICAgIGNvbnN0IGJhY2tpbmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA1NjAsIDMyMCwgMHgwNjE1MjksIDAuNzgpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHgzOGJkZjgpO1xuXG4gICAgY29uc3QgdGl0bGVNYWluID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMDQsICdTS1lXQVJEXFxuQVJDSElQRUxBR08nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdQcmVzc1N0YXJ0MlAsIFNpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjA4YScsXG4gICAgICAgIHN0cm9rZTogJyMwYzI0NDQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3VidGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTI2LCAnQ09SQUwgQVRPTEwgVkVSVElDQUwgU0hPT1QtXFwnRU0tVVAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyM3ZGQzZmMnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAzOCwgMjUwLCA1MiwgMHhlYTU4MGMsIDEpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZWYwOGEpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29uc3QgYnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMzgsICdMQVVOQ0ggU09SVElFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzQzMTQwNycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBidG5CZy5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBidG5CZy5zZXRGaWxsU3R5bGUoMHhmOTczMTYsIDEpKTtcbiAgICBidG5CZy5vbigncG9pbnRlcm91dCcsICgpID0+IGJ0bkJnLnNldEZpbGxTdHlsZSgweGVhNTgwYywgMSkpO1xuICAgIGJ0bkJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBjb250cm9scyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgMTA4LFxuICAgICAgICAnTU9WRTogV0FTRCAvIEFSUk9XUyAgXHUyMDIyICBGSVJFOiBTUEFDRSAvIFogLyBKICBcdTIwMjIgIEFVVE8tRklSRTogRlxcbkNPTExFQ1QgW1NdIEZPUiBTUFJFQUQgU0hPVCAgXHUyMDIyICBCT1NTIEVWRVJZIDUgV0FWRVMnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNjYmQ1ZTEnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogNixcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkKFtiYWNraW5nLCB0aXRsZU1haW4sIHN1YnRpdGxlLCBidG5CZywgYnRuTGFiZWwsIGNvbnRyb2xzXSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNzUpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgYmFja2luZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDQ0MCwgMjcwLCAweDE2MDkxNywgMC44OClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGY0M2Y1ZSk7XG5cbiAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC04OCwgJ01JU1NJT04gRkFJTEVEJywge1xuICAgICAgICBmb250RmFtaWx5OiAnUHJlc3NTdGFydDJQLCBTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyNmYjcxODUnLFxuICAgICAgICBzdHJva2U6ICcjMmUwODE0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZ2FtZU92ZXJTdGF0c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTE4LCAnU0NPUkU6IDBcXG5XQVZFIFJFQUNIRUQ6IDFcXG5ISUdIIFNDT1JFOiAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCByZXRyeUJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgNzQsIDIzMCwgNDgsIDB4MDI4NGM3LCAxKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4N2RkM2ZjKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGNvbnN0IHJldHJ5TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNzQsICdGTFkgQUdBSU4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMDgyZjQ5JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHJldHJ5Qmcub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gcmV0cnlCZy5zZXRGaWxsU3R5bGUoMHgwZWE1ZTksIDEpKTtcbiAgICByZXRyeUJnLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gcmV0cnlCZy5zZXRGaWxsU3R5bGUoMHgwMjg0YzcsIDEpKTtcbiAgICByZXRyeUJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheS5hZGQoW2JhY2tpbmcsIGhlYWRpbmcsIHRoaXMuZ2FtZU92ZXJTdGF0c1RleHQsIHJldHJ5QmcsIHJldHJ5TGFiZWxdKTtcbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheS5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFVJKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFkID0gMTY7XG4gICAgY29uc3QgY29tcGFjdCA9IHdpZHRoIDwgNjQwO1xuXG4gICAgdGhpcy5zY29yZVRleHQuc2V0UG9zaXRpb24ocGFkLCAxMikuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jyk7XG4gICAgdGhpcy5oaVRleHQuc2V0UG9zaXRpb24ocGFkLCBjb21wYWN0ID8gMzYgOiAzOCk7XG4gICAgdGhpcy5saXZlc1RleHQuc2V0UG9zaXRpb24ocGFkLCBjb21wYWN0ID8gNTggOiA2Mik7XG4gICAgdGhpcy5zcHJlYWRUZXh0LnNldFBvc2l0aW9uKHBhZCwgY29tcGFjdCA/IDgyIDogODgpO1xuXG4gICAgdGhpcy53YXZlVGV4dC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgMTIpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcpO1xuICAgIHRoaXMudGltZUJhZGdlVGV4dC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgMzgpO1xuICAgIHRoaXMudGlkYWxJbmRpY2F0b3Iuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIDYyKTtcblxuICAgIHRoaXMuYXV0b0ZpcmVCdG4uc2V0UG9zaXRpb24od2lkdGggLSBwYWQsIDEyKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24od2lkdGggLSBwYWQsIDM4KTtcblxuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigyODAsIHdpZHRoIC0gMjIwKTtcbiAgICB0aGlzLmJvc3NCYXJCZy5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgNzIpLnNldFNpemUoYmFyVywgMTYpO1xuICAgIHRoaXMuYm9zc0JhckZpbGwuc2V0UG9zaXRpb24od2lkdGggKiAwLjUgLSBiYXJXICogMC41ICsgMywgNzIpO1xuICAgIHRoaXMuYm9zc0JhckxhYmVsLnNldFBvc2l0aW9uKHdpZHRoICogMC41LCA4Nik7XG5cbiAgICB0aGlzLmJhbm5lclRleHQuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuMzYpO1xuICAgIHRoaXMuYmFubmVyU3ViVGV4dC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC4zNiArIDM4KTtcblxuICAgIGNvbnN0IHRpdGxlU2NhbGUgPSBNYXRoLm1pbigxLCAod2lkdGggLSAzMikgLyA1ODApO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFBvc2l0aW9uKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjQ0KS5zZXRTY2FsZSh0aXRsZVNjYWxlKTtcbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC40OCkuc2V0U2NhbGUoTWF0aC5taW4oMSwgKHdpZHRoIC0gMzIpIC8gNDYwKSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMub2NlYW4ucmVzaXplKHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMubGF5b3V0VUkod2lkdGgsIGhlaWdodCk7XG4gICAgaWYgKHRoaXMucGxheWVyKSB7XG4gICAgICB0aGlzLnBsYXllci54ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wbGF5ZXIueCwgMzYsIHdpZHRoIC0gMzYpO1xuICAgICAgdGhpcy5wbGF5ZXIueSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGxheWVyLnksIDgwLCBoZWlnaHQgLSA0Mik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5jbGVhckFsbENvbWJhdEVudGl0aWVzKCk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLndhdmUgPSAxO1xuICAgIHRoaXMuc3ByZWFkTGV2ZWwgPSAxO1xuICAgIHRoaXMuaW52dWxuVGltZXIgPSAxLjY7XG4gICAgdGhpcy5maXJlQ29vbGRvd24gPSAwO1xuICAgIHRoaXMucGxheWVyVnggPSAwO1xuICAgIHRoaXMucGxheWVyVnkgPSAwO1xuICAgIHRoaXMucGxheWVyQmFuayA9ICdsZXZlbCc7XG5cbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5wbGF5ZXJcbiAgICAgIC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC44KVxuICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgIC5zZXRBbHBoYSgxKVxuICAgICAgLmNsZWFyVGludCgpXG4gICAgICAuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSlcbiAgICAgIC5wbGF5KCdwbGF5ZXJfbGV2ZWwnLCB0cnVlKTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICB0aGlzLmJlZ2luV2F2ZSgxKTtcbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQWxsQ29tYmF0RW50aXRpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBlIG9mIHRoaXMuZW5lbWllcykgZS5zcHJpdGUuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1bGxldHMpIGIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wb3dlclVwcykgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIGlmICh0aGlzLmJvc3MpIHtcbiAgICAgIHRoaXMuYm9zcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgdGhpcy5ib3NzID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5lbmVtaWVzID0gW107XG4gICAgdGhpcy5idWxsZXRzID0gW107XG4gICAgdGhpcy5wb3dlclVwcyA9IFtdO1xuICAgIHRoaXMudGVsZWdyYXBoR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5tdXp6bGVHZnguY2xlYXIoKTtcbiAgICB0aGlzLnNldEJvc3NCYXJWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgYmVnaW5XYXZlKHdhdmVOdW06IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2F2ZSA9IHdhdmVOdW07XG4gICAgY29uc3QgZGVmID0gYnVpbGRXYXZlRGVmaW5pdGlvbih3YXZlTnVtKTtcbiAgICB0aGlzLmN1cnJlbnRXYXZlRGVmID0gZGVmO1xuICAgIHRoaXMucGVuZGluZ1NwYXducyA9IGRlZi5zcGF3bnMubWFwKChzKSA9PiAoeyAuLi5zIH0pKTtcbiAgICB0aGlzLndhdmVUaW1lciA9IDA7XG4gICAgdGhpcy53YXZlQ2xlYXJEZWxheSA9IDA7XG4gICAgdGhpcy50aW1lT2ZEYXkgPSBnZXRUaW1lT2ZEYXlGb3JXYXZlKHdhdmVOdW0pO1xuICAgIHRoaXMub2NlYW4uc2V0VGltZU9mRGF5KHRoaXMudGltZU9mRGF5KTtcblxuICAgIGlmIChkZWYuaXNCb3NzV2F2ZSkge1xuICAgICAgdGhpcy5ib3NzV2FyblRpbWVyID0gMi4wO1xuICAgICAgdGhpcy5zaG93QmFubmVyKCdXQVJOSU5HOiBCT1NTIEFQUFJPQUNISU5HJywgZGVmLnRpdGxlLCAyLjQsICcjZmI3MTg1Jyk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoQVVESU9fS0VZUy5ib3NzV2FybiwgMC41NSwgMC4wMik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHRvZExhYmVsID0gTElHSFRJTkdfUEFMRVRURVNbdGhpcy50aW1lT2ZEYXldLmxhYmVsO1xuICAgICAgdGhpcy5zaG93QmFubmVyKGBXQVZFICR7d2F2ZU51bX1gLCBgJHtkZWYudGl0bGV9ICBcdTIwMjIgICR7dG9kTGFiZWx9YCwgMi4xLCAnI2ZlZjA4YScpO1xuICAgIH1cblxuICAgIHRoaXMucmVmcmVzaEh1ZFRleHQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Jhbm5lcih0aXRsZTogc3RyaW5nLCBzdWJ0aXRsZTogc3RyaW5nLCBkdXJhdGlvbjogbnVtYmVyLCBjb2xvciA9ICcjZmVmMDhhJyk6IHZvaWQge1xuICAgIHRoaXMuYmFubmVyVGV4dC5zZXRUZXh0KHRpdGxlKS5zZXRDb2xvcihjb2xvcikuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmJhbm5lclN1YlRleHQuc2V0VGV4dChzdWJ0aXRsZSkuc2V0VmlzaWJsZShCb29sZWFuKHN1YnRpdGxlKSk7XG4gICAgdGhpcy5iYW5uZXJUaW1lciA9IGR1cmF0aW9uO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRCb3NzQmFyVmlzaWJsZSh2aXNpYmxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5ib3NzQmFyQmcuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLmJvc3NCYXJGaWxsLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgdGhpcy5ib3NzQmFyTGFiZWwuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlQXV0b0ZpcmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdXRvRmlyZSA9ICF0aGlzLmF1dG9GaXJlO1xuICAgIHRoaXMucmVmcmVzaEh1ZFRleHQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hIdWRUZXh0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7U3RyaW5nKHRoaXMuc2NvcmUpLnBhZFN0YXJ0KDYsICcwJyl9YCk7XG4gICAgdGhpcy5oaVRleHQuc2V0VGV4dChgSEkgJHtTdHJpbmcodGhpcy5oaWdoU2NvcmUpLnBhZFN0YXJ0KDYsICcwJyl9YCk7XG4gICAgY29uc3QgaGVhcnRzID0gJ1x1MjY2NScucmVwZWF0KE1hdGgubWF4KDAsIHRoaXMubGl2ZXMpKTtcbiAgICB0aGlzLmxpdmVzVGV4dC5zZXRUZXh0KGBMSVZFUyAke2hlYXJ0cyB8fCAnLS0tJ31gKTtcbiAgICB0aGlzLnNwcmVhZFRleHQuc2V0VGV4dChcbiAgICAgIHRoaXMuc3ByZWFkTGV2ZWwgPj0gNCA/ICdTUFJFQUQgTUFYJyA6IGBTUFJFQUQgTFYuJHt0aGlzLnNwcmVhZExldmVsfWBcbiAgICApO1xuICAgIHRoaXMud2F2ZVRleHQuc2V0VGV4dChgV0FWRSAke3RoaXMud2F2ZX1gKTtcbiAgICBjb25zdCBwYWwgPSBMSUdIVElOR19QQUxFVFRFU1t0aGlzLnRpbWVPZkRheV07XG4gICAgdGhpcy50aW1lQmFkZ2VUZXh0LnNldFRleHQocGFsLmxhYmVsKTtcbiAgICB0aGlzLmF1dG9GaXJlQnRuXG4gICAgICAuc2V0VGV4dCh0aGlzLmF1dG9GaXJlID8gJ0FVVE86IE9OIFtGXScgOiAnQVVUTzogT0ZGIFtGXScpXG4gICAgICAuc2V0Q29sb3IodGhpcy5hdXRvRmlyZSA/ICcjODZlZmFjJyA6ICcjZjg3MTcxJyk7XG4gICAgdGhpcy5tdXRlQnRuXG4gICAgICAuc2V0VGV4dCh0aGlzLmF1ZGlvLm11dGVkID8gJ1NGWDogT0ZGIFtNXScgOiAnU0ZYOiBPTiBbTV0nKVxuICAgICAgLnNldENvbG9yKHRoaXMuYXVkaW8ubXV0ZWQgPyAnI2Y4NzE3MScgOiAnI2NiZDVlMScpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG5cbiAgICAvLyBBbHdheXMgYW5pbWF0ZSBvY2VhbiwgY29yYWwgYXRvbGxzLCBhbmQgbGlnaHRpbmcgZXZlbiBvbiBUaXRsZSAvIEdhbWUgT3ZlclxuICAgIHRoaXMub2NlYW4udXBkYXRlKGR0KTtcblxuICAgIC8vIENoZWNrIGdhbWVwYWQgc3RhcnQgYnV0dG9uIG9uIHRpdGxlL2dhbWVvdmVyXG4gICAgY29uc3QgZ3AgPSBwb2xsSGFyZHdhcmVHYW1lcGFkKCk7XG4gICAgaWYgKGdwLnN0YXJ0ICYmICF0aGlzLmxhc3RHYW1lcGFkU3RhcnQgJiYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSkge1xuICAgICAgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICB9XG4gICAgdGhpcy5sYXN0R2FtZXBhZFN0YXJ0ID0gZ3Auc3RhcnQ7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEdlbnRsZSBpZGxlIGJhbmtpbmcgc2hvd2Nhc2Ugb24gdGl0bGUgc2NyZWVuXG4gICAgICBjb25zdCB0ID0gdGhpcy50aW1lLm5vdyAqIDAuMDAxO1xuICAgICAgdGhpcy5wbGF5ZXIueCA9IHdpZHRoICogMC41ICsgTWF0aC5zaW4odCAqIDEuMSkgKiA3MDtcbiAgICAgIHRoaXMucGxheWVyLnkgPSBoZWlnaHQgKiAwLjc4ICsgTWF0aC5jb3ModCAqIDEuNikgKiAxMjtcbiAgICAgIGNvbnN0IHZ4ID0gTWF0aC5jb3ModCAqIDEuMSkgKiA3MDtcbiAgICAgIHRoaXMuYXBwbHlQbGF5ZXJCYW5raW5nKHZ4LCBkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAxLiBVcGRhdGUgdHJhbnNpZW50IGNlbnRlciBiYW5uZXJcbiAgICBpZiAodGhpcy5iYW5uZXJUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5iYW5uZXJUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYmFubmVyVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5iYW5uZXJTdWJUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFBsYXllciBtb3ZlbWVudCwgdGlkYWwgY3VycmVudCBwdXNoLCBiYW5raW5nLCBhbmQgc2hvb3RpbmdcbiAgICB0aGlzLnVwZGF0ZVBsYXllcihkdCwgd2lkdGgsIGhlaWdodCwgZ3ApO1xuXG4gICAgLy8gMy4gV2F2ZSAmIGJvc3Mgc3Bhd25pbmdcbiAgICB0aGlzLnVwZGF0ZVdhdmVTcGF3bmVyKGR0LCB3aWR0aCk7XG5cbiAgICAvLyA0LiBVcGRhdGUgZW5lbWllcyAmIGRpdmUtYm9tYmVyIHRlbGVncmFwaCBsaW5lc1xuICAgIHRoaXMudXBkYXRlRW5lbWllcyhkdCwgd2lkdGgsIGhlaWdodCk7XG5cbiAgICAvLyA1LiBVcGRhdGUgYm9zc1xuICAgIHRoaXMudXBkYXRlQm9zcyhkdCwgd2lkdGgsIGhlaWdodCk7XG5cbiAgICAvLyA2LiBVcGRhdGUgYnVsbGV0cyAmIGNvbGxpc2lvbnNcbiAgICB0aGlzLnVwZGF0ZUJ1bGxldHMoZHQsIHdpZHRoLCBoZWlnaHQpO1xuXG4gICAgLy8gNy4gVXBkYXRlIHBvd2VyLXVwc1xuICAgIHRoaXMudXBkYXRlUG93ZXJVcHMoZHQsIGhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBsYXllcihcbiAgICBkdDogbnVtYmVyLFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgaGVpZ2h0OiBudW1iZXIsXG4gICAgZ3A6IHsgbW92ZVg6IG51bWJlcjsgbW92ZVk6IG51bWJlcjsgZmlyZTogYm9vbGVhbiB9XG4gICk6IHZvaWQge1xuICAgIGxldCBtb3ZlWCA9IGdwLm1vdmVYO1xuICAgIGxldCBtb3ZlWSA9IGdwLm1vdmVZO1xuXG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5BLmlzRG93bikgbW92ZVggLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5ELmlzRG93bikgbW92ZVggKz0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy51cC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5XLmlzRG93bikgbW92ZVkgLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duLmlzRG93biB8fCB0aGlzLmtleXM/LlMuaXNEb3duKSBtb3ZlWSArPSAxO1xuXG4gICAgaWYgKHRoaXMucG9pbnRlckRvd24pIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5wb2ludGVyVGFyZ2V0WCAtIHRoaXMucGxheWVyLng7XG4gICAgICBjb25zdCBkeSA9IHRoaXMucG9pbnRlclRhcmdldFkgLSB0aGlzLnBsYXllci55O1xuICAgICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA+IDgpIHtcbiAgICAgICAgbW92ZVggPSBQaGFzZXIuTWF0aC5DbGFtcChkeCAvIDM4LCAtMSwgMSk7XG4gICAgICAgIG1vdmVZID0gUGhhc2VyLk1hdGguQ2xhbXAoZHkgLyAzOCwgLTEsIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QobW92ZVgsIG1vdmVZKTtcbiAgICBpZiAobGVuID4gMSkge1xuICAgICAgbW92ZVggLz0gbGVuO1xuICAgICAgbW92ZVkgLz0gbGVuO1xuICAgIH1cblxuICAgIGNvbnN0IHNwZWVkID0gMzMwO1xuICAgIGNvbnN0IHRhcmdldFZ4ID0gbW92ZVggKiBzcGVlZDtcbiAgICBjb25zdCB0YXJnZXRWeSA9IG1vdmVZICogc3BlZWQ7XG4gICAgY29uc3QgYWNjZWwgPSBNYXRoLm1pbigxLCBkdCAqIDE2KTtcbiAgICB0aGlzLnBsYXllclZ4ICs9ICh0YXJnZXRWeCAtIHRoaXMucGxheWVyVngpICogYWNjZWw7XG4gICAgdGhpcy5wbGF5ZXJWeSArPSAodGFyZ2V0VnkgLSB0aGlzLnBsYXllclZ5KSAqIGFjY2VsO1xuXG4gICAgLy8gRmFzdC1mbG93aW5nIHRpZGFsIGN1cnJlbnRzIGdlbnRseSBwdXNoIHRoZSBwbGF5ZXIgcGxhbmUgc2lkZXdheXMgaW4gY2hhbm5lbHNcbiAgICB0aGlzLnRpZGFsUHVzaFggPSB0aGlzLm9jZWFuLmdldFRpZGFsUHVzaFgodGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSk7XG4gICAgaWYgKE1hdGguYWJzKHRoaXMudGlkYWxQdXNoWCkgPiAxMikge1xuICAgICAgY29uc3QgYXJyb3cgPSB0aGlzLnRpZGFsUHVzaFggPiAwID8gJ1RJREFMIENVUlJFTlQgPj4+JyA6ICc8PDwgVElEQUwgQ1VSUkVOVCc7XG4gICAgICB0aGlzLnRpZGFsSW5kaWNhdG9yLnNldFRleHQoYXJyb3cpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGlkYWxJbmRpY2F0b3Iuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgdGhpcy5wbGF5ZXIueCA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgdGhpcy5wbGF5ZXIueCArICh0aGlzLnBsYXllclZ4ICsgdGhpcy50aWRhbFB1c2hYKSAqIGR0LFxuICAgICAgMzQsXG4gICAgICB3aWR0aCAtIDM0XG4gICAgKTtcbiAgICB0aGlzLnBsYXllci55ID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICB0aGlzLnBsYXllci55ICsgdGhpcy5wbGF5ZXJWeSAqIGR0LFxuICAgICAgNzQsXG4gICAgICBoZWlnaHQgLSAzOFxuICAgICk7XG5cbiAgICAvLyBEeW5hbWljIHNpZGV3YXlzIGJhbmtpbmcgYW5pbWF0aW9uICYgc3VidGxlIHJvbGxcbiAgICB0aGlzLmFwcGx5UGxheWVyQmFua2luZyh0aGlzLnBsYXllclZ4LCBkdCk7XG5cbiAgICAvLyBJbnZ1bG5lcmFiaWxpdHkgYmxpbmtcbiAgICBpZiAodGhpcy5pbnZ1bG5UaW1lciA+IDApIHtcbiAgICAgIHRoaXMuaW52dWxuVGltZXIgLT0gZHQ7XG4gICAgICB0aGlzLnBsYXllci5zZXRBbHBoYShNYXRoLmZsb29yKHRoaXMuaW52dWxuVGltZXIgKiAxOCkgJSAyID09PSAwID8gMC4zNSA6IDEpO1xuICAgICAgaWYgKHRoaXMuaW52dWxuVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnBsYXllci5zZXRBbHBoYSgxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBNdXp6bGUgZmxhc2ggZmFkZVxuICAgIHRoaXMubXV6emxlR2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMubXV6emxlRmxhc2hUaW1lciA+IDApIHtcbiAgICAgIHRoaXMubXV6emxlRmxhc2hUaW1lciAtPSBkdDtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCB0aGlzLm11enpsZUZsYXNoVGltZXIgLyAwLjA2NSk7XG4gICAgICB0aGlzLm11enpsZUdmeC5maWxsU3R5bGUoMHhmZmY1OWQsIGEgKiAwLjkpO1xuICAgICAgdGhpcy5tdXp6bGVHZnguZmlsbENpcmNsZSh0aGlzLnBsYXllci54IC0gMTAsIHRoaXMucGxheWVyLnkgLSAyNiwgNyAqIGEpO1xuICAgICAgdGhpcy5tdXp6bGVHZnguZmlsbENpcmNsZSh0aGlzLnBsYXllci54ICsgMTAsIHRoaXMucGxheWVyLnkgLSAyNiwgNyAqIGEpO1xuICAgICAgdGhpcy5tdXp6bGVHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCBhKTtcbiAgICAgIHRoaXMubXV6emxlR2Z4LmZpbGxDaXJjbGUodGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSAtIDMwLCA1ICogYSk7XG4gICAgfVxuXG4gICAgLy8gRmlyaW5nIChTcGFjZSAvIFogLyBKIC8gR2FtZXBhZCAvIEF1dG8tRmlyZSlcbiAgICB0aGlzLmZpcmVDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZmlyZUNvb2xkb3duIC0gZHQpO1xuICAgIGNvbnN0IG1hbnVhbEZpcmUgPVxuICAgICAgdGhpcy5rZXlzPy5TUEFDRS5pc0Rvd24gfHwgdGhpcy5rZXlzPy5aLmlzRG93biB8fCB0aGlzLmtleXM/LkouaXNEb3duIHx8IGdwLmZpcmUgfHwgdGhpcy5wb2ludGVyRG93bjtcbiAgICBpZiAoKHRoaXMuYXV0b0ZpcmUgfHwgbWFudWFsRmlyZSkgJiYgdGhpcy5maXJlQ29vbGRvd24gPD0gMCkge1xuICAgICAgdGhpcy5maXJlUGxheWVyV2VhcG9uKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVBsYXllckJhbmtpbmcodng6IG51bWJlciwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJhc2VTY2FsZSA9IGdldFVuaXRTY2FsZSgncGxheWVyX3BsYW5lJyk7XG4gICAgbGV0IG5leHRCYW5rOiAnbGVmdCcgfCAnbGV2ZWwnIHwgJ3JpZ2h0JyA9ICdsZXZlbCc7XG4gICAgaWYgKHZ4IDwgLTU1KSBuZXh0QmFuayA9ICdsZWZ0JztcbiAgICBlbHNlIGlmICh2eCA+IDU1KSBuZXh0QmFuayA9ICdyaWdodCc7XG5cbiAgICBpZiAobmV4dEJhbmsgIT09IHRoaXMucGxheWVyQmFuaykge1xuICAgICAgdGhpcy5wbGF5ZXJCYW5rID0gbmV4dEJhbms7XG4gICAgICBjb25zdCBhbmltID1cbiAgICAgICAgbmV4dEJhbmsgPT09ICdsZWZ0J1xuICAgICAgICAgID8gJ3BsYXllcl9iYW5rX2xlZnQnXG4gICAgICAgICAgOiBuZXh0QmFuayA9PT0gJ3JpZ2h0J1xuICAgICAgICAgICAgPyAncGxheWVyX2JhbmtfcmlnaHQnXG4gICAgICAgICAgICA6ICdwbGF5ZXJfbGV2ZWwnO1xuICAgICAgdGhpcy5wbGF5ZXIucGxheShhbmltLCB0cnVlKTtcbiAgICB9XG5cbiAgICBjb25zdCBiYW5rUmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcCh2eCAvIDMzMCwgLTEsIDEpO1xuICAgIGNvbnN0IHRhcmdldFNjYWxlWCA9IGJhc2VTY2FsZSAqICgxIC0gTWF0aC5hYnMoYmFua1JhdGlvKSAqIDAuMTgpO1xuICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gYmFua1JhdGlvICogMTA7XG4gICAgdGhpcy5wbGF5ZXIuc2NhbGVYICs9ICh0YXJnZXRTY2FsZVggLSB0aGlzLnBsYXllci5zY2FsZVgpICogTWF0aC5taW4oMSwgZHQgKiAxNCk7XG4gICAgdGhpcy5wbGF5ZXIuc2NhbGVZID0gYmFzZVNjYWxlO1xuICAgIHRoaXMucGxheWVyLmFuZ2xlICs9ICh0YXJnZXRBbmdsZSAtIHRoaXMucGxheWVyLmFuZ2xlKSAqIE1hdGgubWluKDEsIGR0ICogMTQpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaXJlUGxheWVyV2VhcG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzU3ByZWFkID0gdGhpcy5zcHJlYWRMZXZlbCA+IDE7XG4gICAgdGhpcy5maXJlQ29vbGRvd24gPSB0aGlzLnNwcmVhZExldmVsID49IDQgPyAwLjE0NSA6IDAuMTY7XG4gICAgdGhpcy5tdXp6bGVGbGFzaFRpbWVyID0gMC4wNjU7XG5cbiAgICBjb25zdCBweCA9IHRoaXMucGxheWVyLng7XG4gICAgY29uc3QgcHkgPSB0aGlzLnBsYXllci55IC0gMjQ7XG4gICAgY29uc3Qgc3BlZWQgPSA2NDA7XG5cbiAgICBpZiAodGhpcy5zcHJlYWRMZXZlbCA9PT0gMSkge1xuICAgICAgLy8gVHdpbiB2dWxjYW5cbiAgICAgIHRoaXMuc3Bhd25CdWxsZXQocHggLSAxMCwgcHksIDAsIC1zcGVlZCwgMSwgdHJ1ZSwgJ3BsYXllcl9idWxsZXQnKTtcbiAgICAgIHRoaXMuc3Bhd25CdWxsZXQocHggKyAxMCwgcHksIDAsIC1zcGVlZCwgMSwgdHJ1ZSwgJ3BsYXllcl9idWxsZXQnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc3ByZWFkTGV2ZWwgPT09IDIpIHtcbiAgICAgIC8vIDMtd2F5IFNwcmVhZCBTaG90XG4gICAgICBjb25zdCBhbmdsZXMgPSBbLTAuMjIsIDAsIDAuMjJdO1xuICAgICAgZm9yIChjb25zdCBhIG9mIGFuZ2xlcykge1xuICAgICAgICB0aGlzLnNwYXduQnVsbGV0KFxuICAgICAgICAgIHB4ICsgTWF0aC5zaW4oYSkgKiAxNCxcbiAgICAgICAgICBweSxcbiAgICAgICAgICBNYXRoLnNpbihhKSAqIHNwZWVkLFxuICAgICAgICAgIC1NYXRoLmNvcyhhKSAqIHNwZWVkLFxuICAgICAgICAgIDEsXG4gICAgICAgICAgdHJ1ZSxcbiAgICAgICAgICAnc3ByZWFkX2J1bGxldCdcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc3ByZWFkTGV2ZWwgPT09IDMpIHtcbiAgICAgIC8vIDUtd2F5IFNwcmVhZCBTaG90XG4gICAgICBjb25zdCBhbmdsZXMgPSBbLTAuMzYsIC0wLjE4LCAwLCAwLjE4LCAwLjM2XTtcbiAgICAgIGZvciAoY29uc3QgYSBvZiBhbmdsZXMpIHtcbiAgICAgICAgdGhpcy5zcGF3bkJ1bGxldChcbiAgICAgICAgICBweCArIE1hdGguc2luKGEpICogMTQsXG4gICAgICAgICAgcHksXG4gICAgICAgICAgTWF0aC5zaW4oYSkgKiBzcGVlZCxcbiAgICAgICAgICAtTWF0aC5jb3MoYSkgKiBzcGVlZCxcbiAgICAgICAgICAxLFxuICAgICAgICAgIHRydWUsXG4gICAgICAgICAgJ3NwcmVhZF9idWxsZXQnXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExldmVsIDQ6IDctd2F5IEhlYXZ5IFNwcmVhZCBGYW5cbiAgICAgIGNvbnN0IGFuZ2xlcyA9IFstMC40NiwgLTAuMywgLTAuMTUsIDAsIDAuMTUsIDAuMywgMC40Nl07XG4gICAgICBmb3IgKGNvbnN0IGEgb2YgYW5nbGVzKSB7XG4gICAgICAgIHRoaXMuc3Bhd25CdWxsZXQoXG4gICAgICAgICAgcHggKyBNYXRoLnNpbihhKSAqIDE0LFxuICAgICAgICAgIHB5LFxuICAgICAgICAgIE1hdGguc2luKGEpICogc3BlZWQsXG4gICAgICAgICAgLU1hdGguY29zKGEpICogc3BlZWQsXG4gICAgICAgICAgMS4xNSxcbiAgICAgICAgICB0cnVlLFxuICAgICAgICAgICdzcHJlYWRfYnVsbGV0J1xuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE11enpsZSBmbGFzaCBicmllZmx5IGlsbHVtaW5hdGVzIG5lYXJieSB3YXRlciB1bmRlcm5lYXRoIVxuICAgIHRoaXMub2NlYW4uZmxhc2hXYXRlckxpZ2h0KFxuICAgICAgcHgsXG4gICAgICBweSAtIDYsXG4gICAgICBpc1NwcmVhZCA/IDgyIDogNjQsXG4gICAgICBpc1NwcmVhZCA/IDB4NjdlOGY5IDogMHhmZmNjNjYsXG4gICAgICAxMTBcbiAgICApO1xuICAgIHRoaXMuYXVkaW8ucGxheVNob290KGlzU3ByZWFkKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdWxsZXQoXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB2eDogbnVtYmVyLFxuICAgIHZ5OiBudW1iZXIsXG4gICAgZGFtYWdlOiBudW1iZXIsXG4gICAgZnJvbVBsYXllcjogYm9vbGVhbixcbiAgICB0ZXh0dXJlOiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSwgdGV4dHVyZSkuc2V0RGVwdGgoZnJvbVBsYXllciA/IDI2IDogMzQpO1xuICAgIGlmIChmcm9tUGxheWVyKSB7XG4gICAgICBzcHJpdGUucm90YXRpb24gPSBNYXRoLmF0YW4yKHZ5LCB2eCkgKyBNYXRoLlBJICogMC41O1xuICAgIH1cbiAgICB0aGlzLmJ1bGxldHMucHVzaCh7IHNwcml0ZSwgdngsIHZ5LCBkYW1hZ2UsIGZyb21QbGF5ZXIgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdhdmVTcGF3bmVyKGR0OiBudW1iZXIsIHdpZHRoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudFdhdmVEZWYpIHJldHVybjtcbiAgICB0aGlzLndhdmVUaW1lciArPSBkdDtcblxuICAgIC8vIFNwYXduIHNjaGVkdWxlZCB3YXZlIGVudHJpZXNcbiAgICB3aGlsZSAodGhpcy5wZW5kaW5nU3Bhd25zLmxlbmd0aCA+IDAgJiYgdGhpcy53YXZlVGltZXIgPj0gdGhpcy5wZW5kaW5nU3Bhd25zWzBdLmRlbGF5KSB7XG4gICAgICBjb25zdCBlbnRyeSA9IHRoaXMucGVuZGluZ1NwYXducy5zaGlmdCgpITtcbiAgICAgIHRoaXMuc3Bhd25FbmVteShlbnRyeSwgd2lkdGgpO1xuICAgIH1cblxuICAgIC8vIEJvc3Mgd2F2ZSBzcGF3bnMgU2t5LURyZWFkbm91Z2h0IGFmdGVyIHdhcm5pbmdcbiAgICBpZiAodGhpcy5jdXJyZW50V2F2ZURlZi5pc0Jvc3NXYXZlICYmICF0aGlzLmJvc3MgJiYgdGhpcy5ib3NzV2FyblRpbWVyID4gMCkge1xuICAgICAgdGhpcy5ib3NzV2FyblRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYm9zc1dhcm5UaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3Bhd25Cb3NzKHdpZHRoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIHdhdmUgd2hlbiBhbGwgc2NoZWR1bGVkIHNwYXducywgaG9zdGlsZSBlbmVtaWVzLCBhbmQgYm9zcyBhcmUgY2xlYXJlZFxuICAgIGNvbnN0IGhvc3RpbGVzUmVtYWluaW5nID0gdGhpcy5lbmVtaWVzLmZpbHRlcigoZSkgPT4gIWUuaXNBbGx5KS5sZW5ndGg7XG4gICAgY29uc3Qgd2F2ZUZpbmlzaGVkID1cbiAgICAgIHRoaXMucGVuZGluZ1NwYXducy5sZW5ndGggPT09IDAgJiZcbiAgICAgIGhvc3RpbGVzUmVtYWluaW5nID09PSAwICYmXG4gICAgICAhdGhpcy5ib3NzICYmXG4gICAgICB0aGlzLmJvc3NXYXJuVGltZXIgPD0gMDtcblxuICAgIGlmICh3YXZlRmluaXNoZWQpIHtcbiAgICAgIHRoaXMud2F2ZUNsZWFyRGVsYXkgKz0gZHQ7XG4gICAgICBpZiAodGhpcy53YXZlQ2xlYXJEZWxheSA+PSAxLjM1KSB7XG4gICAgICAgIHRoaXMuYmVnaW5XYXZlKHRoaXMud2F2ZSArIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25FbmVteShlbnRyeTogV2F2ZVNwYXduRW50cnksIHdpZHRoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzcGVjID0gVU5JVF9TUEVDU1tlbnRyeS51bml0XTtcbiAgICBjb25zdCBzdGFydFggPSBQaGFzZXIuTWF0aC5DbGFtcCh3aWR0aCAqIGVudHJ5LnN0YXJ0WE5vcm0sIDU0LCB3aWR0aCAtIDU0KTtcbiAgICBjb25zdCBzdGFydFkgPSBlbnRyeS5wYXR0ZXJuID09PSAnYWxseUVzY29ydCcgPyB0aGlzLnNjYWxlLmhlaWdodCArIDcwIDogLTY1O1xuXG4gICAgY29uc3QgZGVwdGggPSBzcGVjLmlzU2VhID8gMTAgOiBzcGVjLmlzQWxseSA/IDI0IDogMjA7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoc3RhcnRYLCBzdGFydFksIHNwZWMua2V5LCAwKVxuICAgICAgLnNldFNjYWxlKGdldFVuaXRTY2FsZShlbnRyeS51bml0KSlcbiAgICAgIC5zZXREZXB0aChkZXB0aCk7XG5cbiAgICBpZiAoZW50cnkudW5pdCA9PT0gJ3N1Ym1hcmluZScpIHtcbiAgICAgIHNwcml0ZS5zZXRGcmFtZSgwKTsgLy8gU3RhcnRzIHN1Ym1lcmdlZFxuICAgIH0gZWxzZSB7XG4gICAgICBzcHJpdGUucGxheShgJHtlbnRyeS51bml0fV9sb29wYCk7XG4gICAgfVxuXG4gICAgY29uc3QgaHBTY2FsZSA9IDEgKyBNYXRoLmZsb29yKCh0aGlzLndhdmUgLSAxKSAvIDUpICogMC40NTtcbiAgICBjb25zdCBocCA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc3BlYy5ocCAqIGhwU2NhbGUpKTtcblxuICAgIGNvbnN0IGluaXRpYWxGaXJlVGltZXIgPVxuICAgICAgdGhpcy53YXZlID09PSAxXG4gICAgICAgID8gMS42NSArIE1hdGgucmFuZG9tKCkgKiAxLjI1XG4gICAgICAgIDogdGhpcy53YXZlID09PSAyXG4gICAgICAgICAgPyAxLjQgKyBNYXRoLnJhbmRvbSgpICogMS4xNVxuICAgICAgICAgIDogMC45ICsgTWF0aC5yYW5kb20oKSAqIDEuMTtcblxuICAgIHRoaXMuZW5lbWllcy5wdXNoKHtcbiAgICAgIGlkOiB0aGlzLm5leHRFbmVteUlkKyssXG4gICAgICB1bml0OiBlbnRyeS51bml0LFxuICAgICAgcGF0dGVybjogZW50cnkucGF0dGVybixcbiAgICAgIHNwcml0ZSxcbiAgICAgIGhwLFxuICAgICAgbWF4SHA6IGhwLFxuICAgICAgYWdlOiAwLFxuICAgICAgc3RhcnRYLFxuICAgICAgc3RhcnRZLFxuICAgICAgcGFyYW06IGVudHJ5LnBhcmFtID8/IDEsXG4gICAgICBwcmV2WDogc3RhcnRYLFxuICAgICAgcHJldlk6IHN0YXJ0WSxcbiAgICAgIGZpcmVUaW1lcjogaW5pdGlhbEZpcmVUaW1lcixcbiAgICAgIGlzU2VhOiBCb29sZWFuKHNwZWMuaXNTZWEpLFxuICAgICAgaXNBbGx5OiBCb29sZWFuKHNwZWMuaXNBbGx5KSxcbiAgICAgIGhpdEZsYXNoVGltZXI6IDAsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQm9zcyh3aWR0aDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3BlYyA9IFVOSVRfU1BFQ1MuYm9zc19kcmVhZG5vdWdodDtcbiAgICBjb25zdCBib3NzVGllciA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy53YXZlIC8gNSkpO1xuICAgIGNvbnN0IG1heEhwID0gTWF0aC5yb3VuZChzcGVjLmhwICogKDEgKyAoYm9zc1RpZXIgLSAxKSAqIDAuNTUpKTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSh3aWR0aCAqIDAuNSwgLTEzMCwgc3BlYy5rZXksIDApXG4gICAgICAuc2V0U2NhbGUoZ2V0VW5pdFNjYWxlKCdib3NzX2RyZWFkbm91Z2h0JykpXG4gICAgICAuc2V0RGVwdGgoMjIpXG4gICAgICAuc2V0QW5nbGUoMTgwKSAvLyBCb3NzIGZhY2VzIGRvd253YXJkIHRvd2FyZCBwbGF5ZXIgd2hpbGUgaXRzIHNwcml0ZSBpcyBkcmF3biBwb2ludGluZyBVUFxuICAgICAgLnBsYXkoJ2Jvc3NfZHJlYWRub3VnaHRfbG9vcCcpO1xuXG4gICAgdGhpcy5ib3NzID0ge1xuICAgICAgc3ByaXRlLFxuICAgICAgaHA6IG1heEhwLFxuICAgICAgbWF4SHAsXG4gICAgICBhZ2U6IDAsXG4gICAgICBmaXJlVGltZXI6IDEuMixcbiAgICAgIHBhdHRlcm5JbmRleDogMCxcbiAgICAgIGhpdEZsYXNoVGltZXI6IDAsXG4gICAgICBlbnRlcmluZzogdHJ1ZSxcbiAgICB9O1xuICAgIHRoaXMuYm9zc0JhckxhYmVsLnNldFRleHQoXG4gICAgICBib3NzVGllciA+IDEgPyBgU0tZLURSRUFETk9VR0hUIE1LLiR7Ym9zc1RpZXJ9YCA6ICdTS1ktRFJFQUROT1VHSFQnXG4gICAgKTtcbiAgICB0aGlzLnNldEJvc3NCYXJWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMudXBkYXRlQm9zc0JhcigpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVCb3NzQmFyKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5ib3NzKSByZXR1cm47XG4gICAgY29uc3QgcmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmJvc3MuaHAgLyB0aGlzLmJvc3MubWF4SHAsIDAsIDEpO1xuICAgIGNvbnN0IG1heFcgPSB0aGlzLmJvc3NCYXJCZy53aWR0aCAtIDY7XG4gICAgdGhpcy5ib3NzQmFyRmlsbC5zZXRTaXplKE1hdGgubWF4KDAsIG1heFcgKiByYXRpbyksIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRW5lbWllcyhkdDogbnVtYmVyLCB3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGVsZWdyYXBoR2Z4LmNsZWFyKCk7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5lbmVtaWVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBlID0gdGhpcy5lbmVtaWVzW2ldO1xuICAgICAgY29uc3QgcmVzID0gc3RlcEVuZW15TW92ZW1lbnQoZSwgZHQsIHdpZHRoLCBoZWlnaHQsIHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnkpO1xuICAgICAgZS5zcHJpdGUuc2V0UG9zaXRpb24ocmVzLngsIHJlcy55KS5zZXRSb3RhdGlvbihyZXMucm90YXRpb24pO1xuXG4gICAgICBpZiAocmVzLnRyaWdnZXJEaXZlV2Fybikge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoQVVESU9fS0VZUy5kaXZlV2FybiwgMC40NSwgMC4wNCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERyYXcgcHVsc2luZyB3YXJuaW5nIHRlbGVncmFwaCBsaW5lIGZvciBkaXZlLWJvbWJlciBiZWZvcmUgaXQgY29tbWl0cyFcbiAgICAgIGlmIChlLnBhdHRlcm4gPT09ICdkaXZlQm9tYmVyJyAmJiBlLmRpdmVTdGF0ZSA9PT0gJ3RlbGVncmFwaCcpIHtcbiAgICAgICAgY29uc3QgdHggPSBlLmRpdmVUYXJnZXRYID8/IHRoaXMucGxheWVyLng7XG4gICAgICAgIGNvbnN0IHR5ID0gZS5kaXZlVGFyZ2V0WSA/PyBoZWlnaHQ7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbigoZS5kaXZlVGltZXIgPz8gMCkgKiAyOCk7XG4gICAgICAgIHRoaXMudGVsZWdyYXBoR2Z4LmxpbmVTdHlsZSg0LCAweGZmMmE0YiwgcHVsc2UgKiAwLjM4KTtcbiAgICAgICAgdGhpcy50ZWxlZ3JhcGhHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMudGVsZWdyYXBoR2Z4Lm1vdmVUbyhyZXMueCwgcmVzLnkpO1xuICAgICAgICB0aGlzLnRlbGVncmFwaEdmeC5saW5lVG8odHgsIHR5KTtcbiAgICAgICAgdGhpcy50ZWxlZ3JhcGhHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIHRoaXMudGVsZWdyYXBoR2Z4LmxpbmVTdHlsZSgyLCAweGZlZjA4YSwgcHVsc2UgKiAwLjkpO1xuICAgICAgICB0aGlzLnRlbGVncmFwaEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy50ZWxlZ3JhcGhHZngubW92ZVRvKHJlcy54LCByZXMueSk7XG4gICAgICAgIHRoaXMudGVsZWdyYXBoR2Z4LmxpbmVUbyh0eCwgdHkpO1xuICAgICAgICB0aGlzLnRlbGVncmFwaEdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgICAgLy8gVGFyZ2V0IHJldGljbGUgcmluZ1xuICAgICAgICB0aGlzLnRlbGVncmFwaEdmeC5saW5lU3R5bGUoMiwgMHhmZjNiNWMsIHB1bHNlKTtcbiAgICAgICAgdGhpcy50ZWxlZ3JhcGhHZnguc3Ryb2tlQ2lyY2xlKHR4LCBNYXRoLm1pbihoZWlnaHQgLSAzMCwgdGhpcy5wbGF5ZXIueSksIDE4KTtcbiAgICAgIH1cblxuICAgICAgLy8gQWxseSBwYXNzZW5nZXIgcGxhbmUgZHJvcHMgYSBTcHJlYWQgU2hvdCBzdXBwbHkgY3JhdGUgYXMgaXQgZmxpZXMgcGFzdCBtaWQtc2NyZWVuIVxuICAgICAgaWYgKGUuaXNBbGx5ICYmICFlLmVzY29ydERyb3BwZWQgJiYgcmVzLnkgPCBoZWlnaHQgKiAwLjUyKSB7XG4gICAgICAgIGUuZXNjb3J0RHJvcHBlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuc3Bhd25Qb3dlclVwKHJlcy54LCByZXMueSk7XG4gICAgICAgIHRoaXMuYWRkU2NvcmUoVU5JVF9TUEVDUy5wYXNzZW5nZXJfcGxhbmUuc2NvcmUpO1xuICAgICAgICB0aGlzLnNob3dCYW5uZXIoJ0FMTFkgRVNDT1JUIERST1AhJywgJ1NQUkVBRCBTSE9UIFNVUFBMWScsIDEuNCwgJyMzOGJkZjgnKTtcbiAgICAgIH1cblxuICAgICAgLy8gSGl0IGZsYXNoIHJlY292ZXJ5XG4gICAgICBpZiAoZS5oaXRGbGFzaFRpbWVyID4gMCkge1xuICAgICAgICBlLmhpdEZsYXNoVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmIChlLmhpdEZsYXNoVGltZXIgPD0gMCkge1xuICAgICAgICAgIGUuc3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChyZXMuZGVzcGF3bikge1xuICAgICAgICBlLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZW5lbWllcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBFbmVteSBmaXJpbmcgbG9naWMgKGFsbGllcyAmIHN1Ym1lcmdlZCBzdWJtYXJpbmVzIGRvbid0IGZpcmUpXG4gICAgICBpZiAoIWUuaXNBbGx5ICYmIHJlcy55ID4gMjQgJiYgcmVzLnkgPCBoZWlnaHQgKiAwLjcyKSB7XG4gICAgICAgIGNvbnN0IGNhbkZpcmUgPVxuICAgICAgICAgIGUudW5pdCAhPT0gJ2hvdF9haXJfYmFsbG9vbicgJiZcbiAgICAgICAgICBlLnVuaXQgIT09ICdyb2NrZXQnICYmXG4gICAgICAgICAgZS51bml0ICE9PSAnc2FpbGJvYXQnICYmXG4gICAgICAgICAgKGUudW5pdCAhPT0gJ3N1Ym1hcmluZScgfHwgZS5zdWJTdGF0ZSA9PT0gJ3N1cmZhY2VkJykgJiZcbiAgICAgICAgICAodGhpcy53YXZlID4gMiB8fCBlLnVuaXQgIT09ICdkaXZlX2JvbWJlcicgfHwgZS5kaXZlU3RhdGUgPT09ICdhcHByb2FjaCcpO1xuXG4gICAgICAgIGlmIChjYW5GaXJlKSB7XG4gICAgICAgICAgZS5maXJlVGltZXIgLT0gZHQ7XG4gICAgICAgICAgaWYgKGUuZmlyZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICAgIGNvbnN0IGVuZW15QnVsbGV0Q2FwID0gdGhpcy53YXZlID09PSAxID8gNSA6IHRoaXMud2F2ZSA9PT0gMiA/IDcgOiBJbmZpbml0eTtcbiAgICAgICAgICAgIGNvbnN0IGFjdGl2ZUVuZW15QnVsbGV0cyA9XG4gICAgICAgICAgICAgIGVuZW15QnVsbGV0Q2FwIDwgSW5maW5pdHkgPyB0aGlzLmNvdW50RW5lbXlCdWxsZXRzKCkgOiAwO1xuICAgICAgICAgICAgaWYgKGFjdGl2ZUVuZW15QnVsbGV0cyA8IGVuZW15QnVsbGV0Q2FwKSB7XG4gICAgICAgICAgICAgIHRoaXMuZmlyZUVuZW15V2VhcG9uKGUpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgY29uc3QgYmFzZUNvb2xkb3duID0gZS51bml0ID09PSAncGlyYXRlX3NoaXAnIHx8IGUudW5pdCA9PT0gJ3VmbycgPyAxLjU1IDogMi4xO1xuICAgICAgICAgICAgY29uc3Qgd2F2ZUNvb2xkb3duTXVsdCA9IHRoaXMud2F2ZSA9PT0gMSA/IDEuNDUgOiB0aGlzLndhdmUgPT09IDIgPyAxLjMyIDogMS4wO1xuICAgICAgICAgICAgZS5maXJlVGltZXIgPSBiYXNlQ29vbGRvd24gKiB3YXZlQ29vbGRvd25NdWx0O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQbGF5ZXIgY29sbGlzaW9uIHdpdGggZW5lbXkgYWlyIHVuaXRzIChzZWEgdW5pdHMgZmx5IHVuZGVybmVhdGggdW5sZXNzIHBsYXllciBpcyBsb3csIHNvIG9ubHkgYWlyIHVuaXRzIGNvbGxpZGUgd2l0aCBwbGF5ZXIgcGxhbmUhKVxuICAgICAgaWYgKCFlLmlzQWxseSAmJiAhZS5pc1NlYSAmJiB0aGlzLmludnVsblRpbWVyIDw9IDApIHtcbiAgICAgICAgY29uc3Qgc3BlYyA9IFVOSVRfU1BFQ1NbZS51bml0XTtcbiAgICAgICAgY29uc3QgaGl0RGlzdCA9IHNwZWMudGFyZ2V0UHggKiBzcGVjLmhpdGJveFJhdGlvICogMC41ICsgMTY7XG4gICAgICAgIGlmIChQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnksIHJlcy54LCByZXMueSkgPCBoaXREaXN0KSB7XG4gICAgICAgICAgdGhpcy5kYW1hZ2VQbGF5ZXIoKTtcbiAgICAgICAgICB0aGlzLmRlc3Ryb3lFbmVteShpLCBmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvdW50RW5lbXlCdWxsZXRzKCk6IG51bWJlciB7XG4gICAgbGV0IGNvdW50ID0gMDtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idWxsZXRzKSB7XG4gICAgICBpZiAoIWIuZnJvbVBsYXllcikgY291bnQrKztcbiAgICB9XG4gICAgcmV0dXJuIGNvdW50O1xuICB9XG5cbiAgcHJpdmF0ZSBmaXJlRW5lbXlXZWFwb24oZTogQWN0aXZlRW5lbXkpOiB2b2lkIHtcbiAgICBjb25zdCBkeCA9IHRoaXMucGxheWVyLnggLSBlLnNwcml0ZS54O1xuICAgIGNvbnN0IGR5ID0gdGhpcy5wbGF5ZXIueSAtIGUuc3ByaXRlLnk7XG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKGR5LCBkeCk7XG4gICAgY29uc3Qgc3BkID1cbiAgICAgIHRoaXMud2F2ZSA9PT0gMVxuICAgICAgICA/IDE4MFxuICAgICAgICA6IHRoaXMud2F2ZSA9PT0gMlxuICAgICAgICAgID8gMTk1XG4gICAgICAgICAgOiAyMTUgKyBNYXRoLm1pbig5MCwgdGhpcy53YXZlICogOCk7XG5cbiAgICBpZiAoZS51bml0ID09PSAncGlyYXRlX3NoaXAnIHx8IGUudW5pdCA9PT0gJ3N1Ym1hcmluZScpIHtcbiAgICAgIC8vIEZvcmdpdmluZyBlYXJseSB3YXZlczogZmV3ZXIgYnVsbGV0cyBwZXIgdm9sbGV5IGluIHdhdmVzIDFcdTIwMTMyLCBmdWxsIDMtc2hvdCBicm9hZHNpZGUgaW4gd2F2ZSAzK1xuICAgICAgY29uc3Qgb2Zmc2V0cyA9XG4gICAgICAgIHRoaXMud2F2ZSA8PSAyXG4gICAgICAgICAgPyBlLnVuaXQgPT09ICdwaXJhdGVfc2hpcCdcbiAgICAgICAgICAgID8gWy0wLjIsIDAuMl1cbiAgICAgICAgICAgIDogWzBdXG4gICAgICAgICAgOiBbLTAuMjgsIDAsIDAuMjhdO1xuICAgICAgZm9yIChjb25zdCBvZmZzZXQgb2Ygb2Zmc2V0cykge1xuICAgICAgICBjb25zdCBhID0gYW5nbGUgKyBvZmZzZXQ7XG4gICAgICAgIHRoaXMuc3Bhd25CdWxsZXQoZS5zcHJpdGUueCwgZS5zcHJpdGUueSwgTWF0aC5jb3MoYSkgKiBzcGQsIE1hdGguc2luKGEpICogc3BkLCAxLCBmYWxzZSwgJ2VuZW15X2J1bGxldCcpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoZS51bml0ID09PSAndWZvJykge1xuICAgICAgLy8gNC13YXkgcGxhc21hIGJ1cnN0XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IDQ7IGsrKykge1xuICAgICAgICBjb25zdCBhID0gYW5nbGUgKyAoayAqIE1hdGguUEkpIC8gMjtcbiAgICAgICAgdGhpcy5zcGF3bkJ1bGxldChlLnNwcml0ZS54LCBlLnNwcml0ZS55LCBNYXRoLmNvcyhhKSAqIChzcGQgKiAwLjg1KSwgTWF0aC5zaW4oYSkgKiAoc3BkICogMC44NSksIDEsIGZhbHNlLCAnZW5lbXlfYnVsbGV0Jyk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3Bhd25CdWxsZXQoZS5zcHJpdGUueCwgZS5zcHJpdGUueSwgTWF0aC5jb3MoYW5nbGUpICogc3BkLCBNYXRoLnNpbihhbmdsZSkgKiBzcGQsIDEsIGZhbHNlLCAnZW5lbXlfYnVsbGV0Jyk7XG4gICAgfVxuXG4gICAgLy8gRW5lbXkgbXV6emxlIGZsYXNoIGxpZ2h0cyBuZWFyYnkgd2F0ZXJcbiAgICB0aGlzLm9jZWFuLmZsYXNoV2F0ZXJMaWdodChlLnNwcml0ZS54LCBlLnNwcml0ZS55LCA0NiwgMHhmZjUyNTIsIDEyMCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJvc3MoZHQ6IG51bWJlciwgd2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYm9zcykgcmV0dXJuO1xuICAgIGNvbnN0IGIgPSB0aGlzLmJvc3M7XG4gICAgYi5hZ2UgKz0gZHQ7XG5cbiAgICBpZiAoYi5lbnRlcmluZykge1xuICAgICAgY29uc3QgdGFyZ2V0WSA9IE1hdGgubWF4KDIxMCwgTWF0aC5taW4oMjQwLCBoZWlnaHQgKiAwLjMxKSk7XG4gICAgICBiLnNwcml0ZS55ICs9ICh0YXJnZXRZIC0gYi5zcHJpdGUueSkgKiBNYXRoLm1pbigxLCBkdCAqIDIuNik7XG4gICAgICBpZiAoTWF0aC5hYnMoYi5zcHJpdGUueSAtIHRhcmdldFkpIDwgNCkge1xuICAgICAgICBiLmVudGVyaW5nID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEVhc2VkIGZpZ3VyZS04IGRyZWFkbm91Z2h0IHBhdHJvbCBhY3Jvc3MgdXBwZXIgYXJjaGlwZWxhZ28gY2xlYW5seSBiZWxvdyBCb3NzIEhQIGJhclxuICAgICAgY29uc3QgYW1wWCA9IE1hdGgubWF4KDcwLCBNYXRoLm1pbih3aWR0aCAqIDAuMzIsIDIyMCkpO1xuICAgICAgY29uc3QgYmFzZVkgPSBNYXRoLm1heCgyMTAsIE1hdGgubWluKDI0MCwgaGVpZ2h0ICogMC4zMSkpO1xuICAgICAgYi5zcHJpdGUueCA9IHdpZHRoICogMC41ICsgTWF0aC5zaW4oYi5hZ2UgKiAwLjk1KSAqIGFtcFg7XG4gICAgICBiLnNwcml0ZS55ID0gYmFzZVkgKyBNYXRoLnNpbihiLmFnZSAqIDEuOSkgKiAyNDtcbiAgICAgIGIuc3ByaXRlLmFuZ2xlID0gMTgwICsgTWF0aC5jb3MoYi5hZ2UgKiAwLjk1KSAqIDg7XG5cbiAgICAgIGIuZmlyZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKGIuZmlyZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5maXJlQm9zc1BhdHRlcm4oYik7XG4gICAgICAgIGIucGF0dGVybkluZGV4ID0gKGIucGF0dGVybkluZGV4ICsgMSkgJSAzO1xuICAgICAgICBiLmZpcmVUaW1lciA9IDEuMjU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGIuaGl0Rmxhc2hUaW1lciA+IDApIHtcbiAgICAgIGIuaGl0Rmxhc2hUaW1lciAtPSBkdDtcbiAgICAgIGlmIChiLmhpdEZsYXNoVGltZXIgPD0gMCkge1xuICAgICAgICBiLnNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQbGF5ZXIgY29sbGlzaW9uIHdpdGggYm9zcyBodWxsXG4gICAgaWYgKHRoaXMuaW52dWxuVGltZXIgPD0gMCkge1xuICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSwgYi5zcHJpdGUueCwgYi5zcHJpdGUueSkgPCA3Nikge1xuICAgICAgICB0aGlzLmRhbWFnZVBsYXllcigpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmlyZUJvc3NQYXR0ZXJuKGI6IEJvc3NFbnRpdHkpOiB2b2lkIHtcbiAgICBjb25zdCBieCA9IGIuc3ByaXRlLng7XG4gICAgY29uc3QgYnkgPSBiLnNwcml0ZS55ICsgMzQ7XG4gICAgY29uc3Qgc3BkID0gMjMwICsgTWF0aC5taW4oODAsIHRoaXMud2F2ZSAqIDYpO1xuXG4gICAgaWYgKGIucGF0dGVybkluZGV4ID09PSAwKSB7XG4gICAgICAvLyBUd2luIHdpbmctdHVycmV0IGFpbWVkIDMtc2hvdCB2b2xsZXlzXG4gICAgICBmb3IgKGNvbnN0IHR4IG9mIFtieCAtIDU2LCBieCArIDU2XSkge1xuICAgICAgICBjb25zdCBhbmcgPSBNYXRoLmF0YW4yKHRoaXMucGxheWVyLnkgLSBieSwgdGhpcy5wbGF5ZXIueCAtIHR4KTtcbiAgICAgICAgZm9yIChjb25zdCBvZmYgb2YgWy0wLjE4LCAwLCAwLjE4XSkge1xuICAgICAgICAgIHRoaXMuc3Bhd25CdWxsZXQodHgsIGJ5LCBNYXRoLmNvcyhhbmcgKyBvZmYpICogc3BkLCBNYXRoLnNpbihhbmcgKyBvZmYpICogc3BkLCAxLCBmYWxzZSwgJ2VuZW15X2J1bGxldCcpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMub2NlYW4uZmxhc2hXYXRlckxpZ2h0KHR4LCBieSwgNzIsIDB4ZmY3MDQzLCAxNTApO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYi5wYXR0ZXJuSW5kZXggPT09IDEpIHtcbiAgICAgIC8vIFdpZGUgOS13YXkgZHJlYWRub3VnaHQgZmFuXG4gICAgICBmb3IgKGxldCBrID0gLTQ7IGsgPD0gNDsgaysrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IE1hdGguUEkgKiAwLjUgKyBrICogMC4xOTtcbiAgICAgICAgdGhpcy5zcGF3bkJ1bGxldChieCwgYnksIE1hdGguY29zKGFuZykgKiAoc3BkICogMC45KSwgTWF0aC5zaW4oYW5nKSAqIChzcGQgKiAwLjkpLCAxLCBmYWxzZSwgJ2VuZW15X2J1bGxldCcpO1xuICAgICAgfVxuICAgICAgdGhpcy5vY2Vhbi5mbGFzaFdhdGVyTGlnaHQoYngsIGJ5LCAxMDUsIDB4ZmY1MjUyLCAxODApO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBUd2luIHN0YWdnZXJlZCBlc2NvcnQgcm9ja2V0cyBmcm9tIGJvc3MgaGFuZ2Fyc1xuICAgICAgdGhpcy5zcGF3bkVuZW15KFxuICAgICAgICB7IGRlbGF5OiAwLCB1bml0OiAncm9ja2V0JywgcGF0dGVybjogJ3JvY2tldEN1cnZlJywgc3RhcnRYTm9ybTogUGhhc2VyLk1hdGguQ2xhbXAoKGJ4IC0gNjApIC8gdGhpcy5zY2FsZS53aWR0aCwgMC4xNSwgMC44NSksIHBhcmFtOiAtMSB9LFxuICAgICAgICB0aGlzLnNjYWxlLndpZHRoXG4gICAgICApO1xuICAgICAgdGhpcy5zcGF3bkVuZW15KFxuICAgICAgICB7IGRlbGF5OiAwLCB1bml0OiAncm9ja2V0JywgcGF0dGVybjogJ3JvY2tldEN1cnZlJywgc3RhcnRYTm9ybTogUGhhc2VyLk1hdGguQ2xhbXAoKGJ4ICsgNjApIC8gdGhpcy5zY2FsZS53aWR0aCwgMC4xNSwgMC44NSksIHBhcmFtOiAxIH0sXG4gICAgICAgIHRoaXMuc2NhbGUud2lkdGhcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVCdWxsZXRzKGR0OiBudW1iZXIsIHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYnVsbGV0cy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYnVsbGV0c1tpXTtcbiAgICAgIGIuc3ByaXRlLnggKz0gYi52eCAqIGR0O1xuICAgICAgYi5zcHJpdGUueSArPSBiLnZ5ICogZHQ7XG5cbiAgICAgIGlmIChcbiAgICAgICAgYi5zcHJpdGUueCA8IC00MCB8fFxuICAgICAgICBiLnNwcml0ZS54ID4gd2lkdGggKyA0MCB8fFxuICAgICAgICBiLnNwcml0ZS55IDwgLTQwIHx8XG4gICAgICAgIGIuc3ByaXRlLnkgPiBoZWlnaHQgKyA0MFxuICAgICAgKSB7XG4gICAgICAgIGIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5idWxsZXRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChiLmZyb21QbGF5ZXIpIHtcbiAgICAgICAgbGV0IGhpdCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIENoZWNrIGVuZW15IGhpdHNcbiAgICAgICAgZm9yIChsZXQgaiA9IHRoaXMuZW5lbWllcy5sZW5ndGggLSAxOyBqID49IDA7IGotLSkge1xuICAgICAgICAgIGNvbnN0IGUgPSB0aGlzLmVuZW1pZXNbal07XG4gICAgICAgICAgaWYgKGUuaXNBbGx5KSBjb250aW51ZTtcbiAgICAgICAgICAvLyBEZWVwbHkgc3VibWVyZ2VkIHN1Ym1hcmluZSBpcyBpbnZ1bG5lcmFibGUgdW50aWwgc3VyZmFjaW5nXG4gICAgICAgICAgaWYgKGUudW5pdCA9PT0gJ3N1Ym1hcmluZScgJiYgZS5zdWJTdGF0ZSA9PT0gJ3N1Ym1lcmdlZCcpIGNvbnRpbnVlO1xuXG4gICAgICAgICAgY29uc3Qgc3BlYyA9IFVOSVRfU1BFQ1NbZS51bml0XTtcbiAgICAgICAgICBjb25zdCBoaXRSID0gc3BlYy50YXJnZXRQeCAqIHNwZWMuaGl0Ym94UmF0aW8gKiAwLjU1ICsgODtcbiAgICAgICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihiLnNwcml0ZS54LCBiLnNwcml0ZS55LCBlLnNwcml0ZS54LCBlLnNwcml0ZS55KSA8IGhpdFIpIHtcbiAgICAgICAgICAgIGUuaHAgLT0gYi5kYW1hZ2U7XG4gICAgICAgICAgICBlLmhpdEZsYXNoVGltZXIgPSAwLjA4O1xuICAgICAgICAgICAgZS5zcHJpdGUuc2V0VGludCgweGZmZmZmZikuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5GSUxMKTtcbiAgICAgICAgICAgIGhpdCA9IHRydWU7XG4gICAgICAgICAgICBpZiAoZS5ocCA8PSAwKSB7XG4gICAgICAgICAgICAgIHRoaXMuZGVzdHJveUVuZW15KGosIHRydWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KEFVRElPX0tFWVMuaGl0LCAwLjI1LCAwLjE1KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGJvc3MgaGl0XG4gICAgICAgIGlmICghaGl0ICYmIHRoaXMuYm9zcykge1xuICAgICAgICAgIGNvbnN0IGJvc3MgPSB0aGlzLmJvc3M7XG4gICAgICAgICAgaWYgKFxuICAgICAgICAgICAgTWF0aC5hYnMoYi5zcHJpdGUueCAtIGJvc3Muc3ByaXRlLngpIDwgODIgJiZcbiAgICAgICAgICAgIE1hdGguYWJzKGIuc3ByaXRlLnkgLSBib3NzLnNwcml0ZS55KSA8IDYyXG4gICAgICAgICAgKSB7XG4gICAgICAgICAgICBib3NzLmhwIC09IGIuZGFtYWdlO1xuICAgICAgICAgICAgYm9zcy5oaXRGbGFzaFRpbWVyID0gMC4wNztcbiAgICAgICAgICAgIGJvc3Muc3ByaXRlLnNldFRpbnQoMHhmZmZmZmYpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG4gICAgICAgICAgICB0aGlzLnVwZGF0ZUJvc3NCYXIoKTtcbiAgICAgICAgICAgIGhpdCA9IHRydWU7XG5cbiAgICAgICAgICAgIGlmIChib3NzLmhwIDw9IDApIHtcbiAgICAgICAgICAgICAgdGhpcy5kZXN0cm95Qm9zcygpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KEFVRElPX0tFWVMuaGl0LCAwLjI0LCAwLjEyKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoaGl0KSB7XG4gICAgICAgICAgYi5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMuYnVsbGV0cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEVuZW15IGJ1bGxldCB2cyBwbGF5ZXJcbiAgICAgICAgaWYgKFxuICAgICAgICAgIHRoaXMuaW52dWxuVGltZXIgPD0gMCAmJlxuICAgICAgICAgIFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oYi5zcHJpdGUueCwgYi5zcHJpdGUueSwgdGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSkgPCAxNlxuICAgICAgICApIHtcbiAgICAgICAgICBiLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgICAgdGhpcy5idWxsZXRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICB0aGlzLmRhbWFnZVBsYXllcigpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkZXN0cm95RW5lbXkoaW5kZXg6IG51bWJlciwgZ3JhbnRTY29yZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGUgPSB0aGlzLmVuZW1pZXNbaW5kZXhdO1xuICAgIGNvbnN0IGV4ID0gZS5zcHJpdGUueDtcbiAgICBjb25zdCBleSA9IGUuc3ByaXRlLnk7XG4gICAgY29uc3Qgc3BlYyA9IFVOSVRfU1BFQ1NbZS51bml0XTtcblxuICAgIHRoaXMuc3Bhd25FeHBsb3Npb24oZXgsIGV5LCBzcGVjLnRhcmdldFB4ID49IDcwID8gMC4xNCA6IDAuMSk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KEFVRElPX0tFWVMuZXhwbG9zaW9uLCAwLjQ0LCAwLjE0KTtcblxuICAgIGlmIChncmFudFNjb3JlKSB7XG4gICAgICB0aGlzLmFkZFNjb3JlKHNwZWMuc2NvcmUpO1xuICAgICAgLy8gQ2hhbmNlIHRvIGRyb3AgU3ByZWFkIFNob3QgcG93ZXItdXAgKGd1YXJhbnRlZWQgb24gaG90X2Fpcl9iYWxsb29uIG9yIHBpcmF0ZV9zaGlwLCAxNiUgb24gb3RoZXJzKVxuICAgICAgY29uc3QgZHJvcENoYW5jZSA9XG4gICAgICAgIGUudW5pdCA9PT0gJ2hvdF9haXJfYmFsbG9vbicgfHwgZS51bml0ID09PSAncGlyYXRlX3NoaXAnID8gMC44NSA6IDAuMTY7XG4gICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IGRyb3BDaGFuY2UpIHtcbiAgICAgICAgdGhpcy5zcGF3blBvd2VyVXAoZXgsIGV5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBlLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgdGhpcy5lbmVtaWVzLnNwbGljZShpbmRleCwgMSk7XG4gIH1cblxuICBwcml2YXRlIGRlc3Ryb3lCb3NzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5ib3NzKSByZXR1cm47XG4gICAgY29uc3QgYnggPSB0aGlzLmJvc3Muc3ByaXRlLng7XG4gICAgY29uc3QgYnkgPSB0aGlzLmJvc3Muc3ByaXRlLnk7XG5cbiAgICB0aGlzLmFkZFNjb3JlKFVOSVRfU1BFQ1MuYm9zc19kcmVhZG5vdWdodC5zY29yZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KEFVRElPX0tFWVMuYm9zc0V4cGxvc2lvbiwgMC42NSwgMC4wNCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoNDIwLCAwLjAxMik7XG5cbiAgICAvLyBDaGFpbmVkIG11bHRpLWZyYW1lIHBpeGVsIGV4cGxvc2lvbnMgKyBicmlnaHQgd2F0ZXIgaWxsdW1pbmF0aW9uXG4gICAgZm9yIChsZXQgayA9IDA7IGsgPCA2OyBrKyspIHtcbiAgICAgIGNvbnN0IG94ID0gUGhhc2VyLk1hdGguQmV0d2VlbigtNjUsIDY1KTtcbiAgICAgIGNvbnN0IG95ID0gUGhhc2VyLk1hdGguQmV0d2VlbigtNTAsIDUwKTtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbChrICogOTAsICgpID0+IHtcbiAgICAgICAgdGhpcy5zcGF3bkV4cGxvc2lvbihieCArIG94LCBieSArIG95LCAwLjE4KTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIERyb3AgYSBjZWxlYnJhdG9yeSBTcHJlYWQgU2hvdCB1cGdyYWRlXG4gICAgdGhpcy5zcGF3blBvd2VyVXAoYngsIGJ5KTtcblxuICAgIHRoaXMuYm9zcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgIHRoaXMuYm9zcyA9IG51bGw7XG4gICAgdGhpcy5zZXRCb3NzQmFyVmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zaG93QmFubmVyKCdEUkVBRE5PVUdIVCBERVNUUk9ZRUQhJywgJyszMDAwIEJPTlVTJywgMi4yLCAnIzg2ZWZhYycpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkV4cGxvc2lvbih4OiBudW1iZXIsIHk6IG51bWJlciwgc2NhbGUgPSAwLjEpOiB2b2lkIHtcbiAgICBjb25zdCBleHAgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSh4LCB5LCBNSVNDX0FTU0VUUy5leHBsb3Npb24ua2V5LCAwKVxuICAgICAgLnNldFNjYWxlKHNjYWxlKVxuICAgICAgLnNldERlcHRoKDM2KVxuICAgICAgLnBsYXkoJ2V4cGxvc2lvbl9hbmltJyk7XG5cbiAgICBleHAub25jZShQaGFzZXIuQW5pbWF0aW9ucy5FdmVudHMuQU5JTUFUSU9OX0NPTVBMRVRFLCAoKSA9PiB7XG4gICAgICBleHAuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gRHluYW1pYyB3YXRlciBpbGx1bWluYXRpb24gYmVuZWF0aCB0aGUgYmxhc3RcbiAgICB0aGlzLm9jZWFuLmZsYXNoV2F0ZXJMaWdodCh4LCB5LCBzY2FsZSAqIDExMDAsIDB4ZmY4YTJiLCAyODApO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blBvd2VyVXAoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLnNwcml0ZSh4LCB5LCBNSVNDX0FTU0VUUy5wb3dlcnVwU3ByZWFkLmtleSwgMClcbiAgICAgIC5zZXRTY2FsZShNSVNDX0FTU0VUUy5wb3dlcnVwU3ByZWFkLnNjYWxlKVxuICAgICAgLnNldERlcHRoKDI3KVxuICAgICAgLnBsYXkoJ3Bvd2VydXBfc3ByZWFkX2FuaW0nKTtcbiAgICB0aGlzLnBvd2VyVXBzLnB1c2goeyBzcHJpdGUsIHZ5OiA4MiwgYWdlOiAwIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQb3dlclVwcyhkdDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBvd2VyVXBzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wb3dlclVwc1tpXTtcbiAgICAgIHAuYWdlICs9IGR0O1xuICAgICAgcC5zcHJpdGUueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnNwcml0ZS54ICs9IE1hdGguc2luKHAuYWdlICogNCkgKiAzMiAqIGR0O1xuXG4gICAgICBpZiAocC5zcHJpdGUueSA+IGhlaWdodCArIDUwKSB7XG4gICAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wb3dlclVwcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihwLnNwcml0ZS54LCBwLnNwcml0ZS55LCB0aGlzLnBsYXllci54LCB0aGlzLnBsYXllci55KSA8IDM2KSB7XG4gICAgICAgIGlmICh0aGlzLnNwcmVhZExldmVsIDwgNCkge1xuICAgICAgICAgIHRoaXMuc3ByZWFkTGV2ZWwrKztcbiAgICAgICAgICB0aGlzLnNob3dCYW5uZXIoYFNQUkVBRCBTSE9UIExWLiR7dGhpcy5zcHJlYWRMZXZlbH0hYCwgJ1dJREVSIEZBTiBGSVJFUE9XRVInLCAxLjMsICcjMzhiZGY4Jyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5hZGRTY29yZSg1MDApO1xuICAgICAgICAgIHRoaXMuc2hvd0Jhbm5lcignTUFYIFNQUkVBRCArNTAwJywgJycsIDEuMCwgJyNmZGUwNDcnKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLm9jZWFuLmZsYXNoV2F0ZXJMaWdodChwLnNwcml0ZS54LCBwLnNwcml0ZS55LCA5MCwgMHgzOGJkZjgsIDIyMCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeChBVURJT19LRVlTLnBvd2VydXAsIDAuNTIsIDAuMDQpO1xuICAgICAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG4gICAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wb3dlclVwcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkYW1hZ2VQbGF5ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5saXZlcyAtPSAxO1xuICAgIHRoaXMuc3ByZWFkTGV2ZWwgPSBNYXRoLm1heCgxLCB0aGlzLnNwcmVhZExldmVsIC0gMSk7XG4gICAgdGhpcy5pbnZ1bG5UaW1lciA9IDIuMDtcbiAgICB0aGlzLnNwYXduRXhwbG9zaW9uKHRoaXMucGxheWVyLngsIHRoaXMucGxheWVyLnksIDAuMTMpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChBVURJT19LRVlTLnBsYXllckhpdCwgMC41NSwgMC4wNik7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjYwLCAwLjAxKTtcbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdhbWVPdmVyKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnBsYXllci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICBzYXZlSGlnaFNjb3JlKHRoaXMuaGlnaFNjb3JlKTtcbiAgICB9XG4gICAgdGhpcy5nYW1lT3ZlclN0YXRzVGV4dC5zZXRUZXh0KFxuICAgICAgYFNDT1JFOiAke3RoaXMuc2NvcmV9XFxuV0FWRSBSRUFDSEVEOiAke3RoaXMud2F2ZX1cXG5ISUdIIFNDT1JFOiAke3RoaXMuaGlnaFNjb3JlfWBcbiAgICApO1xuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5LnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5yZWZyZXNoSHVkVGV4dCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRTY29yZShwb2ludHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHNhdmVIaWdoU2NvcmUodGhpcy5oaWdoU2NvcmUpO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG4gIH1cblxuICBwcml2YXRlIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICB3YXZlOiB0aGlzLndhdmUsXG4gICAgICB0aW1lT2ZEYXk6IHRoaXMudGltZU9mRGF5LFxuICAgICAgc3ByZWFkTGV2ZWw6IHRoaXMuc3ByZWFkTGV2ZWwsXG4gICAgICBhdXRvRmlyZTogdGhpcy5hdXRvRmlyZSxcbiAgICAgIGJvc3NBY3RpdmU6IEJvb2xlYW4odGhpcy5ib3NzKSxcbiAgICAgIGJvc3NIcDogdGhpcy5ib3NzPy5ocCA/PyAwLFxuICAgICAgYm9zc01heEhwOiB0aGlzLmJvc3M/Lm1heEhwID8/IDAsXG4gICAgICBlbmVtaWVzQWN0aXZlOiB0aGlzLmVuZW1pZXMubGVuZ3RoLFxuICAgICAgdGlkYWxQdXNoWDogTWF0aC5yb3VuZCh0aGlzLnRpZGFsUHVzaFgpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5wbGF5ZXI/LnggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5wbGF5ZXI/LnkgPz8gMCksXG4gICAgICAgIGJhbms6IHRoaXMucGxheWVyQmFuayxcbiAgICAgICAgaW52dWxuZXJhYmxlOiB0aGlzLmludnVsblRpbWVyID4gMCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgfSxcbiAgICAgIHNraXBUb0Jvc3MoKTogdm9pZCB7XG4gICAgICAgIGlmIChzZWxmLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSBzZWxmLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgICBzZWxmLmNsZWFyQWxsQ29tYmF0RW50aXRpZXMoKTtcbiAgICAgICAgc2VsZi5iZWdpbldhdmUoNSk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJjb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdza3l3YXJkX2FyY2hpcGVsYWdvX2hpX3YxJztcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRIaWdoU2NvcmUoKTogUHJvbWlzZTxudW1iZXI+IHtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LmdldEl0ZW0pIHtcbiAgICAgIGNvbnN0IHZhbCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIFByb21pc2UucmVzb2x2ZSh3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldEl0ZW0oSElHSF9TQ09SRV9LRVkpKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgMzUwKSksXG4gICAgICBdKTtcbiAgICAgIGlmICh2YWwgIT0gbnVsbCkge1xuICAgICAgICBjb25zdCBwYXJzZWQgPSBwYXJzZUludCh2YWwsIDEwKTtcbiAgICAgICAgaWYgKCFOdW1iZXIuaXNOYU4ocGFyc2VkKSAmJiBwYXJzZWQgPiAwKSByZXR1cm4gcGFyc2VkO1xuICAgICAgfVxuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbGJhY2sgYmVsb3dcbiAgfVxuXG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKEhJR0hfU0NPUkVfS0VZKTtcbiAgICBpZiAocmF3KSB7XG4gICAgICBjb25zdCBwYXJzZWQgPSBwYXJzZUludChyYXcsIDEwKTtcbiAgICAgIGlmICghTnVtYmVyLmlzTmFOKHBhcnNlZCkgJiYgcGFyc2VkID4gMCkgcmV0dXJuIHBhcnNlZDtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgZmFsbGJhY2tcbiAgfVxuXG4gIGNvbnN0IG1lbSA9IG1lbW9yeVN0b3JlLmdldChISUdIX1NDT1JFX0tFWSk7XG4gIHJldHVybiBtZW0gPyBwYXJzZUludChtZW0sIDEwKSB8fCAwIDogMDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhdmVIaWdoU2NvcmUoc2NvcmU6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBzdHIgPSBTdHJpbmcoTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihzY29yZSkpKTtcbiAgbWVtb3J5U3RvcmUuc2V0KEhJR0hfU0NPUkVfS0VZLCBzdHIpO1xuXG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5zZXRJdGVtKSB7XG4gICAgICB2b2lkIFByb21pc2UucmVzb2x2ZSh3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLnNldEl0ZW0oSElHSF9TQ09SRV9LRVksIHN0cikpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlXG4gIH1cblxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShISUdIX1NDT1JFX0tFWSwgc3RyKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIHNhbmRib3hlZCBpZnJhbWVcbiAgfVxufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRJbnB1dFN0YXRlIHtcbiAgbW92ZVg6IG51bWJlcjtcbiAgbW92ZVk6IG51bWJlcjtcbiAgZmlyZTogYm9vbGVhbjtcbiAgc3RhcnQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwb2xsSGFyZHdhcmVHYW1lcGFkKCk6IEdhbWVwYWRJbnB1dFN0YXRlIHtcbiAgY29uc3Qgb3V0OiBHYW1lcGFkSW5wdXRTdGF0ZSA9IHsgbW92ZVg6IDAsIG1vdmVZOiAwLCBmaXJlOiBmYWxzZSwgc3RhcnQ6IGZhbHNlIH07XG4gIGlmICh0eXBlb2YgbmF2aWdhdG9yID09PSAndW5kZWZpbmVkJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm4gb3V0O1xuICB0cnkge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBhZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHBhZCA9IHBhZHNbaV07XG4gICAgICBpZiAoIXBhZCB8fCAhcGFkLmNvbm5lY3RlZCkgY29udGludWU7XG4gICAgICBjb25zdCBkZWFkID0gMC4yMjtcbiAgICAgIGNvbnN0IGF4MCA9IE1hdGguYWJzKHBhZC5heGVzWzBdID8/IDApID4gZGVhZCA/IChwYWQuYXhlc1swXSA/PyAwKSA6IDA7XG4gICAgICBjb25zdCBheDEgPSBNYXRoLmFicyhwYWQuYXhlc1sxXSA/PyAwKSA+IGRlYWQgPyAocGFkLmF4ZXNbMV0gPz8gMCkgOiAwO1xuICAgICAgbGV0IGR4ID0gYXgwO1xuICAgICAgbGV0IGR5ID0gYXgxO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCkgZHggLT0gMTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQpIGR4ICs9IDE7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMTJdPy5wcmVzc2VkKSBkeSAtPSAxO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzEzXT8ucHJlc3NlZCkgZHkgKz0gMTtcbiAgICAgIG91dC5tb3ZlWCA9IE1hdGgubWF4KC0xLCBNYXRoLm1pbigxLCBkeCkpO1xuICAgICAgb3V0Lm1vdmVZID0gTWF0aC5tYXgoLTEsIE1hdGgubWluKDEsIGR5KSk7XG4gICAgICBvdXQuZmlyZSA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbN10/LnByZXNzZWQpO1xuICAgICAgb3V0LnN0YXJ0ID0gQm9vbGVhbihwYWQuYnV0dG9uc1s5XT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG4gICAgICBicmVhaztcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBnYW1lcGFkIHBlcm1pc3Npb24gZXJyb3JzXG4gIH1cbiAgcmV0dXJuIG91dDtcbn1cbiIsICJpbXBvcnQgeyBNb3ZlbWVudFBhdHRlcm4sIFVuaXRUeXBlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEFjdGl2ZUVuZW15IHtcbiAgaWQ6IG51bWJlcjtcbiAgdW5pdDogVW5pdFR5cGU7XG4gIHBhdHRlcm46IE1vdmVtZW50UGF0dGVybjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBocDogbnVtYmVyO1xuICBtYXhIcDogbnVtYmVyO1xuICBhZ2U6IG51bWJlcjtcbiAgc3RhcnRYOiBudW1iZXI7XG4gIHN0YXJ0WTogbnVtYmVyO1xuICBwYXJhbTogbnVtYmVyO1xuICBwcmV2WDogbnVtYmVyO1xuICBwcmV2WTogbnVtYmVyO1xuICBmaXJlVGltZXI6IG51bWJlcjtcbiAgaXNTZWE6IGJvb2xlYW47XG4gIGlzQWxseTogYm9vbGVhbjtcbiAgLyoqIFN1Ym1hcmluZSBzdXJmYWNpbmcgc3RhdGUgKi9cbiAgc3ViU3RhdGU/OiAnc3VibWVyZ2VkJyB8ICdzdXJmYWNpbmcnIHwgJ3N1cmZhY2VkJyB8ICdzdWJtZXJnaW5nJztcbiAgc3ViVGltZXI/OiBudW1iZXI7XG4gIC8qKiBEaXZlLWJvbWJlciBzdGF0ZSAmIHRlbGVncmFwaCBsaW5lICovXG4gIGRpdmVTdGF0ZT86ICdhcHByb2FjaCcgfCAndGVsZWdyYXBoJyB8ICdkaXZpbmcnO1xuICBkaXZlVGltZXI/OiBudW1iZXI7XG4gIGRpdmVUYXJnZXRYPzogbnVtYmVyO1xuICBkaXZlVGFyZ2V0WT86IG51bWJlcjtcbiAgZGl2ZVN0YXJ0WD86IG51bWJlcjtcbiAgZGl2ZVN0YXJ0WT86IG51bWJlcjtcbiAgLyoqIEFsbHkgZXNjb3J0IGRyb3BwZWQgZ2lmdCBmbGFnICovXG4gIGVzY29ydERyb3BwZWQ/OiBib29sZWFuO1xuICAvKiogSGl0IGZsYXNoIHRpbWVyICovXG4gIGhpdEZsYXNoVGltZXI6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBNb3ZlbWVudFJlc3VsdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICAvKiogU3ByaXRlIHJvdGF0aW9uIGluIHJhZGlhbnMgKDAgPSBwb2ludGluZyBzdHJhaWdodCBVUCkgKi9cbiAgcm90YXRpb246IG51bWJlcjtcbiAgLyoqIFRydWUgaWYgZW5lbXkgc2hvdWxkIGZpcmUgdGhpcyB0aWNrIChlLmcuIGRpdmUtYm9tYmVyIHdhcm5pbmcgdHJpZ2dlcikgKi9cbiAgdHJpZ2dlckRpdmVXYXJuPzogYm9vbGVhbjtcbiAgLyoqIFRydWUgaWYgZW5lbXkgaGFzIGxlZnQgdGhlIHBsYXlmaWVsZCBhbmQgY2FuIGJlIGRlc3Bhd25lZCAqL1xuICBkZXNwYXduOiBib29sZWFuO1xufVxuXG5mdW5jdGlvbiBlYXNlSW5PdXRTaW5lKHQ6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiAtKE1hdGguY29zKE1hdGguUEkgKiB0KSAtIDEpIC8gMjtcbn1cblxuZnVuY3Rpb24gZWFzZU91dEN1YmljKHQ6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiAxIC0gTWF0aC5wb3coMSAtIHQsIDMpO1xufVxuXG5mdW5jdGlvbiBlYXNlSW5RdWFkKHQ6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiB0ICogdDtcbn1cblxuLyoqXG4gKiBDb21wdXRlcyBlYXNlZCBjdXJ2ZWQgbW92ZW1lbnQgZm9yIGV2ZXJ5IGVuZW15IGFuZCBhbGx5IHVuaXQuXG4gKiBObyB1bml0IGV2ZXIgbW92ZXMgaW4gYSBzdHJhaWdodC1saW5lIGNvbnN0YW50IHNwZWVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc3RlcEVuZW15TW92ZW1lbnQoXG4gIGU6IEFjdGl2ZUVuZW15LFxuICBkdDogbnVtYmVyLFxuICB3b3JsZFc6IG51bWJlcixcbiAgd29ybGRIOiBudW1iZXIsXG4gIHBsYXllclg6IG51bWJlcixcbiAgcGxheWVyWTogbnVtYmVyXG4pOiBNb3ZlbWVudFJlc3VsdCB7XG4gIGUuYWdlICs9IGR0O1xuICBjb25zdCB0ID0gZS5hZ2U7XG4gIGxldCB4ID0gZS5zcHJpdGUueDtcbiAgbGV0IHkgPSBlLnNwcml0ZS55O1xuICBsZXQgdHJpZ2dlckRpdmVXYXJuID0gZmFsc2U7XG4gIGxldCBkZXNwYXduID0gZmFsc2U7XG5cbiAgc3dpdGNoIChlLnBhdHRlcm4pIHtcbiAgICBjYXNlICdzaW5lV2VhdmUnOiB7XG4gICAgICAvLyBFYXNlZCBzaW51c29pZGFsIFMtY3VydmUgd2l0aCByaHl0aG1pYyBzcGVlZCBtb2R1bGF0aW9uXG4gICAgICBjb25zdCBwcm9ncmVzcyA9IHQgKiAwLjIyO1xuICAgICAgY29uc3QgeVNwZWVkTW9kID0gMSArIDAuMzUgKiBNYXRoLnNpbih0ICogMi40KTtcbiAgICAgIHkgPSBlLnNwcml0ZS55ICsgMTE1ICogeVNwZWVkTW9kICogZHQ7XG4gICAgICBjb25zdCBhbXAgPSBNYXRoLm1pbih3b3JsZFcgKiAwLjI0LCAxNTUpICogZS5wYXJhbTtcbiAgICAgIHggPSBlLnN0YXJ0WCArIE1hdGguc2luKHByb2dyZXNzICogTWF0aC5QSSAqIDIuMikgKiBhbXA7XG4gICAgICB4ID0gTWF0aC5tYXgoNDQsIE1hdGgubWluKHdvcmxkVyAtIDQ0LCB4KSk7XG4gICAgICBpZiAoeSA+IHdvcmxkSCArIDkwKSBkZXNwYXduID0gdHJ1ZTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2JlemllckFyYyc6IHtcbiAgICAgIC8vIEN1YmljIEJlemllciBzd29vcCBlbnRlcmluZyBmcm9tIHRvcC1zaWRlLCBhcmNpbmcgYWNyb3NzIGNlbnRlciwgc3dlZXBpbmcgb3V0XG4gICAgICBjb25zdCBkdXJhdGlvbiA9IDUuNDtcbiAgICAgIGNvbnN0IHUgPSBNYXRoLm1pbigxLCB0IC8gZHVyYXRpb24pO1xuICAgICAgY29uc3QgZXUgPSBlYXNlSW5PdXRTaW5lKHUpO1xuICAgICAgY29uc3QgcDB4ID0gZS5zdGFydFg7XG4gICAgICBjb25zdCBwMHkgPSAtNjA7XG4gICAgICBjb25zdCBwMXggPSBlLnN0YXJ0WCArIGUucGFyYW0gKiB3b3JsZFcgKiAwLjU1O1xuICAgICAgY29uc3QgcDF5ID0gd29ybGRIICogMC4zMjtcbiAgICAgIGNvbnN0IHAyeCA9IHdvcmxkVyAtIGUuc3RhcnRYIC0gZS5wYXJhbSAqIHdvcmxkVyAqIDAuMjtcbiAgICAgIGNvbnN0IHAyeSA9IHdvcmxkSCAqIDAuNjU7XG4gICAgICBjb25zdCBwM3ggPSB3b3JsZFcgKiAoZS5wYXJhbSA+IDAgPyAwLjg1IDogMC4xNSk7XG4gICAgICBjb25zdCBwM3kgPSB3b3JsZEggKyAxMTA7XG5cbiAgICAgIGNvbnN0IGludiA9IDEgLSBldTtcbiAgICAgIHggPVxuICAgICAgICBpbnYgKiBpbnYgKiBpbnYgKiBwMHggK1xuICAgICAgICAzICogaW52ICogaW52ICogZXUgKiBwMXggK1xuICAgICAgICAzICogaW52ICogZXUgKiBldSAqIHAyeCArXG4gICAgICAgIGV1ICogZXUgKiBldSAqIHAzeDtcbiAgICAgIHkgPVxuICAgICAgICBpbnYgKiBpbnYgKiBpbnYgKiBwMHkgK1xuICAgICAgICAzICogaW52ICogaW52ICogZXUgKiBwMXkgK1xuICAgICAgICAzICogaW52ICogZXUgKiBldSAqIHAyeSArXG4gICAgICAgIGV1ICogZXUgKiBldSAqIHAzeTtcbiAgICAgIGlmICh1ID49IDEpIGRlc3Bhd24gPSB0cnVlO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnaG92ZXJPcmJpdCc6IHtcbiAgICAgIC8vIEVhc2VkIGRlc2NlbnQgdG8gbWlkLXVwcGVyIGFsdGl0dWRlLCB0aGVuIHNtb290aCBMaXNzYWpvdXMgZmlndXJlLTggcGF0cm9sIGJlZm9yZSBlYXNpbmcgb3V0XG4gICAgICBjb25zdCBlbnRlckR1ciA9IDEuNjtcbiAgICAgIGNvbnN0IHN0YXlEdXIgPSA3LjU7XG4gICAgICBjb25zdCB0YXJnZXRZID0gd29ybGRIICogMC4yNiArIChlLnBhcmFtID4gMCA/IDAgOiA0OCk7XG4gICAgICBpZiAodCA8IGVudGVyRHVyKSB7XG4gICAgICAgIGNvbnN0IHUgPSBlYXNlT3V0Q3ViaWModCAvIGVudGVyRHVyKTtcbiAgICAgICAgeSA9IC02MCArICh0YXJnZXRZICsgNjApICogdTtcbiAgICAgICAgeCA9IGUuc3RhcnRYICsgTWF0aC5zaW4odSAqIE1hdGguUEkpICogNTUgKiBlLnBhcmFtO1xuICAgICAgfSBlbHNlIGlmICh0IDwgZW50ZXJEdXIgKyBzdGF5RHVyKSB7XG4gICAgICAgIGNvbnN0IHN0ID0gdCAtIGVudGVyRHVyO1xuICAgICAgICBjb25zdCBhbXBYID0gTWF0aC5taW4od29ybGRXICogMC4yMiwgMTMwKTtcbiAgICAgICAgeCA9IGUuc3RhcnRYICsgTWF0aC5zaW4oc3QgKiAxLjM1ICogZS5wYXJhbSkgKiBhbXBYO1xuICAgICAgICB5ID0gdGFyZ2V0WSArIE1hdGguc2luKHN0ICogMi43KSAqIDM0O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZXhpdFQgPSAodCAtIGVudGVyRHVyIC0gc3RheUR1cikgLyAyLjI7XG4gICAgICAgIGNvbnN0IHUgPSBlYXNlSW5RdWFkKE1hdGgubWluKDEsIGV4aXRUKSk7XG4gICAgICAgIHggPSBlLnNwcml0ZS54ICsgZS5wYXJhbSAqIDk1ICogdSAqIGR0O1xuICAgICAgICB5ID0gZS5zcHJpdGUueSArIDI0MCAqIHUgKiBkdDtcbiAgICAgICAgaWYgKHkgPiB3b3JsZEggKyA5MCB8fCB4IDwgLTkwIHx8IHggPiB3b3JsZFcgKyA5MCkgZGVzcGF3biA9IHRydWU7XG4gICAgICB9XG4gICAgICB4ID0gTWF0aC5tYXgoNDgsIE1hdGgubWluKHdvcmxkVyAtIDQ4LCB4KSk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdkaXZlQm9tYmVyJzoge1xuICAgICAgLy8gMSkgRWFzZWQgY3VydmVkIGFwcHJvYWNoIHRvIHBlcmNoIC0+IDIpIFRlbGVncmFwaCB3YXJuaW5nIGxpbmUgdG93YXJkIHBsYXllciAtPiAzKSBBY2NlbGVyYXRpbmcgY3VydmVkIGRpdmUhXG4gICAgICBpZiAoIWUuZGl2ZVN0YXRlKSB7XG4gICAgICAgIGUuZGl2ZVN0YXRlID0gJ2FwcHJvYWNoJztcbiAgICAgICAgZS5kaXZlVGltZXIgPSAwO1xuICAgICAgfVxuICAgICAgZS5kaXZlVGltZXIgPSAoZS5kaXZlVGltZXIgPz8gMCkgKyBkdDtcblxuICAgICAgaWYgKGUuZGl2ZVN0YXRlID09PSAnYXBwcm9hY2gnKSB7XG4gICAgICAgIGNvbnN0IGR1ciA9IDEuNDU7XG4gICAgICAgIGNvbnN0IHUgPSBNYXRoLm1pbigxLCBlLmRpdmVUaW1lciAvIGR1cik7XG4gICAgICAgIGNvbnN0IGV1ID0gZWFzZU91dEN1YmljKHUpO1xuICAgICAgICBjb25zdCBwZXJjaFkgPSB3b3JsZEggKiAwLjIyO1xuICAgICAgICB4ID0gZS5zdGFydFggKyBNYXRoLnNpbihldSAqIE1hdGguUEkgKiAwLjg1KSAqIDcwICogZS5wYXJhbTtcbiAgICAgICAgeSA9IC02MCArIChwZXJjaFkgKyA2MCkgKiBldTtcbiAgICAgICAgaWYgKHUgPj0gMSkge1xuICAgICAgICAgIGUuZGl2ZVN0YXRlID0gJ3RlbGVncmFwaCc7XG4gICAgICAgICAgZS5kaXZlVGltZXIgPSAwO1xuICAgICAgICAgIGUuZGl2ZVN0YXJ0WCA9IHg7XG4gICAgICAgICAgZS5kaXZlU3RhcnRZID0geTtcbiAgICAgICAgICBlLmRpdmVUYXJnZXRYID0gcGxheWVyWDtcbiAgICAgICAgICBlLmRpdmVUYXJnZXRZID0gTWF0aC5taW4od29ybGRIICsgMTQwLCBNYXRoLm1heChwbGF5ZXJZICsgMTQwLCB3b3JsZEggKiAwLjg1KSk7XG4gICAgICAgICAgdHJpZ2dlckRpdmVXYXJuID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmRpdmVTdGF0ZSA9PT0gJ3RlbGVncmFwaCcpIHtcbiAgICAgICAgLy8gSG92ZXIgJiBqaXR0ZXIgc2xpZ2h0bHkgd2hpbGUgbG9ja2luZyB0YXJnZXQgd2l0aCB2aXNpYmxlIHdhcm5pbmcgbGluZVxuICAgICAgICBjb25zdCB0ZWxlRHVyID0gMS4wNTtcbiAgICAgICAgY29uc3QgdSA9IE1hdGgubWluKDEsIGUuZGl2ZVRpbWVyIC8gdGVsZUR1cik7XG4gICAgICAgIC8vIFRyYWNrIHBsYXllciBzbW9vdGhseSBkdXJpbmcgZmlyc3QgNjAlIG9mIHRlbGVncmFwaCwgdGhlbiBsb2NrIVxuICAgICAgICBpZiAodSA8IDAuNikge1xuICAgICAgICAgIGUuZGl2ZVRhcmdldFggPSAoZS5kaXZlVGFyZ2V0WCA/PyBwbGF5ZXJYKSArIChwbGF5ZXJYIC0gKGUuZGl2ZVRhcmdldFggPz8gcGxheWVyWCkpICogTWF0aC5taW4oMSwgZHQgKiA1KTtcbiAgICAgICAgfVxuICAgICAgICB4ID0gKGUuZGl2ZVN0YXJ0WCA/PyBlLnN0YXJ0WCkgKyBNYXRoLnNpbihlLmRpdmVUaW1lciAqIDI4KSAqIDM7XG4gICAgICAgIHkgPSAoZS5kaXZlU3RhcnRZID8/IHdvcmxkSCAqIDAuMjIpIC0gTWF0aC5zaW4odSAqIE1hdGguUEkpICogMTQ7XG4gICAgICAgIGlmICh1ID49IDEpIHtcbiAgICAgICAgICBlLmRpdmVTdGF0ZSA9ICdkaXZpbmcnO1xuICAgICAgICAgIGUuZGl2ZVRpbWVyID0gMDtcbiAgICAgICAgICBlLmRpdmVTdGFydFggPSB4O1xuICAgICAgICAgIGUuZGl2ZVN0YXJ0WSA9IHk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEFjY2VsZXJhdGluZyBxdWFkcmF0aWMgZWFzZS1pbiBkaXZlIHdpdGggc2xpZ2h0IGFlcm9keW5hbWljIGN1cnZlXG4gICAgICAgIGNvbnN0IGRpdmVEdXIgPSAxLjE1O1xuICAgICAgICBjb25zdCB1ID0gTWF0aC5taW4oMS4zNSwgZS5kaXZlVGltZXIgLyBkaXZlRHVyKTtcbiAgICAgICAgY29uc3QgZXUgPSBlYXNlSW5RdWFkKHUpO1xuICAgICAgICBjb25zdCBzeCA9IGUuZGl2ZVN0YXJ0WCA/PyBlLnN0YXJ0WDtcbiAgICAgICAgY29uc3Qgc3kgPSBlLmRpdmVTdGFydFkgPz8gd29ybGRIICogMC4yMjtcbiAgICAgICAgY29uc3QgdHggPSBlLmRpdmVUYXJnZXRYID8/IHN4O1xuICAgICAgICBjb25zdCB0eSA9IGUuZGl2ZVRhcmdldFkgPz8gd29ybGRIICsgMTQwO1xuICAgICAgICB4ID0gc3ggKyAodHggLSBzeCkgKiBldSArIE1hdGguc2luKHUgKiBNYXRoLlBJKSAqIDE4ICogZS5wYXJhbTtcbiAgICAgICAgeSA9IHN5ICsgKHR5IC0gc3kpICogZXU7XG4gICAgICAgIGlmICh5ID4gd29ybGRIICsgMTAwIHx8IHggPCAtMTAwIHx8IHggPiB3b3JsZFcgKyAxMDApIGRlc3Bhd24gPSB0cnVlO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc2VhQ3J1aXNlJzoge1xuICAgICAgLy8gU2VhIHVuaXRzIChzcGVlZGJvYXQsIHNhaWxib2F0LCBwaXJhdGUgc2hpcCkgY3VydmUgZ2VudGx5IGFsb25nIG9jZWFuIGNoYW5uZWxzXG4gICAgICBjb25zdCBiYXNlU3BlZWQgPSBlLnVuaXQgPT09ICdzcGVlZGJvYXQnID8gOTIgOiBlLnVuaXQgPT09ICdwaXJhdGVfc2hpcCcgPyA1NCA6IDY2O1xuICAgICAgY29uc3Qgc3dlbGwgPSAxICsgMC4yMiAqIE1hdGguc2luKHQgKiAxLjkpO1xuICAgICAgeSA9IGUuc3ByaXRlLnkgKyBiYXNlU3BlZWQgKiBzd2VsbCAqIGR0O1xuICAgICAgY29uc3QgYW1wID0gTWF0aC5taW4od29ybGRXICogMC4xNiwgMTA1KSAqIGUucGFyYW07XG4gICAgICB4ID0gZS5zdGFydFggKyBNYXRoLnNpbih0ICogMC45KSAqIGFtcDtcbiAgICAgIHggPSBNYXRoLm1heCg3NiwgTWF0aC5taW4od29ybGRXIC0gNzYsIHgpKTtcbiAgICAgIGlmICh5ID4gd29ybGRIICsgMTAwKSBkZXNwYXduID0gdHJ1ZTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3N1Ym1hcmluZUFtYnVzaCc6IHtcbiAgICAgIC8vIEdsaWRlcyB1bmRlcndhdGVyIGFsb25nIGEgY3VydmUsIHN1cmZhY2VzICg0LWZyYW1lIHNlcXVlbmNlKSwgZmlyZXMgd2hpbGUgc3VyZmFjZWQsIHRoZW4gc3VibWVyZ2VzXG4gICAgICBpZiAoIWUuc3ViU3RhdGUpIHtcbiAgICAgICAgZS5zdWJTdGF0ZSA9ICdzdWJtZXJnZWQnO1xuICAgICAgICBlLnN1YlRpbWVyID0gMDtcbiAgICAgIH1cbiAgICAgIGUuc3ViVGltZXIgPSAoZS5zdWJUaW1lciA/PyAwKSArIGR0O1xuICAgICAgY29uc3QgZHJpZnRZID0gZS5zdWJTdGF0ZSA9PT0gJ3N1cmZhY2VkJyA/IDI4IDogNjg7XG4gICAgICB5ID0gZS5zcHJpdGUueSArIGRyaWZ0WSAqIGR0O1xuICAgICAgeCA9IGUuc3RhcnRYICsgTWF0aC5zaW4odCAqIDAuODUpICogNjUgKiBlLnBhcmFtO1xuICAgICAgeCA9IE1hdGgubWF4KDg1LCBNYXRoLm1pbih3b3JsZFcgLSA4NSwgeCkpO1xuXG4gICAgICBpZiAoZS5zdWJTdGF0ZSA9PT0gJ3N1Ym1lcmdlZCcgJiYgeSA+IHdvcmxkSCAqIDAuMjIpIHtcbiAgICAgICAgZS5zdWJTdGF0ZSA9ICdzdXJmYWNpbmcnO1xuICAgICAgICBlLnN1YlRpbWVyID0gMDtcbiAgICAgICAgZS5zcHJpdGUucGxheSgnc3VibWFyaW5lX3N1cmZhY2UnLCB0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5zdWJTdGF0ZSA9PT0gJ3N1cmZhY2luZycgJiYgZS5zdWJUaW1lciA+PSAwLjcpIHtcbiAgICAgICAgZS5zdWJTdGF0ZSA9ICdzdXJmYWNlZCc7XG4gICAgICAgIGUuc3ViVGltZXIgPSAwO1xuICAgICAgICBlLnNwcml0ZS5zZXRGcmFtZSgzKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5zdWJTdGF0ZSA9PT0gJ3N1cmZhY2VkJyAmJiBlLnN1YlRpbWVyID49IDMuMikge1xuICAgICAgICBlLnN1YlN0YXRlID0gJ3N1Ym1lcmdpbmcnO1xuICAgICAgICBlLnN1YlRpbWVyID0gMDtcbiAgICAgICAgZS5zcHJpdGUucGxheSgnc3VibWFyaW5lX3N1Ym1lcmdlJywgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUuc3ViU3RhdGUgPT09ICdzdWJtZXJnaW5nJyAmJiBlLnN1YlRpbWVyID49IDAuNykge1xuICAgICAgICBlLnN1YlN0YXRlID0gJ3N1Ym1lcmdlZCc7XG4gICAgICAgIGUuc3ViVGltZXIgPSAwO1xuICAgICAgICBlLnNwcml0ZS5zZXRGcmFtZSgwKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHkgPiB3b3JsZEggKyAxMTApIGRlc3Bhd24gPSB0cnVlO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncm9ja2V0Q3VydmUnOiB7XG4gICAgICAvLyBGYXN0IGFjY2VsZXJhdGluZyBjdXJ2ZWQgaW50ZXJjZXB0b3IgYXJjXG4gICAgICBjb25zdCBhY2NlbCA9IDEgKyBlYXNlSW5RdWFkKE1hdGgubWluKDEsIHQgLyAyLjIpKSAqIDIuMjtcbiAgICAgIHkgPSBlLnNwcml0ZS55ICsgMTI1ICogYWNjZWwgKiBkdDtcbiAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLmNvcyh0ICogMi42KSAqIDE0MCAqIGUucGFyYW07XG4gICAgICB4ID0gZS5zcHJpdGUueCArIHN3YXkgKiBkdDtcbiAgICAgIHggPSBNYXRoLm1heCgzNiwgTWF0aC5taW4od29ybGRXIC0gMzYsIHgpKTtcbiAgICAgIGlmICh5ID4gd29ybGRIICsgOTApIGRlc3Bhd24gPSB0cnVlO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYWxseUVzY29ydCc6IHtcbiAgICAgIC8vIEFsbGllZCBwYXNzZW5nZXIgcGxhbmUgZW50ZXJzIGZyb20gYm90dG9tIGFuZCBmbGllcyBVUCB0aGUgYXJjaGlwZWxhZ28gYWxvbmcgYSBncmFjZWZ1bCBjdXJ2ZVxuICAgICAgY29uc3Qgc3BlZWRNb2QgPSAxICsgMC4yICogTWF0aC5zaW4odCAqIDEuNSk7XG4gICAgICB5ID0gZS5zcHJpdGUueSAtIDk4ICogc3BlZWRNb2QgKiBkdDtcbiAgICAgIHggPSBlLnN0YXJ0WCArIE1hdGguc2luKHQgKiAxLjEpICogNzUgKiBlLnBhcmFtO1xuICAgICAgeCA9IE1hdGgubWF4KDcwLCBNYXRoLm1pbih3b3JsZFcgLSA3MCwgeCkpO1xuICAgICAgaWYgKHkgPCAtMTEwKSBkZXNwYXduID0gdHJ1ZTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuXG4gIC8vIENvbXB1dGUgcm90YXRpb24gc28gVVAtZHJhd24gc3ByaXRlIGFsaWducyBjbGVhbmx5IHdpdGggdmVsb2NpdHkgdmVjdG9yXG4gIGxldCByb3RhdGlvbiA9IGUuc3ByaXRlLnJvdGF0aW9uO1xuICBjb25zdCB2eCA9IHggLSBlLnByZXZYO1xuICBjb25zdCB2eSA9IHkgLSBlLnByZXZZO1xuXG4gIGlmIChlLnVuaXQgPT09ICdob3RfYWlyX2JhbGxvb24nIHx8IGUudW5pdCA9PT0gJ3VmbycpIHtcbiAgICAvLyBCYWxsb29ucyBhbmQgVUZPcyBzdGF5IHVwcmlnaHQgLyBnZW50bHkgc3dheVxuICAgIHJvdGF0aW9uID0gTWF0aC5zaW4odCAqIDIuNSkgKiAwLjE7XG4gIH0gZWxzZSBpZiAoZS5wYXR0ZXJuID09PSAnZGl2ZUJvbWJlcicgJiYgZS5kaXZlU3RhdGUgPT09ICd0ZWxlZ3JhcGgnKSB7XG4gICAgLy8gUG9pbnQgbm9zZSBkaXJlY3RseSB0b3dhcmQgbG9ja2VkIGRpdmUgdGFyZ2V0IVxuICAgIGNvbnN0IGR4ID0gKGUuZGl2ZVRhcmdldFggPz8gcGxheWVyWCkgLSB4O1xuICAgIGNvbnN0IGR5ID0gKGUuZGl2ZVRhcmdldFkgPz8gcGxheWVyWSkgLSB5O1xuICAgIHJvdGF0aW9uID0gTWF0aC5hdGFuMihkeSwgZHgpICsgTWF0aC5QSSAqIDAuNTtcbiAgfSBlbHNlIGlmIChlLnVuaXQgPT09ICdoZWxpY29wdGVyJykge1xuICAgIC8vIEhlbGljb3B0ZXIgdHVybnMgbm9zZSBzbGlnaHRseSB0b3dhcmQgcGxheWVyIHdoaWxlIHN0cmFmaW5nXG4gICAgY29uc3QgZHggPSBwbGF5ZXJYIC0geDtcbiAgICBjb25zdCBkeSA9IHBsYXllclkgLSB5O1xuICAgIGNvbnN0IHRhcmdldFJvdCA9IE1hdGguYXRhbjIoZHksIGR4KSArIE1hdGguUEkgKiAwLjU7XG4gICAgcm90YXRpb24gPSB0YXJnZXRSb3Q7XG4gIH0gZWxzZSBpZiAodnggKiB2eCArIHZ5ICogdnkgPiAwLjA0KSB7XG4gICAgLy8gTm9zZSBwb2ludHMgYWxvbmcgY3VydmVkIHRyYWplY3RvcnkgdGFuZ2VudCAoc3ByaXRlcyBhcmUgZHJhd24gcG9pbnRpbmcgVVAgPSAtUEkvMilcbiAgICByb3RhdGlvbiA9IE1hdGguYXRhbjIodnksIHZ4KSArIE1hdGguUEkgKiAwLjU7XG4gIH1cblxuICBlLnByZXZYID0geDtcbiAgZS5wcmV2WSA9IHk7XG5cbiAgcmV0dXJuIHsgeCwgeSwgcm90YXRpb24sIHRyaWdnZXJEaXZlV2FybiwgZGVzcGF3biB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IExJR0hUSU5HX1BBTEVUVEVTIH0gZnJvbSAnLi4vY29uZmlnJztcbmltcG9ydCB7IFRpbWVPZkRheSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBBdG9sbElzbGFuZCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVGlkYWxDdXJyZW50Wm9uZSB7XG4gIHk6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGRpcmVjdGlvbjogLTEgfCAxOyAvLyAtMSA9IHB1c2hlcyBsZWZ0LCArMSA9IHB1c2hlcyByaWdodFxuICBzdHJlbmd0aDogbnVtYmVyOyAvLyBweC9zZWMgc2lkZXdheXMgcHVzaFxuICBjaGFubmVsQ2VudGVyWDogbnVtYmVyO1xuICBjaGFubmVsV2lkdGg6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFdhdGVyTGlnaHQge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYWdlOiBudW1iZXI7XG4gIGR1cmF0aW9uOiBudW1iZXI7XG4gIHN0YXJ0U2NhbGU6IG51bWJlcjtcbiAgZW5kU2NhbGU6IG51bWJlcjtcbiAgYmFzZUFscGhhOiBudW1iZXI7XG59XG5cbmZ1bmN0aW9uIGxlcnBDb2xvcihhOiBudW1iZXIsIGI6IG51bWJlciwgdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgYXIgPSAoYSA+PiAxNikgJiAweGZmO1xuICBjb25zdCBhZyA9IChhID4+IDgpICYgMHhmZjtcbiAgY29uc3QgYWIgPSBhICYgMHhmZjtcbiAgY29uc3QgYnIgPSAoYiA+PiAxNikgJiAweGZmO1xuICBjb25zdCBiZyA9IChiID4+IDgpICYgMHhmZjtcbiAgY29uc3QgYmIgPSBiICYgMHhmZjtcbiAgY29uc3QgciA9IE1hdGgucm91bmQoYXIgKyAoYnIgLSBhcikgKiB0KTtcbiAgY29uc3QgZyA9IE1hdGgucm91bmQoYWcgKyAoYmcgLSBhZykgKiB0KTtcbiAgY29uc3QgYmwgPSBNYXRoLnJvdW5kKGFiICsgKGJiIC0gYWIpICogdCk7XG4gIHJldHVybiAociA8PCAxNikgfCAoZyA8PCA4KSB8IGJsO1xufVxuXG5leHBvcnQgY2xhc3MgT2NlYW5MaWdodGluZ1N5c3RlbSB7XG4gIHByaXZhdGUgc2NlbmU6IFBoYXNlci5TY2VuZTtcbiAgcHJpdmF0ZSBvY2VhbjogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgY3VycmVudEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdyYWRlUmVjdDogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzdW5HbG93SW1nOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBpc2xhbmRzOiBBdG9sbElzbGFuZFtdID0gW107XG4gIHByaXZhdGUgY3VycmVudHM6IFRpZGFsQ3VycmVudFpvbmVbXSA9IFtdO1xuICBwcml2YXRlIHdhdGVyTGlnaHRzOiBXYXRlckxpZ2h0W10gPSBbXTtcblxuICBwcml2YXRlIHdpZHRoOiBudW1iZXI7XG4gIHByaXZhdGUgaGVpZ2h0OiBudW1iZXI7XG4gIHByaXZhdGUgc2Nyb2xsU3BlZWQgPSA4ODtcbiAgcHJpdmF0ZSBpc2xhbmRTcGF3bkRpc3QgPSAwO1xuICBwcml2YXRlIGN1cnJlbnRTcGF3bkRpc3QgPSAwO1xuXG4gIHByaXZhdGUgdGFyZ2V0VGltZTogVGltZU9mRGF5ID0gJ2Rhd24nO1xuICBwcml2YXRlIGJsZW5kT2NlYW5UaW50ID0gTElHSFRJTkdfUEFMRVRURVMuZGF3bi5vY2VhblRpbnQ7XG4gIHByaXZhdGUgYmxlbmRJc2xhbmRUaW50ID0gTElHSFRJTkdfUEFMRVRURVMuZGF3bi5pc2xhbmRUaW50O1xuICBwcml2YXRlIGJsZW5kR3JhZGVDb2xvciA9IExJR0hUSU5HX1BBTEVUVEVTLmRhd24uZ3JhZGVDb2xvcjtcbiAgcHJpdmF0ZSBibGVuZEdyYWRlQWxwaGEgPSBMSUdIVElOR19QQUxFVFRFUy5kYXduLmdyYWRlQWxwaGE7XG4gIHByaXZhdGUgYmxlbmRTdW5Db2xvciA9IExJR0hUSU5HX1BBTEVUVEVTLmRhd24uc3VuR2xvd0NvbG9yO1xuICBwcml2YXRlIGJsZW5kU3VuQWxwaGEgPSBMSUdIVElOR19QQUxFVFRFUy5kYXduLnN1bkdsb3dBbHBoYTtcbiAgcHJpdmF0ZSBibGVuZExpZ2h0Qm9vc3QgPSBMSUdIVElOR19QQUxFVFRFUy5kYXduLndhdGVyTGlnaHRCb29zdDtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUGhhc2VyLlNjZW5lLCB3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcikge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLndpZHRoID0gd2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSBoZWlnaHQ7XG5cbiAgICAvLyBTZWFtbGVzcyBwaXhlbC1hcnQgb2NlYW4gYmFja2dyb3VuZCAoZGVwdGggMClcbiAgICB0aGlzLm9jZWFuID0gc2NlbmUuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCB3aWR0aCwgaGVpZ2h0LCAnb2NlYW5fdGlsZScpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMClcbiAgICAgIC5zZXRUaWxlU2NhbGUoMC41LCAwLjUpXG4gICAgICAuc2V0VGludCh0aGlzLmJsZW5kT2NlYW5UaW50KTtcblxuICAgIC8vIFNoYWxsb3cgdHVycXVvaXNlIHdhdGVyIHBhdGhzICYgdGlkYWwgY3VycmVudCBzdHJlYWtzIChkZXB0aCAyKVxuICAgIHRoaXMuY3VycmVudEdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gQXRtb3NwaGVyaWMgY29sb3IgZ3JhZGUgb3ZlcmxheSAoZGVwdGggNDggLSBhYm92ZSB3b3JsZCwgYmVsb3cgSFVEKVxuICAgIHRoaXMuZ3JhZGVSZWN0ID0gc2NlbmUuYWRkXG4gICAgICAucmVjdGFuZ2xlKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjUsIHdpZHRoLCBoZWlnaHQsIHRoaXMuYmxlbmRHcmFkZUNvbG9yLCB0aGlzLmJsZW5kR3JhZGVBbHBoYSlcbiAgICAgIC5zZXREZXB0aCg0OClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuU0NSRUVOKTtcblxuICAgIC8vIFNtb290aCB2ZXJ0aWNhbCBkaXJlY3Rpb25hbCBzdW4taGF6ZSBncmFkaWVudCBuZWFyIHRvcCAoZGVwdGggNDkpXG4gICAgdGhpcy5zdW5HbG93SW1nID0gc2NlbmUuYWRkXG4gICAgICAuaW1hZ2Uod2lkdGggKiAwLjUsIDAsICdzdW5faGF6ZV9ncmFkJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERpc3BsYXlTaXplKHdpZHRoLCBoZWlnaHQgKiAwLjUyKVxuICAgICAgLnNldFRpbnQodGhpcy5ibGVuZFN1bkNvbG9yKVxuICAgICAgLnNldEFscGhhKHRoaXMuYmxlbmRTdW5BbHBoYSlcbiAgICAgIC5zZXREZXB0aCg0OSlcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcblxuICAgIC8vIFNlZWQgaW5pdGlhbCBhcmNoaXBlbGFnbyBzY2VuZXJ5IHNvIHRoZSBzY3JlZW4gb3BlbnMgbHVzaCBhbmQgYWxpdmVcbiAgICB0aGlzLnNlZWRJbml0aWFsQXJjaGlwZWxhZ28oKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VlZEluaXRpYWxBcmNoaXBlbGFnbygpOiB2b2lkIHtcbiAgICBjb25zdCBwb3NpdGlvbnMgPSBbXG4gICAgICB7IHhOb3JtOiAwLjEyLCB5OiB0aGlzLmhlaWdodCAqIDAuMjIsIGtleTogJ2NvcmFsX2lzbGFuZF8xJywgc2NhbGU6IDAuNDQgfSxcbiAgICAgIHsgeE5vcm06IDAuODgsIHk6IHRoaXMuaGVpZ2h0ICogMC41Miwga2V5OiAnY29yYWxfaXNsYW5kXzInLCBzY2FsZTogMC40NiB9LFxuICAgICAgeyB4Tm9ybTogMC4xNSwgeTogdGhpcy5oZWlnaHQgKiAwLjgyLCBrZXk6ICdjb3JhbF9pc2xhbmRfMicsIHNjYWxlOiAwLjQyIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgcG9zaXRpb25zKSB7XG4gICAgICB0aGlzLnNwYXduSXNsYW5kQXQodGhpcy53aWR0aCAqIHAueE5vcm0sIHAueSwgcC5rZXksIHAuc2NhbGUpO1xuICAgIH1cbiAgICB0aGlzLnNwYXduVGlkYWxDdXJyZW50KHRoaXMuaGVpZ2h0ICogMC4zNiwgMSk7XG4gIH1cblxuICBwdWJsaWMgc2V0VGltZU9mRGF5KHRpbWU6IFRpbWVPZkRheSk6IHZvaWQge1xuICAgIHRoaXMudGFyZ2V0VGltZSA9IHRpbWU7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53aWR0aCA9IHdpZHRoO1xuICAgIHRoaXMuaGVpZ2h0ID0gaGVpZ2h0O1xuICAgIHRoaXMub2NlYW4uc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KTtcbiAgICB0aGlzLmdyYWRlUmVjdC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KS5zZXRTaXplKHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMuc3VuR2xvd0ltZy5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgMCkuc2V0RGlzcGxheVNpemUod2lkdGgsIGhlaWdodCAqIDAuNTIpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bklzbGFuZEF0KHg6IG51bWJlciwgeTogbnVtYmVyLCBrZXk6IHN0cmluZywgc2NhbGU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAuaW1hZ2UoeCwgeSwga2V5KVxuICAgICAgLnNldERlcHRoKDMpXG4gICAgICAuc2V0U2NhbGUoc2NhbGUpXG4gICAgICAuc2V0QW5nbGUoUGhhc2VyLk1hdGguQmV0d2VlbigtMjUsIDI1KSlcbiAgICAgIC5zZXRUaW50KHRoaXMuYmxlbmRJc2xhbmRUaW50KTtcbiAgICB0aGlzLmlzbGFuZHMucHVzaCh7XG4gICAgICBzcHJpdGUsXG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJhZGl1czogMTcwICogc2NhbGUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduVGlkYWxDdXJyZW50KHk6IG51bWJlciwgZGlyPzogLTEgfCAxKTogdm9pZCB7XG4gICAgY29uc3QgZGlyZWN0aW9uOiAtMSB8IDEgPSBkaXIgPz8gKE1hdGgucmFuZG9tKCkgPCAwLjUgPyAtMSA6IDEpO1xuICAgIGNvbnN0IGNoYW5uZWxXaWR0aCA9IE1hdGgubWluKHRoaXMud2lkdGggKiAwLjcyLCA1NDApO1xuICAgIGNvbnN0IGNoYW5uZWxDZW50ZXJYID0gdGhpcy53aWR0aCAqICgwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuMyk7XG4gICAgdGhpcy5jdXJyZW50cy5wdXNoKHtcbiAgICAgIHksXG4gICAgICBoZWlnaHQ6IDEyMCxcbiAgICAgIGRpcmVjdGlvbixcbiAgICAgIHN0cmVuZ3RoOiA1OCxcbiAgICAgIGNoYW5uZWxDZW50ZXJYLFxuICAgICAgY2hhbm5lbFdpZHRoLFxuICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiAxMDAsXG4gICAgfSk7XG4gIH1cblxuICAvKipcbiAgICogQnJpZWZseSBpbGx1bWluYXRlcyB0aGUgbmVhcmJ5IG9jZWFuIHdhdGVyIHVuZGVybmVhdGggbXV6emxlIGZsYXNoZXMgYW5kIGV4cGxvc2lvbnMuXG4gICAqL1xuICBwdWJsaWMgZmxhc2hXYXRlckxpZ2h0KFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgcmFkaXVzID0gNzAsXG4gICAgY29sb3IgPSAweGZmYWE0NCxcbiAgICBkdXJhdGlvbk1zID0gMTgwXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLndhdGVyTGlnaHRzLmxlbmd0aCA+IDI4KSB7XG4gICAgICBjb25zdCBvbGRlc3QgPSB0aGlzLndhdGVyTGlnaHRzLnNoaWZ0KCk7XG4gICAgICBvbGRlc3Q/LnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICAgIGNvbnN0IGJhc2VTY2FsZSA9IHJhZGl1cyAvIDY0O1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAuaW1hZ2UoeCwgeSwgJ3dhdGVyX2xpZ2h0X2dsb3cnKVxuICAgICAgLnNldERlcHRoKDQpXG4gICAgICAuc2V0VGludChjb2xvcilcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldFNjYWxlKGJhc2VTY2FsZSAqIDAuNjUpXG4gICAgICAuc2V0QWxwaGEoMC43NSAqIHRoaXMuYmxlbmRMaWdodEJvb3N0KTtcblxuICAgIHRoaXMud2F0ZXJMaWdodHMucHVzaCh7XG4gICAgICBzcHJpdGUsXG4gICAgICBhZ2U6IDAsXG4gICAgICBkdXJhdGlvbjogZHVyYXRpb25NcyAvIDEwMDAsXG4gICAgICBzdGFydFNjYWxlOiBiYXNlU2NhbGUgKiAwLjY1LFxuICAgICAgZW5kU2NhbGU6IGJhc2VTY2FsZSAqIDEuNDUsXG4gICAgICBiYXNlQWxwaGE6IDAuNzUgKiB0aGlzLmJsZW5kTGlnaHRCb29zdCxcbiAgICB9KTtcbiAgfVxuXG4gIC8qKlxuICAgKiBSZXR1cm5zIHNpZGV3YXlzIHRpZGFsIGN1cnJlbnQgcHVzaCAocHgvc2VjKSBhdCBwbGF5ZXIncyBwb3NpdGlvbi5cbiAgICovXG4gIHB1YmxpYyBnZXRUaWRhbFB1c2hYKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGxldCBwdXNoID0gMDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jdXJyZW50cykge1xuICAgICAgY29uc3QgZHkgPSBNYXRoLmFicyhweSAtIGMueSk7XG4gICAgICBpZiAoZHkgPCBjLmhlaWdodCAqIDAuNSkge1xuICAgICAgICBjb25zdCBkeCA9IE1hdGguYWJzKHB4IC0gYy5jaGFubmVsQ2VudGVyWCk7XG4gICAgICAgIGlmIChkeCA8IGMuY2hhbm5lbFdpZHRoICogMC41NSkge1xuICAgICAgICAgIGNvbnN0IGZhbGxvZmYgPSAxIC0gZHkgLyAoYy5oZWlnaHQgKiAwLjUpO1xuICAgICAgICAgIHB1c2ggKz0gYy5kaXJlY3Rpb24gKiBjLnN0cmVuZ3RoICogKDAuNDUgKyAwLjU1ICogZmFsbG9mZik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHB1c2g7XG4gIH1cblxuICBwdWJsaWMgZ2V0SXNsYW5kcygpOiByZWFkb25seSBBdG9sbElzbGFuZFtdIHtcbiAgICByZXR1cm4gdGhpcy5pc2xhbmRzO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gMS4gU2Nyb2xsIHNlYW1sZXNzIG9jZWFuIHZlcnRpY2FsbHkgZG93bndhcmQgKHBsYXllciBmbGllcyBVUClcbiAgICBjb25zdCBkeSA9IHRoaXMuc2Nyb2xsU3BlZWQgKiBkdDtcbiAgICB0aGlzLm9jZWFuLnRpbGVQb3NpdGlvblkgLT0gZHk7XG5cbiAgICAvLyAyLiBTbW9vdGhseSBpbnRlcnBvbGF0ZSBEYXduIC0+IE5vb24gLT4gRHVzayBsaWdodGluZyAmIGNvbG9yIGdyYWRlXG4gICAgY29uc3QgdGFyZ2V0ID0gTElHSFRJTkdfUEFMRVRURVNbdGhpcy50YXJnZXRUaW1lXTtcbiAgICBjb25zdCBsZXJwVCA9IE1hdGgubWluKDEsIGR0ICogMS42KTtcbiAgICB0aGlzLmJsZW5kT2NlYW5UaW50ID0gbGVycENvbG9yKHRoaXMuYmxlbmRPY2VhblRpbnQsIHRhcmdldC5vY2VhblRpbnQsIGxlcnBUKTtcbiAgICB0aGlzLmJsZW5kSXNsYW5kVGludCA9IGxlcnBDb2xvcih0aGlzLmJsZW5kSXNsYW5kVGludCwgdGFyZ2V0LmlzbGFuZFRpbnQsIGxlcnBUKTtcbiAgICB0aGlzLmJsZW5kR3JhZGVDb2xvciA9IGxlcnBDb2xvcih0aGlzLmJsZW5kR3JhZGVDb2xvciwgdGFyZ2V0LmdyYWRlQ29sb3IsIGxlcnBUKTtcbiAgICB0aGlzLmJsZW5kR3JhZGVBbHBoYSArPSAodGFyZ2V0LmdyYWRlQWxwaGEgLSB0aGlzLmJsZW5kR3JhZGVBbHBoYSkgKiBsZXJwVDtcbiAgICB0aGlzLmJsZW5kU3VuQ29sb3IgPSBsZXJwQ29sb3IodGhpcy5ibGVuZFN1bkNvbG9yLCB0YXJnZXQuc3VuR2xvd0NvbG9yLCBsZXJwVCk7XG4gICAgdGhpcy5ibGVuZFN1bkFscGhhICs9ICh0YXJnZXQuc3VuR2xvd0FscGhhIC0gdGhpcy5ibGVuZFN1bkFscGhhKSAqIGxlcnBUO1xuICAgIHRoaXMuYmxlbmRMaWdodEJvb3N0ICs9ICh0YXJnZXQud2F0ZXJMaWdodEJvb3N0IC0gdGhpcy5ibGVuZExpZ2h0Qm9vc3QpICogbGVycFQ7XG5cbiAgICB0aGlzLm9jZWFuLnNldFRpbnQodGhpcy5ibGVuZE9jZWFuVGludCk7XG4gICAgdGhpcy5ncmFkZVJlY3Quc2V0RmlsbFN0eWxlKHRoaXMuYmxlbmRHcmFkZUNvbG9yLCB0aGlzLmJsZW5kR3JhZGVBbHBoYSk7XG4gICAgdGhpcy5zdW5HbG93SW1nLnNldFRpbnQodGhpcy5ibGVuZFN1bkNvbG9yKS5zZXRBbHBoYSh0aGlzLmJsZW5kU3VuQWxwaGEpO1xuXG4gICAgLy8gMy4gU2Nyb2xsICYgc3Bhd24gY29yYWwgYXRvbGwgaXNsYW5kcyBhbG9uZyBvdXRlciBlZGdlcyAmIGNoYW5uZWxzXG4gICAgdGhpcy5pc2xhbmRTcGF3bkRpc3QgKz0gZHk7XG4gICAgaWYgKHRoaXMuaXNsYW5kU3Bhd25EaXN0ID49IDI2MCkge1xuICAgICAgdGhpcy5pc2xhbmRTcGF3bkRpc3QgPSAwO1xuICAgICAgY29uc3Qgc2lkZSA9IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAnbGVmdCcgOiAncmlnaHQnO1xuICAgICAgY29uc3QgeCA9XG4gICAgICAgIHNpZGUgPT09ICdsZWZ0J1xuICAgICAgICAgID8gdGhpcy53aWR0aCAqICgwLjA2ICsgTWF0aC5yYW5kb20oKSAqIDAuMTQpXG4gICAgICAgICAgOiB0aGlzLndpZHRoICogKDAuOCArIE1hdGgucmFuZG9tKCkgKiAwLjE0KTtcbiAgICAgIGNvbnN0IGtleSA9IE1hdGgucmFuZG9tKCkgPCAwLjU1ID8gJ2NvcmFsX2lzbGFuZF8xJyA6ICdjb3JhbF9pc2xhbmRfMic7XG4gICAgICBjb25zdCBzY2FsZSA9IDAuMzYgKyBNYXRoLnJhbmRvbSgpICogMC4xNjtcbiAgICAgIHRoaXMuc3Bhd25Jc2xhbmRBdCh4LCAtMTYwLCBrZXksIHNjYWxlKTtcblxuICAgICAgLy8gT2NjYXNpb25hbGx5IHBsYWNlIGEgcGFpcmVkIHJlZWYgaXNsYW5kIGFjcm9zcyB0aGUgY2hhbm5lbCB0byBmb3JtIGEgdGlnaHQgY29yYWwgYXRvbGwgbWF6ZVxuICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjQyKSB7XG4gICAgICAgIGNvbnN0IG9wcFggPVxuICAgICAgICAgIHNpZGUgPT09ICdsZWZ0J1xuICAgICAgICAgICAgPyB0aGlzLndpZHRoICogKDAuODIgKyBNYXRoLnJhbmRvbSgpICogMC4xMilcbiAgICAgICAgICAgIDogdGhpcy53aWR0aCAqICgwLjA2ICsgTWF0aC5yYW5kb20oKSAqIDAuMTIpO1xuICAgICAgICB0aGlzLnNwYXduSXNsYW5kQXQob3BwWCwgLTIxMCwgJ2NvcmFsX2lzbGFuZF8yJywgMC4zNCArIE1hdGgucmFuZG9tKCkgKiAwLjEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmlzbGFuZHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGlzbCA9IHRoaXMuaXNsYW5kc1tpXTtcbiAgICAgIGlzbC55ICs9IGR5O1xuICAgICAgaXNsLnNwcml0ZS5zZXRQb3NpdGlvbihpc2wueCwgaXNsLnkpLnNldFRpbnQodGhpcy5ibGVuZElzbGFuZFRpbnQpO1xuICAgICAgaWYgKGlzbC55ID4gdGhpcy5oZWlnaHQgKyAyMjApIHtcbiAgICAgICAgaXNsLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuaXNsYW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gU2Nyb2xsICYgcmVuZGVyIHR1cnF1b2lzZSBzaGFsbG93IHRpZGFsIGN1cnJlbnQgY2hhbm5lbHNcbiAgICB0aGlzLmN1cnJlbnRTcGF3bkRpc3QgKz0gZHk7XG4gICAgaWYgKHRoaXMuY3VycmVudFNwYXduRGlzdCA+PSA0NjApIHtcbiAgICAgIHRoaXMuY3VycmVudFNwYXduRGlzdCA9IDA7XG4gICAgICB0aGlzLnNwYXduVGlkYWxDdXJyZW50KC05MCk7XG4gICAgfVxuXG4gICAgdGhpcy5jdXJyZW50R2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY3VycmVudHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmN1cnJlbnRzW2ldO1xuICAgICAgYy55ICs9IGR5O1xuICAgICAgYy5waGFzZSArPSBkdCAqIDExNSAqIGMuZGlyZWN0aW9uO1xuXG4gICAgICBpZiAoYy55ID4gdGhpcy5oZWlnaHQgKyAxNjApIHtcbiAgICAgICAgdGhpcy5jdXJyZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBsZWZ0ID0gTWF0aC5tYXgoMCwgYy5jaGFubmVsQ2VudGVyWCAtIGMuY2hhbm5lbFdpZHRoICogMC41KTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gTWF0aC5taW4odGhpcy53aWR0aCwgYy5jaGFubmVsQ2VudGVyWCArIGMuY2hhbm5lbFdpZHRoICogMC41KTtcbiAgICAgIGNvbnN0IHcgPSByaWdodCAtIGxlZnQ7XG4gICAgICBjb25zdCB0b3AgPSBjLnkgLSBjLmhlaWdodCAqIDAuNTtcblxuICAgICAgLy8gVHVycXVvaXNlIHNoYWxsb3cgYXRvbGwgc2hvYWwgcGF0aFxuICAgICAgdGhpcy5jdXJyZW50R2Z4LmZpbGxTdHlsZSgweDIyZTNkMCwgMC4yKTtcbiAgICAgIHRoaXMuY3VycmVudEdmeC5maWxsUm91bmRlZFJlY3QobGVmdCwgdG9wLCB3LCBjLmhlaWdodCwgMjgpO1xuICAgICAgdGhpcy5jdXJyZW50R2Z4LmZpbGxTdHlsZSgweDY0ZmZlZiwgMC4xNCk7XG4gICAgICB0aGlzLmN1cnJlbnRHZnguZmlsbFJvdW5kZWRSZWN0KGxlZnQgKyAxNCwgdG9wICsgMTQsIE1hdGgubWF4KDIwLCB3IC0gMjgpLCBjLmhlaWdodCAtIDI4LCAyMCk7XG5cbiAgICAgIC8vIEFuaW1hdGVkIGZhc3QtZmxvd2luZyB3aGl0ZS1jeWFuIHRpZGFsIGN1cnJlbnQgc3RyZWFrcyAmIGRpcmVjdGlvbmFsIGNoZXZyb25zXG4gICAgICB0aGlzLmN1cnJlbnRHZngubGluZVN0eWxlKDIsIDB4YzhmZmZmLCAwLjQ1KTtcbiAgICAgIGNvbnN0IHNwYWNpbmcgPSA1NjtcbiAgICAgIGNvbnN0IG9mZnNldCA9ICgoYy5waGFzZSAlIHNwYWNpbmcpICsgc3BhY2luZykgJSBzcGFjaW5nO1xuICAgICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgMzsgcm93KyspIHtcbiAgICAgICAgY29uc3Qgc3kgPSB0b3AgKyAyNCArIHJvdyAqIDM2O1xuICAgICAgICBmb3IgKGxldCBzeCA9IGxlZnQgKyBvZmZzZXQ7IHN4IDwgcmlnaHQgLSAyNDsgc3ggKz0gc3BhY2luZykge1xuICAgICAgICAgIHRoaXMuY3VycmVudEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgICB0aGlzLmN1cnJlbnRHZngubW92ZVRvKHN4LCBzeSk7XG4gICAgICAgICAgdGhpcy5jdXJyZW50R2Z4LmxpbmVUbyhzeCArIDIyICogYy5kaXJlY3Rpb24sIHN5KTtcbiAgICAgICAgICAvLyBTbWFsbCBkaXJlY3Rpb25hbCBhcnJvd2hlYWQgY2hldnJvblxuICAgICAgICAgIHRoaXMuY3VycmVudEdmeC5saW5lVG8oc3ggKyAxNSAqIGMuZGlyZWN0aW9uLCBzeSAtIDUpO1xuICAgICAgICAgIHRoaXMuY3VycmVudEdmeC5tb3ZlVG8oc3ggKyAyMiAqIGMuZGlyZWN0aW9uLCBzeSk7XG4gICAgICAgICAgdGhpcy5jdXJyZW50R2Z4LmxpbmVUbyhzeCArIDE1ICogYy5kaXJlY3Rpb24sIHN5ICsgNSk7XG4gICAgICAgICAgdGhpcy5jdXJyZW50R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIFVwZGF0ZSBkeW5hbWljIHdhdGVyIGlsbHVtaW5hdGlvbiBwb29sc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLndhdGVyTGlnaHRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCB3bCA9IHRoaXMud2F0ZXJMaWdodHNbaV07XG4gICAgICB3bC5hZ2UgKz0gZHQ7XG4gICAgICBjb25zdCB0ID0gd2wuYWdlIC8gd2wuZHVyYXRpb247XG4gICAgICBpZiAodCA+PSAxKSB7XG4gICAgICAgIHdsLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMud2F0ZXJMaWdodHMuc3BsaWNlKGksIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZWFzZU91dCA9IDEgLSAoMSAtIHQpICogKDEgLSB0KTtcbiAgICAgICAgd2wuc3ByaXRlLnNldFNjYWxlKHdsLnN0YXJ0U2NhbGUgKyAod2wuZW5kU2NhbGUgLSB3bC5zdGFydFNjYWxlKSAqIGVhc2VPdXQpO1xuICAgICAgICB3bC5zcHJpdGUuc2V0QWxwaGEod2wuYmFzZUFscGhhICogKDEgLSB0KSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBpc2wgb2YgdGhpcy5pc2xhbmRzKSBpc2wuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IHdsIG9mIHRoaXMud2F0ZXJMaWdodHMpIHdsLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgdGhpcy5pc2xhbmRzID0gW107XG4gICAgdGhpcy5jdXJyZW50cyA9IFtdO1xuICAgIHRoaXMud2F0ZXJMaWdodHMgPSBbXTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUNFWixNQUFNLGFBQWE7QUFBQSxJQUN4QixLQUFLO0FBQUEsSUFDTCxPQUFPO0FBQUEsSUFDUCxhQUFhO0FBQUEsSUFDYixLQUFLO0FBQUEsSUFDTCxXQUFXO0FBQUEsSUFDWCxlQUFlO0FBQUEsSUFDZixVQUFVO0FBQUEsSUFDVixTQUFTO0FBQUEsSUFDVCxVQUFVO0FBQUEsSUFDVixXQUFXO0FBQUEsRUFDYjtBQUVPLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ2hCO0FBQUEsSUFDQTtBQUFBLElBQ0QsUUFBUTtBQUFBLElBQ1AsV0FBVztBQUFBLElBQ1gsY0FBYztBQUFBLElBRXRCLFlBQVksT0FBcUI7QUFDL0IsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFVBQUksS0FBSyxVQUFVO0FBQ2pCLFlBQUksS0FBSyxPQUFPLENBQUMsS0FBSyxJQUFJLGFBQWEsQ0FBQyxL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QUFBQSxVQUNOLEdBQUcsS0FBSyxNQUFNLEtBQUssUUFBUSxLQUFLLENBQUM7QUFBQSxVQUNqQyxHQUFHLEtBQUssTUFBTSxLQUFLLFFBQVEsS0FBSyxDQUFDO0FBQUEsVUFDakMsTUFBTSxLQUFLO0FBQUEsVUFDWCxjQUFjLEtBQUssY0FBYztBQUFBLFFBQ25DO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxZQUFNLE9BQU87QUFDYixhQUFPLE9BQU87QUFBQSxRQUNaLElBQUksUUFBMkI7QUFDN0IsaUJBQU8sS0FBSyxpQkFBaUI7QUFBQSxRQUMvQjtBQUFBLFFBQ0EsSUFBSSxTQUF1QjtBQUN6QixnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxnQkFBTSxTQUFTLFVBQVU7QUFDekIsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFLLGVBQWUsTUFBTTtBQUFBLFVBQzVCO0FBQUEsUUFDRjtBQUFBLFFBQ0EsUUFBYztBQUNaLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxTQUFlO0FBQ2IsZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLFlBQWtCO0FBQ2hCLGVBQUssYUFBYTtBQUFBLFFBQ3BCO0FBQUEsUUFDQSxhQUFtQjtBQUNqQixjQUFJLEtBQUssV0FBVyxVQUFXLE1BQUssYUFBYTtBQUNqRCxlQUFLLHVCQUF1QjtBQUM1QixlQUFLLFVBQVUsQ0FBQztBQUFBLFFBQ2xCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUpoaERBLE1BQU0sU0FBdUM7QUFBQSxJQUMzQyxNQUFNLGVBQUFDLFFBQU87QUFBQSxJQUNiLFFBQVE7QUFBQSxJQUNSLE9BQU8sT0FBTztBQUFBLElBQ2QsUUFBUSxPQUFPO0FBQUEsSUFDZixpQkFBaUI7QUFBQSxJQUNqQixVQUFVO0FBQUEsSUFDVixhQUFhO0FBQUEsSUFDYixPQUFPO0FBQUEsTUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsSUFDM0I7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFNBQVM7QUFBQSxJQUM1QixXQUFXO0FBQUEsTUFDVCxVQUFVLENBQUMsU0FBUztBQUNsQixjQUFNLFNBQVMsS0FBSztBQUNwQixZQUFJLFFBQVE7QUFDVixpQkFBTztBQUFBLFlBQ0w7QUFBQSxZQUNBLENBQUMsVUFBVTtBQUNULG9CQUFNLGVBQWU7QUFBQSxZQUN2QjtBQUFBLFlBQ0E7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE1BQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
